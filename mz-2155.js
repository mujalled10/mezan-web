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
