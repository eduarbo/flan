# Display artwork

`assets.c` is a reproducible native-resolution, monochrome conversion of the
original sheets in `design/display-art/`: Bongo Cat (VostokLabs, MIT), Luna
(HellSingCoder, GPL-2.0-or-later), Conejito and Ninja Frog (Pixel Frog, CC0) and
the aquarium's animals, generated for Flan. Originals, license texts, prompts and
pinned provenance: `design/display-art/NOTICE.md`. All native poses are losslessly
RLE/XOR-compressed after the conversion. The asset exporter verifies every pose and
coverage byte through the same C decoder used on the device.

The other scenes keep their art and notices beside it, in `design/proposals/`.
