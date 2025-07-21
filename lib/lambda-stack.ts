import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as lambdaEventSource from "aws-cdk-lib/aws-lambda-event-sources";
import * as kinesis from "aws-cdk-lib/aws-kinesis";
import * as iam from "aws-cdk-lib/aws-iam";

interface LambdaStackProps extends cdk.StackProps {
  StreamName: string;
  StreamArn: string;
  S3BucketName: string;
}

export class LambdaStack extends cdk.Stack {
  constructor(scope: cdk.App, id: string, props: LambdaStackProps) {
    super(scope, id, props);

    const processorLambda = new lambda.Function(this, "processorLambda", {
      runtime: lambda.Runtime.PYTHON_3_13,
      code: lambda.Code.fromAsset("./lambda/processor"),
      handler: "processor.handler",
      environment: {
        S3_BUCKET_NAME: props.S3BucketName,
      },
    });

    //  add event source
    processorLambda.addEventSource(
      new lambdaEventSource.KinesisEventSource(
        kinesis.Stream.fromStreamArn(this, "RawStream", props.StreamArn),
        {
          startingPosition: lambda.StartingPosition.LATEST,
        }
      )
    );

    //  add policy
    const policy = new iam.PolicyStatement({
      actions: ["s3:PutObject"],
      resources: [`arn:aws:s3:::${props.S3BucketName}/*`],
    });
    processorLambda.addToRolePolicy(policy);
  }
}
