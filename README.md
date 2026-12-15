# TingoTech

Landing de TingoTech en HTML, CSS y JavaScript, sin build ni dependencias que instalar.

## Desarrollo

    python3 -m http.server 3000 -d public

Abre http://localhost:3000. Hace falta un servidor: con doble clic en `index.html` no cargan los estilos ni los scripts.

## Estructura

- `public/index.html`: contenido de la página
- `public/css/styles.css`: estilos
- `public/js/main.js`: menú, carruseles y animaciones
- `public/js/laptop3d.js`: laptop 3D del inicio (Three.js, cargado desde jsDelivr)
- `public/img/`: imágenes

Los datos por completar están marcados con `REEMPLAZAR` en `public/index.html`.

## Despliegue

`vercel.json` configura Vercel para servir la carpeta `public/` sin build.
