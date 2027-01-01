// /gyro: the aim dot as its own OBS browser source
(function () {
  const el = document.getElementById('aim');
  let view = null, last = null;
  GD.connect({
    config: (raw) => {
      const cfg = GD.mergeConfig(raw);
      if (!view && window.GDI18n) GDI18n.setLang(cfg.lang || 'en');
      if (!view) { view = GDGyroView.aim(el, cfg); if (last) view.update(last); } else view.setConfig(cfg);
    },
    state: (s) => { last = s; if (view) view.update(s); },
  });
})();
