# Floor-mounted battery and level case

**Current supplied-connector stack:** the Solid and Level frames and the Level upper shell reach **14.50 mm**; the Color rim frame reaches **14.85 mm** and holds the display 0.20 mm higher. The seated nice!view PCB underside is **12.40 mm** and its glass top **14.30 mm**, recessed **0.20 mm** under the 14.50 mm frames. The display uses the **7.00 mm socket/header pair supplied with nice!view**. Raising the display and frame by 0.91 mm superseded the lower Samtec study without moving the main PCB, battery or keys. The first printed build raised the controller by 1.08 mm. The current model uses the nominal Samtec stack. Heights start at the case underside and exclude feet.

| Current datum | Z / separation |
|---|---:|
| Battery underside | 1.40 mm, directly on the case floor |
| Main PCB top | 5.40 mm |
| Key plate top | 7.60 mm (Solid, Level); 7.70 mm on Color rim, a 2.3 mm plate resting on the PCB |
| nice!nano PCB underside | 9.2862 mm, 3.8862 mm above the main PCB with SL-19 and BBL-E |
| nice!view PCB underside | 12.40 mm seated; 7.00 mm above the main PCB (the Color rim frame holds it 0.20 mm higher) |
| Display glass top | 14.30 mm seated |
| Solid and Level frames, Level upper shell | 14.50 mm |
| Color rim frame | 14.85 mm |
| Selected flat KLP keycap top | About 17.87 mm, unchanged |

The five-pin contact row retains the official **1.3 mm end offset**, and the whole display mating chain remains shifted 0.20 mm toward the frame center. The current connector and solder-clearance instructions are below. [Approved frame designs](frames-extra.md).

![Current Level assembly with its layers apart](images/revI-level.png)

