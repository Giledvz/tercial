/* Escenas de la tabla periódica, tema 2 de Química ECOEMS: metales, no
   metales y metaloides, y las propiedades que los distinguen.
   Mismo contrato que escenas-atomo.js: cada escena es { update(dt), still() };
   el reloj compartido sólo avanza las escenas visibles y, con movimiento
   reducido, cada una dibuja un fotograma fijo que resume el proceso.
   Colores de la lección: metales en gris metálico, metaloides en mostaza y no
   metales en verde azulado; el terracota marca lo que hay que mirar (la
   escalera, el elemento señalado, lo que sí conduce). */
import { ELEMENTOS } from './elementos.js';
import { elementPicker } from './selector-elemento.js';

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const mix = (a, b, p) => a + (b - a) * p;
const smooth = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
const round = value => Math.round(value * 100) / 100;
const span = (t, a, b) => clamp((t - a) / (b - a));
// Aparece en [a, a + entra] y se va en [b − sale, b].
const ventana = (t, a, b, entra = .4, sale = .4) => smooth((t - a) / entra) * (1 - smooth((t - (b - sale)) / sale));

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
  if (parent) parent.appendChild(node);
  return node;
}

function set(node, attrs) {
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, typeof value === 'number' ? round(value) : value);
  }
}

function text(parent, x, y, content, cls, extra) {
  const node = make('text', { x, y, class: cls, ...(extra || {}) }, parent);
  node.textContent = content;
  return node;
}

// Opacidad sin escribir en el DOM si no cambió: la tabla tiene 118 celdas.
const ultimo = new WeakMap();
function fade(node, value) {
  const v = Math.round(clamp(value) * 100) / 100;
  if (ultimo.get(node) === v) return;
  ultimo.set(node, v);
  node.setAttribute('opacity', v);
}

/* ---------------- Tabla periódica compacta ----------------
   18 columnas por 7 periodos y, abajo, las dos filas del bloque f
   (lantánidos y actínidos) bajo los grupos 3 a 17, como en la fuente. */
const METALES = new Set(['metal-alcalino', 'alcalinoterreo', 'metal-transicion', 'metal-postransicion', 'lantanido', 'actinido']);
export function clase(element) {
  if (element.familia === 'metaloide') return 'metaloide';
  return METALES.has(element.familia) ? 'metal' : 'no-metal';
}

const P = 20, CELL = 18.4, LEFT = 16, TOP = 16, GAP_F = 8;
const ROMANOS_A = { 1: 'IA', 2: 'IIA', 13: 'IIIA', 14: 'IVA', 15: 'VA', 16: 'VIA', 17: 'VIIA', 18: 'VIIIA' };
const bordeX = grupo => LEFT + (grupo - 1) * P - (P - CELL) / 2;
const bordeY = periodo => TOP + periodo * P - (P - CELL) / 2;

function posicion(element, top = TOP) {
  if (element.familia === 'lantanido' || element.familia === 'actinido') {
    const lantanido = element.familia === 'lantanido';
    const first = lantanido ? 57 : 89;
    return { x: LEFT + (2 + element.numero - first) * P, y: top + (lantanido ? 7 : 8) * P + GAP_F };
  }
  return { x: LEFT + (element.grupo - 1) * P, y: top + (element.periodo - 1) * P };
}

function tabla(parent, top = TOP) {
  const ejes = make('g', {}, parent);
  for (const [grupo, nombre] of Object.entries(ROMANOS_A)) {
    text(ejes, LEFT + (grupo - 1) * P + CELL / 2, top - 4, nombre, 'escena__tabla-grupo', { 'text-anchor': 'middle' });
  }
  for (let periodo = 1; periodo <= 7; periodo += 1) {
    text(ejes, LEFT - 6, top + (periodo - 1) * P + CELL / 2 + 2.2, String(periodo), 'escena__tabla-periodo', { 'text-anchor': 'middle' });
  }
  ['Lantánidos', 'Actínidos'].forEach((nombre, i) => text(ejes, LEFT + 2 * P - 3, top + (7 + i) * P + GAP_F + CELL / 2 + 2, nombre,
    'escena__tabla-grupo', { 'text-anchor': 'end' }));
  // Donde van los lantánidos y los actínidos queda un hueco punteado.
  [6, 7].forEach(periodo => make('rect', {
    x: LEFT + 2 * P, y: top + (periodo - 1) * P, width: CELL, height: CELL, rx: 2, class: 'escena__celda-hueco'
  }, parent));
  const cells = new Map();
  ELEMENTOS.forEach(element => {
    const { x, y } = posicion(element, top);
    const g = make('g', { transform: `translate(${x} ${y})` }, parent);
    const kind = clase(element);
    make('rect', { width: CELL, height: CELL, rx: 2, class: 'escena__celda' }, g);
    const fill = make('rect', { width: CELL, height: CELL, rx: 2, class: `escena__celda-relleno escena__celda-relleno--${kind}`, opacity: 0 }, g);
    const label = text(g, CELL / 2, CELL / 2 + 2.9, element.simbolo, 'escena__celda-simbolo', { 'text-anchor': 'middle' });
    cells.set(element.simbolo, { element, kind, fill, label, g, x, y });
  });
  return cells;
}

/* ---------------- 1 · Mapa: metales, no metales y metaloides ----------------
   La tabla aparece vacía. Los metales se llenan de izquierda a derecha, los no
   metales de derecha a izquierda y, al final, el hidrógeno. Luego se dibuja la
   escalera y los metaloides se encienden a lo largo de ella. Para cerrar, se
   señalan tres casos que se preguntan mucho: H, Hg y Br. */
function mapa(svg) {
  const T = 24;
  const board = make('g', {}, svg);
  const cells = tabla(board);
  const list = [...cells.values()];
  const x13 = LEFT + 12 * P, x18 = LEFT + 17 * P;
  const ESCALERA = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'];
  list.forEach(cell => {
    const row = (cell.y - TOP) / P;
    if (cell.kind === 'metal') cell.start = 1 + 4.2 * (cell.x - LEFT) / (x18 - LEFT) + .05 * row;
    else if (cell.kind === 'no-metal') {
      cell.start = cell.element.simbolo === 'H' ? 8.1 : 6 + 1.6 * (1 - (cell.x - x13) / (x18 - x13)) + .04 * row;
    } else cell.start = 9.4 + .4 * ESCALERA.indexOf(cell.element.simbolo);
  });

  // La escalera es la frontera de los metales: de B a At, siempre por los bordes.
  const LARGO = 200;
  const stairs = make('path', {
    d: `M${round(bordeX(13))} ${round(bordeY(1))}V${round(bordeY(2))}H${round(bordeX(14))}V${round(bordeY(4))}` +
      `H${round(bordeX(15))}V${round(bordeY(5))}H${round(bordeX(17))}V${round(bordeY(7))}`,
    class: 'escena__escalera', 'stroke-dasharray': LARGO, 'stroke-dashoffset': LARGO
  }, board);

  // Leyenda y notas en el hueco de arriba, sobre los metales de transición.
  const legend = make('g', {}, board);
  const items = [['metal', 'Metales', 62, 1], ['metaloide', 'Metaloides', 118, 9], ['no-metal', 'No metales', 184, 6]].map(([kind, label, x, at]) => {
    const g = make('g', { opacity: 0 }, legend);
    make('rect', { x, y: TOP + 2.5, width: 8, height: 8, rx: 1.5, class: `escena__celda-relleno escena__celda-relleno--${kind}` }, g);
    make('rect', { x, y: TOP + 2.5, width: 8, height: 8, rx: 1.5, class: 'escena__celda' }, g);
    text(g, x + 11, TOP + 9.6, label, 'escena__leyenda');
    return { g, at };
  });
  const resumen = text(legend, 62, TOP + 28, 'Más de 90 de los 118 elementos son metales.', 'escena__nota-tabla', { opacity: 0 });

  const top = make('g', {}, board);
  const SENALES = [
    ['H', 'H · está en el grupo IA, pero no es metal', 13.6, 16.6],
    ['Hg', 'Hg · el único metal líquido', 16.6, 19.6],
    ['Br', 'Br · el único no metal líquido', 19.6, 22.6]
  ].map(([symbol, nota, a, b]) => {
    const cell = cells.get(symbol);
    const ring = make('rect', { x: cell.x - 2, y: cell.y - 2, width: CELL + 4, height: CELL + 4, rx: 3, class: 'escena__celda-aro', opacity: 0 }, top);
    const label = text(legend, 62, TOP + 44, nota, 'escena__nota-tabla escena__nota-tabla--acento', { opacity: 0 });
    return { ring, label, a, b };
  });

  let t = 0;
  function draw(time, final) {
    fade(board, final ? 1 : time < .8 ? smooth(time / .8) : 1 - smooth((time - (T - 1.2)) / 1.2));
    list.forEach(cell => fade(cell.fill, final ? 1 : (time - cell.start) / .45));
    const k = final ? 1 : smooth(span(time, 9, 11.6));
    stairs.setAttribute('stroke-dashoffset', round(LARGO * (1 - k)));
    // Sin esto, la punta redonda de la línea se ve como un punto antes de empezar.
    fade(stairs, k > 0 ? 1 : 0);
    items.forEach(item => fade(item.g, final ? 1 : (time - item.at) / .5));
    fade(resumen, final ? 1 : (time - 12) / .6);
    SENALES.forEach(s => {
      const a = final ? 0 : ventana(time, s.a, s.b);
      fade(s.ring, a);
      fade(s.label, a);
    });
  }

  return {
    update(dt) { t = (t + dt) % T; draw(t, false); },
    still() { draw(T, true); }
  };
}

/* ---------------- 2 · Martillo: maleable o quebradizo ----------------
   El mismo golpe a dos materiales. El cobre se aplana un poco más con cada
   martillazo (su volumen no cambia: se hace más delgado y más ancho). El
   azufre, de un solo golpe, se parte en pedazos que caen al piso, chocan
   entre sí y se quedan quietos, sin encimarse.

   Los pedazos no se calculan en la página: salen de una simulación de física
   hecha una sola vez con Matter.js 0.20.0 (la prueba pruebas/mejora-fisica.js).
   - El trozo se parte en 11 pedazos: cada punto del trozo va al pedazo de la
     semilla más cercana (celdas de Voronoi), con semillas más juntas donde pega
     el martillo. Juntos tienen el área del trozo.
   - Gravedad real a la escala del dibujo: la cabeza del martillo mide 11 cm,
     así que 1 px = 3 mm y 9.81 m/s² son 3,270 px/s². Rebote 0.25, fricción
     0.8 y 480 pasos por segundo, para que nada se atraviese.
   - El martillo es un cuerpo más: empuja con el mismo movimiento de la mano.
   - Va en cámara lenta ×4, como ya iba el martillo: un martillazo común es
     unas cuatro veces más rápido. En pantalla, la gravedad es 3,270 / 16 =
     204 px/s².
   AZUFRE guarda, para cada pedazo, v: sus vértices alrededor de su centro de
   masa, y t: su pose [x, y, giro] 120 veces por segundo de verdad, en enteros
   (centésimas de px y diezmilésimas de radián); la primera completa y las
   demás como diferencia con la anterior. La última es la pose en reposo. Entre
   dos muestras, la pose va en línea recta. Así la escena no carga Matter.js,
   se ve igual en todos los navegadores y cualquier instante sale directo.
   Revisado con lo que dibuja la lección, cada 1/960 s de verdad: los pedazos
   se enciman a lo más 0.07 px entre sí y 0.06 px con el piso, nunca con el
   martillo; su área suma la del trozo (0.003 px² menos que su contorno exacto
   y 0.12 px² menos que el dibujado, que redondea los vértices a centésimas) y
   todos quedan quietos 0.88 s después del golpe (3.5 s en pantalla). */
