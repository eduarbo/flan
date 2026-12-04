# Firmware

Flan uses **ZMK v0.3.0**, pinned to `edf5c0814fd3ea202e43aad2d68fd32e882a518c`, on genuine **nice!nano v2** controllers with the standard UF2 bootloader. These files have been compiled and checked against the electrical matrix.

| Download | Role | Display |
|---|---|---|
| [Left UF2](../firmware/uf2/flan36-left.uf2) | Central: connects to the computer | nice!view |
| [Right UF2](../firmware/uf2/flan36-right.uf2) | Peripheral: connects to the left half | nice!view |
| [Right UF2 without display](../firmware/uf2/flan36-right-no-display.uf2) | Peripheral, optional single-screen build | None |

Use one right-hand file. Both right variants use the same PCB pinout. USB on the right supports charging and bootloader access; the left half provides the keyboard's USB connection to the computer.

## Keymap

The published [editable keymap](../firmware/config/flan36.keymap), **Flan clásico**, has four layers. The physical order is left-to-right across the complete keyboard, including the six thumb keys. F and J correspond to the homing caps in the CAD.

- **Base:** QWERTY; left thumbs Ctrl/Esc, Numbers, Shift/Space; right thumbs Shift/Enter, Symbols, GUI/Backspace. Slash-separated keys tap the second function and hold the first.
- **Numbers:** digits, navigation, F1–F10.
- **Symbols:** punctuation, Alt/Delete, F11/F12 and volume.
- **Settings:** hold Symbols, then the Numbers thumb. Top row selects Bluetooth profiles 1–5, clears the active profile, selects BLE or USB, enters bootloader, or resets.

Sleep starts after 15 minutes; idle begins after 30 seconds. The scan matrix uses interrupts and supports waking by keypress. RGB, backlight and USB logging are disabled. Each display uses ZMK's official nice!view driver and status widget. The right display reports its local peripheral status; the left is not configured to proxy the right battery level.

The local configurator also provides **Eduardo** (the shared C port of the QMK
userspace, macOS first with Winux) and **Colemak-DH · capas Flan**. Its interactive
map shows all positions and active layers. See [layouts and gestures](keymaps.md)
for source fidelity, host bindings and the incremental customization boundary.
These profiles have locally verified UF2s; published downloads are unchanged.

## Wiring contract

| Function | Pro Micro labels | nRF52840 pins |
|---|---|---|
| Left rows 0–3 | D2, D3, D4, D5 | P0.17, P0.20, P0.22, P0.24 |
| Right rows 0–3 | D21, D20, D19, D18 | P0.31, P0.29, P0.02, P1.15 |
| Left column 0 / right column 0 | D6 / D15 | P1.00 / P1.13 |
| Both columns 1–5 | D7, D8, D9, D10, D16 | P0.11, P1.04, P1.06, P0.09, P0.10 |
| Display MOSI / SCK / CS | D1 / D0 / D14 | P0.06 / P0.08 / P1.11 |

The matrix has 18 populated positions per half. Electrical column 0 holds one thumb; it is not a sixth physical finger column. Diode cathodes connect to rows (`col2row`). The halves use different MCU pins to route around the battery opening without changing the case. The right transform reverses the visual key order. The [per-half pin map](../design/pinmap.json) is checked against both compiled firmware and PCB pads.

Flan36 defines its own `nice_view_spi`; **do not add `nice_view_adapter`**, whose default pins conflict with this matrix. Display CS is active high. UART and competing I²C/SPI controllers are disabled. The standard nice!nano bootloader configures the two NFC-capable pins used by columns 4/5 as GPIO; a clone or different bootloader must establish that independently.

## Family variants

Each [Flan variant](variants.md) has its own ZMK shield, generated from `design/variants.json` by `tools/build_variant_firmware.py`, with Flan36's pins, display and settings. The outer pinky column uses matrix column 0, which is already wired for thumb K30. The number row is matrix row 4 on the pin recorded for each variant in `design/pinmap.json`.

| Variant | Left | Right | Right without display | Added keys on the base layer |
|---|---|---|---|---|
| **Flan42** | [UF2](../firmware/uf2/flan42-left.uf2) | [UF2](../firmware/uf2/flan42-right.uf2) | [UF2](../firmware/uf2/flan42-right-no-display.uf2) | Tab, Ctrl, Shift on the left; Backspace, ', Esc on the right |
| **Flan46** | [UF2](../firmware/uf2/flan46-left.uf2) | [UF2](../firmware/uf2/flan46-right.uf2) | [UF2](../firmware/uf2/flan46-right-no-display.uf2) | 1–0 on the number row |
| **Flan54** | [UF2](../firmware/uf2/flan54-left.uf2) | [UF2](../firmware/uf2/flan54-right.uf2) | [UF2](../firmware/uf2/flan54-right-no-display.uf2) | Flan42's outer column plus ` 1–0 - on the number row |

