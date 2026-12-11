# Using the explorer

[Open the 3D explorer](https://flankbd.com/explore/) · [Download the complete offline explorer (ZIP)](explore/offline.zip?raw=true)

![The 3D explorer on a desktop: the top bar, the model with its layers apart, and Design beside it](images/site-explorer.webp)

![The home page and the explorer on a phone](images/site-phone.webp)

The explorer uses the home page's look. The page takes its colors from the keyboard: the named theme the left half wears, or its own case and frame colors, with a dark page for dark-bodied designs. The page keeps at least 0.10 of OKLCH lightness away from the case, so a pale case sits on a darker page and never blends into it. A large side window lights the assembly. Printed parts take the surface of their filament: plain, matte, silk, metallic, sparkle, marble, wood, carbon fiber or glow, and translucent and transparent ones show the parts behind them, down to the PCB and its silkscreen. A color without a spool keeps the plain satin finish. Nearby surfaces block some reflected light in the gaps, and the cast shadow softens with distance from the floor. Software rendering and `explore/?render=flat` use the same light direction with a simpler fill and a drawn shadow under each half. GLB exports keep the design’s original material colors.

Drag to orbit, scroll or pinch to zoom, and right-drag or use two fingers to pan. The camera chip at the bottom left chooses **3D, Top, Front, Left, Right, Back or Bottom**; a narrow scene folds them into one **3D view** menu. Bottom looks up at the boards with the rear edge at the top, so the back silkscreen reads correctly. Beside the chip, **Fit** recenters visible parts without changing the viewing angle and **Reset** resets the camera only, preserving visibility, separation and your design. The vertical slider between the model and the panel separates the layers: up takes them apart, down puts them back together.

The top bar holds the lockup back to the home page, the three modes **Design · Parts · Build**, **Undo / Redo**, the save state, **Share**, **About** (ⓘ) and **EN · ES**. English is the default; **ES** switches every label, note and status line to Spanish, and the device remembers the choice for both the explorer and the home page. Names of themes, frames, case styles, keycap shapes and palettes stay the same in both languages, as on the home page. On a narrower window **Share** folds to its icon and the save state steps aside. The lockup reads *flan keyboard* where that fits beside the tools, *flan kbd* where it does not (down to 320 px phones), and *flan* as a last resort. The viewer opens in Design with the panel beside the model; the panel has no outline and scrolls on its own.

- **Design** stacks one section per choice, with real thumbnails: **Size**, **Theme** (35 swatches), **Case**, **Keycaps** and **Frame**, then **Electronics** with **Battery** and **PCB** as single rows. A short index at the top of the panel jumps to each section. The usual options stay in view; everything else opens in place behind one link per section, in the accent color: **Per half** for themes and cases (halves, colors and finish, matching the frame and rim), **Paint keys** for keycaps (halves; all keys, a row, a column or one key on the real key map; the color; curated and saved palettes), **Fine-tune** for frames (halves, body and accent colors, design colors) and the Battery and PCB rows (halves and profiles; back-silkscreen [edition](electronics.md#editions), solder mask, underside and Gerber/drill ZIPs). **Done** closes a section's options again. **Size** lists Flan36 and every [family variant](variants.md). A variant loads its own case and PCB on demand; its added keys copy the key beside them (K00 follows K01, K41 follows K01 and so on) and its added fasteners copy H1. Its print kit uses its own case parts, and its PCB links its Gerber packages without silkscreen editions, which exist for Flan36's boards only. The PCB edition and mask color are saved in the design JSON; the color is not in the Gerbers, so pick the same one in the quote.
- **Parts** shows **Inside** and **Stack** previews, then every component group with its count, an eye for Hide/Show and a **Solo** toggle; pressing a pressed Solo brings the assembly back. **Show all** at the top of the panel restores every installed component and closes separated layers.
- **Build** takes the design to a keyboard, in six numbered steps for the chosen size: **Buy the parts** (the size's switch, socket and diode packs and screws, with the [parts guide](parts.md#quantities-by-size); for Flan36, **Screws** switches between the low-head reference and [common M2 screws](common-fasteners.md), which changes the plates and frames of the print kit along with the list and guide); **Order the PCBs** (the Gerber/drill ZIPs of the chosen edition, with the mask to pick); **Print the parts** (the print kit); **Solder and inspect**; **Flash the firmware** (the size's three UF2 files); **Assemble** (the [build guide](build.md)). **Build this keyboard →**, at the end of Design (after Electronics; on a phone, below each tab's options), leads there. Below, **Keep your design** holds **Share**, the JSON, downloads (GLB, offline explorer, source CAD) and saved versions with recovery.
- **About** (ⓘ) contains original design and CAD by Eduardo Ruiz, a link to support Flan on [Ko-fi](https://ko-fi.com/eduarbo), dimensions, resources and credits. Full license texts expand individually; their close button remains visible.

**Share** copies a link that opens this exact keyboard. A design that a home-page look describes completely gets the short look link below; any other design, such as painted keys, custom colors, mixed halves, a battery, a PCB edition or common M2 screws, travels whole in a compressed `?design=` parameter. Opening either link applies the design as a new step: Undo returns to the saved design, and the parameter then leaves the address.

Selecting a component row or tapping a part in the model replaces the panel content with that part's card. Below its description, **Visible / Solo / All** acts on the whole selection: hide or show it, show only it, or show every installed part. Each individual piece has its own eye and **Solo**. **Back** restores the previous page, scroll position and panel size. **Customize this part** opens the matching Design section with its options open and targets that half or key when applicable.

On phones and portrait screens the model stays on top with the slider at the thumb, and a sheet holds the home page's tabs: **Size, Theme, Case, Keys, Frame, Battery and PCB**, each with its current choice. Options scroll sideways in one row; **Fine-tune** opens inside the sheet. Drag the sheet's grip between three stops: **model focus**, **shared screen** and **panel focus**. The canvas resizes with the sheet. On wider screens, drag the panel's edge to choose its width. The grip also works with arrow keys and Home/End: Up/Down selects phone stops, Left/Right adjusts the width, and Home/End chooses the minimum/maximum. **›** (⌄ on phones) hides the panel; a mode brings it back. Modes behave as tabs, so choosing the open mode keeps it open. Sections share your chosen panel size; closing and reopening retains session position and scrolling. A short text-entry viewport temporarily enlarges the panel while retaining the canvas.

Escape dismisses an open dialog or the views menu; otherwise it returns from a selected-part card before hiding the panel. Closing restores focus to the opener. Hover or keyboard-focus a component row to highlight it in the model. Resizing and orientation changes preserve your viewing angle, pan and relative zoom while fitting the available canvas.

Visibility is a preview choice, separate from what your design includes. To omit or reinstall a display frame, open **Parts → Frame → Installed display frames** and change Left or Right. The print kit and saved configuration follow that choice. The nice!view stays on J2. **Show all** reveals installed parts; it does not reinstall an omitted frame. Case, frame and battery edits retain explicit **Both / Left / Right** targets.

**Undo / Redo** keeps 40 design steps during the current session. Ctrl/Cmd Z and Ctrl/Cmd Shift Z work outside text fields. One continuous color gesture is one step. View changes are separate from design history.

In **Build → Keep your design**, give your design a name and save its JSON. Load that file to return to the same shapes, per-key colors, frames and batteries. JSON also transfers selections to FreeCAD.

## The home page

[flankbd.com](https://flankbd.com/) opens on a live, simplified configurator; the full explorer is at [`/explore/`](https://flankbd.com/explore/). On load the layers ease apart, then the keyboard turns and floats slowly until you drag it. The vertical slider separates or reassembles the layers, ⏸ stops the standby motion and the cube resets the view. ⌘/Ctrl-scroll zooms, and so does a trackpad pinch where the browser sends it as one (Chrome does), so ordinary scrolling still moves the page. On a touch screen two fingers pinch the zoom (up to 2.5× on the phone layout, where the options sit under the model; 3.6× elsewhere), one finger turns the keyboard sideways, and a vertical swipe still scrolls the page; the hint under the model does not block a drag. The turn eases over the same time at any frame rate, so the model follows a finger as closely on a slow phone.

- **Size, Theme, Case, Keycaps and Frame** change the model at once. Theme colors the case, frames and keycaps exactly as the explorer's theme presets do, and the page eases to colors derived from it in about 600 ms; dark-bodied themes give a dark page. Every option's thumbnail is rendered live in the current colors, where it can be seen: all of them beside the model, and on a phone those of the open tab, drawn when it opens. Another size's pack is fetched when its picture is first wanted: beside the model at once, on a phone when **Size** is opened or the spec sheet's size card nears the screen.
- **Favorites**, the spool themes with a heart in the explorer, sit in one row; when more are saved than fit, the arrows beside their title page through them (a swipe works too) and the edge that hides some fades.
- The model's displays show the design the configurator's firmware starts with, Bongo Cat on the left and the aquarium on the right, in the firmware's own pixels ([screen art](../tools/export_screen_art.py)). The published UF2 files show ZMK's status screen.
- **Browse 6** lists the six display frames. Hovering one previews it on the model; nothing changes until **Apply**, for both halves or one. A frame keeps the theme's colors unless you choose its own palette.
- **The spec sheet** draws each card from the same model in the current colors: the side profile with its case-to-frame height and the 18 × 17 mm pitch, both measured from the meshes, the nice!nano, the nice!view, the four sizes, the separated electronics stack, the six frames and the PCB. They render when the sheet nears the screen.
- **Your keyboard has a little more to say**, under the model, shows six display designs as their native pairs; each opens the [firmware configurator](https://flankbd.com/configure/), where both displays animate on the firmware's C code and keys and layers can be edited. **Firmware** in the top bar opens it too; compiling and installing stay on the [local service](configurator.md).
- **Open this build in 3D** opens the explorer on the same design. English by default; **ES** switches to Spanish. The last look and language stay on the device.

The explorer accepts the same look as a link: `explore/?size=flan54&theme=gameboy&case=solid&keys=saddle&frame=talavera,gameboy&palette=frame,theme`. Every parameter is optional (Flan36, SNES, Color rim, Original and the theme's frame, or the default frame). `frame` and `palette` take one value for both halves or `left,right`. The look opens as a new design: **Undo** returns to the saved one, and the parameters leave the address so a reload keeps later edits. The flan lockup at the left of the bottom bar returns to the home page.

`node viewer/build.mjs` writes the explorer and then the home. `viewer/home-build.mjs` (also runnable alone) welds, simplifies and meshopt-encodes the scene's own meshes: one common pack of keycaps, switches, frames and electronics, and one pack per size with its three cases and PCB. Its receipt, [`validation/revI-home.json`](../validation/revI-home.json), records each family's error bound, source and result triangle counts and pack sizes. Fasteners and the underside diodes are left out. The model draws one instanced call per repeated mesh (switch housings, stems, sockets), about 130 calls in all. Resolution follows the frame rate, the standby motion draws every other frame, and thumbnails render one at a time while the model is still, read back from the GPU without stalling it. A browser without hardware acceleration gets no antialiasing, a lower resolution and no standby motion. `viewer/home-performance.cjs` measures load, intro, standby, a drag and a theme change on the real GPU (`FLAN_GL=software` for the worst case). On 2026-10-18 on an Apple M5 at 1920 × 1080 and 1440 × 900, both at 2×, every phase held 60 fps with one 70 ms task at load; with software rendering a drag held about 50 fps.

The build also writes the rail's buttons into the page itself, from `viewer/home/options.js`, so the page's layout is final before the script runs and nothing moves when it starts.

The page starts in three steps, so its text and picture never wait for 3D:

1. **The page** (about 36 KB compressed) carries its own small script for the rail, the language and the colors, and paints at once. As it opens, the chosen theme is placed in view without an animated scroll: a browser stops timing a page's largest picture at the first one.
2. **The poster** comes first on the line. A phone (up to 720 px wide) gets `home-poster-800.webp`, 37 KB, as sharp as the model it draws there; wider screens get the 1600 px file.
3. **The 3D engine**, `assets/home-engine-<hash>.js` (three.js and `viewer/home/model.js`, about 150 KB compressed), and the two mesh packs of the look are asked for once the poster is on screen, has failed or 3 s have passed, the engine ahead of the meshes. The browser compiles the engine off the main thread; the renderer, the room light and the meshes are then prepared in separate turns. A look chosen in the meantime is the one the model opens on. Without WebGL none of them is fetched. If the engine or the meshes do not arrive, the page reloads once (it may be a copy from before a later publication); after that the poster, a note and a working rail remain.

Normals are creased at 45° by `viewer/home/creased.js`, which gives the values of three's `toCreasedNormals()` bit for bit, several times faster; `node viewer/home-normals-check.mjs` compares both on every mesh of every published pack and needs no browser.

`viewer/home-poster.cjs` renders both posters shown until WebGL is ready and the social image from the built page; `viewer/explore-still.cjs` captures the picture the explorer shows while the home page's look loads, and the build leaves that picture out when the meshes, colors or lighting it was made from have changed; `viewer/home-check.cjs` serves `docs/` and checks the page end to end, including the explorer opening on the chosen look, the order the page starts in, a phone's poster and pictures, and the page without its engine. `viewer/home-touch-check.cjs` sends the browser real multi-touch input (Chromium only) and checks the pinch, the turn and the page's own scroll; given a URL it reads that page instead.

## Saved data and recovery

Opening the viewer never overwrites saved data. If an older or damaged value cannot be read, it stays intact and a **Save warning** links to recovery.

Two current viewer tabs cannot silently replace one another's changes. A stale tab keeps a separate recovery draft. **Build → Saved versions & recovery** lets you download the original values and those drafts. You can load the saved version, export your current design separately, or explicitly use it as the saved version; replacement keeps a recovery copy first. Palette conflicts use the same protection. Import recovered palette files through **My palettes**.

If browser storage is unavailable, the design remains editable and exportable in that tab. Export before closing. Session undo does not survive a reload.

## Online and offline

The online page is about 1 MB of markup and script. It fetches a short description of the scene, then only the meshes its design shows, each option in its own hashed file:

- **First frame:** the outside of the keyboard (cases, frames and keycaps) and the fixed parts, about 2 MB for a typical design. A bar under **Loading model…** follows this download. A link to the home page's look also shows a picture of that look until the model is drawn.
- **Right after:** the PCB and the batteries with their leads, which sit inside the closed case, about 3 MB. **Loading parts…** shows while a part is on its way, and GLB and print exports wait for it.
- **On demand:** another option's meshes arrive when its cards first come into view or a design chooses it. All 42 files together are 12.5 MB; before, every visit fetched one 38 MB file.

Positions and triangles are stored exactly and read back byte for byte when the site is built; normals are stored as 16-bit octahedral vectors, under 0.01° from the scene's own. Print files are fetched only when you request a print kit, and the PCB cards' pictures when the PCB section is first seen. Files are matched to the viewer version before use.

A mesh file that does not arrive is asked for again after 4, 15 and 60 seconds and when the connection returns; choosing the option again also retries. Meanwhile the part keeps its earlier mesh, a message says so and exports wait. A failed print download can be retried without changing the design.

Use the **Download offline viewer** link for a complete, single-file copy inside a ZIP: unzip it and open `Flan-revI.html`. It opens without a server or network and includes configuration, GLB and print-kit export. The online `index.html` alone is not the offline download. `node viewer/build.mjs` also writes that file to `docs/explore/offline.html` for the checks; Git ignores it, so the repository holds one compressed binary instead of a 56 MB page of text.

GLB exports all installed parts assembled, regardless of hidden layers or exploded offsets. Its units are meters; use FreeCAD/STEP for solid editing.

Both use the same full-resolution geometry. Print kits preserve the exact native STL files; 3MF retains the registered material volumes.

## Verification and reproduction

The current interface's browser evidence is in [the interaction receipt](../validation/revI-interaction.json), recorded before the 2026-11-24 base change, including its CUA method and exercised viewports. Earlier [canvas workspace](../design/reviews/canvas-workspace.md) and [reliability](../validation/revI-reliability.json) receipts describe their stated revisions.

With the locked viewer dependencies installed, rebuild and run the non-browser configuration checks:

```sh
node viewer/build.mjs
node viewer/config-contract-check.cjs
node viewer/rebrand-check.cjs
```

The browser checks drive the current controls: the top bar's modes, the Design sections and their Fine-tune, Parts rows with eye and **Solo**, and part pages with **Visible / Solo / All**. They load `docs/explore/offline.html`; `reliability-check.cjs` also serves `docs/explore/index.html` locally to exercise the online print loader. The removed half filter, leader lines, annotations and per-key shape editor are covered by their current equivalents: per-piece eyes, hover highlights, part pages and design-file import.

On 2026-10-18, with playwright-core 1.56.1 and Chrome for Testing 156, these passed with no runtime errors against the then `docs/offline.html` SHA-256 `0fd8a433…`: `variant-check.cjs` (every built size and back, with persistence), `check.cjs`, `responsive-check.cjs`, `customize-check.cjs`, `frame-orientation-check.cjs` (Game Boy and Hanafuda), `battery-leads-check.cjs`, `cap-rows-check.cjs`, `reliability-check.cjs`, `frame-collection-check.cjs`, `display-seam-check.cjs`, `loading-check.cjs`, `keycolors-check.cjs` and `hex-check.cjs`.

Run any check with a local Playwright and Chromium:

```sh
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright-core FLAN36_BROWSER=/path/to/chromium node viewer/check.cjs
```

`meshes-check.cjs` serves the built site, checks that a link's design fetches its own mesh files and not the other options', then fails a mesh file and checks the message, the waiting exports and the recovery. `fasteners-check.cjs` covers the optional screw profile from the selector to the downloaded files; see [common M2 screws](common-fasteners.md#reproduce-the-optional-kit). `page-colors-check.mjs` needs no browser: it checks that every theme's page keeps its case visible and its text readable.

`capture-readme.cjs` regenerates the README and guide images from the built site, served as GitHub Pages serves it: the renders (`revI-assembled`, the three `revI-case-*`, `revI-level`, `revI-case-rim-open`, the design notes' `revI-top`, `revI-side`, `revI-stack` and `revI-corner`, and `revI-pcb-underside`, transparent with the contact shadow), the explorer screenshots (`revI-themes`, `revI-key-colors`, `site-explorer`) and the home page (`site-home`, `site-phone`). It records their hashes in [the image receipt](../validation/revI-readme-images.json):

```sh
FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright FLAN36_BROWSER=/path/to/chromium node viewer/capture-readme.cjs
```

The silkscreen textures come from the fabrication ZIPs themselves: `tools/build_silkscreen_textures.py` (with `tools/requirements-silkscreen.txt`) rasterizes each package's `B_Silkscreen`, then `tools/build_viewer_revI.py` and `viewer/build.mjs` embed them.

Browser checks write only ignored artifacts under `build/`; `check.cjs` keeps its case captures in `build/case-variants/`, since `capture-readme.cjs` owns the README images. A passing run must identify the current built viewer and contain no runtime errors. The [reliability plan](../design/reviews/reliability-plan.md) and its original receipts retain their historical scope and hashes; `python3 tools/restore_reliability_review.py` restores their ignored advisory artifacts.

After publication, compare the anonymous source archive and served viewer assets with the exact published commit:

```sh
python3 tools/check_public_delivery.py <published-commit>
```

This checks delivered bytes. The interaction receipt separately records functional browser evidence.

Save serialization uses the browser [Web Locks API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API). Without it, the viewer preserves a separate recovery draft and offers JSON export instead of overwriting shared saved state.
