'use strict';

const {
  DynamoDBClient, waitUntilTableExists, waitUntilTableNotExists,
  CreateTableCommand, DeleteTableCommand, DescribeTableCommand, ListTablesCommand, UpdateTableCommand,
  DescribeTimeToLiveCommand, UpdateTimeToLiveCommand, DescribeContinuousBackupsCommand,
  UpdateContinuousBackupsCommand, ListTagsOfResourceCommand, TagResourceCommand, UntagResourceCommand,
  GetItemCommand, PutItemCommand, DeleteItemCommand, UpdateItemCommand,
} = require('@aws-sdk/client-dynamodb');
const {
  DynamoDBDocumentClient, PutCommand, GetCommand, DeleteCommand, UpdateCommand, QueryCommand,
  ScanCommand, BatchGetCommand, BatchWriteCommand, TransactGetCommand, TransactWriteCommand,
} = require('@aws-sdk/lib-dynamodb');
const { AwsSdk3Base } = require('./AwsSdk3Base');

/**
 * Combines v2 `DynamoDB.DocumentClient` (put, get, delete, update, query, scan, batchGet, batchWrite, transactGet, transactWrite)
 * and v2 `DynamoDB` table-level calls (describeTable/deleteTable/...).
 * Accepts the same config as `new AWS.DynamoDB(...)` / `new AWS.DynamoDB.DocumentClient(...)`.
 */
class AwsDynamoSdk3 extends AwsSdk3Base {
  constructor(config = {}) {
    const { convertEmptyValues, wrapNumbers, service, params, ...clientConfig } = config;
    super(DynamoDBClient, clientConfig);
    this.docClient = DynamoDBDocumentClient.from(this.client, {
      marshallOptions: {
        removeUndefinedValues: true,
        convertEmptyValues: Boolean(convertEmptyValues),
        convertClassInstanceToMap: true,
      },
      unmarshallOptions: { wrapNumbers: Boolean(wrapNumbers) },
    });
  }

  /** v2 DocumentClient.createSet -> native Set (lib-dynamodb marshalls Sets as SS/NS/BS). */
  createSet(list) { return new Set(Array.isArray(list) ? list : [list]); }

  waitFor(state, params, callback) {
    return this._waitFor({ tableExists: waitUntilTableExists, tableNotExists: waitUntilTableNotExists }, state, params, callback);
  }
}

// DocumentClient-style (native JS types in/out)
AwsSdk3Base.defineOperations(AwsDynamoSdk3, {
  put: PutCommand, get: GetCommand, delete: DeleteCommand, update: UpdateCommand,
  query: QueryCommand, scan: ScanCommand, batchGet: BatchGetCommand, batchWrite: BatchWriteCommand,
  transactGet: TransactGetCommand, transactWrite: TransactWriteCommand,
}, 'docClient');

// Low-level DynamoDB-style (AttributeValue maps)
AwsSdk3Base.defineOperations(AwsDynamoSdk3, {
  createTable: CreateTableCommand, deleteTable: DeleteTableCommand, describeTable: DescribeTableCommand,
  listTables: ListTablesCommand, updateTable: UpdateTableCommand,
  describeTimeToLive: DescribeTimeToLiveCommand, updateTimeToLive: UpdateTimeToLiveCommand,
  describeContinuousBackups: DescribeContinuousBackupsCommand, updateContinuousBackups: UpdateContinuousBackupsCommand,
  listTagsOfResource: ListTagsOfResourceCommand, tagResource: TagResourceCommand, untagResource: UntagResourceCommand,
  getItem: GetItemCommand, putItem: PutItemCommand, deleteItem: DeleteItemCommand, updateItem: UpdateItemCommand,
});

// v2 had `new AWS.DynamoDB.DocumentClient()`; this one class covers both
AwsDynamoSdk3.DocumentClient = AwsDynamoSdk3;
// Alias so code written as `new AWS.DynamoDB()` keeps working
module.exports = { AwsDynamoSdk3, DynamoDB: AwsDynamoSdk3 };
