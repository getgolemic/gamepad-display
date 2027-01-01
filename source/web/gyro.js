// Gyro views: tilt the controller like the real one, and the aim dot (/gyro in OBS).
// Both read PadState.m through GDGyro (gyro-core.js). Nothing runs unless the option is on.
(function () {
  'use strict';
  const MAX_TILT = 40; // degrees, so the skin never flips or disappears edge-on
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : null);
  const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;

  // shared feeding: dt from the time between controller updates
  function feeder(fusion) {
    let last = 0;
    return (s) => {
      const now = performance.now();
      const dt = last ? (now - last) / 1000 : 0.008;
      last = now;
      fusion.feed(s && s.m, dt);
    };
  }

  // Tilt: el is the element the controller skin is drawn in. Two looks, on their own or together:
  // the skin tilts in 3D like the real controller, and/or a lean indicator shows which way it
  // leans (gyro.leanStyle): arrows beside the controller, or a small level whose ball rolls to
  // the side that dips, placed in the empty space between the grips.
  const ARROW = '<svg viewBox="0 0 40 40"><path d="M20 3 L37 22 H27 V37 H13 V22 H3 Z"/></svg>';
  const LEAN_MIN = 4, LEAN_FULL = 24; // degrees: the arrows start showing / are at full strength
  const LEVEL_FULL = 30; // degrees: the level's ball reaches its rim
  const LEVEL = '<svg class="gy-level" viewBox="-50 -50 100 100"><circle class="gy-lv-bg" r="46"/><path class="gy-lv-cross" d="M-46 0H46M0 -46V46"/><circle class="gy-lv-ring" r="17"/><circle class="gy-lv-ball" r="11"/></svg>';
  const LEAN_COLORS = { red: '#ff4d4f', blue: '#3d9bff', green: '#35d07f', purple: '#a26bff' };
  const SIDES = ['up', 'down', 'left', 'right'];
  const boxCache = {}; // image src -> visible (non-transparent) part of the picture, 0..1
  function visibleBox(img, done) {
    const key = img.currentSrc || img.src;
    if (boxCache[key]) return boxCache[key];
    if (!img.complete || !img.naturalWidth) { img.addEventListener('load', done, { once: true }); return null; }
    try {
      const w = Math.max(1, Math.round(img.naturalWidth / 4)), h = Math.max(1, Math.round(img.naturalHeight / 4));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, w, h);
      const d = cx.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      const far = Array.from({ length: 32 }, (_, i) => ({ c: Math.cos(i * Math.PI / 16), s: Math.sin(i * Math.PI / 16), v: -1e9, p: null }));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || d[(y * w + x - 1) * 4 + 3] <= 40 || d[(y * w + x + 1) * 4 + 3] <= 40) {
          for (const f of far) { const v = x * f.c + y * f.s; if (v > f.v) { f.v = v; f.p = [(x + 0.5) / w, (y + 0.5) / h]; } }
        }
      }
      const A = (x, y) => d[(y * w + x) * 4 + 3] > 40;
      if (x1 < 0) { boxCache[key] = { l: 0, t: 0, r: 1, b: 1, gap: null }; return boxCache[key]; }
      // the empty space between the grips: up the centre column from the bottom to the first solid pixel
      const mx = Math.round((x0 + x1) / 2);
      let gy0 = y0;
      for (let y = y1; y >= y0; y--) if (A(mx, y)) { gy0 = y + 1; break; }
      if (gy0 <= y0) gy0 = Math.round(y1 - (y1 - y0) * 0.35); // nothing solid in the middle (Joy-Con pair): use the lower part
      let gap = null;
      if (y1 - gy0 > 4) {
        const my = Math.round((gy0 + y1) / 2);
        let gl = mx, gr = mx;
        while (gl > x0 && !A(gl - 1, my)) gl--;
        while (gr < x1 && !A(gr + 1, my)) gr++;
        gap = { t: gy0 / h, b: (y1 + 1) / h, l: gl / w, r: (gr + 1) / w };
      }
      boxCache[key] = { l: x0 / w, t: y0 / h, r: (x1 + 1) / w, b: (y1 + 1) / h, gap, pts: far.map((f) => f.p) };
    } catch (e) { boxCache[key] = { l: 0, t: 0, r: 1, b: 1, gap: null }; }
    return boxCache[key];
  }
  function tilt(el, cfg) {
    let c = cfg, fusion = GDGyro.createFusion(), feed = feeder(fusion), zero = c.gyro.zero, raf = 0;
    let layer = null, parts = null, style = '';
    el.style.transformOrigin = '50% 50%';
    const on = () => !!(c.gyro.tilt || c.gyro.arrows);
    function makeLayer() {
      const parent = el.parentElement;
      if (!parent) return;
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      layer = document.createElement('div');
      layer.className = 'gy-arrows';
      parent.appendChild(layer);
    }
    const want = () => (c.gyro.leanStyle === 'level' ? 'level' : 'arrows');
    function build() {
      style = want();
      parts = {};
      if (style === 'level') {
        layer.innerHTML = `<div class="gy-lv">${LEVEL}</div>`;
        parts.level = layer.firstElementChild; parts.ball = layer.querySelector('.gy-lv-ball');
      } else {
        layer.innerHTML = SIDES.map((d) => `<div class="gy-arrow gy-${d}">${ARROW}</div>`).join('');
        SIDES.forEach((d, i) => { parts[d] = layer.children[i]; });
      }
    }
    function leanColor() {
      if (!layer) return;
      const o = c.overlay || {};
      layer.style.setProperty('--gy-acc', LEAN_COLORS[c.gyro.leanColor] || hex(o.highlight) || hex(c.accent) || '#e5484d');
      layer.style.setProperty('--gy-bg', rgba(hex(o.buttons) || '#2b2d33', 0.82));
      layer.style.setProperty('--gy-line', rgba(hex(o.outline) || '#ffffff', 0.3));
    }
    // where the controller really is: the visible part of the skin's photo (photo skins), else the whole skin
    function controllerBox(w, h) {
      const root = el.querySelector('.gd-skin'), cv = root && root.querySelector('.gd-canvas'), img = cv && cv.querySelector('img');
      if (!img) return { l: 0, t: 0, r: w, b: h };
      const vb = visibleBox(img, () => { if (!raf) raf = requestAnimationFrame(draw); });
      if (!vb) return { l: 0, t: 0, r: w, b: h };
      const cw = cv.offsetWidth, ch = cv.offsetHeight;
      const k = Math.min(root.clientWidth / cw, root.clientHeight / ch) || 1;
      const ox = root.offsetLeft + root.clientWidth / 2 - (cw * k) / 2, oy = root.offsetTop + root.clientHeight / 2 - (ch * k) / 2;
      const X = (v) => ox + (img.offsetLeft + v * img.offsetWidth) * k, Y = (v) => oy + (img.offsetTop + v * img.offsetHeight) * k;
      return { l: X(vb.l), t: Y(vb.t), r: X(vb.r), b: Y(vb.b), gap: vb.gap && { l: X(vb.gap.l), t: Y(vb.gap.t), r: X(vb.gap.r), b: Y(vb.gap.b) } };
    }
    // outline points of the drawn controller (its outer shape + the triggers), from the centre it
    // turns around, and the room on each side before the edge of the OBS source / preview
    let fit = null, fitAt = 0;
    function outline() {
      const now = performance.now();
      if (fit && now - fitAt < 250) return fit;
      fitAt = now;
      const W = el.offsetWidth, H = el.offsetHeight, parent = el.parentElement, pts = [];
      const root = el.querySelector('.gd-skin'), cv = root && root.querySelector('.gd-canvas'), img = cv && cv.querySelector('img');
      const vb = img && visibleBox(img, () => { fit = null; if (!raf) raf = requestAnimationFrame(draw); });
      if (vb && vb.pts) {
        const k = Math.min(root.clientWidth / cv.offsetWidth, root.clientHeight / cv.offsetHeight) || 1;
        const X = (v) => root.offsetLeft + root.clientWidth / 2 + (v - cv.offsetWidth / 2) * k - W / 2;
        const Y = (v) => root.offsetTop + root.clientHeight / 2 + (v - cv.offsetHeight / 2) * k - H / 2;
        for (const p of vb.pts) pts.push([X(img.offsetLeft + p[0] * img.offsetWidth), Y(img.offsetTop + p[1] * img.offsetHeight)]);
        for (const t of cv.querySelectorAll(':scope > .trig')) {
          const l = parseFloat(t.style.left), y = parseFloat(t.style.top), w = parseFloat(t.style.width || t.getAttribute('width')), h = parseFloat(t.style.height || t.getAttribute('height'));
          if (l + y + w + h > -1e6) pts.push([X(l), Y(y)], [X(l + w), Y(y)], [X(l), Y(y + h)], [X(l + w), Y(y + h)]);
        }
      } else pts.push([-W / 2, -H / 2], [W / 2, -H / 2], [-W / 2, H / 2], [W / 2, H / 2]);
      const same = el.offsetParent === parent, ox = el.offsetLeft - (same ? 0 : parent.offsetLeft) + W / 2, oy = el.offsetTop - (same ? 0 : parent.offsetTop) + H / 2;
      const edge = 6; // keep a little air for the glow
      const room = (v) => Math.max(20, v - edge);
      fit = { pts, box: { l: room(ox), t: room(oy), r: room(parent.clientWidth - ox), b: room(parent.clientHeight - oy) } };
      return fit;
    }
    function placeLayer() {
      // over the drawn controller (not the whole box): offsets aren't changed by the 3D tilt
      const W = el.offsetWidth, H = el.offsetHeight;
      Object.assign(layer.style, { left: el.offsetLeft + 'px', top: el.offsetTop + 'px', width: W + 'px', height: H + 'px' });
      const B = controllerBox(W, H), bw = B.r - B.l, bh = B.b - B.t, cx = (B.l + B.r) / 2, cy = (B.t + B.b) / 2;
      const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      if (style === 'arrows') {
        const size = lim(Math.min(bw, bh) * 0.17, 30, 96), half = size / 2, gap = size * 0.18;
        layer.style.setProperty('--gy-size', size + 'px');
        const at = { up: [cx, B.t - gap - half], down: [cx, B.b + gap + half], left: [B.l - gap - half, cy], right: [B.r + gap + half, cy] };
        for (const d of SIDES) {
          parts[d].style.left = lim(at[d][0], half, W - half) + 'px';
          parts[d].style.top = lim(at[d][1], half, H - half) + 'px';
        }
      } else {
        // the level: in the empty space between the grips when there is room, else just under the controller
        const ideal = lim(Math.min(bw, bh) * 0.22, 40, 120), G = B.gap;
        let size = ideal, x = cx, y = B.b + ideal * 0.1 + ideal / 2;
        if (G) {
          const fit = Math.min(ideal, (G.b - G.t) * 0.9, (G.r - G.l) * 0.9);
          if (fit >= 34) { size = fit; x = (G.l + G.r) / 2; y = (G.t + G.b) / 2; }
        }
        size = Math.min(size, W, H);
        Object.assign(parts.level.style, { width: size + 'px', height: size + 'px',
          left: lim(x, size / 2, W - size / 2) + 'px', top: lim(y, size / 2, H - size / 2) + 'px' });
      }
    }
    function hideAll() {
      el.style.transform = '';
      if (layer) layer.hidden = true;
    }
    function draw() {
      raf = 0;
      const st = fusion.state();
      if (!on() || !st.active) { hideAll(); return; }
      if (c.gyro.tilt) {
        const k = (+c.gyro.tiltStrength || 100) / 100;
        // screen = the controller seen from above: shoulders up comes toward you, right side up
        // turns toward you, turning left turns it anticlockwise on screen
        // and it shrinks just enough at big tilts to stay inside the source (nothing gets cut off)
        const rx = clamp(-st.pitch * k, MAX_TILT), ry = clamp(-st.roll * k, MAX_TILT), rz = clamp(-st.yaw * k, MAX_TILT);
        const o = outline(), size = GDGyro.fitScale(o.pts, rx, ry, rz, o.box, 1100);
        el.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${size.toFixed(4)})`;
      } else el.style.transform = '';
      if (c.gyro.arrows) {
        if (!layer) { makeLayer(); if (!layer) return; }
        if (!parts || style !== want()) { build(); leanColor(); }
        layer.hidden = false;
        layer.dataset.style = style;
        placeLayer();
        // 0 below LEAN_MIN, then from 0.35 (clearly visible, not a faint ghost) to 1 at LEAN_FULL
        const lvl = (v) => { const a = Math.abs(v); return a < LEAN_MIN ? 0 : Math.min(1, (a - LEAN_MIN) / (LEAN_FULL - LEAN_MIN)); };
        // leaning forward (shoulders down) = up, back = down, right side down = right
        const lv = { up: st.pitch < 0 ? lvl(st.pitch) : 0, down: st.pitch > 0 ? lvl(st.pitch) : 0,
          left: st.roll > 0 ? lvl(st.roll) : 0, right: st.roll < 0 ? lvl(st.roll) : 0 };
        if (style === 'level') {
          // the ball rolls to the side that dips: right side down = right, leaning forward = up
          let bx = -st.roll / LEVEL_FULL, by = st.pitch / LEVEL_FULL;
          const r = Math.hypot(bx, by);
          if (r > 1) { bx /= r; by /= r; }
          parts.ball.setAttribute('cx', (bx * 33).toFixed(1));
          parts.ball.setAttribute('cy', (by * 33).toFixed(1));
          parts.level.classList.toggle('tilted', Math.max(Math.abs(st.roll), Math.abs(st.pitch)) >= LEAN_MIN);
        } else {
          for (const d of SIDES) {
            const v = lv[d];
            parts[d].style.opacity = v > 0 ? (0.35 + 0.65 * v).toFixed(2) : '0';
            parts[d].style.setProperty('--gy-s', (0.85 + 0.3 * v).toFixed(2)); // arrows grow a little
          }
        }
      } else if (layer) layer.hidden = true;
    }
    return {
      update(s) {
        if (!on()) { if (el.style.transform || (layer && !layer.hidden)) hideAll(); return; }
        feed(s);
        if (!raf) raf = requestAnimationFrame(draw);
      },
      setConfig(next) {
        c = next; fit = null;
        if (layer && parts && style !== want()) build();
        leanColor();
        if (c.gyro.zero !== zero) { zero = c.gyro.zero; fusion.recentre(); }
        if (!on()) hideAll();
        else if (!raf) raf = requestAnimationFrame(draw);
      },
      state: () => fusion.state(),
    };
  }

  // Aim dot: a round pad with a crosshair, the dot, and a short fading trail
  const TRAIL_MS = 450;
  function aim(el, cfg) {
    let c = cfg, fusion = GDGyro.createFusion(), feed = feeder(fusion), zero = c.gyro.zero, raf = 0;
    const trail = [];
    el.innerHTML = `<svg class="gy-aim" viewBox="-110 -110 220 220">
      <circle class="gy-bg" r="100"/><path class="gy-cross" d="M-100 0H100M0 -100V100"/>
      <circle class="gy-ring" r="50"/><path class="gy-trail" d=""/><circle class="gy-dot" r="11"/></svg>
      <div class="gy-none" hidden>${window.GDI18n ? GDI18n.t('gy_none_short') : 'No gyro on this controller'}</div>`;
    const svg = el.firstElementChild, path = el.querySelector('.gy-trail'), dot = el.querySelector('.gy-dot'), none = el.querySelector('.gy-none');
    function style() {
      const o = c.overlay || {};
      const acc = hex(o.highlight) || hex(c.accent) || '#e5484d';
      const base = hex(o.buttons) || '#2b2d33';
      svg.style.setProperty('--gy-acc', acc);
      svg.style.setProperty('--gy-bg', rgba(base, 0.78));
      svg.style.setProperty('--gy-line', rgba(hex(o.outline) || '#ffffff', 0.22));
      svg.style.setProperty('--gy-glow', o.glow === false ? 'none' : `drop-shadow(0 0 6px ${acc})`);
    }
    function draw() {
      raf = 0;
      const st = fusion.state(), now = performance.now();
      none.hidden = st.active;
      const x = st.aimX * 89, y = st.aimY * 89;
      dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1));
      if (c.gyro.trail) {
        trail.push([x, y, now]);
        while (trail.length && now - trail[0][2] > TRAIL_MS) trail.shift();
        path.setAttribute('d', trail.length > 1 ? 'M' + trail.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') : '');
      } else path.setAttribute('d', '');
      // keep animating while the dot is still moving back to the centre
      if (st.active && (Math.abs(st.aimX) > 0.002 || Math.abs(st.aimY) > 0.002 || trail.length > 1)) raf = requestAnimationFrame(draw);
    }
    style();
    fusion.setOptions({ aimSens: c.gyro.aimSens, aimReturn: c.gyro.aimReturn });
    return {
      update(s) { feed(s); if (!raf) raf = requestAnimationFrame(draw); },
      setConfig(next) {
        c = next; style();
        fusion.setOptions({ aimSens: c.gyro.aimSens, aimReturn: c.gyro.aimReturn });
        if (c.gyro.zero !== zero) { zero = c.gyro.zero; fusion.recentre(); }
        if (!raf) raf = requestAnimationFrame(draw);
      },
      state: () => fusion.state(),
    };
  }

  window.GDGyroView = { tilt, aim };
})();
