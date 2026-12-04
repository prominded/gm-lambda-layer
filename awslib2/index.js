'use strict';

module.exports = {
  AwsConfig: require('./AwsSdk3Base').AwsConfig,
  ...require('./AwsDynamoSdk3'),
  ...require('./AwsLambdaSdk3'),
  ...require('./AwsS3Sdk3'),
  ...require('./AwsSecretManagerSdk3'),
  ...require('./AwsParameterSDK3'),
  ...require('./AwsStepFunctionSdk3'),
  ...require('./AwsStsSdk3'),
  ...require('./AwsXraySdk3'),
};
