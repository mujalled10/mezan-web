
/* ===================================================================================
   Mizan layer 2155 — v134 additions (appended after mz-2154 = 2152 + 2153-add + 2154-add).
   1) Hero banner: edge-to-edge full-bleed (no card, no side margins) in every theme; for offers
      without ad art the PRODUCT fills the banner: white background cut out on a small canvas
      (once per image, same-origin /__mzimg proxy), trimmed to the product so it dominates the
      frame, falling back to a full-cover image fading into the backdrop. Ad-art slides keep the art.
   2) Theme switch: one native cross-fade of the whole screen (View Transitions, 0.5 s) — background,
      cards and text together, no veil, no colour transitions on individual elements. setTheme and
      setStyle calls made in the same tick are folded into one transition. Fallback = old veil.
   3) Motion system: route enter (fade + 10 px rise, 260 ms, stagger on the first visit of a route
      only), press feedback (scale .97 + spring release, event delegation), spring sheets/drawer,
      history tab indicator slide, image fade-in. transform/opacity only, nothing runs when idle,
      off for prefers-reduced-motion and data-perf=low.
   4) Dock: Apple-Music-style liquid glass motion — spring active pill, icon press/scale, smooth
      collapse/expand morph between the tab pill and the mini search pill.
   5) Design coverage fixes (30 screenshots): settings rows (app icon, dark mode, split AI rows),
      theme page title, dedicated app-icon page, language labels, glossy empty states (history,
      favourites), island quick-access glossy tiles, voice screen orb/title/hint.
   6) Robust re-apply: one MutationObserver on #view children + #mz118SubBody (childList only,
      no subtree), work batched into one rAF per route change — 0 work while idle.
   =================================================================================== */
