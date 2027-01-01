// Gyro engine: turns the controller's motion sensors into a tilt (pitch / roll / yaw) and an
// aim dot. Pure math, no DOM. Used by the overlay, the /gyro page and the app; tested with node.
//
// Input (PadState.m): g = gyro in mrad/s (x pitch, y yaw, z roll), a = accelerometer in cm/s²,
// SDL axes: x right, y up out of the face, z toward the player.
(function (root) {
  'use strict';
  const R2D = 180 / Math.PI;
  const GRAV = 981; // cm/s²
  const TILT_TAU = 0.5; // s: how fast the accelerometer pulls the tilt back to the true angle
  const YAW_TAU = 3; // s: yaw has no reference, so it eases back to straight
  const RETURN = { slow: 1.2, medium: 0.6, fast: 0.3 }; // s: aim dot back to centre
  // Gyro offset (bias) learning. A real offset is steady; a hand always trembles a little, so
  // "steady" (low spread over the last ~0.25 s) tells a resting pad from slow aiming.
  const BIAS_TAU = 1.5; // s: how fast a small offset is learned
  const BIAS_TAU_HELD = 4; // s: the same while the hand trembles (slower, so slow aiming isn't eaten)
  const BIAS_SMALL = 1; // °/s: offsets this small are learned whenever the rate is steady
  const BIAS_MAX = 10; // °/s: bigger offsets (worn pads) are learned only when very still...
  const BIAS_WAIT = 1.5; // s: ...for this long (resting on the desk, not slow aiming)
  const STEADY = 0.6, VERY_STEADY = 0.35; // °/s: spread of the rate that counts as steady / very still
  const WIN_TAU = 0.25; // s: window for that spread
  // Aim dot: turning AIM_UNIT degrees (at 100% sensitivity) fills half the pad; bigger turns
  // fill it more and more (soft edge), so a 15°, 45° and 90° flick look different.
  const AIM_UNIT = 12;
  const AIM_CAP = 9; // ~110° of turn: beyond this the dot stays at ~90% of the edge

  // How much the tilted picture must shrink so nothing leaves the source: 1 = it fits as it is.
  // pts = outline points [x, y] from the centre it turns around; box = room on each side
  // {l, t, r, b} in px; angles in degrees, same order as the CSS: perspective rotateX rotateY rotateZ.
  function fitScale(pts, rx, ry, rz, box, persp) {
    const D = Math.PI / 180, cx = Math.cos(rx * D), sx = Math.sin(rx * D), cy = Math.cos(ry * D), sy = Math.sin(ry * D), cz = Math.cos(rz * D), sz = Math.sin(rz * D);
    let s = 1;
    for (const [px, py] of pts) {
      const x1 = px * cz - py * sz, y = px * sz + py * cz; // Z
      const x = x1 * cy, z1 = -x1 * sy; // Y
      const Y = y * cx - z1 * sx, z = (y * sx + z1 * cx) / persp; // X
      for (const [v, room] of [[x, box.r], [-x, box.l], [Y, box.b], [-Y, box.t]]) {
        if (v <= 0) continue;
        const d = v + room * z; // drawn at s*v / (1 - s*z), which must stay within room
        if (d > 0) s = Math.min(s, room / d);
      }
    }
    return Math.max(0.3, s);
  }

  function createFusion(opts) {
    let o = Object.assign({ aimSens: 100, aimReturn: 'medium' }, opts || {});
    let pitch = 0, roll = 0, yaw = 0; // absolute, degrees
    let n0 = null; // neutral pose { pitch, roll }
    let ax = 0, ay = 0, active = false, started = false; // ax/ay: aim position in AIM_UNITs
    const bias = [0, 0, 0], mean = [0, 0, 0], spread = [0, 0, 0];
    let haveMean = false, steadyFor = 0;

    function accAngles(a) {
      // pitch about x (shoulders up = +), roll about z (right side up = +)
      return { pitch: Math.atan2(-a[2], a[1]) * R2D, roll: Math.atan2(a[0], a[1]) * R2D };
    }

    function feed(m, dt) {
      if (!m || !m.on) { active = false; return; }
      dt = Math.min(Math.max(dt || 0, 0), 0.1);
      active = true;
      const raw = [0, 1, 2].map((i) => (m.g[i] / 1000) * R2D);
      const a = m.a, mag = Math.hypot(a[0], a[1], a[2]);
      const still = mag > GRAV * 0.75 && mag < GRAV * 1.25; // only trust gravity when not shaken
      // most gyros read a little even when still: learn that offset and take it off
      if (!haveMean) { for (let i = 0; i < 3; i++) mean[i] = raw[i]; haveMean = true; }
      const kw = dt / (WIN_TAU + dt);
      for (let i = 0; i < 3; i++) {
        const d = raw[i] - mean[i];
        mean[i] += d * kw;
        spread[i] += (d * d - spread[i]) * kw;
      }
      const sd = Math.sqrt(Math.max(spread[0], spread[1], spread[2]));
      steadyFor = still && sd < VERY_STEADY ? steadyFor + dt : 0;
      const off = Math.max(...[0, 1, 2].map((i) => Math.abs(mean[i] - bias[i])));
      // small offsets: learned always (slower while the hand trembles); big ones: only at rest
      const tau = off < BIAS_SMALL ? (sd < STEADY ? BIAS_TAU : BIAS_TAU_HELD) : (steadyFor >= BIAS_WAIT && off < BIAS_MAX ? BIAS_TAU : 0);
      if (still && tau) {
        const k = dt / (tau + dt);
        for (let i = 0; i < 3; i++) bias[i] += (mean[i] - bias[i]) * k;
      }
      const gx = raw[0] - bias[0], gy = raw[1] - bias[1], gz = raw[2] - bias[2];
      if (!started) {
        if (!still) return;
        const acc = accAngles(a);
        pitch = acc.pitch; roll = acc.roll; yaw = 0; started = true;
      } else {
        pitch += gx * dt; roll += gz * dt; yaw += gy * dt;
        if (still) {
          const acc = accAngles(a), k = dt / (TILT_TAU + dt);
          pitch += (acc.pitch - pitch) * k;
          roll += (acc.roll - roll) * k;
        }
        yaw *= Math.exp(-dt / YAW_TAU);
      }
      if (!n0) n0 = { pitch, roll };
      // aim dot: turning right / aiming up moves it right / up, then it springs back
      const s = (o.aimSens || 100) / 100 / AIM_UNIT;
      ax += -gy * dt * s; ay += -gx * dt * s;
      const back = Math.exp(-dt / (RETURN[o.aimReturn] || RETURN.medium));
      ax *= back; ay *= back;
      const r = Math.hypot(ax, ay);
      if (r > AIM_CAP) { ax *= AIM_CAP / r; ay *= AIM_CAP / r; }
    }

    // on the pad: r / (1 + r), so 1 AIM_UNIT is half way and the edge is never quite reached
    function aimOnPad() {
      const r = Math.hypot(ax, ay);
      if (r < 1e-9) return [0, 0];
      const k = 1 / (1 + r);
      return [ax * k, ay * k];
    }

    function state() {
      if (!started) return { active, pitch: 0, roll: 0, yaw: 0, aimX: 0, aimY: 0 };
      const [aimX, aimY] = aimOnPad();
      return { active, pitch: pitch - n0.pitch, roll: roll - n0.roll, yaw, aimX, aimY };
    }

    return {
      feed, state,
      recentre() { n0 = started ? { pitch, roll } : null; yaw = 0; ax = 0; ay = 0; },
      setOptions(x) { o = Object.assign(o, x || {}); },
    };
  }

  const api = { createFusion, fitScale, RETURN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GDGyro = api;
})(this);
