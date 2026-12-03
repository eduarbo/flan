# Native display review

Local review against the actual 68 × 160 C renderer, in both themes. Codex wrote
the changes and contrasted the same captures and source with Claude Opus 5.5
at Extra effort. Claude was read-only and released its review resources.

## Corrections verified

- Adjacent viewports replace the 28 hidden world columns. Pets cross without
  missing sprite pixels and rest completely inside either display. Standby and
  low-cell transitions park them there, even during a crossing.
- City events, Ramiel's beam and Topography share their world coordinates and
  vertical origin. Life retains its saved world dimensions and closes its seam.
- Balanza's suspended pans clear the support at the extreme 100/0 distribution.
- Bongo's selected right companion is a 16-pad drum machine. Its pale housing
  retains its identity in both themes; keys trigger pads or the two knobs.
- Aquarium food sinks, attracts nearby fish, disappears at mouth contact or
  settles into the sand. The shark covers the whole scene at the bite.

The pet seam regression compares 4,510,944 covered source pixels across every
crossing position, both themes and directions, including forced rest and low
cell. The native/Wasm check compares 4,620 frames and their policy metrics.
Firmware builds and `check_firmware.py` pass for both display halves and the
right without a display. Linked RAM is unchanged from `1095aab`.

These checks qualify the digital behavior. They do not establish physical LCD
quality, radio timing, battery life or user approval of the artwork.

## Art still under review

The N5 native otter is a static R8-derived proposal for selection before
animation. Earlier procedural otters remain visibly marked as rejected. The
ten panorama studies and Ramiel's weapon/shadow composition still need visual
revision; the seam correction does not approve those compositions.

## Reproduce

Run the firmware, native and browser checks in
[the preview guide](../../../tools/display_preview/README.md).

```sh
python3 design/proposals/review-20261130/render.py
python3 design/proposals/review-20261130/seams.py
python3 design/proposals/review-20261130/sheet.py
python3 design/proposals/otter-native-20261130/render.py
python3 design/proposals/panoramas-20261130/build.py
python3 tools/display_preview/start_local.py
```

Generated evidence stays under `build/revision-20261130/`. The studies are at
`http://127.0.0.1:8770/proposals/#nutrias`; the firmware simulator is at
`http://127.0.0.1:8770/configure/`. No publication or flashing is part of this
review.
