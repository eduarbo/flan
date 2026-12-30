# First build

[Parts and supplier links](parts.md) · [Assembly](build.md) · [Firmware](firmware.md) · [Marketing material](launch.md).

## Order in two stages

1. **Components and fit samples.** Choose the [power and reset switches](parts.md#power-and-reset-switches), then use the [Typeractive](parts.md#typeractive-shopping-list), [DigiKey](parts.md#digikey-shopping-list) and [fastener](parts.md#fasteners-cable-and-tools) selections. Measure the received cell and connectors. Print the three keycap samples and the M2 thread coupon before committing to the complete case.
2. **Boards and complete prints.** Order one left design and one right design using the [PCB settings](electronics.md#order-the-two-pcbs). A fabricator's minimum lot may give spare boards; these are two different jobs, not two copies of one board. Choose the edition and solder mask color for each half in the explorer; its Build panel pairs each download with its ordering color. Keep the downloaded ZIPs, UF2s and configuration together. Print the switch plates first and check switch seating/retention; continue with the remaining complete kit only after sample fit passes.

**Hold U1 purchases.** The trial uses two [SL-19 sockets and two BBL-112-G-E headers](parts.md#removable-connectors) per half. Verify retention and [frame clearance](level-stack.md#controller-clearance) on one half before ordering.

For the remaining Flan36 parts, plan for 2 nice!nano v2, 2 nice!view with their supplied connectors, 40 Pro Red Choc v1 switches, 40 Choc sockets, 40 diodes, 2 white battery jacks, 2 Adafruit 1570 cells, 2 side-operated SW1 power switches and 2 low-profile SW2 reset buttons (one Typeractive pack of SW1 and one Amazon pack of SW2, or two of each from DigiKey), 6 M2 × 6 low-head screws, 4 M2 × 4 ultra-low-head screws and 8 feet. With the explorer's [common M2 screws](common-fasteners.md) setting, the ten screws are ordinary M2 socket caps and the print kit changes to match. [Other sizes](parts.md#quantities-by-size) change only the per-key parts and a few screws. The [BOM](parts.md) includes the exact references, data cable and tools.

**Supply check, 2026-10-20:** Typeractive's product data marked all six selected lines available; its selected subtotal was **US$128** before shipping/tax. DigiKey listed the selected cell, power/reset switches, 64-contact strip and loose pins in stock at the time. The current U1 strips supersede those last two items, and SW1 is now the Alps SSSS811101 (US$1.50 per pack of 2 at Typeractive on 2026-12-30, not in that subtotal). NBK lists the matching screw packs; their dispatch date and delivered total show at checkout. [Dated buying details](parts.md#supply-check-2026-10-20).

## Checks

| Step | Check |
|---|---|
| 1. Supplied parts | Measure the cell, including its wrapping; check connector polarity and charge limit. Check both 12-pin headers stand upright unaided. Test the frame over USB-C without pressure before soldering. Measure the controller gap (3.89 mm nominal) and the display underside (Z12.40 mm; the Color rim frame holds it 0.20 mm higher). Parts seat without force or pouch/glass loading. |
| 2. Printed samples | Three cap samples seat, return through full travel and detach without splitting. The specified M2 screw cuts its own thread in the Ø2.1 mm pilot of the coupon and holds without bottoming; no tap is used. Color rim: the display clicks into the frame, the frame goes on straight down and its clips click at the USB end and at the south end, the thumb end and the frame stay down with all five screws, and a toothpick moves SW1 to both ends through its window. |
| 3. Unpowered PCB | Inspect bridges, diode bands, socket orientation and MCU/display orientation. Check continuity against the schematic and that there is no sustained power-to-ground short. Battery remains unplugged; USB remains disconnected. |
| 4. USB bring-up | Keep BOOST open. With the cell disconnected, flash each genuine nice!nano with its matching half's UF2. Left USB reports the keyboard. Confirm both screens, reset/bootloader recovery and absence of unexpected heating. |
| 5. Keys and layers | Test each physical key independently for press **and release**; then chords, all four layers, tap/hold thumbs and profile keys. Note failures by side and PCB reference. Expected counts: 36, 42, 46 or 54 for the selected size. |
| 6. Battery / charging | Only after steps 1–4, connect the pack with its polarity checked. Measure the charge current: it must stay within the actual pack's limit (selected Adafruit listing: ≤100 mA). Check SW1 operation. Stop on unexpected heating or cell damage. |
| 7. BLE and wake | Pair the left central; verify the right half. Repeat disconnect/reconnect and power-cycle recovery. After the configured 15-minute sleep, wake by keypress on each half; no stuck keys or lost pairing. |
| 8. Complete case | USB plug and switch remain accessible; no rubbing caps, stressed glass or compressed pouch. Color rim: the frame's USB end sits down on the case, the cable plugs in (about 1 mm short, its overmould at the frame wall) and the frame lifts from the USB end. Solid/Level: the frame rests over the display without pressing on the glass. Test battery service. |

On Flan36, test K01–K05, K11–K15, K21–K25 and K30–K32 on **each half**; the larger sizes add the references in [the family guide](variants.md).

## First-build ZIP

The local first-build ZIP includes one complete Flan36 print kit, its configuration, matching PCB edition, three UF2 choices, three cap samples, the M2 thread coupon, guides and a SHA-256 manifest. It contains no printer profile or G-code. Print one of each cap sample first; the complete kit records final quantities.

Regenerate from the repository root after building the viewer:

```sh
node viewer/stability-check.cjs
python3 tools/prepare_first_build.py --print-kit build/stability-check/Flan36-both-complete.zip
```

Set `FLAN36_PLAYWRIGHT_MODULE`/`FLAN36_BROWSER` for your installed Playwright/Chromium when needed. Output: `build/first-build/Flan36-first-build.zip`. The script checks source-bound PCB/firmware, complete-kit size, STL bytes and every bundled file hash. The manifest records the source commit and whether local changes were present.
