import * as THREE from 'three';
import { canvasTex } from './helpers.js';
import { rnd } from './utils.js';

const brushed = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const y = rnd() * h, v = 110 + rnd() * 40;
    g.strokeStyle = `rgba(${v},${v},${v},${0.18 + rnd() * 0.2})`; g.lineWidth = rnd() * 1.2;
    g.beginPath(); g.moveTo(rnd() * w - 200, y); g.lineTo(rnd() * w + 200, y + (rnd() - .5) * 2); g.stroke();
  }
}, false);
brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping; brushed.repeat.set(2, 2);

export const M = {
  alu: new THREE.MeshPhysicalMaterial({ color: 0x9ca3ac, metalness: 1, roughness: 0.38, roughnessMap: brushed, envMapIntensity: 1.25, clearcoat: 0.15, clearcoatRoughness: 0.4 }),
  aluInner: new THREE.MeshStandardMaterial({ color: 0x7b828a, metalness: 1, roughness: 0.55, envMapIntensity: 0.9 }),
  key: new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.0, roughness: 0.62 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0b0c0e, metalness: 0.2, roughness: 0.35 }),
  plastic: new THREE.MeshStandardMaterial({ color: 0x1a1c20, metalness: 0.0, roughness: 0.5 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x0d0e10, roughness: 0.9 }),
  chip: new THREE.MeshStandardMaterial({ color: 0x121316, metalness: 0.1, roughness: 0.38 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.25 }),
  copper: new THREE.MeshPhysicalMaterial({ color: 0xc9774a, metalness: 1, roughness: 0.28, clearcoat: 0.4 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 1, roughness: 0.22 }),
  screw: new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: 0.85, roughness: 0.3 }),
  cap: new THREE.MeshStandardMaterial({ color: 0x9ea3a8, metalness: 0.9, roughness: 0.35 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x0a0c10, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }),
  trackpad: new THREE.MeshPhysicalMaterial({ color: 0x6f767e, metalness: 0.7, roughness: 0.38, clearcoat: 0.3, clearcoatRoughness: 0.3 }),
};
