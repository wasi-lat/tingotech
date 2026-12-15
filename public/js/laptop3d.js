import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('gl');
const stage = canvas.parentElement;
const hero = document.querySelector('.hero');

let renderer;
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

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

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

/* las texturas llevan texto: esperar las fuentes (máx. 2,5 s) */
await Promise.race([
  Promise.all(['500 40px "Chakra Petch"', '600 40px "Chakra Petch"', '400 20px "Roboto"', '500 20px "Roboto"', '600 20px "Roboto"', '700 40px "Roboto"'].map(f => document.fonts.load(f))),
  new Promise(r => setTimeout(r, 2500)),
]);

const LOGO_SVG = `<svg width="547" height="165" viewBox="0 0 547 165" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_2927_3)"><path d="M195.769 68.77C206.946 66.6744 217.688 74.0949 219.69 85.2938C221.691 96.4929 214.185 107.177 202.975 109.086C191.895 110.973 181.367 103.571 179.389 92.5028C177.411 81.4347 184.723 70.841 195.769 68.77ZM201.342 100.873C207.984 99.8466 212.527 93.6134 211.474 86.9723C210.42 80.3309 204.171 75.8116 197.537 76.8929C190.942 77.9681 186.456 84.1756 187.504 90.7783C188.551 97.381 194.737 101.894 201.342 100.873Z" fill="#FEFEFE"/><path d="M106.312 68.7824C114.654 67.8554 119.223 69.684 125.124 75.6283C130.765 81.3104 130.027 90.2476 130.017 97.5487L130.064 109.251C127.472 109.374 124.523 109.258 121.9 109.209C121.498 103.756 121.822 97.9383 121.732 92.4543C121.603 84.6472 120.347 80.2413 112.98 77.0762C106.41 75.4248 99.2499 79.14 98.1188 85.7547C96.8853 92.9672 97.8074 101.804 97.4741 109.22C94.8573 109.314 91.8705 109.242 89.2265 109.238C89.0731 105.85 89.1854 101.736 89.1561 98.3379C89.0992 91.727 88.5073 82.6552 92.8024 77.0561C96.0676 72.7995 100.92 69.5575 106.312 68.7824Z" fill="#FEFEFE"/><path d="M435.528 73.6255C442.467 73.3035 450.745 73.4962 457.794 73.4367C458.127 76.0948 458.047 78.608 457.903 81.2713L447.359 81.1839C441.533 81.1551 434.052 80.5077 429.523 84.8689C424.824 89.2657 424.944 97.7891 429.523 102.193C434.375 106.859 445.883 105.607 452.421 105.57C454.58 105.579 455.413 105.551 457.556 105.193C457.855 107.293 458.701 111.309 457.508 112.955C456.152 113.968 452.029 113.657 450.265 113.574C444.813 113.315 437.668 114.226 432.467 112.848C424.933 110.508 418.792 104.389 417.823 96.4852C416.398 84.866 423.423 75.0242 435.528 73.6255Z" fill="#FEFEFE"/><path d="M391.356 73.6063C393.862 73.483 411.673 73.2972 413.234 73.6979C414.021 75.0585 413.712 79.435 413.664 81.2396C406.49 81.1998 395.724 80.4343 389.333 82.2736C381.11 84.6405 378.756 96.6217 385.316 102.297C390.59 106.86 400.219 105.603 406.709 105.569C409.178 105.573 411.121 105.508 413.584 105.326C413.763 108.024 413.741 110.835 413.712 113.537C408.123 113.871 402.065 113.286 396.498 113.596C384.761 114.251 374.572 107.796 373.419 95.0793C372.901 89.6789 374.588 84.2988 378.097 80.1633C381.316 76.3294 386.41 74.0295 391.356 73.6063Z" fill="#FEFEFE"/><path d="M154.369 68.5786C160.145 68.2115 165.944 68.6659 171.731 68.3324C172.657 68.279 174.168 68.2331 174.891 68.9022C175.662 69.6156 175.637 70.9358 175.685 71.9197C175.738 73.044 175.814 75.2533 174.98 76.1283C174.25 76.894 161.411 76.4647 159.318 76.4727C154.537 76.4908 149.779 76.5608 146.193 80.2148C144.01 82.4407 142.32 85.6753 142.364 88.8408C142.419 92.1346 143.78 95.2715 146.147 97.5615C150.245 101.55 154.544 101.351 159.789 101.293C160.893 101.309 162.333 101.057 163.458 100.894C163.791 103.833 163.783 106.294 163.57 109.222C156.007 109.389 146.189 109.764 140.568 103.989C127.511 90.5759 135.48 69.2605 154.369 68.5786Z" fill="#FEFEFE"/><path d="M67.9696 68.5716C69.4625 68.5249 71.0606 68.5473 72.5631 68.5409L72.5431 76.561C69.1815 76.6975 59.3535 76.6908 56.293 76.4959C56.5764 86.8271 56.3717 98.8278 56.2962 109.209C53.9981 109.353 50.4876 109.29 48.1968 109.129C47.9528 105.473 48.047 101.362 48.0529 97.6674L48.0041 76.6329C42.7672 76.3806 36.9925 76.5151 31.6734 76.4425C31.4599 74.0297 31.5995 71.1921 31.6865 68.77C35.1401 68.42 41.0455 68.6007 44.6993 68.6029L67.9696 68.5716Z" fill="#FEFEFE"/><path d="M329.035 73.5574C341.674 73.1956 354.503 73.7574 367.172 73.4495C370.545 72.5041 369.819 80.6417 368.746 80.9413C366.635 81.5292 355.122 81.2497 353.144 81.2617C353.459 84.3679 353.187 93.7534 353.174 97.4004C353.211 102.772 353.219 108.144 353.193 113.516C350.823 113.674 347.537 113.576 345.101 113.572C344.829 105.068 345.074 96.5512 344.991 88.0446C344.97 85.7856 345.013 83.526 344.821 81.2732C339.633 81.1389 334.146 81.2187 328.936 81.2139C328.795 79.1752 328.843 75.5649 329.035 73.5574Z" fill="#FEFEFE"/><path d="M468.319 73.3703C468.997 73.2968 469.08 73.3089 469.718 73.5593C470.449 74.71 470.081 87.112 469.974 89.3216C472.25 89.2367 487.444 88.9889 488.863 89.3929C490.118 90.9676 489.579 95.4341 489.434 97.4619C483.774 97.6117 475.56 97.0969 470.283 97.5708C469.918 98.1277 470.081 98.6567 470.113 99.4275C470.158 104.136 470.155 108.845 470.105 113.553C467.276 113.589 464.716 113.615 461.882 113.47C462.347 100.679 461.826 86.6293 462.026 73.6461C464.105 73.4757 466.23 73.4362 468.319 73.3703Z" fill="#FEFEFE"/><path d="M81.3939 68.5687C82.4355 68.5139 83.6148 68.5521 84.6687 68.5641C85.3116 71.7445 85.1523 82.7873 85.0915 86.4578C84.9727 93.6193 85.3442 102.101 84.9204 109.155C83.5663 109.3 81.6837 109.265 80.284 109.279C79.0953 109.26 77.7601 109.158 76.561 109.092C76.9453 95.9274 76.1543 81.7398 76.7761 68.7195C78.0526 68.5786 80.0595 68.5964 81.3939 68.5687Z" fill="#FEFEFE"/><path d="M494.503 73.558L502.104 73.4245C502.563 76.1115 502.958 111.062 502.256 113.532C499.809 113.667 496.806 113.573 494.316 113.556C493.938 105.743 494.474 96.5501 494.252 88.6034C494.188 86.3617 494.159 75.1482 494.503 73.558Z" fill="#FEFEFE"/><path d="M153.631 85.0196C156.546 85.0044 173.572 84.3911 175.04 85.5966C175.533 86.0016 175.637 87.9632 175.665 88.5706C175.799 91.5377 175.547 94.5587 175.555 97.5329C175.563 100.803 175.953 104.392 175.517 107.619C175.429 108.269 175.229 108.712 174.785 109.192C172.16 109.315 169.7 109.263 167.075 109.215C166.87 105.897 166.804 96.2714 167.056 93.0494C162.529 93.0785 158.003 93.0662 153.477 93.0123C153.433 91.0445 153.28 86.7649 153.631 85.0196Z" fill="#FEFEFE"/><path d="M412.462 89.127L413.108 89.2154C414.184 90.274 413.962 95.6913 413.298 97.0703C411.624 97.8152 396.607 97.455 393.973 97.4518C393.413 97.435 393.341 97.4275 392.847 97.1386C392.167 95.8942 392.497 91.0942 392.492 89.2779C399.076 89.2779 405.897 89.3652 412.462 89.127Z" fill="#FEFEFE"/><path d="M368.155 132.027C368.948 131.925 369.119 131.965 369.909 132.13L369.903 132.429L369.073 132.839C368.008 132.811 367.477 132.751 366.429 132.575C366.853 132.187 367.517 132.161 368.155 132.027Z" fill="#FEFEFE" fill-opacity="0.2"/><path d="M0 31.3325C3.36336 28.4735 7.32773 26.2765 10.9529 23.5452C25.1992 12.8114 36.4913 2.65466 55.5634 4.23725C62.0066 4.64142 68.5506 6.67561 75.0048 6.19431C79.7165 5.84295 83.1653 1.71705 87.5405 0.976174C88.3961 0.831278 89.3694 3.19246 90.8764 3.42877C92.6536 3.70751 94.1024 3.34566 95.8222 3.40928C97.8963 5.1641 103.65 9.71677 105.843 10.587C111.9 12.9902 119.161 9.61678 119.951 19.1999C120.157 21.7024 119.788 24.1867 118.994 26.5611C117.708 30.4044 113.059 36.7927 116.981 40.1875C119.863 42.6828 125.153 43.4987 128.83 43.1962C146.946 41.7064 162.188 9.46817 186.69 6.74212C192.461 6.10006 198.102 6.98268 203.665 8.51318C210.394 10.3648 216.55 13.6063 223.411 15.1956C230.908 16.9318 238.711 17.9581 246.301 19.2877C250.934 20.0996 255.433 21.319 260.032 22.2129C267.712 23.7054 275.448 24.9421 283.137 26.4134C290.159 27.7575 297.321 28.6495 304.279 30.3083C315.506 32.9854 326.251 38.3645 337.764 39.6711C349.402 40.9919 360.478 37.2791 371.529 34.3171C385.383 30.6044 399.116 26.3347 412.919 22.4102C415.761 21.6017 418.505 20.4836 421.371 19.7435C448.024 12.8645 478.496 8.80927 504.724 19.5088C512.869 22.8315 518.263 28.618 525.725 32.8957C531.943 36.4613 541.073 38.4203 546.562 42.4766V46.2586C542.162 44.906 538.025 42.6256 533.808 40.7626C527.713 38.1629 521.391 35.9212 516.261 31.6005C499.376 17.3699 477.423 15.2337 456.043 17.1112C425.596 19.7854 396.079 31.0238 366.915 39.6356C357.243 42.4913 347.395 44.9807 337.123 43.7825C326.31 42.5212 316.038 36.8263 305.322 34.613C277.677 28.8876 249.851 24.3333 222.194 18.6817C210.109 16.212 196.933 7.0435 184.388 10.2743C172.092 13.4411 161.695 24.136 153.499 33.2946C151.311 35.7413 147.903 39.3013 146.197 42.0791C163.166 42.0241 180.234 43.2605 197.188 43.9245C217.153 44.7065 273.802 44.5917 289.046 52.8433C290.7 53.7388 292.817 55.1536 293.342 57.0893C295.122 63.6402 276.66 70.0997 272.147 72.7274C269.057 74.5267 265.299 77.3552 263.472 80.4627C262.732 81.7221 262.393 83.1019 262.78 84.5386C264.818 92.1051 289.334 97.4008 296.121 99.3616C300.94 100.754 305.717 102.437 310.502 103.954C312.976 104.739 315.955 105.418 318.213 106.715C319.365 107.377 320.174 108.228 320.521 109.537C320.807 110.606 321.127 111.811 320.556 112.804C316.208 112.102 311.658 109.896 307.388 108.64C294.418 104.822 281.373 101.345 268.614 96.834C263.19 94.9167 251.445 90.4908 248.841 84.93C244.624 75.9241 263.255 71.8536 265.786 64.6675C266.2 63.4941 266.17 62.2473 265.62 61.1232C259.262 48.1112 175.371 47.1148 159.024 46.8286C153.102 46.7333 147.18 46.674 141.258 46.6505C134.222 46.6059 126.173 47.1135 119.554 44.8035C116.921 43.8847 112.323 41.7536 111.191 39.0941C109.488 35.0938 115.539 29.3479 116.771 25.2742C117.562 22.6596 117.926 20.9524 116.754 18.3458C114.596 13.5494 108.604 14.3567 104.957 12.5361C102.608 11.3629 100.673 9.14509 97.6914 8.10615C89.5701 5.27603 81.6831 8.70263 73.4537 8.74848C70.063 8.7944 66.9278 7.98451 63.572 7.54718C56.423 6.61538 47.9867 5.60974 41.1406 8.41938C38.4948 9.50515 35.3798 11.5278 32.9605 13.0634C27.8587 16.302 22.6462 19.2843 17.8798 23.0026C15.9722 24.4713 12.5413 26.4303 10.3834 27.9601C7.49378 30.009 3.0193 33.5717 0 34.9801V31.3325Z" fill="#FEFEFE"/><path d="M78.625 154.7V153.1H80.5V154.075L81.7 155.3H87.7L88.95 154.025V150.1L87.7 148.875H80.975L78.675 146.575V141.8L80.975 139.5H88.325L90.625 141.8V143.425H88.775V142.425L87.525 141.2H81.8L80.55 142.425V145.95L81.8 147.175H88.525L90.825 149.475V154.65L88.475 157H80.925L78.625 154.7ZM96.582 154.25V142.25L99.332 139.5H107.232L109.982 142.25V154.25L107.232 157H99.332L96.582 154.25ZM106.382 155.3L108.082 153.625V142.875L106.382 141.2H100.182L98.482 142.875V153.625L100.182 155.3H106.382ZM116.227 139.5H118.127V155.325H127.027V157H116.227V139.5ZM131.788 154.25V139.5H133.688V153.625L135.388 155.3H141.088L142.788 153.625V139.5H144.688V154.25L141.938 157H134.538L131.788 154.25ZM150.933 154.25V142.25L153.683 139.5H161.183L163.833 142.15V143.75H161.933V142.775L160.333 141.2H154.533L152.833 142.875V153.625L154.533 155.3H160.333L161.933 153.725V152.75H163.833V154.35L161.183 157H153.683L150.933 154.25ZM169.579 139.5H171.479V157H169.579V139.5ZM177.856 154.25V142.25L180.606 139.5H188.506L191.256 142.25V154.25L188.506 157H180.606L177.856 154.25ZM187.656 155.3L189.356 153.625V142.875L187.656 141.2H181.456L179.756 142.875V153.625L181.456 155.3H187.656ZM197.501 139.5H199.351L208.476 153.9H208.526V139.5H210.326V157H208.476L199.351 142.6H199.301V157H197.501V139.5ZM216.822 139.5H228.122V141.2H218.722V147.35H227.397V149.05H218.722V155.3H228.122V157H216.822V139.5ZM233.498 154.7V153.1H235.373V154.075L236.573 155.3H242.573L243.823 154.025V150.1L242.573 148.875H235.848L233.548 146.575V141.8L235.848 139.5H243.198L245.498 141.8V143.425H243.648V142.425L242.398 141.2H236.673L235.423 142.425V145.95L236.673 147.175H243.398L245.698 149.475V154.65L243.348 157H235.798L233.498 154.7ZM260.434 139.5H262.334V157H260.434V139.5ZM268.961 139.5H270.811L279.936 153.9H279.986V139.5H281.786V157H279.936L270.811 142.6H270.761V157H268.961V139.5ZM288.282 139.5H299.332V141.2H290.182V147.5H298.132V149.2H290.182V157H288.282V139.5ZM304.204 154.25V142.25L306.954 139.5H314.854L317.604 142.25V154.25L314.854 157H306.954L304.204 154.25ZM314.004 155.3L315.704 153.625V142.875L314.004 141.2H307.804L306.104 142.875V153.625L307.804 155.3H314.004ZM336.249 151.65V157H334.349V152.175L331.949 149.65H325.749V157H323.849V139.5H333.849L336.149 141.8V147.325L334.124 149.35L336.249 151.65ZM325.749 148H333.024L334.274 146.775V142.375L333.024 141.15H325.749V148ZM342.633 139.5H344.683L350.308 153.05H350.358L355.983 139.5H358.058V157H356.258V143.175H356.208L351.083 155.25H349.583L344.483 143.175H344.433V157H342.633V139.5ZM369.291 139.5H371.341L377.566 157H375.591L373.966 152.275H366.666L365.041 157H363.066L369.291 139.5ZM373.416 150.625L370.341 141.7H370.291L367.241 150.625H373.416ZM371.416 134.025H373.541L371.291 137.95H369.541L371.416 134.025ZM384.129 141.175H378.829V139.5H391.329V141.175H386.029V157H384.129V141.175ZM396.693 139.5H398.593V157H396.693V139.5ZM404.971 154.25V142.25L407.721 139.5H415.221L417.871 142.15V143.75H415.971V142.775L414.371 141.2H408.571L406.871 142.875V153.625L408.571 155.3H414.371L415.971 153.725V152.75H417.871V154.35L415.221 157H407.721L404.971 154.25ZM428.095 139.5H430.145L436.37 157H434.395L432.77 152.275H425.47L423.845 157H421.87L428.095 139.5ZM432.22 150.625L429.145 141.7H429.095L426.045 150.625H432.22ZM440.632 154.7V153.1H442.507V154.075L443.707 155.3H449.707L450.957 154.025V150.1L449.707 148.875H442.982L440.682 146.575V141.8L442.982 139.5H450.332L452.632 141.8V143.425H450.782V142.425L449.532 141.2H443.807L442.557 142.425V145.95L443.807 147.175H450.532L452.832 149.475V154.65L450.482 157H442.932L440.632 154.7Z" fill="white"/></g><defs><clipPath id="clip0_2927_3"><rect width="547" height="165" fill="white"/></clipPath></defs></svg>`;
const logoImg = new Image();
logoImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LOGO_SVG);
await Promise.race([logoImg.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
const logoReady = logoImg.complete && logoImg.naturalWidth > 0;

/* ---------- utilidades ---------- */
const clamp01 = v => Math.min(1, Math.max(0, v));
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const box = (w, h, d, r = 0.01, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999);
function canvasTex(w, h, draw, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const dummy = new THREE.Object3D();
function mesh(geo, mat, cast = true, recv = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; }

/* ---------- materiales ---------- */
const brushed = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const y = rnd() * h, v = 110 + rnd() * 40;
    g.strokeStyle = `rgba(${v},${v},${v},${0.18 + rnd() * 0.2})`; g.lineWidth = rnd() * 1.2;
    g.beginPath(); g.moveTo(rnd() * w - 200, y); g.lineTo(rnd() * w + 200, y + (rnd() - .5) * 2); g.stroke();
  }
}, false);
brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping; brushed.repeat.set(2, 2);

