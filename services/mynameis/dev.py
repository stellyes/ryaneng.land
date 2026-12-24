"""Local preview: python dev.py, then open http://127.0.0.1:8000. Refresh to see edits.

/now-playing and /content/ are fetched from the live site, so no Spotify credentials are needed here.
"""
import urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/now-playing" and not self.path.startswith("/content/"):
            return super().do_GET()
        with urllib.request.urlopen(f"https://mynameis.ryaneng.land{self.path}", timeout=10) as reply:
            body = reply.read()
        self.send_response(200)
        self.send_header("Content-Type", reply.headers["Content-Type"])
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # a plain refresh always shows the latest files
        super().end_headers()


ThreadingHTTPServer(("127.0.0.1", 8000), partial(Handler, directory=Path(__file__).parent / "site")).serve_forever()
