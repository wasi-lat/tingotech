/* Render, cámara y luces */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gl');
export const stage = canvas.parentElement;
export const hero = document.querySelector('.hero');

export let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('fallback').hidden = false;
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

export const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;

export const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

/* ---------- luces ---------- */
scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x0a1220, 0.35));
const key = new THREE.DirectionalLight(0xffffff, 2.1);
key.position.set(4, 7, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 5; key.shadow.camera.bottom = -4;
key.shadow.camera.near = 1; key.shadow.camera.far = 20;
key.shadow.bias = -0.0012; key.shadow.normalBias = 0.035; key.shadow.radius = 4;
scene.add(key);
const rim = new THREE.DirectionalLight(0x38bdf8, 2.4); rim.position.set(-6, 1.2, -5); scene.add(rim);
const rim2 = new THREE.DirectionalLight(0x16a34a, 0.18); rim2.position.set(6, 1, -4); scene.add(rim2);
const fill = new THREE.DirectionalLight(0x9fc4ff, 0.6); fill.position.set(-4, 2, 5); scene.add(fill);
