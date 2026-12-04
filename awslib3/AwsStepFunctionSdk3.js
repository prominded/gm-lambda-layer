'use strict';

const {
  SFNClient, CreateActivityCommand, CreateStateMachineCommand, DeleteActivityCommand, DeleteStateMachineCommand,
  DescribeActivityCommand, DescribeExecutionCommand, DescribeStateMachineCommand,
  DescribeStateMachineForExecutionCommand, GetActivityTaskCommand, GetExecutionHistoryCommand,
  ListActivitiesCommand, ListExecutionsCommand, ListStateMachinesCommand, ListTagsForResourceCommand,
  SendTaskFailureCommand, SendTaskHeartbeatCommand, SendTaskSuccessCommand, StartExecutionCommand,
  StartSyncExecutionCommand, StopExecutionCommand, TagResourceCommand, UntagResourceCommand,
  UpdateStateMachineCommand,
} = require('@aws-sdk/client-sfn');
const { AwsSdk3Base } = require('./AwsSdk3Base');

class AwsStepFunctionSdk3 extends AwsSdk3Base {
  constructor(config = {}) { super(SFNClient, config); }
}

AwsSdk3Base.defineOperations(AwsStepFunctionSdk3, {
  createActivity: CreateActivityCommand, createStateMachine: CreateStateMachineCommand,
  deleteActivity: DeleteActivityCommand, deleteStateMachine: DeleteStateMachineCommand,
  describeActivity: DescribeActivityCommand, describeExecution: DescribeExecutionCommand,
  describeStateMachine: DescribeStateMachineCommand, describeStateMachineForExecution: DescribeStateMachineForExecutionCommand,
  getActivityTask: GetActivityTaskCommand, getExecutionHistory: GetExecutionHistoryCommand,
  listActivities: ListActivitiesCommand, listExecutions: ListExecutionsCommand,
  listStateMachines: ListStateMachinesCommand, listTagsForResource: ListTagsForResourceCommand,
  sendTaskFailure: SendTaskFailureCommand, sendTaskHeartbeat: SendTaskHeartbeatCommand,
  sendTaskSuccess: SendTaskSuccessCommand, startExecution: StartExecutionCommand,
  startSyncExecution: StartSyncExecutionCommand, stopExecution: StopExecutionCommand,
  tagResource: TagResourceCommand, untagResource: UntagResourceCommand, updateStateMachine: UpdateStateMachineCommand,
});

// Alias so code written as `new AWS.StepFunctions()` keeps working
module.exports = { AwsStepFunctionSdk3, StepFunctions: AwsStepFunctionSdk3 };
