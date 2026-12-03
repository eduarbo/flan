# Pick a case

Flan42, Flan46 and Flan54 have the same three styles, built from this case; see [their cases](variants.md#cases).

[Open the 3D explorer](https://flankbd.com/explore/) → **Design → Case** → choose a thumbnail. **Per half** applies a style to one half, so the halves can differ.

![Level case with flush glass and frame](images/revI-case-level.png)

| Solid | Color rim |
|---|---|
| ![Solid](images/revI-case-solid.png) | ![Color rim](images/revI-case-rim.png) |

| Design | Geometry | Suggested finish |
|---|---|---|
| **Level** | Switch-covering removable upper shell at the 14.50 mm frame plane | Match upper shell and frame |
| **Solid** | Full plate over a continuous sidewall | Deep teal |
| **Color rim** | 0.9 mm wide rim flush with the 2.3 mm plate at 7.7 mm, 1.1 mm plate inset, 0.2 mm joint; clip-on display frame, M2 screws in all five mounts | Red base + black plate |

All three follow the same key positions. Straight thumb faces stay parallel to their keys; tangent arcs soften their joins. Finger corners use up to R2.4, reduced locally at short steps. The pinky backbone remains 90°. No screw adds an outward bulge, and the thumb flank stays within the display-panel edge.

The shared outline is **116.75 × 94.57 mm per half**. Its 4.75 mm straight-face allowance protects the existing pads on both boards. The Color rim changes the visible plate edge without reducing that PCB budget. Every style keeps at least 1.3 mm of nominal sidewall away from intentional service openings and the same 1.4 mm floor. On Color rim the clip groove inside the north wall leaves 0.85 mm of wall behind it, and SW1 is moved through a window in the east wall.

The **Level** upper shell and frame share the **14.50 mm** plane; the display glass is recessed 0.20 mm at **14.30 mm**. The original 1.3 mm switch-retaining plate is incorporated into the same removable part, using the three existing screws. Remove the caps to reach them. Upper openings are sized from the admitted KLP travel envelopes; the selected caps still reach about 17.87 mm. [Stack dimensions and connector](level-stack.md).

## Color rim

The Color rim case and its display frame cover all four sizes and both halves.

- **Base.** The wall runs at the rim top all round, the controller end included; the rim top is 7.7 mm (was 7.6). The three station posts end flat at 6.15 mm; nothing goes into their Ø2.4 mm sockets. Two grooves inside the north wall (USB end), one either side of the USB connector, take the frame's clips, with 0.85 mm of wall behind them and no opening outside; the wall under the connector stays whole. In the inner side wall (east on the left half, west on the right), a relief open at the top takes the tip of SW1's lever as the PCB goes in, and a 6.2 × 1.65 mm window through the wall lets you move the switch with a toothpick or a fingernail. The base's five Ø2.1 mm pilots take the M2 screws.
- **Plate.** 2.3 mm thick (was 1.3 mm), resting on the PCB from Z5.4 to Z7.7 mm, with Ø4.6 mm holes through it for the two short screws' heads (H4, H5), which sit on the PCB. Print it face down: its visible face takes the bed's texture, and 0.1 mm elephant-foot compensation keeps the first layer true to size. A groove in the edge of its opening, at the frame's south end, takes the frame's south clip. No printed spacers or washers.
- **Display frame**, one per style (Talavera, Game Boy, SNES, 2000s Phone, iPod, Hanafuda), each with its color regions. It holds the display by pressure: the display goes in from below, tilted, flex end first under two fixed ledges, then its pin end is pressed in until both long sides click. Two clips at the USB end, short arms either side of the connector, click into the north-wall grooves, and a beam inside its south side, over the heads of the two short screws, carries its tooth on a rigid bridge into the groove in the plate's opening; all three stay preloaded 0.15 mm, pulling the frame down onto the case. A foot just over the west station and one just over the PCB at the south-west corner stop it from tipping. Nothing of the frame passes under the connector or the controller and nothing goes into a socket, so the frame goes on and off straight up. The skirt goes inside the case wall; above the rim top the frame's outer wall is flush with the case wall. The face is at 14.85 mm (was 14.50), holding the display 0.2 mm above its seated height. The USB opening is a rounded 9.6 × 3.9 mm opening tight round the receptacle; inside, up to the connector's middle, the wall is cut back in front of its mouth so the opening's lower corners clear it when the frame lifts. With the frame installed the printed display support and electronics cover are not used; without it, print the display support as before.
- **Screws.** All five per half: M2 × 6 in H1–H3, their heads on the plate's top, and M2 × 4 in H4 and H5, their heads on the PCB under the frame's south end. Any M2 head up to Ø4 × 2 mm fits: socket caps (DIN 912 / ISO 4762) or low heads. The south clip pushes up on the plate between H4 and H5, about 10 N; the plate passes that push through the switches to the PCB, and H4 and H5 hold the PCB there, so both must be fitted.

Assembly, forces and service: [display frame and service](build.md#display-frame-and-service). The electronics end is identical in every size. [Model checks and source](cad.md#color-rim-case-and-frame).

## Open or covered

Uncheck **Printed display cover** to expose the current stack. The display, controller, battery and structural supports remain; the printed cover is omitted. On Color rim the printed display support returns in place of the frame. Choose any display frame to reinstall it. This is the wireless nice!nano/nice!view stack, not the Raspberry Pi Pico arrangement in the inspiration photo.

![Color rim with the display stack exposed](images/revI-case-rim-open.png)

**Eye / Solo** only change visibility. **Printed display cover** changes the saved assembly. Both choices are reversible, but only the assembly choice affects exported GLB and FreeCAD configuration.

## Edit and print

For Flan36, the optional [common M2 screw variant](common-fasteners.md) enlarges the hidden head pockets for ordinary socket-cap screws; the Color rim case already takes them. Choose it in the explorer under **Build → Buy the parts → Screws**; the low-head reference screws remain the default.

Download [Flan36.FCStd](https://github.com/eduarbo/flan/releases/download/cad-files/Flan36.FCStd) and use the [FreeCAD guide](freecad.md). `ActiveTray` and `ActivePlate` link to native `Case_solid`, `Case_rim` or `Case_level` bodies. Edit their source sketches and boolean operations under **Construction**. The Color rim base and plate are installed shapes (`RimBaseInstalled`, `RimPlateInstalled`) derived from their parametric bodies, which they keep as `ParametricSource`. No custom Python proxy is needed to reopen the document.

[All case parts](../mechanical/revI) use `left-case-{solid,rim,level}-{base,plate}.{step,stl}` and matching `right-` names. The Color rim frames are `{left,right}-frame-<style>-rim[-<role>].{stl,step}`. Exported parts retain assembly coordinates. The viewer saves per-half case and cover choices in JSON; import that JSON with the configuration macro. JSON without case settings inherits the current default with covers installed. The assembled GLB includes the selected meshes, including when view layers are hidden.

Print the base and plate separately for contrasting colors; a multicolor printer is optional. Print the Color rim base, plate and frame at 0.15 mm layers so the rim and plate land exactly at 7.7 mm; the plate and the frame face down. Use the existing [fit coupons and rebuilding commands](cad.md) before a full shell. The raised rim is real geometry.
