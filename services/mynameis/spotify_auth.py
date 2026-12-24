"""One-time Spotify sign-in; stores the credentials in AWS. Re-run every 6 months.

Needs SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in the repo's .env, and
http://127.0.0.1:8888/callback registered as a redirect URI on the Spotify app.
"""
import json
import secrets
import subprocess
import sys
import tempfile
import urllib.parse
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "now_playing"))
from index import token_request  # noqa: E402

REDIRECT = "http://127.0.0.1:8888/callback"
env = dict(
    line.split("=", 1)
    for line in (HERE.parents[1] / ".env").read_text(encoding="utf-8-sig").splitlines()
    if "=" in line and not line.lstrip().startswith("#")
)
client_id, client_secret = (
    env.get(name, "").strip().strip("\"'") for name in ("SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET")
)
if not client_id or not client_secret:
    sys.exit("Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env first.")

state = secrets.token_urlsafe(16)
result = {}


class Callback(BaseHTTPRequestHandler):
    def do_GET(self):
        query = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(self.path).query))
        if query.get("state") == state:
            result.update(query)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"Done. You can close this tab.")

    def log_message(self, *args):  # the request line holds the one-time code
        pass


server = HTTPServer(("127.0.0.1", 8888), Callback)
webbrowser.open("https://accounts.spotify.com/authorize?" + urllib.parse.urlencode({
    "response_type": "code", "client_id": client_id, "redirect_uri": REDIRECT,
    "scope": "user-read-currently-playing user-read-recently-played", "state": state,
}))
print("Approve access in your browser...")
while not result:
    server.handle_request()
if "code" not in result:
    sys.exit(f"Spotify refused: {result.get('error')}")

tokens = token_request(client_id, client_secret, {
    "grant_type": "authorization_code", "code": result["code"], "redirect_uri": REDIRECT,
})
value = json.dumps({"client_id": client_id, "client_secret": client_secret, "refresh_token": tokens["refresh_token"]})

# Through a temporary file so the secrets never appear in a process listing.
with tempfile.TemporaryDirectory() as folder:
    request = Path(folder) / "put.json"
    request.write_text(json.dumps({
        "Name": "/mynameis/spotify", "Value": value, "Type": "SecureString", "Overwrite": True,
    }))
    subprocess.run(
        ["aws", "ssm", "put-parameter", "--region", "us-east-1", "--cli-input-json", request.as_uri().replace("file:///", "file://")],
        check=True,
    )
print("Saved to AWS.")
