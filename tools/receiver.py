# Localhost-only receiver for refreshing the mockup's page copies.
# The in-app browser, on a threadmillhomelinen.com tab, fetches each store page
# (as a normal visitor would) and POSTs the HTML here, so the pages never pass
# through chat. Saves to raw/<path with / as __>.html, which build.py reads.
#   python tools/receiver.py        (port 5342)
import http.server, os, re, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "raw")
os.makedirs(RAW, exist_ok=True)


class H(http.server.BaseHTTPRequestHandler):
    def cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def do_GET(self):
        self.send_response(200); self.cors(); self.end_headers()
        self.wfile.write(b"receiver ok")

    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        path = (q.get("path") or [""])[0]
        if not re.fullmatch(r"/[a-z0-9/_-]*", path):
            self.send_response(400); self.cors(); self.end_headers(); return
        name = (path.strip("/").replace("/", "__") or "home") + ".html"
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        with open(os.path.join(RAW, name), "wb") as f:
            f.write(body)
        self.send_response(200); self.cors(); self.end_headers()
        self.wfile.write(f"saved {name} {len(body)} bytes".encode())

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(("127.0.0.1", 5342), H).serve_forever()