The [display-stack digital delivery receipt](../validation/revI-stock-display-delivery.json) binds the native CAD, exports, KiCad models, viewer, renders and [six complete print-kit checks](../validation/revI-stock-print.json). The independent saved-file checks passed on both halves. The later [all-magnet closure](../validation/revI-all-magnets-delivery.json) kept this geometry and replaced the six frame inserts with same-size Ø2 × 4 mm magnets; the magnets have since been removed. Changes after printing: [the base after the first printed build](cad.md#base-after-the-first-printed-build) and [Color rim case and frame](cad.md#color-rim-case-and-frame).

## Historical Level and R4 dimensions

The following table records the earlier Level installation, **not the current purchasing stack**. That installation brought the frame, glass and Level upper shell to 13.39 mm, lowering the frame by 1.41 mm from the previous 14.8 mm design. The subsequent R4 adjustment raised the frame/Level roof to **13.59 mm**, leaving the glass at **13.39 mm** and a 0.20 mm recess. Both used the proposed lower connector geometry, now superseded.

| Part | Previous Z | New Z |
|---|---:|---:|
| Battery underside | 2.00 mm | 1.40 mm, directly on the case floor |
| Battery cage roof | 6.20–6.80 mm | 5.60–6.20 mm |
| nice!nano PCB underside | 8.80 mm | 8.20 mm |
| nice!view PCB underside | 12.40 mm | 11.49 mm |
| Display glass top | 14.30 mm | 13.39 mm |
| Frame and Level upper shell | 14.80 mm frame | 13.39 mm |
| Selected flat KLP keycap top | 17.87 mm | 17.87 mm, unchanged |

The cell lies directly on the case floor under the PCB; no printed locator or cage is built (they did nothing on the first build). Both Adafruit 1570 and 301230 retain their own cell and cable geometry. The stored cable loops descend with the cell and rise back to the unchanged battery connector.

## Level case

Choose **Level** in the case explorer. Its upper shell hides the switch housings from the sides and meets the display frame at the same height. The key centers, angles and outer silhouette remain unchanged.

The shell and original 1.3 mm switch-retaining plate form one removable part. It uses the same three plate screws, reached from above after removing the caps. The display frame remains independently removable. There are no new perimeter bosses or raised decorations.

The upper openings reserve all 28 currently admitted KLP variants and their allowed rotations over the full 3.5 mm travel envelope. The configurator still checks the chosen cap-to-cap and cap-to-frame arrangement. Thin intervening webs are merged into larger openings.

When **Match frame** is enabled, the Level upper shell, base and frame share a color. Turn it off to color them separately. The Solid and Color rim options remain available.

## Supplied display connector

Use the socket/header pair supplied with each nice!view: a **5 mm socket and 2 mm header insulator give 7.00 mm nominal board separation**. A separate connector purchase is unnecessary. [Supplier connector reference](https://typeractive.xyz/products/5-pin-sockets).

The male header's **short solder tails enter the display PCB**; its **long mating posts enter the socket**. Trim only the free display solder tails to **at most 0.30 mm above the PCB**, keeping the complete solder-joint envelope within **0.50 mm**. Do not trim the mating posts. The main-board socket's free solder tails must stay within **1.00 mm below the main PCB**. The open service well exposes the recessed contact row and local underside relief clears the display PCB. Decorative inlays retain their backing requirement and stop where that backing is unavailable.

The [nice!view drawing](https://nicekeyboards.com/docs/nice-view/pinout-schematic/) places the contact row 1.3 mm from the end. This corrects the older 2.4 mm model misalignment.

## Controller clearance

The measured **3.88 mm** spacing (underside Z9.28 mm) describes the first prototype. The [current U1 pair](parts.md#removable-connectors) gives **3.8862 mm nominal** from the SL-19 socket (0.083 in) and BBL-E header (0.070 in). The native model separates the sockets on the PCB from the two header strips on the controller. The 24 posts enter the hollow contacts by 2.667 mm. The 1.60 mm PCB has 1.00 mm holes for the 0.737 mm socket tails. The STEP models show trimmed controller tails. The soldering animation adds the stock length before trimming.

| U1 assembly | Board gap | Clearance to seated nice!view | Color rim Talavera frame at USB-C |
|---|---:|---:|---|
| SL-19 + BBL-E | 3.886 mm | 0.334 mm | 0.114 mm clearance |
| Mill-Max 315-003 + BBL-E | 4.191 mm | 0.029 mm | **Interference** on both halves |

The Mill-Max insulator alone measures 1.803 mm, but the socket rises **2.413 mm** above the board. Combining it with BBL-E causes interference. The [FreeCAD check](../tools/freecad/check_u1_fit.py) uses the rounded USB mouth, the seated display, and a 0.5 mm solder envelope above the nice!nano. The nominal result alone misses a collision.

[Samtec drawing BXX, figure 2 and table 2](https://suddendocs.samtec.com/prints/bxx-1xx-x-x-x-mkt1.pdf) gives X = 0.070 ± 0.010 in for BBL-E. Varying X alone with SL-19 fixed puts the boards 3.6322 to 4.1402 mm apart. At the upper limit the USB-C shell overlaps the inner ledge by 0.1402 mm vertically, even with a clear path for the plug. Only 0.0798 mm remains under the modeled display. This is a sensitivity check, not a full tolerance stack.

The [two Amazon kits](parts.md#removable-connectors) collide with both the display and the frame at body heights of 6.09 mm and 6.00 mm. Even at 5.75 mm, the CLDIY lower bound, the model intersects the display by 240.7 mm³ and the frame by 58.8 mm³. The test moves the controller to these heights. It does not model the kits' internal contacts.

[Test results for all eight halves](../validation/revI-u1-fit.txt) show the same interference. A [separate trial](../tools/freecad/u1_rim_trial.py) recesses the underside of the Talavera frame above the shell by 0.35 mm. The reopened STEP has 0.30 mm nominal clearance to the controller and 0.0898 mm at the upper BBL-E limit. The relief is excluded from the print kit. Strength and fit after printing remain untested.

**Hold purchase.** Check engagement, USB access, frame seating and display clearance on the actual parts.

## Historical lower-connector study

The former nominal connector pair was **Samtec SLW-105-01-L-S + TLW-105-06-G-S**: a 4.57 mm socket and 1.52 mm header insulator proposed 6.09 mm board separation. Its 2.67 mm mating post falls within the socket's published 2.16–2.92 mm insertion range. See the [SLW drawing](https://suddendocs.samtec.com/catalog_english/slw.pdf) and [TLW drawing](https://suddendocs.samtec.com/catalog_english/tlw_th.pdf).

That study modeled trimmed display solder tails and introduced the service well retained by the current design.

**The Samtec substitution is no longer recommended for purchase.** The finished nice!view hole diameter is not dimensioned in the available drawing. The study assumed a 0.9 mm hole; the nominal 0.025-inch square post has a 0.898 mm diagonal, leaving no useful tolerance allowance. The current design uses the supplied connector instead. Do not enlarge or drill a purchased display based on the historical model.

13.39 mm was the initial Level target, not an absolute physical minimum. Further reductions require a different connector or module arrangement.

[Level geometry delivery](../validation/revI-level-delivery.json) is a historical receipt for the floor/Level installation. Its hashes identify that historical snapshot; later adjustments supersede its native and derived files. [Cap direction checks](../validation/revI-cap-rows.json) cover the subsequent orientation fix. [Earlier viewer reliability checks](../validation/revI-reliability.json) and the [approved-frame delivery](../validation/revI-approved-frames.json) retain their original snapshot hashes. Openings preserve cap travel, so parts of the switches can still be visible from above between keys; the Level perimeter conceals their bodies from the sides.

## Reproduce the current supplied-connector installation

The stock-display migration starts from the preserved source at commit `4d7a52b4a19ef7779524e9ffab901d8fd33492ed`. Extract that source into an ignored build directory so the adopted source is not overwritten:

```sh
mkdir -p build/stock-display/source
git show 4d7a52b4a19ef7779524e9ffab901d8fd33492ed:mechanical/revI/Flan36.FCStd > build/stock-display/source/Flan36.FCStd
python3 tools/freecad/run_macos.py tools/freecad/install_stock_display.py \
  --source build/stock-display/source/Flan36.FCStd \
  --output build/stock-display/Flan36.FCStd
python3 tools/freecad/run_macos.py tools/freecad/restore_stock_display_appearance.py \
  --source build/stock-display/Flan36.FCStd \
  --baseline build/stock-display/source/Flan36.FCStd
python3 tools/freecad/run_macos.py tools/freecad/check_stock_display.py \
  --source build/stock-display/Flan36.FCStd \
  --baseline build/stock-display/source/Flan36.FCStd \
  --report build/stock-display/stock-readback.json
FLAN36_EXPORT_OUT=build/stock-display \
FLAN36_EXPORT_METADATA=build/stock-display/revI.json \
FLAN36_EXPORT_REPORT=build/stock-display/mechanical.json \
python3 tools/freecad/run_macos.py tools/freecad/export_revI.py
python3 tools/adopt_stock_display.py build/stock-display --dry-run
```

The migration retains the controller, battery and routed PCB positions and installs the supplied 7.00 mm display connector stack. Appearance restoration uses the original named view properties and verifies that geometry is unchanged. The readback and exporter check the saved candidate before adoption.

The adopter requires the repository still to contain the same baseline used for migration. In a baseline checkout with these migration tools, remove `--dry-run` only after it passes; then run the [viewer and render commands](cad.md#rebuild-the-reference). In an already updated checkout, use the staged reports for reproduction and do not replace the adopted files with a second migration. This reproduces the digital assembly.

After rebuilding the viewer, run `python3 tools/check_stock_print.py`. It uses the production print-kit generator for all six current frames with the Level case, then compares every STL byte and every registered 3MF triangle with the native exports. Kits and the receipt regenerate under ignored `build/stock-print/`.

## Reproduce the historical Level installation

Start from the preserved pre-level source at commit `9ab4b181f77d0f3ffc28bda0cb3c059006713c89`. Export that file into an ignored build directory, then run:

```sh
python3 tools/freecad/run_macos.py tools/freecad/install_level_stack.py \
  --source build/level-case/source/Flan36.FCStd \
  --output build/level-case/candidate/Flan36.FCStd
python3 tools/freecad/run_macos.py tools/freecad/check_level_stack.py \
  --source build/level-case/candidate/Flan36.FCStd \
  --output build/level-case/candidate/geometry-check.json
```

Use a new output directory. The installer preserves the input and checks native save/reopen, unchanged key meshes and transforms, and idempotence. The delivery receipt records the subsequent collision, travel, service, export and viewer checks.

Follow the [CAD export and viewer commands](cad.md#rebuild-the-reference) after adopting an accepted candidate. Run `node viewer/level-check.cjs` before `python tools/check_print_kit.py` to include the Level shell kit alongside the nine existing kit checks. `python tools/check_level_delivery.py` reproduces the historical Level delivery binding only at that snapshot; newer viewer changes require their own scoped receipt. Use `node viewer/reliability-check.cjs` for the current viewer state transitions. After publication, `python tools/check_public_delivery.py COMMIT` checks the anonymous source archive and live viewer against that exact commit.

`build/level-case/` holds ignored, reproducible candidates, diagnostic logs and browser test output. The committed installer/checkers above recreate the delivery artifacts; the installation and review receipts preserve the decisions and superseded candidate findings.
