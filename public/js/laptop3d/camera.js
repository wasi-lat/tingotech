/* Recorrido de la cámara según el scroll */
import * as THREE from 'three';
import { camera } from './scene.js';
import { clamp01, ease } from './utils.js';
import { pointer, view } from './view.js';

const MOBILE_FIT = 0.62;
const KEYS = [
  { p: 0.00, pos: [4.25, 2.6, 5.9], tgt: [0.05, 0.62, 0.05], fov: 30, off: -0.2, offY: -0.07 },
  { p: 0.22, pos: [3.4, 4.0, 6.2], tgt: [0.0, 0.5, 0.1], fov: 30, off: -0.21 },
  { p: 0.46, pos: [-6.4, 3.6, 9.2], tgt: [0.0, 1.3, 0.0], fov: 32, off: 0.21 },
  { p: 0.58, pos: [-6.4, 3.6, 9.2], tgt: [0.0, 1.3, 0.0], fov: 32, off: 0.21 },
  { p: 0.72, pos: [-6.2, 6.0, 17.5], tgt: [0.0, 1.2, 0.0], fov: 32, off: -0.21, offY: -0.02 },
  { p: 1.00, pos: [4.25, 2.6, 5.9], tgt: [0.05, 0.62, 0.05], fov: 30, off: -0.2, offY: -0.07 },
];
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), tA = new THREE.Vector3(), tB = new THREE.Vector3(), look = new THREE.Vector3();

export function camAt(p) {
  let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = ease(clamp01((p - a.p) / (b.p - a.p)));
  vA.fromArray(a.pos); vB.fromArray(b.pos); camera.position.lerpVectors(vA, vB, t);
  tA.fromArray(a.tgt); tB.fromArray(b.tgt); look.lerpVectors(tA, tB, t);
  camera.fov = THREE.MathUtils.lerp(a.fov, b.fov, t);
  let off = THREE.MathUtils.lerp(a.off, b.off, t), offY = THREE.MathUtils.lerp(a.offY || 0, b.offY || 0, t);
  // móvil: cámara más lejos y escena centrada en la franja libre entre el header y el texto
  if (view.mobile) { off = -off * 0.35; camera.aspect = view.w / view.bandH; camera.position.multiplyScalar(MOBILE_FIT * Math.max(1, 1.9 / camera.aspect)); }
  else { camera.aspect = view.w / view.h; if (view.w <= 1180) camera.position.multiplyScalar(1.2); } // laptops chicas / tablet horizontal: un poco más lejos para no pisar el texto
  camera.position.x += pointer.sx * 0.25; camera.position.y += pointer.sy * 0.15;
  camera.lookAt(look);
  if (view.mobile) camera.setViewOffset(view.w, view.bandH, off * view.w, -view.bandTop, view.w, view.h);
  else camera.setViewOffset(view.w, view.h, off * view.w, offY * view.h, view.w, view.h);
  camera.updateProjectionMatrix();
}
