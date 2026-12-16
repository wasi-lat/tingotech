/* Laptop 3D del hero: une los módulos, escucha el scroll y dibuja cada cuadro */
import * as THREE from 'three';
import { buildBg, drawBg } from './background.js';
import { COOLER_SHOW, cooling, fans } from './board.js';
import { camAt } from './camera.js';
import './chassis.js';
import { explodeAt, laptop } from './parts.js';
import { scanAt } from './scan.js';
import { camera, hero, renderer, scene, stage } from './scene.js';
import { LID_OPEN, LID_REOPEN, lid, powerAt } from './screen.js';
import { measureBand, ui } from './ui.js';
import { REDUCED, clamp01, ease, easeSine } from './utils.js';
import { pointer, view } from './view.js';

let target = 0, current = 0, running = true;
function readScroll() {
  const r = hero.getBoundingClientRect(); const total = hero.offsetHeight - innerHeight;
  target = clamp01(-r.top / total);
}
addEventListener('scroll', readScroll, { passive: true });


addEventListener('pointermove', ev => { pointer.x = ev.clientX / innerWidth * 2 - 1; pointer.y = ev.clientY / innerHeight * 2 - 1; }, { passive: true });

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  view.w = w; view.h = h; view.mobile = w < 720 || (w <= 1024 && h > w); // móvil o tablet vertical
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  measureBand();
  buildBg();
}
addEventListener('resize', resize);
document.fonts?.ready.then(measureBand);
new IntersectionObserver(([en]) => { running = en.isIntersecting; if (running) requestAnimationFrame(loop); }).observe(stage);

const clock = new THREE.Clock();
let lastTime = 0;
function frame() {
  const time = clock.getElapsedTime(), dt = Math.min(0.05, time - lastTime); lastTime = time;
  current = REDUCED ? target : current + (target - current) * 0.09;
  if (Math.abs(target - current) < 0.0001) current = target;
  if (!REDUCED) { pointer.sx += (pointer.x - pointer.sx) * 0.04; pointer.sy += (pointer.y - pointer.sy) * 0.04; }
  // se desarma hasta 0.68 y se vuelve a armar en "Traemos de vuelta" (0.76 → 0.96)
  const p = current, rebuilding = p > 0.56;
  const e = rebuilding ? 1 - easeSine(clamp01((p - 0.58) / 0.38)) : ease(clamp01((p - 0.18) / 0.34));
  explodeAt(e, time);
  // el cooler solo se ve con la laptop abierta: aparece cuando sale del chasis (e ≥ COOLER_SHOW)
  cooling.visible = e >= COOLER_SHOW;
  { // la tapa se cierra durante el diagnóstico y se vuelve a abrir al desarmarse
    if (rebuilding) {
      lid.rotation.x = THREE.MathUtils.lerp(LID_OPEN, LID_REOPEN, e); // al armarse queda abierta, como al inicio
    } else {
      const closeT = ease(clamp01((p - 0.1) / 0.22)), reopen = ease(clamp01((e - 0.18) / 0.4));
      lid.rotation.x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(LID_OPEN, 0, closeT), LID_REOPEN, reopen);
      lid.position.y += 0.03 * closeT * (1 - reopen);
    }
  }
  laptop.rotation.y = -0.18 + e * 0.35 + (REDUCED ? 0 : Math.sin(time * 0.25) * 0.02);
  const spin = REDUCED ? 0 : (0.02 + e * 0.28);
  fans.forEach((f, i) => f.rotation.y += i ? -spin : spin);
  camAt(p);
  scanAt(p);
  powerAt(p, dt);
  laptop.updateMatrixWorld();
  drawBg(p, time);
  ui(p, e);
  renderer.render(scene, camera);
}
function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }

resize(); readScroll(); current = target; requestAnimationFrame(loop);
