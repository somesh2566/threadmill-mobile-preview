"""Serve docs/ like `python -m http.server`, but tell the browser never to reuse
an old copy, so a page opened from inside the phone always shows the latest build.

Usage: python tools/serve_nocache.py [port] [directory]
"""
import functools
import http.server
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5343
ROOT = sys.argv[2] if len(sys.argv) > 2 else "docs"


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCache, directory=ROOT)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        print(f"Serving {ROOT} on http://127.0.0.1:{PORT} (no cache)")
        httpd.serve_forever()
