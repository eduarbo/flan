#!/usr/bin/env python3
"""Loopback-only live nice!view preview; runs the original native renderer per frame."""
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import argparse
import base64
import json
import mimetypes
from pathlib import Path
import subprocess
import signal
import re
from urllib.parse import unquote, urlsplit
from ported import Workers
from firmware_jobs import BuildJobs, BusyError
from flash_device import Flasher

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
BUILD = ROOT / 'build/display-preview'
ported = Workers()
firmware_jobs = BuildJobs()
flasher = Flasher()


def integer(value, low, high):
    if type(value) is not int or not low <= value <= high:
        raise ValueError('Invalid state value')
    return value


def render(side, state):
    args = [integer(state['battery'], 0, 100), integer(state['usb'], 0, 1),
            integer(state['ble'], 0, 1), integer(state['profile'], 0, 4),
            integer(state['bonded'], 0, 31), integer(state['connected'], 0, 31),
            integer(state['layer'], 0, 3), integer(state['link'], 0, 1),
            integer(state['art'], 0, 1)]
    history = state['wpm']
    if type(history) is not list or len(history) != 10:
        raise ValueError('Expected ten WPM samples')
    history = [integer(x, 0, 255) for x in history]
    result = subprocess.run([str(BUILD / side / 'preview'), *map(str, args),
                             ','.join(map(str, history))], capture_output=True, timeout=5)
    if result.returncode or len(result.stdout) != 1360:
        raise RuntimeError('Native renderer failed')
    return {'frame': base64.b64encode(result.stdout).decode(), 'metrics': json.loads(result.stderr)}


