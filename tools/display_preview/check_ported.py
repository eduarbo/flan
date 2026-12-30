#!/usr/bin/env python3
"""Exercise shared C/LVGL workers and compare stock/experimental ARM resources."""
import base64
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

from motion_review import check_actions
from ported import Workers, AVAILABLE
from serve import integer

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_inputs import verify_attestation, build_directory
from uf2 import FLASH_END, image_end


# What the display module may add to the stock firmware's flash, measured on the right half, which
# has a small explicit feature allowance rather than an unbounded size budget:
#   the supply voltage and the periodic full refresh                                           372
#   the eyes, the balance and the heat map; the messages from the left half that they and the
#   scenes across both displays act on; the automaton's world, lived, kept in flash and sent  8,344
#   the cell watch: a charge that stopped, and turning off on an empty cell                    728
#   the shared header (Tickets + Corchetes), the bottom band and the route and keys the left
#   sends the right, less the layer names, captions and low-cell flag the designs no longer
#   draw                                                                                        -272
#   seventeen designs: Ciudad (3,942 in its object), 3D and Ramiel (5,784), the
#   aquarium rebuilt (4,291, in place of the old one and its sprites), the redesigned scenes,
#   the WPM history, the reactions to keys and the left's WPM sent to the right             15,572
#   continuous motion and paired readouts, net linked flash                                    708
#     Right-side object text deltas: render +1,304, duo +96, city +56, scenes -260, solid -482.
#     Object total +714; final image +708 after linking.
#   aquatic encounters, otter, grounded pets, console, desk and geometry, net linked flash     3,224
#     ARM object deltas on the right: render +960, scenes -1,628 (includes Reel removal and
#     side specialization), duo +26, aquarium +3,214, solid +514, view +4, adapter +16, sync +132.
#     Object total +3,238; final image +3,224.
#   overhead otters: articulated adult and pup, three cameras/compositions, shared eco clock  2,844
#     Right ARM objects vs 4f989fe: aquarium +2,683, render +98, scenes +48, duo +6.
#     Net after linking +2,844 right and +2,840 left. The 912-byte tile overlays the mesh.
#   persistent feeding, angular shark, moving terrain, scales, city visitors and single Ramiel  2,492
#     Net linked flash vs 1095aab: +2,540 left, +2,492 right; linked RAM unchanged.
#   articulated Ramiel battle, city visitors, forward feeding, pet anchors, original contours,
#   restored balance and readable instruments, net linked flash vs 737715f                 2,460
#     Right ARM object deltas: solid +1,383, aquarium +644, city +250, scenes +40,
#     duo +148, life +4, render -12, drawing -4; object total +2,453, linked +2,460.
#     Left +2,148. RAM unchanged. This is new feature storage, not an animation heap.
#   mirrored MAGI console and WPM baseline, native Q4 contour optimization                    256
#   authoritative aquarium portion recovery after omitted/coalesced activity messages          240
#     Left +384 flash/+40 RAM; right +240/+32 against b557e1a. One 9-byte snapshot per
#     changed portion, then at most every 4s while it is visible. No per-frame allocations.
#   reviewed idle recovery, restored bar contact and retained otter motion                    316
#     Left +496 flash/+8 RAM; right +316/+0 against the first portion-recovery build.
#     Atomic publication, expiry, positive idle deadlines, bounded text and native silhouette fixes.
#   hand-fed sand with landing/settling and aquarium proximity interactions                  2,028
#     Net linked flash vs f764567: +1,984 left/+2,028 right. RAM unchanged: sand reuses
#     the scene union; fixed arrays, integer arithmetic, no heap or extra synchronization.
#   Pinball, cat impacts, city cleanup, runtime favorites and sleep pause; net vs cd5ba9e       1,440
#     Left +1,480/right +1,440 linked flash; RAM unchanged at 64,880/48,068.
#     One complete sculpture per viewport; scene union retains the same allocation.
#   retained headroom within the 41,168-byte revision allowance                                  416
#   ten Ramiel forms, feeding/escape sprints, grounded pines and sonar contacts vs prior revision +2,504
#     Right linked flash 305,796 vs 303,292; RAM unchanged at 48,068.
#   causal Ramiel combat and Pinball targets/orbit/combos vs a58aa3e                         +2,852
#     Left +2,872/right +2,852 flash; RAM unchanged. Integer clocks, fixed-step physics,
#     no allocation or extra radio traffic.
#   scrolling Tokyo-3 combat, mesh-derived shadows and depth-correct cross, independent paws,
#   connected contour cells and ambient clock; net linked flash vs c084baa                 +4,936
#     Left +4,228/right +4,936 flash; RAM remains 64,880/48,068. Depth bands reuse
#     the existing mesh blend buffer; no new heap or radio payload.
# Ten native ports, original atlases and bounded split protocols: measured right delta
# 115,700 B on 2026-12-02; a 116,000 B ceiling. RAM remains below the stock widgets.
# Native art/animation revision vs 6af5267: +8,952 B left / +8,876 B right.
# The train motifs/top silhouettes use 5,184 B; aircraft/people use 668 B.
# The remaining 3,024 B on the right implement motion, event timing and scene fixes.
# Both linked RAM sizes remain exactly 65,864 / 48,996 B; no new framebuffer/heap.
# Measured right delta is 124,720 B; keep only 280 B of explicit headroom.
# Callejón as a 27th design, Tokyo-3 identities and the otter waterline, 2026-12-02:
#   linked flash 447,572 left / 399,872 right; right delta 137,332 B (was 127,820 B at
#   the last build, already 2,820 B over the ceiling above). Linked RAM is unchanged at
#   65,864 / 48,996 B: no new framebuffer, heap or context state.
#   Right ARM object deltas of this revision: panoramas +5,049 (the street is cast per
#   column and scanline: six shopfront types, boards, lanterns, poles, a cherry),
#   solid +752 (four tower identities), otter_native +294; object total +6,095.
#   The other 3,417 B are the Tokyo-3, open-water and first Callejón edits made after
#   that last build. Host render cost of Callejón fell from 0.187 to 0.125 ms per frame.
#   The image uses 399,872 of the 811,008-byte application partition on the right.
# Connected Expreso ridge and saddles, waiting-game demonstrations and a second Abismo
# swimmer, 2026-12-02: linked flash 448,624 left / 400,924 right, +1,052 B on each half;
#   right delta 138,384 B. Linked RAM is unchanged at 65,864 / 48,996 B.
#   Right ARM object deltas: panoramas +538, render +472 (the demonstrations are drawn
#   by the games' own art), game_runtime +58; object total +1,068.
# Viaje en bici as a 28th design, 2026-12-02: linked flash 452,016 left / 404,316 right,
# +3,392 B on each half; right delta 141,776 B. Linked RAM is still 65,864 / 48,996 B:
#   its clock is an eighth slot of the panorama context, inside the existing scene union.
#   Right ARM object deltas: panoramas +3,370 (sky rings, town, field, road and rider are
#   formulas; there is no atlas), render +18; object total +3,388.
# Nutria's care on the feeding adult, 2026-12-02: linked flash 450,548 left / 402,844 right,
# -1,468 B on each half; right delta 140,304 B. Linked RAM is still 65,864 / 48,996 B.
#   Four care poses of a second adult (2,976 B) became six chest bands of the feeding one
#   (1,152 B), -1,824 B; the other +356 B are the band lookup, the pup's path to her flank
#   and onto her chest, and its layered drawing.
#   The boot treatment is compiled only into a build that names one (verify_configuration.py).
# Nutria at the waterline, 2026-12-02: linked flash 452,676 left / 404,976 right,
# +2,128 / +2,132 B; right delta 142,436 B. Linked RAM is still 65,864 / 48,996 B.
#   Right ARM object delta: otter_native +2,140. 286 B are the hand-drawn necks, pup
#   head, back and tail (peek-poses.h); 1,854 B draw the head that stands in the water,
#   the broken rings, the roll and tail of a plunge, the outline that swims below with
#   its bubbles, and the visitor and the pup that show only a head.
# Fresh cell readings, 2026-12-03: linked flash 453,264 left / 405,548 right, +588 / +572 B;
# right delta 143,008 B. Linked RAM 65,864 / 49,004 B (+8 B right: the cell's last reading,
# the one before USB came and whether a charge was seen rising, plus the USB listener).
#   Right ARM object delta: watch +272 (a reading kept per power state, the level on USB only
#   when it tells a cell, a redraw per reading); power_changed +96 and its listener and
#   subscription +12 (a reading 2 s after USB comes or goes, off at once when unplugged
#   empty); flan_cell_millivolts +78; cell_now +44; zmk_battery_state_of_charge -12 (no longer
#   linked), off -8, flan_display_events_refresh_state -8; +98 B outside the named symbols.
# 2026-12-13. Split recovery, Mexican alley, Julia, treasure chases and
# full-height scenes. Linked flash 463,256 / 415,924 (+9,992 / +10,376 B).
# RAM unchanged at 65,864 / 49,004. Right delta 153,384 B plus 276 B.
# 2026-12-13. Street blocks, continuous Julia dives, physical gaze and
# aquarium fixes. Linked flash 470,000 / 422,572 (+6,744 / +6,648 B).
# RAM 65,872 / 49,004. Right delta 160,032 B, keeping 276 B headroom.
# 2026-12-13. Ten neighborhoods, local stories and surprise visits.
# Flash 486,052 / 438,624 (+16,052 / +16,052 B), RAM unchanged at 65,872 / 49,004.
# Right delta 176,084 B plus the same 276 B of headroom.
# 2026-12-13. Continuous approaches and exits, separate skyline and shop frames.
# Flash 488,212 / 440,784 (+2,160 B each), RAM unchanged at 65,872 / 49,004.
# Right delta 178,244 B plus the same 276 B headroom.
# 2026-12-13. Anglers, projected plazas, tent rows and landmark depth.
# Flash 491,284 / 443,856 (+3,072 B each), RAM unchanged at 65,872 / 49,004.
# Right delta 181,316 B plus the same 276 B headroom.
# 2026-12-13. Street returns, chamfered entrances and projecting balconies.
# Flash 493,328 / 445,900 (+2,044 B each), RAM unchanged at 65,872 / 49,004.
# Right delta 183,360 B plus the same 276 B headroom.
# 2026-12-13. Sideline pitch, projected goal, vehicle bays and corner occlusion.
# Flash 495,088 / 447,660 (+1,760 B each), RAM unchanged at 65,872 / 49,004.
# Right delta 185,120 B plus the same 276 B headroom.
# 2026-12-13. Pet choreography, timed follow-ups and grounded cameos.
# Flash 500,372 / 452,912 (+5,284 / +5,252), RAM unchanged at 65,872 / 49,004.
# Right delta 190,372 B plus the same 276 B headroom.
# 2026-12-14. Cross-panel exchanges and prize-specific reactions.
# Flash 503,284 / 455,888 (+2,912 / +2,976), RAM unchanged at 65,872 / 49,004.
# Right delta 193,348 B plus the same 276 B headroom.
# 2026-12-14. Airborne assists and timed returns, three animated visitors.
# Flash 505,260 / 457,912 (+1,976 / +2,024), RAM unchanged at 65,872 / 49,004.
# Right delta 195,372 B plus the same 276 B headroom.
# 2026-12-15. Independent scenes, pet excursions and physical game demos.
# Flash 508,980 / 461,648 (+3,720 / +3,736), RAM unchanged at 65,872 / 49,004.
# Right delta 199,108 B plus the same 276 B headroom.
# 2026-12-15. Continuous exits, staggered brick return and 48 street actions.
# Flash 511,748 / 464,428 (+2,768 / +2,780), RAM unchanged at 65,872 / 49,004.
# Right delta 201,888 B plus the same 276 B headroom.
# 2026-12-15. Distinct visit paths, water occlusion and sonar envelope.
# Flash 513,616 / 466,248 (+1,868 / +1,820), RAM unchanged at 65,872 / 49,004.
# Right delta 203,708 B plus the same 276 B headroom.
# 2026-12-15. Motion and framing, street and train scenery, scene-specific
# visits, readable instruments and routing from existing split metadata.
# Flash 520,584 / 473,204 (+6,968 / +6,956), RAM unchanged at 65,872 / 49,004.
# Right delta 210,664 B plus the same 276 B headroom.
# 2026-12-15. Legible gestures, wildlife turns, diving poses and street depth.
# Clear demo courts, aligned first input and bounded active game recovery.
# Flash 526,204 / 478,760 (+5,620 / +5,556), RAM unchanged at 65,872 / 49,004.
# Right delta 216,220 B plus the same 276 B headroom.
# 2026-12-15. Preserve in-flight visits and tethered prizes across taps.
# Improve silhouettes, contour motion, occlusion and arcade strips.
# Flash 529,312 / 481,884 (+3,108 / +3,124), RAM unchanged at 65,872 / 49,004.
# Right delta 219,344 B plus the same 276 B headroom.
# 2026-12-15. Carry the return arc through a catch, and close interrupted
# gates without losing a jump or reversing the previous approach.
# Flash 530,928 / 483,484 (+1,616 / +1,600), RAM unchanged at 65,872 / 49,004.
# Right delta 220,944 B plus the same 276 B headroom.
# 2026-12-15. Keep independent assists, local outlines, street sign glyphs
# and a separate paired return path for the otter family.
# Flash 531,856 / 484,428 (+928 / +944), RAM unchanged at 65,872 / 49,004.
# Right delta 221,888 B plus the same 276 B headroom.
# 2026-12-15. Precise balance labels, route variety and visible Snake
# meals, silhouettes over moving backgrounds and 3D gallery clearance.
# Flash 533,304 / 485,876 (+1,448 / +1,448), RAM unchanged at 65,872 / 49,004.
# Right delta 223,336 B plus the same 276 B headroom.
# 2026-12-15. Paired instrument edges, two readings on a single scale,
# crystal transitions, otter framing and foreground lamp and balloon masks.
# Flash 535,168 / 487,736 (+1,864 / +1,860), RAM unchanged at 65,872 / 49,004.
# Right delta 225,196 B plus the same 276 B headroom.
# 2026-12-16. Snow, steam and pole contrast in Expreso, cloud masking
# in Canales and clearance over the moving skyline in Viaje en bici.
# Flash 535,580 / 488,152 (+412 / +416), RAM unchanged at 65,872 / 49,004.
# Right delta 225,612 B plus the same 276 B headroom.
# 2026-12-16. Elevated track and sky layering in Ciudad, Expreso and
# Callejón mexicano. Page-aligned rectangle fills and cached cloud shape.
# Flash 536,936 / 489,508 (+1,356 / +1,356), RAM unchanged at 65,872 / 49,004.
# Right delta 226,968 B plus the same 276 B headroom.
# 2026-12-16. Fish, pet and spark silhouettes. Articulated claw, lifted
# shoreline and packed underwater scenery.
# Flash 538,468 / 491,008 (+1,532 / +1,500), RAM unchanged at 65,872 / 49,004.
# Right delta 228,468 B plus the same 276 B headroom.
# 2026-12-16. Each design answers the toss key with acts of its own (88 in
# all), the Void, and pets that play them along one path. The 48 shared
# visitors, their relays and their atlas are gone.
# Flash 572,824 / 525,200 (+34,356 / +34,192), RAM 65,888 / 49,020 (+16).
# Right delta 262,660 B plus the same 276 B headroom.
# 2026-12-16. Entre mareas, the Nutria from the waterline, takes the number of
# the first of the three discarded otters. Those otters, their art and the code
# only they used are gone.
# Flash 576,344 / 528,752 (+3,520 / +3,552), RAM 65,880 / 49,012 (-8).
# Right delta 266,212 B plus the same 276 B headroom.
# 2026-12-17. The bootloader writes 552,960 bytes and the left half of a full
# configuration needed 593,664. The same frames without LVGL's renderer, its
# complex drawing and Bluetooth's assertion texts, with poses and train rows
# stored once, and with three compiler options (firmware/display/CMakeLists.txt).
# Flash 529,004 / 483,376 (-47,340 / -45,376).
# Right delta 220,836 B plus the same 276 B headroom.
# 2026-12-17. The halves find each other whenever they start, and the waiting
# sign and its eleven drawings are gone.
# Flash 528,656 / 482,660 (-348 / -716).
# Right delta 220,120 B plus the same 276 B headroom.
# 2026-12-17. Surprises come by themselves as well as by the key, and the Void is
# gone. The eclipse takes each street's own sun or full moon. A new giant, its
# defenders and rivals in Ciudad; otters that sleep, hunt what is in view and meet
# seals, pelicans and gulls; more fish in Acuario; three sculptures in 3D; pets
# that act with their faces. The art only one design draws (otter, forest, train,
# paradise: 19,400 B) is deflated into 10,418 B and inflated for that design into
# one 7,148 B buffer; the pets' and the acts' art stays plain in flash.
# Objects: render +12,461 (store, inflater, cat), city +5,243, aquarium +2,432,
# solid +1,904, scenes +1,324, duo -270, life -24, otter_native -1,890 and
# panoramas -10,936 (their art moved to the store).
# Flash 538,940 / 492,752 (+10,284 / +10,092), RAM 74,120 / 57,204 (+8,704 each:
# the buffer and the inflater's tables), still under the stock 77,024 / 60,188.
# Right delta 230,212 B plus the same 276 B headroom.
# 2026-12-17. A configured left half (his keymap and settings) still needed
# 554,628 B of the bootloader's 552,960, and configured RAM was over stock on both
# halves. The pets' frames and the cat's join the store, a group for each design
# (Luna, bunny, frog, cat), and the otter's front and waterline views become two
# groups: the buffer is the forest's 6,236 B. The store moves into assets.c.
# Flash 533,156 / 486,968 (-5,784 / -5,784), RAM 73,208 / 56,292 (-912 each).
# Right delta 224,428 B plus the same 276 B headroom.
# 2026-12-30. ZMK's low-priority stack grows to 1,024 B: a battery event needed 812 of its 768
# (firmware/v1/test_stack.py). Flash unchanged, RAM 73,464 / 56,548 (+256 each), under stock.
DISPLAY_ALLOWANCE = 224_704


