/* Mizan × Liquid Glass — وصلة التشغيل.
 *
 * لا تعيد بناء أي شيء: تلفّ دوال ميزان الأصلية (render / toast) لتُركّب طبقة
 * الزجاج فوق DOM الموجود بعد كل رسم، ثم تنسحب تماماً لو لم يتوفر WebGL2 أو فشل
 * تحميل الحزمة — فتعمل الواجهة الأصلية كما هي بلا أي أثر.
 *
 * 2.8.2: أُخرجت عدسة GlassLens من الشريط السفلي نهائياً. كانت تُركَّب فوق
 * «حبة» ميزان الأصلية فتظهر كبسولتان خضراوان في وقت واحد، وعدستها تلتصق
 * بزر «مسح» وتسرق لمس التبويبات المجاورة. الشريط السفلي الآن كبسولة CSS
 * واحدة (mezan-v282.css) وصندوقه لا يحمل أي طبقة زجاجية متحركة.
 * زجاج أزرار البطل وبطاقة المحادثة باقٍ كما هو.
 */
(function () {
  'use strict';

  function boot() {
    var G = window.MizanGlass;
    if (!G || !G.ok || !G.api) return false;
    var api = G.api;

    /* الشريط السفلي: لا عدسة ولا رسم زجاجي فوقه — أبقِه DOM ميزان النقي */
    try { api.syncNav = function () { return false; }; } catch (e) { }

    if (typeof window.toast === 'function' && !window.__mzGlassToast) {
      var origToast = window.toast;
      window.toast = function (text) {
        try {
          /* الجزيرة العلوية هي إشعار ميزان الأساسي (وهي الآن زجاجية).
             GlassToaster لا يظهر إلا حين يُطفئ المستخدم إشعارات الكبسولة،
             فلا يظهر إشعاران لنفس الرسالة ولا تُحجب الواجهة بلوحة كبيرة. */
          var islandOff = false;
          try {
            islandOff = !!(window.__mz78 && typeof window.__mz78.islandOn === 'function'
              && !window.__mz78.islandOn());
          } catch (e2) {}
          if (islandOff && api.toast(text)) return;
        } catch (e) { }
        return origToast.apply(this, arguments);
      };
      window.__mzGlassToast = 1;
    }

    /* تركيب الزجاج على أزرار البطل وحدها — بلا شريط تنقل */
    var mountNoNav = function () {
      try {
        var hero = document.querySelectorAll('.hb2 .hb');
        for (var i = 0; i < hero.length; i++) {
          try {
            api.glassify(hero[i], { material: 'tinted', tint: 0.5,
              optics: { refraction: 1.15, dispersion: 0.15 } });
          } catch (e) { }
        }
      } catch (e) { }
    };

    if (typeof window.render === 'function' && !window.__mzGlassRender) {
      var origRender = window.render;
      window.render = function () {
        var r = origRender.apply(this, arguments);
        setTimeout(mountNoNav, 0);
        return r;
      };
      window.__mzGlassRender = 1;
    }

    /* لا نحمّل الزجاج أثناء الإقلاع: يبدأ بعد ثانية من جاهزية الكتالوج وعند سكون
       المعالج، فلا يؤثر في زمن فتح التطبيق ولا في أول إطار. */
    var startGlass = function () { mountNoNav(); };
    if (window.requestIdleCallback) requestIdleCallback(startGlass, { timeout: 2500 });
    else setTimeout(startGlass, 1200);
    document.documentElement.setAttribute('data-mizan-glass', 'on');
    return true;
  }

  var tries = 0;
  (function wait() {
    if (!boot() && ++tries < 400) setTimeout(wait, 50);
  })();
})();
