#!/usr/bin/env python3
"""Ensayos sintéticos de la integración y los límites por mitad."""
# SPDX-License-Identifier: GPL-3.0-or-later
from io import StringIO
from math import isclose
from energy import budget, evaluate, integrate, LIMITS_UA


def check():
    limit = budget(95)
    assert isclose(limit, 76000 / 30)
    assert isclose(budget(95, 96), limit) and isclose(budget(95, 80), 64000 / 30)
    for side, targets in LIMITS_UA.items():
        total, _, errors = evaluate(side, targets)
        assert not errors and total == (2360 if side == "izquierda" else 1720)
        _, _, errors = evaluate(side, targets, daily_uah=budget(95, 80))
        assert errors == (["carga diaria"] if side == "izquierda" else [])
        assert evaluate(side, (1, 1, 10.1))[2] == ["sueño"]
    assert evaluate("izquierda", (450, 100, 10), extra_uah=174)[2] == ["carga diaria"]
    header = "time_us,current_ua\n"
    mean, charge, peak, span = integrate(StringIO(header + "0,1\n100,9\n200,1\n250,1\n"), 100)
    assert isclose(mean, 4.2) and isclose(charge, 1050/3.6e9)
    assert peak == 9 and isclose(span, .00025)
    for trace in ("", "1,2\n1,3", "0,1\n101,9", "0,1\n1,-1", "0,1\n1,nan", "0,0\n1,0"):
        try:
            integrate(StringIO(header + trace), 100)
        except ValueError:
            continue
        raise AssertionError(trace)
    print("Energía OK · picos, huecos, reserva, corte y límites por mitad")


if __name__ == "__main__":
    check()
