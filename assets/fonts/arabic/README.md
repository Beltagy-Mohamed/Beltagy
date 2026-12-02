# Cairo — self-hosted Arabic variable font

- CSS family: `Cairo`
- Local file: `assets/fonts/arabic/Cairo-Variable.ttf`
- Unmodified official Google Fonts binary; the filename alone is normalized for a stable local URL. No subsetting or font installation.
- Official repository: <https://github.com/google/fonts>
- Pinned commit: `a2c83daed9bc723922de8d0a9512990bd3d91df4`
- Exact font source: <https://raw.githubusercontent.com/google/fonts/a2c83daed9bc723922de8d0a9512990bd3d91df4/ofl/cairo/Cairo%5Bslnt%2Cwght%5D.ttf>
- License source: <https://raw.githubusercontent.com/google/fonts/a2c83daed9bc723922de8d0a9512990bd3d91df4/ofl/cairo/OFL.txt>
- Retrieved December 1, 2026 using an HTTPS GET, bounded to 1 MiB per file. No photos or local files were sent.
- Copyright: 2009 The Cairo Project Authors. Included `OFL.txt` is the exact upstream SIL Open Font License 1.1.
- Font: **599,548 bytes**, SHA-256 `667c987182391c91f4e57a2f455b1794fb5e3ee6ca4ef3383e86bb690fa9c964`.
- License: **4,473 bytes**, SHA-256 `a4554e1799d42e1405924b61eb0e0722ae1623b1f1f07f995348f96c496362a9`.

One variable file supplies the required Arabic weights 400, 500 and 600. The upright design has calm, modern Arabic shapes, a consistent Latin companion, Arabic punctuation, and both spelling variants `بلتاجي الرمحي` / `بلتاجى الرمحى`. Use the default upright slant; do not synthesize italics. Existing Manrope files are not changed.

Suggested integration (the coordinator owns CSS):

```css
@font-face {
  font-family: 'Cairo';
  font-style: normal;
  font-weight: 200 1000;
  font-display: swap;
  src: url('../fonts/arabic/Cairo-Variable.ttf') format('truetype');
}
html[lang='ar-EG'] {
  --font-body: 'Cairo', 'Segoe UI', sans-serif;
  --font-display: 'Cairo', 'Segoe UI', sans-serif;
}
```

The 200–1000 `wght` range is retained from the official variable binary; `slnt` defaults to zero. Validate the actual downloaded axis metadata and glyph coverage with installed FontTools. Browser shaping and complete translated-page glyph coverage remain integration checks; Pillow on this preparation machine has no RAQM shaping and is not used to typeset Arabic text into images. There is no runtime Google Fonts request.
