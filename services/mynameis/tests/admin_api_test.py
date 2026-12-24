# python tests/admin_api_test.py
import base64, io, json, os, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "admin_api"))
import index

class S3:
    store = {index.FEED: json.dumps({"announcements": [], "pictures": []})}
    def get_object(self, Bucket, Key):
        return {"Body": io.BytesIO(self.store[Key].encode())}
    def put_object(self, Bucket, Key, Body, **_):
        self.store[Key] = Body
    def delete_object(self, Bucket, Key):
        del self.store[Key]

index._s3 = S3
os.environ["CONTENT_BUCKET"] = "b"

def call(method, body=None, item=None):
    event = {"requestContext": {"http": {"method": method}}, "body": json.dumps(body), "pathParameters": {"id": item}}
    result = index.handler(event, None)
    return result["statusCode"], json.loads(result["body"])

status, feed = call("POST", {"type": "announcement", "text": " hi ", "url": ""})
assert status == 200 and feed["announcements"][0]["text"] == "hi"
for bad in ({"type": "announcement", "text": " "}, {"type": "announcement", "text": "x", "url": "javascript:1"},
            {"type": "picture", "image": base64.b64encode(b"<svg>").decode()}, {"type": "nope"}, None):
    assert call("POST", bad)[0] == 400
status, feed = call("POST", {"type": "picture", "caption": "c", "image": base64.b64encode(b"\xff\xd8\xffdata").decode()})
picture = feed["pictures"][0]
assert status == 200 and picture["image"] in S3.store
status, feed = call("DELETE", item=picture["id"])
assert feed["pictures"] == [] and picture["image"] not in S3.store and len(feed["announcements"]) == 1
for n in range(8):
    status, feed = call("POST", {"type": "picture", "caption": str(n), "image": base64.b64encode(b"\xff\xd8\xffdata").decode()})
assert len(feed["pictures"]) == 8
shown = json.loads(S3.store[index.PUBLIC_FEED])["pictures"]
assert [p["caption"] for p in shown] == ["7", "6", "5", "4", "3", "2"]
status, feed = call("DELETE", item=shown[0]["id"])
assert [p["caption"] for p in json.loads(S3.store[index.PUBLIC_FEED])["pictures"]][-1] == "1"
print("ok")
