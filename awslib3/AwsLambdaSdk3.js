'use strict';

const {
  LambdaClient, InvokeCommand, waitUntilFunctionActive, waitUntilFunctionExists, waitUntilFunctionUpdated,
  AddPermissionCommand, CreateAliasCommand, CreateEventSourceMappingCommand, CreateFunctionCommand,
  DeleteAliasCommand, DeleteEventSourceMappingCommand, DeleteFunctionCommand, DeleteFunctionConcurrencyCommand,
  GetAccountSettingsCommand, GetAliasCommand, GetEventSourceMappingCommand, GetFunctionCommand,
  GetFunctionConfigurationCommand, GetPolicyCommand, ListAliasesCommand, ListEventSourceMappingsCommand,
  ListFunctionsCommand, ListTagsCommand, ListVersionsByFunctionCommand, PublishVersionCommand,
  PutFunctionConcurrencyCommand, RemovePermissionCommand, TagResourceCommand, UntagResourceCommand,
  UpdateAliasCommand, UpdateEventSourceMappingCommand, UpdateFunctionCodeCommand, UpdateFunctionConfigurationCommand,
} = require('@aws-sdk/client-lambda');
const { AwsSdk3Base } = require('./AwsSdk3Base');

class AwsLambdaSdk3 extends AwsSdk3Base {
  constructor(config = {}) { super(LambdaClient, config); }

  /** v2-compatible: Payload may be string/Buffer; response Payload is returned as a string (JSON.parse-able). */
  invoke(params, callback) {
    return this._request(async () => {
      const input = { ...params };
      if (typeof input.Payload === 'string') input.Payload = Buffer.from(input.Payload);
      const out = await this.client.send(new InvokeCommand(input));
      if (out.Payload) out.Payload = Buffer.from(out.Payload).toString('utf-8');
      return out;
    }, callback);
  }

  waitFor(state, params, callback) {
    return this._waitFor({
      functionActive: waitUntilFunctionActive,
      functionExists: waitUntilFunctionExists,
      functionUpdated: waitUntilFunctionUpdated,
    }, state, params, callback);
  }
}

AwsSdk3Base.defineOperations(AwsLambdaSdk3, {
  addPermission: AddPermissionCommand, createAlias: CreateAliasCommand,
  createEventSourceMapping: CreateEventSourceMappingCommand, createFunction: CreateFunctionCommand,
  deleteAlias: DeleteAliasCommand, deleteEventSourceMapping: DeleteEventSourceMappingCommand,
  deleteFunction: DeleteFunctionCommand, deleteFunctionConcurrency: DeleteFunctionConcurrencyCommand,
  getAccountSettings: GetAccountSettingsCommand, getAlias: GetAliasCommand,
  getEventSourceMapping: GetEventSourceMappingCommand, getFunction: GetFunctionCommand,
  getFunctionConfiguration: GetFunctionConfigurationCommand, getPolicy: GetPolicyCommand,
  listAliases: ListAliasesCommand, listEventSourceMappings: ListEventSourceMappingsCommand,
  listFunctions: ListFunctionsCommand, listTags: ListTagsCommand,
  listVersionsByFunction: ListVersionsByFunctionCommand, publishVersion: PublishVersionCommand,
  putFunctionConcurrency: PutFunctionConcurrencyCommand, removePermission: RemovePermissionCommand,
  tagResource: TagResourceCommand, untagResource: UntagResourceCommand, updateAlias: UpdateAliasCommand,
  updateEventSourceMapping: UpdateEventSourceMappingCommand, updateFunctionCode: UpdateFunctionCodeCommand,
  updateFunctionConfiguration: UpdateFunctionConfigurationCommand,
});

// Alias so code written as `new AWS.Lambda()` keeps working
module.exports = { AwsLambdaSdk3, Lambda: AwsLambdaSdk3 };
