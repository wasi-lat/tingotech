# TingoTech

Landing de TingoTech en HTML, CSS y JavaScript, sin build ni dependencias que instalar.

## Desarrollo

    python3 -m http.server 3000 -d public

Abre http://localhost:3000. Hace falta un servidor: con doble clic en `index.html` no cargan los estilos ni los scripts.

La versión de Node del proyecto es la 24, registrada en `.nvmrc` (`nvm use`). El sitio no la necesita para funcionar; aplica a Netlify y a las herramientas que se añadan.

## Estructura

- `public/index.html`: contenido de la página
- `public/css/styles.css`: estilos, con un índice de secciones al inicio
- `public/js/main.js`: menú, carruseles y animaciones
- `public/js/laptop3d/`: laptop 3D del inicio (Three.js, cargado desde jsDelivr); empieza en `main.js`
- `public/img/`: imágenes; `logo.svg` se usa en el header, el footer y la laptop 3D

Los íconos son símbolos SVG al inicio del `<body>` y se usan así:

    <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg>

Los datos por completar están marcados con `REEMPLAZAR` en `public/index.html`.

## Despliegue

`netlify.toml` configura Netlify para publicar la carpeta `public/` sin build.