const M = {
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

/* ---------- laptop ---------- */
const W = 3.04, D = 2.12;          // 30.4 × 21.2 cm (escala 1:10)
const laptop = new THREE.Group(); scene.add(laptop);
const parts = []; // {obj, base:{p,r}, off:{p,r}, a, b, spin}
function part(obj, offP, offR = [0, 0, 0], a = 0, b = 1, extra = {}) {
  parts.push({ obj, bp: obj.position.clone(), br: obj.rotation.clone(), op: new THREE.Vector3(...offP), or: new THREE.Euler(...offR), a, b, ...extra });
  return obj;
}

/* --- tapa inferior --- */
const bottom = new THREE.Group(); laptop.add(bottom);
{
  // tapa inferior delgada y metida 2 mm: cerrada se ve como una sola pieza con la carcasa
  const shell = mesh(box(W - 0.04, 0.02, D - 0.04, 0.008, 3), M.aluInner); shell.position.y = 0.01; bottom.add(shell);
  // rejillas de ventilación
  const ventMat = M.black;
  for (let i = 0; i < 22; i++) {
    const v = mesh(box(0.035, 0.004, 0.36, 0.002, 1), ventMat, false); v.position.set(-0.75 + i * 0.07, -0.0005, -0.55); bottom.add(v);
  }
  // patas de goma
  const feetGeo = new THREE.CapsuleGeometry(0.03, 2.3, 4, 12);
  [-0.82, 0.82].forEach(z => { const f = mesh(feetGeo, M.rubber); f.rotation.z = Math.PI / 2; f.position.set(0, -0.008, z); f.scale.set(1, 1, 0.6); bottom.add(f); });
  // borde interior
}
part(bottom, [0, -0.78, 0.05], [0.05, 0, 0], 0.12, 0.5);

/* --- tornillos --- */
const screwPos = [[-1.42, -0.95], [-0.5, -0.98], [0.5, -0.98], [1.42, -0.95], [-1.42, 0.95], [-0.5, 0.98], [0.5, 0.98], [1.42, 0.95], [-1.45, 0], [1.45, 0]];
const screwGeoHead = new THREE.CylinderGeometry(0.032, 0.032, 0.012, 24);
const screwGeoBody = new THREE.CylinderGeometry(0.014, 0.012, 0.09, 12);
const slotGeo = new THREE.BoxGeometry(0.044, 0.006, 0.008);
screwPos.forEach(([x, z], i) => {
  const s = new THREE.Group();
  const head = mesh(screwGeoHead, M.screw); s.add(head);
  const body = mesh(screwGeoBody, M.steel); body.position.y = 0.05; s.add(body);
  const s1 = mesh(slotGeo, M.black, false); s1.position.y = -0.005; s.add(s1);
  const s2 = s1.clone(); s2.rotation.y = Math.PI / 2; s.add(s2);
  s.position.set(x, -0.004, z);
  laptop.add(s);
  const out = new THREE.Vector2(x, z).normalize().multiplyScalar(0.55);
  part(s, [out.x, -1.45 - (i % 3) * 0.12, out.y], [0.3 * (i % 2 ? 1 : -1), 0, 0], 0.0 + i * 0.012, 0.32 + i * 0.012, { spinScrew: true });
});

/* --- batería --- */
const battery = new THREE.Group(); laptop.add(battery);
{
  const label = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#24272c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8eaed'; g.fillRect(40, 60, 520, 390);
    g.fillStyle = '#0F172A'; g.font = '700 54px "Roboto", sans-serif'; g.fillText('Li-ion BATTERY', 70, 140);
    g.font = '500 34px "Roboto", sans-serif';
    ['11.55V ⎓ 4950mAh 57Wh', 'Model TT-B14 · 3 cells', 'Do not disassemble'].forEach((t, i) => g.fillText(t, 70, 210 + i * 56));
    g.fillStyle = '#16A34A'; g.fillRect(70, 395, 200, 14);
    g.strokeStyle = '#3a3f46'; g.lineWidth = 6;
    for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(i * w / 3 + 200, 0); g.lineTo(i * w / 3 + 200, h); g.stroke(); }
  });
  const bmat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: label, roughness: 0.55 });
  const b = mesh(box(1.9, 0.07, 0.72, 0.02, 3), M.plastic);
  b.position.set(0, 0.1, 0.52); battery.add(b);
  const top = mesh(new THREE.PlaneGeometry(1.86, 0.68), bmat, false); top.rotation.x = -Math.PI / 2; top.position.set(0, 0.1361, 0.52); battery.add(top);
  const conn = mesh(box(0.22, 0.03, 0.12, 0.008), M.black); conn.position.set(0.6, 0.09, 0.1); battery.add(conn);
}
part(battery, [0, -0.36, 0.15], [0, 0, 0], 0.32, 0.7);

