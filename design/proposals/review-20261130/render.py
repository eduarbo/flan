from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
out=ROOT/'build/revision-20261130';out.mkdir(parents=True,exist_ok=True);binary=out/'capture'
subprocess.run(['clang','-std=c11','-O2','-I'+str(ROOT/'firmware/display'),str(HERE/'capture.c'),*[str(ROOT/'firmware/display'/f'{n}.c') for n in ['render','drawing','header','scenes','assets','duo','life','city','aquarium','solid']],'-o',str(binary)],check=True)
def frames(design,side,dark,pair,end):
 data=subprocess.check_output([str(binary),str(design),str(side),str(dark),str(pair),str(end),'all'])
 for at in range(0,len(data),1360):
  b=data[at:at+1360];yield bytes(255 if b[(x*160+159-y)//8]&(128>>((x*160+159-y)%8)) else 0 for y in range(160)for x in range(68))
for id,name,end in [(10,'acuario',25000),(1,'ramiel',17000),(2,'luna',10000),(4,'conejo',10000),(13,'balanza',9000),(15,'ciudad',26000)]:
 raw=bytearray()
 for a,b in zip(frames(id,0,1,1,end),frames(id,1,1,1,end)):
  for y in range(160):raw.extend(a[y*68:(y+1)*68]+bytes([45])*28+b[y*68:(y+1)*68])
 ff=['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','gray','-video_size','164x160','-framerate','8','-i','-']
 subprocess.run(ff+['-vf','scale=492:480:flags=neighbor','-loop','0',str(out/(name+'.gif'))],input=raw,check=True)
 subprocess.run(ff+['-vf',r'select=eq(n\,24),scale=492:480:flags=neighbor','-frames:v','1',str(out/(name+'.png'))],input=raw,check=True)
print('native sequences rendered')
