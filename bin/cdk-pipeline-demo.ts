#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
// import { CdkPipelineDemoStack } from "../lib/cdk-pipeline-demo-stack";
import { StreamStack } from "../lib/stream-stack";
import { S3Stack } from "../lib/s3-stack";
import { LambdaStack } from "../lib/lambda-stack";
import { DynamoDBStack } from "../lib/dynamodb-stack";
import { GlueStack } from "../lib/glue-stack";

const app = new cdk.App();

// define the stack
const streamStack = new StreamStack(app, "StreamStack");
const s3Stack = new S3Stack(app, "S3Stack");
const dynamoDbStack = new DynamoDBStack(app, "DynamoDBStack");
const glueStack = new GlueStack(app, "GlueStack", {
  processedDataBucket: s3Stack.proccessedDataBucket,
  transformedDataBucket: s3Stack.transformedDataBucket,
});
const lambdaStack = new LambdaStack(app, "LambdaStack", {
  StreamName: streamStack.stream.streamName,
  StreamArn: streamStack.stream.streamArn,
  S3BucketName: s3Stack.proccessedDataBucket.bucketName,

  // add dynamodb props
  dynamodbTableName: dynamoDbStack.logsTable.tableName,
  dynamodbTableArn: dynamoDbStack.logsTable.tableArn,
  dynamodbTableStreamArn: dynamoDbStack.tableStreamArn,
});

app.synth();

// new CdkPipelineDemoStack(app, "CdkPipelineDemoStack", {
//   /* If you don't specify 'env', this stack will be environment-agnostic.
//    * Account/Region-dependent features and context lookups will not work,
//    * but a single synthesized template can be deployed anywhere. */
//   /* Uncomment the next line to specialize this stack for the AWS Account
//    * and Region that are implied by the current CLI configuration. */
//   // env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
//   /* Uncomment the next line if you know exactly what Account and Region you
//    * want to deploy the stack to. */
//   // env: { account: '123456789012', region: 'us-east-1' },
//   /* For more information, see https://docs.aws.amazon.com/cdk/latest/guide/environments.html */
// });
