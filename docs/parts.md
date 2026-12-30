# Parts and buying guide

**Hold U1 purchases.** [Test samples first](#removable-connectors).

**Use [Build in the explorer](https://flankbd.com/explore/) for your configuration’s itemized list, supplier links, quantities and CSV export.** The reference below documents the component selections.

**One complete split keyboard. Quantities cover both halves of Flan36; [other sizes](#quantities-by-size) change only the per-key parts and a few screws.**

This is the purchasing BOM for the revI boards, an original design by Eduardo Ruiz. The display uses the connector supplied with nice!view; the controller uses two pairs of [socket strips and fixed headers](#removable-connectors) per half. Assembly: [build guide](build.md).

[Custom PCBs](electronics.md) · [Quantities by size](#quantities-by-size) · [Typeractive shopping list](#typeractive-shopping-list) · [Power and reset switches](#power-and-reset-switches) · [Controllers](#controllers) · [Displays](#displays) · [Switches](#switches-and-hot-swap) · [Battery](#battery) · [Connectors](#removable-connectors) · [Small parts](#small-electrical-parts) · [Printed parts](#printed-parts)

**First build:** follow the [purchasing sequence and checks](first-build.md). [Supply check, 2026-10-20](#supply-check-2026-10-20).

**Custom PCBs: 1 left + 1 right**, two layers, 1.6 mm FR4, nominal 1 oz copper. Download the [left fabrication ZIP](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/revI/fabrication/flan36-left-revI-prototype.zip) and [right fabrication ZIP](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/revI/fabrication/flan36-right-revI-prototype.zip), then follow the [ordering settings](electronics.md#order-the-two-pcbs). The supplied pin maps differ between halves; neither board is interchangeable with Piantor or the historical placement studies.

## Quantities by size

Everything not listed here is the same for every size: two controllers, two displays, two batteries, two power switches, two reset buttons, the controller connectors, feet and cable. Typeractive sells switches, sockets and diodes in packs of ten. The pack counts below include at least four spares. DigiKey also sells the diodes by the piece.

| | Flan36 | Flan42 | Flan46 | Flan54 |
|---|:-:|:-:|:-:|:-:|
| Keys per half | 3 × 5 + 3 | 3 × 6 + 3 | 4 × 5 + 3 | 4 × 6 + 3 |
| Choc v1 switches | 36 · **4 packs** | 42 · **5 packs** | 46 · **5 packs** | 54 · **6 packs** |
| Choc hot-swap sockets | 36 · **4 packs** | 42 · **5 packs** | 46 · **5 packs** | 54 · **6 packs** |
| 1N4148W diodes · Typeractive | 36 · **4 packs** | 42 · **5 packs** | 46 · **5 packs** | 54 · **6 packs** |
| Same diodes · DigiKey Cut Tape | 36 pieces | 42 pieces | 46 pieces | 54 pieces |
| KLP Lamé keycaps (printed) | 36 | 42 | 46 | 54 |
| M2 × 6 screws | 6 | 8 | 8 | 12 |
| M2 × 4 screws | 4 | 4 | 4 | 4 |
| Printed spacers (Solid, Level; none on Color rim) | 6 | 8 | 8 | 12 |
| PCB fabrication ZIPs | [left](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/revI/fabrication/flan36-left-revI-prototype.zip) · [right](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/revI/fabrication/flan36-right-revI-prototype.zip) | [left](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/flan42/fabrication/flan42-left-prototype.zip) · [right](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/flan42/fabrication/flan42-right-prototype.zip) | [left](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/flan46/fabrication/flan46-left-prototype.zip) · [right](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/flan46/fabrication/flan46-right-prototype.zip) | [left](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/flan54/fabrication/flan54-left-prototype.zip) · [right](https://raw.githubusercontent.com/eduarbo/flan/main/hardware/flan54/fabrication/flan54-right-prototype.zip) |

Every key has its own diode. The added fasteners (H6 on Flan42, H7 on Flan46, H6–H8 on Flan54, per half) copy H1 or H2, so they take M2 × 6 screws and, on Solid and Level, a printed spacer. [The Flan family](variants.md)

## Typeractive shopping list

| Item | Quantity / store selection | Assembly note |
|---|---|---|
| [nice!nano v2](https://typeractive.xyz/products/nice-nano) | **2 units** | Use the [matched U1 strips](#removable-connectors) and check frame clearance |
| [nice!view](https://typeractive.xyz/products/nice-view) | **2 units** | Use each display's supplied 5-pin socket and header; 7.00 mm board separation |
| [Choc v1 switches](https://typeractive.xyz/products/choc-switches) | **4 packs of 10**; Pro Red baseline | 36 required, 4 spares |
| [Kailh hot-swap sockets](https://typeractive.xyz/products/hotswap-sockets) | **4 packs of 10; select Choc** | Do not select MX |
| [1N4148W SMD diodes](https://typeractive.xyz/products/smd-diodes) | **4 packs of 10** | Semtech 1N4148W, SOD-123. Align the cathode band with the PCB marking. |
| [Battery jack](https://typeractive.xyz/products/battery-jack) | **1 pack of 2; white** | JST S2B-PH-K-S side-entry reference; 2 mm nominal footprint |
| [Power switch](https://typeractive.xyz/products/power-switch) | **1 pack of 2** | SW1, Alps SSSS811101, rated 0.3 A. [Rating and fit](#power-and-reset-switches) |

No additional display connector pack is needed. See the switch options below and the DigiKey list for the controller connectors and battery.

As an alternative to the Typeractive diode packs, DigiKey sells [SMC Diode Solutions 1N4148W in SOD-123, Cut Tape 1655-1N4148WCT-ND](https://www.digikey.com/en/products/detail/smc-diode-solutions/1N4148W/6022450). Enter the number of individual diodes you want. Either supplier covers the full diode row. For Flan54, 54 pieces covers the build and 60 leaves six spares. Compare the total at the displayed price breaks, including shipping if this adds another store.

## Power and reset switches

Each Flan size uses **one SW1 and one SW2 per half**. Choose one offer per row. If you already have switches or find an assortment, use the checks below to match the board and case. Compare the delivered price for the parts you need.

| Control | Pack | DigiKey alternative by the piece |
|---|---|---|
| SW1 · battery power | [Alps SSSS811101](https://typeractive.xyz/products/power-switch) · Typeractive pack of 2 | [The same Alps SSSS811101](https://www.digikey.com/en/products/detail/alps-alpine/SSSS811101/19529062) · order 2 |
| SW2 · reset | [uxcell 5 × 5 × 1.5 mm, 30 tactile buttons](https://www.amazon.com/dp/B07HCF49KC) · Amazon US, use 2, terminal spacing unverified | [E-Switch TL3342F160QG/TR](https://www.digikey.com/en/products/detail/e-switch/TL3342F160QG-TR/379003) · order 2 |

**SW1 rating.** The battery charges and discharges through SW1, and the nice!nano v2 charges at up to 100 mA with BOOST open. Use a switch whose maker rates it at **0.3 A DC or more**. Alps rates the SSSS811101 at 0.3 A, 5 V DC, for 10,000 cycles at that load. Do not use an MSK-12C02 or an unbranded lookalike: [Shou Han rates its MSK-12C02 at 50 mA](https://files.keeb.supply/products/MSK12C02/datasheet.pdf). The Gikfun AE1073 and Ovenot MSK-12C02 packs listed here until December 2026 were removed because no maker rating was found for them. If you have one of those packs, fit the Alps switch instead, and replace a switch from them that is already soldered.

**SW1 fit.** On its drawing, the Alps contacts, guide pins and mounting tabs match the Flan pads and holes: contacts 3.0 mm and 1.5 mm apart, Ø0.8 mm pins 3.0 mm apart in Ø0.9 mm holes. Its lever has the length and travel of the C&K PCM12SMTR used for the PCB and case, 1.5 mm each. This compares drawings; the fit in the case still needs a physical check. DigiKey lists that C&K as obsolete; its gold-contact version, [PCM12SMTBR](https://www.mouser.com/ProductDetail/611-PCM12SMTBR), is also rated 0.3 A. Before soldering, seat both pins without force, align the three contacts and four mounting tabs, and slide the lever to both stops through the case opening. Solder with the lever fully at one end; for hand soldering, Alps gives 330 °C and at most 3 s. [Alps drawing and rating](https://tech.alpsalpine.com/e/products/detail/SSSS811101/) · [C&K reference drawing](https://www.ckswitches.com/media/1424/pcm.pdf).

**SW2 fit.** The uxcell listing gives the body size, 1.5 mm height and four surface-mount leads. It omits the terminal spacing. The Flan pad centers form a **6.3 × 3.8 mm** rectangle. With USB and battery disconnected, dry-fit the leads on the underside, then check that RESET and GND connect only while the button is pressed. It must release freely and remain reachable through the case floor. For a part specified to fit these pads, use the E-Switch reference. [uxcell specifications](https://www.harfington.com/products/p-1089272) · [E-Switch drawing](https://configured-product-images.s3.amazonaws.com/2D/specs/TL3342F160QG.pdf) · [manufacturer specifications](https://www.e-switch.com/product/tl3342-series-low-profile-smt-tactile-switch/).

## DigiKey shopping list

| Item | Quantity | Selection |
|---|---:|---|
| [Adafruit 1570](https://www.digikey.com/en/products/detail/adafruit-industries-llc/1570/5054546) | **2** | Protected 1S 100 mAh LiPo; keep the nice!nano BOOST jumper open |
| [Samtec SL-114-G-19](https://www.digikey.com/en/products/detail/samtec-inc/SL-114-G-19/6693893) | **4** | **Hold purchase.** Female socket strips for U1. Reduce each from 14 to 12 contacts. [No-cut option and fit checks](#removable-connectors) |
| [Samtec BBL-112-G-E](https://www.digikey.com/en/products/detail/samtec-inc/BBL-112-G-E/1099342) | **4** | **Hold purchase.** Male strips for the nice!nanos. Each holds 12 round pins in a permanent carrier. |
| [Essentra RBS-5BK](https://www.digikey.com/en/products/detail/essentra-components/RBS-5BK/1878940) | **8** | Adhesive feet, Ø12.7 × 1.6 mm; DigiKey RPC1381-ND |

Leave U1 off the order until it passes the physical checks. After qualification, group it with the feet and other DigiKey items. Compare delivered totals before adding a supplier. Four pairs cover both halves, with a fifth as an optional spare. For inexpensive parts, the [per-key packs](#quantities-by-size) and the [reset-button pack](#power-and-reset-switches) already include spares. Prices and availability can change at checkout. Lithium batteries require an eligible US ground service; do not select an air or prohibited postal service. Custom PCBs and printed parts are separate.

## Supply check 2026-10-20

The dated subtotals below cover selected parts for Flan36. A complete build also needs the remaining electronics, two PCB orders and filament. For filament cost, use the sliced project’s total grams including purge and supports, divided by 1,000 and multiplied by your price per kilogram.

Recheck the exact selection, availability and final shipping/tax total at checkout.

| Supplier / line | Observed result |
|---|---|
| Typeractive: nice!nano v2, nice!view, Pro Red, Choc sockets, diodes, white battery jack | All selected variants marked available in the supplier's product data. Two controllers, two displays, four packs each of switches/sockets/diodes and one jack pack: **US$128** before shipping/tax. Product links are above. |
| DigiKey: Adafruit 1570, PCM12SMTR, TL3342F160QG/TR, 315-43-164-41-003000, 3320-0-00-15-00-00-03-0 | All five lines were listed in stock on this date. The Mill-Max pair has since been retired from the buying list. PCM12SMTR is obsolete. |
| SW1 Alps SSSS811101, checked 2026-12-30 | Typeractive: pack of 2 available, US$1.50. DigiKey: 4,575 in stock, US$1.33 each. |
| [NBK SLH-M2-6](https://www.nbk1560.com/en-US/products/specialscrew/nedzicom/lowsmallheadscrew/SLH/SLH-M2/SLH-M2-6/?SelectedLanguage=en-US) | Exact low-head reference: Ø3.8 × 1.3 mm head, M2 × 6. Catalog pack of **50**, US$27.54; six used. |
| [NBK SSH-M2-4](https://www.nbk1560.com/en-US/products/specialscrew/nedzicom/ornament/SSH/SSH-M2/SSH-M2-4/?SelectedLanguage=en-US) | Exact ultra-low-head reference: Ø4 × 1.1 mm head, M2 × 4. Catalog pack of **10**, US$15.91; four used. |

The two NBK packs are **US$43.45** before shipping/tax. An ordinary M2 socket-head screw does not fit these head pockets; for Flan36, the explorer's optional [common M2 screws](common-fasteners.md) setting prints plates and frames with deeper pockets for them instead. Feet, cable and tape retain their existing references; their October 10 prices are historical.

## Controllers

<a href="https://typeractive.xyz/products/nice-nano"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/new-nano-side-small.jpg?v=1671313846" width="210" alt="nice!nano v2.0 — supplier product photo"></a>

**2 × nice!nano v2.** nRF52840 wireless controllers with USB-C and battery charging. They provide the BLE link between halves and to the host.

**Technical reference:** [v2 pinout and schematic](https://nicekeyboards.com/docs/nice-nano/pinout-schematic/). **Full documentation:** [nice!nano](https://nicekeyboards.com/docs/nice-nano/). **Buy:** [Typeractive](https://typeractive.xyz/products/nice-nano).

Alternatives: clones require independent pinout, charger and idle-current checks. XIAO or other controller formats require a PCB and mounting redesign. No alternative is approved as a direct replacement.

## Displays

<a href="https://typeractive.xyz/products/nice-view"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/niceviewangle-cleaned-more-small.jpg?v=1671314667" width="210" alt="nice!view — supplier product photo"></a>

**2 × nice!view**, or a single left display. The reflective memory LCD shows ZMK status. The right display reports its local peripheral status. For a single left display, order one and use the right-hand no-display UF2 for your keyboard size. Each cover leaves the glass visible and hides the surrounding electronics.

**Technical reference:** [dimensions, pinout and schematic](https://nicekeyboards.com/docs/nice-view/pinout-schematic/). **Full specifications/setup:** [nice!view documentation](https://nicekeyboards.com/docs/nice-view/). **Buy:** [Typeractive](https://typeractive.xyz/products/nice-view).

A separate board PDF datasheet is not linked by the manufacturer; its dimensioned drawings and schematic are the authoritative board references. OLED offers dark-room visibility at a power cost. E-paper needs a different mount and firmware. Neither fits this design as a drop-in alternative.

## Switches and hot-swap

<a href="https://typeractive.xyz/products/choc-switches"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/choc-four.jpg?v=1674353978" width="210" alt="Kailh Choc v1 Low Profile Switches — supplier product photo"></a>

**36 × Kailh Choc v1; 40 provides spares.** The PCB and printable keycaps target Choc v1 PG1350. Choc v2 requires a different mounting arrangement. Pro Red 35 gf is the baseline; Pink 20 gf is lighter, Red 50 gf firmer, Brown tactile and White clicky. Silent Ambients are another Choc-family option.

**Technical information:** [Kailh PG1350 family](https://www.kailhswitch.com/info/kailh-kl-switches-pg1350-series-23772219.html). **Variant specifications and purchase:** [Typeractive Choc v1](https://typeractive.xyz/products/choc-switches). **Silent alternative:** [LowproKB Ambients](https://lowprokb.ca/products/ambients-silent-choc-switches).

Choc v2/MX-stem switches are outside this build.

<a href="https://typeractive.xyz/products/hotswap-sockets"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/hotswap-both.jpg?v=1671586185" width="210" alt="Kailh Hotswap Sockets — supplier product photo"></a>

**36 × Kailh CPG135001S30 Choc sockets; 40 provides spares.**

**Datasheet/drawing:** [Kailh CPG135001S30 PDF](https://www.kailhswitch.com/Content/upload/pdf/202115927/CPG135001S30-data-sheet.pdf). **Info and purchase:** [Typeractive — select Choc](https://typeractive.xyz/products/hotswap-sockets). The product photo includes both families; the **MX** variant is incompatible.

All 36 sockets are represented in the nominal assembly and registered to their PCB mounting bores and solder-contact planes. The case includes a local H3 support relief, measured at **0.25 mm nominal clearance** from thumb socket K30 on both halves. [Component geometry and clearances](../components/README.md).

## Battery

<a href="https://www.adafruit.com/product/1570"><img src="https://cdn-shop.adafruit.com/145x109/1570-00.jpg" width="210" alt="Adafruit 1570 battery — supplier product photo"></a>

**CAD reference: 2 × Adafruit 1570, protected 1S LiPo, sold as 100 mAh.** The model uses the product page’s **11.5 × 31 × 3.8 mm** envelope; two continuous nominal 105 mm lead paths include cell-end bends and plug interfaces, with a 0.6 mm insulation diameter.

**Datasheet:** [supplier-linked PKCELL PDF](https://cdn-shop.adafruit.com/product-files/1570/1570datasheet.pdf). **Full information and purchase:** [Adafruit 1570](https://www.adafruit.com/product/1570). The linked PDF names a **401230 / 105 mAh** cell, while the listing says 100 mAh: confirm the actual supplied pack and its dimensions before closing the case. The product page limits charging to **100 mA or less**; the nice!nano charger configuration must respect the actual cell’s limit.

<a href="https://typeractive.xyz/products/lithium-battery-110mah"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/battery-corner-small.jpg?v=1671314267" width="210" alt="Lithium Battery 110mAh — supplier product photo"></a>

**Typeractive alternative: 301230, 110 mAh, 3 × 12 × 30 mm.** [Product and connector variants](https://typeractive.xyz/products/lithium-battery-110mah). The tested plug was reversed for J1. [Check polarity before connecting yours](build.md#display-frame-and-service). The black PH connector version has shorter leads; the white version includes a mating wired jack. No cell-specific datasheet is linked on the listing.

**Both profiles use the same case and PCB opening.** The cell rests at **Z = 1.4 mm** on the case floor, under the PCB. Select the battery under **Design → Battery** in the explorer; configuration JSON and FreeCAD retain the choice per half.

| Profile | Nominal W × L × H | Aperture side gap |
|---|---|---:|
| Adafruit 1570 | 11.5 × 31 × 3.8 mm | 0.50 mm per side |
| 301230 | 12 × 30 × 3 mm | 0.25 mm per side |

These are nominal clearances, not maximum finished-pack tolerances. Confirm protection-board wrapping, insulation at PCB edges, lead exit, connector polarity and charging limits on the delivered pack. The smaller pack can move within the PCB opening.

## Removable connectors

**U1 · Test two matching pairs on one half before ordering.** Quantities indicate installed parts. Both Samtec pages below offer a sample request. Check eligibility and shipping first. The [Samtec BBL-112-G-E](https://www.samtec.com/products/bbl-112-g-e) male strip keeps all 12 pins parallel. For each strip, use a [Samtec SL-112-G-19](https://www.samtec.com/products/sl-112-g-19) socket as supplied, or prepare the SL-114-G-19 from the DigiKey list. Count from the end you will keep, cut through position 13, then check that all 12 retained sockets are straight and the plastic is intact. Keep cut debris away from the board. Leave the male carrier in place.

**Check before soldering.** The [SL drawing](https://suddendocs.samtec.com/catalog_english/sl.pdf) specifies style **-19** for the low stack. Its Ø0.41–0.51 mm opening range and 1.65–3.56 mm insertion range accept the [BBL style E](https://suddendocs.samtec.com/catalog_english/bbl.pdf) round Ø0.46 mm post, 2.67 mm long. Pitch is 2.54 mm. The resulting **3.89 mm nominal separation** is close to the first build's 3.88 mm. The [clearance check](level-stack.md#controller-clearance) leaves only 0.11 mm in the modeled Color rim frame. At the high end of the [BBL-E height tolerance](https://suddendocs.samtec.com/prints/bxx-1xx-x-x-x-mkt1.pdf), USB-C hits the Color rim frame. That drawing also permits up to 2° pin sway. The [SC socket catalog](https://suddendocs.samtec.com/catalog_english/sockets.pdf) specifies axial withdrawal force for individual contacts. This cannot establish that two complete rows stay upright. Retention, cut integrity and fit with delivered parts remain unverified. [Assembly and checks](build.md#install-the-selected-connectors).

**If you already have Mill-Max strips.** The [315-43-164-41-003000](https://www.mill-max.com/products/datasheet/315-43-164-41-003000) accepts Ø0.381–0.559 mm. The [3320-0-00-15-00-00-03-0](https://www.mill-max.com/products/datasheet/3320-0-00-15-00-00-03-0) loose pin is Ø0.508 mm. The old guide assumed a pin in that range would stand upright. Loose pins were reported on a build. A diameter check cannot establish retention.

With power disconnected, try a spare pin in an unused socket offcut. Use tweezers to insert it straight until you feel the contact engage. Release it and check for tilt or free movement. Compare another contact if needed. Stop if it will not grip. Do not force a square pin in, solder a loose connection in place or use the new BBL on the old sockets. [Pin seating illustration](https://docs.splitkb.com/product-guides/aurora-series/build-guide/microcontrollers).

**Amazon assortments · excluded.** On the seller drawings, the two plastic bodies alone measure 3.04 + 3.05 mm for [Chanzon B09MY3DG7J](https://www.amazon.com/dp/B09MY3DG7J) and 3.00 ± 0.05 + 3.00 ± 0.20 mm for [CLDIY B081DSTL7Y](https://www.amazon.com/dp/B081DSTL7Y). Both exceed the available height even before adding shoulders. The [clearance test](level-stack.md#controller-clearance) also rejects CLDIY at its minimum body height of 5.75 mm.

A kit can replace both lines if it provides the same fit and retention. The [Typeractive EZ-Solder kit](https://typeractive.xyz/products/ez-machine-sockets-and-headers) includes sockets and headers for one controller, but its listing does not establish the required height. The [splitkb set](https://splitkb.com/products/mill-max-low-profile-sockets) pairs BBL with the taller Mill-Max 315-003. Neither kit is qualified for this case.

<a href="https://typeractive.xyz/products/5-pin-sockets"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/nice-view-sockets.jpg?v=1671232737" width="210" alt="5-Pin Sockets — supplier product photo"></a>

**Selected display connectors:** the **two supplied nice!view socket/header pairs**, one per display. The stated **5 mm socket + 2 mm header** gives **7.00 mm** board separation. The current display PCB underside is **Z12.40 mm**, glass top **Z14.30 mm**, and Solid/Level frame and Level roof **Z14.50 mm**; the Color rim frame holds the display 0.20 mm higher under its **Z14.85 mm** face. [Stack dimensions and service well](level-stack.md).

Put the male header's **short solder tails into the display PCB** and its long mating posts into the supplied socket. Trim only the free solder tails to **at most 0.30 mm above the display PCB**, with a **0.50 mm maximum solder-joint envelope**. Do not shorten the mating posts. Trim the main-board socket's free solder tails to **at most 1.00 mm below the main PCB**. Check the joints and clearances before fitting the frame. [Supplier connector reference](https://typeractive.xyz/products/5-pin-sockets).

**Superseded study:** the Samtec SLW-105-01-L-S / TLW-105-06-G-S pair proposed a 6.09 mm stack, but its square post had no established tolerance allowance in the nice!view's undimensioned finished holes. It is no longer the purchasing recommendation. The frame and Level roof were raised 0.91 mm to use the supplied connector instead.

[No-solder spring headers](https://typeractive.xyz/products/no-solder-spring-headers) require the supplier’s specified **0.8–0.9 mm holes** and different installed heights. They are not part of this build; do not buy them as a shortcut.

## Small electrical parts

<a href="https://typeractive.xyz/products/smd-diodes"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/diode-all.jpg?v=1670363837" width="210" alt="SMD Diodes — supplier product photo"></a>

**36 × 1N4148W, SOD-123; four 10-packs give spares.** [Typeractive info/buy](https://typeractive.xyz/products/smd-diodes) · [Semtech datasheet](https://cdn.shopify.com/s/files/1/0618/5674/3655/files/Semtech-1N4148W.pdf?v=1670451309). Match package and cathode orientation to the final PCB.

<a href="https://typeractive.xyz/products/battery-jack"><img src="https://cdn.shopify.com/s/files/1/0618/5674/3655/products/jst-all_ea8f3d9e-2644-4b11-91c9-7098c3b8c07c.jpg?v=1674443612" width="210" alt="Battery Jack — supplier product photo"></a>

**2 × battery jacks.** [Typeractive JST PH 2.0 mm](https://typeractive.xyz/products/battery-jack) · [JST S2B-PH-K drawing](https://cdn.shopify.com/s/files/1/0618/5674/3655/files/JST-S2B-PH-K.pdf?v=1670451309). The PCB uses a 2 mm side-entry footprint and the CAD uses a nominal mated header/PHR-2 envelope. Check the purchased pack's polarity and terminal dimensions before assembly.


See [power and reset switches](#power-and-reset-switches) for buying options and fit checks. Typeractive's power switch is the selected SW1; its Panasonic EVQPUC02K reset button does not replace SW2. On Color rim the SW1 lever is accessible through the side window with a toothpick or fingernail. The SW2 button sits below the PCB at the tool opening in the case floor.

## Printed parts

![Flan36 in the EVA-01 theme with its layers apart, rendered in the explorer](images/revI-assembled.png)

| Part | Quantity | Files / options |
|---|---:|---|
| KLP Lamé keycaps | 36 | In the explorer's complete print kit, by your design; [variant guide](customize.md); [38 source STLs](../keycaps/variants); original preset: 28 Normal + 2 Homing + 6 Thumb |
| Case bases and key plates / upper shells | 2 each | Level, Solid or Color rim; [editable CAD, STEP and STL](cad.md) |
| Display frames | 2 | Six selectable approved designs, separate color per half; 14.50 mm roof on Solid and Level; on Color rim each design has its own clip-on frame at 14.85 mm that holds the display |
| M2 switch-plate washers | 6 on Flan36 | One per long switch-plate screw on Solid and Level. Color rim seats its plate directly on the PCB. [Counts for other sizes](#quantities-by-size) |

**Technical source for keycaps:** [KLP Lamé files and print guidance](https://github.com/braindefender/KLP-Lame-Keycaps). No commercial datasheet applies to the custom printed parts; the FCStd and dimensioned parameters are their design source. Material options: PLA Basic, PETG HF and ABS. Start with a fit coupon and three caps.

## Fasteners, cable and tools

- **6 × M2 × 6 low-head screws:** nominal NBK SLH envelope, Ø3.8 × 1.3 mm head. [Drawing](https://static.nbk1560.com/images/en/product/lowsmallheadscrew/SLH-TZB/SLH-TZB_1.pdf). **4 × M2 × 4:** NBK SSH envelope, Ø4 × 1.1 mm head. [Drawing](https://static.nbk1560.com/images/en/product/lowsmallheadscrew/SSH/SSH_1.pdf). The screws cut their own thread in the printed Ø2.1 mm pilots; no tap is needed. Engagement is 2.2–2.4 mm on Solid and Level; on Color rim the long screws seat 0.1 mm higher, on the 7.7 mm plate top. Flan36 alternative: [common M2 screws](common-fasteners.md), chosen in the explorer.
- **8 × Essentra RBS-5BK adhesive feet:** Ø12.7 × 1.6 mm, [DigiKey RPC1381-ND](https://www.digikey.com/en/products/detail/essentra-components/RBS-5BK/1878940). The checked eight-piece line was $1.30. Their 1.6 mm height adds externally without changing the internal stack; place them clear of reset access and screw holes.
- **Any USB-C data cable:** flashes and charges each half in sequence. It must carry data as well as power; inspect complete plug insertion without forcing the case.
- Fine-tip soldering iron, solder, flux, tweezers, cutters and a multimeter. The printer makes mechanical parts; the custom PCB needs fabrication. [PCB files](electronics.md).

## Sources and images

The selected Typeractive and DigiKey products and pack quantities were checked during the **2026-10-10** procurement review. Earlier battery references date from **2026-09-22**. Manufacturer/supplier documentation takes precedence over approximate CAD envelopes; the assembly checks apply to delivered parts, not merely their catalog names.

Product photos are embedded from Typeractive/Adafruit and linked to their original listings. They remain the property of their respective owners; they are not relicensed under this repository’s license. They need internet access and are not bundled in the offline 3D viewer. Flan36 renders have separate [attribution](../ATTRIBUTION.md).

## What the component models represent

The explorer now distinguishes commercial model sources from fit reserves. See [component fidelity and dimensions](../components/README.md) for the nice!nano v2 reconstruction, nice!view drawing and licensed library models.
