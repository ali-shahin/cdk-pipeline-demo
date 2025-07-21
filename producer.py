# generate data for kinesis stream
import json
import random
import time
import boto3

kinesis = boto3.client('kinesis')
stream_name = 'raw-stream'

while True:
    data = {
        "id": random.randint(1, 100),
        "timestamp": time.time()
    }
    print(json.dumps(data))
    kinesis.put_record(
        StreamName=stream_name,
        Data=json.dumps(data),
        PartitionKey=str(data['id'])
    )
    time.sleep(1)