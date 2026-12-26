# Mezan v134 — final review & fix pass (2026-12-26)

**Deliverable:** `work/mezan-v134.apk` (10.36 MB, sha256 `335e14cc2d9a28f9…`, our key `signing/mezan.jks` alias `mezan`;
`apksigner verify` → v1 + v2 + v3 **true**). Installs over v131–v133 (same key); over the user's own v130 it still needs an uninstall first.

Built from the user's v130 APK + `mz-2155.js` (= `mz-2152.js` + `mz-2153-add.js` + `mz-2154-add.js` + `mz-2155-add.js`)
+ inline early governor `mz-2154-early.js` + `hero/deals/*.webp` (18) + the surgical user-layer patches in `patch_user_layers.py`
(mz-2143 badge loop, mz-2129 island `hidden` churn, mz-2149 language label).
Rebuild (in `work/`): `sh mk134.sh` → `python3 build_v134.py mezan-v130-user.apk mz-2155.js mz-2154-early.js deal-art/apk /tmp/u.apk` → `sh sign_v133.sh /tmp/u.apk mezan-v134.apk`.
All renders below come from the **built APK's assets** (`/tmp/v134apk`, unzipped from the signed APK; the layer inside is byte-identical to `work/mz-2155.js`),
served through `index-native.html` (APK index plus the native-injected layer block, which is what the app does at runtime).

Evidence folders: `work/v134-final/capA` (pass A, 30 states × 4 themes = 120 PNG), `sbsA` / `sbsA4` (design | build side-by-sides),
`capB` (pass B recapture of changed screens × 4 themes), `capF` (final-build captures used for the previews), `passB/*.json` (automated checks).
Harness additions: `work/harness/passB.py`, `work/harness/preview134.py`. The previous v134 layer is kept as `work/mz-2155-add.pre-final.js`.

---

## 1. Requested fixes

| # | Item | Finding | Fix (all in `mz-2155-add.js`) | Verified |
|---|---|---|---|---|
| 1 | Settings profile card: avatar side | The avatar already sits on the start side (right in RTL), as in design 89459, in all 4 themes. Two real differences: the ambassador badge sat inline beside the name (design: on its own line above the name), and the owner saw **two «أكواد بريميوم» rows**. Ours was a clone of the theme row, so it also opened the *theme* page; the second row was the app's own `procodes` row | Badge stacked above the name, text aligned to the avatar side. Our codes row is dropped whenever the app's `[data-mz118-row=procodes]` exists, and our clone no longer carries the theme row's `data-mz118-*` / `data-q` attributes | capA/capB 89459 × 4 themes; DOM: 1 codes row |
| 2 | Voice screen: bottom-sheet edge behind the title | `#sheet.aisheet-wrap` (the sheet holding the voice page) kept its 28 px top corners, its 1 px top border and its `::before` grabber. `.ts-head::before` drew a second grabber 4 px above the title | When the sheet holds `.talksheet`: radius 0, no top border/shadow, both grabbers hidden, so it reads as a full page like 89486 | capB 89486/89487 × 4 themes |
| 3 | Al-Taie tin over the banner text | The product column was 53 % wide starting at −1 %, but the text column starts at 50 %, so square packs ran under the text. Long store names («أسواق ثمار المعالي (هنقرستيشن)») also overflowed the text column by up to 62 px | Product column 0–48 %. Square-ish packs (aspect 0.7–1.25, new `mz155-sq`) capped at 80 % height / 94 % width, wide packs at 70 %. Store line on one line with an ellipsis | DOM probe, all 5 product slides, emerald-dark + lavender-light: image right edge 183 px, text left edge 203 px, so a **20 px gap on every slide** (was −48…2 px) |
| 4 | Route-enter animation | **It runs**: `mz155Rise` animations were observed on settings, offers and cats (5–7 per route, staggered on first visit). One problem: the app renders a route twice, about 300 ms apart (`mz-swap` / `mz282-enter`). The class was removed on a fixed 700 ms timer from navigation, which can cut the second render's fade mid-way on a slower phone (a visible snap) | The removal timer is re-armed on every `#view` child mutation (removed 520 ms after the last render). The `#view` childList observer already existed, so this adds no idle cost | probe: class stays until the second render's animations finish |
| 5 | Theme-switch dead time | Profiled: the View-Transition callback spent 200–300 ms in `setStyle()`, which renders the view **and then** calls `setTheme()`, which renders it **again** (≈ 88 + 85 ms). The old snapshot is already taken one frame after the tap, so the frozen frame lasted as long as that callback | (a) While the transition callback runs, `render()` calls are folded into **one** call at the end of the callback, so the new snapshot is still correct. (b) Nested `setTheme` inside the callback runs directly (no nested transition). (c) The tapped theme tile gets its accent ring in the tap frame, before the work starts. There is still one cross-fade (no veil, no double text: checked frame by frame with the 4× slowed screencast) | renders inside callback: **1 per switch** (was 2). Tap → animation start: **315 ms → 243 ms mean** (before 377/272/295; after 236/179/245/282/217/298, headless, noisy). Callback alone: 226–300 → 134–228 ms |

## 2. Pass A — 30 states × 4 themes from the built APK (`capA`, `sbsA4`)

Every design state was captured in emerald-dark, emerald-light, lavender-dark and lavender-light, put side by side with the design, and checked by eye.
Issues found in pass A and fixed (APK rebuilt after each batch):

