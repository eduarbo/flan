"""Developed length and 3D routing for the static Pinnacle trial. Units mm.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import math

GND, AUX, SDA, SCL, DR = "GND", "V_AUX", "AUX_SDA", "AUX_SCL", "AUX_IRQ"
# Pin numbering is referenced to the bare board, never to the mirrored frame.
SIGNALS = {1: (11, GND), 2: (12, AUX), 3: (10, SDA), 4: (9, SCL), 5: (4, DR)}
CY = 28.95
# Flat anchor landing relative to the J3 center in X. Keep clear of J4 and R3.
LAND = (-6.00, -4.25, 20.10, 24.15)
ACTIVE, APERTURE, SEAT = 21.60, 22.70, 23.85
MIN_BOARD, MAX_BOARD = 22.95, 23.45
R1, R2 = 1.10, 1.10
Y0, Y1 = 24.60, 26.20
Y2, Y3 = Y1 + R1, Y1 + R1 + R2
SOCKET_Y = CY + 7.20
Y5 = SOCKET_Y + 0.01
Y4 = Y5 - R2
BOARD_TOP = 9.2862 + 0.80
Z0, Z1, TIP = BOARD_TOP + 0.10, 15.35, 21.90
T, END, STIFF = 0.10, 0.30, 4.25
A = Y1 - Y0
B = A + math.pi * R1 / 2
C = B + Z1 - Z0 - R1 - R2
D = C + math.pi * R2 / 2
E = D + Y4 - Y3
F = E + math.pi * R2 / 2
L = F + TIP - Z1 - R2
START, FINISH = D + 0.20, E - 0.20
MID = (D + E) / 2
PULL = {AUX: -1.6, GND: -0.85, SDA: 0, SCL: 0.8, DR: 1.65}
NECK = 1.60


def island(side):
    x, c = locations(side)
    return (x + c) / 2 - (0.35 if side == "left" else 0)


def locations(side):
    assert side in ("left", "right")
    j3 = 122.8 if side == "left" else 37.2
    return j3 - 2.50, 126.3 if side == "left" else 33.7


def fingers():
    names = dict(SIGNALS.values())
    return [(i, (6.5 - i) * 0.5, 0.35, 3.08, names.get(i)) for i in range(1, 13)]


def path(side):
    x, c = locations(side)
    # X increases in keyboard coordinates on both halves. S is developed length.
    h = island(side)
    return [
        (x - 2.55, 0),
        (x + 2.55, 0),
        (x + 2.55, START),
        (h + 2.85, MID - NECK),
        (h + 2.85, MID + NECK),
        (c + 3.25, FINISH),
        (c + 3.25, L - 0.3),
        (c + 2.95, L),
        (c - 2.95, L),
        (c - 3.25, L - 0.3),
        (c - 3.25, FINISH),
        (h - 2.85, MID + NECK),
        (h - 2.85, MID - NECK),
        (x - 2.55, START),
    ]


def copper(side):
    x, c = locations(side)
    routes = {}
    for n, (j, signal) in SIGNALS.items():
        origin = x + n - 3
        target = c + (6.5 - j) * 0.5
        # GND runs around the V_AUX heel. Keep each bend zone perpendicular.
        points = [(origin, 1)]
        if n == 1:
            points += [(origin, 0.22), (x - 0.50, 0.22)]
            origin = x - 0.50
        m = island(side) + PULL[signal]
        points += [
            (origin, START),
            (m, MID - NECK),
            (m, MID + NECK),
            (target, FINISH),
            (target, L - 1.7),
        ]
        routes[signal] = points
    return routes