const AZUFRE = {
  cada: 1 / 120,
  pedazos: [
    { v: [-6.4701,-0.6552,-6.1964,-1.1746,5.1526,-2.5308,1.9582,3.5579],
      t: [25658,10352,0,-142,-6,315,-117,23,-277,-112,41,-496,-111,42,-686,-118,45,-1120,-126,51,-1354,-134,61,-1463,-153,29,-1599,-156,60,-291,-149,91,50,-148,105,536,-147,90,491,-147,75,257,-155,91,17,-166,101,-54,-177,110,-213,-179,75,1547,-171,72,1174,-156,57,1501,-125,12,771,-123,15,-163,-116,6,50,-114,5,-54,-110,2,-7,-104,2,23,-100,2,-22,-94,2,-8,-87,3,7,-83,1,-8,-77,3,7,-72,1,-9,-65,3,27,-61,2,-21,-55,3,6,-50,1,-6,-44,3,2,-38,2,-3,-34,2,11,-28,1,-23,-24,4,3,-21,2,5,-16,2,5,-11,3,3,-5,1,-3,0,0,-6,5,3,9,5,2,16,5,2,1,6,2,-7,6,2,15,6,3,-29,6,5,19,6,5,3,7,3,9,8,3,-9,9,3,8,10,5,9,10,4,-22,12,5,7,12,4,11,15,6,9,14,7,-26,17,6,10,19,7,7,19,8,-10,20,7,12,21,9,-21,21,8,-1,21,8,1,20,8,22,18,7,-34,17,7,29,13,4,36,8,2,88,5,1,105,4,1,76,3,1,53,3,1,51,3,1,27,2,1,21,3,1,21,3,1,25,3,2,35,3,1,50,4,1,72,5,2,100,6,1,138,6,3,199,8,2,245,10,3,319,12,5,411,14,6,523,17,9,661,20,12,827,27,12,929,30,13,977,31,18,1157,33,24,1346,23,-6,1066,14,-5,211,4,0,-41,-7,6,-220,-14,13,-471,-15,19,-732,-4,14,-656,0,6,-307,-2,1,-18,-1,0,-3,0,0,4,-1,1,-3,-1,0,-3,-1,1,-3,0,0,-3,-1,1,-3,-1,0,-3,-1,0,-3,0,1,-3,-1,0,-2] },
    { v: [-0.0095,-4.0907,0.2564,-4.1225,0.7037,-3.9975,3.2117,1.7118,-2.5079,2.9003,-3.2039,1.998],
      t: [26174,10508,0,-86,12,-597,-80,23,-168,-74,25,541,-71,40,830,-75,6,-167,-70,27,-1125,-68,51,-1225,-69,75,-1225,-68,96,-1225,-75,109,-1225,-88,98,585,-85,107,636,-91,99,1377,-108,67,241,-114,61,2,-118,59,-9,-119,61,7,-123,61,15,-128,58,101,-133,55,-137,-135,57,66,-136,57,-19,-136,57,-300,-132,69,-706,-130,89,-986,-127,114,-1018,-128,136,-1017,-125,85,-741,-122,-7,90,-122,12,89,-106,4,-1262,-90,3,-2424,-90,19,-2407,-89,42,-2565,-85,67,-2727,-86,50,-2048,-80,5,264,-73,2,-44,-66,0,-8,-38,0,-23,-26,0,4,-17,0,7,-9,0,-8,-2,0,-6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-16,-1,-13,-16,1,26,-6,0,17,-1,0,0,-1,0,0,-1,0,0,0,0,0,-1,0,0,0,0,0,0,0,0,-1,0,0,0,0,-1,0,0,0,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-3,123,1,3,-144,0,0,1,0,0,5,0,0,5,0,0,3,0,0,6,0,0,7,0,0,5,0,0,1,0,0,-13,0,0,2,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,2,0,0,1] },
    { v: [-3.5767,-2.8098,4.371,-0.589,-0.3284,3.1,-1.0687,2.8995],
      t: [26602,10389,0,101,-3,-119,95,20,876,94,23,896,91,26,757,93,33,832,99,40,773,107,44,537,115,41,59,119,63,-72,117,74,-128,120,78,-446,115,67,-806,109,76,-807,110,98,-819,109,121,-819,110,144,-819,82,133,-1154,54,116,-588,48,123,-238,27,125,726,-8,96,1013,4,44,1183,27,15,136,26,8,-263,41,2,-674,23,-2,-402,11,2,-41,5,0,-15,1,-1,57,0,1,28,-1,2,29,-1,2,13,-1,1,3,0,1,2,-1,1,3,-1,1,3,0,1,2,-1,1,3,-1,2,2,0,1,2,-1,1,2,0,0,3,0,1,2] },
    { v: [-2.7192,-6.5023,5.7091,-2.2893,6.4051,-1.387,6.2274,4.8067,-7.024,3.3962,-7.1812,1.9646],
      t: [25283,10936,0,-62,45,14,-64,59,-640,-71,71,-1056,-82,58,-961,-89,51,-997,-96,52,-1073,-101,58,-1049,-141,38,-665,-145,66,-220,-136,86,13,-140,84,302,-154,82,444,-172,75,212,-164,96,-94,-161,111,-283,-157,100,83,-143,66,1377,-138,75,1426,-134,90,1507,-139,29,753,-132,7,-199,-129,3,42,-122,0,-2,-116,-1,-6,-111,1,7,-105,0,-4,-99,-1,-6,-93,1,6,-88,-1,-6,-83,1,7,-77,-1,-6,-73,1,7,-66,-1,-5,-61,1,6,-55,0,-5,-50,0,5,-44,0,-4,-39,0,5,-33,0,-4,-35,-1,-2,-26,0,-3,-22,1,3,-16,0,6,-8,0,-4,-2,-1,-5,-1,1,13,0,0,3,-1,0,3,-1,0,4,-1,-1,3,-1,1,-9,-6,0,3,-7,0,-2,-1,0,2,-1,0,3,0,-1,3,-2,1,-11,-1,0,3,-1,0,3,0,0,3,-1,-1,2,-2,1,-12,-1,0,3,0,0,3,-1,0,3,-1,-1,3,-1,1,-11,-1,0,4,0,0,4,-1,-1,4,-1,1,-9,-1,0,5,0,0,-7,0,0,6,-1,0,2,0,-1,1,-1,0,1,-1,1,-11,0,0,1,-1,0,2,0,0,1,-1,0,1,0,0,1,-1,0,2,0,0,1,-1,-1,1,-1,0,1,-1,1,-12,0,0,1,-1,0,1,-1,0,1,0,0,1,-1,0,1,0,0,1,0,0,2,0,-1,6,-1,1,-9,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,-2,0,0,-3,0,2,-1,-1,4,-2,1,-10,-1,0,0,-1,0,0,-1,0,1,0,0,0,-1,0,1,-1,0,0,-1,0,1,-1,0,0,-1,0,0,-1,0,1,-1,0,0] },
    { v: [-3.5032,-3.6126,2.2164,-4.8011,2.9567,-4.6006,4.4003,0.731,-0.8155,6.0281,-3.6809,2.5811],
      t: [26274,11159,0,-7,39,282,5,21,370,7,11,422,11,6,539,10,2,541,15,-19,358,16,-24,285,30,-30,349,21,1,359,16,32,359,6,26,269,2,17,-65,2,22,-471,1,28,-831,-1,40,-1090,-2,55,-1302,-2,73,-1521,14,77,-1727,-7,66,-634,-12,53,204,-11,54,377,-15,51,489,-25,53,398,-34,54,137,-37,55,-307,-34,64,-784,-40,69,-607,-30,60,-327,-18,41,-413,-17,21,-420,-14,6,-259,-7,2,-121,-1,1,-30,0,0,-2,1,0,-6,0,0,-7,0,0,-6,0,1,-5,1,0,-6,0,0,-5,0,0,-5,0,0,-5,1,0,-8,0,0,-4] },
    { v: [-4.0232,-1.2742,0.6763,-4.9631,2.4179,-4.4765,2.8054,-4.1922,3.1536,3.9925,-2.5796,4.0574],
      t: [26972,10826,0,63,41,446,61,32,510,69,32,712,81,33,730,94,38,873,107,49,909,111,61,997,130,51,622,126,63,92,131,72,34,139,74,71,121,70,342,107,82,732,103,107,752,102,131,753,95,146,752,70,96,830,78,97,183,66,109,-373,70,63,282,74,22,1080,65,27,1060,49,32,1073,38,33,984,30,34,917,8,21,514,7,9,235,5,1,29,1,0,5,1,-1,7,0,1,-13,2,0,-1,0,0,-1,1,0,-1,0,0,-1,1,0,-1,1,0,-1,0,0,-1,1,0,-1,1,0,-1,0,0,-1,1,0,-1,0,0,-1] },
    { v: [-8.561,-0.3722,-9.0259,-4.6054,4.2255,-3.1948,7.0909,0.2522,7.5185,4.8646,7.2395,6.3995],
      t: [25483,11736,0,-17,56,-152,-36,46,-794,-31,31,-780,-27,25,-915,-21,12,-1004,-20,-1,-1078,-25,-4,-1067,-32,-38,-484,-16,-14,-217,-11,5,-12,0,20,258,10,30,372,11,3,143,5,1,-26,-1,0,-85,-2,0,7,-2,0,-14,-9,5,50,-25,5,-6,-37,6,-7,-40,7,7,-42,7,-6,-43,8,-6,-43,7,-6,-45,8,-5,-46,8,-4,-52,10,4,-56,6,-6,-58,7,16,-60,7,19,-61,9,-9,-62,9,6,-62,11,-5,-64,11,-5,-65,12,-2,-66,11,-3,-66,13,11,-67,11,8,-67,13,-9,-68,11,-1,-68,12,4,-69,12,-1,-68,15,-31,-70,13,-101,-70,16,-196,-71,22,-329,-71,32,-476,-66,13,199,-60,10,136,-48,7,104,-36,5,77,-18,3,48,-6,1,4,-1,0,0,0,0,-1,-1,0,0,0,0,0,-1,0,0,0,0,0,-1,0,-1,0,0,0,0,0,0,0,0,0,-1,0,0] },
    { v: [-1.2093,-4.0798,4.5239,-4.1447,8.4454,-0.9039,-5.9975,5.8298,-6.4252,1.2174],
      t: [26835,11640,0,8,34,390,28,21,592,31,17,674,38,15,781,45,13,843,38,12,912,38,13,1009,35,1,267,32,3,8,27,3,-4,30,6,-27,33,3,-17,33,3,7,36,5,17,37,3,8,36,4,7,32,4,-3,31,4,-6,45,4,-2,48,4,5,44,5,3,30,4,-8,20,2,-6,19,2,-13,13,1,5,12,3,2,9,0,7,5,0,2,3,-1,-2,2,1,-12,-1,0,1,-1,0,-1,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,-1,0,0,0,0] },
    { v: [-4.1516,-6.8216,5.0714,-0.0551,3.159,5.6926,0.1182,4.6038,-3.8034,1.363],
      t: [27668,11089,0,65,27,226,77,45,55,86,67,161,92,83,213,98,98,343,97,114,441,96,136,497,128,102,46,133,114,-466,133,137,-466,134,152,-466,170,89,-2477,173,79,-2191,147,57,-2364,125,4,-965,108,1,45,143,-16,-910,134,-15,-1072,119,-9,-983,94,-5,-699,80,-2,-716,68,0,-1036,46,3,-902,21,6,-787,0,8,-754,14,-13,-254,21,9,138,13,4,116,1,0,-4,0,0,-8,-1,0,-14,-1,0,-18,1,0,1,1,0,0,0,0,0,1,0,1,1,0,0,1,0,1,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1] },
    { v: [-7.7253,-1.9761,-8.1581,-5.9169,7.6424,0.8548,7.9502,4.3919,1.6268,4.1729],
      t: [25443,12291,0,-63,41,-257,-74,19,-704,-82,17,-780,-87,23,-917,-78,28,-994,-47,34,-1063,-28,37,-1070,-9,-7,-139,-4,7,143,1,1,-23,2,0,-6,2,0,-9,10,-3,78,8,1,-12,6,2,-72,2,-1,-4,2,0,-2,2,1,34,1,0,-11,1,0,0,0,0,3,0,0,-6,0,0,-5,0,0,-5,1,-1,-4,0,0,-4,0,0,2,-11,1,21,-27,0,-15,-21,0,6,-14,0,5,-7,0,5,-1,0,3,0,0,0,0,0,-1,1,0,-1,0,0,0,0,-1,1,0,1,-1,0,-1,2,1,0,1,0,0,0,0,1,-15,0,0,4,0,0,0,0,0,0,0,0,-1,0,0,-6,0,0,4,-1,0,1,0,0,2,1,0,0,1,0,3,0,0,0,0,0,0,0,0,0,-1,0,1,0,0,0,1,0,0] },
    { v: [6.1309,-6.3995,9.1717,-5.3107,7.5761,-0.5151,-2.534,5.6053,-8.2833,5.4062,-8.5911,1.8692,-8.3121,0.3343],
      t: [27066,12189,0,60,13,411,58,15,565,46,23,685,45,28,775,45,34,847,39,40,913,39,48,1008,15,11,261,2,0,-5,-1,1,-9,-1,0,-5,-1,0,4,-1,0,-1,0,0,1,0,0,1,0,-1,2,-5,0,-1,0,0,0,6,0,-1,4,1,-1,1,0,-1,0,0,-4,0,0,-4,0,0,-6,0,-1,-6,0,1,12,4,0,0,3,0,1,6,0,-3,1,0,1,-1,0,1,0,0,0,-1,0,0,0,0,0,-1,0,-1,0,0,0,-1,0,0,0,0,0,-1,0,0,0,0,0,-1,0,0] }
  ]
};

