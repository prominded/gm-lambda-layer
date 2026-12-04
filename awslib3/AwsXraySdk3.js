'use strict';

const {
  XRayClient, BatchGetTracesCommand, CreateGroupCommand, CreateSamplingRuleCommand, DeleteGroupCommand,
  DeleteSamplingRuleCommand, GetEncryptionConfigCommand, GetGroupCommand, GetGroupsCommand, GetInsightCommand,
  GetSamplingRulesCommand, GetSamplingStatisticSummariesCommand, GetSamplingTargetsCommand, GetServiceGraphCommand,
  GetTimeSeriesServiceStatisticsCommand, GetTraceGraphCommand, GetTraceSummariesCommand, ListTagsForResourceCommand,
  PutEncryptionConfigCommand, PutTelemetryRecordsCommand, PutTraceSegmentsCommand, TagResourceCommand,
  UntagResourceCommand, UpdateGroupCommand, UpdateSamplingRuleCommand,
} = require('@aws-sdk/client-xray');
const { AwsSdk3Base } = require('./AwsSdk3Base');

/**
 * X-Ray service API (v2 `AWS.XRay`) plus static helpers around `aws-xray-sdk-core`.
 *
 * v2 `AWSXRay.captureAWS(require('aws-sdk'))` is replaced by either
 *   - passing `{ xrayTracing: true }` to any AwsXxxSdk3 constructor (or env AWS_SDK3_XRAY_TRACING=true), or
 *   - AwsXraySdk3.captureClient(anyV3Client)
 */
class AwsXraySdk3 extends AwsSdk3Base {
  constructor(config = {}) { super(XRayClient, config); }

  static get core() { return require('aws-xray-sdk-core'); }
  static captureClient(client) { return AwsXraySdk3.core.captureAWSv3Client(client); }
  static captureHTTPs(mod, downstream) { return AwsXraySdk3.core.captureHTTPs(mod, downstream); }
  static captureHTTPsGlobal(mod, downstream) { return AwsXraySdk3.core.captureHTTPsGlobal(mod, downstream); }
  static captureFunc(name, fn, parent) { return AwsXraySdk3.core.captureFunc(name, fn, parent); }
  static captureAsyncFunc(name, fn, parent) { return AwsXraySdk3.core.captureAsyncFunc(name, fn, parent); }
  static getSegment() { return AwsXraySdk3.core.getSegment(); }
}

AwsSdk3Base.defineOperations(AwsXraySdk3, {
  batchGetTraces: BatchGetTracesCommand, createGroup: CreateGroupCommand, createSamplingRule: CreateSamplingRuleCommand,
  deleteGroup: DeleteGroupCommand, deleteSamplingRule: DeleteSamplingRuleCommand,
  getEncryptionConfig: GetEncryptionConfigCommand, getGroup: GetGroupCommand, getGroups: GetGroupsCommand,
  getInsight: GetInsightCommand, getSamplingRules: GetSamplingRulesCommand,
  getSamplingStatisticSummaries: GetSamplingStatisticSummariesCommand, getSamplingTargets: GetSamplingTargetsCommand,
  getServiceGraph: GetServiceGraphCommand, getTimeSeriesServiceStatistics: GetTimeSeriesServiceStatisticsCommand,
  getTraceGraph: GetTraceGraphCommand, getTraceSummaries: GetTraceSummariesCommand,
  listTagsForResource: ListTagsForResourceCommand, putEncryptionConfig: PutEncryptionConfigCommand,
  putTelemetryRecords: PutTelemetryRecordsCommand, putTraceSegments: PutTraceSegmentsCommand,
  tagResource: TagResourceCommand, untagResource: UntagResourceCommand, updateGroup: UpdateGroupCommand,
  updateSamplingRule: UpdateSamplingRuleCommand,
});

// Alias so code written as `new AWS.XRay()` keeps working
module.exports = { AwsXraySdk3, XRay: AwsXraySdk3 };
