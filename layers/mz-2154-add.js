
/* ===================================================================================
   Mizan layer 2154 — v133 review & fix pass (appended after mz-2153 → mz-2154.js).
   1) Island in LIGHT mode: real light glass panel (was a dark slab with dark labels).
   2) Island selected tab: transparent face so the accent ink shows, white bold label (all themes).
   3) Product page: design back pill + a compact floating back/title bar once the pill scrolls away
      (IntersectionObserver, transform/opacity only); stat tiles lose the stray v130 accent bar.
   4) Scan page: camera viewport stays dark in light mode, accent corner brackets like the design.
   5) Thermal: no infinite CSS animation may run off-screen or while the app is backgrounded.
   =================================================================================== */
(function () {
  'use strict';
  if (window.__mz2154) return;
  window.__mz2154 = 1;
  var W = window, D = document, H = D.documentElement;

  var I = 'html:not(#q#q#q) body #mz2130island#mz2130island';
  /* light: 6+ ids so it beats the 2153 dark-shell rules (5 ids, !important) */
  var L = ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q) body #mz2130island#mz2130island';
  var LV = ':is(html[data-mzlight="1"],html[data-theme=light])[data-brand=lavender]:not(#q#q#q#q) body #mz2130island#mz2130island';
  var V = 'html:not(#q#q#q#q#q) body #view#view';

  var tint = { watch: '214,52,74', share: '196,124,0', search: '18,118,204', saved: '112,72,220' };
  var css = [
    /* ---------- 2) selected tab: ink shows through, white label (every theme) */
    'html:not(#q#q#q#q#q) body #mz2130island#mz2130island .mz31-tab[aria-selected=true]{background:transparent!important;background-image:none!important;border-color:transparent!important;box-shadow:none!important;font-weight:800!important}',
    'html:not(#q#q#q#q#q) body #mz2130island#mz2130island .mz31-tab[aria-selected=true],html:not(#q#q#q#q#q) body #mz2130island#mz2130island .mz31-tab[aria-selected=true] *{color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 2px rgba(0,0,0,.28)!important}',
    I + ' .mz31-ink{box-shadow:0 6px 16px -8px var(--m2-glow,rgba(124,92,255,.7)),inset 0 1px 0 rgba(255,255,255,.35)!important}',

    /* ---------- 1) light glass island */
    L + '{--g53-isl:#f3fbf8;--i54-ink:#0f1f1a;--i54-mut:#56706a;--i54-acc:#0c9a5e;--i54-tab:rgba(255,255,255,.72)}',
    LV + '{--g53-isl:#f7f4ff;--i54-ink:#1d1236;--i54-mut:#6a5f86;--i54-acc:#6d3fe0}',
    L + ' .mz31-shell{background-color:var(--g53-isl)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.95),rgba(255,255,255,.55) 45%,rgba(255,255,255,.35))!important;border:1px solid rgba(255,255,255,.95)!important;border-bottom-color:rgba(20,10,60,.10)!important;box-shadow:0 22px 44px -22px rgba(40,28,90,.38),0 2px 6px rgba(40,28,90,.06),inset 0 1px 0 #fff,inset 0 -1px 0 rgba(20,10,60,.05)!important}',
    L + ' .mz31-tabs{background:rgba(20,10,60,.045)!important;border:1px solid rgba(20,10,60,.06)!important;box-shadow:inset 0 1px 2px rgba(20,10,60,.06)!important}',
    L + ' .mz31-tab:not([aria-selected=true]){background:var(--i54-tab)!important;background-image:none!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:0 1px 2px rgba(20,10,60,.06)!important;color:var(--i54-ink)!important;-webkit-text-fill-color:var(--i54-ink)!important}',
    L + ' :is(.mz31-act,.mz31-pr,.mz31-st,.mz31-card,.mz31-upd,.mz31-pr-empty,.mz31-mini){background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.66))!important;border:1px solid rgba(255,255,255,.95)!important;border-bottom-color:rgba(20,10,60,.08)!important;box-shadow:0 8px 18px -14px rgba(40,28,90,.35),inset 0 1px 0 #fff!important;color:var(--i54-ink)!important}',
    L + ' .mz31-note{background:linear-gradient(135deg,rgba(124,92,255,.10),rgba(124,92,255,.04))!important;border:1px solid rgba(124,92,255,.16)!important;color:var(--i54-ink)!important}',
    L + ' .mz31-panel :is(b,strong,.mz31-act span),' + L + ' :is(.mz31-tx,.mz-lab){color:var(--i54-ink)!important;-webkit-text-fill-color:var(--i54-ink)!important}',
    L + ' .mz31-panel :is(small,.mz31-stat span,.mz31-lb,.mz31-count){color:var(--i54-mut)!important;-webkit-text-fill-color:var(--i54-mut)!important}',
    L + ' .mz31-count b{color:var(--i54-acc)!important;-webkit-text-fill-color:var(--i54-acc)!important}',
    L + ' .mz31-net{background:rgba(12,154,94,.12)!important;border-color:rgba(12,154,94,.22)!important}',
    L + ' .mz31-net b{color:#08794a!important;-webkit-text-fill-color:#08794a!important}',
    L + ' .mz31-net i{background:#10b26b!important}',
    L + ' .mz31-x{background:rgba(255,255,255,.85)!important;background-image:none!important;border:1px solid rgba(20,10,60,.10)!important;color:var(--i54-ink)!important;-webkit-text-fill-color:var(--i54-ink)!important}',
    L + ' .mz31-dots i:not(.on){background:rgba(20,10,60,.18)!important}',
    L + ' .mz31-orb{background:radial-gradient(circle at 32% 28%,#fff,rgba(255,255,255,.7) 40%,var(--m2-acc,#a78bfa) 140%)!important;box-shadow:0 10px 22px -12px var(--m2-glow,rgba(124,92,255,.6)),inset 0 1px 0 #fff!important}',
    L + ' .mz31-orb svg{color:var(--i54-acc)!important;stroke:var(--i54-acc)!important}',
    L + ' .mz31-bar{background:rgba(20,10,60,.08)!important}',
    L + ' .mz31-tag{background:rgba(20,10,60,.05)!important;color:var(--i54-ink)!important}',
    L + ' .mz31-act svg{background:rgba(124,92,255,.10)!important}',
    L + ' .mz31-pr-go{color:#fff!important;-webkit-text-fill-color:#fff!important;background:var(--m2-grad)!important}',
    /* stat tiles: tinted frost on white, numbers in a darker shade of their hue so they read on light */
    Object.keys(tint).map(function (k) {
      var c = tint[k];
      return L + ' .mz31-stat[data-k=' + k + ']{background:radial-gradient(120% 90% at 90% 0%,rgba(' + c + ',.16),rgba(' + c + ',.04) 62%),linear-gradient(180deg,rgba(255,255,255,.95),rgba(255,255,255,.7))!important;border:1px solid rgba(' + c + ',.22)!important;border-top-color:rgba(' + c + ',.34)!important;box-shadow:0 8px 18px -14px rgba(' + c + ',.55),inset 0 1px 0 #fff!important}' +
        L + ' .mz31-stat[data-k=' + k + '] b{color:rgb(' + c + ')!important;-webkit-text-fill-color:rgb(' + c + ')!important}' +
        L + ' .mz31-stat[data-k=' + k + ']::after{background:rgb(' + c + ')!important}';
    }).join('\n'),


    /* ---------- closed capsule = rounded glass pill like the design (was a square slab) */
    'html:not(#q#q#q#q#q) body #mz2130island#mz2130island[data-open="0"] .mz31-head{border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),var(--g53-isl,#110b22)!important;border:1px solid rgba(255,255,255,.12)!important;border-top-color:rgba(255,255,255,.22)!important;box-shadow:0 10px 24px -16px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.08)!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body #mz2130island#mz2130island[data-open="0"] .mz31-head{background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(255,255,255,.78))!important;border:1px solid rgba(255,255,255,.95)!important;border-bottom-color:rgba(20,10,60,.10)!important;box-shadow:0 10px 22px -16px rgba(40,28,90,.45),inset 0 1px 0 #fff!important}',
    /* ---------- active header chip (المتاجر on #/stores) = accent fill + white label, like the design */
    'html:not(#q#q#q#q#q) body header.hdr #mz72Stores.on,html:not(#q#q#q#q#q) body header.hdr #mz72Stores[aria-current=page]{background:var(--m2-grad,linear-gradient(135deg,#7c5cff,#a673f2))!important;background-color:var(--m2-acc1,#7c5cff)!important;border-color:rgba(255,255,255,.28)!important;box-shadow:0 8px 18px -10px var(--m2-glow,rgba(124,92,255,.7)),inset 0 1px 0 rgba(255,255,255,.35)!important}',
    'html:not(#q#q#q#q#q) body header.hdr #mz72Stores.on *,html:not(#q#q#q#q#q) body header.hdr #mz72Stores.on{color:#fff!important;-webkit-text-fill-color:#fff!important;stroke-color:#fff}',


    /* ---------- light sheets: close button + title had the dark-mode styling in emerald light */
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body .aihead .xbtn{background:linear-gradient(180deg,#fff,rgba(255,255,255,.82))!important;border:1px solid rgba(20,10,60,.10)!important;box-shadow:0 6px 14px -10px rgba(40,28,90,.45),inset 0 1px 0 #fff!important;color:#24343a!important;-webkit-text-fill-color:#24343a!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light])[data-brand=emerald]:not(#q#q#q#q#q) body .aihead :is(h3,h2){color:#0f1f1a!important;-webkit-text-fill-color:#0f1f1a!important;opacity:1!important}',
    /* ---------- light dock: a little more frost so the label reads over busy content */
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body #mzDock#mzDock{--g53-clear:rgba(255,255,255,.62)}',


    /* ---------- history: «تسجيل الدخول» was clipped */
    V + ' .gbtn{white-space:nowrap!important;flex:none!important;min-width:max-content!important;padding-inline:14px!important;overflow:visible!important}',
    /* ---------- scan (light): torch chip sits on the dark viewfinder → dark glass + white label */
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q) body #view#view .camwrap .torchbtn{background:rgba(20,16,36,.55)!important;background-image:none!important;border:1px solid rgba(255,255,255,.22)!important;color:#fff!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q) body #view#view .camwrap .torchbtn *{color:#fff!important;-webkit-text-fill-color:#fff!important;stroke:currentColor}',


    /* ---------- hero dots: margin was transitioned (a layout every frame for .45 s per slide) → transform/colour only */
    'html:not(#q#q#q#q#q#q) body #view#view .mz153-hero .mz153-dots i{transition:transform .45s cubic-bezier(.22,1,.36,1),background-color .3s ease!important}',


    /* ---------- product (light): the cheapest-store row («.sr.top») kept dark-mode white text on a white card */
    ':is(html[data-mzlight="1"],html[data-theme=light]){--i54-pink:#1d1236;--i54-pmut:#6a5f86}',
    ':is(html[data-mzlight="1"],html[data-theme=light])[data-brand=emerald]{--i54-pink:#0f1f1a;--i54-pmut:#56706a}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body #view#view .sr.top{border-color:color-mix(in srgb,var(--m2-acc1,#7c5cff) 35%,transparent)!important;box-shadow:0 10px 24px -18px var(--m2-glow,rgba(124,92,255,.6)),inset 0 1px 0 #fff!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body #view#view .sr.top :is(.rank,.t,.t>b,.p>svg){color:var(--i54-pink)!important;-webkit-text-fill-color:var(--i54-pink)!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body #view#view .sr.top .t small{color:var(--i54-pmut)!important;-webkit-text-fill-color:var(--i54-pmut)!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body #view#view .sr.top .mz2130-diff{color:var(--m2-acc1,#6d3fe0)!important;-webkit-text-fill-color:var(--m2-acc1,#6d3fe0)!important;background:color-mix(in srgb,var(--m2-acc1,#7c5cff) 10%,#fff)!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q#q) body #view#view .sr.top .p svg{color:#0e9f62!important;-webkit-text-fill-color:#0e9f62!important;opacity:1!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q#q) body #view#view .sr.top .p svg :is(path,circle,rect){fill:#0e9f62!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q#q) body #view#view .sr.top :is(a,button):not(.ch){color:var(--i54-pink)!important;-webkit-text-fill-color:var(--i54-pink)!important;background:rgba(255,255,255,.85)!important;border:1px solid rgba(20,10,60,.12)!important;opacity:1!important}',
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q#q) body #view#view .sr.top .mzbar{background:rgba(20,10,60,.08)!important}',

    /* ---------- 3) product page */
    V + ' .sum3 > *::after,' + V + ' .mz2119-sum3 > *::after{display:none!important}',
    V + ' > .back{display:inline-flex!important;align-items:center;gap:8px;visibility:visible!important;opacity:1!important}',
    '#mz154pbar{position:fixed;z-index:60;top:var(--mz154-top,196px);right:14px;left:14px;height:46px;display:flex;align-items:center;gap:10px;padding:0 6px 0 14px;border-radius:999px;' +
      'background:linear-gradient(180deg,rgba(40,30,80,.92),rgba(24,18,50,.92));border:1px solid rgba(255,255,255,.14);border-top-color:rgba(255,255,255,.26);box-shadow:0 14px 30px -16px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.12);' +
      'color:#fff;font:700 14px/1.2 "Thmanyah Sans",system-ui,sans-serif;direction:rtl;transform:translate3d(0,-14px,0);opacity:0;pointer-events:none;transition:transform .26s cubic-bezier(.2,.9,.3,1.2),opacity .2s ease}',
    'html[data-brand=emerald] #mz154pbar{background:linear-gradient(180deg,rgba(12,44,36,.93),rgba(6,24,20,.93))}',
    ':is(html[data-mzlight="1"],html[data-theme=light]) #mz154pbar{background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(255,255,255,.86));border-color:rgba(255,255,255,.95);border-bottom-color:rgba(20,10,60,.10);color:#1d1236;box-shadow:0 14px 30px -18px rgba(40,28,90,.45),inset 0 1px 0 #fff}',
    '#mz154pbar.on{transform:none;opacity:1;pointer-events:auto}',
    '#mz154pbar .b{flex:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:999px;border:0;background:var(--m2-grad,linear-gradient(135deg,#7c5cff,#a673f2));color:#fff;font:800 13px "Thmanyah Sans",system-ui,sans-serif}',
    '#mz154pbar .b svg{width:16px;height:16px}',
    '#mz154pbar .t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}',

    /* ---------- 4) scan: camera stays dark like a viewfinder; design corner brackets */
    ':is(html[data-mzlight="1"],html[data-theme=light]):not(#q#q#q#q) body #view#view .camwrap{background:#0b0a14!important;background-image:radial-gradient(120% 80% at 50% 0%,#232036,#0b0a14)!important;border-color:rgba(20,10,60,.12)!important}',
    V + ' .camwrap .frames{border:0!important;background:' +
      'linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) top 14% right 12%/34px 3px,linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) top 14% right 12%/3px 34px,' +
      'linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) top 14% left 12%/34px 3px,linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) top 14% left 12%/3px 34px,' +
      'linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) bottom 14% right 12%/34px 3px,linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) bottom 14% right 12%/3px 34px,' +
      'linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) bottom 14% left 12%/34px 3px,linear-gradient(var(--m2-acc,#a78bfa),var(--m2-acc,#a78bfa)) bottom 14% left 12%/3px 34px!important;background-repeat:no-repeat!important;filter:drop-shadow(0 0 6px var(--m2-glow,rgba(167,139,250,.6)))}',
    V + ' .camwrap .frames *{display:none!important}',
    V + ' .camwrap .scanline{background:linear-gradient(90deg,transparent,var(--m2-acc,#c4b5fd),transparent)!important;box-shadow:0 0 14px 2px var(--m2-glow,rgba(167,139,250,.6))!important;left:12%!important;right:12%!important}',

    'html.mz154-rest body #view .mz153-hero *{animation-play-state:paused!important}',
    /* ---------- 5) thermal: background = everything paused */
    'html.mz154-bg *,html.mz154-bg *::before,html.mz154-bg *::after{animation-play-state:paused!important}'
  ].join('\n');

  function addCss() {
    var s = D.getElementById('mz2154-css');
    if (!s) { s = D.createElement('style'); s.id = 'mz2154-css'; s.textContent = css; }
    if (!s.parentNode) (D.head || H).appendChild(s);
  }

  /* ------------------------------------------------ product floating back bar */
  var bar, io, watched;
  function isProduct() { return /^#\/p\//.test(location.hash || ''); }
  function ensureBar() {
    if (bar) return bar;
    bar = D.createElement('div'); bar.id = 'mz154pbar'; bar.setAttribute('role', 'navigation');
    bar.innerHTML = '<button class="b" type="button" aria-label="رجوع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span>رجوع</span></button><span class="t"></span>';
    bar.querySelector('.b').addEventListener('click', function () {
      var b = D.querySelector('#view > .back'); if (b) b.click(); else history.back();
    });
    D.body.appendChild(bar); return bar;
  }
  function setTop() {
    var h = D.querySelector('header.hdr'); if (!h) return;
    var r = h.getBoundingClientRect(); H.style.setProperty('--mz154-top', Math.round(r.bottom + 8) + 'px');
  }
  function hookProduct() {
    if (!isProduct()) { if (bar) bar.classList.remove('on'); if (io && watched) { io.unobserve(watched); watched = null; } return; }
    var back = D.querySelector('#view > .back'); var sc = D.getElementById('scroll');
    if (!back || !sc || back === watched) return;
    ensureBar(); setTop();
    var tt = D.querySelector('#view .ph h1,#view .ph h2,#view .ph .t,#view .ph [class*=name]');
    bar.querySelector('.t').textContent = tt ? tt.textContent.trim() : '';
    if (en()) { bar.querySelector('.b span').textContent = 'Back'; bar.style.direction = 'ltr'; } else { bar.querySelector('.b span').textContent = 'رجوع'; bar.style.direction = 'rtl'; }
    if (io && watched) io.unobserve(watched);
    if (!io || io.root !== sc) {
      if (io) io.disconnect();
      io = new IntersectionObserver(function (es) {
        var e = es[es.length - 1]; if (!bar) return;
        bar.classList.toggle('on', isProduct() && !e.isIntersecting && e.boundingClientRect.top < (e.rootBounds ? e.rootBounds.top : 200));
      }, { root: sc, threshold: 0 });
    }
    watched = back; io.observe(back);
  }
  function en() { try { return String(H.lang || 'ar').toLowerCase().indexOf('en') === 0; } catch (e) { return false; } }

  /* ------------------------------------------------ background: pause everything */
  function vis() { H.classList.toggle('mz154-bg', !!D.hidden); }


  /* ------------------------------------------------ banner rest: after 90 s with no touch/scroll/key the
     home banner stops (no slide timer, no Ken-Burns) until the next interaction — the phone lying on the
     home screen no longer animates forever. */
  var REST = 90000, restT = 0;
  function wake() {
    if (H.classList.contains('mz154-rest')) {
      H.classList.remove('mz154-rest');
      try { var ss = D.querySelectorAll('#view .mz153-hero .mz153-s'), k = 0; for (var i = 0; i < ss.length; i++) if (ss[i].classList.contains('on')) k = i; if (W.__mz2153 && W.__mz2153.show) W.__mz2153.show(k); } catch (e) {}
    }
    clearTimeout(restT); restT = setTimeout(function () { H.classList.add('mz154-rest'); try { var ss = D.querySelectorAll('#view .mz153-hero .mz153-s'), k = 0; for (var i = 0; i < ss.length; i++) if (ss[i].classList.contains('on')) k = i; if (W.__mz2153 && W.__mz2153.show) W.__mz2153.show(k); } catch (e) {} }, REST);
  }
  ['touchstart', 'pointerdown', 'keydown', 'wheel'].forEach(function (ev) { W.addEventListener(ev, wake, { passive: true, capture: true }); });
  W.addEventListener('hashchange', wake);
  D.addEventListener('visibilitychange', function () { if (!D.hidden) wake(); });
  wake();

  var pend = 0;
  function soon() { if (pend) return; pend = setTimeout(function () { pend = 0; addCss(); hookProduct(); }, 120); }
  function boot() {
    addCss(); vis(); hookProduct();
    W.addEventListener('hashchange', soon);
    D.addEventListener('visibilitychange', vis);
    W.addEventListener('resize', function () { if (bar && isProduct()) setTop(); });
    var view = D.getElementById('view');
    if (view && W.MutationObserver) new MutationObserver(function () { if (isProduct()) soon(); }).observe(view, { childList: true });
    setTimeout(addCss, 1500); setTimeout(addCss, 4000);
  }
  W.__mz2154api = { hook: hookProduct, css: addCss };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot, { once: true }); else setTimeout(boot, 0);
})();
