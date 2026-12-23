/* Mizan layer 2149 — بانر المنتجات المتحرك في الرئيسية + شريط سفلي جديد + إصلاحات.
   ملف مستقل: يحقن تنسيقه بنفسه، ويُحمَّل آخر شيء بعد بقية الطبقات.
   - الشريط السفلي: 4 تبويبات (الرئيسية، الأقسام، العروض، السجل) وزر مسح دائري في المنتصف.
     الإعدادات موجودة في القائمة الجانبية (☰ ← المظهر والإعدادات).
   - البانر: شريحة ترحيب + 3 منتجات بأكبر فرق سعر بين المتاجر، تتبدّل يوميًا.
*/
(function () {
  'use strict';
  if (window.__mz2149) return;
  window.__mz2149 = 1;
  var D = document, H = D.documentElement;

  /* ------------------------------------------------------------ CSS */
  var css = [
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

    /* ===== البانر ===== */
    'html body #view#view#view .mz149-hero{grid-column:1/-1!important;width:auto!important;position:relative!important;margin:2px 0 16px!important;border-radius:28px!important;overflow:hidden!important;direction:rtl!important;background:radial-gradient(120% 90% at 0% 100%,var(--z9-glow),transparent 60%),radial-gradient(90% 80% at 100% 0%,rgba(255,255,255,.10),transparent 55%),linear-gradient(150deg,var(--z9-h1),var(--z9-h2))!important;box-shadow:0 18px 40px -22px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.12)!important;isolation:isolate!important}',
    'html body #view#view#view .mz149-track{display:flex!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior-x:contain!important}',
    'html body #view#view#view .mz149-track::-webkit-scrollbar{display:none!important}',
    'html body #view#view#view .mz149-slide{position:relative!important;flex:0 0 100%!important;min-height:250px!important;scroll-snap-align:center!important;scroll-snap-stop:always!important;display:grid!important;grid-template-columns:1.15fr 1fr!important;align-items:center!important;gap:6px!important;padding:24px 22px 42px!important;box-sizing:border-box!important;color:#fff!important;cursor:pointer!important;text-align:right!important}',
    'html body #view#view#view .mz149-tx{position:relative!important;z-index:2!important;min-width:0!important}',
    'html body #view#view#view .mz149-badge{display:inline-flex!important;align-items:center!important;gap:5px!important;height:26px!important;padding:0 11px!important;border-radius:13px!important;background:rgba(255,255,255,.14)!important;border:1px solid rgba(255,255,255,.18)!important;font:700 12px/1 "Thmanyah Sans",system-ui,sans-serif!important;color:#fff!important;margin-bottom:12px!important}',
    'html body #view#view#view .mz149-badge.save{background:#FF5A5A!important;border-color:transparent!important}',
    'html body #view#view#view .mz149-h{margin:0 0 8px!important;font:800 25px/1.28 "Thmanyah Sans",system-ui,sans-serif!important;color:#fff!important;-webkit-text-fill-color:#fff!important;letter-spacing:0!important}',
    'html body #view#view#view .mz149-h.sm{font-size:17px!important;line-height:1.4!important;display:-webkit-box!important;-webkit-line-clamp:3!important;-webkit-box-orient:vertical!important;overflow:hidden!important}',
    'html body #view#view#view .mz149-p{margin:0 0 14px!important;font:500 13px/1.5 "Thmanyah Sans",system-ui,sans-serif!important;color:rgba(255,255,255,.78)!important;-webkit-text-fill-color:rgba(255,255,255,.78)!important}',
    'html body #view#view#view .mz149-pr{display:flex!important;align-items:baseline!important;gap:8px!important;margin:0 0 14px!important;font-family:"Thmanyah Sans",system-ui,sans-serif!important}',
    'html body #view#view#view .mz149-pr b{font-size:26px!important;font-weight:900!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-variant-numeric:tabular-nums!important}',
    'html body #view#view#view .mz149-pr small{font-size:12px!important;font-weight:700!important;color:rgba(255,255,255,.75)!important;-webkit-text-fill-color:rgba(255,255,255,.75)!important}',
    'html body #view#view#view .mz149-pr s{font-size:13px!important;color:rgba(255,255,255,.5)!important;-webkit-text-fill-color:rgba(255,255,255,.5)!important}',
    'html body #view#view#view .mz149-btn{display:inline-flex!important;align-items:center!important;gap:8px!important;height:42px!important;padding:0 18px!important;border-radius:21px!important;background:linear-gradient(160deg,var(--z9-acc),var(--z9-acc2))!important;color:#fff!important;font:800 14px/1 "Thmanyah Sans",system-ui,sans-serif!important;text-decoration:none!important;box-shadow:0 8px 18px -8px var(--z9-glow),inset 0 1px 0 rgba(255,255,255,.3)!important;border:0!important}',
    'html body #view#view#view .mz149-btn svg{width:16px!important;height:16px!important}',
    'html body #view#view#view .mz149-ph{position:relative!important;height:190px!important;display:grid!important;place-items:center!important}',
    'html body #view#view#view .mz149-ph::before{content:""!important;position:absolute!important;width:168px!important;height:168px!important;border-radius:50%!important;background:#fff;outline:8px solid rgba(255,255,255,.14)!important;box-shadow:0 20px 40px -18px rgba(0,0,0,.6)!important}',
    'html body #view#view#view .mz149-ph img{position:relative!important;max-width:108px!important;max-height:108px!important;border-radius:12px!important;object-fit:contain!important;filter:drop-shadow(0 10px 14px rgba(0,0,0,.25))!important;animation:mz149f 5s ease-in-out infinite!important}',
    'html body #view#view#view .mz149-ph .st{position:absolute!important;bottom:6px!important;right:0!important;left:0!important;margin:auto!important;width:max-content!important;max-width:100%!important;padding:5px 10px!important;border-radius:12px!important;background:rgba(0,0,0,.45)!important;-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important;font:700 11px/1 "Thmanyah Sans",system-ui,sans-serif!important;color:#fff!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '@keyframes mz149f{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
    'html body #view#view#view .mz149-dots{direction:rtl!important;position:absolute!important;bottom:16px!important;left:0!important;right:0!important;display:flex!important;justify-content:center!important;gap:6px!important;z-index:3!important;pointer-events:none!important}',
    'html body #view#view#view .mz149-dots i{width:7px!important;height:7px!important;border-radius:4px!important;background:rgba(255,255,255,.35)!important;transition:width .3s ease,background .3s ease!important}',
    'html body #view#view#view .mz149-dots i.on{width:22px!important;background:var(--z9-acc)!important}',
    'html body #view#view#view .mz149-sk{min-height:250px!important;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.07) 50%,transparent 70%) 0 0/200% 100%!important;animation:mz149s 1.4s linear infinite!important}',
    '@keyframes mz149s{to{background-position:-200% 0}}',
    '@media (max-width:360px){html body #view#view#view .mz149-h{font-size:21px!important}html body #view#view#view .mz149-ph::before{width:140px!important;height:140px!important}html body #view#view#view .mz149-ph img{max-width:92px!important;max-height:92px!important}}',
    '@media (min-width:760px){html body nav.nav:has(>#nav#nav#nav){left:50%!important;right:auto!important;width:480px!important;margin-left:-240px!important}html body #view#view#view .mz149-slide{grid-template-columns:1.4fr 1fr!important;padding:32px 40px 44px!important}html body #view#view#view .mz149-h{font-size:32px!important}html body #view#view#view .mz149-h.sm{font-size:22px!important}}',
    '@media (prefers-reduced-motion:reduce){html body #view#view#view .mz149-ph img{animation:none!important}}',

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

  /* ------------------------------------------------------------ hero data */
  var PREF = ['المشروبات', 'الشيبس', 'البسكويت', 'القهوة', 'الألبان', 'الأجبان', 'العناية', 'المكسرات', 'الزيوت', 'الأرز'];
  var picks = null, picksDay = '', picksN = 0;

  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function seedRand(seed) { var x = 0; for (var i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) | 0; return function () { x = (x * 1103515245 + 12345) | 0; return ((x >>> 0) % 100000) / 100000; }; }

  function buildPicks() {
    var b = byMap(); if (!b) return [];
    var pool = [];
    for (var k in b) {
      var p = b[k];
      if (!p || !p.img || !p.title || !p.prices || p.prices.length < 3 || p.demo) continue;
      var mn = Infinity, mx = 0, ms = '', seen = {}, n = 0;
      for (var i = 0; i < p.prices.length; i++) {
        var r = p.prices[i], v = Number(r && r.price);
        if (!isFinite(v) || v <= 0 || seen[r.store]) continue;
        seen[r.store] = 1; n++;
        if (v < mn) { mn = v; ms = r.store; }
        if (v > mx) mx = v;
      }
      if (n < 3 || mn < 3 || mx <= 0) continue;
      var sv = (mx - mn) / mx;
      if (sv < 0.12 || sv > 0.6) continue;
      var cat = String(p.cat || ''), pref = 0;
      for (var j = 0; j < PREF.length; j++) if (cat.indexOf(PREF[j]) >= 0) { pref = 1; break; }
      pool.push({ p: p, mn: mn, mx: mx, ms: ms, sv: sv, n: n, cat: cat, score: sv * Math.min(n, 6) * (pref ? 1.6 : 1) });
    }
    pool.sort(function (a, c) { return c.score - a.score; });
    var top = pool.slice(0, 60), rnd = seedRand(dayKey());
    for (var t = top.length - 1; t > 0; t--) { var q = Math.floor(rnd() * (t + 1)); var tmp = top[t]; top[t] = top[q]; top[q] = tmp; }
    var out = [], cats = {};
    for (var m = 0; m < top.length && out.length < 3; m++) { if (cats[top[m].cat]) continue; cats[top[m].cat] = 1; out.push(top[m]); }
    return out;
  }

  function getPicks() {
    var n = catalogSize();
    if (!picks || picksDay !== dayKey() || (picksN < 1000 && n >= 1000)) { picks = buildPicks(); picksDay = dayKey(); picksN = n; }
    return picks;
  }

  function totalProducts() { try { if (typeof catalogProductCount === 'function') { var c = catalogProductCount(); if (c > 0) return c; } } catch (e) {} var b = byMap(); return b ? Object.keys(b).length : 0; }

  /* ------------------------------------------------------------ hero view */
  function slideIntro(feature) {
    var en = isEn(), total = totalProducts();
    var img = feature ? '<div class="mz149-ph"><img src="' + esc(feature.p.img) + '" alt="" referrerpolicy="no-referrer" decoding="async" onerror="this.style.display=\'none\'"></div>' : '<div class="mz149-ph"></div>';
    return '<div class="mz149-slide" data-k="intro">' +
      '<div class="mz149-tx">' +
      '<span class="mz149-badge">✦ ' + (en ? 'Mezan' : 'ميزان') + '</span>' +
      '<h2 class="mz149-h">' + (en ? 'The lowest price..<br>within reach' : 'أقل سعر ..<br>في متناول يدك') + '</h2>' +
      '<p class="mz149-p">' + (en ? 'Compare ' + fmt(total) + ' products across Saudi stores' : 'قارن أسعار ' + fmt(total) + ' منتج في متاجر السعودية') + '</p>' +
      '<a class="mz149-btn" href="#/offers">' + (en ? 'Explore deals' : 'اكتشف العروض') + ICON_ARROW + '</a>' +
      '</div>' + img + '</div>';
  }

  function slideProduct(x) {
    var en = isEn(), pct = Math.round(x.sv * 100);
    return '<div class="mz149-slide" data-g="' + esc(x.p.g || x.p.id) + '" role="link" aria-label="' + esc(x.p.title) + '">' +
      '<div class="mz149-tx">' +
      '<span class="mz149-badge save">' + (en ? 'Save ' + pct + '%' : 'وفّر ' + pct + '٪') + '</span>' +
      '<h2 class="mz149-h sm">' + esc(x.p.title) + '</h2>' +
      '<div class="mz149-pr"><b>' + fmt(x.mn) + '</b><small>' + (en ? 'SAR' : 'ر.س') + '</small><s>' + fmt(x.mx) + '</s></div>' +
      '<span class="mz149-btn">' + (en ? 'Compare prices' : 'قارن الأسعار') + ICON_ARROW + '</span>' +
      '</div>' +
      '<div class="mz149-ph"><img src="' + esc(x.p.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" decoding="async" onerror="this.style.display=\'none\'"><span class="st">' + (en ? 'Best at ' : 'الأرخص في ') + esc(x.ms) + '</span></div>' +
      '</div>';
  }

  var timer = null, heroSig = '';

  function heroHtml() {
    if (catalogSize() < 200) {
      return { sig: 'sk', html: '<div class="mz149-track"><div class="mz149-slide mz149-sk" data-k="sk"></div></div>' };
    }
    var ps = getPicks();
    var slides = [slideIntro(ps[0])].concat(ps.map(slideProduct));
    var dots = slides.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('');
    return { sig: ps.map(function (x) { return x.p.g; }).join('|') + (isEn() ? 'en' : 'ar'), html: '<div class="mz149-track">' + slides.join('') + '</div><div class="mz149-dots">' + dots + '</div>' };
  }

  function wire(hero) {
    var track = hero.querySelector('html body #view#view#view .mz149-track'); if (!track) return;
    var dots = hero.querySelectorAll('html body #view#view#view .mz149-dots i'), n = track.children.length, idx = 0, hold = 0;
    function cur() { var w = track.clientWidth || 1; return Math.max(0, Math.min(n - 1, Math.round(Math.abs(track.scrollLeft) / w))); }
    function mark(i) { idx = i; for (var d = 0; d < dots.length; d++) dots[d].className = d === i ? 'on' : ''; }
    function go(i) { var w = track.clientWidth; var rtl = getComputedStyle(track).direction === 'rtl'; track.scrollTo({ left: (rtl ? -1 : 1) * i * w, behavior: 'smooth' }); }
    track.addEventListener('scroll', function () { var c = cur(); if (c !== idx) mark(c); }, { passive: true });
    ['touchstart', 'pointerdown'].forEach(function (ev) { track.addEventListener(ev, function () { hold = Date.now(); }, { passive: true }); });
    if (timer) clearInterval(timer);
    if (n > 1) timer = setInterval(function () {
      if (!D.body.contains(hero)) { clearInterval(timer); timer = null; return; }
      if (D.hidden || Date.now() - hold < 7000) return;
      go((idx + 1) % n);
    }, 5000);
  }

  function quickSig() {
    if (catalogSize() < 200) return 'sk';
    return getPicks().map(function (x) { return x.p.g; }).join('|') + (isEn() ? 'en' : 'ar');
  }

  function isHome() { var h = location.hash || '#/'; return h === '#/' || h === '#' || h === ''; }

  function ensureHero() {
    if (!isHome()) return;
    var view = D.getElementById('view'); if (!view) return;
    var hero = view.querySelector(':scope > .mz149-hero');
    if (hero && hero.__sig === quickSig()) return;
    var data = heroHtml();
    if (!hero) {
      hero = D.createElement('section');
      hero.className = 'mz149-hero';
      hero.setAttribute('aria-label', isEn() ? 'Featured deals' : 'عروض مميزة');
      view.insertBefore(hero, view.firstChild);
    }
    hero.innerHTML = data.html;
    hero.__sig = data.sig;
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
    /* انتظار الكتالوج الحي ثم بناء البانر بالمنتجات */
    var tries = 0, iv = setInterval(function () { tries++; if (catalogSize() >= 1000 || tries > 60) { clearInterval(iv); picks = null; queue(); } }, 1000);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
