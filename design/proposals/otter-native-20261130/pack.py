"""Classify the preserved R8 artwork into authored, native 1-bit sprite planes."""
from pathlib import Path
import subprocess,json,collections,hashlib
ROOT=Path(__file__).resolve().parents[3];HERE=Path(__file__).resolve().parent
src=ROOT/'design/proposals/display-characters-r8/art/otter-floating-sheet.png'
record=next(r for r in json.loads((src.parent/'provenance.json').read_text()) if r['path']==src.name)
assert hashlib.sha256(src.read_bytes()).hexdigest()==record['sha256'],'Reference artwork changed'
meta=json.loads(subprocess.check_output(['/opt/homebrew/bin/ffprobe','-v','error','-show_entries','stream=width,height','-of','json',str(src)]))['streams'][0]
w,h=meta['width'],meta['height'];cw,ch=w//3,h//2
raw=subprocess.check_output(['/opt/homebrew/bin/ffmpeg','-v','error','-i',str(src),'-f','rawvideo','-pix_fmt','rgba','-'])
def zone(x,y):
 r,g,b,a=raw[(y*w+x)*4:(y*w+x)*4+4]
 if a<160 or (g>r*1.22 and b>r*1.22):return '.'
 lum=(r*21+g*72+b*7)//100
 if lum<65:return '#'
 if max(r,g,b)-min(r,g,b)<25:return '#'
 if r>205 and g>155:return '-'
 if r>163 and g>109:return ','
 if lum>90:return ':'
 return '%'
frames=[];bounds=[]
for f in range(6):
 z=[[zone(x+f%3*cw,y+f//3*ch)for x in range(cw)]for y in range(ch)];frames.append(z)
 points=[(x,y) for y in range(ch)for x in range(cw)if z[y][x]!='.']
 bounds.append((min(x for x,y in points),min(y for x,y in points),max(x for x,y in points),max(y for x,y in points)))
x0=min(b[0]for b in bounds);y0=min(b[1]for b in bounds);x1=max(b[2]for b in bounds);y1=max(b[3]for b in bounds)
W,H=46,94
rows=[]
for y in range(H):
 row=''
 for x in range(W):
  xs=range(x0+x*(x1-x0+1)//W,x0+(x+1)*(x1-x0+1)//W);ys=range(y0+y*(y1-y0+1)//H,y0+(y+1)*(y1-y0+1)//H)
  count=collections.Counter(frames[0][yy][xx]for yy in ys for xx in xs)
  row+=count.most_common(1)[0][0]
 rows.append(row)
# Native retouch is explicit source, so regeneration preserves the reviewed face and stone.
for y,row in json.loads((HERE/'retouch.json').read_text()).items():
 assert len(row)==W
 rows[int(y)]=row
(HERE/'float.txt').write_text('\n'.join(rows)+'\n')
(HERE/'provenance.json').write_text(json.dumps({'source':str(src.relative_to(ROOT)),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'crop':[x0,y0,x1-x0+1,y1-y0+1],'native':[W,H],'method':'Majority semantic regions; source anchored dither. Review before replacing firmware art.'},indent=2)+'\n')
print('Native F0',W,H,'source crop',x0,y0,x1,y1)
