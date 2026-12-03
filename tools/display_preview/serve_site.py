#!/usr/bin/env python3
"""Static local Flan site; only UF2 generation uses the optional native service."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import mimetypes
import json
import signal
import re
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parents[2]


class LocalServer(ThreadingHTTPServer):
    # Several tabs and the offline cache fetch modules concurrently. The default
    # five-connection backlog drops bursts before a handler can accept them.
    request_queue_size = 128


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, data, kind, disposition=None):
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if disposition:
            self.send_header('Content-Disposition', disposition)
        self.end_headers()
        self.wfile.write(data)

    def native(self, path, body=None):
        native = f'http://127.0.0.1:{self.server.native_port}'
        request = Request(native + path, data=body,
                          headers={'Content-Type': 'application/json', 'Origin': native, 'X-Flan-Token':self.headers.get('X-Flan-Token','')})
        try:
            with urlopen(request, timeout=60 if path.startswith('/api/flash/') else 15) as response:
                data, kind = response.read(), response.headers.get('Content-Type', 'application/octet-stream')
                if kind.startswith('text/html'):
                    data = data.replace(b'src="/app.js"', b'src="/configure/app.js"').replace(b'href="/style.css"', b'href="/configure/style.css"')
                self.reply(response.status, data, kind, response.headers.get('Content-Disposition'))
        except HTTPError as error:
            self.reply(error.code, error.read(), 'application/json')
        except URLError:
            self.reply(503, b'Native preview is starting. Retry shortly.', 'text/plain')

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path == '/api/flash':
            if self.headers.get('Host') not in {f'127.0.0.1:{self.server.server_port}',f'localhost:{self.server.server_port}'}:
                return self.reply(403,b'Local host required','text/plain')
            return self.native(path)
        if re.fullmatch(r'/api/firmware-build(?:/[0-9a-f]{64}(?:/[a-z0-9.-]+)?)?', path):
            return self.native(path)
        if path == '/configure':
            self.send_response(302); self.send_header('Location', '/configure/' + ('?' + urlsplit(self.path).query if urlsplit(self.path).query else '')); self.end_headers(); return
        site = ROOT / 'build/browser-site'
        root = site
        target = (root / path.lstrip('/')).resolve()
        if target.is_dir(): target = target / 'index.html'
        if not target.is_relative_to(root.resolve()) or not target.is_file():
            # Local builds may overlay only the homepage/configurator assets.
            target = (ROOT / 'docs' / path.lstrip('/')).resolve()
            if target.is_dir(): target = target / 'index.html'
            if not target.is_relative_to((ROOT / 'docs').resolve()) or not target.is_file():
                return self.reply(404, b'Not found', 'text/plain')
        data = target.read_bytes()
        self.reply(200, data, mimetypes.guess_type(target)[0] or 'application/octet-stream')

    def do_POST(self):
        allowed = {f'http://127.0.0.1:{self.server.server_port}', f'http://localhost:{self.server.server_port}'}
        if self.headers.get('Origin') not in allowed | {None}:
            return self.reply(403, b'Local preview only', 'text/plain')
        if self.path not in ('/api/frame', '/api/ported-frame', '/api/firmware-build', '/api/flash/prepare', '/api/flash/write'):
            return self.reply(404, b'Not found', 'text/plain')
        if self.path.startswith('/api/flash/') and (self.headers.get('Origin') not in allowed or self.headers.get('Host') not in {f'127.0.0.1:{self.server.server_port}',f'localhost:{self.server.server_port}'}):
            return self.reply(403,b'Local origin required','text/plain')
        if (self.path == '/api/firmware-build' or self.path.startswith('/api/flash/')) and self.headers.get('Content-Type', '').split(';')[0].lower() != 'application/json':
            return self.reply(400, b'Expected JSON', 'text/plain')
        try:
            size = int(self.headers.get('Content-Length', 0))
        except ValueError:
            return self.reply(400, b'Invalid state', 'text/plain')
        if not 0 < size <= 65536:
            return self.reply(400, b'Invalid state', 'text/plain')
        self.native(self.path, self.rfile.read(size))

    def log_message(self, *_args):
        pass


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8770)
    parser.add_argument('--native-port', type=int, default=8766)
    args = parser.parse_args()
    server = LocalServer(('127.0.0.1', args.port), Handler)
    server.native_port = args.native_port
    def shutdown(_signal, _frame):
        raise KeyboardInterrupt
    signal.signal(signal.SIGTERM, shutdown)
    print(f'Flan local site: http://127.0.0.1:{args.port}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
