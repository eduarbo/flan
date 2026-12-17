# Artwork of the displays

`node tools/display_preview/export_firmware_assets.mjs` packs these sheets into
`firmware/display/assets.c`. It checks every file against `vendor/provenance.json`
first, and every packed pose through the C decoder afterwards. `art.js` reads them.
No sheet is redrawn: transparent padding is trimmed with one box for all the poses
of an animal, and colors are reduced to black and white.

- **Bongo Cat:** VostokLabs, [Bongo Cat Monitor](https://github.com/vostoklabs/bongo_cat_monitor), MIT.
- **Luna:** HellSingCoder (HellTM), distributed in the QMK community. `luna.c` keeps
  its GPL-2.0-or-later header and contributor notices. Only its bitmap frames are read.
  [Source](https://github.com/mctechnology17/qmk-config/blob/e8060cae951fba045539e50b7aaa362cf9df23fe/luna.c)
- **Conejito and Ninja Frog:** Pixel Frog, CC0-1.0,
  [Pixel Adventure](https://pixelfrog-assets.itch.io/pixel-adventure-1) and
  [Pixel Adventure 2](https://pixelfrog-assets.itch.io/pixel-adventure-2), from the
  [marpor/PixelAdventure mirror](https://github.com/marpor/PixelAdventure/tree/fb168c3a1efc859312ce4c16d2a30c91ef796098).
- **Aquarium:** two sheets generated with image_gen for Flan; their prompts are beside them.

`art.js` is GPL-3.0-or-later. Attribution does not imply endorsement.
