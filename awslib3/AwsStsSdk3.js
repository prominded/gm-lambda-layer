'use strict';

const {
  STSClient, AssumeRoleCommand, AssumeRoleWithSAMLCommand, AssumeRoleWithWebIdentityCommand,
  DecodeAuthorizationMessageCommand, GetAccessKeyInfoCommand, GetCallerIdentityCommand,
  GetFederationTokenCommand, GetSessionTokenCommand,
} = require('@aws-sdk/client-sts');
const { AwsSdk3Base } = require('./AwsSdk3Base');

class AwsStsSdk3 extends AwsSdk3Base {
  constructor(config = {}) { super(STSClient, config); }
}

AwsSdk3Base.defineOperations(AwsStsSdk3, {
  assumeRole: AssumeRoleCommand, assumeRoleWithSAML: AssumeRoleWithSAMLCommand,
  assumeRoleWithWebIdentity: AssumeRoleWithWebIdentityCommand,
  decodeAuthorizationMessage: DecodeAuthorizationMessageCommand, getAccessKeyInfo: GetAccessKeyInfoCommand,
  getCallerIdentity: GetCallerIdentityCommand, getFederationToken: GetFederationTokenCommand,
  getSessionToken: GetSessionTokenCommand,
});

// Alias so code written as `new AWS.STS()` keeps working
module.exports = { AwsStsSdk3, STS: AwsStsSdk3 };
