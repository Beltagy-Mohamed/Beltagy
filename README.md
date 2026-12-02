# Beltagy El-Romhy — portfolio

A static, technical-first personal portfolio for software systems and data, with a distinct **Poetry & memory** route to the existing literary site. Earlier machine-learning, computer-vision and data projects remain a visible foundation. The current revision adds an optional real Three.js journey using a lazy, locally vendored MIT dependency, not a CSS-depth substitute. No framework, package install, build step, analytics, or remote rendering service is required; the complete HTML story is the fallback.

## Preview locally

From this directory:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. The browser checks below also serve the site under `/Beltagy/`, matching the existing GitHub Pages project path.

## Files

- `index.html` and `ar/index.html`: complete English and Egyptian-Arabic pages, with native language links, self-canonicals, reciprocal language alternates and shared person identity in JSON-LD. Arabic uses `ar-EG`, RTL layout and Western digits; it is not a JavaScript translation overlay.
- CSS loads in this order: `assets/css/tokens.css` (shared tokens) → `site.css` (responsive components and print rules) → `journey.css` (complete chronological fallback and optional sticky WebGL stage) → `theme.css` (light/dark, theme/social and print overrides).
- `assets/js/site.js`: optional mobile navigation, accessible project filters, an illustrative process disclosure, and footer-year enhancement. Content and navigation remain available without JavaScript; all five foundation projects are shown in the fallback.
- `assets/js/theme-init.js`: small head bootstrap before CSS; `theme.js`: deferred preference handling; `journey.js`: module loader, native chapter navigation and fallback ownership. The theme follows the OS until a valid explicit `light`/`dark` choice is saved under `beltagy-theme`; blocked storage must not break the page.
- `assets/js/timeline3d.js` and `timeline-math.mjs`: renderer/math module; `assets/vendor/three/`: official Three.js **r180**, pinned to commit `0af9729d0c143a86a1d725d6e2c3ad83301f3f34`, with MIT license and exact file hashes in `PROVENANCE.md`. This is a verified pin, not a latest-release claim. Native scrolling drives the camera and red rope; no GSAP, Lenis or scroll interception.
- `assets/js/reading-progress.js`: real whole-document scroll progress, coalesced with animation frames and updated on resize. Its labeled meter starts hidden, stays hidden without JavaScript and is omitted from print; it is not a live announcement, experience score or journey-only percentage.
- `assets/logo.svg` and the matching inline wordmark: original open-book / paired-bracket concept with a red joining point; a design concept, not trademark clearance.
- `assets/icons.svg`: local SVG icon sprite. No external icon runtime.
- `assets/fonts/`: bundled Manrope and `arabic/Cairo-Variable.ttf`, with OFL licenses and pinned-source notes. Fonts are served locally, not from a runtime CDN. Body/UI/headings use a calmer 400/500/600 hierarchy with system-sans fallback; Arabic preserves joining and uses more generous line spacing without letter spacing.
- `assets/profile/*.webp`, `assets/certificates/previews/`: optimized derivatives; originals remain untouched.
- `assets/projects/`: original project illustrations or clearly attributed owner-repository imagery; concepts are not presented as live-product screenshots or measured results.
- `assets/profile/hero-cutout.webp`: lossless 744×914 RGBA derivative, 362,796 bytes, from the pinned original and unchanged matte with crop `(0, 80, 1264, 1632)`. It shows the available shirt/shoulder over a compact diagonal red panel; 8% CSS enlargement and a smooth lower outline conceal the source edge without inventing anatomy. About has no duplicate photograph. `current-portrait.webp` (744×898) and `current-about.webp` (640×772) remain byte-preserved but inactive. Source/matte disclosures remain in `assets/profile/current-provenance.md` and `assets/ui-media-provenance.json`.
- `assets/js/motion.js`: dependency-free, visible-first native entrance motion, once per element, 420 ms / 10 px; 986 bytes gzip. Reduced motion, print, pagehide and unsupported APIs keep content readable. It does not animate the Three.js scene.
- `assets/brand/`: coordinated profile squares, platform covers and the current `site-social.jpg` sharing card; [Arabic usage guide](assets/brand/README.md), [contact sheet](assets/brand/contact-sheet.jpg) and [provenance](assets/brand/provenance.json). The outdoor `portrait-2024*` files and pinned provenance, old-role `current-social.jpg`, `assets/social-card.jpg` and other originals remain preserved but inactive.
- `assets/favicon.svg`, `sitemap.xml`, `.nojekyll`: local identity/discovery and direct static serving; the sitemap includes both languages. `docs/SEO.md` records truthful search intent, current metadata targets, implementation limits and post-publication checks.
- `design-system/MASTER.md`, `VOICE.md`: positioning, design, and content-maintenance rules.
- `content/site-copy.json`: canonical editable bilingual copy snapshot; `site-copy.md`: reading/search reference, not an import file; [Egyptian editing guide](content/READ-ME-AR.md). The stdlib exporter and read-only return validator are explained below.
- [Hosting roadmap](docs/HOSTING-ROADMAP.md): proposed host-neutral Vercel/Astro/backend evolution, not an executed migration or installed framework.
- Legacy `wave.js`, `particles.js`, `data/`, and original assets are preserved but not loaded by the redesigned page.

