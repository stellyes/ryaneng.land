"""Add and remove announcements and pictures. API Gateway checks the Cognito login before this runs."""
import base64
import json
import os
import uuid
from datetime import datetime, timezone

FEED = "private/feed.json"  # every post; CloudFront cannot read this
PUBLIC_FEED = "content/feed.json"
PUBLIC_PICTURES = 6
MAX_IMAGE = 3_000_000  # the app resizes photos to well under this


def _s3():
    import boto3  # in the Lambda runtime; imported late so tests need no AWS SDK

    return boto3.client("s3")


def reply(status, body):
    return {"statusCode": status, "headers": {"Content-Type": "application/json"}, "body": json.dumps(body)}


def web_url(value):
    value = (value or "").strip()
    if value and not value.lower().startswith(("https://", "mailto:")):
        raise ValueError("Links must start with https:// or mailto:")
    return value


def handler(event, context):
    s3, bucket = _s3(), os.environ["CONTENT_BUCKET"]
    method = event["requestContext"]["http"]["method"]
    # A read that fails must raise: saving over an unread feed would erase it.
    feed = json.loads(s3.get_object(Bucket=bucket, Key=FEED)["Body"].read())
    if method == "GET":
        return reply(200, feed)

    removed = None
    if method == "DELETE":
        wanted = event["pathParameters"]["id"]
        for kind in ("announcements", "pictures"):
            for item in [i for i in feed[kind] if i["id"] == wanted]:
                feed[kind].remove(item)
                removed = item.get("image")
    else:
        try:
            data = json.loads(event.get("body") or "")
            item = {"id": uuid.uuid4().hex, "date": datetime.now(timezone.utc).isoformat()}
            if data["type"] == "announcement":
                item["text"] = data["text"].strip()[:5000]
                if not item["text"]:
                    raise ValueError("Write something first")
                item["url"] = web_url(data.get("url"))
                feed["announcements"].insert(0, item)
            elif data["type"] == "picture":
                image = base64.b64decode(data["image"], validate=True)
                if not image.startswith(b"\xff\xd8\xff") or len(image) > MAX_IMAGE:
                    raise ValueError("The picture must be a JPEG under 3 MB")
                item["image"] = f"content/{item['id']}.jpg"
                item["caption"] = data.get("caption", "").strip()[:2000]
                s3.put_object(Bucket=bucket, Key=item["image"], Body=image, ContentType="image/jpeg",
                              CacheControl="public, max-age=86400")
                feed["pictures"].insert(0, item)
            else:
                raise ValueError("Unknown type")
        except (ValueError, KeyError, TypeError, AttributeError) as error:
            return reply(400, {"error": str(error)})

    # shortcut: no write lock; fine for one author, add S3 IfMatch if several people ever post
    public = {**feed, "pictures": feed["pictures"][:PUBLIC_PICTURES]}
    for key, content in ((FEED, feed), (PUBLIC_FEED, public)):
        s3.put_object(Bucket=bucket, Key=key, Body=json.dumps(content), ContentType="application/json",
                      CacheControl="public, max-age=20")
    if removed:
        s3.delete_object(Bucket=bucket, Key=removed)
    return reply(200, feed)
