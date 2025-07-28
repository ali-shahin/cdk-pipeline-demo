import * as cdk from "aws-cdk-lib";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";

export class DynamoDBStack extends cdk.Stack {
  public readonly logsTable: dynamodb.Table;

  constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // create dynamodb table with streams enabled
    this.logsTable = new dynamodb.Table(this, "LogsTable", {
      tableName: "logs-table",
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      partitionKey: {
        name: "id",
        type: dynamodb.AttributeType.STRING,
      },
      stream: dynamodb.StreamViewType.NEW_IMAGE,
    });
  }

  // get table stream arn to use in lambda
  public get tableStreamArn(): string {
    return this.logsTable.tableStreamArn!;
  }
}