/* --- placa madre --- */
const board = new THREE.Group(); laptop.add(board);
const BW = 2.7, BD = 0.84, BZ = -0.5;
{
  const pcbTex = canvasTex(2048, 640, (g, w, h) => {
    g.fillStyle = '#0d2b20'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      g.strokeStyle = rnd() > .5 ? 'rgba(58,140,96,.55)' : 'rgba(36,96,66,.6)'; g.lineWidth = 1 + rnd() * 2.5;
      let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { if (rnd() > .5) x += (rnd() - .5) * 260; else y += (rnd() - .5) * 160; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > .3 ? '#c9a24a' : '#b9c0c8'; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 5, 3 + rnd() * 5); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 26px "Roboto", sans-serif';
    g.fillText('TT-MB14 REV 2.1', 900, 600); g.fillText('U1', 980, 230); g.fillText('PJ1', 160, 590);
  });
  const shape = new THREE.Shape();
  const hw = BW / 2, hd = BD / 2;
  shape.moveTo(-hw, -hd); shape.lineTo(hw - 0.5, -hd); shape.lineTo(hw - 0.42, -hd + 0.18); shape.lineTo(hw, -hd + 0.18);
  shape.lineTo(hw, hd); shape.lineTo(-hw + 0.3, hd); shape.lineTo(-hw, hd - 0.2); shape.lineTo(-hw, -hd);
  const hole = new THREE.Path(); hole.absarc(-0.2, 0.25, 0.035, 0, Math.PI * 2); shape.holes.push(hole);
  const pcbGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false, curveSegments: 16 });
  pcbGeo.rotateX(-Math.PI / 2);
  pcbTex.repeat.set(1 / BW, 1 / BD); pcbTex.offset.set(0.5, 0.5);
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: pcbTex, roughness: 0.55, metalness: 0.15 });
  const pcb = mesh(pcbGeo, [pcbMat, new THREE.MeshStandardMaterial({ color: 0x163d2c, roughness: .6 })]);
  pcb.position.set(0, 0.07, BZ); board.add(pcb);
  const T = 0.084; // cara superior
  // CPU
  const sub = mesh(box(0.34, 0.016, 0.3, 0.006), new THREE.MeshStandardMaterial({ color: 0x1d4d33, roughness: .5 })); sub.position.set(-0.05, T + 0.008, BZ + 0.05); board.add(sub);
  const die = mesh(box(0.2, 0.012, 0.14, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x2a2c33, metalness: .6, roughness: .15, clearcoat: 1 })); die.position.set(-0.05, T + 0.022, BZ + 0.05); board.add(die);
  // placa fría de cobre
  const coldplate = mesh(box(0.42, 0.018, 0.36, 0.01), M.copper); coldplate.position.set(-0.05, T + 0.05, BZ + 0.05); board.add(coldplate);
  // chips
  const chipGeo = box(1, 1, 1, 0.08, 2);
  const chips = new THREE.InstancedMesh(chipGeo, M.chip, 46); chips.castShadow = chips.receiveShadow = true;
  let n = 0;
  while (n < 46) {
    const x = (rnd() - .5) * (BW - 0.2), z = BZ + (rnd() - .5) * (BD - 0.15);
    if (Math.abs(x + 0.05) < 0.32 && Math.abs(z - BZ - 0.05) < 0.28) continue;
    if (Math.abs(Math.abs(x) - 0.95) < 0.36 && z < BZ + 0.1) continue;
    if (x > 0.25 && x < 0.95 && z > BZ + 0.08) continue;
    const s = 0.05 + rnd() * 0.12;
    dummy.position.set(x, T + 0.01, z); dummy.scale.set(s, 0.016, s * (0.6 + rnd() * .6)); dummy.rotation.y = rnd() > .5 ? 0 : Math.PI / 2; dummy.updateMatrix();
    chips.setMatrixAt(n++, dummy.matrix);
  }
  board.add(chips);
  // condensadores
  const capGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
  const caps = new THREE.InstancedMesh(capGeo, M.cap, 34); caps.castShadow = true;
  for (let i = 0; i < 34; i++) {
    const x = -0.5 + (rnd()) * 0.4 + (i % 2 ? 0.55 : 0), z = BZ + (rnd() - .5) * 0.6;
    const r = 0.012 + rnd() * 0.012; dummy.position.set(x, T + 0.018, z); dummy.scale.set(r, 0.036, r); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); caps.setMatrixAt(i, dummy.matrix);
  }
  board.add(caps);
  // zócalos de RAM
  [0, 1].forEach(i => { const sl = mesh(box(0.86, 0.03, 0.06, 0.006), M.black); sl.position.set(0.6, T + 0.015, BZ + 0.14 + i * 0.12); board.add(sl); });
  // puerto M.2
  const m2 = mesh(box(0.05, 0.02, 0.2, 0.004), M.black); m2.position.set(-0.55, T + 0.01, BZ - 0.22); board.add(m2);
  // puertos laterales
  [[-1.33, BZ + 0.1], [-1.33, BZ - 0.12], [1.33, BZ + 0.22]].forEach(([x, z]) => {
    const p = mesh(box(0.08, 0.045, 0.16, 0.012), M.steel); p.position.set(x, T + 0.022, z); board.add(p);
    const pin = mesh(box(0.082, 0.02, 0.12, 0.004), M.black, false); pin.position.set(x, T + 0.022, z); board.add(pin);
  });
}
part(board, [0, 0.12, 0], [0, 0, 0], 0.36, 0.75);

