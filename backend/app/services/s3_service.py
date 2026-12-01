
import boto3

from app.core.config import settings


# Ensure both credentials are provided together.
if bool(settings.AWS_ACCESS_KEY_ID) != bool(settings.AWS_SECRET_ACCESS_KEY):
    raise ValueError(
        "AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY must be provided together."
    )

# Use explicit credentials for local development.
# On EC2, use the attached IAM role automatically.
aws_credentials = {}

if settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY:
    aws_credentials = {
        "aws_access_key_id": settings.AWS_ACCESS_KEY_ID,
        "aws_secret_access_key": settings.AWS_SECRET_ACCESS_KEY,
    }


s3_client = boto3.client(
    "s3",
    region_name=settings.AWS_REGION,
    **aws_credentials,
)

AWS_S3_BUCKET = settings.AWS_S3_BUCKET


def upload_file_to_s3(
    file_content: bytes,
    object_key: str,
    content_type: str,
) -> None:
    s3_client.put_object(
        Bucket=AWS_S3_BUCKET,
        Key=object_key,
        Body=file_content,
        ContentType=content_type,
    )


def generate_presigned_url(object_key: str, expires_in: int = 900) -> str:
    """Short-lived read URL, so the bucket can stay private."""
    return s3_client.generate_presigned_url(
        "get_object",
        Params={"Bucket": AWS_S3_BUCKET, "Key": object_key},
        ExpiresIn=expires_in,
    )


def delete_file_from_s3(object_key: str) -> None:
    s3_client.delete_object(
        Bucket=AWS_S3_BUCKET,
        Key=object_key,
    )
