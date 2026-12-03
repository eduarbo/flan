"""Build native-resolution studies; browser output stays under ignored build/."""
from pathlib import Path
import subprocess,json,struct,zlib,hashlib
ROOT=Path(__file__).resolve().parents[3];HERE=Path(__file__).resolve().parent
OUT=ROOT/'build/browser-site/proposals';OUT.mkdir(parents=True,exist_ok=True)
CATALOG=json.loads((HERE/'catalog.json').read_text())
ACTIVE={item['id'] for item in CATALOG if item['shortlisted']}
NAMES=[item['name'] for item in CATALOG]
CAMERA=[item['description'] for item in CATALOG]
SOURCES=[HERE/'scenes.c',HERE/'companions.c',HERE.parent/'otter-perspectives-20261201/scenes.c',HERE.parent/'fauna-20261130/mockups.c',HERE.parent/'otter-native-20261130/mockup.c']+[ROOT/'firmware/display'/f'{name}.c'for name in ['render','drawing','header','scenes','assets','duo','life','city','aquarium','solid','panoramas','otter_native','game_sync','game_runtime']]
FLAGS=['-DFLAN_STUDIES_LIBRARY=1','-I'+str(ROOT/'firmware/display'),'-std=c11','-O2']
binary=OUT/'studies';subprocess.run(['clang',*FLAGS,*map(str,SOURCES),'-o',str(binary)],check=True)
def png(path,data,w=68,h=160):
 def c(t,b):return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b))
 rows=b''.join(b'\0'+data[y*w:(y+1)*w]for y in range(h));path.write_bytes(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,h,8,0,0,0,0))+c(b'IDAT',zlib.compress(rows))+c(b'IEND',b''))
for id in sorted(ACTIVE):
 for dark in range(2):
  for side in range(2):
   b=subprocess.check_output([str(binary),str(id),str(side),str(dark),'9000' if id==3 else '3800'])
   assert len(b)==1360
   data=bytes(255 if b[(x*160+159-y)//8]&(128>>((x*160+159-y)%8))else 0 for y in range(160)for x in range(68))
   png(OUT/f'{id}-{side}-{dark}.png',data)
binary.unlink()
# These generated previews belong to this builder; retire rejected proposals from its output.
for old in OUT.glob('*.png'):
 if old.stem.split('-')[0].isdigit() and int(old.stem.split('-')[0]) not in ACTIVE:old.unlink()
emcc=ROOT/'build/display-preview/toolchain/emsdk/upstream/emscripten/emcc'
subprocess.run([str(emcc),*FLAGS,*map(str,SOURCES),'-sMODULARIZE=1','-sEXPORT_ES6=1','-sENVIRONMENT=web',"-sEXPORTED_FUNCTIONS=['_proposal_world_power','_proposal_next_ms','_proposal_activity','_proposal_game_edges','_proposal_game_status','_proposal_game_input','_proposal_render_live','_proposal_live_input','_proposal_render','_proposal_pixels','_proposal_pet_stage','_proposal_pet_dive','_proposal_pet_care','_proposal_key_age','_proposal_pet_restore','_proposal_pet_tick','_proposal_pet_age','_proposal_pet_active','_proposal_pet_phase']",'-sFILESYSTEM=0','-sEXPORTED_RUNTIME_METHODS=["HEAPU8","HEAPU32"]','-sINITIAL_MEMORY=1048576','-sSTACK_SIZE=65536','-o',str(OUT/'studies.js')],check=True)
(OUT/'manifest.json').write_text(json.dumps({'dimensions':[68,160],'palette':[0,255],'integrated_in_uf2':False,'sources':{str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest()for p in SOURCES+sorted((ROOT/'firmware/display').glob('*.h'))+[HERE.parent/'otter-perspectives-20261201/sprites.h',HERE.parent/'otter-perspectives-20261201/growth.h',HERE.parent/'otter-native-20261130/feeding-poses.h',HERE.parent/'otter-native-20261130/behavior-poses.h',HERE.parent/'panoramas-20261130/deer-poses.h',HERE.parent/'panoramas-20261130/fox-poses.h',HERE.parent/'panoramas-20261130/paradise.h',HERE/'optics.inc',HERE/'retained.inc',HERE/'city-views.inc',HERE/'bongo-new.inc',HERE/'forest.h',HERE/'pack_forest.py',HERE/'art/forest-source.png',HERE/'pack_paradise.py',HERE/'art/paradise-source.png',HERE/'art/paradise-prompt.txt',HERE/'art/paradise-provenance.json',HERE.parent/'review-20261130/pack_pose_atlas.py',*sorted((HERE/'art/fauna').glob('*')),*sorted((HERE.parent/'otter-native-20261130/art/feeding').glob('*')),*sorted((HERE.parent/'otter-native-20261130/art/motion').glob('*')),HERE/'catalog.json',ROOT/'tools/display_preview/input_packet.h',ROOT/'viewer/home/tokens.js',ROOT/'design/themes.json',HERE.parent/'otter-native-20261130/float.h',HERE.parent/'otter-native-20261130/float.txt',HERE.parent/'otter-native-20261130/retouch.json',HERE.parent/'otter-native-20261130/art/native-v2.png',HERE.parent/'otter-perspectives-20261201/art/lateral-v2.png',HERE.parent/'otter-perspectives-20261201/pack.py']}},indent=2)+'\n')
palettes=subprocess.check_output(['node','--input-type=module','-e',"import fs from 'node:fs';import {pageTokens} from './viewer/home/tokens.js';const {themes}=JSON.parse(fs.readFileSync('design/themes.json'));console.log(JSON.stringify(Object.fromEntries(themes.map(t=>[t.id,pageTokens(t)]))))"],cwd=ROOT,text=True).strip()
html=(HERE/'index.html').read_text().replace('__PALETTES__',palettes).replace('__NAMES__',json.dumps(NAMES,ensure_ascii=False)).replace('__CAMERAS__',json.dumps(CAMERA,ensure_ascii=False)).replace('__ACTIVE__',json.dumps(sorted(ACTIVE)))
(OUT/'index.html').write_text(html)
(OUT/'site.css').write_text((ROOT/'tools/display_preview/live/site.css').read_text())
(OUT/'studies.css').write_text((HERE/'studies.css').read_text())
# A static contact sheet for native-resolution review, not a higher-detail mockup.
cards=''.join(f'<article><h2>{i+1:02} · {name}</h2><div><img src="{i}-0-1.png">{chr(60)+'i></i><img src="'+str(i)+'-1-1.png">' if i<13 or 18<=i<28 else ''}</div><p>{CAMERA[i]}</p></article>'for i,name in enumerate(NAMES) if i in ACTIVE)
(OUT/'sheet.html').write_text(html)
print(OUT/'index.html')
