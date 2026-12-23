/* محمّل Liquid Glass — صغير جداً ويُؤجَّل بعد جاهزية الكتالوج.
 *
 * تحميل حزمة React/WebGL2 أثناء الإقلاع يزيد زمن أول إطار، لذلك لا تُطلب
 * إلا بعد أن يصبح التطبيق جاهزاً (حدث mezan-native-ready) وبعد مهلة قصيرة،
 * وعند سكون المعالج. لو فشل التحميل أو لم يتوفر WebGL2 يبقى التطبيق الأصلي
 * كما هو بلا أي أثر.
 */
(function () {
  'use strict';
  var started = false;

  function inject(tag, attrs, done) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (done) el.onload = done;
    document.head.appendChild(el);
    return el;
  }

  function load() {
    if (started) return;
    started = true;
    if (document.documentElement.getAttribute('data-mizan-glass-off') === '1') return;
    /* v101 (#25268 #25071): أُوقف زجاج WebGL2 نهائياً.
       كانت حزمة React/WebGL2 (441KB) تُهيّئ حلقة رسم مستمرة على منصة GPU
       فتُسخّن الجوال وتنافس إطارات الجزيرة والتمرير، ومردودها البصري زجاج
       على أزرار البطل فقط — والآن CSS يعطي نفس الشكل بتدرّجات rgba + حد مضيء،
       بتكلفة صفرية في الخمول. لإعادة تشغيله يدوياً: data-mizan-glass-off="0". */
    if (document.documentElement.getAttribute('data-mizan-glass-off') !== '0') {
      try { document.documentElement.setAttribute('data-mizan-glass', 'css'); } catch (e) { }
      return;
    }
    inject('link', { rel: 'stylesheet', href: '/glass/mizan-glass.css' });
    inject('script', { src: '/glass/mizan-glass.js' }, function () {
      inject('script', { src: '/glass/mezan-glass-glue.js' });
    });
  }

  function schedule() {
    var go = function () {
      if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 4000 });
      else setTimeout(load, 1200);
    };
    /* 2.12.11 (v100): تهيئة WebGL2 الثقيلة تُؤجّل إلى ما بعد استقرار الواجهة
       (3.5s بعد جاهزية الكتالوج) فلا تنافس أول لمس/تمرير بعد شاشة الترحيب. */
    var DELAY = 3500;
    if (window.__mezanState && window.__mezanState.products > 0) {
      setTimeout(go, DELAY);
    } else {
      window.addEventListener('mezan-native-ready', function () { setTimeout(go, DELAY); }, { once: true });
      setTimeout(go, DELAY + 1900);   /* شبكة أمان لو تأخر الجسر */
    }
  }

  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
})();
