"""
Mock AWS Server with Pre-created Resources
-------------------------------------------
Run this server first. It will create SQS queues and S3 buckets automatically.
"""

import boto3
import time
from moto.server import ThreadedMotoServer

# Configuration - customize these for your needs
PORT = 4566
REGION = 'ap-south-1'
QUEUES_TO_CREATE = [
    'DRL-DOCUMENT-AI-DEV',
    # Add more queue names here
]
BUCKETS_TO_CREATE = [
    'drl-document-ai-dev',
    # Add more bucket names here
]


def initialize_resources():
    """Create queues and buckets after server starts"""
    print("\n🔧 Initializing AWS resources...")
    
    # Wait a moment for server to be fully ready
    time.sleep(1)
    
    # Create boto3 clients pointing to mock server
    sqs = boto3.client(
        'sqs',
        region_name=REGION,
        endpoint_url=f'http://localhost:{PORT}',
        aws_access_key_id='testing',
        aws_secret_access_key='testing'
    )
    
    s3 = boto3.client(
        's3',
        region_name=REGION,
        endpoint_url=f'http://localhost:{PORT}',
        aws_access_key_id='testing',
        aws_secret_access_key='testing'
    )
    
    # Create SQS queues
    print("\n📬 Creating SQS queues...")
    for queue_name in QUEUES_TO_CREATE:
        try:
            response = sqs.create_queue(
                QueueName=queue_name,
                Attributes={
                    'DelaySeconds': '0',
                    'MessageRetentionPeriod': '86400',
                    'VisibilityTimeout': '30'
                }
            )
            queue_url = response['QueueUrl']
            print(f"   ✅ Created queue: {queue_name}")
            print(f"      URL: {queue_url}")
        except Exception as e:
            print(f"   ⚠️  Failed to create {queue_name}: {e}")
    
    # Create S3 buckets
    print("\n🪣 Creating S3 buckets...")
    for bucket_name in BUCKETS_TO_CREATE:
        try:
            s3.create_bucket(
                Bucket=bucket_name,
                CreateBucketConfiguration={'LocationConstraint': REGION}
            )
            print(f"   ✅ Created bucket: {bucket_name}")
        except Exception as e:
            print(f"   ⚠️  Failed to create {bucket_name}: {e}")
    
    print("\n" + "=" * 60)
    print("✅ ALL RESOURCES READY!")
    print("=" * 60)
    print(f"\nMock server running at: http://localhost:{PORT}")
    print(f"\nSet these environment variables in your application:")
    print(f"   AWS_ENDPOINT_URL=http://localhost:{PORT}")
    print(f"   AWS_ACCESS_KEY_ID=testing")
    print(f"   AWS_SECRET_ACCESS_KEY=testing")
    print(f"   AWS_DEFAULT_REGION={REGION}")
    print("\n" + "=" * 60)
    print("Press Ctrl+C to stop the server")
    print("=" * 60 + "\n")


def main():
    print("=" * 60)
    print("   MOCK AWS SERVER WITH PRE-CREATED RESOURCES")
    print("=" * 60)
    print(f"\n🚀 Starting mock AWS server on port {PORT}...\n")
    
    # Start the moto server
    server = ThreadedMotoServer(port=PORT, verbose=False)
    server.start()
    
    # Initialize resources (queues and buckets)
    initialize_resources()
    
    try:
        # Keep server running
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Stopping mock AWS server...")
        server.stop()
        print("✅ Server stopped successfully!\n")


if __name__ == '__main__':
    # Check if moto[server] is installed
    try:
        from moto.server import ThreadedMotoServer
        print("✅ moto[server] library found\n")
    except ImportError:
        print("❌ moto[server] not found!")
        print("\nInstall with: pip install moto[server]")
        exit(1)
    
    main()
