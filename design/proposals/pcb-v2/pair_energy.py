"""Compare paired battery traces including the BLE cost on the other half.
No use of USB current or battery percentages as a discharge trace.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import argparse
import csv
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).with_name("u1-a0")))
from energy import HOURS, LIMITS_UA, MINIMUM_MAH, budget, evaluate, read_trace

STATES = ("typing", "pause", "sleep")
# Keep the two incompatible 23 mm families separate. See README for limits.
CIRQUE_UA = {
    "Gen6s": {"active": 11600.0, "idle": 1900.0, "sleep": 870.0},
    "Pinnacle": {"active": 2900.0, "idle": 1700.0, "sleep": 40.0, "shutdown": 0.23},
}


def seconds_available(left_uah, right_uah, extra_left, extra_right):
    """Concurrent cost on the two cells. No credit for negative deltas or idle time."""
    if not all(
        math.isfinite(x) for x in (left_uah, right_uah, extra_left, extra_right)
    ):
        raise ValueError("Datos no finitos")
    if min(left_uah, right_uah) < 0:
        return 0.0
    limits = [
        3600 * m / i
        for m, i in ((left_uah, extra_left), (right_uah, extra_right))
        if i > 0
    ]
    return min(86400.0, *limits) if limits else 86400.0


def accessory_costs():
    return {
        "touch": {
            # 13 I²C bytes including addresses, 9 clocks each, 100 frames/s.
            "pull_minute": (3e6 / 4700)
            * (13 * 9 * 100 / 100000)
            * 3
            / (3.7 * 0.9 * 60),
            "pause_session": CIRQUE_UA["Pinnacle"]["idle"]
            * 1.5
            * 3
            / (3.7 * 0.9 * 3600),
        },
        "margins": [evaluate(side, row)[1] for side, row in LIMITS_UA.items()],
        "per_minute": {
            name: modes["active"] * 3 / (3.7 * 0.90 * 60)
            for name, modes in CIRQUE_UA.items()
        },
    }


def study():
    daily = budget(MINIMUM_MAH)
    costs = accessory_costs()
    left, right = costs["margins"]
    print(
        "ESTUDIO · sin medición · solo accesorio, 3 V / batería de 3.7 V, rendimiento supuesto del 90 %"
    )
    for name, modes in CIRQUE_UA.items():
        print(name)
        for state, ua in modes.items():
            equivalent = ua * 3 / (3.7 * 0.90)
            times = [
                seconds_available(left, right, *cost)
                for cost in ((equivalent, 0), (0, equivalent))
            ]
            print(
                f"{state} · {equivalent:.1f} µA adicionales en batería · techos {times[0]:.1f} / {times[1]:.1f} s al día"
            )
        # No idle or sleep current outside this window. Switching and BLE remain unmeasured.
        extra = costs["per_minute"][name] * 10
        print(
            f"10 min con el resto apagado · {extra:.1f} µAh · márgenes {left - extra:+.1f} / {right - extra:+.1f}"
        )
        print(
            f"Dormido 24 h · {modes['sleep'] * 24 / 1000:.2f} mAh en el sensor frente a "
            f"{daily * 3.7 * 0.90 / 3 / 1000:.2f} mAh/día disponibles en 3 V para todo el equipo por mitad"
        )


def paired(folder, max_gap, capacity):
    if max_gap <= 0:
        raise ValueError("El intervalo máximo debe ser positivo")
    daily = budget(MINIMUM_MAH, capacity)
    totals = {}
    # A paired state is the same workload before/after, synchronized on both probes.
    for state in STATES:
        spans = set()
        for run in ("before", "after"):
            for side in ("left", "right"):
                avg, _, peak, span = read_trace(
                    folder / f"{run}-{side}-{state}.csv", max_gap
                )
                spans.add(span)
                totals.setdefault((run, side), []).append(avg)
                print(
                    f"{run} {side} {state} · {span:g} s · media {avg:.3f} µA · pico {peak:g} µA"
                )
        if len(spans) != 1:
            raise ValueError(f"{state}: duraciones no comparables")
    errors = []
    pair = {run: [] for run in ("before", "after")}
    for side, label in [("left", "izquierda"), ("right", "derecha")]:
        before, after = (totals[run, side] for run in pair)
        old = sum(t * i for t, i in zip(HOURS, before))
        new, margin, fail = evaluate(label, after, daily_uah=daily)
        pair["before"].append(old)
        pair["after"].append(new)
        print(f"{label}: {old:.2f} → {new:.2f} µAh/día · margen {margin:+.2f} µAh/día")
        errors.extend(f"{label}: {why}" for why in fail)
        if new > old:
            errors.append(f"{label}: aumento diario")
    print(
        f"Mitad limitante · {max(pair['before']):.2f} → {max(pair['after']):.2f} µAh/día"
    )
    return errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--trazas", type=Path)
    parser.add_argument("--max-gap-us", type=int)
    parser.add_argument("--hasta-corte-mah", type=float)
    args = parser.parse_args()
    if args.trazas is None:
        if args.max_gap_us is not None or args.hasta_corte_mah is not None:
            parser.error("Falta --trazas")
        study()
    else:
        if args.max_gap_us is None or args.hasta_corte_mah is None:
            parser.error("Indica --max-gap-us y --hasta-corte-mah")
        try:
            errors = paired(args.trazas, args.max_gap_us, args.hasta_corte_mah)
        except (ValueError, OSError, csv.Error, OverflowError) as exc:
            parser.error(str(exc))
        if errors:
            raise SystemExit("Revisar · " + ", ".join(errors))
        print(
            "Comparación energética dentro de objetivos. Falta aceptación funcional y de autonomía."
        )