/* --- ventiladores + disipador (sobre la placa) --- */
const cooling = new THREE.Group(); board.add(cooling);
const fans = [];
const COOLER_SHOW = 0.5; // momento del desarme en que aparece el cooler (0 = armada, 1 = desarmada)
{
  const fanR = 0.27;
  [-0.95, 0.95].forEach((x, idx) => {
    const fz = BZ - 0.08;
    const housing = new THREE.Group(); housing.position.set(x, 0.09, fz);
    const shape = new THREE.Shape(); shape.absarc(0, 0, fanR + 0.04, 0, Math.PI * 2);
    const inner = new THREE.Path(); inner.absarc(0, 0, fanR, 0, Math.PI * 2, true); shape.holes.push(inner);
    const ringGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 48 });
    ringGeo.rotateX(-Math.PI / 2);
    housing.add(mesh(ringGeo, M.plastic));
    const floorDisc = mesh(new THREE.CircleGeometry(fanR + 0.04, 48), M.plastic); floorDisc.rotation.x = -Math.PI / 2; floorDisc.position.y = 0.002; housing.add(floorDisc);
    const rotor = new THREE.Group(); rotor.position.y = 0.025;
    const hub = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 32), M.plastic); rotor.add(hub);
    const hubCap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.002, 32), new THREE.MeshStandardMaterial({ color: 0x0B6E99, roughness: .4 })); hubCap.position.y = 0.021; rotor.add(hubCap);
    const bladeGeo = new THREE.BoxGeometry(fanR - 0.09, 0.003, 0.05);
    bladeGeo.translate((fanR - 0.09) / 2 + 0.08, 0, 0);
    for (let i = 0; i < 31; i++) { const bl = mesh(bladeGeo, M.plastic); bl.rotation.set(0.45, (i / 31) * Math.PI * 2, 0); rotor.add(bl); }
    housing.add(rotor); fans.push(rotor);
    // aletas del disipador
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.05, 0.16), M.alu, 30); fins.castShadow = true;
    for (let i = 0; i < 30; i++) { dummy.position.set(x + (idx ? 1 : -1) * 0.0 + (i - 15) * 0.017, 0.125, BZ - 0.42); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); fins.setMatrixAt(i, dummy.matrix); }
    cooling.add(fins);
    cooling.add(housing);
    // tubo de calor
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.05 + (idx ? 0.08 : -0.08), 0.178, BZ + 0.05),
      new THREE.Vector3(x * 0.5, 0.178, BZ - 0.12),
      new THREE.Vector3(x * 0.9, 0.178, BZ - 0.36),
      new THREE.Vector3(x + (idx ? 0.28 : -0.28), 0.178, BZ - 0.42),
    ]);
    const pipe = mesh(new THREE.TubeGeometry(curve, 64, 0.022, 14, false), M.copper); pipe.scale.y = 0.7; cooling.add(pipe);
  });
  const bracket = mesh(box(0.5, 0.012, 0.44, 0.02), M.steel); bracket.position.set(-0.05, 0.138, BZ + 0.05); cooling.add(bracket);
}
part(cooling, [0, 0.55, -0.05], [0, 0, 0], 0.5, 0.86);

/* --- RAM --- */
const ramTex = canvasTex(1024, 256, (g, w, h) => {
  g.fillStyle = '#123d2a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d4a843'; for (let i = 0; i < 70; i++) g.fillRect(14 + i * 14.3, h - 34, 9, 30);
  g.fillStyle = '#eef1f4'; g.fillRect(760, 20, 240, 110);
  g.fillStyle = '#0F172A'; g.font = '700 30px "Roboto", sans-serif'; g.fillText('16GB DDR5', 776, 64);
  g.font = '500 20px "Roboto", sans-serif'; g.fillText('5600MHz SODIMM', 776, 100);
});
const ramMat = new THREE.MeshStandardMaterial({ map: ramTex, roughness: .5, metalness: .2 });
[0, 1].forEach(i => {
  const ram = new THREE.Group();
  const p = mesh(box(0.84, 0.012, 0.3, 0.004, 1), [ramMat]); p.material = M.chip;
  const topPlane = mesh(new THREE.PlaneGeometry(0.84, 0.3), ramMat, false); topPlane.rotation.x = -Math.PI / 2; topPlane.position.y = 0.0065;
  ram.add(p, topPlane);
  for (let k = 0; k < 4; k++) { const c = mesh(box(0.13, 0.014, 0.1, 0.004), M.chip); c.position.set(-0.32 + k * 0.17, 0.012, -0.02); ram.add(c); }
  ram.position.set(0.6, 0.13 + i * 0.014, BZ + 0.08 - i * 0.02); ram.rotation.x = -0.02;
  board.add(ram);
  part(ram, [0.35 + i * 0.12, 0.62 + i * 0.16, 0.42], [0, 0.25, 0], 0.55 + i * 0.05, 0.92);
});

