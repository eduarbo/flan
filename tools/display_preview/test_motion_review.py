# SPDX-License-Identifier: GPL-3.0-or-later
"""Fault injection for the full timeline and the native Palo comparison."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import motion_review as review


class TimelineReview(unittest.TestCase):
    def setUp(self):
        self.tracks = [
            dict(mode=mode, left=a, right=b, frames=1024 if mode == "pair" and a == 27 else 544)
            for a in review.IDS for mode, b in (("pair", a), ("mixed", review.neighbor(a)))
        ]
        review.validate_tracks(self.tracks)

    def test_reordered_sequences(self):
        self.tracks[0], self.tracks[1] = self.tracks[1], self.tracks[0]
        with self.assertRaises(ValueError):
            review.validate_tracks(self.tracks)

    def test_short_rebote_same_total_frames(self):
        pair, mixed = [t for t in self.tracks if t["left"] == 27]
        pair["frames"], mixed["frames"] = mixed["frames"], pair["frames"]
        with self.assertRaises(ValueError):
            review.validate_tracks(self.tracks)


class PaloReview(unittest.TestCase):
    def setUp(self):
        report = json.loads((review.OUT / "palo.json").read_text())
        self.assertEqual(report["status"], "passed")
        self.tracks = report["tracks"]
        self.assertEqual(review.validate_actions(self.tracks), report["checks"])

    def test_missing_six(self):
        omitted = {2, 4, 6, 12, 16, 32}
        with self.assertRaises(ValueError):
            review.validate_actions([t for t in self.tracks if t["left"] not in omitted])

    def test_repeated_design_same_total(self):
        self.tracks[-1] = self.tracks[0]
        with self.assertRaises(ValueError):
            review.validate_actions(self.tracks)

    def test_swapped_neighbors_same_totals(self):
        a, b = [t for t in self.tracks if t["mode"] == "mixed" and t["dark"]][:2]
        a["right"], b["right"] = b["right"], a["right"]
        with self.assertRaises(ValueError):
            review.validate_actions(self.tracks)

    def test_one_missing_press(self):
        track = next(t for t in self.tracks if t["right"] == 32 and t["mode"] == "mixed")
        track["effects"]["right"].pop()
        with self.assertRaises(ValueError):
            review.validate_actions(self.tracks)

    def test_silent_right_does_not_inherit_left_or_last_run(self):
        real_pair = review.pair
        single = []

        def suppress_second(*args):
            for i, pair in enumerate(real_pair(*args)):
                if len(args[-1]) == 1:
                    single.append(pair)
                if len(args[-1]) == 2:
                    pair = pair[:1360] + single[i][1360:]
                yield pair

        with tempfile.TemporaryDirectory() as tmp, patch.object(review, "pair", suppress_second):
            status = Path(tmp) / "palo.json"
            status.write_text('{"status":"passed"}')
            with self.assertRaisesRegex(ValueError, "right.*pulsación 2"):
                review.check_actions(Path(tmp))
            self.assertEqual(json.loads(status.read_text())["status"], "failed")
            self.assertEqual(list(Path(tmp).iterdir()), [status])


if __name__ == "__main__":
    unittest.main()
