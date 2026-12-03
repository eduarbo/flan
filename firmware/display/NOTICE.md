# Display artwork

Bongo Cat uses VostokLabs / Bongo Cat Monitor artwork under MIT. Original sprites,
license and pinned provenance are in
`design/proposals/display-bongo-reference/vendor/vostoklabs/`.

Aquatic sprites were generated for Flan in character rounds 9 and 10. Their
original files, prompts and hashes remain under `design/proposals/`.

`assets.c` is a reproducible native-resolution, monochrome conversion of that
artwork. No artwork is approximated with geometric replacement drawings.

Luna retains HellSingCoder's QMK artwork (GPL-2.0-or-later); Conejito and Ninja
Frog retain Pixel Frog's Pixel Adventure artwork (CC0). Original files, license
texts and pinned provenance: `design/proposals/display-characters-r6/NOTICE.md`
and its `vendor/` directory. All native poses are losslessly RLE/XOR-compressed
after the existing monochrome conversion. The asset exporter verifies every
pose and coverage byte through the same C decoder used on the device.
