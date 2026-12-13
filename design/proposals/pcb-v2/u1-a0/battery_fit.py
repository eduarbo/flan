"""Check the largest PKCELL pack in the existing assembly. No native files changed.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path

import FreeCAD as App
import Part
from level_stack import rounded_path

V = App.Vector
OUT = Path(__file__).resolve().parents[4] / "build/flan-u1-a0"


def save(side, name, solid):
    path = OUT / f"pack-{side}-{name}.step"
    assert solid.isValid() and len(solid.Solids) == 1
    solid.exportStep(str(path))
    saved = Part.read(str(path))
    assert saved.isValid() and len(saved.Solids) == 1
    assert abs(saved.Volume - solid.Volume) < .001
    return saved


def battery_study(side, shape, model, tolerance):
    """PKCELL QA.S.0228, edition A, p.5. Maximum dimensions before ageing."""
    ref = shape("Cell_adafruit_1570").BoundBox
    x, y, z = ref.Center.x, ref.Center.y - .275, ref.ZMin

    def box(w, l, h, dx, dy, dz):
        return Part.makeBox(w, l, h, V(x + dx, y + dy, z + dz))

    cell = box(12.3, 32, 4.3, -6.15, -16, 0)
    original = cell.copy()
    original.translate(V(0, .275, 0))
    clash = original.common(shape("KeeperCableExit")).Volume
    assert clash > 12
    pcb = shape("SlimPCBLeadNotch")
    cradle = shape("LevelCradleCableExit")
    # Recess the two seats to fit the longer pack. Retain the captured feet under the PCB.
    walls = []
    for dy in (-16.725, 16.125):
        cradle = cradle.cut(box(14.4, .9, 1, -7.2, dy - .15, 1.5))
        walls += [box(12.3, .6, 3.4, -6.15, dy, 1.6),
                  box(13.8, .6, .65, -6.9, dy, 1.6)]
    roof = box(12.3, 33.45, .6, -6.15, -16.725, 4.65)
    opening = box(11.1, 32.1, 1, -5.55, -16.05, 4.5)
    channel = shape("KeeperCableTool").BoundBox
    slot = box(channel.XLength+.8, 2, channel.ZLength+.9, channel.XMin - x-.4, -17.3, channel.ZMin - z-.2)
    keeper = roof.cut(opening).multiFuse(walls).cut(slot).removeSplitter()
    film = box(4.1, 26, .60, -2.05, -13, 4.3)
    cradle = cradle.removeSplitter()
    # SEMITEC 103JT-025. Film and 0.1 mm mounting allowance only, not the two leads.
    film = save(side, 'ntc', film)
    cell = save(side, 'max', cell)
    cradle = save(side, 'cradle', cradle)
    keeper = save(side, 'keeper', keeper)
    low = model.copy()
    low.translate(V(0, 0, -tolerance))
    # Drop the support ledges only by the actual stack change. Standard ledges
    # are a hard stop for short headers, not a preload for a 0.6 mm PCB.
    riser = shape("Riser")
    assert riser.common(model).Volume < .001
    assert riser.common(low).Volume > 0
    bounds = riser.BoundBox
    short = riser.cut(Part.makeBox(bounds.XLength + 2, bounds.YLength + 2, 1,
                                  V(bounds.XMin - 1, bounds.YMin - 1, bounds.ZMax - tolerance)))
    short = save(side, 'riser-low', short)
    assert short.common(low).Volume < .001
    old_wire = shape("ActiveBatteryLead1").common(model).Volume
    assert old_wire > 0
    obstacles = [pcb, shape("MCUSockets"), low]
    for part in (cradle, keeper, cell, film):
        for other in obstacles:
            assert part.distToShape(other)[0] > .09, (side, part.BoundBox, other.BoundBox)
    assert keeper.distToShape(cell)[0] > .12
    assert keeper.distToShape(cradle)[0] > .09
    assert cradle.distToShape(cell)[0] > .09
    assert film.distToShape(keeper)[0] > .09
    print(f"A0 {side} · PKCELL · invasión original {clash:.3f} mm³ · cable {old_wire:.3f} mm³"
          f" · U1 baja a celda {low.distToShape(cell)[0]:.4f} mm y NTC {low.distToShape(film)[0]:.4f} mm",
          flush=True)

    # Design envelope for a short, factory-terminated pair. No cutting of a live pack.
    right = side.endswith("R")
    assert abs(x - (37.2 if right else 122.8)) < .001 and abs(y + 30.075) < .001
    def pos(px, py, pz):
        return V(160 - px if right else px, -py, pz)

    tool = Part.makeBox(1.85, 6.2, 4.5, pos(116.70 if right else 114.85, 53.1, 5.1))
    sled = save(side, 'sled', shape('SlimDisplayHeaderClearance').cut(tool))
    assert sled.common(model).Volume < .001
    plug = shape('SlimJST')
    obstacles += [cradle, keeper, film, sled, riser, shape('MCUHeaders'), shape('NiceView'),
                  shape('SlimDisplaySocket'), shape('RimFrame_talavera'), shape('Case_rim_base')]
    for i, (sx, sz, ez, ey) in enumerate(((118.33, 3.8, 7.2, 59.2), (119.23, 4.55, 8, 57.2))):
        pts = [pos(sx, 46.075, sz), pos(sx, 48.35, sz), pos(sx, 48.35, ez),
               pos(115.45, 48.35, ez), pos(115.45, ey, ez), pos(117.2, ey, ez)]
        path = Part.Wire(rounded_path(pts, 1.4))
        circle = Part.Wire([Part.makeCircle(.35, pts[0], pts[1] - pts[0])])
        lead = save(side, f'lead{i}', path.makePipeShell([circle], True, False))
        for end in (cell, plug):
            assert lead.distToShape(end)[0] < .001 and lead.common(end).Volume < .001
        gaps = [lead.distToShape(other)[0] for other in obstacles]
        print(f"A0 {side} · cable {i} · {path.Length:.3f} mm · mínimo {min(gaps):.4f} mm", flush=True)
        assert min(gaps) > .09, (side, gaps)
        obstacles.append(lead)
