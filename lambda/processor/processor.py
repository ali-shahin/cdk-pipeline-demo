import json
import boto3
import os
import base64

s3 = boto3.client('s3')
bucket_name = os.environ['S3_BUCKET_NAME']

def handler(event, context):
    if not bucket_name:
        print("Error: S3_BUCKET_NAME environment variable is not set.")
        return
    
    for record in event['Records']:
        payload = base64.b64decode(record['kinesis']['data']).decode('utf-8')
        data = json.loads(payload)

        s3.put_object(
            Body=json.dumps(data),
            Bucket=bucket_name, 
            Key=f"processed/{data['id']}_{data['timestamp']}.json"
        )

        print(f"Processed {data['id']}")
