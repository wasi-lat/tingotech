/* Funciones puras que comparten los demás módulos */
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp01 = v => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeSine = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - t, 3);

/* azar con semilla: las texturas salen siempre iguales */
let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
