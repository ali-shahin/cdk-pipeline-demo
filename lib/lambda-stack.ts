import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as lambdaEventSource from "aws-cdk-lib/aws-lambda-event-sources";
import * as kinesis from "aws-cdk-lib/aws-kinesis";
import * as iam from "aws-cdk-lib/aws-iam";
import * as events from "aws-cdk-lib/aws-events";
import * as targets from "aws-cdk-lib/aws-events-targets";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";

interface LambdaStackProps extends cdk.StackProps {
  StreamName: string;
  StreamArn: string;
  S3BucketName: string;

  // add dynamodb props
  dynamodbTableName: string;
  dynamodbTableArn: string;
  dynamodbTableStreamArn: string;
}

export class LambdaStack extends cdk.Stack {
  constructor(scope: cdk.App, id: string, props: LambdaStackProps) {
    super(scope, id, props);

    // ----------------------------
    // 1. processor lambda function, that will be triggered by kinesis and will write to s3
    // ----------------------------
    const processorLambda = new lambda.Function(this, "processorLambda", {
      runtime: lambda.Runtime.PYTHON_3_13,
      code: lambda.Code.fromAsset("./lambda/processor"),
      handler: "processor.handler",
      environment: {
        S3_BUCKET_NAME: props.S3BucketName,
      },
    });

    // add kinesis as event source
    processorLambda.addEventSource(
      new lambdaEventSource.KinesisEventSource(
        kinesis.Stream.fromStreamArn(this, "RawStream", props.StreamArn),
        {
          startingPosition: lambda.StartingPosition.LATEST,
        }
      )
    );

    // add policy to allow lambda to write to s3
    const policy = new iam.PolicyStatement({
      actions: ["s3:PutObject"],
      resources: [`arn:aws:s3:::${props.S3BucketName}/*`],
    });
    processorLambda.addToRolePolicy(policy);

    // add policy to allow lambda to read from kinesis
    const kinesisReadPolicy = new iam.PolicyStatement({
      actions: ["kinesis:DescribeStream", "kinesis:GetRecords"],
      resources: [props.StreamArn],
    });
    processorLambda.addToRolePolicy(kinesisReadPolicy);

    // ----------------------------
    // 2. producer lambda, used to generate data
    // lambda will be triggered every minute by eventbridge, then sends data to dynamodb
    // ----------------------------
    const producerLambda = new lambda.Function(this, "producerLambda", {
      runtime: lambda.Runtime.PYTHON_3_13,
      code: lambda.Code.fromAsset("./lambda/producer"),
      handler: "producer.handler",
      environment: {
        DYNAMODB_TABLE_NAME: props.dynamodbTableName,
      },
    });

    // add policy to allow lambda to write to dynamodb
    const dynamoWritePolicy = new iam.PolicyStatement({
      actions: ["dynamodb:PutItem"],
      resources: [props.dynamodbTableArn],
    });
    producerLambda.addToRolePolicy(dynamoWritePolicy);

    // schedule lambda to run every minute
    const rule = new events.Rule(this, "producerRule", {
      description: "Run every minute, to send data from producer to dynamodb",
      schedule: events.Schedule.rate(cdk.Duration.minutes(1)), // event type can be changed from here
    });
    rule.addTarget(new targets.LambdaFunction(producerLambda));

    // ----------------------------
    // 3. lambda function, used to stream data from dynamodb to kinesis
    // ----------------------------
    const dynamoStreamLambda = new lambda.Function(this, "dynamoStreamLambda", {
      runtime: lambda.Runtime.PYTHON_3_13,
      code: lambda.Code.fromAsset("./lambda/dynamoStream"),
      handler: "dynamoStream.handler",
      environment: {
        STREAM_NAME: props.StreamName,
      },
    });

    // import dynamodb table by stream arn
    const dynamoTable = dynamodb.Table.fromTableAttributes(this, "logsTable", {
      tableArn: props.dynamodbTableArn,
      tableStreamArn: props.dynamodbTableStreamArn,
    });

    // add Dynamodb stream as event source for lambda
    dynamoStreamLambda.addEventSource(
      new lambdaEventSource.DynamoEventSource(dynamoTable, {
        startingPosition: lambda.StartingPosition.TRIM_HORIZON,
        batchSize: 100,
      })
    );

    // add policy to allow lambda to read from dynamodb stream
    const dynamoReadPolicy = new iam.PolicyStatement({
      actions: [
        "dynamodb:GetRecords",
        "dynamodb:GetShardIterator",
        "dynamodb:DescribeStream",
      ],
      resources: [props.dynamodbTableStreamArn],
    });
    dynamoStreamLambda.addToRolePolicy(dynamoReadPolicy);

    // add policy to allow lambda to write to kinesis
    const kinesisWritePolicy = new iam.PolicyStatement({
      actions: ["kinesis:PutRecord"],
      resources: [props.StreamArn],
    });
    dynamoStreamLambda.addToRolePolicy(kinesisWritePolicy);
  }
}