/* --- SSD M.2 --- */
{
  const ssdTex = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0B6E99'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.font = '700 54px "Roboto", sans-serif'; g.fillText('NVMe SSD', 60, 110);
    g.font = '500 32px "Roboto", sans-serif'; g.fillText('1TB · PCIe 4.0 x4 · M.2 2280', 60, 170);
    g.fillStyle = '#0EA5E9'; g.fillRect(60, 200, 300, 10);
  });
  const ssd = new THREE.Group();
  const body = mesh(box(0.8, 0.012, 0.22, 0.004, 1), M.chip); ssd.add(body);
  const lab = mesh(new THREE.PlaneGeometry(0.62, 0.2), new THREE.MeshStandardMaterial({ map: ssdTex, roughness: .4 }), false); lab.rotation.x = -Math.PI / 2; lab.position.set(0.06, 0.0075, 0); ssd.add(lab);
  const gold = mesh(box(0.05, 0.004, 0.2, 0.002, 1), M.gold); gold.position.set(-0.41, 0, 0); ssd.add(gold);
  ssd.position.set(-0.98 + 0.03, 0.1, BZ - 0.22 + 0.4); ssd.rotation.y = 0;
  ssd.position.set(-0.98, 0.1, BZ + 0.24);
  board.add(ssd);
  part(ssd, [-0.5, 0.7, 0.45], [0, -0.3, 0], 0.58, 0.95);
}

/* --- carcasa superior + teclado + trackpad --- */
const top = new THREE.Group(); laptop.add(top);
let keysGroup;
{
  const deckTex = canvasTex(2048, 1428, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    // pozo del teclado
    const kx = w * 0.075, ky = h * 0.07, kw = w * 0.85, kh = h * 0.48;
    g.fillStyle = '#5a6067'; g.beginPath(); g.roundRect(kx - 14, ky - 14, kw + 28, kh + 28, 22); g.fill();
    // parlantes
    g.fillStyle = 'rgba(30,34,40,.85)';
    for (let col = 0; col < 7; col++) for (let row = 0; row < 46; row++) {
      g.beginPath(); g.arc(w * 0.022 + col * 14, ky + 20 + row * 14.5, 3.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(w * 0.978 - col * 14, ky + 20 + row * 14.5, 3.2, 0, Math.PI * 2); g.fill();
    }
  });
  const deckMat = M.alu.clone(); deckMat.map = deckTex;
  const deck = mesh(box(W, 0.15, D, 0.035, 5), deckMat);
  // mapear la textura a la cara superior: RoundedBox UV por cara → usar plano encima
  deck.material = M.alu;
  deck.position.y = 0.085; top.add(deck);
  const deckTop = mesh(new THREE.PlaneGeometry(W - 0.06, D - 0.06), deckMat, false, true); deckTop.rotation.x = -Math.PI / 2; deckTop.position.y = 0.1602; top.add(deckTop);
  // trackpad
  const tp = mesh(box(1.15, 0.006, 0.7, 0.03, 3), M.trackpad); tp.position.set(0, 0.16, 0.62); top.add(tp);
  // bisel de la base (borde frontal con hendidura)
  const notch = mesh(box(0.42, 0.012, 0.03, 0.006), M.aluInner, false); notch.position.set(0, 0.155, D / 2 - 0.004); top.add(notch);
  // puertos en el lateral
  [[-W / 2, -0.62], [-W / 2, -0.4], [W / 2, -0.3]].forEach(([x, z]) => { const p = mesh(box(0.012, 0.03, 0.12, 0.01), M.black, false); p.position.set(x, 0.122, z); top.add(p); });
  const led = mesh(box(0.008, 0.008, 0.03, 0.002), new THREE.MeshBasicMaterial({ color: 0x22c55e }), false); led.position.set(-W / 2, 0.11, 0.2); top.add(led);

  // teclado
  keysGroup = new THREE.Group(); top.add(keysGroup);
  const u = 0.172, gap = 0.024, kStartX = -15 * u / 2, kStartZ = -0.92;
  const rows = [
    { h: 0.55, keys: [['esc', 1], ['F1', 1], ['F2', 1], ['F3', 1], ['F4', 1], ['F5', 1], ['F6', 1], ['F7', 1], ['F8', 1], ['F9', 1], ['F10', 1], ['F11', 1], ['F12', 1], ['⏻', 2]] },
    { h: 1, keys: [['`', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['⌫', 2]] },
    { h: 1, keys: [['tab', 1.5], ['Q', 1], ['W', 1], ['E', 1], ['R', 1], ['T', 1], ['Y', 1], ['U', 1], ['I', 1], ['O', 1], ['P', 1], ['[', 1], [']', 1], ['\\', 1.5]] },
    { h: 1, keys: [['bloq mayús', 1.75], ['A', 1], ['S', 1], ['D', 1], ['F', 1], ['G', 1], ['H', 1], ['J', 1], ['K', 1], ['L', 1], ['Ñ', 1], ["'", 1], ['enter', 2.25]] },
    { h: 1, keys: [['shift', 2.25], ['Z', 1], ['X', 1], ['C', 1], ['V', 1], ['B', 1], ['N', 1], ['M', 1], [',', 1], ['.', 1], ['-', 1], ['shift', 2.75]] },
    { h: 1, keys: [['ctrl', 1.25], ['fn', 1], ['⊞', 1], ['alt', 1.25], ['', 5.5], ['alt gr', 1.25], ['ctrl', 1], ['◀', 1], ['▲▼', 1], ['▶', 1]] },
  ];
  const keyGeo = box(1, 1, 1, 0.12, 2);
  const list = []; let z = kStartZ;
  rows.forEach(r => {
    const rh = r.h * u; let x = kStartX;
    const tot = r.keys.reduce((s, k) => s + k[1], 0); const scale = 15 / tot;
    r.keys.forEach(([lab, kw]) => { const w = kw * u * scale; list.push({ lab, x: x + w / 2, z: z + rh / 2, w: w - gap, d: rh - gap }); x += w; });
    z += rh;
  });
  const keys = new THREE.InstancedMesh(keyGeo, M.key, list.length); keys.castShadow = true; keys.receiveShadow = true;
  list.forEach((k, i) => { dummy.position.set(k.x, 0.172, k.z); dummy.scale.set(k.w, 0.022, k.d); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); keys.setMatrixAt(i, dummy.matrix); });
  keysGroup.add(keys);
  // leyendas (retroiluminación suave)
  const minX = kStartX, maxX = -kStartX, minZ = kStartZ, maxZ = z;
  const LW = 2048, LH = Math.round(LW * (maxZ - minZ) / (maxX - minX));
  const legend = canvasTex(LW, LH, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(230,240,255,.92)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    list.forEach(k => {
      const px = (k.x - minX) / (maxX - minX) * w, pz = (k.z - minZ) / (maxZ - minZ) * h;
      const big = k.lab.length === 1;
      g.font = `${big ? 500 : 400} ${big ? 34 : 22}px "Roboto", sans-serif`;
      if (big) g.fillText(k.lab, px - k.w / (maxX - minX) * w * 0.22, pz - k.d / (maxZ - minZ) * h * 0.18);
      else g.fillText(k.lab, px, pz);
    });
  });
  const legMat = new THREE.MeshBasicMaterial({ map: legend, transparent: true, depthWrite: false, color: 0xcfe7ff });
  const leg = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX, maxZ - minZ), legMat);
  leg.rotation.x = -Math.PI / 2; leg.position.set(0, 0.1835, (minZ + maxZ) / 2); keysGroup.add(leg);
}
part(top, [0, 1.3, 0.08], [-0.04, 0, 0], 0.18, 0.6);
part(keysGroup, [0, 0.34, 0], [0, 0, 0], 0.6, 0.98);

