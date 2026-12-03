"""Render original 68x160 art studies with Flan's C drawing primitives."""
from pathlib import Path
import subprocess,struct,zlib,json,hashlib
ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
OUT=ROOT/'build/display-preview/fauna-20261130'
OUT.mkdir(parents=True,exist_ok=True)
binary=OUT/'mockups'
sources=[HERE/'mockups.c',ROOT/'firmware/display/drawing.c',ROOT/'firmware/display/assets.c']
subprocess.run(['clang','-std=c11','-O2','-I'+str(ROOT/'firmware/display'),*[str(p) for p in sources],'-o',str(binary)],check=True)
def png(path,data):
 def chunk(tag,body):return struct.pack('>I',len(body))+tag+body+struct.pack('>I',zlib.crc32(tag+body))
 rows=b''.join(b'\0'+bytes(255 if data[(x*160+159-y)//8]&(128>>((x*160+159-y)%8)) else 0 for x in range(68)) for y in range(160))
 path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',68,160,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))
for variant in range(4):
 for dark in range(2):
  p=OUT/f'n{variant+1}-{dark}.png';data=subprocess.check_output([str(binary),str(variant),str(dark),'400']);assert len(data)==1360;png(p,data)
cards=''.join(f'<article><h2>N{i+1} · {name}</h2><div class="pair"><img src="n{i+1}-0.png"><img src="n{i+1}-1.png"></div></article>'for i,name in enumerate(['Flotando','Compacta','Siesta','Madre y cría']))
html='''<!doctype html><meta charset="utf-8"><title>Flan · Nutrias a resolución real</title><style>
*{box-sizing:border-box}body{background:#211d2c;color:#f2edf8;font:14px system-ui;margin:0;padding:30px}header{display:flex;align-items:baseline;gap:24px;margin-bottom:24px}h1{font:500 32px Georgia;margin:0}.note{color:#b7acc8}main{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}article{padding:17px;background:#302a3e;border:1px solid #4c435d;border-radius:12px}h2{font-size:15px;margin:0 0 18px;font-weight:500}.pair{display:flex;gap:12px;justify-content:center}img{display:block;width:204px;height:480px;image-rendering:pixelated;border:3px solid #cdb489;border-radius:4px;box-sizing:content-box}footer{margin-top:20px;color:#b7acc8;font-size:13px}
</style><header><h1>flan / Nutrias</h1><span class="note">68 × 160 píxeles · dos colores · ampliación 3×</span></header><main>'''+cards+'''</main><footer>Mockups nativos con las primitivas C de Flan. Propuestas de arte; todavía no integradas en los UF2.</footer>'''
(OUT/'index.html').write_text(html)
(OUT/'manifest.json').write_text(json.dumps({'dimensions':[68,160],'colors':[0,255],'compiled_sources':{str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest()for p in sources},'firmware_integrated':False},indent=2)+'\n')
print(OUT/'index.html')