Each keymap is Flan36's with the added keys filled in: [Flan42](../firmware/config/flan42.keymap), [Flan46](../firmware/config/flan46.keymap), [Flan54](../firmware/config/flan54.keymap). On Numbers the number row carries F1–F10, with F11 and F12 on Flan54's outer keys; the outer column is transparent on Numbers and Symbols, and every added key is unused on Settings. The number row is matrix row 4 on D15 (left) and D6 (right), the pins its PCBs route. Receipts: [Flan42](../validation/flan42-firmware.json), [Flan46](../validation/flan46-firmware.json), [Flan54](../validation/flan54-firmware.json). Flash a variant's files only onto that variant's PCBs.

For a personal variant, follow [Build personal firmware](#build-personal-firmware). Maintainers can regenerate and check a variant using the official environment below:

```sh
python3 tools/build_variant_firmware.py
sh tools/build_firmware.sh flan42-left flan42-right flan42-right-no-display      # likewise flan46-*, flan54-*
python3 tools/check_firmware.py --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr" --keyboard flan42 --publish
```

## Build personal firmware

To change a keymap or compile for your own boards, use ZMK's normal `west build` with an Arm bare-metal toolchain. This path writes your UF2 files under `build/personal/`. The published binaries, their build records and the maintainer check remain separate.

### Prepare a new workspace

Start at the root of a Flan checkout. Install Git, Python 3.12, CMake, and the [Arm GNU Toolchain for your host](https://developer.arm.com/tools-and-software/gnu-toolchain) targeting `arm-none-eabi`. Add its `bin` directory to `PATH`. Arm GNU Toolchain 15.3.Rel2 was tested on Apple Silicon. Use an empty destination for the ZMK workspace. The commands use a POSIX shell.

```sh
export FLAN36_REPO="$PWD"
export FLAN36_ZMK_WORKSPACE="$(dirname "$PWD")/flan-zmk-workspace"
python3.12 -m venv "$FLAN36_REPO/build/west-env"
. "$FLAN36_REPO/build/west-env/bin/activate"
python -m pip install west==1.5.0 ninja
git init "$FLAN36_ZMK_WORKSPACE"
git -C "$FLAN36_ZMK_WORKSPACE" remote add origin https://github.com/zmkfirmware/zmk.git
git -C "$FLAN36_ZMK_WORKSPACE" fetch --depth=1 origin edf5c0814fd3ea202e43aad2d68fd32e882a518c
git -C "$FLAN36_ZMK_WORKSPACE" checkout --detach FETCH_HEAD
west init -l "$FLAN36_ZMK_WORKSPACE/app"
cd "$FLAN36_ZMK_WORKSPACE"
west config --local manifest.file "$FLAN36_REPO/firmware/west-frozen.yml"
west manifest --validate
west update --narrow
python -m pip install -r zephyr/scripts/requirements-base.txt
```

If you already have a local cache of these same repositories, `west update --narrow --path-cache /absolute/path/to/cache` reuses Git objects during initialization. West checks out the revisions in the frozen manifest.

### Compile both halves

From the ZMK workspace, with the environment above active, set `size` to `flan36`, `flan42`, `flan46` or `flan54`. Each board uses its own shield. For a right half without a display, build the third file.

```sh
size=flan36
export ZEPHYR_TOOLCHAIN_VARIANT=cross-compile
export CROSS_COMPILE="$(dirname "$(command -v arm-none-eabi-gcc)")/arm-none-eabi-"
export ZEPHYR_BASE="$FLAN36_ZMK_WORKSPACE/zephyr"
out="$FLAN36_REPO/build/personal"
config="$FLAN36_REPO/firmware/config"
west build -p always -s app -b nice_nano_v2 -d "$out/$size-left" -- \
  "-DSHIELD=${size}_left nice_view" "-DZMK_CONFIG=$config"
west build -p always -s app -b nice_nano_v2 -d "$out/$size-right" -- \
  "-DSHIELD=${size}_right nice_view" "-DZMK_CONFIG=$config"
west build -p always -s app -b nice_nano_v2 -d "$out/$size-right-no-display" -- \
  "-DSHIELD=${size}_right" "-DZMK_CONFIG=$config" "-DEXTRA_CONF_FILE=$config/no-display.conf"
ls "$out"/"$size"-*/zephyr/zmk.uf2
```

Each UF2 belongs to the board size and half in its directory name. The [notices for redistribution](../firmware/NOTICE.md) identify ZMK, Zephyr and the other included software.

## Reproduce the official build

The checked-in UF2 files use GCC ARM 15.2.0 on macOS with compiler SHA-256 `7528680ad6078c1d2dd67a414fca656e5d78e56e7bc31f422a849bb15a7db04a`. To run the maintainer checks with that compiler, use the pinned workspace above and put that toolchain on PATH:

```sh
cd "$FLAN36_REPO"
export CROSS_COMPILE="$(dirname "$(command -v arm-none-eabi-gcc)")/arm-none-eabi-"
sh tools/build_firmware.sh
python3 tools/check_firmware.py --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr"
```

The maintainer checker writes a new candidate record under `validation/` even when run without `--publish`. Run it in a clean release checkout and review the record. Add `--publish` only when replacing the official binaries. The personal workflow above writes only to `build/personal/`.

The script expects the pinned ZMK checkout at `app/` and Zephyr at `zephyr/`, both clean. All active dependencies must match the pinned list and be clean. This version uses target `nice_nano_v2`; newer ZMK targets differ. The checker reads the actual compiled devicetrees, all 36 mappings, GPIO assignments, roles, sleep settings and every UF2 block. Before and after each build, the script records and compares sources, dependencies and compiler inputs. The checker requires that build-time attestation and verifies every output hash before copying any file. It records [source and binary hashes](../validation/revI-firmware.json).

`python3 tools/test_firmware_binding.py --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr"` checks, in an isolated copy, that a changed key binding or altered binary is rejected without changing published files. Build products in `build/firmware-*` regenerate with these commands. [Dependency notices](../firmware/NOTICE.md).

## Preview the displays on a Mac

The [host preview](../tools/display_preview/README.md) compiles the same nice!view
widgets and LVGL with each half's compiled configuration. It generates portrait
PNGs for USB, Bluetooth, profiles, layers and battery states, plus an offline
gallery suitable for reviewing design changes. A local live simulator adds state
controls, animated key presses and scenarios from the current keymap; it shows
the native framebuffers as a single pair or a paginated comparison. The keyboard map accepts real key input and scripted scenarios; the display rasterization uses the original C code. It runs
in the browser through WebAssembly; the local site mounts it at `/configure/`.
Both the catalog and original widgets use the same C, pinned LVGL and compiled
configuration as the native reference. A static package can reload and run
offline after its simulator assets are cached. No rendering API is required.

The [shared-C catalog](../tools/display_preview/README.md#current-local-catalog-and-release-review-2026-12-02)
contains 26 active designs in one configurator, all linked into the local firmware.
Three legacy IDs remain reserved, so the native catalog has 29 slots.
**Configurar** and **Comparar pantallas** are exclusive modes. Pantallas shows
all 26 static pairs without pagination; only the selected pair animates.
Animated comparison pages 1–12 designs to bound rendering work.
`/configure/demo.html` redirects to `/configure/`. Each display/combo has its own
light/dark control. Relojería, Mini Piano, Entre mareas, Vértigo, the older otters
and Bongo's earlier companions are retired; Bongo Cat pairs with Pinball.
The homepage links native static pairs to the same configurator.

Órbita, Bosque, Expreso, Abismo, Nutria, Canales, Paraíso, Callejón and Viaje en
bici use portable contexts in `firmware/display/panoramas.c` and `otter_native.c`.
Both halves run independent contexts. Timestamped inputs and versioned checkpoints
synchronize the pair;
no framebuffer crosses the split. Missing messages freeze the replica until a
valid checkpoint, rather than allowing its world to diverge.
Nutria eats with both forepaws, dives head-first and later gains companionship.
Its powered time and activity persist in hardware settings; a powered-off keyboard
has no elapsed-time clock. The browser keeps its own progress separately. Stage
previews do not advance either saved age.

Snake uses arrows. Rebote has one continuous paddle, controlled with A/D or
←/→ across both panels; Pong uses W/S versus ↑/↓. Enter starts, Space pauses,
and R restarts in the focused browser controls. In the key editor, **Juegos de
pantalla** assigns equivalent firmware actions without sending HID keys to the
computer. Existing layouts are not overwritten. Combo games have one authority
and two independent models; a single right display runs its own game. The runtime
uses 1,840 bytes inside the existing 1,944-byte drawing workspace and no heap.
Deep sleep and low battery suspend it; ordinary idle does not stop a live game.

The embedded catalog builds into `build/firmware-companions-*` and uses the same
LVGL version/configuration on the Mac and in Wasm. Balanza emits sand from each
hand's activity, adds weight at landing and drains slowly through standby. Acuario
has proximity-based avoidance, fast pursuit/escape and contact-based feeding.
Ramiel coordinates ten geometric forms with incoming hits, defense and varied counterattacks; 3D keeps a whole coordinated object on each
half. Pines use the same ground profile as their terrain. Earthly night scenes
change to daytime in light mode; space and deep water retain their environment. Fixed buffers
and integer math keep linked RAM below the stock widgets: 65,864/48,996 bytes
left/right. Current flash is 426,024/378,384 bytes, within the 811,008-byte
application partition. The static renderer stack estimate is 1,440 bytes per half; it excludes ZMK
callers, interrupts and library internals and is not a hardware high-water mark.
The downloads above use the original widgets.
See [the browser build and parity checks](../tools/display_preview/README.md#browser-webassembly-simulator)
for the pinned toolchain, resource limits and static/offline workflow.

The catalog also shows held Ctrl/Shift/Alt/GUI (`C S A G`) on the
central display. In the browser, focus **Probar teclas**: hold `1` for Numbers,
`2` for Symbols, or `2` then `1` for Settings. Letters use those physical key
positions; ordinary modifier keys and the thumb tap/hold bindings work without
keeping typed text. The scenario loops. Eco begins after 8 seconds without keys and preserves elapsed scene time.
After the 30-second activity timeout, ambient scenes continue at 4 fps (Ramiel
and Acuario at 8 fps); Vida advances every 2 seconds. Pets settle into idle poses,
Pinball finishes the ball and uses attract lights, and sand finishes falling.
The separate ZMK deep-sleep event stops the display timer after the configured
sleep timeout; critically low battery stops animation too. Idle is not deep sleep.
Longer animation uses more battery.

### Generate a configured pair locally

The local Firmware page (`/configure/`) keeps the working configuration and named copies: layout,
per-layer key edits, tapping/repeat/idle/sleep times, Bluetooth name and, for each display, its
design and light or dark theme. It imports/exports a versioned JSON configuration and compiles
the selected keymap, design and theme for each half. Simulation values are not stored
as firmware configuration. Its `configured` profile uses the same pinned builder
and checker, with generated keymaps and per-half Kconfig overlays in ignored
`build/firmware-configurations/<id>/`; the external workspace stays clean.

Downloads become available after checking compiled selection, matrix/pins/roles,
UF2 integrity, native pixel correspondence, flash/RAM and rest policy. Each ZIP
includes both UF2s, the configuration and a verification receipt. A changed
selection hides stale links; modified artifacts are rejected. Published files
and receipts remain unchanged, and `configured --publish` is prohibited.
See [the local generation workflow](../tools/display_preview/README.md#saved-configurations-and-local-uf2-generation)
for commands, build environment and acceptance checks.

The [guided installer](configurator.md) detects mounted genuine nice!nano
bootloaders on this Mac and copies only the verified UF2 for the confirmed half,
left first, then right. It checks the target and file again before writing,
records a copy receipt, and never retries an interrupted write automatically.

### Build from the configurator on your Mac

The simulator runs in the browser with no render server. Building UF2s needs the
local ZMK environment: on the public site you configure and export.

1. Prepare the [firmware workspace and toolchain](#prepare-a-new-workspace).
2. In this checkout, open `Iniciar Flan.command`. The [local service](../tools/display_preview/README.md)
   checks its dependencies before building and leaves the external workspace clean.
3. Import your exported configuration in `/configure/`, review the keys and both
   displays and open **Install**. Press **Build the UF2s** and wait for its check.
4. Follow the page to enter the bootloader and install **one half at a time**.
   Check the NICENANO drive and the side before writing. The first installation
   needs the physical reset if the current firmware has no Boot shortcut.
5. After installing both halves, check keys, Bluetooth, displays and waking.

## Flash and test

1. Verify battery connector polarity and inspect the assembled PCB for shorts before applying power. Keep the nice!nano **BOOST jumper open**: the selected small cells must not use its 500 mA charge mode.
2. Connect a USB data cable, double-tap reset and copy the matching UF2 to the bootloader drive. Do each half separately.
3. Power both halves, select profile 1 and pair the selected **Flan** size with the computer. Verify all 36/42/46/54 keys for that size and layer/thumb functions, including simultaneous presses and releases. Follow the [build checks](first-build.md#checks).
4. Check both displays, reset recovery, BLE reconnection and sleep/wake with the case assembled. Repeat wake testing with both displays installed.
5. For charging, SW1 must connect the cell. With USB attached, opening SW1 disconnects the cell from charging but does not necessarily turn off the controller. Confirm the actual pack's permitted charge current before connecting it.

Sources: [nice!nano installation](https://nicekeyboards.com/docs/nice-nano/getting-started/), [nice!view pinout](https://nicekeyboards.com/docs/nice-view/pinout-schematic/), [ZMK v0.3.0](https://github.com/zmkfirmware/zmk/releases/tag/v0.3.0), [matrix configuration](https://zmk.dev/docs/config/kscan).