function martillo(svg) {
  const T = 12.6, FLOOR = 128, LX = 86, RX = 262;
  const HITS = [1, 2.3, 3.6], HIT_R = 6.4;
  const CAMARA = 4;      // cámara lenta: 1 s de verdad dura 4 s en pantalla
  make('path', { d: `M12 ${FLOOR}H348`, class: 'escena__piso' }, svg);
  make('path', { d: `M180 18V${FLOOR + 32}`, class: 'escena__divisor' }, svg);
  const scene = make('g', {}, svg);

  // Bloque de cobre: el área se conserva al aplastarlo.
  const AREA = 44 * 26;
  const ALTURAS = [26, 17, 11.5, 7.5];
  const body = make('rect', { rx: 1.5, class: 'escena__cobre' }, scene);
  const edge = make('rect', { rx: 1.5, class: 'escena__cobre-sombra' }, scene);
  const shine = make('rect', { rx: 1, class: 'escena__cobre-brillo' }, scene);
  function bloque(h) {
    const w = AREA / h;
    set(body, { x: LX - w / 2, y: FLOOR - h, width: w, height: h });
    set(edge, { x: LX - w / 2, y: FLOOR - h * .28, width: w, height: h * .28 });
    set(shine, { x: LX - w / 2 + w * .1, y: FLOOR - h + h * .2, width: w * .55, height: Math.max(1.2, h * .14) });
  }
  function altura(t) {
    let h = ALTURAS[0];
    HITS.forEach((hit, k) => { if (t >= hit) h = mix(ALTURAS[k], ALTURAS[k + 1], smooth((t - hit) / .12)); });
    return h;
  }

  // Trozo de azufre: un polígono irregular apoyado en el piso. Los pedazos de
  // AZUFRE salieron de este mismo trozo.
  const rand = random(7);
  const outline = Array.from({ length: 9 }, (_, i) => {
    const a = i / 9 * TAU - Math.PI / 2;
    const r = 18 * (.86 + rand() * .26);
    return [Math.cos(a) * r, Math.sin(a) * r * .82];
  });
  const SUELO = FLOOR - .5;  // borde de arriba de la línea del piso
  const cy = SUELO - Math.max(...outline.map(p => p[1]));
  const lumpTop = cy + Math.min(...outline.map(p => p[1]));
  const lump = make('path', { d: `M${outline.map(p => p.map(round).join(' ')).join('L')}Z`, transform: `translate(${RX} ${round(cy)})`, class: 'escena__azufre' }, scene);

  // Los pedazos, con sus poses guardadas (ver AZUFRE). Van antes que los
  // martillos: si algo se toca, el martillo queda encima.
  const pedazos = AZUFRE.pedazos.map(p => {
    const poses = [];
    for (let k = 0, x = 0, y = 0, g = 0; k < p.t.length; k += 3) {
      x += p.t[k]; y += p.t[k + 1]; g += p.t[k + 2];
      poses.push([x / 100, y / 100, g / 1e4]);
    }
    let d = '', radio = 0;
    for (let k = 0; k < p.v.length; k += 2) {
      d += `${k ? 'L' : 'M'}${p.v[k]} ${p.v[k + 1]}`;
      radio = Math.max(radio, Math.hypot(p.v[k], p.v[k + 1]));
    }
    const node = make('path', { d: `${d}Z`, class: 'escena__azufre', opacity: 0 }, scene);
    return { node, poses, radio };
  });
  // Pose de un pedazo tau segundos de verdad después del golpe.
  function poseEn(p, tau) {
    const f = Math.max(0, tau) / AZUFRE.cada;
    const ultima = p.poses.length - 1;
    const k = Math.min(Math.floor(f), ultima);
    const a = p.poses[k], b = p.poses[Math.min(k + 1, ultima)], u = Math.min(1, f - k);
    return [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
  }
  // Quietos a la vista: desde ahí, ningún pedazo se aparta más de 0.3 px de su
  // pose final (contando lo que se mueven sus orillas al girar).
  const QUIETOS = Math.max(...pedazos.map(p => {
    const fin = p.poses[p.poses.length - 1];
    let k = p.poses.length - 1;
    while (k > 0) {
      const [x, y, g] = p.poses[k - 1];
      if (Math.hypot(x - fin[0], y - fin[1]) + Math.abs(g - fin[2]) * p.radio > .3) break;
      k -= 1;
    }
    return k * AZUFRE.cada;
  }));
  const FIN_CAMARA = HIT_R + (QUIETOS + .05) * CAMARA;
  function romper(t) {
    const broken = t >= HIT_R;
    fade(lump, broken ? 0 : 1);
    pedazos.forEach(p => {
      fade(p.node, broken ? 1 : 0);
      if (!broken) return;
      const [x, y, g] = poseEn(p, (t - HIT_R) / CAMARA);
      p.node.setAttribute('transform', `translate(${round(x)} ${round(y)}) rotate(${round(g * 180 / Math.PI)})`);
    });
  }

  /* Martillos: se mueven como en la mano. El brazo gira desde el codo (un
     pivote invisible a la derecha) y la muñeca dobla el martillo un poco más.
     Al bajar, el codo baja primero y la muñeca se suelta al final, como un
     látigo; en el golpe el mango queda horizontal y la cara de la cabeza cae
     plana sobre la pieza. Ángulos en grados, 0 en el golpe. */
  const L = 50, A = 34, FACE = 15.2, CODO = 30, MUNECA = 40;
  // El martillo de carpintero, dibujado con el mango hacia la derecha y la
  // cabeza en (−L, 0): cara de golpe abajo y uña curva arriba, vuelta hacia el
  // mango, como la que saca clavos.
  const H = -L;
  const CABEZA = `M${H - 6.8} 13.6Q${H - 6.8} ${FACE} ${H - 5.2} ${FACE}H${H + 5.2}Q${H + 6.8} ${FACE} ${H + 6.8} 13.6` +
    `V10.8L${H + 4.6} 9.6V5.2L${H + 6} 4.2V-3.4L${H + 5} -5.4C${H + 4.6} -10.5 ${H + 6} -15.5 ${H + 9.5} -21.5` +
    `C${H + 3} -19.6 ${H - 3} -14.6 ${H - 4.6} -5.4L${H - 6} -3.4V4.2L${H - 4.6} 5.2V9.6L${H - 6.8} 10.8Z`;
  function hammer(x) {
    const arm = make('g', {}, scene);
    const hand = make('g', {}, arm);
    // Mango de madera, más grueso hacia la empuñadura.
    make('path', { d: `M${H + 5} -2.1L-8 -2.7Q2 -3.4 7 -3.9Q9.6 -3.9 9.6 0Q9.6 3.9 7 3.9Q2 3.4 -8 2.7L${H + 5} 2.1Z`, class: 'escena__mango' }, hand);
    make('path', { d: `M${H + 9} -0.6L-10 -0.9`, class: 'escena__mango-veta' }, hand);
    make('path', { d: CABEZA, class: 'escena__martillo' }, hand);
    make('path', { d: `M${H - 6.8} 13.6Q${H - 6.8} ${FACE} ${H - 5.2} ${FACE}H${H + 5.2}Q${H + 6.8} ${FACE} ${H + 6.8} 13.6V10.8H${H - 6.8}Z`, class: 'escena__martillo-cara' }, hand);
    make('path', { d: `M${H + 1.4} -6.5C${H + 1.4} -11.5 ${H + 3} -16 ${H + 6.6} -19.8`, class: 'escena__martillo-ranura' }, hand);
    make('rect', { x: H - 4.3, y: -2.6, width: 1.8, height: 9.5, rx: .9, class: 'escena__martillo-brillo' }, hand);
    const sparks = make('g', { opacity: 0 }, scene);
    // Rayitas de impacto que salen de los bordes de la cara, casi a ras.
    [-168, -150, -30, -12].forEach(a => {
      const r = a * Math.PI / 180;
      make('path', {
        d: `M${round(x + Math.cos(r) * 10)} ${round(Math.sin(r) * 3)}L${round(x + Math.cos(r) * 19)} ${round(Math.sin(r) * 10)}`,
        class: 'escena__chispa'
      }, sparks);
    });
    return { arm, hand, sparks, x };
  }
  const left = hammer(LX), right = hammer(RX);
  // [codo, muñeca]: arriba en reposo; baja acelerando y la muñeca se suelta al final.
  function golpe(t, hits) {
    for (const h of hits) {
      if (t >= h - .62 && t < h) {
        const p = (t - (h - .62)) / .62;
        return [CODO * (1 - p * p), MUNECA * (1 - p * p * p)];
      }
      if (t >= h && t < h + .6) {
        const q = smooth((t - h) / .6);
        return [CODO * q, MUNECA * q * q];
      }
    }
    return [CODO, MUNECA];
  }
  function chispa(t, hits) {
    return hits.reduce((a, h) => Math.max(a, t >= h && t < h + .3 ? 1 - (t - h) / .3 : 0), 0);
  }
  // El codo queda a la derecha de la pieza, a la altura que deja la cara justo encima.
  function pose(hammer, top, [codo, muneca]) {
    hammer.arm.setAttribute('transform', `translate(${round(hammer.x + L + A)} ${round(top - FACE)}) rotate(${round(codo)})`);
    hammer.hand.setAttribute('transform', `translate(${-A} 0) rotate(${round(muneca)})`);
  }

  const labels = [
    text(scene, LX, FLOOR + 16, 'cobre · metal', 'escena__etiqueta', { 'text-anchor': 'middle' }),
    text(scene, RX, FLOOR + 16, 'azufre · no metal', 'escena__etiqueta', { 'text-anchor': 'middle' })
  ];
  const results = [
    text(scene, LX, FLOOR + 30, 'se aplana: es maleable', 'escena__resultado', { 'text-anchor': 'middle', opacity: 0 }),
    text(scene, RX, FLOOR + 30, 'se rompe: es quebradizo', 'escena__resultado', { 'text-anchor': 'middle', opacity: 0 })
  ];
  // Aparece antes del martillazo al azufre y se va cuando los pedazos ya están quietos.
  const camara = text(scene, 188, 12, `cámara lenta ×${CAMARA}`, 'escena__etiqueta escena__etiqueta--chica', { opacity: 0 });

  let t = 0;
  function draw(time, final) {
    fade(scene, final ? 1 : time < .5 ? smooth(time / .5) : 1 - smooth((time - 11.2) / 1));
    const h = final ? ALTURAS[3] : altura(time);
    bloque(h);
    pose(left, FLOOR - h, final ? [CODO, MUNECA] : golpe(time, HITS));
    left.sparks.setAttribute('transform', `translate(0 ${round(FLOOR - h)})`);
    fade(left.sparks, final ? 0 : chispa(time, HITS));
    pose(right, lumpTop, final ? [CODO, MUNECA] : golpe(time, [HIT_R]));
    right.sparks.setAttribute('transform', `translate(0 ${round(lumpTop)})`);
    fade(right.sparks, final ? 0 : chispa(time, [HIT_R]));
    romper(final ? Infinity : time);      // con tiempo infinito sale la pose en reposo
    labels.forEach(label => fade(label, 1));
    fade(results[0], final ? 1 : (time - 4.3) / .5);
    fade(results[1], final ? 1 : (time - 7.4) / .5);
    fade(camara, final ? 0 : ventana(time, HIT_R - .9, FIN_CAMARA + .4, .3, .4));
  }

  return {
    update(dt) { t = (t + dt) % T; draw(t, false); },
    still() { draw(0, true); }
  };
}

/* ---------------- 3 · Circuito: ¿conduce la electricidad? ----------------
   Una pila, un foco y dos pinzas donde se pone la muestra: una barra de cobre
   o una de azufre, del mismo tamaño. Cada barra sube entre las pinzas
   abiertas, sin tocarlas; luego las pinzas se cierran hasta tocar sus puntas,
   sin encimarse, y sólo entonces se cierra el circuito.
   - El circuito está lleno de electrones desde el principio: en el cable, en
     el cobre y en la pila (ahí pasan por debajo de ella y no se ven).
   - Con el cobre, en cuanto las pinzas lo tocan, todos avanzan a la vez y al
     mismo ritmo, del − al + de la pila por fuera, y el foco enciende. Al
     abrirse las pinzas, todos se detienen donde estén.
   - La barra de cobre se lleva sus electrones y los trae de vuelta.
   - Con el azufre, las pinzas lo tocan, pero no avanza ninguno y el foco no
     enciende: el azufre no conduce.
   Rapidez: con 0.3 A (un foco de linterna) en un cable de cobre de 0.5 mm²,
   los electrones avanzan v = I / (n·e·A) = 0.044 mm/s, con n = 8.49 × 10²⁸
   electrones libres por m³ (uno por átomo). La pila del dibujo es una pila
   grande (tipo D: 61.5 mm de alto con su polo, aquí 34 px), así que 1 px es
   1.81 mm. En la escena van mil veces más rápido, 24.4 px/s (4.4 cm/s), y así
   lo dice el rótulo.
   Al leer, una lupa debajo muestra la barra por dentro. En el cobre, un plano
   de su red (cúbica centrada en las caras, plano 100): iones Cu⁺ a 0.256 nm y
   un electrón libre por ion, que avanzan junto con los del cable. En el
   azufre, anillos S₈ vistos desde arriba (S–S = 0.205 nm y S–S–S = 108°) con
   el par de electrones de cada enlace: no avanzan. La lupa aumenta unos 180
   millones de veces y va más lenta que la realidad. En la tele no va: con
   ella, el circuito quedaba a menos de la mitad de su tamaño. */
function circuito(svg) {
  const L = 60, R = 300, Y1 = 54, Y2 = 132, GAP1 = 146, GAP2 = 214;
  // Pinzas abiertas: de 142 a 148 y de 212 a 218. La barra (de 150 a 210) sube
  // entre ellas a 2 px de cada una; al cerrarse, cada pinza avanza esos 2 px.
  const PINZA1 = GAP1 - 4, PINZA2 = GAP2 - 2, PINZA_W = 6;
  const BX = GAP1 + 4, BW = GAP2 - GAP1 - 8, BY = Y2 - 9, BH = 18;
  const MUERDE = BX - (PINZA1 + PINZA_W);
  // Una barra entra subiendo 11 px mientras aparece y sale bajando 11 px
  // mientras se desvanece: así no pisa el letrero de abajo, que en la tele va
  // pegado al circuito, como siempre.
  const BAJA = 11;
  const LECTURA = { alto: 382, letrero: 374 }, TELE = { alto: 172, letrero: 162 };

  // Rapidez de los electrones: mil veces la de verdad (ver arriba).
  const DERIVA = .3 / (8.96e3 / 63.55e-3 * 6.022e23 * 1.602e-19 * .5e-6);   // m/s
  const MM_PX = 61.5 / 34;
  const V = 1000 * DERIVA * 1e3 / MM_PX;                                   // px/s

  // Recorrido de los electrones: del polo − de la pila, por fuera, al polo +,
  // y por dentro de la pila (debajo de ella) de vuelta al −. En el foco entran
  // por el contacto, suben por el alambre derecho, cruzan el filamento, bajan
  // por el izquierdo y salen por la rosca.
  const PATH = [[L, 108], [L, Y2], [R, Y2], [R, Y1], [180, Y1], [182.4, Y1 - 11], [184.2, Y1 - 26.6],
    [175.8, Y1 - 26.6], [177.6, Y1 - 11], [174.4, Y1 - 6.5], [171, Y1 - 6.5], [171, Y1], [L, Y1], [L, 74], [L, 108]];
  const lengths = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
  const VUELTA = lengths.reduce((a, b) => a + b, 0);
  function punto(s) {
    let rest = ((s % VUELTA) + VUELTA) % VUELTA;
    for (let i = 0; i < lengths.length; i += 1) {
      if (rest <= lengths[i]) {
        const p = rest / lengths[i];
        return [mix(PATH[i][0], PATH[i + 1][0], p), mix(PATH[i][1], PATH[i + 1][1], p)];
      }
      rest -= lengths[i];
    }
    return PATH[PATH.length - 1];
  }
  /* 48 electrones parejos en la vuelta, a unos 14 px. Con el cobre avanzan 8
     separaciones en cada vuelta de la escena: así el ciclo cierra sin brincos y
     el tiempo con el circuito cerrado sale de ahí (4.7 s). La barra va de
     BARRA a BARRA + BW en el recorrido. FASE los acomoda para que, al
     detenerse, los de la barra queden dentro de ella y los demás lejos de sus
     orillas: la barra se va con los suyos y ninguno queda en el aire entre la
     barra y una pinza. */
  const N = 48, D = VUELTA / N, PASOS = 8;
  const BARRA = (Y2 - 108) + (BX - L);
  const FASE = BARRA + (BW % D + D) / 2;

  // Tiempos (s). El cobre sube y las pinzas lo tocan; se abren, baja y sale.
  // Luego, lo mismo con el azufre.
  const APARECE = .3, LLEGA = .9, CIERRA = 1.1;
  const CERRADO = PASOS * D / V;
  const ABRE = CIERRA + CERRADO, SUELTA = ABRE + .15, SALE = SUELTA + .5;
  const SUBE_AZUFRE = SALE + .3, LLEGA_AZUFRE = SUBE_AZUFRE + .6, TOCA_AZUFRE = LLEGA_AZUFRE + .2;
  const ABRE_AZUFRE = TOCA_AZUFRE + 4.4, SUELTA_AZUFRE = ABRE_AZUFRE + .15, SALE_AZUFRE = SUELTA_AZUFRE + .5;
  const T = SALE_AZUFRE;

  const scene = make('g', {}, svg);
  const uid = Math.random().toString(36).slice(2, 7);
  const defs = make('defs', {}, svg);
  const halo = make('radialGradient', { id: `halo${uid}` }, defs);
  make('stop', { offset: 0, class: 'escena__halo-centro' }, halo);
  make('stop', { offset: 1, class: 'escena__halo-borde' }, halo);
  // Cables, con el hueco de la muestra abajo y la pila a la izquierda.
  // El cable de la izquierda llega a la rosca del foco y el de la derecha a su
  // contacto de abajo: así la corriente tiene que cruzar el filamento.
  make('path', { d: `M${L} 74V${Y1}H171V${Y1 - 6.5}H174.4M180 ${Y1}H${R}V${Y2}H${GAP2}M${GAP1} ${Y2}H${L}V108`, class: 'escena__cable' }, scene);
  // Foco incandescente sobre el cable de arriba: vidrio en forma de pera,
  // casquillo de rosca, dos alambres de soporte y el filamento en espiral.
  const bulb = make('g', { transform: `translate(180 ${Y1 - 19})` }, scene);
  const glow = make('circle', { cy: -10, r: 24, fill: `url(#halo${uid})`, opacity: 0 }, bulb);
  const rays = make('g', { opacity: 0 }, bulb);
  for (let i = 0; i < 9; i += 1) {
    const a = (-162 + i * 18) * Math.PI / 180;
    make('path', { d: `M${round(Math.cos(a) * 16.5)} ${round(-10 + Math.sin(a) * 16.5)}L${round(Math.cos(a) * 22.5)} ${round(-10 + Math.sin(a) * 22.5)}`, class: 'escena__rayo' }, rays);
  }
  const glass = make('path', { d: 'M-5 8C-5 3.5 -13 -2 -13 -10A13 13 0 0 1 13 -10C13 -2 5 3.5 5 8Z', class: 'escena__foco-vidrio' }, bulb);
  make('path', { d: 'M-2.4 8L-4.2 -7.6M2.4 8L4.2 -7.6', class: 'escena__foco-hilo' }, bulb);
  const filament = make('path', { d: 'M-4.2 -7.6q1.05 -2.6 2.1 0t2.1 0t2.1 0t2.1 0', class: 'escena__filamento' }, bulb);
  make('path', { d: 'M-8.6 -14.8A9.2 9.2 0 0 1 -3.4 -19.6', class: 'escena__foco-reflejo' }, bulb);
  make('rect', { x: -5.6, y: 8, width: 11.2, height: 9, rx: 1.4, class: 'escena__foco-rosca' }, bulb);
  make('path', { d: 'M-5.6 10.6L5.6 9.4M-5.6 13.2L5.6 12M-5.6 15.8L5.6 14.6', class: 'escena__foco-vuelta' }, bulb);
  make('path', { d: 'M-3 17h6l-1.2 2h-3.6Z', class: 'escena__foco-contacto' }, bulb);
  // Las dos muestras son barras del mismo tamaño: sólo cambia el material.
  const sample = make('g', {}, scene);
  const copper = make('g', {}, sample);
  make('rect', { x: BX, y: BY, width: BW, height: BH, rx: 1.5, class: 'escena__cobre' }, copper);
  make('rect', { x: BX, y: Y2 + 4, width: BW, height: 5, rx: 1.5, class: 'escena__cobre-sombra' }, copper);
  make('rect', { x: BX + 6, y: Y2 - 5.5, width: 34, height: 2.4, rx: 1, class: 'escena__cobre-brillo' }, copper);
  const sulfur = make('g', {}, sample);
  make('rect', { x: BX, y: BY, width: BW, height: BH, rx: 1.5, class: 'escena__azufre' }, sulfur);
  const pinzas = [PINZA1, PINZA2].map(x => make('rect', { x, y: Y2 - 5, width: PINZA_W, height: 10, rx: 1.2, class: 'escena__pinza' }, scene));

  /* ---------- La lupa: la barra por dentro (sólo al leer) ----------
     Escala: dos iones vecinos del cobre están a 0.2556 nm; aquí, a 26 px. Con
     esa misma escala se dibuja el azufre. */
  const lupa = make('g', {}, scene);
  const LUPA = { x: 180, y: 266, r: 90, rv: 7 };   // rv: radio de lo que se ve en la barra
  const A = 26, NM_PX = .2556 / A;
  const ION = 7.5, CELDAS = 8;                     // la red se repite cada 8 iones (208 px)
  const V_LUPA = 7;                                // px/s, sólo con el circuito cerrado
  const clip = make('clipPath', { id: `lupa${uid}` }, defs);
  make('circle', { cx: LUPA.x, cy: LUPA.y, r: LUPA.r - .75 }, clip);
  const guias = make('path', { class: 'escena__lupa-guia' }, lupa);
  const marca = make('circle', { cx: 180, r: LUPA.rv, class: 'escena__lupa-marca' }, lupa);
  const dentro = make('g', { 'clip-path': `url(#lupa${uid})` }, lupa);
  const fondoCobre = make('circle', { cx: LUPA.x, cy: LUPA.y, r: LUPA.r, class: 'escena__lupa-fondo--cobre' }, dentro);
  const fondoAzufre = make('circle', { cx: LUPA.x, cy: LUPA.y, r: LUPA.r, class: 'escena__lupa-fondo--azufre' }, dentro);

  // Cobre: iones fijos en la red y un electrón libre por ion. Cada electrón va
  // por el pasillo entre dos filas de iones (ahí cabe sin tocarlos) y en su
  // pasillo se reparte con un poco de azar, para que no formen otra red.
  const cobreLupa = make('g', {}, dentro);
  for (let i = -CELDAS / 2; i < CELDAS / 2; i += 1) {
    for (let j = -CELDAS / 2; j < CELDAS / 2; j += 1) {
      const x = i * A, y = j * A;
      if (Math.hypot(x, y) > LUPA.r + ION) continue;
      make('circle', { cx: LUPA.x + x, cy: LUPA.y + y, r: ION, class: 'escena__nucleo-ion es-cation' }, cobreLupa);
      text(cobreLupa, LUPA.x + x, LUPA.y + y + 3.5, '+', 'escena__ion-signo', { 'text-anchor': 'middle' });
    }
  }
  const randE = random(31);
  const libres = [];
  for (let i = -CELDAS / 2; i < CELDAS / 2; i += 1) {
    for (let j = -CELDAS / 2; j < CELDAS / 2; j += 1) {
      const r = randE;
      libres.push({
        celda: `${i} ${j}`,
        bx: (i + .5 + (r() - .5) * .54) * A, by: (j + .5) * A,
        ax: [2.4 + r() * .6, 1 + r() * .4], ay: [1.4 + r() * .2, .6 + r() * .2],
        w: [1.3 + r() * 1.8, 1.3 + r() * 1.8, 1.3 + r() * 1.8, 1.3 + r() * 1.8],
        p: [r() * TAU, r() * TAU, r() * TAU, r() * TAU]
      });
    }
  }
  libres.forEach(e => { e.node = make('circle', { r: 2.4, class: 'escena__electron' }, cobreLupa); });
  const marcado = libres.find(e => e.celda === '-2 0');
  const aro = make('circle', { r: 5.2, class: 'escena__electron-aro' }, cobreLupa);
  const PERIODO = CELDAS * A;
  // Su lugar en la red, más un temblor hecho con senos, más el avance, que es
  // el mismo para todos y sólo crece mientras el circuito está cerrado.
  function libreEn(e, time) {
    const ox = e.ax[0] * Math.sin(e.w[0] * time + e.p[0]) + e.ax[1] * Math.sin(e.w[1] * time + e.p[1]);
    const oy = e.ay[0] * Math.sin(e.w[2] * time + e.p[2]) + e.ay[1] * Math.sin(e.w[3] * time + e.p[3]);
    let x = e.bx + ox + V_LUPA * clamp(time - CIERRA, 0, CERRADO);
    x = ((x + PERIODO / 2) % PERIODO + PERIODO) % PERIODO - PERIODO / 2;
    return [x, e.by + oy];
  }

  // Azufre: anillos S₈ en corona vistos desde arriba. Con S–S = 0.205 nm y
  // S–S–S = 108°, los átomos quedan en un octágono de 0.2346 nm de radio,
  // cuatro un poco arriba y cuatro un poco abajo (los de atrás, más chicos).
  const azufreLupa = make('g', {}, dentro);
  const ANILLO = .2346 / NM_PX, ATOMO = 5.5, ATOMO_ATRAS = 4.9;
  const SEPARACION = .80 / NM_PX;                  // entre centros de moléculas vecinas
  const randS = random(57);
  const MOLECULAS = [[0, 0], ...Array.from({ length: 6 }, (_, k) => [Math.cos(k * TAU / 6) * SEPARACION, Math.sin(k * TAU / 6) * SEPARACION])]
    .map(([x, y], k) => ({ x, y, giro: k === 0 ? 0 : (k % 2 ? 22.5 : 11) + randS() * 4, fase: [randS() * TAU, randS() * TAU, randS() * TAU] }));
  const atomos = Array.from({ length: 8 }, (_, k) => [Math.cos(k * TAU / 8) * ANILLO, Math.sin(k * TAU / 8) * ANILLO]);
  MOLECULAS.forEach(m => {
    m.g = make('g', {}, azufreLupa);
    atomos.forEach(([x, y], k) => { if (k % 2) make('circle', { cx: round(x), cy: round(y), r: ATOMO_ATRAS, class: 'escena__lupa-s escena__lupa-s--atras' }, m.g); });
    atomos.forEach(([x, y], k) => {
      const [x2, y2] = atomos[(k + 1) % 8];
      make('path', { d: `M${round(x)} ${round(y)}L${round(x2)} ${round(y2)}`, class: 'escena__lupa-enlace' }, m.g);
    });
    atomos.forEach(([x, y], k) => { if (!(k % 2)) make('circle', { cx: round(x), cy: round(y), r: ATOMO, class: 'escena__lupa-s' }, m.g); });
    // El par de electrones de cada enlace, a los lados de la línea del enlace.
    atomos.forEach(([x, y], k) => {
      const [x2, y2] = atomos[(k + 1) % 8];
      const mx = (x + x2) / 2, my = (y + y2) / 2, largo = Math.hypot(x2 - x, y2 - y);
      const nx = -(y2 - y) / largo, ny = (x2 - x) / largo;
      [-1, 1].forEach(s => make('circle', { cx: round(mx + s * 2.3 * nx), cy: round(my + s * 2.3 * ny), r: 1.5, class: 'escena__lupa-par' }, m.g));
    });
  });
  // Temblor de cada molécula: se mueve 0.5 px y gira 2° de un lado a otro, sin irse.
  const moleculaEn = (m, time) => ({
    x: m.x + .5 * Math.sin(1.7 * time + m.fase[0]),
    y: m.y + .5 * Math.sin(1.3 * time + m.fase[1]),
    giro: m.giro + 2 * Math.sin(1.1 * time + m.fase[2])
  });
  make('circle', { cx: LUPA.x, cy: LUPA.y, r: LUPA.r, class: 'escena__zoom-borde' }, lupa);
  const rotuloCobre = text(lupa, LUPA.x - LUPA.r - 10, LUPA.y + 4, 'cobre', 'escena__etiqueta', { 'text-anchor': 'end' });
  const rotuloAzufre = text(lupa, LUPA.x - LUPA.r - 10, LUPA.y + 4, 'azufre', 'escena__etiqueta', { 'text-anchor': 'end' });
  // En la barra avanzan a la derecha, como en el cable de abajo.
  const avanzan = text(lupa, LUPA.x + LUPA.r + 10, LUPA.y + 4, 'avanzan →', 'escena__etiqueta');
  // Las líneas que unen lo que se ve en la barra con la lupa.
  function lineasLupa(cy) {
    const d = Math.hypot(LUPA.x - 180, LUPA.y - cy);
    const angulo = Math.asin((LUPA.r - LUPA.rv) / d);
    const dir = Math.atan2(LUPA.y - cy, LUPA.x - 180);
    const una = s => {
      const a = dir + s * (Math.PI / 2 + angulo);
      return `M${round(180 + LUPA.rv * Math.cos(a))} ${round(cy + LUPA.rv * Math.sin(a))}` +
        `L${round(LUPA.x + LUPA.r * Math.cos(a))} ${round(LUPA.y + LUPA.r * Math.sin(a))}`;
    };
    return una(1) + una(-1);
  }

  // Electrones del circuito, encima del cable, de las pinzas y del foco y
  // debajo de la pila.
  const electrones = make('g', {}, scene);
  const puntos = Array.from({ length: N }, () => make('circle', { r: 2.3, class: 'escena__electron' }, electrones));
  // Pila: el polo positivo arriba.
  make('rect', { x: L - 11, y: 78, width: 22, height: 30, rx: 2.5, class: 'escena__pila' }, scene);
  make('rect', { x: L - 5, y: 74, width: 10, height: 4, rx: 1, class: 'escena__pila-polo' }, scene);
  text(scene, L + 18, 86, '+', 'escena__etiqueta', { 'text-anchor': 'middle' });
  text(scene, L + 18, 107, '−', 'escena__etiqueta', { 'text-anchor': 'middle' });
  const rapida = text(scene, 180, 96, 'cámara rápida ×1000', 'escena__etiqueta escena__etiqueta--chica', { 'text-anchor': 'middle', opacity: 0 });
  const letreros = {
    abierto: text(scene, 180, LECTURA.letrero, 'circuito abierto: el foco no enciende', 'escena__resultado escena__resultado--apagado', { 'text-anchor': 'middle' }),
    cobre: text(scene, 180, LECTURA.letrero, 'cobre · metal: conduce, el foco enciende', 'escena__resultado', { 'text-anchor': 'middle', opacity: 0 }),
    azufre: text(scene, 180, LECTURA.letrero, 'azufre · no metal: no conduce, el foco no enciende', 'escena__resultado escena__resultado--apagado', { 'text-anchor': 'middle', opacity: 0 })
  };

  // Al leer, la lupa va debajo; en la tele, sólo el circuito.
  function acomodar() {
    const tele = document.documentElement.hasAttribute('data-proyeccion');
    const forma = tele ? TELE : LECTURA;
    svg.setAttribute('viewBox', `0 0 360 ${forma.alto}`);
    lupa.setAttribute('display', tele ? 'none' : 'inline');
    Object.values(letreros).forEach(node => node.setAttribute('y', forma.letrero));
    // Que la proyección vuelva a medir la pantalla con la nueva forma.
    svg.dispatchEvent(new CustomEvent('tercial:cambia', { bubbles: true }));
  }
  acomodar();
  new MutationObserver(acomodar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-proyeccion'] });

  // Cada barra: cuánto se ve y cuánto baja.
  function muestra(time) {
    const u = (a, b) => smooth(span(time, a, b));
    if (time < SUELTA) { const k = u(APARECE, LLEGA); return { cobre: k, azufre: 0, dy: BAJA * (1 - k) }; }
    if (time < SUBE_AZUFRE) { const k = u(SUELTA, SALE); return { cobre: 1 - k, azufre: 0, dy: BAJA * k }; }
    if (time < SUELTA_AZUFRE) { const k = u(SUBE_AZUFRE, LLEGA_AZUFRE); return { cobre: 0, azufre: k, dy: BAJA * (1 - k) }; }
    const k = u(SUELTA_AZUFRE, SALE_AZUFRE);
    return { cobre: 0, azufre: 1 - k, dy: BAJA * k };
  }
  // Las pinzas: 0 abiertas, 1 cerradas (tocando la barra). Sólo se mueven con la barra quieta.
  function cierre(time) {
    if (time < ABRE) return smooth(span(time, LLEGA, CIERRA));
    if (time < LLEGA_AZUFRE) return 1 - smooth(span(time, ABRE, SUELTA));
    if (time < ABRE_AZUFRE) return smooth(span(time, LLEGA_AZUFRE, TOCA_AZUFRE));
    return 1 - smooth(span(time, ABRE_AZUFRE, SUELTA_AZUFRE));
  }
  // El foco enciende al cerrarse el circuito con el cobre (el filamento tarda
  // unas centésimas en calentarse) y se apaga al abrirse (tarda un poco más).
  function foco(time) {
    if (time < CIERRA) return 0;
    if (time < ABRE) return smooth((time - CIERRA) / .08);
    return 1 - smooth((time - ABRE) / .15);
  }
  // Letrero de abajo: el que se va se desvanece primero y luego aparece el nuevo.
  const CAMBIOS = [[0, 'abierto'], [CIERRA, 'cobre'], [ABRE, 'abierto'], [TOCA_AZUFRE, 'azufre'], [ABRE_AZUFRE, 'abierto']];
  function letrero(nombre, time) {
    let k = 0;
    CAMBIOS.forEach(([desde], i) => { if (time >= desde) k = i; });
    const [desde, actual] = CAMBIOS[k];
    if (nombre === actual) return k === 0 ? 1 : smooth((time - desde - .12) / .18);
    if (k > 0 && nombre === CAMBIOS[k - 1][1]) return 1 - smooth((time - desde) / .12);
    return 0;
  }

  let t = 0;
  function draw(time, final) {
    const m = final ? { cobre: 1, azufre: 0, dy: 0 } : muestra(time);
    fade(copper, m.cobre);
    fade(sulfur, m.azufre);
    sample.setAttribute('transform', `translate(0 ${round(m.dy)})`);
    const c = (final ? 1 : cierre(time)) * MUERDE;
    pinzas[0].setAttribute('transform', `translate(${round(c)} 0)`);
    pinzas[1].setAttribute('transform', `translate(${round(-c)} 0)`);
    const on = final ? 1 : foco(time);
    fade(glow, on * .9);
    fade(rays, on);
    filament.classList.toggle('es-encendido', on > .5);
    glass.classList.toggle('es-encendido', on > .5);

    // Todos avanzan lo mismo; los que están en la barra se mueven con ella.
    const s0 = FASE + V * clamp(time - CIERRA, 0, CERRADO);
    puntos.forEach((dot, i) => {
      const s = (s0 + i * D) % VUELTA;
      const [x, y] = punto(s);
      const enBarra = s >= BARRA && s <= BARRA + BW;
      set(dot, { cx: x, cy: enBarra ? y + m.dy : y });
      fade(dot, enBarra ? m.cobre : 1);
    });
    fade(rapida, final ? 0 : ventana(time, CIERRA, ABRE + .4, .3, .4));
    Object.entries(letreros).forEach(([nombre, node]) => fade(node, final ? +(nombre === 'cobre') : letrero(nombre, time)));

    // La lupa.
    const cy = Y2 + m.dy;
    const visto = Math.max(m.cobre, m.azufre);
    marca.setAttribute('cy', round(cy));
    guias.setAttribute('d', lineasLupa(cy));
    fade(marca, visto);
    fade(guias, visto);
    fade(fondoCobre, m.cobre);
    fade(cobreLupa, m.cobre);
    fade(fondoAzufre, m.azufre);
    fade(azufreLupa, m.azufre);
    fade(rotuloCobre, m.cobre);
    fade(rotuloAzufre, m.azufre);
    fade(avanzan, final ? 1 : ventana(time, CIERRA, ABRE + .2, .2, .2));
    const lupaT = final ? CIERRA : time;
    if (m.cobre > 0) {
      libres.forEach(e => {
        const [x, y] = libreEn(e, lupaT);
        set(e.node, { cx: LUPA.x + x, cy: LUPA.y + y });
      });
      const [x, y] = libreEn(marcado, lupaT);
      set(aro, { cx: LUPA.x + x, cy: LUPA.y + y });
    }
    if (m.azufre > 0) {
      MOLECULAS.forEach(mol => {
        const p = moleculaEn(mol, lupaT);
        mol.g.setAttribute('transform', `translate(${round(LUPA.x + p.x)} ${round(LUPA.y + p.y)}) rotate(${round(p.giro)})`);
      });
    }
  }

  return {
    update(dt) {
      t = (t + dt) % T;
      draw(t, false);
    },
    still() { draw(0, true); }
  };
}

/* ---------------- Tabla por bloques (regla de las diagonales) ----------------
   Aquí cada elemento se acomoda según su último subnivel, calculado con la
   regla de las diagonales: el bloque f queda de 14 columnas (del La al Yb y
   del Ac al No) y el Lu y el Lr van en el grupo 3. Así la forma de la tabla
   sale tal cual del orden de llenado. */
const ORDEN = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAPACIDAD = { s: 2, p: 6, d: 10, f: 14 };
const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = n => String(n).split('').map(d => SUPER[Number(d)]).join('');
const GASES_NOBLES = [[86, 'Rn'], [54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']];
// Elementos cuya configuración real no sigue la regla de las diagonales.
const EXCEPCIONES = new Set([24, 29, 41, 42, 44, 45, 46, 47, 57, 58, 64, 78, 79, 89, 90, 91, 92, 93, 96, 103]);

function llenar(z) {
  let rest = z;
  const terms = [];
  for (const sub of ORDEN) {
    if (rest <= 0) break;
    const n = Math.min(CAPACIDAD[sub[1]], rest);
    terms.push({ sub, n });
    rest -= n;
  }
  return terms;
}

export function lugar(z) {
  const terms = llenar(z);
  const last = terms[terms.length - 1];
  const tipo = last.sub[1];
  const periodo = Math.max(...terms.map(term => Number(term.sub[0])));
  let columna = null;
  if (z === 2) columna = 18;
  else if (tipo === 's') columna = last.n;
  else if (tipo === 'p') columna = 12 + last.n;
  else if (tipo === 'd') columna = 2 + last.n;
  const gas = GASES_NOBLES.find(g => g[0] < z);
  const corto = gas ? terms.slice(llenar(gas[0]).length) : terms;
  const abreviada = (gas ? `[${gas[1]}] ` : '') + corto.map(term => term.sub + sup(term.n)).join(' ');
  return { z, terms, last, tipo, periodo, columna, f: tipo === 'f' ? last.n : 0, abreviada };
}

const TOP_B = 30, GAP_B = 16;
function posicionBloque(info) {
  if (info.tipo === 'f') return { x: LEFT + (1 + info.f) * P, y: TOP_B + (info.periodo === 6 ? 7 : 8) * P + GAP_B };
  return { x: LEFT + (info.columna - 1) * P, y: TOP_B + (info.periodo - 1) * P };
}

function tablaBloques(parent) {
  const ejes = make('g', {}, parent);
  for (let periodo = 1; periodo <= 7; periodo += 1) {
    text(ejes, LEFT - 6, TOP_B + (periodo - 1) * P + CELL / 2 + 2.2, String(periodo), 'escena__tabla-periodo', { 'text-anchor': 'middle' });
  }
  // El bloque f se inserta entre los grupos 2 y 3: una línea punteada lo indica.
  const x = LEFT + 2 * P - (P - CELL) / 2;
  make('path', { d: `M${round(x)} ${TOP_B + 5 * P}V${TOP_B + 7 * P + GAP_B}`, class: 'escena__insercion' }, ejes);
  const cells = new Map();
  ELEMENTOS.forEach(element => {
    const info = lugar(element.numero);
    const { x: cx, y: cy } = posicionBloque(info);
    const g = make('g', { transform: `translate(${cx} ${cy})` }, parent);
    const base = make('rect', { width: CELL, height: CELL, rx: 2, class: 'escena__celda' }, g);
    const fill = make('rect', { width: CELL, height: CELL, rx: 2, class: `escena__celda-relleno escena__celda-relleno--${info.tipo}`, opacity: 0 }, g);
    const label = text(g, CELL / 2, CELL / 2 + 2.9, element.simbolo, 'escena__celda-simbolo', { 'text-anchor': 'middle' });
    cells.set(element.numero, { element, info, g, base, fill, label, x: cx, y: cy });
  });
  return cells;
}

// Corchete con su letrero sobre un bloque: de la columna a a la b.
function corchete(parent, x1, x2, y, label) {
  const g = make('g', { opacity: 0 }, parent);
  make('path', { d: `M${round(x1)} ${y + 3}V${y}H${round(x2)}V${y + 3}`, class: 'escena__corchete' }, g);
  text(g, round((x1 + x2) / 2), y - 3, label, 'escena__leyenda', { 'text-anchor': 'middle' });
  return g;
}

/* ---------------- 4 · Bloques: la tabla se arma electrón por electrón ----------------
   Los elementos aparecen en orden de número atómico; cada uno en el bloque de
   su último subnivel. Arriba se ve qué subnivel se está llenando. Al final,
   cada bloque muestra cuántas columnas tiene: 2, 6, 10 y 14, lo mismo que caben
   en s, p, d y f. */
function bloques(svg) {
  const T = 32, POR = .11, PAUSA = .35;
  const board = make('g', {}, svg);
  const cells = tablaBloques(board);
  let time0 = .6, previous = null;
  for (let z = 1; z <= ELEMENTOS.length; z += 1) {
    const cell = cells.get(z);
    if (cell.info.last.sub !== previous) { time0 += PAUSA; previous = cell.info.last.sub; }
    cell.start = time0;
    time0 += POR;
  }
  const FIN = time0;
  cells.forEach(cell => { fade(cell.g, 0); });

  // Lo que se está llenando, en el hueco de arriba.
  const panel = make('g', {}, board);
  const subLabel = text(panel, 62, TOP_B + 24, '', 'escena__subnivel-grande');
  const zLabel = text(panel, 62, TOP_B + 40, '', 'escena__nota-tabla');
  const resumen = text(panel, 62, TOP_B + 14, 'Cada bloque tiene tantas columnas', 'escena__leyenda', { opacity: 0 });
  const resumen2 = text(panel, 62, TOP_B + 25, 'como electrones caben en su subnivel.', 'escena__leyenda', { opacity: 0 });

  const col = c => LEFT + (c - 1) * P;
  const brackets = [
    [corchete(board, col(1), col(2) + CELL, TOP_B - 9, 's · 2 columnas'), FIN + .2],
    [corchete(board, col(13), col(18) + CELL, TOP_B - 9, 'p · 6 columnas'), FIN + 1],
    [corchete(board, col(3), col(12) + CELL, TOP_B + 3 * P - 7, 'd · 10 columnas'), FIN + 1.8],
    [corchete(board, col(3), col(16) + CELL, TOP_B + 7 * P + GAP_B - 7, 'f · 14 columnas'), FIN + 2.6]
  ];
  const he = cells.get(2);
  const ring = make('rect', { x: he.x - 2, y: he.y - 2, width: CELL + 4, height: CELL + 4, rx: 3, class: 'escena__celda-aro', opacity: 0 }, board);
  const heNote = text(panel, 62, TOP_B + 39, 'He · 1s²: bloque s, pero va con los gases nobles', 'escena__nota-tabla escena__nota-tabla--acento', { opacity: 0 });

  let t = 0, shown = 0;
  function draw(time, final) {
    fade(board, final ? 1 : time < .6 ? smooth(time / .6) : 1 - smooth((time - (T - 1.5)) / 1.5));
    let current = null;
    cells.forEach(cell => {
      const a = final ? 1 : smooth((time - cell.start) / .25);
      fade(cell.g, a);
      fade(cell.fill, a);
      if (!final && time >= cell.start) current = cell;
    });
    const building = !final && time < FIN + .2;
    if (current && building && shown !== current.element.numero) {
      shown = current.element.numero;
      subLabel.textContent = current.info.last.sub;
      zLabel.textContent = `Z = ${current.element.numero} · ${current.element.simbolo} · se llena el subnivel ${current.info.last.sub}`;
    }
    fade(subLabel, building && current ? 1 : 0);
    fade(zLabel, building && current ? 1 : 0);
    brackets.forEach(([g, at]) => fade(g, final ? 1 : (time - at) / .5));
    const fin = final ? 1 : (time - (FIN + 3.2)) / .6;
    fade(resumen, fin);
    fade(resumen2, fin);
    const nota = final ? 0 : ventana(time, FIN + 4.6, FIN + 8.6);
    fade(ring, nota);
    fade(heNote, nota);
  }

  return {
    update(dt) { t = (t + dt) % T; draw(t, false); },
    still() { draw(T, true); }
  };
}

/* ---------------- 5 · Ubicar: dónde va cualquier elemento ----------------
   Se elige un elemento con el buscador y se enciende su casilla: su bloque
   queda resaltado y arriba aparecen su configuración, su último subnivel, el
   bloque, el periodo y la columna. */
function ubicar(svg) {
  const root = svg.closest('[data-ubicar]');
  const live = root.querySelector('[data-ubicar-live]');
  const board = make('g', {}, svg);
  const cells = tablaBloques(board);
  const ring = make('rect', { width: CELL + 4, height: CELL + 4, rx: 3, class: 'escena__celda-aro' }, board);
  const panel = make('g', {}, board);
  const name = text(panel, 62, TOP_B + 14, '', 'escena__ubicar-nombre');
  const config = text(panel, 62, TOP_B + 31, '', 'escena__ubicar-config');
  const facts = text(panel, 62, TOP_B + 45, '', 'escena__nota-tabla');
  const note = text(panel, 62, TOP_B + 57, '', 'escena__nota-tabla escena__nota-tabla--acento');
  const picker = elementPicker(root, 26, z => show(z, true));
  let pulse = 1;

  function show(z, animate) {
    const cell = cells.get(z);
    const { info, element } = cell;
    cells.forEach(other => {
      fade(other.g, 1);
      fade(other.fill, other.info.tipo === info.tipo ? .95 : .3);
    });
    set(ring, { x: cell.x - 2, y: cell.y - 2 });
    name.textContent = `${element.numero} · ${element.simbolo} · ${element.nombre}`;
    config.textContent = `${info.abreviada}`;
    const columna = info.columna ? `columna ${info.columna}` : 'fila del bloque f';
    facts.textContent = `último subnivel ${info.last.sub}${sup(info.last.n)} · bloque ${info.tipo} · periodo ${info.periodo} · ${columna}`;
    // Un solo renglón: debajo empiezan las casillas del periodo 4.
    note.textContent = z === 2 ? 'Bloque s, pero va con los gases nobles.'
      : EXCEPCIONES.has(z) ? 'Ojo: excepción; su configuración real es otra.' : '';
    if (live) live.textContent = `${element.nombre}: ${info.abreviada}. Último subnivel ${info.last.sub}${sup(info.last.n)}, bloque ${info.tipo}, periodo ${info.periodo}, ${columna}. ${note.textContent}`.trim();
    pulse = animate && !reducedMotion.matches ? 0 : 1;
    ring.setAttribute('opacity', pulse);
  }

  show(picker.value, false);
  return {
    update(dt) {
      if (pulse >= 1) return;
      pulse = Math.min(1, pulse + dt / .45);
      ring.setAttribute('opacity', round(smooth(pulse)));
      const grow = 1 + (1 - smooth(pulse)) * .5;
      ring.setAttribute('stroke-width', round(1.6 * grow));
    },
    still() { pulse = 1; ring.setAttribute('opacity', 1); }
  };
}

/* ---------------- 6 · Tendencias periódicas ----------------
   La tabla muestra hacia dónde aumenta cada propiedad: un degradado
   terracota sobre los elementos representativos, flechas de «aumenta» y el
   extremo señalado. No son valores medidos, es la tendencia general; los
   metales de transición, el hidrógeno y, donde no aplica, los gases nobles
   quedan en gris. */
const COLUMNAS_A = { 1: 0, 2: 1, 13: 2, 14: 3, 15: 4, 16: 5, 17: 6, 18: 7 };
export const PROPIEDADES = {
  electronegatividad: {
    nombre: 'Electronegatividad', sentido: 'arriba', sinNobles: true, extremos: ['F'],
    definicion: 'Qué tanto atrae un átomo los electrones de un enlace.',
    aumenta: 'hacia arriba y hacia la derecha',
    nota: 'El flúor es el más electronegativo: 3.98 en la escala de Pauling; el cesio, de los que menos (0.79). Los gases nobles casi no forman enlaces y no se toman en cuenta.'
  },
  ionizacion: {
    nombre: 'Energía de ionización', sentido: 'arriba', extremos: ['He'],
    definicion: 'La energía necesaria para arrancarle a un átomo su electrón más externo.',
    aumenta: 'hacia arriba y hacia la derecha',
    nota: 'El helio es el que más energía necesita y el cesio, el que menos: su último electrón está lejos del núcleo.'
  },
  afinidad: {
    nombre: 'Afinidad electrónica', sentido: 'arriba', sinNobles: true, extremos: ['Cl'],
    definicion: 'La energía que se libera cuando un átomo neutro gana un electrón y forma un ion negativo.',
    aumenta: 'en general, hacia arriba y hacia la derecha',
    nota: 'Es la tendencia con más excepciones: el cloro libera más energía que el flúor. Los gases nobles no ganan electrones y no se toman en cuenta.'
  },
  metalico: {
    nombre: 'Carácter metálico', sentido: 'abajo', extremos: ['Cs'],
    definicion: 'Qué tan fácil pierde electrones un átomo: mientras más fácil, más metálico.',
    aumenta: 'hacia abajo y hacia la izquierda',
    nota: 'El carácter no metálico va al revés: el flúor es el más no metálico. Debajo del cesio está el francio, pero es radiactivo y casi no se ha estudiado.'
  },
  radio: {
    nombre: 'Radio atómico', sentido: 'abajo', extremos: ['Cs'], menor: 'He',
    definicion: 'La distancia del centro del núcleo al electrón más externo de un átomo neutro.',
    aumenta: 'hacia abajo y hacia la izquierda',
    nota: 'El helio es el más pequeño y el cesio, de los más grandes. Hacia abajo se agregan niveles; hacia la derecha el núcleo jala con más fuerza el mismo nivel.'
  }
};

function flecha(parent, d, head) {
  const g = make('g', { opacity: 0 }, parent);
  const line = make('path', { d, class: 'escena__tendencia-linea' }, g);
  const tip = make('path', { d: head, class: 'escena__tendencia-punta' }, g);
  return { g, line, tip };
}

function tendencias(svg) {
  const root = svg.closest('[data-tendencias]');
  const buttons = [...root.querySelectorAll('[data-tendencia]')];
  const panel = root.querySelector('[data-tendencia-texto]');
  const TOP_T = 32, RIGHT = LEFT + 18 * P - (P - CELL);
  const board = make('g', {}, svg);
  const cells = [...tabla(board, TOP_T).values()];
  cells.forEach(cell => {
    const col = COLUMNAS_A[cell.element.grupo];
    const fBlock = cell.element.familia === 'lantanido' || cell.element.familia === 'actinido';
    cell.rep = col !== undefined && !fBlock && cell.element.simbolo !== 'H';
    cell.col = col;
    cell.noble = cell.element.familia === 'gas-noble';
    cell.value = 0;
    cell.fill.setAttribute('class', 'escena__celda-relleno ' + (cell.rep ? 'escena__celda-relleno--calor' : 'escena__celda-relleno--neutra'));
    fade(cell.fill, cell.rep ? 0 : 1);
  });

  // Flechas: arriba, a lo largo de los grupos; a la derecha, a lo largo de los periodos.
  const yH = 20, xV = RIGHT + 12, yTop = TOP_T, yBottom = TOP_T + 7 * P - (P - CELL);
  const derecha = flecha(board, `M${LEFT} ${yH}H${round(RIGHT - 6)}`, `M${round(RIGHT)} ${yH}l-7 -3.6v7.2Z`);
  const izquierda = flecha(board, `M${round(RIGHT)} ${yH}H${LEFT + 6}`, `M${LEFT} ${yH}l7 -3.6v7.2Z`);
  const arriba = flecha(board, `M${xV} ${round(yBottom)}V${yTop + 6}`, `M${xV} ${yTop}l-3.6 7h7.2Z`);
  const abajo = flecha(board, `M${xV} ${yTop}V${round(yBottom - 6)}`, `M${xV} ${round(yBottom)}l-3.6 -7h7.2Z`);
  const textoH = text(board, 0, yH - 5, 'aumenta', 'escena__leyenda', { opacity: 0 });
  const textoV = text(board, 0, 0, 'aumenta', 'escena__leyenda', { opacity: 0, 'text-anchor': 'middle' });
  const rings = make('g', {}, board);

  let key = null, t = 0, animating = false;
  let target = new Map();

  function puntajes(prop) {
    const result = new Map();
    const included = cells.filter(cell => cell.rep && !(prop.sinNobles && cell.noble));
    const raw = cell => {
      const c = cell.col / 7, f = (cell.element.periodo - 1) / 6;
      return prop.sentido === 'arriba' ? .55 * c + .45 * (1 - f) : .55 * (1 - c) + .45 * f;
    };
    const values = included.map(raw);
    const min = Math.min(...values), max = Math.max(...values);
    included.forEach(cell => result.set(cell, .08 + .92 * (raw(cell) - min) / (max - min)));
    return result;
  }

  function texto(prop) {
    if (!panel) return;
    panel.innerHTML = `<h3 class="tendencias__nombre">${prop.nombre}</h3>` +
      `<p class="tendencias__definicion">${prop.definicion}</p>` +
      `<p class="tendencias__aumenta"><span>Aumenta</span> ${prop.aumenta}</p>` +
      `<p class="tendencias__nota">${prop.nota}</p>`;
  }

  function select(next, animate) {
    const prop = PROPIEDADES[next];
    if (!prop || next === key) return;
    key = next;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tendencia === key)));
    target = puntajes(prop);
    cells.forEach(cell => {
      if (!cell.rep) return;
      cell.from = cell.value;
      cell.to = target.has(cell) ? target.get(cell) : 0;
      cell.fill.setAttribute('class', 'escena__celda-relleno ' + (cell.noble && prop.sinNobles ? 'escena__celda-relleno--neutra' : 'escena__celda-relleno--calor'));
      // El degradado avanza en el sentido en que aumenta la propiedad.
      const along = prop.sentido === 'arriba' ? cell.col / 7 + (7 - cell.element.periodo) / 6 : (7 - cell.col) / 7 + (cell.element.periodo - 1) / 6;
      cell.delay = .3 * along;
    });
    rings.innerHTML = '';
    prop.extremos.forEach(symbol => {
      const cell = cells.find(c => c.element.simbolo === symbol);
      make('rect', { x: cell.x - 2, y: cell.y - 2, width: CELL + 4, height: CELL + 4, rx: 3, class: 'escena__celda-aro' }, rings);
    });
    texto(prop);
    t = 0;
    animating = animate && !reducedMotion.matches;
    if (!animating) draw(10);
  }

  function draw(time) {
    const up = PROPIEDADES[key].sentido === 'arriba';
    cells.forEach(cell => {
      if (!cell.rep) return;
      const a = smooth((time - cell.delay) / .55);
      cell.value = mix(cell.from, cell.to, a);
      const neutral = cell.noble && PROPIEDADES[key].sinNobles;
      fade(cell.fill, neutral ? 1 : cell.value);
    });
    const k = smooth(time / .7);
    [derecha, izquierda, arriba, abajo].forEach(arrow => fade(arrow.g, 0));
    const h = up ? derecha : izquierda, v = up ? arriba : abajo;
    fade(h.g, k);
    fade(v.g, k);
    fade(textoH, k);
    fade(textoV, k);
    set(textoH, { x: up ? RIGHT - 30 : LEFT + 2 });
    textoV.setAttribute('transform', `translate(${xV + 9} ${up ? yTop + 22 : yBottom - 22}) rotate(-90)`);
    fade(rings, smooth((time - .9) / .4));
  }

  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.tendencia, true)));
  select(buttons.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.tendencia || 'electronegatividad', false);

  return {
    update(dt) {
      if (!animating) return;
      t += dt;
      draw(t);
      if (t > 2.2) animating = false;
    },
    still() { animating = false; draw(10); }
  };
}

