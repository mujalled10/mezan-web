# Mezan v133 — review & fix pass (2026-12-25)

**Deliverable:** `work/mezan-v133.apk` (10.35 MB, signed with our key `signing/mezan.jks`, alias `mezan`; `apksigner verify` → v1 + v2 + v3 true).
Built from the user's v130 APK + `mz-2154.js` (= `mz-2152.js` + `mz-2153-add.js` + `mz-2154-add.js`) + inline early governor `mz-2154-early.js` + `hero/deals/*.webp` (18).
Rebuild: `work/rebuild_v133.sh` (concat → `build_v133.py` → `sign_v133.sh` → extracts the assets to `/tmp/v133x` + harness index).
Same signing key as v131/v132, so it installs over v132 as an update. Coming from the user's own v130 build still means uninstalling first.

Previews (rendered from the **built APK assets**): `work/v133-preview-emerald.png`, `work/v133-preview-lavender.png`
(home, island stats + update tabs, product, product scrolled, settings, offers, scan, history, dock and island close-ups; dark and light rows).
Raw numbers: `work/perf/v133/` (perf-v132apk / perf-v133apk / isl-* / passB-*).

> Harness note found during pass B: the APK's `assets/www/index.html` contains **no** layer `<script>` tags. The native
> `shouldInterceptRequest` adds the `mz-unified`/`mz-2119…2149`/glass-loader block **before `</head>`** at serve time. So served
> raw, the APK assets show the bare v130 base, with no brand, no dock and every infinite animation running. All APK-asset renders below
> use `index-native.html`: the APK index with that exact block put before `</head>`, the same thing the app does. Load order is
> unchanged on device: early governor (start of head), then native layers (end of head, deferred), then `mz-2154.js` (end of body, deferred).

---

## 1. Known issues — fixed

| # | Issue | Fix (in `mz-2154-add.js` unless noted) | Verified |
|---|---|---|---|
| a | Island in LIGHT mode drew as a dark slab with unreadable labels | Real light glass island: white frosted shell, tinted tab tray, white cards, stat tiles tinted per hue with darker numbers (red/amber/blue/violet), light update orb, dark ink everywhere. The selector is 6 ids deep so it beats the 2153 dark-shell rule (5 ids, !important), which is why the old light override never took effect | ll/el island renders; preview row 2 |
| a2 | Closed island capsule was a square slab with no corner radius | Rounded glass pill like the design (dark and light) | top strip in every render |
| b | Selected island tab: white text on a white 0.62 tab face | The selected tab face is transparent, so the accent ink shows through, with a white 800-weight label (all 4 themes) | island renders |
| c | Product page back button/header | The design's «رجوع →» pill is forced visible. When it scrolls away, a floating glass back bar appears under the header: an accent «رجوع» button plus the product name. It uses an IntersectionObserver and only animates transform/opacity, at 0 idle cost. The stray v130 accent bar on the 3 stat tiles is removed (the design has none). Product info and report section checked against design 89489: matches | product / product·scrolled renders |
| d | Offers thumbnails blank in renders | **Not an app bug.** Images come through the harness proxy, which downloads each URL on first request. Screenshots taken 1.5 s after navigation catch them before they load. After 3 s every `#view img` has `complete=true`, `naturalWidth>0`, opacity 1 (`ld-offers2`) | DOM probe |
| e | Timer clamp slowed the voice-recording clock and startup checks | Governor v2 (`mz-2154-early.js`): **exempt** = voice clocks, auto-stop and family-chat reply poll (source matches `frTime/FAMREC/famRec/famChat/stopAt/MediaRecorder…`). These run at their own rate even when hidden. Other sub-second intervals run at native rate for a **20 s grace**, so bounded startup checks finish, then drop to 1 s. Non-exempt intervals do nothing while backgrounded. Ids are mapped, so `clearInterval`/`clearTimeout` still work | synthetic test below |
| f | Screens not yet compared | Language, AI keys/vault, price-alert sheet, scan, app icon, history, categories, drawer, add-product: all compared in 4 themes, mismatches fixed (pass A) | pass A |

