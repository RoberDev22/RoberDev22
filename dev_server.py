#!/usr/bin/env python3
import http.server
import json
import os
import socketserver
import threading
import time
from urllib.parse import urlparse

PORT = 4173
WATCH_FILES = ["index.html", "app.js", "styles.css"]
clients = set()

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == '/__reload':
            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream')
            self.send_header('Cache-Control', 'no-cache')
            self.send_header('Connection', 'keep-alive')
            self.end_headers()
            clients.add(self.wfile)
            try:
                while True:
                    time.sleep(30)
                    self.wfile.write(b': ping\n\n')
                    self.wfile.flush()
            except Exception:
                clients.discard(self.wfile)
            return
        return super().do_GET()

def watch_files():
    mtimes = {f: os.path.getmtime(f) for f in WATCH_FILES if os.path.exists(f)}
    while True:
        time.sleep(1)
        changed = False
        for f in WATCH_FILES:
            if not os.path.exists(f):
                continue
            m = os.path.getmtime(f)
            if mtimes.get(f) != m:
                mtimes[f] = m
                changed = True
        if changed:
            dead = []
            for client in list(clients):
                try:
                    client.write(b'data: reload\n\n')
                    client.flush()
                except Exception:
                    dead.append(client)
            for d in dead:
                clients.discard(d)

if __name__ == '__main__':
    print(f"Dev server with autoreload on http://localhost:{PORT}")
    threading.Thread(target=watch_files, daemon=True).start()
    with socketserver.ThreadingTCPServer(("", PORT), Handler) as httpd:
        httpd.serve_forever()
