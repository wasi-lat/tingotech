/* Tapa inferior, tornillos, batería, carcasa superior y teclado */
import * as THREE from 'three';
import { box, canvasTex, dummy, mesh } from './helpers.js';
import { M } from './materials.js';
import { D, W, laptop, part } from './parts.js';

/* --- tapa inferior --- */
const bottom = new THREE.Group(); laptop.add(bottom);
{
  // tapa inferior delgada y metida 2 mm: cerrada se ve como una sola pieza con la carcasa
  const shell = mesh(box(W - 0.04, 0.02, D - 0.04, 0.008, 3), M.aluInner); shell.position.y = 0.01; bottom.add(shell);
  // rejillas de ventilación
  const ventMat = M.black;
  for (let i = 0; i < 22; i++) {
    const v = mesh(box(0.035, 0.004, 0.36, 0.002, 1), ventMat, false); v.position.set(-0.75 + i * 0.07, -0.0005, -0.55); bottom.add(v);
  }
  // patas de goma
  const feetGeo = new THREE.CapsuleGeometry(0.03, 2.3, 4, 12);
  [-0.82, 0.82].forEach(z => { const f = mesh(feetGeo, M.rubber); f.rotation.z = Math.PI / 2; f.position.set(0, -0.008, z); f.scale.set(1, 1, 0.6); bottom.add(f); });
  // borde interior
}
part(bottom, [0, -0.78, 0.05], [0.05, 0, 0], 0.12, 0.5);

/* --- tornillos --- */
const screwPos = [[-1.42, -0.95], [-0.5, -0.98], [0.5, -0.98], [1.42, -0.95], [-1.42, 0.95], [-0.5, 0.98], [0.5, 0.98], [1.42, 0.95], [-1.45, 0], [1.45, 0]];
const screwGeoHead = new THREE.CylinderGeometry(0.032, 0.032, 0.012, 24);
const screwGeoBody = new THREE.CylinderGeometry(0.014, 0.012, 0.09, 12);
const slotGeo = new THREE.BoxGeometry(0.044, 0.006, 0.008);
screwPos.forEach(([x, z], i) => {
  const s = new THREE.Group();
  const head = mesh(screwGeoHead, M.screw); s.add(head);
  const body = mesh(screwGeoBody, M.steel); body.position.y = 0.05; s.add(body);
  const s1 = mesh(slotGeo, M.black, false); s1.position.y = -0.005; s.add(s1);
  const s2 = s1.clone(); s2.rotation.y = Math.PI / 2; s.add(s2);
  s.position.set(x, -0.004, z);
  laptop.add(s);
  const out = new THREE.Vector2(x, z).normalize().multiplyScalar(0.55);
  part(s, [out.x, -1.45 - (i % 3) * 0.12, out.y], [0.3 * (i % 2 ? 1 : -1), 0, 0], 0.0 + i * 0.012, 0.32 + i * 0.012, { spinScrew: true });
});

/* --- batería --- */
const battery = new THREE.Group(); laptop.add(battery);
{
  const label = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#24272c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8eaed'; g.fillRect(40, 60, 520, 390);
    g.fillStyle = '#0F172A'; g.font = '700 54px "Roboto", sans-serif'; g.fillText('Li-ion BATTERY', 70, 140);
    g.font = '500 34px "Roboto", sans-serif';
    ['11.55V ⎓ 4950mAh 57Wh', 'Model TT-B14 · 3 cells', 'Do not disassemble'].forEach((t, i) => g.fillText(t, 70, 210 + i * 56));
    g.fillStyle = '#16A34A'; g.fillRect(70, 395, 200, 14);
    g.strokeStyle = '#3a3f46'; g.lineWidth = 6;
    for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(i * w / 3 + 200, 0); g.lineTo(i * w / 3 + 200, h); g.stroke(); }
  });
  const bmat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: label, roughness: 0.55 });
  const b = mesh(box(1.9, 0.07, 0.72, 0.02, 3), M.plastic);
  b.position.set(0, 0.1, 0.52); battery.add(b);
  const top = mesh(new THREE.PlaneGeometry(1.86, 0.68), bmat, false); top.rotation.x = -Math.PI / 2; top.position.set(0, 0.1361, 0.52); battery.add(top);
  const conn = mesh(box(0.22, 0.03, 0.12, 0.008), M.black); conn.position.set(0.6, 0.09, 0.1); battery.add(conn);
}
part(battery, [0, -0.36, 0.15], [0, 0, 0], 0.32, 0.7);

