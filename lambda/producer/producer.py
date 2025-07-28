# generate data, then send to dynamodb
import boto3
import random
import datetime
import os

dynamodb = boto3.client('dynamodb')
table_name = os.environ['DYNAMODB_TABLE_NAME']

def handler(event, context):
    if not table_name:
        print("Error: DYNAMODB_TABLE_NAME environment variable is not set.")
        return

    # generate random data
    data = {
        "id": random.randint(1, 100),
        "timestamp": datetime.datetime.now().isoformat()+"Z"
    }

    # send data to dynamodb
    response = dynamodb.put_item(
        TableName=table_name,
        Item={
            'id': {'S': str(data['id'])},
            'timestamp': {'S': str(data['timestamp'])}
        }
    )

    print(f"Data sent to DynamoDB: {data}, response: {response}")