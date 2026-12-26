# Mezan v134 — design coverage (30 screenshots)

Build = final `mezan-v134.apk` assets, all 4 themes captured (`work/v134-final/capA`, final recaptures in `capB`/`capF`). Side-by-side sheet: `work/v134-vs-design.png` (design | emerald-dark build).
The design files are dark only; light is our adaptation and was reviewed in pass A/B (`work/v134-review.md`).

| # | Design file | Screen | Route / state | Status (v134 final) |
|---|---|---|---|---|
| 1 | `files/uploads/89441-e3633b631053.jpg` | Settings · theme + AI section | #/settings (scrolled) | Matches. Rows split like the design (theme, app icon, island, dark mode, free keys, Saudi voice) |
| 2 | `files/uploads/89444-7f63638d8302.jpg` | Family chat | #/family → chat tab | Matches. Background follows the theme (emerald wash in emerald) |
| 3 | `files/uploads/89446-3f0dc5a0b34f.jpg` | Categories | #/cats | Matches |
| 4 | `files/uploads/89449-040bf3a82685.jpg` | Offers (full list) | #/offers | Matches |
| 5 | `files/uploads/89451-f2724f8cc557.jpg` | History (signed in, empty) | #/history | Matches. Glossy empty state, sliding tab indicator |
| 6 | `files/uploads/89453-05b41d5d4fd5.jpg` | Favourites (empty) | #/fav → history «المفضلة» tab | Matches |
| 7 | `files/uploads/89457-319e1174eee0.jpg` | Settings · notifications & language | #/settings (scrolled) | Matches |
| 8 | `files/uploads/89458-1d29e8bf531b.jpg` | Settings · bottom | #/settings (bottom) | Matches (version line comes from the app: 2.12.41) |
| 9 | `files/uploads/89459-8c5ab93ebebb.jpg` | Settings · top / account | #/settings | Fixed in v134 final: badge above the name, one «أكواد بريميوم» row (was duplicated). Avatar on the start side as in the design |
| 10 | `files/uploads/89472-12758c9bf6e9.jpg` | Island · منتجاتي | island open, tab 1 | Matches (light: real light glass) |
| 11 | `files/uploads/89473-41f899f88012.jpg` | Island · إحصائيات | island open, tab 2 | Matches |
| 12 | `files/uploads/89474-634cf5924592.jpg` | Island · التحديث | island open, tab 3 | Matches |
| 13 | `files/uploads/89475-fea154c51c1d.jpg` | Island · وصول سريع | island open, tab 4 | Matches. Glossy tiles |
| 14 | `files/uploads/89479-343987041350.jpg` | Drawer · top | ☰ menu | Matches. Fixed: the closed drawer's shadow no longer darkens the right edge of every screen |
| 15 | `files/uploads/89480-082892bd9ba6.jpg` | Drawer · middle | ☰ menu scrolled | Matches. Sticky header keeps its background |
| 16 | `files/uploads/89481-bad3a134c83e.jpg` | Drawer · bottom | ☰ menu bottom | Matches |
| 17 | `files/uploads/89486-0ffa35a46a41.jpg` | AI voice · idle | talk sheet | Fixed in v134 final: full page, no sheet corner/border/grabber behind the title |
| 18 | `files/uploads/89487-a077383d768e.jpg` | AI voice · listening | talk sheet, recording | Fixed in v134 final: light-mode status pill readable; emerald-light recorder pill mint glass |
| 19 | `files/uploads/89488-e8ec08fa05bc.jpg` | Product page | #/p/<id> | Matches |
| 20 | `files/uploads/89489-a5411ec5b100.jpg` | Product · info / report | #/p/<id> scrolled | Matches. Floating back bar |
| 21 | `files/uploads/89491-d063d05ad42b.jpg` | Stores list | #/stores | Matches. Active «المتاجر» chip |
| 22 | `files/uploads/89493-eea9817df62b.jpg` | Theme page | settings → الثيم | Matches. Tile ring on tap; theme cross-fade with one render |
| 23 | `files/uploads/89495-02f68b19914d.jpg` | Motion & haptics | theme page scrolled | Matches |
| 24 | `files/uploads/89497-c7e7691ef9db.jpg` | App icon page | settings → أيقونة التطبيق | Matches |
| 25 | `files/uploads/89499-1db5ad228ae2.jpg` | Language page | settings → اللغة | Matches. Label «العربية» |
| 26 | `files/uploads/89501-b1fb00283683.jpg` | AI assistant (product) | product → AI card | Matches content. Header sits close under the island (open) |
| 27 | `files/uploads/89502-867337a9f52a.jpg` | Price-alert sheet (off) | product → ذكّرني | Matches |
| 28 | `files/uploads/89504-5fddb63d1f43.jpg` | Price-alert sheet (on) | same, toggles on | Matches (harness toggles flip the defaults off; the sheet itself is right) |
| 29 | `files/uploads/89506-6fd450d92973.jpg` | Scan | #/scan | Matches (dark viewfinder; headless shows a fake camera) |
| 30 | `files/uploads/89508-1c3648c63d48.jpg` | Scan · brackets | #/scan | Matches. Accent corner brackets + scan line |

Totals: 30/30 covered. 27 matched as built, 3 fixed in this final pass (89459, 89486, 89487), plus cross-screen fixes (drawer edge shadow, banner pack/text overlap, theme-switch speed).
