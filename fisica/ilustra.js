/* ilustra.js — las ilustraciones de «Trabajo mecánico», «Energía mecánica», «Calor y temperatura» y «Ondas y sonido»: cuánto mide cada una y
   dónde están los puntos donde el código dibuja encima (la argolla del baúl, el café de la taza, la boca de quien grita).
   Están recortadas a su figura: la orilla de la imagen es la orilla de la cosa, así que lo que se apoya se pone en el piso
   con su orilla de abajo. */
import { crea } from '../assets/js/piezas.js?v=20261224-celular';

/*ILUSTRACIONES*/
export const IL = {
  'trabajo-mueble': { de: [411, 820] },
  'trabajo-caja': { de: [440, 440] },
  'trabajo-baul': { de: [640, 271], argolla: [615.7, 136.9] },
  'trabajo-camion': { de: [1100, 619], piso: 327.4, suelo: 611.2 },
  'trabajo-coche': { de: [560, 241], suelo: 236.1, huecos: [[107.4, 189.0], [454.8, 189.4]], radio: 46.9 },
  'trabajo-rueda': { de: [120, 120] },
  'trabajo-mochila': { de: [226, 260], espalda: 144.0, hombros: 55.1 },
  'calor-taza': { de: [860, 662], cafe: [346.0, 60.4], boca: [259.9, 21.3], base: 659.2 },
  'calor-cuchara': { de: [93, 920], cuenco: [60.5, 920], mango: [53.4, 643.9], punta: [64.7, 1.3] },
  'calor-alberca': { de: [1040, 437] },
  'calor-olla': { de: [980, 757], agua: [145.7, 170.8, 687.9, 407.1] },
  'calor-fogata': { de: [500, 481], punta: [259.3, 1.0], base: 478.9 },
  'calor-vaso': { de: [726, 820], paredes: [27.75, 641.83], orilla: 1.46, fondo: 806.13 },
  'calor-cubo': { de: [220, 220] },
  'energia-vagon': { de: [360, 229], ejes: [78.39, 281.61], piso: 227.78 },
  'energia-maceta': { de: [247, 460], argolla: [123.47, 26.9], orilla: 276.7, barro: 240.9 },
  'energia-polea-rueda': { de: [420, 420], radio: 208.92 },
  'energia-polea-soporte': { de: [154, 340], techo: 1.03, perno: [77.01, 306.26] },
  'energia-pelota': { de: [190, 190], radio: 94.51 },
  'energia-bola': { de: [260, 260], radio: 129.34 },
  'ondas-flauta': { de: [760, 75] },
  'ondas-violin': { de: [600, 300] },
  'ondas-grita': { de: [460, 745], boca: [336.6, 213.4] },
  'ondas-barranca': { de: [1200, 760], orilla: [293.8, 369.5], pared: 910.4, fondo: [296, 344] },
  'ondas-nube': { de: [760, 418], base: 415.7 },
  'ondas-rayo': { de: [204, 620], cae: [87.7, 618.7] },
  'ondas-casa': { de: [420, 303], suelo: 301.3 }
};
/*FIN ILUSTRACIONES*/
IL['calor-cuchara-caliente'] = IL['calor-cuchara'];
const r2 = v => Math.round(v * 100) / 100;
// Pone la ilustración «n» con su esquina de arriba en (x, y) y ese ancho. Da su alto y cómo pasar de sus puntos a los del dibujo.
export function ilustra(p, n, x, y, w, h = 0) {
  const { de: [W, H] } = IL[n], kx = w / W, ky = h ? h / H : kx;
  const i = crea('image', { href: `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(H * ky), preserveAspectRatio: 'none' }, p);
  return { i, k: kx, h: H * ky, en: ([u, v]) => [x + u * kx, y + v * ky] };
}
// Un nombre que no se repite, para lo que se cita por su id (recortes, máscaras y degradados): la misma pieza puede salir
// dos veces en la página, en la tele y al leer.
let van = 0;
export const unico = s => `${s}-${++van}`;
