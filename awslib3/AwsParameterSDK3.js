'use strict';

const {
  SSMClient, waitUntilCommandExecuted, AddTagsToResourceCommand, RemoveTagsFromResourceCommand,
  ListTagsForResourceCommand, DeleteParameterCommand, DeleteParametersCommand, DescribeParametersCommand,
  GetParameterCommand, GetParametersCommand, GetParametersByPathCommand, GetParameterHistoryCommand,
  PutParameterCommand, LabelParameterVersionCommand, UnlabelParameterVersionCommand, SendCommandCommand,
  GetCommandInvocationCommand, ListCommandsCommand, ListCommandInvocationsCommand, CancelCommandCommand,
} = require('@aws-sdk/client-ssm');
const { AwsSdk3Base } = require('./AwsSdk3Base');

/** SSM Parameter Store (+ Run Command) wrapper. */
class AwsParameterSDK3 extends AwsSdk3Base {
  constructor(config = {}) { super(SSMClient, config); }

  waitFor(state, params, callback) {
    return this._waitFor({ commandExecuted: waitUntilCommandExecuted }, state, params, callback);
  }
}

AwsSdk3Base.defineOperations(AwsParameterSDK3, {
  addTagsToResource: AddTagsToResourceCommand, removeTagsFromResource: RemoveTagsFromResourceCommand,
  listTagsForResource: ListTagsForResourceCommand, deleteParameter: DeleteParameterCommand,
  deleteParameters: DeleteParametersCommand, describeParameters: DescribeParametersCommand,
  getParameter: GetParameterCommand, getParameters: GetParametersCommand,
  getParametersByPath: GetParametersByPathCommand, getParameterHistory: GetParameterHistoryCommand,
  putParameter: PutParameterCommand, labelParameterVersion: LabelParameterVersionCommand,
  unlabelParameterVersion: UnlabelParameterVersionCommand, sendCommand: SendCommandCommand,
  getCommandInvocation: GetCommandInvocationCommand, listCommands: ListCommandsCommand,
  listCommandInvocations: ListCommandInvocationsCommand, cancelCommand: CancelCommandCommand,
});

// Alias so code written as `new AWS.SSM()` keeps working
module.exports = { AwsParameterSDK3, SSM: AwsParameterSDK3 };
