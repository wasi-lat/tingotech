/* Grupo de la laptop y registro de piezas que se separan en el desarme */
import * as THREE from 'three';
import { scene } from './scene.js';
import { REDUCED, clamp01, easeOut } from './utils.js';

export const W = 3.04, D = 2.12;          // 30.4 × 21.2 cm (escala 1:10)
export const laptop = new THREE.Group(); scene.add(laptop);
const parts = []; // {obj, base:{p,r}, off:{p,r}, a, b, spin}
export function part(obj, offP, offR = [0, 0, 0], a = 0, b = 1, extra = {}) {
  parts.push({ obj, bp: obj.position.clone(), br: obj.rotation.clone(), op: new THREE.Vector3(...offP), or: new THREE.Euler(...offR), a, b, ...extra });
  return obj;
}

/* e: 0 = armada, 1 = desarmada */
export function explodeAt(e, time) {
  parts.forEach((pt, idx) => {
    const t = easeOut(clamp01((e - pt.a) / (pt.b - pt.a)));
    pt.obj.position.copy(pt.bp).addScaledVector(pt.op, t);
    const float = REDUCED ? 0 : Math.sin(time * 0.9 + idx * 1.7) * 0.012 * t;
    pt.obj.position.y += float;
    pt.obj.rotation.set(pt.br.x + pt.or.x * t, pt.br.y + pt.or.y * t + (pt.spinScrew ? t * Math.PI * 6 : 0), pt.br.z + pt.or.z * t);
  });
}
