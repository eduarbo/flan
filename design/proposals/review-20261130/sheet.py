"""All 19 current C displays, in shared scenes, for visual review at 1x/2x."""
from pathlib import Path
import subprocess,struct,zlib
ROOT=Path(__file__).resolve().parents[3];HERE=Path(__file__).resolve().parent;OUT=ROOT/'build/revision-20261130'
SOURCES=[ROOT/'firmware/display'/f'{x}.c' for x in ['render','drawing','header','scenes','assets','duo','life','city','aquarium','solid']]
subprocess.run(['clang','-std=c11','-O2','-I'+str(ROOT/'firmware/display'),str(HERE/'capture.c'),*map(str,SOURCES),'-o',str(OUT/'capture')],check=True)
def png(p,b):
 def c(t,v):return struct.pack('>I',len(v))+t+v+struct.pack('>I',zlib.crc32(t+v))
 rows=b''.join(b'\0'+bytes(255 if b[(x*160+159-y)//8]&(128>>((x*160+159-y)%8)) else 0 for x in range(68)) for y in range(160))
 p.write_bytes(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',68,160,8,0,0,0,0))+c(b'IDAT',zlib.compress(rows))+c(b'IEND',b''))
names=['Bongo Cat','Ramiel','Luna','MAGI','Conejito','Vida','Ninja Frog','Sonar','Topografía','Nutria','Acuario','Plasma','Ojos','Balanza','Mapa de calor','Ciudad','3D','Nutria retrato','Nutria madre y cría']
for i in range(19):
 for dark in range(2):
  for side in range(2):
   raw=subprocess.check_output([str(OUT/'capture'),str(i),str(side),str(dark),'1','3000','steady']);assert len(raw)==1360;png(OUT/f'catalog-{i}-{side}-{dark}.png',raw)
for i,name,t in [(15,'ufo',27000),(15,'creature',72000),(15,'portal',122000),(10,'shark',45500),(0,'bongo-hit',3250),(13,'scale-alone',3000)]:
 for side in range(2):
  raw=subprocess.check_output([str(OUT/'capture'),str(i),str(side),'1','0' if name=='scale-alone' else '1',str(t),'steady']);png(OUT/f'event-{name}-{side}.png',raw)
style='<style>body{margin:20px;background:#272331;color:#f2edf8;font:14px system-ui}main{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}article{padding:14px;background:#332d40;border-radius:10px}h2{font-size:14px}article div{display:flex;justify-content:center;gap:28px}img{width:68px;height:160px;image-rendering:pixelated;border:1px solid #d8bd91}</style>'
for dark in range(2):
 cards=''.join(f'<article><h2>{i} · {name}</h2><div><img src="catalog-{i}-0-{dark}.png"><img src="catalog-{i}-1-{dark}.png"></div></article>'for i,name in enumerate(names))
 (OUT/f'catalog-{dark}.html').write_text('<meta charset="utf-8">'+style+'<h1>Firmware C · 68 × 160 · '+('oscuro' if dark else 'claro')+'</h1><main>'+cards+'</main>')
print('Native catalog and event samples rendered')
