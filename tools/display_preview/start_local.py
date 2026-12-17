#!/usr/bin/env python3
"""Start/reuse this checkout's loopback configurator and qualified local compiler."""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import hashlib
import json
import os
import signal
from pathlib import Path
import subprocess
import time
from urllib.request import urlopen
from urllib.error import URLError

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'build/display-preview/live'
# The site's and the native service's ports; another checkout runs its own pair beside this one's.
SITE_PORT=int(os.environ.get('FLAN36_SITE_PORT',8770))
NATIVE_PORT=int(os.environ.get('FLAN36_NATIVE_PORT',8766))


def start(site=SITE_PORT,native=NATIVE_PORT):
    sibling=ROOT.parent/'piantor-wireless-slim'
    env=dict(os.environ)
    env.setdefault('FLAN36_ZMK_WORKSPACE',str(sibling/'.tools/zmk'))
    env.setdefault('FLAN36_WEST',str(sibling/'.venv/bin/west'))
    venv=Path(env['FLAN36_WEST']).parent;python=venv/'python3'
    env.setdefault('CROSS_COMPILE',str(ROOT.parent/'qmk_toolchains/bin/arm-none-eabi-'))
    env['PATH']=str(venv)+':'+env.get('PATH','')
    if not all(p.exists() for p in [python,Path(env['FLAN36_WEST']),Path(env['CROSS_COMPILE']+'gcc'),ROOT/'build/browser-site/configure/configure.js']):
        raise SystemExit('Falta el entorno o el paquete local. Sigue tools/display_preview/README.md; no se instalará nada global.')
    OUT.mkdir(parents=True,exist_ok=True)
    # A server keeps the code it started with: one from before an update is replaced, not reused.
    code=[ROOT/'tools'/name for name in ('display_preview/serve.py','display_preview/serve_site.py','display_preview/firmware_jobs.py','display_preview/flash_device.py','display_preview/uf2.py',
        'display_preview/ported.py','display_preview/export_keymap.py','firmware_configuration.py','firmware_customization.py','firmware_inputs.py','keymap_profiles.py','keyboard_sizes.py')]
    # The ports are part of it: a site that forwards to another native port is replaced too.
    stamp=hashlib.sha256(b''.join(p.read_bytes() for p in code)+f'{site}:{native}'.encode()).hexdigest()
    for port,script,pidname,more in [(native,'serve.py','server.pid',[]),(site,'serve_site.py','site-server.pid',['--native-port',str(native)])]:
        command=str(ROOT/'tools/display_preview'/script)
        listeners=subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{port}','-sTCP:LISTEN','-t'],capture_output=True,text=True)
        pids=set(listeners.stdout.split())
        if pids:
            if len(pids)!=1:raise SystemExit(f'El puerto {port} tiene otro servicio. No se detuvo.')
            pid=next(iter(pids));actual=subprocess.check_output(['ps','-p',pid,'-o','command='],text=True)
            if command not in actual:raise SystemExit(f'El puerto {port} pertenece a otro proceso. No se modificó.')
            stale=not (OUT/(pidname+'.stamp')).exists() or (OUT/(pidname+'.stamp')).read_text().strip()!=stamp
            if stale:
                os.kill(int(pid),signal.SIGTERM)
                for _ in range(80):
                    if not subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{port}','-sTCP:LISTEN','-t'],capture_output=True,text=True).stdout.split():break
                    time.sleep(.25)
                else:raise SystemExit(f'El servicio anterior del puerto {port} no terminó. No se forzó.')
                pids=set()
        if not pids:
            with (OUT/('server.log' if port==native else 'site-server.log')).open('ab') as log:
                p=subprocess.Popen([str(python),'-u',command,'--port',str(port),*more],cwd=ROOT,env=env,stdin=subprocess.DEVNULL,stdout=log,stderr=log,start_new_session=True)
            pid=str(p.pid)
        (OUT/pidname).write_text(pid+'\n');(OUT/(pidname+'.stamp')).write_text(stamp+'\n')
    for _ in range(20):
        try:
            with urlopen(f'http://127.0.0.1:{site}/api/firmware-build',timeout=2) as r:assert json.load(r)['available']
            with urlopen(f'http://127.0.0.1:{site}/api/flash',timeout=2) as r:assert json.load(r)['available']
            url=f'http://127.0.0.1:{site}/configure/';print(url);return url
        except (URLError,AssertionError,ValueError):time.sleep(.25)
    raise SystemExit('El servicio no respondió. Revisa build/display-preview/live/server.log.')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--open',action='store_true')
    p.add_argument('--port',type=int,default=SITE_PORT,help='the site (FLAN36_SITE_PORT, 8770)')
    p.add_argument('--native-port',type=int,default=NATIVE_PORT,help='the native service (FLAN36_NATIVE_PORT, 8766)');args=p.parse_args()
    url=start(args.port,args.native_port)
    if args.open:subprocess.run(['open',url],check=True)
