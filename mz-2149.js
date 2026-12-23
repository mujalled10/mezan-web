/* Mizan layer 2149 — بانر المنتجات المتحرك في الرئيسية + شريط سفلي جديد + إصلاحات.
   ملف مستقل: يحقن تنسيقه بنفسه، ويُحمَّل آخر شيء بعد بقية الطبقات.
   - الشريط السفلي: 4 تبويبات (الرئيسية، الأقسام، العروض، السجل) وزر مسح دائري في المنتصف.
     الإعدادات موجودة في القائمة الجانبية (☰ ← المظهر والإعدادات).
   - البانر: مطابق للتصميم — 4 شرائح بصور hero/hero-1..4.webp، تسحب باليد أو تتبدّل كل 5 ثوانٍ.
*/
(function () {
  'use strict';
  if (window.__mz2149) return;
  window.__mz2149 = 1;
  var D = document, H = D.documentElement;

  /* ------------------------------------------------------------ CSS */
  var css = [
    '@font-face{font-family:"MzNotoAr";src:url("fonts/noto-sans-arabic.woff2") format("woff2");font-weight:100 900;font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC}',
    /* ألوان حسب الثيم */
    ':root{--z9-acc:#12B76A;--z9-acc2:#0A8F52;--z9-soft:rgba(18,183,106,.14);--z9-bar:rgba(255,255,255,.94);--z9-bar-b:rgba(12,42,28,.08);--z9-mut:#7A8A82;--z9-h1:#0b3d2a;--z9-h2:#04170f;--z9-glow:rgba(77,255,142,.35)}',
    'html:not([data-mzlight="1"]){--z9-bar:rgba(14,22,19,.94);--z9-bar-b:rgba(255,255,255,.09);--z9-mut:#8D978F}',
    'html[data-brand=lavender]{--z9-acc:#8B5CF6;--z9-acc2:#6D3FE0;--z9-soft:rgba(139,92,246,.16);--z9-h1:#2b1a52;--z9-h2:#100821;--z9-glow:rgba(167,139,250,.45)}',
    'html[data-brand=lavender]:not([data-mzlight="1"]){--z9-bar:rgba(20,15,34,.94)}',

    /* ===== الشريط السفلي ===== */
    'html body nav.nav:has(>#nav#nav#nav) .mz7-floor,html body nav.nav:has(>#nav#nav#nav) .mz7-beam,html body nav.nav:has(>#nav#nav#nav) .mz122-lens,html body nav.nav:has(>#nav#nav#nav) .mz7-pill,html body nav.nav:has(>#nav#nav#nav) .mz111-line,html body nav.nav:has(>#nav#nav#nav) .mz111-bubble,html body nav.nav:has(>#nav#nav#nav) .mzNavInd,html body nav.nav:has(>#nav#nav#nav) a.mz107-cam,html body nav.nav:has(>#nav#nav#nav) a.sc,html body nav.nav:has(>#nav#nav#nav) a.ni[href="#/settings"]{display:none!important}',
    'html body nav.nav:has(>#nav#nav#nav){position:fixed!important;left:12px!important;right:12px!important;bottom:calc(10px + env(safe-area-inset-bottom,0px))!important;top:auto!important;width:auto!important;height:68px!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important}',
    'html body nav.nav:has(>#nav#nav#nav) #nav.navin{position:relative!important;inset:auto!important;z-index:1!important;display:grid!important;grid-template-columns:1fr 1fr 84px 1fr 1fr!important;align-items:center!important;direction:rtl!important;width:100%!important;height:68px!important;margin:0!important;padding:0 6px!important;border-radius:26px!important;background:var(--z9-bar)!important;-webkit-backdrop-filter:blur(26px) saturate(1.7)!important;backdrop-filter:blur(26px) saturate(1.7)!important;border:1px solid var(--z9-bar-b)!important;box-shadow:0 14px 34px -14px rgba(0,0,0,.45),0 2px 6px rgba(0,0,0,.06),inset 0 1px 0 rgba(255,255,255,.08)!important;overflow:visible!important;transform:none!important}',
    'html body nav.nav:has(>#nav#nav#nav) #nav.navin::before,html body nav.nav:has(>#nav#nav#nav) #nav.navin::after{display:none!important}',
    'html body nav.nav:has(>#nav#nav#nav) .mz111-pill{display:contents!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni{position:relative!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;width:auto!important;min-width:0!important;height:60px!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;transform:none!important;color:var(--z9-mut)!important;-webkit-tap-highlight-color:transparent;text-decoration:none!important;opacity:1!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni[href="#/"]{grid-column:1!important;grid-row:1!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni[href="#/cats"]{grid-column:2!important;grid-row:1!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni[href="#/offers"]{grid-column:4!important;grid-row:1!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni[href="#/history"]{grid-column:5!important;grid-row:1!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni .pl{position:relative!important;display:grid!important;place-items:center!important;width:52px!important;height:30px!important;margin:0!important;padding:0!important;border-radius:15px!important;background:transparent!important;box-shadow:none!important;transform:none!important;transition:background .25s ease,transform .25s cubic-bezier(.3,1.4,.5,1)!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni svg{width:22px!important;height:22px!important;color:currentColor!important;stroke:currentColor!important;filter:none!important;transform:none!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni span{display:block!important;font:600 11px/1.1 "Thmanyah Sans",system-ui,sans-serif!important;letter-spacing:0!important;color:currentColor!important;-webkit-text-fill-color:currentColor!important;white-space:nowrap!important;opacity:1!important;transform:none!important;position:static!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni.on,html body nav.nav:has(>#nav#nav#nav) a.ni[aria-current=page]{color:var(--z9-acc)!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni.on .pl,html body nav.nav:has(>#nav#nav#nav) a.ni[aria-current=page] .pl{background:var(--z9-soft)!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni.on span,html body nav.nav:has(>#nav#nav#nav) a.ni[aria-current=page] span{font-weight:800!important}',
    'html body nav.nav:has(>#nav#nav#nav) a.ni:active .pl{transform:scale(.9)!important}',
    /* زر المسح الدائري */
    'html body nav.nav:has(>#nav#nav#nav) #mz149Scan{position:absolute;left:50%;top:-20px;width:64px;height:64px;margin-left:-32px;border-radius:50%;display:grid;place-items:center;border:0;padding:0;cursor:pointer;color:#fff;background:linear-gradient(160deg,var(--z9-acc),var(--z9-acc2));box-shadow:0 0 0 6px var(--z9-bar),0 10px 24px -6px var(--z9-glow),inset 0 1px 0 rgba(255,255,255,.35);z-index:5;pointer-events:auto!important;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.3,1.4,.5,1)}',
    'html body nav.nav:has(>#nav#nav#nav) #mz149Scan:active{transform:scale(.92)}',
    'html body nav.nav:has(>#nav#nav#nav) #mz149Scan svg{width:28px;height:28px}',
    'html body nav.nav:has(>#nav#nav#nav) #mz149Scan em{position:absolute;bottom:-21px;left:50%;transform:translateX(-50%);font:700 11px/1 "Thmanyah Sans",system-ui,sans-serif;font-style:normal;color:var(--z9-mut);white-space:nowrap}',
    'html body #scroll{padding-bottom:calc(112px + env(safe-area-inset-bottom,0px))!important;scroll-padding-bottom:112px}',

    /* ===== البانر (مطابق للتصميم) ===== */
    'html body #view#view#view > .mz149-hero{position:relative!important;display:block!important;grid-column:1/-1!important;width:100vw!important;max-width:none!important;height:auto!important;aspect-ratio:946/680!important;container-type:inline-size!important;margin:0 calc(50% - 50vw) 2vw!important;padding:0!important;border:0!important;border-radius:0!important;background:var(--z9-hbg)!important;box-shadow:none!important;overflow:hidden!important;direction:rtl!important;isolation:isolate!important}',
    'html body #view#view#view .mz149-track{display:flex!important;height:100%!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;scrollbar-width:none!important;overscroll-behavior-x:contain!important;-webkit-overflow-scrolling:touch}',
    'html body #view#view#view .mz149-track::-webkit-scrollbar{display:none!important}',
    'html body #view#view#view .mz149-slide{position:relative!important;flex:0 0 100%!important;height:100%!important;margin:0!important;padding:0!important;scroll-snap-align:center!important;scroll-snap-stop:always!important;background-color:var(--z9-hbg)!important;background-size:100% 100%!important;background-position:left top!important;background-repeat:no-repeat!important;cursor:pointer!important;box-sizing:border-box!important}',
    'html body #view#view#view .mz149-h{position:absolute!important;right:4.4cqw!important;top:17.73cqw!important;left:auto!important;margin:0!important;padding:0!important;text-align:right!important;font-family:"MzNotoAr","Thmanyah Sans",sans-serif!important;font-weight:650!important;font-size:6.04cqw!important;line-height:9.95cqw!important;letter-spacing:0!important;word-spacing:0!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:none!important;white-space:nowrap!important}',
    'html body #view#view#view .mz149-btn{position:absolute!important;right:4.2cqw!important;top:42.8cqw!important;left:auto!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:3cqw!important;width:32cqw!important;height:9.75cqw!important;margin:0!important;padding:0!important;border:0!important;border-radius:5cqw!important;background:var(--z9-hbtn)!important;box-shadow:none!important;color:var(--z9-hink)!important;-webkit-text-fill-color:var(--z9-hink)!important;font-family:"MzNotoAr","Thmanyah Sans",sans-serif!important;font-weight:600!important;font-size:3.9cqw!important;line-height:1!important;letter-spacing:0!important;word-spacing:0!important;text-decoration:none!important;white-space:nowrap!important;direction:rtl!important}',
    'html body #view#view#view .mz149-btn span{font-family:"MzNotoAr","Thmanyah Sans",sans-serif!important;font-weight:650!important;font-size:3.05cqw!important;line-height:1!important;letter-spacing:0!important;word-spacing:0!important;color:var(--z9-hink)!important;-webkit-text-fill-color:var(--z9-hink)!important;margin:0!important;padding:0!important}',
    'html body #view#view#view .mz149-btn svg{width:2.2cqw!important;height:2.2cqw!important;flex:none!important;color:var(--z9-hink)!important;stroke:var(--z9-hink)!important}',
    'html body #view#view#view .mz149-dots{position:absolute!important;left:0!important;right:0!important;top:64.9cqw!important;bottom:auto!important;display:flex!important;justify-content:center!important;align-items:center!important;gap:1.5cqw!important;direction:ltr!important;z-index:3!important;pointer-events:none!important}',
    'html body #view#view#view .mz149-dots i{display:block!important;width:1.8cqw!important;height:1.8cqw!important;border-radius:1cqw!important;background:rgba(255,255,255,.45)!important;transition:width .3s ease,background .3s ease!important}',
    'html body #view#view#view .mz149-dots i.on{width:5.5cqw!important;height:1.7cqw!important;background:var(--z9-hdot)!important}',
    ':root{--z9-hbtn:#3DDC84;--z9-hink:#04170f;--z9-hdot:linear-gradient(90deg,#4DFF8E,#2BD47D);--z9-hbg:#04130f}',
    'html[data-brand=lavender]{--z9-hbtn:#A673F2;--z9-hink:#120a24;--z9-hdot:linear-gradient(90deg,#B57EF2,#C892F4);--z9-hbg:#0a0916}',
    /* الوضع الليلي: البانر بعرض الشاشة كامل مثل التصميم، ويذوب أعلاه وأسفله في خلفية الصفحة */
    '@media (max-width:759px){html:not([data-mzlight="1"]) body #view#view#view > .mz149-hero{-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 6%,#000 93%,transparent 100%)!important;mask-image:linear-gradient(180deg,transparent 0,#000 6%,#000 93%,transparent 100%)!important;margin-top:-6px!important}}',
    'html body #view#view#view .mz149-btn{transition:transform .18s cubic-bezier(.3,1.4,.5,1),filter .18s ease!important}',
    'html body #view#view#view .mz149-btn:active{transform:scale(.95)!important;filter:brightness(.95)!important}',
    /* الوضع الفاتح: نفس البانر بس كبطاقة بحواف دائرية مثل بقية البطاقات */
    '@media (max-width:759px){html[data-mzlight="1"] body #view#view#view > .mz149-hero{width:auto!important;margin:0 0 16px!important;border-radius:26px!important;box-shadow:0 18px 36px -22px rgba(0,0,0,.55)!important}}',
    '@media (min-width:760px){html body #view#view#view > .mz149-hero{width:auto!important;height:clamp(300px,40vw,520px)!important;margin:0 0 18px!important;border-radius:28px!important;-webkit-mask-image:none!important;mask-image:none!important}html body #view#view#view .mz149-slide{background-size:auto 100%!important}html body #view#view#view .mz149-h{right:48px!important;top:22%!important;font-size:44px!important;line-height:58px!important}html body #view#view#view .mz149-btn{right:48px!important;top:62%!important;width:200px!important;height:56px!important;border-radius:28px!important;font-size:19px!important;gap:14px!important}html body #view#view#view .mz149-btn svg{width:18px!important;height:18px!important}html body #view#view#view .mz149-dots{top:auto!important;bottom:22px!important;gap:8px!important}html body #view#view#view .mz149-dots i{width:9px!important;height:9px!important}html body #view#view#view .mz149-dots i.on{width:28px!important;height:9px!important}}',
    '@media (min-width:760px){html body nav.nav:has(>#nav#nav#nav){left:50%!important;right:auto!important;width:480px!important;margin-left:-240px!important}}',

    /* ===== إصلاحات صغيرة ===== */
    /* النص العربي كان بخط Geist Mono فيطلع متقطّع */
    'html body #demoStrip#demoStrip#demoStrip .mz-strip-s{font-family:"Thmanyah Sans",system-ui,sans-serif!important;font-variant-numeric:tabular-nums;letter-spacing:0!important}',
    /* تلميح السحب كان أحمر كأنه خطأ */
    'html body #demoStrip#demoStrip#demoStrip .mz-strip-pull{color:var(--z9-acc)!important;-webkit-text-fill-color:var(--z9-acc)!important;border-color:var(--z9-soft)!important;background:var(--z9-soft)!important}',
    /* نص البحث المقصوص */
    'html body #q{text-overflow:ellipsis!important}'
  ].join('\n');

  function addCss() {
    if (D.getElementById('mz2149-css')) return;
    var s = D.createElement('style');
    s.id = 'mz2149-css';
    s.textContent = css;
    (D.head || H).appendChild(s);
  }

  /* ------------------------------------------------------------ helpers */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { n = Number(n) || 0; return (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function isEn() { try { return typeof LANG !== 'undefined' && LANG === 'en'; } catch (e) { return false; } }
  function byMap() { try { return typeof BY === 'object' && BY ? BY : null; } catch (e) { return null; } }
  function catalogSize() { var b = byMap(); if (!b) return 0; var n = 0; for (var k in b) { n++; if (n > 2000) break; } return n; }
  function tap() { try { window.MizanHaptic && window.MizanHaptic.tap('light'); } catch (e) {} }

  var ICON_SCAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg>';
  var ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

  /* ------------------------------------------------------------ bottom bar */
  function ensureScan() {
    var nav = D.querySelector('nav.nav');
    if (!nav) return;
    if (nav.querySelector('#mz149Scan')) return;
    var b = D.createElement('button');
    b.id = 'mz149Scan';
    b.type = 'button';
    b.setAttribute('aria-label', isEn() ? 'Scan barcode' : 'مسح باركود');
    b.innerHTML = ICON_SCAN;
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); tap();
      if (location.hash === '#/scan') { try { if (typeof startScan === 'function') startScan(); } catch (x) {} }
      else location.hash = '#/scan';
    });
    nav.appendChild(b);
  }

  /* ------------------------------------------------------------ hero (مطابق للتصميم) */
  function heroBase() {
    var sc = D.querySelector('script[src*="mz-2149.js"]');
    if (sc) { var u = sc.getAttribute('src'); return u.slice(0, u.lastIndexOf('/') + 1); }
    return '';
  }
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var SLIDES = [
    { img: 'hero-1.webp', h: 'أقل سعر ..<br>في متناول يدك', en: 'Lowest price..<br>within reach', b: 'اكتشف العروض', ben: 'Explore deals', go: '#/offers' },
    { img: 'hero-2.webp', h: 'انتعش ..<br>بأوفر سعر', en: 'Refresh..<br>for less', b: 'قارن الأسعار', ben: 'Compare prices', go: '#/c/catalog-المشروبات-والعصائر' },
    { img: 'hero-3.webp', h: 'حليب طازج ..<br>بأقل سعر', en: 'Fresh milk..<br>lowest price', b: 'تسوّق الآن', ben: 'Shop now', go: '#/c/catalog-الألبان-والحليب' },
    { img: 'hero-4.webp', h: 'سناكاتك ..<br>بأسعار أقل', en: 'Your snacks..<br>for less', b: 'اكتشف العروض', ben: 'Explore deals', go: '#/c/catalog-الشيبس-والمقرمشات' }
  ];
  var timer = null, HERO_SIG = 'v3';
  function brandDir() { return H.getAttribute('data-brand') === 'lavender' ? 'lavender' : 'emerald'; }

  function heroHtml() {
    var en = isEn(), base = heroBase() + 'hero/' + brandDir() + '/';
    var slides = SLIDES.map(function (s, i) {
      return '<div class="mz149-slide" data-go="' + esc(s.go) + '" style="background-image:url(\'' + base + s.img + '\')" role="link" aria-label="' + esc((en ? s.en : s.h).replace(/<br>/g, ' ')) + '">' +
        '<h2 class="mz149-h">' + (en ? s.en : s.h) + '</h2>' +
        '<a class="mz149-btn" href="' + esc(s.go) + '"><span>' + (en ? s.ben : s.b) + '</span>' + CHEV + '</a>' +
        '</div>';
    }).join('');
    var dots = SLIDES.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('');
    return '<div class="mz149-track">' + slides + '</div><div class="mz149-dots">' + dots + '</div>';
  }

  function wire(hero) {
    var track = hero.querySelector('.mz149-track'); if (!track) return;
    var dots = hero.querySelectorAll('.mz149-dots i'), n = track.children.length, idx = 0, hold = 0;
    function cur() { var w = track.clientWidth || 1; return Math.max(0, Math.min(n - 1, Math.round(Math.abs(track.scrollLeft) / w))); }
    function mark(i) { idx = i; for (var d = 0; d < dots.length; d++) dots[d].className = d === i ? 'on' : ''; }
    function go(i) { var w = track.clientWidth; var rtl = getComputedStyle(track).direction === 'rtl'; track.scrollTo({ left: (rtl ? -1 : 1) * i * w, behavior: 'smooth' }); }
    track.addEventListener('scroll', function () { var c = cur(); if (c !== idx) mark(c); }, { passive: true });
    ['touchstart', 'pointerdown'].forEach(function (ev) { track.addEventListener(ev, function () { hold = Date.now(); }, { passive: true }); });
    track.addEventListener('click', function (e) {
      var s = e.target.closest('.mz149-slide'); if (!s) return;
      e.preventDefault(); tap();
      var g = s.getAttribute('data-go'); if (g) location.hash = g;
    });
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if (!D.body.contains(hero)) { clearInterval(timer); timer = null; return; }
      if (D.hidden || Date.now() - hold < 7000) return;
      go((idx + 1) % n);
    }, 5000);
  }

  function isHome() { var h = location.hash || '#/'; return h === '#/' || h === '#' || h === ''; }

  function ensureHero() {
    if (!isHome()) return;
    var view = D.getElementById('view'); if (!view) return;
    var sig = HERO_SIG + brandDir() + (isEn() ? 'en' : 'ar');
    var hero = view.querySelector(':scope > .mz149-hero');
    if (hero && hero.__sig === sig) { if (view.firstElementChild !== hero) view.insertBefore(hero, view.firstChild); return; }
    if (!hero) {
      hero = D.createElement('section');
      hero.className = 'mz149-hero';
      hero.setAttribute('aria-label', isEn() ? 'Featured deals' : 'عروض مميزة');
      view.insertBefore(hero, view.firstChild);
    }
    hero.innerHTML = heroHtml();
    hero.__sig = sig;
    wire(hero);
  }

  /* ------------------------------------------------------------ boot */
  var queued = false;
  function tick() { queued = false; try { ensureScan(); } catch (e) {} try { ensureHero(); } catch (e) {} }
  function queue() { if (queued) return; queued = true; (window.requestAnimationFrame || setTimeout)(tick); }

  function boot() {
    addCss();
    queue();
    try {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var t = muts[i].target;
          if (t && t.closest && t.closest('html body #view#view#view .mz149-hero')) continue;
          queue(); return;
        }
      }).observe(D.body, { childList: true, subtree: true });
    } catch (e) {}
    window.addEventListener('hashchange', queue);
    try { new MutationObserver(queue).observe(H, { attributes: true, attributeFilter: ['data-brand', 'data-mzlight', 'lang'] }); } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
