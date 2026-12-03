#!/usr/bin/env python3
"""Check current print-kit downloads against native STL and material coordinates: a Level kit and a Color rim kit
for every frame style.

Run after build_viewer_revI.py and viewer/build.mjs. Uses the production printKit
function in Node, without browser automation or printer/slicer acceptance.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import hashlib
import io
import json
import struct
import subprocess
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'build/stock-print'
OUT.mkdir(parents=True, exist_ok=True)
sha = lambda value: hashlib.sha256(value).hexdigest()
scene_path = ROOT / 'build/viewer-scene.json'
scene = json.loads(scene_path.read_text())
metadata = json.loads((ROOT / 'design/revI.json').read_text())
assert metadata['stock_display_connector']['board_separation_mm'] == 7
for item in scene['sources']:
    assert sha((ROOT / item['path']).read_bytes()) == item['sha256'], item['path']
code = r"""
const fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3],viewer=path.join(root,'viewer');
require(path.join(viewer,'node_modules/esbuild')).buildSync({stdin:{contents:"export {printKit} from './printing.js'; export {normalize} from './config.js';",resolveDir:viewer},bundle:true,platform:'node',format:'cjs',outfile:path.join(out,'printing.cjs')});
global.__FLAN_PRINT_LICENSES__=Object.fromEntries(['LICENSE','LICENSES/CC-BY-SA-4.0.txt','ATTRIBUTION.md','TRADEMARKS.md'].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
const {printKit,normalize}=require(path.join(out,'printing.cjs'));
const scene=JSON.parse(fs.readFileSync(path.join(root,'build/viewer-scene.json')));
global.requestAnimationFrame=fn=>setImmediate(fn);
(async()=>{for(const style of Object.keys(scene.catalog.frame_styles))for(const caseStyle of ['level','rim']){
 const cfg=normalize(structuredClone(scene.catalog.default_configuration),scene.catalog);
 for(const side of ['left','right']){cfg.cases[side].style=caseStyle;cfg.cases[side].cover=true;cfg.frames[side].style=style;}
 const result=await printKit(cfg,scene.printing,{half:'both',scope:'complete'});
 fs.writeFileSync(path.join(out,(caseStyle==='level'?'':caseStyle+'-')+style+'.zip'),result.bytes);
}})().catch(error=>{console.error(error);process.exitCode=1;});
"""
script = OUT / 'generate.cjs'
script.write_text(code)
subprocess.run(['node', str(script), str(ROOT), str(OUT)], check=True)
ns = {'m': 'http://schemas.microsoft.com/3dmanufacturing/core/2015/02'}
# Color rim (tools/build_viewer_revI.py): the -rim frame holds the display, so no display sled; the plate rests on the
# PCB, so no washers; base, plate and frame carry their printed process settings in the combined project.
RIM_SETTINGS = {'base': {'layer_height': '0.15'}, 'plate': {'layer_height': '0.15', 'elefant_foot_compensation': '0.1'},
                'frame': {'layer_height': '0.15', 'wall_loops': '4', 'sparse_infill_density': '100%'}}
rim_top = metadata['parameter_values_mm']['FrameTop'] + 0.35        # the Color rim frame stands 0.35 mm higher (docs/customize.md)
results = []
for case_style, style in [(c, s) for s in scene['catalog']['frame_styles'] for c in ('level', 'rim')]:
    rim = case_style == 'rim'
    kit = OUT / (('rim-' if rim else '') + style + '.zip')
    with zipfile.ZipFile(kit) as archive:
        manifest = json.loads(archive.read('manifest.json'))
        readme = archive.read('READ-ME.txt').decode('utf-8')
        assert manifest['joining'] == scene['printing']['joining']
        assert set(manifest['joining']) == {'case', 'installed_frame', 'clips', 'acceptance'} and manifest['joining']['clips'] == ['rim']
        for field in ('case', 'installed_frame', 'acceptance'):
            assert manifest['joining'][field] in readme, field
        assert '2.1 mm pilots' in manifest['joining']['case']
        # The registry sentence says the frame has no magnets; nothing else in the kit text may mention them.
        rest = readme.replace(manifest['joining']['installed_frame'], '').lower()
        assert not any(word in rest for word in ('magnet', 'imán', 'imanes', 'glue', 'polarity', 'steel', 'tap the'))
        assert manifest['configuration'] == json.loads(archive.read('Flan36-config.json'))
        supports = scene['printing']['supports_by_case']['rim'] if rim else scene['printing']['supports']
        assert len(manifest['parts']) == 2 * (3 + len(supports))
        ids = [part['id'] for part in manifest['parts']]
        projects = [n for n in archive.namelist() if '/' not in n and n.endswith('.3mf')]
        assert len(projects) == 1, projects
        with zipfile.ZipFile(io.BytesIO(archive.read(projects[0]))) as project:
            notes = project.read('Metadata/Flan/Print-notes.txt').decode('utf-8')
            objects_settings = {}
            for obj in ET.fromstring(project.read('Metadata/model_settings.config')).findall('object'):
                values = {m.attrib['key']: m.attrib['value'] for m in obj.findall('metadata')}
                objects_settings[values['name']] = values
        assert 'knob' not in readme.lower() and 'perilla' not in readme.lower() and 'knob' not in notes.lower()
        if rim:
            assert all(i.endswith(f'-frame-{style}-rim') for i in ids if '-frame-' in i) and sum('-frame-' in i for i in ids) == 2, ids
            assert not any('-washer-' in i or i.endswith('-display-sled') for i in ids), ids
            assert 'El marco de Color rim sujeta la pantalla' in readme and 'No clips are modeled' not in readme
            assert 'The Color rim display frame holds the display and clips onto the case.' in notes and 'loose' not in notes
            for side in ('left', 'right'):
                for group, wanted in RIM_SETTINGS.items():
                    name = f'{side}-frame-{style}-rim' if group == 'frame' else f'{side}-case-rim-{group}'
                    got = objects_settings[name]
                    assert all(got.get(k) == v for k, v in wanted.items()), (name, got)
        else:
            assert 'No clips are modeled' in readme and 'rests over the display, loose' in notes
            assert not any(k in v for v in objects_settings.values() for k in ('layer_height', 'elefant_foot_compensation')), 'Level parts carry no process settings'
        materials = 0
        for part in manifest['parts']:
            native = (ROOT / part['source']).read_bytes()
            assert archive.read('STL/' + part['id'] + '.stl') == native
            assert sha(native) == part['source_sha256']
            with zipfile.ZipFile(io.BytesIO(archive.read('3MF/' + part['id'] + '.3mf'))) as colored:
                model = ET.fromstring(colored.read('3D/3dmodel.model'))
            assert model.attrib['unit'] == 'millimeter'
            objects = {o.attrib['id']: o for o in model.findall('m:resources/m:object', ns)}
            build = model.findall('m:build/m:item', ns)
            assert len(build) == 1
            matrix = list(map(float, build[0].attrib['transform'].split()))
            assert matrix == part['build_transform']
            expected_rotation = [1, 0, 0, 0, 1, 0, 0, 0, 1]
            if '-frame-' in part['id'] or part['id'].endswith('-case-rim-plate'):
                expected_rotation = [1, 0, 0, 0, -1, 0, 0, 0, -1]
            elif part['id'].endswith('-display-sled'):
                expected_rotation = [0, 0, -1, 0, 1, 0, 1, 0, 0]
            assert matrix[:9] == expected_rotation, part['id']
            bed_z = float('inf')
            members = objects[build[0].attrib['objectid']].findall('m:components/m:component', ns)
            assert {x.attrib['objectid'] for x in members} == {str(m['object_id']) for m in part['material_parts']}
            assert all('transform' not in x.attrib for x in members)
            maximum_z = float('-inf')
            for material in part['material_parts']:
                raw = (ROOT / material['source']).read_bytes()
                assert sha(raw) == material['source_sha256']
                if material['source'] != part['source']:
                    assert archive.read(f"Materials/{part['id']}/{material['role']}.stl") == raw
                obj = objects[str(material['object_id'])]
                points = [tuple(float(v.attrib[a]) - part['translation_3mf_mm'][i]
                                for i, a in enumerate('xyz'))
                          for v in obj.findall('m:mesh/m:vertices/m:vertex', ns)]
                z_after_rotation = (sum((coord + shift) * axis for coord, shift, axis in
                                       zip(point, part['translation_3mf_mm'], matrix[2:9:3])) + matrix[11]
                                    for point in points)
                bed_z = min(bed_z, min(z_after_rotation))
                faces = obj.findall('m:mesh/m:triangles/m:triangle', ns)
                count = struct.unpack_from('<I', raw, 80)[0]
                assert len(raw) == 84 + count * 50 and len(faces) == count == material['triangles']
                for i, face in enumerate(faces):
                    actual = [value for key in ('v1', 'v2', 'v3') for value in points[int(face.attrib[key])]]
                    expected = struct.unpack_from('<9f', raw, 84 + i * 50 + 12)
                    assert all(abs(a-b) < 1e-6 for a, b in zip(actual, expected)), part['id']
                maximum_z = max(maximum_z, max(p[2] for p in points))
                materials += 1
            assert abs(bed_z) < 1e-5, part['id']
            if not rim and ('-frame-' in part['id'] or '-case-level-plate' in part['id']):
                assert abs(maximum_z - metadata['parameter_values_mm']['FrameTop']) < 1e-5
            if rim and '-frame-' in part['id']:
                assert abs(maximum_z - rim_top) < 1e-5, (part['id'], maximum_z)
            if rim and '-case-rim-' in part['id']:
                assert abs(maximum_z - 7.7) < 1e-5, (part['id'], maximum_z)   # rim top = plate top (tools/freecad/rim_frame.py EDGE_TOP)
        results.append({'case_style': case_style, 'style': style, 'parts': len(manifest['parts']),
                        'materials': materials, 'sha256': sha(kit.read_bytes())})
report = {'passed': True, 'method': 'Production printKit in Node; every STL byte and every translated 3MF triangle compared with native exports',
          'scene_sha256': sha(scene_path.read_bytes()), 'checker_sha256': sha(Path(__file__).read_bytes()),
          'frame_top_mm': metadata['parameter_values_mm']['FrameTop'],
          'kits': results, 'screw_joining_without_magnets_checked': True,
          'browser_download_tested': False, 'physical_acceptance': False}
(OUT / 'validation.json').write_text(json.dumps(report, indent=2) + '\n')
print(f'PASS: {len(results)} complete current print kits (Level and Color rim), exact STL bytes, registered 3MF triangles, '
      'roof heights, the face-down rim plate and the Color rim process settings')
