# Make it yours

Open [the 3D explorer](https://flankbd.com/explore/) and pick a swatch under **Design → Theme**. The 35 presets use named filaments for the case, frame and keycaps, and the model shows each filament’s finish; **Per half** applies one to a single half.

[Kokiri Forest](https://flankbd.com/explore/?theme=kokiri-forest) takes its palette from *The Legend of Zelda: Ocarina of Time*. With the Color rim case, forest green keys sit above an emerald plate. Blue and gold accent the thumbs and the display frames. In the Spanish selector, look for **Bosque Kokiri**.

Three presets are see-through:

- [Atomic Purple](https://flankbd.com/explore/?theme=atomic-purple) is the 90s handheld: Bambu PLA Translucent Purple with black and gray PLA Basic buttons and dark gray thumbs.
- [Bondi Blue](https://flankbd.com/explore/?theme=bondi-blue) is the 90s desktop: Bambu PLA Translucent Teal with ELEGOO PLA Translucent Crystal White keycaps.
- [X-Ray](https://flankbd.com/explore/?theme=x-ray) shows the switches, PCB, controller and battery: Bambu PETG Translucent Clear everywhere, with gray and orange PETG details.

All five finger columns share the same base color. Each thumb gets its own coordinated accent, mirrored between halves. In **Caps → Colors**, eight independent palettes use the same filament catalog: **Sunset rows** colors whole finger rows and **Arcade thumbs** puts its bright accents on the three thumbs. **Original** keeps matching green thumbs.

![Design → Theme in the explorer, with Per half open](images/revI-themes.png)

1. Choose **Both halves**, **Left** or **Right**.
2. Pick a theme. It changes colors while preserving shapes, keycap geometry and installed covers.
3. In **Base**, edit the base/rim and key plate. In **Frame**, edit the body and flush inlays. Every color also has a HEX field and **Copy** button.
4. Enable **Match frame and rim** for continuous color. Editing either linked color updates the other; with Level, the upper shell joins the linked base and frame color.
5. On a phone, tap **Print this design** at the bottom of the design panel. On desktop, open **Build → Print the parts**. Select the halves, contents, printer and print method, then choose **Download one 3MF**.

Under **Design → Theme → My spools**, mark the spools you own. **Printable** shows the themes covered by your inventory for the selected halves, kit contents and print method. Matches use the named filament and finish. Your inventory stays in this browser when you share a design.

**Themes from my spools** combines them part by part: base, plate, the four colors of the frame, keycaps and thumbs each take their own spool. It proposes up to 120 themes, best matches first: each uses four spools at most and differs from the others in its case, plate or keycaps. Lock a part to see more themes around it. The same spools and locks always give the same pages. The heart on each theme keeps it under **Favorites** at the top, and shows the ones you like as you go through the pages; **Save this mix** does the same for a design made by hand. To give them a direction, lock a part with its padlock, or tap its name and choose a spool; every proposal keeps the locked parts. The rows of **Filaments for this theme** have the same padlock, also for one half or for the keys that share a spool. **Choose and lock spools**, below the parts, opens the list of your spools. Tap one to leave it out of the proposals; it stays in **My spools**. Its padlock starts from the color instead: choose the parts it is for, for example gray only on the keycaps, and the proposals vary the rest with your other spools. Each frame is one multicolor print, so its colors share a polymer. The base, plate and keycaps print separately and can mix PLA, PETG and ABS.

The [six installed approved frames](frames-extra.md) have four solid-color regions. Talavera is the default. Each design has a matching global palette; **Restore design colors** restores the selected frame palette.

Changing shapes preserves customized colors. An untouched original design adopts the new shape's original palette. Frame and theme changes preserve cover visibility and the current inspection.

## Keep your configuration

Selections save automatically on this device. **Save configuration** downloads JSON for another browser or the FreeCAD configuration macro. JSON carries explicit colors, shapes and cover installation, so a preset name never changes an old saved design. Legacy JSON still loads.

To update an existing design to these colors, select its theme or cap palette again. Custom colors remain editable per key, row or column.

The [current collection checks](../validation/revI-approved-selection.json) cover native material exports, configuration migration and viewer behavior. The earlier [thumb-palette receipt](../validation/revI-thumb-themes.json) records the previous palette set.

Eye, Solo, camera and exploded views are inspection controls. They do not remove parts from the print kit. Unchecking **Printed display cover** does remove that cover from the selected assembly.

## Printable parts and joining

**Case + frames** exports each selected case, key plate and installed frame. For Level, the switch-retaining plate and raised upper shell export as one removable part. The **Kit with keycaps**, the default, also adds the internal parts the case needs. On Solid and Level it adds a printed switch-plate washer for each M2 × 6 fastener: three per half on Flan36, one or three more on the larger sizes. The Color rim switch plate rests on the PCB. It carries your keycaps too: each KLP Lamé file the design uses, unchanged, with `Keycaps/plan.csv` and a per-color list in the READ-ME. The combined 3MF places every selected keycap in the requested quantity. Both the online and offline explorer include the meshes. Commercial parts are excluded; [keycap fit guidance](customize.md#klp-lamé) remains separate.

Open the single 3MF **as a project** in Bambu Studio. Select **Case + frames** for just the bases, switch plates and installed display frames. Under **Printer**, choose your Bambu model and the installed **Nozzle** before downloading. The combined 3MF references the matching factory machine, standard process and filament profiles in Bambu Studio. Each Bambu Lab filament uses its own profile; the other brands use the generic profile of their material, with the selected color. When Studio has no profile of a material for the chosen printer and nozzle, **Plate preview** names it. Bambu Studio does not print ABS, ASA, PC or nylon on one plate with PLA, PETG or TPU, so those parts get separate plates. In Studio, confirm the AMS mapping and slice. **Generic 3MF** lets you choose the bed size and configure your printer in the slicer. The case follows Flan’s PCB and pinky stagger. A 36-key Corne uses a different layout.

In **Design → Theme → Filaments for this theme**, the preset already has assigned spools. Open the panel to pick a substitute, or apply suggestions to custom colors. For a custom palette, use **Choose filament** in the base, frame or keycap color editor. Search by commercial name or Bambu Lab color code, filter by brand, material, range or color family, and compare the nearest alternatives. The catalog uses the HEX values published by Bambu Lab, Polymaker, Prusament, Overture, SUNLU and ELEGOO, listed in [`filament-ranges.json`](../design/filament-ranges.json) with their sources. The presets use [Bambu PLA Basic](https://us.store.bambulab.com/products/pla-basic-filament), [Bambu PLA Matte](https://us.store.bambulab.com/products/pla-matte), [Polymaker Panchroma Basic](https://shop.polymaker.com/products/panchroma-pla) and [Panchroma Matte](https://shop.polymaker.com/products/matte-pla). The 2026-11-20 US stock snapshot qualified 132 one-kilogram colors sold on a spool or as a refill. Each preset matches its original colors to eligible manufacturer swatches in OKLab. The case and frame keep the nearest body color. The other colors minimize the combined squared distance while keeping frame artwork at least 1.5:1 against its body and preserving distinct colors within each frame and keycap palette. Repeated design colors share a spool across parts. The source palettes retain the original design colors; the picker also includes other catalog colors for people who already own them. Compare physical swatches in your light. **Save theme** downloads your colors and spool selections. **Open theme** applies them to another Flan while preserving its geometry. Sharing the full design also preserves spool assignments and print method.

| Print method | What the 3MF contains |
| --- | --- |
| AMS · multicolor | Registered frame artwork. Up to four spools per plate. Each plate selects layer or object sequence to balance bed changes and recurring color changes. |
| AMS · prefer by object | Frames use their body color. Parts sharing a spool can print together by layer. Different spools can print sequentially when the selected machine has enough clearance. |
| One spool per plate | Each plate groups parts by spool. Frames use the fused mesh in their body color. Reload between plates with either a manual feeder or an AMS. |

In **Plate preview**, choose a plate to see its actual parts and spools, the print sequence, and any space reserved for a prime tower. Select a part in the list to locate it on the bed. **Separate by spool** gives each keycap color its own plate or plates and preserves multicolor frame artwork. The counts compare the complete selected job. Bambu Studio estimates time and filament after slicing.

Choose **Keycaps only** to finish an existing case. The planner tests compact layouts for the actual size, halves and spools. It can print several keys from one spool as a multipart object and move to the next color on the same plate. It uses the printer’s head and gantry clearance for sequential printing. A generic bed uses layer printing. Multicolor layer layouts reserve room for the prime tower. Bambu Studio calculates the time and material when you slice.

Select a square bed of 180, 220 or 256 mm and review the arrangement on your actual printer. Color-matched designs and the two single-color methods reuse the base spool for switch-plate washers. The 3MF includes a plate-to-spool list under `Metadata/Flan/Filaments.csv`. **Individual files · ZIP** also carries the project at its root. Both the combined and individual 3MFs lay the case floor and switch plates flat, plates face up, except the Color rim plate, which lies face down so its visible face takes the bed's texture. In the combined project the Color rim base, plate and frame use 0.15 mm layers, so the rim and plate land exactly at 7.7 mm; the plate gets 0.1 mm elephant-foot compensation and the frame 4 walls and 100 % infill. The individual 3MFs carry no process settings: set these yourself. Frames are face down: on Game Boy, the decorated face has about 918 mm² of bed contact versus 151 mm² at the opposite face. A single rigid rotation preserves the artwork and all color volumes. The bed texture will appear on the finished frame. Switch-plate washers lie flat. The combined project enables slicer supports under the keycaps. Keycaps keep the touch surface up and the stems accessible for a fit check. Check one printed key for fit before printing a full set.

The [historical support study](slim-mount-study.md) includes experimental plates with integrated washers and bases with integrated saddles. These reduce loose parts, not height. They predate the current floor-mounted battery and Level shell; their separate downloads are comparison geometry, not replacements in the current print kit.

- The structural case uses three M2 × 6 and two M2 × 4 screws per half. The screws cut their own thread in the printed Ø2.1 mm pilots; print the M2 sample first.
- The Color rim frame holds the display by pressure and clips onto the case: two preloaded clips at the USB end and one at the south end. [Display frame and service](build.md#display-frame-and-service).
- The Solid and Level frames rest over the display, without magnets or clips.
- The [M2 thread coupon](../mechanical/revI/coupon-m2-thread.stl) is the fit sample for the screws.
- A color or theme does not change the joining method; the case style does.

The ZIP includes the selected geometry, JSON and a manifest with quantities, source hashes, units, colors and joining details. STL coordinates are the unchanged native assembly coordinates, in millimetres. Prepare orientation, supports, tolerances and your actual filament in the slicer.

Print [fit coupons](cases.md) before a complete set.

## Color 3MF

Decorated frames export as **multipart 3MF assemblies**: one recessed shell and separate closed volumes for the three inlay colors. All parts share one transform, so the inlays stay registered to their pockets. All colors finish at the frame face: **14.50 mm** on Solid and Level, **14.85 mm** on Color rim. The five approved R4 frames use 0.4 mm surface inlays with 1.0 mm backing outside the display relief, a 0.865 mm through-color collar and a 0.4 mm through-color pin cover. Rejected shapes are excluded from the active viewer and its print kit. Hanafuda uses its exact approved R8 paths with the same construction. See the [construction rules](frames-extra.md).

These are complementary volumes for **co-printing**, not separately printed press-fit inserts. Use compatible colors of the same material and test their bonding on a small sample. The kit also includes the original aligned material STLs and a fused single-material STL. The fused file has a plain surface and cannot reproduce the color pattern by geometry alone.

The generic files contain no printer or process profile. The manifest records the common bed translation, colors, material roles and source hashes.

**Check the filament assignments in Bambu Studio.** Map **body, detail, accent and secondary** to the manifest colors and keep the material volumes together as one multipart object. Inspect the sliced inlay layers before printing.

Keycaps are included in global themes. For independent colors, row/column patterns and portable personal palettes, use [Caps → Colors](customize.md#keycap-colors). Selecting another keycap shape preserves its assigned color.

The profile index comes from Bambu Studio 2.9.1.70 (BBL 02.09.00.74). Regenerate it with `python3 tools/build_printer_presets.py /Applications/BambuStudio.app/Contents/Resources/profiles`. The generator checks machine, nozzle, process and filament compatibility against the vendor manifest. The filament catalog comes from `python3 tools/build_filament_catalog.py` with the same folder. [Bambu Studio system profiles](https://github.com/bambulab/BambuStudio/tree/v02.09.01.70/resources/profiles/BBL)
