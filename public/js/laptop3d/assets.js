/* Espera lo que las texturas necesitan para dibujarse: fuentes y logo */
/* las texturas llevan texto: esperar las fuentes (máx. 2,5 s) */
await Promise.race([
  Promise.all(['500 40px "Chakra Petch"', '600 40px "Chakra Petch"', '400 20px "Roboto"', '500 20px "Roboto"', '600 20px "Roboto"', '700 40px "Roboto"'].map(f => document.fonts.load(f))),
  new Promise(r => setTimeout(r, 2500)),
]);

export const logoImg = new Image();
logoImg.src = '/img/logo.svg';
await Promise.race([logoImg.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
export const logoReady = logoImg.complete && logoImg.naturalWidth > 0;
