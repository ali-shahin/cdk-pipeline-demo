# CDK Pipeline Demo

This project demonstrates a serverless data pipeline using AWS CDK and TypeScript. It showcases how to build a scalable, real-time data processing architecture leveraging AWS services such as Lambda, DynamoDB, Kinesis Data Streams, S3, and AWS Glue.

## Pipeline Flow

This project implements a serverless data pipeline using AWS CDK and TypeScript. The architecture is designed for real-time data ingestion, processing, and transformation, leveraging fully managed AWS services for scalability and reliability.

**Key Components:**

- **Producer Lambda:** Periodically generates and inserts data into DynamoDB.
- **DynamoDB with Streams:** Stores raw data and emits change events for new records.
- **Stream Lambda:** Consumes DynamoDB Stream events and forwards data to Kinesis Data Streams.
- **Kinesis Data Streams (KDS):** Provides a scalable, real-time streaming platform.
- **Processor Lambda:** Processes and transforms streaming data from KDS, then stores results in S3.
- **Amazon S3:** Serves as the data lake for processed and transformed data.
- **AWS Glue (Crawler & ETL):** Crawls S3 data, updates the Glue Data Catalog, and runs ETL jobs to further transform and organize data for analytics.

This end-to-end pipeline enables automated, near real-time data movement and transformation, making it suitable for analytics, reporting, and machine learning workloads.

### Flow Overview

1. **Data Generation:**

   - The Producer Lambda function is scheduled (e.g., every minute) using an Amazon EventBridge rule to generate new data records.
   - Each invocation creates a new item and writes it to a DynamoDB table.

2. **Change Capture and Streaming:**

   - DynamoDB Streams are enabled on the table to capture every `INSERT` operation.
   - The Stream Lambda is triggered by new records appearing in the DynamoDB Stream.
   - The Stream Lambda reads the change records and pushes the relevant data into a Kinesis Data Stream (KDS) for further processing.

3. **Real-Time Processing:**

   - The Processor Lambda is configured as a consumer of the Kinesis Data Stream.
   - As new records arrive in KDS, the Processor Lambda is invoked to process, transform, or enrich the data as needed.
   - The processed data is then written to an S3 bucket for storage and downstream analytics.

4. **Data Cataloging and Transformation:**
   - An AWS Glue Crawler is scheduled or triggered to crawl the S3 bucket, inferring the schema and updating the AWS Glue Data Catalog.
   - An AWS Glue ETL (Extract, Transform, Load) job or script is run to further transform, clean, or aggregate the data as required by your use case.
   - The transformed data is written to a new S3 location, ready for analytics, reporting, or machine learning.

## Deployment

To deploy this pipeline, ensure you have the AWS CDK installed and configured with your AWS credentials. Then, run the following command:

```bash
npx cdk deploy
```

This will deploy the entire stack, including all Lambda functions, DynamoDB tables, Kinesis Data Streams, S3 buckets, and AWS Glue resources.

## Cleanup

To clean up the resources created by this stack, you can run:

```bash
npx cdk destroy
```

This command will remove all resources defined in the stack, ensuring you do not incur any unnecessary costs.

## Prerequisites

- **AWS Account:** Ensure you have an active AWS account with the necessary permissions to create and manage the resources defined in this stack.
- **AWS CLI:** Install and configure the AWS Command Line Interface (CLI) with your credentials.
- **Node.js and npm:** Ensure you have Node.js (version 14.x or later) and npm installed on your machine.
- **AWS CDK:** Install the AWS CDK globally using npm:

```bash
npm install -g aws-cdk
```

- **TypeScript:** Ensure TypeScript is installed in your project:

```bash
npm install --save-dev typescript
```

- **Dependencies:** Install the necessary dependencies for your CDK project:

```bash
npm install
```

## Additional Resources

- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/latest/guide/workshop.html)
- [AWS Lambda Documentation](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)
- [DynamoDB Streams Documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html)
- [Kinesis Data Streams Documentation](https://docs.aws.amazon.com/streams/latest/dev/introduction.html)
- [AWS Glue Documentation](https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html)
- [Amazon S3 Documentation](https://docs.aws.amazon.com/s3/index.html)
