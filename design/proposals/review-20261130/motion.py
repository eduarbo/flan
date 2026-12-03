"""Render one actual firmware design in motion and sample its timeline for review."""
from pathlib import Path
import argparse,subprocess,struct,zlib,json,hashlib,sys
ROOT=Path(__file__).resolve().parents[3];HERE=Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('design',type=int);p.add_argument('--step-ms',type=int,choices=(25,50,125,250),default=125);p.add_argument('--end',type=int,default=20000);p.add_argument('--name',default='motion');p.add_argument('--patterns',action='store_true');p.add_argument('--states',action='store_true');p.add_argument('--study',action='store_true');p.add_argument('--dive',action='store_true');p.add_argument('--care',action='store_true');p.add_argument('--family',action='store_true');p.add_argument('--games',action='store_true');p.add_argument('--pets',action='store_true');p.add_argument('--sample-ms',help='Eight comma-separated review timestamps');p.add_argument('--solo',action='store_true');p.add_argument('--independent',action='store_true');p.add_argument('--quiet',action='store_true');a=p.parse_args()
out=ROOT/'build/art-review-20261130'/a.name;out.mkdir(parents=True,exist_ok=True)
sources=[HERE/'capture.c']+[ROOT/'firmware/display'/f'{n}.c'for n in ['render','drawing','header','scenes','assets','duo','life','city','aquarium','solid','panoramas','otter_native','game_sync','game_runtime']]
if a.study:sources=[HERE.parent/'panoramas-20261130/scenes.c',HERE.parent/'panoramas-20261130/companions.c',HERE.parent/'otter-perspectives-20261201/scenes.c',HERE.parent/'fauna-20261130/mockups.c',HERE.parent/'otter-native-20261130/mockup.c']+sources[1:]
# Hash the compiler's actual transitive inputs, including retained firmware art.
dependencies=set(sources)
for source in sources:
 raw=subprocess.check_output(['clang','-DFLAN_STUDIES_LIBRARY=1',f'-DFLAN_CAPTURE_STEP_MS={a.step_ms}','-std=c11','-I'+str(ROOT/'firmware/display'),'-MM',str(source)],text=True)
 for name in raw.replace('\\\n',' ').partition(':')[2].split():
  dependency=Path(name).resolve()
  if dependency.is_relative_to(ROOT):dependencies.add(dependency)
binary=out/'capture';subprocess.run(['clang','-DFLAN_STUDIES_LIBRARY=1',f'-DFLAN_CAPTURE_STEP_MS={a.step_ms}','-std=c11','-O2','-I'+str(ROOT/'firmware/display'),*map(str,sources),'-o',str(binary)],check=True)
def png(path,raw,w,h):
 def chunk(t,v):return struct.pack('>I',len(v))+t+v+struct.pack('>I',zlib.crc32(t+v))
 rows=b''.join(b'\0'+raw[y*w:(y+1)*w]for y in range(h))
 path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))
def plane(b):return bytes(255 if b[(x*160+159-y)//8]&(128>>((x*160+159-y)%8))else 0 for y in range(160)for x in range(68))
indices=[int(t)//a.step_ms for t in a.sample_ms.split(',')]if a.sample_ms else[round(i*(a.end//a.step_ms)/7)for i in range(8)]
if len(indices)!=8 or min(indices)<0 or max(indices)>a.end//a.step_ms:p.error('Need eight timestamps within the recording')
samples=[]
for dark in (0,1):
 halves=[subprocess.check_output([str(binary),str(a.design),str(s),str(dark),*([]if a.study else[str(2 if a.independent else 0 if a.solo else 1)]),str(a.end),'play'if a.games else'family'if a.family else'care'if a.care else'dive'if a.dive else'patterns'if a.patterns else'states'if a.states else'pets'if a.pets else'all'if a.quiet else 'film'])for s in range(2)]
 frames=[]
 for at in range(0,len(halves[0]),1360):
  l,r=[plane(h[at:at+1360])for h in halves];frames.append(b''.join(l[y*68:(y+1)*68]+bytes([45])*12+r[y*68:(y+1)*68]for y in range(160)))
 w=148
 subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','gray','-video_size',f'{w}x160','-framerate',str(1000/a.step_ms),'-i','-','-vf','scale=444:480:flags=neighbor','-loop','0',str(out/f'{dark}.gif')],input=b''.join(frames),check=True)
 samples += [frames[i]for i in indices]
 # Native samples stay independently inspectable without altering artwork.
 for i in indices:png(out/f'{dark}-{i*a.step_ms}.png',frames[i],148,160)
# Lossless 2x4 pixel blocks allow a text-only reviewer to inspect a timed sequence.
# The bezel is omitted; the logical world stays 136 pixels wide with a seam at x68.
review=['Native 1-bit sequence. Four dark-theme samples, art band y28..143.',
        'Each Braille character encodes 2x4 pixels; a dot means a white pixel.',
        'Dot positions: left rows 0,1,2,3 = bits 0,1,2,6; right = bits 3,4,5,7.',
        '136 native pixels across both displays; no bezel pixels. Source hashes: manifest.json.',
        'This is a lossless text encoding of frames, not a claim of video playback.']
for index in (0,2,4,6):
 frame=samples[8+index];review.append(f'\nTime: {indices[index]*a.step_ms} ms')
 for y in range(28,144,4):
  row=[]
  for x in range(0,136,2):
   value=0
   for dx,dy,bit in [(0,0,0),(0,1,1),(0,2,2),(0,3,6),(1,0,3),(1,1,4),(1,2,5),(1,3,7)]:
    xx=x+dx+(12 if x+dx>=68 else 0)
    if frame[(y+dy)*148+xx]>127:value|=1<<bit
   row.append(chr(0x2800+value)if value else ' ')
  review.append(''.join(row))
(out/'review-motion.txt').write_text('\n'.join(review)+'\n')
w,h=4*156,4*168;sheet=bytearray([45])*(w*h)
for i,f in enumerate(samples):
 x=(i%4)*156+4;y=(i//4)*168+4
 for row in range(160):sheet[(y+row)*w+x:(y+row)*w+x+148]=f[row*148:(row+1)*148]
png(out/'strip-native.png',sheet,w,h)
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-i',str(out/'strip-native.png'),'-vf','scale=iw*2:ih*2:flags=neighbor',str(out/'strip.png')],check=True)
(out/'manifest.json').write_text(json.dumps({'command':['python3',*sys.argv],'end_ms':a.end,'step_ms':a.step_ms,'design':a.design,'study':a.study,'pair':not a.solo and not a.independent,'independent_with_shared_status':a.independent,'pet_interactions':a.pets,'preview_dive_at_ms':1000 if a.dive else None,'preview_care_at_ms':1000 if a.care else 12000 if a.family else None,'preview_dive_before_care':a.family,'status_and_counter_limits':a.states,'life_patterns':a.patterns,'quiet_after_ms':6500 if a.quiet else None,'sample_ms':[i*a.step_ms for i in indices],'rows':'light then dark, chronological','animation_files':['0.gif','1.gif'],'sources':{str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest()for p in sorted(dependencies)}},indent=2)+'\n')
binary.unlink();print(out)
