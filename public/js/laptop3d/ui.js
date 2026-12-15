/* Textos del hero ligados al scroll */
import { clamp01 } from './utils.js';
import { view } from './view.js';

const GAP = 24; // aire entre la laptop y el texto en móvil
const chapters = [...document.querySelectorAll('.chapter')];
const RANGES = [[-1, -1, 0.09, 0.15], [0.15, 0.21, 0.34, 0.4], [0.4, 0.46, 0.56, 0.62], [0.62, 0.68, 2, 2]];
const fillEl = document.getElementById('fill'), curEl = document.getElementById('cur'), pctEl = document.getElementById('pct');
const partItems = [...document.querySelectorAll('#parts li')];
const PART_THRESH = [0.15, 0.25, 0.5, 0.42, 0.6, 0.35];

export function ui(p, e) {
  chapters.forEach((el, i) => {
    const [a, b, c, d] = RANGES[i];
    let o = 1; if (p < b) o = clamp01((p - a) / (b - a)); if (p > c) o = 1 - clamp01((p - c) / (d - c));
    const dy = p < b ? (1 - o) * 24 : -(1 - o) * 24;
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    const base = view.mobile ? '' : 'translateY(-50%) ';
    el.style.transform = `${base}translateY(${dy.toFixed(1)}px)`;
  });
  const ch = p < 0.15 ? 0 : p < 0.4 ? 1 : p < 0.62 ? 2 : 3;
  curEl.textContent = String(ch + 1).padStart(2, '0');
  fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
  pctEl.textContent = p > 0.56 ? 'Armado ' + String(Math.round((1 - e) * 100)).padStart(3, '0') + '%' : 'Desarmado ' + String(Math.round(e * 100)).padStart(3, '0') + '%';
  partItems.forEach((li, i) => li.classList.toggle('on', e >= PART_THRESH[i]));
}

export function measureBand() {
  // móvil / tablet vertical: la laptop ocupa una franja FIJA bajo el header (no se mueve entre capítulos)
  // y el texto de todos los capítulos arranca justo debajo de ella, a la misma altura que el capítulo 01.
  chapters.forEach(c => { c.style.top = ''; c.style.bottom = ''; c.style.height = ''; });
  if (!view.mobile) return;
  const bar = document.querySelector('.site-header .bar');
  view.bandTop = (bar ? bar.getBoundingClientRect().bottom : 80) + 20;
  const hudTop = (document.querySelector('.hud')?.offsetTop || view.h - 48) - 16;
  const textTop = Math.max(view.bandTop + 120 + GAP, chapters[0].offsetTop);   // donde cae el texto del 01 (el más largo)
  view.bandH = textTop - GAP - view.bandTop;
  chapters.forEach(c => { c.style.height = ''; c.style.bottom = 'auto'; c.style.top = Math.min(textTop, hudTop - c.offsetHeight) + 'px'; });
  // capítulo 02: la lista de 6 piezas se reparte en todo el alto libre (con tope, para que no quede demasiado suelta)
  const ch2 = chapters[2]; if (ch2) { const top = parseFloat(ch2.style.top), nat = ch2.offsetHeight; ch2.style.height = Math.max(nat, Math.min(hudTop - top, nat + 160)) + 'px'; }
}
