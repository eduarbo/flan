<img src="docs/images/branding/flan-lockup.png" alt="Flan" width="300">

# Flan Keyboard

**Homemade, like a good flan.** Flan is an open-source, low-profile wireless split keyboard for DIY builders. All four sizes (36, 42, 46 and 54 keys) use Choc v1 hot-swap switches and ZMK firmware. It has interchangeable cases, display frames, 35 themes and per-key colors.

[Leer en español](README.es.md)

**[flankbd.com →](https://flankbd.com/)** · **[Explore and customize in 3D →](https://flankbd.com/explore/)** · **[Displays and firmware →](https://flankbd.com/configure/)** · **[Parts and buying links →](docs/parts.md)** · **[Order PCBs →](docs/electronics.md#order-the-two-pcbs)** · **[Build guide →](docs/build.md)** · **[Edit in FreeCAD →](docs/freecad.md)**

![Flan36 in the EVA-01 theme with its layers apart: keycaps, switches, PCB, controller, display and frame](docs/images/revI-assembled.png)

| [Home page](https://flankbd.com/) | [3D explorer](https://flankbd.com/explore/) |
|---|---|
| ![The Flan Keyboard home page: a live model beside size, theme, case, keycap and frame choices](docs/images/site-home.webp) | ![The 3D explorer: Design beside the model, with Parts and Build as the other modes](docs/images/site-explorer.webp) |

**[Four sizes](docs/variants.md)** — Flan36 (3 × 5 + 3 per half) is the reference. Flan42 adds the outer pinky column, Flan46 a number row and Flan54 both. Every size keeps the thumbs and the bay, and has routed PCBs, six silkscreen editions, the three case styles and ZMK firmware. Pick one in the explorer under **Design → Size**.

**[Silkscreen editions](docs/electronics.md#editions)** — Asanoha, Kikkō, Sayagata, Seigaiha, Meandro and Vías: six all-over back patterns around the Flan signature, one Gerber package each. Preview them with JLCPCB's seven solder-mask colors under **Design → PCB**, which links the matching ZIPs.

**[Themes and print kits](docs/themes-printing.md)** — Thirty-two coordinated themes, personal keycap palettes, linked rim/frame colors and selected STL/3MF parts.

**[Lower, level stack](docs/level-stack.md)** — The Solid and Level frames and Level's removable switch-covering shell reach 14.50 mm, with the glass 0.20 mm below them; the Color rim frame reaches 14.85 mm. The display uses its supplied 5 mm socket + 2 mm header.

**[Case styles](docs/cases.md)** — Level, Solid and Color rim; actual meshes in the explorer. Color rim has a clip-on display frame in the six frame designs.

**[Using the explorer](docs/viewer.md)** — Design, Parts and Build beside the model (Build lists every part, PCB, print file and firmware for your design), a phone sheet with the home page's tabs, share links that open your exact keyboard, English and Spanish. [Port refinement and verification](design/reviews/interaction-refinement.md) documents the restored frame wall around USB and power access, including the retained cable and switch clearances.

**[Displays and firmware](docs/configurator.md)** — The configurator's firmware draws a design on each nice!view: Bongo Cat and an aquarium to start, Ramiel, a sonar, a heat map and small games among others. [Try them in the browser](https://flankbd.com/configure/), drawn by the firmware's own C code, and edit keys and layers there; compiling and installing that firmware needs the local configurator on a Mac. The published UF2 files show ZMK's status screen.

Flan is a low-profile wireless split keyboard by [Eduardo Ruiz](https://github.com/eduarbo). Its original CAD is designed by Eduardo; Flan36 has five columns and three thumb keys per half.

- **KLP Lamé choices:** all 38 Choc-stem variants catalogued; 28 qualify in at least one position. The explorer checks complete combinations and exports a configuration for FreeCAD.
- **Display frames:** on Color rim the frame holds the display and clips onto the case; on Solid and Level it rests over the display; [frame and service](docs/build.md#display-frame-and-service). Talavera (default), Game Boy, SNES, 2000s Phone, iPod and Hanafuda. Up to four solid colors in flush inlays, with matching rim and key palettes.
- **Keycap colors:** paint all keys, rows, columns or individual keys; save and share your own palettes.
- **Free tools:** KiCad for electronics, FreeCAD for the case, StepUp for exchange. Editable source, STEP/STL, offline explorer and GLB included.
- **Hardware:** Choc v1 hot-swap, two nice!nano controllers and two nice!view displays.

The PCBs of every size pass DRC, schematic parity and ERC with no unconnected items. Each size has three [ZMK firmware builds](docs/firmware.md), for two displays or a left-only display. [Fabrication files and verification](docs/electronics.md) are included.

**First build:** [purchasing sequence and checks](docs/first-build.md). **Introducing Flan:** [copy and images](docs/launch.md).

| Level | Solid | Color rim |
|---|---|---|
| ![Level case in deep teal, its upper shell covering the switches](docs/images/revI-case-level.png) | ![Solid case in deep teal](docs/images/revI-case-solid.png) | ![Color rim case, red base and dark plate](docs/images/revI-case-rim.png) |

![Asanoha edition on a black solder mask, both boards seen from below in the explorer](docs/images/revI-pcb-underside.png)

**[Keycaps and frames](docs/customize.md) · [Design](docs/design.md) · [Build](docs/build.md) · [CAD files](docs/cad.md) · [Explorer](docs/viewer.md) · [Progress](docs/progress.md)**

Flan36 is inspired by [Piantor by beekeeb](https://github.com/beekeeb/piantor) and keeps its 36 key positions and angles; Eduardo designed the wireless PCBs, cases and frames and wrote their ZMK shield configurations and keymaps. The viewer uses [KLP Lamé by braindefender](https://github.com/braindefender/KLP-Lame-Keycaps). [Credits and licenses](ATTRIBUTION.md). [Contributing](CONTRIBUTING.md).

## Support Flan

Flan is free to build. If it is useful to you, [support it on Ko-fi](https://ko-fi.com/eduarbo): it funds prototypes, test boards and new sizes.

## License, trademark and official kits

Build, modify, share and sell Flan under [GPL-3.0-or-later](LICENSE), with the third-party terms listed in [ATTRIBUTION.md](ATTRIBUTION.md). The license covers the files, not the **Flan** name and logos: products sold under the Flan name or carrying its marks need permission. Official kits come only from Eduardo or licensed sellers. [Trademark policy and official kits →](TRADEMARKS.md)
