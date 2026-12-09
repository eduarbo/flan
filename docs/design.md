# Design

Keep Flan36’s key arrangement, a thin key area and serviceable electronics.

| Choice | Reason |
|---|---|
| 3 × 5 + 3 keys per half | Remove the unused outer column without changing the remaining centers or angles |
| Choc v1 hot-swap | Low-profile, replaceable switches |
| Two nice!nano controllers, ZMK firmware | Wireless halves and host connection; USB-C for charging/programming |
| Battery below controller, display above | Concentrate electronics in the existing 24 mm bay |
| Screwed PCB, no internal battery parts | Neither the battery pouch nor display glass carries the stack |
| Interchangeable opaque display frames | Hide the stack and customize its appearance without moving keys |

Choose footprints that can accept readily available substitutes. Document the pad arrangement, contact behavior and case clearance so builders can source an equivalent locally. The [SW1 and SW2 fit checks](parts.md#power-and-reset-switches) show how to evaluate an alternative before soldering.

## The stack

The cell lies on the case floor and passes through a **12.5 × 34.4 mm opening with a local rear lead notch** in the PCB; no printed locator or cage holds it. One cavity accepts the nominal Adafruit 1570 and 301230 envelopes; select either in the viewer or FreeCAD. Each battery profile has two continuous nominal 105 mm lead paths with its own cell-end transition. [Battery dimensions and sources](parts.md#battery).

The case is **116.75 × 94.57 mm per half**. Five stepped column tops, an orthogonal pinky foot and a shallow rounded recess follow the reference. Straight lower faces remain parallel to each thumb key, joined by **local tangent arcs**. The outside thumb flank stops at the LCD panel edge. The 21 control corners use locally bounded radii, including R2.4 finger corners where space permits. Checked exposed faces retain a **4.75 mm** margin from the switch opening to the plate edge. Fasteners stay within existing material. Both halves are exact mirrors; all 36 switch centers and angles remain unchanged.

Choose [Level, Solid or Color rim](cases.md). These are different base/plate geometries on the same stack, each with the six display-frame designs; Color rim has its own version of each frame, which holds the display and clips to the case. The printed display cover can be omitted while retaining the display and structural supports.

![Measured exterior rim](images/revI-rim.png)

The key plate top is **7.6 mm** on Solid and Level. On Color rim the plate is 2.3 mm thick, rests on the PCB and reaches **7.7 mm**, level with the rim. Plain and decorated frames share one roof height, with no raised decoration. See [current stack dimensions](level-stack.md). The electronics bay remains **24 mm wide**; illustrative feet add 1.2 mm. The frame ends at Y=67 mm while the low base/plate continue to the thumb. The power-switch reference is now recessed 0.1 mm inside the straight X=135 mm flank; on Color rim it is moved through a window in that wall, with a toothpick or a fingernail.

The frame now shares the case's **R2.4 north/outside corner** beside USB, including its tangency points. The former independent R1.2 frame corner projected about **0.497 mm** beyond that curve. The cavity, plate clearance and beveled lips follow the corrected corner; the case and PCB outlines stay unchanged.

![The corner beside USB on the actual Color rim case and frame meshes](images/revI-corner.png)

### Can the stack be thinner?

The [slim, flush redesign](slim-flush.md) lowers the display and replaces the tall generic battery-connector reserve with a dimensioned side-entry JST PH pair. It also reroutes the leads and moves reset to a recessed underside access.

All decorative colors finish at the same roof height. The selected KLP Lamé caps still reach **17.87 mm**, excluding feet; this update lowers the electronics enclosure rather than the keycap tops.

The [historical support study](slim-mount-study.md) retains its original rejected candidates. Integrating washers or saddles reduces loose parts but gave **zero height reduction**. The current design keeps its remaining printed supports, the display support and the Solid and Level washers, independently replaceable.

### Display frame, independent structure

The display frame is a removable cover that lifts vertically and carries no battery or structural load. On Color rim it holds the display by pressure and clips to the case: two preloaded clips at the USB end, either side of the connector, and one at the south end, into the plate's opening. On Solid and Level the published frame rests over the display, without magnets or clips. Five internal M2 fasteners per half retain the plate/PCB independently, with no added perimeter lobes. Three use 6 mm shafts; the two short ones use 4 mm shafts and sit under the frame on Solid and Level; on Color rim their heads sit on the PCB, in Ø4.6 mm holes through the plate.

The screws cut their own thread in the printed Ø2.1 mm pilots, so the guide has no tapping step; the M2 sample is printed first. [Assembly sequence and coupon](build.md#display-frame-and-service).

## One or two displays

The CAD shows two nice!view displays; a single left display is an option, with the right-hand no-display firmware. With the published firmware the central display shows the keyboard state and the peripheral display its own status. [nice!view setup](https://nicekeyboards.com/docs/nice-view/getting-started/).

nice!view is a reflective memory LCD. OLED improves dark-room visibility but uses more power; e-paper favors mostly static images and needs different mounting and firmware. These are alternatives to redesign around, not drop-in replacements. [Display specifications](https://nicekeyboards.com/docs/nice-view/).

## Modularity

Switch sockets, removable controller/display connectors, a battery connector, lift-off display frames and independent screws allow servicing after initial soldering. The Solid and Level frames are separate from the display support; the Color rim frame holds the display itself. Service electronics with power off and USB disconnected; removable connectors are not a proposal for live module hot-plugging.

## CAD views

![RevI top view with 36 KLP Lamé keycaps and two display frames](images/revI-top.png)

![RevI side profile](images/revI-side.png)

![RevI exploded stack with removable opaque cover](images/revI-stack.png)

These views come from the exported geometry. Electronics, switch bodies, keycap seating, screws and feet are nominal references. [Source files](cad.md).
