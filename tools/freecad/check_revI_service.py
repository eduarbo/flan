"""Nominal service checks and small fit coupons from the actual revI solids.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import hashlib,json,os,sys
from pathlib import Path
import FreeCAD as A
import FreeCADGui as G
import Part,MeshPart
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'tools/freecad'))
from slim_stack import overlap, cell_motion_checks
G.showMainWindow();G.getMainWindow().hide();doc=A.openDocument(str(ROOT/'mechanical/revI/Flan36.FCStd'));doc.recompute()
if doc.getObject('LevelStackReceipt'):
    from check_level_stack import AnalyticCollisionCache,cell_motion
    overlap=AnalyticCollisionCache()
    cell_motion_checks=cell_motion
def log(*args):sys.__stdout__.write(' '.join(map(str,args))+'\n');sys.__stdout__.flush()
def volume(a,b):
    return overlap(a,b)
steps=[0,.1,.2,.3,.5,.75,1,1.5,2,3,4,5,6,8,10,12,16,24]
report={'scope':'Nominal CAD only; sampled release path, not a physical fit/force test','frame_lift_samples_mm':steps,'halves':{},'coupons':{},'physical_acceptance':False}
for side,prefix in [('left','L_'),('right','R_')]:
    assembly=doc.getObject(prefix+'Half');assembly.Placement=A.Placement();doc.recompute()
    shapes={o.PartID[len(side)+1:]:o.Shape for o in doc.Objects if hasattr(o,'PartID') and o.PartID.startswith(side+'-')}
    styles=list(json.loads((ROOT/'design/cases.json').read_text())['styles'])
    case_sets={o.PartID[len(side)+1:]:set(getattr(o,'CaseStyles',None) or styles) for o in doc.Objects if hasattr(o,'PartID') and o.PartID.startswith(side+'-')}
    static={k:s for k,s in shapes.items() if k!='electronics-lid' and case_sets[k]-{'rim'}}
    # A Color rim frame lifts off its own case with the display held in it; its clips let go of the rim base and plate by flexing
    # (install_rim_frame.py checks it). Against the other parts the receptacle is drawn as its real stadium shell.
    import rim_frame
    rim_static={k:s for k,s in rim_frame.as_built(shapes).items() if 'rim' in case_sets[k] and k not in ('electronics-lid','tray','key-plate','display','display-sled')}
    checks={}
    for obj in [o for o in doc.Objects if hasattr(o,'FrameStyle') and o.TypeId!='App::Link' and o.Name.startswith(prefix)]:
        rim=getattr(obj,'FrameCase','')=='rim'
        moving=obj.Shape
        hits=[]
        for dz in steps:
            moved=moving.copy();moved.translate(A.Vector(0,0,dz))
            for name,fixed in (rim_static if rim else static).items():
                v=volume(moved,fixed)
                if v>.001:hits.append({'lift_mm':dz,'part':name,'volume_mm3':v})
        checks[obj.FrameStyle+('-rim' if rim else '')]=hits
        assert not hits,(side,obj.FrameStyle,rim,hits)
        log(side,obj.FrameStyle,'Color rim' if rim else '','sampled frame lift clear')
    cage=shapes['battery-retainer'].copy();cage.translate(A.Vector(0,0,.2))
    captured=volume(cage,shapes['pcb']);assert captured>.01,(side,'cage is not captured by PCB')
    # Both profiles include a continuous lead attached to the terminal region.
    # Only that explicit join may meet the cell-motion bound; free lead storage
    # must remain outside it. This does not qualify flexible unplugging.
    movement=cell_motion_checks(doc,side)
    for profile, leads in movement.items():
        assert len(leads)==2
        assert all(item['outside_attachment_overlap_mm3']<=.001 for item in leads),(side,profile,movement)
    pcb_lift=[]
    for dz in steps:
        moved=shapes['pcb'].copy();moved.translate(A.Vector(0,0,dz))
        for name in ['tray','battery-retainer','cradle','battery']:
            v=volume(moved,shapes[name])
            if v>.001:pcb_lift.append({'lift_mm':dz,'part':name,'volume_mm3':v})
    assert not pcb_lift,(side,'PCB release after screws/modules removed',pcb_lift)
    driver_hits=[]
    for mount in json.loads((ROOT/'design/revI-mounts.json').read_text())['left']:
        x,y=mount['xy'];x=x if side=='left' else 160-x
        driver=Part.makeCylinder(1.5,25,A.Vector(x,-y,mount['seat_z']+mount['head_height']))
        # Remove caps and frame first; remove plate after its three screws,
        # before accessing the two short PCB screws below its lower edge.
        for name,shape in shapes.items():
            if name=='electronics-lid' or name.startswith('screw-'):continue
            if mount['id'] in ['H4','H5'] and name=='key-plate':continue
            v=volume(driver,shape)
            if v>.001:driver_hits.append({'mount':mount['id'],'part':name,'volume_mm3':v})
    assert not driver_hits,(side,'nominal 3 mm driver shaft blocked',driver_hits)
    report['halves'][side]={'pcb_lift_after_plate_modules_removed':pcb_lift,'nominal_3mm_driver_shaft_collisions':driver_hits,'frame_lift_paths':checks,'cage_capture_overlap_at_0_2mm_lift_mm3':captured,'cell_translation_bound_vs_leads_mm3':movement}
    if side=='left':
        # Extract the production H2 post, the thinnest one, with the pilot of every base.
        mounts=json.loads((ROOT/'design/revI-mounts.json').read_text());x,y=mounts['left'][1]['xy'];pilot=mounts['pilot_diameter']/2
        assert mounts['left'][1]['id']=='H2' and abs(doc.L_Pilot2.Radius.Value-pilot)<1e-9
        thread=shapes['tray'].common(Part.makeCylinder(1.81,2.4,A.Vector(x,-y,1.4)))
        thread=thread.fuse(Part.makeBox(12,12,1.4,A.Vector(x-6,-y-6,0)).cut(Part.makeCylinder(pilot,2,A.Vector(x,-y,-.1))))
        for name,shape in [('m2-thread',thread)]:
            assert shape.isValid() and len(shape.Solids)==1,(name,'invalid coupon')
            mesh=MeshPart.meshFromShape(Shape=shape,LinearDeflection=.03,AngularDeflection=.12,Relative=False);assert mesh.isSolid()
            p=ROOT/'mechanical/revI'/('coupon-'+name+'.stl');mesh.write(str(p));shape.exportStep(str(p.with_suffix('.step')))
            report['coupons'][name]={'path':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
report['source_sha256']=hashlib.sha256((ROOT/'mechanical/revI/Flan36.FCStd').read_bytes()).hexdigest()
report['checker_sha256']=hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
(ROOT/'validation/revI-service.json').write_text(json.dumps(report,indent=2)+'\n')
log('PASS: sampled frame release, captive battery cage, cell/lead separation and the closed thread coupon')
A.closeDocument(doc.Name)
if os.environ.get('FILO_FREECAD_SUBPROCESS')=='1':
    sys.__stdout__.flush();sys.__stderr__.flush();os._exit(0)
