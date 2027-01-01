(async function () {
  const q = new URLSearchParams(location.search);
  const el = document.getElementById('pad');
  let defs = await GD.loadControllers();
  let cfg = null, update = () => {}, last = null, sig = '', tilt = null;

  async function render(raw) {
    cfg = GD.mergeConfig(raw);
    if (!tilt) tilt = GDGyroView.tilt(el, cfg); else tilt.setConfig(cfg);
    const id = q.get('controller') || cfg.controller;
    let def = defs.find((d) => d.id === id && d.skins.length);
    if (!def) { defs = await GD.loadControllers(); def = defs.find((d) => d.id === id && d.skins.length) || defs.find((d) => d.skins.length) || defs[0]; }
    const sk = GD.pickSkin(def, cfg);
    const s = JSON.stringify([def.id, sk && sk.folder, cfg.overlay, cfg.accent, cfg.extras[def.id], cfg.deadzone]);
    if (s === sig) return;
    sig = s;
    update = GD.mount(el, def, cfg);
    update(last);
  }
  // The server sends up to 125 updates a second but OBS draws at its frame rate (usually 60),
  // so draw only the newest state once per frame. A button tapped and released between two
  // frames is still drawn for one frame. The gyro gets every sample (it integrates motion).
  let raf = 0, drawn = 0, seen = 0;
  function frame() {
    raf = 0;
    if (!last) return;
    const missed = seen & ~(last.b | 0) & ~drawn;
    const s = missed ? Object.assign({}, last, { b: (last.b | 0) | missed }) : last;
    update(s); drawn = s.b | 0; seen = last.b | 0;
    if (missed) raf = requestAnimationFrame(frame); // show the real state on the next frame
  }
  GD.connect({
    config: render,
    state: (s) => {
      last = s; seen |= s.b | 0;
      if (!raf) raf = requestAnimationFrame(frame);
      if (tilt) tilt.update(s);
    },
  });
})();
