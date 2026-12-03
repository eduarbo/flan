"""Shared C seam evidence: real scene captures, both themes and walking timelines."""
from pathlib import Path
import subprocess,struct,zlib
ROOT=Path(__file__).resolve().parents[3];HERE=Path(__file__).resolve().parent;OUT=ROOT/'build/revision-20261130/seams';OUT.mkdir(parents=True,exist_ok=True)
binary=OUT/'capture'
subprocess.run(['clang','-std=c11','-O2','-I'+str(ROOT/'firmware/display'),str(HERE/'capture.c'),*[str(ROOT/'firmware/display'/f'{n}.c') for n in ['render','drawing','header','scenes','assets','duo','life','city','aquarium','solid']],'-o',str(binary)],check=True)
def image(design,t,dark,pair,name):
 raw=[subprocess.check_output([str(binary),str(design),str(s),str(dark),str(pair),str(t),'steady']) for s in range(2 if pair else 1)];w=68*len(raw)
 data=b''.join(b'\0'+bytes(255 if b[(x*160+159-y)//8]&(128>>((x*160+159-y)%8)) else 0 for b in raw for x in range(68))for y in range(160))
 def c(tag,b):return struct.pack('>I',len(b))+tag+b+struct.pack('>I',zlib.crc32(tag+b))
 (OUT/(name+'.png')).write_bytes(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,160,8,0,0,0,0))+c(b'IDAT',zlib.compress(data))+c(b'IEND',b''))
def noise(a):
 a^=a>>9;a=a*0x9e3779b1&0xffffffff;a^=a>>15;return (a*0x85ebca6b&0xffffffff)>>24
visitor=18000+noise(31)*23+2125;visitor=round(visitor/125)*125
style='<meta charset="utf-8"><style>body{background:#252330;color:#f5f3ef;font:14px system-ui;margin:16px}main{display:grid;grid-template-columns:repeat(3,max-content);gap:16px}h2{font-size:14px}img{image-rendering:pixelated;width:408px;height:480px;display:block}.film{grid-template-columns:repeat(4,max-content)}.film img{width:272px;height:320px}.single{grid-template-columns:repeat(8,max-content)}.single img{width:136px;height:320px}</style>'
for dark in (0,1):
 cards=[]
 for d,t,name in [(15,visitor,'Ciudad'),(1,14000,'Ramiel'),(8,3000,'Topografía'),(10,46750,'Mordida'),(13,3000,'Balanza'),(5,5000,'Vida')]:
  fname=f'{name}-{dark}';image(d,t,dark,1,fname);cards.append(f'<article><h2>{name} · {t} ms</h2><img src="{fname}.png"></article>')
 (OUT/f'join-{dark}.html').write_text(style+f'<h1>Escenas contiguas · {"oscuro"if dark else "claro"} · C nativo</h1><main>'+''.join(cards)+'</main>')
for pair,times in [(1,[4250,4625,5000,5375,5750,6125,6500,7250]),(0,[250,375,500,625,750,875,1000,1125])]:
 cards=[]
 for n,t in enumerate(times):
  name=f'walk-{pair}-{n}';image(4,t,1,pair,name);cards.append(f'<article><h2>{t} ms</h2><img src="{name}.png"></article>')
 (OUT/f'walk-{pair}.html').write_text(style+f'<h1>Conejito · {"combo"if pair else "una pantalla"} · C nativo</h1><main class="film {""if pair else "single"}">'+''.join(cards)+'</main>')
print(OUT)
