# Build guide

**Start here:** [purchasing sequence and checks](first-build.md). For another size, use its own PCBs/firmware and the [per-size quantities](parts.md#quantities-by-size); test every key of that size.

[Gerber/drill packages and ordering instructions](electronics.md#order-the-two-pcbs) and [compiled UF2 firmware](firmware.md) are available. Both boards pass DRC, ERC and schematic parity with no disconnected nets. The [purchasing BOM](parts.md) specifies the supplied nice!view connector and exact Mill-Max controller sockets/pins.

The sequence is:

1. Use the selected BOM and inspect the delivered components, dimensions and battery polarity. For alternative SW1 or SW2 switches, [check the pins, contact action and case access](parts.md#power-and-reset-switches) before soldering.
2. Print the [M2 thread coupon](../mechanical/revI/coupon-m2-thread.stl) and three KLP Lamé samples. Check screw grip, stem fit, return and comfort before printing the full set.
3. Order the matching left and right PCB packages. Solder the small parts, then sockets/connectors using the heights below; check continuity and polarity before fitting either controller.
4. Follow the [firmware guide](firmware.md) to flash each half and test all keys of the selected size, combinations, layers and key releases.
5. Install the supported battery, controller, display and frames without loading the pouch or glass. On Color rim the display goes into its frame and the frame onto the case.
6. Check BLE, charging and sleep/wake.

Eduardo printed the Color rim case, plate and frame in PLA on a Bambu Lab X2D with a 0.4 mm nozzle. PETG HF and ABS are other case materials. [Parts and alternatives](parts.md).

## Install the selected connectors

Cut the Mill-Max **315-43-164-41-003000** 64-position strip into **four 12-contact strips**, allowing sacrificial contacts at the cuts. Use **48 of the 50 supplied 3320-0-00-15-00-00-03-0 round pins**. Solder the strips to the PCB, push the round pins into them, lower the controller over the pins as far as it goes, keep it level and solder the pins from above. No printed support is needed. This puts the controller's PCB underside at **Z9.28 mm** (measured), **3.88 mm above the main PCB top at Z5.40 mm** (its USB receptacle sits at Z8.2–11.4 mm). Inspect seating, engagement and insulation before power-up.

Use the **5 mm socket and 2 mm header supplied with each nice!view**. The display PCB underside is **Z12.40 mm**, giving **7.00 mm** board separation; its glass top is **Z14.30 mm** under the **Z14.50 mm** Solid and Level frames and Level roof. The Color rim frame holds the display 0.20 mm higher, under its **Z14.85 mm** face. Insert the male header's short solder tails into the display and its long mating posts into the socket. Trim **only free solder tails** to at most **0.30 mm above the display PCB**, with a **0.50 mm maximum joint envelope**; keep the mating posts intact. The socket's free tails may protrude at most **1.00 mm below the main PCB**. Inspect for solder bridges and test frame clearance before final assembly.

## Inspect the layout now

`design/layout.json` contains each half’s 18 key centers and angles in millimeters. They are Piantor's key positions and angles, translated per half without change; the pinned Piantor boards under `sources/` and [ATTRIBUTION.md](../ATTRIBUTION.md) record that provenance. The PCBs, case outline and the rest of the CAD are Eduardo Ruiz's original design.

```sh
python3 tools/check_layout.py
python3 tools/build_variants.py      # needs Shapely
```

The checker compares all 36 positions/rotations with the original boards. `build_variants.py` regenerates the [family layouts](variants.md) and their drawings in `docs/images/variants/`. `sources/piantor/` contains the original **wired** reference boards, not Flan36’s wireless PCB designs.

## Display frame and service

**Color rim.** The frame holds the display by pressure and clips onto the case. Fit the display from below, tilted: flex end first under the two fixed ledges, then press the pin end in until both long sides click (two small catches). Ribs near the pin end press the board edge 0.1 mm per side. Then, with the plate screwed down, lower the frame straight onto the case. Two clips at the USB end, short arms either side of the USB connector in the 1.3 mm gap between the north wall and the controller, click into grooves inside that wall. A beam inside the frame's south side, over the heads of the two short screws, carries its tooth on a rigid bridge into a groove in the edge of the plate's opening. Nothing of the frame passes under the connector or the controller and nothing goes into a socket, so the frame goes on and off straight up with the electronics in place. Two feet stop it from tipping: one just over the base's west station, one just over the PCB at the south-west corner (directions for the left half; the right half is its mirror image). Each clip stays preloaded 0.15 mm and pulls its end down. Estimates: about 22 N to click at the USB end (both clips) and 21.5 N at the south end, about 40 N to pull either end out, and 10–11 N of preload at each end; PLA may relax some preload over weeks. To lift the frame, pull straight up at the USB end first, then at the south end. With the frame installed, the printed display support (sled) and the electronics cover are not used; if you leave the frame out, print the display support as before.

The frame's USB opening is a rounded 9.6 × 3.9 mm opening tight round the receptacle, with 1.08 mm of wall in front of it: a cable's overmould stops at the wall and the plug goes about 1 mm less deep.

**Power switch.** On revI the two halves switch on in opposite directions, and the board does not mark ON: SW1 connects the battery with its lever toward the thumb keys on the left half and toward the USB end on the right half. With SW1 off a half still runs on USB, but its battery does not charge.

**Power switch (Color rim).** Move SW1 through the 6.2 × 1.65 mm window in the inner side wall (east on the left half, west on the right) with a toothpick or a fingernail. Inside the wall a relief, open at the top, takes the tip of SW1's lever, so the PCB goes in straight down. There is no printed knob.

**Screws (Color rim).** All five M2 screws of each half are needed: M2 × 6 in H1–H3, their heads on the plate, and M2 × 4 in H4 and H5, their heads on the PCB under the frame's south end. Use socket caps (DIN 912 / ISO 4762) or low heads, any head up to Ø4 × 2 mm. The frame's south clip pushes the plate up between H4 and H5, about 10 N; the plate passes that push through the switches and their sockets to the PCB, which H4 and H5 hold down there, so fit the switches before the frame. With H4 and H5 left out, the thumb end and the frame lift.

**Solid and Level.** The frame rests over the display, without magnets or clips. These cases use the printed display support and plate spacers.

The five internal structural screws per half keep the PCB and battery secured when the frame is lifted. Do not use the frame as a carrying handle.

The M2 screws cut their own thread in the printed Ø2.1 mm pilots. Print the [M2 thread coupon](../mechanical/revI/coupon-m2-thread.stl) first. If the screw will not start, clear the hole with a 2 mm drill or an M2 tap; if it turns without gripping, reprint the sample with −0.1 mm X-Y hole compensation. Drive each screw straight and stop when the head seats; do not overtighten. Cases printed from files before 2026-11-24 have Ø1.7 mm pilots, which need an M2 tap, and magnet pockets that are no longer used.

Lay the cell directly on the **1.4 mm case floor**, centred under the PCB's battery opening, then lower the PCB so the cell passes through it. The PCB must rest on its posts without touching the cell or pinching its leads; never pull it down with the screws. On Solid and Level, install the three plate spacers and structural screws, then the removable modules and frame. Do not compress the pouch.

**Color rim order:** battery, PCB (straight down; SW1's lever slides down its relief in the inner side wall), the two short M2 × 4 screws in H4 and H5, the 2.3 mm plate directly on the PCB (the two short screws' heads pass through its holes), the three long M2 × 6 screws, switches and keycaps, battery plug, display into the frame, frame onto the case (the USB end's two clips click, then the south clip), feet. Color rim uses no printed spacers.

Fit the **eight Essentra RBS-5BK adhesive feet** on the external case underside, clear of reset access and screw holes. Their 1.6 mm height changes the external height only, not the internal assembly datums.

**Battery plug and switch.** JST PH plugs are not wired to one standard. The Typeractive 301230 (110 mAh) arrives reversed for J1 (−3.95 V between pad 1 and pad 2): swap its two wires in the plug before connecting it. Lift each terminal latch with a pin, pull the wire out and put the two back crossed. Measure every battery before connecting it: pad 1 of J1 is BAT+. SW1 connects the battery when its lever is toward its pad 1: toward the USB end on the right half and toward the thumb keys on the left half.

Any **USB-C data cable** connects the keyboard to a computer for firmware transfer and charging; one cable serves both halves in sequence. It must carry data, not only charge. Check that the plug seats fully without forcing the case; on Color rim it stops about 1 mm short, at the frame wall, as described above.

For service, power off and disconnect USB first. Lift the display frame (Color rim: pull up at the USB end first) and use the [removal sequence](slim-flush.md) to expose and unplug the battery connector. Remove the caps, then the three plate screws and plate/Level upper shell, then the two short PCB screws and PCB before lifting out the battery. Lifting the frame alone does not release the battery. Reset is operated from the underside with a small tool through the recessed access hole.

The [historical support study](slim-mount-study.md) records why the earlier closed cable tunnels prevented display/sled removal. The [current Level stack](level-stack.md) retains the open-bottom support relief and lowered battery routes. The supplied 7.00 mm display connector puts the glass at **14.30 mm**, recessed 0.20 mm beneath the **14.50 mm** Solid/Level frame and shell plane; the Color rim frame lifts the display 0.20 mm and its face is at **14.85 mm**. That connector superseded the lower Samtec study without changing the battery, controller, key positions or PCB; the controller was raised later to its measured height.

## Hardware checks

Check each item on the delivered parts and the assembled keyboard, not on a CAD image.

| Area | Check |
|---|---|
| Actual parts | Selected Adafruit 1570 envelope, protection wrapping, lead exit and polarity; specified controller/display connector seating and installed heights |
| Printed interfaces | Choc stem/return, screw grip in the Ø2.1 mm pilots; Color rim display click, USB and south clips, and the frame and thumb end staying down with all five screws, on every half you print; Solid/Level frame over the display; battery service without pouch or glass loading |
| Bare assembly | Continuity, no power short, diode orientation and all switches of the selected size without stuck/reversed keys |
| Firmware and displays | Correct half images, four layers, simultaneous keys, both screens or selected single-screen option, reset and wake recovery |
| Wireless operation | Pairing, reconnect after power cycle, sleep/wake and usable range in the complete case |
| Charging and power | Correct cell charge limit and polarity, SW1 behavior and no abnormal heating |