1. Duplicate «أكواد بريميوم» row (owner accounts), see §1.1.
2. **Light mode, voice listening:** the status pill «جاري الاستماع…» was dark ink (#2b1b47) on a near-black pill (rgba(6,20,15,.92)), so it was unreadable → light glass pill with dark ink (both brands).
3. **Emerald light, recorder pill:** muddy dark glass behind green digits (about 2:1) → mint glass (#ecfdf5→#d1fae5) with #065f46 digits. Lavender light already had a light pill.
4. **Every screen, right edge:** a 15 px grey band down the whole right edge (very visible in light: x=392 read 170 grey on a 245 page). Cause: the **closed** drawer sits just off-screen and its `-24px 0 60px rgba(0,0,0,.45)` shadow bled into the viewport → no shadow while `#drawerbg` is not open (the open drawer keeps it). Edge pixel now matches the page (240,237,251 vs 245,243,250).
5. Banner: store line overflow + tin overlap, see §1.3.
6. Perf found while reviewing (details in §4): the open island left the banner Ken-Burns running underneath it, and the ambassador shimmer ran 2 × 3.4 s on settings and home.

Checked and matching (no change needed): settings top/middle/bottom, theme page, motion & haptics, app-icon page, language, categories, offers, stores,
history and favourites empty states, family chat, island (4 tabs), drawer (top/middle/bottom), product, product info, price-alert sheet, scan, AI assistant.

Harness artefacts (not app bugs): 89487 listening came out in the idle state once in emerald-dark (the tap fired but that run's recorder did not start; the other 3 themes and the recapture show the timer). 89504 «on»: the harness clicks toggles that are already on by default, so it turns them off. Scan shows Chromium's fake camera feed (green pattern). One parallel-run capture caught the history empty-state text mid-fade under CPU contention; a sequential recapture is correct.

## 3. Pass B — recapture + automated checks (`capB`, `passB/*.json`)

Recaptured the changed screens (settings top, voice idle, voice listening, theme page) in all 4 themes, plus the 9 preview screens on the final APK (`capF`), and looked at each one.
Automated checks (`harness/passB.py`) on home, settings, offers, stores, cats, history, product, voice, island, drawer, theme:

| Check | emerald-dark | emerald-light | lavender-dark | lavender-light | final APK (emerald-dark / lavender-light) |
|---|---|---|---|---|---|
| page errors | 0 | 0 | 0 | 0 | 0 / 0 |
| console errors | 0 | 0 | 1 (404 for one remote resource through the harness image proxy) | 0 | 0 / 0 |
| clipped text (overflow hidden, no ellipsis) | 0 | 0 | 0 | 0 | 0 / 0 |
| low contrast < 3:1 (text on a solid background) | 0 | 0 | 0 | 0 | 0 / 0 |
| `html dir` / `#view` direction | rtl / rtl | rtl / rtl | rtl / rtl | rtl / rtl | rtl |
| horizontal overflow of `#scroll` | 0 | 0 (22 px once on stores) | 0 (6 px once on stores) | 0 (22 px once) | 0 (22 px once on stores) |

- The stores overflow is **transient**: it is the app's own back-navigation swap (`#view` transform `translateX(-24px) scale(.99)`), which settles in about 450 ms. The check sometimes sampled it mid-swap when the stores render was slow. A fresh load and a probe of the offers→stores sequence measured scrollWidth = clientWidth = 393.
- Contrast check limitation: text over gradient or image backgrounds is skipped (no solid colour to compare). Those were checked by eye in the captures, which is how items 2–3 of pass A were found.

## 4. Pass C — idle perf on the final APK assets (lavender dark, `harness/perf.py`: 5 s window after a 7.5 s settle, CDP metrics)

| Screen | layouts/s | style recalcs/s | rAF/s | new intervals | running anims | infinite anims |
|---|---|---|---|---|---|---|
| home (banner live) | 0.6–0.8 | **8.0** in one run, **60** in two runs (see note) | 0 | 0 | 1 (Ken-Burns) | none |
| settings | 0.0 | **0.0** (35.4 before the shimmer fix: ambassador shimmer 2 × 3.4 s) | 0 | 0 | 0 | none |
| product | 0.0 | **0.0** | 0 | 0 | 0 | none |
| island open (over home) | 0.4 | **3.2** (60.6 before: the banner kept animating under the island panel) | 0 | 0 | 0 | none |

Timers: about 12.2 setTimeout calls/s on every screen. This is the user layer's chain (mz-2136 vocab index), the same as v133 (12.4/s) and unchanged here.

Notes:
- **Home recalcs are bimodal in headless Chromium.** Ken-Burns is transform-only (`scale/translate3d`), and in most probes it was composited: 0–2 recalcs/s (`probe_k`, `probe_k8` baseline 0–33 → mostly 0–2). In some runs the software compositor runs it on the main thread (60/s). Pausing all animations → 0. Adding `will-change` made headless *worse* (60/s steady), so I did not ship it. v133 reported the same (9.8, intermittently 60). Only an on-device trace can settle it.
- Banner rest after 90 s without a touch (v133) is unchanged: 0 recalcs.
- No on-device thermal test was possible here.

## 5. Not done / open

- Home banner stays a dark full-bleed slab in the light themes (the v134 «edge-to-edge in every theme» decision). It fades into the light page at the top and bottom. Say if light mode should go back to a rounded light card.
- The AI-assistant sheet header (89501) sits close under the island capsule. Unchanged.
- The user-layer 80 ms timer chain (mz-2136) and about 150–200 ms/s of script in the first ~10 s after load (vocab index build) are unchanged. That is the user's layer.
- `apksigner` v3.1 = false (normal for minSdk < 33).
