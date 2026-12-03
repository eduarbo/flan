# Artwork sources

All source assets are vendored unchanged with commit and SHA-256 records in
`vendor/provenance.json`. Browser presentation changes the palette for the
monochrome displays and scales by whole integers. Transparent sprite-sheet
padding is cropped consistently across poses; character pixels are not redrawn.

- **Neko:** artwork by Juan Gotoh, with xneko/oneko bitmap adaptations by
  Masayuki Koba and Tatsuya Kato. Sheet and pose coordinates from
  [adryd325/oneko.js](https://github.com/adryd325/oneko.js/tree/7ef010b451c5bafe86a379b9b4c5df6f9ddffa62).
  The distribution's MIT notice is retained in `vendor/oneko/LICENSE`.
  [Neko artwork provenance](https://github.com/winebarrel/Neco#sprites--license).
- **Luna:** artwork and original keyboard-pet design by HellSingCoder (HellTM),
  distributed in the QMK community. The vendored `luna.c` retains its
  GPL-2.0-or-later header and contributor notices; the repository GPL-3 license
  is retained. Only the five pairs of 32×24 bitmap frames are decoded; no
  upstream firmware or setup script is executed.
  [Source](https://github.com/mctechnology17/qmk-config/blob/e8060cae951fba045539e50b7aaa362cf9df23fe/luna.c).
- **Ninja Frog, Ghost, Bunny, Mushroom:** Pixel Frog, Pixel Adventure 1 and 2.
  The artist releases these assets under CC0-1.0:
  [Pixel Adventure](https://pixelfrog-assets.itch.io/pixel-adventure-1),
  [Pixel Adventure 2](https://pixelfrog-assets.itch.io/pixel-adventure-2).
  The original sprite sheets are obtained from the publicly distributed
  [marpor/PixelAdventure asset mirror](https://github.com/marpor/PixelAdventure/tree/fb168c3a1efc859312ce4c16d2a30c91ef796098),
  whose attribution is retained. No purchase or account access was performed.

These are local interface studies. References to upstream assets do not imply
endorsement. Code created for this study is GPL-3.0-or-later, as in the repository.
