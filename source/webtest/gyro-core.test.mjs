import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const G = require('../web/gyro-core.js');
const DT = 0.008, D = Math.PI / 180;
// sensor reading for a pad at pitch th / roll ph (radians), turning at rates g (rad/s)
const m = (th, ph, g = [0, 0, 0]) => ({ on: true, g: g.map((v) => Math.round(v * 1000)),
  a: [981 * Math.sin(ph), 981 * Math.cos(ph) * Math.cos(th), -981 * Math.cos(ph) * Math.sin(th)].map(Math.round) });
const run = (f, n, sample) => { for (let i = 0; i < n; i++) f.feed(typeof sample === 'function' ? sample(i) : sample, DT); };

test('flat and still: no tilt, aim in the centre', () => {
  const f = G.createFusion();
  run(f, 200, m(0, 0));
  const s = f.state();
  assert.ok(Math.abs(s.pitch) < 0.5 && Math.abs(s.roll) < 0.5 && Math.abs(s.yaw) < 0.5, JSON.stringify(s));
  assert.ok(Math.abs(s.aimX) < 0.01 && Math.abs(s.aimY) < 0.01);
});

test('tilt is measured from how the pad was held at the start (or at Recentre)', () => {
  const f = G.createFusion();
  run(f, 100, m(30 * D, 0)); // held tilted toward the player, the usual way
  assert.ok(Math.abs(f.state().pitch) < 1, 'start pose counts as level');
  // lift the shoulders 20° more over 0.4 s, with matching gyro
  const rate = (20 * D) / 0.4;
  run(f, 50, (i) => m((30 + 20 * (i + 1) / 50) * D, 0, [rate, 0, 0]));
  run(f, 60, m(50 * D, 0));
  assert.ok(Math.abs(f.state().pitch - 20) < 2, 'pitch ' + f.state().pitch);
  f.recentre();
  run(f, 20, m(50 * D, 0));
  assert.ok(Math.abs(f.state().pitch) < 1, 'recentre makes the new pose level');
});

test('roll follows the accelerometer and gyro the same way', () => {
  const f = G.createFusion();
  run(f, 50, m(0, 0));
  const rate = (15 * D) / 0.3;
  run(f, 37, (i) => m(0, 15 * D * Math.min(1, (i + 1) / 37), [0, 0, rate]));
  run(f, 60, m(0, 15 * D));
  assert.ok(Math.abs(f.state().roll - 15) < 2, 'roll ' + f.state().roll);
});

test('turning shows as yaw and drifts back to straight', () => {
  const f = G.createFusion();
  run(f, 50, m(0, 0));
  run(f, 25, m(0, 0, [0, 1, 0])); // 0.2 s at 1 rad/s ≈ 11°
  assert.ok(f.state().yaw > 8, 'yaw ' + f.state().yaw);
  run(f, 1500, m(0, 0)); // 12 s still
  assert.ok(Math.abs(f.state().yaw) < 1, 'yaw drifted back: ' + f.state().yaw);
});

test('aim dot: turning right moves it right, aiming up moves it up, then it returns', () => {
  const f = G.createFusion({ aimSens: 100, aimReturn: 'medium' });
  run(f, 50, m(0, 0));
  run(f, 12, m(0, 0, [0, -0.6, 0])); // turn right
  assert.ok(f.state().aimX > 0.1, 'aimX ' + f.state().aimX);
  run(f, 12, m(0, 0, [0.6, 0, 0])); // aim up
  assert.ok(f.state().aimY < -0.1, 'aimY ' + f.state().aimY);
  run(f, 500, m(0, 0));
  assert.ok(Math.hypot(f.state().aimX, f.state().aimY) < 0.02, 'returned to centre');
  run(f, 200, m(0, 0, [0, -6, 0])); // a big fast swipe stays inside the pad
  assert.ok(Math.hypot(f.state().aimX, f.state().aimY) <= 1.0001);
});

test('shaking (not just gravity) does not throw the tilt off', () => {
  const f = G.createFusion();
  run(f, 100, m(0, 0));
  run(f, 30, { on: true, g: [0, 0, 0], a: [2500, 300, -1800] }); // a hard shake
  assert.ok(Math.abs(f.state().pitch) < 3 && Math.abs(f.state().roll) < 3, JSON.stringify(f.state()));
});

test('no motion data: nothing moves', () => {
  const f = G.createFusion();
  run(f, 50, { on: false, g: [0, 0, 0], a: [0, 0, 0] });
  const s = f.state();
  assert.equal(s.active, false);
  assert.equal(s.pitch, 0); assert.equal(s.aimX, 0);
});

