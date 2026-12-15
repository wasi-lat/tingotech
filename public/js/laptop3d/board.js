/* Placa madre, ventilación, RAM y SSD */
import * as THREE from 'three';
import { box, canvasTex, dummy, mesh } from './helpers.js';
import { M } from './materials.js';
import { laptop, part } from './parts.js';
import { rnd } from './utils.js';

/* --- placa madre --- */
const board = new THREE.Group(); laptop.add(board);
const BW = 2.7, BD = 0.84, BZ = -0.5;
{
  const pcbTex = canvasTex(2048, 640, (g, w, h) => {
    g.fillStyle = '#0d2b20'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      g.strokeStyle = rnd() > .5 ? 'rgba(58,140,96,.55)' : 'rgba(36,96,66,.6)'; g.lineWidth = 1 + rnd() * 2.5;
      let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { if (rnd() > .5) x += (rnd() - .5) * 260; else y += (rnd() - .5) * 160; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > .3 ? '#c9a24a' : '#b9c0c8'; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 5, 3 + rnd() * 5); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 26px "Roboto", sans-serif';
    g.fillText('TT-MB14 REV 2.1', 900, 600); g.fillText('U1', 980, 230); g.fillText('PJ1', 160, 590);
  });
  const shape = new THREE.Shape();
  const hw = BW / 2, hd = BD / 2;
  shape.moveTo(-hw, -hd); shape.lineTo(hw - 0.5, -hd); shape.lineTo(hw - 0.42, -hd + 0.18); shape.lineTo(hw, -hd + 0.18);
  shape.lineTo(hw, hd); shape.lineTo(-hw + 0.3, hd); shape.lineTo(-hw, hd - 0.2); shape.lineTo(-hw, -hd);
  const hole = new THREE.Path(); hole.absarc(-0.2, 0.25, 0.035, 0, Math.PI * 2); shape.holes.push(hole);
  const pcbGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false, curveSegments: 16 });
  pcbGeo.rotateX(-Math.PI / 2);
  pcbTex.repeat.set(1 / BW, 1 / BD); pcbTex.offset.set(0.5, 0.5);
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: pcbTex, roughness: 0.55, metalness: 0.15 });
  const pcb = mesh(pcbGeo, [pcbMat, new THREE.MeshStandardMaterial({ color: 0x163d2c, roughness: .6 })]);
  pcb.position.set(0, 0.07, BZ); board.add(pcb);
  const T = 0.084; // cara superior
  // CPU
  const sub = mesh(box(0.34, 0.016, 0.3, 0.006), new THREE.MeshStandardMaterial({ color: 0x1d4d33, roughness: .5 })); sub.position.set(-0.05, T + 0.008, BZ + 0.05); board.add(sub);
  const die = mesh(box(0.2, 0.012, 0.14, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x2a2c33, metalness: .6, roughness: .15, clearcoat: 1 })); die.position.set(-0.05, T + 0.022, BZ + 0.05); board.add(die);
  // placa fría de cobre
  const coldplate = mesh(box(0.42, 0.018, 0.36, 0.01), M.copper); coldplate.position.set(-0.05, T + 0.05, BZ + 0.05); board.add(coldplate);
  // chips
  const chipGeo = box(1, 1, 1, 0.08, 2);
  const chips = new THREE.InstancedMesh(chipGeo, M.chip, 46); chips.castShadow = chips.receiveShadow = true;
  let n = 0;
  while (n < 46) {
    const x = (rnd() - .5) * (BW - 0.2), z = BZ + (rnd() - .5) * (BD - 0.15);
    if (Math.abs(x + 0.05) < 0.32 && Math.abs(z - BZ - 0.05) < 0.28) continue;
    if (Math.abs(Math.abs(x) - 0.95) < 0.36 && z < BZ + 0.1) continue;
    if (x > 0.25 && x < 0.95 && z > BZ + 0.08) continue;
    const s = 0.05 + rnd() * 0.12;
    dummy.position.set(x, T + 0.01, z); dummy.scale.set(s, 0.016, s * (0.6 + rnd() * .6)); dummy.rotation.y = rnd() > .5 ? 0 : Math.PI / 2; dummy.updateMatrix();
    chips.setMatrixAt(n++, dummy.matrix);
  }
  board.add(chips);
  // condensadores
  const capGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
  const caps = new THREE.InstancedMesh(capGeo, M.cap, 34); caps.castShadow = true;
  for (let i = 0; i < 34; i++) {
    const x = -0.5 + (rnd()) * 0.4 + (i % 2 ? 0.55 : 0), z = BZ + (rnd() - .5) * 0.6;
    const r = 0.012 + rnd() * 0.012; dummy.position.set(x, T + 0.018, z); dummy.scale.set(r, 0.036, r); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); caps.setMatrixAt(i, dummy.matrix);
  }
  board.add(caps);
  // zócalos de RAM
  [0, 1].forEach(i => { const sl = mesh(box(0.86, 0.03, 0.06, 0.006), M.black); sl.position.set(0.6, T + 0.015, BZ + 0.14 + i * 0.12); board.add(sl); });
  // puerto M.2
  const m2 = mesh(box(0.05, 0.02, 0.2, 0.004), M.black); m2.position.set(-0.55, T + 0.01, BZ - 0.22); board.add(m2);
  // puertos laterales
  [[-1.33, BZ + 0.1], [-1.33, BZ - 0.12], [1.33, BZ + 0.22]].forEach(([x, z]) => {
    const p = mesh(box(0.08, 0.045, 0.16, 0.012), M.steel); p.position.set(x, T + 0.022, z); board.add(p);
    const pin = mesh(box(0.082, 0.02, 0.12, 0.004), M.black, false); pin.position.set(x, T + 0.022, z); board.add(pin);
  });
}
part(board, [0, 0.12, 0], [0, 0, 0], 0.36, 0.75);

