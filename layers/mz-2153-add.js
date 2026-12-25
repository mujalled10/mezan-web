
/* ===================================================================================
   Mizan layer 2153 — v132 additions (appended after the v131 core of mz-2152).
   1) Hero «العروض»: dynamic slides from the same data the offers page uses (dealsSorted()
      + the offers clean filter), full-bleed art: matching ad art for the 6 known products,
      otherwise a themed stage backdrop + the product cut-out with a light bloom.
      Motion = transform/opacity only, runs only while visible on #/ and app in foreground.
   2) Dock: one icon family (Lucide geometry, 1.8 stroke, 22px), clear-centre glass with a
      bright thin rim + lens edge, soft spring motion (transform/opacity only).
   3) Island: glass restyle + no layout-animating transitions, no idle infinite animations.
   4) Emerald retune so the emerald theme is the true emerald twin of the violet design.
   5) Thermal: hidden v130 hero (its smooth-scroll autoplay fired ~17 scroll events per slide
      and woke every scroll listener), backdrop-filter only on visible dock pills.
   =================================================================================== */
(function () {
  'use strict';
  if (window.__mz2153) return;
  window.__mz2153 = 1;
  var W = window, D = document, H = D.documentElement;
  var RM = false; try { RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function en() { try { return String(H.lang || (typeof LANG !== 'undefined' ? LANG : 'ar')).toLowerCase().indexOf('en') === 0; } catch (e) { return false; } }
  function brand() { return H.getAttribute('data-brand') === 'lavender' ? 'lavender' : 'emerald'; }
  function light() { return H.getAttribute('data-mzlight') === '1' || H.getAttribute('data-theme') === 'light'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f2(n) { n = Number(n) || 0; return (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); }
  function onHome() { var h = location.hash || '#/'; return h === '#/' || h === '#' || h === ''; }

  var Q = 'html:not(#q#q#q) body ';
  var K = Q + '#mzDock#mzDock ';
  var HS = 'html:not(#q#q#q#q#q) body #view#view#view .mz153-hero';
  var I = Q + '#mz2130island#mz2130island';

  /* ------------------------------------------------------------------ CSS */
  var css = [
    /* ---- emerald retune (dark): jewel-deep base, neutral glass, emerald only as accent (like the violet design) */
    'html[data-brand=emerald]:not([data-mzlight="1"]){--m2-acc1:#0C9A5E;--m2-acc2:#25C487;--m2-acc:#43DFA0;--m2-lab:#5BE2AB;--m2-ink:#F1FFF9;--m2-mut:rgba(214,236,228,.62);' +
      '--m2-bg0:#030b09;--m2-bg1:#06171a;--m2-g1:rgba(18,150,108,.30);--m2-g2:rgba(16,104,120,.17);--m2-g3:rgba(8,70,56,.18);' +
      '--mz-glass-fill:rgba(190,255,230,.045);--mz-glass-strong:rgba(8,26,22,.95);--mz-glass-rim:rgba(255,255,255,.10);--mz-glass-rim-top:rgba(255,255,255,.24);' +
      '--m2-tile:linear-gradient(160deg,rgba(52,214,150,.22),rgba(14,150,96,.07));--m2-tileb:rgba(110,235,180,.22);--m2-tilei:#A4F5D2;' +
      '--m2-grad:linear-gradient(135deg,#0B9A5D 0%,#22C285 100%);--m2-glow:rgba(24,190,124,.42);' +
      '--m2-hero:linear-gradient(150deg,rgba(22,140,104,.40) 0%,rgba(10,84,80,.30) 55%,rgba(4,36,38,.40) 100%)}',
    /* the v130 mint pills/buttons → design-style accent gradient with white ink */
    Q + '#view#view :is(.mz2124-pull,.pullbtn,.mz2119-pull,.mz75-pull){color:var(--m2-lab)!important;-webkit-text-fill-color:var(--m2-lab)!important}',

    /* settings search: one pill like the design (inner input had its own glass box) */
    'html:not(#q#q#q#q) body #view#view label.mz117-set-search input:not(#q),html:not(#q#q#q#q) body #view#view label.search input:not(#q){background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;outline:0!important}',
    /* offers: active chip = accent gradient (design) */
    'html:not(#q#q#q#q) body #view#view button.fc.on:not(#q#q){background-color:var(--m2-acc1)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 60%),var(--m2-grad)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:rgba(255,255,255,.28)!important;box-shadow:0 8px 18px -10px var(--m2-glow),inset 0 1px 0 rgba(255,255,255,.35)!important}',
    /* ---- hide the v130 hero (its interval stops by itself when it is not intersecting) */
    Q + '#view#view > .mz149-hero{display:none!important}',

    /* ---- new hero */
    HS + '{position:relative;display:block;margin:2px 0 16px;border-radius:26px;overflow:hidden;aspect-ratio:4/3.05;max-height:330px;width:100%;isolation:isolate;contain:layout paint style;' +
      'background:#04100c;border:1px solid rgba(255,255,255,.12);border-top-color:rgba(255,255,255,.26);box-shadow:0 22px 44px -26px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.10);-webkit-tap-highlight-color:transparent;cursor:pointer}',
    'html[data-brand=lavender] body #view#view .mz153-hero:not(#q){background:#0b0718}',
    'html[data-mzlight="1"] body #view#view .mz153-hero:not(#q){border-color:rgba(0,0,0,.06);border-top-color:rgba(255,255,255,.9);box-shadow:0 20px 40px -24px rgba(20,40,30,.45),inset 0 1px 0 rgba(255,255,255,.25)}',
    HS + ' .mz153-s{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .9s cubic-bezier(.4,0,.2,1),visibility 0s linear .9s}',
    HS + ' .mz153-s.on{opacity:1;visibility:visible;transition:opacity .9s cubic-bezier(.4,0,.2,1),visibility 0s}',
    HS + ' .mz153-bg{position:absolute;inset:-2px;width:calc(100% + 4px);height:calc(100% + 4px);object-fit:cover;object-position:28% 50%;transform:scale(1.02);transform-origin:28% 55%;backface-visibility:hidden}',
    HS + ' .mz153-art .mz153-bg{object-position:18% 50%}',
    /* product cut-out: soft-edged spotlight mask so the white packshot background blooms into the stage light */
    HS + ' .mz153-pw{position:absolute;left:3%;top:7%;width:50%;height:80%;display:grid;place-items:center;transform-origin:50% 70%;backface-visibility:hidden}',
    HS + ' .mz153-pw::before{content:"";position:absolute;inset:4% 2%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.55),rgba(255,255,255,.18) 55%,rgba(255,255,255,0) 100%);opacity:.9}',
    'html[data-brand=emerald] body #view#view .mz153-hero .mz153-pw:not(#q)::before{background:radial-gradient(closest-side,rgba(225,255,242,.62),rgba(120,240,190,.20) 56%,rgba(60,220,160,0) 100%)}',
    'html[data-brand=lavender] body #view#view .mz153-hero .mz153-pw:not(#q)::before{background:radial-gradient(closest-side,rgba(246,240,255,.62),rgba(190,150,255,.22) 56%,rgba(150,100,255,0) 100%)}',
    HS + ' .mz153-p{position:relative;max-width:86%;max-height:92%;width:auto;height:auto;object-fit:contain;-webkit-mask-image:radial-gradient(closest-side,#000 70%,rgba(0,0,0,.55) 86%,transparent 100%);mask-image:radial-gradient(closest-side,#000 70%,rgba(0,0,0,.55) 86%,transparent 100%);filter:drop-shadow(0 18px 18px rgba(0,0,0,.35))}',
    HS + ' .mz153-floor{position:absolute;left:10%;width:36%;bottom:9%;height:7%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.45),transparent);opacity:.7}',
    /* readable gradient on the empty (text) side — RTL: text sits on the right */
    HS + ' .mz153-sc{position:absolute;inset:0;background:linear-gradient(270deg,rgba(2,8,6,.78) 0%,rgba(2,8,6,.55) 34%,rgba(2,8,6,.12) 58%,transparent 70%),linear-gradient(0deg,rgba(0,0,0,.35),transparent 30%)}',
    'html[data-brand=lavender] body #view#view .mz153-hero .mz153-sc:not(#q){background:linear-gradient(270deg,rgba(8,4,20,.80) 0%,rgba(8,4,20,.55) 34%,rgba(8,4,20,.12) 58%,transparent 70%),linear-gradient(0deg,rgba(0,0,0,.35),transparent 30%)}',
    HS + ' .mz153-tx{position:absolute;top:0;bottom:0;right:0;width:52%;box-sizing:border-box;padding:16px 16px 34px 6px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:7px;direction:rtl;text-align:right;color:#fff}',
    'html[dir=ltr] body #view#view .mz153-hero .mz153-tx:not(#q),html[lang^=en] body #view#view .mz153-hero .mz153-tx:not(#q){direction:ltr;text-align:left}',
    HS + ' .mz153-tag{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;font-size:11px;font-weight:800;color:#fff;-webkit-text-fill-color:#fff;background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.28);border-bottom-color:rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}',
    HS + ' .mz153-tag i{width:6px;height:6px;border-radius:50%;background:var(--m2-acc,#43DFA0);box-shadow:0 0 0 3px rgba(255,255,255,.12)}',
    HS + ' .mz153-nm{margin:0;font-size:16px;line-height:1.35;font-weight:800;color:#fff;-webkit-text-fill-color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 2px 10px rgba(0,0,0,.45);max-width:100%}',
    HS + ' .mz153-pp{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 7px;direction:rtl}',
    HS + ' .mz153-pp b{font-size:30px;line-height:1;font-weight:900;color:#fff;-webkit-text-fill-color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 3px 14px rgba(0,0,0,.4)}',
    HS + ' .mz153-pp em{font-style:normal;font-size:13px;font-weight:700;color:rgba(255,255,255,.85);-webkit-text-fill-color:rgba(255,255,255,.85)}',
    HS + ' .mz153-pp s{font-size:12.5px;color:rgba(255,255,255,.55);-webkit-text-fill-color:rgba(255,255,255,.55)}',
    HS + ' .mz153-sv{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;font-size:11.5px;font-weight:800;color:#fff;-webkit-text-fill-color:#fff;background:linear-gradient(135deg,#FF5A6A,#E0344A);box-shadow:0 6px 14px -8px rgba(255,60,80,.8),inset 0 1px 0 rgba(255,255,255,.3)}',
    HS + ' .mz153-st{font-size:11.5px;color:rgba(255,255,255,.78);-webkit-text-fill-color:rgba(255,255,255,.78);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
    HS + ' .mz153-st strong{color:#fff;-webkit-text-fill-color:#fff;font-weight:800;margin-inline-start:4px}',
    HS + ' .mz153-btn{margin-top:3px;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:999px;font-size:12.5px;font-weight:800;color:#fff;-webkit-text-fill-color:#fff;background-color:var(--m2-acc1);background-image:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 60%),var(--m2-grad);border:1px solid rgba(255,255,255,.3);border-bottom-color:rgba(0,0,0,.12);box-shadow:0 10px 22px -12px var(--m2-glow),inset 0 1px 0 rgba(255,255,255,.35)}',
    HS + ' .mz153-btn svg{width:14px;height:14px}',
    HS + ' .mz153-dots{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:5px;z-index:3;direction:rtl}',
    HS + ' .mz153-dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.38);transform-origin:center;transition:transform .45s cubic-bezier(.22,1,.36,1),background-color .3s ease,margin .45s cubic-bezier(.22,1,.36,1)}',
    HS + ' .mz153-dots i.on{background:#fff;transform:scaleX(2.4);margin:0 5px}',
    'html[data-mzlight="1"] body #view#view#view .mz153-hero:not(#q#q#q#q#q) :is(.mz153-nm,.mz153-pp b,.mz153-tag,.mz153-btn,.mz153-sv,.mz153-st strong){color:#fff!important;-webkit-text-fill-color:#fff!important}',
    'html[data-mzlight="1"] body #view#view#view .mz153-hero:not(#q#q#q#q#q) :is(.mz153-st,.mz153-pp em){color:rgba(255,255,255,.82)!important;-webkit-text-fill-color:rgba(255,255,255,.82)!important}',
    'html[data-mzlight="1"] body #view#view#view .mz153-hero:not(#q#q#q#q#q) .mz153-pp s{color:rgba(255,255,255,.55)!important;-webkit-text-fill-color:rgba(255,255,255,.55)!important}',
    /* motion — only while running (visible, on home, foreground), only on the active slide */
    'html body #view#view .mz153-hero.mz153-run:not(#q) .mz153-s.on .mz153-bg{animation:mz153Ken 7.5s cubic-bezier(.25,.1,.25,1) both}',
    'html body #view#view .mz153-hero.mz153-run:not(#q) .mz153-s.on .mz153-pw{animation:mz153In 1.1s cubic-bezier(.22,1,.36,1) both}',
    'html body #view#view .mz153-hero.mz153-run:not(#q) .mz153-s.on .mz153-tx > *{animation:mz153Up .6s cubic-bezier(.22,1,.36,1) both}',
    'html body #view#view .mz153-hero.mz153-run:not(#q) .mz153-s.on .mz153-tx > *:nth-child(2){animation-delay:.06s}',
    'html body #view#view .mz153-hero.mz153-run:not(#q) .mz153-s.on .mz153-tx > *:nth-child(3){animation-delay:.12s}',
    'html body #view#view .mz153-hero.mz153-run:not(#q) .mz153-s.on .mz153-tx > *:nth-child(n+4){animation-delay:.18s}',
    '@keyframes mz153Ken{0%{transform:scale(1.02) translate3d(0,0,0)}100%{transform:scale(1.10) translate3d(-1.5%,-1%,0)}}',
    '@keyframes mz153In{0%{opacity:0;transform:translate3d(-16px,12px,0) scale(.88)}60%{opacity:1}100%{opacity:1;transform:translate3d(0,-4px,0) scale(1.02)}}',
    '@keyframes mz153Up{0%{opacity:0;transform:translate3d(0,8px,0)}100%{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){html body #view#view .mz153-hero:not(#q) *{animation:none!important;transition-duration:.01s!important}}',

    /* ---- dock: one icon family, softer spring, clearer glass with bright thin rim + lens edges */
    K + 'svg{width:22px!important;height:22px!important;stroke-width:1.8!important;overflow:visible;flex:none}',
    K + '.circ .ti svg{width:23px!important;height:23px!important}',
    K + '.srch .si svg,' + K + '.minbar .si svg{width:19px!important;height:19px!important;stroke-width:2.1!important}',
    K + '.ti{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;line-height:1!important}',
    K + '.circ .ti{gap:0!important}',
    K + '.circ .ti span{display:none!important}',
    K + '.circ .ind{display:none!important}',
    K + '.ti span{font-size:10.5px!important;font-weight:700!important;line-height:1.1!important;letter-spacing:0!important}',
    K + '.ti svg{transition:transform .5s cubic-bezier(.34,1.3,.5,1)!important;transform:translateZ(0)}',
    K + '.ti.on svg{transform:translate3d(0,-1px,0) scale(1.06)}',
    K + ':is(.sel,.ind){transition:transform .55s cubic-bezier(.32,1.18,.5,1),opacity .25s ease!important;will-change:transform}',
    K + '.gl{background:var(--g53-clear)!important}',
    ':root{--g53-clear:rgba(255,255,255,.42)}',
    'html:not([data-mzlight="1"]){--g53-clear:rgba(10,14,13,.18)}',
    'html[data-brand=lavender]:not([data-mzlight="1"]){--g53-clear:rgba(16,10,30,.18)}',
    /* lens edge: brighter thin rim + inner edge glow that fades to a clear centre */
    K + '.gl{box-shadow:0 14px 34px -14px rgba(0,0,0,.55),0 2px 6px -2px rgba(0,0,0,.25),inset 0 0 0 .5px rgba(255,255,255,.30),inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 0 rgba(255,255,255,.10),inset 0 10px 14px -12px rgba(255,255,255,.38),inset 0 -12px 16px -12px rgba(255,255,255,.16),inset 10px 0 14px -14px rgba(255,255,255,.22),inset -10px 0 14px -14px rgba(255,255,255,.22)!important}',
    'html[data-mzlight="1"] body #mzDock#mzDock .gl:not(#q){box-shadow:0 12px 30px -12px rgba(30,40,60,.28),0 2px 6px -2px rgba(0,0,0,.10),inset 0 0 0 .5px rgba(255,255,255,.9),inset 0 1px 0 #fff,inset 0 -8px 14px -10px rgba(0,0,0,.08),inset 0 10px 14px -12px rgba(255,255,255,.9)!important}',
    /* the collapsed-state pill keeps its backdrop off while hidden (no hidden GPU passes) */
    'html body #mzDock#mzDock:not(.min) .minbar:not(#q),html body #mzDock#mzDock.min .tabs:not(#q){-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    /* search button in the pill: accent gradient like the design */
    K + '.srch .si{background-color:var(--m2-acc1)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.25),rgba(255,255,255,0) 60%),var(--m2-grad)!important;color:#fff!important;box-shadow:0 8px 16px -8px var(--m2-glow),inset 0 1px 0 rgba(255,255,255,.4),inset 0 0 0 1px rgba(255,255,255,.18)!important}',

    /* ---- island: glass, light, transform/opacity only */
    I + '{--mz31-acc:var(--m2-acc,#43DFA0);--mz31-acc2:var(--m2-lab,#9BFFCB);--g53-isl:#06140f;background:transparent!important;background-image:none!important;border-color:transparent!important;box-shadow:none!important}',
    'html[data-brand=lavender] body #mz2130island#mz2130island:not(#q){--g53-isl:#110b22}',
    I + ' .mz31-shell{background-color:var(--g53-isl,#06140f)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.02) 40%,rgba(0,0,0,.08))!important;border:1px solid rgba(255,255,255,.14)!important;border-top-color:rgba(255,255,255,.30)!important;box-shadow:0 18px 40px -20px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.16)!important;backface-visibility:hidden}',
    I + ' :is(.mz31-sheen,.mz31-halo,.mz31-capring){display:none!important;animation:none!important}',
    I + ' .mz31-ink{transition:none!important;background:var(--m2-grad)!important}',
    'html:not(#q#q#q#q) body #mz2130island#mz2130island .mz31-tab[aria-selected=true]:not(#q),html:not(#q#q#q#q) body #mz2130island#mz2130island .mz31-tab[aria-selected=true]:not(#q) *{color:#fff!important;-webkit-text-fill-color:#fff!important}',
    I + ' :is(.mz31-gap,.mz31-vp,.mz31-dots i,.mz31-bar i){transition:none!important}',
    I + ' .mz31-pg>*{animation:none!important}',
    I + ' :is(.mz31-act,.mz31-pr,.mz31-st,.mz31-card){background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.025))!important;border:1px solid rgba(255,255,255,.10)!important;border-top-color:rgba(255,255,255,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)!important}',
    I + ' .mz31-stat[data-k=watch]{background:radial-gradient(120% 90% at 90% 0%,rgba(255,96,110,.22),rgba(255,96,110,.06) 60%),linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.015))!important;border-color:rgba(255,96,110,.30)!important;border-top-color:rgba(255,96,110,.45)!important}',
    I + ' .mz31-stat[data-k=watch]::after{content:"";position:absolute;top:9px;right:10px;width:20px;height:20px;background:rgb(255,96,110);-webkit-mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M10.27%2021a2%202%200%200%200%203.46%200%22/%3E%3Cpath%20d%3D%22M3.26%2015.33A1%201%200%200%200%204%2017h16a1%201%200%200%200%20.74-1.67C19.41%2013.96%2018%2012.5%2018%208A6%206%200%200%200%206%208c0%204.5-1.41%205.96-2.74%207.33%22/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M10.27%2021a2%202%200%200%200%203.46%200%22/%3E%3Cpath%20d%3D%22M3.26%2015.33A1%201%200%200%200%204%2017h16a1%201%200%200%200%20.74-1.67C19.41%2013.96%2018%2012.5%2018%208A6%206%200%200%200%206%208c0%204.5-1.41%205.96-2.74%207.33%22/%3E%3C/svg%3E") center/contain no-repeat;pointer-events:none}',
    I + ' .mz31-stat[data-k=share]{background:radial-gradient(120% 90% at 90% 0%,rgba(255,190,80,.22),rgba(255,190,80,.06) 60%),linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.015))!important;border-color:rgba(255,190,80,.30)!important;border-top-color:rgba(255,190,80,.45)!important}',
    I + ' .mz31-stat[data-k=share]::after{content:"";position:absolute;top:9px;right:10px;width:20px;height:20px;background:rgb(255,190,80);-webkit-mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%225%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%226%22%20cy%3D%2212%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%2219%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22m8.59%2013.51%206.83%203.98M15.41%206.51l-6.82%203.98%22/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%225%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%226%22%20cy%3D%2212%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%2219%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22m8.59%2013.51%206.83%203.98M15.41%206.51l-6.82%203.98%22/%3E%3C/svg%3E") center/contain no-repeat;pointer-events:none}',
    I + ' .mz31-stat[data-k=search]{background:radial-gradient(120% 90% at 90% 0%,rgba(90,180,255,.22),rgba(90,180,255,.06) 60%),linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.015))!important;border-color:rgba(90,180,255,.30)!important;border-top-color:rgba(90,180,255,.45)!important}',
    I + ' .mz31-stat[data-k=search]::after{content:"";position:absolute;top:9px;right:10px;width:20px;height:20px;background:rgb(90,180,255);-webkit-mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%207V5a2%202%200%200%201%202-2h2M17%203h2a2%202%200%200%201%202%202v2M21%2017v2a2%202%200%200%201-2%202h-2M7%2021H5a2%202%200%200%201-2-2v-2%22/%3E%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2211.5%22%20r%3D%223.5%22/%3E%3Cpath%20d%3D%22m16%2016-1.9-1.9%22/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%207V5a2%202%200%200%201%202-2h2M17%203h2a2%202%200%200%201%202%202v2M21%2017v2a2%202%200%200%201-2%202h-2M7%2021H5a2%202%200%200%201-2-2v-2%22/%3E%3Ccircle%20cx%3D%2211.5%22%20cy%3D%2211.5%22%20r%3D%223.5%22/%3E%3Cpath%20d%3D%22m16%2016-1.9-1.9%22/%3E%3C/svg%3E") center/contain no-repeat;pointer-events:none}',
    I + ' .mz31-stat[data-k=saved]{background:radial-gradient(120% 90% at 90% 0%,rgba(170,130,255,.22),rgba(170,130,255,.06) 60%),linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.015))!important;border-color:rgba(170,130,255,.30)!important;border-top-color:rgba(170,130,255,.45)!important}',
    I + ' .mz31-stat[data-k=saved]::after{content:"";position:absolute;top:9px;right:10px;width:20px;height:20px;background:rgb(170,130,255);-webkit-mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m19%2021-7-4-7%204V5a2%202%200%200%201%202-2h10a2%202%200%200%201%202%202v16z%22/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m19%2021-7-4-7%204V5a2%202%200%200%201%202-2h10a2%202%200%200%201%202%202v16z%22/%3E%3C/svg%3E") center/contain no-repeat;pointer-events:none}',
    I + ' .mz31-stat{position:relative!important}',
    I + ' .mz31-do{background:var(--m2-grad)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    'html[data-mzlight="1"] body #mz2130island#mz2130island .mz31-shell:not(#q){background-color:rgba(18,26,24,.94)!important}',
    I + '[data-open="0"] *{animation-iteration-count:1!important}',
    'html.mz153-bg *{animation-play-state:paused!important}',
    'html body #view#view .repbtn svg:not(#q#q#q){animation:none!important}',
    /* idle infinite loops that kept the GPU/CPU awake: island live-dot rings + gold seal trace → static */
    'html body #mz2130island#mz2130island .mz31-dot:not(#q)::before{animation:none!important;opacity:.55!important;transform:scale(1.25)!important}',
    'html body #mz2130island#mz2130island .mz31-dot:not(#q)::after{animation:none!important;opacity:0!important}',
    'html body svg.gseal .mz-seal-trace:not(#q#q){animation:none!important;stroke-dashoffset:0!important}'
  ].join('\n');

  function addCss() {
    var s = D.getElementById('mz2153-css');
    if (!s) { s = D.createElement('style'); s.id = 'mz2153-css'; s.textContent = css; }
    if (s.parentNode !== D.head || D.head.lastElementChild !== s) (D.head || H).appendChild(s);
  }

  /* ------------------------------------------------------------------ 1) HERO */
  var ART = [
    [/سيتافيل.*منظف|cetaphil.*clean/i, 1],
    [/بامبرز(?!.*(كِ?لوت|بانتس|pants)).*مقاس\s*3(?!\d)|pampers(?!.*pants).*size\s*3/i, 2],
    [/بامبرز(?!.*(كِ?لوت|بانتس|pants)).*مقاس\s*1(?!\d)|pampers(?!.*pants).*size\s*1(?!\d)/i, 3],
    [/دوكراي|ducray|ميلاس(ك|كر)ين/i, 4],
    [/كالوزان.*(اكسترا|إكسترا)|callusan.*extra/i, 5],
    [/الشفاء.*الغابة\s*السوداء|al\s*shifa.*black\s*forest/i, 6]
  ];
  var CAP = 10;
  var cache = null, cacheKey = '';
  function offers() {
    var all = [];
    try { all = W.dealsSorted ? W.dealsSorted() : (typeof dealsSorted === 'function' ? dealsSorted() : []); } catch (e) { all = []; }
    var key = all.length + ':' + (all[0] && all[0].p && all[0].p.g) + ':' + new Date().toDateString();
    if (cache && cacheKey === key) return cache;
    var ok = [];
    for (var i = 0; i < all.length && ok.length < 40; i++) {
      var o = all[i];
      if (!o || !o.p || !o.p.img || !(o.spread > 0) || !(o.max > 0) || !o.c || o.c.length < 2) continue;
      if (o.spread / o.max > 0.6 || o.c[0].trust < 40) continue;   /* same clean filter as the offers page/v130 hero */
      ok.push(o);
    }
    /* ad art first (each art once), then the rest by saving; daily rotation of the rest */
    var used = {}, arts = [], rest = [];
    ok.forEach(function (o) {
      var t = String(o.p.title || ''), a = 0;
      for (var k = 0; k < ART.length; k++) if (!used[ART[k][1]] && ART[k][0].test(t)) { a = ART[k][1]; break; }
      if (a) { used[a] = 1; arts.push({ o: o, art: a }); } else rest.push({ o: o, art: 0 });
    });
    var day = Math.floor(Date.now() / 864e5), n = rest.length;
    if (n > 1) { var sh = day % Math.min(n, 12); rest = rest.slice(sh).concat(rest.slice(0, sh)); }
    var out = [], ai = 0, ri = 0;
    while (out.length < CAP && (ai < arts.length || ri < rest.length)) {
      if (ai < arts.length) out.push(arts[ai++]);
      if (out.length < CAP && ri < rest.length) out.push(rest[ri++]);
    }
    cache = out; cacheKey = key; return out;
  }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  function slideHtml(x, i) {
    var o = x.o, p = o.p, b = brand(), E = en(), cur = E ? 'SAR' : 'ر.س';
    var hi = o.c[o.c.length - 1];
    var bgs = x.art ? 'hero/deals/deal' + x.art + '-' + b + '.webp' : 'hero/deals/bg-' + ((i % 3) + 1) + '-' + b + '.webp';
    var eager = i === 0 ? ' fetchpriority="high"' : ' loading="lazy"';
    var h = '<div class="mz153-s' + (x.art ? ' mz153-art' : '') + (i === 0 ? ' on' : '') + '" data-g="' + esc(p.g || p.id) + '">' +
      '<img class="mz153-bg" src="' + bgs + '" alt="" decoding="async"' + eager + '>';
    if (!x.art) h += '<span class="mz153-floor"></span><div class="mz153-pw"><img class="mz153-p" src="' + esc(p.img) + '" alt="" decoding="async" referrerpolicy="no-referrer"' + eager + ' onerror="this.parentNode.style.display=\'none\'"></div>';
    h += '<span class="mz153-sc"></span><div class="mz153-tx">' +
      '<span class="mz153-tag"><i></i>' + (E ? 'Offer of the day' : 'من العروض') + '</span>' +
      '<h3 class="mz153-nm">' + esc(p.title) + '</h3>' +
      '<div class="mz153-pp"><b>' + f2(o.best && o.best.price) + '</b><em>' + cur + '</em><s>' + f2(o.max) + '</s></div>' +
      '<span class="mz153-sv">' + (E ? 'Save ' : 'وفّر ') + f2(o.spread) + ' ' + cur + '</span>' +
      '<div class="mz153-st">' + (E ? 'Cheapest at' : 'الأرخص في') + '<strong>' + esc(o.best && o.best.store) + '</strong></div>' +
      '<span class="mz153-btn">' + (E ? 'Compare prices' : 'قارن الأسعار') + ARROW + '</span>' +
      '</div></div>';
    return h;
  }
  var hero = null, idx = 0, timer = 0, visible = false, sigNow = '';
  function running() { return !!hero && visible && !D.hidden && onHome() && D.body.contains(hero) && !H.classList.contains('mz154-rest'); }  /* v133: mz154-rest = no touch for 90 s → banner rests */
  function setRun() {
    if (!hero) return;
    var r = running() && !RM;
    hero.classList.toggle('mz153-run', r);
    clearTimeout(timer); timer = 0;
    if (running()) timer = setTimeout(next, 6000);
  }
  function show(n) {
    if (!hero) return;
    var ss = hero.querySelectorAll('.mz153-s'), ds = hero.querySelectorAll('.mz153-dots i');
    if (!ss.length) return;
    idx = (n + ss.length) % ss.length;
    for (var i = 0; i < ss.length; i++) { ss[i].classList.toggle('on', i === idx); if (ds[i]) ds[i].classList.toggle('on', i === idx); }
    /* warm the next slide's images */
    var nx = ss[(idx + 1) % ss.length]; if (nx) nx.querySelectorAll('img[loading=lazy]').forEach(function (im) { im.loading = 'eager'; });
    setRun();
  }
  function next() { show(idx + 1); }
  var io = null;
  function bindHero(el) {
    hero = el; idx = 0;
    try {
      if (io) io.disconnect();
      io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting && es[0].intersectionRatio > 0.15; setRun(); }, { threshold: [0, 0.15, 0.5] });
      io.observe(el);
    } catch (e) { visible = true; }
    var x0 = 0, y0 = 0, moved = false;
    el.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; moved = false; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { moved = true; show(idx + (dx > 0 ? 1 : -1)); }  /* RTL: swipe right → next */
    }, { passive: true });
    el.addEventListener('click', function (e) {
      if (moved) { moved = false; return; }
      var s = el.querySelectorAll('.mz153-s')[idx], g = s && s.getAttribute('data-g');
      if (g) location.hash = '#/p/' + g;
    });
  }
  function heroTick() {
    if (!onHome()) { setRun(); return; }
    var view = D.getElementById('view'); if (!view) return;
    var list = offers();
    var cur = view.querySelector(':scope > .mz153-hero');
    if (!list.length) { if (cur) cur.remove(); hero = null; return; }
    var sig = brand() + '|' + (en() ? 'en' : 'ar') + '|' + list.map(function (x) { return x.o.p.g + ':' + x.art; }).join(',');
    function place(el) {
      var old = view.querySelector(':scope > .mz149-hero');
      var ref = old ? old.nextSibling : view.firstChild;
      if (el === ref || (old && old.nextSibling === el) || (!old && view.firstChild === el)) return;
      view.insertBefore(el, ref);
    }
    if (cur && cur.__sig === sig) { place(cur); if (hero !== cur) bindHero(cur); return; }
    if (!cur) { cur = D.createElement('section'); cur.className = 'mz153-hero'; cur.setAttribute('aria-label', en() ? 'Offers' : 'العروض'); cur.setAttribute('role', 'region'); }
    cur.innerHTML = list.map(slideHtml).join('') + '<div class="mz153-dots">' + list.map(function (x, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>';
    cur.__sig = sig;
    place(cur);
    bindHero(cur); setRun();
  }

  /* ------------------------------------------------------------------ 2) DOCK icons */
  var IC = {
    home: '<path d="M15 21v-7a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v7"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    cats: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/>',
    offers: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7.5V12l3.5 2"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-mz153="' + k + '">' + IC[k] + '</svg>'; }
  function dockIcons() {
    var dock = D.getElementById('mzDock'); if (!dock) return;
    var a = dock.querySelectorAll('.ti[data-k]');
    for (var i = 0; i < a.length; i++) {
      var k = a[i].getAttribute('data-k'); if (!IC[k]) continue;
      var s = a[i].querySelector('svg');
      if (s && s.getAttribute('data-mz153') === k) continue;
      var tmp = D.createElement('div'); tmp.innerHTML = svg(k);
      if (s) s.parentNode.replaceChild(tmp.firstChild, s); else a[i].insertBefore(tmp.firstChild, a[i].firstChild);
    }
    var si = dock.querySelectorAll('.si');
    for (var j = 0; j < si.length; j++) {
      var s2 = si[j].querySelector('svg');
      if (s2 && s2.getAttribute('data-mz153') === 'search') continue;
      var t2 = D.createElement('div'); t2.innerHTML = svg('search');
      if (s2) s2.parentNode.replaceChild(t2.firstChild, s2); else si[j].appendChild(t2.firstChild);
    }
    /* clearer centre (lighter blur than v131) + backdrop only on the pills that are actually visible */
    var min = dock.classList.contains('min');
    var gls = dock.querySelectorAll('.gl');
    for (var g = 0; g < gls.length; g++) {
      var el = gls[g], v = el.style.getPropertyValue('backdrop-filter');
      if (v && v !== 'none' && v.indexOf('blur(7px)') >= 0) {
        v = v.replace('blur(7px) saturate(1.5) brightness(1.04)', 'blur(5px) saturate(1.8) brightness(1.06)');
        el.style.setProperty('backdrop-filter', v, 'important'); el.style.setProperty('-webkit-backdrop-filter', v, 'important');
      }
      if (v && v !== 'none') el.__v153 = v;
      var hidden = (el.classList.contains('minbar') && !min) || (el.classList.contains('tabs') && min) || (el.classList.contains('srch') && min);
      var want = hidden ? 'none' : (el.__v153 || '');
      if (want && el.style.getPropertyValue('backdrop-filter') !== want) {
        el.style.setProperty('backdrop-filter', want, 'important'); el.style.setProperty('-webkit-backdrop-filter', want, 'important');
      }
    }
  }

  /* ------------------------------------------------------------------ 3) idle SMIL loops
     The gold/blue verified seals (svg.gseal/.bseal) animate a sheen rect's x attribute forever, which
     forces SVG style+layout on every frame (~60 layouts/s) while the screen just sits there. One pass only. */
  function sealsOnce() {
    /* other layers unpause SMIL on every tap, so pausing does not stick: drop the sheen loop itself */
    var a = D.querySelectorAll('svg.gseal animate,svg.bseal animate,svg.gseal animateTransform,svg.bseal animateTransform');
    for (var i = 0; i < a.length; i++) { if (a[i].getAttribute('repeatCount') === 'indefinite' || /indefinite/.test(a[i].getAttribute('repeatDur') || 'indefinite')) a[i].parentNode.removeChild(a[i]); }
  }

  /* ------------------------------------------------------------------ boot */
  var q = 0;
  function tick() { q = 0; addCss(); try { heroTick(); } catch (e) {} try { dockIcons(); } catch (e) {} try { sealsOnce(); } catch (e) {} }
  function queue(ms) { if (q) return; q = 1; setTimeout(tick, ms || 90); }
  function boot() {
    tick();
    setTimeout(tick, 700); setTimeout(tick, 2500);
    setInterval(function () { if (!D.hidden) { try { sealsOnce(); } catch (e) {} } }, 10000);
    D.addEventListener('click', function () { setTimeout(sealsOnce, 400); }, { passive: true, capture: true });
    try {
      var view = D.getElementById('view');
      if (view) new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var a = ms[i].addedNodes, r = ms[i].removedNodes;
          for (var j = 0; j < a.length; j++) if (a[j].nodeType === 1 && !a[j].classList.contains('mz153-hero')) { queue(); return; }
          for (var k = 0; k < r.length; k++) if (r[k].nodeType === 1 && r[k].classList && r[k].classList.contains('mz153-hero')) { queue(); return; }
        }
      }).observe(view, { childList: true });
      new MutationObserver(function () { cache = null; queue(40); }).observe(H, { attributes: true, attributeFilter: ['data-brand', 'data-mzlight', 'data-theme', 'lang'] });
      var dock = D.getElementById('mzDock');
      if (dock) new MutationObserver(function () { queue(30); }).observe(dock, { childList: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    W.addEventListener('hashchange', function () { queue(60); setRun(); });
    D.addEventListener('visibilitychange', function () { H.classList.toggle('mz153-bg', D.hidden); setRun(); });
    W.__mz2153 = { refresh: function () { cache = null; tick(); }, offers: offers, show: show, running: running };
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
