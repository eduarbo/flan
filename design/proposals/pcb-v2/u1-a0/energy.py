#!/usr/bin/env python3
"""Presupuesto en los bornes de cada batería. Ningún valor de ejemplo es una medida.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import argparse
import csv
import math

# Límites de diseño propuestos. Estados en orden de escritura, pausa BLE y sueño.
HOURS = (4, 4, 16)
LIMITS_UA = {"izquierda": (450, 100, 10), "derecha": (320, 70, 10)}
# PKCELL QA.S.0228, p. 2. Use the rated minimum, before the separate reserve.
MINIMUM_MAH = 95
USABLE = 0.80
DAYS = 30
DAILY_UAH = MINIMUM_MAH * 1000 * USABLE / DAYS


def evaluate(side, currents, extra_uah=0, daily_uah=DAILY_UAH):
    """extra_uah es carga diaria adicional no incluida en las tres medias."""
    if len(currents) != 3 or not all(math.isfinite(v) and v > 0 for v in currents):
        raise ValueError("Se necesitan tres medias positivas y finitas en µA por mitad")
    if not math.isfinite(extra_uah) or extra_uah < 0:
        raise ValueError("El consumo adicional debe ser finito y no negativo")
    total = sum(h * i for h, i in zip(HOURS, currents)) + extra_uah
    margin = daily_uah - total
    errors = [name for name, value, cap in zip(
        ("escritura", "pausa", "sueño"), currents, LIMITS_UA[side]) if value > cap]
    if margin < 0:
        errors.append("carga diaria")
    return total, margin, errors


def budget(capacity, to_cutoff=None):
    """Aplicar la reserva después de descontar la carga inaccesible al corte."""
    usable = capacity
    if to_cutoff is not None:
        if not math.isfinite(to_cutoff) or to_cutoff <= 0:
            raise ValueError("Se necesita la descarga útil hasta el corte, en mAh")
        usable = min(usable, to_cutoff)
    return usable * USABLE * 1000 / DAYS


def integrate(samples, max_gap_us):
    """Integrate a continuous discharge trace in µA·µs, including transient peaks."""
    if max_gap_us <= 0:
        raise ValueError("El intervalo máximo debe ser positivo")
    rows = csv.reader(samples)
    header = next(rows, [])
    ppk = header[:2] == ["Timestamp(ms)", "Current(uA)"]
    digital = [f"D{i}" for i in range(8)]
    if ppk:
        if header[2:] not in ([], ["D0-D7"], digital, ["D0-D7", *digital]):
            raise ValueError("Columnas desconocidas en la captura de Nordic")
    elif header != ["time_us", "current_ua"]:
        raise ValueError("Se requiere time_us,current_ua o Timestamp(ms),Current(uA)")
    first = previous = None
    peak = last = area = 0.
    for n, row in enumerate(rows, 2):
        if len(row) != len(header) and not (
                ppk and len(header) >= 10 and len(row) == len(header) - 7 and not any(row[2:])):
            raise ValueError(f"Fila incompleta en {n}")
        if ppk:
            us = float(row[0]) * 1000
            if not math.isfinite(us) or abs(us - round(us)) > 1e-4:
                raise ValueError(f"Tiempo fuera de resolución en {n}")
            t = round(us)
        else:
            t = int(row[0])
        i = float(row[1])
        if t < 0 or not math.isfinite(i) or i < 0:
            raise ValueError(f"Muestra de descarga inválida en {n}")
        if previous is None:
            first = t
        else:
            dt = t - previous
            if not 0 < dt <= max_gap_us:
                raise ValueError(f"Tiempo no creciente o hueco de {dt} µs en {n}")
            area += (last + i) * .5 * dt
        peak = max(i, peak)
        previous, last = t, i
    if first == previous or not math.isfinite(area) or area <= 0:
        raise ValueError("Traza vacía, sin duración o sin descarga registrada")
    return area / (previous - first), area / 3.6e9, peak, (previous - first) / 1e6


def read_trace(path, max_gap_us):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return integrate(f, max_gap_us)


def compare_left(before, after):
    """Pair one workload on the left. Do not extrapolate a single state to days."""
    if before[3] != after[3]:
        raise ValueError("Recorta ambas capturas al mismo intervalo de prueba")
    return before[0] - after[0], before[1] - after[1], 100 * (1 - after[1] / before[1])


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--capacidad-mah", type=float, default=MINIMUM_MAH)
    parser.add_argument("--max-gap-us", type=int)
    parser.add_argument("--comparar-izquierda", nargs=2, metavar=("ANTES", "DESPUÉS"))
    parser.add_argument("--hasta-corte-mah", nargs=2, type=float, metavar=("IZQ", "DER"))
    for side in LIMITS_UA:
        parser.add_argument("--csv-" + side, nargs=3, metavar=("ESCRITURA", "PAUSA", "SUEÑO"))
        parser.add_argument("--" + side, nargs=3, type=float,
                            metavar=("ESCRITURA_UA", "PAUSA_UA", "SUEÑO_UA"))
        parser.add_argument("--extra-" + side, type=float, default=0, metavar="UAH_DIA")
    args = vars(parser.parse_args())
    if args["comparar_izquierda"]:
        if not args["max_gap_us"] or args["max_gap_us"] <= 0:
            parser.error("Indica --max-gap-us según la frecuencia del instrumento")
        if (args["hasta_corte_mah"] or args["capacidad_mah"] != MINIMUM_MAH or
                any(args[s] or args["csv_" + s] or args["extra_" + s] for s in LIMITS_UA)):
            parser.error("Compara un solo ensayo por vez, separado de la proyección diaria")
        try:
            before, after = (read_trace(p, args["max_gap_us"]) for p in args["comparar_izquierda"])
            delta, saved, percent = compare_left(before, after)
        except (OSError, ValueError, OverflowError, csv.Error) as exc:
            parser.error(str(exc))
        print(f"Izquierda · {before[3]:g} s · {before[0]:.3f} → {after[0]:.3f} µA de media"
              f" · pico {before[2]:g} → {after[2]:g} µA")
        print(f"Ahorro en el ensayo · {delta:+.3f} µA · {saved:+.6f} µAh · {percent:+.2f} %")
        return int(saved < 0)
    capacity = args["capacidad_mah"]
    if not math.isfinite(capacity) or capacity <= 0:
        parser.error("La capacidad debe ser finita y positiva")
    try:
        limits = {s: budget(capacity, observed) for s, observed in
                  zip(LIMITS_UA, args["hasta_corte_mah"] or (None, None))}
    except ValueError as exc:
        parser.error(str(exc))
    traces = [args["csv_" + s] is not None for s in LIMITS_UA]
    if any(traces):
        if not all(traces) or any(args[s] is not None for s in LIMITS_UA):
            parser.error("Elige seis trazas o las medias de las dos mitades")
        if not args["max_gap_us"]:
            parser.error("Indica --max-gap-us según la frecuencia del instrumento")
        for side in LIMITS_UA:
            args[side] = []
            for state, path in zip(("escritura", "pausa", "sueño"), args["csv_" + side]):
                try:
                    mean, charge, peak, seconds = read_trace(path, args["max_gap_us"])
                except (OSError, ValueError, OverflowError, csv.Error) as exc:
                    parser.error(f"{path} · {exc}")
                args[side].append(mean)
                print(f"{side} · {state} · {seconds:g} s · {mean:.3f} µA de media"
                      f" · pico {peak:g} µA · {charge:.6f} µAh")
    elif args["max_gap_us"] is not None:
        parser.error("--max-gap-us solo se usa con trazas")
    provided = [args[s] is not None for s in LIMITS_UA]
    if any(provided) and not all(provided):
        parser.error("Faltan datos de una mitad")
    print("ENTRADAS EXTERNAS" if all(provided) else "SIMULACIÓN · sin mediciones")
    failed = False
    autonomy = {}
    for side, targets in LIMITS_UA.items():
        limit = limits[side]
        try:
            total, margin, errors = evaluate(side, args[side] or targets, args["extra_" + side], limit)
        except ValueError as exc:
            parser.error(str(exc))
        state = "excede " + ", ".join(errors) if errors else "dentro del presupuesto"
        autonomy[side] = DAYS * limit / total
        print(f"{side} · {total/1000:.3f} de {limit/1000:.3f} mAh/día · {total/24:.2f} µA"
              f" · margen {margin:+.1f} µAh/día · {state}")
        failed |= bool(errors)
    limiting = min(autonomy, key=autonomy.get)
    print(f"Proyección hasta la reserva o corte · {autonomy[limiting]:.2f} días · limita {limiting}")
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
