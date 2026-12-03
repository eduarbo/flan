# Flan36 layouts

The local configurator proposes **eduarbo**, with macOS first and a Winux mode
for the current session. Published downloads use **Flan clásico**.
Choose **Mapa de teclas** to see and press the 36 physical positions; the
legends, modifier indicators and displays respond together.

| Profile | Letters and layers | Implementation |
|---|---|---|
| eduarbo | QWERTY; macOS, Winux, Functions, Adjust, Symbols, Gamepad | Original QMK userspace through a small shared C compatibility layer, compiled for ZMK and browser Wasm |
| Flan clásico | QWERTY; Base, Numbers, Symbols, Settings | Existing Flan ZMK keymap; scripted browser input model |
| Colemak-DH · capas Flan | Colemak-DH matrix letters; Flan's four layers and thumbs | Generated ZMK keymap; scripted browser input model |

Colemak-DH is an alternative letter arrangement with Flan's layers, rather than
a complete Miryoku profile. Its matrix arrangement follows the
[official Colemak-DH reference](https://colemakmods.github.io/mod-dh/).

## eduarbo: first gestures

The six thumbs, from left to right in the firmware's physical order:

| Browser probe | Tap | Hold, macOS | Hold, Winux |
|---|---|---|---|
| 1 | Escape | Super: Ctrl + Alt + GUI | Same |
| 2 | Space | Shift | Shift |
| 3 | Return | Right GUI | Right Ctrl |
| 4 | Return | Right GUI | Right Ctrl |
| 5 | Tab | Symbols | Symbols |
| 6 | F16 | Right Ctrl | Right GUI |

Tap/hold uses 250 ms, no quick-tap repeat window, and hold on another keypress.
The browser's **Probar teclas** area maps letter and punctuation codes to physical
QWERTY positions; this also makes Colemak positions testable on a QWERTY host.
The numeric probes stand in for the six thumbs. Tab leaves the capture area.
Direct Shift/Ctrl/Alt/GUI presses probe modifiers without executing host shortcuts.

- **Symbols:** hold thumb 5. Numbers are on the left; H/J/K/L become arrows.
  Symbol-layer A and semicolon tap the source layout's accent chords and hold Shift.
- **Super:** hold thumb 1 for the source layout's browser/developer shortcuts.
- **Hyper:** hold thumbs 1 and 5, in either order. Hyper includes right Shift;
  releasing either thumb restores the remaining function.
- **Functions:** hold thumb 1, then thumb 2 or 6.
- **One-shot modifier:** while holding thumb 1, tap Return, Tab or F16 to prepare
  GUI, Alt or Ctrl on macOS. The unused modifier expires after three seconds.
- **Adjust:** hold thumb 1, then Return. K switches macOS/Winux; J toggles Gamepad.
  Restarting the firmware returns to macOS.
- **Caps Word:** hold Symbols and tap Z. The original continuation rules apply;
  five seconds without a key end it. This is separate from Caps Lock.

The map and named scenarios expose the complete bindings, including Gamepad.
Simulation reports system requests without resetting, flashing, clearing a real
bond or sending a host HID command.

## Host integration and source fidelity

F16 is a keycode. Opening Raycast or another launcher requires a host binding.
Hyper application shortcuts likewise depend on host configuration. Accent
results depend on the computer's input source; the port preserves the original
US-layout-oriented key chords, not text strings or an OS input method.

The source is Eduardo's [QMK userspace](https://github.com/eduarbo/qmk_userspace/tree/a420780e81260eea9ad94ffc32829d1efd2f5a1e),
pinned at `a420780e81260eea9ad94ffc32829d1efd2f5a1e`.
[Provenance](../firmware/keymaps/eduarbo/provenance.json) records original paths,
revisions and file hashes. The copied userspace is unchanged; QMK headers and
their license are retained beside it. `tools/keymap_profiles.py --check` verifies
those hashes and all generated bindings.

The port adds Bluetooth profiles 1–5 at Adjust's Y/U/I/O/P positions, Bluetooth
and USB output at A/S, and active-bond clearing at D. Those positions were unused
in the QMK source. QMK Debug and EEPROM-clear positions remain unassigned;
reset and bootloader use native ZMK behaviors. Modifier ownership in the
compatibility layer prevents releasing one Shift source from clearing another
held Shift; tests cover both release orders.

ZMK resolves tap/hold timing and physical input; the shared C core handles the
custom userspace gestures, layers and HID actions. Browser JavaScript supplies
physical events and a matching tap/hold policy to that same core. This does not
emulate QMK's entire runtime, the ZMK scheduler, MCU, radio or USB transport.

## Efficiency and incremental customization

The input core has fixed storage and no heap allocation. Only the central half
compiles it; the peripheral adds no input-engine work or split traffic. One-shot
and Caps Word expiry schedule their next deadline instead of polling.
The browser module has fixed 64 KiB linear memory, with no filesystem or memory
growth. Compared with the classic display build, the port adds 5,500 bytes of
central flash and 120 bytes of RAM; both halves remain below the attested
original-widget firmware budgets.

Saved configuration version `flan-firmware-5` binds a profile, the layers it
keeps (named, with the short name the displays show), per-layer key overrides,
tapping/repeat/idle/sleep times, Bluetooth name and, for each display, its
design and theme. Version 4 opens with all of its layout's layers. Versions 1–3 had one theme: they import with it on both
displays and their original defaults; version 1 selects Flan clásico. The local receipt checks every compiled binding
and the actual settings, not just the selected name.

The visual editor supports keys/chords, modifier tap-holds, momentary/toggled
layers, transparent positions and disabled keys. It preserves the pinned QMK
reference and generates overrides separately. The input core adds 80 flash bytes
for chord and momentary-layer support; RAM and peripheral resources are unchanged.
No arbitrary source or macro code is accepted. See the
[configuration and installation guide](configurator.md).
See the [build and verification commands](../tools/display_preview/README.md#layout-profiles-and-shared-qmk-userspace).
