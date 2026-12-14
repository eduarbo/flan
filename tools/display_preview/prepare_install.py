"""Prepare one verified local firmware pair for the existing Install page.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import argparse
import hashlib
import json
import re
from urllib.request import urlopen

from firmware_jobs import ROOT, verified_files

SITE = ROOT / "build/browser-site/configure"

# Only the active configuration, language and last job are isolated. Explicit
# saves and hardware checks still belong to the normal configurator. Keep
# the original renderer, build checks and manual installation controls.
LAUNCH = """
<script type="module">
async function openPrepared(){
  if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error();
  const id=new URLSearchParams(location.search).get('build');
  if(!/^[a-f0-9]{64}$/.test(id))throw Error();
  const response=await fetch('/api/firmware-build/'+id,{cache:'no-store'});
  if(!response.ok)throw Error();
  const job=await response.json();
  if(job.stage!=='ready'||job.id!==id)throw Error();
  const {keyboard,keymap,settings,bindings,layers,left,right}=job.configuration;
  const prefix='flan.local.'+id+'.';
  const seed={
    'flan.lang':'es',
    'flan.firmware.working.v1':JSON.stringify({
      keyboard,keymap,left,right,layouts:{[keymap]:{settings,bindings,layers}}
    }),
    'flan.display.lastBuild.v1':JSON.stringify({id,configuration:job.configuration})
  };
  const storage={
    getItem(key){
      if(key==='flan.home.look')return null;
      return Object.hasOwn(seed,key)?sessionStorage.getItem(prefix+key)??seed[key]:localStorage.getItem(key);
    },
    setItem(key,value){
      if(Object.hasOwn(seed,key))sessionStorage.setItem(prefix+key,value);
      else localStorage.setItem(key,value);
    }
  };
  window.flanStep=window.flanStep||'install';
  startConfigurator(storage);
}
openPrepared().catch(()=>{
  const message=document.createElement('p'),link=document.createElement('a');
  message.textContent='No se pudo recuperar el par verificado. ';
  link.href='./';link.textContent='Volver al configurador';
  message.append(link);document.body.replaceChildren(message);
});
function startConfigurator(localStorage){
__LOCAL_CONFIGURATOR__
}
</script>
"""


def prepare(job_id, port):
    manifest = verified_files(job_id)
    base = f"http://127.0.0.1:{port}"
    with urlopen(f"{base}/api/firmware-build/{job_id}", timeout=15) as response:
        job = json.load(response)
    if (
        job.get("id") != job_id
        or job.get("stage") != "ready"
        or job.get("configuration") != manifest["configuration"]
    ):
        raise ValueError("La compilación local no está disponible.")
    page = (SITE / "index.html").read_text()
    bundle = (SITE / "configure.js").read_bytes()
    version = hashlib.sha256(bundle).hexdigest()[:12]
    tag = f'<script src="./configure.js?v={version}"></script>'
    if page.count(tag) != 1 or re.search(rb"</script", bundle, re.I):
        raise ValueError("Revisa la versión local de configure.js.")
    target = SITE / "instalar.html"
    # A generic local entry point. The URL supplies the ID. No personal
    # settings, build receipts, USB details or UF2 files enter the static site.
    html = page.replace(tag, LAUNCH.replace("__LOCAL_CONFIGURATOR__", bundle.decode()))
    if target.exists() and "function openPrepared()" not in target.read_text():
        raise FileExistsError(target)
    target.write_text(html)
    return f"{base}/configure/instalar.html?build={job_id}#install"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("job_id")
    parser.add_argument("--port", type=int, default=8770)
    args = parser.parse_args()
    print(prepare(args.job_id, args.port))
