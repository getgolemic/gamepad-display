// Every language must have exactly the English keys, the same {placeholders}, the same
// HTML marks (<b>, <code>, <a id="…">) and no leftover English for texts that must change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} };
for (const l of ['en', 'fr', 'es', 'de', 'it', 'ja', 'zh']) vm.runInNewContext(fs.readFileSync(new URL(`../web/lang/${l}.js`, import.meta.url), 'utf8'), ctx);
const L = ctx.window.GD_LANG, en = L.en;
const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const tags = (s) => [...String(s).matchAll(/<\/?([a-z]+)([^>]*)>/g)].map((m) => m[1] + (m[2].match(/id="[^"]+"/) || [''])[0]).sort().join(',');
// texts that are the same in every language (names, symbols)
const SAME = new Set(['xbox', 'playstation', 'switch', 'gyro', 'c_cyan', 'auto', 'style', 'transparent', 'overlay', 'skins', 'frames', 'c_orange', 'n_skins_one', 'n_skins_other', 'n_controllers_one', 'n_controllers_other', 'controllers', 'controller', 'no_controller', 'controller_n', 'saved_controller', 'updates', 'c_pink', 'custom', 'buttons', 'no_controller_connected', 'controller_to_show', 'skins_for', 'skin_count', 'lean_color']);
for (const l of ['fr', 'es', 'de', 'it', 'ja', 'zh']) {
  test(`${l}: same keys as English`, () => {
    const d = L[l];
    assert.ok(d, 'missing language file');
    const missing = Object.keys(en).filter((k) => !(k in d)), extra = Object.keys(d).filter((k) => !(k in en));
    assert.deepEqual({ missing, extra }, { missing: [], extra: [] });
  });
  test(`${l}: placeholders and HTML marks match`, () => {
    const bad = [];
    for (const k in en) {
      if (!(k in L[l])) continue;
      if (vars(en[k]) !== vars(L[l][k])) bad.push(k + ' {vars}');
      if (tags(en[k]) !== tags(L[l][k])) bad.push(k + ' <tags>');
      if (!String(L[l][k]).trim()) bad.push(k + ' empty');
    }
    assert.deepEqual(bad, []);
  });
  test(`${l}: nothing left in English by mistake`, () => {
    const same = Object.keys(en).filter((k) => k in L[l] && L[l][k] === en[k] && en[k].length > 3 && !SAME.has(k) && /[a-z]{3}/.test(en[k]));
    assert.deepEqual(same, []);
  });
}
test('plural forms: every _one has an _other', () => {
  for (const k in en) if (k.endsWith('_one')) assert.ok(k.replace(/_one$/, '_other') in en, k);
});
test('every key used in the app exists in English', () => {
  const src = ['app.js', 'app.html', 'gyro.js', 'history.js'].map((f) => fs.readFileSync(new URL(`../web/${f}`, import.meta.url), 'utf8')).join('\n');
  const used = new Set();
  for (const m of src.matchAll(/\b(?:T|GDI18n\.t)\('([a-z0-9_]+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/\b(?:TN|GDI18n\.tn)\('([a-z0-9_]+)'/g)) { used.add(m[1] + '_one'); used.add(m[1] + '_other'); }
  for (const m of src.matchAll(/data-i18n(?:-html|-title|-placeholder|-aria-label)?="([a-z0-9_]+)"/g)) used.add(m[1]);
  const missing = [...used].filter((k) => !(k in en));
  assert.deepEqual(missing, []);
  assert.ok(used.size > 150, 'found ' + used.size);
});
// What's new: every release from 1.3 on must be complete in all languages.
vm.runInNewContext(fs.readFileSync(new URL('../web/changelog.js', import.meta.url), 'utf8'), ctx);
const num = (v) => v.split('.').reduce((a, n, i) => a + Number(n) / 1000 ** i, 0);
const facts = (s) => [...new Set(s.match(/github\.com\/[\w/-]+|(?:Logitech|Thrustmaster|Beitong|Machenike|DualSense|DualShock|System32|HTTPS|USB)|[A-Z]*\d+[A-Z\d.]*[A-Z\d]|\d+/g) || [])].sort().join(',');
for (const r of ctx.window.GD_CHANGELOG.filter((r) => num(r.version) >= num('1.3'))) {
  for (const l of ['fr', 'es', 'de', 'it', 'ja', 'zh']) {
    test(`what's new ${r.version} in ${l}: complete`, () => {
      const t = (r.i18n || {})[l];
      assert.ok(t && t.title, 'not translated');
      assert.notEqual(t.title, r.title, 'title still in English');
      assert.equal(t.items.length, r.items.length, 'number of lines');
      r.items.forEach((e, i) => {
        const x = t.items[i];
        assert.ok(x && x.trim() && x !== e, `line ${i + 1} empty or still English`);
        assert.equal(facts(x), facts(e), `line ${i + 1}: names or numbers differ`);
        if (e.includes(`“${en.update_now}”`)) assert.ok(x.includes(L[l].update_now), `line ${i + 1}: must use the app's own button name`);
      });
    });
  }
}