/* --- carcasa superior + teclado + trackpad --- */
const top = new THREE.Group(); laptop.add(top);
let keysGroup;
{
  const deckTex = canvasTex(2048, 1428, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    // pozo del teclado
    const kx = w * 0.075, ky = h * 0.07, kw = w * 0.85, kh = h * 0.48;
    g.fillStyle = '#5a6067'; g.beginPath(); g.roundRect(kx - 14, ky - 14, kw + 28, kh + 28, 22); g.fill();
    // parlantes
    g.fillStyle = 'rgba(30,34,40,.85)';
    for (let col = 0; col < 7; col++) for (let row = 0; row < 46; row++) {
      g.beginPath(); g.arc(w * 0.022 + col * 14, ky + 20 + row * 14.5, 3.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(w * 0.978 - col * 14, ky + 20 + row * 14.5, 3.2, 0, Math.PI * 2); g.fill();
    }
  });
  const deckMat = M.alu.clone(); deckMat.map = deckTex;
  const deck = mesh(box(W, 0.15, D, 0.035, 5), deckMat);
  // mapear la textura a la cara superior: RoundedBox UV por cara → usar plano encima
  deck.material = M.alu;
  deck.position.y = 0.085; top.add(deck);
  const deckTop = mesh(new THREE.PlaneGeometry(W - 0.06, D - 0.06), deckMat, false, true); deckTop.rotation.x = -Math.PI / 2; deckTop.position.y = 0.1602; top.add(deckTop);
  // trackpad
  const tp = mesh(box(1.15, 0.006, 0.7, 0.03, 3), M.trackpad); tp.position.set(0, 0.16, 0.62); top.add(tp);
  // bisel de la base (borde frontal con hendidura)
  const notch = mesh(box(0.42, 0.012, 0.03, 0.006), M.aluInner, false); notch.position.set(0, 0.155, D / 2 - 0.004); top.add(notch);
  // puertos en el lateral
  [[-W / 2, -0.62], [-W / 2, -0.4], [W / 2, -0.3]].forEach(([x, z]) => { const p = mesh(box(0.012, 0.03, 0.12, 0.01), M.black, false); p.position.set(x, 0.122, z); top.add(p); });
  const led = mesh(box(0.008, 0.008, 0.03, 0.002), new THREE.MeshBasicMaterial({ color: 0x22c55e }), false); led.position.set(-W / 2, 0.11, 0.2); top.add(led);

  // teclado
  keysGroup = new THREE.Group(); top.add(keysGroup);
  const u = 0.172, gap = 0.024, kStartX = -15 * u / 2, kStartZ = -0.92;
  const rows = [
    { h: 0.55, keys: [['esc', 1], ['F1', 1], ['F2', 1], ['F3', 1], ['F4', 1], ['F5', 1], ['F6', 1], ['F7', 1], ['F8', 1], ['F9', 1], ['F10', 1], ['F11', 1], ['F12', 1], ['⏻', 2]] },
    { h: 1, keys: [['`', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['⌫', 2]] },
    { h: 1, keys: [['tab', 1.5], ['Q', 1], ['W', 1], ['E', 1], ['R', 1], ['T', 1], ['Y', 1], ['U', 1], ['I', 1], ['O', 1], ['P', 1], ['[', 1], [']', 1], ['\\', 1.5]] },
    { h: 1, keys: [['bloq mayús', 1.75], ['A', 1], ['S', 1], ['D', 1], ['F', 1], ['G', 1], ['H', 1], ['J', 1], ['K', 1], ['L', 1], ['Ñ', 1], ["'", 1], ['enter', 2.25]] },
    { h: 1, keys: [['shift', 2.25], ['Z', 1], ['X', 1], ['C', 1], ['V', 1], ['B', 1], ['N', 1], ['M', 1], [',', 1], ['.', 1], ['-', 1], ['shift', 2.75]] },
    { h: 1, keys: [['ctrl', 1.25], ['fn', 1], ['⊞', 1], ['alt', 1.25], ['', 5.5], ['alt gr', 1.25], ['ctrl', 1], ['◀', 1], ['▲▼', 1], ['▶', 1]] },
  ];
  const keyGeo = box(1, 1, 1, 0.12, 2);
  const list = []; let z = kStartZ;
  rows.forEach(r => {
    const rh = r.h * u; let x = kStartX;
    const tot = r.keys.reduce((s, k) => s + k[1], 0); const scale = 15 / tot;
    r.keys.forEach(([lab, kw]) => { const w = kw * u * scale; list.push({ lab, x: x + w / 2, z: z + rh / 2, w: w - gap, d: rh - gap }); x += w; });
    z += rh;
  });
  const keys = new THREE.InstancedMesh(keyGeo, M.key, list.length); keys.castShadow = true; keys.receiveShadow = true;
  list.forEach((k, i) => { dummy.position.set(k.x, 0.172, k.z); dummy.scale.set(k.w, 0.022, k.d); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); keys.setMatrixAt(i, dummy.matrix); });
  keysGroup.add(keys);
  // leyendas (retroiluminación suave)
  const minX = kStartX, maxX = -kStartX, minZ = kStartZ, maxZ = z;
  const LW = 2048, LH = Math.round(LW * (maxZ - minZ) / (maxX - minX));
  const legend = canvasTex(LW, LH, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(230,240,255,.92)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    list.forEach(k => {
      const px = (k.x - minX) / (maxX - minX) * w, pz = (k.z - minZ) / (maxZ - minZ) * h;
      const big = k.lab.length === 1;
      g.font = `${big ? 500 : 400} ${big ? 34 : 22}px "Roboto", sans-serif`;
      if (big) g.fillText(k.lab, px - k.w / (maxX - minX) * w * 0.22, pz - k.d / (maxZ - minZ) * h * 0.18);
      else g.fillText(k.lab, px, pz);
    });
  });
  const legMat = new THREE.MeshBasicMaterial({ map: legend, transparent: true, depthWrite: false, color: 0xcfe7ff });
  const leg = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX, maxZ - minZ), legMat);
  leg.rotation.x = -Math.PI / 2; leg.position.set(0, 0.1835, (minZ + maxZ) / 2); keysGroup.add(leg);
}
part(top, [0, 1.3, 0.08], [-0.04, 0, 0], 0.18, 0.6);
part(keysGroup, [0, 0.34, 0], [0, 0, 0], 0.6, 0.98);