## Verify

**Editorial refinement — December 2, 2026:** the [bounded spec](.scratch/editorial-layout-20261202/spec.md), [tickets](.scratch/editorial-layout-20261202/tickets.md) and [verification record](.scratch/editorial-layout-20261202/verification.md) cover alternating experience entries, text-only About, wider genuine hero, restrained motion, NTI attribution and measured section rhythm. Earlier UI-refinement **85 Node / 64 Chrome / 14 copy / 23 brand / 14 UI-media** and rope **77 Node / 56 Chrome / 14 copy / 15 brand** results remain historical evidence in their respective records, not acceptance for later changes. All verification is local, not owner acceptance, publication or a hardware/FPS/memory claim.

The previous scroll/identity revision is closed historical evidence; its counts in `.scratch/scroll-identity/verification.md` are not current acceptance evidence. The [copy-module handoff](.scratch/rope-journey/content.md) records the initial focused work. The earlier 195 owner wording changes are preserved except the explicitly removed About figure/caption and requested instructor-label changes; both attributed quotations and all six experience descriptions remain unchanged. The regenerated snapshot contains **1,155 records / five sources / zero pending edits**. Everything remains local and uncommitted, not published.

Node.js 24 or newer, Python 3, and an installed Chrome or Edge browser are used. There are **no npm dependencies**; the optional locally vendored Three.js runtime is a separate licensed browser dependency. Reproduce the checks with:

```powershell
node --check assets/js/site.js
node --check assets/js/theme-init.js
node --check assets/js/theme.js
node --check assets/js/reading-progress.js
node --check assets/js/motion.js
node --check assets/js/journey.js
node --check assets/js/timeline3d.js
node --test tests/site.test.mjs tests/bilingual.test.mjs tests/localization.test.mjs tests/identity.test.mjs tests/theme.test.mjs tests/journey.test.mjs tests/scroll-identity.test.mjs tests/timeline-math.test.mjs tests/calm-interface.test.mjs tests/reading-progress.test.mjs tests/ui-refinement.test.mjs tests/editorial-layout.test.mjs tests/motion.test.mjs
node tests/browser.test.mjs
```

The browser runner starts its own loopback-only server and isolated headless browser. Its checks cover both languages/themes under `/Beltagy/`, desktop/mobile/200%-text RTL layout, local font glyphs, a compact image-first hero with visible introductory copy and smooth portrait edge, native language links/menu, filters and Clear View fragment reveal, complete About biography without a duplicate photo, alternating experience entries, full-frame group photos, recommendation attribution, measured section spacing, entrance-motion fallbacks, red-corner cards, favicons, social states, reading progress, metadata and case-sensitive assets. Journey checks exercise real local Three.js loading, camera movement, forward/reverse native scroll, native chapter controls, automatic reduced-motion/context-loss and complete no-JS/print reading; the deleted manual button is not a dependency. Focus/lifecycle/error cases also have focused loader and renderer tests. The runner writes screenshots and a report outside the repository and closes only its own process. Set `BROWSER_PATH` or `PORTFOLIO_QA_DIR` when needed. Chrome checks supplement, rather than replace, screen-reader and real-device testing.

### Editable site copy

Edit only `text` in a copy of `content/site-copy.json`; keep IDs, originals, order, context and source hashes intact. It covers both languages' HTML text, accessible names, metadata, human structured-data fields, journey date/title labels and current JS UI messages. Preserve inline boundary whitespace. URLs, code, CSS, images/PDF and external-site copy are outside this editing surface. See the [Egyptian guide](content/READ-ME-AR.md) for the full return workflow.