(function () {
  'use strict';
  if (window.__mz2155) return;
  window.__mz2155 = 1;
  var W = window, D = document, H = D.documentElement;
  function RM() { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function low() { return H.getAttribute('data-perf') === 'low'; }
  function en() { try { return String(H.lang || 'ar').toLowerCase().indexOf('en') === 0; } catch (e) { return false; } }
  function light() { return H.getAttribute('data-mzlight') === '1' || H.getAttribute('data-theme') === 'light'; }
  function hash() { return location.hash || '#/'; }
  function onHome() { var h = hash(); return h === '#/' || h === '#' || h === ''; }

  var Q = 'html:not(#q#q#q#q#q#q) body ';
  var HS = 'html:not(#q#q#q#q#q#q#q) body #view#view#view .mz153-hero';
  var K = 'html:not(#q#q#q#q#q#q) body #mzDock#mzDock';
  var SP = 'cubic-bezier(.32,1.28,.5,1)';      /* spring-like (overshoot ~6%) */
  var OUT = 'cubic-bezier(.2,.8,.2,1)';

  /* ===================================================================== CSS */
  var css = [
    /* ---------- 1) HERO full-bleed ---------- */
    HS + '{margin:0 calc(-1 * var(--mz155-vp,16px)) 18px!important;width:auto!important;max-width:none!important;border-radius:0!important;border:0!important;box-shadow:none!important;aspect-ratio:393/322!important;max-height:none!important;' +
      '-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 5%,#000 86%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 5%,#000 86%,transparent 100%)}',
    HS + ' .mz153-dots{bottom:11%!important}',
    HS + ' .mz153-tx{padding:18px 18px 13% 6px!important;width:50%!important}',
    HS + ' .mz153-nm{font-size:17px!important}',
    HS + ' .mz153-pp b{font-size:32px!important}',
    /* non-art slide before processing: keep the small product hidden (no flash of the old disc look) */
    HS + ' .mz153-s:not(.mz153-art):not(.mz155-pf):not(.mz155-pc) .mz153-pw{opacity:0}',
    /* product-fill: trimmed cut-out, ~92 % of banner height, bleeding at the bottom */
    HS + ' .mz153-s.mz155-pf .mz153-pw{left:-1%!important;top:3%!important;width:53%!important;height:99%!important;display:block!important;transform-origin:50% 85%}',
    HS + ' .mz153-s.mz155-pf .mz153-pw::before{inset:8% 0 2% 0!important;border-radius:50%!important;opacity:1!important;background:radial-gradient(closest-side,color-mix(in srgb,var(--m2-acc,#a78bfa) 55%,transparent),transparent 72%)!important;filter:none!important}',
    HS + ' .mz153-s.mz155-pf .mz153-p{position:absolute!important;left:50%!important;bottom:1%!important;top:auto!important;transform:translateX(-50%)!important;max-width:100%!important;max-height:95%!important;width:auto!important;height:auto!important;object-fit:contain!important;-webkit-mask-image:none!important;mask-image:none!important;filter:drop-shadow(0 22px 24px rgba(0,0,0,.55)) drop-shadow(0 0 1px rgba(255,255,255,.25))!important}',
    HS + ' .mz153-s.mz155-pf.mz155-wide .mz153-p{bottom:9%!important}',
    HS + ' .mz153-s.mz155-pf .mz153-floor{left:6%!important;width:46%!important;bottom:3%!important;height:8%!important;opacity:.85!important}',
    /* fallback: full-cover image on the left, fading into the stage */
    HS + ' .mz153-s.mz155-pc .mz153-pw{left:0!important;top:0!important;width:66%!important;height:100%!important;display:block!important}',
    HS + ' .mz153-s.mz155-pc .mz153-pw::before{display:none!important}',
    HS + ' .mz153-s.mz155-pc .mz153-p{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;filter:none!important;' +
      '-webkit-mask-image:linear-gradient(90deg,#000 50%,transparent 100%)!important;mask-image:linear-gradient(90deg,#000 50%,transparent 100%)!important}',
    HS + ' .mz153-s.mz155-pc .mz153-floor{display:none!important}',
    'html body #view#view .mz153-hero.mz153-run:not(#q#q) .mz153-s.on.mz155-pf .mz153-pw{animation:mz155Pin 1.1s cubic-bezier(.22,1,.36,1) backwards}',
    '@keyframes mz155Pin{from{opacity:0;transform:translate3d(-14px,10px,0) scale(.94)}to{opacity:1;transform:none}}',

    /* ---------- 2) THEME cross-fade (View Transitions) ---------- */
    /* root = page background only (header, scroller, dock, island are named → own groups):
       background cross-fades 0.5 s; foreground does a short overlapped fade-through so text never doubles */
    'html.mz155-vt body .hdr{view-transition-name:mz155hdr}',
    'html.mz155-vt body #scroll{view-transition-name:mz155main}',
    'html.mz155-vt body #mzDock{view-transition-name:mz155dock}',
    'html.mz155-vt body #mz2130island{view-transition-name:mz155isl}',
    '::view-transition-group(*){animation-duration:.5s;animation-timing-function:cubic-bezier(.45,0,.25,1)}',
    '::view-transition-old(root),::view-transition-new(root){animation-duration:.5s;animation-timing-function:cubic-bezier(.45,0,.25,1)}',
    '::view-transition-old(mz155hdr),::view-transition-old(mz155main),::view-transition-old(mz155dock),::view-transition-old(mz155isl){animation:mz155VtOut .5s linear both;mix-blend-mode:normal}',
    '::view-transition-new(mz155hdr),::view-transition-new(mz155main),::view-transition-new(mz155dock),::view-transition-new(mz155isl){animation:mz155VtIn .5s linear both;mix-blend-mode:normal}',
    '@keyframes mz155VtOut{0%{opacity:1;animation-timing-function:cubic-bezier(.4,0,.6,1)}50%{opacity:0}100%{opacity:0}}',
    '@keyframes mz155VtIn{0%{opacity:0}30%{opacity:0;animation-timing-function:cubic-bezier(.3,0,.3,1)}100%{opacity:1}}',
    'html.mz155-vt #mz52Veil{display:none!important}',
    'html.mz155-vt.mz52-tr *,html.mz155-vt.mz52-tr *::before,html.mz155-vt.mz52-tr *::after{transition:none!important}',

    /* ---------- 3) MOTION system ---------- */
    Q + '#view#view.mz155-in > :not(.mz153-hero):not(script):not(style){animation:mz155Rise .26s ' + OUT + ' backwards!important}',
    Q + '#view#view.mz155-in.mz155-first > :nth-child(2){animation-delay:.03s!important}',
    Q + '#view#view.mz155-in.mz155-first > :nth-child(3){animation-delay:.06s!important}',
    Q + '#view#view.mz155-in.mz155-first > :nth-child(4){animation-delay:.09s!important}',
    Q + '#view#view.mz155-in.mz155-first > :nth-child(5){animation-delay:.12s!important}',
    Q + '#view#view.mz155-in.mz155-first > :nth-child(6){animation-delay:.15s!important}',
    Q + '#view#view.mz155-in.mz155-first > :nth-child(n+7){animation-delay:.18s!important}',
    /* settings index: its groups are inside one wrapper → stagger the groups instead */
    Q + '#view#view.mz155-in.mz155-first .mz117-set > .mz117-group{animation:mz155Rise .3s ' + OUT + ' backwards!important}',
    Q + '#view#view.mz155-in.mz155-first .mz117-set > .mz117-group:nth-of-type(2){animation-delay:.04s!important}',
    Q + '#view#view.mz155-in.mz155-first .mz117-set > .mz117-group:nth-of-type(3){animation-delay:.08s!important}',
    Q + '#view#view.mz155-in.mz155-first .mz117-set > .mz117-group:nth-of-type(4){animation-delay:.12s!important}',
    Q + '#view#view.mz155-in.mz155-first .mz117-set > .mz117-group:nth-of-type(n+5){animation-delay:.16s!important}',
    '@keyframes mz155Rise{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}',
    /* settings sub-page slide in */
    Q + '#mz118Sub.mz155-subin{animation:mz155Sub .3s ' + OUT + ' backwards!important}',
    '@keyframes mz155Sub{from{opacity:0;transform:translate3d(-18px,0,0)}to{opacity:1;transform:none}}',
    'html[dir=ltr] body #mz118Sub.mz155-subin:not(#q#q#q#q#q#q#q){animation-name:mz155SubL!important}',
    '@keyframes mz155SubL{from{opacity:0;transform:translate3d(18px,0,0)}to{opacity:1;transform:none}}',
    /* press feedback */
    'html body .mz155-p:not(#q#q#q#q#q#q#q){transform:scale(.97)!important;transition:transform .1s ease-out!important}',
    'html body .mz155-r:not(#q#q#q#q#q#q#q){transition:transform .42s cubic-bezier(.3,1.6,.45,1)!important}',
    /* sheets & drawer: spring */
    Q + '#sheetbg .sheet{animation:mz155Sheet .46s cubic-bezier(.3,1.16,.45,1) backwards!important}',
    '@keyframes mz155Sheet{from{transform:translate3d(0,100%,0)}to{transform:none}}',
    Q + '#drawerbg #drawer{transition:transform .5s cubic-bezier(.3,1.1,.45,1)!important}',
    Q + '#drawerbg:not(.show) #drawer{transition:transform .3s cubic-bezier(.4,0,.6,1)!important}',
    /* history tab indicator */
    Q + '.mz73-tabs.mz155-ti{position:relative!important;isolation:isolate}',
    Q + '.mz73-tabs.mz155-ti > .mz73-tab.on{background:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important}',
    Q + '.mz73-tabs.mz155-ti > i.mz155-ind{position:absolute;z-index:-1;top:0;left:0;height:var(--h,40px);width:var(--w,100px);border-radius:999px;pointer-events:none;' +
      'transform:translate3d(var(--x,0px),var(--y,0px),0);transition:transform .5s ' + SP + ',width .5s ' + SP + ';' +
      'background-color:var(--m2-acc1,#7c3aed);background-image:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 60%),var(--m2-grad,linear-gradient(135deg,#8b5cf6,#6d28d9));box-shadow:0 10px 24px -12px var(--m2-glow,rgba(124,58,237,.8)),inset 0 1px 0 rgba(255,255,255,.35)}',
    Q + '.mz73-tabs.mz155-ti > .mz73-tab.on,' + Q + '.mz73-tabs.mz155-ti > .mz73-tab.on *{color:#fff!important;-webkit-text-fill-color:#fff!important}',
    /* image fade-in */
    Q + '#view img{transition:opacity .3s ease}',
    Q + '#view img.mz155-im{opacity:0!important}',

    /* ---------- 4) DOCK motion ---------- */
    K + ' .tabs .sel{transition:transform .52s ' + SP + ',width .52s ' + SP + ',opacity .25s ease!important}',
    K + ' .ti svg{transition:transform .42s cubic-bezier(.3,1.5,.5,1)!important;transform-origin:50% 60%}',
    K + ' .ti.on svg{transform:scale(1.08) translateY(-1px)!important}',
    K + ' .ti:active svg,' + K + ' .ti.mz155-p svg{transform:scale(.84)!important;transition:transform .1s ease-out!important}',
    K + ' .ti span{transition:color .25s ease,opacity .25s ease!important}',
    K + ' :is(.tabs,.minbar,.srch,.circ){transition:opacity .28s ease,transform .5s ' + SP + '!important}',
    K + '.min .tabs{opacity:0!important;transform:translate3d(0,10px,0) scale(.86)!important;pointer-events:none!important}',
    K + ':not(.min) .minbar{opacity:0!important;transform:scaleX(.72)!important;pointer-events:none!important}',
    K + '.min .minbar{opacity:1!important;transform:none!important}',
    K + '.min .srch{opacity:0!important;transform:translate3d(0,12px,0) scale(.92)!important;pointer-events:none!important}',
    K + ' .circ:active,' + K + ' .circ.mz155-p{transform:scale(.92)!important;transition:transform .1s ease-out!important}',

    /* ---------- 5) DESIGN fixes ---------- */
    /* settings: injected rows reuse the row look; premium chip */
    Q + '.mz155-chip{display:inline-flex;align-items:center;height:18px;padding:0 7px;margin-inline-start:6px;border-radius:999px;font-size:10px;font-weight:800;vertical-align:middle;' +
      'color:#3a2600!important;-webkit-text-fill-color:#3a2600!important;background:linear-gradient(180deg,#FFD978,#F2B33D);box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}',
    /* dedicated app-icon page: only the icon card */
    Q + '#mz118Sub.mz155-icononly #mz118SubBody > *:not(.mz155-keep){display:none!important}',
    Q + '#mz118Sub.mz155-voiceonly #mz118SubBody > *:not(.mz155-keep){display:none!important}',
    /* glossy empty states */
    Q + '#view .empty.mz155-empty{display:grid!important;justify-items:center;text-align:center;gap:10px;padding:30px 20px 26px!important}',
    Q + '#view .empty.mz155-empty > svg{display:none!important}',
    Q + '#view .empty.mz155-empty .mz155-gl{position:relative;width:96px;height:96px;display:grid;place-items:center;margin-bottom:4px}',
    Q + '#view .empty.mz155-empty .mz155-gl::before{content:"";position:absolute;inset:6px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--m2-acc,#a78bfa) 45%,transparent),transparent 75%)}',
    Q + '#view .empty.mz155-empty .mz155-gl svg{position:relative;width:74px;height:74px;filter:drop-shadow(0 10px 16px rgba(0,0,0,.35))}',
    Q + '#view .empty.mz155-empty .mz155-gl i{position:absolute;width:10px;height:10px;background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);opacity:.9}',
    Q + '#view .empty.mz155-empty h3{font-size:21px!important;font-weight:900!important;margin:0!important}',
    Q + '#view .empty.mz155-empty p{margin:0 0 6px!important;line-height:1.75!important}',
    Q + '#view .empty.mz155-empty .gbtn{display:inline-flex!important;align-items:center;gap:8px;width:auto!important;min-width:150px;max-width:none!important;overflow:visible!important;text-overflow:clip!important;justify-content:center;height:46px;padding:0 22px!important;border-radius:999px!important;font-weight:800!important;white-space:nowrap}',
    Q + '#view .empty.mz155-empty .gbtn svg{width:18px;height:18px}',
    /* island quick access: glossy 3-D tiles (hue per action) */
    Q + '#mz2130island .mz31-act{--c1:#8b5cf6;--c2:#5b21b6}',
    Q + '#mz2130island .mz31-act[data-isl-act=cats]{--c1:#f472b6;--c2:#7c3aed}',
    Q + '#mz2130island .mz31-act[data-isl-act=stores]{--c1:#fdba74;--c2:#c2410c}',
    Q + '#mz2130island .mz31-act[data-isl-act=scan]{--c1:#5eead4;--c2:#0e7490}',
    Q + '#mz2130island .mz31-act[data-isl-act=history]{--c1:#a5b4fc;--c2:#4338ca}',
    Q + '#mz2130island .mz31-act[data-isl-act=family]{--c1:#fda4af;--c2:#c2410c}',
    Q + '#mz2130island .mz31-act[data-isl-act=camera]{--c1:#c4b5fd;--c2:#6d28d9}',
    Q + '#mz2130island .mz31-act > svg{box-sizing:border-box;width:46px!important;height:46px!important;padding:11px!important;border-radius:15px!important;flex:none!important;stroke:#fff!important;fill:none!important;stroke-width:1.9!important;color:#fff!important;' +
      'background:radial-gradient(120% 90% at 30% 15%,rgba(255,255,255,.55),rgba(255,255,255,0) 45%),linear-gradient(155deg,var(--c1),var(--c2))!important;' +
      'box-shadow:0 12px 20px -10px var(--c2),inset 0 1px 0 rgba(255,255,255,.6),inset 0 -6px 12px -6px rgba(0,0,0,.35)!important;filter:none!important}',
    Q + '#mz2130island .mz31-act > svg *{stroke:#fff!important}',
    Q + '#mz2130island .mz31-act > span{display:block!important;opacity:1!important;visibility:visible!important;font-size:12px!important;font-weight:800!important;line-height:1.2!important;white-space:nowrap}',
    /* voice screen: centred 2-line title, glowing orb, hint pill */
    Q + '.talksheet .ts-head{flex-direction:column!important;align-items:center!important;text-align:center!important}',
    Q + '.talksheet .ts-h-tx{display:grid!important;justify-items:center;gap:8px;width:100%}',
    Q + '.talksheet .ts-h-tx h3{font-size:30px!important;line-height:1.25!important;font-weight:900!important;max-width:240px;text-align:center!important}',
    Q + '.talksheet .ts-x{position:absolute!important;top:calc(var(--safe-top,0px) + 14px);inset-inline-end:auto!important;left:16px!important;right:auto!important}',
    Q + '.talksheet #tsState{display:inline-flex!important;align-items:center;gap:8px;margin:14px auto 0!important;padding:10px 18px!important;border-radius:16px!important;' +
      'background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.04))!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)!important;font-size:14px!important}',
    Q + '.talksheet[data-phase=idle] .lgr[data-state=idle]{border-radius:50%!important;background:radial-gradient(circle at 50% 42%,rgba(255,255,255,.22),rgba(255,255,255,0) 34%),radial-gradient(circle,rgba(26,14,58,.55) 0 50%,color-mix(in srgb,var(--m2-acc1,#7c3aed) 70%,transparent) 64%,rgba(59,130,246,.55) 72%,rgba(236,72,153,.35) 79%,transparent 81%)!important;' +
      'box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35),0 0 0 7px color-mix(in srgb,var(--m2-acc,#a78bfa) 22%,transparent),0 0 46px 10px color-mix(in srgb,var(--m2-acc,#a78bfa) 42%,transparent),0 0 110px 34px rgba(59,130,246,.18)!important}',
    Q + '.talksheet[data-phase=idle] .lgr[data-state=idle] .lgr-mic{color:#fff!important;opacity:1!important}',
    Q + '.talksheet[data-phase=idle] .lgr[data-state=idle] .lgr-mic svg{width:30px!important;height:30px!important;filter:drop-shadow(0 0 8px rgba(255,255,255,.6))}',
    /* listening (design 89487): title back to the top row, timer pill keeps its own look */
    Q + '.talksheet:not([data-phase=idle]) .ts-head{flex-direction:row!important;align-items:flex-start!important;text-align:start!important}',
    Q + '.talksheet:not([data-phase=idle]) .ts-h-tx{justify-items:start!important}',
    Q + '.talksheet:not([data-phase=idle]) .ts-h-tx h3{font-size:22px!important;max-width:none!important;text-align:start!important}',
    'html[data-mzlight="1"] body .talksheet #tsState:not(#q#q#q#q#q#q#q){background:rgba(255,255,255,.7)!important;border-color:rgba(0,0,0,.08)!important}',
    /* v134 final: listening phase shows one status pill (the recorder's own), like design 89487 */
    Q + '.talksheet[data-phase=listen] #tsState{display:none!important}',
    /* v134 final: family chat follows the theme (old violet wash .mz117-fam-bg covered emerald) */
    'html body #mz2120Chat .mz117-fam-bg:not(#q#q#q#q#q#q#q){background:radial-gradient(90% 55% at 50% 0%,color-mix(in srgb,var(--m2-acc,#a78bfa) 24%,transparent),transparent 70%),radial-gradient(70% 40% at 0% 100%,color-mix(in srgb,var(--m2-acc1,#7c3aed) 18%,transparent),transparent 72%),linear-gradient(180deg,var(--m2-bg1,#120c2a),var(--m2-bg0,#07051a))!important;opacity:1!important}',
    'html body #mz2120Chat .mz2120-chat-sug:not(#q#q#q#q#q#q#q) button{flex:1 1 40%!important}',
    'html body #mz2120Chat .mz2120-chat-sug:not(#q#q#q#q#q#q#q) button:last-child:nth-child(odd){flex-basis:100%!important}',
    /* v134 final: drawer header keeps the drawer background so list rows never show through it (89480/89481) */
    'html body #drawer .drawerhead:not(#q#q#q#q#q#q#q){background:inherit!important;background-attachment:local;position:sticky;top:0;z-index:3;box-shadow:0 10px 18px -14px rgba(0,0,0,.55)}',
    /* v134 final: voice screen title sits on the background, no card behind it (89486/89487) */
    Q + '.talksheet .ts-head{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    /* v134 final perf: decorative loops play a few times then stop (no infinite animations at idle) */
    'html body .mz119-contrib.mz120-amb:not(#q#q#q#q#q#q#q):after{animation-iteration-count:2!important}',
    'html body .empty:not(#q#q#q#q#q#q#q)>svg,html body .empty:not(#q#q#q#q#q#q#q) .ic,html body .famempty:not(#q#q#q#q#q#q#q) span{animation-iteration-count:1,2!important}',
    'html body .hero2:not(#q#q#q#q#q#q#q):before,html body .hero2:not(#q#q#q#q#q#q#q):after{animation-iteration-count:1!important}',
    'html body .famchat .famin .fsendb:not(#q#q#q#q#q#q#q),html body .mz2120-chat .mz2120-chat-in .fsendb:not(#q#q#q#q#q#q#q){animation-iteration-count:2!important}',
    /* product floating back bar must sit under sheets/assistant/drawer (was drawn over the AI chat) */
    Q + '#mz154pbar{z-index:44!important}',
    'html body.ts-open #mz154pbar:not(#q#q#q#q#q#q#q),html body:has(#sheetbg.show) #mz154pbar:not(#q#q#q#q#q#q#q),html body:has(#drawerbg.show) #mz154pbar:not(#q#q#q#q#q#q#q){opacity:0!important;pointer-events:none!important}',
    /* v134 final 2: account card like 89459: ambassador badge on its own line above the name, all text at the avatar side */
    Q + '#view .mz117-acc .mz117-acc-tx{align-items:flex-start!important;text-align:start!important;gap:4px!important}',
    Q + '#view .mz117-acc .mz117-acc-tx > b{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:6px!important;line-height:1.15!important}',
    Q + '#view .mz117-acc .mz117-acc-tx > b > .mz119-contrib{margin:0!important;align-self:flex-start!important}',
    /* v134 final 2: voice screen is a full page (89486): no sheet corner, top border or grabber behind the title */
    'html body #sheet.aisheet-wrap:has(.talksheet):not(#q#q#q#q#q#q#q){border-radius:0!important;border-top:0!important;border-color:transparent!important;box-shadow:none!important}',
    'html body #sheet.aisheet-wrap:has(.talksheet):not(#q#q#q#q#q#q#q)::before,html body #sheet.aisheet-wrap:not(#q#q#q#q#q#q#q) .talksheet .ts-head::before{display:none!important;content:none!important}',
    /* v134 final 2: square / wide packs (tins, boxes) stay inside the left half so they never run under the text */
    HS + ' .mz153-s.mz155-pf .mz153-pw{left:0!important;width:48%!important}',
    HS + ' .mz153-st{max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    HS + ' .mz153-s.mz155-pf .mz153-p{max-width:92%!important}',
    HS + ' .mz153-s.mz155-pf.mz155-sq .mz153-p{max-height:80%!important;max-width:94%!important;bottom:7%!important}',
    HS + ' .mz153-s.mz155-pf.mz155-wide .mz153-p{max-height:70%!important;bottom:12%!important}',
    /* v134 final 2: theme pick ring shows on the tap frame, before the theme work starts */
    Q + '.mz2125-so.mz155-pick,' + Q + '.mz2115-theme.mz155-pick{box-shadow:0 0 0 2px var(--m2-acc,#a78bfa),0 0 18px -2px var(--m2-acc,#a78bfa)!important}',
    /* v134 final 2: listening status pill in LIGHT mode was dark ink on a near-black pill (unreadable) */
    'html[data-mzlight="1"] body .talksheet .mz286-live:not(#q#q#q#q#q#q#q),html[data-theme="light"] body .talksheet .mz286-live:not(#q#q#q#q#q#q#q){background:rgba(255,255,255,.88)!important;border:1px solid rgba(0,0,0,.08)!important;box-shadow:0 8px 20px -12px rgba(40,20,80,.35)!important;color:#2b1b47!important;-webkit-text-fill-color:#2b1b47!important}',
    /* v134 final 2: emerald LIGHT recorder pill was a muddy dark glass with green digits (~2:1); light mint glass like lavender's */
    'html[data-mzlight="1"][data-brand="emerald"] body .talksheet #lgrBtn.lgr:not([data-state=idle]):not(#q#q#q#q#q#q#q){background-color:transparent!important;background-image:linear-gradient(160deg,#ecfdf5,#d1fae5)!important;border-color:rgba(4,120,87,.18)!important}',
    'html[data-mzlight="1"][data-brand="emerald"] body .talksheet #lgrBtn.lgr:not([data-state=idle]):not(#q#q#q#q#q#q#q) :is(.lgr-time,.lgr-tt){color:#065f46!important;-webkit-text-fill-color:#065f46!important}',
    /* v134 final 2: the CLOSED drawer sits just off-screen and its -24px/60px shadow darkened the right edge of every screen */
    'html body #drawerbg:not(.show):not(.open):not(#q#q#q#q#q#q#q) #drawer,html body #drawerbg:not(.show):not(.open):not(#q#q#q#q#q#q#q) #drawer#drawer{box-shadow:none!important}',
    /* v134 final 2 perf: while the island panel is open it covers the banner — hold the Ken-Burns drift and the slide motion
       (they cost ~60 style recalcs/s when the drift is not composited); ambassador shimmer plays once instead of twice */
    'html.mz31-open body #view#view .mz153-hero:not(#q#q#q#q#q#q#q) *{animation-play-state:paused!important}',
    'html body .mz119-contrib.mz120-amb:not(#q#q#q#q#q#q#q#q):after{animation-iteration-count:1!important}',
    /* reduced motion / low perf: no motion from this layer */
    '@media (prefers-reduced-motion:reduce){' + Q + '#view#view.mz155-in > *,' + Q + '#sheetbg .sheet,' + Q + '#mz118Sub.mz155-subin{animation:none!important}' + Q + '#drawerbg #drawer{transition:none!important}}',
    'html[data-perf=low] body #view#view.mz155-in:not(#q#q#q#q#q#q#q) > *,html[data-perf=low] body #sheetbg:not(#q#q#q#q#q#q#q) .sheet{animation:none!important}'
  ].join('\n');
  function addCss() {
    if (D.getElementById('mz155css')) return;
    var s = D.createElement('style'); s.id = 'mz155css'; s.textContent = css;
    (D.body || H).appendChild(s);
  }

  /* ===================================================================== 1) HERO product fill */
  var CUT = {}, busy = 0, queueL = [];
  function proxied(u) {
    try {
      var x = new URL(u, location.href);
      if (x.origin === location.origin) return null;
      if (!/^https?:$/.test(location.protocol)) return null;
      return location.origin + '/__mzimg?u=' + encodeURIComponent(x.href);
    } catch (e) { return null; }
  }
  function loadImg(src, cors, ok, bad) {
    var im = new Image(); im.decoding = 'async';
    if (cors) im.crossOrigin = 'anonymous';
    im.onload = function () { ok(im); }; im.onerror = bad; im.src = src;
  }
  function analyse(im) {
    var w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) return { mode: 'pc' };
    var s = Math.min(1, 420 / Math.max(w, h)), cw = Math.max(1, Math.round(w * s)), ch = Math.max(1, Math.round(h * s));
    var c = D.createElement('canvas'); c.width = cw; c.height = ch;
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, cw, ch);
    var d; try { d = x.getImageData(0, 0, cw, ch); } catch (e) { return { mode: 'pc' }; }   /* tainted → cover */
    var p = d.data, n = cw * ch, i, wb = 0, tb = 0, nb = 0;
    function white(k, t) { var r = p[k], g = p[k + 1], b = p[k + 2], mn = Math.min(r, g, b), mx = Math.max(r, g, b); return mn > t && mx - mn < 30; }
    for (i = 0; i < cw; i++) { [i, (ch - 1) * cw + i].forEach(function (q) { nb++; var k = q * 4; if (p[k + 3] < 24) tb++; else if (white(k, 226)) wb++; }); }
    for (i = 1; i < ch - 1; i++) { [i * cw, i * cw + cw - 1].forEach(function (q) { nb++; var k = q * 4; if (p[k + 3] < 24) tb++; else if (white(k, 226)) wb++; }); }
    var mode;
    var panel = 0;
    if (tb / nb > 0.5) { mode = 'alpha'; panel = wb / nb > 0.06; }   /* transparent canvas with a white photo card in it (olive-oil case) */
    else if (wb / nb > 0.55) mode = 'white';
    else return { mode: 'pc' };
    if (mode === 'white' || panel) {
      var seen = new Uint8Array(n), st = new Int32Array(n), sp = 0, q, qx;
      function push(q) { if (!seen[q]) { var k = q * 4; if (p[k + 3] < 24 || white(k, 212)) { seen[q] = 1; st[sp++] = q; } } }
      /* seed from the edge and from rings a few px inside (thin frame lines around some photos) */
      [0, 2, 4, 7].forEach(function (dd) {
        if (dd * 2 >= cw || dd * 2 >= ch) return;
        for (i = dd; i < cw - dd; i++) { push(dd * cw + i); push((ch - 1 - dd) * cw + i); }
        for (i = dd; i < ch - dd; i++) { push(i * cw + dd); push(i * cw + cw - 1 - dd); }
      });
      while (sp) { q = st[--sp]; p[q * 4 + 3] = 0; qx = q % cw; if (qx > 0) push(q - 1); if (qx < cw - 1) push(q + 1); if (q >= cw) push(q - cw); if (q < n - cw) push(q + cw); }
      /* feather the rim: near-white pixels touching the cleared area become partly transparent */
      for (q = 0; q < n; q++) {
        if (seen[q]) continue; qx = q % cw;
        if ((qx > 0 && seen[q - 1]) || (qx < cw - 1 && seen[q + 1]) || (q >= cw && seen[q - cw]) || (q < n - cw && seen[q + cw])) {
          var k = q * 4, mn = Math.min(p[k], p[k + 1], p[k + 2]);
          p[k + 3] = Math.round(p[k + 3] * Math.max(0.25, Math.min(1, (255 - mn) / 60)));
        }
      }
    }
    /* trim to the product */
    var x0 = cw, y0 = ch, x1 = -1, y1 = -1;
    for (q = 0; q < n; q++) if (p[q * 4 + 3] > 40) { qx = q % cw; var qy = (q - qx) / cw; if (qx < x0) x0 = qx; if (qx > x1) x1 = qx; if (qy < y0) y0 = qy; if (qy > y1) y1 = qy; }
    if (x1 < 0 || (x1 - x0 + 1) * (y1 - y0 + 1) < n * 0.03) return { mode: 'pc' };
    x.putImageData(d, 0, 0);
    var bw = x1 - x0 + 3, bh = y1 - y0 + 3, o = D.createElement('canvas'); o.width = bw; o.height = bh;
    o.getContext('2d').drawImage(c, Math.max(0, x0 - 1), Math.max(0, y0 - 1), bw, bh, 0, 0, bw, bh);
    return { mode: 'pf', canvas: o, ar: bw / bh };
  }
  function cutout(url, cb) {
    if (CUT[url]) { if (CUT[url].wait) CUT[url].wait.push(cb); else cb(CUT[url]); return; }
    CUT[url] = { wait: [cb] };
    function done(r) { var w = CUT[url].wait; CUT[url] = r; w.forEach(function (f) { try { f(r); } catch (e) {} }); }
    function fin(im) {
      var r; try { r = analyse(im); } catch (e) { r = { mode: 'pc' }; }
      if (r.mode !== 'pf') return done(r);
      try {
        r.canvas.toBlob(function (b) { if (!b) return done({ mode: 'pc' }); done({ mode: 'pf', url: URL.createObjectURL(b), ar: r.ar }); }, 'image/webp', 0.92);
      } catch (e) { done({ mode: 'pc' }); }
    }
    var px = proxied(url);
    var direct = function () { loadImg(url, true, fin, function () { done({ mode: 'pc' }); }); };
    if (px) loadImg(px, false, fin, direct); else direct();
  }
  function pump() {
    if (busy || !queueL.length) return;
    var s = queueL.shift(); if (!s || !D.body.contains(s)) return pump();
    var img = s.querySelector('.mz153-p'); if (!img) { s.classList.add('mz155-pc'); return pump(); }
    var src = img.__mz155src || img.getAttribute('src'); img.__mz155src = src;
    busy = 1;
    cutout(src, function (r) {
      busy = 0;
      if (r.mode === 'pf') {
        img.onerror = null; img.src = r.url; img.removeAttribute('loading');
        s.classList.toggle('mz155-wide', r.ar > 1.25); s.classList.toggle('mz155-sq', r.ar > 0.7 && r.ar <= 1.25); s.classList.add('mz155-pf'); s.classList.remove('mz155-pc');
      } else { s.classList.add('mz155-pc'); }
      var ric = W.requestIdleCallback || function (f) { return setTimeout(f, 60); };
      ric(pump, { timeout: 400 });
    });
  }
  function heroFix() {
    var h = D.querySelector('#view > .mz153-hero'); if (!h) return;
    try {
      var cs = getComputedStyle(D.getElementById('view'));
      var vp = parseFloat(H.dir === 'ltr' ? cs.paddingLeft : cs.paddingRight) || 0;
      if (h.__vp !== vp) { h.__vp = vp; h.style.setProperty('--mz155-vp', vp + 'px'); }
    } catch (e) {}
    var ss = h.querySelectorAll('.mz153-s:not(.mz153-art):not(.mz155-pf):not(.mz155-pc):not(.mz155-q)');
    if (!ss.length) return;
    /* the visible slide first, then the rest in order */
    var arr = Array.prototype.slice.call(ss);
    arr.sort(function (a, b) { return (b.classList.contains('on') ? 1 : 0) - (a.classList.contains('on') ? 1 : 0); });
    arr.forEach(function (s) { s.classList.add('mz155-q'); queueL.push(s); });
    pump();
  }

  try { W.__mz155dbg = { heroFix: heroFix }; } catch (e) {}

  /* ===================================================================== 2) THEME cross-fade */
  var vtQ = null;
  function vtOK() { return typeof D.startViewTransition === 'function' && !RM() && !low() && !D.hidden; }
  var inCb = 0;
  /* setStyle() renders the view, then calls setTheme() which renders it again (~85 ms each on a mid phone,
     all inside the frozen-frame window). While the transition callback runs, render() calls are folded
     into one call at the end of the callback — the new snapshot is still taken after it. */
  function runQ(q) {
    var R0 = W.render, pend = null, ok = typeof R0 === 'function';
    inCb = 1;
    var stub = function () { pend = [this, arguments]; };
    if (ok) W.render = stub;
    try { for (var i = 0; i < q.length; i++) { try { q[i][0].apply(q[i][1], q[i][2]); } catch (e) {} } }
    finally {
      inCb = 0;
      if (ok) { if (W.render === stub) W.render = R0; if (pend) { try { R0.apply(pend[0], pend[1]); } catch (e) {} } }
    }
  }
  function vtRun(fn, ctx, args) {
    if (inCb) return fn.apply(ctx, args);
    if (vtQ) { vtQ.push([fn, ctx, args]); return; }
    if (!vtOK()) return fn.apply(ctx, args);
    vtQ = [[fn, ctx, args]];
    H.classList.add('mz155-vt');
    var t;
    try {
      t = D.startViewTransition(function () { var q = vtQ; vtQ = null; runQ(q); });
    } catch (e) { var q = vtQ; vtQ = null; H.classList.remove('mz155-vt'); for (var i = 0; i < q.length; i++) { try { q[i][0].apply(q[i][1], q[i][2]); } catch (e2) {} } return; }
    var end = function () { H.classList.remove('mz155-vt'); };
    try { t.finished.then(end, end); } catch (e) { setTimeout(end, 700); }
  }
  function wrapFn(name) {
    var f = W[name];
    if (typeof f !== 'function' || f.__mz155) return;
    var w = function () { var a = arguments; vtRun(f, this, a); };
    for (var k in f) { try { w[k] = f[k]; } catch (e) {} }
    w.__mz155 = 1; w.__mz152 = 1; w.__mz149 = 1;
    W[name] = w;
  }
  function wrapTheme() { wrapFn('setTheme'); wrapFn('setStyle'); }

  /* ===================================================================== 3) MOTION */
  var visited = {};
  function routeKey() { var h = hash(); return h.indexOf('#/p/') === 0 ? '#/p' : h.split('?')[0]; }
  var inT = 0;
  function enter() {
    var v = D.getElementById('view'); if (!v || RM() || low()) return;
    var k = routeKey(), first = !visited[k]; visited[k] = 1;
    v.classList.remove('mz155-in', 'mz155-first');
    void v.offsetWidth;                                     /* one forced style flush per navigation only */
    v.classList.add('mz155-in'); if (first) v.classList.add('mz155-first');
    clearTimeout(inT); inT = setTimeout(function () { v.classList.remove('mz155-in', 'mz155-first'); }, 700);
    imgFade(v);
  }
  function imgFade(root) {
    var ims = root.querySelectorAll('img:not(.mz153-bg):not(.mz153-p)');
    for (var i = 0; i < ims.length && i < 60; i++) {
      var im = ims[i]; if (im.complete || im.__mz155) continue;
      im.__mz155 = 1; im.classList.add('mz155-im');
      var f = (function (el) { return function () { el.classList.remove('mz155-im'); }; })(im);
      im.addEventListener('load', f, { once: true }); im.addEventListener('error', f, { once: true });
      setTimeout(f, 2500);
    }
  }
  /* press feedback (delegated) */
  var PRESS = 'button,a[href],[role=button],[role=tab],.glass,.card,.sr,.gcard,.scard,.mz117-row,.menu,.ti,.circ,.chip,.mz31-act,.mz31-tab,.langopt,.mz106-ic,.mz2115-theme,.mz2125-so';
  var pressed = null, px0 = 0, py0 = 0;
  function release() {
    var e = pressed; if (!e) return; pressed = null;
    e.classList.remove('mz155-p'); e.classList.add('mz155-r');
    setTimeout(function () { e.classList.remove('mz155-r'); }, 450);
  }
  function onDown(ev) {
    if (RM() || low()) return;
    var t = ev.target; if (!t || !t.closest) return;
    if (t.closest('input,textarea,select,[contenteditable],.mz153-hero,[role=slider],.sw,.mz117-sw,.mz118-sw')) return;
    var e = t.closest(PRESS); if (!e) return;
    if (e.closest('#mzDock') && !e.matches('.ti,.circ')) return;
    var r = e.getBoundingClientRect(); if (r.height > innerHeight * 0.6 || r.width * r.height < 300) return;
    release(); pressed = e; px0 = ev.clientX; py0 = ev.clientY;
    e.classList.remove('mz155-r'); e.classList.add('mz155-p');
  }
  function onMove(ev) { if (pressed && (Math.abs(ev.clientX - px0) > 8 || Math.abs(ev.clientY - py0) > 8)) release(); }
  /* history tabs: sliding indicator */
  function tabInd() {
    var t = D.querySelector('#view .mz73-tabs'); if (!t) return;
    var on = t.querySelector('.mz73-tab.on'); if (!on) return;
    var i = t.querySelector(':scope > i.mz155-ind');
    if (!i) { i = D.createElement('i'); i.className = 'mz155-ind'; i.setAttribute('aria-hidden', 'true'); t.appendChild(i); t.classList.add('mz155-ti'); }
    var x = on.offsetLeft, y = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight;
    var s = x + '|' + y + '|' + w + '|' + h; if (i.__s === s) return; i.__s = s;
    i.style.setProperty('--x', x + 'px'); i.style.setProperty('--y', y + 'px'); i.style.setProperty('--w', w + 'px'); i.style.setProperty('--h', h + 'px');
    if (!t.__mz155) { t.__mz155 = 1; t.addEventListener('click', function () { setTimeout(tabInd, 0); }); }
  }

  /* ===================================================================== 5) DESIGN fixes */
  var SV = {
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="9" cy="9" r="1.6"/><path d="m21 15-4.5-4.5L7 20"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2.8l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.1l6.1-.7z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>'
  };
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function rowByTitle(t) {
    var rs = D.querySelectorAll('#mz118Settings .mz117-row');
    for (var i = 0; i < rs.length; i++) { var b = rs[i].querySelector('.mz117-rtx b'); if (txt(b || rs[i]).indexOf(t) === 0) return rs[i]; }
    return null;
  }
  function mkRow(tpl, key, title, sub, val, icon, opts) {
    var r = tpl.cloneNode(true);
    r.setAttribute('data-mz155row', key); r.removeAttribute('id');
    r.classList.remove('mz117-row-tog', 'mz124-row', 'mz120-catdrop-row', 'mz119-prorow');
    var ri = r.querySelector('.mz117-ri'); if (ri) ri.innerHTML = icon;
    var tx = r.querySelector('.mz117-rtx');
    if (tx) tx.innerHTML = '<b>' + title + (opts && opts.chip ? '<span class="mz155-chip">' + opts.chip + '</span>' : '') + '</b><small>' + sub + '</small>';
    var sw = r.querySelector('.mz117-sw'); var rv = r.querySelector('.mz117-rval'); var ch = r.querySelector('.mz117-rchev');
    if (opts && opts.toggle) {
      if (!sw) { sw = D.createElement('span'); sw.className = 'mz118-sw mz117-sw'; r.appendChild(sw); }
      if (rv) rv.remove(); if (ch) ch.remove();
      r.classList.add('mz117-row-tog');
    } else {
      if (sw) sw.remove();
      if (!rv) { rv = D.createElement('span'); rv.className = 'mz117-rval'; r.appendChild(rv); }
      rv.textContent = val || '';
      if (!ch) { var t2 = D.querySelector('#mz118Settings .mz117-rchev'); if (t2) r.appendChild(t2.cloneNode(true)); }
    }
    return r;
  }
  function openSub(rowTitle, mode, keepSel, title) {
    var r = rowByTitle(rowTitle); if (!r) return;
    r.click();
    setTimeout(function () {
      var sub = D.getElementById('mz118Sub'), body = D.getElementById('mz118SubBody'); if (!sub || !body) return;
      sub.classList.remove('mz155-icononly', 'mz155-voiceonly');
      var keep = body.querySelector(keepSel), top = keep;
      while (top && top.parentNode !== body) top = top.parentNode;
      if (top) { top.classList.add('mz155-keep'); sub.classList.add(mode); }
      var tt = D.getElementById('mz118SubTitle'); if (tt && title) { tt.textContent = title; tt.__mz155t = title; }
      if (keep && !top) keep.scrollIntoView({ block: 'start' });
    }, 30);
  }
  function fixSettings() {
    var set = D.getElementById('mz118Settings'); if (!set) return;
    var E = en();
    /* AI group: «المفاتيح المجانية» + «صوت ميزان السعودي» (design 89441) */
    var keys = rowByTitle(E ? 'Keys' : 'المفاتيح');
    if (keys && !keys.__mz155) {
      keys.__mz155 = 1;
      var b = keys.querySelector('.mz117-rtx b'), sm = keys.querySelector('.mz117-rtx small');
      if (b) b.textContent = E ? 'Free API keys' : 'المفاتيح المجانية';
      if (sm) sm.textContent = 'Gemini · Groq · OpenRouter · ElevenLabs';
      if (!set.querySelector('[data-mz155row=voice]')) {
        var vr = mkRow(keys, 'voice', E ? 'Saudi Mezan voice' : 'صوت ميزان السعودي', (E ? 'Device voice' : 'صوت الجهاز') + ' · Gemini · Groq', voiceName(), SV.mic);
        vr.addEventListener('click', function () { openSub(E ? 'Free API keys' : 'المفاتيح المجانية', 'mz155-voiceonly', '.mz2114-v', E ? 'Saudi Mezan voice' : 'صوت ميزان السعودي'); });
        keys.parentNode.insertBefore(vr, keys.nextSibling);
      }
    }
    /* appearance group: «أيقونة التطبيق» + «الوضع الداكن» (design 89441/89459) */
    var th = rowByTitle(E ? 'Theme' : 'الثيم');
    if (th && !set.querySelector('[data-mz155row=icon]')) {
      var ir = mkRow(th, 'icon', E ? 'App icon' : 'أيقونة التطبيق', E ? 'Five home-screen styles' : 'خمسة أشكال للشاشة الرئيسية', iconName(), SV.icon, { chip: E ? 'Premium' : 'بريميوم' });
      ir.addEventListener('click', function () { openSub(E ? 'Theme' : 'الثيم', 'mz155-icononly', '.mz106-ic', E ? 'App icon' : 'أيقونة التطبيق'); });
      th.parentNode.insertBefore(ir, th.nextSibling);
      var card = th.parentNode;
      var dr = mkRow(th, 'dark', E ? 'Dark mode' : 'الوضع الداكن', E ? 'Dark premium glass — or day mode' : 'داكن بزجاج فاخر — أو الوضع النهاري', '', SV.star, { toggle: 1 });
      dr.addEventListener('click', function () {
        var dark = !light();
        var so = D.querySelector('.mz2125-so[data-mz2125-style=' + (dark ? 'classic' : 'glass') + ']');
        if (so) so.click();
        else { try { if (typeof W.setTheme === 'function') W.setTheme(dark ? 'light' : 'dark'); } catch (e) {} }
        setTimeout(syncDark, 650);
      });
      card.appendChild(dr);
    }
    /* account group: «أكواد بريميوم» for the app owner (design 89459) */
    var acc = D.getElementById('mz118Acc');
    /* the app's own «أكواد بريميوم» row (data-mz118-row=procodes) wins: never show two */
    var nat = set.querySelector('[data-mz118-row=procodes]');
    if (nat) { var dup = set.querySelectorAll('.mz155-codes'); for (var di = 0; di < dup.length; di++) dup[di].remove(); }
    if (acc && !nat && isOwner() && !set.querySelector('[data-mz155row=codes]') && th) {
      var card2 = D.createElement('div'); card2.className = 'mz117-gcard mz155-codes';
      var cr = mkRow(th, 'codes', E ? 'Premium codes' : 'أكواد بريميوم', E ? 'App owner only' : 'لصاحب التطبيق فقط', String(codeCount()), SV.shield);
      ['data-mz118-row', 'data-mz118-act', 'data-mz118-open', 'data-q'].forEach(function (k) { cr.removeAttribute(k); });
      var crv = cr.querySelector('[data-mz118-val]'); if (crv) crv.removeAttribute('data-mz118-val');
      cr.addEventListener('click', function () { acc.click(); });
      card2.appendChild(cr); acc.parentNode.insertBefore(card2, acc.nextSibling);
    }
    syncDark();
    var iv = set.querySelector('[data-mz155row=icon] .mz117-rval'); if (iv) { var n = iconName(); if (iv.textContent !== n) iv.textContent = n; }
  }
  function isOwner() {
    try { var k = String(localStorage.getItem('mizan_pro_kind') || ''); if (k.indexOf('owner') >= 0) return true; } catch (e) {}
    var a = D.getElementById('mz118Acc'); return !!(a && /صاحب التطبيق|App owner/.test(a.textContent || ''));
  }
  function codeCount() { try { var c = JSON.parse(localStorage.getItem('mizan_pro_codes') || '[]'); return Array.isArray(c) ? c.length : (c && typeof c === 'object' ? Object.keys(c).length : 0); } catch (e) { return 0; } }
  function syncDark() {
    var sw = D.querySelector('#mz118Settings [data-mz155row=dark] .mz117-sw'); if (!sw) return;
    var on = !light(); if (sw.classList.contains('on') !== on) sw.classList.toggle('on', on);
  }
  function iconName() {
    var b = D.querySelector('.mz106-ic.on'); var t = txt(b);
    return t || (en() ? 'Classic' : 'الكلاسيكي');
  }
  function voiceName() { var b = D.querySelector('.mz2114-v.on b,.mz2114-v.on'); var t = txt(b); return t ? t.split(/صوت|voice/i)[0].trim() : (en() ? 'Device' : 'صوت الجهاز'); }
  function fixSub() {
    var tt = D.getElementById('mz118SubTitle'), sub = D.getElementById('mz118Sub'); if (!tt || !sub) return;
    var t = txt(tt);
    if (!sub.classList.contains('mz155-icononly') && !sub.classList.contains('mz155-voiceonly')) {
      if (t === 'الثيم') tt.textContent = 'المظهر والأيقونات';
      else if (t === 'Theme') tt.textContent = 'Appearance & icons';
    } else if (tt.__mz155t && t !== tt.__mz155t) tt.textContent = tt.__mz155t;
    /* language: «العربية» instead of the country name (design 89499) */
    var ls = D.querySelectorAll('#mz118SubBody .langopt, #mz118SubBody .language-row, #mz118SubBody .mz117-rval, #mz118Settings .mz117-rval, #drawerLang .langchip');
    for (var i = 0; i < ls.length; i++) fixLang(ls[i]);
    /* sub-page slide-in, once per open */
    var open = !sub.hidden && txt(tt) !== '';   /* v134: no forced layout (offsetParent cost ~46 ms right after a theme switch) */
    if (open && !sub.__open) { sub.__open = 1; if (!RM() && !low()) { sub.classList.remove('mz155-subin'); void sub.offsetWidth; sub.classList.add('mz155-subin'); setTimeout(function () { sub.classList.remove('mz155-subin'); }, 400); } }
    if (!open && sub.__open) { sub.__open = 0; sub.classList.remove('mz155-icononly', 'mz155-voiceonly'); tt.__mz155t = ''; var kk = sub.querySelectorAll('.mz155-keep'); for (var j = 0; j < kk.length; j++) kk[j].classList.remove('mz155-keep'); }
  }
  function fixLang(el) {
    var w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('المملكة العربية السعودية') >= 0) n.nodeValue = n.nodeValue.replace('المملكة العربية السعودية', 'العربية');
  }
  var HEART = '<svg viewBox="0 0 64 64"><defs><radialGradient id="mz155h" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#ffb3c1"/><stop offset=".45" stop-color="#ff3b5c"/><stop offset="1" stop-color="#b3002d"/></radialGradient></defs><path fill="url(#mz155h)" d="M32 56S6 40.5 6 22.5C6 14 12.6 8 20.2 8c5 0 9.2 2.7 11.8 6.6C34.6 10.7 38.8 8 43.8 8 51.4 8 58 14 58 22.5 58 40.5 32 56 32 56z"/><ellipse cx="21" cy="19" rx="7" ry="4.2" fill="#fff" opacity=".55" transform="rotate(-28 21 19)"/></svg>';
  var CLOCK = '<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="mz155c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ddff"/><stop offset=".5" stop-color="var(--m2-acc,#a78bfa)"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs><path d="M10 32a22 22 0 1 0 6.5-15.6L10 22.5" stroke="url(#mz155c)" stroke-width="5.5"/><path d="M10 11v11.5h11.5" stroke="url(#mz155c)" stroke-width="5.5"/><path d="M32 20v13l8 5" stroke="url(#mz155c)" stroke-width="5.5"/></svg>';
  function glossy(empty, kind) {
    if (empty.classList.contains('mz155-empty')) return;
    empty.classList.add('mz155-empty');
    var g = D.createElement('div'); g.className = 'mz155-gl'; g.setAttribute('aria-hidden', 'true');
    g.innerHTML = (kind === 'fav' ? HEART : CLOCK) + '<i style="top:4px;right:10px"></i><i style="top:18px;right:-2px;transform:scale(.6)"></i><i style="bottom:14px;left:4px;transform:scale(.7)"></i>';
    empty.insertBefore(g, empty.firstChild);
    var E = en(), btn = empty.querySelector('.gbtn');
    if (kind === 'fav') {
      if (!btn) { btn = D.createElement('button'); btn.type = 'button'; btn.className = 'gbtn'; btn.addEventListener('click', function () { location.hash = '#/cats'; }); empty.appendChild(btn); btn.textContent = E ? 'Browse sections' : 'تصفّح الأقسام'; }
      if (btn.querySelector('svg') == null) btn.insertAdjacentHTML('beforeend', SV.spark);
      var h3 = empty.querySelector('h3'); if (h3 && !E && txt(h3) === 'لا توجد مفضلة') h3.textContent = 'لا توجد مفضلة بعد';
    } else if (btn && btn.querySelector('svg') == null) {
      var nb = btn.cloneNode(false); nb.textContent = E ? 'Search now' : 'ابحث الآن'; nb.insertAdjacentHTML('afterbegin', SV.search);
      nb.addEventListener('click', function () {
        location.hash = '#/';
        setTimeout(function () { var q = D.getElementById('mzDockQ') || D.getElementById('q'); if (q) { try { q.focus(); } catch (e) {} } }, 260);
      });
      btn.parentNode.replaceChild(nb, btn);
    }
  }
  function fixEmpty() {
    var v = D.getElementById('view'); if (!v) return;
    var e = v.querySelectorAll('.empty');
    for (var i = 0; i < e.length; i++) {
      var t = txt(e[i].querySelector('h3'));
      if (/مفضلة|favou?rite/i.test(t)) glossy(e[i], 'fav');
      else if (/سجل|history/i.test(t)) glossy(e[i], 'hist');
    }
  }

  /* ===================================================================== 6) batching + observers */
  var raf = 0;
  function pass() {
    raf = 0;
    try { if (onHome()) heroFix(); } catch (e) {}
    var h = hash();
    try { if (h.indexOf('#/settings') === 0) { fixSettings(); fixSub(); } } catch (e) {}
    try { if (h.indexOf('#/history') === 0 || h.indexOf('#/fav') === 0) { fixEmpty(); tabInd(); } } catch (e) {}
    try { wrapTheme(); } catch (e) {}
  }
  function soon() { if (!raf) raf = requestAnimationFrame(pass); }
  /* route-enter: the app renders a route twice (~300 ms apart on device); keep mz155-in until the LAST
     render's children finished rising, otherwise their fade is cut mid-way (snap) */
  function viewMut() {
    soon();
    var v = D.getElementById('view');
    if (v && v.classList.contains('mz155-in')) { clearTimeout(inT); inT = setTimeout(function () { v.classList.remove('mz155-in', 'mz155-first'); }, 520); }
  }
  var mo = null, subMo = null, viewEl = null, subEl = null;
  function observe() {
    var v = D.getElementById('view');
    if (v && v !== viewEl) { viewEl = v; if (mo) mo.disconnect(); mo = new MutationObserver(viewMut); mo.observe(v, { childList: true }); }
    /* v134: watch the whole settings sub-page (its body node is replaced on every open, and the language
       labels are filled in after the body) — mutations happen only while a sub-page is being built */
    var sb = D.getElementById('mz118Sub') || D.getElementById('mz118SubBody');
    if (sb !== subEl) { subEl = sb; if (subMo) subMo.disconnect(); if (sb) { subMo = new MutationObserver(soon); subMo.observe(sb, { childList: true, subtree: true, characterData: true }); } }
    var hero = D.querySelector('#view > .mz153-hero');
    if (hero && !hero.__mz155o) { hero.__mz155o = 1; new MutationObserver(soon).observe(hero, { childList: true }); }
  }
  /* #/fav = the history page with its «المفضلة» tab (design 89453), like the history tabs */
  function favRoute() {
    if (hash() !== '#/fav') return false;
    try { history.replaceState(null, '', '#/history'); } catch (e) { location.replace('#/history'); return true; }
    try { W.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) { location.hash = '#/history'; }
    var n = 0, t = setInterval(function () { var b = D.querySelectorAll('#view .mz73-tab'); if (b[1] || ++n > 20) { clearInterval(t); if (b[1]) { b[1].click(); setTimeout(soon, 30); } } }, 50);
    return true;
  }
  function onRoute() { if (favRoute()) return; enter(); observe(); soon(); setTimeout(function () { observe(); soon(); }, 120); }

  function boot() {
    addCss(); wrapTheme(); observe(); soon(); favRoute();
    W.addEventListener('hashchange', onRoute);
    D.addEventListener('pointerdown', onDown, { passive: true, capture: true });
    D.addEventListener('pointermove', onMove, { passive: true, capture: true });
    D.addEventListener('pointerup', release, { passive: true, capture: true });
    D.addEventListener('pointercancel', release, { passive: true, capture: true });
    W.addEventListener('scroll', release, { passive: true, capture: true });
    /* island open re-renders its body; settings rows open sub-pages → one cheap pass on click */
    D.addEventListener('click', function (e) { var t = e.target; if (t && t.closest && t.closest('#mz118Settings,#mz118Sub,#mz2130island,.mz73-tabs')) { setTimeout(soon, 40); setTimeout(function () { observe(); soon(); }, 320); } }, { passive: true, capture: true });
    /* late layers (native-injected) may rebuild #view or wrap setTheme after us → re-apply twice, then stop */
    setTimeout(function () { observe(); soon(); }, 800);
    setTimeout(function () { observe(); soon(); }, 3000);
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest && e.target.closest('.mz2125-so,.mz2115-theme'); if (!t) return;
      var sib = t.parentNode ? t.parentNode.querySelectorAll('.mz155-pick') : []; for (var i = 0; i < sib.length; i++) sib[i].classList.remove('mz155-pick');
      t.classList.add('mz155-pick'); setTimeout(function () { t.classList.remove('mz155-pick'); }, 1400);
    }, true);
    W.__mz2155 = { pass: soon, cutout: cutout, vt: vtRun };
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