Governor test (same page, 30 s, `/tmp/govtest.py`):

| | v132 governor | v133 governor |
|---|---|---|
| recording clock (250 ms, `frTime`) ticks in 30 s | **30** (1/s, clock shown late, auto-stop late) | **113** (≈4/s) |
| family-chat reply poll (120 ms) | 30 | 225 (≈8/s, not clamped) |
| bounded startup check 150 ms × 40 | did not finish in 30 s (needs 40 s) | **finished in 6.75 s** |
| unbounded 200 ms background loop | 1/s throughout | 5/s for 20 s, then 1/s (clamped ✓) |
| first view render (headless) | 2.67 s | 2.86 s (noise) |

## 2. Pass A — every screen × 4 themes vs the design (harness = native-injection index)

Screens: home, hero slide 2, settings, theme, stores, offers, categories, history, language, keys/vault, scan, drawer,
add-product, app icon, product, product scrolled, price-alert sheet, island, collapsed dock. The design has dark screenshots only, so light is our adaptation.

Mismatches found and fixed:
1. Island light (dark slab) → light glass. Selected tab unreadable → transparent face, white label.
2. Island capsule square → rounded pill (design top bar).
3. Header «المتاجر» chip on `#/stores`: emerald-light showed white text on white, and lavender had no active state → accent-filled chip with white label, like design 89451.
4. Scan: in light mode the viewfinder was white → stays dark like a camera. Design-style accent corner brackets and glowing scan line. Torch chip as dark glass (its label read 1.09:1 on white).
5. Add-product sheet (emerald light): close «✕» was a black dark-mode square and the title was washed out → light button, dark title.
6. History: «تسجيل الدخول» button text clipped (all themes) → nowrap / auto width.
7. Product (light): the cheapest-store row `.sr.top` kept dark-mode near-white text on a white card (store name, date, ﷼ glyph unreadable) → ink/muted text, green ﷼, accent «أرخص سعر» chip.
8. Product stat tiles: stray vertical accent bar → removed.
9. Light dock: the search pill was too clear over busy content → frost 0.42 → 0.62 (light only; dark keeps the clear centre).
10. Hero dots animated `margin` (a layout on every frame during each slide change) → transform/colour only.

Compared and matching (no change needed): language (design 89499: grid, selected Arabic with check, «اختيار اللغة» card), keys/vault, price-alert sheet (89502/89504), app-icon grid (89497), drawer (89479–81), categories (89446), offers, stores, settings, theme page.

## 3. Pass B — re-render from the BUILT APK assets (`/tmp/v133x`, `index-native.html`), 4 themes

Automated checks (`/tmp/passB.py`) on home, settings, offers, stores, cats, history, product, scan, add:

| Check | Before fixes (first B run) | Final |
|---|---|---|
| page errors | 0 | **0** (all 4 themes) |
| clipped text | `gbtn: تسجيل الدخول` ×4 themes | **0** |
| low contrast (<3:1, solid bg) | torch label 1.09 (lavender light); `.sr.top` row (seen in the preview) | **0** (only emoji glyphs flagged, which is expected) |
| off-screen elements | `mzlv-sprig` (decorative lavender sprig inside an overflow-hidden card) | same, harmless; `#scroll` scrollWidth = 393 = viewport, so no horizontal scroll |
| RTL | `html dir=rtl`, `#view` rtl | ✓ |
| dock | 4 tabs, icon centres within 1 px (the active icon is lifted 1 px on purpose), equal gaps (spread 1 px), labels on one baseline; glass = SVG refraction + blur(5px) on visible pills only, none on hidden pills | ✓ |
| banner | 10 slides, **all from `__mz2153.offers()`** (dynamic offers list); art matches brand (`deal1-lavender` / `deal1-emerald`); the art covers the whole banner (img 378×289 over a 361×275 card) | ✓ |
| banner motion | runs on home (Ken-Burns + text rise); **stops off-home** (0 running anims on settings) | ✓ |
| banner background | `document.hidden` → `running()=false`, `html.mz153-bg` + `html.mz154-bg` set, no slide timer; resumes on return | ✓ |
| banner rest (new) | no touch for 90 s → banner rests: 0 recalcs/s, 0 layouts/s; the next touch resumes it on the same slide | ✓ (`/tmp/probe9.py`) |
| theme crossfade | `setTheme` both directions: no errors, ends with 1 running anim (the hero), theme attrs correct | ✓ |
| island | light/dark renders checked by eye (preview) | ✓ |

