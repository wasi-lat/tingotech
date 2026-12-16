/* Tapa, panel y pantalla */
import * as THREE from 'three';
import { logoImg, logoReady } from './assets.js';
import { box, canvasTex, mesh } from './helpers.js';
import { M } from './materials.js';
import { D, W, laptop, part } from './parts.js';
import { REDUCED, clamp01, ease } from './utils.js';

/* --- pantalla (tapa) --- */
export const lid = new THREE.Group(); lid.position.set(0, 0.16, -D / 2 + 0.02); laptop.add(lid);
let panel;
let SCREEN = null; // pantalla: apagada hasta que el equipo vuelve a estar armado
{
  const LD = 2.02, LT = 0.05;
  const back = mesh(box(W, LT, LD, 0.04, 4), M.alu); back.position.set(0, LT / 2 + 0.004, LD / 2); lid.add(back);
  // logo en la tapa
  const logoTex = canvasTex(1094, 330, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    if (logoReady) g.drawImage(logoImg, 0, 0, w, h);
    else { g.fillStyle = '#fff'; g.font = '700 150px "Roboto", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TingoTech', w / 2, h / 2); }
  }, false);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2 * 165 / 547), new THREE.MeshPhysicalMaterial({ color: 0xe9eef3, metalness: 1, roughness: 0.12, alphaMap: logoTex, transparent: true, clearcoat: 1, depthWrite: false }));
  logo.rotation.set(-Math.PI / 2, 0, 0); logo.position.set(0, LT + 0.0065, LD / 2); lid.add(logo);
  // bisagra
  const hinge = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.1, 32), M.aluInner); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, 0.0, 0.02); lid.add(hinge);

  // panel (bisel + vidrio + imagen) — se separa en el desarme
  panel = new THREE.Group(); lid.add(panel);
  const bezel = mesh(box(W - 0.04, 0.012, LD - 0.04, 0.035, 3), M.black); bezel.position.set(0, -0.002, LD / 2); panel.add(bezel);
  const screenTex = canvasTex(2048, 1280, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0B1A2E'); gr.addColorStop(1, '#07111F'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w * .72, h * .55, 10, w * .72, h * .55, w * .45); glow.addColorStop(0, 'rgba(11,110,153,.75)'); glow.addColorStop(1, 'rgba(11,110,153,0)'); g.fillStyle = glow; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(148,163,184,.18)'; for (let x = 0; x < w; x += 48) for (let y = 0; y < h; y += 48) g.fillRect(x, y, 2, 2);
    // barra de navegador
    g.fillStyle = '#0F172A'; g.fillRect(0, 0, w, 90);
    ['#DC2626', '#B45309', '#16A34A'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(50 + i * 40, 45, 12, 0, 7); g.fill(); });
    g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(260, 22, 900, 46, 23); g.fill();
    g.fillStyle = '#94A3B8'; g.font = '400 26px "Roboto", sans-serif'; g.fillText('tingotech.net', 300, 54);
    // web
    if (logoReady) g.drawImage(logoImg, 112, 128, 330, 100);
    else { g.fillStyle = '#F1F5F9'; g.font = '700 44px "Roboto", sans-serif'; g.fillText('TingoTech', 120, 196); }
    g.fillStyle = '#94A3B8'; g.font = '500 26px "Chakra Petch", sans-serif'; ['Servicios', 'Testimonios', 'Nosotros', 'Contacto'].forEach((t, i) => g.fillText(t, 900 + i * 230, 190));
    g.fillStyle = '#0EA5E9'; g.font = '500 26px "Roboto", sans-serif'; g.fillText('SERVICIO TÉCNICO DE LAPTOPS Y PCS', 120, 420);
    g.fillStyle = '#F8FAFC'; g.font = '700 132px "Roboto", sans-serif'; g.fillText('Tu laptop,', 112, 560); g.fillText('como nueva.', 112, 690);
    g.fillStyle = '#CBD5E1'; g.font = '400 36px "Roboto", sans-serif'; g.fillText('Mantenimiento preventivo y correctivo.', 120, 780); g.fillText('Transparencia y puntualidad.', 120, 830);
    g.fillStyle = '#16A34A'; g.beginPath(); g.roundRect(120, 900, 380, 84, 10); g.fill();
    g.fillStyle = '#0F172A'; g.font = '600 32px "Chakra Petch", sans-serif'; g.fillText('Cotiza tu reparación', 152, 954);
    g.strokeStyle = 'rgba(203,213,225,.5)'; g.lineWidth = 3; g.beginPath(); g.roundRect(530, 900, 300, 84, 10); g.stroke();
    g.fillStyle = '#F1F5F9'; g.fillText('Ver servicios', 580, 954);
    // tarjeta de estado
    g.fillStyle = 'rgba(15,23,42,.85)'; g.beginPath(); g.roundRect(1240, 760, 660, 300, 18); g.fill();
    g.strokeStyle = 'rgba(203,213,225,.18)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#94A3B8'; g.font = '500 24px "Roboto", sans-serif'; g.fillText('ORDEN TT-20481', 1290, 822);
    g.fillStyle = '#F8FAFC'; g.font = '600 44px "Roboto", sans-serif'; g.fillText('Equipo listo', 1290, 890);
    g.fillStyle = '#1e293b'; g.fillRect(1290, 940, 560, 14); g.fillStyle = '#22C55E'; g.fillRect(1290, 940, 560, 14);
    g.fillStyle = '#CBD5E1'; g.font = '400 26px "Roboto", sans-serif'; g.fillText('Diagnóstico · Reparación · Pruebas', 1290, 1010);
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, (W - 0.2) * 10 / 16), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.95, roughness: 0.55, metalness: 0, envMapIntensity: 0.12 }));
  scr.rotation.x = Math.PI / 2; scr.position.set(0, -0.0085, LD / 2 + 0.03); panel.add(scr);
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, (W - 0.2) * 10 / 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.04, roughness: 0.02, metalness: 0, clearcoat: 0.3, envMapIntensity: 0.35 }));
  glassPane.rotation.x = Math.PI / 2; glassPane.position.set(0, -0.0095, LD / 2 + 0.03); panel.add(glassPane);
  const cam = mesh(new THREE.CircleGeometry(0.012, 20), M.glass, false); cam.rotation.x = Math.PI / 2; cam.position.set(0, -0.0089, LD - 0.06); panel.add(cam);
  const screenLight = new THREE.PointLight(0x2b7fb3, 0.25, 2, 2); screenLight.position.set(0, -0.4, LD / 2); panel.add(screenLight);
  SCREEN = { material: scr.material, light: screenLight, t: 0 };
  scr.material.emissiveIntensity = 0; screenLight.intensity = 0;
}
lid.rotation.x = -1.93;
part(lid, [0, 1.7, -0.5], [0, 0, 0], 0.15, 0.62);
export const LID_OPEN = -1.93, LID_REOPEN = -1.72;
part(panel, [0, -0.32, 0], [0, 0, 0], 0.62, 1.0);

/* ---------- encendido: la pantalla solo se prende cuando el equipo vuelve a estar armado ---------- */
// enciende por tiempo (1,8 s) al llegar al final; si se vuelve a subir, se apaga rápido
const BOOT_ON = 0.95, BOOT_OFF = 0.92;
export function powerAt(p, dt) {
  if (p >= BOOT_ON) SCREEN.t = REDUCED ? 1 : Math.min(1, SCREEN.t + dt / 1.8);
  else if (p < BOOT_OFF) SCREEN.t = REDUCED ? 0 : Math.max(0, SCREEN.t - dt / 0.35);
  const on = ease(clamp01(SCREEN.t / 0.4));
  SCREEN.material.emissiveIntensity = 0.95 * on;
  SCREEN.light.intensity = 0.25 * on;
}
