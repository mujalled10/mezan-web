/* =====================================================================
   ميزان 2.15.0 — «المساعد الشخصي ومستودع API»
   إعادة تصميم قسم مفاتيح الذكاء الاصطناعي على نمط Infinity AI 5.8.1:
   رأس بأيقونة + خمس بطاقات أكورديون زجاجية مغلقة افتراضيًا:
     1) مواقع إنشاء المفاتيح
     2) مستودع المفاتيح المشفّر (لصق جماعي · اختبار حي · بطاقات قابلة للتنشيط
        · ترتيب · دوران تلقائي عند الخطأ أو نفاد الحصة)
     3) اختيار النماذج والأصوات
     4) اختبار الصوت
     5) إعدادات الصوت والذاكرة
   التخزين:
   - المفتاح «النشط» لكل مزوّد يُكتب دائمًا في التخزين القديم الذي يقرأه
     التطبيق (mizan_keys_v271 + mizan_gemini_key + mizan_groq_key، وMizanPrefs)
     بنفس صيغة mz-2122 — فلا يتغير مسار الطلبات الحالي إطلاقًا.
   - كل المفاتيح (النشطة والاحتياطية) تُحفظ في المستودع mizan_vault_v2150
     مشفّرة AES-256-GCM عبر WebCrypto (مفتاح غير قابل للتصدير في IndexedDB،
     وبديل بمفتاح محلي إن تعذّر IndexedDB).
   - الدوران: مراقبة ردود fetch لمضيفات Gemini/Groq/OpenRouter/ElevenLabs؛ عند
     401/403/429/402 للمفتاح النشط يُنقل التطبيق للمفتاح التالي الصالح.
   لا يوجد أي مفتاح API مكتوب في هذا الملف.
   ===================================================================== */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.__mz2150) return;
  W.__mz2150 = 1;
  var VER = "2.15.0";

  /* ------------------------------------------------------------ أدوات */
  function en() { try { return String((typeof LANG !== "undefined" && LANG) || D.documentElement.lang || "ar").toLowerCase() === "en"; } catch (e) { return false; } }
  function t(ar, e) { return en() ? (e || ar) : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function prefSet(k, v) {
    try { if (typeof W.prefSet === "function") { W.prefSet(k, v); return; } } catch (e) {}
    try { W.MizanPrefs && W.MizanPrefs.set && W.MizanPrefs.set(k, v); } catch (e) {}
  }
  function prefDel(k) {
    try { if (typeof W.prefRemove === "function") { W.prefRemove(k); return; } } catch (e) {}
    try { W.MizanPrefs && W.MizanPrefs.remove && W.MizanPrefs.remove(k); } catch (e) {}
  }
  function prefGet(k) { try { return W.MizanPrefs && W.MizanPrefs.get ? String(W.MizanPrefs.get(k) || "") : ""; } catch (e) { return ""; } }
  function toast(s) { try { if (typeof W.toast === "function") W.toast(s); } catch (e) {} }
  function haptic() { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} }
  function tail(k) { k = String(k || ""); return k.length > 4 ? k.slice(-4) : "••••"; }
  function now() { return Date.now(); }

  /* تنظيف المفتاح — نفس قواعد mz-2122 (N/re) حتى يطابق ما يقرأه التطبيق */
  function cleanKey(v) {
    var s = String(v == null ? "" : v);
    for (var i = 0; i < 3; i++) {
      s = s.trim(); if (!s) return "";
      if (/^".*"$/.test(s) || /^'.*'$/.test(s)) { try { var j = JSON.parse(s); if (typeof j === "string") { s = j; continue; } } catch (e) {} s = s.slice(1, -1); }
      break;
    }
    s = s.replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00A0]/g, "").replace(/^Bearer\s+/i, "");
    if (/[?&]key=/.test(s)) s = s.replace(/^.*[?&]key=/, "");
    s = s.replace(/[&#].*$/, "").replace(/\s+/g, "");
    if (!s || s.length < 15 || /[•·∙◦‣▪●◆…]/.test(s) || !/^[A-Za-z0-9._\-]+$/.test(s) || /^\d+$/.test(s)) return "";
    return s;
  }

  /* ------------------------------------------------------------ المزوّدون */
  var PROV = {
    gemini: { label: "Gemini", dot: "#7FB2E5", cap: t("تصوير · قراءة صور · صوت", "Photo · vision · voice") },
    groq: { label: "Groq", dot: "#F0C46A", cap: t("محادثة · صوت سعودي", "Chat · Saudi voice") },
    openrouter: { label: "OpenRouter", dot: "#B59CFF", cap: t("بديل المحادثة", "Chat fallback") },
    elevenlabs: { label: "ElevenLabs", dot: "#EA6676", cap: t("قراءة نص (TTS)", "Text to speech") },
    humain: { label: "HUMAIN", dot: "#35C79A", cap: t("صوت سعودي", "Saudi voice") }
  };
  var ORDER = ["gemini", "groq", "openrouter", "elevenlabs", "humain"];
  var LEGACY_SINGLE = { gemini: "mizan_gemini_key", groq: "mizan_groq_key" };

  function detect(k) {
    k = String(k || "");
    if (/^AIza/.test(k) || /^AQ\./.test(k)) return "gemini";
    if (/^gsk_/.test(k)) return "groq";
    if (/^sk-or-/.test(k)) return "openrouter";
    if (/^sk_/.test(k) || /^[a-f0-9]{32}$/.test(k)) return "elevenlabs";
    return "";
  }
  var KEY_RX = /(AQ\.[A-Za-z0-9_\-]{16,}|AIza[A-Za-z0-9_\-]{16,}|sk-or-[A-Za-z0-9_\-]{16,}|gsk_[A-Za-z0-9_\-]{16,}|sk_[A-Za-z0-9_\-]{16,})/g;
  function extractKeys(raw) {
    var out = [], seen = {};
    function add(k) { k = cleanKey(k); if (k && !seen[k]) { seen[k] = 1; out.push(k); } }
    String(raw || "").split(/[\s,;،؛|]+/).forEach(function (tok) {
      var x = tok.trim().replace(/^["'`()\[\]{}<>.,;:]+|["'`()\[\]{}<>,;:]+$/g, "");
      if (!x) return;
      var m = x.match(/(AQ\.[A-Za-z0-9_\-]{16,}|AIza[A-Za-z0-9_\-]{16,}|sk-or-[A-Za-z0-9_\-]{16,}|gsk_[A-Za-z0-9_\-]{16,}|sk_[A-Za-z0-9_\-]{16,})/);
      if (m) { add(m[1]); return; }
      if (x.length >= 20 && /^[A-Za-z0-9_\-.]{20,}$/.test(x)) add(x);
    });
    (String(raw || "").match(KEY_RX) || []).forEach(add);
    return out;
  }

  /* ------------------------------------------------------------ التخزين القديم (ما يقرأه التطبيق) */
  var LEG = "mizan_keys_v271";
  function legacyObj() {
    var s = lsGet(LEG) || prefGet(LEG);
    if (!s) return {};
    try { var o = JSON.parse(s); if (typeof o === "string") o = JSON.parse(o); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function legacyGet(p) {
    try { if (typeof W.mz2122Key === "function") { var k = cleanKey(W.mz2122Key(p)); if (k) return k; } } catch (e) {}
    var c = [legacyObj()[p]];
    if (LEGACY_SINGLE[p]) { c.push(lsGet(LEGACY_SINGLE[p])); c.push(prefGet(LEGACY_SINGLE[p])); }
    for (var i = 0; i < c.length; i++) { var k2 = cleanKey(c[i]); if (k2) return k2; }
    return "";
  }
  function afterLegacyChange(p) {
    if (p === "gemini") {
      lsDel("mizan_gemini_rejected_at"); lsDel("mizan_gemini_bad");
      try { W._gModels = null; } catch (e) {}
      try { if (W.__mz2122photo) W.__mz2122photo.authFail = 0; } catch (e) {}
      try { typeof W.clearGeminiCache === "function" && W.clearGeminiCache(); } catch (e) {}
    }
    try { typeof W.mz2122PaintKeys === "function" && W.mz2122PaintKeys(); } catch (e) {}
    try { W.dispatchEvent(new CustomEvent("mz124keys", { detail: { vault: 1, provider: p } })); } catch (e) {}
  }
  /* يكتب المفتاح النشط بنفس صيغة mz-2122 (M) — أو يحذفه حين لا يبقى أي مفتاح للمزوّد */
  function legacyWrite(p, key) {
    var o = legacyObj();
    if (key) o[p] = key; else o[p] = "";
    var s = JSON.stringify(o);
    lsSet(LEG, s); prefSet(LEG, s);
    if (LEGACY_SINGLE[p]) {
      if (key) { lsSet(LEGACY_SINGLE[p], JSON.stringify(key)); prefSet(LEGACY_SINGLE[p], JSON.stringify(key)); }
      else { lsDel(LEGACY_SINGLE[p]); prefDel(LEGACY_SINGLE[p]); }
    }
    if (p === "openrouter" && !key) { lsDel("mizan_openrouter_key"); prefDel("mizan_openrouter_key"); }
    afterLegacyChange(p);
  }

  /* ------------------------------------------------------------ التشفير AES-256-GCM */
  var VAULT = "mizan_vault_v2150", FBK = "mizan_vault_fb_v2150";
  var subtle = (W.crypto && W.crypto.subtle) || null;
  function b64(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s) { var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
  var _idbKeyP = null;
  function idbKey() {
    if (_idbKeyP) return _idbKeyP;
    _idbKeyP = new Promise(function (res) {
      var done = false; function fin(v) { if (!done) { done = true; if (!v) _idbKeyP = null; res(v); } }
      setTimeout(function () { fin(null); }, 8000);
      try {
        if (!subtle || !W.indexedDB) return fin(null);
        var rq = W.indexedDB.open("mz150vault", 1);
        rq.onupgradeneeded = function () { try { rq.result.createObjectStore("k"); } catch (e) {} };
        rq.onerror = function () { fin(null); };
        rq.onsuccess = function () {
          var db = rq.result;
          try {
            var g = db.transaction("k", "readonly").objectStore("k").get("aes");
            g.onsuccess = function () {
              if (g.result) return fin(g.result);
              subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]).then(function (key) {
                try {
                  var tx = db.transaction("k", "readwrite"); tx.objectStore("k").put(key, "aes");
                  tx.oncomplete = function () { fin(key); }; tx.onerror = function () { fin(null); };
                } catch (e) { fin(null); }
              }, function () { fin(null); });
            };
            g.onerror = function () { fin(null); };
          } catch (e) { fin(null); }
        };
      } catch (e) { fin(null); }
    });
    return _idbKeyP;
  }
  function fbKey() {
    if (!subtle) return Promise.resolve(null);
    var raw = lsGet(FBK), bytes;
    if (raw) { try { bytes = unb64(raw); } catch (e) { bytes = null; } }
    if (!bytes || bytes.length !== 32) { bytes = new Uint8Array(32); W.crypto.getRandomValues(bytes); lsSet(FBK, b64(bytes)); }
    return subtle.importKey("raw", bytes, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]).catch(function () { return null; });
  }
  var cryptoMode = "";
  function encrypt(plain) {
    if (!subtle) { cryptoMode = "p1"; return Promise.resolve("p1:" + btoa(unescape(encodeURIComponent(plain)))); }
    return idbKey().then(function (k) {
      var pre = "k1:";
      if (!k) { pre = "f1:"; return fbKey().then(function (fk) { return [pre, fk]; }); }
      return [pre, k];
    }).then(function (pk) {
      if (!pk[1]) { cryptoMode = "p1"; return "p1:" + btoa(unescape(encodeURIComponent(plain))); }
      var iv = new Uint8Array(12); W.crypto.getRandomValues(iv);
      return subtle.encrypt({ name: "AES-GCM", iv: iv }, pk[1], new TextEncoder().encode(plain)).then(function (ct) {
        var all = new Uint8Array(12 + ct.byteLength); all.set(iv, 0); all.set(new Uint8Array(ct), 12);
        cryptoMode = pk[0].slice(0, 2);
        return pk[0] + b64(all.buffer);
      });
    });
  }
  function decrypt(blob) {
    blob = String(blob || "");
    if (blob.indexOf("p1:") === 0) { cryptoMode = "p1"; try { return Promise.resolve(decodeURIComponent(escape(atob(blob.slice(3))))); } catch (e) { return Promise.resolve(null); } }
    var pre = blob.slice(0, 3);
    if ((pre !== "k1:" && pre !== "f1:") || !subtle) return Promise.resolve(null);
    var kp = pre === "k1:" ? idbKey() : fbKey();
    return kp.then(function (k) {
      if (!k) return null;
      var all = unb64(blob.slice(3));
      return subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, k, all.slice(12)).then(function (pt) {
        cryptoMode = pre.slice(0, 2);
        return new TextDecoder().decode(pt);
      });
    }).catch(function () { return null; });
  }

  /* ------------------------------------------------------------ المستودع */
  var S = { keys: [], loop: true, loaded: false, note: "", noteAt: 0 };
  var _saveChain = Promise.resolve();
  function uid() { return "k" + Math.random().toString(36).slice(2, 10); }
  function save() {
    var data = JSON.stringify({ v: 1, loop: S.loop, keys: S.keys });
    _saveChain = _saveChain.then(function () { return encrypt(data); }).then(function (blob) { lsSet(VAULT, blob); }).catch(function () {});
    return _saveChain;
  }
  function byProv(p) { return S.keys.filter(function (k) { return k.provider === p; }); }
  function eff(k) {
    if (k.status === "invalid") return "invalid";
    if (k.cool && k.cool > now()) return "cooldown";
    return k.status === "active" ? "active" : "standby";
  }
  function activeOf(p) { var l = byProv(p); for (var i = 0; i < l.length; i++) if (l[i].status === "active") return l[i]; return null; }
  /* مفتاح نشط واحد لكل مزوّد = نقطة بداية الدوران؛ يُكتب في التخزين القديم */
  function normalize(p) {
    var l = byProv(p), act = null;
    l.forEach(function (k) { if (k.status === "active") { if (!act && k.status !== "invalid") act = k; else k.status = "standby"; } });
    if (!act) { for (var i = 0; i < l.length; i++) if (l[i].status !== "invalid" && !(l[i].cool > now())) { act = l[i]; break; } }
    if (!act) { for (var j = 0; j < l.length; j++) if (l[j].status !== "invalid") { act = l[j]; break; } }
    if (act) act.status = "active";
    return act;
  }
  function syncLegacy(p) {
    var act = normalize(p);
    var cur = legacyGet(p);
    if (act) { if (cur !== act.key) legacyWrite(p, act.key); }
    else if (!byProv(p).length) { if (cur) legacyWrite(p, ""); }
    /* كل مفاتيح المزوّد غير صالحة: نترك المفتاح القديم كما هو (لا نحذف ما لم يحذفه المستخدم) */
  }
  function setActive(id) {
    var k = S.keys.filter(function (x) { return x.id === id; })[0];
    if (!k || k.status === "invalid") return false;
    byProv(k.provider).forEach(function (x) { if (x.status === "active") x.status = "standby"; });
    k.status = "active"; k.cool = 0;
    syncLegacy(k.provider); save();
    return true;
  }
  function removeKey(id) {
    var k = S.keys.filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    S.keys = S.keys.filter(function (x) { return x.id !== id; });
    syncLegacy(k.provider); save();
  }
  function moveKey(id, d) {
    var k = S.keys.filter(function (x) { return x.id === id; })[0]; if (!k) return;
    var l = byProv(k.provider), i = l.indexOf(k), j = i + d;
    if (j < 0 || j >= l.length) return;
    var a = S.keys.indexOf(l[i]), b = S.keys.indexOf(l[j]);
    S.keys[a] = l[j]; S.keys[b] = l[i];
    save();
  }
  function addKey(key, provider, probe) {
    var ex = S.keys.filter(function (x) { return x.key === key; })[0];
    var e = ex || { id: uid(), key: key, provider: provider, status: "standby", lat: 0, cool: 0, at: 0, err: "" };
    e.provider = provider;
    if (probe) {
      e.lat = probe.lat || 0; e.at = now(); e.err = probe.ok ? "" : (probe.msg || "");
      e.cool = probe.cool ? now() + probe.cool : 0;
      e.status = probe.ok ? "active" : (probe.invalid ? "invalid" : "standby");
    }
    if (!ex) S.keys.push(e);
    if (e.status === "active") byProv(provider).forEach(function (x) { if (x !== e && x.status === "active") x.status = "standby"; });
    return e;
  }
  /* استيراد المفاتيح المحفوظة سابقًا (أو المضافة من واجهة أخرى) — المفتاح القديم يبقى النشط */
  function importLegacy() {
    var changed = false;
    ORDER.forEach(function (p) {
      var k = legacyGet(p);
      if (!k) return;
      var e = S.keys.filter(function (x) { return x.key === k; })[0];
      if (!e) {
        e = { id: uid(), key: k, provider: p, status: "active", lat: 0, cool: 0, at: 0, err: "" };
        byProv(p).forEach(function (x) { if (x.status === "active") x.status = "standby"; });
        S.keys.push(e); changed = true;
      } else if (e.status !== "active" && e.status !== "invalid") {
        byProv(p).forEach(function (x) { if (x.status === "active") x.status = "standby"; });
        e.status = "active"; changed = true;
      }
    });
    if (changed) save();
    return changed;
  }
  var _loadP = null;
  function load() {
    if (_loadP) return _loadP;
    var blob = lsGet(VAULT);
    _loadP = (blob ? decrypt(blob).then(function (x) {
      /* محاولة ثانية قبل اعتبار المستودع غير مقروء (IndexedDB قد يتأخر عند الإقلاع) */
      return x != null ? x : new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return decrypt(blob); });
    }) : Promise.resolve("")).then(function (txt) {
      if (blob && txt == null) { lsSet(VAULT + "_unreadable", blob); S.unreadable = true; }
      if (txt) {
        try {
          var o = JSON.parse(txt);
          S.keys = (o.keys || []).filter(function (k) { return k && k.key && PROV[k.provider]; });
          S.loop = o.loop !== false;
        } catch (e) {}
      }
      S.loaded = true;
      importLegacy();
      ORDER.forEach(function (p) { if (byProv(p).length) normalize(p); });
      return S;
    }).catch(function () { S.loaded = true; importLegacy(); return S; });
    return _loadP;
  }

  /* ------------------------------------------------------------ الاتصال والاختبار الحي */
  var origFetch = W.fetch ? W.fetch.bind(W) : null;
  function req(url, opt) {
    opt = opt || {};
    var api = W.__mz2120ai;
    if (api && typeof api.net === "function") {
      return api.net(url, { method: opt.method || "GET", headers: opt.headers || {}, body: opt.body, timeout: opt.timeout || 12000 })
        .then(function (r) { return { status: r.status, body: String(r.body || "") }; });
    }
    if (!origFetch) return Promise.reject(new Error("no-fetch"));
    return new Promise(function (res, rej) {
      var to = setTimeout(function () { rej(new Error("timeout")); }, opt.timeout || 12000);
      origFetch(url, { method: opt.method || "GET", headers: opt.headers || {}, body: opt.body }).then(function (r) {
        return r.text().then(function (b) { clearTimeout(to); res({ status: r.status, body: b }); });
      }).catch(function (e) { clearTimeout(to); rej(e); });
    });
  }
  function classify(p, st, body) {
    body = String(body || "");
    if (st >= 200 && st < 300) return { ok: true };
    if (st === 429) return { cool: 60000, msg: t("تجاوز الحد · توقف مؤقت 60ث", "Rate limited · 60s pause") };
    if (st === 402 || /insufficient|credit|quota_exceeded|exceeded your current quota|RESOURCE_EXHAUSTED/i.test(body)) return { cool: 10 * 60000, msg: t("استُنفذ الرصيد أو الحصة", "Quota exhausted") };
    if (st === 401 || /API key not valid|API_KEY_INVALID|invalid_api_key|Invalid API Key|invalid.*key/i.test(body)) return { invalid: true, msg: t("مفتاح غير صالح", "Invalid key") };
    if (st === 403) {
      if (/model_terms_required|terms/i.test(body)) return { msg: t("يتطلب موافقة شروط الموديل", "Model terms required") };
      return { invalid: true, msg: t("مرفوض (403) — تحقق من صلاحيات المفتاح", "Forbidden (403)") };
    }
    if (st === 400 && p === "gemini") return { invalid: true, msg: t("مفتاح غير صالح", "Invalid key") };
    return { msg: (st ? "HTTP " + st : t("تعذّر الاتصال", "No connection")) };
  }
  function probe(p, key) {
    var t0 = now(), r;
    if (p === "gemini") r = req("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=" + encodeURIComponent(key));
    else if (p === "groq") r = req("https://api.groq.com/openai/v1/models", { headers: { authorization: "Bearer " + key } });
    else if (p === "openrouter") r = req("https://openrouter.ai/api/v1/key", { headers: { authorization: "Bearer " + key } });
    else if (p === "elevenlabs") r = req("https://api.elevenlabs.io/v1/user", { headers: { "xi-api-key": key } });
    else return Promise.resolve({ ok: false, untested: true, msg: t("حُفظ دون اختبار (لا يوجد اختبار لهذا المزوّد)", "Saved untested") });
    return r.then(function (x) {
      var c = classify(p, x.status, x.body); c.lat = now() - t0; return c;
    }, function (e) {
      return { msg: /timeout/.test(String(e && e.message)) ? t("مهلة الاتصال", "Timeout") : t("تعذّر الاتصال", "No connection") };
    });
  }

  /* ------------------------------------------------------------ الدوران التلقائي (مراقبة الردود) */
  function hostProv(u) {
    if (u.indexOf("generativelanguage.googleapis.com") >= 0) return "gemini";
    if (u.indexOf("api.groq.com") >= 0) return "groq";
    if (u.indexOf("openrouter.ai") >= 0) return "openrouter";
    if (u.indexOf("api.elevenlabs.io") >= 0) return "elevenlabs";
    return "";
  }
  function hdr(h, name) {
    if (!h) return "";
    try { if (typeof h.get === "function") return h.get(name) || ""; } catch (e) {}
    for (var k in h) if (Object.prototype.hasOwnProperty.call(h, k) && k.toLowerCase() === name) return String(h[k] || "");
    return "";
  }
  function sniff(input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || String(input || "");
    var p = hostProv(url); if (!p) return null;
    var h = (init && init.headers) || (input && typeof input !== "string" && input.headers) || null, key = "";
    if (p === "gemini") { var m = url.match(/[?&]key=([^&#]+)/); key = m ? decodeURIComponent(m[1]) : hdr(h, "x-goog-api-key"); }
    else if (p === "elevenlabs") key = hdr(h, "xi-api-key");
    else key = hdr(h, "authorization").replace(/^Bearer\s+/i, "");
    key = cleanKey(key);
    return key ? { p: p, key: key } : null;
  }
  var _okSaveAt = 0;
  function rotate(p, from, why) {
    var l = byProv(p), i = l.indexOf(from), n = l.length;
    for (var s = 1; s < n; s++) {
      var j = i + s;
      if (j >= n) { if (!S.loop) break; j = j % n; }
      var c = l[j];
      if (c.status !== "invalid" && !(c.cool > now())) {
        if (from.status !== "invalid") from.status = "standby"; c.status = "active";
        legacyWrite(p, c.key); save();
        S.note = t("تبديل تلقائي: ", "Auto-switched: ") + PROV[p].label + " •••• " + tail(from.key) + " ← •••• " + tail(c.key) + " (" + why + ")";
        S.noteAt = now();
        toast(t("تم التبديل تلقائيًا إلى مفتاح ", "Switched to key ") + PROV[p].label + " •••• " + tail(c.key));
        repaint();
        return true;
      }
    }
    return false;
  }
  function onResp(info, st, clone) {
    if (!S.loaded) return;
    var e = S.keys.filter(function (k) { return k.key === info.key && k.provider === info.p; })[0];
    if (!e) return;
    if (st >= 200 && st < 300) {
      if ((e.err || e.cool) && now() - _okSaveAt > 3000) { e.err = ""; e.cool = 0; _okSaveAt = now(); save(); }
      return;
    }
    if ([400, 401, 402, 403, 429].indexOf(st) < 0) return;
    var go = function (body) {
      var c = classify(info.p, st, body);
      if (c.ok || (!c.invalid && !c.cool)) return;
      var was = e.status === "active" || legacyGet(info.p) === e.key;
      e.err = c.msg || ""; e.at = now();
      if (c.invalid) e.status = "invalid"; if (c.cool) e.cool = now() + c.cool;
      save();
      if (was) rotate(info.p, e, st === 429 ? "429" : (c.invalid ? t("غير صالح", "invalid") : t("نفاد الرصيد", "quota")));
      repaint();
    };
    if (clone && clone.text) clone.text().then(go, function () { go(""); }); else go("");
  }
  function hookFetch() {
    var of = W.fetch;
    if (!of || of.__mz2150) return;
    var wf = function (input, init) {
      var pr = of.apply(this, arguments), info = null;
      try { info = sniff(input, init); } catch (e) { info = null; }
      if (info && pr && pr.then) {
        pr.then(function (res) {
          try { onResp(info, res.status, res.status >= 400 && res.clone ? res.clone() : null); } catch (e) {}
        }, function () {});
      }
      return pr;
    };
    wf.__mz2150 = 1;
    try { W.fetch = wf; } catch (e) {}
  }

  /* ------------------------------------------------------------ الأصوات والإعدادات */
  var VOICES = [
    { id: "abdullah", ar: "عبدالله", en: "Abdullah", dAr: "خليجي", g: "m" },
    { id: "fahad", ar: "فهد", en: "Fahad", dAr: "نجدي", g: "m" },
    { id: "sultan", ar: "سلطان", en: "Sultan", dAr: "سعودي رسمي", g: "m" },
    { id: "lulwa", ar: "لولوة", en: "Lulwa", dAr: "حجازي", g: "f" },
    { id: "noura", ar: "نورة", en: "Noura", dAr: "نجدي", g: "f" },
    { id: "aisha", ar: "عائشة", en: "Aisha", dAr: "خليجي", g: "f" }
  ];
  function jget(k, d) { var r = lsGet(k); if (r == null || r === "") return d; try { var v = JSON.parse(r); return v == null ? d : v; } catch (e) { return r; } }
  function jset(k, v) {
    try { if (typeof W.ls === "function") { W.ls(k, v); return; } } catch (e) {}
    lsSet(k, JSON.stringify(v)); prefSet(k, JSON.stringify(v));
  }
  function curVoice() { var v = String(jget("mizan_tts_voice", "lulwa")); return VOICES.some(function (x) { return x.id === v; }) ? v : "lulwa"; }
  function curSpeed() { var n = Number(jget("mizan_tts_speed", 1)); return isFinite(n) && n >= 0.5 && n <= 2 ? n : 1; }
  function curEngine() {
    try { if (W.__mzTTSEngine && W.__mzTTSEngine.get) return String(W.__mzTTSEngine.get() || ""); } catch (e) {}
    var v = String(jget("mizan_tts_engine", "") || ""); return v || "device";
  }
  function setEngine(v) {
    try { if (W.__mzTTSEngine && W.__mzTTSEngine.set) { W.__mzTTSEngine.set(v); return; } } catch (e) {}
    lsSet("mizan_tts_engine", JSON.stringify(v)); prefSet("mizan_tts_engine", JSON.stringify(v));
  }
  function flag(k) { return String(lsGet(k) || "").replace(/"/g, "") === "1"; }
  function setFlag(k, on) { lsSet(k, on ? "1" : "0"); prefSet(k, on ? "1" : "0"); }
  var MODELS_DEF = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-flash-latest"];
  var _models = null, _modelsBusy = false;
  function curModel() { return String(jget("mizan_vision_model", "") || ""); }

  /* ------------------------------------------------------------ أيقونات */
  var IC = {
    orb: '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><defs><radialGradient id="m50g" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="currentColor" stop-opacity=".9"/><stop offset="1" stop-color="currentColor" stop-opacity=".25"/></radialGradient></defs><circle cx="16" cy="16" r="11" fill="url(#m50g)"/><path d="M5 16c3-5 19-5 22 0-3 5-19 5-22 0z" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.3"/><path d="M11 16a5 5 0 0 1 10 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    vault: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9V7.5M15 12h1.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    model: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.5L12 15l-1.8-4.5L5.5 9l4.7-1.4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor"/></svg>',
    wave: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  };

  /* ------------------------------------------------------------ CSS */
  var P = "html body #view#view #mz150Ai#mz150Ai";
  function imp(decl) {
    return decl.split(";").map(function (d) { d = d.trim(); if (!d) return ""; return /!important$/.test(d) ? d : d + "!important"; }).filter(Boolean).join(";");
  }
  function R(sel, decl) { return sel.split(",").map(function (s) { s = s.trim(); return s.indexOf("@") === 0 ? s : P + (s ? (s[0] === ":" ? s : " " + s) : ""); }).join(",") + "{" + imp(decl) + "}"; }
  function css() {
    var c = [];
    /* متغيرات حسب الثيم */
    c.push(R("", "--m50-acc:var(--z9-acc,#12B76A);--m50-acc2:var(--z9-acc2,#0A8F52);--m50-glow:var(--z9-glow,rgba(77,255,140,.35));" +
      "--m50-tx:#EEF6F1;--m50-mut:rgba(238,246,241,.64);--m50-dim:rgba(238,246,241,.42);--m50-line:rgba(255,255,255,.12);" +
      "--m50-p1:rgba(255,255,255,.075);--m50-p2:rgba(255,255,255,.03);--m50-in:rgba(0,0,0,.28);--m50-chip:rgba(255,255,255,.06);" +
      "--m50-ok:#35C79A;--m50-warn:#F0C46A;--m50-bad:#EF6A6A;--m50-info:#7FB2E5;--m50-on-acc:#04170f;" +
      "display:block;margin:4px 0 18px;padding:0;direction:rtl;text-align:right;font-family:'Thmanyah Sans','IBM Plex Sans Arabic',system-ui,sans-serif;color:var(--m50-tx);-webkit-text-fill-color:var(--m50-tx);-webkit-tap-highlight-color:transparent"));
    c.push('html[data-mzlight="1"] body #view#view #mz150Ai#mz150Ai{' + imp("--m50-tx:var(--z9-h1,#0b3d2a);--m50-mut:rgba(20,40,30,.66);--m50-dim:rgba(20,40,30,.45);--m50-line:rgba(10,40,25,.12);--m50-p1:rgba(255,255,255,.86);--m50-p2:rgba(255,255,255,.62);--m50-in:rgba(255,255,255,.75);--m50-chip:rgba(10,40,25,.045);--m50-ok:#0F9E6E;--m50-warn:#B7791F;--m50-bad:#D64545;--m50-info:#2F74C0;--m50-on-acc:#fff") + "}");
    c.push('html[data-mzlight="1"][data-brand=lavender] body #view#view #mz150Ai#mz150Ai{' + imp("--m50-mut:rgba(43,26,82,.66);--m50-dim:rgba(43,26,82,.45);--m50-line:rgba(60,30,120,.13);--m50-chip:rgba(60,30,120,.05)") + "}");
    c.push('html[data-brand=lavender]:not([data-mzlight="1"]) body #view#view #mz150Ai#mz150Ai{' + imp("--m50-tx:#F2EEFF;--m50-mut:rgba(242,238,255,.64);--m50-dim:rgba(242,238,255,.42);--m50-on-acc:#fff") + "}");
    c.push(R("*", "box-sizing:border-box;font-family:'Thmanyah Sans','IBM Plex Sans Arabic',system-ui,sans-serif;-webkit-tap-highlight-color:transparent;letter-spacing:0;text-shadow:none"));
    c.push(R("b,small,span,i,p,div,label,em", "-webkit-text-fill-color:currentColor"));
    c.push(R("button", "all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;font-family:'Thmanyah Sans',system-ui,sans-serif;-webkit-text-fill-color:currentColor;transition:transform .14s ease,background .18s ease,border-color .18s ease,opacity .18s;user-select:none;-webkit-user-select:none;outline:none"));
    c.push(R("button:active", "transform:scale(.95)"));
    c.push(R("button:focus-visible", "box-shadow:0 0 0 2px var(--m50-acc)"));
    c.push(R("button[disabled]", "opacity:.45;cursor:default;transform:none"));
    /* الرأس */
    c.push(R(".m50-head", "display:flex;align-items:center;gap:11px;padding:2px 2px 10px"));
    c.push(R(".m50-orb", "flex:0 0 46px;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;color:var(--m50-acc);background:radial-gradient(120% 120% at 30% 20%,color-mix(in srgb,var(--m50-acc) 30%,transparent),color-mix(in srgb,var(--m50-acc2) 18%,transparent) 60%,transparent);border:1px solid color-mix(in srgb,var(--m50-acc) 55%,transparent);box-shadow:0 0 18px -4px var(--m50-glow),inset 0 1px 0 rgba(255,255,255,.18)"));
    c.push(R(".m50-ht", "flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"));
    c.push(R(".m50-ht b", "font-size:16.5px;font-weight:800;line-height:1.35;color:var(--m50-tx)"));
    c.push(R(".m50-ht small", "font-size:11.5px;font-weight:500;line-height:1.5;color:var(--m50-mut)"));
    /* شريط الحالة */
    c.push(R(".m50-status", "display:flex;align-items:center;gap:9px;padding:9px 12px;margin:0 0 10px;border-radius:15px;background:var(--m50-chip);border:1px solid var(--m50-line)"));
    c.push(R(".m50-status .m50-st-tx", "flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"));
    c.push(R(".m50-status b", "font-size:12px;font-weight:700;color:var(--m50-tx)"));
    c.push(R(".m50-status small", "font-size:10.5px;color:var(--m50-mut);line-height:1.5"));
    c.push(R(".m50-dot", "flex:0 0 8px;width:8px;height:8px;border-radius:50%;background:var(--m50-dim)"));
    c.push(R(".m50-dot.ok", "background:var(--m50-ok);box-shadow:0 0 8px var(--m50-ok)"));
    c.push(R(".m50-dot.warn", "background:var(--m50-warn);box-shadow:0 0 8px var(--m50-warn)"));
    c.push(R(".m50-dot.bad", "background:var(--m50-bad)"));
    c.push(R(".m50-chips", "display:flex;flex-wrap:wrap;gap:6px;margin-top:2px"));
    /* الأكورديون الزجاجي */
    c.push(R(".m50-acc", "position:relative;display:block;margin:0 0 10px;border-radius:20px;background:linear-gradient(180deg,var(--m50-p1),var(--m50-p2));border:1px solid var(--m50-line);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3);box-shadow:0 10px 26px -18px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.1);overflow:hidden;transition:border-color .25s ease,box-shadow .25s ease"));
    c.push(R(".m50-acc::before", "content:'';position:absolute;inset:0;border-radius:inherit;padding:1.2px;pointer-events:none;background:linear-gradient(115deg,transparent 0%,transparent 35%,color-mix(in srgb,var(--m50-acc) 85%,#fff) 50%,transparent 65%,transparent 100%);background-size:260% 100%;background-position:120% 0;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .3s ease"));
    c.push(R(".m50-acc.open", "border-color:color-mix(in srgb,var(--m50-acc) 55%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--m50-acc) 14%,transparent),0 14px 30px -18px var(--m50-glow),inset 0 1px 0 rgba(255,255,255,.12)"));
    c.push(R(".m50-acc.open::before", "opacity:.9;animation:m50sh 3.4s linear infinite"));
    c.push("@keyframes m50sh{0%{background-position:120% 0}100%{background-position:-160% 0}}");
    c.push(R(".m50-ah", "display:flex;align-items:center;gap:10px;width:100%;padding:13px 13px;cursor:pointer;-webkit-tap-highlight-color:transparent"));
    c.push(R(".m50-ah:active", "transform:none"));
    c.push(R(".m50-ai", "flex:0 0 34px;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;color:var(--m50-acc);background:color-mix(in srgb,var(--m50-acc) 13%,transparent);border:1px solid color-mix(in srgb,var(--m50-acc) 32%,transparent)"));
    c.push(R(".m50-at", "flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"));
    c.push(R(".m50-at b", "font-size:13.5px;font-weight:800;color:var(--m50-acc);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45"));
    c.push(R(".m50-at small", "font-size:10.5px;color:var(--m50-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45"));
    c.push(R(".m50-chev", "flex:0 0 28px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:var(--m50-acc);background:color-mix(in srgb,var(--m50-acc) 14%,transparent);border:1px solid color-mix(in srgb,var(--m50-acc) 45%,transparent);transition:transform .24s cubic-bezier(.3,1.3,.5,1)"));
    c.push(R(".m50-acc.open .m50-chev", "transform:rotate(180deg)"));
    c.push(R(".m50-ab", "display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.3,1,.4,1)"));
    c.push(R(".m50-acc.open .m50-ab", "grid-template-rows:1fr"));
    c.push(R(".m50-abi", "min-height:0;overflow:hidden"));
    c.push(R(".m50-pad", "padding:0 13px 13px"));
    /* صفوف وروابط */
    c.push(R(".m50-link", "display:flex;align-items:center;gap:9px;width:100%;padding:10px 11px;margin:0 0 7px;border-radius:13px;background:var(--m50-chip);border:1px solid var(--m50-line);color:var(--m50-tx);text-decoration:none"));
    c.push(R(".m50-link .m50-lt", "flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"));
    c.push(R(".m50-link b", "font-size:12.5px;font-weight:800;color:var(--m50-tx);line-height:1.4"));
    c.push(R(".m50-link small", "font-size:10.5px;color:var(--m50-mut);line-height:1.5"));
    c.push(R(".m50-link em", "font-style:normal;font-size:11px;font-weight:800;white-space:nowrap"));
    c.push(R(".m50-pdot", "flex:0 0 9px;width:9px;height:9px;border-radius:50%"));
    c.push(R(".m50-note", "font-size:10.5px;line-height:1.7;color:var(--m50-dim);margin:6px 2px 0"));
    /* الشرائح */
    c.push(R(".m50-chip", "display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:999px;font-size:11.5px;font-weight:700;color:var(--m50-mut);background:var(--m50-chip);border:1px solid var(--m50-line);white-space:nowrap;line-height:1.3"));
    c.push(R(".m50-chip.on", "color:var(--m50-acc);background:color-mix(in srgb,var(--m50-acc) 15%,transparent);border-color:color-mix(in srgb,var(--m50-acc) 60%,transparent)"));
    c.push(R(".m50-chip i", "width:6px;height:6px;border-radius:50%;display:inline-block;font-style:normal"));
    c.push(R(".m50-pill", "display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:800;white-space:nowrap;border:1px solid currentColor;line-height:1.4"));
    c.push(R(".m50-pill.ok", "color:var(--m50-ok);background:color-mix(in srgb,var(--m50-ok) 15%,transparent)"));
    c.push(R(".m50-pill.warn", "color:var(--m50-warn);background:color-mix(in srgb,var(--m50-warn) 15%,transparent)"));
    c.push(R(".m50-pill.bad", "color:var(--m50-bad);background:color-mix(in srgb,var(--m50-bad) 14%,transparent)"));
    c.push(R(".m50-pill.info", "color:var(--m50-info);background:color-mix(in srgb,var(--m50-info) 14%,transparent)"));
    c.push(R(".m50-pill.mut", "color:var(--m50-mut);background:var(--m50-chip)"));
    c.push(R(".m50-lbl", "display:block;font-size:11.5px;font-weight:800;color:var(--m50-tx);margin:12px 2px 7px"));
    c.push(R(".m50-lbl:first-child", "margin-top:0"));
    c.push(R(".m50-row", "display:flex;align-items:stretch;gap:7px"));
    /* حقل اللصق */
    c.push(R("textarea.m50-in,input.m50-in", "display:block;flex:1;min-width:0;width:100%;min-height:68px;max-height:150px;resize:none;padding:10px 12px;border-radius:14px;background:var(--m50-in);border:1px solid var(--m50-line);color:var(--m50-tx);-webkit-text-fill-color:var(--m50-tx);font-family:ui-monospace,'SFMono-Regular',Menlo,monospace;font-size:12.5px;line-height:1.55;direction:ltr;text-align:left;outline:none;box-shadow:none;margin:0;-webkit-appearance:none;appearance:none"));
    c.push(R("input.m50-in", "min-height:42px;font-family:'Thmanyah Sans',system-ui,sans-serif;direction:rtl;text-align:right;font-size:13px"));
    c.push(R("textarea.m50-in:focus,input.m50-in:focus", "border-color:color-mix(in srgb,var(--m50-acc) 70%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--m50-acc) 16%,transparent)"));
    c.push(R("textarea.m50-in::placeholder,input.m50-in::placeholder", "color:var(--m50-dim);-webkit-text-fill-color:var(--m50-dim);font-family:'Thmanyah Sans',system-ui,sans-serif;direction:rtl;text-align:right;font-size:12px"));
    c.push(R(".m50-col", "display:flex;flex-direction:column;gap:7px;flex:0 0 auto"));
    /* الأزرار */
    c.push(R(".m50-ghost", "display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:8px 13px;border-radius:12px;font-size:12px;font-weight:800;color:var(--m50-acc);background:var(--m50-chip);border:1px solid color-mix(in srgb,var(--m50-acc) 50%,transparent);white-space:nowrap;text-align:center"));
    c.push(R(".m50-ghost.mut", "color:var(--m50-tx);border-color:var(--m50-line)"));
    c.push(R(".m50-ghost.bad", "color:var(--m50-bad);border-color:color-mix(in srgb,var(--m50-bad) 50%,transparent)"));
    c.push(R(".m50-glow", "display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:8px 16px;border-radius:12px;font-size:12px;font-weight:800;color:var(--m50-on-acc);background:linear-gradient(135deg,color-mix(in srgb,var(--m50-acc) 70%,#fff),var(--m50-acc) 45%,var(--m50-acc2));border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 16px -6px var(--m50-glow),inset 0 1px 0 rgba(255,255,255,.35);white-space:nowrap;text-align:center"));
    c.push(R(".m50-glow.busy", "opacity:.75"));
    c.push(R(".m50-prog", "font-size:11.5px;font-weight:700;color:var(--m50-acc);margin:8px 2px 0;line-height:1.6"));
    c.push(R(".m50-prog.sum", "color:var(--m50-info)"));
    /* بطاقات المفاتيح */
    c.push(R(".m50-group", "display:flex;align-items:center;gap:7px;margin:13px 2px 7px;font-size:12px;font-weight:800;color:var(--m50-tx)"));
    c.push(R(".m50-group small", "margin-inline-start:auto;font-size:10.5px;font-weight:600;color:var(--m50-mut)"));
    c.push(R(".m50-key", "position:relative;display:block;width:100%;padding:10px 11px 9px;margin:0 0 7px;border-radius:15px;background:var(--m50-in);border:1px solid var(--m50-line);cursor:pointer;transition:transform .14s ease,border-color .2s ease,background .2s ease"));
    c.push(R(".m50-key:active", "transform:scale(.985)"));
    c.push(R(".m50-key.act", "background:linear-gradient(180deg,color-mix(in srgb,var(--m50-ok) 16%,transparent),var(--m50-in));border-color:color-mix(in srgb,var(--m50-ok) 62%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--m50-ok) 18%,transparent),0 8px 18px -12px var(--m50-ok)"));
    c.push(R(".m50-key.inv", "opacity:.82;cursor:default"));
    c.push(R(".m50-k1", "display:flex;align-items:center;gap:7px"));
    c.push(R(".m50-k1 .m50-kn", "flex:1;min-width:0;display:flex;align-items:center;gap:5px;flex-wrap:wrap"));
    c.push(R(".m50-kn b", "font-size:13px;font-weight:800;color:var(--m50-tx)"));
    c.push(R(".m50-kn span", "font-size:10.5px;font-weight:700;color:var(--m50-acc)"));
    c.push(R(".m50-kn i", "font-style:normal;font-size:10.5px;color:var(--m50-mut)"));
    c.push(R(".m50-tail", "font-family:ui-monospace,Menlo,monospace;font-size:11.5px;font-weight:700;color:var(--m50-mut);direction:ltr;white-space:nowrap"));
    c.push(R(".m50-live", "flex:0 0 17px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--m50-ok) 22%,transparent);border:1px solid var(--m50-ok)"));
    c.push(R(".m50-live::after", "content:'';width:7px;height:7px;border-radius:50%;background:var(--m50-ok);box-shadow:0 0 6px var(--m50-ok);animation:m50pulse 1.8s ease-in-out infinite"));
    c.push("@keyframes m50pulse{0%,100%{opacity:1}50%{opacity:.4}}");
    c.push(R(".m50-kerr", "display:block;font-size:10.5px;margin-top:4px;line-height:1.5"));
    c.push(R(".m50-k2", "display:flex;align-items:center;gap:6px;margin-top:7px"));
    c.push(R(".m50-k2 small", "flex:1;min-width:0;font-size:10.5px;color:var(--m50-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"));
    c.push(R(".m50-key.act .m50-k2 small", "color:var(--m50-ok)"));
    c.push(R(".m50-mini", "display:inline-grid;place-items:center;min-width:30px;height:26px;padding:0 7px;border-radius:8px;font-size:11px;font-weight:800;color:var(--m50-tx);background:var(--m50-chip);border:1px solid var(--m50-line)"));
    c.push(R(".m50-mini.bad", "color:var(--m50-bad);border-color:color-mix(in srgb,var(--m50-bad) 45%,transparent)"));
    c.push(R(".m50-empty", "padding:13px;border-radius:14px;background:var(--m50-chip);border:1px dashed var(--m50-line);font-size:11.5px;line-height:1.7;color:var(--m50-mut);margin-top:10px"));
    c.push(R(".m50-setrow", "display:flex;align-items:center;gap:10px;padding:10px 11px;border-radius:14px;background:var(--m50-chip);border:1px solid var(--m50-line);margin-top:8px"));
    c.push(R(".m50-setrow .m50-sx", "flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"));
    c.push(R(".m50-setrow b", "font-size:12.5px;font-weight:800;color:var(--m50-tx);line-height:1.4"));
    c.push(R(".m50-setrow small", "font-size:10.5px;color:var(--m50-mut);line-height:1.55"));
    c.push(R(".m50-rot", "display:flex;align-items:flex-start;gap:7px;margin-top:8px;font-size:11px;font-weight:700;color:var(--m50-acc);line-height:1.6"));
    c.push(R(".m50-rot .m50-dot", "margin-top:5px;background:var(--m50-acc)"));
    /* مفتاح التبديل */
    c.push(R(".m50-sw", "position:relative;flex:0 0 50px;width:50px;height:28px;border-radius:999px;background:var(--m50-in);border:1.2px solid var(--m50-line);transition:background .2s ease,border-color .2s ease"));
    c.push(R(".m50-sw::after", "content:'';position:absolute;top:2.5px;right:3px;width:21px;height:21px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffdf6,#e9e4d6);box-shadow:0 2px 5px rgba(0,0,0,.3);transition:right .2s cubic-bezier(.3,1.3,.5,1)"));
    c.push(R(".m50-sw.on", "background:linear-gradient(90deg,var(--m50-acc2),var(--m50-acc));border-color:rgba(255,255,255,.5)"));
    c.push(R(".m50-sw.on::after", "right:23px"));
    /* النماذج والأصوات */
    c.push(R(".m50-hs", "display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;padding:2px 1px 8px;margin:0 -2px;scrollbar-width:none;-webkit-overflow-scrolling:touch"));
    c.push(R(".m50-hs::-webkit-scrollbar", "display:none"));
    c.push(R(".m50-voice", "flex:0 0 92px;width:92px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 4px 8px;border-radius:16px;background:var(--m50-chip);border:1px solid var(--m50-line)"));
    c.push(R(".m50-voice.on", "background:color-mix(in srgb,var(--m50-acc) 12%,transparent);border:1.6px solid var(--m50-acc)"));
    c.push(R(".m50-av", "position:relative;width:58px;height:58px;border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:20px;font-weight:800;color:var(--m50-acc);background:color-mix(in srgb,var(--m50-acc) 14%,transparent);border:1.5px solid var(--m50-line)"));
    c.push(R(".m50-voice.on .m50-av", "border:2px solid var(--m50-acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--m50-acc) 18%,transparent),0 0 16px var(--m50-glow)"));
    c.push(R(".m50-av img", "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%"));
    c.push(R(".m50-voice b", "font-size:12.5px;font-weight:800;color:var(--m50-tx);margin-top:4px"));
    c.push(R(".m50-voice.on b", "color:var(--m50-acc)"));
    c.push(R(".m50-tag", "display:inline-block;white-space:nowrap;max-width:84px;overflow:hidden;text-overflow:ellipsis;padding:1px 7px;border-radius:7px;font-size:9.5px;font-weight:700;color:var(--m50-mut);background:var(--m50-chip);border:1px solid var(--m50-line)"));
    c.push(R(".m50-voice.on .m50-tag", "color:var(--m50-acc);border-color:color-mix(in srgb,var(--m50-acc) 45%,transparent)"));
    c.push(R(".m50-seg", "display:flex;gap:5px;padding:4px;border-radius:14px;background:var(--m50-in);border:1px solid var(--m50-line)"));
    c.push(R(".m50-seg button", "flex:1;text-align:center;padding:8px 4px;border-radius:10px;font-size:11.5px;font-weight:800;color:var(--m50-mut)"));
    c.push(R(".m50-seg button.on", "color:var(--m50-on-acc);background:linear-gradient(135deg,var(--m50-acc),var(--m50-acc2));box-shadow:0 4px 12px -5px var(--m50-glow)"));
    /* المنزلق */
    c.push(R(".m50-sl", "direction:ltr;margin:4px 0 0"));
    c.push(R(".m50-sl input[type=range]", "-webkit-appearance:none;appearance:none;width:100%;height:30px;background:transparent;margin:0;padding:0;border:0;outline:none"));
    c.push(R(".m50-sl input[type=range]::-webkit-slider-runnable-track", "height:5px;border-radius:5px;background:linear-gradient(90deg,var(--m50-acc) 0,var(--m50-acc) var(--m50-f,33%),var(--m50-line) var(--m50-f,33%))"));
    c.push(R(".m50-sl input[type=range]::-webkit-slider-thumb", "-webkit-appearance:none;width:20px;height:20px;margin-top:-7.5px;border-radius:50%;background:#fff8e8;border:5px solid var(--m50-acc);box-shadow:0 0 0 7px color-mix(in srgb,var(--m50-acc) 20%,transparent),0 2px 6px rgba(0,0,0,.3)"));
    c.push(R(".m50-sl input[type=range]::-moz-range-track", "height:5px;border-radius:5px;background:var(--m50-line)"));
    c.push(R(".m50-sl input[type=range]::-moz-range-thumb", "width:12px;height:12px;border-radius:50%;background:#fff8e8;border:5px solid var(--m50-acc)"));
    c.push(R(".m50-slab", "display:flex;justify-content:space-between;padding:0 6px;font-size:10px;color:var(--m50-dim);direction:ltr"));
    c.push(R(".m50-sv", "font-size:12px;font-weight:800;color:var(--m50-acc);direction:ltr"));
    c.push(R(".m50-setrow.m50-blk", "display:block"));
    c.push(R(".m50-flexc", "display:flex;align-items:center;gap:8px"));
    c.push(R(".m50-hr", "height:1px;background:var(--m50-line);margin:12px 0"));
    c.push(R(".m50-vres", "margin-top:9px;padding:9px 11px;border-radius:13px;background:var(--m50-chip);border:1px solid var(--m50-line);font-size:11.5px;line-height:1.65;color:var(--m50-mut)"));
    c.push(R(".m50-vres b", "color:var(--m50-tx)"));
    c.push(R(".m50-loading", "padding:18px;text-align:center;font-size:12px;color:var(--m50-mut)"));
    c.push("@media (prefers-reduced-motion:reduce){" + R(".m50-acc.open::before,.m50-live::after", "animation:none") + R(".m50-ab", "transition:none") + "}");
    /* إخفاء البطاقات القديمة داخل الصفحة نفسها فقط (تبقى في الـDOM لتعمل منطق الطبقات الأخرى) */
    c.push(imp("") + "html body #view .mz150-host > #mzKeys,html body #view .mz150-host > #mz285Chain,html body #view .mz150-host > #gkeyCard,html body #view .mz150-host > #mz118Keysum{display:none!important}");
    return c.join("\n");
  }
  function injectCss() {
    if (D.getElementById("mz2150-css")) return;
    var st = D.createElement("style"); st.id = "mz2150-css"; st.textContent = css();
    (D.head || D.documentElement).appendChild(st);
  }

  /* ------------------------------------------------------------ واجهة */
  var UI = { open: {}, input: "", pick: "auto", busy: false, prog: "", sum: "", vtest: "", sample: "" };
  var LINKS = [
    { p: "gemini", name: "Gemini — Google AI Studio", url: "https://aistudio.google.com/apikey", hint: t("مفتاح يبدأ بـ AIza… · تصوير المنتج وقراءة الصور وصوت Gemini", "AIza… key · product photos, vision, Gemini voice") },
    { p: "groq", name: "Groq — Orpheus Arabic Saudi", url: "https://console.groq.com/keys", hint: t("مفتاح gsk_… · المحادثة الصوتية والصوت السعودي", "gsk_… key · voice chat + Saudi voice") },
    { p: "groq", name: t("Groq — تفعيل شروط Orpheus Arabic Saudi", "Groq — accept Orpheus Arabic Saudi terms"), url: "https://console.groq.com/playground?model=canopylabs%2Forpheus-arabic-saudi", hint: t("مرة واحدة فقط إن ظهر model_terms_required", "Once, if model_terms_required appears") },
    { p: "openrouter", name: "OpenRouter", url: "https://openrouter.ai/settings/keys", hint: t("مفتاح sk-or-… · بديل ثالث للمحادثة الذكية", "sk-or-… key · third chat fallback") },
    { p: "elevenlabs", name: "ElevenLabs", url: "https://elevenlabs.io/app/settings/api-keys", hint: t("مفتاح sk_… · صوت اختياري", "sk_… key · optional voice") },
    { p: "humain", name: "HUMAIN Voice", url: "https://www.humain.com/voice", hint: t("أصوات سعودية أصيلة · اختياري", "Authentic Saudi voices · optional") }
  ];
  function accHtml(id, icon, title, sub, body) {
    var o = !!UI.open[id];
    return '<div class="m50-acc' + (o ? " open" : "") + '" data-m50acc="' + id + '">' +
      '<div class="m50-ah" role="button" tabindex="0" aria-expanded="' + o + '" data-m50tog="' + id + '"><span class="m50-ai">' + icon + '</span>' +
      '<span class="m50-at"><b>' + title + '</b><small>' + sub + '</small></span><span class="m50-chev">' + IC.chev + '</span></div>' +
      '<div class="m50-ab"><div class="m50-abi"><div class="m50-pad">' + body + '</div></div></div></div>';
  }
  function badge(k) {
    var st = eff(k), e = String(k.err || "");
    if (/شروط|terms/i.test(e)) return ["warn", t("يتطلب موافقة شروط", "Terms required")];
    if (st === "invalid") return ["bad", t("مفتاح غير صالح", "Invalid")];
    if (st === "cooldown") {
      if (/رصيد|حصة|quota/i.test(e)) return ["bad", t("استُنفذ الرصيد", "Exhausted")];
      return ["warn", t("توقف مؤقت · ", "Paused · ") + Math.max(1, Math.ceil((k.cool - now()) / 1000)) + t("ث", "s")];
    }
    if (st === "active") return ["ok", t("نشط", "Active")];
    if (!k.at) return ["mut", t("احتياط · غير مختبر", "Standby · untested")];
    return ["warn", t("احتياط", "Standby")];
  }
  function keyCard(k, i, n) {
    var st = eff(k), b = badge(k), act = k.status === "active";
    var e = (k.err && (st === "invalid" || st === "cooldown" || !act)) ? '<span class="m50-kerr" style="color:var(--m50-' + (st === "invalid" ? "bad" : "warn") + ')">' + esc(k.err) + "</span>" : "";
    return '<div class="m50-key' + (act ? " act" : "") + (st === "invalid" ? " inv" : "") + '" data-m50key="' + k.id + '" role="button" tabindex="0" aria-pressed="' + act + '">' +
      '<div class="m50-k1">' + (act ? '<span class="m50-live" aria-hidden="true"></span>' : "") +
      '<span class="m50-kn"><b>' + PROV[k.provider].label + '</b><i>·</i><span>' + esc(PROV[k.provider].cap) + "</span>" + (k.lat ? "<i>·</i><i>" + k.lat + "ms</i>" : "") + "</span>" +
      '<span class="m50-pill ' + b[0] + '">' + b[1] + '</span><span class="m50-tail">•••• ' + esc(tail(k.key)) + "</span></div>" + e +
      '<div class="m50-k2"><small>' + (act ? t("المفتاح ", "Key ") + (i + 1) + t(" من ", " of ") + n + t(" · نقطة البداية · يستخدمه التطبيق الآن", " · start point · in use") : t("المفتاح ", "Key ") + (i + 1) + t(" من ", " of ") + n + (st !== "invalid" ? t(" · اضغط لتفعيله", " · tap to activate") : "")) + "</small>" +
      '<button type="button" class="m50-mini" data-m50test="' + k.id + '" aria-label="' + t("اختبار", "Test") + '">⟳</button>' +
      '<button type="button" class="m50-mini" data-m50mv="' + k.id + '" data-d="-1"' + (i === 0 ? " disabled" : "") + ' aria-label="' + t("أعلى", "Up") + '">↑</button>' +
      '<button type="button" class="m50-mini" data-m50mv="' + k.id + '" data-d="1"' + (i === n - 1 ? " disabled" : "") + ' aria-label="' + t("أسفل", "Down") + '">↓</button>' +
      '<button type="button" class="m50-mini bad" data-m50del="' + k.id + '" aria-label="' + t("حذف", "Delete") + '">✕</button></div></div>';
  }
  function linksBody() {
    return LINKS.map(function (l) {
      var col = PROV[l.p].dot;
      return '<a class="m50-link" href="' + l.url + '" target="_blank" rel="noopener noreferrer" style="border-color:' + col + '55"><span class="m50-pdot" style="background:' + col + '"></span>' +
        '<span class="m50-lt"><b>' + esc(l.name) + "</b><small>" + esc(l.hint) + '</small></span><em style="color:' + col + '">' + t("فتح ↗", "Open ↗") + "</em></a>";
    }).join("") + '<p class="m50-note">' + t("كل المفاتيح مجانية ضمن حدود الاستخدام اليومي. البحث والباركود والكتالوج والمتاجر والعروض تعمل بلا أي مفتاح.", "All keys have free daily quotas. Search, barcode, catalog and stores work without any key.") + "</p>";
  }
  function vaultBody() {
    if (!S.loaded) return '<div class="m50-loading">' + t("جارٍ فتح المستودع المشفّر…", "Opening the encrypted vault…") + "</div>";
    var picks = [["auto", t("تلقائي", "Auto")]].concat(ORDER.map(function (p) { return [p, PROV[p].label]; }));
    var h = '<span class="m50-lbl">' + t("المزوّد (تلقائي من بادئة المفتاح)", "Provider (auto-detected from prefix)") + '</span><div class="m50-chips">' +
      picks.map(function (x) { return '<button type="button" class="m50-chip' + (UI.pick === x[0] ? " on" : "") + '" data-m50pick="' + x[0] + '">' + (x[0] !== "auto" ? '<i style="background:' + PROV[x[0]].dot + '"></i>' : "") + x[1] + "</button>"; }).join("") + "</div>";
    h += '<div class="m50-row" style="margin-top:10px"><textarea class="m50-in" id="m50Input" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + t("ألصق مفتاح API أو عدة مفاتيح دفعة واحدة (سطر لكل مفتاح)…", "Paste one key or many at once (one per line)…") + '">' + esc(UI.input) + "</textarea>" +
      '<div class="m50-col"><button type="button" class="m50-ghost mut" data-m50paste>' + t("لصق", "Paste") + '</button><button type="button" class="m50-glow' + (UI.busy ? " busy" : "") + '" data-m50add' + (UI.busy ? " disabled" : "") + ">" + (UI.busy ? t("جارٍ الاختبار…", "Testing…") : t("اختبار وحفظ", "Test & save")) + "</button></div></div>";
    if (UI.prog) h += '<div class="m50-prog">' + esc(UI.prog) + "</div>"; else if (UI.sum) h += '<div class="m50-prog sum">' + esc(UI.sum) + "</div>";
    var any = false;
    ORDER.forEach(function (p) {
      var l = byProv(p); if (!l.length) return; any = true;
      h += '<div class="m50-group"><span class="m50-pdot" style="background:' + PROV[p].dot + '"></span>' + PROV[p].label + "<small>" + l.length + t(" مفتاح", " keys") + "</small></div>";
      l.forEach(function (k, i) { h += keyCard(k, i, l.length); });
    });
    if (!any) h += '<div class="m50-empty">' + t("لا توجد مفاتيح بعد. ألصق مفتاح Gemini أو Groq أو OpenRouter واضغط «اختبار وحفظ». يمكنك لصق عدة مفاتيح دفعة واحدة.", "No keys yet. Paste a Gemini, Groq or OpenRouter key and tap “Test & save”. You can paste many at once.") + "</div>";
    h += '<div class="m50-setrow"><span class="m50-dot ok"></span><span class="m50-sx"><b>' + t("وسيط ميزان", "Mezan proxy") + "</b><small>" + t("يعمل بلا مفتاح · الاحتياط الأخير بعد مفاتيحك", "Keyless · last fallback after your keys") + '</small></span><span class="m50-pill ok">' + t("متاح", "Available") + "</span></div>";
    h += '<div class="m50-setrow"><span class="m50-sx"><b>' + t("الدوران المستمر", "Continuous rotation") + "</b><small>" + t("عند فشل المفتاح النشط (401/403/429/نفاد الرصيد) ينتقل للذي يليه من نفس المزوّد ثم يرجع للأعلى", "When the active key fails (401/403/429/quota) switch to the next key of the same provider, then wrap") + '</small></span><button type="button" class="m50-sw' + (S.loop ? " on" : "") + '" role="switch" aria-checked="' + S.loop + '" data-m50loop></button></div>';
    if (S.note && now() - S.noteAt < 10 * 60000) h += '<div class="m50-rot"><span class="m50-dot"></span><span>' + esc(S.note) + "</span></div>";
    return h;
  }
  function modelsBody() {
    var cm = curModel(), list = (_models || MODELS_DEF).slice();
    if (cm && list.indexOf(cm) < 0) list.unshift(cm);
    var h = '<span class="m50-lbl">' + t("نموذج Gemini لتصوير المنتج وقراءة الصور", "Gemini model for product photos") + '</span><div class="m50-chips">' +
      '<button type="button" class="m50-chip' + (!cm ? " on" : "") + '" data-m50model="">' + t("تلقائي (الأسرع المتاح)", "Auto (fastest available)") + "</button>" +
      list.map(function (m) { return '<button type="button" class="m50-chip' + (cm === m ? " on" : "") + '" data-m50model="' + esc(m) + '" dir="ltr">' + esc(m) + "</button>"; }).join("") + "</div>" +
      '<div style="margin-top:8px"><button type="button" class="m50-ghost" data-m50models' + (_modelsBusy ? " disabled" : "") + ">" + (_modelsBusy ? t("جارٍ التحديث…", "Loading…") : t("تحديث القائمة من Google بمفتاحك", "Refresh list from Google")) + "</button></div>" +
      '<p class="m50-note">' + t("التطبيق يجرّب النموذج المختار أولًا ثم ينتقل تلقائيًا لغيره إن تعذّر. المحادثة: Groq ← OpenRouter ← وسيط ميزان تلقائيًا.", "The chosen model is tried first, then others automatically. Chat: Groq → OpenRouter → Mezan proxy.") + "</p>";
    var eng = curEngine();
    h += '<span class="m50-lbl">' + t("محرك الصوت", "Voice engine") + '</span><div class="m50-seg">' +
      [["groq", t("Groq السعودي", "Saudi Groq")], ["gemini", "Gemini TTS"], ["device", t("صوت الجهاز", "Device")]].map(function (x) {
        return '<button type="button" class="' + (eng === x[0] ? "on" : "") + '" data-m50eng="' + x[0] + '">' + x[1] + "</button>";
      }).join("") + "</div>";
    var cv = curVoice();
    h += '<span class="m50-lbl">' + t("الأصوات السعودية", "Saudi voices") + '</span><div class="m50-hs">' + VOICES.map(function (v) {
      var on = v.id === cv;
      return '<button type="button" class="m50-voice' + (on ? " on" : "") + '" data-m50voice="' + v.id + '" aria-pressed="' + on + '"><span class="m50-av">' + (en() ? v.en : v.ar).charAt(0) +
        '<img src="voices/' + v.id + '.webp" alt="" loading="lazy" decoding="async" onerror="this.remove()"></span><b>' + (en() ? v.en : v.ar) + '</b><span class="m50-tag">' + (en() ? (v.g === "f" ? "Female" : "Male") : v.dAr) + "</span></button>";
    }).join("") + "</div>";
    return h;
  }
  function vtestBody() {
    var hasG = !!legacyGet("gemini"), hasQ = !!legacyGet("groq");
    var h = '<input class="m50-in" id="m50Sample" type="text" value="' + esc(UI.sample || t("مرحبًا، أنا ميزان. أقدر أقارن لك الأسعار بين المتاجر في ثواني.", "Hi, I'm Mezan. I can compare prices across stores in seconds.")) + '">' +
      '<div class="m50-row" style="margin-top:8px"><button type="button" class="m50-glow" data-m50speak style="flex:1">' + t("تجربة الصوت", "Test voice") + '</button><button type="button" class="m50-ghost mut" data-m50stop>' + t("إيقاف", "Stop") + "</button></div>" +
      '<div class="m50-chips" style="margin-top:9px"><span class="m50-pill ' + (hasQ ? "ok" : "mut") + '">Groq ' + (hasQ ? "✓" : "—") + '</span><span class="m50-pill ' + (hasG ? "ok" : "mut") + '">Gemini ' + (hasG ? "✓" : "—") + '</span><span class="m50-pill info">' + t("الصوت: ", "Voice: ") + esc((VOICES.filter(function (v) { return v.id === curVoice(); })[0] || {})[en() ? "en" : "ar"] || "") + " · " + curSpeed().toFixed(2).replace(/0$/, "") + "x</span></div>";
    if (UI.vtest) h += '<div class="m50-vres">' + UI.vtest + "</div>";
    h += '<p class="m50-note">' + t("التجربة تمر بنفس سلسلة التطبيق: المحرك المختار أولًا ثم البديل ثم صوت الجهاز.", "The test runs the app's real chain: chosen engine, then fallback, then device voice.") + "</p>";
    return h;
  }
  function vmemBody() {
    var sp = curSpeed(), f = Math.round((sp - 0.5) / 1.5 * 100);
    var hist = []; try { hist = JSON.parse(lsGet("mizan_search_hist_2129") || "[]") || []; } catch (e) { hist = []; }
    var h = '<div class="m50-setrow" style="margin-top:0"><span class="m50-sx"><b>' + t("صوت ردود المساعد", "Assistant voice replies") + "</b><small>" + t("قراءة ردود «تحدث مع الذكاء الاصطناعي» بصوت مسموع", "Read assistant replies aloud") + '</small></span><button type="button" class="m50-sw' + (!flag("mizan_ai_tts_muted") ? " on" : "") + '" role="switch" data-m50flag="mizan_ai_tts_muted"></button></div>' +
      '<div class="m50-setrow"><span class="m50-sx"><b>' + t("صوت ردود دردشة العائلة", "Family chat voice") + "</b><small>" + t("قراءة ردود ميزان داخل دردشة العائلة", "Read Mezan replies in family chat") + '</small></span><button type="button" class="m50-sw' + (!flag("mizan_fam_tts_muted") ? " on" : "") + '" role="switch" data-m50flag="mizan_fam_tts_muted"></button></div>' +
      '<div class="m50-setrow m50-blk"><div class="m50-flexc"><b style="flex:1;font-size:12.5px;font-weight:800">' + t("سرعة الحديث", "Speaking speed") + '</b><span class="m50-sv" id="m50SpV">' + sp.toFixed(2).replace(/0$/, "") + 'x</span></div>' +
      '<div class="m50-sl"><input type="range" min="0.5" max="2" step="0.05" value="' + sp + '" id="m50Speed" style="--m50-f:' + f + '%" aria-label="' + t("سرعة الحديث", "Speed") + '"></div><div class="m50-slab"><span>0.5x</span><span>1.0x</span><span>2.0x</span></div></div>' +
      '<div class="m50-hr"></div>' +
      '<div class="m50-setrow" style="margin-top:0"><span class="m50-sx"><b>' + t("ذاكرة البحث (آخر 10)", "Search memory (last 10)") + "</b><small>" + (hist.length ? hist.length + t(" عمليات بحث محفوظة على جهازك", " searches saved on this device") : t("فارغة", "Empty")) + '</small></span><button type="button" class="m50-ghost" data-m50clrhist' + (hist.length ? "" : " disabled") + ">" + t("مسح", "Clear") + "</button></div>" +
      '<div class="m50-setrow"><span class="m50-sx"><b>' + t("مسح المستودع بالكامل", "Wipe the vault") + "</b><small>" + t("يحذف كل المفاتيح من جهازك — تصوير المنتج والمحادثة الصوتية ستحتاج مفتاحًا من جديد", "Deletes every key from this device") + '</small></span><button type="button" class="m50-ghost bad" data-m50wipe>' + t("حذف الكل", "Delete all") + "</button></div>" +
      '<p class="m50-note">' + IC.lock + " " + t("المفاتيح تبقى على جهازك فقط وتُرسل مباشرة إلى المزوّد، ولا تمر بخوادم ميزان.", "Keys stay on your device and go straight to the provider, never through Mezan servers.") + "</p>";
    return h;
  }
  function statusHtml() {
    var n = S.keys.length, ok = ORDER.filter(function (p) { return activeOf(p); });
    var enc = cryptoMode === "k1" ? t("AES-256-GCM · مفتاح غير قابل للتصدير", "AES-256-GCM · non-exportable key") : cryptoMode === "f1" ? "AES-256-GCM" : cryptoMode === "p1" ? t("بدون تشفير (المتصفح لا يدعم WebCrypto)", "Not encrypted (no WebCrypto)") : "AES-256-GCM";
    if (S.unreadable) enc = t("تعذّر فتح النسخة المشفّرة السابقة — المفاتيح النشطة محفوظة", "Previous encrypted copy unreadable — active keys kept");
    return '<div class="m50-status"><span class="m50-dot ' + (S.unreadable ? "warn" : n ? "ok" : "warn") + '"></span><span class="m50-st-tx"><b>' + t("مستودع مشفّر على جهازك · ", "Encrypted vault · ") + enc + "</b><small>" +
      (n ? n + t(" مفتاح · النشط: ", " keys · active: ") + (ok.length ? ok.map(function (p) { return PROV[p].label; }).join(" · ") : "—") : t("لا مفاتيح بعد — افتح «مستودع مفاتيح API» لإضافة مفتاحك المجاني", "No keys yet — open the vault to add a free key")) + "</small></span></div>";
  }
  function html() {
    var n = S.keys.length;
    return '<div class="m50-head"><span class="m50-orb">' + IC.orb + '</span><span class="m50-ht"><b>' + t("المساعد الشخصي ومستودع API", "Assistant & API vault") + "</b><small>" + t("اضغط أي قسم لفتحه · المفاتيح والنماذج والأصوات والسرعة والذاكرة", "Tap a section to open · keys, models, voices, speed, memory") + "</small></span></div>" +
      statusHtml() +
      accHtml("links", IC.link, t("مواقع إنشاء مفاتيح API", "Where to create API keys"), t("اضغط اسم المزوّد لفتح صفحة إنشاء المفتاح الرسمية", "Tap a provider to open its official key page"), linksBody()) +
      accHtml("vault", IC.vault, t("مستودع مفاتيح API (الدوران التلقائي)", "API key vault (auto-rotation)"), t("لصق جماعي · اختبار حي · بطاقات قابلة للتنشيط", "Bulk paste · live test · tap to activate") + (n ? " · " + n + t(" مفتاح", " keys") : ""), vaultBody()) +
      accHtml("models", IC.model, t("اختيار النماذج والأصوات", "Models & voices"), t("نموذج Gemini · محرك الصوت · ستة أصوات سعودية", "Gemini model · voice engine · six Saudi voices"), modelsBody()) +
      accHtml("vtest", IC.wave, t("اختبار الصوت", "Voice test"), t("جرّب الصوت المختار بنص من اختيارك", "Hear the selected voice"), vtestBody()) +
      accHtml("vmem", IC.mic, t("إعدادات الصوت والذاكرة", "Voice & memory"), t("صوت الردود · سرعة الحديث · الذاكرة والخصوصية", "Reply voice · speed · memory & privacy"), vmemBody());
  }

  /* ------------------------------------------------------------ تركيب */
  function root() { return D.getElementById("mz150Ai"); }
  function captureInputs(r) {
    var i = r.querySelector("#m50Input"); if (i) UI.input = i.value;
    var s = r.querySelector("#m50Sample"); if (s) UI.sample = s.value;
  }
  function repaint() {
    var r = root(); if (!r) return;
    captureInputs(r);
    var sc = D.getElementById("scroll"), top = sc ? sc.scrollTop : 0;
    var hs = r.querySelector(".m50-hs"), hsl = hs ? hs.scrollLeft : 0;
    r.innerHTML = html();
    if (sc) sc.scrollTop = top;
    var hs2 = r.querySelector(".m50-hs"); if (hs2) hs2.scrollLeft = hsl;
  }
  var _paintT = 0;
  function softRepaint() { clearTimeout(_paintT); _paintT = setTimeout(repaint, 30); }
  function mount() {
    if (String(location.hash || "").indexOf("#/settings") !== 0) return;
    var keys = D.getElementById("mzKeys");
    if (!keys || !keys.parentNode) return;
    var host = keys.parentNode;
    if (host.id === "mz118Pool") return;
    var r = root();
    if (r && r.parentNode === host) return;
    if (r && r.parentNode) r.parentNode.removeChild(r);
    injectCss();
    UI.open = {}; UI.prog = ""; UI.sum = ""; UI.vtest = "";   /* كل الأقسام مغلقة عند كل فتح */
    r = D.createElement("section");
    r.id = "mz150Ai"; r.className = "mz150"; r.setAttribute("dir", en() ? "ltr" : "rtl");
    var before = host.querySelector(":scope > #mz118Keysum") || keys;
    host.insertBefore(r, before);
    host.classList.add("mz150-host");
    try { var tt = D.getElementById("mz118SubTitle"); if (tt && host.id === "mz118SubBody") tt.textContent = t("المساعد ومستودع API", "Assistant & API vault"); } catch (e) {}
    r.innerHTML = html();
    bind(r);
    load().then(function () { importLegacy(); repaint(); });
  }

  function bind(r) {
    if (r.__m50b) return; r.__m50b = 1;
    r.addEventListener("click", onClick);
    r.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target && e.target.getAttribute && (e.target.hasAttribute("data-m50tog") || e.target.hasAttribute("data-m50key"))) { e.preventDefault(); onClick(e); }
    });
    r.addEventListener("input", function (e) {
      var tg = e.target;
      if (tg && tg.id === "m50Input") UI.input = tg.value;
      if (tg && tg.id === "m50Sample") UI.sample = tg.value;
      if (tg && tg.id === "m50Speed") {
        var v = Math.round(Number(tg.value) * 100) / 100;
        tg.style.setProperty("--m50-f", Math.round((v - 0.5) / 1.5 * 100) + "%");
        var lab = r.querySelector("#m50SpV"); if (lab) lab.textContent = v.toFixed(2).replace(/0$/, "") + "x";
      }
    });
    r.addEventListener("change", function (e) {
      var tg = e.target;
      if (tg && tg.id === "m50Speed") { var v = Math.round(Number(tg.value) * 100) / 100; jset("mizan_tts_speed", v); toast(t("سرعة الحديث: ", "Speed: ") + v + "x"); }
    });
  }
  function q(e, a) { var el = e.target && e.target.closest ? e.target.closest("[" + a + "]") : null; return el && root() && root().contains(el) ? el : null; }

  function onClick(e) {
    var el;
    if ((el = q(e, "data-m50tog"))) {
      var id = el.getAttribute("data-m50tog"), box = el.parentNode;
      UI.open[id] = !UI.open[id];
      box.classList.toggle("open", !!UI.open[id]); el.setAttribute("aria-expanded", !!UI.open[id]);
      haptic(); return;
    }
    if ((el = q(e, "data-m50pick"))) { UI.pick = el.getAttribute("data-m50pick"); softRepaint(); return; }
    if ((el = q(e, "data-m50paste"))) { doPaste(); return; }
    if ((el = q(e, "data-m50add"))) { doAdd(); return; }
    if ((el = q(e, "data-m50test"))) { e.stopPropagation(); retest(el.getAttribute("data-m50test")); return; }
    if ((el = q(e, "data-m50mv"))) { e.stopPropagation(); moveKey(el.getAttribute("data-m50mv"), Number(el.getAttribute("data-d"))); haptic(); softRepaint(); return; }
    if ((el = q(e, "data-m50del"))) {
      e.stopPropagation();
      var k = S.keys.filter(function (x) { return x.id === el.getAttribute("data-m50del"); })[0];
      if (!k) return;
      var last = byProv(k.provider).length === 1;
      var msg = t("حذف مفتاح ", "Delete ") + PROV[k.provider].label + " •••• " + tail(k.key) + "?" + (last ? t("\nهذا آخر مفتاح لهذا المزوّد — ستتوقف ميزته حتى تضيف مفتاحًا.", "\nThis is the last key for this provider.") : "");
      var ok = true; try { ok = W.confirm(msg); } catch (x) { ok = true; }
      if (!ok) return;
      removeKey(k.id); toast(t("تم حذف المفتاح", "Key deleted")); softRepaint(); return;
    }
    if ((el = q(e, "data-m50key"))) {
      var kk = S.keys.filter(function (x) { return x.id === el.getAttribute("data-m50key"); })[0];
      if (!kk) return;
      if (kk.status === "invalid") { toast(t("هذا المفتاح غير صالح ولا يمكن تفعيله — اختبره من جديد أو احذفه", "This key is invalid")); return; }
      if (kk.status === "active") return;
      if (setActive(kk.id)) { haptic(); toast(t("المفتاح الفعّال الآن: ", "Active key: ") + PROV[kk.provider].label + " •••• " + tail(kk.key)); softRepaint(); }
      return;
    }
    if ((el = q(e, "data-m50loop"))) { S.loop = !S.loop; save(); haptic(); softRepaint(); return; }
    if ((el = q(e, "data-m50model"))) {
      var m = el.getAttribute("data-m50model");
      if (m) { lsSet("mizan_vision_model", JSON.stringify(m)); } else lsDel("mizan_vision_model");
      toast(m ? t("نموذج التصوير: ", "Vision model: ") + m : t("اختيار النموذج تلقائي", "Model: auto")); softRepaint(); return;
    }
    if ((el = q(e, "data-m50models"))) { loadModels(); return; }
    if ((el = q(e, "data-m50eng"))) {
      var en2 = el.getAttribute("data-m50eng");
      if (en2 === "groq" && !legacyGet("groq")) toast(t("أضف مفتاح Groq من المستودع ليعمل الصوت السعودي", "Add a Groq key for the Saudi voice"));
      if (en2 === "gemini" && !legacyGet("gemini")) toast(t("أضف مفتاح Gemini من المستودع لصوت Gemini", "Add a Gemini key for Gemini voice"));
      setEngine(en2); haptic(); softRepaint(); return;
    }
    if ((el = q(e, "data-m50voice"))) {
      var v = el.getAttribute("data-m50voice"); jset("mizan_tts_voice", v); haptic();
      var vv = VOICES.filter(function (x) { return x.id === v; })[0];
      toast(t("تم اختيار صوت ", "Voice: ") + (en() ? vv.en : vv.ar)); softRepaint(); return;
    }
    if ((el = q(e, "data-m50speak"))) { speakTest(); return; }
    if ((el = q(e, "data-m50stop"))) { try { W.__mz121tts && W.__mz121tts.stop && W.__mz121tts.stop(); } catch (x) {} try { W.speechSynthesis && W.speechSynthesis.cancel(); } catch (x) {} UI.vtest = ""; softRepaint(); return; }
    if ((el = q(e, "data-m50flag"))) { var fk = el.getAttribute("data-m50flag"); var muted = !flag(fk); setFlag(fk, muted); haptic(); softRepaint(); return; }
    if ((el = q(e, "data-m50clrhist"))) { lsSet("mizan_search_hist_2129", "[]"); toast(t("تم مسح ذاكرة البحث", "Search memory cleared")); softRepaint(); return; }
    if ((el = q(e, "data-m50wipe"))) {
      var ok2 = true; try { ok2 = W.confirm(t("حذف كل المفاتيح من جهازك؟", "Delete every key from this device?")); } catch (x) { ok2 = true; }
      if (!ok2) return;
      var provs = {}; S.keys.forEach(function (k) { provs[k.provider] = 1; });
      S.keys = []; save();
      ORDER.forEach(function (p) { if (provs[p] || legacyGet(p)) legacyWrite(p, ""); });
      toast(t("تم حذف كل المفاتيح", "All keys deleted")); softRepaint(); return;
    }
  }

  function doPaste() {
    var put = function (txt) {
      txt = String(txt || "").trim();
      if (!txt) { toast(t("الحافظة فارغة", "Clipboard is empty")); return; }
      UI.input = txt; softRepaint(); toast(t("تم لصق المفتاح", "Pasted"));
    };
    try {
      if (W.MizanNative && typeof W.MizanNative.getClipboard === "function") { put(W.MizanNative.getClipboard()); return; }
    } catch (e) {}
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(put, function () { toast(t("اضغط مطولًا داخل الحقل واختر «لصق»", "Long-press the field and choose Paste")); var i = root() && root().querySelector("#m50Input"); if (i) i.focus(); });
        return;
      }
    } catch (e) {}
    toast(t("اضغط مطولًا داخل الحقل واختر «لصق»", "Long-press the field and choose Paste"));
    var i2 = root() && root().querySelector("#m50Input"); if (i2) i2.focus();
  }

  function doAdd() {
    if (UI.busy) return;
    var r = root(); if (r) captureInputs(r);
    var cands = extractKeys(UI.input);
    if (!cands.length) { toast(t("لم أجد مفتاح API صالحًا في النص", "No valid API key found")); return; }
    var items = [], unknown = 0, dup = 0;
    cands.forEach(function (k) {
      var p = UI.pick !== "auto" ? UI.pick : detect(k);
      if (!p) { unknown++; return; }
      if (S.keys.some(function (x) { return x.key === k; })) { dup++; return; }
      items.push({ k: k, p: p });
    });
    if (!items.length) {
      UI.sum = t("أُضيف 0 · مكرر ", "Added 0 · duplicates ") + dup + (unknown ? t(" · مزوّد غير معروف ", " · unknown provider ") + unknown + t(" (اختر المزوّد من الشرائح)", " (pick the provider)") : "");
      toast(UI.sum); softRepaint(); return;
    }
    UI.busy = true; UI.sum = ""; UI.prog = t("جارٍ اختبار ", "Testing ") + items.length + t(" مفتاح…", " key(s)…"); softRepaint();
    var done = 0, added = 0, invalid = 0, untested = 0, idx = 0, touched = {};
    function next() {
      if (idx >= items.length) return Promise.resolve();
      var it = items[idx++];
      return probe(it.p, it.k).then(function (pr) {
        done++;
        if (!pr.ok && !pr.invalid && !pr.cool && (pr.untested || /اتصال|connection|مهلة|timeout/i.test(pr.msg || ""))) untested++;
        if (pr.ok) added++; else if (pr.invalid) invalid++;
        addKey(it.k, it.p, pr); touched[it.p] = 1;
        UI.prog = t("جارٍ اختبار ", "Testing ") + items.length + t(" مفتاح… (", " key(s)… (") + done + "/" + items.length + ")";
        softRepaint();
        return next();
      });
    }
    var workers = []; for (var w = 0; w < Math.min(4, items.length); w++) workers.push(next());
    Promise.all(workers).then(function () {
      Object.keys(touched).forEach(syncLegacy);
      save();
      UI.busy = false; UI.prog = "";
      if (added + untested > 0 && invalid === 0) UI.input = "";
      if (items.length === 1) {
        var k = S.keys.filter(function (x) { return x.key === items[0].k; })[0];
        UI.sum = k && eff(k) !== "invalid" && !k.err ? t("تم حفظ ", "Saved ") + PROV[k.provider].label + " · " + PROV[k.provider].cap + (k.lat ? " · " + k.lat + "ms" : "") : t("نتيجة الاختبار: ", "Test result: ") + ((k && k.err) || "");
        if (k && !k.err) UI.input = "";
      } else {
        UI.sum = t("أُضيف ", "Added ") + added + t(" · مكرر ", " · duplicates ") + dup + t(" · غير صالح ", " · invalid ") + invalid + (untested ? t(" · لم يُختبر ", " · untested ") + untested : "") + (unknown ? t(" · غير معروف ", " · unknown ") + unknown : "");
      }
      toast(UI.sum); softRepaint();
    });
  }
  function retest(id) {
    var k = S.keys.filter(function (x) { return x.id === id; })[0]; if (!k) return;
    toast(t("جارٍ اختبار ", "Testing ") + PROV[k.provider].label + " •••• " + tail(k.key) + "…");
    probe(k.provider, k.key).then(function (pr) {
      k.lat = pr.lat || k.lat; k.at = now(); k.err = pr.ok ? "" : (pr.msg || "");
      k.cool = pr.cool ? now() + pr.cool : 0;
      if (pr.ok) { if (k.status === "invalid") k.status = "standby"; }
      else if (pr.invalid) k.status = "invalid";
      syncLegacy(k.provider); save();
      toast(pr.ok ? t("المفتاح يعمل ✓ ", "Key works ✓ ") + (pr.lat ? pr.lat + "ms" : "") : t("فشل الاختبار: ", "Test failed: ") + (pr.msg || ""));
      softRepaint();
    });
  }
  function loadModels() {
    var key = legacyGet("gemini");
    if (!key) { toast(t("أضف مفتاح Gemini أولًا", "Add a Gemini key first")); return; }
    _modelsBusy = true; softRepaint();
    req("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=" + encodeURIComponent(key)).then(function (x) {
      _modelsBusy = false;
      if (x.status !== 200) { toast(t("تعذّر جلب النماذج: ", "Could not load models: ") + classify("gemini", x.status, x.body).msg); softRepaint(); return; }
      var o = {}; try { o = JSON.parse(x.body); } catch (e) {}
      var list = (o.models || []).filter(function (m) {
        return (m.supportedGenerationMethods || []).indexOf("generateContent") >= 0 && /flash|pro/i.test(m.name) && !/tts|embed|image|imagen|audio|live|veo|learnlm|thinking-exp/i.test(m.name);
      }).map(function (m) { return String(m.name).replace(/^models\//, ""); });
      if (list.length) _models = list.slice(0, 14);
      toast(t("تم تحديث قائمة النماذج (", "Models updated (") + list.length + ")");
      softRepaint();
    }, function () { _modelsBusy = false; toast(t("تعذّر الاتصال", "No connection")); softRepaint(); });
  }
  function speakTest() {
    var r = root(); if (r) captureInputs(r);
    var txt = String(UI.sample || "").trim() || t("مرحبًا، أنا ميزان. أقدر أقارن لك الأسعار بين المتاجر في ثواني.", "Hi, I'm Mezan.");
    var t0 = now(), started = false;
    UI.vtest = "<b>" + t("جارٍ التشغيل…", "Playing…") + "</b>"; softRepaint();
    try {
      if (W.__mz121tts && typeof W.__mz121tts.speak === "function") { W.__mz121tts.speak(txt); started = true; }
      else if (typeof W.speakAnswer === "function") { W.speakAnswer(txt); started = true; }
    } catch (e) { started = false; }
    if (!started) {
      try { var u = new SpeechSynthesisUtterance(txt); u.lang = "ar-SA"; u.rate = curSpeed(); W.speechSynthesis.speak(u); started = true; } catch (e) {}
    }
    var tries = 0;
    (function poll() {
      tries++;
      var L = W.__mzTTSLast;
      if (L && L.at >= t0 - 50 && (L.ok || L.error || (L.src && L.src !== "pending")) ) {
        var eng = { groq: "Groq", gemini: "Gemini", device: t("صوت الجهاز", "Device") }[L.engine] || L.engine || "";
        var src = String(L.src || "");
        var dev = /device/.test(src);
        UI.vtest = "<b>" + (L.ok || src === "groq" || src === "gemini" ? "✓ " : dev ? "↺ " : "• ") + t("المحرك: ", "Engine: ") + esc(eng) + "</b>" +
          (L.model ? " · " + esc(L.model) : "") + (L.voice ? " · " + esc(L.voice) : "") +
          (dev ? "<br>" + t("انتقل لصوت الجهاز", "Fell back to the device voice") + (L.error ? " — " + esc(String(L.error).slice(0, 120)) : "") : (L.error ? "<br>" + esc(String(L.error).slice(0, 140)) : ""));
        softRepaint();
        if (tries < 24 && (src === "pending" || src === "groq-fallback")) setTimeout(poll, 500);
        return;
      }
      if (tries < 24) setTimeout(poll, 500);
      else { UI.vtest = started ? "<b>" + t("تم إرسال النص للتشغيل", "Sent for playback") + "</b>" : "<b>" + t("تعذّر تشغيل الصوت", "Could not play") + "</b>"; softRepaint(); }
    })();
  }

  /* ------------------------------------------------------------ تشغيل */
  hookFetch();
  load();
  function tick() { try { mount(); } catch (e) {} }
  W.addEventListener("hashchange", function () { setTimeout(tick, 120); });
  W.addEventListener("mz124keys", function (e) {
    if (e && e.detail && e.detail.vault) return;
    load().then(function () { if (importLegacy()) softRepaint(); });
  });
  var _moT = 0;
  function watch() {
    var v = D.getElementById("view");
    if (!v || v.__mz150w) return;
    v.__mz150w = 1;
    try {
      new MutationObserver(function () { if (_moT) return; _moT = setTimeout(function () { _moT = 0; tick(); }, 60); }).observe(v, { childList: true, subtree: true });
    } catch (e) {}
  }
  function boot() { watch(); tick(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();
  setTimeout(boot, 600); setTimeout(boot, 2000);
  /* تحديث العدّ التنازلي للتبريد بينما القسم مفتوح */
  setInterval(function () {
    var r = root(); if (!r || !UI.open.vault || UI.busy) return;
    if (S.keys.some(function (k) { return k.cool && k.cool > now() - 2000; })) {
      var a = D.activeElement; if (a && r.contains(a) && (a.tagName === "TEXTAREA" || a.tagName === "INPUT")) return;
      repaint();
    }
  }, 4000);

  W.__mz2150api = {
    version: VER,
    vault: function () { return S.keys.map(function (k) { return { id: k.id, provider: k.provider, tail: tail(k.key), status: eff(k), err: k.err, lat: k.lat }; }); },
    activeKey: function (p) { var a = activeOf(p); return a ? a.key : ""; },
    reload: function () { _loadP = null; return load().then(repaint); },
    rotate: function (p, why) { var a = activeOf(p); return a ? rotate(p, a, why || "manual") : false; },
    mode: function () { return cryptoMode; },
    _onResp: onResp
  };
})();
