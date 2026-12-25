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
