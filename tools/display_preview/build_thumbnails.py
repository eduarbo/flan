#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Render static catalog pairs through the attested host/LVGL, using the actual combo state."""
import base64
import hashlib
import json
from pathlib import Path
from ported import Workers
from render import png, portrait
from serve import integer
ROOT=Path(__file__).resolve().parents[2]
out=ROOT/'build/display-preview'
workers=Workers();records=[]
try:
    for design in (i for i in range(31) if i not in (9,17,18)):
        for dark in (0,1):
            state=dict(design=design,battery=76,usb=0,ble=1,profile=0,bonded=1,connected=1,layer=0,
                       link=1,wpm=50,dark=dark,active=1,keys=0,paw=0,now=0,shared=1)
            end=0 if design in (2,4,6,16) else 7000 if design==10 else 3800
            for now in range(0,end+1,125):
                state.update(now=now,keys=now//500,paw=now//500%2,syncMs=now,handLeft=now//1000,handRight=now//1000)
                result=workers.render(dict(session=f'thumbnail-{design}-{dark}',left=state,right=state),integer)
            for side,value in result.items():
                name=f'ported-{design}-{side}-'+('dark' if dark else 'light')+'.png'
                png(out/name,portrait(base64.b64decode(value['frame'])))
                records.append(dict(file=name,sha256=hashlib.sha256((out/name).read_bytes()).hexdigest(),phase_ms=state['now'],combo=True))
finally:workers.close()
(out/'thumbnails.json').write_text(json.dumps({'command':'python3 tools/display_preview/build_thumbnails.py','native_build':json.loads((out/'companions-build.json').read_text()),'frames':records},indent=2)+'\n')
print(f'Rendered {len(records)//2} static native pairs with the same combo state as the configurator')
