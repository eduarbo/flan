#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Measure the static shared-renderer call chain with the actual ARM build flags.

Excludes ZMK callers, interrupts, library internals and indirect calls. This is
compiler evidence, not a hardware stack high-water measurement.
"""
from pathlib import Path
import argparse,subprocess,shlex,re,json
ROOT=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--ninja',default='ninja');a=p.parse_args()
report={}
for side in ('left','right'):
 build=ROOT/f'build/firmware-companions-{side}';out=ROOT/f'build/display-preview/stack/{side}';out.mkdir(parents=True,exist_ok=True)
 commands=subprocess.check_output([a.ninja,'-C',str(build),'-t','commands'],text=True)
 for line in commands.splitlines():
  if ' -c ' not in line or '/firmware/display/' not in line:continue
  args=shlex.split(line);source=Path(args[args.index('-c')+1]);args[args.index('-o')+1]=str(out/(source.stem+'.o'))
  for flag in ('-MF','-MT'):
   if flag in args:
    i=args.index(flag);del args[i:i+2]
  args=[v for v in args if v not in ('-MD','-MMD')];args+=['-fcallgraph-info=su']
  subprocess.run(args,cwd=build,check=True)
 sizes={};edges={}
 for file in out.glob('*.ci'):
  for line in file.read_text().splitlines():
   if line.startswith('node:') and (m:=re.search(r'title: "([^"]+)".*\\n(\d+) bytes',line)):sizes[m[1]]=int(m[2])
   if line.startswith('edge:') and (m:=re.search(r'sourcename: "([^"]+)" targetname: "([^"]+)"',line)):edges.setdefault(m[1],set()).add(m[2])
 def longest(name,seen=frozenset()):
  if name in seen:raise RuntimeError('Recursive renderer call: '+name)
  children=[longest(n,seen|{name})for n in edges.get(name,())if n in sizes]
  child=max(children,default=(0,[]),key=lambda x:x[0]);return sizes.get(name,0)+child[0],[name]+child[1]
 size,chain=longest('flan_display_step');assert size>0
 report[side]={'bytes':size,'chain':[n.rsplit('/',1)[-1]for n in chain]}
 for f in out.glob('*.o'):f.unlink()
print(json.dumps(report,indent=2));(ROOT/'build/display-preview/stack.json').write_text(json.dumps(report,indent=2)+'\n')
