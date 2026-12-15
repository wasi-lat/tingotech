/* Estado compartido del encuadre (lo actualizan main.js y ui.js) y del puntero */
export const view = {
  w: 1, h: 1, mobile: false,
  bandTop: 0, bandH: 1, // móvil: franja libre entre el header y el texto, donde se encuadra la laptop
};
export const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