```powershell
python -B -m unittest discover -s tests -p site_copy_test.py -v
python -B scripts/export_site_copy.py --write
python -B scripts/export_site_copy.py --check
python -B scripts/export_site_copy.py --validate-return content/site-copy.json
# For an actual edited return, use its path instead:
python -B scripts/export_site_copy.py --validate-return content/site-copy-returned.json
```

`--write` regenerates only the JSON/Markdown snapshots after wording is frozen; it does not apply copy to the site and refuses to overwrite existing `text` edits. `--check` and `--validate-return PATH` are read-only, validate provenance/record integrity against current sources and report edited-record counts. There is no automatic apply operation. Validation is not factual approval or HTML sanitization: review each returned change, its original context and bilingual consistency before manual integration. Keep the original snapshot; source/structure changes require deliberate reconciliation. The stdlib JS extraction supports the current inspected syntax, not arbitrary future JavaScript, so new UI messages need source review and focused tests.

Read-only image checks use the existing Pillow tool, not a site dependency:

```powershell
python -B scripts/prepare_brand_assets.py --check
python -B -O scripts/prepare_brand_assets.py --check
python -B -m unittest discover -s tests -p brand_assets_test.py -v
python scripts/prepare_current_portrait.py --check
python -B scripts/prepare_natural_portrait.py --check
python -B -O scripts/prepare_natural_portrait.py --check
python -B scripts/prepare_natural_portrait.py --self-test
python scripts/prepare_visuals.py --check
python -B scripts/prepare_ui_media.py --check
python -B -m unittest discover -s tests -p ui_media_test.py -v
```

`prepare_brand_assets.py --check` validates the new pack’s hashes, dimensions, image decoding, layout records and preserved prior assets without G: access; the optimized `-O` check must work too. The unittest discovery command runs 23 positive/negative brand and UI-integration cases. `prepare_current_portrait.py --check` validates the restored neutral portraits and preserved older card/matte against the unchanged provenance; it does not make the old-role social card current. `prepare_natural_portrait.py --check` validates the inactive outdoor portrait/manifest without the owner’s G: drive; `--self-test` exercises in-memory negative cases. `prepare_assets.py` and prior generation scripts remain for historical reproducibility. Do not run their write modes as part of restoring the existing portrait bytes.

`prepare_visuals.py` performs no downloads. With no flags, or with `--check` alone, it validates existing assets without writing them or requiring the QA cache. Historical regeneration requires existing Pillow, Windows Segoe UI fonts, and a manually populated sibling `../portfolio-visuals-qa/` cache containing `sales-source.pptx`, `image20.png`, `startup-cell-27.png` and `startup-cell-28.png`, matching the script's SHA-256 constants. The sales presentation and all three chart images are hash-checked; chart images also have byte-size and dimension checks. Missing or mismatched inputs stop regeneration rather than triggering a download.

`--write-projects` regenerates **only `sales.webp` and `startup.webp`** and leaves portrait assets untouched. `--write` also regenerates `assets/profile/profile-cutout.webp` from the hash-checked original `profile.jpg`, using the existing silhouette mask and resizing—not face reconstruction or sunglasses removal. The three SVG concepts (`clear-view.svg`, `titanic.svg`, `ranking.svg`) are maintained directly, not generated by this script. Both write modes run validation afterward and cannot be combined; `--check` does not cancel a supplied write flag. No dependency installation is needed when Pillow is already available.

The selected visual contract is **soft red editorial with selective tactile depth**: light neutral/readable dark surfaces, black/red sans-serif identity, continuous header/hero/next-section boundaries, a compact genuine cutout in front of a rounded diagonal red panel and normal-flow caption, opposing red card corners without ordinary perimeter borders, About and the journey before the work gallery, and a dark closing contact/footer region. Mobile puts the compact image before visible introductory text and keeps wordmark/theme/menu in one non-sticky row, with language choice inside navigation. The latest owner request supersedes the former two-circle limit: use selective irregular study-pen marks on meaningful organization names and concrete skills, preserving text, Arabic joining and wrapping rather than circling every occurrence. Brand red stays exactly **#e00020 in both screen themes**; small links use the separate readable `--color-link` token. **Hero** tiles idle at #ededf0/dark glyphs and turn red/white on hover/focus; **dark contact/footer** tiles idle red/white. Print reveals readable labels. The original book/bracket logo is not trademark-cleared. Quiet shadows/lift and local circular sun/moon SVGs remain; omit `data-theme-icon` so those SVGs are not replaced by text. No fabricated proficiency/experience scores or cursor tilt. The genuine document reading meter and optional Three.js scene supersede the old blanket ban on progress bars/WebGL. Earlier green/lime, blue/cyan and organic portrait proposals are superseded; source chart colors remain evidence, not UI branding.

