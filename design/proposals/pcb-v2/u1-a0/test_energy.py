#!/usr/bin/env python3
"""Ensayos sintéticos de la integración y los límites por mitad."""
# SPDX-License-Identifier: GPL-3.0-or-later
from io import StringIO
from math import isclose
from energy import budget, compare_left, evaluate, integrate, LIMITS_UA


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
    # Nordic exports ms and µA, and may omit NaN samples entirely.
    ppk = "Timestamp(ms),Current(uA)"
    samples = "0,1\n0.100,9\n0.200,1\n0.250,1\n"
    for fields in ("", ",D0-D7", ",D0,D1,D2,D3,D4,D5,D6,D7", ",D0-D7,D0,D1,D2,D3,D4,D5,D6,D7"):
        suffix = ",0" * fields.count(",")
        data = "\n".join(line + suffix for line in samples.splitlines())
        result = integrate(StringIO(ppk + fields + "\n" + data), 100)
        assert result == (mean, charge, peak, span)
    smaller = integrate(StringIO(ppk + "\n0,1\n0.100,1\n0.200,1\n0.250,1"), 100)
    delta, saved, percent = compare_left(result, smaller)
    assert isclose(delta, 3.2) and isclose(saved, 800 / 3.6e9) and isclose(percent, 100*3.2/4.2)
    assert compare_left(smaller, result)[1] < 0
    try:
        compare_left(result, (*smaller[:3], span + .001))
    except ValueError:
        pass
    else:
        raise AssertionError("Duraciones distintas")
    for trace in ("0,1\n0.101,9", "0,1\n0.0015,3", "0,1\n0.1,NaN", "0,1\n0.01,2,3"):
        try:
            integrate(StringIO(ppk + "\n" + trace), 100)
        except ValueError:
            continue
        raise AssertionError(trace)
    print("Energía OK · picos, huecos, reserva, corte, comparación y CSV de Nordic")


if __name__ == "__main__":
    check()
