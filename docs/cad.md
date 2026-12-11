# Editable CAD and 3D files

**[Editing guide](freecad.md)** · **[3D explorer](https://flankbd.com/explore/)** · **[Configuration format and examples](customize.md)**

The current mechanical source is [`Flan36.FCStd`](https://github.com/eduarbo/flan/releases/download/cad-files/Flan36.FCStd) (about 100 MB, a release asset; in a checkout, `python3 tools/cad_file.py fetch` puts it at `mechanical/revI/Flan36.FCStd`). It contains both halves, native sketches/operations, editable parameters and 36 original KLP meshes. Commercial modules use [nominal component models](../components/README.md); some connectors remain dimensional reserves. The matching revI KiCad boards use the chosen contour and internal battery/magnet clearances. The specified auxiliary/mounting footprints move, J1 uses a 2 mm side-entry PH footprint, and SW2 moves to the underside; all key transforms and nets are preserved.

| Nominal measure | Revision I |
|---|---:|
| Solid/Level frame and Level shell height | 14.50 mm, including flush decoration |
| Color rim frame face | 14.85 mm; display held 0.20 mm higher |
| Display glass, seated | 14.30 mm; recessed 0.20 mm under the 14.50 mm frames |
| Display opening | 13.90 × 30.50 mm; 0.10 mm nominal glass clearance |
| Battery underside / case floor top | 1.4 mm |
| Selected flat KLP keycap top | About 17.87 mm, unchanged |
| Key plate top | 7.6 mm (Solid, Level); 7.7 mm on Color rim, 2.3 mm plate on the PCB |
| nice!nano PCB underside | 9.2862 mm nominal, [3.8862 mm above the main PCB](level-stack.md#controller-clearance) |
| Electronics bay | 24 mm |
| Case width × depth, each half | 116.75 × 94.57 mm |
| Case control corners / radius | 21 / locally bounded tangent arcs |
| Exposed finger switch-to-rim margin | 4.75 mm |
| Battery aperture | 12.5 × 34.4 mm plus local rear lead notch |
| North overhang past adjacent cap | 0 mm nominal |

The Solid and Level frames are **0.30 mm lower** than the previous 14.8 mm design; this does not reduce the selected keycaps' overall height. The [current display connection](level-stack.md) uses the supplied 5 mm socket and 2 mm header. Heights exclude the feet; the purchased RBS-5BK feet add 1.6 mm externally, while the historical CAD feet are illustrative 1.2 mm envelopes. USB sits a nominal 0.045 mm behind the adjacent keycap’s north edge.

The local H3 support relief provides **0.25 mm nominal K30 socket clearance** on both halves while preserving the outer contour, floor and stack height. With the 2.1 mm pilots the remaining material measures **1.136 mm left / 1.048 mm right** (it was 1.336 / 1.248 mm with the 1.7 mm pilots; the thinnest post leaves 0.75 mm and took the screw in print). [Relief evidence](../validation/revI-socket-clearance.json) · [current pilot web](../validation/revI-base-supports.json).

## Files

- `mechanical/revI/Flan36.FCStd`: editable assembly, [downloaded](https://github.com/eduarbo/flan/releases/download/cad-files/Flan36.FCStd) or fetched with `python3 tools/cad_file.py fetch`; after adopting an edit, `python3 tools/cad_file.py upload` publishes it.
- `mechanical/revI/*-case-{solid,rim,level}-{base,plate}.{step,stl}`: [three real case variants](cases.md).
- `mechanical/revI/*-assembly.step`: installed solid parts per half; no KLP mesh bodies.
- `mechanical/revI/*-frame-{talavera,gameboy,snes,phone,ipod,hanafuda}.{step,stl}`: the six selected cover styles. Retired native exports remain historical evidence and are excluded from the current configurator and print kits.
- `mechanical/revI/*-frame-*-{body,detail,accent,secondary}.{step,stl}`: registered flush color volumes.
- `mechanical/revI/{left,right}-frame-<style>-rim[-<role>].{stl,step}`: the Color rim frame of each style and its color volumes.
- `mechanical/revI/*.step`, `*.stl`: individual parts and identified envelopes.
- `mechanical/revI/*-battery-{adafruit-1570,301230}.stl`: selectable nominal cell envelopes.
- `mechanical/revI/coupon-m2-thread.{step,stl}`: the thinnest screw post, H2, with its real pilot.
- `keycaps/variants/`: all 38 unchanged Choc-stem KLP files, including variants the configurator does not enable.
- `keycaps/catalog.json`: provenance, actual stem axes, convex envelopes and qualification.
- `design/configurations/`: default and two sculpted preset examples.
- `hardware/revI/`: two routed KiCad projects, matching schematics, local libraries and models.
- `docs/images/revI-*.png`: renders calculated from exported meshes.
- Viewer: lighter online page, complete self-contained offline HTML, active-configuration GLB and JSON downloads. See the [viewer guide](viewer.md).

For the current build, use the configurator’s print list for the chosen size, case and frame. The native file also retains geometry from earlier mechanical studies. Parts retain assembly coordinates. Screw envelopes and nominal engagement are modeled. Historical revE/revF/revG/revH sources and receipts remain available for comparison. To rebuild an older viewer, use its historical Git commit; the current shared viewer code targets revI.

## Base after the first printed build

The first printed case (Bambu Lab X2D, 0.4 mm nozzle, PLA) changed three things in the shared base of every size, case style and half:

- **Pilots Ø2.1 mm.** The Ø1.7 mm pilots did not take the M2 screws. In a coupon with pilots from 1.7 to 2.3 mm, the screw cut its own thread in Ø2.1 mm, also in a 3.6 mm post like H2. There is no tapping step. The plate holes stay Ø2.3 mm.
- **No magnets.** The twelve magnets are gone. The three station posts of the base stay, open from above as Ø2.4 mm sockets that nothing uses now; on Color rim they end flat and the frame's west foot stops just over the west one ([below](#color-rim-case-and-frame)). The published frames used with Solid and Level are unchanged, so their magnet pockets are unused.
- **Solid posts under the PCB.** They stand between the floor and the board underside, away from the screws, and have no hole: six in Flan36, seven in Flan42 and eight in Flan46 and Flan54. [`design/pcb-supports.json`](../design/pcb-supports.json) holds them for the left half; the right half mirrors x to 160 − x.

`tools/plan_pcb_supports.py` chooses the positions from the routed boards: a post may stand only where nothing hangs below either half (drilled pads, socket, diode and reset bodies, the controller bay, the board edge and its cutouts), and each new post is the free spot that most reduces the board area farther than 13 mm from a screw post or support. `--check` verifies the saved positions against the current boards.

```sh
/Applications/FreeCAD.app/Contents/Resources/bin/python tools/plan_pcb_supports.py --check
python3 tools/freecad/run_macos.py tools/freecad/install_base_supports.py \
  --source mechanical/revI/Flan36.FCStd --output build/base-supports/Flan36.FCStd \
  --report build/base-supports/installation.json
```

The installer refuses to overwrite its source. It checks, on all three case styles of both halves, that every pilot is open, that every station socket is open from above with its wall and floor in place, that each post reaches the board underside under solid board and stays at least 0.3 mm from every part below it, and that the only material added is the posts. After saving it reopens both files and compares every other part. [Receipt](../validation/revI-base-supports.json). `build_variant_case.py` then adds each larger size's own posts and checks them against that size's sockets.


## Color rim case and frame

On 2026-11-26 the Color rim case of every size and half gained a display frame that holds the display and clips onto the case: a 7.7 mm rim (was 7.6) with two clip grooves and a window for SW1, a 2.3 mm plate on the PCB with no washers and a clip groove in the edge of its opening, and one frame per style at 14.85 mm (was 14.50). The frame's retention changed with the prints: on 2026-11-28 its USB-end clip became two short clips beside the connector, and on 2026-11-29 a clip at the south end, into the plate, replaced its three friction posts, which jammed or broke. On 2026-12-01 the printed power-switch knobs, which did not work, were dropped (SW1 is moved through the window with a toothpick or a fingernail), and the two short screws, H4 and H5, are fitted again: left empty, they let the thumb end and the frame lift under the south clip's push. The south clip's beam now runs over their heads and carries the same tooth on a rigid bridge, and the plate has Ø4.6 mm holes for the heads. [Geometry](cases.md#color-rim) · [assembly and forces](build.md#display-frame-and-service). The first prototype raised the controller in every case style, `MCUBottom` 8.20 → 9.28 mm, measured from the case underside on the first build.

`tools/freecad/install_rim_frame.py` installs this into `mechanical/revI/Flan36.FCStd`, with the modules `rim_frame.py`, `rim_bay.py` and `rim_switch.py`. The base and plate become static shapes (`RimBaseInstalled`, `RimPlateInstalled`) that keep their parametric bodies as `ParametricSource`; each style gets `RimFrame_<style>` with its color volumes; a `CaseStyles` property records which case styles use each part. `build_variant_case.py` derives the rim base and plate for Flan42, Flan46 and Flan54; they share revI's frames, since the electronics end is identical in every size.

```sh
python3 tools/freecad/run_macos.py tools/freecad/install_rim_frame.py \
  --source mechanical/revI/Flan36.FCStd --output build/rim-frame/Flan36.FCStd \
  --report build/rim-frame/installation.json
```

The installer refuses to overwrite its source or an existing output and records the source's SHA-256; run it on the native file from before this installation. After saving, it reopens both files and compares every unrelated part. [Receipt](../validation/revI-rim-frame.json).

The model checks find no rigid contact between the frame and any part, only the ribs pressing the measured display; the clips touch the base and the plate only at their preloaded teeth; lifted straight up from 0.25 to 10 mm, the frame clears the case, the plate, the screws (drawn as the Ø4 × 2 mm head of any M2 screw the case takes) and the electronics. The forces (about 22 N to click at the USB end and 21.5 N at the south end, 40 N to pull out, 10–11 N preload at each end) are estimates; PLA may relax some preload over weeks.

## All-magnet frame closure

*Historical: superseded by [the base after the first printed build](#base-after-the-first-printed-build). The magnets are no longer part of the build; their base stations remain as sockets, unused: the Color rim frame clips on instead.*

The frame now uses six axial neodymium Ø2 × 4 mm magnets, paired with the six Ø2 × 3 mm base magnets. The pocket geometry, all printable exports and KiCad models are unchanged. Only six native labels and their secondary material/polarity descriptions change; `SteelTarget` object IDs stay stable. The [native identity receipt](../validation/revI-all-magnets-native.json) proves all other XML and opaque native members match commit `881735e`, and the [FreeCAD reopen check](../validation/revI-all-magnets-reopen.json) verifies the saved inserts. Earlier geometry checks remain evidence for the identical geometry.

To reproduce this bounded migration from that commit (or verify the already migrated native), run `python3 tools/freecad/apply_frame_magnets.py`, then `python3 tools/freecad/run_macos.py tools/freecad/check_frame_magnets.py`. Rebuild the viewer below, then run `python3 tools/check_stock_print.py` and `python3 tools/check_all_magnets_delivery.py`: `build/stock-print/` contains ignored, reproducible kits and the exact STL/3MF plus all-magnet instruction checks. The [current delivery receipt](../validation/revI-all-magnets-delivery.json) binds these outputs.

## Rebuild the reference

For the isolated migration from the preserved source, use the [floor/level reproduction commands](level-stack.md#reproduce). This keeps manual edits and the published source intact.

For the current parametric repairs, component registration, local H3 socket relief and approved Hanafuda integration, use the [October correction recipe](../design/reviews/2026-10-07-corrections.md#reproduce). Its staged installer chain preserves the baseline and validates the final `clearance/` candidate before adoption. All six current designs are selected; historical proposals remain provenance.

To refresh exports from the saved reference without rebuilding or overwriting its FCStd, run `python3 tools/freecad/run_macos.py tools/freecad/export_revI.py`, then rebuild the renders and viewer below. The exporter records current provenance separately from the preserved historical export record.

These commands overwrite generated revI reference files. **Do not run them over a source you edited by hand.** Use a separate checkout for reconstruction and keep custom FCStd files elsewhere.

Tested tooling: FreeCAD 1.1.3, KiCad 10.0.6, StepUp 13.1.7 (package metadata 11.09.6), Python with `tools/requirements-render.txt`, and Node dependencies fixed in `viewer/package-lock.json`.

```sh
python -m pip install -r tools/requirements-render.txt
npm ci --prefix viewer
python3 tools/freecad/run_macos.py tools/freecad/export_revI.py
python3 tools/freecad/run_macos.py tools/freecad/export_hotswap_visual.py --directory mechanical/revI
python3 tools/freecad/run_macos.py tools/freecad/check_audit_repairs.py \
  --source mechanical/revI/Flan36.FCStd --report build/current-parameters/result.json
python3 tools/freecad/run_macos.py tools/freecad/check_revI.py
python tools/render_revI.py
python tools/render_frames.py
python tools/build_viewer_revI.py
node viewer/build.mjs
node viewer/config-contract-check.cjs
node viewer/finishes-check.cjs
node viewer/flush-print-check.cjs
node viewer/frame-collection-check.cjs
node viewer/reliability-check.cjs
```

Browser checks need Playwright and its Chromium runtime; set `FLAN36_PLAYWRIGHT_MODULE` and `FLAN36_BROWSER` when using an existing installation. The resulting ignored `build/frame-collection/` files are reproducible with the commands above. Checks must pass and their recorded source hashes must match the generated artifacts. The active viewer is filtered by `design/frame-selection.json`; its frame check verifies six designs and twelve multipart assemblies. `tools/check_approved_3mf.py` and `tools/check_approved_frames.py` bind the earlier eleven-design delivery. Historical delivery scripts and receipts describe their pinned snapshots, not the current collection.

To reconstruct the pre-R4 PCB without replacing existing work, use `python3 tools/build_revI_pcb.py --output build/lcd-curve/hardware` with a new empty destination and compare its two PCB files. The source remains the immutable revH placement. The approved R4 J2 translation is a separate guarded migration in `tools/update_approved_display_pcb.py`; its receipt records the final coordinates.

For a fresh PCB reconstruction, run `python3 tools/build_revI_pcb.py` only when `hardware/revI/` does not exist. Run KiCad CLI DRC for both boards with JSON outputs at `build/revI/drc-left.json` and `drc-right.json`, then run `tools/check_revI_pcb.py` with KiCad Python on that historical unrouted reconstruction. Use `tools/check_routed_pcb.py` for the current routed boards. It checks the explicitly allowed footprint changes, preserved keys/nets and exact new outline, and writes the actual pad polygons. Then run `python tools/check_revI_outline.py` to measure every pad-to-edge clearance. Run these PCB checks before the final delivery check.

The macOS helper uses an existing FreeCAD installation. It disables optional `flatmesh` only in its subprocess because that installed extension crashes on import; it does not modify application preferences. The helper defaults to offscreen Qt. Current checks use offscreen GUI support to preserve native appearance without showing a window. On other systems, run the scripts through the equivalent installed FreeCAD Python environment.

After an authorized publication, `python3 tools/check_public_delivery.py COMMIT_SHA` checks an anonymous full source ZIP against every Git blob and compares public Pages with that commit. Its ZIP and receipt are reproducible under `build/revI/`; it does not publish anything.

The parameter-check command exercises twelve approved frame assemblies at reference, moved-display, expanded-window, raised-roof and combined settings, including save/reopen and unsupported-edit rejection. Its historical receipt predates the supplied-connector migration. The current stock-display readback and geometry export check the new default assembly. The exporter also checks retained historical frame bodies. The earlier height and service studies retain their historical scope. The R4 readback checks the translated contacts, PCB drills and guides; the exporter checks nominal assembled collisions and cap travel. `build/corner-stack/` contains ignored regenerable logs and staging for these commands.

The browser check needs Playwright and a Chromium-compatible browser. Set `FLAN36_PLAYWRIGHT_MODULE` and `FLAN36_BROWSER` if they are not on the usual path. It tests the generated file with HTTP(S) requests blocked; `FLAN36_VIEWER_URL` instead selects the published URL.

The native configuration test also uses the scoped subprocess exit after its assertions, file writes and save/reopen readback to avoid the same Qt teardown crash. It does not suppress failed assertions or change installed FreeCAD.

The catalog build verifies SHA-256 and Git blob hashes of every pinned upstream STL. The geometry exporter checks closed printable solids, pair intersections, all three case pairs, both cell variants and the six active cover variants and retained historical covers against components and a nominal USB plug corridor. The case checker measures the actual saved solids at the sidewalls, floor and raised-rim joint. The separate keycap checker includes complete-configuration envelopes and a travel/plate bound. The service checker samples frame lift, checks closed insert capture, cage capture and the cell-motion bound against lead paths. Source hashes and results are under `validation/revI-*`.

`build/` is ignored and reproducible: native save/reopen trials come from `check_revI.py`; screenshots, test GLB/JSON and UI receipts from `viewer/check.cjs`; the viewer scene from `build_viewer_revI.py`. Source generations should be compared geometrically because STEP/FCStd metadata may vary. DRC JSON and pad polygons regenerate with the PCB checks above; service coupons regenerate with `check_revI_service.py`. The rim checker rejects the retained former contour, measures 216 preserved finger/outer-thumb normal samples, verifies native local tangent arcs and LCD-aligned flanks in the actual plate solids, and compares mirrored tray/plate volumes. `tools/check_revI_fasteners.py` clips actual KLP triangles to each screw-height travel slab for all 756 qualified reference choices. `build/case-variants/`, `build/lcd-curve/` and `build/uniform-contour/` contain reproducible logs/staging from these commands; review decisions are retained in the public receipt. The disposable contour study and reference copy in `build/case-variants/` are removed after acceptance; case screenshots and selected JSON/GLB regenerate with `viewer/check.cjs`. `viewer/performance.cjs` regenerates the current interaction timing receipt under `build/viewer-sidebar/`; `viewer/finishes-check.cjs` checks triangle/material identity. The native finish checker saves its current readback under `build/viewer-multicolor/freecad.json`. On macOS offscreen Qt, it verifies native face colors and save/reopen without calling OpenGL screenshot capture; the receipt marks that capture as unavailable. VTK renders and browser material checks provide separate visual QA.

## PCB exchange

The relative STEP references in `hardware/revI/models/` use the current nominal nano, display, connector, power/reset switch, Choc switch, diode and hot-swap socket geometry. The original 11 models retain their export/reimport check; the added 36 diodes and 36 sockets have separate actual KiCad STEP registration checks in the [audit evidence](../design/reviews/2026-10-07-corrections.md#evidence). The bottom reset uses an explicitly flipped component transform, verified against actual KiCad CLI assembly exports. [Bottom-side registration](../validation/revI-bottom-reset-step.json) · [Model readback](../validation/revI-pcb-component-models.json).

RevI updates the board contour, battery opening and magnetic-station cutouts. `tools/build_revI_pcb.py` copies the historical unrouted source and refuses to overwrite existing work. Readback permits the specified H1/H3/H4/H5, J1, SW1 and SW2 changes, including the explicit PH pad geometry and bottom reset flip. It checks preserved nets, UUIDs, relative model references and all 36 locked keys. The verified StepUp procedure and coordinate alignment are described in [the editing guide](freecad.md#3-inspect-the-pcb-with-stepup). To rerun the historical exchange test on temporary copies:

```sh
python3 tools/freecad/run_macos.py tools/freecad/check_stepup.py
```

Then run `tools/check_stepup_readback.py` with KiCad’s Python. The StepUp harness exits its own GUI subprocess after saving because that runtime crashes during Qt teardown; independent KiCad readback is required. The test must change only the example opening edge, without altering key positions, pads, connectivity or the outer contour.

`tools/sync_pcb_study.py` resets reference placement; it is not an automatic synchronizer for hand-edited designs. Never use it to discard routing. The current routed-board receipt is [revI-routing.json](../validation/revI-routing.json). The pre-routing contour receipt remains historical [revI-electrical.json](../validation/revI-electrical.json); the full schematic/netlist validation is retained as historical [revF-electrical.json](../validation/revF-electrical.json).

## Routed boards

The routed boards pass the configured 0.5 mm copper-to-edge rule. Both have **zero DRC/ERC/parity violations and zero unconnected items**. The [fabrication guide](electronics.md) explains the per-half GPIO map. [Revision review](../design/reviews/revI-review.md).

The historical `tools/check_rebrand.py` command applies only to its identity-only snapshot. The September 23 identity migration preserves the original geometry. Native metadata and current filenames use Flan36; previous generation receipts keep their original source hashes. [Rename checks](../validation/rebrand-file-map.json) bind the previous snapshot to the current files.

## Color and frame update checks

The isolated [floor/Level installer](level-stack.md#reproduce) preserves its source and verifies the permitted changes before adoption. The color and print checks run after rebuilding the viewer:

```sh
node viewer/keycolors-check.cjs
node viewer/customize-check.cjs
node viewer/hex-check.cjs
node viewer/finishes-check.cjs
node viewer/battery-leads-check.cjs
node viewer/flush-print-check.cjs
node viewer/performance.cjs --smoke
python3 tools/freecad/run_macos.py tools/freecad/check_keycolors.py
python3 tools/freecad/run_macos.py tools/freecad/export_hotswap_visual.py --directory mechanical/revI
python3 tools/freecad/run_macos.py tools/freecad/check_audit_repairs.py \
  --source mechanical/revI/Flan36.FCStd --report build/current-parameters/result.json
python3 tools/freecad/run_macos.py tools/freecad/check_revI.py
```

`build/keycolors/` and `build/themes-print/` are ignored, reproducible test outputs: JSON/GLB downloads, palette collections, print ZIPs, screenshots and a native save/reopen copy. Native frame comparisons are included in `install_level_stack.py`; the earlier slim/flush installer and raised-frame sources are historical. The [mount study](slim-mount-study.md) produces separately named experimental geometry and a measured report under `build/`.

The [approved R4 frame implementation](frames-extra.md) supersedes the 13.39 mm shared-roof snapshot. The [slim/flush delivery receipt](../validation/revI-slim-flush.json) records the previous 14.8 mm stack and its nine print kits. For the 13.59 mm R4 update, use the current installation, geometry and export/viewer readbacks in the [approved-frame guide](frames-extra.md). The older `check_frame_collection.py`, `check_level_stack.py` and `check_print_kit.py` describe their historical geometries and palettes. Previous [customization](../validation/revI-customization.json) and [Label-only identity](../validation/revI-document-label.json) receipts retain their historical hashes.
