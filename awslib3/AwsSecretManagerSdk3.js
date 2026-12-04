'use strict';

const {
  SecretsManagerClient, GetSecretValueCommand, CancelRotateSecretCommand, CreateSecretCommand,
  DeleteResourcePolicyCommand, DeleteSecretCommand, DescribeSecretCommand, GetRandomPasswordCommand,
  GetResourcePolicyCommand, ListSecretVersionIdsCommand, ListSecretsCommand, PutResourcePolicyCommand,
  PutSecretValueCommand, RestoreSecretCommand, RotateSecretCommand, TagResourceCommand, UntagResourceCommand,
  UpdateSecretCommand, UpdateSecretVersionStageCommand, ReplicateSecretToRegionsCommand,
} = require('@aws-sdk/client-secrets-manager');
const { AwsSdk3Base } = require('./AwsSdk3Base');

class AwsSecretManagerSdk3 extends AwsSdk3Base {
  constructor(config = {}) { super(SecretsManagerClient, config); }

  /**
   * Accepts v2-style params ({ SecretId, VersionId, VersionStage }) or just the secret name/ARN string.
   * SecretBinary is returned as a Buffer (as in v2).
   */
  getSecretValue(params, callback) {
    if (typeof params === 'string') params = { SecretId: params };
    return this._request(async () => {
      const out = await this.client.send(new GetSecretValueCommand(params));
      if (out.SecretBinary) out.SecretBinary = Buffer.from(out.SecretBinary);
      return out;
    }, callback);
  }
}

AwsSdk3Base.defineOperations(AwsSecretManagerSdk3, {
  cancelRotateSecret: CancelRotateSecretCommand, createSecret: CreateSecretCommand,
  deleteResourcePolicy: DeleteResourcePolicyCommand, deleteSecret: DeleteSecretCommand,
  describeSecret: DescribeSecretCommand, getRandomPassword: GetRandomPasswordCommand,
  getResourcePolicy: GetResourcePolicyCommand, listSecretVersionIds: ListSecretVersionIdsCommand,
  listSecrets: ListSecretsCommand, putResourcePolicy: PutResourcePolicyCommand,
  putSecretValue: PutSecretValueCommand, restoreSecret: RestoreSecretCommand, rotateSecret: RotateSecretCommand,
  tagResource: TagResourceCommand, untagResource: UntagResourceCommand, updateSecret: UpdateSecretCommand,
  updateSecretVersionStage: UpdateSecretVersionStageCommand, replicateSecretToRegions: ReplicateSecretToRegionsCommand,
});

// Alias so code written as `new AWS.SecretsManager()` keeps working
module.exports = { AwsSecretManagerSdk3, SecretsManager: AwsSecretManagerSdk3 };