The owner explicitly superseded the **316 CSS-pixel outdoor-portrait cap** and restored the higher-resolution neutral-background `current-portrait.webp` and `current-about.webp`, unchanged. Their prior source is documented as `G:/Pictures/BAS/image.png` (1264×1632); the existing record discloses hand-traced background/silhouette processing, crop and downscale. Do not describe these restored derivatives as untouched full-frame source pixels. No new retouching, generated anatomy, source-pixel enhancement, detail recovery or upscaling is authorized. Original photos, the unused blazer alternative, matte, old provenance and outdoor `portrait-2024*` files/pins stay immutable; that filename does not prove a capture date.

Ordinary section padding is `clamp(3rem, 5vw, 4.5rem)`: measured at 48px per side on 390px screens and 72px on 1440px screens. Content-to-content gaps are 96px / 144px rather than 144px / 224px; contact retains a deliberate separate closing rhythm. The journey's native scroll-stage formula and renderer remain unchanged.

### Reusable profile and cover files

The [Arabic brand guide](assets/brand/README.md) is the detailed usage authority. Both square JPEGs come from the same restored portrait: **800×800** and **400×400** are canvas sizes, not recovered photo resolution; the subject is downscaled and padded, not enlarged. Coordinated covers are `cover-linkedin.png` (1584×396), `cover-x.png` (1500×500), `cover-facebook.png` (1702×630 working Page-style export, **not a verified personal-profile specification**) and `cover-whatsapp-business.png` (1600×900 **working 16:9 proposal, not a verified official size**). LinkedIn/X dimensions were verified by the coordinator from their Help Centers on December 1, 2026. Review circular/avatar overlap and responsive crops in the actual app before any manual upload; the contact sheet’s masks are conservative previews, not platform guarantees. `site-social.jpg` is the matching 1200×630 website card and `profile-square-800.jpg` is the structured-data person image. Do not use old-role `current-social.jpg`. All files remain local; no account upload or deployment has occurred.

### Project-image provenance

- `clear-view.svg`, `titanic.svg`, and `ranking.svg` are original conceptual illustrations, not application screenshots or evidence of model results.
- The Egyptian page uses their language-neutral `*-diagram.svg` counterparts with full Egyptian explanations in ordinary HTML captions. Only project/technical identifiers remain in those diagrams; genuine repository charts and certificates retain their original source language.
- `sales.webp` frames an original chart from `Sales-Analysis` commit `7af91a7223f254d2db43299e00029ef3c5e3685f`, `Sales Report Presentation.pptx` → `ppt/media/image20.png`.
- `startup.webp` frames original plot outputs from `Startup-Expansion` commit `f1f24a6a9fc58bc17b3ee2c5b938fafa14442cf5`, `Startup Expansion .ipynb` → cells 27 and 28, output 1.
- Raster excerpts are resized and framed, not redrawn with invented results. Their calculations were not independently reproduced. Portrait restoration does not alter these project assets; the inactive outdoor portrait and restored neutral derivatives retain their separate original provenance.

## Content evidence and positioning

The lead audience is technical recruiters and collaborators examining software systems and data work. Identify the practical work → inspect appropriately scoped evidence → request a reconciled résumé or start a conversation. Poetry & memory has a named navigation destination and contextual About route to `https://beltagy-mohamed.github.io/Beltagy-poetry-website/`, not an abrupt hero pitch, mixed project filter or replacement literary site. There is no forced initial technology/poetry modal. This is a reasoned, reversible editorial choice, not audience-tested conversion evidence; rationale and the coordinator's primary UX source are in the [current identity decision](.scratch/rope-journey/identity-decision.md). This is one personal identity with two clear routes, not a consultancy launch or a claim of senior production engineering, client scale or clinical validation.

Recent business-system and team work is the **owner’s first-person account**, without invented engagement dates, company-case architecture, stack, deployment, roles, metrics or endorsements. The two approximately named company repositories, العربية and اختين, were **not identified** in the bounded research; that does not prove absence. Hold named-company case studies until exact safe public URLs, approved names and permission arrive. Military work stays at most one general owner-voiced sentence with details intentionally not public; no operational details, source links or further investigation of the excluded repository.

