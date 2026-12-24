/* Mizan layer 2152 — v131: نظام التصميم الزجاجي الموحّد + زجاج الشريط السائل + تبديل ثيم سلس + أداء.
   طبقة مستقلة (drop-in) تعمل فوق mz-2149 الخاص بالويب أو نسخة v130 المصغّرة (2.12.41-exact-port):
   - الأسطح كلها «زجاج مزيّف»: تدرّج + حافة 1px + ظل — بلا backdrop-filter خارج #mzDock.
   - خط Thmanyah Sans بكل أوزانه على كل العناصر.
   - #mzDock: انكسار عدسي عند الحافة (خريطة إزاحة مخزّنة لكل مقاس) + حافة لامعة + ظل داخلي.
   - تبديل النهاري/الليلي: تلاشٍ متقاطع 500ms بطبقة واحدة (opacity) — بلا View Transitions.
   - أداء: حرّاس كتابة DOM (تكسر حلقات MutationObserver)، إيقاف SMIL غير الظاهر، نبض بلا filter.
   لا يغيّر المنطق ولا المسارات.
*/
(function () {
  'use strict';
  if (window.__mz2152) return;
  window.__mz2152 = 1;
  var D = document, H = D.documentElement;

  /* =========================================================== 1) حرّاس الكتابة */
  /* عدة طبقات قديمة تعيد كتابة نفس القيم داخل MutationObserver فتولّد سجلات تغيير جديدة
     فتعيد الطبقات الأخرى الكتابة… (حلقة ~17 مرة/ث في صفحة المنتج). كتابة نفس القيمة لا تغيّر
     شيئاً بصرياً، فنتجاوزها بأمان. */
  (function guards() {
    try {
      var EP = Element.prototype;
      var sa = EP.setAttribute;
      EP.setAttribute = function (n, v) {
        v = String(v);
        if (this.getAttribute(n) === v) return;
        return sa.call(this, n, v);
      };
      var cn = Object.getOwnPropertyDescriptor(EP, 'className');
      if (cn && cn.set) Object.defineProperty(EP, 'className', {
        configurable: true, enumerable: cn.enumerable, get: cn.get,
        set: function (v) { if (cn.get.call(this) === String(v)) return; cn.set.call(this, v); }
      });
      var NP = Node.prototype, tc = Object.getOwnPropertyDescriptor(NP, 'textContent');
      if (tc && tc.set) Object.defineProperty(NP, 'textContent', {
        configurable: true, enumerable: tc.enumerable, get: tc.get,
        set: function (v) {
          if (this.nodeType === 1) {
            var c = this.childNodes, s = v == null ? '' : String(v);
            if ((c.length === 1 && c[0].nodeType === 3 && c[0].data === s) || (c.length === 0 && s === '')) return;
          }
          tc.set.call(this, v);
        }
      });
      var ih = Object.getOwnPropertyDescriptor(EP, 'innerHTML');
      if (ih && ih.set) Object.defineProperty(EP, 'innerHTML', {
        configurable: true, enumerable: ih.enumerable, get: ih.get,
        set: function (v) {
          var s = v == null ? '' : String(v);
          /* مقارنة رخيصة فقط للعناصر الصغيرة (شارات، أرقام، أيقونات) */
          if (s.length < 1500 && this.childNodes.length < 24 && ih.get.call(this) === s) return;
          ih.set.call(this, v);
        }
      });
      var TP = DOMTokenList.prototype, add = TP.add, rem = TP.remove, tog = TP.toggle;
      TP.add = function () {
        for (var i = 0; i < arguments.length; i++) if (!this.contains(arguments[i])) return add.apply(this, arguments);
      };
      TP.remove = function () {
        for (var i = 0; i < arguments.length; i++) if (this.contains(arguments[i])) return rem.apply(this, arguments);
      };
      TP.toggle = function (t, f) {
        if (arguments.length > 1) { f = !!f; if (this.contains(t) === f) return f; }
        return tog.apply(this, arguments);
      };
    } catch (e) {}
  })();

  /* =========================================================== 2) CSS */
  var Q = 'html:not(#q#q#q) body ';            /* (3,0,2) أساس أولوية فوق #nav#nav وأمثالها */
  var V = Q + '#view#view ';
  var R = Q + '#drawer#drawer ';
  var K = Q + '#mzDock#mzDock ';
  /* الزجاج الموحّد (faux glass): تعبئة شفافة + لمعة علوية + حافة 1px أقوى أعلى وأخفت أسفل + ظل خفيف.
     بلا backdrop-filter إطلاقاً ⇒ لا كلفة GPU. background-color منفصل عن اللمعة حتى ينتقل لونه بنعومة. */
  var GLASS = 'background-color:var(--mz-glass-fill)!important;background-image:var(--mz-glass-hl)!important;border:1px solid var(--mz-glass-rim)!important;border-top-color:var(--mz-glass-rim-top)!important;border-bottom-color:var(--mz-glass-rim-bot)!important;box-shadow:var(--mz-glass-shadow)!important;color:var(--m2-ink)!important;';
  var GLASS_STRONG = 'background-color:var(--mz-glass-strong)!important;background-image:var(--mz-glass-hl)!important;border:1px solid var(--mz-glass-rim)!important;border-top-color:var(--mz-glass-rim-top)!important;border-bottom-color:var(--mz-glass-rim-bot)!important;box-shadow:var(--mz-glass-shadow)!important;color:var(--m2-ink)!important;';
  var ACC = 'background-color:var(--m2-acc1)!important;background-image:var(--m2-grad)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:1px solid rgba(255,255,255,.24)!important;border-bottom-color:rgba(0,0,0,.10)!important;box-shadow:0 10px 24px -12px var(--m2-glow),inset 0 1px 0 rgba(255,255,255,.36)!important;';
  var INK = 'color:var(--m2-ink)!important;-webkit-text-fill-color:var(--m2-ink)!important;';
  var MUT = 'color:var(--m2-mut)!important;-webkit-text-fill-color:var(--m2-mut)!important;';

  /* أسطح تأخذ الزجاج الموحّد */
  var SURF_VIEW = ['.glass', '.glass2', '.card', '.empty', '.mz117-gcard', '.sr', '.info', '.pc', '.mz72-srow', '.mz120-contribcard', '.mz74-watch',
    '.about', '.welc', '.nutricard', '.famhome', '.scancard', '.mz75-hc', 'a.mz2124-sub', '.mz2119-st', 'section.ph', '.famopenb', '.mz73-tabs',
    '.keycard', '#mz129Vault', '.mz129-key', '.hb', '.menu', '.talkfield', '.mz125-more-btn', 'button.back', 'a.back', '.mz117-acc-x', '.wide',
    '.mz2119-support', '.progate', '.camwrap', '.bkrow', '.nt', '.gt', '.keyhelp', '.fav', '.mz150-card', '.mz2129-hs .pc'];
  var NOT = ':not(.mz149-hero):not(.best):not(.aicard):not(.on):not(.famaddb):not(.repbtn):not(.primary)';
  function list(pre, arr, suf) { return arr.map(function (x) { return pre + x + (suf || ''); }).join(','); }

  var css = [
    /* ---------- الخط: Thmanyah Sans بكل أوزانه (نفس اسم العائلة الذي يعرّفه التطبيق) ---------- */
    '@font-face{font-family:"Thmanyah Sans";src:url("fonts/thmanyah-sans-Light.woff2") format("woff2");font-weight:300;font-style:normal;font-display:swap}',
    '@font-face{font-family:"Thmanyah Sans";src:url("fonts/thmanyah-sans-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}',
    '@font-face{font-family:"Thmanyah Sans";src:url("fonts/thmanyah-sans-Medium.woff2") format("woff2");font-weight:500 600;font-style:normal;font-display:swap}',
    '@font-face{font-family:"Thmanyah Sans";src:url("fonts/thmanyah-sans-Bold.woff2") format("woff2");font-weight:700 800;font-style:normal;font-display:swap}',
    '@font-face{font-family:"Thmanyah Sans";src:url("fonts/thmanyah-sans-Black.woff2") format("woff2");font-weight:900;font-style:normal;font-display:swap}',
    /* كل العناصر (رؤوس، بطاقات، صفوف، أزرار، حقول، أوراق، الشريط، البانر، التنبيهات)؛ بلا تباعد أحرف/كلمات (يكسر وصل العربية) */
    'html body :not(#q#q#q#q#q):not(svg):not(svg *),html body :not(#q#q#q#q#q)::placeholder,html body :not(#q#q#q#q#q)::before,html body :not(#q#q#q#q#q)::after{font-family:"Thmanyah Sans",system-ui,sans-serif!important;letter-spacing:0!important;word-spacing:normal!important}',
    'html,body{font-family:"Thmanyah Sans",system-ui,sans-serif!important}',

    /* ---------- ألوان النظام (4 تراكيب) ---------- */
    ':root{--m2-acc1:#7C5CFF;--m2-acc2:#A673F2;--m2-acc:#9B7BFF;--m2-lab:#A98BFF;--m2-ink:#F5F2FF;--m2-mut:rgba(222,215,250,.64);' +
      '--m2-bg0:#0b0919;--m2-bg1:#140e2b;--m2-g1:rgba(98,64,214,.42);--m2-g2:rgba(150,82,220,.26);--m2-g3:rgba(64,44,160,.30);' +
      '--mz-glass-fill:rgba(160,140,240,.075);--mz-glass-strong:rgba(28,22,52,.94);--mz-glass-hl:linear-gradient(180deg,rgba(255,255,255,.075) 0%,rgba(255,255,255,.015) 55%,rgba(0,0,0,.06) 100%);' +
      '--mz-glass-rim:rgba(255,255,255,.11);--mz-glass-rim-top:rgba(255,255,255,.27);--mz-glass-rim-bot:rgba(255,255,255,.04);' +
      '--mz-glass-shadow:inset 0 1px 0 rgba(255,255,255,.08),inset 0 -12px 22px -18px rgba(0,0,0,.5),0 10px 26px -16px rgba(0,0,0,.72);' +
      '--m2-tile:linear-gradient(160deg,rgba(146,116,255,.26),rgba(124,92,255,.10));--m2-tileb:rgba(170,140,255,.24);--m2-tilei:#CDBBFF;--m2-sep:rgba(255,255,255,.07);' +
      '--m2-grad:linear-gradient(135deg,#7C5CFF 0%,#A673F2 100%);--m2-glow:rgba(124,92,255,.45);' +
      '--m2-hero:linear-gradient(150deg,rgba(116,84,240,.44) 0%,rgba(66,40,150,.34) 55%,rgba(36,22,84,.40) 100%);--m2-gold:#E9C46A;' +
      '--m2-goldbg:linear-gradient(150deg,rgba(214,170,82,.26),rgba(120,86,40,.16) 60%,rgba(255,255,255,.04));--m2-goldb:rgba(233,196,106,.62);' +
      '--m2-pos:#3DDC97;--m2-ai:linear-gradient(120deg,#6A4CF0 0%,#9B4FE0 60%,#C04FC8 100%)}',
    'html[data-brand=emerald]{--m2-acc1:#0E9F62;--m2-acc2:#2CCB8A;--m2-acc:#4BE3A4;--m2-lab:#5FE3AE;--m2-ink:#EFFFF8;--m2-mut:rgba(208,240,228,.64);' +
      '--m2-bg0:#04100d;--m2-bg1:#08201a;--m2-g1:rgba(22,140,104,.38);--m2-g2:rgba(14,118,120,.24);--m2-g3:rgba(10,90,70,.30);' +
      '--mz-glass-fill:rgba(120,230,190,.06);--mz-glass-strong:rgba(10,32,26,.94);' +
      '--m2-tile:linear-gradient(160deg,rgba(61,220,151,.24),rgba(17,168,102,.08));--m2-tileb:rgba(100,230,170,.24);--m2-tilei:#9AF3CC;' +
      '--m2-grad:linear-gradient(135deg,#0E9F62 0%,#2CCB8A 100%);--m2-glow:rgba(30,200,130,.40);' +
      '--m2-hero:linear-gradient(150deg,rgba(28,150,110,.42) 0%,rgba(12,92,84,.34) 55%,rgba(6,44,44,.42) 100%);--m2-ai:linear-gradient(120deg,#0E9F62 0%,#119D9A 60%,#2B7FD0 100%)}',
    'html[data-mzlight="1"]{--m2-acc:#6D3FE0;--m2-lab:#6A44E0;--m2-ink:#1A1433;--m2-mut:rgba(26,20,51,.60);' +
      '--m2-bg0:#F2EFFC;--m2-bg1:#E9E2FB;--m2-g1:rgba(160,130,255,.32);--m2-g2:rgba(214,170,250,.30);--m2-g3:rgba(140,170,255,.18);' +
      '--mz-glass-fill:rgba(255,255,255,.62);--mz-glass-strong:rgba(255,255,255,.96);--mz-glass-hl:linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.12) 55%,rgba(120,100,200,.04) 100%);' +
      '--mz-glass-rim:rgba(90,60,180,.10);--mz-glass-rim-top:rgba(255,255,255,1);--mz-glass-rim-bot:rgba(90,60,180,.16);' +
      '--mz-glass-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -10px 20px -18px rgba(70,50,150,.25),0 10px 24px -16px rgba(70,50,150,.34);' +
      '--m2-tile:linear-gradient(160deg,rgba(124,92,255,.16),rgba(124,92,255,.06));--m2-tileb:rgba(124,92,255,.18);--m2-tilei:#6D3FE0;--m2-sep:rgba(70,48,160,.08);' +
      '--m2-hero:linear-gradient(150deg,rgba(124,92,255,.24) 0%,rgba(166,115,242,.14) 60%,rgba(255,255,255,.5) 100%);' +
      '--m2-goldbg:linear-gradient(150deg,rgba(240,206,120,.38),rgba(255,240,205,.5) 60%,rgba(255,255,255,.7));--m2-goldb:rgba(196,150,52,.55);--m2-gold:#9A6A12;--m2-pos:#0E9F62}',
    'html[data-brand=emerald][data-mzlight="1"]{--m2-acc:#0A8F52;--m2-lab:#0A8F52;--m2-ink:#0E211A;--m2-mut:rgba(14,33,26,.60);' +
      '--m2-bg0:#EDF8F2;--m2-bg1:#E0F3EA;--m2-g1:rgba(80,210,150,.28);--m2-g2:rgba(90,200,210,.20);--m2-g3:rgba(160,230,190,.22);' +
      '--mz-glass-hl:linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.12) 55%,rgba(40,140,100,.04) 100%);--mz-glass-rim:rgba(14,90,60,.10);--mz-glass-rim-bot:rgba(14,90,60,.16);' +
      '--mz-glass-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -10px 20px -18px rgba(10,80,50,.22),0 10px 24px -16px rgba(10,80,50,.30);' +
      '--m2-tile:linear-gradient(160deg,rgba(18,183,106,.16),rgba(18,183,106,.05));--m2-tileb:rgba(18,183,106,.20);--m2-tilei:#0A8F52;--m2-sep:rgba(14,90,60,.08);' +
      '--m2-hero:linear-gradient(150deg,rgba(18,183,106,.22) 0%,rgba(60,200,200,.12) 60%,rgba(255,255,255,.5) 100%)}',

    /* ---------- الأداء ---------- */
    'html body :not(#q#q#q#q#q):not(#mzDock):not(#mzDock *),html body :not(#q#q#q#q#q)::before,html body :not(#q#q#q#q#q)::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    'html body #aurora{display:none!important}',
    'html body::before{opacity:.35!important}',
    Q + '.repbtn svg{animation:mz2152Pulse 1.9s ease-in-out infinite!important;filter:drop-shadow(0 0 6px rgba(255,77,94,.6))!important}',
    '@keyframes mz2152Pulse{0%,100%{opacity:.82;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}',
    Q + ':is(.mz117-gcard,.draweritem,.mz2119-st,.sr,.empty,.pc,.mz72-srow,.info,.mz120-contribcard){contain:layout paint}',
    /* انتقال v130 القديم (تنفّس opacity) يُستبدل بالتلاشي المتقاطع أدناه */
    'html.mzvt-fb #view,html.mzvt-fb .hdr,html.mzvt-fb #mzDock{animation:none!important}',

    /* ---------- الخلفية ---------- */
    Q + '.app{isolation:isolate;background-color:var(--m2-bg0)!important;background-image:radial-gradient(95% 55% at 100% -6%,var(--m2-g1),transparent 62%),radial-gradient(80% 50% at -10% 104%,var(--m2-g2),transparent 64%),radial-gradient(70% 40% at 20% 40%,var(--m2-g3),transparent 70%),linear-gradient(180deg,var(--m2-bg1),var(--m2-bg0) 70%)!important}',
    'html body{background:var(--m2-bg0)!important}',
    Q + '.app::after{display:none!important}',
    'html.mz52-hold .app,html.mz52-tx .app{isolation:isolate}',
    '#mz52Veil{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:0;contain:strict;will-change:opacity}',
    'html.mz52-hold #mz52Veil{opacity:1}',
    'html.mz52-tx #mz52Veil{animation:mz52Veil .5s cubic-bezier(.45,0,.25,1) both}',
    '@keyframes mz52Veil{from{opacity:1}to{opacity:0}}',

    /* ---------- الزجاج الموحّد: الترويسة ---------- */
    Q + '.hdr :is(.gbtn,.cbtn,#hMenu,#hSearch,a.mz72-stbtn,a.brand,.hpbtn){' + GLASS + '}',
    Q + '.hdr :is(.gbtn,.cbtn,#hMenu,#hSearch){border-radius:18px!important}',
    Q + '.hdr a.brand,' + Q + '.hdr a.mz72-stbtn{border-radius:999px!important}',
    Q + '.hdr a.mz72-stbtn.on{' + ACC + '}',
    Q + '.hdr a.brand :is(.bt,b){' + INK + 'font-weight:800!important}',
    Q + '.hdr a.brand :is(.bs,small){' + MUT + '}',
    Q + '.hdr :is(.gbtn,.cbtn,#hMenu,#hSearch,a.mz72-stbtn) :is(svg,span,b){color:var(--m2-ink)!important}',

    /* ---------- الزجاج الموحّد: بطاقات/صفوف/أزرار الصفحة ---------- */
    list(V, SURF_VIEW, NOT) + ',' + R + ':is(.draweritem,.duser,.glass,.drawerpro,#drawerClose)' + NOT + '{' + GLASS + '}',
    V + ':is(.mz117-gcard,.info,.empty,section.ph,.scancard,.about,.nutricard,#mz129Vault,.keycard){border-radius:22px!important}',
    V + ':is(.sr,.pc,.mz120-contribcard,.mz74-watch,.welc,.famhome,.card,.mz72-srow,a.mz2124-sub,.mz75-hc){border-radius:20px!important}',
    V + ':is(button.back,a.back,.famopenb){border-radius:999px!important}',
    V + ':is(b,h1,h2,h3,strong){color:var(--m2-ink)}',
    V + 'small{color:var(--m2-mut)}',
    /* شرائح (chips) */
    V + ':is(button.fc,.subc,.mz129-chips > *,.mz129-cap,.ch:not(.bqch):not(.bqtag)){' + GLASS + 'border-radius:999px!important}',
    V + ':is(button.fc,.subc).on,' + V + '.mz129-chips > .on{' + ACC + '}',
    /* حقول الإدخال */
    list(Q, ['#view#view input:not([type=checkbox]):not([type=radio]):not([type=range])', '#view#view textarea', '#view#view select', '#drawer#drawer input', '#drawer#drawer textarea', '.sheet input', '.sheet textarea', '#view#view label.search', '#view#view .mz117-set-search']) +
      '{' + GLASS + 'border-radius:18px!important;' + INK + '}',
    Q + ':is(#view#view,#drawer#drawer,.sheet) :is(label.search,.mz117-set-search) input{background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important}',
    Q + ':is(#view#view,#drawer#drawer,.sheet) :is(input,textarea)::placeholder{' + MUT + '}',
    /* أوراق سفلية، لوحة الصوت، التنبيهات المنبثقة */
    Q + ':is(.sheet,.voicepanel){' + GLASS_STRONG + 'border-bottom-width:0!important;border-radius:28px 28px 0 0!important}',
    Q + '.toast{' + GLASS_STRONG + 'border-radius:999px!important}',
    /* الجزيرة الحية «ميزان · مباشر الآن» */
    Q + ':is(.mz2130-isl,.mz31-tab,.mz31-stat,.mz31-upd,.mz31-x,.mz31-mini){' + GLASS + '}',
    Q + '.mz31-tab.on{' + ACC + '}',

    /* ---------- الإعدادات ---------- */
    V + '.mz117-set-head h1{font-size:34px!important;font-weight:900!important;' + INK + 'display:flex!important;align-items:center!important;gap:10px!important}',
    V + '.mz117-set-head h1::after{content:"\\2699\\FE0F";font-size:26px;line-height:1;filter:saturate(.6)}',
    V + 'h2.mz117-gh{color:var(--m2-lab)!important;-webkit-text-fill-color:var(--m2-lab)!important;font-size:14.5px!important;font-weight:800!important;opacity:1!important;display:flex!important;align-items:center!important;gap:6px!important}',
    V + 'h2.mz117-gh::after{content:"\\2728";font-size:12px;-webkit-text-fill-color:initial}',
    V + '.mz117-gcard{padding:4px 14px!important;overflow:hidden!important}',
    V + '.mz117-row{background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;padding:14px 0!important;min-height:72px!important;gap:12px!important}',
    V + '.mz117-row + .mz117-row{border-top:1px solid var(--m2-sep)!important}',
    V + '.mz117-rtx b{' + INK + 'font-size:16.5px!important;font-weight:800!important}',
    V + '.mz117-rtx small{' + MUT + 'font-size:12.5px!important;font-weight:500!important}',
    V + '.mz117-rval{color:var(--m2-acc)!important;-webkit-text-fill-color:var(--m2-acc)!important;font-weight:700!important;font-size:13px!important}',
    V + '.mz117-rchev,' + R + ':is(.mz105-qchev,.duchev,.mz115-hc-chev){color:var(--m2-mut)!important;opacity:.85}',
    Q + ':is(#view#view .mz117-ri,#drawer#drawer .de,#drawer#drawer .mz115-hc-ic,#view#view .mz120-cc-ic,#view#view .wic,#view#view .mz2119-sti,#view#view .aib,#view#view .mz129-hi){width:44px!important;height:44px!important;min-width:44px!important;border-radius:14px!important;display:grid!important;place-items:center!important;background:var(--m2-tile)!important;border:1px solid var(--m2-tileb)!important;border-top-color:rgba(255,255,255,.28)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 6px 14px -8px var(--m2-glow)!important;color:var(--m2-tilei)!important;filter:none!important}',
    Q + ':is(#view#view .mz117-ri,#drawer#drawer .de,#drawer#drawer .mz115-hc-ic) svg{color:var(--m2-tilei)!important;stroke:currentColor}',
    V + '.mz2119-sti{width:38px!important;height:38px!important;min-width:38px!important;border-radius:12px!important}',
    Q + '.mz117-sw{width:50px!important;height:30px!important;background:rgba(255,255,255,.14)!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 3px rgba(0,0,0,.25)!important}',
    'html[data-mzlight="1"] body .mz117-sw:not(#q#q#q){background:rgba(26,20,51,.12)!important;border-color:rgba(26,20,51,.08)!important}',
    Q + '.mz117-sw.on{' + ACC + '}',
    Q + '.mz117-sw i{background:#fff!important;width:24px!important;height:24px!important;margin-top:-12px!important;box-shadow:0 2px 6px rgba(0,0,0,.3)!important}',
    Q + ':is(.mz117-pro,.mz2119-probadge,.prolock,.mz119-pro){background:linear-gradient(150deg,#F7DC8F,#D6A443)!important;color:#3B2600!important;-webkit-text-fill-color:#3B2600!important;border:0!important;border-radius:8px!important;font-weight:800!important;font-style:normal!important;box-shadow:0 2px 8px -3px rgba(214,164,67,.6)!important}',
    V + 'button.mz117-acc,' + R + '#drawerUser .duser{background:var(--m2-goldbg)!important;border:1.5px solid var(--m2-goldb)!important;box-shadow:inset 0 1px 0 rgba(255,236,180,.35),0 14px 34px -18px rgba(214,164,67,.55)!important;border-radius:24px!important;color:var(--m2-ink)!important}',
    V + 'button.mz117-acc b,' + R + '#drawerUser .duser b{' + INK + 'font-weight:900!important}',
    V + '.mz117-acc-av,' + R + '.duav{background:linear-gradient(150deg,#F7DC8F,#C98F2E)!important;color:#3B2600!important;-webkit-text-fill-color:#3B2600!important;box-shadow:0 0 0 2px rgba(233,196,106,.55),0 6px 16px -6px rgba(214,164,67,.6)!important}',
    V + '.mz117-acc-chev{color:var(--m2-gold)!important}',
    /* مستودع المفاتيح (v130 ‏#mz129Vault / مستودعنا mz-2150) */
    V + ':is(.mz129-save,.mz129-go,.mz129-test,.mz150-btn,.mz150-primary){' + ACC + 'border-radius:16px!important}',
    V + '.mz129-key{border-radius:16px!important}',
    V + ':is(.mz129-tt b,.mz129-ktx b){' + INK + '}',
    V + ':is(.mz129-tt small,.mz129-note,.mz129-ktx small){' + MUT + '}',

    /* ---------- الدرج الجانبي ---------- */
    Q + '#drawer#drawer{background-color:var(--m2-bg0)!important;background-image:radial-gradient(90% 40% at 100% 0%,var(--m2-g1),transparent 60%),radial-gradient(80% 40% at 0% 100%,var(--m2-g2),transparent 64%),linear-gradient(180deg,var(--m2-bg1),var(--m2-bg0))!important;border:0!important;box-shadow:-24px 0 60px rgba(0,0,0,.45)!important}',
    Q + '#drawer#drawer::after{opacity:.35!important}',
    R + '.drawerhead{background:transparent!important;border:0!important;box-shadow:none!important}',
    R + '.drawerhead b{' + INK + 'font-size:22px!important;font-weight:900!important}',
    R + '.drawerhead small{' + MUT + '}',
    R + '.drawerhead .logo{border-radius:12px!important;background:#fff!important}',
    R + '#drawerClose{border-radius:50%!important}',
    R + ':is(.mz105-h,h3:not(.mz105-hide)){color:var(--m2-lab)!important;-webkit-text-fill-color:var(--m2-lab)!important;font-size:14px!important;font-weight:800!important;opacity:1!important;text-transform:none!important}',
    R + ':is(.draweritem,.drawerpro,.mz115-hero-card){border-radius:18px!important}',
    R + '.draweritem{min-height:60px!important}',
    R + ':is(.draweritem .dt b,.mz115-hc-tx b,.drawerpro .dptx b){' + INK + 'font-weight:800!important;font-size:15.5px!important}',
    R + ':is(.draweritem .dt small,.mz115-hc-tx small,.drawerpro .dptx small){' + MUT + 'font-size:12px!important}',
    R + '.mz115-hc-ic{' + ACC + '}',
    R + '.mz115-hc-ic svg{color:#fff!important}',
    R + '.mz105-qn{background:var(--m2-tile)!important;color:var(--m2-tilei)!important;-webkit-text-fill-color:var(--m2-tilei)!important;border:1px solid var(--m2-tileb)!important;border-radius:999px!important;font-weight:800!important}',
    R + '.mz105-slogo{background:#fff!important;border:1px solid var(--mz-glass-rim)!important;border-radius:14px!important;box-shadow:0 6px 14px -10px rgba(0,0,0,.6)!important}',
    R + '.mz105-slogo.is-dark{background:#1b1b1f!important}',
    R + ':is(button.dsend,button.sendbtn,button[type=submit]),' + R + '.drawerform button{' + ACC + 'border-radius:16px!important}',

    /* ---------- صفحة المنتج ---------- */
    V + 'section.ph{border-radius:24px!important;padding:12px!important}',
    V + 'section.ph .phimg{border-radius:18px!important;background:#fff!important;box-shadow:none!important}',
    V + 'section.ph h1{' + INK + 'font-weight:800!important}',
    V + 'section.ph .fav{border-radius:50%!important}',
    V + 'section.best{background-color:var(--m2-acc1)!important;background-image:radial-gradient(90% 80% at 0% 0%,rgba(255,255,255,.18),transparent 60%),var(--m2-grad)!important;border:1px solid rgba(255,255,255,.22)!important;border-top-color:rgba(255,255,255,.4)!important;box-shadow:0 18px 40px -18px var(--m2-glow),inset 0 1px 0 rgba(255,255,255,.3)!important;border-radius:24px!important}',
    V + 'section.best :is(b,span,div,small){color:#fff;-webkit-text-fill-color:#fff}',
    V + 'section.best .mz120-beststore{background:rgba(255,255,255,.14)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,0))!important;border:1px solid rgba(255,255,255,.24)!important;border-top-color:rgba(255,255,255,.4)!important;border-radius:18px!important;box-shadow:none!important}',
    V + 'section.best .pill{background:rgba(255,255,255,.16)!important;border:1px solid rgba(255,255,255,.3)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    V + '.mz2119-sum3 .mz2119-st{border-radius:20px!important;align-items:center!important;text-align:center!important;padding:14px 8px!important}',
    V + '.mz2119-sum3 .mz2119-st small{' + MUT + 'font-size:12px!important}',
    V + '.mz2119-sum3 .mz2119-st b{' + INK + 'font-weight:800!important;font-size:17px!important}',
    V + '.famadd .famaddb{' + ACC + 'border-radius:999px!important;font-weight:800!important}',
    V + '.famadd .famopenb{font-weight:800!important}',
    V + 'button.aicard{background-color:var(--m2-acc1)!important;background-image:var(--m2-ai)!important;border:1px solid rgba(255,255,255,.22)!important;border-top-color:rgba(255,255,255,.4)!important;box-shadow:0 16px 34px -18px var(--m2-glow),inset 0 1px 0 rgba(255,255,255,.28)!important;border-radius:22px!important}',
    V + 'button.aicard :is(b,small,span){color:#fff!important;-webkit-text-fill-color:#fff!important}',
    V + 'button.aicard small{opacity:.8}',
    V + 'button.aicard .aib{background:rgba(255,255,255,.18)!important;border-color:rgba(255,255,255,.28)!important;color:#fff!important}',
    V + '.sec h2{' + INK + 'font-weight:900!important}',
    V + ':is(.sec h2 small,.sec > span){' + MUT + '}',
    V + '.sr .p{color:var(--m2-pos)!important;-webkit-text-fill-color:var(--m2-pos)!important;font-weight:800!important}',
    V + '.info .ir{border-color:var(--m2-sep)!important}',
    V + '.info .ir span{' + MUT + '}',
    V + 'button.repbtn{border:1px solid rgba(255,90,90,.45)!important;border-top-color:rgba(255,140,140,.6)!important;background:linear-gradient(180deg,rgba(255,80,80,.16),rgba(255,80,80,.05))!important;color:#FF8A8A!important;-webkit-text-fill-color:#FF8A8A!important;border-radius:18px!important}',
    'html[data-mzlight="1"] body #view#view button.repbtn:not(#q#q#q){color:#C2352F!important;-webkit-text-fill-color:#C2352F!important}',

    /* ---------- السجل/المفضلة ---------- */
    V + '.mz73-tabs{border-radius:20px!important;padding:5px!important}',
    V + '.mz73-tab{border-radius:15px!important;' + MUT + 'background:transparent!important;border:0!important;box-shadow:none!important;font-weight:800!important}',
    V + '.mz73-tab.on{' + ACC + '}',
    V + '.mz73-tab.on *{color:#fff!important;-webkit-text-fill-color:#fff!important}',
    V + '.empty{text-align:center!important}',
    V + '.empty :is(a,button):not(.mz73-tab),' + V + '.card.login :is(a,button){' + ACC + 'border-radius:999px!important}',

    /* ---------- الأقسام/المتاجر/العروض/الرئيسية ---------- */
    V + 'section.hero2{background-color:var(--m2-bg1)!important;background-image:radial-gradient(80% 90% at 100% 0%,rgba(255,255,255,.12),transparent 60%),var(--m2-hero)!important;border:1px solid var(--mz-glass-rim)!important;border-top-color:var(--mz-glass-rim-top)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 18px 40px -22px var(--m2-glow)!important;border-radius:26px!important}',
    V + ':is(section.hero2,section.hero) .pill{' + GLASS + 'border-radius:999px!important}',
    V + '.pc .pimg,' + V + '.sr .pimg{background:#fff!important;border-radius:14px!important}',
    V + ':is(.btn.primary,.primary,.gobtn,.cta){' + ACC + '}',

    /* ---------- انتقال الثيم: فقط أثناء نافذة التبديل (html.mz52-tx) ---------- */
    'html.mz52-tr body :is(.glass,.glass2,.card,.empty,.mz117-gcard,.sr,.info,.pc,.mz72-srow,.mz120-contribcard,.mz74-watch,.welc,.mz75-hc,a.mz2124-sub,.mz2119-st,section.ph,.famopenb,.mz73-tabs,.draweritem,.duser,.drawerpro,.hdr .gbtn,.hdr a,.hdr button,.fc,.pill,input,textarea,label.search,.mz117-set-search,#drawer,.mz117-rtx b,.mz117-rtx small,.draweritem b,.draweritem small,h1,h2){transition:background-color .45s ease,color .45s ease,border-color .45s ease,-webkit-text-fill-color .45s ease!important}'
  ].join('\n');

  /* ---------- زجاج الشريط السفلي (#mzDock) — يعمل فوق mz-2149 الخاص بنا أو نسخة v130 ---------- */
  var dockCss = [
    ':root{--g52-clear:rgba(255,255,255,.58);--g52-rim1:rgba(255,255,255,.85);--g52-rim2:rgba(255,255,255,.22);--g52-rim3:rgba(255,255,255,.08);--g52-ish:rgba(0,0,0,.10);--g52-sel:rgba(0,0,0,.05);--g52-drop:0 12px 30px -12px rgba(40,20,90,.28),0 2px 8px -3px rgba(0,0,0,.10)}',
    'html:not([data-mzlight="1"]){--g52-clear:rgba(14,12,24,.26);--g52-rim1:rgba(255,255,255,.5);--g52-rim2:rgba(255,255,255,.16);--g52-rim3:rgba(255,255,255,.05);--g52-ish:rgba(0,0,0,.42);--g52-sel:rgba(255,255,255,.07);--g52-drop:0 14px 34px -12px rgba(0,0,0,.7),0 2px 8px -2px rgba(0,0,0,.35)}',
    /* داخل شبه صافٍ؛ التمويه الحقيقي + الانكسار يُضاف من JS كـbackdrop-filter على العنصر نفسه */
    K + '.gl{background:var(--g52-clear)!important;background-image:none!important;border:0!important;-webkit-backdrop-filter:blur(14px) saturate(170%);backdrop-filter:blur(14px) saturate(170%);box-shadow:var(--g52-drop),inset 0 0 0 .5px var(--g52-rim2),inset 0 -10px 18px -12px var(--g52-ish),inset 0 8px 16px -14px rgba(255,255,255,.14)!important}',
    K + '.gl::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;z-index:2;opacity:1!important;background:linear-gradient(128deg,var(--g52-rim1) 0%,var(--g52-rim2) 16%,var(--g52-rim3) 40%,var(--g52-rim3) 62%,var(--g52-rim2) 84%,var(--g52-rim1) 100%)!important;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}',
    K + '.gl::after{opacity:.45!important}',
    K + '.tabs .sel{background:radial-gradient(120% 90% at 50% 0%,rgba(255,255,255,.18),var(--g52-sel) 62%)!important;box-shadow:inset 0 0 0 1px var(--g52-rim2),inset 0 1px 0 var(--g52-rim1),inset 0 -6px 12px -8px var(--g52-ish),0 4px 12px -6px rgba(0,0,0,.35)!important}',
    'html[data-mzlight="1"] body #mzDock#mzDock .tabs .sel:not(#q){background:radial-gradient(120% 90% at 50% 0%,rgba(255,255,255,.75),rgba(255,255,255,.25) 62%)!important}',
    K + '.circ.on-sel::after{background:radial-gradient(120% 90% at 50% 0%,rgba(255,255,255,.18),var(--g52-sel) 62%)!important;box-shadow:inset 0 0 0 1px var(--g52-rim2),inset 0 1px 0 var(--g52-rim1)!important}',
    'html:not([data-mzlight="1"]) body #mzDock#mzDock :is(.ti,input){text-shadow:0 1px 2px rgba(0,0,0,.45)}',
    /* حركة الانكماش/التمدد: ~200–300ms بنابض خفيف كما في المرجع، transform/opacity فقط */
    K + ':is(.srch,.tabs,.circ,.minbar){transition:opacity .2s ease,transform .3s cubic-bezier(.22,1.18,.36,1)!important}',
    K + '.circ .gl{transition:opacity .22s ease!important}',
    /* وضع الأداء المنخفض: زجاج مزيّف بلا أي backdrop */
    'html[data-perf=low] body #mzDock#mzDock .gl{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:var(--mz-glass-strong)!important}'
  ].join('\n');
  function addCss() {
    if (D.getElementById('mz2152-css')) return;
    var s = D.createElement('style'); s.id = 'mz2152-css'; s.textContent = css + '\n' + dockCss;
    (D.head || H).appendChild(s);
  }
  /* بعض الطبقات تضيف <style> بعدنا: نُبقي ورقتنا آخر عنصر في head (مرة عند كل إضافة style، رخيص) */
  function keepLast() {
    var s = D.getElementById('mz2152-css'); if (!s || !s.parentNode) return;
    if (s.parentNode.lastElementChild !== s) s.parentNode.appendChild(s);
  }

  /* =========================================================== 4) زجاج الشريط: انكسار الحافة */
  /* خريطة إزاحة لكل مقاس تُولَّد مرة واحدة وتُخزَّن؛ مرشّح SVG واحد لكل مقاس يتشاركه كل عنصر بنفس المقاس.
     لا شيء يُعاد توليده عند التمرير — فقط عند تغيّر المقاس (resize) أو ظهور الشريط. */
  window.__mz2152lg = 1;                         /* يُعلِم mz-2149 الخاص بنا أن يترك الزجاج لهذه الطبقة */
  var lgSvg = null, lgMaps = {}, lgFilters = {};
  function lgMap(w, h) {
    var key = w + 'x' + h; if (lgMaps[key]) return lgMaps[key];
    var c = D.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    var r = Math.min(h, w) / 2, band = Math.max(10, Math.min(r * 0.86, 27));
    var cx0 = r, cx1 = w - r, cy = h / 2;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var px = x + .5, py = y + .5;
      var kx = Math.max(cx0, Math.min(cx1, px)), dx = px - kx, dy = py - cy, dist = Math.sqrt(dx * dx + dy * dy);
      var edge = r - dist, i = (y * w + x) * 4, vx = 0, vy = 0;
      if (edge < band && dist > 0.001) {
        /* مقطع عدسة محدّبة: إزاحة ضئيلة في الداخل وتشتد قرب الحافة (انطباع «المرآة» في الفيديو) */
        var t = Math.max(0, Math.min(1, 1 - edge / band)), m = 1 - Math.sqrt(Math.max(0, 1 - t * t));
        vx = -(dx / dist) * m; vy = -(dy / dist) * m;
      }
      d[i] = 128 + vx * 127; d[i + 1] = 128 + vy * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return (lgMaps[key] = c.toDataURL('image/png'));
  }
  function lgFilter(w, h) {
    var id = 'mz52lg-' + w + 'x' + h;
    if (lgFilters[id]) return id;
    if (!lgSvg) {
      lgSvg = D.createElementNS('http://www.w3.org/2000/svg', 'svg');
      lgSvg.setAttribute('width', '0'); lgSvg.setAttribute('height', '0'); lgSvg.setAttribute('aria-hidden', 'true');
      lgSvg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      D.body.appendChild(lgSvg);
    }
    var scale = Math.round(Math.min(h, 64) * 0.82);
    lgSvg.insertAdjacentHTML('beforeend',
      '<filter id="' + id + '" x="0" y="0" width="' + w + '" height="' + h + '" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
      '<feImage href="' + lgMap(w, h) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="m"/>' +
      '<feGaussianBlur in="SourceGraphic" stdDeviation="0.6" result="b"/>' +
      '<feDisplacementMap in="b" in2="m" scale="' + scale + '" xChannelSelector="R" yChannelSelector="G"/></filter>');
    lgFilters[id] = 1;
    return id;
  }
  var lgOk = null;
  function lgSupported() {
    if (lgOk !== null) return lgOk;
    var t = D.createElement('div');
    try { t.style.setProperty('backdrop-filter', 'url(#x) blur(1px)'); } catch (e) {}
    lgOk = !!t.style.getPropertyValue('backdrop-filter');
    if (!lgOk) { try { t.style.setProperty('-webkit-backdrop-filter', 'url(#x) blur(1px)'); lgOk = !!t.style.getPropertyValue('-webkit-backdrop-filter'); } catch (e) {} }
    return lgOk;
  }
  function dockGlass() {
    var dock = D.getElementById('mzDock'); if (!dock) return;
    var low = H.getAttribute('data-perf') === 'low';
    var gls = dock.querySelectorAll('.gl');
    for (var i = 0; i < gls.length; i++) {
      var el = gls[i];
      if (low || !lgSupported()) { if (el.__m52) { el.style.removeProperty('backdrop-filter'); el.style.removeProperty('-webkit-backdrop-filter'); el.__m52 = ''; } continue; }
      var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (w < 20 || h < 20) continue;
      var sig = w + 'x' + h; if (el.__m52 === sig) continue;
      var v = 'url(#' + lgFilter(w, h) + ') blur(7px) saturate(1.5) brightness(1.04)';
      el.style.setProperty('backdrop-filter', v, 'important');
      el.style.setProperty('-webkit-backdrop-filter', v, 'important');
      el.__m52 = sig;
    }
  }
  var dgT = 0;
  function dockGlassSoon(ms) { clearTimeout(dgT); dgT = setTimeout(dockGlass, ms || 60); }

  /* =========================================================== 5) تبديل الثيم: تلاشٍ متقاطع رخيص */
  /* المرجع: ~0.5–0.6ث تلاشٍ متقاطع للخلفية والبطاقات والنص بلا وميض ولا نص مزدوج.
     التنفيذ: طبقة واحدة (#mz52Veil) داخل .app تحت المحتوى مرسومة بخلفية الثيم «القديمة» المحفوظة،
     تُقلب السمة ثم تتلاشى opacity 1→0 خلال 500ms، ومع ذلك transitions للألوان على الأسطح خلال النافذة فقط.
     الالتقاط عبر MutationObserver على سمات <html> (data-theme/data-mzlight/data-brand) فيعمل مع
     setTheme/setStyle أو أي طبقة تغيّر السمة مباشرة — ويُنفَّذ قبل أول رسم بعد التغيير فلا وميض. */
  var veilBg = null, txT = 0, lastKey = '';
  function themeKey() { return (H.getAttribute('data-mzlight') || '') + '|' + (H.getAttribute('data-theme') || '') + '|' + (H.getAttribute('data-brand') || ''); }
  function appEl() { return D.querySelector('.app') || D.body; }
  function snapBg() {
    try {
      var a = appEl(), cs = getComputedStyle(a);
      veilBg = { img: cs.backgroundImage, col: cs.backgroundColor };
    } catch (e) {}
    lastKey = themeKey();
  }
  function veil() {
    var a = appEl(); if (!a) return null;
    var v = D.getElementById('mz52Veil');
    if (!v) { v = D.createElement('div'); v.id = 'mz52Veil'; v.setAttribute('aria-hidden', 'true'); }
    if (v.parentNode !== a) a.insertBefore(v, a.firstChild);
    if (a === D.body) v.style.position = 'fixed';
    return v;
  }
  var txOn = 0;
  function beginTx() {
    var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (!veilBg || reduce) return false;
    var v = veil();
    if (v) { v.style.backgroundColor = veilBg.col; v.style.backgroundImage = veilBg.img; }
    txOn = 1;
    clearTimeout(txT);
    H.classList.remove('mz52-tx');
    H.classList.add('mz52-hold', 'mz52-tr');      /* الطبقة بالخلفية القديمة ظاهرة، وانتقالات الألوان مفعّلة قبل القلب */
    return true;
  }
  function runFade() {
    /* نبدأ التلاشي بعد أول إطار يُرسم بعد القلب (render() الثقيل في التطبيق قد يحجز الخيط الرئيسي ~100–250ms
       فلو بدأنا فوراً لاستُهلك التلاشي أثناء الحجز ولظهر قفز) */
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      H.classList.add('mz52-tx'); H.classList.remove('mz52-hold');
      txT = setTimeout(function () { H.classList.remove('mz52-tx', 'mz52-tr'); txOn = 0; snapBg(); }, 560);
    }); });
    dockGlassSoon(80);
  }
  function onThemeAttr() {
    var k = themeKey(); if (k === lastKey) return;
    lastKey = k;
    if (txOn) return;                              /* التبديل جاء عبر setTheme المغلّف وقد بدأ بالفعل */
    if (beginTx()) runFade(); else { snapBg(); dockGlassSoon(80); }
  }
  function wrapTheme() {
    var orig = window.setTheme;
    if (typeof orig !== 'function' || orig.__mz152) return;
    var w = function () {
      var started = beginTx();
      var r;
      try { r = orig.apply(this, arguments); }
      finally { lastKey = themeKey(); if (started) runFade(); }
      return r;
    };
    w.__mz152 = 1; w.__mz149 = 1;                  /* يمنع mz-2149 (أي نسخة) من إعادة التغليف فوقنا بلا نهاية */
    window.setTheme = w;
  }
  /* في بناءنا (mz-2149 الخاص بنا) كان setTheme مغلّفاً بطبقة معتمة؛ نطلب منه التبديل اللحظي ونتولى نحن الحركة */
  window.__mz2152tx = 1;

  /* =========================================================== 3) SMIL: إيقاف خارج الشاشة */
  /* شارة البريميوم (الدرج + بطاقة الإعدادات) تحمل <animate> لانهائي: كان يفرض تخطيطاً+إعادة حساب
     أنماط 60 مرة/ث في كل الصفحات حتى لو كانت مخفية. نشغّلها فقط وهي ظاهرة فعلاً. */
  var io = null, seen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function drawerOpen() {
    var bg = D.getElementById('drawerbg');
    return !!(bg && bg.classList.contains('show'));
  }
  function svgState(svg, vis) {
    try {
      var run = vis && !(svg.closest('#drawer') && !drawerOpen()) && !H.classList.contains('mv-scroll');
      /* ظاهرة: دورة لمعة واحدة (~6ث) ثم توقف — <animate> على x يفرض تخطيطاً كل إطار */
      if (run) {
        if (!svg.__mzRan && svg.animationsPaused()) {
          svg.__mzRan = 1; svg.unpauseAnimations();
          clearTimeout(svg.__mzT); svg.__mzT = setTimeout(function () { try { svg.pauseAnimations(); } catch (e) {} }, 6800);
        }
      } else {
        svg.__mzRan = 0; clearTimeout(svg.__mzT);
        if (!svg.animationsPaused()) svg.pauseAnimations();
      }
    } catch (e) {}
  }
  function scanSmil() {
    var a = D.querySelectorAll('svg animate, svg animateTransform, svg animateMotion');
    for (var i = 0; i < a.length; i++) {
      var svg = a[i].ownerSVGElement; if (!svg) continue;
      while (svg.ownerSVGElement) svg = svg.ownerSVGElement;
      if (seen && seen.has(svg)) continue;
      if (seen) seen.add(svg);
      try { svg.pauseAnimations(); } catch (e) {}
      if (io) io.observe(svg);
    }
  }
  try {
    io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) { var t = es[i].target; t.__mzVis = es[i].isIntersecting; svgState(t, t.__mzVis); }
    });
  } catch (e) {}
  function recheckAll() {
    var a = D.querySelectorAll('svg');
    for (var i = 0; i < a.length; i++) if (a[i].__mzVis !== undefined) svgState(a[i], a[i].__mzVis);
  }

  /* =========================================================== boot */
  var q = 0;
  function tick() { q = 0; wrapTheme(); scanSmil(); keepLast(); if (D.getElementById('mzDock')) dockGlass(); }
  function queue() { if (q) return; q = 1; setTimeout(tick, 120); }
  function boot() {
    addCss();
    wrapTheme();
    scanSmil();
    setTimeout(function () { snapBg(); dockGlass(); keepLast(); }, 60);
    setTimeout(function () { dockGlass(); keepLast(); if (!H.classList.contains('mz52-tx')) snapBg(); }, 900);
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var t = ms[i].target;
          /* تغيّرات داخل الشريط/البانر/عناصر الحركة لا تعني عناصر جديدة تحتاج معالجة */
          if (t.closest && t.closest('#mzDock,.mz149-hero,#mz52Veil')) continue;
          queue(); return;
        }
      }).observe(D.body, { childList: true, subtree: true });
    } catch (e) {}
    try { new MutationObserver(keepLast).observe(D.head, { childList: true }); } catch (e) {}
    try {
      var dr = D.getElementById('drawerbg');
      var mo = new MutationObserver(recheckAll);
      mo.observe(D.body, { attributes: true, attributeFilter: ['class'] });
      if (dr) mo.observe(dr, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    try {
      new MutationObserver(function (ms) {
        var theme = false, cls = false;
        for (var i = 0; i < ms.length; i++) { if (ms[i].attributeName === 'class') cls = true; else if (ms[i].attributeName === 'data-perf') dockGlassSoon(30); else theme = true; }
        if (theme) onThemeAttr();
        if (cls) recheckAll();
      }).observe(H, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-mzlight', 'data-brand', 'data-style', 'data-perf'] });
    } catch (e) {}
    window.addEventListener('resize', function () { dockGlassSoon(200); }, { passive: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
