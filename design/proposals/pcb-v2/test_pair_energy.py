"""Synthetic traces for the two-probe energy comparison. No measurements."""

import contextlib
import math
import tempfile
import unittest
from io import StringIO
from pathlib import Path

from pair_energy import STATES, accessory_costs, paired, seconds_available


class Paired(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.folder = Path(work.name)
        for side, target in (("left", (450, 100, 10)), ("right", (320, 70, 10))):
            for state, ua in zip(STATES, target):
                for arm in ("before", "after"):
                    self.write(f"{arm}-{side}-{state}", ua)

    def write(self, name, ua, end=200):
        (self.folder / (name + ".csv")).write_text(
            f"time_us,current_ua\n0,{ua}\n100,{ua}\n{end},{ua}\n"
        )

    def run_pair(self, capacity=95):
        with contextlib.redirect_stdout(StringIO()):
            return paired(self.folder, 100, capacity)

    def test_tradeoff(self):
        self.assertEqual(self.run_pair(), [])
        self.write("after-left-typing", 400)
        self.write("after-right-pause", 71)
        self.assertEqual(self.run_pair(), ["derecha: pausa", "derecha: aumento diario"])

    def test_discharge(self):
        self.assertEqual(self.run_pair(85), ["izquierda: carga diaria"])
        self.assertEqual(seconds_available(10, 50, 100, 1000), 180)
        self.assertEqual(seconds_available(-1, 50, 0, 1000), 0)
        with self.assertRaises(ValueError):
            seconds_available(math.nan, 50, 0, 1000)

    def test_pointer(self):
        costs = accessory_costs()
        left, right = costs["margins"]
        bus = costs["touch"]["pull_minute"]
        pause = costs["touch"]["pause_session"]
        self.assertAlmostEqual(bus, 1.12133, places=5)
        self.assertAlmostEqual(pause, 0.63814, places=5)
        right -= 10 * (costs["per_minute"]["Pinnacle"] + bus) + 60 * pause
        self.assertEqual(round(right), 328)
        self.assertEqual(round(left - 1200 * 10 / 60), -27)

    def test_gaps(self):
        for end in (199, 201):
            self.write("after-left-pause", 10, end)
            with self.assertRaises(ValueError):
                self.run_pair()
        self.write("after-left-pause", 10)
        (self.folder / "before-right-sleep.csv").unlink()
        with self.assertRaises(FileNotFoundError):
            self.run_pair()


if __name__ == "__main__":
    unittest.main()
