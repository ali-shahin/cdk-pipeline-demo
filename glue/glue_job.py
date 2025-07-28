import sys
from pyspark.context import SparkContext
from awsglue.transforms import *
from awsglue.utils import getResolvedOptions
from awsglue.context import GlueContext
from awsglue.transforms import ApplyMapping

sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session

# Parameters
args = getResolvedOptions(sys.argv, [
    'JOB_NAME', 
    'INPUT_BUCKET', 
    'OUTPUT_BUCKET'
])
processedDataBucket = args['INPUT_BUCKET']
outputDataBucket = args['OUTPUT_BUCKET']

# read data from processed bucket
processedData = glueContext.create_dynamic_frame.from_options(
    connection_type = "s3",
    connection_options = {
        "paths": [processedDataBucket],
        "recurse": True
    },
    format = "json"
)

# Debug
# processed_df = processedData.toDF()
# print(f'input data schema: {processed_df.schema}')
# print(f'input data count: {processedData.count()}')

# perform transformation
transformedData = ApplyMapping.apply(
    frame=processedData,
    mappings=[
        ("id", "long", "id", "long"),
        ("timestamp", "double", "timestamp", "double")
    ]
)

# Debug
# transformed_df = transformedData.toDF()
# transformed_df.show(5)

# write data to transformed bucket
glueContext.write_dynamic_frame.from_options(
    frame = transformedData,
    connection_type = "s3",
    connection_options = {
        "path": outputDataBucket,
        "partitionKeys": ["id"],
    },
    format = "json"
)
