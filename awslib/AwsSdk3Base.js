'use strict';

const https = require('https');

/** Make v3 errors look like v2 errors (err.code, err.statusCode, err.retryable, err.requestId). */
function normalizeError(err) {
  if (err && typeof err === 'object') {
    if (err.code === undefined) err.code = err.name;
    if (err.statusCode === undefined) err.statusCode = err.$metadata && err.$metadata.httpStatusCode;
    if (err.requestId === undefined) err.requestId = err.$metadata && err.$metadata.requestId;
    if (err.retryable === undefined) err.retryable = Boolean(err.$retryable);
  }
  return err;
}

/**
 * Mimics the v2 AWS.Request surface:
 *   svc.op(params).promise() | svc.op(params, cb) | await svc.op(params) | svc.op(params).send(cb)
 * Lazy: nothing is sent until promise()/then()/send() is called or a callback is supplied (same as v2).
 */
class V2Request {
  constructor(exec, callback) {
    this._exec = exec;
    this._promise = null;
    if (typeof callback === 'function') this.send(callback);
  }
  promise() {
    if (!this._promise) {
      this._promise = Promise.resolve().then(() => this._exec()).catch((e) => { throw normalizeError(e); });
    }
    return this._promise;
  }
  send(callback) {
    this.promise().then(
      (data) => process.nextTick(callback, null, data),
      (err) => process.nextTick(callback, err)
    );
  }
  then(onOk, onErr) { return this.promise().then(onOk, onErr); }
  catch(onErr) { return this.promise().catch(onErr); }
  finally(fn) { return this.promise().finally(fn); }
}

function buildRequestHandler(httpOptions) {
  if (!httpOptions) return undefined;
  const { timeout, connectTimeout, agent } = httpOptions;
  if (timeout === undefined && connectTimeout === undefined && !agent) return undefined;
  const { NodeHttpHandler } = require('@smithy/node-http-handler');
  const opts = {};
  if (timeout !== undefined) opts.requestTimeout = timeout;
  if (connectTimeout !== undefined) opts.connectionTimeout = connectTimeout;
  if (agent) {
    if (agent instanceof https.Agent) opts.httpsAgent = agent;
    else opts.httpAgent = agent;
  }
  return new NodeHttpHandler(opts);
}

/** Translate a v2 service config object into a v3 client config. */
function toV3Config(config = {}) {
  const {
    accessKeyId, secretAccessKey, sessionToken, credentials, maxRetries, httpOptions,
    sslEnabled, s3ForcePathStyle, s3UseArnRegion, logger,
    // v2-only keys with no v3 equivalent (dropped)
    apiVersion, signatureVersion, paramValidation, correctClockSkew, computeChecksums,
    convertResponseTypes, s3DisableBodySigning, s3BucketEndpoint, stsRegionalEndpoints,
    ...rest
  } = config;

  const out = { ...rest };

  if (accessKeyId && secretAccessKey) {
    out.credentials = { accessKeyId, secretAccessKey, ...(sessionToken ? { sessionToken } : {}) };
  } else if (typeof credentials === 'function') {
    out.credentials = credentials; // v3 provider
  } else if (credentials && credentials.accessKeyId) {
    out.credentials = {
      accessKeyId: credentials.accessKeyId,
      secretAccessKey: credentials.secretAccessKey,
      sessionToken: credentials.sessionToken,
    };
  }

  if (typeof maxRetries === 'number') out.maxAttempts = maxRetries + 1;
  if (sslEnabled === false) out.tls = false;
  if (s3ForcePathStyle !== undefined) out.forcePathStyle = s3ForcePathStyle;
  if (s3UseArnRegion !== undefined) out.useArnRegion = s3UseArnRegion;

  if (logger) {
    out.logger = typeof logger.info === 'function' ? logger : {
      debug: (...a) => logger.log(...a),
      info: (...a) => logger.log(...a),
      warn: (...a) => logger.log(...a),
      error: (...a) => logger.log(...a),
    };
  }

  const handler = buildRequestHandler(httpOptions);
  if (handler) out.requestHandler = handler;
  return out;
}

class AwsSdk3Base {
  /**
   * @param {Function} ClientClass v3 client class
   * @param {object} config        same shape as the v2 service config, plus optional `xrayTracing: true`
   */
  constructor(ClientClass, config = {}) {
    const { xrayTracing, ...v2Config } = config || {};
    this.v2Config = v2Config;
    this.client = new ClientClass(toV3Config(v2Config));
    const trace = xrayTracing === true || (xrayTracing === undefined && process.env.AWS_SDK3_XRAY_TRACING === 'true');
    if (trace) this.client = require('aws-xray-sdk-core').captureAWSv3Client(this.client);
  }

  _request(exec, callback) { return new V2Request(exec, callback); }

  _op(Command, params, callback, client) {
    return new V2Request(() => (client || this.client).send(new Command(params || {})), callback);
  }

  _waitFor(waiters, state, params, callback, maxWaitTime = 120) {
    return new V2Request(async () => {
      const waiter = waiters[state];
      if (!waiter) throw new Error(`Unknown waiter "${state}". Supported: ${Object.keys(waiters).join(', ')}`);
      const result = await waiter({ client: this.client, maxWaitTime }, params);
      return result.reason;
    }, callback);
  }

  destroy() { this.client.destroy(); }

  /** Adds v2-style methods (name -> v3 Command) to a class prototype. */
  static defineOperations(Target, operations, clientProp = 'client') {
    for (const [name, Command] of Object.entries(operations)) {
      Target.prototype[name] = function (params, callback) {
        if (typeof params === 'function') { callback = params; params = {}; }
        return this._op(Command, params, callback, this[clientProp]);
      };
    }
  }
}

module.exports = { AwsSdk3Base, V2Request, normalizeError, toV3Config };
