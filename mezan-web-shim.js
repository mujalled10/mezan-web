/* Mizan Web shim — polyfills Android-only bridges for standard browsers.
   Loaded first (synchronous) before any other injected script. */
(function () {
  'use strict';
  window.MEZAN_WEB = true;
  /* Live CORS-enabled catalog endpoint (Cloudflare Pages, 58k+ products). */
  window.MEZAN_WEB_CATALOG_URL = 'https://mezan-catalog.pages.dev/catalog-manifest.json';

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
