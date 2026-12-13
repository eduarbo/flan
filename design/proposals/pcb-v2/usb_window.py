"""Axial bounds for J6. No edits to the routed footprint. Run in KiCad Python.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import math
from pathlib import Path

import pcbnew as pcb


def dimensions():
    path = Path(__file__).with_name("u1-a0") / "Flan-U1-A0.kicad_pcb"
    board = pcb.LoadBoard(str(path))
    j6 = board.FindFootprintByReference("J6")
    assert j6.GetValue() == "UJ20-C-H-G-MSMT-3-P16-TR"
    anchors, lands = [], []
    for p in j6.Pads():
        _x, y = pcb.ToMM(p.GetPosition() - j6.GetPosition())
        _width, length = pcb.ToMM(p.GetSize())
        if p.GetNumber() == "S1":
            hole, depth = pcb.ToMM(p.GetDrillSize())
            anchors.append((y, hole, depth, (length - depth) / 2))
        else:
            lands.append(y - length / 2)
    assert len(anchors) == 4 and len(lands) == 12
    assert max(lands) - min(lands) < 0.0001
    assert {a[:3] for a in anchors} == {(2.13, 0.6, 1.6), (6.1, 0.6, 1.2)}
    return anchors, max(lands)


def interval(dims, body, tail, *, shrink=0, registration=0, extra=0, gap=0, stop=6.70):
    """Interval safe at either sign of drill displacement. Centered mouth, nominal routing."""
    anchors, copper = dims
    low = copper + gap - body - tail
    high = stop - gap - body
    for y, hole, depth, _annulus in anchors:
        cy, length = (2.1, 1.2) if y < 4 else (6.1, 0.8)
        radius = (hole - shrink) / 2
        corner = 0.10 + registration
        if radius <= corner:
            raise ValueError("La pata no cabe en el ancho")
        travel = (depth - hole - length - extra) / 2 + math.sqrt(radius**2 - corner**2)
        low = max(low, y - cy + registration - travel)
        high = min(high, y - cy - registration + travel)
    return low, high


def window(*args, **kwargs):
    low, high = interval(*args, **kwargs)
    return high - low


def main():
    dims = dimensions()
    # Keep the footprint pad border and the existing 0.20 mm edge-to-copper rule.
    # The first anchor can grow toward the edge only by the remaining clearance.
    y, hole, length, annulus = min(dims[0])
    limit = 2 * (y - 0.92 - annulus - 0.20)
    assert math.isclose(limit, 1.62)
    print(
        f"Frente · límite centrado {limit:.3f} mm · crecimiento simétrico {limit - length:.3f} mm"
    )
    for body, tail, baseline in [(6.80, 0.80, 0.052843), (6.20, 0.60, 0.072843)]:
        original = window(dims, body, tail)
        assert abs(original - baseline) < 1e-6
        # 50 µm is a sensitivity test, not a solder acceptance criterion.
        cases = [
            {},
            {"shrink": 0.08},
            {"shrink": 0.08, "registration": 0.075},
            {"shrink": 0.08, "registration": 0.075, "extra": 0.20},
        ]
        span = [window(dims, body, tail, gap=0.05, **case) for case in cases]
        assert span[0] > 0 and all(v < 0 for v in span[1:])
        print(
            f"Cuerpo {body:.2f} mm · intervalos con 0.05 mm de reserva",
            *(f"{v:+.4f}" for v in span),
        )
    # Isolate the front anchor and test the best possible symmetric enlargement.
    best = ([(y, hole, limit, annulus)], dims[1])
    deficit = window(best, 6.80, 0.80, gap=0.05, shrink=0.08)
    assert deficit < 0
    print(f"Pata delantera sola al límite · {deficit:+.4f} mm · insuficiente")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    main()