## 4. Pass C — perf/thermal on the FINAL APK assets (lavender dark; 5 s idle windows; CDP metrics)

| Route | metric | v132 APK | v133 APK |
|---|---|---|---|
| home (banner live) | layouts/s | 5.8 | **0.6** |
| | recalcs/s | 6.6 | 9.8 (intermittently 60 in headless, see note) |
| | task ms/s | 60 | 60 |
| | intervals fired/s | 6.8 | 6.4 |
| home at rest (90 s no touch) | layouts / recalcs per s | n/a (kept animating) | **0 / 0** |
| settings | layouts/s, recalcs/s | 0 / 0 | **0 / 0** |
| | task ms/s | 20 | 30 |
| product | layouts/s, recalcs/s | 0 / 0 | **0 / 0** |
| offers | layouts/s, recalcs/s | — | **0 / 0** |
| all routes | infinite animations (running / off-screen) | 0 / 0 | **0 / 0** |
| all routes | rAF/s, SMIL running | 0, 0 | 0, 0 |
| all routes | backdrop-filter elements | 4 (dock pills) | 4 (dock pills only) |
| island open → idle 1 s | layouts / recalcs | 0 / 0 | **0 / 0** |
| island closed idle | layouts / recalcs | 0 / 0 | **0 / 0** |
| island first open (one-off) | layouts / recalcs | 1 / 14 | 1 / 14 |
| island tab switch (one-off) | layouts / recalcs | 25 / 55 | 26 / 57 |

Requirements: **0 layouts/s idle off-home ✓**, **no infinite animations off-screen ✓**, **banner paused when hidden or backgrounded ✓** (and now also after 90 s idle on home).

Notes and what remains:
- Home recalcs: the banner's Ken-Burns is transform-only. Even so, headless Chromium sometimes ticks it on the main thread (60 recalcs/s, 0 layouts). In another run on the same build it was composited (0.7/s). A plain transform animation is composited in the same browser, and overriding will-change, backface or percent-translate did not change it. On-device GPU compositing is unverified. Mitigation: the banner now rests after 90 s without touch, and runs only on home while visible and in the foreground.
- `timeouts/s ≈ 12` on every route = `mz-2136.js` (user's v130 layer) building the search-vocabulary index in 2 ms chunks every 80 ms (≈2.5 % duty) after each catalog load. It is bounded and finishes, but on a phone it can run for a minute or more. Not changed (user layer); it could move to `requestIdleCallback` with bigger chunks.
- The task ms/s difference on settings/product (20 → 30) is within run-to-run noise (other runs gave 30–60 for both).

## 5. Remaining / honest gaps
- No on-device run: real temperatures and frame times are not measured. Everything above is headless Chromium at 393×852 @2x.
- Banner layout: a rounded card in both modes (art full-bleed inside the card), as approved in v132. It is not edge-to-edge in dark mode as it was back in v126. Say so if edge-to-edge is wanted.
- Design island tiles use glossy 3-D coloured icons. Ours are line icons in the tile hue.
- History design shows the signed-in «مرتبط بحسابك» card. In the harness we are signed out, so the «سجلك محفوظ على هذا الجهاز» state shows (app logic, not styling).
- Light mode has no design reference. The light variants are our adaptation.
- Product (light): the small «↗» decoration in the cheapest-store row is a faint pseudo-element (decorative; left as is).
- Previews were rendered from the build just before the banner-rest change. That change only alters behaviour after 90 s idle, so nothing visible differs. Pass B and the rest probe were re-run on the final APK.