/* --- ventiladores + disipador (sobre la placa) --- */
export const cooling = new THREE.Group(); board.add(cooling);
export const fans = [];
export const COOLER_SHOW = 0.5; // momento del desarme en que aparece el cooler (0 = armada, 1 = desarmada)
{
  const fanR = 0.27;
  [-0.95, 0.95].forEach((x, idx) => {
    const fz = BZ - 0.08;
    const housing = new THREE.Group(); housing.position.set(x, 0.09, fz);
    const shape = new THREE.Shape(); shape.absarc(0, 0, fanR + 0.04, 0, Math.PI * 2);
    const inner = new THREE.Path(); inner.absarc(0, 0, fanR, 0, Math.PI * 2, true); shape.holes.push(inner);
    const ringGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 48 });
    ringGeo.rotateX(-Math.PI / 2);
    housing.add(mesh(ringGeo, M.plastic));
    const floorDisc = mesh(new THREE.CircleGeometry(fanR + 0.04, 48), M.plastic); floorDisc.rotation.x = -Math.PI / 2; floorDisc.position.y = 0.002; housing.add(floorDisc);
    const rotor = new THREE.Group(); rotor.position.y = 0.025;
    const hub = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 32), M.plastic); rotor.add(hub);
    const hubCap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.002, 32), new THREE.MeshStandardMaterial({ color: 0x0B6E99, roughness: .4 })); hubCap.position.y = 0.021; rotor.add(hubCap);
    const bladeGeo = new THREE.BoxGeometry(fanR - 0.09, 0.003, 0.05);
    bladeGeo.translate((fanR - 0.09) / 2 + 0.08, 0, 0);
    for (let i = 0; i < 31; i++) { const bl = mesh(bladeGeo, M.plastic); bl.rotation.set(0.45, (i / 31) * Math.PI * 2, 0); rotor.add(bl); }
    housing.add(rotor); fans.push(rotor);
    // aletas del disipador
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.05, 0.16), M.alu, 30); fins.castShadow = true;
    for (let i = 0; i < 30; i++) { dummy.position.set(x + (idx ? 1 : -1) * 0.0 + (i - 15) * 0.017, 0.125, BZ - 0.42); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); fins.setMatrixAt(i, dummy.matrix); }
    cooling.add(fins);
    cooling.add(housing);
    // tubo de calor
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.05 + (idx ? 0.08 : -0.08), 0.178, BZ + 0.05),
      new THREE.Vector3(x * 0.5, 0.178, BZ - 0.12),
      new THREE.Vector3(x * 0.9, 0.178, BZ - 0.36),
      new THREE.Vector3(x + (idx ? 0.28 : -0.28), 0.178, BZ - 0.42),
    ]);
    const pipe = mesh(new THREE.TubeGeometry(curve, 64, 0.022, 14, false), M.copper); pipe.scale.y = 0.7; cooling.add(pipe);
  });
  const bracket = mesh(box(0.5, 0.012, 0.44, 0.02), M.steel); bracket.position.set(-0.05, 0.138, BZ + 0.05); cooling.add(bracket);
}
part(cooling, [0, 0.55, -0.05], [0, 0, 0], 0.5, 0.86);

