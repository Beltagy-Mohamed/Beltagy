# Natural full-frame portrait provenance

The owner explicitly selected this genuine local photograph after rejecting the previous masked presentation. The source and final derivatives were visually inspected. The complete original framing and outdoor background are retained, including the natural face, glasses, skin, hair and existing edge crop.

## Source and limitations

Original: `G:/Pictures/BAS/photo_2024-11-19_10-46-41.jpg`, 23,194 bytes, RGB JPEG, **316 × 408 pixels**. The filename is not independent evidence of the photograph's capture date. The lossless WebP's decoded RGB pixels match the entire decoded original exactly. No sharpening or color/contrast change was needed; the conservative choice is no retouching. No segmentation, masking, background replacement, face reconstruction, generative AI, skin smoothing, tint, extra anatomy, cropping or photo upscaling is used. No missing detail is recovered and source resolution is not enhanced. Display the portrait at no more than 316 CSS pixels wide; high-density displays cannot gain genuine detail.

The 1200 × 630 social JPEG places the same full photograph at its native 316 × 408 size at (820, 111). Only the surrounding editorial canvas is larger. Normal JPEG compression introduces small pixel differences; the photo area is exactly source-identical before this compression. Only `Beltagy El-Romhy` and `Software / Data / Culture` appear as text, using the existing local Manrope. No job title, date, location, metrics, endorsements or new factual claims are added.

## Reproduce and verify

Requires the already-installed Pillow and standard library; no installation, model, network or upload is used. Run from the project root:

```powershell
python -B scripts/prepare_natural_portrait.py --write --source "G:/Pictures/BAS/photo_2024-11-19_10-46-41.jpg"
python -B scripts/prepare_natural_portrait.py --check
python -B -O scripts/prepare_natural_portrait.py --check
python -B scripts/prepare_natural_portrait.py --self-test
```

`--write` requires the exact input byte hash, dimensions, mode and decoded pixel hash. It writes only the two named derivatives and this provenance file; originals and prior portraits/fonts are never written. All 17 pinned existing portrait/social/font/license/provenance files are checked before and after writing. Source bytes are hash-checked before decoding and after writing. `--check` is read-only, rejects source arguments, and requires no G: drive: it validates the manifest, encoded/decoded hashes, sizes, formats, source-identical portrait pixels and reproducible social composition using only repository assets. In-memory negative tests are available separately via `--self-test`. The manifest is an integrity record, not a digital signature. Encoder/library versions are recorded; different Pillow/WebP/JPEG/font-renderer versions may encode differently. Write operations are not transactional; a failed run must not be treated as a successful release.

## Machine-readable record

```json
{
  "version": 1,
  "source": {
    "owner_supplied_path": "G:/Pictures/BAS/photo_2024-11-19_10-46-41.jpg",
    "size": [
      316,
      408
    ],
    "mode": "RGB",
    "format": "JPEG",
    "bytes": 23194,
    "sha256": "efafbda83dd20096e3bdc05fb9eac835523b85c002a219aba950e862a24e6b73",
    "decoded_sha256": "2667987c7482611d360311d9ed6c51a3d01af645b173a4e260971adc9295424d"
  },
  "recipe": {
    "portrait": "Decode the entire source RGB JPEG; encode lossless WebP, method=6, exact=True. No other pixel operations.",
    "social": "1200x630 RGB editorial canvas #f7f7f8; red #e00020 and charcoal #141417; complete native 316x408 photograph at (820,111), no mask; JPEG quality=94, subsampling=0, optimize=True.",
    "social_text": [
      "Beltagy El-Romhy",
      "Software / Data / Culture"
    ],
    "font": "Existing assets/fonts/Manrope-Variable.ttf, weight=600; name 70px, descriptor 26px.",
    "processing": "No sharpening, color/contrast adjustments, segmentation, crop, resize, face reconstruction, generative AI, extra body or source upload."
  },
  "encoder": {
    "pillow": "12.1.1",
    "webp": "1.6.0",
    "jpeg": "8.0"
  },
  "outputs": {
    "portrait-2024.webp": {
      "path": "assets/profile/portrait-2024.webp",
      "size": [
        316,
        408
      ],
      "mode": "RGB",
      "format": "WEBP",
      "bytes": 95696,
      "sha256": "c2f7218a54ef4db9b1a2c3034de1c3fd332ea3fbc14a49af82df41dd8c9b96ef",
      "decoded_sha256": "2667987c7482611d360311d9ed6c51a3d01af645b173a4e260971adc9295424d"
    },
    "portrait-2024-social.jpg": {
      "path": "assets/profile/portrait-2024-social.jpg",
      "size": [
        1200,
        630
      ],
      "mode": "RGB",
      "format": "JPEG",
      "bytes": 86884,
      "sha256": "1f24925564b1bf00d973402d9110035c0495391e4e66e9d01b24183a7993239a",
      "decoded_sha256": "86167a27be3ed36f08ed7ca90568a7181b861248dbc1723fd47707795907c45d"
    }
  },
  "preserved_sha256": {
    "assets/fonts/arabic/Cairo-Variable.ttf": "667c987182391c91f4e57a2f455b1794fb5e3ee6ca4ef3383e86bb690fa9c964",
    "assets/fonts/arabic/OFL.txt": "a4554e1799d42e1405924b61eb0e0722ae1623b1f1f07f995348f96c496362a9",
    "assets/fonts/arabic/README.md": "dd4f82d7279b8c7e7fe0cc65d7207ec2aedad1e77dbd00bf5cc9a2d4e5f53a66",
    "assets/fonts/FONTLOG.txt": "b6b54bcc1dbd1b18d5afd087ec0b578097644b1c9ec3e0a642d4df7808f449c2",
    "assets/fonts/Manrope-Variable.ttf": "3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6",
    "assets/fonts/OFL.txt": "58172e0c0fac2cda8a37b348164bb55e44b0e69051e557e92b1d3f6910141f7b",
    "assets/fonts/README.md": "d6a08eb26b5d141638a09c82145f65a88bfb277c49829dec84687b06fdfd8832",
    "assets/profile/current-about.webp": "138f7619c06619288792e7d0c0bb0662b7ce49e648f6e297db5b21b72f44ec39",
    "assets/profile/current-matte.png": "7f1a14a64a593891eb1d1196ad5f36969dcdd78ab76b7cee8c2e9b36b848c3a9",
    "assets/profile/current-portrait.webp": "a665e25996bd65497e4be710f7f08395a9375f391fd6ecd61c2be4ec8ae21f34",
    "assets/profile/current-provenance.md": "84b52963346964a280615db59fb1930d896febffc3cc6cd389f141ce1477c8cc",
    "assets/profile/current-social.jpg": "bcbb8355c2299e8ff60e521d08fcdb8980f8db646261150eb2f62ef8ee1e3467",
    "assets/profile/profile-cutout.webp": "cb9500df1b5d22d9450d00518b2698d334d60b8298221d964c8bf59cf9620897",
    "assets/profile/profile-small.webp": "e15df3c8efd19111ab17e6b7ad1b7fbf7c920a44c197e92eb25395ffd2905339",
    "assets/profile/profile.jpg": "c70de59f9cf29d1272931af6f9856e9247a7533d04561bd54eb9d3e30e607955",
    "assets/profile/profile.webp": "a75c8b7fcfff1f5b2ebc4c1ddfcdbe7e5ea5ffa363c231566700b31d3a2afc3a",
    "assets/social-card.jpg": "72d2dc0b23eb2761c2095125f4904bf150cf04ea9d9dc5ae96f2dbf7a7f824df"
  }
}
```
