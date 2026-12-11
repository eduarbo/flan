# Build guide

**Start here:** [purchasing sequence and checks](first-build.md). For another size, use its own PCBs/firmware and the [per-size quantities](parts.md#quantities-by-size); test every key of that size.

[Gerber/drill packages and ordering instructions](electronics.md#order-the-two-pcbs) and [compiled UF2 firmware](firmware.md) are available. Both boards pass DRC, ERC and schematic parity with no disconnected nets. The [purchasing BOM](parts.md) specifies the supplied nice!view connector and Samtec controller socket and header strips.

[Follow the illustrated guide](https://flankbd.com/explore/#build-solder). Select your size and half. The underside view is already mirrored as you would see it on the bench.

1. **Inspect and solder the bare PCB.** Match each diode stripe to K. Seat the Choc sockets on the underside. At SW2 probe opposite rows (RESET and GND). They should connect only while pressed. Tack one tab of SW1 and check both lever positions through the case opening before finishing its joints.
2. **Fit U1 and J2.** Use the connector drawings and heights below. Pull the socketed modules out for the bare-board check. With the battery and USB disconnected, measure resistance from RAW to GND at U1 in both SW1 positions. Let the readings settle and compare both halves. Investigate a short or a markedly lower reading on one board before applying power. The continuity beeper alone can miss leakage.
3. **Test over USB before closing.** Seat the controller, use a USB data cable, double-tap reset and copy the UF2 for the size and side onto the bootloader drive. The drive disappears on restart. Repeat with the other half. The left provides USB keyboard input. [Firmware and downloads](firmware.md)
4. **Install the battery, PCB and switch plate.** Keep the battery unplugged until you have verified the polarity at J1. The battery goes through the PCB opening and the board rests flat on its posts. Use the screw positions and display sequence below.
5. **Test the assembled pair.** Power both halves and plug USB into the left. In a text editor, press a letter on each side. If only the left types, check right-side power and firmware. If just one key fails, power down and inspect its pins, socket joints and diode. Exercise every key and thumb hold, select a layer, then unplug USB and pair the left over Bluetooth. Repeat a letter from each side after power cycling and after waking from sleep.

Eduardo printed the Color rim case, plate and frame in PLA on a Bambu Lab X2D with a 0.4 mm nozzle. PETG HF and ABS are other case materials. [Parts and alternatives](parts.md).

## Install the selected connectors

**U1 · Test samples on one half before ordering.** Retention is unverified and the [BBL height tolerance](level-stack.md#controller-clearance) allows contact with the Color rim frame. Disconnect the battery and USB. If you already have Mill-Max 315-003 sockets, [check a spare pin first](parts.md#removable-connectors). Adding a BBL strip to those sockets raises the controller into the Color rim frame.

![Two rows of sockets, two retained 12-pin headers and the nice!nano, in assembly order](images/assembly-u1.png)

1. Place two **Samtec SL-112-G-19** sockets in U1, openings up. If starting with **SL-114-G-19**, first trim each to 12 intact contacts as shown in the [parts guide](parts.md#removable-connectors).
2. Seat the **short posts (2.67 mm)** of two **BBL-112-G-E** strips in the sockets. Press evenly on the carriers. Both strips must stay upright, parallel and secure when released. Stop if either rocks or needs force.
3. Lower the nice!nano onto all 24 **long tails (3.18 mm)** without bending them or forcing the board, components up and USB-C toward the board arrow. Leave B+ and B− near the port empty. Check RAW, RST and VCC against U1. Measure the gap at both ends, nominally **3.89 mm** from the top of the main PCB to the bottom of the controller.
4. Dry-fit the frame and USB-C first. Stop if the frame does not seat freely. Tack opposite corners of each board and recheck seating. Solder the socket tails below the main PCB and the male tails above the controller. Keep solder out of the sockets. Leave BOOST open. Trim only the exposed controller tails after soldering. Keep the entire joint within **0.5 mm** above the controller, as modeled in the [clearance check](level-stack.md#controller-clearance).
5. Check continuity through each of the 24 connections and inspect for bridges. After fitting J2, check that the screen and frame seat without pressure and an unpowered USB-C plug enters freely. Repeat on the other half only after this one fits.

Use the **5 mm socket and 2 mm header supplied with each nice!view**. The display PCB underside is **Z12.40 mm**, giving **7.00 mm** board separation; its glass top is **Z14.30 mm** under the **Z14.50 mm** Solid and Level frames and Level roof. The Color rim frame holds the display 0.20 mm higher, under its **Z14.85 mm** face. Insert the male header's short solder tails into the display and keep the long mating posts free until final assembly. Trim **only free solder tails** to at most **0.30 mm above the display PCB**, with a **0.50 mm maximum joint envelope**; keep the mating posts intact. The socket's free tails may protrude at most **1.00 mm below the main PCB**. Inspect for solder bridges and test frame clearance before final assembly.

## Display frame and service

[Watch the display installation in step 5 of the build guide](https://flankbd.com/explore/#build-close-display).

![Color rim installation read from left to right across each row. The flex slides under the USB ledges, the pin end latches, the pair turns over, and the five pins seat in J2.](images/assembly-rim-display.webp)

**Color rim with a frame**

1. With USB unplugged and SW1 off, hold the frame face down. Find the USB opening. Hold the display at an angle with the glass toward the window and tuck its flex end under the two ledges at that opening. With that end engaged, press the **board edges beside the five pins toward the frame** until both side catches engage. Keep pressure off the glass and flex.
2. Turn the frame and display over together. Sight along all five pins above J2 as you lower the frame vertically. If a pin misses the socket, lift the assembly and realign it before pressing the clips.
3. Once the pins have entered J2, seat the two clips by the USB port, then the clip at the thumb end. Check that the frame sits flush and the nearby keys return freely. The USB plug should still seat without forcing it.
4. For removal, disconnect USB, switch off and lift the USB end just enough to release its clips, then release the thumb end and lift the assembly clear of J2.

**Color rim without a frame.** Hold the display board by its edges beside the header, align all five pins with J2 and seat them evenly.

**Power switch.** On revI the two halves switch on in opposite directions, and the board does not mark ON: SW1 connects the battery with its lever toward the thumb keys on the left half and toward the USB end on the right half. With SW1 off a half still runs on USB, but its battery does not charge.

**Power switch (Color rim).** Move SW1 through the 6.2 × 1.65 mm window in the inner side wall (east on the left half, west on the right) with a toothpick or a fingernail. Inside the wall a relief, open at the top, takes the tip of SW1's lever, so the PCB goes in straight down. There is no printed knob.

**Screws (Color rim).** On Flan36, fit all five M2 screws per half. Use M2 × 6 in H1–H3, their heads on the plate, and M2 × 4 in H4 and H5, their heads on the PCB under the frame's south end. Use socket caps (DIN 912 / ISO 4762) or low heads, any head up to Ø4 × 2 mm. The frame's south clip pushes the plate up between H4 and H5, about 10 N; the plate passes that push through the switches and their sockets to the PCB, which H4 and H5 hold down there, so fit the switches before the frame. With H4 and H5 left out, the thumb end and the frame lift.

**Solid and Level.** With USB unplugged and SW1 off, align the display header with pin 1 on J2. Press evenly on the board edges beside the header. Look along the row for an exposed or bent pin before lowering the frame over the glass. The M2 washers in these cases go under the switch plate at the long screw positions.

The internal screws keep the PCB seated when the frame is lifted. Flan42 and Flan46 use four long screws per half, Flan54 uses six, and every size has two short screws. Do not use the frame as a carrying handle.

The M2 screws cut their own thread in the printed Ø2.1 mm pilots. Print the [M2 thread coupon](../mechanical/revI/coupon-m2-thread.stl) first. If the screw will not start, clear the hole with a 2 mm drill or an M2 tap; if it turns without gripping, reprint the sample with −0.1 mm X-Y hole compensation. Drive each screw straight and stop when the head seats; do not overtighten. Cases printed from files before 2026-11-24 have Ø1.7 mm pilots, which need an M2 tap, and magnet pockets that are no longer used.

Lay the cell directly on the **1.4 mm case floor**, centred under the PCB's battery opening, then lower the PCB so the cell passes through it. The PCB must rest on its posts without touching the cell or pinching its leads; never pull it down with the screws. On Solid and Level, install one switch-plate washer per long screw and tighten the structural screws, then the removable modules and frame. Do not compress the pouch.

**Color rim order:** battery, PCB (straight down; SW1's lever slides down its relief in the inner side wall), the two short M2 × 4 screws in H4 and H5, the 2.3 mm plate directly on the PCB (the two short screws' heads pass through its holes), the long M2 × 6 screws shown for your size, switches and keycaps, battery plug, display into the loose frame from the USB end, frame and display together into J2 and onto the case (the USB end's two clips click, then the south clip), feet.

Fit the **eight Essentra RBS-5BK adhesive feet** on the external case underside, clear of reset access and screw holes. Their 1.6 mm height changes the external height only, not the internal assembly datums.

**Battery plug and switch.** JST PH plugs are not wired to one standard. The tested Typeractive 301230 (110 mAh) read −3.95 V with the red probe on the plug contact for J1 pad 1 and the black probe on the contact for pad 2. Check your plug before connecting it. J1 pad 1 is BAT+ and the meter should show a positive voltage. If the polarity is reversed, use a correctly wired plug or repin it with the battery unplugged. Insulate the first loose terminal before releasing the second. Seat both terminals and measure again. SW1 connects the battery when its lever is toward its pad 1: toward the USB end on the right half and toward the thumb keys on the left half.

Any **USB-C data cable** connects the keyboard to a computer for firmware transfer and charging; one cable serves both halves in sequence. It must carry data, not only charge. Check that the plug seats fully without forcing the case; on Color rim it stops about 1 mm short, at the frame wall, as described above.

For service, power off and disconnect USB first. Lift the display frame (Color rim: pull up at the USB end first) and use the [removal sequence](slim-flush.md) to expose and unplug the battery connector. Remove the caps, then the long plate screws and plate/Level upper shell, then the two short PCB screws and PCB before lifting out the battery. Lifting the frame alone does not release the battery. Reset is operated from the underside with a small tool through the recessed access hole.

See the [stack dimensions](level-stack.md) for the clearance between the two removable modules and the frame. The supplied 7.00 mm display connector puts the glass at **14.30 mm**, recessed 0.20 mm beneath the **14.50 mm** Solid/Level frame and shell plane; the Color rim frame lifts the display 0.20 mm and its face is at **14.85 mm**. That connector superseded the lower Samtec study without changing the battery, controller, key positions or PCB; the controller was raised later to its measured height.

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

For key centers and angles, see the [layout files and size drawings](variants.md). Run `python3 tools/check_layout.py` to compare the Flan36 key positions against the pinned Piantor reference.
