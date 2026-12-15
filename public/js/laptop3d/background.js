/* Fondo tecnológico: cambia con cada capítulo */
import * as THREE from 'three';
import { laptop } from './parts.js';
import { camera, stage } from './scene.js';
import { REDUCED, clamp01, ease, lerp } from './utils.js';

const bg = document.getElementById('bg'), bx = bg.getContext('2d');
let BWp = 1, BHp = 1, bdpr = 1, traceLayer = null, fxLayer = null, traces = [], motes = [];
const BG_KEYS = [ // p · glow principal (x,y,r,rgb,a) · glow 2 · circuitos · pulsos · piso · anillos
  { p: 0.00, g1: [0.70, 0.46, 0.55, [11, 110, 153], 0.42], g2: [0.18, 0.95, 0.40, [14, 165, 233], 0.10], tr: 0.20, pu: 0.25, fl: 0.00, rg: 0.25 },
  { p: 0.25, g1: [0.66, 0.50, 0.60, [14, 165, 233], 0.40], g2: [0.10, 0.20, 0.45, [11, 110, 153], 0.22], tr: 0.42, pu: 0.85, fl: 0.15, rg: 0.95 },
  { p: 0.55, g1: [0.30, 0.48, 0.62, [8, 145, 178], 0.42], g2: [0.85, 0.75, 0.45, [22, 163, 74], 0.20], tr: 0.55, pu: 1.00, fl: 0.65, rg: 0.55 },
  { p: 0.85, g1: [0.66, 0.40, 0.70, [11, 110, 153], 0.55], g2: [0.25, 0.85, 0.50, [14, 165, 233], 0.22], tr: 0.38, pu: 0.70, fl: 1.00, rg: 0.35 },
  { p: 1.00, g1: [0.72, 0.42, 0.58, [11, 110, 153], 0.48], g2: [0.18, 0.95, 0.40, [14, 165, 233], 0.14], tr: 0.28, pu: 0.45, fl: 0.35, rg: 0.25 },
];
function bgState(p) {
  let i = 0; while (i < BG_KEYS.length - 2 && p > BG_KEYS[i + 1].p) i++;
  const A = BG_KEYS[i], B = BG_KEYS[i + 1], t = ease(clamp01((p - A.p) / (B.p - A.p)));
  const mix = (a, b) => a.map((v, k) => Array.isArray(v) ? v.map((c, j) => lerp(c, b[k][j], t)) : lerp(v, b[k], t));
  return { g1: mix(A.g1, B.g1), g2: mix(A.g2, B.g2), tr: lerp(A.tr, B.tr, t), pu: lerp(A.pu, B.pu, t), fl: lerp(A.fl, B.fl, t), rg: lerp(A.rg, B.rg, t) };
}
export function buildBg() {
  bdpr = Math.min(devicePixelRatio || 1, 1.25);
  BWp = bg.width = Math.max(1, Math.round(stage.clientWidth * bdpr));
  BHp = bg.height = Math.max(1, Math.round(stage.clientHeight * bdpr));
  let sd = 1337; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const step = 28 * bdpr, dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  traces = [];
  const count = Math.round(BWp * BHp / (step * step * 20));
  for (let i = 0; i < count; i++) {
    let x = Math.round(r() * BWp / step) * step, y = Math.round(r() * BHp / step) * step, dir = Math.floor(r() * 4);
    const pts = [[x, y]];
    const n = 2 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      if (r() < 0.4) { const d = dirs[dir], d2 = dirs[(dir + 1) % 4], m = (1 + Math.floor(r() * 2)) * step; x += (d[0] + d2[0]) * m; y += (d[1] + d2[1]) * m; dir = (dir + 1) % 4; }
      else { const d = dirs[dir], m = (2 + Math.floor(r() * 6)) * step; x += d[0] * m; y += d[1] * m; dir = (dir + (r() < 0.5 ? 1 : 3)) % 4; }
      pts.push([x, y]);
    }
    let L = 0; for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    traces.push({ pts, L, speed: 0.06 + r() * 0.14, off: r(), green: r() < 0.22 });
  }
  traceLayer = document.createElement('canvas'); traceLayer.width = BWp; traceLayer.height = BHp;
  fxLayer = document.createElement('canvas'); fxLayer.width = BWp; fxLayer.height = BHp;
  const g = traceLayer.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round';
  traces.forEach(t => {
    g.strokeStyle = t.green ? 'rgba(74,222,128,.42)' : 'rgba(56,189,248,.42)'; g.lineWidth = 1 * bdpr;
    g.beginPath(); t.pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    [t.pts[0], t.pts[t.pts.length - 1]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.2 * bdpr, 0, Math.PI * 2); g.stroke(); });
  });
  // pads tipo chip
  for (let i = 0; i < Math.round(count / 8); i++) {
    const x = Math.round(r() * BWp / step) * step, y = Math.round(r() * BHp / step) * step, w = (2 + Math.floor(r() * 3)) * step, h = (1 + Math.floor(r() * 2)) * step;
    g.strokeStyle = 'rgba(56,189,248,.35)'; g.lineWidth = 1 * bdpr; g.strokeRect(x, y, w, h);
    g.fillStyle = 'rgba(56,189,248,.35)';
    for (let k = 4 * bdpr; k < w - 2 * bdpr; k += 7 * bdpr) { g.fillRect(x + k, y - 5 * bdpr, 2 * bdpr, 5 * bdpr); g.fillRect(x + k, y + h, 2 * bdpr, 5 * bdpr); }
  }
  // desvanecer arriba (menú) y abajo (barra de progreso)
  const v = g.createLinearGradient(0, 0, 0, BHp);
  v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.16, 'rgba(0,0,0,0)'); v.addColorStop(0.82, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, BWp, BHp);
  motes = Array.from({ length: 70 }, () => ({ x: r(), y: r(), z: 0.2 + r() * 0.8, s: 0.3 + r() * 0.7, ph: r() * 6.28 }));
}
const lap2d = new THREE.Vector3();
export function drawBg(p, time) {
  const S = bgState(p), W2 = BWp, H2 = BHp;
  bx.globalCompositeOperation = 'source-over'; bx.globalAlpha = 1;
  const base = bx.createLinearGradient(0, 0, 0, H2); base.addColorStop(0, '#0B1A2E'); base.addColorStop(1, '#050C17');
  bx.fillStyle = base; bx.fillRect(0, 0, W2, H2);
  [S.g1, S.g2].forEach(([gx, gy, gr, c, a]) => {
    const R = gr * Math.max(W2, H2), grd = bx.createRadialGradient(gx * W2, gy * H2, 0, gx * W2, gy * H2, R);
    grd.addColorStop(0, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`); grd.addColorStop(1, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0)`);
    bx.fillStyle = grd; bx.fillRect(0, 0, W2, H2);
  });
  // piso en perspectiva
  if (S.fl > 0.01) {
    const hz = H2 * 0.66, vx = W2 * 0.5;
    bx.save(); bx.globalAlpha = S.fl * 0.55; bx.lineWidth = 1 * bdpr;
    const fg = bx.createLinearGradient(0, hz, 0, H2); fg.addColorStop(0, 'rgba(56,189,248,0)'); fg.addColorStop(1, 'rgba(56,189,248,.5)');
    bx.strokeStyle = fg;
    for (let i = -18; i <= 18; i++) { bx.beginPath(); bx.moveTo(vx + i * W2 * 0.012, hz); bx.lineTo(vx + i * W2 * 0.11, H2); bx.stroke(); }
    const sc = REDUCED ? 0 : (time * 0.25) % 1;
    for (let k = 0; k < 14; k++) { const t = (k + sc) / 14, y = hz + (H2 - hz) * t * t; bx.beginPath(); bx.moveTo(0, y); bx.lineTo(W2, y); bx.stroke(); }
    bx.restore();
  }
  // circuitos + pulsos, en una capa que se desvanece lejos de la laptop
  lap2d.set(0, 0.55, 0).applyMatrix4(laptop.matrixWorld).project(camera);
  const cx = (lap2d.x * 0.5 + 0.5) * W2, cy = (-lap2d.y * 0.5 + 0.5) * H2, R0 = Math.min(W2, H2) * 0.36;
  if (!Number.isFinite(cx) || !Number.isFinite(cy) || W2 < 2 || H2 < 2) return;
  const fx = fxLayer.getContext('2d');
  fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1; fx.clearRect(0, 0, W2, H2);
  fx.globalAlpha = S.tr; fx.drawImage(traceLayer, 0, 0);
  {
    const bx = fx;
    if (S.pu > 0.01) {
    bx.globalCompositeOperation = 'lighter'; bx.lineCap = 'round'; bx.lineJoin = 'round';
    const speedUp = 1 + S.pu * 1.5;
    traces.forEach((t, i) => {
      if ((i % 10) / 10 > S.pu) return;
      const u = REDUCED ? t.off : (t.off + time * t.speed * speedUp) % 1, seg = Math.min(90 * bdpr, t.L * 0.35);
      bx.setLineDash([seg, t.L + seg]); bx.lineDashOffset = -u * (t.L + seg) + seg;
      bx.beginPath(); t.pts.forEach(([x, y], k) => k ? bx.lineTo(x, y) : bx.moveTo(x, y));
      bx.globalAlpha = 0.18 * S.pu; bx.lineWidth = 6 * bdpr; bx.strokeStyle = t.green ? '#4ade80' : '#38bdf8'; bx.stroke();
      bx.globalAlpha = 0.9 * S.pu; bx.lineWidth = 1.6 * bdpr; bx.strokeStyle = t.green ? '#bbf7d0' : '#e0f2fe'; bx.stroke();
    });
    bx.setLineDash([]);
    }
  }
  fx.globalCompositeOperation = 'destination-in'; fx.globalAlpha = 1;
  const mR = Math.max(W2, H2) * 0.55, mk = fx.createRadialGradient(cx, cy, mR * 0.15, cx, cy, mR);
  mk.addColorStop(0, 'rgba(0,0,0,1)'); mk.addColorStop(0.55, 'rgba(0,0,0,.55)'); mk.addColorStop(1, 'rgba(0,0,0,0)');
  fx.fillStyle = mk; fx.fillRect(0, 0, W2, H2);
  bx.globalCompositeOperation = 'source-over'; bx.globalAlpha = 1; bx.drawImage(fxLayer, 0, 0);
  // anillos HUD alrededor de la laptop
  if (S.rg > 0.01) {
    bx.globalCompositeOperation = 'lighter'; bx.strokeStyle = '#38bdf8';
    const rot = REDUCED ? 0 : time * 0.12;
    [[1.0, 0.22, [2, 10], rot], [1.18, 0.12, [40 * bdpr, 18 * bdpr], -rot * 0.6], [1.36, 0.08, [1, 7], rot * 0.35]].forEach(([k, a, dash, rr]) => {
      bx.save(); bx.translate(cx, cy); bx.rotate(rr); bx.scale(1, 0.42);
      bx.globalAlpha = a * S.rg; bx.lineWidth = 1.2 * bdpr; bx.setLineDash(dash.map(d => d * bdpr));
      bx.beginPath(); bx.arc(0, 0, R0 * k, 0, Math.PI * 2); bx.stroke(); bx.restore();
    });
    bx.setLineDash([]);
    // marcas
    bx.save(); bx.translate(cx, cy); bx.scale(1, 0.42); bx.globalAlpha = 0.35 * S.rg; bx.lineWidth = 2 * bdpr;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (REDUCED ? 0 : time * 0.12); bx.beginPath(); bx.arc(0, 0, R0, a - 0.08, a + 0.08); bx.stroke(); }
    bx.restore();
  }
  // partículas de luz (bokeh)
  bx.globalCompositeOperation = 'lighter';
  motes.forEach(m => {
    const y = ((m.y - (REDUCED ? 0 : time * 0.006 * m.z) - p * 0.35 * m.z) % 1 + 1) % 1;
    const x = m.x + Math.sin(time * 0.2 + m.ph) * 0.004;
    const rad = (1 + m.s * 3.5 * m.z) * bdpr;
    bx.globalAlpha = (0.15 + 0.35 * m.z) * (0.6 + 0.4 * Math.sin(time * 0.8 + m.ph));
    bx.fillStyle = m.z > 0.75 ? '#bae6fd' : '#38bdf8';
    bx.beginPath(); bx.arc(x * W2, y * H2, rad, 0, Math.PI * 2); bx.fill();
  });
  bx.globalCompositeOperation = 'source-over'; bx.globalAlpha = 1;
}
