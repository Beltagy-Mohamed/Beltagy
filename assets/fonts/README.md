# Self-hosted Manrope

`Manrope-Variable.ttf` is the unmodified Google Fonts distribution of Manrope,
renamed locally from `Manrope[wght].ttf`. Serve this one font file from this site;
no Google Fonts stylesheet, remote font request, installation or conversion is
required. The accompanying license and font log are also unmodified.

## Pinned provenance

- Official distribution repository: `https://github.com/google/fonts`
- Distribution commit: `3be84ecb1cb6f259e6766badc72d86fcb28f5232`
- Commit resolved using the official GitHub API:
  `https://api.github.com/repos/google/fonts/commits/main`
- Directory listing checked at that exact commit:
  `https://api.github.com/repos/google/fonts/contents/ofl/manrope?ref=3be84ecb1cb6f259e6766badc72d86fcb28f5232`
- The pinned directory contains no WOFF2 file. The original TTF is below the
  250 KiB (256,000-byte) limit, so no subset or derivative was generated.
- Internal font name-table version: `Version 4.505` (read from the binary; not
  inferred from the repository commit or font log).
- TrueType signature: `00 01 00 00`; variable axis: `wght` 200–800, default 200;
  normal/upright only. Use the same file for regular 400, medium 500 and semibold
  600. The native axis default does not prescribe the CSS body weight.
- License: SIL Open Font License 1.1, copyright 2018 The Manrope Project Authors;
  see the complete `OFL.txt` before redistribution or modification.

## Exact source URLs and integrity

### `Manrope-Variable.ttf`

- Source: `https://raw.githubusercontent.com/google/fonts/3be84ecb1cb6f259e6766badc72d86fcb28f5232/ofl/manrope/Manrope%5Bwght%5D.ttf`
- Bytes: `164700`
- SHA-256: `3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6`

### `OFL.txt`

- Source: `https://raw.githubusercontent.com/google/fonts/3be84ecb1cb6f259e6766badc72d86fcb28f5232/ofl/manrope/OFL.txt`
- Bytes: `4387`
- SHA-256: `58172e0c0fac2cda8a37b348164bb55e44b0e69051e557e92b1d3f6910141f7b`

### `FONTLOG.txt`

- Source: `https://raw.githubusercontent.com/google/fonts/3be84ecb1cb6f259e6766badc72d86fcb28f5232/ofl/manrope/FONTLOG.txt`
- Bytes: `3075`
- SHA-256: `b6b54bcc1dbd1b18d5afd087ec0b578097644b1c9ec3e0a642d4df7808f449c2`

## Asset validation

Validated with the already-installed Python `fontTools.ttLib.TTFont`, with
checksum checking enabled and every table decompiled: TrueType signature,
`fvar` axis bounds/default, 742 glyphs, all 95 printable ASCII code points,
nonempty UTF-8 license/font log, file sizes and SHA-256 digests. The font is the
complete supplied TTF, not a Latin subset. No dependency was installed.

Browser loading, font fallback, layout/reflow and responsive visual checks are
integration checks handled separately from asset validation.
