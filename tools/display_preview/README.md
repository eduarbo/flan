# nice!view preview

Compile the firmware's original widgets on macOS and capture their pixels. The
ZMK workspace stays read-only. Preview commands do not replace published UF2s,
deploy the site or flash a device.

Current review: [one configurator and nine proposals](#native-study-library-2026-12-02).
Older reference-renderer sections below describe development tools, not additional
user-facing demo pages.

```sh
export FLAN36_ZMK_WORKSPACE=/absolute/path/to/pinned-zmk-workspace
python3 tools/display_preview/build.py
python3 tools/display_preview/render.py
# Optional memory/undefined-behavior check; compares all native framebuffers.
python3 tools/display_preview/build.py --sanitize
python3 tools/display_preview/render.py --sanitize
```

Requires Python 3 and Apple clang. ImageMagick is optional for the two labeled
contact sheets; PNG generation uses only Python's standard library. On this Mac
the contact sheet uses `/System/Library/Fonts/Supplemental/Arial.ttf`.

Open `build/display-preview/index.html` for the offline gallery. Native 68 × 160
PNGs, exact 3× enlargements and raw 1360-byte panel buffers are under `images/`.
`left-states.png` and `right-states.png` collect USB, BLE connected/disconnected,
unpaired profile, profiles 1–5, all four layers, low battery, charging and both
peripheral illustrations. The charging glyph follows USB power, as in ZMK; it
does not measure battery charging current.

## Fidelity

- Compiles LVGL 8.3.7, `custom_status_screen.c`, the relevant `status.c` or
  `peripheral_status.c`, `util.c`, `bolt.c` and `art.c` directly from the pinned
  workspace, without rewriting drawing code or fonts.
- Uses each half's generated `autoconf.h`, checked against its attested `.config`,
  and Zephyr's original `lv_conf.h`. Layer labels come from the compiled DTS.
  Existing source/output attestations must pass before a preview build.
- Compiles the original `lvgl_display_mono.c` callbacks, with the same 160 × 68
  MONO01, LSB-first buffer, X alignment and refresh setting. The current compiled
  configuration has **full refresh disabled**. A full-sized draw buffer does not
  imply full refresh.
- Stubs provide state getters, event dispatch, clock, allocation and display
  transport. Host C uses unsigned `char`, matching the ARM build. The application
  and LVGL own all rasterization.
- Portrait PNGs rotate the native buffer 90° counterclockwise: battery at the
  top, contacts toward the thumbs, matching the CAD's portrait module placement
  (`tools/freecad/components.py`, `niceview`; `tools/freecad/build_revI.py`).
  A set Sharp MONO01 bit is shown as white; real LCD contrast is unmeasured.
- `build.json` binds source/header hashes, configuration, dependency revisions,
  compiler and executable to the compiled UF2. `renders.json` binds inputs to
  raw framebuffer hashes. Sanitized results are separate and must match them.

Host allocation peaks are measured and listed beside the device's 4096-byte LVGL
pool. They exclude allocator metadata and static buffers, and use a different
pointer width/allocator. A lower host value is **not proof of device heap fit**.
This does not emulate radio, electrical behavior, the scheduler, physical LCD
timing/contrast, charging or energy use. No real device has been flashed.

## Live local simulator

The default renderer is now browser WebAssembly. Build the modules using the
[browser workflow](#browser-webassembly-simulator) first. Port 8766 remains a
development/reference entry point and the optional UF2 compiler; the static
site at 8770 does not need it for simulation.

```sh
node tools/display_preview/build_live.mjs --committed-model
python3 tools/display_preview/serve.py --port 8766
```

Open `http://127.0.0.1:8770/configure/`. The former demo URL redirects here. The 3D keyboard reuses the site's original model,
materials and mesh packs in an isolated bundle; its two screen textures receive
live C/LVGL framebuffers. Enlarged pixel views show the same frames. Controls
change battery, USB power, endpoint, BLE profile/bond/connection, layer, split
link, boot artwork and WPM history. The scenario player animates the corresponding
physical keycaps, including held thumbs and chords, and drives the display state.
The selected scenario repeats until paused. Single-step, restart and playback
speed remain available. Focus **Probar teclas** to take manual control; no typed
text is stored or reproduced. Letter/punctuation codes map to physical Flan
positions regardless of the selected layer. With **Flan clásico**, hold `1` for Numbers, `2` for
Symbols, or `2` then `1` for Settings; the two on-screen thumb buttons also work.
Shift/Ctrl/Alt/GUI directly probe modifier state. Space/Enter/Escape/Backspace
retain the actual thumb tap/hold behavior (200 ms). Tab leaves the capture area.
Blur, hidden pages and Command release clear held keys; OS-reserved shortcuts
may not reach the page. Manual typing replaces scenario playback; Play resumes
it. Power, charging and radio events remain separate controls because keyboard
input cannot establish them.

`export_keymap.py` reads the attested `flan36.keymap` and `design/key-order.json`:
the four layers, all 36 positions, hold-tap term (200 ms) and quick-tap window
(175 ms) travel with their source and UF2 hashes. Scripts cover typing, Numbers
and navigation/F1–F10, Symbols/volume/F11/F12, tap/hold modifiers, all five BLE
profiles, bond clearing, output selection, power/link events and system requests.
The WPM input follows the source's key-up counting and five-second window.
It also writes `keymap-sizes.json`: for Flan36, Flan42, Flan46 and Flan54, each key
in ZMK's position order with where it sits, where Flan36's keys are, and the base
layer the stock keymap gives the keys a size adds (`tools/keyboard_sizes.py`).
The page puts every layout on the chosen size with it; the firmware generator
does the same, and `check_binding_parity.cjs` holds the two together.

The classic/Colemak key behavior model is a **scripted visualization**, not compiled ZMK scanning,
HID routing, radio, hold-tap scheduling or a full MCU emulator. eduarbo instead runs the shared userspace C core described below. Original C code
still draws both displays. Navigation and shortcuts are shown locally; there is
no host HID/clipboard/volume effect. Bootloader and reset produce labeled request
markers only; they do not run a bootloader or reset the host/device.

The browser runs the same C code used for native PNG captures; no display drawing
code is reimplemented in JavaScript. It reconstructs the last ten WPM samples for
each original-widget frame. `renderer=native` explicitly selects the retained
loopback API for development comparisons. Browser clock/event behavior and native
process startup are not the firmware scheduler. Right-hand artwork selection
represents another boot.

`build_live.mjs` adapts the 3D model API in memory for screen textures and key travel;
it does not edit or rebuild the public site. It records model/pack hashes under
`build/display-preview/live/`. The preview uses the existing locked dependencies
in `viewer/node_modules`. Stop the task-owned server with Ctrl-C after review.

Verify the scenario semantics and the running UI:

```sh
node tools/display_preview/check_scenarios.mjs
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_live.cjs
```

Reports/screenshots under `build/display-preview/live/` regenerate from these
checks. The browser check verifies depressed key geometry, held-layer combinations,
tap/hold, native display state, pause/step and narrow layout. Model movement is
illustrative; 1.2 mm visual travel is not a hardware travel measurement.

## Bongo Cat and the aquatic window on the keyboard

Open `http://127.0.0.1:8766/demo.html?display=companions`. Bongo Cat uses the left display and
the aquatic window uses the right, with the same live canvases on the model and
in the enlarged views. The display selector returns to the native firmware.
The proposed pair opens from above so both screens and all keys fit; orbit and
the original 3D view remain available.

The Bongo Cat artwork comes from the retained reference sprites; the aquatic
window reuses the round-10 renderer. Status follows live controls and keymap scenarios, not a
fixed timeline. Keydown lowers Bongo Cat's corresponding paw; right-half keys also drop
food into the window. Left-only keys do not trigger the right screen. With the
split link down, right keys still feed their local window but do not wake Bongo Cat.
Repeated keys tap the paws; the aquatic feeding action can finish. Pause freezes the scene; manual typing
continues the reaction. The existing layer, profile, power and modifier demos
remain available.

This mode remains the **browser reference**. The experimental C port described
below is a separate selector option. Published UF2 files and receipts are unchanged.
The original firmware mode still runs the original C widgets.

```sh
node tools/display_preview/build_live.mjs
# If unrelated model edits are pending, build with --committed-model to use HEAD.
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_companions.cjs
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/export_companions.cjs
```

The build also gathers the reference artwork (`reference_art.mjs`) and an exact
PNG/GIF asset allowlist for the loopback server. It accepts encoded spaces in sprite filenames
without exposing arbitrary files. The browser check verifies display textures,
key travel, reactions, layers, power, native-mode return and mobile layout.
The export captures the actual WebGL page for a 16-second GIF. It removes its
temporary frames and closes its browser. Outputs are ignored and reproducible
under `build/display-preview/live/`.

## Shared firmware port (19 designs)

Open `http://127.0.0.1:8766/demo.html?display=ported&polarity=dark` after the builds below.
`firmware/display/` is an external ZMK module; the pinned workspace stays clean.
Its `render.c`, `drawing.c`, `header.c`, `scenes.c`, `assets.c`, `duo.c`, `life.c` and `view.c` compile into both ARM UF2s and the Mac
preview with LVGL 8.3.7 and each candidate's actual generated configuration.
The browser transports state and displays pixels; it does not draw these scenes.

The 1-bit renderer uses fixed buffers and integer motion. Pet poses retain the
original art; marine sprites retain their masks, with fixed-point paths and
tail/flipper/tentacle deformation. Dark scenes preserve white bodies and black
features. The first port approximates the reference's floating-point paths with
integer arithmetic; visual acceptance remains part of the iterative review.
Each display has its own theme. `CONFIG_FLAN_DISPLAY_DARK` sets it per half at
build time (default dark); a keymap that binds `flan,display-theme` can toggle
it on the keyboard ([runtime theme](#runtime-theme)).

Scene time remains continuous through eco (8 seconds without keys). Battery/USB
caps remain 8/15 fps, with Vida at 5 fps and Topografía/Sonar at 4 fps in eco.
At the 30-second idle threshold, ambient scenes continue at 4 fps; Ramiel and
Acuario retain 8 fps. Vida advances every 2 seconds, Pinball coasts and attracts,
and sand finishes landing/draining. Aquarium admissions change only off-screen;
existing swimmers complete their route. Critical battery stops rendering, and
ZMK deep sleep separately stops the timer at the configured sleep timeout.
These are digital scheduling limits; physical battery consumption is unmeasured.
The browser studies use the same activity classification, a shared power snapshot
and fixed cached frames for a critically low half. They do not freeze a healthy
peer or admit game input from the critical player's controls. Those study caches
exist only in the browser module, not the current ARM image.

Deep sleep and battery below 10% without USB stop motion. Status changes remain
visible. Repeated keys coalesce; unchanged frames do not invalidate LVGL, and
only changed physical rows are flushed. The only radio traffic the displays add
is the left half's message to the right ([both displays](#both-displays-as-one-scene)).
The existing dedicated display queue and baseline LVGL tick stay intact.
This stops additional animation work, not every timer in ZMK.

Both displays render through row 159. Only occupied chips cover the scene in rows 145–159. Shared indicators appear once (`flan_layer_draw()` and `flan_keys_draw()` in `header.c`):

- **Left, the layer:** its short name in a 13 px tall ticket fitted to the text, outlined on the
  base layer (eduarbo: macOS or Winux, ZMK's layer 0 or 1; the others: layer 0)
  and filled on any other; a padlock when it stays on with every key up (a
  toggled layer), a dot while it waits for its one use. No layout makes a
  one-use layer today, so that dot is drawn but never asked for.
- **Right, the keys in effect, only while they are:** Ctrl, Shift, Alt and GUI
  from the left, in that order; Caps Word, Caps Lock, Num Lock and Scroll Lock
  from the right; past four, the fourth place counts the rest (`+N`). A
  modifier whose one use is still to come has a dot in its corner: filled when
  it is already in effect (ZMK's `&sk` and eduarbo's one-shots send it at
  once), outlined while it waits (a lazy `&sk`). The chips are Eduardo's
  drawings; `check_header.py` compares them pixel for pixel.

The same band on both halves leaves every design the same rows, 28-144, on each:
a scene across both displays lines up, and any design goes with any other.

Where it comes from (`adapter_zmk.c`): the modifiers from the HID report, sampled
after ZMK's HID listener (native/configured checks verify that ordering in the
pinned ELF). A modifier or a layer still in effect when the last key is let go
is pending or locked until it goes, so a held one is never taken for either.
Caps Word from eduarbo's core, or from the data of ZMK's caps-word behavior, one
flag at the pinned revision that `check_firmware.py` holds it to; eduarbo's core
ends it after a pause with no event, so its timer tells the display. The locks
from the computer's lock lights, through ZMK's HID indicators
(`CONFIG_ZMK_HID_INDICATORS`, selected for the left half): a computer that sends
none shows none, and macOS has no Num Lock or Scroll Lock. GUI is ⌘, or the
Windows key when the build sets `CONFIG_FLAN_DISPLAY_GUI_WINDOWS` (settings
`"gui": "windows"`); eduarbo takes it from its Winux base, ZMK's layer 1. Nothing
tells the keyboard the computer's system, so it is not detected. The right half
has all of it from the left, the keys in the second parameter of the message
that carries the route, sent when any of it changes; without the link it shows
none. Stock widgets remain unchanged.

### Header

Every design shares one header, 68 × 28 px at the top: `header.c`, drawn last
over the scene, from the approved design in
[`design/proposals/header-tickets`](../../design/proposals/header-tickets/SPEC_HEADER.md).
`check_header.py` draws its 48 reference images and the extra one natively and
compares them pixel for pixel, then checks the rules beside them (centring,
output switch, hidden percentage, segment edges, waiting and pairing, a lost
link), then the band against Eduardo's chips, and the pages' `live/header.js`.

The art can extend to row 159. Key indicators and the layer badge are
drawn over the background. MAGI and Topografía put the active layer in
the left instrument itself (`flan_design_owns_layer()`). A padlock
marks a latched layer.

### Motion and readouts

| Design | Display behavior |
|---|---|
| Bongo Cat | The left cat strikes and releases, with impact accents, WPM history and hundred-key celebrations. The right-hand companion is Pinball, with independent flippers driven by each keyboard half and an idle attract mode. |
| Ramiel | Ramiel turns over the skyline with a clear silhouette. Typing adds rotation over time. The left keeps the NERV speed readout. Every form folds before changing, and the elongated crystal spins as one piece. |
| Luna, Conejito, Ninja Frog | Separate moonlit trail, meadow and stepping stones. The rabbit hops for 450 ms, the frog completes a 660 ms somersault and the dog lands after 600 ms. Running frames follow the panel cadence. Paired fetch follows a continuous trail. |
| MAGI | The left instrument shows the layer, mode number, WPM and eight meter segments. The right plots the last minute with its peak, average and key count. |
| Vida | All 40 rows remain visible above the generation or population readout. Seeding, Conway rules and persistence use the existing world. |
| Sonar | A local strike starts a 700 ms echo at its key position. Subsequent strikes can start the next echo after the current one fades. The left trace follows WPM. In a pair the lower wave and ticks use one 136-pixel scale. |
| Topografía | Each panel has its own elliptical summit. Both summits share a clock and blend over 16 columns per side. Contours continue behind the layer and WPM plates. Palo adds expanding rings. |
| Plasma | Typing adds a local pulse to three moving drops. The pulse subsides as typing stops. The left speed readout stays above the drops. |
| Nutria | Fixed overhead view of a tidal pool. The otter floats on its back inside broken rings. To forage its body sinks until only the head stands out of the water; it looks, ducks, and swims below as an outline. Rings open where it surfaces head first, it looks both ways and lies back to open the shell on its chest stone. In a pair one otter crosses between adjacent viewports. On one panel the dive and bubbles turn four pixels farther in, leaving room for the flippers. A hunt finishes before another can start. |
| Nutria · Retrato | A close overhead camera follows the face and forepaws on the surface and pulls back on the dive. |
| Nutria · Madre y cría | A smaller pale-faced pup floats at its mother's shoulder, stays behind on the surface during the hunt and rejoins her on her return. Each animal occupies one position in the shared pool. |
| Acuario | Jelly bell and filaments deform out of phase, fins and octopus arms articulate. A small hunter retreats from the puffer. A shark approaches from the front as the fish flee, bites and swims below the window. |
| Ojos | The pupils track the last physical key, including the stagger, extra rows and thumbs. After 2.2 seconds they resume a slow idle path. The lids blink on a shared beat. The left keeps a WPM trace. |
| Balanza | Hand shares move the plank gradually. Suspended pans carry the weights, clear of the narrow support even at 100/0. A single display shows both percentages above their pans. Empty pans start at 50.0% each. |
| Mapa de calor | A paired map gives each hand 18 large keys. A single map stacks both hands and their finger loads. The right receives two packed words from the central at most four times a second while heat changes. Old 43-field preview input lines still work. Optional fields 43 and 44 each hold nine three-bit levels. |
| Ciudad | A burst starts a firework or balloon from a fixed origin. A shared launch uses the same world origin and height on both panels. Its trajectory continues when the hands pause. |
| 3D | Fluted caramel flan on a plate, perspective-projected 4D hypercube, torus and Möbius strip. The next object emerges across the old one over the final two seconds. Two cameras stay 90° apart. |

During Eco animation, Topografía refreshes at 4 fps and Plasma at 8 fps.
Both keep elapsed time. Paired terrain, city and solids derive their phase from the same split
messages at either frame rate. On pairing or reconnection, the announcement
timestamp aligns the scene and rotation even after one half spent time in eco.
The turn added by typing integrates time spent
within 420 ms of a key. Sprite decoding and transformed vertices share a
per-display workspace containing the camera, mesh, hull and a 1,360-byte transition framebuffer. The render path uses integer arithmetic.
With the companion build's GCC flags and `-fcallgraph-info=su`, the longest
static chain within the shared renderer from `flan_display_step` measured
936 bytes on the left and 944 on the right (920/944 in `737715f`; 944/968 in `1095aab`). This excludes the calling ZMK
thread, interrupts, indirect calls and library internals. Reproduce with
`python3 tools/display_preview/check_stack.py --ninja /absolute/path/to/ninja`;
its compiler call graphs are written under `build/display-preview/stack/` and
its report to `build/display-preview/stack.json`.
Native motion review covered 408
timelines. Revisions were compared with `42b4de7` for the original 15 designs
and `1008cc0` for Ciudad and 3D. Coverage includes both halves, both themes, battery/USB and three
split states (paired, mixed designs and independent). Review consecutive frames
at 67/125 ms and after eight quiet seconds at 500 ms, or 250 for the aquarium
and 1,000 for Conway.

The device and both preview transports send the left's WPM in bits 16–23 of the keys word while the right is connected. The scenes have the WPM every two
seconds for the last minute and the highest seen (`flan_input.history`, `peak`),
which `flan_display_step` keeps. The cell notice is centred in rows 28-144.

What fills it, and what the firmware can know (`adapter_zmk.c`):

- **Route, left half:** USB ready when ZMK reports HID ready
  (`zmk_usb_is_hid_ready()`), power only when it reports only power; the active
  profile connected, open (pairing) or bonded (waiting), which look the same; and
  the endpoint ZMK sends by, filled only when its way is ready. Bluetooth is never
  `OFF` on this keyboard: ZMK has no runtime switch for it.
- **Route, right half:** the left sends it on a message of its own (a released
  behavior on position `0xf2`, `sync_zmk.c`) when it changes and when the link
  returns. Until then, and from the moment the link drops, the right shows `?` and
  fills nothing.
- **Level:** not shown on USB power (the sensor reads the charger's output, not
  the cell) nor before the first reading.
- **Charge:** the bolt is never drawn on the keyboard: the charger's status does
  not reach the controller. The simulator can still show it.
- **Percentage:** `CONFIG_FLAN_DISPLAY_BATTERY_PERCENT`, per display
  (`"percent": false` in a configuration's display).

The LVGL view draws the packed surface through Zephyr's real monochrome pixel
callback. This avoids LVGL 8's indexed-image scanline allocations on every refresh.
The host asserts every output pixel against the shared renderer, including the
Sharp polarity conversion and mounting rotation. Runtime heap use and frame
timing are measured separately from ARM flash/RAM; host timing cannot establish
MCU latency, battery life or physical refresh quality.

The attestations bind sources to binaries. A change under `firmware/display/`,
or to `tools/check_firmware.py`, `tools/firmware_inputs.py` or
`tools/build_firmware.sh`, makes the stock and companions references stale, and
no configuration verifies until this block and the WebAssembly build below have
run again (about four minutes on this Mac).

```sh
# Use the pinned toolchain/environment from docs/firmware.md.
sh tools/build_firmware.sh
python3 tools/check_firmware.py --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr" \
  --report build/display-preview/stock-firmware-check-20261213.json
FLAN36_DISPLAY_PROFILE=companions sh tools/build_firmware.sh
python3 tools/check_firmware.py --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr" --profile companions
python3 tools/display_preview/build.py
python3 tools/display_preview/build.py --profile companions
node tools/display_preview/build_live.mjs --committed-model
python3 tools/display_preview/serve.py --port 8766
```

Candidate UF2s and attestations live in `build/firmware-companions-{left,right,
right-no-display}/`; `--profile companions --publish` is rejected. The no-display
build is an unchanged control. The checker binds module sources and configuration
to the binaries. Do not promote candidates or push main without owner approval:
publishing changes the site's firmware downloads.

```sh
# From the repository root, in zsh or bash. Output stays in a temporary directory.
(
  set -e
  work=$(mktemp -d)
  trap 'python3 -c "import shutil,sys;shutil.rmtree(sys.argv[1])" "$work"' EXIT
  root=$PWD
  cd "$work"
  flags=(-std=c11 -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=all -I"$root/firmware/display")
  clang "${flags[@]}" -c "$root"/firmware/display/{render,drawing,header,scenes,assets,duo,life,city,aquarium,solid,panoramas,otter_native,game_sync,game_runtime}.c
  for test in surprise life seam timeline habitat_link habitat_runtime game_display ported; do
    clang "${flags[@]}" "$root/tools/display_preview/test_$test.c" ./*.o -o "$test"
    "./$test"
  done
  clang "${flags[@]}" "$root/tools/display_preview/test_food.c" $(printf '%s\n' ./*.o | grep -v '/aquarium.o$') -o food
  ./food
  clang "${flags[@]}" "$root/tools/display_preview/test_barrio.c" $(printf '%s\n' ./*.o | grep -v '/panoramas.o$') -o barrio
  ./barrio
)
python3 tools/display_preview/check_ported.py "${CROSS_COMPILE}nm"
python3 -B tools/display_preview/test_motion_review.py
```

These regenerate `ported-check.json`, 132 native snapshots and the independent
Palo comparisons under `build/display-preview/`. The resource check enforces the
documented flash allowance, RAM at or below stock and zero heap allocations
in steady animation.

After rebuilding the Wasm fixtures and starting the current local configurator,
run the checks against its live canvases. The old `demo.html` route redirects
to the configurator. The earlier `check_ported.cjs` and `check_input.cjs`
scripts require controls from the retired demo.

```sh
export FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright
node tools/display_preview/check_wasm.cjs
node tools/display_preview/check_native_catalog.cjs
node tools/display_preview/check_runtime_cycle.cjs
node tools/display_preview/check_games.cjs
node tools/display_preview/check_power_mode.cjs
```

The optional native reference server retains at most four browser sessions and 24 pairs of native
workers across them (enough for two full comparisons). Each selected scene keeps
its own native process/state. Deselection, session release, whole-session LRU
eviction and server shutdown terminate the corresponding workers. No workers are
installed on the MCU.

`assets.c`/`.h`/`.json` are committed reproducible conversions. Regenerate with
`FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node
tools/display_preview/export_firmware_assets.mjs`, which needs no server
running; inspect the resulting diff, then rebuild candidates. Original art and licensing remain in the proposal
directories. No real device has been flashed or measured.

### Full catalog and compile-time selection

The same C renderer contains all 19 designs, in this exact index order: Bongo
Cat, Ramiel, Luna, MAGI, Conejito, Vida, Ninja Frog, Sonar, Topografía,
Nutria, Acuario, Plasma, Ojos, Balanza, Mapa de calor, Ciudad, 3D, Nutria · Retrato, Nutria · Madre y cría.
`CONFIG_FLAN_DISPLAY_DESIGN` selects
one per half at build time (default 0 left, 10 right). Slots 9, 17 and 18 retain compatibility code but are retired from active selection.
The simulator selects the 16 active firmware designs at runtime; the ten studies
listed below are a separate C/Wasm build until their ARM ports are verified. The Firmware page saves the
choice of each half and builds a verified local pair. Existing configurations with the former cassette (slot 9) select the otter.

Luna, Conejito and Ninja Frog keep their authored native poses and coverage;
RLE with optional XOR deltas packs these without changing pixels. The exporter
compares every decoded C pose against the monochrome source, byte for byte.
Dark themes keep body/eye fills and add an exterior keyline. The unused Bongo
blink pose is retained in the original artwork but omitted from firmware data.
Geometry uses integer arithmetic and a 256-entry sine table. Only the chosen
scene renders. The peripheral gets the central's WPM and route through the split message. MAGI can therefore report the speed peak and mean even on the right.

The original Bongo-left resting artwork is retained in both themes. Historical catalog resources before the current revision, compared with the attested stock
firmware (bytes):

| Half | Stock flash | Catalog flash | Stock RAM | Catalog RAM |
|---|---:|---:|---:|---:|
| Left | 337912 | 341752 | 77024 | 64832 |
| Right | 262540 | 296552 | 60188 | 48036 |
| Right, no display | 170300 | 170300 | 32452 | 32452 |

These are compiled storage/allocation sizes, not measured power or MCU time.
Runtime heap allocations during motion remain zero. The right half is 34,012
bytes over stock: 372 for the supply readout and the periodic full refresh,
8,344 for the three designs that use both displays, the left half's messages and
the automaton's world, 728 for the cell watch, and -272 net for the shared header,
the bottom band with the keys the left sends the right, less the layer names,
captions and low-cell flag the designs no longer draw, 15,572 for the
initial seventeen-design catalog: Ciudad, 3D and Ramiel, the rebuilt aquarium,
the redesigned scenes, the WPM history, the reactions to keys and the left's WPM
sent to the right. Continuous motion and the revised readouts add 708 linked
bytes. The aquatic encounters, otter, keyboard desk, MAGI and 3D gallery add another 3,224 linked bytes, including the space reclaimed by removing the cassette and specializing the scenes per half. The three overhead otter views add 2,844 linked bytes on the right and 2,840 on the left. Their 912-byte tile shares the mesh workspace. The mother and pup are drawn in sequence, so a second animal uses the same tile. Object deltas are listed in `check_ported.py`. Persistent feeding, the angular shark, moving terrain, suspended pans, city visitors and a single paired Ramiel add 2,492 linked bytes on the right and 2,540 on the left versus `1095aab`, with unchanged linked RAM. That revision left the central image 3,840 bytes above stock. That correction brought it to 5,988 bytes above stock. The measured maximum display-renderer C stack chain is 936 bytes on the left and 944 on the right. `check_ported.py` holds
the pair to stock plus the documented feature allowance (`DISPLAY_ALLOWANCE`, then 39,728 bytes) and to stock's RAM; the
application partition is 811,008 bytes. Additions must be measured again.

### The cell watch

The controller reads one voltage, the output of the nice!nano's charger (VDDH,
`zmk,battery-nrf-vddh`): on battery that is the cell; on USB, on Eduardo's two
controllers, it is the cell plus about 225 mV, and 3.4 V while the cell is under
3.2 V, as TI's BQ24072 (SLUS810N, table 8.5 and figure 8-4). The charger stops
on its own safety timers (§9.3.5.6: 30 minutes of pre-charge for a cell under
3.0 V, 5 hours of fast charge) and only toggling its input power, `CE` or
`EN1`/`EN2` starts it again; on the nice!nano v2 those pins are tied to fixed
levels, so firmware cannot. `cell.h` and `cell_zmk.c`, in every build with the
display module:

- **On USB**, the half samples VDDH every 20 s, also at rest (ZMK samples only
  while keys are pressed). A reading that has not risen 10 mV in 40 minutes,
  under 4.25 V, shows **NO CHARGE / REPLUG USB** over any design. A charged cell,
  or a charger whose output does not follow the cell, reads above 4.25 V, so
  nothing is shown rather than something wrong.
- **On battery**, three readings in a row under 3.3 V show **CELL EMPTY /
  TURNING OFF** for 10 s, then the half goes off as ZMK's own sleep does: any key
  turns it on again. The point is to stop before the cell drains below 3.0 V, the
  pre-charge step whose timer can stop charging. With USB plugged in meanwhile
  it stays on. The charger charges while the controller is off.

`test_ported.c` checks both rules and that the notice is drawn over every design
and theme. The thresholds come from two controllers; none of this has run on the
keyboard.

### Both displays as one scene

The left half knows both hands; the right knows only its own keys, and a split
peripheral can send the central nothing but its key events. So everything the
two displays share goes one way: the left half sends the right a message as the
two parameters and the position of a behavior, `flan,display-sync` (node
`dsync`, added to every display build by `firmware/display/sync.overlay`; no key
is bound to it), that ZMK's split runs on the right half. `duo.h` defines it:

| Bits | Content |
|---|---|
| `param1` | the left half's clock, in ms |
| `param2` 0–9, 10–19 | presses of the left and of the right hand, wrapping at 1024 |
| `param2` 20–24, 25 | left design, Life hold |
| `param2` 26–28, 29 | surprise serial modulo eight, rest |
| `param2` 30–31 | high bits of the right default |
| position | right design and the three low bits of the right default |

Only right-hand Life can request HOLD. HOLD with right IDs 17–23 or 25–31
encodes the presence of slot 32, the other two IDs and the actual HOLD bit.
This preserves nine bytes on the wire. Separately, habitat INPUT 18 carries
Callejón mexicano because INPUT 31 already encodes Nutria commands.
Snapshots and saved settings use the actual IDs. Update both halves together.

Changes of design, surprise or rest go immediately. A selection repeats once
after 250 ms. Other activity goes at most every 200 ms
while the hands type; every 4 s otherwise, so the right keeps the clock; and not
at all at rest. Both halves act on the same messages with the same code
(`flan_duo_apply`), each by the message's own clock, so neither needs to know
what the other draws. The right half's clock is the left's less the time each
message took to arrive: the quickest message sets it (`flan_clock_offset`).

- **What the left takes the right to show.** Nothing comes back, so the left is
  built with the right's design (`CONFIG_FLAN_DISPLAY_PEER_DESIGN`, written by
  the generator) and moves it on with every design key it passes to the right.
  A right half built with that same design takes the design the message names,
  so a design key missed while the link was down is made up for. A scene spans
  both displays when both show the same design (`flan_input.shared == 2`).
- **Designs.** Ojos reads a normalized physical slot (plus one, zero if absent) in bits 8–15 of the route word only when the right display needs it. Gaze-only updates coalesce at 125 ms. Balanza reads the hands from the messages. Mapa de calor counts local keys and uses remote counts for its two-hand view. Luna, Conejito, Ninja Frog, Nutria and Acuario
  become one scene across both displays (`flan_duo_pet`, world coordinates with
  adjacent 68-pixel viewports in a 136-pixel world). The right display also reacts to
  the left hand's typing, and stays awake while the left half reports use.
- **Surprise.** `flan,display-toss` (node `dtoss`, binding `&toss`), compiled
  only when a key is bound to it, on the left half. The shared timestamp,
  hand counters and serial select from 48 sprites in six tiers. Each design
  responds locally. Games draw the extra effect only below the playing area.
  No new periodic timer or persistent setting is used.
  In a panorama the pet can cross the seam. When designs differ, each pet
  plays on its own 68-pixel stage. The 48 objects select 13 routines. The
  same key during the first 1,200 ms opens two portals. From 1,200 through
  2,199 ms it fuses the two prizes in a firework. From 2,200 through 3,199 ms
  a saucer takes the previous prize. At 3,200 ms the next draw stands alone.
  A third tap within 3,200 ms of the second sends the prize across the
  seam and back with the selected guest. Before 2,350 ms of flight, tap
  once for a companion and twice for a pair. A third tap merges the pair
  on an open route or lights a star in a narrow route. The portal brings
  an axolotl, fireworks a bat and the saucer an octopus. Extra taps cycle
  through one to three sparks. Each companion keeps its entrance time.
  Assists preserve the prize, trajectory and original deadline. The eyes
  track the moving prize and water releases bubbles where it passed.
  When the arrow lights up (2,350–3,199 ms), tap to return the prize.
  An early catch finishes the old arc and landing before the next serve.
  Each catch rotates the guest. Three catches bring a crown and a star shower.
  A serial gap or timeout starts over. New draws avoid the last silhouette
  within the selected tier. The extra state fits the 76-byte duo structure
  without growing the shared packet.
  Airborne poses, strides, prizes and the shadow use the trail at row 119.
  Crumbs attract birds, a carrot sprouts and a puppy comes for the hot dog.
  The Displays step has a test button with a countdown and a cue for the
  next tap. It sends preview events without editing the bindings.

  Run `python3 -B tools/display_preview/motion_samples.py --mascotas` after
  building the native companions previews. The 8 fps video in
  `build/display-preview/mascotas.mp4` puts Luna and Conejito above Ninja
  Frog and a mixed Conejito/Frog pair. It uses 20 real event timestamps.
  Check for 556 decoded frames at 828 × 972 with
  `ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=width,height,nb_read_frames build/display-preview/mascotas.mp4`.
  The last three pairs of presses show the timing windows. The same command
  records `build/display-preview/relevos.mp4` at the same size and rate.
  Check for 269 decoded frames with the command above and that filename.
  Three triples exercise the portal, fireworks and UFO. Four single taps
  then show the carrot, bread, hot dog and flan.
  `build/display-preview/devoluciones.mp4` runs for 222 frames at 1380 × 800
  and 8 fps. The two takes show three catches each. First come Bunny/Frog
  and Luna/Luna, then Frog/Aquarium and Luna/Eyes. Use the same ffprobe
  command with this filename to validate the size and decoded frame count.
  The sanitizer checks above
  cover all objects, both directions, clock wrap, lost serials, HUD and games.
  The tests use the original sprite sheets and the firmware renderer.

**Vida** (`life.h`) is a world that lasts: Conway's rule for a whole row at
once on 64-bit words, 44 × 40 cells in 220 bytes, a land of 22 × 40 per display.
A land is closed on itself until both displays show the automaton; then the two
are one world. A land whose display shows something else waits as it is. Every
fourth press of a hand sows a glider on its land, at a place that follows from
the generation.

- The left half keeps both lands, since the right can tell it nothing. Both
  halves live the same generations: a tick of the shared clock is 200 ms, and
  idle advances one generation every ten ticks (two seconds). Low cell still stops both simulation and redraw. Deep MCU sleep preserves state rather than computing missed time. The generation readout is bounded with K/M/G and its 32-bit counter saturates. What a message asks for (which lands live, rest, hold, gliders) takes effect
  three ticks after the message, by when it has arrived.
- A message that came late or not at all leaves the halves apart. The left
  sends the whole world to the right when the right begins to show it or its
  link returns, when the keyboard comes to rest, and every ten minutes of use:
  the same behavior, released instead of pressed, 30 messages a quarter of a
  second apart (28 parts of 64 cells between a first that names the tick and a
  last that carries a sum). The left holds the sowing first, so the right can
  live on from the copy with nothing to make up but generations. A copy with a
  part missing or changed is not taken; the next one mends it.
- The world is kept in flash (`life_zmk.c`, settings key `flanlife/w`, 225
  bytes): a few seconds after the keyboard comes to rest, every five minutes of
  use and as the cell gets low, and only if it lived since it was last kept.
  Deep sleep, a dead cell and a reflash go on from it. An abrupt cut loses what
  was lived since the last write.

`test_life.c` checks the rule against a plain reading of it for every way the
lands join, two halves living the same world from delayed messages through
changes of design and rest, a missed stretch mended by a copy, damaged copies
refused, and the kept form. None of this has run on the keyboard: the radio
timing, the copy and the flash writes are untested on hardware.

## Firmware page and Demo

After building the [WebAssembly modules](#browser-webassembly-simulator):

```sh
node tools/display_preview/build_live.mjs --committed-model
python3 tools/display_preview/check_ported.py "${CROSS_COMPILE}nm"
python3 tools/display_preview/build_site.py --base-ref HEAD
python3 tools/display_preview/build_browser_site.py --base-ref HEAD
python3 tools/display_preview/serve_site.py --port 8770
# Optional: only for UF2 generation, installation or renderer=native.
python3 tools/display_preview/serve.py --port 8766
```

One configurator at `http://127.0.0.1:8770/configure/`. **Configurar** and
**Comparar pantallas** are exclusive modes in one document, without an iframe.
`live/demo.html` is only a compatibility redirect, preserving query and hash.
The keyboard is loaded lazily inside the same preview. Entering it from comparison
uses a temporary selection and preserves the saved firmware. Display themes are
independent of page colors. The page inherits the site's visual tokens.

**Firmware** has four numbered steps, as Build does, with a sticky step bar:

1. **Teclas.** A layout, a layer and the map of the 36 CAD positions. Layouts
   and layers are tabs; the chosen one's ⋯ opens a menu drawn by the page
   (`live/menu.js`), names are edited in place on their tab, a dashed + adds
   one, and a layer's tab is dragged to reorder it. What each action did goes
   to one status line under the layers. In
   *Editar* a key opens the editor docked under the map; in *Probar* the same
   map and the physical keyboard drive the simulation. The editor has no
   lists to open: the kind of action is a row of buttons, keys are a palette
   by group with a search field and capture of the next key pressed, system
   actions are cards with their consequence, and every choice applies at
   once (`live/editor.js`).
2. **Pantallas.** The default target, *Ambas*, applies a design to both halves in one selection. Each half retains its theme. Choose a side or press its live display to edit it separately. Thumbnails show the left view for *Ambas* and the selected side otherwise.
3. **Ajustes.** Bluetooth name and the four times, one row each with its
   meaning, range and a − / + stepper, saved as they change.
4. **Instalar.** Build, guided installation, downloads and named copies.

Both displays stay in view beside the steps on wide screens and are drawn at
whole multiples of the 68 × 160 panel everywhere. The pair loops: one request per
frame renders it as one firmware pair that changes design as the keyboard does, so
what the firmware keeps across designs, such as Life's world, survives a change.
The thumbnails of the display being edited are still images. In *Editar* the loop runs on sample typing
(a key every 240 ms, 50 WPM) and in *Probar* on the user's keys; the page keeps
the displays awake, so they reach eco but never standby. With
`prefers-reduced-motion` there is no sample typing and the displays rest after
the configured idle time. `live/store.js` keeps one
working configuration in the browser (`flan.firmware.working.v1`); it imports
the earlier per-layout key and the page-wide theme once and leaves them in
place. The launcher's address carries no state.

**Demo** keeps two exclusive work areas. *Todos* starts with all 19 designs
animated together, each with its left and right halves, without creating a
WebGL context. The selection menu offers a quantity selector and checkboxes for
any subset of 1–19, retained in the URL (`compare` is a comma-separated list of
catalog indices); at least one design stays selected and **Ver todos** restores
all nineteen. The wall has its own *Claro*/*Oscuro*. *En el teclado* shows the
pair on the 3D model, the key map or the displays alone, with a theme per
display, connection/layer/energy controls and the scenario player. The Demo
opens with the saved configuration and never writes it; `polarity=dark|light`
in its address sets both displays for one visit.

The wall uses one clock and alternating simulated key presses every 240 ms
to keep all scenes active; its initial WPM input is 50. **Pausar** freezes that
clock, and hidden tabs do not advance it. These are host-side demo inputs, not a
change to the firmware's event-driven animation or power policy. The wall uses
fixed sample inputs, isolated from the pair. Right panels continue to
use their actual local status. The browser worker batches the selected designs in
one message while preserving separate C/LVGL state for every panel. Switching
to *En el teclado* hides the wall completely and restores the per-half designs,
input state and engine. **Solo pantallas** hides the keyboard; **Teclado** loads
the existing 3D model lazily. Switching to the wall pauses the scenario and its
WPM sampling, closes the picker and preserves both sets of selections.
`mode=adjust&view=displays` directly opens the displays alone; legacy
`view=displays` links without a mode still open the wall.

The wall chooses its columns and a whole-number display scale from the available
viewport. Desktop layouts from 800 × 600 to 1920 × 1080 fit all 19 without page
scroll; narrow mobile layouts retain a readable grid with necessary vertical
scroll. Comparison and adjustment occupy mutually exclusive work areas.

The Demo's side column groups per-half design and theme, the visual catalog,
typing and keymap scenarios. Connection/layer/power controls and the
original/reference engines remain in disclosure panels. Mobile places display
selection above the preview. The keyboard wears the Flan36 look saved on the
homepage, or the site's opening look. The local homepage links to the Firmware
page and, separately, to the Demo; the explorer and downloads stay intact.

`viewer/configurator/home.html` and `home.css` provide the local homepage
addition. `build_site.py` overlays them on an explicit committed homepage,
retaining its engine and saved-design behavior, into ignored `build/local-site/`.
`inputs.json` records the exact base commit and regeneration command. It does
not write `docs/`, publish, or absorb unrelated pending home/model changes.
`build_browser_site.py` adds the configurator and its compiled Wasm modules to
ignored `build/browser-site/`. It reads the rest of `docs/` from the explicit base
commit, preserving the product/explorer/download content and excluding unrelated
uncommitted work. `serve_site.py` serves this static package and optionally
proxies UF2 compilation. It does not render screens. Publication still requires
explicit approval.

```sh
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_site.cjs
```

This verifies the actual homepage and its two destinations, all 48
design/half/theme choices, a different theme on each display, typing, per-half
catalog selection, lazy 3D loading and texture handoff, the absence of a page
theme switch, existing navigation and widths from 320 to 1440 px on both pages. Screenshots and
`browser-check.json` regenerate under `build/local-site/`. An optional contact sheet can be regenerated with ImageMagick:

```sh
magick montage -font /System/Library/Fonts/Supplemental/Arial.ttf -pointsize 12 \
  -background '#252523' -fill '#eee7d7' -label '%f' \
  build/display-preview/ported-{0..11}-{left,right}-dark.png \
  -filter point -resize 200% -tile 6x4 -geometry 136x320+12+8 \
  build/display-preview/catalog-dark.png
```

Comparison and transport checks:

```sh
python3 tools/display_preview/check_workers.py
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_comparison.cjs
```

The first compares 96 batched frames with independent runs of the same native
executables, checks retained scene state, release/eviction, invalid selections
and the 48-process ceiling. It records host-only latency/RSS in
`build/display-preview/workers-check.json`. The browser check verifies motion in
all 24 panels, every selection count, arbitrary subsets and reload, exact pause,
the wall theme with character identity, whole-number panel scale, mode exclusivity, frozen inactive editing
state, retained per-half choices, display-only adjustment, desktop fit and keyboard
handoff. It reproduces the reported Bongo/Luna comparison versus Luna/slot 9 editing
case without an overlapping sidebar. It regenerates
`build/local-site/comparison-check.json`, `comparison-{dark,light,1,6,mobile,picker}.png`,
`modes-{adjust,compare,adjust-mobile}.png` and `keyboard-compact.png`.
This comparison changes only host transport/layout; existing ARM binaries and
their source attestations remain unchanged.

The host, candidate
UF2s, generated catalog PNGs and local bundles are reproducible ignored build
products. Retain the loopback servers for owner review; stop only their recorded
PIDs after verifying the commands. No permanent service or monitor is installed.

## Browser WebAssembly simulator

Emscripten 4.0.21 compiles the **same** `ported_host.c` bridge, firmware
`render/drawing/scenes/assets/view.c`, original ZMK widgets and LVGL 8.3.7 used by
the native reference. `autoconf.h` comes from each attested ARM build and must
equal its `.config`. The external workspace and firmware drawing sources are not
modified. This is a display simulator with scripted inputs, not an nRF52840,
Zephyr scheduler, BLE or HID emulator.

Install the project-scoped SDK only when it is absent. No shell startup files,
global package installation or external workspace changes are needed:

```sh
git clone --depth 1 --branch 4.0.21 https://github.com/emscripten-core/emsdk.git build/display-preview/toolchain/emsdk
git -C build/display-preview/toolchain/emsdk rev-parse HEAD
# Must be b2436aafa7351ee1b581f15841f1b45ed716a279.
python3 build/display-preview/toolchain/emsdk/emsdk.py install 4.0.21
python3 build/display-preview/toolchain/emsdk/emsdk.py activate 4.0.21
python3 tools/display_preview/build_wasm.py --workspace "$FLAN36_ZMK_WORKSPACE"
```

The builder checks the SDK commit, compiler version and installed compiler hashes
from `wasm-toolchain.json`. Its macOS ARM64 archive hash was verified against the
official release and the extracted compiler files; another toolchain/platform
requires explicit qualification. [Official installation instructions](https://emscripten.org/docs/getting_started/downloads.html)
and [module instantiation](https://emscripten.org/docs/api_reference/module.html#Module.instantiateWasm).
The retained SDK is ignored and reusable; remove only this task's toolchain
directory when browser development no longer needs it.

`build/display-preview/wasm/manifest.json` records source/header/configuration,
compiler, UF2 and Wasm hashes. There are four lazily loaded modules: catalog and
original widgets, for left and right. Each catalog module is about 156 KB including
its JS loader (about 69 KB gzip). A single Web Worker caches each compiled module
once and instantiates independent scene state with **256 KiB fixed memory** per
screen, no growth, filesystem or thread runtime. Comparing all 19 designs keeps
38 instances / **9.5 MiB Wasm linear memory**; one pair uses 512 KiB. These exclude
browser/JS, code, canvases and optional WebGL memory. Deselection and mode/session
release drop unused instances; GC determines when the browser reclaims them.
Frames transfer as 1,360 binary bytes, without HTTP, JSON or base64 in the live
path. The inspection API converts them only when requested for diagnostics.

The existing C `next_ms` policy schedules frames. Paused comparison does no
rendering, hidden pages do not advance their clock, and idle/low-cell stopping
remains in C. The browser bridge adds no code, allocation or radio traffic to ARM.
Native metrics and frames remain available with `renderer=native`; there is no
silent fallback to that API.

Build the native reference after bridge changes, then qualify and package:

```sh
python3 tools/display_preview/build.py --profile companions --workspace "$FLAN36_ZMK_WORKSPACE"
python3 tools/display_preview/wasm_fixtures.py
node tools/display_preview/build_live.mjs --committed-model
python3 tools/display_preview/build_site.py --base-ref HEAD
python3 tools/display_preview/build_browser_site.py --base-ref HEAD
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_wasm.cjs
# Any ordinary static HTTP server works; no Python/native render endpoint needed.
python3 -m http.server 8771 --bind 127.0.0.1 --directory build/browser-site
```

Open `/configure/?mode=compare`. On localhost/HTTPS, the service
worker caches a complete simulator version, then shows **Simulador disponible
sin conexión**. Reload and animation continue after the file server stops.
The cache is about 14.6 MB including the existing 3D model, fonts and preserved
reference artwork; it does not include API responses or generated UF2s. Only
this simulator's named caches are retired when a newer complete version activates.
File serving is still needed for the first load: `file://` is not the delivery
path. Other product pages are preserved online but are not promised offline.

The check starts its own plain static server, compares **4,620 browser frames**
and redraw/allocation metrics with native C, checks memory bounds and release,
then stops that server and reloads offline. It exercises all 19 designs, the
wall theme, pause, lazy 3D, typing, Settings, original widgets and the reference
mode, then opens the Firmware page from the same cache: it simulates and saves
presets, and reports that it cannot compile. It writes `wasm-check.json` and `wasm-offline-*.png` in ignored
`build/display-preview/`; `wasm_fixtures.py` regenerates `wasm-fixtures.json`.
On this Mac, rendering all 38 screens in Chromium took 2.5 ms on average
and 3.6 ms at most over 50 samples. The physical controller timing and power draw remain unmeasured.

The Firmware page still saves/imports/exports configurations without a backend.
Compiling ARM UF2s requires the optional local build service and is unavailable
offline. Source-bound configured packages must be regenerated after bridge changes;
older receipts remain preserved, but cannot be presented as current builds.

## Layout profiles and shared QMK userspace

The local default is **eduarbo**, with macOS first and Winux for the session.
**Mapa de teclas** shows the actual CAD positions and updates legends while keys
are held. The Demo keeps the 3D view, the displays alone and the wall of all designs. **Flan clásico** preserves the existing profile;
**Colemak-DH · capas Flan** replaces its alpha arrangement with the official
matrix version. [Layouts and gestures](../../docs/keymaps.md) documents the
source, host bindings and precise scope of each implementation.

`firmware/keymaps/eduarbo/core.c` compiles the unchanged pinned QMK userspace in
both ZMK and Wasm. ZMK owns hold-tap resolution; the browser supplies equivalent
250 ms / hold-on-other input events. The port is a bounded compatibility layer,
not all of QMK or ZMK. Firmware modifiers and layers feed the same display C
code; the left's band names MAC/WIN/FN/CFG/SYM/GAME, and the right shows the modifiers.
The peripheral remains local and adds no split traffic.

```sh
python3 tools/keymap_profiles.py --check
python3 tools/display_preview/build_keymap_wasm.py
node tools/display_preview/build_live.mjs --committed-model
python3 tools/display_preview/build_browser_site.py --base-ref HEAD
clang -std=gnu11 -O1 -g -fsanitize=address,undefined -Wall -Wextra -Werror \
  -Ifirmware/keymaps/eduarbo tools/display_preview/test_keymap.c \
  firmware/keymaps/eduarbo/core.c -o build/display-preview/test-keymap
build/display-preview/test-keymap
node tools/display_preview/check_keymaps.mjs
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_keymap_ui.cjs
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_keymap_downloads.cjs
```

`keymap_profiles.py` without `--check` regenerates the eduarbo and Colemak ZMK
keymaps and the userspace profile JSON. Its ignored native dump binary is rebuilt
by either invocation. `build_keymap_wasm.py` uses the pinned SDK above and records
source/artifact hashes in `wasm/keymap-manifest.json`. The module and loader total
48,275 bytes, with fixed 64 KiB linear memory, no malloc, filesystem or growth.
This memory is separate from the display modules' budgets. Only the central ARM
image compiles the userspace core; its expiry timer sleeps when no deadline exists.

The checks cover 26 complete scenarios, both Hyper release orders, overlapping
modifier ownership, one-shot consume/timeout, Caps Word, Winux and boot-to-macOS,
physical Colemak positions, actual browser keys and 3D travel. UI checks include
compact desktop fit, mobile touch targets, legacy JSON import and invalidating
old downloads after a profile change. The download check exercises real local
builds and verifies both halves, receipts and ZIP downloads for eduarbo and
Colemak. Reports, screenshots, bundled test code and downloaded packages are
reproducible under ignored `build/display-preview/keymaps/`.

## Saved configurations and local UF2 generation

Owner workflow: [configure and install Flan36](../../docs/configurator.md).

The Firmware page keeps the working configuration automatically. In **Instalar →
Configuraciones guardadas**, named copies persist in that browser's local
storage and JSON export/import makes them portable. The layout, per-layer key
edits, tapping/repeat/idle/sleep times, Bluetooth name and, for each display,
its design and theme are saved. The scene inputs (WPM, battery, connection,
active layer) and 3D appearance are not firmware preferences in this format.

```json
{"schema":"flan-firmware-5","keyboard":"flan36","keymap":"classic","layers":[{"source":0,"name":"Base","short":"BASE"},{"source":2,"name":"Símbolos","short":"SYM"},{"source":null,"name":"Juego","short":"GAME"}],"left":{"design":0,"theme":"dark"},"right":{"design":10,"theme":"light"},"settings":{"name":"Flan36","tappingTerm":200,"quickTap":175,"idleMs":30000,"sleepMs":900000},"bindings":[{"layer":0,"position":32,"action":{"type":"layertap","key":"SPACE","layer":2}}]}
```

Schema 5 lists the layers a configuration keeps, in order (1–8): `source` is
the layout's layer it is (`null`: a new one whose keys all fall through),
`name` what the page calls it, `short` what both displays show while it is
active (1–5 characters the display font has: capitals, digits, `! % + - . / : > [ ]`).
The base layer stays first. The eduarbo layout's six are its userspace's: renamed, never
moved or removed. `with_layers` (Python) and `withLayers` (`customize.js`)
rebuild the layout's layers the same way, renumbering the layout's own
`&mo/&tog/&to/&sl/&lt` to where their layer went and turning a key that reached a
removed layer into `&none`; `check_binding_parity.cjs` compares them. The short
names reach the firmware as `CONFIG_FLAN_DISPLAY_LAYER_NAMES` on both halves
(the right learns which layer from the left's message) and the simulator as ten
input words (`layer_names_words`). Schema 5 also adds `layertap` (`&lt`), a key
that holds a layer; in the eduarbo layout it is QMK's `LT()` code through the
userspace (`&et`), like Eduardo's own Tab · Símbolos.

Every binding of the three published layouts is one of the editor's choices,
and that choice builds the same binding again in the page and in the generator
(`check_binding_parity.cjs`, 504 bindings). For that the catalog has Print
Screen, Scroll Lock, Pause, fast-forward, rewind and Mission Control; a
tap-hold holds a modifier of either side (`RCTRL`, `RSHFT`, `RALT`, `RGUI`:
QMK's MT() bits with 0x10 on the right) and, only in the eduarbo layout,
`SUPER` (Ctrl+Alt+GUI, his userspace's SUPER_MOD); `{"type":"reset"}` is ZMK's
`&sys_reset` (QK_REBOOT in the eduarbo profile's QMK code); and
`{"type":"basetoggle"}`, only in the eduarbo layout, is his userspace's TG_BASE
(`&ek 32320`), which switches the base layer between macOS and Winux until the
next boot. His layout's QMK Caps Word (`QK_CAPS_WORD_TOGGLE`) opens as Caps Word,
which the editor builds as ZMK's `&caps_word`, as before.

Layouts of one's own live in the page's store (`library`), each a name, the
published layout it starts from and its layers, keys and settings. They are
exported as `flan-layout-1` files (the same fields without the displays) or in a
link whose fragment carries the file deflated; import accepts either, or a whole
configuration. `zmk-import.js` reads a 36-key ZMK `.keymap` into one: numeric
`#define`s, the keymap's own hold-taps of `&kp`/`&kp` (modifier) and `&mo`/`&kp`
(layer), chords such as `LC(LS(Z))` and common key aliases; every other behavior,
combo or macro becomes `none` and is listed. `check_zmk_import.cjs` reads Flan's
own keymap back key by key and a Corne-style keymap, and validates both with the
firmware rules. `check_layers.cjs` and `check_layouts.cjs` drive these controls
as a person does: menus, names typed in place, a layer dragged across the tabs.

Schema 4 gave each display its own theme. Versions 1–4 open as schema 5 with all
of their layout's layers. Versions 1–3 had one `theme` and
plain design indices: they remain valid for existing builds and open in the page
with that theme on both displays; version 1 selects Flan clásico. Import rejects
unknown fields and unsupported versions/targets.

The native server must start with the qualified build environment from
`docs/firmware.md`: `FLAN36_ZMK_WORKSPACE`, `CROSS_COMPILE`, `FLAN36_WEST` and the
verified Python/Ninja environment on `PATH`. Without it, preview/presets still
work and compilation remains unavailable. Nothing is installed as a service.

**Generar los UF2** submits this exact configuration to the loopback-only API.
One finite build runs at a time. Repeated requests for the same active build
rejoin it; other concurrent builds are rejected. A ready result is reused only
after checking its source identity, attestations and download hashes. The step
reports progress, offers a ZIP and separate half downloads, and hides the old
downloads and the installer when the current selection changes. Build status can be recovered
after a reload. Stopping the server terminates the active build process group.

`firmware_configuration.py` validates and canonically encodes the configuration.
Its hash with the current qualified sources identifies an isolated directory in
`build/firmware-configurations/<id>/`. Each half's generated Kconfig overlay
selects its own `CONFIG_FLAN_DISPLAY_DESIGN` and `CONFIG_FLAN_DISPLAY_DARK`. The existing builder
and checker support the local-only `configured` profile; this profile builds
exactly the two display halves and rejects `--publish`.

```sh
export FLAN36_CONFIGURATION=/absolute/path/to/configuration.json
FLAN36_DISPLAY_PROFILE=configured sh tools/build_firmware.sh
python3 tools/check_firmware.py --profile configured \
  --configuration "$FLAN36_CONFIGURATION" --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr"
python3 tools/display_preview/build.py --profile configured \
  --configuration "$FLAN36_CONFIGURATION" --workspace "$FLAN36_ZMK_WORKSPACE"
python3 tools/display_preview/verify_configuration.py \
  --configuration "$FLAN36_CONFIGURATION" --nm "${CROSS_COMPILE}nm"
```

Qualification checks the actual compiled keymap and each half's design and theme,
matrix/roles/GPIO/UF2, all build output hashes including ELF, shared source and
LVGL configuration parity, and flash/RAM against the attested stock build
([budget](#runtime-theme)). A host executable built
with each candidate's autoconf can lock design/theme to its compiled constants;
31 states per half must match the live preview byte-for-byte even when runtime
arguments request a different design/theme or keymap label scheme. Idle/low-cell stopping, USB wake,
frame timing policy and steady allocations are checked as well. These are
digital checks, not MCU timing, battery-life or physical-display measurements.

Successful `export/` contains `<size>-{left,right}.uf2`, `configuration.json`,
`verification.json` and `<size>-firmware.zip`, the size being the configuration's
`keyboard` (`flan36`, `flan42`, `flan46` or `flan54`). The receipt includes configuration,
checksums, pixel checks and resource sizes; the ZIP includes both UF2s, the
configuration and receipt. Every download is revalidated before serving. The
server keeps the 16 most recently used builds complete and requires 1 GiB free
before starting another. Older builds keep what was delivered (`export/`, the
configuration, receipts and log) and lose only the compiler's working trees, so
the store never refuses a new configuration; such a build is compiled again if
it is requested. Nothing in `export/` is deleted automatically.
These ignored artifacts are reproducible with the commands above. Logs stay
inside their build directory and are not exposed as site assets.

```sh
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_configuration.cjs
python3 tools/display_preview/check_configuration_binding.py
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_sizes.cjs
```

`check_sizes.cjs` opens the four sizes: the start from the home page's size, each
key where it sits on desktop and phone, a change on a key the size adds and on a
Flan36 key, both displays running, files named by the size, size changes that keep
every change, old Flan36 saves and files. It builds a pair for Flan42, Flan46 and
Flan54 (one per layout) and finds both changes in the receipt and the compiled
keymap; `--quick` skips the builds. Keys-step screenshots go to `FLAN36_SIZES_OUT`.

The browser check exercises the automatic working copy across a reopen, named
save/reload, strict JSON import/export including a version 3 file, real
Luna/Nutria builds with a different theme on each display in both arrangements
(or their verified cache), each half's theme in simulator, live thumbnails and
receipt, download checksums, stale-selection handling, the absence of a page
theme switch, mobile widths and invalid requests.
The binding check temporarily changes a task-owned generated UF2, verifies that
HTTP refuses it, restores it in `finally`, and checks the publication rejection.
Reports `configuration-{check,binding-check}.json`, screenshots
`configuration-{dark-light,light-dark,mobile}.png`, exported JSON and downloaded
`configured-{dark-light,light-dark}.zip` regenerate under `build/display-preview/`.

## Visual editing and guided installation

Owner workflow: [configure and install Flan36](../../docs/configurator.md).

Double-click `Iniciar Flan.command`, or run
`python3 tools/display_preview/start_local.py`. The launcher uses this Mac's
qualified sibling ZMK workspace, Python environment and ARM toolchain. It reuses
only this checkout's matching listeners on 8766/8770, checks both APIs, and leaves
PID/log files in `build/display-preview/live/`. Another checkout runs its own pair
beside it with `--port` and `--native-port` (or `FLAN36_SITE_PORT` and
`FLAN36_NATIVE_PORT`); the browser checks then take `FLAN36_PREVIEW_URL` for the
site and `FLAN36_NATIVE_URL` for the native service (`http://127.0.0.1:8770` and
`http://127.0.0.1:8766` by default). A listener started from older
server code is stopped and replaced: it would otherwise keep validating with the
rules it loaded. `--open` opens the page when the
owner launches it. No system service or global dependency is installed.
Retained servers are for local review; stop the verified PIDs in `server.pid`
and `site-server.pid` when no longer needed.

To open **Instalar** with an existing verified pair, set `ID` to its directory
name under `build/firmware-configurations/` and run
`python3 -B tools/display_preview/prepare_install.py "$ID"` from the repo root.
Use `--port` for a different local site port. This regenerates the ignored
`build/browser-site/configure/instalar.html` from the local site. Use the
printed URL and check **Firmware verificado**, the layout and both displays.
The active layout, language and build are scoped to this tab and build ID.
Each write still requires device detection and manual confirmation.

Schemas 3 and 4 use a finite action catalog in `firmware/keymaps/actions.json`.
`firmware_customization.py` validates types, ranges and positions before generating
the keymap; the browser mirrors this schema. Both preserve the upstream QMK
reference. The compiler checks all actual bindings, hold/repeat terms, idle/sleep
settings and the central Bluetooth name. No JSON field is interpreted as source,
shell syntax or a destination path. Host telemetry is excluded from saved choices.

The optional Mac helper scans mounted USB FAT volumes for the nice!nano v2's
`Board-ID: nRF52840-nicenano-v2`, as its bootloader's `INFO_UF2.TXT` states it
(read from a real controller, UF2 Bootloader 0.5.0); volume names alone are
insufficient. A UF2 drive with any other identifier is reported by name and
identifier, so the page can say why it is ignored, and is never a target. The
page looks every two seconds while a half is selected, and at once on request.
Either half can be installed first or alone. Installation
requires a local origin, host and ephemeral runtime token. A single-use 90-second
intent binds the current verified build, side, hash and detected device. The
helper rechecks them before copying to a newly created file on the opened volume;
it rejects symlinks, multiple controllers and arbitrary destinations. No retry
occurs after an interrupted copy. Copy receipts in the build's `installation/`
directory explicitly leave physical acceptance false.

A UF2 drive stores nothing, so a copy cannot be read back; the helper reports
how it ended instead. The bootloader restarts on its own only once it holds the
whole file, so after the copy the helper waits up to eight seconds for the
drive to leave and, for the left half, for a USB device named as the keyboard
to appear (`ioreg -p IOUSB`); the right half is not a USB device. The receipt's
`stage` is `installed` (the whole file, or an error only on the call that
carried the last block, and the drive gone), `unconfirmed` (the whole file, the
drive still mounted) or `interrupted` (an earlier error). The middle case of
`installed` is how a real nice!nano v2 ended a copy on macOS: 524,288 of
525,824 bytes acknowledged and the drive gone, because the controller restarts
on the last block before the call returns. The page states each ending, whether
the half can be unplugged, and offers the next step; receipts from before this
(`copied`, `uncertain`) read the same way. The wizard's owner-reported
checks and progress stay in browser storage, separate from the build receipt.

The normal eduarbo pair uses 311,676/262,532 flash bytes and 61,488/44,676 RAM
bytes (left/right). Supporting custom chords and momentary layers adds 80 central
flash bytes, no RAM or peripheral input work. No heap or polling was added to the
input core. These are compiled resources, not measured battery consumption.

### Runtime theme

The editor's **Pantalla: claro/oscuro** action (schema 4, `{"type":"display",
"target":"left"|"right"|"both"}`) becomes `&dth 0|1|2`, a `flan,display-theme`
behavior in `firmware/display/theme_zmk.c`. Its locality is global: ZMK's
existing split service runs the same binding on the peripheral, so each half
toggles only its own display and no new radio protocol exists. The node is
named `dtheme` because the split carries at most eight characters of a device
name. The choice is stored with Zephyr settings after ZMK's usual save debounce,
together with the compiled default it was toggled from: firmware built with the
other default starts from its own choice again. A press while the halves are
not linked reaches only the left.

The behavior is compiled only when a key uses it (`CONFIG_FLAN_DISPLAY_THEME_TOGGLE`
follows the devicetree node), so every other configuration keeps its bytes: the
stock and companions references rebuilt with this module are byte-identical to
the earlier ones. With the shortcut each half grows by 360 flash bytes and 48
RAM bytes; the eduarbo pair becomes 312,036/262,892 flash and 61,536/44,724 RAM.

The editor's **Pantalla: siguiente diseño** action (`{"type":"design",
"target":…}`) is the same idea in `design_zmk.c`: `&dds 0|1|2`, a
`flan,display-design` behavior (node `ddesign`) that moves a half to the next
of the nineteen designs. All are always compiled; the choice is stored
with the compiled design it was changed from, a byte each, under its own settings
subtree (`flandes`), because Zephyr gives a subtree to one handler; a choice
stored a nibble each by firmware of fifteen designs is still read. Up to 32
designs fit: the message between the halves carries five bits for each.

Budget: images stay within the stock firmware's RAM, and within its flash plus
fixed amounts for what stock does not have (`verify_configuration.py`). Stock
is a yardstick, not a limit: the right half has 1,172 bytes to spare against it
(34,068 of 35,240 over its 262,540), while the application partition of the
nice!nano v2 is 811,008 bytes. Measured on the right half:

| Addition | Bytes | Allowed |
|---|---:|---:|
| Supply voltage, periodic full refresh (every build) | 372 | 512 |
| Runtime theme shortcut, when bound | 376 | 512 |
| Design key, when bound | 376 | 512 |
| Power-off key with its wake key, when bound | 668 | 1,024 |

Before the header (2026-11-24), with all of them the right half measured 264,304 bytes and the left 318,460
(mouse keys included; stock left is 337,912). The receipt records which keys
are bound and the budget applied. RAM stays below stock in every case.

### Supply voltage and full refresh

With USB power the scenes that named the supply ("USB POWER") print the voltage
instead ("USB 4.18V"): `flan_usb_label()` in `render.c`. The value is the cell
watch's last reading of the chosen `zmk,battery` (`flan_cell_millivolts()`,
`cell_zmk.c`), taken 2 s after USB comes or goes and every 20 s on USB or in use.
A reading from the other power state is never shown, and on USB neither is one at
a charged cell's output unless a charge was seen rising there or a charged cell
was read just before (SW1 off reads the same): 0, no level. The charger's
status never reaches the controller, so on USB the header deduces both from this
voltage (`firmware/display/cell.h`, `flan_input_usb_cell` in `render.h`): the cell
is the output less 225 mV, its level by ZMK's curve, and the bolt shows while the
output is under a charged cell's (4.40 V) and has not stalled. The firmware and
the browser preview take the same path; `test_cell.c` (run by `check_header.py`)
checks it against the voltages read on the owner's halves.

`adapter_zmk.c` sends the whole frame again every five seconds while the
keyboard is active, and at once when it wakes: the panel only listens, so a
display unplugged and seated again cannot ask for its picture. The shared
renderer and its tests are unchanged by this; it lives in the ZMK adapter.

The simulator reproduces the action in both pages: pressing the key flips that
display's `dark` input to the same C renderer. Storing the choice and the trip
across the split are firmware-only and are not exercised without the keyboard.

### Power-off key

SW1 is in series with the cell only (`/BAT_PLUS` to `/BAT_SW`, the controller's
RAW input; its third terminal is unconnected on both boards), so no GPIO sees it
and with USB attached the controller stays powered in OFF. The editor's **Apagar
el teclado** action (schema 4, `{"type":"poweroff"}`) turns the keyboard off from
the keymap instead, with ZMK's own parts and no code of ours:

```dts
pwr: poweroff { compatible = "zmk,behavior-hold-tap"; #binding-cells = <2>;
  flavor = "tap-preferred"; tapping-term-ms = <2000>; bindings = <&soft_off>, <&none>; };
```

The key is `&pwr 0 0`. A tap resolves to `&none`. Held for two seconds the
hold-tap presses `&soft_off` (`z_so_off`, global locality): the split delivers
that press and the right half powers off on it, since nothing can be forwarded
once the left is off; the left powers off when the key is released.
`tap-preferred` keeps another key from deciding the hold early. Both halves get
`CONFIG_ZMK_PM_SOFT_OFF=y` in their overlays, only when a key is bound.

The reset button is inside the case, so each half also gets a key that wakes
it: its innermost thumb key (positions 32 and 33). `devicetree()` in
`firmware_configuration.py` writes a per-half overlay, passed to the build as
`EXTRA_DTC_OVERLAY_FILE`, with ZMK's wake-only key switch for a matrix: a
`gpio-keys` child on the row pin of that key, a `zmk,gpio-key-wakeup-trigger`
that keeps its column pin driven while off, and a `zmk,soft-off-wakeup-sources`
node listing it (left: row `pro_micro 5`, column `pro_micro 8`; right: row 18,
column 8). Only that key wakes the half; removing and restoring its supply, or
its reset button, still do. `check_firmware.py` compares those pins with the
matrix of each half and requires that Zephyr's own button driver stays out of
the build, which mouse keys would otherwise bring in on the left.

With its wake key this adds 760 flash bytes to the left half and 668 to the
right, and 56 bytes of RAM to each. ZMK already suspends devices and powers off
for its 15-minute sleep, which it skips while USB power is present; this key
reuses that path on request.

The simulator blanks the displays in the same order, turns each back on with
its wake key, and offers a button for the rest. Nothing here has run on a
keyboard: powering off and waking by key, with USB and on battery, is untested.

### Eco and Normal

The Eduardo profile binds `&pmode` instead of Boot at the former settings
position. Only explicit edits can add Boot to this profile. The generated
pair uses the revI module and one shared choice, persisted on the left.
All 30 active designs use the same policy, including different designs on the two halves.
Eco pauses both linked displays at idle when either half runs on battery.
Each half falls back to its own supply when disconnected. Normal preserves
each design's native cadence. Both modes respect low charge. Each status header uses its local supply.
See [the thresholds and ARM checks](../../firmware/v1/README.md).
Run `node tools/display_preview/check_power_mode.cjs` against the local
configurator to check the saved map, two taps and both displays in all
eight mode and USB combinations, including mixed pairs. Pass `--download` to request the pair from the local compiler, check its ZIP and inspect both installation steps.

### Boot key

In the classic and Colemak layouts, `with_boot_keys()` in
`firmware_customization.py` prepares the default shortcuts. Each `&bootloader` becomes
`&bth 0 0`, a ZMK hold-tap (`boothold`, `tap-preferred`, 2 s) whose hold is
`&bootloader` and whose tap is `&none`, and a half without one gets it on
layer 3, bottom row, inner column (position 24 left, 25 right) when that
position is `&none`. ZMK's `&bootloader` has event-source locality and the
pinned hold-tap forwards the source of the key, so the half the key is on is
the one that restarts. The same function shapes the layouts exported to the
pages (`export_keymap.py`), so map, editor, simulator and firmware agree; the
attested stock keymap and the published UF2 files are untouched. The editor's
**Modo de arranque** action (schema 4, `{"type":"bootloader"}`) is the same
binding. The installer names the key each half will have, or says a half has
none. Only the classic and Colemak layouts offer to add one from the installer.

The hold costs the right half nothing: with the theme shortcut and the
power-off key as well it measures 263,176 bytes, as before the Boot hold
existed, so no flash allowance is granted for it. Entering the bootloader this
way has not been run on a keyboard.

### Mouse keys

`{"type":"click","button":…}`, `{"type":"pointer","dir":…}` and
`{"type":"scroll","dir":…}` are ZMK's `&mkp`, `&mmv` and `&msc` with the names
of `dt-bindings/zmk/pointing.h`. A keymap that uses them includes that header
and sets `CONFIG_ZMK_POINTING=y` on the left half only, which adds about 6 kB
there; the right half carries nothing for them. The keyboard then announces
itself as a mouse as well, which changes its HID descriptor: a host may need
the keyboard removed and paired again. The simulators name these actions; they
move no pointer.

### Keyboard and typing actions

Schema 4 also carries ZMK's own behaviors, bound as its documentation writes
them: `{"type":"bt","profile":0–4}` (`&bt BT_SEL n`), `{"type":"btclear"}`
(`&bt BT_CLR`), `{"type":"output","to":"usb"|"ble"|"toggle"}` (`&out …`),
`{"type":"capsword"}` (`&caps_word`), `{"type":"sticky","mod":…}` (`&sk MOD`)
and `{"type":"repeat"}` (`&key_repeat`). They are part of stock ZMK, add only
their keymap entries, and in the eduarbo layout stay plain ZMK beside the
userspace keys. The classic simulator models all of them; the eduarbo one
holds a sticky modifier for one key and names the other two.
`check_binding_parity.cjs` compares the browser's and the generator's bindings
for every action, and `check_assembly.cjs` builds both layouts with them.

```sh
python3 tools/display_preview/check_customization.py
node tools/display_preview/check_binding_parity.cjs
python3 tools/display_preview/check_flash.py
# Only invalid write requests; no device can be prepared by this check:
python3 tools/display_preview/check_flash_http.py
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_assembly.cjs
```

`check_customization.py` covers a theme per display in the overlays, both
optional keys' bindings, devicetree nodes and overlays, and their rejection in
version 3;
`check_binding_parity.cjs` compares the bindings the page and the generator
produce, both keys included; `check_keymaps.mjs` holds the power-off key in both
simulations (nothing on a tap, right half at two seconds, left on release);
`test_ported.c` checks which half a theme binding reaches and when a stored
choice still applies.

`check_assembly.cjs` uses the real editor and local compiler, verifies the UF2
downloads, and intercepts **all** installation endpoints in Playwright. It edits
keys and times, assigns the shortcut from the displays step, presses it in
*Probar* and checks which displays the C renderer redraws, assigns and holds the
power-off key, builds both layouts with both keys and a different theme per
display, and reads the budget from the receipt. It tests absent/multiple controllers, half confirmation, an
interrupted copy, right/left progress, stale selections, physical-check wording,
the editor docked beside the chosen key on a phone and 320/390/1280-pixel layouts.
`check_flash.py` uses temporary fake volumes and injects the mount/build probes;
it never opens `/Volumes`. The production HTTP checks only read capabilities and
submit requests that must be rejected before preparing or copying anything.
No test in this workflow establishes physical flashing acceptance.

The browser test generates source-bound configured artifacts under
`build/firmware-configurations/`, and reports/screenshots under
`build/display-preview/assembly/`. To regenerate its two configuration fixtures
without running the browser, use the same command with `--fixtures`, then use the
configured build/check/native/verify commands above for each JSON file. The
default eduarbo and Colemak pairs are generated by `check_keymap_downloads.cjs`.
Shared Wasm fixtures, parity, fixed memory and offline operation are checked by
`check_wasm.cjs`; `check_keymap_ui.cjs` covers gestures and profiles in both pages,
the looping previews of the Firmware page, the theme per display and the separation of the Demo, which it confirms never
writes the configuration. `firmware_page.cjs` holds the steps these checks share. All generated binaries, screenshots, packages
and local receipts stay ignored and reproducible from these commands.

## Reference artwork

The first twelve designs began as browser prototypes in `design/proposals/`. A gallery
of those prototypes on port 8767 was retired on 2026-11-23: the Demo's wall
shows the same twelve from the firmware's own C. What remains of them:

- The artwork and its renderers, unchanged and with their licenses, in the
  proposal directories. `reference_art.mjs` gathers them in
  `build/display-concepts/characters/`.
- The Demo's reference pair (`display=companions`), which draws Bongo Cat and
  the aquatic window with those renderers.
- `export_firmware_assets.mjs`, which packs the artwork for the firmware. It
  serves that folder to one headless page for the length of the run and checks
  every authored pose through the C decoder.

Character renderers preserve body fills, eyes and markings: a one-pixel exterior
keyline separates dark shapes from the dark environment. Luna uses an
exterior-paper mask; the other pets and marine species retain their source
alpha. Geometric interfaces use polarity inversion.

The Demo accepts `&polarity=dark|light` for one visit and has a theme per
display instead of a page switch.
Both the enlarged views and 3D screen textures receive the same themed pixels.
The native C firmware mode keeps its own original pixels.

The aquatic window uses continuous, periodic paths, gradual avoidance and
inflation, and a feeding envelope with zero slope at its ends. Individual species
have tail, flipper, bell or tentacle motion. A stable sprite silhouette replaces
abrupt switches between unlike poses. Positions remain floating point until the
last rasterization step; the display stays monochrome with no smoothing.

Use formulas for geometric effects and aquatic trajectories; retain the artwork
and authored pose sequences for pets. This follows the owner's preference for a
hybrid approach, not an all-procedural rewrite. Original art and licenses remain
unchanged.

```sh
node tools/display_preview/build_live.mjs --committed-model
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tools/display_preview/check_companions.cjs
```

The check covers key travel, reactions, polarity texture parity, layers, power
and the native renderer switch on the reference pair, and that the preserved
character GIFs still match their recorded hashes. It does not qualify hardware
refresh, battery use or physical display quality.

The model can be isolated from unrelated working edits with `--committed-model`;
its exact Git revision and source hash are recorded in the live inputs receipt.

## Iterate and reuse on the site

Change scenario inputs in `render.py`, rebuild only when sources/configuration
change, and regenerate. The native binary also accepts one arbitrary scenario:

```sh
# battery USB-power BLE-output profile bonded-mask connected-mask layer link art WPM-history
build/display-preview/left/preview 76 0 1 0 7 1 0 1 0 0,10,20,32,40,55,45,50,70,64 > build/display-preview/sample.bin
```

`preview.h` and `ported_host.c` expose initialization, state and framebuffer
functions without files or UI. The browser adapter compiles these to WebAssembly
and checks native pixel parity. Static gallery captures remain available
separately. The resulting static site remains local; there is no public deployment
in this task.

Approved drawing changes must enter the firmware's own build inputs, keeping
the pinned external workspace clean. Rebuild with `tools/build_firmware.sh`,
verify with `tools/check_firmware.py`, then regenerate the previews from those
new build configurations. Do not ship a preview-only drawing implementation.
Changing UF2 copies or receipts and publishing them deploys the site and requires
Eduardo's confirmation.

`build/display-preview/` is ignored, reproducible output. Keep its gallery for
feedback; objects, native executables and PNGs can be regenerated with the commands
above. The initial pre-existing `build/display-preview/stubs/` is preserved; builds
use the versioned adapters in this directory instead.

## Native-resolution studies and November 30 corrections

The configurator keeps its searchable catalog visible. It pages six designs and
only sends visible firmware thumbnails plus the chosen pair to Wasm. Study cards
open the same keyboard review view without modifying the saved UF2 configuration.
The comparison wall pages 1–12 designs from a custom subset of the 25 active entries and
suspends offscreen cards. Navigation does not change the saved configuration. `check_visibility.cjs` covers rendering, selection and 320,
390 and 1440 pixel layouts.

A portion of aquarium food lasts up to 40 seconds. Four grains sink continuously;
nearby fish follow a bounded pursuit, eat at mouth contact, then leave before
rejoining a crossing. Uneaten grains rest on the sand before merging into it.
The portion retains its original admissions, so an eco admission change cannot
resurrect eaten food. Puffer and octopus strokes now include continuous glide.

Pets use distance for the ground and gait phase; resting stops the floor. The
paired camera is fixed, so the pet rests centred on either display. Ramiel occupies one camera
while the other shows Tokio-3's batteries. The scales have the restored beam and blocks.
Ciudad occasionally has a UFO, an airship or a portal with fish.

The logical world has no hidden columns: the left window is 0–67, the right
68–135. The physical separation remains in CSS and 3D. City visitors and Ramiel's
beam use the same vertical origin on both halves. Topography recovers its early
radial compositions, with continuous time and stable central readouts. The newer
rigid-field translation and key-pulse design were rejected by the owner.
The automaton keeps its 44 × 40 saved world and aligns its inner cell spacing.
Both halves must run this revision together; the radio packet format is unchanged.

`test_seam.c` compares every covered original sprite pixel in both themes and
directions, one pixel at a time across the join, including forced standby and low-cell
parking. For Conejito it also compares the small cloud against the original
sprite shifted left by 0–8 columns in both themes, paired and on either side
alone. Quiet sync packets cannot start a new walk. Rest always places the
complete sprite in its destination window. These are digital checks. Radio
delivery and physical displays require a keyboard.

The original `test_food.c` failures reproduced on `99dbbe7` came from
timing the chase along the horizontal axis and underestimating the shark's
silhouette. The pursuit now accounts for both axes and drift. The final rush
fills the scene before residents leave. The 4-pixel/125 ms and full-occlusion
checks run for both the original 145-row limit and the full 160 rows.
A summoned school now joins the tank before the shark and the WPM label.
`test_ported.c` compares the covered frame with and without every prize,
on both panels and polarities. It also checks the left sonar trace at
60–255 WPM against the radius of the outer ring.

Run `python3 -B tools/display_preview/motion_samples.py` with ImageMagick
and the current native companions build. It checks frame counts and dimensions
and saves `barrio.gif` (day and night), `fractales.gif`, `ojos.gif` and
`acuario.gif` under `build/display-preview/`. These are simulated panel pixels.
Use `--fractales` with FFmpeg to record `fractales.mp4`, a one-minute
paired Julia dive. Three simulated action presses at frames 125, 240 and
363 advance through the four routes. Capture at 8 fps and enlarge the
136 × 160 pixels fivefold by nearest neighbor.
Use `--barrio` to capture the street and surprise samples at 8 fps. The native
pair walks at 60 WPM for 88 s in `barrio-paseo.gif` (day beside night).
`barrio-escenas.png` shows twelve moments from the same walk.
`barrio-orilla.gif` joins six seconds of fishing on the panga and eight
seconds of the trajinera passing the angler on the pier. The longer take
keeps the end of the canal in view through the last pier piling.
`barrio-pesca.gif` enlarges the native pixels 2× for an eight-second view
of the catch as typing slows from 60 to 6 WPM.
`barrio-cruce.gif` slows to 36 WPM to compare the rail crossing on two
panels and one. `barrio-sorpresas.gif` compares the pair with one panel beside a different
design. Selected press times exercise nine outcomes using the normal draw.
The four gray columns separate samples and aren't part of the displays.

For a continuous run, use `python3 -B tools/display_preview/motion_samples.py --recorrido`
with FFmpeg and libx264. The 8 fps videos `barrio-60ppm.mp4` (150 s) and
`barrio-150ppm.mp4` (44 s) each cover both stories in all ten zones.
Day is above night. Each row shows a paired view and a single view, enlarged
2× by nearest neighbor. Before encoding, compare successive native frames
between the two status bands for freezes and changes of half a view or more.
Use the reported peak frames for visual inspection.

`test_barrio.c` checks ten zones per shuffle, three separated encounters per
block of 6–10 lots, both themes and widths, reentry and rest. It also checks
that the surprise piñata and the start of the candy shower stay on one panel.
The 48 visitor tracks must be distinct with the street removed at each
width and polarity. Mirrored variants count as separate tracks. The first
and last millisecond must leave a patterned framebuffer untouched.
The variety checks use the drawing path of each design. `test_surprise.c`
compares 48 overlay tracks in each of 24 general scenes. Its 18,944 endpoint
checks include secondary visitors on the two coasts for draws 32–47.
`test_barrio.c` checks 48 visits on the Mexican street and 48 shoal paths
per coast against the water boundaries before boats and scenery occlude them.
For the remaining six designs, `test_surprise.c` compares the entire scene
at identical timestamps, changing only the prize or dial. Each pet has 48
object sequences across 13 shared routines. Eyes has two speeds, with an
optional blink on the right. Solids and fractals have four choices each.
Different speeds, directions or formations count as separate sequences.
`test_game_display.c` checks that the new brick rows assemble behind the
descending ball in the Rebote demo at both widths.

For a 42 s contact sheet of all 48 visitors, run from the project root in
Bash or Zsh. Each column uses the same native projection twice, first on
black, then over the moving street. The labels count from 01, the test IDs
from zero. The host program bypasses the random draw and the HUD. Verify
336 frames at 1668 × 846. Step through the two rows together to check
contrast, crossings and departures.

```sh
(
  set -eu
  work=$(mktemp -d)
  trap 'python3 -B -c "import pathlib,sys; p=pathlib.Path(sys.argv[1]); (p/\"reel\").unlink(missing_ok=True); p.rmdir()" "$work"' EXIT
  out=build/display-preview/movimiento
  mkdir -p "$out"
  clang -std=c11 -O2 -Ifirmware/display tools/display_preview/barrio_reel.c \
    firmware/display/{panoramas,drawing,assets}.c -o "$work/reel"
  "$work/reel" | ffmpeg -loglevel error -f rawvideo -pix_fmt gray -s 556x282 \
    -framerate 8 -i - -vf scale=1668:846:flags=neighbor -c:v libx264 -threads 2 \
    -crf 13 -pix_fmt yuv420p -movflags +faststart -y "$out/barrio-48.mp4"
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames,duration \
    "$out/barrio-48.mp4"
)
```

The court test follows the two posts and crossbar at three distances along
the sidewalk. The final open lot places the net behind the goal line. The
pavement stays outside the playing surface on both sides of the street.
Check that large landmarks occupy open bays and that parked trucks clear
both rails and traffic. The camera pans on a single panel while the objects
keep their positions in world coordinates.
The motion checks compare the two sides of every block boundary in the first
160 lots with the same ambient clock. They trace 216 projected silhouettes,
check that none is culled on screen, and follow the confetti through the
edges of the display. Special drawings such as the boats, loose shoes, UFO
and cables also appear in the full video runs.
The fishing check measures the rod tip and the edges of the wake and pier on
both banks. The plaza test compares the cornice and base of both wings at
two depths. The corner test probes the roof and footing across the return
wall and the diagonal doorway at three approach distances. The open lots
share one end wall, clipped by the nearer fence or railing. Upper stories
continue over adjoining low roofs. Balcony slabs and rails project nine
world units in front of the windows.
The crossing test follows both projected rails across the viewport, then
checks the first and last occupied columns of the train. The camera turns
toward the water to make space for the fishing panga and the trajinera.
The route derives from distance in the existing panorama clock. Entering the
design chooses a starting point on the authority. Pairing mid-walk preserves
that distance. At rest the camera coasts to a stop while the ambient clock
moves the dog and weather subject to the existing power policy.

<details>
<summary>Compare six approaches at 60 WPM on macOS</summary>

Capture `barrio-60ppm.mp4` with `--recorrido` on the earlier native
build, then run this from the repository root with the updated binaries.
Both sides show the same frame at 8 fps, enlarged without interpolation.

- `take=posiciones` compares `388b461` to the side pitch and loading bays
  in `barrio-posiciones.mp4` (35 s).
- `take=esquinas` compares `ff3c0ff` to `388b461` in
  `barrio-esquinas.mp4` (24 s).

```sh
(
  set -eu
  take=posiciones
  tmp=$(mktemp -d -t flan-motion)
  trap 'python3 -c "import shutil,sys;shutil.rmtree(sys.argv[1])" "$tmp"' EXIT
  out=build/display-preview
  cp "$out/barrio-60ppm.mp4" "$tmp/antes.mp4"
  python3 -B tools/display_preview/motion_samples.py --recorrido
  magick -size 1104x56 xc:'#192120' -font '/System/Library/Fonts/Supplemental/Arial Bold.ttf' -pointsize 23 -gravity center -fill white -annotate -280+0 'ANTES' -fill '#a6f1d5' -annotate +280+0 'AHORA' "$tmp/title.png"
  if [ "$take" = posiciones ]; then
    frames=280
    shots="crop=272:320:0:'if(gte(n,692),328,0)',select='between(n,104,167)+between(n,247,278)+between(n,312,343)+between(n,411,442)+between(n,455,510)+between(n,692,755)',setpts=N/(8*TB),scale=544:640:flags=neighbor,setsar=1"
  else
    frames=192
    shots="crop=272:320:0:'if(between(n,135,166)+gte(n,420),328,0)',select='between(n,74,105)+between(n,135,166)+between(n,201,232)+between(n,336,367)+between(n,420,451)+between(n,480,511)',setpts=N/(8*TB),scale=544:640:flags=neighbor,setsar=1"
  fi
  ffmpeg -v error -threads 2 -i "$tmp/antes.mp4" -threads 2 -i "$out/barrio-60ppm.mp4" -loop 1 -framerate 8 -i "$tmp/title.png" \
    -filter_complex_threads 2 -filter_complex "[0:v]${shots},pad=560:640:0:0:0x192120[a];[1:v]${shots}[b];[a][b]hstack[p];[2:v]format=yuv420p[t];[t][p]vstack=shortest=1" \
    -c:v libx264 -threads 2 -crf 12 -pix_fmt yuv420p -movflags +faststart "$tmp/barrio-$take.mp4"
  test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$tmp/barrio-$take.mp4")" = "$frames"
  cp "$tmp/barrio-$take.mp4" "$out/"
)
```

</details>

`test_ported.c` checks distinct gaze frames on all four layouts, 2× outward
motion and the transitions between successive depths on all four Julia paths.

Original code studies remain outside the firmware catalog, pending art choice.
The earlier procedural otters were rejected; they are not approved alternatives.
The native R8-derived N5 is a separate static study before animation:


```sh
python3 design/proposals/otter-native-20261130/pack.py
python3 design/proposals/otter-native-20261130/render.py
python3 design/proposals/fauna-20261130/render.py
python3 design/proposals/panoramas-20261130/build.py
python3 design/proposals/review-20261130/render.py
python3 design/proposals/review-20261130/seams.py
# Repackage with build_browser_site.py, then open /configure/demo.html?mode=compare.
python3 tools/display_preview/start_local.py
```

The panorama gallery runs its C drawing code in a separate Wasm module and
animates only the selected study. Native PNGs contain exactly 68 × 160 pixels
and two levels. The additional otter and panorama studies have not been added to a UF2.
The existing Bongo drum-machine option is shared with the experimental firmware; four additional companions are now available in the study library.


### Local art correction review (2026-11-30)

Scope and unfulfilled results remain in [the review plan](../../design/proposals/review-20261130/PLAN.md).
Corrections use the same renderer in native capture, Wasm and ARM. Rebuild the
companions profile and browser package with the commands above, then run:

```sh
python3 design/proposals/review-20261130/motion.py 10 --name acuario-natural --end 100000 --sample-ms 2000,4000,6000,10000,80000,82000,84000,88000
python3 design/proposals/review-20261130/motion.py 8 --name topografia-original --end 36000
python3 design/proposals/review-20261130/motion.py 13 --name balanza-restored --end 26000 --pets
python3 design/proposals/review-20261130/motion.py 3 --name magi-original --end 16000 --states
python3 design/proposals/review-20261130/motion.py 16 --name geometry-clearance --end 64000
python3 tools/display_preview/start_local.py
```

Each capture writes two theme GIFs, timestamped native PNGs, a temporal strip and
source hashes under ignored `build/art-review-20261130/<name>/`. The temporary
capture executable is removed. These are real C pixels, not enlarged artwork.
Inspect complete sequences; a temporal strip alone does not establish motion quality.
The live comparison is `/configure/demo.html?display=ported&mode=compare&view=displays&polarity=dark&compare=3,8,10,13`.

`test_food.c` also checks monotonic easing and head-first movement during feeding
and departure; `test_ported.c` covers stable console readouts and the former Topography clock reset.
The owner rejected the new field and console compositions; the current revision
recovers the early contours and angular console without the fictional names.
The November 30 correction measured +2,148 bytes left / +2,460 right versus 737715f. `check_ported.py`
records that attribution. At that checkpoint the allowance had 1,228 bytes spare
and RAM was 64,832 / 48,036 bytes; later recovery changes are accounted for in the current checker. There is no framebuffer allocation per frame.
Host timings and static ARM stack analysis do not measure physical power or stack high-water use.

The comparison catalog has visible category filters, search, selection checkboxes,
numbered pages and a result range. The default page size adapts to the viewport;
users can choose 1–12. Only current-page visible cards request rendering. Each
card controls its own display/combo theme; the keyboard view offers one control
for a matching combo or independent controls for different displays. Page colour
still follows the saved keyboard look. There is no page-wide display toggle.

```sh
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_comparison.cjs
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_comparison_layout.cjs
```

These write captures and reports in `build/review-ui-20261201/`: selection,
independent themes, keyboard textures and input, configuration preservation, and
layouts at 320, 390, 800 and 1440 pixels in the Matcha/EVA palettes.

`check_startup.cjs` opens three independent simulator tabs and completes their
Wasm/offline loads. The loopback server uses a 128-connection backlog after
concurrent requests reproduced connection resets with the default queue. Run it
with the same `FLAN36_PLAYWRIGHT_MODULE` setting. The simulator still renders
inside the browser; this change only affects local static-file delivery.


### Current local catalog and release review (2026-12-13)

The local firmware contains all 30 active designs, including Órbita, Bosque,
Expreso, Abismo, Nutria, Canales, Paraíso, Snake, Rebote, Pong, Callejón,
Viaje en bici, Callejón mexicano and Fractales. Three retired slots remain reserved for compatibility. Browser
URLs keep their historical IDs; `review-catalog.js` maps them to native IDs
0–32 for saved configurations.
Historical study modules remain only for local regression checks; the offline
cache and release candidate exclude their duplicate binaries and thumbnails.
`FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_native_catalog.cjs`
checks the served worker, independent native instances, game input/transport,
themes and pet previews. It saves native 136×160 paired captures and a report in
`build/display-preview/native-catalog`; set `FLAN36_NATIVE_REVIEW_OUT` to retain a
named review. Nutria's first mouth/bite poses appear at 5,500–7,500 ms in that capture.
`FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_native_configuration.cjs`
exercises the actual editor, saved JSON and local compiler with Nutria/Pong and all
11 game actions; it verifies both UF2 downloads and saves the ZIP without flashing.
Vértigo, Entre mareas, Relojería, previous Bongo companions and older otters remain
retired. Bongo Cat's second screen is Pinball.

Pantallas displays all 30 static pairs without pagination. Selecting a design
animates only that pair. Animated comparison is a separate mode, with search and
1–12 items per page. Themes belong to each display/combo. Homepage cards link to
the same configurator; preview URLs do not overwrite saved firmware settings.

Ramiel coordinates ten geometric forms, defensive openings, incoming impacts,
recoil and counterattacks through six differently timed encounters. It reuses
the existing mesh buffer. Pinball adds rollover targets, an unlocked scoop/orbit,
bumper chains, slingshot flashes, a ball trail and attract lights. 3D shows a whole object on each half, with related
views and synchronized motion. Acuario accelerates toward food and during threat
responses; grains disappear on contact. Pines are anchored to the rendered ridge.
Terrestrial light/dark scenes change day/night details as well as contrast.
Sonar contacts appear as the sweep reaches them, then decay.

Nutria retains authored poses and advances through finding/opening/eating
food, diving, underwater swimming, resurfacing and later companionship. A dive
sinks the body and leaves the head standing on its neck among its rings; it
looks, ducks, the back rolls and the tail follows; an outline with bubbles swims
below; rings open where it comes up, the head rises, looks both ways and the
body lies back with the catch. Half of the visitors arrive that way and only
show a head beside her, and half of the time the pup stops with its head out
before climbing on (`start>>8&1`, the same on both halves). Rings are ellipses
broken into arcs that open and shorten: around the floating body, one more
while keys are pressed, and around every standing head (`peek-poses.h`,
286 bytes of necks, pup head, back and tail). The mother who takes the pup is the feeding adult itself: only
the band between her chin and the shell is redrawn (`care-poses.h`), she opens
her forearms as the pup reaches her flank, holds it while both doze and lets it
go the same way. Tail and hind strokes follow the body; food reaches the mouth. Growth takes 2/12/48 hours;
activity can advance habits by at most 25%. Stage previews never change saved
age. Expreso's prominent window crosses generated terrain using an integrated
WPM-dependent clock. Abismo descends continuously through open water.
Eight animal silhouettes, a school of fish, plankton and a whale hunting a
squid pass through the scene. The hunt includes an approach, lunge, grapple,
release and ink.
Canales has a visible pedaling cyclist on its quay. Callejón casts a shopping
street per screen column and scanline; its dark theme is night, where a surface
shows only inside the pool of a lantern, a shop or a lamp. Viaje en bici is
Albert Hofmann's ride home of 19 April 1943: the distance covered is the scene
clock, and how strange the scene looks is that clock's speed, from a calm road
at rest to a ringing sky, a swaying old town and afterimages at full typing
speed. Expreso's range continues over a saddle between motifs. Paraíso replaces the retired
Vértigo with rooted palms, a bay, shore-following waves, sailboat and dolphin
breaches. Bosque adds bank visits, drinking and fishing. Órbita uses legible
probe/dish silhouettes, front/back ring occlusion, a moon, comets and eclipses.
The same C generates native captures and Wasm.

Snake, Rebote and Pong share `games.h`, `game_sync.c` and `game_runtime.c`
across ARM and Wasm. The 1,856-byte runtime fits the existing 1,944-byte union:
808-byte game, bounded event journal, checkpoint buffer and capture queue. No heap.
Two halves run independent C contexts; the worker only delivers their wire records.
Input transitions keep their timestamps and sequence, including short taps.
Immutable offers are committed after transport enqueue, with a generation token
protecting asynchronous ZMK acknowledgements during scene changes.

### Palo

Both `check_ported.py` and the full motion review below require visible
responses for every slot in the firmware enum and live catalog. To regenerate
just this comparison with the current native companions build, run

```sh
python3 -B tools/display_preview/motion_review.py --actions-only
python3 -B tools/display_preview/test_motion_review.py
```

Open `build/display-preview/movimiento/palo.html` offline. The table links
each slot to its expected effect, paired or mixed recordings and changed
frame counts for each half. The mixed view uses the next slot in review
order on the right, wrapping at the end. Each design appears on both sides.
Select the first press to compare zero with one, or the second to compare
one with two. Independent workers replay the same clock, at 8 fps with no
typing. The only different input is the press at 1 s or 1.75 s. Changes
before the press, in the header or on the playing field fail the check.
Each half must change visibly. Compare the recordings to judge the artwork.

Use the adjacent `palo.json` from the current run. Only `status=passed`
with matching native hashes and timestamp qualifies. A failed run preserves
the previous dated HTML and reports the failure in JSON. The negative tests
exercise missing slots, duplicates, swapped neighbors, a missing comparison
and a suppressed second press on the right. Two more reject a reordered
timeline and a shortened Rebote with no change in total frames.
The 528 checks cover both
presses, hands, contrasts and layouts across 33 slots, including three
legacy slots. The separate C tests above measure variety.

### Motion review

For a lossless local motion review, build and check the companions references
above before capturing. To compare two revisions, save the old pair before
rebuilding. The December 15 full-pass baseline is `e8ad6d9`. In the staged prior
display-preview directory retain `companions-left/preview` and
`companions-right/preview` with their relative names. Run from the current
checkout after rebuilding both sides.

```sh
python3 -B tools/display_preview/motion_review.py --previous "$PRIOR"
```

For the subsequent cloud correction, use the same procedure with both
prior workers from `8ecdb85` and keep the earlier review intact.

```sh
python3 -B tools/display_preview/motion_review.py --previous "$PRIOR" --out build/display-preview/movimiento/continuidad
```

Open `continuidad/revision.html` inside the motion folder. Select **Conejito**,
**Mismo diseño**, then **Salida de la nube**. Frame 237 pauses at 29.625 s.
Step through the left edge. The old cloud vanishes in one step. The new one
leaves 15, 14, 12, 9, 7, 5, 3, 1 and 0 pixels as it moves across the edge.
Check that both versions in `continuidad/motion.json` contain all 66 tracks.

For the end-to-end review with `1e7eefa` as the baseline, use the two
native previews saved from that commit as `$PRIOR`. After building the
current candidates and the current native previews, run

```sh
python3 -B tools/display_preview/motion_review.py --previous "$PRIOR" --out build/display-preview/movimiento/integral
```

Open `integral/revision.html` offline. **Recorrer las 66** plays from the
first frame through the end of the last track, alternating paired and mixed
layouts. The player pauses when the tab is hidden and slows down on a late
redraw to keep each frame visible. **Repetir esta** loops one track.
Pause with Space and step with ← and → outside the menus. On Balanza,
**Primeras teclas** shows frame 143 at 17.875 s. Compare the beam and the
two labels on both sides while stepping through the first change of hands.
At 49 s, 400 grains against 394 should read 50.4% and 49.6%. Check the
slight tilt and the complete labels. The right share is the complement of
the rounded left share. At full load the label stays at 100%.
At 17.375 s in MAGI / Balanza the small scale on the right must show
100% on the left pan and 0.0% on the right. `test_ported.c` checks 48
arrangements on the real bitmap, including mirrored placement and both tones.
In paired Sonar the trace at columns 67 and 68 should never jump more
than one row. Check the scale at the first frame. In paired Topografía,
follow the lower contours from 9 to 13 s. `test_seam.c` checks 512 Sonar
joins with a 1.5 s local phase offset, plus 544 double frames of contours.
Neither instrument sends new split messages.

In Ramiel, watch the crystal separate from the antenna at 39–42 s.
`test_solid.c` compares 1,280 poses against opposite backgrounds and
checks the opening and rotation every millisecond through 60 encounters.
At scene times 55,388 ms, 443,965 ms and 570,105 ms the pose must fold
through the same octahedron and keep its full equator during the turn.

In Bosque / Expreso, follow the pole over the snow and across the moon
from 0.25 s. In Expreso / Abismo, watch the trees behind the cup at 9–12 s
and the sun behind the ridge at 39–42 s. `test_barrio.c` checks the
shaft and crossarms across 1,404 windows, including 936 views with a cup,
in both polarities. It checks the ridge above and to both sides of the
disk, including the steep edge at 41.125 s in the mixed recording.
In Canales / Paraíso the cloud covers the sun at
42–47 s. The test follows three clouds across 108 positions and checks
the clock tower through 180 steps. In Viaje en bici / Callejón mexicano,
watch the spires slide under the rotating rays at 0–3 s. The test checks
1,856 day views for room above the tips, including a two-pixel allowance
for the movement of the town at full speed.

In paired Luna at 27–28.5 s and mixed Luna at 43.875–44.875 s, follow
the wings in front of the crescent and sun. Check the butterfly behind
Conejito's ear at 18–19 s and the dragonfly above Ninja Frog at 29.5 s.
`test_seam.c` checks 4,838 visitor positions and the silhouettes of all
three pets. Follow the sparks across Plasma at 60.625–61.375 s.
`test_surprise.c` checks all three flight heights on a solid background.

In Acuario, follow the crab past the coral and anemone at 0–2 and
10–15 s. Look for water between the kelp and the seahorse at 6–8 s
and between the shark and small fish at 45.375–45.875 s. The puffer
passes the shark in the mixed view at 38–39 s. `test_food.c` checks the
sand, rooted plants, crab, seahorse, star, clam and shark. Its feeding
scenarios start a portion at 0 and 11,200 ms. Follow the third grain
from the bottom to the mouth with the layer locked on the left and
four modifiers shown on the right. The grab must clear the indicators.
The test follows 12,448 grain positions. The crumbs keep their outlines
as they fall and the legs pass in front of the uneaten ones.
In Canales and Paraíso, follow both schools of fish across the reflections
at 49 and 56–57 s. `test_barrio.c` compares the fins and tails on
clear and solid backgrounds along all 48 routes for each coast.

Use `integral/motion.json` for the trajectory statistics. Each version
must have the same 66 combinations in order, covering 36,384 pairs.
Keep a visual observation for every track, including the waiting frames,
the two typing speeds, the first press, repeated presses and the return
to idle. If a defect needs a change, regenerate the recording and review
the entire set again. A counter or matching digest cannot certify the artwork.
The companion `integral/palo.html` isolates the command at constant input.

To inspect rapid taps, step through 55.000–58.750 s. Check the tether and
both gate openings in the three pet scenes, the piñata and the ball in
Callejón mexicano, the two formations under the bridge and the lower arcade
strip. `test_surprise.c` compares the previous image projected at the same
instant with the new one, including the portal where appropriate. It covers
nine tap intervals or pairs of intervals across 27 overlays. The pet tests
use 25 tap times at 125 ms intervals up to 3,125 ms. They compare the
handoff from the gates to the relay in 1,200 poses. They also check
46,336 rabbit poses for overlap with the ears and compare the return at
the exact instant of 7,392 catches, across all six routes and clock wrap.
In Luna with Conejito, follow the first axolotl at 57.375 and 57.750 s.
Check its exit at 59.125 s and the departing saucer at 64.375 s. In Ramiel
with Plasma the bottom of the disc should remain round past 63 s.
The tests compare 4,536 assist frames at identical timestamps, 4,032
landings over solid ink, 3,072 poses over the bottom strip and 2,640
mixed frames at the lower edge of the game and pinball tables.
In Callejón mexicano read COPIAS at 3 s, CHURROS at 10 s and TACOS at
18 s. Between a distant pattern and the full-size lettering, use native
3 × 5 letters. Check all nine names and their margins in 424 views in
`test_barrio.c`. In Callejón mexicano / Snake, follow the birds at 22–24 s,
the pole and lamp at 24.75–25.625 s, and the coast at 33–35 and 54–56 s.
The wire clears the striped sun, the wings have a one-pixel margin, and
the streaks of speed stay below the birds. The test compares the sky
with the isolated foreground in 17,434 positions across both themes.
In the paired otter family, check the third return at
51 s. `test_food.c` isolates the fur in the two themes and checks for water
between the faces in 828 poses along all three paths. In the two full-body
archive designs, check the outer edges at 21.625–24 s. Only the solo camera
pulls back to fit the turn. The portrait keeps its close crop. The same test
draws off-screen strips for 2,576 views in each tone and checks that the
pup stays separate from the returning tail in 600 views.
In the archival otter portrait the school passes behind the whiskers at
45.5 s. Compare the outline against the animal alone in 192 poses
across both polarities in `test_food.c`.
For Luna and Ninja Frog, follow the empty panel's arrow at 0, 19.375
and 27.5 s. It stays below the horizon and above the ground. In Acuario
beside Ojos, the school passes above the blue fish at 27.875–29.125 s.
`test_food.c` checks the outline of the hunter and the lowest fry in
112 poses, with a separate comparison against the blue fish alone.
For Ciudad, watch the beam in front of the moon and sun at 19.5–23.5 s
and the right edge at 26 s in paired mode. `test_ported.c` checks
144 poses for both tones along the rays above the rising cow.
In paired Ciudad, follow the avenue under the elevated railway. Its
inner pillars belong on the sidewalks and the central lane stays open.
Check the daylight spire against the cloud at 9–12 s and a gull passing
in front of the sun at 33–35 s. On the right next to Plasma, check the
airship at 66–68 s. `city_layer_checks` continues past the recording,
through the propeller and tail, and follows the four fish emerging
from the portal. It covers 1,760 airship poses and 814 whole fish.
Check the 3D wireframe against its shadow at 9.5–16 s next to Órbita.
`test_solid.c` checks 147,456 combinations of elapsed phase and spin.
Rows 108 and 132 stay clear above and below the pedestal. The torus
rocks through a projected height range of at least 16 pixels on each side.
In Órbita next to Fractales, watch the moon clear the receiver at
10.25 and 33.5 s, with row 91 free above the feed across 1,136 poses.
The satellite passes behind the globe and the comet in front.
In Abismo, check the eel behind the comb jelly at 11–13 s and the
oarfish at 34–35 s. The extra swimmers and snow stay one pixel clear
of the foreground for two 41-second chase periods in all three views.
In Canales, watch the full hull pass behind both pillars at 6, 26 and
39 s. Check the rider's head against the hull. The regression covers
all eight crossings, checking pier edges through row 129.
The balloon passes behind the clock around 32 s and in front of the
crescent around 35.5 s. Check its basket against the roof at x=113.
The day and night tests cover 652 views in 80 ms steps.
In Callejón mexicano, follow a lamp across the arcade at 19–20 s.
The same test checks the stem and glass against a solid wall in
1,730 projections. The railway signal has its own drawing path.
In Paraíso, watch the bow emerge from behind the palm at 13 s and
the mast pass in front of the cliff at 29–36 s. The coastline test checks
112,800 stationary palm pixels and the complete mast in 400 poses.
Ojos, 3D and Fractales change the scene directly. These effects reuse the
split clock and existing packet, with no additional animation timer.

Omit `--previous "$PRIOR"` for the current renderer alone.
Open `build/display-preview/movimiento/revision.html` offline. Check a joined
view and a mixed view with single stepping at the same time in both versions.
`motion.json` records 33 paired and 33 mixed sequences per build. At 125 ms intervals,
65 tracks contain 544 frame pairs each. The paired Rebote track runs
for 1,024 frame pairs to cover the return of the wall. Select Rebote,
Mismo diseño and Último ladrillo to jump to 116.25 seconds. The LCD body comparison covers rows
28–143. `held` includes deliberate holds. `repeat` gives the length and the two
zero-based starts of a repeated passage containing movement. `blocks` gives
distinct body counts in consecutive 128-frame windows and any partial final window.
The first three windows have no typing, 60 WPM and 150 WPM. The next 20 s
exercise single actions and timed exchanges. Replaying the same keys and
timestamps deliberately produces the same shared visitors. The native capture
keeps both panels awake. It does not model radio latency or physical refresh.

Snake uses arrows. Rebote has one paddle across both panels, controlled by
A/D or ←/→. Paired Pong uses W/S versus ↑/↓. Enter starts, Space pauses and R
restarts. Before play, the heading and Enter prompt stay above the court.
In the Snake demo, all four sides take detours. After each bite the
tail waits one step and a small mark travels through the extra segment.
The movement test checks 20,000 steps and tracks the ninth segment
at 128 meals across both widths and backgrounds.
The demonstration follows the shared wall clock at 8 fps (4 while the hands
rest) without changing the board or sending packets. A pause
or a finished game stays still. Firmware actions are assignable under **Juegos de pantalla**; the OPAQUE
GLOBAL behavior does not send HID keys. Duplicate bindings use reference counts.
A 64-event capture queue fails explicitly and pauses on overflow. Solo-right held
controls are reconciled every 250 ms while pressed and twice on release; a missing
reconciliation expires safely. No recurring held-state traffic runs at rest.
Sleep, critical power and lost combo link suspend play without charging dormant
time. ZMK idle alone leaves a live game running. Paused games complete one bounded
state transfer, then stop scheduling animation. No existing keymap is replaced.

On a fresh start both halves can use the identical opening board while the
first copy travels. After an interrupted game, **SIN ENLACE** and **ENLAZANDO**
distinguish link recovery from a user pause. When the link returns during
play, the central schedules a shared restart 880–2,184 ms ahead, according
to the size of the board. That interval allows for a second copy in case
a fragment goes missing. The replica starts its silence timer at the scheduled
restart only after restoring a valid board. This adds no periodic idle traffic.
Those times describe the game clock. Radio delivery on hardware is unmeasured.

On ARM, the panorama context uses 448 bytes including motion clocks and
street lights. Nutria uses a 168-byte context, authored poses and event
deadlines. Drawing leaves its canonical state unchanged. Each habitat input
uses nine bytes. Checkpoints use 72 bytes for panoramas or 90 for Nutria
including framing and CRC. One central supplies admitted
inputs, growth stage and recovery checkpoints. No scene framebuffer is transmitted.
Hardware growth saves a versioned 9-byte record after rest, every five active
minutes and on low power. Browser growth remains separate; stage previews do not
change natural progress. Off-state hardware time is not invented without an RTC.

```sh
python3 design/proposals/panoramas-20261130/build.py
python3 design/proposals/panoramas-20261130/check_native.py
# Run after check_ported.py, which also writes diagnostic thumbnails:
python3 tools/display_preview/build_thumbnails.py
node tools/display_preview/build_live.mjs --committed-model
python3 tools/display_preview/build_site.py --base-ref HEAD
python3 tools/display_preview/build_browser_site.py --base-ref HEAD
python3 tools/display_preview/start_local.py
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node design/proposals/panoramas-20261130/check.cjs
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node design/proposals/panoramas-20261130/check_browser.cjs
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_editor_layout.cjs
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_runtime_cycle.cjs
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_configured_build.cjs
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright node tools/display_preview/check_games.cjs
python3 tools/display_preview/check_scene_units.py
python3 design/proposals/review-20261130/motion.py 40 --study --games --step-ms 50 --end 10000 --name arkanoid
python3 design/proposals/review-20261130/motion.py 27 --games --step-ms 50 --end 14000 --name rebote-played
python3 design/proposals/review-20261130/motion.py 23 --care --step-ms 50 --end 18000 --name otter-care
python3 design/proposals/review-20261130/motion.py 23 --dive --step-ms 50 --end 12000 --name otter-dive-head
python3 design/proposals/review-20261130/motion.py 23 --family --step-ms 50 --end 30000 --name otter-care-mirrored
python3 design/proposals/review-20261130/motion.py 36 --study --end 65000 --name canals
python3 design/proposals/review-20261130/motion.py 38 --study --end 65000 --name paradise
python3 design/proposals/review-20261130/motion.py 17 --study --dive --step-ms 50 --end 24000 --name otter-dive
```

`check_scene_units.py` covers pure cores, full two-display rendering, delayed
acknowledgements, loss/recovery, sleep, input capture and growth. Native/Wasm fixtures
bind the exact sources, compiled LVGL configuration and ARM output hashes. Every
active browser pair uses two independent 256 KiB firmware instances. There is no
per-frame allocation. `thumbnails.json` binds previews to that same native build.
Native raster dimensions are exactly 68 × 160 per panel, with two colors.

The 2026-12-16 reference ARM build links 30 designs at 538,468/491,008 bytes
flash and 65,872/49,004 bytes RAM, left/right. Both host checks and the local
compiler use the 228,744-byte display allowance in `check_ported.py`, based on
the measured right delta of 228,468 bytes over stock plus 276 bytes.
Linked RAM stays 11,152/11,184 bytes below stock. Configured game bindings add
a bounded optional driver/queue, checked in their own build. The largest
estimated renderer call chain uses 1,620 bytes on both halves through the Abyss hunt.
The street light list uses the existing scene union on each display. The
skyline and storefront routines have separate stack frames on ARM.
This excludes callers, interrupts and library internals. Physical current, radio, keyboard and LCD behavior remain unverified.
Deep sleep is enabled and suspends the animation timer.
The boot treatment is a setting (`"boot": "seal"`, `"flash"` or `"meet"`; left
out, none) that both halves are built with as `CONFIG_FLAN_DISPLAY_BOOT`. The
Flan mark has a display from its first frame until that half knows how its keys
travel (USB or its profile's computer on the left, the left half on the right)
and for 0.9 s at most; a half that is ready on its first frame never shows it,
so it imposes no minimum startup delay. The renderer runs underneath from the
first frame: the treatment is drawn over the scratch frame the step has finished
with (`view.c`), so the links, the pet and the games see no difference. Built
with Nutria on both halves it adds 548 bytes of flash per half (564 on the left
with the meeting) and 8/16 bytes of RAM, left/right; the configured build is
allowed 768 more bytes of flash for it (`verify_configuration.py`). How long a
real half takes to be ready, and so how much of the treatment is seen, has not
been measured on a keyboard.

Claude's completed earlier reviews remain evidence for their exact versions.
The latest joint review is blocked by an IN_DOUBT provider-dispatch reservation;
no bypass or unsupported journal change was made. Native checks and Codex's
visual review do not stand in for that review or Eduardo's artistic acceptance.
See the [active review plan](../../design/proposals/review-20261130/PLAN.md).

`prepare_release.py` assembles a source-bound static-site candidate under ignored
`build/release-site` and checks references and firmware attestations. Use an empty
destination. It does not publish or promote the new UF2s; public downloads remain
unchanged. The public browser can simulate and export configuration, while UF2
compilation/install still needs the local companion.

### Historical candidate: portion recovery (2026-12-01)

The following measurements and art descriptions precede the sand/interaction revision above.

The display thread publishes an eight-byte aquarium portion snapshot atomically;
the system work queue sends it on change and at most every four seconds while
that portion is alive. Expired snapshots cannot resurrect food after changing
design. The resting queue waits for a positive deadline instead of rescheduling
itself continuously. Native tests cover twenty coalescing gaps from 200 to
4,000 ms, exact food frames, expiry, design changes and idle deadlines. This does
not establish physical BLE behavior or recovery of every fauna-admission event.

The restored balance keeps its bar and blocks, continuous contact and readable
100% values; a tie has no misleading hand badge. Retained procedural otters have
completed cracking strokes, trailing bubbles, full departure ripples, bounded
key counts, attached arms and aligned blinks. The portrait camera leaves room
for its face. These older otters remain unapproved art; the new bitmap
perspectives are separate proposals.


Final local ARM measurement after the joint review: 344,780 bytes flash and
64,880 bytes RAM on the left; 299,824 and 48,068 on the right. The fixed
37,700-byte display flash allowance has 416 bytes left on the right. New studies
remain outside those images. No heap allocations were added to steady animation;
physical energy use is unmeasured.

### Sand and aquarium revision (2026-12-02)

Balanza holds eight bounded batches, commits three grains per key only after their
900 ms flight, caps each mass at 400, and drains one grain per 1.5 s. Pans stay
horizontal as the beam tilts. Standby finishes/drains the pile at 1 fps, then
stops; the low-cell guard still stops animation. The scene union absorbs the
state, with no linked-RAM increase. Aquarium encounters use smooth local
avoidance, threat-triggered inflation/escape and contact-based crab feeding;
authored facing is preserved. Existing portion recovery remains intact.

Local ARM: left flash/RAM 346,764/64,880 bytes, right 301,852/48,068; no-display
170,300/32,452. The feature adds 1,984/2,028 flash bytes relative to f764567 and
zero RAM. The explicit allowance is 39,728 bytes over stock, retaining 416 bytes
headroom. Stack call-chain estimate is 1,016 bytes on either display build; this
is static analysis, not on-device stack/energy measurement.

Bounded Bongo motion check (continuous 80 ms typing, no live-object replacement):

```sh
clang -std=c11 -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=all \
  -Ifirmware/display design/proposals/panoramas-20261130/test_companions.c \
  firmware/display/{drawing,assets}.c -o build/display-preview/test-companions
build/display-preview/test-companions
```

The follow-up visual correction replaces Pinball's wire-only components with solid
bumper caps, rubber slingshots, thicker flippers and a 5-pixel ball. It retains the
existing collision state and per-hand controls. Paraíso uses an asymmetric bay
and curved palm fronds; its boat stays on the water. Órbita keeps the complete
planet/ring in the right panel and the small satellite behind it, above the dish.
Nutria uses registered whole poses: both forepaws bring food to the muzzle, the
bite shrinks, and the empty shell remains. Swimming preserves a readable face;
complete mother/pup poses replace overlaid limbs and floating food.
The three games have larger shapes and shared combo HUDs; Rebote has one paddle.
Final native sequences are `pinball-final`, `paradise-final`, `orbit-final`,
`otter-feeding-final`, `snake-final`, `arkanoid-final` and `pong-final` under
`build/art-review-20261130/`; each manifest has its regeneration command.
These are visual revisions for review, not claims of artistic acceptance.
