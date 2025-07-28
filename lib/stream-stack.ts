// create kinesis data stream

import * as cdk from "aws-cdk-lib";
import * as kinesis from "aws-cdk-lib/aws-kinesis";

export class StreamStack extends cdk.Stack {
  public readonly stream: kinesis.Stream;

  constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    this.stream = new kinesis.Stream(this, "rawStream", {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      streamName: "raw-stream",
      shardCount: 1,
    });
  }
}
