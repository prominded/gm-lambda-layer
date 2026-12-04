'use strict';

const { PassThrough } = require('stream');
const {
  S3Client, GetObjectCommand, PutObjectCommand, HeadObjectCommand, DeleteObjectCommand, UploadPartCommand,
  waitUntilObjectExists, waitUntilObjectNotExists, waitUntilBucketExists, waitUntilBucketNotExists,
  AbortMultipartUploadCommand, CompleteMultipartUploadCommand, CopyObjectCommand, CreateBucketCommand,
  CreateMultipartUploadCommand, DeleteBucketCommand, DeleteObjectsCommand, DeleteObjectTaggingCommand,
  GetBucketCorsCommand, GetBucketLifecycleConfigurationCommand, GetBucketLocationCommand, GetBucketPolicyCommand,
  GetBucketTaggingCommand, GetBucketVersioningCommand, GetObjectAclCommand, GetObjectTaggingCommand,
  HeadBucketCommand, ListBucketsCommand, ListMultipartUploadsCommand, ListObjectsCommand, ListObjectsV2Command,
  ListObjectVersionsCommand, ListPartsCommand, PutBucketCorsCommand, PutBucketLifecycleConfigurationCommand,
  PutBucketPolicyCommand, PutBucketTaggingCommand, PutBucketVersioningCommand, PutObjectAclCommand,
  PutObjectTaggingCommand, RestoreObjectCommand, UploadPartCopyCommand,
} = require('@aws-sdk/client-s3');
const { Upload } = require('@aws-sdk/lib-storage');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { AwsSdk3Base, V2Request, normalizeError } = require('./AwsSdk3Base');

const PRESIGNABLE = {
  getObject: GetObjectCommand, putObject: PutObjectCommand, headObject: HeadObjectCommand,
  deleteObject: DeleteObjectCommand, uploadPart: UploadPartCommand,
};

class AwsS3Sdk3 extends AwsSdk3Base {
  constructor(config = {}) { super(S3Client, config); }

  /** Body is returned as a Buffer (as in v2). `.createReadStream()` is supported too. */
  getObject(params, callback) {
    const req = this._request(async () => {
      const out = await this.client.send(new GetObjectCommand(params));
      if (out.Body && typeof out.Body.transformToByteArray === 'function') {
        out.Body = Buffer.from(await out.Body.transformToByteArray());
      }
      return out;
    }, callback);
    req.createReadStream = () => {
      const pass = new PassThrough();
      this.client.send(new GetObjectCommand(params)).then(
        (out) => {
          out.Body.on('error', (e) => pass.destroy(normalizeError(e)));
          out.Body.pipe(pass);
        },
        (e) => pass.destroy(normalizeError(e))
      );
      return pass;
    };
    return req;
  }

  /** Managed (multipart) upload, like v2 s3.upload(params, options).promise(). */
  upload(params, options, callback) {
    if (typeof options === 'function') { callback = options; options = {}; }
    const { partSize, queueSize, leavePartsOnError, tags } = options || {};
    const uploader = new Upload({ client: this.client, params, partSize, queueSize, leavePartsOnError, tags });
    const req = this._request(() => uploader.done(), callback);
    req.on = (evt, fn) => { if (evt === 'httpUploadProgress') uploader.on('httpUploadProgress', fn); return req; };
    req.abort = () => uploader.abort();
    return req;
  }

  /** Async in v3. Resolves to the URL string. `Expires` is in seconds (default 900) like v2. */
  getSignedUrlPromise(operation, params = {}) {
    const Command = PRESIGNABLE[operation];
    if (!Command) return Promise.reject(new Error(`Unsupported presign operation "${operation}". Supported: ${Object.keys(PRESIGNABLE).join(', ')}`));
    const { Expires, ...input } = params;
    return getSignedUrl(this.client, new Command(input), { expiresIn: Expires || 900 }).catch((e) => { throw normalizeError(e); });
  }

  /** v2's sync form can't exist in v3: a callback is required (or use getSignedUrlPromise). */
  getSignedUrl(operation, params, callback) {
    if (typeof callback !== 'function') {
      throw new Error('getSignedUrl is async in SDK v3: pass a callback or use getSignedUrlPromise()');
    }
    this.getSignedUrlPromise(operation, params).then((url) => callback(null, url), (err) => callback(err));
  }

  createPresignedPost(params, callback) {
    return this._request(async () => {
      const { createPresignedPost } = require('@aws-sdk/s3-presigned-post');
      const { Bucket, Fields, Conditions, Expires } = params;
      return createPresignedPost(this.client, { Bucket, Key: (Fields && Fields.key) || params.Key, Fields, Conditions, Expires: Expires || 3600 });
    }, callback);
  }

  waitFor(state, params, callback) {
    return this._waitFor({
      objectExists: waitUntilObjectExists, objectNotExists: waitUntilObjectNotExists,
      bucketExists: waitUntilBucketExists, bucketNotExists: waitUntilBucketNotExists,
    }, state, params, callback);
  }
}

AwsSdk3Base.defineOperations(AwsS3Sdk3, {
  abortMultipartUpload: AbortMultipartUploadCommand, completeMultipartUpload: CompleteMultipartUploadCommand,
  copyObject: CopyObjectCommand, createBucket: CreateBucketCommand, createMultipartUpload: CreateMultipartUploadCommand,
  deleteBucket: DeleteBucketCommand, deleteObject: DeleteObjectCommand, deleteObjects: DeleteObjectsCommand,
  deleteObjectTagging: DeleteObjectTaggingCommand, getBucketCors: GetBucketCorsCommand,
  getBucketLifecycleConfiguration: GetBucketLifecycleConfigurationCommand, getBucketLocation: GetBucketLocationCommand,
  getBucketPolicy: GetBucketPolicyCommand, getBucketTagging: GetBucketTaggingCommand,
  getBucketVersioning: GetBucketVersioningCommand, getObjectAcl: GetObjectAclCommand,
  getObjectTagging: GetObjectTaggingCommand, headBucket: HeadBucketCommand, headObject: HeadObjectCommand,
  listBuckets: ListBucketsCommand, listMultipartUploads: ListMultipartUploadsCommand, listObjects: ListObjectsCommand,
  listObjectsV2: ListObjectsV2Command, listObjectVersions: ListObjectVersionsCommand, listParts: ListPartsCommand,
  putBucketCors: PutBucketCorsCommand, putBucketLifecycleConfiguration: PutBucketLifecycleConfigurationCommand,
  putBucketPolicy: PutBucketPolicyCommand, putBucketTagging: PutBucketTaggingCommand,
  putBucketVersioning: PutBucketVersioningCommand, putObject: PutObjectCommand, putObjectAcl: PutObjectAclCommand,
  putObjectTagging: PutObjectTaggingCommand, restoreObject: RestoreObjectCommand,
  uploadPart: UploadPartCommand, uploadPartCopy: UploadPartCopyCommand,
});

// Alias so code written as `new AWS.S3()` keeps working
module.exports = { AwsS3Sdk3, S3: AwsS3Sdk3 };
