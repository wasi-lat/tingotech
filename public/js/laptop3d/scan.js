/* Plano de escaneo del capítulo de diagnóstico */
import * as THREE from 'three';
import { canvasTex } from './helpers.js';
import { D, W, laptop } from './parts.js';
import { clamp01 } from './utils.js';

const scanTex = canvasTex(1024, 720, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = 'rgba(56,189,248,.22)'; g.lineWidth = 2;
  for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const fade = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.62);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(125,211,252,1)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = 'rgba(125,211,252,1)';
  [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => { g.fillRect(x - (x ? 70 : 0), y - (y ? 14 : 0), 70, 14); g.fillRect(x - (x ? 14 : 0), y - (y ? 70 : 0), 14, 70); });
});
const scan = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.5, D + 0.5), new THREE.MeshBasicMaterial({ map: scanTex, color: 0x7dd3fc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
scan.rotation.x = -Math.PI / 2; laptop.add(scan);
const scanLine = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.5, 0.012), new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
laptop.add(scanLine);
export function scanAt(p) {
  const t = clamp01((p - 0.05) / 0.3);
  const bell = Math.sin(t * Math.PI);
  scan.position.y = -0.08 + t * 0.62;
  scan.material.opacity = bell * 0.85;
  scanLine.position.set(0, scan.position.y, (D + 0.5) / 2);
  scanLine.material.opacity = bell;
}