/* --- pantalla (tapa) --- */
const lid = new THREE.Group(); lid.position.set(0, 0.16, -D / 2 + 0.02); laptop.add(lid);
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
    g.fillStyle = '#94A3B8'; g.font = '500 26px "Chakra Petch", sans-serif'; ['Servicios', 'Problemas comunes', 'Nosotros', 'Contacto'].forEach((t, i) => g.fillText(t, 900 + i * 230, 190));
    g.fillStyle = '#0EA5E9'; g.font = '500 26px "Roboto", sans-serif'; g.fillText('SERVICIO TÉCNICO DE LAPTOPS Y PCS', 120, 420);
    g.fillStyle = '#F8FAFC'; g.font = '700 132px "Roboto", sans-serif'; g.fillText('Reparamos', 112, 560); g.fillText('tu laptop.', 112, 690);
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
  // pantalla de arranque: logo + barra de carga, entre la imagen y el vidrio
  const SW = W - 0.2, SH = SW * 10 / 16;
  const bootTex = canvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    if (logoReady) { const lw = 360, lh = lw * 165 / 547; g.drawImage(logoImg, (w - lw) / 2, h * 0.42 - lh / 2, lw, lh); }
    else { g.fillStyle = '#F1F5F9'; g.font = '700 72px "Roboto", sans-serif'; g.textAlign = 'center'; g.fillText('TingoTech', w / 2, h * 0.45); }
  });
  const boot = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: bootTex, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  boot.rotation.x = Math.PI / 2; boot.position.set(0, -0.0089, LD / 2 + 0.03); panel.add(boot);
  const barW = SW * 0.22, barH = SH * 0.012;
  const track = new THREE.Mesh(new THREE.PlaneGeometry(barW, barH), new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  track.position.set(0, -SH * 0.16, 0.0004); boot.add(track);
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(barW, barH), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  fill.position.set(0, -SH * 0.16, 0.0008); boot.add(fill);
  SCREEN = { scr, boot, track, fill, light: screenLight, barW, t: 0 };
  scr.material.emissiveIntensity = 0; screenLight.intensity = 0;
}
lid.rotation.x = -1.93;
part(lid, [0, 1.7, -0.5], [0, 0, 0], 0.15, 0.62);
const LID_OPEN = -1.93, LID_REOPEN = -1.72;
part(panel, [0, -0.32, 0], [0, 0, 0], 0.62, 1.0);

/* ---------- plano de escaneo (diagnóstico) ---------- */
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
function scanAt(p) {
  const t = clamp01((p - 0.05) / 0.3);
  const bell = Math.sin(t * Math.PI);
  scan.position.y = -0.08 + t * 0.62;
  scan.material.opacity = bell * 0.85;
  scanLine.position.set(0, scan.position.y, (D + 0.5) / 2);
  scanLine.material.opacity = bell;
}

/* ---------- cámara: fotogramas clave ---------- */
// móvil: la escena se encuadra solo en la franja libre entre el header y el texto (se mide en resize)
let bandTop = 0, bandH = 1;
const MOBILE_FIT = 0.62, GAP = 24; // GAP: aire entre la laptop y el texto
const KEYS = [
  { p: 0.00, pos: [4.25, 2.6, 5.9], tgt: [0.05, 0.62, 0.05], fov: 30, off: -0.2, offY: -0.07 },
  { p: 0.22, pos: [3.4, 4.0, 6.2], tgt: [0.0, 0.5, 0.1], fov: 30, off: -0.21 },
  { p: 0.46, pos: [-6.4, 3.6, 9.2], tgt: [0.0, 1.3, 0.0], fov: 32, off: 0.21 },
  { p: 0.58, pos: [-6.4, 3.6, 9.2], tgt: [0.0, 1.3, 0.0], fov: 32, off: 0.21 },
  { p: 0.72, pos: [-6.2, 6.0, 17.5], tgt: [0.0, 1.2, 0.0], fov: 32, off: -0.21, offY: -0.02 },
  { p: 1.00, pos: [4.25, 2.6, 5.9], tgt: [0.05, 0.62, 0.05], fov: 30, off: -0.2, offY: -0.07 },
];
const easeSine = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), tA = new THREE.Vector3(), tB = new THREE.Vector3(), look = new THREE.Vector3();
let viewW = 1, viewH = 1, isMobile = false;
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

function camAt(p) {
  let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = ease(clamp01((p - a.p) / (b.p - a.p)));
  vA.fromArray(a.pos); vB.fromArray(b.pos); camera.position.lerpVectors(vA, vB, t);
  tA.fromArray(a.tgt); tB.fromArray(b.tgt); look.lerpVectors(tA, tB, t);
  camera.fov = THREE.MathUtils.lerp(a.fov, b.fov, t);
  let off = THREE.MathUtils.lerp(a.off, b.off, t), offY = THREE.MathUtils.lerp(a.offY || 0, b.offY || 0, t);
  // móvil: cámara más lejos y escena centrada en la franja libre entre el header y el texto
  if (isMobile) { off = -off * 0.35; camera.aspect = viewW / bandH; camera.position.multiplyScalar(MOBILE_FIT * Math.max(1, 1.9 / camera.aspect)); }
  else { camera.aspect = viewW / viewH; if (viewW <= 1180) camera.position.multiplyScalar(1.2); } // laptops chicas / tablet horizontal: un poco más lejos para no pisar el texto
  camera.position.x += pointer.sx * 0.25; camera.position.y += pointer.sy * 0.15;
  camera.lookAt(look);
  if (isMobile) camera.setViewOffset(viewW, bandH, off * viewW, -bandTop, viewW, viewH);
  else camera.setViewOffset(viewW, viewH, off * viewW, offY * viewH, viewW, viewH);
  camera.updateProjectionMatrix();
}

/* ---------- desarme ---------- */
const tmpE = new THREE.Euler();
function explodeAt(e, time) {
  parts.forEach((pt, idx) => {
    const t = easeOut(clamp01((e - pt.a) / (pt.b - pt.a)));
    pt.obj.position.copy(pt.bp).addScaledVector(pt.op, t);
    const float = REDUCED ? 0 : Math.sin(time * 0.9 + idx * 1.7) * 0.012 * t;
    pt.obj.position.y += float;
    pt.obj.rotation.set(pt.br.x + pt.or.x * t, pt.br.y + pt.or.y * t + (pt.spinScrew ? t * Math.PI * 6 : 0), pt.br.z + pt.or.z * t);
  });
}

/* ---------- UI ligada al scroll ---------- */
const chapters = [...document.querySelectorAll('.chapter')];
const RANGES = [[-1, -1, 0.09, 0.15], [0.15, 0.21, 0.34, 0.4], [0.4, 0.46, 0.56, 0.62], [0.62, 0.68, 2, 2]];
const fillEl = document.getElementById('fill'), curEl = document.getElementById('cur'), pctEl = document.getElementById('pct'), hint = document.getElementById('hint');
const partItems = [...document.querySelectorAll('#parts li')];
const PART_THRESH = [0.15, 0.25, 0.5, 0.42, 0.6, 0.35];

function ui(p, e) {
  chapters.forEach((el, i) => {
    const [a, b, c, d] = RANGES[i];
    let o = 1; if (p < b) o = clamp01((p - a) / (b - a)); if (p > c) o = 1 - clamp01((p - c) / (d - c));
    const dy = p < b ? (1 - o) * 24 : -(1 - o) * 24;
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    const base = isMobile ? '' : 'translateY(-50%) ';
    el.style.transform = `${base}translateY(${dy.toFixed(1)}px)`;
  });
  const ch = p < 0.15 ? 0 : p < 0.4 ? 1 : p < 0.62 ? 2 : 3;
  curEl.textContent = String(ch + 1).padStart(2, '0');
  fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
  pctEl.textContent = p > 0.56 ? 'Armado ' + String(Math.round((1 - e) * 100)).padStart(3, '0') + '%' : 'Desarmado ' + String(Math.round(e * 100)).padStart(3, '0') + '%';
  if (hint) hint.style.opacity = p < 0.05 ? 1 : 0;
  partItems.forEach((li, i) => li.classList.toggle('on', e >= PART_THRESH[i]));
}


