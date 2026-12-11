# Design with free tools

**KiCad for the circuit. FreeCAD for the case. StepUp to bring them together.**

## Start here

1. Download the [complete repository ZIP](https://github.com/eduarbo/flan/archive/refs/heads/main.zip) and unzip it.
2. Install [FreeCAD](https://www.freecad.org/downloads.php) and [KiCad](https://www.kicad.org/download/).
3. In FreeCAD’s Addon Manager, install [KiCad StepUp](https://github.com/easyw/kicadStepUpMod).
4. Download [`Flan36.FCStd`](https://github.com/eduarbo/flan/releases/download/cad-files/Flan36.FCStd) (about 100 MB) and open it. Importing STEP instead loses the editable history. In a git checkout, `python3 tools/cad_file.py fetch` puts it at `mechanical/revI/Flan36.FCStd`, where the tools expect it.

The source opens and recomputes without StepUp, CadQuery or custom Python proxies. StepUp is only needed for exchange with KiCad. KLP keycaps and the 36 linked Choc v1 instances are meshes. The nano, display and standard switches have separate nominal visual parts; some connectors remain dimensional reserves. [Component sources and limits](../components/README.md).

The current assembly uses the **7.00 mm socket/header pair supplied with nice!view**: display PCB underside **Z12.40 mm**, glass top **Z14.30 mm**, and Solid/Level frame and Level roof **Z14.50 mm**; the Color rim frame face is **Z14.85 mm** and holds the display 0.20 mm higher. The two SL-19 sockets and BBL-E headers place the controller underside at **Z9.2862 mm** (`U1Connector.BoardBottom`), 3.8862 mm above the main PCB at Z5.40 mm. The first build measured 3.88 mm. The original `MCUBottom` datum remains at 9.28 mm to preserve the printed USB openings. This supersedes the 6.09 mm Samtec connector study and its 13.59 mm roof; use the [current purchasing and soldering instructions](parts.md#removable-connectors) with the current source.

## U1 in the assembly

Each half has **MCUSockets** (two SL-19 sockets on the PCB) and **MCUHeaders** (two BBL-E strips soldered to the controller). Hide the controller and its headers to inspect the 24 socket openings. The old riser remains a hidden construction reference. It intersects the new carriers and is excluded from the assembly STEP and print kit. [Physical checks](level-stack.md#controller-clearance).

## Navigate the assembly

The tree contains **Parameters**, **Left** and **Right**. Select a part and press **Space** to hide or show it. Expand **Construction** for sketches and operations. Each half has an **ActiveFrame** link to one of six approved cover designs (historical alternatives remain under Construction); an **ActiveBattery** link selects Adafruit 1570 or 301230. Hidden alternatives do not represent extra installed parts. The Color rim parts are separate objects: `RimFrame_<style>` with its color volumes, and the installed `RimBaseInstalled` and `RimPlateInstalled`; a `CaseStyles` property on each part lists the case styles that use it.

For keycaps, frame styles and colors, use the [configurator and companion macro](customize.md#save-a-configuration-for-freecad). Keep a personal copy with **File → Save As** before editing dimensions.

## Three editing examples

### 1. Change the cover

In **Parameters**, increase `FrameTop` by **0.4 mm** and recompute. The cover and its co-printed color volumes follow the new roof together; ordinary inlays remain 0.4 mm deep. No decoration rises above it. Save, close and reopen to confirm the change, then restore the original value. This applies to the published frames; the Color rim frames are static shapes derived by `tools/freecad/rim_frame.py` and do not follow `FrameTop`.

`FrameRoof` controls roof thickness and `WindowMargin` the nominal clearance around the glass. The current reference uses **1.4 mm** and **0.10 mm**, respectively. The glass opening is centered on both axes. After editing them, print a fit sample. Preserve the shared cavity and mounts when editing an outline, and use the recorded artwork master for the color partitions.

### 2. Move the display

Hide the active frame and keycaps. Change `DisplayShiftY` from **2.4 to 3.4 mm**. The complete display, mating contacts, retained socket, solder reserve, sled, service clearances and window move together. Do not drag the glass alone. Restore 2.4 mm before comparison with the published PCB.

Approved artwork keeps its fixed case coordinates. A moved or enlarged window clips its color partitions to the edited shell; it does not stretch the motif. The installed Color rim base, plate and frames do not follow parametric edits until they are derived again.

`MCUShiftY`, `MCUBottom`, `BatteryShiftY`, `BatteryBottom` and plate dimensions provide other controls. **Moving a part in FreeCAD does not update KiCad footprints or traces.**

### 3. Inspect the PCB with StepUp

Open `hardware/revI/flan36-left.kicad_pro` in KiCad. RevI matches the chosen contour and adds battery/magnet clearances. The current slim interfaces use a 2 mm JST PH footprint at J1, a bottom-mounted reset at SW2, and the revised battery opening. All key transforms remain unchanged and switches stay locked. Both boards are routed; the [right-half GPIO remap](electronics.md) is shared by its schematic, PCB and firmware.

The project-relative STEP files show the current nominal component models in KiCad's 3D Viewer. Their source, colors and placement are checked without changing footprints. The side-entry battery connector is a nominal reconstruction; see the [component guide](../components/README.md).

In StepUp, enable **Virtual models**, keep **Grid Origin**, include holes from **0 mm**, and apply no outline tolerance. The boards’ grid origin is explicitly **(10, 10) mm**. In a new FreeCAD document, use **Load KiCad PCB**.

Work on a copy for **Pull Sketch from PCB** / **Push Sketch to PCB**. The historical revF exchange example moves only the battery opening’s rear edge from KiCad **Y 46.95 to 47.45 mm**, along with its two connecting segments. Reopen the copy in KiCad and verify that switch centers, angles, pads, connectivity and the outer contour are unchanged. This demonstrates exchange, not an approved battery-opening improvement.

The native assembly uses **X = KiCad X, Y = −KiCad Y**, with PCB top at **Z 5.4 mm**. To overlay a StepUp import for inspection, move its complete group by **X +10, Y −10, Z +5.4 mm**. Preserve the original import for pushing back. The right half’s **161 mm X separation** in the assembly is visual only and must never be written to its PCB.

## Export the right file

| Format | Use |
|---|---|
| FCStd | Editable mechanical source and assembly history |
| KiCad project / schematic / PCB | Editable circuit, layout and routing |
| STEP | Solid geometry for other CAD tools; no full feature history or KLP meshes |
| STL | Individual part for slicing; check orientation and fit first |
| GLB from the viewer | Visual assembly with selected keycaps and frames, in meters |
| Configuration JSON | Keycap variants, rotations and individual colors; case/frame colors and battery profile; not manual shape edits |

Select a part and use **File → Export**. Store exports outside the reference folders and keep the edited FCStd. The generation scripts rebuild the reference from scratch and overwrite its files; do not run them over manual work.

Both routed boards have **zero DRC/ERC/parity violations and zero unconnected items**; the configured copper-to-edge clearance remains **0.50 mm**. The selected connector geometry is specified. [CAD reproduction and validation](cad.md).

## Interchangeable cases

[Level, Solid and Color rim](cases.md) are native source bodies; the Color rim base and plate are installed from theirs (see [Color rim case and frame](cad.md#color-rim-case-and-frame)). Level combines the switch plate and raised upper shell in one removable part; its upper edge follows `FrameTop`. The configuration macro changes `ActiveTray` and `ActivePlate` per half. `DisplayCoverInstalled` records whether to include the printed frame; JSON import applies the corresponding visibility, and export honors this property. Save a custom FCStd copy to retain your choices. The property represents installation, independently from temporary eye visibility.

The base and the frames carry no magnets: the base has solid posts under the PCB and Ø2.1 mm screw pilots. The Color rim frame holds the display and clips onto the case; the Solid and Level frames rest over the display. See [the base after the first printed build](cad.md#base-after-the-first-printed-build) and [display frame and service](build.md#display-frame-and-service).
