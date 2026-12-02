# Three.js r180 — pinned local runtime

Downloaded December 1, 2026 from the official `mrdoob/three.js` repository. This is a verified pinned release, **not a claim to be the latest release**. No package manager, dependency installation, reference-site bundle or external runtime CDN is used.

- Official tag API: https://api.github.com/repos/mrdoob/three.js/git/ref/tags/r180
- Annotated tag object: `9e8635e2031c25859dc47ba07e72230dccb2682a`
- Tag object's official API: https://api.github.com/repos/mrdoob/three.js/git/tags/9e8635e2031c25859dc47ba07e72230dccb2682a
- Tagger date: September 3, 2025, 11:47:06 UTC. The tag is unsigned; no signature-verification claim is made.
- Pinned commit: `0af9729d0c143a86a1d725d6e2c3ad83301f3f34`
- Official root tree: https://api.github.com/repos/mrdoob/three.js/git/trees/0af9729d0c143a86a1d725d6e2c3ad83301f3f34
- Official build tree: https://api.github.com/repos/mrdoob/three.js/git/trees/a114857a0d49f5bce92aabdff54a79b5462453aa

Files are unchanged official bytes. Raw source prefix: `https://raw.githubusercontent.com/mrdoob/three.js/0af9729d0c143a86a1d725d6e2c3ad83301f3f34/`; append `build/three.module.min.js`, `build/three.core.min.js`, or `LICENSE`.

| Local file | Bytes | SHA-256 | Official Git blob SHA-1 |
| --- | ---: | --- | --- |
| `three.module.min.js` | 338908 | `e2b5ee6bccd38fd6d8a2428546b83c5f2426d84b152ef82be8055556e3b40eb6` | `20d3c112761a519c7780a5ccc9f72a40937fa83b` |
| `three.core.min.js` | 381124 | `61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de` | `70c40977daa0f6e1e312c6b58e9bfe49cb5a87a4` |
| `LICENSE` | 1081 | `bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601` | `cf781430404b0ae0ba7d8dea3457a3515dd7c9b9` |

The renderer imports `three.module.min.js`, whose two import/export references resolve case-exactly to `./three.core.min.js`. Both are required. Their combined JavaScript transfer size is 720032 uncompressed bytes. The local MIT license retains the upstream copyright and permission notice; the builds also retain upstream license headers. No files were rebuilt or minified locally.