test('a small gyro offset (bias) while still is learned, so the aim dot stays centred', () => {
  const f = G.createFusion();
  run(f, 50, m(0, 0));
  run(f, 1250, m(0, 0, [0.012, 0.015, -0.01])); // ~0.7-0.9 °/s of drift for 10 s
  const s = f.state();
  assert.ok(Math.hypot(s.aimX, s.aimY) < 0.01 && Math.abs(s.yaw) < 0.5, JSON.stringify(s));
  // a real turn still shows
  run(f, 25, m(0, 0, [0.012, -1, -0.01]));
  assert.ok(f.state().aimX > 0.2, 'turn after bias learning: ' + f.state().aimX);
});

// realistic sensor: offset + noise (hand tremor), quantised like the server sends it
function noisy(rateDeg, bias, nz, seed) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  return () => ({ on: true, g: [0, 1, 2].map((i) => Math.round(((rateDeg[i] + bias[i] + gauss() * nz) * D * 1000) / 10) * 10), a: [0, 981, 0] });
}
const peakFlick = (deg) => {
  const f = G.createFusion();
  run(f, 100, m(0, 0));
  let peak = 0;
  for (let i = 0; i < 100; i++) { f.feed(m(0, 0, [0, i < 19 ? -(deg * D) / 0.152 : 0, 0]), DT); peak = Math.max(peak, f.state().aimX); }
  return peak;
};

test('aim dot: bigger flicks fill more of the pad (soft edge, not a wall at 15°)', () => {
  const p = [4, 15, 45, 90].map(peakFlick);
  assert.ok(p[0] > 0.18 && p[0] < 0.32, 'small 4° correction clearly visible: ' + p[0]);
  assert.ok(p[1] < p[2] - 0.1 && p[2] < p[3] - 0.05, 'graded: ' + p.map((x) => x.toFixed(2)));
  assert.ok(p[3] < 0.95, 'never glued to the edge: ' + p[3]);
});

test('a worn pad with a big offset (4 °/s) is corrected once it rests', () => {
  const f = G.createFusion(), s = noisy([0, 0, 0], [4, -4, 2], 0.15, 7);
  run(f, 1250, s); // 10 s on the desk
  const st = f.state();
  assert.ok(Math.hypot(st.aimX, st.aimY) < 0.02 && Math.abs(st.yaw) < 2, JSON.stringify(st));
});

test('slow aiming with a trembling hand is not taken for an offset', () => {
  const f = G.createFusion(), rest = noisy([0, 0, 0], [0.5, -0.5, 0.3], 0.7, 3), track = noisy([0, -2, 0], [0.5, -0.5, 0.3], 0.7, 5);
  run(f, 375, rest);
  run(f, 500, track); // 4 s following a target at 2 °/s
  assert.ok(f.state().aimX > 0.06, 'slow aim still shows: ' + f.state().aimX);
});

test('a small offset is learned even while the pad is held (hand tremor)', () => {
  const f = G.createFusion(), s = noisy([0, 0, 0], [0.8, -0.8, 0.4], 1.0, 11);
  run(f, 1875, s); // 15 s in the hands
  assert.ok(Math.hypot(f.state().aimX, f.state().aimY) < 0.02, 'centred: ' + JSON.stringify(f.state()));
});

test('fitScale: a flat controller keeps its size, a tilted one always stays inside the source', () => {
  const pts = [[-360, -290], [360, -290], [-368, 290], [368, 290], [-300, 0], [300, 0]], box = { l: 394, t: 314, r: 394, b: 314 }, P = 1100;
  assert.equal(G.fitScale(pts, 0, 0, 0, box, P), 1);
  for (let rx = -40; rx <= 40; rx += 10) for (let ry = -40; ry <= 40; ry += 10) for (let rz = -40; rz <= 40; rz += 10) {
    const s = G.fitScale(pts, rx, ry, rz, box, P);
    assert.ok(s > 0.5 && s <= 1, `${rx},${ry},${rz}: ${s}`);
    for (const [px, py] of pts) {
      const c = Math.cos, n = Math.sin, a = px * s, b = py * s;
      const x1 = a * c(rz * D) - b * n(rz * D), y1 = a * n(rz * D) + b * c(rz * D);
      const x = x1 * c(ry * D), z1 = -x1 * n(ry * D), y = y1 * c(rx * D) - z1 * n(rx * D), z = y1 * n(rx * D) + z1 * c(rx * D), w = 1 - z / P;
      assert.ok(Math.abs(x / w) <= box.r + 0.01 && Math.abs(y / w) <= box.b + 0.01, `${rx},${ry},${rz} leaves the source`);
    }
  }
});
