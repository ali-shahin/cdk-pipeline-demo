import * as cdk from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";

export class S3Stack extends cdk.Stack {
  public readonly proccessedDataBucket: s3.Bucket;
  public readonly transformedDataBucket: s3.Bucket;

  constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // kinesis will write the processed data to this bucket
    this.proccessedDataBucket = new s3.Bucket(this, "processedDataBucket", {
      bucketName: "demo-processed-data-bucket-alix",
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // glue job will write the transformed data to this bucket
    this.transformedDataBucket = new s3.Bucket(this, "transformedDataBucket", {
      bucketName: "demo-transformed-data-bucket-alix",
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });
  }
}