/* ---------- fondo tecnológico: cambia con cada capítulo ---------- */
const bg = document.getElementById('bg'), bx = bg.getContext('2d');
let BWp = 1, BHp = 1, bdpr = 1, traceLayer = null, fxLayer = null, traces = [], motes = [];
const BG_KEYS = [ // p · glow principal (x,y,r,rgb,a) · glow 2 · circuitos · pulsos · piso · anillos
  { p: 0.00, g1: [0.70, 0.46, 0.55, [11, 110, 153], 0.42], g2: [0.18, 0.95, 0.40, [14, 165, 233], 0.10], tr: 0.20, pu: 0.25, fl: 0.00, rg: 0.25 },
  { p: 0.25, g1: [0.66, 0.50, 0.60, [14, 165, 233], 0.40], g2: [0.10, 0.20, 0.45, [11, 110, 153], 0.22], tr: 0.42, pu: 0.85, fl: 0.15, rg: 0.95 },
  { p: 0.55, g1: [0.30, 0.48, 0.62, [8, 145, 178], 0.42], g2: [0.85, 0.75, 0.45, [22, 163, 74], 0.20], tr: 0.55, pu: 1.00, fl: 0.65, rg: 0.55 },
  { p: 0.85, g1: [0.66, 0.40, 0.70, [11, 110, 153], 0.55], g2: [0.25, 0.85, 0.50, [14, 165, 233], 0.22], tr: 0.38, pu: 0.70, fl: 1.00, rg: 0.35 },
  { p: 1.00, g1: [0.72, 0.42, 0.58, [11, 110, 153], 0.48], g2: [0.18, 0.95, 0.40, [14, 165, 233], 0.14], tr: 0.28, pu: 0.45, fl: 0.35, rg: 0.25 },
];
const lerp = (a, b, t) => a + (b - a) * t;
function bgState(p) {
  let i = 0; while (i < BG_KEYS.length - 2 && p > BG_KEYS[i + 1].p) i++;
  const A = BG_KEYS[i], B = BG_KEYS[i + 1], t = ease(clamp01((p - A.p) / (B.p - A.p)));
  const mix = (a, b) => a.map((v, k) => Array.isArray(v) ? v.map((c, j) => lerp(c, b[k][j], t)) : lerp(v, b[k], t));
  return { g1: mix(A.g1, B.g1), g2: mix(A.g2, B.g2), tr: lerp(A.tr, B.tr, t), pu: lerp(A.pu, B.pu, t), fl: lerp(A.fl, B.fl, t), rg: lerp(A.rg, B.rg, t) };
}
function buildBg() {
  bdpr = Math.min(devicePixelRatio || 1, 1.25);
  BWp = bg.width = Math.max(1, Math.round(stage.clientWidth * bdpr));
  BHp = bg.height = Math.max(1, Math.round(stage.clientHeight * bdpr));
  let sd = 1337; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const step = 28 * bdpr, dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  traces = [];
  const count = Math.round(BWp * BHp / (step * step * 20));
  for (let i = 0; i < count; i++) {
    let x = Math.round(r() * BWp / step) * step, y = Math.round(r() * BHp / step) * step, dir = Math.floor(r() * 4);
    const pts = [[x, y]];
    const n = 2 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      if (r() < 0.4) { const d = dirs[dir], d2 = dirs[(dir + 1) % 4], m = (1 + Math.floor(r() * 2)) * step; x += (d[0] + d2[0]) * m; y += (d[1] + d2[1]) * m; dir = (dir + 1) % 4; }
      else { const d = dirs[dir], m = (2 + Math.floor(r() * 6)) * step; x += d[0] * m; y += d[1] * m; dir = (dir + (r() < 0.5 ? 1 : 3)) % 4; }
      pts.push([x, y]);
    }
    let L = 0; for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    traces.push({ pts, L, speed: 0.06 + r() * 0.14, off: r(), green: r() < 0.22 });
  }
  traceLayer = document.createElement('canvas'); traceLayer.width = BWp; traceLayer.height = BHp;
  fxLayer = document.createElement('canvas'); fxLayer.width = BWp; fxLayer.height = BHp;
  const g = traceLayer.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round';
  traces.forEach(t => {
    g.strokeStyle = t.green ? 'rgba(74,222,128,.42)' : 'rgba(56,189,248,.42)'; g.lineWidth = 1 * bdpr;
    g.beginPath(); t.pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    [t.pts[0], t.pts[t.pts.length - 1]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.2 * bdpr, 0, Math.PI * 2); g.stroke(); });
  });
  // pads tipo chip
  for (let i = 0; i < Math.round(count / 8); i++) {
    const x = Math.round(r() * BWp / step) * step, y = Math.round(r() * BHp / step) * step, w = (2 + Math.floor(r() * 3)) * step, h = (1 + Math.floor(r() * 2)) * step;
    g.strokeStyle = 'rgba(56,189,248,.35)'; g.lineWidth = 1 * bdpr; g.strokeRect(x, y, w, h);
    g.fillStyle = 'rgba(56,189,248,.35)';
    for (let k = 4 * bdpr; k < w - 2 * bdpr; k += 7 * bdpr) { g.fillRect(x + k, y - 5 * bdpr, 2 * bdpr, 5 * bdpr); g.fillRect(x + k, y + h, 2 * bdpr, 5 * bdpr); }
  }
  // desvanecer arriba (menú) y abajo (barra de progreso)
  const v = g.createLinearGradient(0, 0, 0, BHp);
  v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.16, 'rgba(0,0,0,0)'); v.addColorStop(0.82, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, BWp, BHp);
  motes = Array.from({ length: 70 }, () => ({ x: r(), y: r(), z: 0.2 + r() * 0.8, s: 0.3 + r() * 0.7, ph: r() * 6.28 }));
}
const lap2d = new THREE.Vector3();
function drawBg(p, time) {
  const S = bgState(p), W2 = BWp, H2 = BHp;
  bx.globalCompositeOperation = 'source-over'; bx.globalAlpha = 1;
  const base = bx.createLinearGradient(0, 0, 0, H2); base.addColorStop(0, '#0B1A2E'); base.addColorStop(1, '#050C17');
  bx.fillStyle = base; bx.fillRect(0, 0, W2, H2);
  [S.g1, S.g2].forEach(([gx, gy, gr, c, a]) => {
    const R = gr * Math.max(W2, H2), grd = bx.createRadialGradient(gx * W2, gy * H2, 0, gx * W2, gy * H2, R);
    grd.addColorStop(0, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`); grd.addColorStop(1, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0)`);
    bx.fillStyle = grd; bx.fillRect(0, 0, W2, H2);
  });
  // piso en perspectiva
  if (S.fl > 0.01) {
    const hz = H2 * 0.66, vx = W2 * 0.5;
    bx.save(); bx.globalAlpha = S.fl * 0.55; bx.lineWidth = 1 * bdpr;
    const fg = bx.createLinearGradient(0, hz, 0, H2); fg.addColorStop(0, 'rgba(56,189,248,0)'); fg.addColorStop(1, 'rgba(56,189,248,.5)');
    bx.strokeStyle = fg;
    for (let i = -18; i <= 18; i++) { bx.beginPath(); bx.moveTo(vx + i * W2 * 0.012, hz); bx.lineTo(vx + i * W2 * 0.11, H2); bx.stroke(); }
    const sc = REDUCED ? 0 : (time * 0.25) % 1;
    for (let k = 0; k < 14; k++) { const t = (k + sc) / 14, y = hz + (H2 - hz) * t * t; bx.beginPath(); bx.moveTo(0, y); bx.lineTo(W2, y); bx.stroke(); }
    bx.restore();
  }
  // circuitos + pulsos, en una capa que se desvanece lejos de la laptop
  lap2d.set(0, 0.55, 0).applyMatrix4(laptop.matrixWorld).project(camera);
  const cx = (lap2d.x * 0.5 + 0.5) * W2, cy = (-lap2d.y * 0.5 + 0.5) * H2, R0 = Math.min(W2, H2) * 0.36;
  if (!Number.isFinite(cx) || !Number.isFinite(cy) || W2 < 2 || H2 < 2) return;
  const fx = fxLayer.getContext('2d');
  fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1; fx.clearRect(0, 0, W2, H2);
  fx.globalAlpha = S.tr; fx.drawImage(traceLayer, 0, 0);
  {
    const bx = fx;
    if (S.pu > 0.01) {
    bx.globalCompositeOperation = 'lighter'; bx.lineCap = 'round'; bx.lineJoin = 'round';
    const speedUp = 1 + S.pu * 1.5;
    traces.forEach((t, i) => {
      if ((i % 10) / 10 > S.pu) return;
      const u = REDUCED ? t.off : (t.off + time * t.speed * speedUp) % 1, seg = Math.min(90 * bdpr, t.L * 0.35);
      bx.setLineDash([seg, t.L + seg]); bx.lineDashOffset = -u * (t.L + seg) + seg;
      bx.beginPath(); t.pts.forEach(([x, y], k) => k ? bx.lineTo(x, y) : bx.moveTo(x, y));
      bx.globalAlpha = 0.18 * S.pu; bx.lineWidth = 6 * bdpr; bx.strokeStyle = t.green ? '#4ade80' : '#38bdf8'; bx.stroke();
      bx.globalAlpha = 0.9 * S.pu; bx.lineWidth = 1.6 * bdpr; bx.strokeStyle = t.green ? '#bbf7d0' : '#e0f2fe'; bx.stroke();
    });
    bx.setLineDash([]);
    }
  }
  fx.globalCompositeOperation = 'destination-in'; fx.globalAlpha = 1;
  const mR = Math.max(W2, H2) * 0.55, mk = fx.createRadialGradient(cx, cy, mR * 0.15, cx, cy, mR);
  mk.addColorStop(0, 'rgba(0,0,0,1)'); mk.addColorStop(0.55, 'rgba(0,0,0,.55)'); mk.addColorStop(1, 'rgba(0,0,0,0)');
  fx.fillStyle = mk; fx.fillRect(0, 0, W2, H2);
  bx.globalCompositeOperation = 'source-over'; bx.globalAlpha = 1; bx.drawImage(fxLayer, 0, 0);
  // anillos HUD alrededor de la laptop
  if (S.rg > 0.01) {
    bx.globalCompositeOperation = 'lighter'; bx.strokeStyle = '#38bdf8';
    const rot = REDUCED ? 0 : time * 0.12;
    [[1.0, 0.22, [2, 10], rot], [1.18, 0.12, [40 * bdpr, 18 * bdpr], -rot * 0.6], [1.36, 0.08, [1, 7], rot * 0.35]].forEach(([k, a, dash, rr]) => {
      bx.save(); bx.translate(cx, cy); bx.rotate(rr); bx.scale(1, 0.42);
      bx.globalAlpha = a * S.rg; bx.lineWidth = 1.2 * bdpr; bx.setLineDash(dash.map(d => d * bdpr));
      bx.beginPath(); bx.arc(0, 0, R0 * k, 0, Math.PI * 2); bx.stroke(); bx.restore();
    });
    bx.setLineDash([]);
    // marcas
    bx.save(); bx.translate(cx, cy); bx.scale(1, 0.42); bx.globalAlpha = 0.35 * S.rg; bx.lineWidth = 2 * bdpr;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (REDUCED ? 0 : time * 0.12); bx.beginPath(); bx.arc(0, 0, R0, a - 0.08, a + 0.08); bx.stroke(); }
    bx.restore();
  }
  // partículas de luz (bokeh)
  bx.globalCompositeOperation = 'lighter';
  motes.forEach(m => {
    const y = ((m.y - (REDUCED ? 0 : time * 0.006 * m.z) - p * 0.35 * m.z) % 1 + 1) % 1;
    const x = m.x + Math.sin(time * 0.2 + m.ph) * 0.004;
    const rad = (1 + m.s * 3.5 * m.z) * bdpr;
    bx.globalAlpha = (0.15 + 0.35 * m.z) * (0.6 + 0.4 * Math.sin(time * 0.8 + m.ph));
    bx.fillStyle = m.z > 0.75 ? '#bae6fd' : '#38bdf8';
    bx.beginPath(); bx.arc(x * W2, y * H2, rad, 0, Math.PI * 2); bx.fill();
  });
  bx.globalCompositeOperation = 'source-over'; bx.globalAlpha = 1;
}

