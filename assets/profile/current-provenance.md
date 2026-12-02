# Current portrait provenance

The owner supplied both genuine local photos. Both were visually inspected. The naturally lit white-shirt portrait is used for all three derivatives; the navy-blazer photo is unused.

## Reproduce locally

Requires existing Pillow; no network, model downloads, automatic installation or photo uploads. Run from the project root:

```powershell
python scripts/prepare_current_portrait.py --write --white-source "G:/Pictures/BAS/image.png" --blazer-source "G:/Pictures/BAS/image (1).png"
python scripts/prepare_current_portrait.py --check
```

`--write` checks pinned input hashes/dimensions before processing, and source hashes afterward. `--check` uses only this manifest and repository files; neither G: nor the original photos is required. Original profile/social/font files are never written and their pinned hashes are checked in both modes.

## Truthfulness and limits

Only a local hand-traced silhouette/background replacement, crop and resize are applied. All fully opaque subject pixels match the source exactly before resizing; eyes, spectacles, hair interior, skin texture/color and expression are not retouched, relit, smoothed or generated. The portrait/About WebPs are lossless; the social card uses normal JPEG compression. The source has an existing outdoor cool cast and a shoulder cropped by its right edge; both are retained. The matte's outer band uses source green/cool-hair color separation to remove outdoor fringe, without recoloring the source. A one-source-pixel edge choke and 0.35px mask feather suppress mixed-background capture. Masking can omit tiny isolated flyaway hairs and has a subpixel softened boundary; no segmentation model, inpainting, generated anatomy, source grayscale conversion or face enhancement is used. The source framing limits how centrally the full head can be placed without inventing a shoulder. The rounded social panel is presentation only; the site supplies the portrait's rounded CSS framing.

The social card uses the existing Manrope font, actual name/role and palette; it adds no metrics. Cairo is shipped separately with official pinned Google Fonts provenance in `assets/fonts/arabic/README.md`.

## Machine-readable records

```json
{
  "version": 1,
  "sources": {
    "white": {
      "input": "G:/Pictures/BAS/image.png",
      "size": [
        1264,
        1632
      ],
      "mode": "RGB",
      "sha256": "af5b65263879571c659ce4fbe5dfd56cf92892f0d53dfbc196209e5a6f641ba4",
      "use": "Main portrait, About portrait and social-card photograph"
    },
    "blazer": {
      "input": "G:/Pictures/BAS/image (1).png",
      "size": [
        2715,
        2944
      ],
      "mode": "RGBA",
      "sha256": "d1b62e3357bf04ba671a8c3b1e6649e124512cb64f23a0b19baee688fe3adf41",
      "use": "Visually inspected; unused alternate; never modified"
    }
  },
  "crop_xyxy": [
    320,
    80,
    1264,
    1220
  ],
  "background_rgb": [
    247,
    247,
    248
  ],
  "pillow": "12.1.1",
  "pipeline": "hand-traced cubic matte; 4x antialias; 0.45px mask-only feather; edge-band green/cool-hair alpha refinement; 1px choke and 0.35px mask feather; neutral composite; crop; Lanczos resize",
  "outputs": {
    "current-portrait.webp": {
      "path": "assets/profile/current-portrait.webp",
      "size": [
        744,
        898
      ],
      "mode": "RGB",
      "bytes": 351602,
      "sha256": "a665e25996bd65497e4be710f7f08395a9375f391fd6ecd61c2be4ec8ae21f34",
      "decoded_sha256": "42d97e487fd8b2a1fd1387fc28b9fcd5e8d81785a3bab4e24bc6dfd633f733ce"
    },
    "current-about.webp": {
      "path": "assets/profile/current-about.webp",
      "size": [
        640,
        772
      ],
      "mode": "RGB",
      "bytes": 264760,
      "sha256": "138f7619c06619288792e7d0c0bb0662b7ce49e648f6e297db5b21b72f44ec39",
      "decoded_sha256": "a38c610eae319c5739fca818f7e9cf23881c1585708d265026fbc7a33b632c73"
    },
    "current-social.jpg": {
      "path": "assets/profile/current-social.jpg",
      "size": [
        1200,
        630
      ],
      "mode": "RGB",
      "bytes": 114134,
      "sha256": "bcbb8355c2299e8ff60e521d08fcdb8980f8db646261150eb2f62ef8ee1e3467",
      "decoded_sha256": "6b16c2e4aec656a8c2754c320b9ab4b3b87c358ff64ff841c774cc3a6b9567b4"
    },
    "current-matte.png": {
      "path": "assets/profile/current-matte.png",
      "size": [
        1264,
        1632
      ],
      "mode": "L",
      "bytes": 30401,
      "sha256": "7f1a14a64a593891eb1d1196ad5f36969dcdd78ab76b7cee8c2e9b36b848c3a9",
      "decoded_sha256": "7841ed1ea983dc3333493c6833b1dca701486ca242999f71832d62a7bc7c6fd5"
    }
  },
  "preserved_sha256": {
    "assets/profile/profile.jpg": "c70de59f9cf29d1272931af6f9856e9247a7533d04561bd54eb9d3e30e607955",
    "assets/profile/profile.webp": "a75c8b7fcfff1f5b2ebc4c1ddfcdbe7e5ea5ffa363c231566700b31d3a2afc3a",
    "assets/profile/profile-small.webp": "e15df3c8efd19111ab17e6b7ad1b7fbf7c920a44c197e92eb25395ffd2905339",
    "assets/profile/profile-cutout.webp": "cb9500df1b5d22d9450d00518b2698d334d60b8298221d964c8bf59cf9620897",
    "assets/social-card.jpg": "72d2dc0b23eb2761c2095125f4904bf150cf04ea9d9dc5ae96f2dbf7a7f824df",
    "assets/fonts/Manrope-Variable.ttf": "3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6",
    "assets/fonts/FONTLOG.txt": "b6b54bcc1dbd1b18d5afd087ec0b578097644b1c9ec3e0a642d4df7808f449c2",
    "assets/fonts/OFL.txt": "58172e0c0fac2cda8a37b348164bb55e44b0e69051e557e92b1d3f6910141f7b",
    "assets/fonts/README.md": "d6a08eb26b5d141638a09c82145f65a88bfb277c49829dec84687b06fdfd8832"
  },
  "font_sha256": {
    "assets/fonts/arabic/Cairo-Variable.ttf": "667c987182391c91f4e57a2f455b1794fb5e3ee6ca4ef3383e86bb690fa9c964",
    "assets/fonts/arabic/OFL.txt": "a4554e1799d42e1405924b61eb0e0722ae1623b1f1f07f995348f96c496362a9"
  }
}
```
