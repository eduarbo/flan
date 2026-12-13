"""Check the U1 A0, J3 corridor, V2 and alignment coupons in the same coordinates.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import sys
from pathlib import Path

import pcbnew as pcb

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "u1-a0"))
from verify_pins import net, pads, positions

OUT = HERE.parents[2] / "build/flan-v2"


def validate():
    u1 = pcb.LoadBoard(str(HERE / "u1-a0/Flan-U1-A0.kicad_pcb"))
    reference = positions(pads(u1, "J1"))
    assert set(reference.values()) == {
        (x, i * 2540000) for x in (0, 15240000) for i in range(12)
    }
    aux = pads(u1, "J3")
    raw = pads(u1, "J1")["D1"].GetPosition()
    nets = [
        "GND",
        "V_AUX",
        "AUX_SDA",
        "AUX_SCL",
        "AUX_IRQ",
        "AUX_SCK",
        "AUX_MOSI",
        "AUX_MISO",
        "AUX_CS",
        "GND",
    ]
    assert len(aux) == len(nets)
    for side in ("left", "right"):
        path = OUT / "pcb" / ("flan36-" + side + ".kicad_pcb")
        board = pcb.LoadBoard(str(path))
        report = json.loads((OUT / "pcb" / (side + "-drc.json")).read_text())
        assert not any(
            report[k] for k in ("schematic_parity", "unconnected_items", "violations")
        )
        host = pads(board, "U1")
        assert positions(host) == reference
        d1 = host["D1"].GetPosition()
        corner = d1 + pcb.VECTOR2I_MM(2.37, 25.20)
        antenna = pcb.BOX2I(corner, pcb.VECTOR2I_MM(10.50, 3.80))
        assert not any(t.HitTest(antenna, False, 0) for t in board.GetTracks())
        assert not any(
            p.HitTest(antenna, False, 0)
            for f in board.GetFootprints()
            for p in f.Pads()
        )
        assert not any(
            z.GetBoundingBox().Intersects(antenna)
            for z in board.Zones()
            if not z.GetIsRuleArea()
        )
        x = 122800000 if side == "left" else 37200000
        for index, signal in enumerate(nets):
            p = aux[str(index + 1)]
            assert p.GetLayer() == pcb.F_Cu and net(p) == signal
            assert pcb.ToMM(p.GetSize()) == (0.6, 1.2)
            assert tuple(p.GetPosition() - raw + d1) == (
                x - 4500000 + index * 1000000,
                25600000,
            )
        assert [net(pads(board, "J2")[str(i)]) for i in range(1, 6)] == [
            "DISP_MOSI",
            "DISP_SCK",
            "VCC",
            "GND",
            "DISP_CS",
        ]
        for supply, expected in [
            ("BAT_PLUS", {"J1.1", "SW1.3" if side == "left" else "SW1.1"}),
            ("BAT_SW", {"SW1.2", "U1.RAW"}),
            ("VCC", {"U1.VCC", "J2.3"}),
        ]:
            found = {
                f.GetReference() + "." + p.GetNumber()
                for f in board.GetFootprints()
                for p in f.Pads()
                if net(p) == supply
            }
            assert found == expected
        print(
            side,
            "24/24 · J3",
            x / 1e6,
            "25.6 · J2, alimentación y exclusión de antena OK",
        )


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    validate()
