import boto3
import json
import os

kinesis = boto3.client('kinesis')
stream_name = os.environ['STREAM_NAME']

def handler(event, context):
    if not stream_name:
        print("Error: STREAM_NAME environment variable is not set.")
        return

    if 'Records' in event and event['Records']:
        for record in event['Records']:
            try:
                # Process only INSERT events
                if record['eventName'] == 'INSERT':
                    new_image = record['dynamodb']['NewImage']

                    # Ensure required fields are present
                    if 'id' in new_image and 'timestamp' in new_image:
                        data = {
                            "id": new_image['id']['S'],
                            "timestamp": new_image['timestamp']['S']
                        }

                        response = kinesis.put_record(
                            StreamName=stream_name,
                            Data=json.dumps(data),
                            PartitionKey=str(data['id'])
                        )
                        print(f"Data sent to Kinesis: {data}, response: {response}")
                    else:
                        print(f"Missing required fields in NewImage: {new_image}")
            except Exception as e:
                print(f"Error processing record: {json.dumps(record)}. Exception: {str(e)}")
    else:
        print("Received event with no Records:", json.dumps(event, indent=2))