/* ---------- encendido: la pantalla solo se prende cuando el equipo vuelve a estar armado ---------- */
// arranque por tiempo (1.8 s) al llegar al final; si se vuelve a subir, se apaga rápido
const BOOT_ON = 0.95, BOOT_OFF = 0.92;
function powerAt(p, dt) {
  if (!SCREEN) return;
  const S = SCREEN;
  if (p >= BOOT_ON) S.t = REDUCED ? 1 : Math.min(1, S.t + dt / 1.8);
  else if (p < BOOT_OFF) S.t = REDUCED ? 0 : Math.max(0, S.t - dt / 0.35);
  const t = S.t;
  // sin pantalla negra de arranque: la interfaz web entra directo al encender
  const bootOp = 0;
  const ui = ease(clamp01(t / 0.4));
  const bar = clamp01((t - 0.18) / 0.4);
  S.boot.material.opacity = bootOp;
  S.track.material.opacity = t >= 0.12 ? bootOp : 0;
  S.fill.material.opacity = t >= 0.12 ? bootOp : 0;
  S.fill.scale.x = Math.max(0.0001, bar); S.fill.position.x = -S.barW / 2 * (1 - bar);
  S.boot.visible = bootOp > 0.001;
  S.scr.material.emissiveIntensity = 0.95 * ui;
  S.light.intensity = 0.25 * Math.max(ui, bootOp * 0.3);
}

/* ---------- bucle ---------- */
let target = 0, current = 0, running = true;
function readScroll() {
  const r = hero.getBoundingClientRect(); const total = hero.offsetHeight - innerHeight;
  target = clamp01(-r.top / total);
}
addEventListener('scroll', readScroll, { passive: true });


addEventListener('pointermove', ev => { pointer.x = ev.clientX / innerWidth * 2 - 1; pointer.y = ev.clientY / innerHeight * 2 - 1; }, { passive: true });

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  viewW = w; viewH = h; isMobile = w < 720 || (w <= 1024 && h > w); // móvil o tablet vertical
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  measureBand();
  buildBg();
}
addEventListener('resize', resize);
function measureBand() {
  // móvil / tablet vertical: la laptop ocupa una franja FIJA bajo el header (no se mueve entre capítulos)
  // y el texto de todos los capítulos arranca justo debajo de ella, a la misma altura que el capítulo 01.
  chapters.forEach(c => { c.style.top = ''; c.style.bottom = ''; c.style.height = ''; });
  if (!isMobile) return;
  const bar = document.querySelector('.site-header .bar');
  bandTop = (bar ? bar.getBoundingClientRect().bottom : 80) + 20;
  const hudTop = (document.querySelector('.hud')?.offsetTop || viewH - 48) - 16;
  const textTop = Math.max(bandTop + 120 + GAP, chapters[0].offsetTop);   // donde cae el texto del 01 (el más largo)
  bandH = textTop - GAP - bandTop;
  chapters.forEach(c => { c.style.height = ''; c.style.bottom = 'auto'; c.style.top = Math.min(textTop, hudTop - c.offsetHeight) + 'px'; });
  // capítulo 02: la lista de 6 piezas se reparte en todo el alto libre (con tope, para que no quede demasiado suelta)
  const ch2 = chapters[2]; if (ch2) { const top = parseFloat(ch2.style.top), nat = ch2.offsetHeight; ch2.style.height = Math.max(nat, Math.min(hudTop - top, nat + 160)) + 'px'; }
}
document.fonts?.ready.then(measureBand);
new IntersectionObserver(([en]) => { running = en.isIntersecting; if (running) requestAnimationFrame(loop); }).observe(stage);

const clock = new THREE.Clock();
let lastTime = 0;
function frame() {
  const time = clock.getElapsedTime(), dt = Math.min(0.05, time - lastTime); lastTime = time;
  current = REDUCED ? target : current + (target - current) * 0.09;
  if (Math.abs(target - current) < 0.0001) current = target;
  if (!REDUCED) { pointer.sx += (pointer.x - pointer.sx) * 0.04; pointer.sy += (pointer.y - pointer.sy) * 0.04; }
  // se desarma hasta 0.68 y se vuelve a armar en "Traemos de vuelta" (0.76 → 0.96)
  const p = current, rebuilding = p > 0.56;
  const e = rebuilding ? 1 - easeSine(clamp01((p - 0.58) / 0.38)) : ease(clamp01((p - 0.18) / 0.34));
  explodeAt(e, time);
  // el cooler solo se ve con la laptop abierta: aparece cuando sale del chasis (e ≥ COOLER_SHOW)
  cooling.visible = e >= COOLER_SHOW;
  { // la tapa se cierra durante el diagnóstico y se vuelve a abrir al desarmarse
    if (rebuilding) {
      lid.rotation.x = THREE.MathUtils.lerp(LID_OPEN, LID_REOPEN, e); // al armarse queda abierta, como al inicio
    } else {
      const closeT = ease(clamp01((p - 0.1) / 0.22)), reopen = ease(clamp01((e - 0.18) / 0.4));
      lid.rotation.x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(LID_OPEN, 0, closeT), LID_REOPEN, reopen);
      lid.position.y += 0.03 * closeT * (1 - reopen);
    }
  }
  laptop.rotation.y = -0.18 + e * 0.35 + (REDUCED ? 0 : Math.sin(time * 0.25) * 0.02);
  const spin = REDUCED ? 0 : (0.02 + e * 0.28);
  fans.forEach((f, i) => f.rotation.y += i ? -spin : spin);
  camAt(p);
  scanAt(p);
  powerAt(p, dt);
  laptop.updateMatrixWorld();
  drawBg(p, time);
  ui(p, e);
  renderer.render(scene, camera);
}
function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }

resize(); readScroll(); current = target; requestAnimationFrame(loop);
window.__tt = { setP: v => { target = current = v; frame(); } };