/* --- RAM --- */
const ramTex = canvasTex(1024, 256, (g, w, h) => {
  g.fillStyle = '#123d2a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d4a843'; for (let i = 0; i < 70; i++) g.fillRect(14 + i * 14.3, h - 34, 9, 30);
  g.fillStyle = '#eef1f4'; g.fillRect(760, 20, 240, 110);
  g.fillStyle = '#0F172A'; g.font = '700 30px "Roboto", sans-serif'; g.fillText('16GB DDR5', 776, 64);
  g.font = '500 20px "Roboto", sans-serif'; g.fillText('5600MHz SODIMM', 776, 100);
});
const ramMat = new THREE.MeshStandardMaterial({ map: ramTex, roughness: .5, metalness: .2 });
[0, 1].forEach(i => {
  const ram = new THREE.Group();
  const p = mesh(box(0.84, 0.012, 0.3, 0.004, 1), [ramMat]); p.material = M.chip;
  const topPlane = mesh(new THREE.PlaneGeometry(0.84, 0.3), ramMat, false); topPlane.rotation.x = -Math.PI / 2; topPlane.position.y = 0.0065;
  ram.add(p, topPlane);
  for (let k = 0; k < 4; k++) { const c = mesh(box(0.13, 0.014, 0.1, 0.004), M.chip); c.position.set(-0.32 + k * 0.17, 0.012, -0.02); ram.add(c); }
  ram.position.set(0.6, 0.13 + i * 0.014, BZ + 0.08 - i * 0.02); ram.rotation.x = -0.02;
  board.add(ram);
  part(ram, [0.35 + i * 0.12, 0.62 + i * 0.16, 0.42], [0, 0.25, 0], 0.55 + i * 0.05, 0.92);
});

/* --- SSD M.2 --- */
{
  const ssdTex = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0B6E99'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.font = '700 54px "Roboto", sans-serif'; g.fillText('NVMe SSD', 60, 110);
    g.font = '500 32px "Roboto", sans-serif'; g.fillText('1TB · PCIe 4.0 x4 · M.2 2280', 60, 170);
    g.fillStyle = '#0EA5E9'; g.fillRect(60, 200, 300, 10);
  });
  const ssd = new THREE.Group();
  const body = mesh(box(0.8, 0.012, 0.22, 0.004, 1), M.chip); ssd.add(body);
  const lab = mesh(new THREE.PlaneGeometry(0.62, 0.2), new THREE.MeshStandardMaterial({ map: ssdTex, roughness: .4 }), false); lab.rotation.x = -Math.PI / 2; lab.position.set(0.06, 0.0075, 0); ssd.add(lab);
  const gold = mesh(box(0.05, 0.004, 0.2, 0.002, 1), M.gold); gold.position.set(-0.41, 0, 0); ssd.add(gold);
  ssd.position.set(-0.98 + 0.03, 0.1, BZ - 0.22 + 0.4); ssd.rotation.y = 0;
  ssd.position.set(-0.98, 0.1, BZ + 0.24);
  board.add(ssd);
  part(ssd, [-0.5, 0.7, 0.45], [0, -0.3, 0], 0.58, 0.95);
}