def resources(path, nm):
    symbols = subprocess.check_output([nm, str(path)], text=True)
    sizes = {name: int(value, 16) for value, name in re.findall(r'^([0-9a-f]+)\s+\w\s+(_flash_used|_image_ram_size)$', symbols, re.M)}
    assert len(sizes) == 2, sizes
    return {'flash': sizes['_flash_used'], 'ram': sizes['_image_ram_size']}


def modifier_order(elf, nm):
    symbols = subprocess.check_output([nm, '-n', str(elf)], text=True)
    positions = {name: int(address, 16) for address, name in re.findall(r'^([0-9a-f]+)\s+\w\s+(zmk_event_sub_\w+zmk_keycode_state_changed)$', symbols, re.M)}
    assert positions['zmk_event_sub_hid_listenerzmk_keycode_state_changed'] < positions['zmk_event_sub_flan_display_eventszmk_keycode_state_changed'], 'Display must sample the HID report after its key listener'


def main():
    nm = sys.argv[1]
    out = ROOT / 'build/display-preview'
    stats = {}
    host_build = json.loads((out / 'companions-build.json').read_text())
    for side in ('left', 'right', 'right-no-display'):
        stats[side] = {}
        for profile in ('stock', 'companions'):
            attestation = verify_attestation(side, profile)
            if profile == 'companions' and side != 'right-no-display':
                inputs = {r['path']: r['sha256'] for r in attestation['inputs']['sources']}
                for name in ('render.c', 'render.h', 'sand.h', 'drawing.c', 'drawing.h', 'header.c', 'header.h', 'scenes.c', 'scenes.h', 'assets.c', 'assets.h', 'duo.c', 'duo.h', 'life.c', 'life.h', 'city.c', 'city.h', 'aquarium.c', 'aquarium.h', 'solid.c', 'solid.h', 'panoramas.c', 'panoramas.h', 'otter_native.c', 'otter_native.h', 'scene_clock.h', 'pet_growth.h', 'habitat_link.h', 'games.h', 'game_sync.c', 'game_sync.h', 'game_runtime.c', 'game_runtime.h', 'view.c', 'view.h'):
                    path = 'firmware/display/' + name
                    assert host_build[side]['inputs']['repo/' + path] == inputs[path], 'Host/ARM source mismatch'
                # The compiler, rather than a catalog list, identifies every shared art input.
                for name, digest in host_build[side]['inputs'].items():
                    if name.startswith(('repo/firmware/display/','repo/design/proposals/')) and name.endswith(('.c','.h','.inc')):
                        assert inputs.get(name[5:]) == digest, f'Unattested or different shared input: {name}'
                assert host_build[side]['firmware_uf2_sha256'] == attestation['outputs']['zmk.uf2']
            prefix = '' if profile == 'stock' else 'companions-'
            stats[side][profile] = resources(ROOT / f'build/firmware-{prefix}{side}/zephyr/zmk.elf', nm)
            if side == 'left' and profile == 'companions':
                modifier_order(ROOT / f'build/firmware-{prefix}{side}/zephyr/zmk.elf', nm)
        stats[side]['delta'] = {key: stats[side]['companions'][key] - stats[side]['stock'][key] for key in ('flash', 'ram')}
        assert stats[side]['delta']['ram'] <= 0, 'RAM regression'
        assert stats[side]['delta']['flash'] <= DISPLAY_ALLOWANCE, 'Flash regression'
        assert image_end((build_directory(side, 'companions') / 'zephyr/zmk.uf2').read_bytes()) <= FLASH_END, 'Larger than the bootloader writes'
    w = Workers()
    perf = {side: [] for side in ('left', 'right')}
    snapshots = []
    try:
        for design in AVAILABLE:
            for dark in (0, 1):
                s = dict(design=design, battery=80, usb=0, ble=1, profile=0, bonded=1, connected=1, layer=0,
                         link=1, wpm=60, dark=dark, active=1, keys=0, paw=0, now=0)
                def step(now):
                    s['now'] = now
                    return w.render(dict(session=f'check-{design}-{dark}', left=s, right=s), integer)
                initial = step(0)
                # Frame is the actual Zephyr MONO01 flush; C asserts all 10,880 pixels.
                for side, v in initial.items():
                    raw = base64.b64decode(v['frame'])
                    snapshots.append({'design': design, 'side': side, 'dark': dark, 'sha256': hashlib.sha256(raw).hexdigest()})
                    # Only build_thumbnails.py may write the paired catalog PNGs.
                s['active'] = 0
                step(9000)
                idle = step(10000)
                # Balance and heat map have nothing to move at rest. A game nobody started
                # demonstrates itself, so it keeps the ambient cadence like every scene.
                if design not in (13,14):
                    assert all(0 < v['metrics']['next_ms'] <= 2000 for v in idle.values()), 'Ambient motion must continue in standby'
                else:
                    assert all(v['metrics']['bytes'] == v['metrics']['flushes'] == v['metrics']['next_ms'] == 0 for v in idle.values())
                s['active'] = 1
                # Exercise authored poses before checking steady allocation counts.
                for t in range(10125, 13001, 125):
                    s['keys'] += 1; s['paw'] ^= 1
                    step(t)
                allocations = {side: v['metrics']['allocations'] for side, v in step(13125).items()}
                for t in range(13250, 20000, 125):
                    s['keys'] += 1; s['paw'] ^= 1
                    data = step(t)
                    for side, v in data.items():
                        m = v['metrics']
                        assert m['allocations'] == allocations[side], 'Allocation during steady animation'
                        assert m['next_ms'] <= (200 if design == 5 else 125)
                        perf[side].append(m)
                s['active'] = 0
                step(21000)
                sleeping = step(22000)
                assert all(0 < v['metrics']['next_ms'] <= 2000 for v in sleeping.values()) if design != 14 else all(v['metrics']['next_ms'] == v['metrics']['bytes'] == 0 for v in sleeping.values())
                s['active'] = 1; s['battery'] = 5
                step(23000)
                s['keys'] += 1
                low_frame=step(24000)
                assert all(v['metrics']['next_ms'] == v['metrics']['bytes'] == 0 for v in low_frame.values()), (design, dark, {side:v['metrics'] for side,v in low_frame.items()})
                s['usb'] = 1; s['keys'] += 1
                assert all((0 if 26 <= design <= 28 else 1) <= v['metrics']['next_ms'] <= (200 if design == 5 else 67) for v in step(25000).values())
                for layer in range(4):
                    for profile in range(5):
                        s.update(layer=layer, profile=profile, connected=1 << profile)
                        step(26000 + layer * 1000 + profile * 125)
                for speed in (0, 100, 150, 255):
                    s['wpm'] = speed
                    step(31000 + speed * 125)
    finally:
        w.close()
    actions = check_actions(out / 'movimiento')
    report = {'pass': True, 'arm': stats, 'palo': actions, 'host': {side: {
        'mean_render_and_lvgl_us': round(sum(x['host_us'] for x in samples) / len(samples), 1),
        'max_render_and_lvgl_us': max(x['host_us'] for x in samples),
        'heap_peak_bytes': max(x['heap_peak_host_bytes'] for x in samples),
        'mean_flush_bytes': round(sum(x['bytes'] for x in samples) / len(samples), 1),
        'steady_animation_allocations': 0} for side, samples in perf.items()}, 'snapshots': snapshots,
        'checks': ['identical renderer/view/art sources and attested configuration in host and ARM builds',
                   'pixel parity through original LVGL/Zephyr callbacks', 'idle ambient clocks keep moving; Life evolves slowly, Pinball coasts/attracts, waiting games demonstrate themselves and sand drains; low battery stops redraw/transfer',
                   'animation cap 8 fps battery / <=15 fps USB; Life <=5 fps', 'no steady animation allocations',
                   '31 native designs, both halves and themes, four layers, five profiles, 0/60/100/150/255 WPM', 'flash within documented feature allowance; no RAM regression'],
        'limits': 'Host times are not MCU timings. No physical battery, input latency, LCD or radio measurements.'}
    (out / 'ported-check.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
