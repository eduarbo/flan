#!/usr/bin/env python3
"""Render deterministic firmware states to PNG and a portable, offline demo gallery."""
import argparse
import hashlib
import html
import json
from pathlib import Path
import shutil
import struct
import subprocess
import zlib

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'build/display-preview'
WPM = [0, 10, 20, 32, 40, 55, 45, 50, 70, 64]
# Profile/mask inputs are zero-based; captions use the user-facing 1–5 numbering.
SCENARIOS = {
    'left': [
        ('usb', 'USB / CARGANDO', '83% - BASE', [83, 1, 0, 0, 7, 0, 0, 1, 0], WPM),
        ('ble-connected', 'BLUETOOTH CONECTADO', '76% - PERFIL 1', [76, 0, 1, 0, 7, 1, 0, 1, 0], WPM),
        ('ble-disconnected', 'BLUETOOTH DESCONECTADO', '76% - PERFIL 1', [76, 0, 1, 0, 7, 0, 0, 1, 0], WPM),
        ('profile-open', 'SIN EMPAREJAR', '76% - PERFIL 5', [76, 0, 1, 4, 7, 0, 0, 1, 0], WPM),
        ('numbers', 'NUMEROS / CAPA 1', '60% - PERFIL 2', [60, 0, 1, 1, 7, 2, 1, 1, 0], WPM),
        ('symbols', 'SIMBOLOS / CAPA 2', '40% - PERFIL 3', [40, 0, 1, 2, 7, 4, 2, 1, 0], WPM),
        ('settings', 'AJUSTES / CAPA 3', '25% - PERFIL 4', [25, 0, 1, 3, 15, 8, 3, 1, 0], WPM),
        ('low-battery', 'BATERIA BAJA', '8% - SIN ESCRIBIR', [8, 0, 1, 0, 7, 1, 0, 1, 0], [0]*10),
    ],
    'right': [
        ('connected-balloon', 'ENLACE CONECTADO', '76% - GLOBO', [76, 0, 1, 0, 0, 0, 0, 1, 1], [0]),
        ('connected-mountain', 'ENLACE CONECTADO', '76% - MONTANA', [76, 0, 1, 0, 0, 0, 0, 1, 0], [0]),
        ('disconnected-low', 'ENLACE DESCONECTADO', '8% - BATERIA BAJA', [8, 0, 1, 0, 0, 0, 0, 0, 1], [0]),
        ('charging', 'USB / CARGANDO', '25% - CONECTADO', [25, 1, 1, 0, 0, 0, 0, 1, 0], [0]),
    ],
}


def png(path, pixels):
    h, w = len(pixels), len(pixels[0])
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))
    raw = b''.join(b'\0' + bytes(row) for row in pixels)
    path.write_bytes(b'\x89PNG\r\n\x1a\n' +
        chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0)) +
        chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b''))


def portrait(raw):
    assert len(raw) == 1360
    # Mounted portrait, contacts toward the thumbs: rotate native 160x68 CCW.
    # MONO01 + Sharp driver: a set panel bit is reflective (shown as white).
    return [[255 if raw[x*20+(159-y)//8] & (1 << ((159-y) % 8)) else 0
             for x in range(68)] for y in range(160)]


def render_case(side, name, args, wpm, sanitized=False):
    binary = OUT / ('sanitized-' + side if sanitized else side) / 'preview'
    p = subprocess.run([str(binary), *map(str, args), ','.join(map(str, wpm))], capture_output=True)
    if p.returncode:
        raise RuntimeError(p.stderr.decode())
    raw = p.stdout
    assert len(raw) == 1360 and len(set(raw)) > 2
    image = portrait(raw)
    target = OUT / 'images'
    target.mkdir(exist_ok=True)
    if not sanitized:
        (target / f'{side}-{name}.bin').write_bytes(raw)
        png(target / f'{side}-{name}.png', image)
        scaled = [[p for p in row for _ in range(3)] for row in image for _ in range(3)]
        png(target / f'{side}-{name}@3x.png', scaled)
    return dict(raw_sha256=hashlib.sha256(raw).hexdigest(), **json.loads(p.stderr))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sanitize', action='store_true', help='Compare instrumented and normal pixels')
    args = parser.parse_args()
    previous = json.loads((OUT / 'renders.json').read_text()) if args.sanitize else None
    report = {'format': 'MONO01 LSB-first 160x68; PNG CCW 68x160',
              'physical_acceptance': False, 'states': {}}
    sections = []
    for side, cases in SCENARIOS.items():
        font = '/System/Library/Fonts/Supplemental/Arial.ttf'
        cards, montage = [], ['magick', 'montage', '-font', font, '-pointsize', '14',
                             '-background', '#eeeae2', '-fill', '#24312e']
        for name, title, subtitle, values, wpm in cases:
            info = render_case(side, name, values, wpm, args.sanitize)
            key = f'{side}-{name}'
            if args.sanitize:
                assert info['raw_sha256'] == previous['states'][key]['raw_sha256'], key
            report['states'][key] = dict(inputs=values, wpm=wpm, **info)
            montage += ['-label', title + '\n' + subtitle, str(OUT / f'images/{key}@3x.png')]
            cards.append(f'<figure><img src="images/{key}.png" width="68" height="160" alt="{html.escape(title)}">'
                         f'<figcaption>{html.escape(title)}<small>{html.escape(subtitle)}</small></figcaption></figure>')
        if not args.sanitize:
            if shutil.which('magick'):
                subprocess.run(montage + ['-tile', '4x', '-geometry', '+20+18',
                                         str(OUT / f'{side}-states.png')], check=True)
            sections.append(f'<section><h2>{"Izquierda · central" if side == "left" else "Derecha · periferico"}</h2>'
                            + '<div class="grid">' + ''.join(cards) + '</div></section>')
    if not args.sanitize:
        (OUT / 'index.html').write_text('''<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Flan36 · Firmware</title>
<style>body{margin:0;padding:32px;background:#eeeae2;color:#24312e;font:16px system-ui}
main{max-width:1100px;margin:auto}h1{margin-bottom:8px}p{line-height:1.5;max-width:760px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:28px}
figure{margin:0;text-align:center}img{width:204px;height:480px;image-rendering:pixelated}
figcaption{padding:14px 0;font-weight:600;font-size:13px}small{display:block;margin-top:5px;font-weight:400}
section{margin-top:40px}</style><main><h1>Flan36 · Firmware real, estados simulados</h1>
<p>Los píxeles vienen de los widgets originales de nice!view y LVGL 8.3.7, con la configuración compilada
de cada mitad. Ampliación de 3× sin suavizado. Esta galería contiene estados pre-renderizados:
no simula Bluetooth, temporización, consumo ni contraste físico del LCD.</p>'''
            + ''.join(sections) + '</main>')
    filename = 'sanitized-renders.json' if args.sanitize else 'renders.json'
    (OUT / filename).write_text(json.dumps(report, indent=2) + '\n')
    print(f'{len(report["states"])} states rendered' + ('; sanitizer pixels match' if args.sanitize else f' → {OUT}'))
    print('Host peak allocations:', {k: v['heap_peak_host_bytes'] for k,v in report['states'].items()})


if __name__ == '__main__':
    main()
