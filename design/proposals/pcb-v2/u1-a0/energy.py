#!/usr/bin/env python3
"""Presupuesto en los bornes de cada batería. Ningún valor de ejemplo es una medida.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import argparse
import math

# Límites de diseño propuestos. Estados en orden de escritura, pausa BLE y sueño.
HOURS = (4, 4, 16)
LIMITS_UA = {"izquierda": (450, 100, 10), "derecha": (320, 70, 10)}
NOMINAL_MAH = 100
USABLE = 0.80
DAYS = 30
DAILY_UAH = NOMINAL_MAH * 1000 * USABLE / DAYS


def evaluate(side, currents, extra_uah=0):
    """extra_uah es carga diaria adicional no incluida en las tres medias."""
    if len(currents) != 3 or not all(math.isfinite(v) and v > 0 for v in currents):
        raise ValueError("Se necesitan tres medias positivas y finitas en µA por mitad")
    if not math.isfinite(extra_uah) or extra_uah < 0:
        raise ValueError("El consumo adicional debe ser finito y no negativo")
    total = sum(h * i for h, i in zip(HOURS, currents)) + extra_uah
    margin = DAILY_UAH - total
    errors = [name for name, value, cap in zip(
        ("escritura", "pausa", "sueño"), currents, LIMITS_UA[side]) if value > cap]
    if margin < 0:
        errors.append("carga diaria")
    return total, margin, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for side in LIMITS_UA:
        parser.add_argument("--" + side, nargs=3, type=float,
                            metavar=("ESCRITURA_UA", "PAUSA_UA", "SUEÑO_UA"))
        parser.add_argument("--extra-" + side, type=float, default=0, metavar="UAH_DIA")
    args = vars(parser.parse_args())
    provided = [args[s] is not None for s in LIMITS_UA]
    if any(provided) and not all(provided):
        parser.error("Faltan datos de una mitad")
    print("ENTRADAS EXTERNAS" if all(provided) else "SIMULACIÓN · sin mediciones")
    print(f"Tope por mitad · {DAILY_UAH/1000:.3f} mAh/día · {DAILY_UAH/24:.2f} µA")
    failed = False
    for side, targets in LIMITS_UA.items():
        try:
            total, margin, errors = evaluate(side, args[side] or targets, args["extra_" + side])
        except ValueError as exc:
            parser.error(str(exc))
        state = "excede " + ", ".join(errors) if errors else "dentro del presupuesto"
        print(f"{side} · {total/1000:.3f} mAh/día · {total/24:.2f} µA"
              f" · margen {margin:+.1f} µAh/día · {state}")
        failed |= bool(errors)
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