class Handler(BaseHTTPRequestHandler):
    def respond(self, status, data, content_type, download=None):
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if download:
            self.send_header('Content-Disposition', f'attachment; filename="{download}"')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path == '/api/flash':
            if self.headers.get('Host') not in {f'127.0.0.1:{self.server.server_port}',f'localhost:{self.server.server_port}'}:
                return self.respond(403,b'Local host required','text/plain')
            return self.respond(200,json.dumps(flasher.status()).encode(),'application/json')
        if path == '/api/firmware-build':
            return self.respond(200, json.dumps(firmware_jobs.availability()).encode(), 'application/json')
        match = re.fullmatch(r'/api/firmware-build/([0-9a-f]{64})(?:/([a-z0-9.-]+))?', path)
        if match:
            job_id, name = match.groups()
            try:
                if name:
                    data = firmware_jobs.download(job_id, name)
                    return self.respond(200, data, mimetypes.guess_type(name)[0] or 'application/octet-stream', name)
                return self.respond(200, json.dumps(firmware_jobs.status(job_id)).encode(), 'application/json')
            except (OSError, ValueError, KeyError):
                return self.respond(404, b'{"error":"Build or download unavailable"}', 'application/json')
        if path == '/health':
            return self.respond(200, b'{"status":"ready","engine":"native-zmk-lvgl"}', 'application/json')
        files = {'/': BUILD / 'live/index.html', '/demo.html': BUILD / 'live/demo.html',
                 '/app.js': BUILD / 'live/app.js', '/configure.js': BUILD / 'live/configure.js',
                 '/wasm-worker.js': BUILD / 'live/wasm-worker.js',
                 **{'/' + name: HERE / 'live' / name for name in ('style.css', 'site.css', 'configure.css')},
                 '/favicon.ico': ROOT / 'docs/favicon.ico',
                 '/assets/Fraunces.woff2': ROOT / 'docs/assets/fonts/Fraunces-latin.woff2'}
        files.update({'/wasm/' + name: BUILD / 'wasm' / name for name in
                      [f'{profile}-{side}.{ext}' for profile in ('stock', 'companions') for side in ('left', 'right') for ext in ('mjs', 'wasm')]})
        files.update({'/wasm/keymap-eduarbo.' + ext: BUILD / 'wasm' / ('keymap-eduarbo.' + ext) for ext in ('mjs', 'wasm')})
        files.update({'/assets/fonts/' + font: ROOT / 'docs/assets/fonts' / font for font in ('Fraunces-latin.woff2', 'Inter-latin.woff2', 'JetBrainsMono-latin.woff2')})
        files.update({f'/previews/{design}-{side}-{theme}.png': BUILD / f'ported-{design}-{side}-{theme}.png'
                      for design in range(33) if design not in (9,17,18) for side in ('left', 'right') for theme in ('light', 'dark')})
        assets = json.loads((BUILD / 'live/assets.json').read_text())
        files.update({'/assets/' + name: ROOT / 'docs/assets' / name for name in assets.values()})
        companions = json.loads((BUILD / 'live/companion-assets.json').read_text())
        files.update({url: ROOT / 'build/display-concepts/characters' / name
                      for url, name in companions.items()})
        target = files.get(path)
        if not target or not target.is_file():
            return self.respond(404, b'Not found', 'text/plain')
        return self.respond(200, target.read_bytes(), mimetypes.guess_type(target)[0] or 'application/octet-stream')

    def do_POST(self):
        if self.path not in ('/api/frame', '/api/ported-frame', '/api/firmware-build', '/api/flash/prepare', '/api/flash/write'):
            return self.respond(404, b'Not found', 'text/plain')
        origin = self.headers.get('Origin')
        allowed = {f'http://127.0.0.1:{self.server.server_port}', f'http://localhost:{self.server.server_port}'}
        if origin is not None and origin not in allowed:
            return self.respond(403, b'Local preview only', 'text/plain')
        if self.path.startswith('/api/flash/') and (origin not in allowed or self.headers.get('Host') not in {f'127.0.0.1:{self.server.server_port}',f'localhost:{self.server.server_port}'}):
            return self.respond(403,b'Local origin required','text/plain')
        try:
            size = int(self.headers.get('Content-Length', 0))
            if not 0 < size <= 65536:
                raise ValueError('Invalid request size')
            data = json.loads(self.rfile.read(size))
            if self.path.startswith('/api/flash/'):
                if self.headers.get('Content-Type') != 'application/json': raise ValueError('Expected JSON')
                flasher.authorize(self.headers.get('X-Flan-Token'))
                result=flasher.prepare(data) if self.path.endswith('/prepare') else flasher.write(data)
                return self.respond(200,json.dumps(result).encode(),'application/json')
            if self.path == '/api/firmware-build':
                if self.headers.get('Content-Type', '').split(';')[0].lower() != 'application/json' or type(data) is not dict or set(data) != {'configuration'}:
                    raise ValueError('Invalid build request')
                result = firmware_jobs.submit(data['configuration'])
                return self.respond(200 if result['stage'] == 'ready' else 202, json.dumps(result).encode(), 'application/json')
            if self.path == '/api/ported-frame':
                frames = ported.render(data, integer)
                return self.respond(200, json.dumps(frames).encode(), 'application/json')
            with ThreadPoolExecutor(max_workers=2) as pool:
                futures = {side: pool.submit(render, side, data[side]) for side in ('left', 'right')}
                frames = {side: f.result() for side, f in futures.items()}
            self.respond(200, json.dumps(frames).encode(), 'application/json')
        except PermissionError as error:
            self.respond(403,json.dumps({'error':str(error)}).encode(),'application/json')
        except OSError:
            self.respond(409,b'{"error":"No se pudo completar el acceso a la unidad. Comprueba el teclado antes de reintentar."}','application/json')
        except BusyError as error:
            self.respond(409, json.dumps({'error': str(error)}).encode(), 'application/json')
        except (ValueError, KeyError, TypeError) as error:
            self.respond(400, json.dumps({'error':str(error) if self.path.startswith('/api/flash/') else 'Configuración no válida'}).encode(), 'application/json')
        except (RuntimeError, subprocess.TimeoutExpired):
            self.respond(500, b'{"error":"Native renderer failed"}', 'application/json')

    def log_message(self, *_args):
        pass


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8765)
    args = parser.parse_args()
    for file in (BUILD / 'left/preview', BUILD / 'right/preview', BUILD / 'live/app.js', BUILD / 'live/configure.js'):
        if not file.is_file():
            parser.error(f'Missing build: {file}')
    server = ThreadingHTTPServer(('127.0.0.1', args.port), Handler)
    def shutdown(_signal, _frame):
        raise KeyboardInterrupt
    signal.signal(signal.SIGTERM, shutdown)
    print(f'Flan36 live firmware: http://127.0.0.1:{server.server_port}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        firmware_jobs.close()
        ported.close()
        server.server_close()