The entrepreneurship/economics interest and business/management courses with MCIT/CREATIVA are **owner-reported narrative only**. They do not add certificate titles, course dates, employment, qualifications, institutional endorsement or schema affiliations. The owner-supplied Facebook destination is exactly `https://www.facebook.com/profile.php?id=61588903843894`, used in both hero profile links and Person `sameAs` with the local SVG mark; it does not independently verify other biography claims.

**B-Task is separate public implementation evidence**, not a substitute for either company system: `https://github.com/Beltagy-Mohamed/To-Do-/tree/427f8f8ba491607566fb3f4f9b818fb581d1a7dc`. Its inspected source supports personal tasks, local storage, in-page reminder logic, progress views and Arabic/English switching—not server collaboration, reliable closed-browser push, deployment, client results or an audited privacy promise. It sits outside the existing five-project filters and does not replace any of their four public project-source links. Foundation counts remain **All 5 / ML 3 / Data 2**.

### Journey and cultural evidence

`#journey` retains five complete static chapters: `#chapter-study` (2021–2025), `#chapter-training` (2024), `#chapter-graduation` (2025), `#chapter-systems` (undated recent work) and `#chapter-culture` (ongoing, with separate 2026 source anchors). The frozen enhancement is a **real locally vendored MIT Three.js scene**: native scroll/sticky viewport, camera travel and a Catmull-Rom red rope with chapter anchors, not the previous CSS layered stack. Count is data-driven: `N * 85vh + 100vh` (five = 525vh), not fourteen borrowed stages. Stage photographs have not been supplied: each `img` is `null`, using gradient title/date planes rather than broken images or stock/reference-author photos.

The complete 2D HTML is the reading fallback, not content generated by WebGL. No JS, reduced motion, unsupported/failed WebGL, module/resource errors, unsuitable layout and print retain that story automatically. The former reading-mode button and scroll hint, including their exclusive runtime/CSS dependencies, have been removed at the owner's request. Only successful initialization enables the scene; inactive overlay cards cannot receive focus. Native chapter controls/fragments and forward/reverse scrolling work without wheel/touch interception, scroll locks, GSAP or Lenis. Theme follows the existing preference; teardown/failure releases scene resources and restores reading. The Clear View fragment reveals its filtered project and reconciles count/pressed state. Integrated browser checks and focused loader/renderer tests verify the recorded cases; this is not an all-browser or physical-device guarantee.

Life-era storytelling is a possible next direction, not a verified chronology. Keep the five evidenced stages until the owner supplies approximate years, a concrete memory and authentic permitted photos; never infer ages, a birth year or childhood dates. The [Egyptian photo brief](.scratch/scroll-identity/photo-brief.md) requests safe material without military/client records, private screenshots or credentials. No invented milestone images, stock substitutes or empty image placeholders.

- The existing literary site establishes a distinct public destination for poetry, reading and writing, not sole authorship of every poem or selected quotation.
- Fayoum University’s `https://fayoum.edu.eg/ar/News/FacultyNewsDetails/61490` corroborates attendance at a poetry-documentation discussion. Use the **2026 report year**, not an invented event date or project-leadership role.
- `https://www.youtube.com/watch?v=xq6afsdx0Ug` supports a **November 2026 publisher-described guest credit** on an episode about digitizing Bedouin oral literature. No usable transcript was retrieved; do not invent spoken quotations or an institutional affiliation.
- `ذاكرة البادية` remains the owner’s stated future digital-heritage direction, not a verified launched archive, partnership or measured preservation result. Saudi institutional invitations, formal ambassadorships and first-of-kind claims remain unpublished without specific evidence.

The historical decision and research boundaries are in [the identity decision](.scratch/identity-journey/decision.md), [GitHub evidence](.scratch/identity-journey/github-evidence.md) and [literary evidence](.scratch/identity-journey/literary-evidence.md). The [scroll revision](.scratch/scroll-identity/spec.md) superseded the outdoor-portrait cap and click-only journey; the [current rope revision](.scratch/rope-journey/spec.md) now supersedes its CSS-depth/organic-frame presentation without rewriting either evidence record. Reuse source findings; do not duplicate research or reopen safety-excluded material. Abouzaid’s fourteen-stage reference informs mechanics and first-person warmth only: its biography, dates, wording, photos and artwork are not Beltagy's.

The five earlier foundation-project descriptions were checked against the public repositories listed below. Inspection is not the same as reproducing experiments; numerical results are intentionally not advertised. Clear View is based on the owner’s existing portfolio and supplied background; no public source repository was found, so its action opens an email discussion instead of inventing a code link.

