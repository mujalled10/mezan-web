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
    /* ألوان حسب الثيم */
    ':root{--z9-acc:#12B76A;--z9-acc2:#0A8F52;--z9-soft:rgba(18,183,106,.14);--z9-bar:rgba(255,255,255,.94);--z9-bar-b:rgba(12,42,28,.08);--z9-mut:#7A8A82;--z9-h1:#0b3d2a;--z9-h2:#04170f;--z9-glow:rgba(77,255,142,.35)}',
    'html:not([data-mzlight="1"]){--z9-bar:rgba(14,22,19,.94);--z9-bar-b:rgba(255,255,255,.09);--z9-mut:#8D978F}',
    'html[data-brand=lavender]{--z9-acc:#8B5CF6;--z9-acc2:#6D3FE0;--z9-soft:rgba(139,92,246,.16);--z9-h1:#2b1a52;--z9-h2:#100821;--z9-glow:rgba(167,139,250,.45)}',
    'html[data-brand=lavender]:not([data-mzlight="1"]){--z9-bar:rgba(20,15,34,.94)}',

    /* ===== الشريط السفلي: زجاج سائل (Liquid Glass) — CSS فقط، بدون canvas ولا WebGL ===== */
    'html body nav.nav:has(>#nav#nav#nav),html body #mz2120NavSkirt,html body nav.nav{display:none!important}',
    ':root{--g-bg:rgba(255,255,255,.50);--g-bg2:rgba(255,255,255,.62);--g-ink:#0e1512;--g-mut:rgba(14,21,18,.62);--g-hi:rgba(255,255,255,.95);--g-lo:rgba(255,255,255,.35);--g-edge:rgba(0,0,0,.08);--g-sel:rgba(0,0,0,.065);--g-drop:0 10px 30px -10px rgba(0,0,0,.28),0 2px 6px -2px rgba(0,0,0,.10)}',
    'html:not([data-mzlight="1"]){--g-bg:rgba(32,34,38,.38);--g-bg2:rgba(40,42,46,.48);--g-ink:#f5f7f6;--g-mut:rgba(245,247,246,.66);--g-hi:rgba(255,255,255,.55);--g-lo:rgba(255,255,255,.12);--g-edge:rgba(255,255,255,.10);--g-sel:rgba(255,255,255,.13);--g-drop:0 12px 32px -10px rgba(0,0,0,.65),0 2px 8px -2px rgba(0,0,0,.35)}',
    '#mzDock{position:fixed;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom,0px));height:126px;z-index:58;direction:rtl;pointer-events:none;font-family:"Thmanyah Sans",system-ui,sans-serif;-webkit-tap-highlight-color:transparent;transition:transform .35s cubic-bezier(.2,.9,.25,1),opacity .25s ease}',
    '#mzDock.hide{transform:translateY(140%);opacity:0}',
    '#mzDock .gl{position:absolute;pointer-events:auto;background:var(--g-bg);-webkit-backdrop-filter:blur(14px) saturate(190%) brightness(1.04);backdrop-filter:blur(14px) saturate(190%) brightness(1.04);box-shadow:var(--g-drop),inset 0 0 0 .5px var(--g-edge),inset 0 1px 1px var(--g-hi),inset 0 -1px 1px var(--g-lo);isolation:isolate;overflow:hidden;contain:layout paint}',
    /* حافة الزجاج: لمعة منكسرة أعلى اليمين وأسفل اليسار مثل العدسة */
    '#mzDock .gl::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.2px;pointer-events:none;z-index:2;background:linear-gradient(140deg,var(--g-hi) 0%,rgba(255,255,255,0) 26%,rgba(255,255,255,0) 72%,var(--g-hi) 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);opacity:.85}',
    /* لمعة داخلية ناعمة (specular) */
    '#mzDock .gl::after{content:"";position:absolute;left:8%;right:8%;top:0;height:46%;border-radius:0 0 50% 50%/0 0 100% 100%;pointer-events:none;z-index:1;background:linear-gradient(180deg,rgba(255,255,255,.20),rgba(255,255,255,0));opacity:.9}',
    'html:not([data-mzlight="1"]) #mzDock .gl::after{background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,0))}',
    /* بطاقة السلة */
    '#mzDock .srch{top:0;right:70px;left:70px;height:58px;border-radius:29px;display:flex;align-items:center;gap:10px;padding:0 8px 0 14px;color:var(--g-ink);transform:translate3d(0,0,0);transition:transform .52s cubic-bezier(.32,.72,0,1);will-change:transform}',
    '#mzDock .srch .si{position:relative;z-index:3;flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(160deg,var(--z9-acc),var(--z9-acc2));box-shadow:0 4px 12px -4px var(--z9-glow),inset 0 1px 0 rgba(255,255,255,.35)}',
    '#mzDock .srch .si svg{width:20px;height:20px}',
    '#mzDock .srch input{position:relative;z-index:3;flex:1;min-width:0;height:100%;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;margin:0!important;color:var(--g-ink)!important;-webkit-text-fill-color:var(--g-ink)!important;font:500 15px/1.2 "Thmanyah Sans",system-ui,sans-serif!important;text-align:right;direction:rtl;-webkit-appearance:none;appearance:none}',
    '#mzDock .srch input::placeholder{color:var(--g-mut)!important;-webkit-text-fill-color:var(--g-mut)!important;opacity:1}',
    '#mzDock .srch input::-webkit-search-cancel-button{display:none}',
    '#mzDock .srch .sx{position:relative;z-index:3;flex:none;width:30px;height:30px;border-radius:50%;border:0;background:var(--g-sel);color:var(--g-ink);display:none;place-items:center;padding:0}',
    '#mzDock .srch .sx svg{width:14px;height:14px}',
    '#mzDock .srch.has .sx{display:grid}',
    '#mzDock.min .srch,#mzDock.typing .srch{transform:translate3d(0,66px,0)}',
    /* شريط التبويبات */
    '#mzDock .tabs{bottom:0;right:0;left:0;height:62px;border-radius:31px;transform-origin:50% 100%;transition:opacity .32s ease,transform .52s cubic-bezier(.32,.72,0,1)}',
    '#mzDock .tabs .sel{position:absolute;top:5px;height:52px;width:64px;right:0;border-radius:26px;background:var(--g-sel);z-index:2;transition:transform .42s cubic-bezier(.3,1.25,.4,1),width .3s ease,opacity .2s ease;will-change:transform}',
    '#mzDock .ti{position:absolute;bottom:0;height:62px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:var(--g-ink);text-decoration:none;pointer-events:auto;z-index:3;border:0;background:none;padding:0;cursor:pointer}',
    '#mzDock .ti svg{width:23px;height:23px;transition:transform .25s cubic-bezier(.3,1.4,.5,1)}',
    '#mzDock .ti span{font-size:10.5px;font-weight:600;line-height:1;white-space:nowrap;color:var(--g-mut);transition:opacity .2s ease}',
    '#mzDock .ti.on{color:var(--z9-acc)}',
    '#mzDock .ti.on span{color:var(--z9-acc);font-weight:700}',
    '#mzDock .ti:active svg{transform:scale(.86)}',
    /* البحث (يمين) والإعدادات (يسار): جزء من الشريط، وتتحول لدوائر زجاجية عند النزول */
    '#mzDock .circ{position:absolute;bottom:1px;width:60px;height:60px;border-radius:30px;pointer-events:auto;z-index:4;transition:opacity .3s ease,transform .52s cubic-bezier(.32,.72,0,1)}',
    '#mzDock .circ.r{right:1px}#mzDock .circ.l{left:1px}',
    '#mzDock .circ .ti{position:relative;z-index:3;width:100%;height:100%}',
    '#mzDock .circ .gl{inset:0;border-radius:inherit;opacity:0;transition:opacity .35s ease;pointer-events:none}',
    '#mzDock .circ.on-sel::after{content:"";position:absolute;inset:5px 4px;border-radius:26px;background:var(--g-sel);z-index:2;pointer-events:none}',
    /* وضع الانكماش */
    '#mzDock.min .tabs,#mzDock.typing .tabs{opacity:0;transform:scale(.96) translate3d(0,6px,0);pointer-events:none}#mzDock.typing .circ{opacity:0;transform:scale(.8);pointer-events:none}',
    '#mzDock.min .tabs *{pointer-events:none!important}',
    '#mzDock.min .circ .gl{opacity:1}',
    '#mzDock .circ .ti span{transition:opacity .2s ease}#mzDock.min .circ .ti span{opacity:0}#mzDock .circ .ti svg{transition:transform .52s cubic-bezier(.32,.72,0,1)}#mzDock.min .circ .ti svg{transform:translate3d(0,7px,0)}',
    '#mzDock.min .circ.on-sel::after{inset:6px;border-radius:50%}',
    '#mzDock .gl.lg{background:var(--g-clear)}',
    ':root{--g-clear:rgba(255,255,255,.42)}html:not([data-mzlight="1"]){--g-clear:rgba(22,24,28,.36)}',
    /* وضع الأداء المنخفض: بدون تمويه خلفي */
    'html[data-perf=low] #mzDock .gl{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:var(--g-bg2)!important}',
    '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#mzDock .gl{background:var(--g-bg2)}}',
    '@media (prefers-reduced-motion:reduce){#mzDock,#mzDock *{transition:none!important}}',
    '@media (min-width:760px){#mzDock{left:50%;right:auto;width:520px;margin-left:-260px}}',
    'html body #scroll{padding-bottom:calc(150px + env(safe-area-inset-bottom,0px))!important;scroll-padding-bottom:150px}',

    /* ===== البانر (مطابق للتصميم) ===== */
    'html body #view#view#view > .mz149-hero{position:relative!important;display:block!important;grid-column:1/-1!important;width:100vw!important;max-width:none!important;height:auto!important;aspect-ratio:946/680!important;container-type:inline-size!important;margin:0 calc(50% - 50vw) 2vw!important;padding:0!important;border:0!important;border-radius:0!important;background:var(--z9-hbg)!important;box-shadow:none!important;overflow:hidden!important;direction:rtl!important;isolation:isolate!important}',
    'html body #view#view#view .mz149-track{display:flex!important;height:100%!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;scrollbar-width:none!important;overscroll-behavior-x:contain!important;-webkit-overflow-scrolling:touch}',
    'html body #view#view#view .mz149-track::-webkit-scrollbar{display:none!important}',
    'html body #view#view#view .mz149-slide{position:relative!important;flex:0 0 100%!important;height:100%!important;margin:0!important;padding:0!important;scroll-snap-align:center!important;scroll-snap-stop:always!important;background-color:var(--z9-hbg)!important;background-size:100% 100%!important;background-position:left top!important;background-repeat:no-repeat!important;cursor:pointer!important;box-sizing:border-box!important}',
    'html body #view#view#view .mz149-h{position:absolute!important;right:4.4cqw!important;top:17.73cqw!important;left:auto!important;margin:0!important;padding:0!important;text-align:right!important;font-family:"Thmanyah Sans",sans-serif!important;font-weight:650!important;font-size:6.04cqw!important;line-height:9.95cqw!important;letter-spacing:0!important;word-spacing:0!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:none!important;white-space:nowrap!important}',
    'html body #view#view#view .mz149-btn{position:absolute!important;right:4.2cqw!important;top:42.8cqw!important;left:auto!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:3cqw!important;width:32cqw!important;height:9.75cqw!important;margin:0!important;padding:0!important;border:0!important;border-radius:5cqw!important;background:var(--z9-hbtn)!important;box-shadow:none!important;color:var(--z9-hink)!important;-webkit-text-fill-color:var(--z9-hink)!important;font-family:"Thmanyah Sans",sans-serif!important;font-weight:600!important;font-size:3.9cqw!important;line-height:1!important;letter-spacing:0!important;word-spacing:0!important;text-decoration:none!important;white-space:nowrap!important;direction:rtl!important}',
    'html body #view#view#view .mz149-btn span{font-family:"Thmanyah Sans",sans-serif!important;font-weight:650!important;font-size:3.05cqw!important;line-height:1!important;letter-spacing:0!important;word-spacing:0!important;color:var(--z9-hink)!important;-webkit-text-fill-color:var(--z9-hink)!important;margin:0!important;padding:0!important}',
    'html body #view#view#view .mz149-btn svg{width:2.2cqw!important;height:2.2cqw!important;flex:none!important;color:var(--z9-hink)!important;stroke:var(--z9-hink)!important}',
    'html body #view#view#view .mz149-dots{position:absolute!important;left:0!important;right:0!important;top:64.9cqw!important;bottom:auto!important;display:flex!important;justify-content:center!important;align-items:center!important;gap:1.5cqw!important;direction:rtl!important;z-index:3!important;pointer-events:none!important}',
    'html body #view#view#view .mz149-dots i{display:block!important;width:1.8cqw!important;height:1.8cqw!important;border-radius:1cqw!important;background:rgba(255,255,255,.45)!important;transition:width .3s ease,background .3s ease!important}',
    'html body #view#view#view .mz149-dots i.on{width:5.5cqw!important;height:1.7cqw!important;background:var(--z9-hdot)!important}',
    ':root{--z9-hbtn:#3DDC84;--z9-hink:#04170f;--z9-hdot:linear-gradient(90deg,#4DFF8E,#2BD47D);--z9-hbg:#04130f}',
    'html[data-brand=lavender]{--z9-hbtn:#A673F2;--z9-hink:#120a24;--z9-hdot:linear-gradient(90deg,#B57EF2,#C892F4);--z9-hbg:#0a0916}',
    /* ===== شرائح «أكبر فرق في السعر» داخل البانر ===== */
    'html body #view#view#view .mz149-slide.deal{background:radial-gradient(70% 90% at 12% 70%,var(--z9-hglow),transparent 70%),radial-gradient(60% 70% at 100% 0%,rgba(255,255,255,.07),transparent 60%),linear-gradient(150deg,var(--z9-hd1),var(--z9-hbg))!important;background-size:auto!important}',
    'html body #view#view#view .mz149-dl{position:absolute!important;inset:0!important;direction:rtl!important}',
    'html body #view#view#view .mz149-dt{position:absolute!important;right:5cqw!important;top:6.5cqw!important;bottom:11cqw!important;width:50cqw!important;min-width:0!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:2.2cqw!important;text-align:right!important;z-index:3!important}',
    'html body #view#view#view .mz149-tag{display:inline-flex!important;align-items:center!important;gap:1.4cqw!important;height:6.6cqw!important;padding:0 3cqw!important;border-radius:3.3cqw!important;background:rgba(255,255,255,.12)!important;border:1px solid rgba(255,255,255,.16)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:600 3cqw/1 "Thmanyah Sans",sans-serif!important;letter-spacing:0!important;word-spacing:0!important;white-space:nowrap!important}',
    'html body #view#view#view .mz149-tag i{width:1.8cqw!important;height:1.8cqw!important;border-radius:50%!important;background:var(--z9-hbtn)!important;box-shadow:0 0 0 1.2cqw rgba(255,255,255,.08)!important}',
    'html body #view#view#view .mz149-nm{margin:0!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:700 5cqw/1.35 "Thmanyah Sans",sans-serif!important;letter-spacing:0!important;word-spacing:0!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important;white-space:normal!important;text-shadow:none!important}',
    'html body #view#view#view .mz149-pp{display:flex!important;align-items:baseline!important;gap:1.6cqw!important;flex-wrap:wrap!important;font-family:"Thmanyah Sans",sans-serif!important}',
    'html body #view#view#view .mz149-pp b{font-size:8.4cqw!important;font-weight:800!important;line-height:1!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-variant-numeric:tabular-nums!important;letter-spacing:-.02em!important}',
    'html body #view#view#view .mz149-pp em{font-style:normal!important;font-size:3.2cqw!important;font-weight:600!important;color:rgba(255,255,255,.75)!important;-webkit-text-fill-color:rgba(255,255,255,.75)!important}',
    'html body #view#view#view .mz149-pp s{font-size:3.4cqw!important;color:rgba(255,255,255,.5)!important;-webkit-text-fill-color:rgba(255,255,255,.5)!important}',
    'html body #view#view#view .mz149-st{font:500 3.05cqw/1.3 "Thmanyah Sans",sans-serif!important;color:rgba(255,255,255,.72)!important;-webkit-text-fill-color:rgba(255,255,255,.72)!important;letter-spacing:0!important;word-spacing:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;max-width:100%!important}',
    'html body #view#view#view .mz149-st strong{margin-inline-start:1.1cqw!important;word-spacing:0!important;color:var(--z9-hbtn)!important;-webkit-text-fill-color:var(--z9-hbtn)!important;font-weight:700!important}',
    'html body #view#view#view .mz149-slide.deal .mz149-btn{position:static!important;width:auto!important;height:9cqw!important;padding:0 4.6cqw!important;margin-top:1cqw!important;gap:2.4cqw!important}',
    'html body #view#view#view .mz149-im{position:absolute!important;left:-6cqw!important;top:50%!important;width:66cqw!important;height:66cqw!important;margin-top:-35cqw!important;border-radius:50%!important;background:radial-gradient(circle at 50% 50%,#fff 0 50%,rgba(255,255,255,.6) 58%,rgba(255,255,255,0) 70%)!important;display:grid!important;place-items:center!important;z-index:2!important;overflow:visible!important}',
    'html body #view#view#view .mz149-im::before{content:""!important;position:absolute!important;inset:-8%!important;border-radius:50%!important;background:radial-gradient(circle,var(--z9-hglow) 0 40%,transparent 70%)!important;z-index:-1!important;opacity:.9!important}',
    'html body #view#view#view .mz149-im img{width:70%!important;height:70%!important;object-fit:contain!important;-webkit-mask-image:radial-gradient(closest-side,#000 82%,transparent 100%)!important;mask-image:radial-gradient(closest-side,#000 82%,transparent 100%)!important;will-change:transform!important}',
    'html body #view#view#view .mz149-slide.on .mz149-im img{animation:mz149float 5s ease-in-out infinite!important}',
    '@keyframes mz149float{0%,100%{transform:translate3d(0,0,0) rotate(-2deg) scale(1)}50%{transform:translate3d(0,-3%,0) rotate(2deg) scale(1.04)}}',
    '@media (prefers-reduced-motion:reduce){html body #view#view#view .mz149-slide .mz149-im img{animation:none!important}}',
    'html body #view#view#view .mz149-sv{position:absolute!important;top:13cqw!important;left:12cqw!important;z-index:3!important;padding:1.4cqw 2.4cqw!important;border-radius:3cqw!important;background:#FF4D4F!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 3cqw/1 "Thmanyah Sans",sans-serif!important;word-spacing:0!important;white-space:nowrap!important;box-shadow:0 2cqw 4cqw -2cqw rgba(255,77,79,.8)!important}',
    'html body #view#view#view .mz149-bar{position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:3px!important;background:rgba(255,255,255,.08)!important;z-index:4!important;pointer-events:none!important}',
    'html body #view#view#view .mz149-bar i{display:block!important;height:100%!important;width:100%!important;background:var(--z9-hbtn)!important;transform-origin:right center!important;transform:scaleX(0)!important}',
    'html body #view#view#view .mz149-bar i.run{animation:mz149bar 5s linear forwards!important}',
    '@keyframes mz149bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}',
    ':root{--z9-hglow:rgba(61,220,132,.28);--z9-hd1:#0a3a26}',
    'html[data-brand=lavender]{--z9-hglow:rgba(166,115,242,.34);--z9-hd1:#24164a}',
    'html body #view#view#view .mz149-slide.art{background:var(--z9-hd1)!important}',
    'html body #view#view#view .mz149-bgi{position:absolute!important;inset:0!important;overflow:hidden!important;z-index:0!important}',
    'html body #view#view#view .mz149-bgi img{width:100%!important;height:100%!important;object-fit:cover!important;object-position:left center!important;transform:scale(1.02)!important;transform-origin:22% 55%!important;display:block!important}',
    'html body #view#view#view .mz149-slide.art.on .mz149-bgi img{animation:mz149kb 7s ease-out both!important}',
    'html body #view#view#view .mz149-hero.off .mz149-slide *{animation-play-state:paused!important}',
    '@keyframes mz149kb{from{transform:scale(1.02)}to{transform:scale(1.09) translate3d(1.5%,-1%,0)}}',
    'html body #view#view#view .mz149-slide.art .mz149-bgi::after{content:""!important;position:absolute!important;inset:0!important;background:linear-gradient(270deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,.25) 38%,rgba(0,0,0,0) 62%)!important;pointer-events:none!important}',
    'html body #view#view#view .mz149-slide.art .mz149-dl{z-index:2!important}',
    'html body #view#view#view .mz149-slide.art .mz149-dt{width:48cqw!important}',
    'html body #view#view#view .mz149-slide.art .mz149-sv{top:auto!important;bottom:13cqw!important;left:5cqw!important}',
    'html body #view#view#view .mz149-slide.art.on .mz149-dt>*{animation:mz149up .6s cubic-bezier(.32,.72,0,1) both!important}',
    'html body #view#view#view .mz149-slide.art.on .mz149-dt>*:nth-child(2){animation-delay:.06s!important}html body #view#view#view .mz149-slide.art.on .mz149-dt>*:nth-child(3){animation-delay:.12s!important}html body #view#view#view .mz149-slide.art.on .mz149-dt>*:nth-child(4){animation-delay:.18s!important}html body #view#view#view .mz149-slide.art.on .mz149-dt>*:nth-child(5){animation-delay:.24s!important}',
    '@keyframes mz149up{from{opacity:0;transform:translate3d(-4cqw,0,0)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){html body #view#view#view .mz149-slide .mz149-bgi img,html body #view#view#view .mz149-slide .mz149-dt>*{animation:none!important}}',
    /* الوضع الليلي: البانر بعرض الشاشة كامل مثل التصميم، ويذوب أعلاه وأسفله في خلفية الصفحة */
    '@media (max-width:759px){html:not([data-mzlight="1"]) body #view#view#view > .mz149-hero{-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 6%,#000 93%,transparent 100%)!important;mask-image:linear-gradient(180deg,transparent 0,#000 6%,#000 93%,transparent 100%)!important;margin-top:-6px!important}}',
    'html body #view#view#view .mz149-btn{transition:transform .18s cubic-bezier(.3,1.4,.5,1),filter .18s ease!important}',
    'html body #view#view#view .mz149-btn:active{transform:scale(.95)!important;filter:brightness(.95)!important}',
    /* الوضع الفاتح: نفس البانر بس كبطاقة بحواف دائرية مثل بقية البطاقات */
    '@media (max-width:759px){html[data-mzlight="1"] body #view#view#view > .mz149-hero{width:auto!important;margin:0 0 16px!important;border-radius:26px!important;box-shadow:0 18px 36px -22px rgba(0,0,0,.55)!important}}',
    '@media (min-width:760px){html body #view#view#view > .mz149-hero{width:auto!important;height:clamp(300px,40vw,520px)!important;margin:0 0 18px!important;border-radius:28px!important;-webkit-mask-image:none!important;mask-image:none!important}html body #view#view#view .mz149-slide{background-size:auto 100%!important}html body #view#view#view .mz149-h{right:48px!important;top:22%!important;font-size:44px!important;line-height:58px!important}html body #view#view#view .mz149-btn{right:48px!important;top:62%!important;width:200px!important;height:56px!important;border-radius:28px!important;font-size:19px!important;gap:14px!important}html body #view#view#view .mz149-btn svg{width:18px!important;height:18px!important}html body #view#view#view .mz149-dots{top:auto!important;bottom:22px!important;gap:8px!important}html body #view#view#view .mz149-dots i{width:9px!important;height:9px!important}html body #view#view#view .mz149-dots i.on{width:28px!important;height:9px!important}}',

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

  /* ------------------------------------------------------------ bottom dock (liquid glass) */
  function svg(p, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var IC = {
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', 2.1),
    home: svg('<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>'),
    cats: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
    offers: svg('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.4"/>'),
    history: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7.5V12l3 2"/>'),
    gear: svg('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', 1.7),
    cart: svg('<path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20.5 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>', 2),
    chev: svg('<path d="M15 5l-7 7 7 7"/>', 2.4),
    camera: svg('<path d="M3.5 8.5A2 2 0 0 1 5.5 6.5h2l1.6-2.2h5.8l1.6 2.2h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.6"/>', 1.9),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4)
  };
  /* ترتيب من اليمين لليسار: بحث | الرئيسية | الأقسام | العروض | السجل | الإعدادات */
  var TABS = [
    { k: 'home', go: '#/', ar: 'الرئيسية', en: 'Home', ic: 'home' },
    { k: 'cats', go: '#/cats', ar: 'الأقسام', en: 'Sections', ic: 'cats' },
    { k: 'offers', go: '#/offers', ar: 'العروض', en: 'Offers', ic: 'offers' },
    { k: 'history', go: '#/history', ar: 'السجل', en: 'History', ic: 'history' }
  ];
  function routeKey() {
    var h = location.hash || '#/';
    if (h === '#/' || h === '#' || h === '') return 'home';
    if (h === '#/cats' || /^#\/(c|g|s)\//.test(h)) return 'cats';
    if (h.indexOf('#/offers') === 0) return 'offers';
    if (h.indexOf('#/history') === 0) return 'history';
    if (h.indexOf('#/search') === 0) return 'search';
    if (h.indexOf('#/settings') === 0 || h === '#/fav' || h === '#/add') return 'settings';
    if (h.indexOf('#/family') === 0) return 'cart';
    return '';
  }
  var dock = null, dockKey = '';

  function buildDock() {
    var en = isEn();
    var tabs = TABS.map(function (t, i) {
      return '<a class="ti" data-k="' + t.k + '" href="' + t.go + '" style="right:calc(62px + var(--sw) * ' + i + ');width:var(--sw)" aria-label="' + (en ? t.en : t.ar) + '">' + IC[t.ic] + '<span>' + (en ? t.en : t.ar) + '</span></a>';
    }).join('');
    var el = D.createElement('div');
    el.id = 'mzDock';
    el.innerHTML =
      '<label class="gl srch"><span class="si">' + IC.search + '</span><input id="mzDockQ" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="' + (en ? 'Search a product, brand or barcode…' : 'ابحث عن منتج أو باركود…') + '" aria-label="' + (en ? 'Search' : 'بحث') + '"><button class="sx" type="button" aria-label="' + (en ? 'Clear' : 'مسح') + '">' + IC.x + '</button></label>' +
      '<div class="gl tabs"><span class="sel"></span>' + tabs + '</div>' +
      '<div class="circ r"><div class="gl"></div><a class="ti" data-k="camera" href="#/photo" aria-label="' + (en ? 'Photo' : 'تصوير') + '">' + IC.camera + '<span>' + (en ? 'Photo' : 'تصوير') + '</span></a></div>' +
      '<div class="circ l"><div class="gl"></div><a class="ti" data-k="settings" href="#/settings" aria-label="' + (en ? 'Settings' : 'الإعدادات') + '">' + IC.gear + '<span>' + (en ? 'Settings' : 'الإعدادات') + '</span></a></div>';
    el.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      e.preventDefault(); tap();
      var go = a.getAttribute('href');
      if (go === '#/photo') { openCam(); return; }
      if (location.hash !== go) location.hash = go; else { var sc = D.getElementById('scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    D.body.appendChild(el);
    return el;
  }

  function openCam() {
    try { if (typeof openPhotoCamera === 'function') { openPhotoCamera(); return; } } catch (e) {}
    try { var f = D.getElementById('photoCam'); if (f) { f.click(); return; } } catch (e) {}
    try { var b = D.getElementById('photoBtn'); b && b.click(); } catch (e) {}
  }
  function isHomeRoute() { var h = location.hash || '#/'; return h === '#/' || h === '#' || h === ''; }
  function pushSearch(v) {
    var apply = function () {
      try { var q = D.getElementById('q'); if (q && q.value !== v) q.value = v; } catch (e) {}
      try { if (typeof runSearchSoon === 'function') runSearchSoon(v); else if (typeof runSearch === 'function') runSearch(v); } catch (e) {}
      try { var sc = D.getElementById('scroll'); if (sc && v) sc.scrollTop = 0; } catch (e) {}
    };
    if (!isHomeRoute()) { location.hash = '#/'; setTimeout(apply, 120); setTimeout(apply, 400); } else apply();
  }
  function wireSearch(el) {
    var inp = el.querySelector('#mzDockQ'), box = el.querySelector('.srch'), x = el.querySelector('.sx');
    inp.addEventListener('focus', function () { el.classList.add('typing'); setMin(false); });
    inp.addEventListener('blur', function () { setTimeout(function () { el.classList.remove('typing'); }, 60); });
    inp.addEventListener('input', function () { box.classList.toggle('has', !!inp.value); pushSearch(inp.value); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    x.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); inp.value = ''; box.classList.remove('has'); pushSearch(''); inp.focus(); });
  }

  /* زجاج سائل حقيقي: انكسار الحواف عبر feDisplacementMap على الخلفية (Chromium/WebView).
     الخرائط تُولَّد مرة واحدة لكل مقاس، ولا شيء يتحرك في الخلفية، فالتكلفة ثابتة وخفيفة. */
  var lgSvg = null, lgMaps = {};
  function lgMap(w, h) {
    var key = w + 'x' + h; if (lgMaps[key]) return lgMaps[key];
    var c = D.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    var r = Math.min(h, w) / 2, band = Math.max(8, Math.min(r * 0.62, 18));
    var cx0 = r, cx1 = w - r, cy = h / 2;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var px = x + .5, py = y + .5;
      var kx = Math.max(cx0, Math.min(cx1, px)), dx = px - kx, dy = py - cy, dist = Math.sqrt(dx * dx + dy * dy);
      var edge = r - dist, i = (y * w + x) * 4, vx = 0, vy = 0;
      if (edge < band && dist > 0.001) {
        var t = Math.max(0, Math.min(1, 1 - edge / band)), m = t * t * (3 - 2 * t);
        vx = -(dx / dist) * m; vy = -(dy / dist) * m;
      }
      d[i] = 128 + vx * 127; d[i + 1] = 128 + vy * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return (lgMaps[key] = c.toDataURL('image/png'));
  }
  function lgApply(el, id) {
    if (!el || H.getAttribute('data-perf') === 'low') return;
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (w < 20 || h < 20) return;
    if (!lgSvg) {
      lgSvg = D.createElementNS('http://www.w3.org/2000/svg', 'svg');
      lgSvg.setAttribute('width', '0'); lgSvg.setAttribute('height', '0'); lgSvg.setAttribute('aria-hidden', 'true');
      lgSvg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      D.body.appendChild(lgSvg);
    }
    var sig = w + 'x' + h; if (el.__lg === sig) return; el.__lg = sig;
    var f = lgSvg.querySelector('#' + id);
    if (f) f.remove();
    var scale = Math.round(Math.min(h, 60) * 0.5);
    lgSvg.insertAdjacentHTML('beforeend',
      '<filter id="' + id + '" x="0" y="0" width="' + w + '" height="' + h + '" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
      '<feImage href="' + lgMap(w, h) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="m"/>' +
      '<feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="b"/>' +
      '<feDisplacementMap in="b" in2="m" scale="' + scale + '" xChannelSelector="R" yChannelSelector="G"/></filter>');
    var v = 'url(#' + id + ') saturate(1.65) brightness(1.06)';
    el.style.backdropFilter = v; el.style.webkitBackdropFilter = v;
    if (el.style.backdropFilter || el.style.webkitBackdropFilter) el.classList.add('lg');
  }
  function lgAll() {
    /* v130: إن وُجدت طبقة mz-2152 فهي تتولى زجاج الشريط (الانكسار + المظهر) */
    if (!dock || window.__mz2152lg) return;
    lgApply(dock.querySelector('.srch'), 'mzLGs');
    lgApply(dock.querySelector('.tabs'), 'mzLGt');
    var cs = dock.querySelectorAll('.circ .gl');
    lgApply(cs[0], 'mzLGr'); lgApply(cs[1], 'mzLGl');
  }

  function sizeDock() {
    if (!dock) return;
    var w = dock.clientWidth || 388;
    dock.style.setProperty('--sw', ((w - 124) / 4).toFixed(2) + 'px');
    setTimeout(lgAll, 50); setTimeout(lgAll, 520);
  }

  function markDock() {
    var k = routeKey();
    if (k === dockKey) return;
    dockKey = k;
    var items = dock.querySelectorAll('.ti');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('on', items[i].getAttribute('data-k') === k);
    dock.querySelector('.circ.l').classList.toggle('on-sel', k === 'settings');
    var sel = dock.querySelector('.tabs .sel'), idx = -1;
    for (var j = 0; j < TABS.length; j++) if (TABS[j].k === k) idx = j;
    if (idx < 0) { sel.style.opacity = '0'; return; }
    sel.style.opacity = '1';
    sel.style.width = 'calc(var(--sw) - 8px)';
    sel.style.transform = 'translate3d(calc(-62px - var(--sw) * ' + idx + ' - 4px),0,0)';
  }

  var lastY = 0, lastT = null, scrollQueued = false, minState = false;
  function setMin(v) { if (v === minState) return; minState = v; dock.classList.toggle('min', v); }
  function onScroll(e) {
    var t = e.target === D ? (D.scrollingElement || D.documentElement) : e.target;
    if (!t || t.nodeType !== 1 || (t.id !== 'scroll' && t !== D.scrollingElement && t !== D.documentElement)) return;
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      var y = t.scrollTop || 0;
      if (t !== lastT) { lastT = t; lastY = y; return; }
      var dy = y - lastY;
      if (y < 40) setMin(false);
      else if (dy > 6 && y > 90) setMin(true);
      else if (dy < -10) setMin(false);
      if (Math.abs(dy) > 6 || y < 40) lastY = y;
    });
  }

  function ensureDock() {
    if (!D.body) return;
    if (!dock || !D.body.contains(dock)) {
      dock = buildDock(); dockKey = ''; wireSearch(dock);
      sizeDock();
    }
    markDock();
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
  var timer = null, HERO_SIG = 'v5';
  function brandDir() { return H.getAttribute('data-brand') === 'lavender' ? 'lavender' : 'emerald'; }

  var dealsCache = null, dealsN = -1, dealsAt = 0;
  function topDeals() {
    var n = catalogSize();
    if (dealsCache && dealsN === n && Date.now() - dealsAt < 600000) return dealsCache;
    var out = [];
    try {
      var list = dealsSorted();
      for (var i = 0; i < list.length && out.length < 6; i++) {
        var l = list[i];
        if (!l || !l.p || !l.p.img || !(l.spread > 0) || !(l.max > 0) || !l.c || l.c.length < 2) continue;
        if (l.spread / l.max > 0.6) continue;          /* نفس فلتر صفحة العروض: نستبعد الفروقات غير المنطقية */
        if (l.c[0].trust < 40) continue;
        var hi = l.c[l.c.length - 1];
        out.push({ g: l.p.g || l.p.id, title: l.p.title, img: l.p.img, lo: l.best.price, store: l.best.store, hi: l.max, hiStore: hi && hi.store, save: l.spread, n: l.c.length });
      }
    } catch (e) {}
    dealsCache = out; dealsN = n; dealsAt = Date.now();
    return out;
  }
  var DEAL_ART = { 'expanded-26433': 1, 'expanded-18708': 1, 'expanded-22484': 1, 'expanded-22043': 1, 'expanded-48327': 1, 'expanded-27736': 1 };
  function dealSlide(d, i) {
    var en = isEn(), cur = en ? 'SAR' : 'ر.س', art = DEAL_ART[d.g];
    var text = '<div class="mz149-dt">' +
      '<span class="mz149-tag"><i></i>' + (en ? 'Biggest price gap' : 'أكبر فرق في السعر') + '</span>' +
      '<h3 class="mz149-nm">' + esc(d.title) + '</h3>' +
      '<div class="mz149-pp"><b>' + fmt(d.lo) + '</b><em>' + cur + '</em><s>' + fmt(d.hi) + '</s></div>' +
      '<div class="mz149-st">' + (en ? 'Cheapest at' : 'الأرخص في') + '<strong>' + esc(d.store) + '</strong></div>' +
      '<span class="mz149-btn"><span>' + (en ? 'Compare prices' : 'قارن الأسعار') + '</span>' + CHEV + '</span></div>';
    var save = '<span class="mz149-sv">' + (en ? 'Save ' : 'وفّر ') + fmt(d.save) + '</span>';
    if (art) {
      var src = heroBase() + 'hero/deals/' + d.g + '-' + brandDir() + '.webp';
      return '<div class="mz149-slide deal art" data-g="' + esc(d.g) + '" role="link" aria-label="' + esc(d.title) + '">' +
        '<div class="mz149-bgi"><img src="' + src + '" alt="" decoding="async"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '></div>' +
        '<div class="mz149-dl">' + text + save + '</div></div>';
    }
    return '<div class="mz149-slide deal" data-g="' + esc(d.g) + '" role="link" aria-label="' + esc(d.title) + '"><div class="mz149-dl">' + text +
      '<div class="mz149-im"><img src="' + esc(d.img) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'">' + save + '</div></div></div>';
  }
  function heroHtml() {
    var deals = topDeals();
    if (!deals.length) {
      var en = isEn(), base = heroBase() + 'hero/' + brandDir() + '/', s0 = SLIDES[0];
      return '<div class="mz149-track"><div class="mz149-slide" data-go="' + esc(s0.go) + '" style="background-image:url(\'' + base + s0.img + '\')"><h2 class="mz149-h">' + (en ? s0.en : s0.h) + '</h2><a class="mz149-btn" href="' + esc(s0.go) + '"><span>' + (en ? s0.ben : s0.b) + '</span>' + CHEV + '</a></div></div><div class="mz149-dots"><i class="on"></i></div><div class="mz149-bar"><i></i></div>';
    }
    var slides = deals.map(dealSlide);
    var dots = slides.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('');
    return '<div class="mz149-track">' + slides.join('') + '</div><div class="mz149-dots">' + dots + '</div><div class="mz149-bar"><i></i></div>';
  }

  function wire(hero) {
    var track = hero.querySelector('.mz149-track'); if (!track) return;
    var dots = hero.querySelectorAll('.mz149-dots i'), n = track.children.length, idx = 0, hold = 0;
    function cur() { var w = track.clientWidth || 1; return Math.max(0, Math.min(n - 1, Math.round(Math.abs(track.scrollLeft) / w))); }
    var bar = hero.querySelector('.mz149-bar i');
    function runBar() { if (!bar) return; bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); }
    function mark(i) { idx = i; for (var d = 0; d < dots.length; d++) dots[d].className = d === i ? 'on' : ''; for (var q = 0; q < track.children.length; q++) track.children[q].classList.toggle('on', q === i); runBar(); }
    runBar(); if (track.children[0]) track.children[0].classList.add('on');
    function go(i) { var w = track.clientWidth; var rtl = getComputedStyle(track).direction === 'rtl'; track.scrollTo({ left: (rtl ? -1 : 1) * i * w, behavior: 'smooth' }); }
    track.addEventListener('scroll', function () { var c = cur(); if (c !== idx) mark(c); }, { passive: true });
    ['touchstart', 'pointerdown'].forEach(function (ev) { track.addEventListener(ev, function () { hold = Date.now(); }, { passive: true }); });
    track.addEventListener('click', function (e) {
      var s = e.target.closest('.mz149-slide'); if (!s) return;
      e.preventDefault(); tap();
      var g = s.getAttribute('data-go'); if (g) { location.hash = g; return; }
      var pg = s.getAttribute('data-g'); if (pg) location.hash = '#/p/' + encodeURIComponent(pg);
    });
    var vis = true;
    if ('IntersectionObserver' in window) {
      try { new IntersectionObserver(function (es) { vis = es[0].isIntersecting; hero.classList.toggle('off', !vis); }, { threshold: 0.15 }).observe(hero); } catch (e) {}
    }
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if (!D.body.contains(hero)) { clearInterval(timer); timer = null; return; }
      if (!vis || D.hidden || Date.now() - hold < 7000) { if (bar && Date.now() - hold < 300) bar.classList.remove('run'); return; }
      go((idx + 1) % n);
    }, 5000);
  }

  function isHome() { var h = location.hash || '#/'; return h === '#/' || h === '#' || h === ''; }

  function hideOldDeals(view) {
    var hs = view.querySelectorAll('.sec h2');
    for (var i = 0; i < hs.length; i++) {
      var t = hs[i].textContent || '';
      if (t.indexOf('أكبر فرق في السعر') < 0 && t.indexOf('Biggest price difference') < 0) continue;
      var sec = hs[i].closest('.sec'); if (!sec || sec.style.display === 'none') continue;
      sec.style.display = 'none';
      var nx = sec.nextElementSibling; if (nx && nx.classList.contains('stack')) nx.style.display = 'none';
    }
  }
  function ensureHero() {
    if (!isHome()) return;
    var view = D.getElementById('view'); if (!view) return;
    hideOldDeals(view);
    var sig = HERO_SIG + brandDir() + (isEn() ? 'en' : 'ar') + topDeals().map(function (d) { return d.g; }).join('|');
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

  /* ------------------------------------------------------------ theme switch animation */
  function wrapTheme() {
    /* v130: بدل startViewTransition (يلتقط لقطة للصفحة كاملة — ثقيل جداً في WebView ويسبّب
       تهنيجاً بعد التبديل) نستخدم طبقة واحدة ثابتة بلون الخلفية الهدف: تظهر (opacity) ثم
       يُبدَّل الثيم تحتها في ذروتها ثم تختفي. كلفة ثابتة: طبقة مركّبة واحدة. */
    var orig = window.setTheme;
    if (typeof orig !== 'function' || orig.__mz149) return;
    var busy = 0;
    var w = function (k) {
      var self = this, args = arguments;
      var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
      /* v131: طبقة mz-2152 تتولى التلاشي المتقاطع عبر مراقبة سمات <html> */
      if (window.__mz2152tx || reduce || busy || H.getAttribute('data-perf') === 'low') return orig.apply(self, args);
      var dark = k === 'dark' || (k === 'system' && (function () { try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } })());
      var lav = H.getAttribute('data-brand') === 'lavender';
      var col = dark ? (lav ? '#0d0a1d' : '#05120e') : (lav ? '#f2eefc' : '#edf7f2');
      var ov = D.getElementById('mzThemeVeil');
      if (!ov) {
        ov = D.createElement('div'); ov.id = 'mzThemeVeil'; ov.setAttribute('aria-hidden', 'true');
        ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;opacity:0;will-change:opacity;transform:translateZ(0);transition:opacity .16s ease-out;contain:strict';
        D.body.appendChild(ov);
      }
      busy = 1;
      ov.style.background = col;
      ov.style.transition = 'opacity .16s ease-out';
      void ov.offsetWidth;
      ov.style.opacity = '1';
      setTimeout(function () {
        try { orig.apply(self, args); } catch (e) {}
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          ov.style.transition = 'opacity .22s ease-in';
          ov.style.opacity = '0';
          setTimeout(function () { busy = 0; lgAll(); }, 240);
        }); });
      }, 170);
    };
    w.__mz149 = 1;
    window.setTheme = w;
  }

  /* ------------------------------------------------------------ boot */
  var queued = false;
  function tick() { queued = false; try { wrapTheme(); } catch (e) {} try { ensureDock(); } catch (e) {} try { ensureHero(); } catch (e) {} }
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
    window.addEventListener('hashchange', function () { queue(); if (dock) { setMin(false); } });
    D.addEventListener('scroll', function (e) { if (dock) onScroll(e); }, { capture: true, passive: true });
    window.addEventListener('resize', function () { sizeDock(); }, { passive: true });

    try { new MutationObserver(queue).observe(H, { attributes: true, attributeFilter: ['data-brand', 'data-mzlight', 'lang'] }); } catch (e) {}
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
