(async function () {
  const el = document.getElementById('hist');
  let themes = [], defs = null, view = null, last = null;
  try { themes = await (await fetch('/api/themes')).json(); } catch (e) { /* none */ }
  try { defs = await GD.loadControllers(); } catch (e) { /* built-in list */ }
  // Bottom / right: anchor the list to the bottom / right of the OBS source
  function place(h) {
    el.style.left = el.style.right = el.style.top = el.style.bottom = '';
    if (h.dir === 'right') el.style.right = '12px'; else el.style.left = '12px';
    if (h.dir === 'bottom') el.style.bottom = '12px'; else el.style.top = '12px';
  }
  GD.connect({
    config: (raw) => {
      const cfg = GD.mergeConfig(raw);
      place(cfg.history);
      if (!view) { view = GDHistoryView.mount(el, cfg, { themes, defs }); if (last) view.update(last); }
      else view.setConfig(cfg);
    },
    state: (s) => { last = s; if (view) view.update(s); },
  });
})();