| Work | Evidence | Constraint |
| --- | --- | --- |
| Titanic survival explorer | `https://github.com/Beltagy-Mohamed/Titanic-Platform-` — notebook, Flask/SQLite code, Streamlit file | Team learning project; deployment and complete app setup were not verified |
| Sales intelligence | `https://github.com/Beltagy-Mohamed/Sales-Analysis` — README, Power BI report, presentation | Repository artifact, not a hosted dashboard |
| University ranking prediction | `https://github.com/Beltagy-Mohamed/University-Rankings-Prediction-with-Random-Forest` — modeling scripts | Local dataset required; no reproduced benchmark |
| Startup expansion | `https://github.com/Beltagy-Mohamed/Startup-Expansion` — notebook, CSV, Power BI artifact | Descriptive comparison, not evidence of causal marketing impact |
| Clear View | Original portfolio and owner-supplied graduation-project background | Academic team prototype, not a clinically validated diagnostic tool |

Credential titles were checked against the original images in `assets/certificates/`. In particular, `aws.jpg` is **DEPI training completion**, not AWS vendor certification, and `udacity.jpg` is **Digital Marketing Challenger Track**, not an AI nanodegree. All 16 original certificate destinations remain available. The DEPI source timeline and certificate differ on exact months; the page uses the supported 2024–2025 range pending owner confirmation. Qafza is presented as course/project training because the supplied image verifies a course, not employment. The existing mentor quotation is retained as an excerpt, with its original attribution; it was not independently authenticated.

The résumé PDF is the original, unchanged file. Review found literal percentage placeholders, conflicting dates, and unsupported impact claims. The redesigned page therefore does **not link to that PDF**: résumé actions open a direct email request instead. **Publication gate:** obtain an owner-approved, reconciled résumé and decide whether to replace the original public asset before release; restore download links only after approval. No new credentials, roles, client results, study metrics, or live demos are authorized by the identity update. Contact details come from the original repository. Use “For work or a conversation”; do not infer current availability or military completion from an older profile or repository activity.

## Publishing and rollback

For direct wording changes, use the [Arabic manual-editing guide](docs/EDITING-COPY-AR.md). HTML/JS are the live source; the exported JSON/Markdown are review snapshots, not an automatic importer. Current UI media attribution and reproducible generation are recorded in `assets/ui-media-provenance.json` and `scripts/prepare_ui_media.py`; the two experience photographs are owner-attributed Enactus Fayoum and NTI–Huawei, not DEPI or images assigned to the five life chapters.

Changes are local only until the owner explicitly approves a push/deployment. The intended GitHub Pages URLs remain `https://beltagy-mohamed.github.io/Beltagy/` and its `ar/` translation. Assets and language navigation are relative; SEO URLs are absolute and use the existing case-sensitive project path. An approved release must include both pages, CSS/JS, local Three.js and its license, fonts/licenses, icons/current images, sitemap and `.nojekyll`, not just `index.html`. Exclude `.scratch`, tests, editable source exports and private/QA material from any future public build output. No build, database, form backend or tracking integration is required now. `robots.txt` belongs at the host domain root, not a misleading project subpath. Local checks do not establish deployment, indexing, ranking or a rich result.

The [hosting roadmap](docs/HOSTING-ROADMAP.md) separates a future authorized Vercel preview/domain decision, proposed Astro migration and feature-driven database/object-storage/backend/worker services. None is an actual migration, installed dependency or claim of unlimited Vercel runtime support. Keep current canonicals until a real destination is approved; the roadmap records the coordinator's primary-source URLs and release/rollback gates.

After approval: review the diff and tests, verify the résumé and availability, commit to the intended branch, then use the repository’s existing Pages configuration. No hosting configuration has been changed here. If an approved release must be rolled back, revert that release commit with `git revert <release-commit>` and republish through the same Pages configuration. There are no irreversible data changes.

## Research references

Implementation guidance consulted from primary sources on December 1, 2026:

- W3C disclosure navigation: `https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/`
- W3C status announcements: `https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22.html`
- Google Search Central ProfilePage markup: `https://developers.google.com/search/docs/appearance/structured-data/profile-page`
- Tailwind Play CDN production limitation: `https://tailwindcss.com/docs/installation/play-cdn`
- Reduced-motion guidance: `https://web.dev/articles/prefers-reduced-motion`

The Graphify baseline audit in `graphify-out/` describes the **original commit**, not the redesigned page. It is local analysis material, not a website runtime dependency or a publication requirement.