/* ---------------- 7 · Radios: por qué crece o se encoge el átomo ----------------
   Radios calculados (Clementi y colaboradores, 1967), en picómetros, a escala.
   Arriba, el periodo 3: cada átomo tiene un protón más que el anterior y sus
   electrones siguen en el nivel 3, así que el núcleo los jala más y el átomo se
   encoge. Abajo, el grupo IA: cada átomo agrega un nivel y crece. */
const RADIOS = { Li: 167, Na: 190, K: 243, Rb: 265, Cs: 298, Mg: 145, Al: 118, Si: 111, P: 98, S: 88, Cl: 79, Ar: 71 };
function radios(svg) {
  const T = 16, K = .085;
  const scene = make('g', {}, svg);
  const fila = (symbols, y, gap, from) => {
    const width = symbols.reduce((sum, s) => sum + 2 * K * RADIOS[s], 0) + gap * (symbols.length - 1);
    let x = (360 - width) / 2;
    return symbols.map((symbol, i) => {
      const r = K * RADIOS[symbol];
      const cx = x + r;
      x += 2 * r + gap;
      const g = make('g', { opacity: 0 }, scene);
      const body = make('g', { transform: `translate(${round(cx)} ${y})` }, g);
      make('circle', { r: round(r), class: 'escena__radio-atomo' }, body);
      make('circle', { r: 1.4, class: 'escena__nucleo' }, body);
      return { g, body, cx, r, symbol, start: from + i * .5 };
    });
  };
  text(scene, 180, 16, 'Periodo 3, de izquierda a derecha', 'escena__radio-titulo', { 'text-anchor': 'middle' });
  const periodo = fila(['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'], 50, 9, .5);
  periodo.forEach((atom, i) => {
    text(atom.g, atom.cx, 30, `+${11 + i}`, 'escena__radio-carga', { 'text-anchor': 'middle' });
    text(atom.g, atom.cx, 82, atom.symbol, 'escena__radio-simbolo', { 'text-anchor': 'middle' });
  });
  const flechaA = flecha(scene, `M${round(periodo[0].cx)} 92H${round(periodo[7].cx - 6)}`, `M${round(periodo[7].cx)} 92l-7 -3.6v7.2Z`);
  const notaA = text(scene, 180, 107, 'un protón más en cada paso y el mismo nivel: el átomo se encoge', 'escena__radio-nota', { 'text-anchor': 'middle', opacity: 0 });

  text(scene, 180, 126, 'Grupo IA, de arriba abajo', 'escena__radio-titulo', { 'text-anchor': 'middle' });
  const grupo = fila(['Li', 'Na', 'K', 'Rb', 'Cs'], 164, 12, 5.5);
  grupo.forEach((atom, i) => {
    text(atom.g, atom.cx, 200, atom.symbol, 'escena__radio-simbolo', { 'text-anchor': 'middle' });
    text(atom.g, atom.cx, 209, `${i + 2} niveles`, 'escena__radio-carga', { 'text-anchor': 'middle' });
  });
  const flechaB = flecha(scene, `M${round(grupo[0].cx)} 218H${round(grupo[4].cx - 6)}`, `M${round(grupo[4].cx)} 218l-7 -3.6v7.2Z`);
  const notaB = text(scene, 180, 232, 'un nivel más en cada paso: el átomo crece', 'escena__radio-nota', { 'text-anchor': 'middle', opacity: 0 });

  let t = 0;
  function draw(time, final) {
    fade(scene, final ? 1 : time < .4 ? smooth(time / .4) : 1 - smooth((time - (T - 1.2)) / 1.2));
    // En el periodo cada átomo llega un poco más grande y se encoge; en el grupo, crece.
    periodo.forEach(atom => {
      const a = final ? 1 : smooth((time - atom.start) / .5);
      fade(atom.g, a);
      atom.body.setAttribute('transform', `translate(${round(atom.cx)} 50) scale(${round(mix(1.3, 1, a))})`);
    });
    grupo.forEach(atom => {
      const a = final ? 1 : smooth((time - atom.start) / .5);
      fade(atom.g, a);
      atom.body.setAttribute('transform', `translate(${round(atom.cx)} 164) scale(${round(mix(.7, 1, a))})`);
    });
    fade(flechaA.g, final ? 1 : (time - 4.6) / .5);
    fade(notaA, final ? 1 : (time - 4.8) / .5);
    fade(flechaB.g, final ? 1 : (time - 8.4) / .5);
    fade(notaB, final ? 1 : (time - 8.6) / .5);
  }
  return {
    update(dt) { t = (t + dt) % T; draw(t, false); },
    still() { draw(T, true); }
  };
}

