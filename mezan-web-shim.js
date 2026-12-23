/* Mizan Web shim — polyfills Android-only bridges for standard browsers.
   Loaded first (synchronous) before any other injected script. */
(function () {
  'use strict';
  window.MEZAN_WEB = true;
  /* Live CORS-enabled catalog endpoint (Cloudflare Pages, 58k+ products). */
  window.MEZAN_WEB_CATALOG_URL = 'https://mezan-catalog.pages.dev/catalog-manifest.json';


  /* Rewrite root-absolute catalog checks (from app layers) to the live CORS endpoint. */
  try {
    if (typeof window.fetch === 'function' && !window.__mzWebFetch) {
      window.__mzWebFetch = 1;
      var _fetch = window.fetch.bind(window);
      window.fetch = function (input, init) {
        try {
          var u = typeof input === 'string' ? input : (input && input.url) || '';
          var base = location.origin;
          /* /__mzimg هو بروكسي الصور الأصلي في أندرويد — غير موجود على الويب، فلا نرسل طلبًا يرجع 404 */
          if (u.indexOf('/__mzimg') === 0 || u.indexOf(base + '/__mzimg') === 0) {
            return Promise.reject(new TypeError('mzimg proxy is Android-only'));
          }
          if (u === '/catalog-manifest.json' || u.indexOf('/catalog-manifest.json?') === 0 ||
              u === base + '/catalog-manifest.json' || u.indexOf(base + '/catalog-manifest.json?') === 0) {
            var q = u.indexOf('?') >= 0 ? u.slice(u.indexOf('?')) : '';
            return _fetch(window.MEZAN_WEB_CATALOG_URL + q, init);
          }
        } catch (e) {}
        return _fetch(input, init);
      };
    }
  } catch (e) {}

  /* Haptics: map native bridge to navigator.vibrate when available. */
  try {
    if (!window.MizanHaptic) {
      window.MizanHaptic = {
        tap: function (kind) {
          try {
            if (navigator.vibrate) navigator.vibrate(kind === 'heavy' ? 24 : kind === 'light' ? 8 : 14);
          } catch (e) {}
          return true;
        },
        ms: function (ms) {
          try { if (navigator.vibrate) navigator.vibrate(Number(ms) || 12); } catch (e) {}
          return true;
        }
      };
    }
  } catch (e) {}

  /* Clipboard: async Clipboard API bridge (returns true only if accepted). */
  try {
    if (!window.MizanClip) {
      window.MizanClip = {
        copy: function (text) {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(String(text == null ? '' : text));
              return true;
            }
          } catch (e) {}
          return false;
        }
      };
    }
  } catch (e) {}
})();
