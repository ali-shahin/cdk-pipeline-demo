import * as cdk from "aws-cdk-lib";
import * as glue from "aws-cdk-lib/aws-glue";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as iam from "aws-cdk-lib/aws-iam";
import * as s3Deploy from "aws-cdk-lib/aws-s3-deployment";
import path from "path";

interface GlueStackProps extends cdk.StackProps {
  processedDataBucket: s3.Bucket;
  transformedDataBucket: s3.Bucket;
}

export class GlueStack extends cdk.Stack {
  constructor(scope: cdk.App, id: string, props: GlueStackProps) {
    super(scope, id, props);

    // ----------------------------
    // 1. Glue Crawler Role
    // ----------------------------
    const glueCrawlerRole = new iam.Role(this, "GlueCrawlerRole", {
      assumedBy: new iam.ServicePrincipal("glue.amazonaws.com"),
    });

    glueCrawlerRole.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName(
        "service-role/AWSGlueServiceRole"
      )
    );
    props.processedDataBucket.grantRead(glueCrawlerRole);

    // ----------------------------
    // 2. Glue Job Role
    // ----------------------------
    const glueJobRole = new iam.Role(this, "GlueJobRole", {
      assumedBy: new iam.ServicePrincipal("glue.amazonaws.com"),
    });

    glueJobRole.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName(
        "service-role/AWSGlueServiceRole"
      )
    );

    props.processedDataBucket.grantReadWrite(glueJobRole);
    props.transformedDataBucket.grantReadWrite(glueJobRole);

    // ----------------------------
    // 3. Glue Database
    // ----------------------------
    const glueDatabase = new glue.CfnDatabase(this, "GlueDatabase", {
      catalogId: cdk.Aws.ACCOUNT_ID,
      databaseInput: {
        name: "demo-glue-database",
      },
    });

    // ----------------------------
    // 4. Glue Crawler
    // ----------------------------
    const glueCrawler = new glue.CfnCrawler(this, "GlueCrawler", {
      name: "demo-glue-crawler",
      databaseName: glueDatabase.databaseName,
      role: glueCrawlerRole.roleArn,
      targets: {
        s3Targets: [
          {
            path: `s3://${props.processedDataBucket.bucketName}/`,
          },
        ],
      },
    });

    // add dependency
    glueCrawler.addDependency(glueDatabase);

    // ----------------------------
    // 5. Deploy Glue ETL Script to S3
    // ----------------------------
    new s3Deploy.BucketDeployment(this, "DeployGlueScript", {
      sources: [s3Deploy.Source.asset(path.join(__dirname, "../glue"))],
      destinationBucket: props.processedDataBucket,
      destinationKeyPrefix: "scripts/",
    });

    // ----------------------------
    // 6. Glue Job
    // ----------------------------
    new glue.CfnJob(this, "GlueTransformJob", {
      name: "demo-glue-job",
      role: glueJobRole.roleArn,
      command: {
        name: "glueetl",
        pythonVersion: "3",
        scriptLocation: `s3://${props.processedDataBucket.bucketName}/scripts/glue_job.py`,
      },
      defaultArguments: {
        "--INPUT_BUCKET": `s3://${props.processedDataBucket.bucketName}/processed/`,
        "--OUTPUT_BUCKET": `s3://${props.transformedDataBucket.bucketName}/`,
        "--job-language": "PYTHON",
        "--TempDir": `s3://${props.processedDataBucket.bucketName}/temp/`,
      },
      glueVersion: "5.0",
      numberOfWorkers: 2,
      workerType: "G.1X",
      timeout: 480,
      maxRetries: 0,
      executionProperty: {
        maxConcurrentRuns: 1,
      },
    });
  }
}