/* ---------------- Rutas con oxígeno (HTML) ----------------
   Los pasos de cada ruta aparecen uno tras otro la primera vez que la figura
   entra en pantalla; con movimiento reducido se muestran completos. */
document.querySelectorAll('[data-rutas]').forEach(node => {
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  // Sin JavaScript los pasos se ven completos: sólo se ocultan si van a aparecer.
  node.classList.add('is-armed');
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { node.classList.add('is-visible'); observer.disconnect(); }
  }, { threshold: .35 });
  observer.observe(node);
});

/* ---------------- Reloj compartido ---------------- */
const factories = { mapa, martillo, circuito, bloques, ubicar, tendencias, radios };
const scenes = [...document.querySelectorAll('[data-escena-tabla]')].map(svg => ({
  svg, visible: false, ...factories[svg.dataset.escenaTabla](svg)
}));
let frame = 0, previous = 0;

function stop() { cancelAnimationFrame(frame); frame = 0; previous = 0; }
function tick(timestamp) {
  frame = 0;
  if (document.hidden || reducedMotion.matches) return;
  const dt = previous ? Math.min((timestamp - previous) / 1000, 1 / 20) : 0;
  previous = timestamp;
  if (dt > 0) for (const scene of scenes) if (scene.visible) scene.update(dt);
  schedule();
}
function schedule() {
  if (frame || document.hidden || reducedMotion.matches) return;
  if (!scenes.some(scene => scene.visible)) { previous = 0; return; }
  frame = requestAnimationFrame(tick);
}
function applyPreference() {
  stop();
  for (const scene of scenes) {
    scene.svg.toggleAttribute('data-quieta', reducedMotion.matches);
    if (reducedMotion.matches) scene.still();
    else scene.update(0);
  }
  schedule();
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.find(candidate => candidate.svg === entry.target);
      if (scene) scene.visible = entry.isIntersecting;
    }
    if (!scenes.some(scene => scene.visible)) stop();
    schedule();
  }, { threshold: .1 });
  scenes.forEach(scene => observer.observe(scene.svg));
} else {
  scenes.forEach(scene => { scene.visible = true; });
}
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreference);
else reducedMotion.addListener(applyPreference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else schedule(); });
window.addEventListener('pagehide', stop);
window.addEventListener('pageshow', schedule);
applyPreference();
