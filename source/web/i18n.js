// App languages. English is the main language; every other language has the same keys
// (web/lang/<code>.js) and falls back to English for anything missing.
// Elements carry data-i18n (text), data-i18n-html (text with <b>/<code>/<a> marks),
// or data-i18n-title / -placeholder / -aria-label. Scripts use GDI18n.t('key', { vars }).
(function (root) {
  'use strict';
  const LANGS = [
    { code: 'en', name: 'English', html: 'en', locale: 'en' },
    { code: 'fr', name: 'Français', html: 'fr', locale: 'fr-FR' },
    { code: 'es', name: 'Español', html: 'es', locale: 'es-ES' },
    { code: 'de', name: 'Deutsch', html: 'de', locale: 'de-DE' },
    { code: 'it', name: 'Italiano', html: 'it', locale: 'it-IT' },
    { code: 'ja', name: '日本語', html: 'ja', locale: 'ja-JP' },
    { code: 'zh', name: '简体中文', html: 'zh-Hans', locale: 'zh-CN' },
  ];
  const dicts = () => root.GD_LANG || {};
  let cur = 'en';

  function lang() { return cur; }
  function info(code) { return LANGS.find((l) => l.code === code) || LANGS[0]; }
  function setLang(code) {
    cur = LANGS.some((l) => l.code === code) ? code : 'en';
    if (root.document) document.documentElement.lang = info(cur).html; // right fonts for Japanese / Chinese
  }
  function raw(key) {
    const d = dicts();
    if (d[cur] && d[cur][key] != null) return d[cur][key];
    if (d.en && d.en[key] != null) return d.en[key];
    return key;
  }
  function fill(s, vars) {
    return vars ? String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m)) : s;
  }
  function t(key, vars) { return fill(raw(key), vars); }
  // plural: key_one / key_other. French counts 0 and 1 as singular; Japanese / Chinese have no plural.
  function tn(key, n, vars) {
    const one = cur === 'fr' ? n === 0 || n === 1 : cur === 'ja' || cur === 'zh' ? false : n === 1;
    return t(key + (one ? '_one' : '_other'), Object.assign({ n }, vars || {}));
  }
  function apply(scope) {
    const r = scope || document;
    r.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    r.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    for (const a of ['title', 'placeholder', 'aria-label']) {
      r.querySelectorAll(`[data-i18n-${a}]`).forEach((el) => el.setAttribute(a, t(el.getAttribute(`data-i18n-${a}`))));
    }
  }

  root.GDI18n = { LANGS, lang, setLang, t, tn, apply, locale: () => info(cur).locale };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.GDI18n;
})(typeof window !== 'undefined' ? window : globalThis);
