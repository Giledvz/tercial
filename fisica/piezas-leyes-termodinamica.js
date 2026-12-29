/* piezas-leyes-termodinamica.js — los dibujos de «Las leyes de la termodinámica» (Física, semana 29). El motor es assets/js/piezas.js.

   Una sola idea manda: cada cuadrito son 100 J. Entra como calor, se queda calentando el gas o sale como trabajo, y ninguno se pierde. El
   cuadrito no es un adorno: en la gráfica de P contra V mide 100 kPa por 1 L, que son 100 J, y junto al termómetro mide 40 K, que es lo que
   se calienta este gas con 100 J. El gas es siempre el mismo: 3 L de aire a 100 kPa y 300 K. Entonces nR = 1 J/K, T = PV y U = 2.5 T.

   Los tonos son los mismos en todas: el calor, del color del nivel; lo que se queda calentando el gas, claro y con su orilla; el trabajo, del
   color del metal. La cuenta de cada pieza va escrita arriba de ella. Las que siguen un ejercicio van en línea recta en la gráfica de P contra V,
   de un estado a otro, y así dan justo lo que pide:
     ejemplo    Q = 800 J y W = 300 J: de 3 a 6.359 L y de 300 a 500 K;
     signos     Q = −300 J y W = −500 J: de 6 a 1.937 L y de 300 a 380 K;
     menos      Q = 500 J y W = 200 J: de 3 a 5.216 L y de 300 a 420 K;
     fija       Q = W = 300 J, a 300 K: de 2 a 5.437 L;
     frio       Q = −700 J y W = −200 J, a 200 kPa: de 3 a 2 L y de 450 a 300 K; aquí hay más gas, nR = 4/3 J/K. */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, acerca, circulo, cota, flecha, grupo, imagen, linea, lleva, mezcla, miles, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { blando, claro, cortinas, der, entre, escena, izq, seVe, sinMovimiento, sobre, va, vuelve } from './escena.js?v=20261228';
import { cocheLado } from './coche.js?v=20261226-crv';

// Las ilustraciones de esta lección y las que ya estaban en otras: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'termo-tapa': { de: [729, 160] },
  'termo-bomba-cuerpo': { de: [372, 706], boca: [177.2, 7.2] },
  'termo-bomba-mango': { de: [374, 652], eje: [186.8, 30.0] },
  'termo-refrigerador': { de: [651, 1073] },
  'termo-carnot': { de: [427, 602] },
  'termo-motor-bloque': { de: [634, 952], hueco: [193.8, 279.0], hueco1: [442.1, 597.1], v0: [219.8, 258.5], v1: [415.1, 258.5], bujia: [317.4, 209.6] },
  'termo-motor-piston': { de: [273, 194], perno: [135.9, 118.1] },
  'termo-motor-biela': { de: [159, 442], chico: [79.7, 36.2], grande: [79.0, 364.3], r: 54.4 },
  'termo-motor-ciguenal': { de: [263, 241], eje: [131.7, 118.3], munon: [131.7, 32.3] },
  'termo-motor-valvula': { de: [97, 333], abajo: [48.5, 331.8] },
  'termo-gotero': { de: [96, 537] },
  'gases-embolo': { de: [447, 278], cara: [4.2, 6.3], disco: [66.9, 271.2], cuello: [75.9, 138.6], platito: [431.4, 138.6], fin: [443.1, 138.6] },
  'gases-parrilla': { de: [520, 138], placa: [5.4, 5.0], placa1: [513.7, 22.3], perilla: [260.6, 84.2], r: 31.0 },
  'gases-cilindro': { de: [1095, 371], h0: [38.5, 38.5], h1: [1088.5, 332.5], a: 66.5, b: 1067.5 },
  'potencia-manzana': { de: [220, 240], rabito: [111.8, 2.2] },
  'torca-pesa': { de: [186, 347], base: [92.5, 345.6] },
  'fluidos-vaso-agua': { de: [396, 502], arriba: [22, 374, 78], abajo: [56, 338, 428] },
  'termo-crv': { de: [889, 270], atras: [184.2, 253.4], adelante: [724.0, 253.4], r: 80.0, motor: [684.6, 142.2], radiador: [777.0, 157.2], e0: [654.6, 178.8], e1: [627.0, 195.6], e2: [613.8, 224.4], e3: [601.8, 250.2], e4: [337.8, 253.2], e5: [55.8, 252.0], e6: [36.6, 245.4], e7: [7.8, 245.4] },
  'termo-hielos': { de: [810, 184] },
  'termo-nitrogeno': { de: [313, 241] },
  'termo-termometro': { de: [79, 750], bulbo: [20.0, 619.0], bulbo1: [58.0, 736.5], canal: [30.5, 32.5], canal1: [48.0, 640.0] },
  'induccion-transformador-poste': { de: [276, 764] },
  'induccion-crv-rueda': { de: [296, 298] },
  'termo-central': { de: [578, 369] },
  'termo-motor-munon': { de: [84, 84] },
  'termo-vapor': { de: [936, 380], x0: 15, y0: 319, k: 0.62 },
  'termo-vapor-cruceta': { de: [64, 52] },
  'termo-vapor-barra': { de: [72, 16] },
  'termo-vapor-vastago': { de: [7, 22] },
  'termo-vapor-perno': { de: [29, 29] },
  'termo-vapor-volante': { de: [460, 460] },
  'termo-vapor-chica': { de: [460, 184] },
  'termo-mano-atras': { de: [348, 719] },
  'termo-mano-adelante': { de: [348, 719] },
  'termo-mano-taza': { de: [1126, 538], cafe: [708.9, 51.1], cuadros: [662.3, 99.9], pared: [468.4, 358.9], mano: [185.7, 290.8] }
});

/* ---------- Lo que comparten ---------- */
const PI = Math.PI, TAU = 2 * PI, ACENTO = 'fg-t--acento', NUM = 'lt-num', TOMA = { r: 11 }, r5 = v => Math.round(v * 1e5) / 1e5, VACIO = { pinta() {} };
const litros = v => `${num(v, 1)} L`, kelvins = v => `${Math.round(v)} K`, grados = T => `${num(T - 273, 0)} °C`, joules = v => `${miles(v)} J`, redondea = (v, d) => Math.round(v / d) * d;

/* ---------- El cuadrito ----------
   Cien joules. Tonos: q, el calor, del color del nivel; u, lo que se quedó calentando el gas, claro y con su orilla; w, el trabajo, del color
   del metal. «ficha» es uno solo, que viaja y cambia de tono; «tira», una fila que crece: el último se va llenando. */
const ORILLA = 1.6;
function ficha(p, s, a = 'q', b) {
  const g = grupo(p), hace = c => recta(g, -s / 2 + ORILLA, -s / 2 + ORILLA, s - 2 * ORILLA, s - 2 * ORILLA, `lt-c lt-${c}`, { rx: 2 }), A = hace(a), B = b ? hace(b) : null; if (B) claro(B, 0);
  return { g, en(x, y, o = 1, k = 1, giro = 0) { claro(g, o); if (o > .004) pon(g, { transform: `translate(${r2(x)} ${r2(y)})${giro ? ` rotate(${r1(giro)})` : ''}${k !== 1 ? ` scale(${r2(k)})` : ''}` }); }, tono(m) { if (B) claro(B, m); }, A, B };
}
// «dir»: hacia dónde crece la fila; (x, y) es la esquina donde empieza. Los que faltan se ven huecos si «huecos».
function tira(p, { x, y, s, n, dir = [1, 0], tono = 'q', huecos = true }) {
  const g = grupo(p), H = [], L = [], en = i => [x + (dir[0] > 0 ? i * s : dir[0] < 0 ? -(i + 1) * s : 0), y + (dir[1] > 0 ? i * s : dir[1] < 0 ? -(i + 1) * s : 0)];
  if (huecos) for (let i = 0; i < n; i++) { const [a, b] = en(i); H.push(recta(g, a + ORILLA, b + ORILLA, s - 2 * ORILLA, s - 2 * ORILLA, 'lt-falta', { rx: 2 })); }
  for (let i = 0; i < n; i++) L.push(recta(g, 0, 0, 0, 0, `lt-c lt-${tono}`, { rx: 2 }));
  return Object.assign(v => L.forEach((q, i) => {
    const f = clamp(v - i, 0, 1), [a, b] = en(i), l = s - 2 * ORILLA; ver(q, f > .02); if (H[i]) ver(H[i], f < .98); if (f <= .02) return;
    pon(q, dir[0] ? { x: r2(a + ORILLA + (dir[0] < 0 ? l * (1 - f) : 0)), y: r2(b + ORILLA), width: r2(l * f), height: r2(l) } : { x: r2(a + ORILLA), y: r2(b + ORILLA + (dir[1] < 0 ? l * (1 - f) : 0)), width: r2(l), height: r2(l * f) });
  }), { g, en, H, L });
}
// Un camino de puntos con las esquinas redondeadas: da el lugar a cada fracción de su largo.
function ruta(P, r = 26) {
  const Q = [P[0]];
  for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, la / 2, lc / 2), A = [0, 1].map(k => b[k] + (a[k] - b[k]) * q / (la || 1)), C = [0, 1].map(k => b[k] + (c[k] - b[k]) * q / (lc || 1)); for (let j = 0; j <= 10; j++) { const t = j / 10; Q.push([0, 1].map(k => (1 - t) ** 2 * A[k] + 2 * t * (1 - t) * b[k] + t * t * C[k])); } }
  Q.push(P[P.length - 1]); const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = L[L.length - 1];
  return Object.assign(u => { const d = clamp(u, 0, 1) * T; let i = 1; while (i < Q.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mezcla(Q[i - 1][0], Q[i][0], k), mezcla(Q[i - 1][1], Q[i][1], k)]; }, { largo: T, d: camino(...Q) });
}
// Recorre una ruta a paso parejo, «v» unidades por segundo, con arranque y frenado suaves. Así, entre dos que salen con «CADA» segundos de
// diferencia siempre queda el mismo espacio, y ninguno alcanza al de adelante.
function aPaso(r, v, b = 16) {
  const L = r.largo, q = Math.min(b, L / 2), a = 2 * q / v, T = 2 * a + (L - 2 * q) / v, u = t => (t <= 0 ? 0 : t >= T ? L : t < a ? v * t * t / (2 * a) : t > T - a ? L - v * (T - t) ** 2 / (2 * a) : q + v * (t - a)) / L;
  return { dura: T, largo: L, u, en: t => r(u(t)) };
}

/* ---------- El gas ----------
   Cada partícula va en línea recta y rebota en las paredes. Su lugar sale de dos cuentas, cuántos largos y cuántos altos de la caja lleva
   recorridos: así, si la caja cambia de tamaño, ninguna se sale. Hay lentas y rápidas, como en un gas de verdad; en promedio, su rapidez va
   con la raíz de los kelvin. La caja tiene fondo: las de atrás se ven más chicas y más claras, y por eso dos que se cruzan no chocan. */
const VEL = 120, prisa = T => VEL * Math.sqrt(T / 300);
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function nube(N, semilla) {
  const a = azar(semilla), eje = () => { const v = Array.from({ length: N }, () => Math.sqrt(-2 * Math.log(1 - a())) * Math.cos(TAU * a())), k = Math.sqrt(N / v.reduce((s, q) => s + q * q, 0)); return v.map(q => q * k); }, E = [eje(), eje(), eje()];
  return E[0].map((_, i) => ({ v: E.map(e => e[i]), p: [.8191725134, .6710436067, .5497004779].map(c => (i + .5) * c % 1 * 2) }));
}
const rebota = p => { const q = (p % 2 + 2) % 2; return q > 1 ? 2 - q : q; };
const anda = ([a, b], T, w, h, seg) => [r5(a + prisa(T) * seg / w), r5(b + prisa(T) * seg / h)];
// Lo que hace que una coordenada dejó la última pared, en largos de la caja, y cuál fue: 0, la del principio; 1, la otra.
const dejo = (p, v) => { const k = v > 0 ? Math.floor(p) : Math.ceil(p); return { camino: Math.abs(p - k), pared: Math.abs(k) % 2 }; };
function gas(p, N, { semilla = 3, r = 5, estela = 0 } = {}) {
  const P = nube(N, semilla), E = grupo(p), B = grupo(p), bolas = P.map(() => circulo(B, 0, 0, r, 'lt-bola')), colas = P.map(() => estela ? linea(E, 0, 0, 0, 0, 'lt-estela') : null);
  return ({ x, y, w, h }, [a, b], T) => {
    const s = prisa(T);
    P.forEach((q, i) => {
      const px = q.p[0] + q.v[0] * a, py = q.p[1] + q.v[1] * b, z = rebota(q.p[2] + q.v[2] * b), R = r * (.78 + .44 * z), W = w - 2 * R, H = h - 2 * R, X = x + R + rebota(px) * W, Y = y + R + rebota(py) * H;
      pon(bolas[i], { cx: r2(X), cy: r2(Y), r: r2(R), opacity: r2(.5 + .5 * z) }); if (!colas[i]) return;
      const dx = dejo(px, q.v[0]), dy = dejo(py, q.v[1]), ux = Math.abs(q.v[0]) * s / w, uy = Math.abs(q.v[1]) * s / h, t = Math.min(estela, dx.camino / ux, dy.camino / uy), sx = dx.pared ? 1 : -1, sy = dy.pared ? 1 : -1;
      pon(colas[i], { x1: r2(X), y1: r2(Y), x2: r2(X + sx * ux * t * W), y2: r2(Y + sy * uy * t * H), opacity: r2(.18 + .3 * z), 'stroke-width': r2(R * 1.3) });
    });
  };
}

/* ---------- El cilindro ----------
   Acostado y cortado por la mitad, para ver adentro. Su fondo queda en x, que es donde empieza la escala del volumen. El émbolo va adentro,
   y su varilla se sale del dibujo por la derecha. */
function tubo(p, x, y, h, largo) {
  const g = grupo(p), n = 'gases-cilindro', I = IL[n], [W, H] = I.de, k = h / (I.h1[1] - I.h0[1]), Y = y - I.h0[1] * k, a = I.a, b = I.b, x0 = x - I.h0[0] * k, x1 = x + largo - (I.h1[0] - b) * k, xa = x0 + a * k;
  trozo(g, n, [0, 0, a, H, W, H], x0, Y, a * k, H * k); trozo(g, n, [a, 0, b - a, H, W, H], xa - .2, Y, x1 - xa + .4, H * k); trozo(g, n, [b, 0, W - b, H, W, H], x1, Y, (W - b) * k, H * k);
  return { g, abajo: Y + H * k, arriba: Y };
}
function embolo(p, h, hasta) {
  const g = grupo(p), n = 'gases-embolo', I = IL[n], [W, H] = I.de, k = h / (I.disco[1] - I.cara[1]), x = I.cara[0], c = (I.cuello[0] - x) * k, yc = (I.cara[1] + I.disco[1]) / 2;
  const v = trozo(g, n, [I.cuello[0], 0, I.platito[0] - I.cuello[0], H, W, H], c, -yc * k, 10, H * k); trozo(g, n, [x, I.cara[1], I.cuello[0] - x, I.disco[1] - I.cara[1], W, H], 0, -h / 2, c, h);
  return { g, disco: (I.disco[0] - x) * k, cuello: c, en: (X, Y) => { lleva(g, X, Y); pon(v, { width: r2(Math.max(1, hasta - X - c)) }); } };
}
// La parrilla, con la placa arriba. Más caliente, más roja, y su perilla gira.
function parrilla(p, cx, y, w) {
  const g = grupo(p), n = 'gases-parrilla', I = IL[n], k = w / I.de[0], x = cx - w / 2, y0 = y - I.placa[1] * k, [px, py] = I.perilla; ilustra(g, n, x, y0, w);
  const luz = recta(g, x + I.placa[0] * k, y0 + I.placa[1] * k, (I.placa1[0] - I.placa[0]) * k, (I.placa1[1] - I.placa[1]) * k, 'lt-lumbre', { rx: 3 }), m = grupo(g); linea(m, 0, -I.r * k * .3, 0, -I.r * k * .82, 'lt-perilla');
  return Object.assign(u => { claro(luz, clamp(u, 0, 1) * .8); lleva(m, x + px * k, y0 + py * k, mezcla(-135, 135, clamp(u, 0, 1))); }, { abajo: y0 + I.de[1] * k });
}
/* El aparato completo: el cilindro con su gas y su émbolo. «V» va en litros; «W», hasta dónde llega el dibujo. Abajo puede llevar la parrilla
   («lumbre», su ancho) o el hielo («hielo»). */
function aparato(p, { x, y, h, kV, largo, W = 519, N = 30, semilla, lumbre = 0, hielo = 0, r, estela, atras }) {
  const id = unico('lt-marco'); recta(crea('clipPath', { id }, crea('defs', {}, p)), 0, -200, W, 2000);
  const g = crea('g', { 'clip-path': `url(#${id})` }, p), L = grupo(g), A = grupo(g), G = gas(g, N, { semilla, r, estela }), E = embolo(g, h, W + 6), t = tubo(g, x, y, h, largo * kV), yc = y + h / 2;
  const q = lumbre ? parrilla(L, x + lumbre / 2 + 10, t.abajo - 2, lumbre) : hielo ? { abajo: bloque(L, x + 6, t.abajo - 3, hielo) } : null; void atras;
  // La varilla se pierde en la orilla del dibujo.
  const luz = unico('lt-orilla'), d = crea('linearGradient', { id: luz }, crea('defs', {}, g)); for (const [o, a] of [[0, 0], [1, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, d); recta(g, W - 40, y, 40, h, 'ba-nada', { fill: `url(#${luz})` });
  return { g, atras: A, E, x, y, h, yc, kV, abajo: q ? q.abajo : t.abajo, arriba: t.arriba, piso: t.abajo, cara: V => x + V * kV, mango: V => [x + V * kV + E.cuello + 15, yc], pinta(V, T, f, fuego = 0) { G({ x, y, w: V * kV, h }, f, T); E.en(x + V * kV, yc); if (lumbre) q(fuego); }, anda: (f, V, T, seg) => anda(f, T, V * kV, h, seg) };
}
// Los hielos, bajo el cilindro: da hasta dónde llegan.
function bloque(p, x, y, w) { const { h } = ilustra(p, 'termo-hielos', x, y, w); return y + h; }

/* El vapor. Un hilo que sube, para lo que humea; una nubecita, para lo que sopla. En los dos, los círculos van encimados en un solo grupo, y es
   el grupo el que se aclara: así se ve una nube y no burbujas. */
function vaho(p, { x, y, alto, ancho = 10, r = 10, n = 16, dura = 6, ladeo = 0 }) {
  const g = grupo(p), B = Array.from({ length: n }, (_, i) => circulo(g, 0, 0, r, 'lt-vapor')); claro(g, .6);
  return t => B.forEach((c, i) => { const v = ((t / dura + i / n) % 1 + 1) % 1; pon(c, { cx: r2(x + ancho * v * Math.sin(v * 7 - t / dura * TAU) + ladeo * v), cy: r2(y - alto * v), r: r2(.1 + r * Math.sin(PI * v ** .7) * (.8 + (i * 5 % 4) * .14)) }); });
}
function nubecita(p, r) {
  const g = grupo(p); for (const [a, b, c] of [[0, 0, 1], [-.95, .3, .66], [.95, .2, .72], [-.35, -.62, .7], [.5, -.55, .62]]) circulo(g, r1(a * r), r1(b * r), r1(c * r), 'lt-vapor');
  return (x, y, k, o) => { claro(g, o); if (o > .004) pon(g, { transform: `translate(${r2(x)} ${r2(y)}) scale(${r2(k)})` }); };
}

/* ---------- La gráfica de P contra V ----------
   Con cuadritos de 100 kPa por 1 L, los dos lados de «s»: cada uno, 100 J. (x, y) es su origen. */
function plano(p, { x, y, s, V, P, VV = [], PP = [], nV = 'V (L)', nP = 'P (kPa)', trama = true }) {
  const g = grupo(p), O = grupo(g, x, y), W = V * s, H = P / 100 * s;
  if (trama) { const id = unico('lt-trama'); traza(crea('pattern', { id, width: s, height: s, patternUnits: 'userSpaceOnUse' }, crea('defs', {}, g)), `M0 0H${s}M0 0V${s}`, 'lt-reja'); recta(O, 0, -H, W, H, 'ba-nada', { fill: `url(#${id})` }); }
  linea(O, 0, 0, W + 14, 0, 'lt-eje'); linea(O, 0, 0, 0, -H - 14, 'lt-eje');
  const nv = VV.map(v => { linea(O, v * s, 0, v * s, 6, 'lt-eje'); return [v, rotulo(O, v * s, 25, num(v), NUM)]; }), np = PP.map(v => { const Y = -v / 100 * s; linea(O, 0, Y, -6, Y, 'lt-eje'); return [v, rotulo(O, -11, Y + 6, String(v), NUM, izq)]; });
  if (nV) rotulo(O, W + 20, 6, nV, 'lt-nombre', der); if (nP) rotulo(O, -6, -H - 24, nP, 'lt-nombre', der);
  return { g, O, nv, np, s, en: (v, q) => [x + v * s, y - q / 100 * s] };
}

/* ---------- El termómetro ----------
   De pie o acostado; (x, y) es su cero o, si va cortado, donde empieza a contar («desde»). */
function termometro(p, { x, y, k, max, marcas, pie, r = 7, lado = 1, dice = String, nombre, desde = 0 }) {
  const g = grupo(p, x, y), L = (max - desde) * k + 9, s = lado; circulo(g, pie ? 0 : -11, pie ? 11 : 0, 13, 'lt-termo'); recta(g, pie ? -r : -8, pie ? -L : -r, pie ? 2 * r : L + 8, pie ? L + 8 : 2 * r, 'lt-termo', { rx: r }); circulo(g, pie ? 0 : -11, pie ? 11 : 0, 9, 'lt-columna');
  const c = recta(g, pie ? -3.4 : -11, pie ? 0 : -3.4, pie ? 6.8 : 0, pie ? 0 : 6.8, 'lt-columna', { rx: 2 });
  const N = marcas.map(m => { const u = (m - desde) * k; linea(g, pie ? s * r : u, pie ? -u : r, pie ? s * (r + 6) : u, pie ? -u : r + 6, 'lt-eje'); return [m, rotulo(g, pie ? s * (r + 11) : u, pie ? -u + 6 : r + 24, dice(m), NUM, pie ? s > 0 ? der : izq : {})]; });
  if (nombre) rotulo(g, pie ? 0 : L + 12, pie ? -L - 14 : 6, nombre, 'lt-nombre', pie ? {} : der);
  return Object.assign(T => { const u = Math.max(0, T - desde) * k; pon(c, pie ? { y: r2(-u), height: r2(u + 9) } : { width: r2(u + 11) }); }, { g, N, punta: T => pie ? [x, y - (T - desde) * k] : [x + (T - desde) * k, y] });
}
// Los números de un eje que estorban al que se está leyendo se quitan.
const despeja = (N, v, k, a = 17, b = 27) => { for (const [n, t] of N) claro(t, entre(Math.abs(n - v) * k, a, b)); };
/* ---------- La olla tapada ----------
   Trece cuadritos salen de la flama: doce se quedan en el agua y su vapor, y uno empuja la tapa. Es la cuenta del agua que hierve a 1 atm:
   evaporar 1 g pide 2,257 J, y su vapor, al hacerse de 1.67 L, empuja con 169 J: uno de cada trece. */
const OL = { k: .45, x: 39, y: 116, s: 42, N: 13, CADA: .45, PASO: 190, DURA: 12.4 };
const olla = {
  inicio: { t: 5.2 },
  final: { t: 7.3 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { k, x, y, s, N, CADA, PASO, DURA } = OL, X = v => x + v * k, Y = v => y + v * k, V = grupo(capa), T = grupo(capa); ilustra(T, 'termo-tapa', X(80.1), Y(-160.1), 819.1 * k); ilustra(capa, 'calor-olla', x, y, 980 * k);
    // Suben por en medio y se acomodan de afuera hacia adentro, primero arriba; por el pasillo que queda sube el que empuja la tapa.
    const F = [X(490), Y(655)], y1 = Y(170.8 + 407.1) - 12, L = Array.from({ length: N }, (_, i) => { const w = i === N - 1, j = i % 6, c = j % 2 ? 5 - (j >> 1) : j >> 1, q = y1 - (i < 6 ? 1.5 : .5) * s; return { f: ficha(capa, s, 'q', w ? 'w' : 'u'), w, t: i * CADA, p: aPaso(ruta(w ? [F, [F[0], Y(60)]] : [F, [F[0], q], [F[0] + (c < 3 ? c - 3 : c - 2) * s, q]], 14), PASO) }; });
    // El vapor que se escapa por las dos orillas cuando la tapa brinca.
    const nubes = Array.from({ length: 6 }, (_, i) => ({ n: nubecita(V, 9 + (i * 7 % 3) * 2), lado: i % 2 ? 1 : -1, d: (i >> 1) * .5 })), SALTA = L[N - 1].t + L[N - 1].p.dura;
    return {
      pinta: ({ t }) => {
        const o = seVe(t, DURA, .7), z = t - SALTA, b = z > 0 && z < 1.5 ? 17 * Math.abs(Math.sin(z * PI / .5)) * (1 - z / 1.5) : 0; lleva(T, 0, -b);
        L.forEach(({ f, w, t: t0, p }) => { const u = p.u(t - t0), [a, c] = p.en(t - t0); f.en(a, w ? c - b : c, Math.min(o, entre(t, t0, t0 + .25)) * (w ? 1 - va(t, SALTA + 1.1, SALTA + 1.5) : 1), mezcla(.5, 1, entre(t, t0, t0 + .35))); f.tono(va(u, .45, .8)); });
        nubes.forEach(({ n, lado, d }) => { const u = (z - d) / 2.2; n(lado < 0 ? X(92) - 26 * u : X(888) + 26 * u, Y(10) - 86 * u, .5 + u, u > 0 && u < 1 ? .85 * Math.min(1, u * 6) * (1 - u) * o : 0); });
      },
      corre: vuelve(DURA)
    };
  }
};

/* ---------- Las letras, cada una en su cuadrito ---------- */
const letras = {
  inicio: { f: [0, 0] },
  caja: () => [0, 0, 519, 436],
  arma: capa => {
    const x = 26, y = 74, V = 3, kV = 94, s = 86, A = aparato(capa, { x, y, h: 140, kV, largo: 3.3, lumbre: 250 }), pone = (tono, t, X, Y, c) => { ficha(capa, s, tono).en(X, Y); rotulo(capa, X, Y + 14, t, `lt-letra ${c}`); };
    pone('u', 'ΔU', x + V * kV / 2, y + 70, 'lt-letra--u'); const q = x + 214, f = sobre(capa, 'tz-flecha', 15), g = sobre(capa, 'tz-flecha lt-flecha-w', 15); pone('q', 'Q', q, 384, 'lt-letra--q'); f(q, 384 - s / 2 - 5, q, y + 140 + 3); pone('w', 'W', 471, y + 70, 'lt-letra--w'); g(x + V * kV + 28, y + 70 - 56, 471 - s / 2 + 2, y + 70 - 56);
    return { pinta: ({ f }) => A.pinta(V, 300, f, .55), corre: ({ f }, seg) => ({ f: A.anda(f, V, 300, seg) }) };
  }
};

/* ---------- El calor se reparte ----------
   A presión fija, este gas convierte cada 700 J de calor en 500 J de energía interna y 200 J de trabajo. Los tres montones crecen parejo:
   abajo, el calor; junto al termómetro, lo que se calienta, 40 K cada cuadrito; y en la gráfica, lo que empuja, 100 kPa por 1 L. */
const RP = { s: 52, x: 62, y: 98, yc: 146, h: 82, yq: 344, xt: 470, yt: 404 };
const tDe = Q => 300 + Q * 2 / 7;
const reparte = {
  inicio: { Q: 0, f: [0, 0] },
  final: { Q: 700 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { s, x, y, yc, h, yq, xt, yt } = RP, P = plano(capa, { x, y, s, V: 5.15, P: 100, VV: [1, 2, 3, 4, 5], PP: [100], trama: false }), W = tira(capa, { x: x + 3 * s, y: y - s, s, n: 2, tono: 'w' }), raya = linea(capa, x + 3 * s, y - s, x + 3 * s, y - s, 'lt-curva'), pt = circulo(capa, 0, y - s, 6, 'lt-punto'), hilo = traza(capa, null, 'lt-hilo');
    const A = aparato(capa, { x, y: yc, h, kV: s, largo: 5.22, W: 396, lumbre: 214, r: 4.6 }), Q = tira(capa, { x: 8, y: yq, s, n: 7 }), k = s / 40, U = tira(capa, { x: xt - 21 - s, y: yt, s, n: 5, dir: [0, -1], tono: 'u' }), t = termometro(capa, { x: xt, y: yt, k, max: 512, desde: 300, marcas: [300, 400, 500], pie: true });
    rotulo(capa, xt + 18, yt - 5 * s - 36, 'K', 'lt-nombre', der); const lq = rotulo(capa, 8, yq + s + 32, '', 'lt-lee lt-lee--acento', der), lu = rotulo(capa, xt - 21, yt + 32, '', 'lt-lee lt-lee--acento', izq), lw = rotulo(capa, x + 4 * s, y - s - 16, '', 'lt-lee'), lt = rotulo(capa, xt + 18, 0, '', ACENTO, der);
    const pone = v => ({ Q: imana(clamp(redondea(v, 5), 0, 700), [0, 100, 200, 300, 350, 400, 500, 600, 700], 13) });
    return {
      pinta: ({ Q: q, f }) => {
        const T = tDe(q), V = T / 100, X = x + V * s; Q(q / 100); U(q / 140); W(V - 3); pon(raya, { x2: r2(X) }); pon(pt, { cx: r2(X) }); A.pinta(V, T, f, q ? .25 + q / 933 : 0); t(T); pon(hilo, { d: `M${r1(X)} ${y - s + 9}V${y}M${r1(X)} ${y + 32}V${A.arriba + 6}` });
        escribe(lq, `Q = ${joules(q)}`); escribe(lu, `ΔU = ${joules(q * 5 / 7)}`); escribe(lw, `W = ${joules(q * 2 / 7)}`); escribe(lt, String(Math.round(T))); pon(lt, { y: r1(yt - (T - 300) * k + 7) }); despeja(t.N, T, k);
      },
      corre: ({ Q: q, f }, seg) => ({ f: A.anda(f, tDe(q) / 100, tDe(q), seg) }),
      asas: [
        { nombre: 'El calor', en: ({ Q: q }) => [8 + q / 100 * s, yq + s / 2], ...TOMA, dicho: ({ Q: q }) => `${joules(q)} de calor: ${joules(q * 5 / 7)} calientan el gas y ${joules(q * 2 / 7)} empujan`, mueve: (e, X) => pone((X - 8) / s * 100), pasa: ({ Q: q }, d) => pone(q + d * 50) },
        { nombre: 'El émbolo', en: ({ Q: q }) => A.mango(tDe(q) / 100), ...TOMA, zona: { x: -34, y: -42, width: 96, height: 84 }, dicho: ({ Q: q }) => `${litros(tDe(q) / 100)} y ${kelvins(tDe(q))}`, mueve: (e, X) => pone(((X - x - A.E.cuello - 15) / s - 3) * 350), pasa: ({ Q: q }, d) => pone(q + d * 35) }
      ]
    };
  },
  dice: ({ Q }) => ({ cuenta: `${miles(Q)} = ${miles(Q * 5 / 7)} + ${miles(Q * 2 / 7)}` }),
  todos: e => [{ ...e, Q: 700 }, { ...e, Q: 665 }],
  guion: { de: () => 0, pone: Q => ({ Q: redondea(Q, 1) }), pasos: [[0, 300, 900], [350, 3600, 1500], [700, 3600, 500]] }
};

/* ---------- La máquina entre dos fuentes ----------
   Diez cuadritos bajan de la fuente caliente y pasan por la máquina: unos salen como trabajo y los demás caen a la fuente fría. Entre 500 y
   300 K, lo más que se puede sacar son cuatro de diez. */
const MQ = { s: 40, x: 60, C: [259, 206], yh: 74, yf: 338, xw: 338, TOPE: 4, CADA: .36, PASO: 200 };
const maquina = {
  inicio: { u: 0, W: 3, w: 3, g: 0 },
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { s, x, C, yh, yf, xw, TOPE, CADA, PASO } = MQ, w = 10 * s, fuente = (y, c, t) => { recta(capa, x - 14, y, w + 28, 46, c, { rx: 4 }); return rotulo(capa, x + w / 2, y + 31, t, 'lt-lee'); };
    fuente(4, 'lt-caliente', 'fuente caliente, a 500 K'); fuente(413, 'lt-fria', 'fuente fría, a 300 K');
    for (const [X, Y, m] of [[xw, C[1] - s / 2, TOPE], [x, yh, 10]]) for (let i = 0; i < m; i++) recta(capa, X + i * s + ORILLA, Y + ORILLA, s - 2 * ORILLA, s - 2 * ORILLA, 'lt-falta', { rx: 2 });
    rotulo(capa, xw + TOPE * s / 2, C[1] + s / 2 + 27, 'máximo: 4 de 10', 'lt-nombre');
    const F = Array.from({ length: 10 }, () => ficha(capa, s, 'q', 'w')), G = grupo(capa, ...C), R = 58, n = 'termo-vapor-volante'; let gira;
    if (IL[n]) { gira = grupo(G); ilustra(gira, n, -R, -R, 2 * R); } else { circulo(G, 0, 0, R, 'lt-rueda'); gira = grupo(G); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; linea(gira, 12 * Math.cos(a), 12 * Math.sin(a), 48 * Math.cos(a), 48 * Math.sin(a), 'lt-rayo'); } circulo(G, 0, 0, 12, 'lt-rueda'); }
    const lw = rotulo(capa, xw + 80, C[1] - s / 2 - 16, '', 'lt-lee'), lq = rotulo(capa, x, yh + s + 30, 'Q_c = 1,000 J', 'lt-lee lt-lee--acento', der), lf = rotulo(capa, x, yf - 14, '', 'lt-lee lt-lee--acento', der); 
    // Primero pasan los de en medio y al final los de las orillas, uno tras otro y sin alcanzarse; abajo se acomodan de izquierda a derecha, y los
    // últimos salen a un lado. «cambia» es el camino de uno que ya llegó, cuando se mueve el trabajo.
    const ya = yh + s / 2 + 44, yb = yf + s / 2 - 44, VIA = F.map((f, i) => { const k = 9 - i, X = x + ([4, 5, 3, 6, 2, 7, 1, 8, 0, 9][k] + .5) * s, frio = [x + (k + .5) * s, yf + s / 2], lado = [xw + (i + .5) * s, C[1]], baja = [[X, yh + s / 2], [X, ya], [C[0], ya]]; return { t: k * CADA, x: lado[0] - C[0], frio: aPaso(ruta([...baja, [C[0], yb], [frio[0], yb], frio], 18), PASO), lado: aPaso(ruta([...baja, C, lado], 18), PASO), cambia: ruta([frio, [frio[0], yb], [C[0], yb], C, lado], 18) }; }), TODO = Math.max(...VIA.map(q => q.t + Math.max(q.frio.dura, q.lado.dura)));
    const pone = v => ({ W: clamp(Math.round(v), 0, TOPE) });
    return {
      pinta: ({ u, w: m, W, g }) => {
        F.forEach((f, i) => {
          const q = VIA[i], z = clamp(m - i, 0, 1), p = z > .5 ? q.lado : q.frio, v = u < 1 ? p.u(u * TODO - q.t) : blando(z), [X, Y] = u < 1 ? p.en(u * TODO - q.t) : q.cambia(v), L = u < 1 ? p.largo : q.cambia.largo;
          f.en(X, Y, 1, mezcla(.7, 1, va(Math.hypot(X - C[0], Y - C[1]), 64, 96))); f.tono(z > 0 && (u >= 1 || z > .5) ? va(v * L, L - q.x - 8, L - q.x + 46) : 0);
        });
        pon(gira, { transform: `rotate(${r1(g)})` }); const o = va(u, .7, .95); escribe(lw, `W = ${joules(W * 100)}`); escribe(lf, `Q_f = ${joules(1000 - W * 100)}`); claro(lw, o); claro(lf, o); claro(lq, Math.max(1 - va(u, .02, .12), o));
      },
      corre: ({ u, w: m, W, g }, seg) => ({ g: r1((g + seg * (u > .1 ? 46 : 0)) % 360), ...(Math.abs(m - W) > .001 ? { w: Math.abs(m - W) < .01 ? W : r5(m + Math.sign(W - m) * Math.min(Math.abs(W - m), seg * 1.7)) } : {}) }),
      asas: [{ nombre: 'El trabajo', en: ({ u, w: m }) => u > .95 ? [xw + m * s, C[1]] : null, ...TOMA, dicho: ({ W }) => `${joules(W * 100)} de trabajo y ${joules(1000 - W * 100)} a la fuente fría`, mueve: (e, X) => pone((X - xw) / s), pasa: ({ W }, d) => pone(W + Math.sign(d)) }]
    };
  },
  dice: ({ W }) => ({ cuenta: `1,000 = ${miles(W * 100)} + ${miles(1000 - W * 100)}` }),
  todos: e => [{ ...e, W: 3 }],
  guion: { de: () => 0, pone: u => ({ u: r5(u) }), pasos: [[0, 0, 900], [1, 5800, 300]] }
};
/* ---------- La ley cero ----------
   Dos vasos con distinta cantidad de agua a la misma temperatura. El termómetro pasa de uno al otro y su columna no se mueve. */
const CE = { w: 170, xa: 22, xc: 327, y: 424, L: 262, T: .5 };
const cero = {
  inicio: { p: 0 },
  final: { p: 1 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { w, xa, xc, y, L, T } = CE, I = IL['calor-vaso'], k = w / I.de[0], h = I.de[1] * k, arriba = y - h, B = grupo(capa), G = grupo(capa);
    [[xa, .5, 'A'], [xc, .74, 'C']].forEach(([x, n, s]) => { const x0 = x + I.paredes[0] * k, x1 = x + I.paredes[1] * k, piso = arriba + I.fondo * k, a = (piso - arriba) * n; recta(G, x0, piso - a, x1 - x0, a, 'lt-agua'); ilustra(G, 'calor-vaso', x, arriba, w); rotulo(G, (x0 + x1) / 2, y + 36, s, 'lt-lee'); });
    const t = IL['termo-termometro'], q = L / t.de[1], cx = (t.bulbo[0] + t.bulbo1[0]) / 2, cy = (t.bulbo[1] + t.bulbo1[1]) / 2, m = grupo(B), en = ([a, b]) => [(a - cx) * q, (b - cy) * q], [bx, by] = en(t.bulbo), [bX, bY] = en(t.bulbo1), [ax, ay] = en(t.canal), [aX, aY] = en(t.canal1), nivel = mezcla(aY, ay, T);
    recta(m, bx, by, bX - bx, bY - by, 'lt-columna', { rx: r2((bX - bx) / 2) }); recta(m, ax, nivel, aX - ax, aY - nivel, 'lt-columna'); ilustra(m, 'termo-termometro', -cx * q, -cy * q, t.de[0] * q); rotulo(m, 15, r1(nivel + 7), '40 °C', 'lt-lee lt-lee--acento', der); rotulo(m, 15, r1(-cy * q + 22), 'B', 'lt-lee', der);
    const abajo = arriba + I.fondo * k - 34, X = p => mezcla(xa, xc, p) + (I.paredes[0] + I.paredes[1]) / 2 * k - 13, sube = abajo - (arriba - (t.de[1] - cy) * q - 8);
    // Primero sale derecho, luego cruza y al final baja derecho: nunca toca la orilla de los vasos.
    const lugar = p => { const u = clamp(p, 0, 1); return u < .3 ? [X(0), abajo - sube * blando(u / .3)] : u > .7 ? [X(1), abajo - sube * blando((1 - u) / .3)] : [X(blando((u - .3) / .4)), abajo - sube]; };
    const pone = v => ({ p: r5(clamp(v, 0, 1)) });
    return {
      pinta: ({ p }) => lleva(m, ...lugar(p)),
      asas: [{ nombre: 'El termómetro', en: ({ p }) => { const [a, b] = lugar(p); return [a, b - L * .62]; }, ...TOMA, zona: { x: -30, y: -90, width: 60, height: 230 }, dicho: ({ p }) => p < .3 ? 'En A marca 40 °C' : p > .7 ? 'En C marca 40 °C' : 'Marca 40 °C', mueve: (e, a, b) => { const u = clamp((a - X(0)) / (X(1) - X(0)), 0, 1), alto_ = clamp((abajo - L * .62 - b) / sube, 0, 1); return pone(u < .04 ? alto_ * .3 : u > .96 ? 1 - alto_ * .3 : mezcla(.3, .7, u)); }, suelta: ({ p }) => pone(p < .5 ? 0 : 1), pasa: ({ p }, d) => pone(p + d * .1) }]
    };
  },
  guion: { de: () => 0, pone: p => ({ p: r5(p) }), pasos: [[0, 200, 1500], [1, 3600, 400]] }
};

/* ---------- La primera ley, en cuadritos ----------
   Arriba, el calor que entra; abajo, los mismos cuadritos, repartidos: los que salieron como trabajo y los que se quedaron. */
const BA = { s: 54, x: 12, y1: 62, y2: 262, MAX: 9 };
const barras = {
  inicio: { Q: 800, W: 0 },
  final: { W: 300 },
  caja: () => [0, 0, 519, 372],
  arma: capa => {
    const { s, x, y1, y2, MAX } = BA, k = s / 100, h1 = traza(capa, null, 'lt-hilo'), Q = tira(capa, { x, y: y1, s, n: MAX }), U = tira(capa, { x, y: y2, s, n: MAX, tono: 'u', huecos: false }), M = grupo(capa), W = tira(M, { x: 0, y: y2, s, n: MAX, tono: 'w', huecos: false }), lq = rotulo(capa, x, y1 - 18, '', 'lt-lee lt-lee--acento', der), lu = rotulo(capa, x, y2 + s + 36, '', 'lt-lee lt-lee--acento', der), lw = rotulo(capa, 0, y2 - 18, '', 'lt-lee', izq);
    const cq = (e, v) => { const q = clamp(redondea(v, 50), Math.max(100, e.W), MAX * 100); return { Q: q }; }, cw = (e, v) => ({ W: clamp(redondea(v, 50), 0, e.Q) });
    return {
      pinta: ({ Q: q, W: w }) => { const X = x + q * k, B = x + (q - w) * k; Q(q / 100); U((q - w) / 100); lleva(M, B, 0); W(w / 100); pon(h1, { d: `M${x + 1} ${y1 + s + 6}V${y2 - 6}M${r1(X - 1)} ${y1 + s + 6}V${y2 - 6}` }); escribe(lq, `Q = ${joules(q)}`); escribe(lu, `ΔU = ${joules(q - w)}`); escribe(lw, `W = ${joules(w)}`); pon(lw, { x: r1(Math.max(X - 6, x + 118)) }); },
      asas: [
        { nombre: 'El calor', en: ({ Q: q }) => [x + q * k, y1 + s / 2], ...TOMA, dicho: ({ Q: q }) => joules(q), mueve: (e, X) => cq(e, (X - x) / k), pasa: (e, d) => cq(e, e.Q + d * 100) },
        { nombre: 'El trabajo', en: ({ Q: q, W: w }) => [x + (q - w) * k, y2 + s / 2], ...TOMA, dicho: ({ Q: q, W: w }) => `${joules(w)} de trabajo; se quedan ${joules(q - w)}`, mueve: (e, X) => cw(e, e.Q - (X - x) / k), pasa: (e, d) => cw(e, e.W - d * 100) }
      ]
    };
  },
  dice: ({ Q, W }) => ({ cuenta: `${miles(Q - W)} = ${miles(Q)} − ${miles(W)}` }),
  todos: e => [{ ...e, Q: 900, W: 450 }],
  guion: { de: () => 0, pone: W => ({ W: redondea(W, 1) }), pasos: [[0, 300, 1100], [300, 2600, 400]] }
};

/* ---------- La energía interna ----------
   U = 2.5 J/K por los kelvin: 40 K, un cuadrito. Mover el émbolo no la cambia; calentar, sí. La fila mide siempre lo que la columna del
   termómetro. */
const IN = { x: 40, y: 18, h: 126, kV: 92, s: 35 };
const interna = {
  inicio: { V: 3, T: 300, f: [0, 0] },
  final: { V: 3, T: 480 },
  caja: () => [0, 0, 519, 424],
  arma: capa => {
    const { x, y, h, kV, s } = IN, k = s / 40, A = aparato(capa, { x, y, h, kV, largo: 4.14, lumbre: 230, r: 6, estela: .13 }), yu = A.abajo + 54, U = tira(capa, { x, y: yu, s, n: 13, tono: 'u' }), yt = yu + s + 28, t = termometro(capa, { x, y: yt, k, max: 520, marcas: [0, 100, 200, 300, 400, 500] }), lu = rotulo(capa, x, yu - 15, '', 'lt-lee lt-lee--acento', der), lt = rotulo(capa, 514, yt + 58, '', 'lt-lee lt-lee--acento', izq);
    const cv = V => ({ V: imana(clamp(r2(V), 1.5, 4), [1.5, 2, 3, 4], .05) }), ct = T => ({ T: imana(clamp(Math.round(T), 200, 520), [200, 240, 280, 300, 320, 360, 400, 440, 480, 520], 5) });
    return {
      pinta: ({ V, T, f }) => { A.pinta(V, T, f, (T - 280) / 300); U(T / 40); t(T); escribe(lu, `U = ${joules(2.5 * T)}`); escribe(lt, `T = ${kelvins(T)}`); },
      corre: ({ V, T, f }, seg) => ({ f: A.anda(f, V, T, seg) }),
      asas: [
        { nombre: 'El émbolo', en: ({ V }) => A.mango(V), ...TOMA, zona: { x: -34, y: -60, width: 130, height: 120 }, dicho: ({ V, T }) => `${litros(V)}: la energía interna sigue en ${joules(2.5 * T)}`, mueve: (e, X) => cv((X - x - A.E.cuello - 15) / kV), pasa: ({ V }, d) => cv(V + d * .25) },
        { nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ T }) => `${kelvins(T)}: ${joules(2.5 * T)}`, mueve: (e, X) => ct((X - x) / k), pasa: ({ T }, d) => ct(T + d * 20) }
      ]
    };
  },
  guion: { de: () => 0, pone: u => ({ V: r2(u < 1 ? mezcla(3, 1.5, u) : u < 2 ? mezcla(1.5, 3, u - 1) : 3), T: Math.round(mezcla(300, 480, clamp(u - 2, 0, 1))) }), pasos: [[0, 200, 900], [1, 2000, 1100], [2, 1700, 1000], [3, 2600, 400]] }
};

/* ---------- Los cuatro signos ---------- */
const SI = { x: 12, y: 14, h: 92, kV: 40, s: 40, DURA: 4.6 };
const signo = {
  inicio: ({ ver: v }) => ({ ver: v, t: 1.55, f: [0, 0] }),
  // En la tele los cuatro van a la misma altura; al leer, los que no llevan nada abajo ocupan menos.
  caja: (modo, { ver: v }) => [0, 0, 220, modo !== 'tele' && (v === 'empuja' || v === 'comprimen') ? 118 : 232],
  arma: (capa, { ver: v }) => {
    const { x, y, h, kV, s, DURA } = SI, c = v === 'entra' || v === 'sale', A = aparato(capa, { x, y, h, kV, largo: 3.8, W: 220, N: 14, r: 4.2, ...(v === 'entra' ? { lumbre: 150 } : v === 'sale' ? { hielo: 150 } : {}) }), f = ficha(capa, s, c ? 'q' : 'w'), fl = sobre(capa, c ? 'tz-flecha' : 'tz-flecha lt-flecha-w', 13), yc = y + h / 2, xq = x + 62, P = { entra: [[xq, 208], [xq, yc]], sale: [[xq, yc], [xq, 208]], empuja: [[x + 46, yc], [196, yc]], comprimen: [[196, yc], [x + 46, yc]] }[v], V = t => v === 'empuja' ? 1.95 + 1.15 * va(t, .8, 3) : v === 'comprimen' ? 3.1 - 1.15 * va(t, .8, 3) : 3.1, d = [0, 1].map(k => Math.sign(P[1][k] - P[0][k]));
    return {
      pinta: ({ t, f: g }) => { const o = seVe(t, DURA, .45), u = va(t, .8, 3), X = mezcla(P[0][0], P[1][0], u), Y = mezcla(P[0][1], P[1][1], u); A.pinta(V(t), 300, g, .6); claro(A.g, o); f.en(X, Y, o * entre(t, .2, .6)); fl(X + d[0] * 23, Y + d[1] * 23, X + d[0] * 49, Y + d[1] * 49); fl.ver(o * entre(t, .5, .8) * (1 - entre(t, 2, 2.4))); },
      corre: ({ t, f: g }, seg) => ({ t: (t + seg) % DURA, f: A.anda(g, V(t), 300, seg) })
    };
  }
};

/* ---------- Las cuentas ----------
   Los cuadritos que entran salen de su fila, pasan por el gas y se quedan ahí, o siguen de largo a la otra fila. Nada se dibuja a ojo: el gas
   va en línea recta de un punto a otro de su gráfica P–V, y su trabajo y su energía interna dan justo lo que dice la cuenta. */
const CU = {
  ejemplo: { Q: 800, W: 300, V: [3, 6.359], T: [300, 500] },
  signos: { Q: -300, W: -500, V: [6, 1.937], T: [300, 380] },
  menos: { Q: 500, W: 200, V: [3, 5.216], T: [300, 420] },
  fija: { Q: 300, W: 300, V: [2, 5.437], T: [300, 300], nota: 'T fija' },
  // De los siete que salen, primero se van los de abajo, para que ninguno pase por encima de otro: [de, a, su lugar, el que le toca].
  frio: { Q: -700, W: -200, V: [3, 2], T: [450, 300], marcas: true, nota: '200 kPa', yq: 352, L: [['w', 'q', 0, 6], ['w', 'q', 1, 5], ['u', 'q', 1, 0], ['u', 'q', 3, 2], ['u', 'q', 4, 4], ['u', 'q', 0, 1], ['u', 'q', 2, 3]].map(([de, a, d, e]) => ({ de, a, d, e })) }
};
function reparto(Q, W) {
  const q = Math.round(Math.abs(Q) / 100), w = Math.round(Math.abs(W) / 100), entra = [...(Q > 0 ? Array(q).fill('q') : []), ...(W < 0 ? Array(w).fill('w') : [])], sale = [...(W > 0 ? Array(w).fill('w') : []), ...(Q < 0 ? Array(q).fill('q') : [])], n = entra.length, m = Math.min(n, sale.length);
  let j = 0; const va_ = { q: 0, w: 0, u: 0 }, llega = { q: 0, w: 0, u: 0 }, L = entra.map((de, i) => ({ de, a: Math.floor((i + 1) * m / n + 1e-9) > Math.floor(i * m / n + 1e-9) ? sale[j++] : 'u' })).map(t => ({ ...t, d: va_[t.de]++, e: llega[t.a]++ }));
  return { L, q, w };
}
const cuenta = {
  inicio: ({ ver: v = 'ejemplo' }) => ({ ver: v, u: 0, f: [0, 0] }),
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, { ver: v }) => {
    const C = CU[v], { L, q, w } = { ...reparto(C.Q, C.W), ...(C.L ? { L: C.L } : {}) }, Vm = Math.max(...C.V), s = 42, x = 30, y = 128, h = 112, cy = y + h / 2, kV = Math.min(330 / Vm, 92), frio = C.Q < 0, A = aparato(capa, { x, y, h, kV, largo: Vm + 26 / kV, ...(frio ? { hielo: 236 } : { lumbre: 236 }) }), xq = x + 6, yq = C.yq || 463 - s - 4, xw = 512 - w * s, yw = 44;
    const W_ = grupo(capa); for (const [X, Y, m, G] of [[xq, yq, q, capa], [xw, yw, w, W_]]) for (let i = 0; i < m; i++) recta(G, X + i * s + ORILLA, Y + ORILLA, s - 2 * ORILLA, s - 2 * ORILLA, 'lt-falta', { rx: 2 });
    const P = C.V.map((q, i) => C.T[i] / q), en = u => { const V = mezcla(...C.V, u); return [V, mezcla(...P, u) * V]; };
    // Adentro, los que se quedan (o los que ya estaban) van en dos filas contra el fondo; los que siguen de largo pasan junto al émbolo.
    const m = L.filter(t => t.a === 'u' || t.de === 'u').length, filas = Math.min(2, m), lugar = (cual, i) => cual === 'q' ? [xq + (i + .5) * s, yq + s / 2] : cual === 'w' ? [xw + (i + .5) * s, yw + s / 2] : [x + 12 + (Math.floor(i / filas) + .5) * s, cy + (i % filas - (filas - 1) / 2) * s];
    // Cada uno hace un solo viaje, sin detenerse, y sale cuando el de antes ya le dejó lugar: por eso dos nunca se enciman. Por abajo se cruza el
    // vidrio derecho; por arriba se sigue la varilla. Los que no se quedan pasan junto al émbolo.
    const DURA = .5, dentro = grupo(A.atras), F = L.map((t, i) => ({ ...t, t0: (1 - DURA) * i / Math.max(1, L.length - 1), dura: t.de === 'w' || t.a === 'w' ? DURA : .34, f: ficha(capa, s, t.de, t.a) }));
    const cara = V => x + V * kV, junto = V => cara(V) - s * .8, afuera = V => [Math.min(500, cara(V) + 60), cy];
    const derecho = (a, b, k) => [mezcla(a[0], b[0], blando(entre(k, .3, .7))), mezcla(a[1], b[1], blando(k))], largo = (a, b, V, k) => ruta([a, [a[0], a[1] - 46], [junto(V), y + h + 30], [junto(V), cy], afuera(V), [b[0], b[1] + 60], b], 40)(k), entra = (a, b, V, k) => ruta([a, [a[0], a[1] + 60], afuera(V), [junto(V), cy], [b[0] + 60, b[1]], b], 40)(k);
    rotulo(capa, xq + q * s + 14, yq + s / 2 + 8, `Q = ${joules(C.Q)}`, 'lt-lee lt-lee--acento', der); const lw = rotulo(capa, 510, yw - 14, `W = ${joules(C.W)}`, 'lt-lee', izq), lu = rotulo(capa, x, y - 26, `ΔU = ${joules(C.Q - C.W)}`, 'lt-lee lt-lee--acento', der); if (C.marcas) for (const q of C.V) { linea(capa, x + q * kV, y - 12, x + q * kV, y - 24, 'lt-eje'); rotulo(capa, x + q * kV, y - 31, litros(q), 'lt-lee'); } if (C.nota) rotulo(capa, 510, y + h + 46, C.nota, 'lt-lee', izq);
    return {
      pinta: ({ u, f }) => {
        const [V, T] = en(blando(u)); A.pinta(V, T, f, frio ? 0 : .7); claro(lu, va(u, .85, 1)); if (C.marcas) { claro(lw, entre(u, 0, .05)); claro(W_, entre(u, 0, .05)); }
        F.forEach(t => {
          const k = entre(u, t.t0, t.t0 + t.dura), a = lugar(t.de, t.d), b = lugar(t.a, t.e), q = t.a === 'w' ? largo(a, b, V, blando(k)) : t.de !== 'w' ? derecho(a, b, k) : t.a === 'u' ? entra(a, b, V, blando(k)) : largo(b, a, V, 1 - blando(k));
          t.f.en(...q, C.marcas ? entre(u, 0, .05) : 1); t.f.tono(t.a === 'u' ? va(k, .62, .95) : t.de === 'u' ? va(k, .12, .5) : va(k, .4, .62)); const si = q[0] > x && q[0] < cara(V) - s / 2 && Math.abs(q[1] - cy) < h / 2; if (t.si !== si) { (si ? dentro : capa).append(t.f.g); t.si = si; }
        });
      },
      corre: ({ u, f }, seg) => ({ f: A.anda(f, ...en(blando(u)), seg) })
    };
  },
  guion: { de: () => 0, pone: u => ({ u: r5(u) }), pasos: [[0, 0, 1000], [1, 7200, 300]] }
};

/* En los ejemplos, lo que se pregunta se dibuja hasta que se revela la respuesta: «m» lo pide (abajo, donde arrancan las piezas). Al leer, corre
   en cuanto se ve. */
const alRevelar = ({ u, m }, seg, modo, dura) => (m || modo !== 'tele') && u < 1 ? { u: r5(Math.min(1, u + seg / dura)) } : {};
const enfria = {
  ...cuenta, guion: null, inicio: { ver: 'frio', u: 0, m: 0, f: [0, 0] }, caja: () => [0, 8, 519, 392],
  arma: (capa, e0, modo) => { const P = cuenta.arma(capa, { ver: 'frio' }, modo); return { ...P, corre: (e, seg) => ({ ...P.corre(e, seg), ...alRevelar(e, seg, modo, 7.6) }) }; }
};

/* ---------- W = PΔV ----------
   El rectángulo va de V_1 a V_2, sobre cuadritos de 100 J; el cilindro, debajo, a la misma escala. */
const TR = { s: 66, x: 64, y: 228, V1: 1, yc: 280, h: 92 };
const trabajo = {
  inicio: { P: 200, V: 1, f: [0, 0] },
  final: { V: 4 },
  caja: () => [0, 0, 519, 400],
  arma: capa => {
    const { s, x, y, V1, yc, h } = TR, a = recta(capa, x + V1 * s, 0, 0, 0, 'lt-area'), P = plano(capa, { x, y, s, V: 5, P: 300, VV: [1, 2, 3, 4, 5], PP: [100, 200, 300] }), o = recta(capa, x + V1 * s, 0, 0, 0, 'lt-borde'), r = linea(capa, x + V1 * s, 0, 0, 0, 'lt-curva'), g = traza(capa, null, 'lt-guia'), hilo = traza(capa, null, 'lt-hilo'), A = aparato(capa, { x, y: yc, h, kV: s, largo: 5.24, N: 34, r: 4.8 }), l = rotulo(capa, 0, 0, '', 'lt-grande'); traza(capa, `M${x + V1 * s} ${y + 34}V${yc + h}`, 'lt-antes');
    const cp = v => ({ P: imana(clamp(redondea(v, 5), 50, 300), [50, 100, 150, 200, 250, 300], 9) }), cv = V => ({ V: imana(clamp(r2(V), V1, 5), [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], .1) });
    return {
      pinta: ({ P: p, V, f }) => { const Y = y - p / 100 * s, w = (V - V1) * s, X = x + V * s; for (const n of [a, o]) pon(n, { y: r2(Y), width: r2(Math.max(.1, w)), height: r2(y - Y) }); pon(r, { y1: r2(Y), y2: r2(Y), x2: r2(X) }); pon(g, { d: `M${x} ${r1(Y)}H${x + V1 * s}` }); pon(hilo, { d: `M${r1(X)} ${y + 32}V${A.arriba + 6}` }); A.pinta(V, p * V / 2, f); escribe(l, joules(p * (V - V1))); pon(l, { x: r1(x + V1 * s + w / 2), y: r1((y + Y) / 2 + 11) }); claro(l, Math.min(entre(w, 88, 104), entre(y - Y, 40, 56))); despeja(P.np, p, s / 100); },
      corre: ({ P: p, V, f }, seg) => ({ f: A.anda(f, V, p * V / 2, seg) }),
      asas: [
        { nombre: 'La presión', en: ({ P: p }) => [x, y - p / 100 * s], ...TOMA, zona: { x: -26, y: -24, width: 92, height: 48 }, dicho: ({ P: p, V }) => `${p} kPa: ${joules(p * (V - V1))}`, mueve: (e, X, Y) => cp((y - Y) / s * 100), pasa: ({ P: p }, d) => cp(p + d * 50) },
        { nombre: 'El émbolo', en: ({ V }) => A.mango(V), ...TOMA, zona: { x: -34, y: -46, width: 130, height: 92 }, dicho: ({ P: p, V }) => `${litros(V)}: ${joules(p * (V - V1))}`, mueve: (e, X) => cv((X - x - A.E.cuello - 15) / s), pasa: ({ V }, d) => cv(V + d * .5) }
      ]
    };
  },
  dice: ({ P, V }) => ({ cuenta: `${P} × ${num(V - 1, 2)} = ${joules(P * (V - 1))}` }),
  todos: e => [{ ...e, P: 250, V: 3.5 }],
  guion: { de: () => 1, pone: V => ({ V: r2(V) }), pasos: [[1, 300, 1000], [4, 3800, 400]] }
};
/* ---------- De dónde sale W = PΔV ----------
   Un émbolo de área A, empujado una distancia d: lo que recorre es un cilindro de volumen Ad, que es lo que creció el gas. */
const FU = { x0: 34, x1: 132, xf: 486, y: 176, ry: 104, rx: 30, MAX: 190 };
const fuerza = {
  inicio: { d: 0 },
  final: { d: 170 },
  caja: () => [0, 0, 519, 372],
  arma: capa => {
    const { x0, x1, xf, y, ry, rx, MAX } = FU, cuerpo = (a, b) => `M${r1(a)} ${y - ry}H${r1(b)}A${rx} ${ry} 0 0 1 ${r1(b)} ${y + ry}H${r1(a)}A${rx} ${ry} 0 0 1 ${r1(a)} ${y - ry}Z`, e = 20;
    crea('ellipse', { cx: xf, cy: y, rx, ry, class: 'lt-tubo lt-tubo--fondo' }, capa); traza(capa, cuerpo(x0, x1), 'lt-aire'); const v = traza(capa, null, 'lt-barrido'), G = (crea('ellipse', { cx: x1, cy: y, rx, ry, class: 'lt-antes' }, capa), grupo(capa)); traza(G, cuerpo(0, e), 'lt-metal'); crea('ellipse', { cx: e, cy: y, rx, ry, class: 'lt-cara' }, G);
    traza(capa, `M${xf} ${y - ry}H${x0}A${rx} ${ry} 0 0 0 ${x0} ${y + ry}H${xf}`, 'lt-tubo'); rotulo(capa, (x0 + x1) / 2 - 6, y + 13, 'P', 'lt-letra'); const la = rotulo(capa, 0, y + 14, 'A', 'lt-letra lt-letra--metal'), f = sobre(capa, 'tz-flecha', 20), lf = rotulo(capa, 0, y - 20, 'F', 'lt-letra', der), c = cota(capa, { dy: 40, letra: 'lt-letra' }), lv = rotulo(capa, 0, y + 14, 'Ad', 'lt-letra');
    const pone = d => ({ d: imana(clamp(r1(d), 0, MAX), [0, 170], 5) });
    return {
      pinta: ({ d }) => { const X = x1 + d; pon(v, { d: d > 1 ? cuerpo(x1, X) : null }); lleva(G, X, 0); pon(la, { x: r1(X + e) }); f(X + e + rx + 6, y, X + e + rx + 92, y); pon(lf, { x: r1(X + e + rx + 34) }); c(x1, y + ry + 26, X, y + ry + 26, 'd'); claro(c.g, entre(d, 14, 30)); pon(lv, { x: r1(x1 + d / 2 - 6) }); claro(lv, entre(d, 120, 134)); },
      asas: [{ nombre: 'El émbolo', en: ({ d }) => [x1 + d + e, y + ry - 22], ...TOMA, zona: { x: -40, y: -190, width: 90, height: 220 }, dicho: ({ d }) => `Recorre ${Math.round(d / 17)} cm`, mueve: (q, X) => pone(X - x1 - e), pasa: ({ d }, p) => pone(d + p * 17) }]
    };
  },
  guion: { de: () => 0, pone: d => ({ d: r1(d) }), pasos: [[0, 300, 900], [170, 3000, 400]] }
};

/* ---------- Un joule ----------
   A 1 kPa, un émbolo de 10 cm por 10 cm empuja con 10 N: carga 1 kg. Si lo sube 10 cm, creció 1 L e hizo 1 J, lo mismo que subir 1 m una
   manzana de 100 g. */
const UN = { l: 176, x: 80, y: 372, xm: 442, y0: 372, y1: 92 };
const uno = {
  inicio: { u: 0 },
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e0, modo) => {
    const { l, x, y, xm, y0, y1 } = UN, dx = 40, dy = 30, a = traza(capa, null, 'lt-aire'), b = traza(capa, null, 'lt-aire lt-aire--lado'), P = grupo(capa), n = 'torca-pesa'; traza(P, `M${x} 0h${l}l${dx} ${-dy}h${-l}Z`, 'lt-cara'); traza(P, `M${x} 0h${l}v10h${-l}Z`, 'lt-metal'); traza(P, `M${x + l} 0l${dx} ${-dy}v10l${-dx} ${dy}Z`, 'lt-metal');
    const w = 96, h = ilustra(P, n, x + l / 2 + dx / 2 - w / 2, 0, w).h; pon(P.lastChild, { y: r1(-h - dy / 2 + 5) }); rotulo(P, x + l / 2 + dx / 2, -dy / 2 - h * .3, '1 kg', 'lt-kilo'); traza(capa, `M${x} ${y - l - 20}V${y}H${x + l}V${y - l - 20}M${x + l} ${y}l${dx} ${-dy}V${y - l - dy - 20}`, 'lt-tubo'); traza(capa, `M${x} ${y}l${dx} ${-dy}V${y - l - dy - 20}M${x + dx} ${y - dy}h${l}`, 'lt-tubo lt-tubo--fondo');
    const c = cota(capa, { lado: -1, dx: 14, letra: 'lt-lee' }), d = cota(capa, { dy: 32, letra: 'lt-lee' }); d(x, y + 18, x + l, y + 18, '10 cm'); const L = rotulo(capa, x + l / 2, y - 60, '1 L a 1 kPa', 'lt-lee lt-lee--acento');
    const M = grupo(capa), I = IL['potencia-manzana'], mw = 58, mh = mw * I.de[1] / I.de[0]; const hilo = linea(M, 0, -600, 0, -mh + 10, 'lt-cuerda'); ilustra(M, 'potencia-manzana', -mw / 2, -mh, mw); linea(capa, xm - 58, y0, xm + 58, y0, 'lt-eje'); const e = cota(capa, { letra: 'lt-lee' }), corta = grupo(e.g); recta(corta, -5, -6, 10, 12, 'lt-tapa'); traza(corta, 'M-9 -3L9 -9M-9 9L9 3', 'tz-cota'); rotulo(capa, xm, y0 + 50, '100 g', 'lt-lee'); rotulo(capa, (x + l + dx + xm) / 2 - 4, 236, '1 J', 'lt-grande');
    return { pinta: ({ u }) => { const s = u * l, Y = y - s; pon(a, { d: s > .5 ? `M${x} ${r1(Y)}H${x + l}V${y}H${x}Z` : null }); pon(b, { d: s > .5 ? `M${x + l} ${r1(Y)}l${dx} ${-dy}V${y - dy}l${-dx} ${dy}Z` : null }); lleva(P, 0, Y); c(x - 14, y, x - 14, Y, u > .4 ? '10 cm' : ''); claro(c.g, entre(u, .85, 1)); claro(L, entre(s, 90, 130)); const m = y0 - u * (y0 - y1); lleva(M, xm, m); if (modo !== 'tele') pon(hilo, { y1: r1(6 - m) }); e(xm + 44, y0, xm + 44, m, '1 m'); lleva(corta, xm + 44, (y0 + m) / 2 + 58); claro(e.g, entre(u, .85, 1)); } };
  },
  guion: { de: () => 0, pone: u => ({ u: r5(u) }), pasos: [[0, 300, 1000], [1, 4200, 400]] }
};

/* ---------- Los cuatro procesos ----------
   El mismo gas sale siempre de 3 L a 100 kPa. En cada uno, su punto recorre su curva y deja abajo el trabajo. */
const PR = {
  p: { en: u => [mezcla(3, 5, u), 100] }, v: { en: u => [3, mezcla(100, 500 / 3, u)] }, t: { en: u => { const V = mezcla(3, 5.84, u); return [V, 300 / V]; } }, a: { en: u => { const V = mezcla(3, 6.51, u); return [V, 100 * (3 / V) ** 1.4]; } }
};
const proceso = {
  inicio: ({ ver: v, icono }) => ({ ver: v, t: icono ? 3.4 : 1.6 }),
  caja: (modo, { icono }) => icono ? [-4, -4, 128, 128] : [0, 0, 232, 236],
  arma: (capa, { ver: v, icono }) => {
    const x = icono ? 4 : 30, y = icono ? 116 : 194, kV = icono ? 16.4 : 27.5, kP = icono ? .62 : 1.02, { en } = PR[v], P = u => { const [V, p] = en(u); return [x + V * kV, y - p * kP]; }, a = traza(capa, null, 'lt-area'); if (v === 'a') { const L = []; for (let V = 3; V <= 6.8; V += .1) L.push([x + V * kV, y - 300 / V * kP]); traza(capa, camino(...L), 'lt-antes'); }
    const c = traza(capa, null, 'lt-curva'), W = icono ? 116 : 226; linea(capa, x, y, W, y, 'lt-eje'); linea(capa, x, y, x, icono ? 0 : 8, 'lt-eje'); if (!icono) { rotulo(capa, x - 12, 24, 'P', 'lt-lee', izq); rotulo(capa, W - 6, y + 30, 'V', 'lt-lee', izq); }
    circulo(capa, ...P(0), icono ? 6 : 6.5, 'lt-hueco'); const pt = circulo(capa, 0, 0, icono ? 7 : 8, 'lt-punto');
    const hace = u => { const L = Array.from({ length: 31 }, (_, j) => P(u * j / 30)), [X, Y] = L[30]; pon(c, { d: camino(...L) }); pon(a, { d: Math.abs(X - L[0][0]) > .5 ? `${camino(...L)}V${y}H${r1(L[0][0])}Z` : null }); pon(pt, { cx: r2(X), cy: r2(Y) }); };
    if (icono) { hace(1); return VACIO; } return { pinta: ({ t }) => hace((1 - Math.cos(t * TAU / 6.8)) / 2), corre: vuelve(6.8) };
  }
};

/* ---------- La bomba de bicicleta ----------
   Un golpe rápido: el aire pasa de 0.3 L a la tercera parte sin tiempo de soltar calor. T = 300 (0.3/V)^0.4: llega a 466 K, 193 °C. Junto, el
   aire de adentro, con el cilindro de siempre parado: su émbolo va a la misma altura relativa que el mango. */
const BM = { k: .32, xb: 84, y: 456, H: 158, x: 238, h: 112, L: 372, xt: 452, kt: 1.32 };
const adiab = V => 300 * (.3 / V) ** .4;
const bomba = {
  inicio: { V: .3, f: [0, 0] },
  final: { V: .1 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { k, xb, y, H, x, h, L, xt, kt } = BM, C = IL['termo-bomba-cuerpo'], M = IL['termo-bomba-mango'], y0 = y - C.de[1] * k, boca = y0 + C.boca[1] * k, m = grupo(capa); ilustra(m, 'termo-bomba-mango', -M.eje[0] * k, -M.eje[1] * k, M.de[0] * k); ilustra(capa, 'termo-bomba-cuerpo', xb - C.boca[0] * k, y0, C.de[0] * k);
    const mango = V => boca - 13 - H * V / .3, A = aparato(crea('g', { transform: `translate(${x} ${y}) rotate(-90)` }, capa), { x: 14, y: 0, h, kV: L / .3, largo: .318, W: y + 4, N: 26, r: 5 }), yt = y - 26;
    const t = termometro(capa, { x: xt, y: yt, k: kt, max: 473 + 24, desde: 273, marcas: [273, 323, 373, 423, 473], dice: v => String(v - 273), pie: true }), lt = rotulo(capa, xt + 18, 0, '', ACENTO, der), f = sobre(capa, 'tz-flecha lt-flecha-w', 18), lw = rotulo(capa, xb + 94, 0, 'W', 'lt-letra', der); rotulo(capa, xt + 18, yt - 224 * kt - 22, '°C', 'lt-nombre', der);
    const pone = V => ({ V: r5(clamp(V, .1, .3)) });
    return {
      pinta: ({ V, f: g }) => { const T = adiab(V), Y = mango(V); lleva(m, xb, Y); A.pinta(V, T, g); t(T); escribe(lt, num(T - 273, 0)); pon(lt, { y: r1(yt - (T - 273) * kt + 7) }); despeja(t.N, T, kt); f(xb + 80, Y - 26, xb + 80, Y + 40); pon(lw, { y: r1(Y + 20) }); },
      corre: ({ V, f: g }, seg) => ({ f: A.anda(g, V, adiab(V), seg) }),
      asas: [{ nombre: 'El mango', en: ({ V }) => [xb, mango(V)], ...TOMA, zona: { x: -76, y: -36, width: 152, height: 72 }, dicho: ({ V }) => `${num(V, 2)} L: ${num(adiab(V) - 273, 0)} °C`, mueve: (e, a, b) => pone((boca - 13 - b) / H * .3), pasa: ({ V }, d) => pone(V + d * .02) }]
    };
  },
  guion: { de: () => .3, pone: V => ({ V: r5(V) }), pasos: [[.3, 0, 1500], [.1, 800, 2600], [.3, 1500, 1200], [.1, 800, 300]] }
};

/* ---------- El área bajo la curva ----------
   A temperatura fija, PV = 300 J. El trabajo de 1 L a V es 300 ln V: se cuentan los cuadritos que quedan bajo la curva. */
const AR = { s: 62, x: 66, y: 226, c: 300 };
const area = {
  inicio: { V: 1.5, f: [0, 0] },
  final: { V: 3 },
  caja: () => [0, 0, 519, 400],
  arma: capa => {
    const { s, x, y, c } = AR, P = v => [x + v * s, y - c / v / 100 * s], a = traza(capa, null, 'lt-area'), b = (plano(capa, { x, y, s, V: 6, P: 300, VV: [1, 2, 3, 4, 5, 6], PP: [100, 200, 300] }), traza(capa, null, 'lt-borde')), L = []; for (let v = 1; v <= 6.12; v += .04) L.push(P(v)); traza(capa, camino(...L), 'lt-curva'); const hilo = traza(capa, null, 'lt-hilo'), A = aparato(capa, { x, y: y + 52, h: 92, kV: s, largo: 6.24, N: 30, r: 4.8 }), l = rotulo(capa, x + 6 * s, y - 2.55 * s, '', 'lt-grande', izq); rotulo(capa, x + 6 * s, y - 1.95 * s, 'PV = 300 J', ACENTO, izq);
    const pone = V => ({ V: imana(clamp(r2(V), 1, 6), [1, 2, 3, 4, 5, 6], .06) });
    return {
      pinta: ({ V, f }) => { const Q = []; for (let i = 0; i <= 40; i++) Q.push(P(mezcla(1, V, i / 40))); const d = `${camino(...Q)}V${y}H${r1(P(1)[0])}Z`; for (const q of [a, b]) pon(q, { d }); A.pinta(V, 300, f); pon(hilo, { d: `M${r1(x + V * s)} ${y + 32}V${A.arriba + 6}` }); escribe(l, `W = ${joules(c * Math.log(V))}`); },
      corre: ({ V, f }, seg) => ({ f: A.anda(f, V, 300, seg) }),
      asas: [{ nombre: 'El volumen', en: ({ V }) => P(V), ...TOMA, zona: { x: -26, y: -26, width: 52, height: 90 }, dicho: ({ V }) => `De 1 L a ${litros(V)}: ${joules(c * Math.log(V))}`, mueve: (e, X) => pone((X - x) / s), pasa: ({ V }, d) => pone(V + d * .25) }, { nombre: 'El émbolo', en: ({ V }) => A.mango(V), ...TOMA, zona: { x: -34, y: -46, width: 110, height: 92 }, dicho: ({ V }) => litros(V), mueve: (e, X) => pone((X - x - A.E.cuello - 15) / s), pasa: ({ V }, d) => pone(V + d * .25) }]
    };
  },
  guion: { de: () => 1, pone: V => ({ V: r2(V) }), pasos: [[1, 0, 900], [6, 5200, 900], [3, 2200, 300]] }
};

/* ---------- Solo, de lo caliente a lo frío ----------
   Los cuadritos del café se van al aire sin ayuda. Para sacar dos del refrigerador hace falta uno de trabajo, y atrás salen los tres. */
const NA = { s: 34, DURA: 9, xt: 0, yt: 292, wt: 176, xr: 214, yr: 58, hr: 398 };
const natural = {
  inicio: { t: 5.2 },
  final: { t: 6.6 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { s, DURA, xt, yt, wt, xr, yr, hr } = NA, I = IL['termo-refrigerador'], q = hr / I.de[1], R = p => [xr + (p[0] - 36) * .72 * q, yr + (p[1] - 18) * .72 * q]; ilustra(capa, 'termo-refrigerador', xr, yr, I.de[0] * q); const T = IL['calor-taza'], kt = wt / T.de[0], boca = [xt + T.boca[0] * kt + 6, yt + T.boca[1] * kt + 8];
    // El café: uno cada segundo y medio; suben, se abren a los lados y se pierden en el aire.
    const E = Array.from({ length: 6 }, (_, i) => ({ f: ficha(capa, s), r: ruta([[boca[0] + (i % 3 - 1) * 26, boca[1] + 20], [boca[0] + (i % 3 - 1) * 34, yt - 60], [boca[0] + (i % 3 - 1) * 52 - 6, yt - 236 + (i * 5 % 3) * 26]], 60), t: i * DURA / 6 })); ilustra(capa, 'calor-taza', xt, yt, wt);
    // En el refrigerador, los tres pasan por el compresor uno tras otro, sin detenerse: uno que sacó de adentro, el de trabajo y el otro.
    const baja = [[440, 265], [655, 330], [718, 420], [718, 1130], [655, 1190], [700, 1300], [785, 1300]], sube = v => [[905, 1290], [905, v], [1035, v - 26], [1190, v - 60]], v = 125, via = (llega, alto, b) => ({ f: ficha(capa, s, b ? 'w' : 'q', b), p: aPaso(ruta([...llega, ...sube(alto)].map(R), 14), v), c: ruta(llega.map(R), 14).largo }), D = [via([[330, 660], [430, 640], ...baja], 420), via([[1160, 1420], [900, 1400], [785, 1300]], 700, 'q'), via([[430, 960], ...baja], 980)], w = D[1], lw = rotulo(capa, 0, 0, 'W', 'lt-lee'); D.forEach((q, i) => { q.t = .3 + (D[0].c - q.c) / v + i * .85; });
    return {
      pinta: ({ t }) => {
        E.forEach(({ f, r, t: t0 }) => { const u = ((t - t0) % DURA + DURA) % DURA / 5; f.en(...r(u), u < 1 ? entre(u, .04, .16) * (1 - entre(u, .55, 1)) : 0); });
        const o = seVe(t, DURA, .3); D.forEach(({ f, p, c, t: t0 }) => { const d = p.u(t - t0) * p.largo; f.en(...p.en(t - t0), Math.min(o, entre(t, t0 - .3, t0 + .1)) * (1 - entre(d, p.largo - 62, p.largo))); f.tono(va(d, c - 8, c + 34)); });
        const [X, Y] = w.p.en(t - w.t), d = w.p.u(t - w.t) * w.p.largo; pon(lw, { x: r1(X), y: r1(Y - s / 2 - 9) }); claro(lw, entre(t, w.t - .3, w.t) * (1 - entre(d, w.c * .3, w.c * .5)));
      },
      corre: vuelve(DURA)
    };
  }
};
/* ---------- Cuatro máquinas de verdad ----------
   De cada diez cuadritos de calor, cuántos hace trabajo cada una: lo demás lo tira. */
const MA = [['máquina de vapor antigua', 1, 'termo-vapor-chica', 118], ['motor de gasolina', 3, 'crv', 116], ['motor diésel', 4, 'trabajo-camion', 104], ['central de gas', 6, 'termo-central', 116]], RE = { x: 140, s: 30, alto: 114 };
const reales = {
  inicio: { u: 0 },
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { x, s, alto } = RE, L = MA.map(([t, n, img, w], i) => {
      const y = i * alto, piso = y + 104; rotulo(capa, x, y + 40, t, '', der); if (img === 'crv') cocheLado(capa, w / 4.6).pon(w / 2 + 2, piso, 0); else { const [W, H] = IL[img].de; ilustra(capa, img, 0, piso - w * H / W, w); }
      const F = Array.from({ length: 10 }, (_, j) => { const f = ficha(capa, s, 'q', 'w'); f.en(x + (j + .5) * s, y + 72); return f; }); return { F, n, i, p: rotulo(capa, 517, y + 80, `≈ ${n * 10} %`, 'lt-lee', izq) };
    });
    return { pinta: ({ u }) => L.forEach(({ F, n, i, p }) => { F.forEach((f, j) => f.tono(j < n ? va(u, i * .2 + j * .045, i * .2 + j * .045 + .1) : 0)); claro(p, va(u, i * .2 + n * .045, i * .2 + n * .045 + .12)); }) };
  },
  guion: { de: () => 0, pone: u => ({ u: r5(u) }), pasos: [[0, 0, 700], [1, 5600, 300]] }
};

/* ---------- La de Carnot ----------
   Dos columnas de cuadritos paradas junto al termómetro: cada uno mide 100 K. Lo que queda arriba de la fuente fría se puede volver trabajo;
   lo de abajo, hasta 0 K, se tira. Por eso e = 1 − T_f/T_c, y por eso las temperaturas se cuentan desde el cero absoluto. */
const CT = { s: 66, xt: 66, x: 96, y: 440 };
const carnot = {
  inicio: ({ ver: v = 'par' }) => ({ ver: v, c: 500, f: v === 'cero' ? 300 : 500 }),
  final: ({ ver: v }) => ({ f: v === 'cero' ? 20 : 300 }),
  caja: () => [0, 0, 519, 463],
  arma: (capa, { ver: v }) => {
    const { s, xt, x, y } = CT, k = s / 100, t = termometro(capa, { x: xt, y, k, max: 612, marcas: [0, 100, 200, 300, 400, 500, 600], pie: true, lado: -1 }), W = grupo(capa), U = [0, 1].map(i => tira(capa, { x: x + i * s, y, s, n: 6, dir: [0, -1], huecos: false })), S = [0, 1].map(i => tira(W, { x: x + i * s, y: 0, s, n: 6, dir: [0, -1], tono: 'w', huecos: false })), xl = x + 2 * s + 16; rotulo(capa, xt - 14, y - 612 * k - 22, 'K', 'lt-nombre', izq);
    const raya = linea(capa, xt, 0, xl + 150, 0, 'lt-corte'), lc = rotulo(capa, xl, 0, '', 'lt-lee lt-lee--acento', der), lf = rotulo(capa, xl, 0, '', 'lt-lee lt-lee--acento', der), lw = rotulo(capa, xl, 0, '', 'lt-lee', der), lq = rotulo(capa, xl, 0, '', 'lt-lee', der); if (v === 'par') { const n = 'termo-carnot', [a, b] = IL[n].de, w = 142; capa.prepend(ilustra(capa, n, 519 - w, y + 6 - w * b / a, w).i); }
    const cc = (e, T) => ({ c: imana(clamp(redondea(T, 5), e.f + 20, 600), [400, 500, 600], 11) }), cf = (e, T) => ({ f: imana(clamp(redondea(T, 5), v === 'cero' ? 10 : 100, e.c), [100, 200, 300, 400], 9) });
    return {
      pinta: ({ c, f }) => {
        const yc = y - c * k, yf = y - f * k; t(c); for (const q of U) q(f / 100); lleva(W, 0, yf); for (const q of S) q((c - f) / 100); pon(raya, { y1: r2(yf), y2: r2(yf) }); escribe(lc, `T_c = ${c} K`); escribe(lf, `T_f = ${f} K`); pon(lc, { y: r1(yc + 8) }); pon(lf, { y: r1(yf - 9) }); claro(lf, entre(yf - yc, 34, 44)); claro(raya, entre(yf - yc, 4, 14));
        escribe(lw, `W = ${joules((c - f) * 2)}`); pon(lw, { y: r1((yc + yf) / 2 + 8) }); claro(lw, entre(yf - yc, 78, 92)); escribe(lq, `Q_f = ${joules(f * 2)}`); pon(lq, { y: r1((yf + y) / 2 + 10) }); claro(lq, entre(y - yf, 58, 70)); for (const [n, q] of t.N) claro(q, 1);
      },
      asas: [
        { nombre: 'La fuente fría', en: ({ f }) => [x + s, y - f * k], ...TOMA, zona: { x: -s, y: -22, width: 2 * s, height: 44 }, dicho: ({ c, f }) => `${f} K: ${Math.round((1 - f / c) * 100)} %`, mueve: (e, X, Y) => cf(e, (y - Y) / k), pasa: (e, d) => cf(e, e.f + d * 25) },
        ...(v === 'cero' ? [] : [{ nombre: 'La fuente caliente', en: ({ c, f }) => c - f > 45 ? [x + s, y - c * k] : null, ...TOMA, zona: { x: -s, y: -28, width: 2 * s, height: 40 }, dicho: ({ c, f }) => `${c} K: ${Math.round((1 - f / c) * 100)} %`, mueve: (e, X, Y) => cc(e, (y - Y) / k), pasa: (e, d) => cc(e, e.c + d * 25) }])
      ]
    };
  },
  dice: ({ c, f }) => ({ e: `${Math.round((1 - f / c) * 100)}&nbsp;%`, f: String(f), c: String(c) }),
  todos: e => [{ ...e, c: 500, f: 300 }],
  guion: { de: ({ f }) => f, pone: f => ({ f: Math.round(f) }), pasos: [[500, 0, 900], [300, 3000, 400]] }
};
// Sin fuente fría a 0 K no hay 100 %: baja y baja, y nunca llega.
const casi = { ...carnot, final: { f: 20 }, guion: { de: () => 300, pone: f => ({ f: Math.round(f) }), pasos: [[300, 200, 1300], [100, 2600, 900], [20, 2600, 400]] } };

/* ---------- Carnot, en kelvin ----------
   Los mismos 100 grados de diferencia, contados desde 0 °C y desde 0 K: 100 de 127 o 100 de 400. */
const grados_ = {
  inicio: { u: 0 },
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const y = 440, k = 1, w = 118, xt = 252, Y = T => y - T * k, t = termometro(capa, { x: xt, y, k, max: 410, marcas: [], pie: true }); t(400);
    for (const T of [0, 273, 300, 400]) { linea(capa, xt - 13, Y(T), xt - 7, Y(T), 'lt-eje'); linea(capa, xt + 7, Y(T), xt + 13, Y(T), 'lt-eje'); const dy = T === 273 ? 13 : T === 300 ? 0 : 6; rotulo(capa, xt - 18, Y(T) + dy, String(T - 273), NUM, izq); rotulo(capa, xt + 18, Y(T) + dy, String(T), NUM, der); } rotulo(capa, xt - 18, Y(400) - 22, '°C', 'lt-lee', izq); rotulo(capa, xt + 18, Y(400) - 22, 'K', 'lt-lee', der);
    const hace = (x, T0, mal) => { const a = recta(capa, x, 0, w, 0, mal ? 'lt-mal' : 'lt-c lt-q'), b = recta(capa, x, 0, w, 0, mal ? 'lt-mal lt-mal--w' : 'lt-c lt-w'); return u => { pon(a, { y: r2(Y(300)), height: r2((300 - T0) * k * u) }); pon(b, { y: r2(Y(400)), height: r2(100 * k) }); }; }, A = hace(55, 273, true), B = hace(346, 0, false);
    const la = [rotulo(capa, 114, Y(273) + 30, '100 de 127', 'lt-nombre'), rotulo(capa, 114, Y(273) + 60, '≈ 79 %', 'lt-lee lt-lee--mal')], lb = [rotulo(capa, 405, Y(150) - 4, '100 de 400', 'lt-en-q'), rotulo(capa, 405, Y(150) + 28, '25 %', 'lt-en-q lt-en-q--fuerte')];
    return { pinta: ({ u }) => { const p = va(u, 0, .35), q = va(u, .45, .9); A(p); B(q); for (const l of la) claro(l, p); for (const l of lb) claro(l, va(u, .8, 1)); } };
  },
  guion: { de: () => 0, pone: u => ({ u: r5(u) }), pasos: [[0, 0, 700], [1, 5200, 300]] }
};

/* ---------- La gota de tinta ----------
   Se reparte sola por todo el vaso y nunca se vuelve a juntar. La nube crece como la raíz del tiempo, que es como se difunde. */
const TI = { w: 300, x: 109, y: 82, N: 190, DURA: 15 };
const tinta = {
  inicio: { t: .2 },
  final: { t: 5 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { w, x, y, N, DURA } = TI, n = 'fluidos-vaso-agua', I = IL[n], k = w / I.de[0], a = azar(9), agua = v => [x + mezcla(I.arriba[0], I.abajo[0], v) * k, x + mezcla(I.arriba[1], I.abajo[1], v) * k, y + mezcla(I.arriba[2], I.abajo[2], v) * k]; ilustra(capa, n, x, y, w);
    const G = grupo(capa), cx = x + (I.arriba[0] + I.arriba[1]) / 2 * k, y0 = agua(0)[2], P = Array.from({ length: N }, (_, i) => { const u = (i + .5) * .8191725134 % 1, v = (i + .5) * .6710436067 % 1, [l, r, yy] = agua(.03 + .95 * v), g = TAU * a(), d = 9 * Math.sqrt(a()), f = [a() * TAU, a() * TAU, 1 + a(), 1 + a()]; return { b: circulo(G, 0, 0, 4.4, 'lt-tinta'), de: [cx + d * Math.cos(g), y0 + 26 + d * Math.sin(g)], a: [mezcla(l + 8, r - 8, u), yy], f, z: .75 + .5 * a() }; });
    const gota = traza(capa, 'M0 -11C5 -3 8 1 8 5A8 8 0 0 1 -8 5C-8 1 -5 -3 0 -11Z', 'lt-tinta lt-tinta--gota'), D = IL['termo-gotero'], kg = 122 / D.de[1]; ilustra(capa, 'termo-gotero', cx - D.de[0] * kg / 2, y0 - 27 - 122, D.de[0] * kg);
    return {
      pinta: ({ t }) => {
        const o = 1 - entre(t, DURA - .9, DURA), c = entre(t, .9, 1.25); claro(gota, t < 1.25 ? 1 : 0); if (t < 1.25) pon(gota, { transform: `translate(${r1(cx)} ${r1(y0 - 20 + 28 * c * c)}) scale(${r2(blando(entre(t, 0, .9)))})` });
        const e = Math.max(0, t - 1.25), s = Math.sqrt(Math.min(1, e / 10)); claro(G, t > 1.25 ? o : 0);
        P.forEach(({ b, de, a: q, f, z }) => { const g = Math.min(1, s * z * 1.12), m = 7 * Math.min(1, e); pon(b, { cx: r2(mezcla(de[0], q[0], g) + m * Math.sin(f[0] + e * f[2] * .7) * g), cy: r2(Math.max(y0 + 5, mezcla(de[1], q[1], g) + m * Math.cos(f[1] + e * f[3] * .7) * g - (1 - Math.min(1, e / .35)) * 20)) }); });
      },
      corre: vuelve(DURA)
    };
  }
};

/* ---------- La tercera ley ----------
   Una escalera hacia el frío: cada escalón es diez veces menos. Se puede bajar siempre otro, y 0 K no está en ninguno. */
const ES = { x: 128, y: 34, k: 30.5, T0: Math.log10(300) };
const FRIOS = [[273, 'hielo, 273 K', 'termo-hielos', 92], [77, 'nitrógeno líquido, 77 K', 'termo-nitrogeno', 64], [1, 'nebulosa del Bumerán, 1 K', '', 0], [3.8e-11, 'récord de laboratorio', '', 0]];
const enK = T => T >= 99.5 ? String(Math.round(T)) : T >= 9.95 ? num(T, 0) : T >= .995 ? num(T, 1) : T.toFixed(Math.ceil(-Math.log10(T) - 1e-9));
const escalera = {
  inicio: { p: Math.log10(300) },
  final: { p: -10.4 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { x, y, k, T0 } = ES, Y = p => y + (T0 - p) * k; linea(capa, x, Y(T0) - 12, x, 463, 'lt-eje'); const luz = unico('lt-hondo'), d = crea('linearGradient', { id: luz, x1: 0, x2: 0, y1: 0, y2: 1 }, crea('defs', {}, capa)); for (const [o, q] of [[0, 0], [1, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': q }, d); recta(capa, x - 4, 424, 8, 42, 'ba-nada', { fill: `url(#${luz})` });
    for (let p = 2; p >= -10; p--) { linea(capa, x - 8, Y(p), x, Y(p), 'lt-eje'); if (p >= -2 || p % 2 === 0) rotulo(capa, x - 15, Y(p) + 6, p >= 0 ? String(10 ** p) : p >= -2 ? num(10 ** p, 2) : `10^{${p}}`, NUM, izq); } rotulo(capa, x - 15, 22, 'K', 'lt-lee', izq);
    let bajo = 0; FRIOS.forEach(([T, t, img, w]) => { const q = Y(Math.log10(T)), alto = img ? w * IL[img].de[1] / IL[img].de[0] : 0, yy = Math.max(q, bajo + (img ? alto / 2 : 14)); traza(capa, `M${x + 6} ${r1(q)}L${x + 34} ${r1(yy)}H${x + 44}`, 'lt-hilo'); if (img) ilustra(capa, img, x + 50 + (92 - w) / 2, yy - alto / 2, w); rotulo(capa, x + (img ? 154 : 52), yy + 7, t, 'lt-nombre', der); bajo = yy + (img ? alto / 2 + 6 : 20); });
    const c = linea(capa, x, Y(T0) - 12, x, 0, 'lt-baja'), b = circulo(capa, x, 0, 8, 'lt-punto'), l = rotulo(capa, x + 52, 0, '', 'lt-lee lt-lee--acento', der);
    const pone = v => ({ p: r5(clamp(v, -10.4, T0)) });
    return { pinta: ({ p }) => { pon(c, { y2: r2(Y(p)) }); pon(b, { cy: r2(Y(p)) }); const T = 10 ** p; escribe(l, `${enK(p < -10.3 ? 4e-11 : T)} K`); pon(l, { y: r1(clamp(Y(p) + 8, 236, 400)) }); claro(l, 1 - entre(p, -3.6, -3)); }, asas: [{ nombre: 'La temperatura', en: ({ p }) => [x, Y(p)], ...TOMA, dicho: ({ p }) => `${enK(10 ** p)} K`, mueve: (e, X, q) => pone(T0 - (q - y) / k), pasa: ({ p }, d) => pone(Math.round(p) + d) }] };
  },
  guion: { de: () => Math.log10(300), pone: p => ({ p: r5(p) }), pasos: [[Math.log10(300), 0, 900], [0, 2200, 700], [-5, 2600, 500], [-10.4, 2600, 400]] }
};

/* ---------- En los cuatro vale la primera ley ---------- */
const VA = [['isobárico', 7, 5, 2], ['isocórico', 5, 5, 0], ['isotérmico', 2, 0, 2], ['adiabático', 0, -2, 2]];
const cuatro = {
  inicio: { u: 0 },
  final: { u: 1 },
  caja: () => [0, -30, 519, 480],
  arma: capa => {
    rotulo(capa, 517, -10, 'Q = ΔU + W', 'lt-lee', izq);
    const s = 33, x = 146, alto = 117, L = VA.map(([t, Q, U, W], i) => {
      const y = i * alto + 8; rotulo(capa, 0, y + 42, t, '', der); const q = tira(capa, { x, y, s, n: Q }), u = tira(capa, { x, y: y + s + 8, s, n: Math.max(0, U), tono: 'u' }), w = tira(capa, { x: x + Math.abs(U) * s, y: y + s + 8, s, n: W, tono: 'w' }), menos = U < 0 ? Array.from({ length: -U }, (_, j) => ['lt-falta', 'lt-c lt-u'].map(c => recta(capa, x + j * s + ORILLA, y + s + 8 + ORILLA, s - 2 * ORILLA, s - 2 * ORILLA, c, { rx: 2 }))[1]) : []; if (!Q) rotulo(capa, x + 6, y + s / 2 + 8, '0', 'lt-lee lt-lee--acento', der);
      const l = rotulo(capa, 517, y + 42, `${Q} = ${U} + ${W}`, 'lt-lee', izq); return { y, q, u, w, menos, l, Q, U, W, i };
    });
    return { pinta: ({ u: p }) => L.forEach(({ q, u, w, menos, l, Q, U, W, i }) => { const a = va(p, i * .2, i * .2 + .34); q(Q * a); u(Math.max(0, U) * a); w(W * a); menos.forEach((m, j) => { claro(m, 1 - clamp(a * -U - j, 0, 1) * .999); }); claro(l, va(p, i * .2 + .26, i * .2 + .38)); }) };
  },
  guion: { de: () => 0, pone: u => ({ u: r5(u) }), pasos: [[0, 0, 500], [1, 5600, 300]] }
};
/* ---------- El motor de gasolina ----------
   Un cilindro de cuatro tiempos en corte, dos vueltas del cigüeñal por ciclo. El pistón está donde lo pone la biela: con radio r y biela L, baja
   r(1 − cos a) + L − √(L² − r² sen² a). Las medidas van en los puntos de la imagen del bloque (1024 × 1536). «HU» son los huecos del bloque, para que
   el gas los llene sin salirse: la cámara con su cilindro, el conducto por donde entra la mezcla y el de escape. */
const MT = { r: 125, L: 420, corona: 455, T: 2.3 };
const HU = {
  camara: 'M740 447L735 451L717 452L709 454L313 454L307 452L289 451L284 447L291 436L307 422L409 421L410 399L409 395L404 393L402 389L405 375L415 353L428 336L449 318L468 309L485 305L492 309L496 317L509 327L504 334L505 337L520 337L518 327L528 317L531 311L539 306L553 309L568 316L587 330L607 354L619 382L620 391L614 395L613 400L614 421L717 422L735 438ZM308 449H717V965H308Z',
  entra: 'M388 358L385 382L380 392L320 392L316 389L306 362L291 340L265 320L241 310L218 306L26 305L21 301L20 297L21 226L24 222L218 221L242 223L268 228L298 239L324 254L346 273L368 300L376 315L384 338Z',
  sale: 'M1005 259L1005 296L1001 305L799 307L763 318L739 334L717 362L707 388L703 392L642 392L639 389L636 370L637 345L643 325L652 306L673 278L708 249L726 239L754 229L803 221L1000 222L1004 226Z'
};
function motorcito(p, x, y, alto) {
  const n = 'termo-motor-bloque', I = IL[n], k = alto / I.de[1], z = alto / 1536, g = grupo(p, x, y), X = u => u * z, cx = X(512.5), { r, L, corona } = MT, Z = grupo(g); pon(Z, { transform: `scale(${r5(z)})` });
  const hueco = (d, c) => traza(Z, d, c), mezcla_ = hueco(HU.entra, 'lt-mezcla'), humo = hueco(HU.sale, 'lt-mezcla lt-mezcla--arde'), id = unico('lt-camara'); traza(crea('clipPath', { id }, crea('defs', {}, Z)), HU.camara, null); const C0 = crea('g', { 'clip-path': `url(#${id})` }, Z), [gasV, cu] = ['lt-mezcla', 'lt-mezcla lt-mezcla--arde'].map(c => recta(C0, 280, 300, 464, 0, c));
  const dentro = grupo(g), P = IL['termo-motor-piston'], q = X(397) / P.de[0], B = IL['termo-motor-biela'], b = X(L) / (B.grande[1] - B.chico[1]), C = IL['termo-motor-ciguenal'], c = X(r) / (C.eje[1] - C.munon[1]), hc = P.perno[1] * q, yc = X(corona) + hc + X(L + r), G = grupo(dentro), M = grupo(dentro), H = grupo(dentro), Q = grupo(dentro), rm = B.r * b + 1.2;
  ilustra(G, 'termo-motor-ciguenal', -C.eje[0] * c, -C.eje[1] * c, C.de[0] * c); ilustra(M, 'termo-motor-munon', -rm, -rm, 2 * rm); ilustra(H, 'termo-motor-biela', -B.chico[0] * b, -B.chico[1] * b, B.de[0] * b); ilustra(Q, 'termo-motor-piston', cx - P.perno[0] * q, 0, P.de[0] * q); ilustra(g, n, 0, 0, I.de[0] * k);
  const escape = grupo(g), V = IL['termo-motor-valvula'], v = X(118) / V.de[0], W = [354.5, 669.5].map(u => { const s = grupo(g); ilustra(s, 'termo-motor-valvula', X(u) - V.abajo[0] * v, X(424) - V.abajo[1] * v, V.de[0] * v); return s; }), baja = a => r * (1 - Math.cos(a)) + L - Math.sqrt(L * L - (r * Math.sin(a)) ** 2);
  const corona_ = a => X(corona + baja(a)), codo = a => [cx + X(r) * Math.sin(a), yc - X(r) * Math.cos(a)];
  return {
    g, escape, fichas: grupo(g), X, cx, yc, corona: corona_, codo, perno: a => [cx, corona_(a) + hc],
    // «a» es el ángulo del cigüeñal desde arriba: 0–π admisión, π–2π compresión, 2π–3π explosión y 3π–4π escape.
    pinta(a) {
      const Y = corona_(a), [mx, my] = codo(a), py = Y + hc, w = (a % (4 * PI) + 4 * PI) % (4 * PI), abre = (d, e) => 28 * Math.max(0, Math.sin(clamp((w - d) / (e - d), 0, 1) * PI)) ** .6, e = abre(0, PI + .25), s = abre(3 * PI - .25, 4 * PI);
      lleva(Q, 0, Y); lleva(G, cx, yc, a * GR); lleva(M, mx, my); lleva(H, cx, py, Math.atan2(cx - mx, my - py) * GR); lleva(W[0], 0, X(e)); lleva(W[1], 0, X(s));
      for (const q of [gasV, cu]) pon(q, { height: r2(Math.max(0, corona + baja(a) - 300)) }); const arde = w < 2 * PI ? 0 : w < 2 * PI + .5 ? (w - 2 * PI) / .5 : mezcla(1, .3, clamp((w - 2 * PI - .5) / (2 * PI - .5), 0, 1)); pon(cu, { opacity: r2(arde * .85) }); pon(gasV, { opacity: r2(w < 2 * PI ? mezcla(.3, .7, clamp((w - PI) / PI, 0, 1)) : 0) }); pon(mezcla_, { opacity: .3 }); pon(humo, { opacity: r2(.32 * entre(w, 3 * PI, 3 * PI + .6) * (1 - entre(w, 4 * PI - .3, 4 * PI))) });
    }
  };
}
/* De diez cuadritos, tres empujan el pistón y salen por el cigüeñal, tres pasan al agua que rodea el cilindro y cuatro se van por el escape. Adentro
   van a la mitad de su tamaño; el trabajo sale mientras el gas se expande, y el escape, cuando se abre su válvula. */
const TIEMPOS = ['admisión', 'compresión', 'explosión', 'escape'];
const motor = {
  inicio: { t: 3.4 },
  final: { t: 9.19 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { T } = MT, D = 4 * T, s = 30, h = .5, H = grupo(capa), E = motorcito(capa, 2, 2, 458), { X, cx, yc, fichas: G } = E, x = 336, filas = [['al escape', 4, X(264), 'q'], ['al radiador', 3, X(700), 'q'], ['trabajo', 3, yc, 'w']], S = [], paso = s * h + .8;
    filas.forEach(([t, n, Y, tono]) => { for (let i = 0; i < n; i++) recta(H, x + i * s + ORILLA, Y - s / 2 + ORILLA, s - 2 * ORILLA, s - 2 * ORILLA, 'lt-falta', { rx: 2 }); rotulo(G, x, Y - s / 2 - 13, t, tono === 'w' ? 'lt-lee' : 'lt-lee lt-lee--acento', der); });
    // Dónde nace cada uno: siete sobre el pistón y tres arriba, al centro de la cámara. «Y» es la altura del pistón.
    const nace = i => i < 7 ? [cx + (i - 3) * paso, -paso / 2 - .6] : [cx + (i - 8) * paso, -paso * 1.5 - .6], fin = (Y, i, n) => [x + (n - 1 - i + .5) * s, Y];
    const pasa = (P, F, u) => { let i = 1; while (i < F.length - 1 && u > F[i]) i++; const k = clamp((u - F[i - 1]) / (F[i] - F[i - 1]), 0, 1); return [0, 1].map(j => mezcla(P[i - 1][j], P[i][j], k)); };
    [3, 2, 4].forEach((i, j) => S.push({ i, f: ficha(G, s, 'q', 'w'), t: 2 * T + .55 + j * .4, d: 2, w: true, en: (a, u, N) => pasa([N, E.perno(a), E.codo(a), [cx, yc], fin(yc, j, 3)], [0, .16, .42, .54, 1], u), k: u => mezcla(h, 1, entre(u, .7, .88)) }));
    [6, 9, 5].forEach((i, j) => S.push({ i, f: ficha(G, s), t: 2 * T + .7 + j * .42, d: 1.9, en: (a, u, N) => pasa([N, [X(784), N[1]], [X(784), X(700)], fin(X(700), j, 3)], [0, .3, .5, 1], u), k: u => mezcla(h, 1, entre(u, .62, .84)) }));
    const via = ruta([[X(668), X(452)], [X(670), X(350)], [X(745), X(276)], [X(860), X(264)], [X(1010), X(264)]], 20); [8, 7, 1, 0].forEach((i, j) => S.push({ i, f: ficha(E.escape, s), t: 3 * T + .12 + j * .33, d: 1.3, junta: j, en: (a, u, N) => u < .2 ? [0, 1].map(k => mezcla(N[k], via(0)[k], blando(u / .2))) : u < .75 ? via((u - .2) / .55) : [0, 1].map(k => mezcla(via(1)[k], fin(X(264), j, 4)[k], (u - .75) / .25)), k: u => mezcla(h, 1, entre(u, .72, .9)) }));
    const l = rotulo(G, x, 452, '', 'lt-nombre', der);
    return {
      pinta: ({ t }) => {
        const a = t / T * PI, Y = E.corona(a), o = t < 2 * T ? 1 - entre(t, .9, 1.6) : 1; E.pinta(a); escribe(l, TIEMPOS[Math.min(3, Math.floor(t / T))]);
        S.forEach(q => {
          if (t < 2 * T) { q.f.en(...q.en(0, 1, [0, 0]), o); q.f.tono(1); return; }
          const [nx, ny] = nace(q.i), j = q.junta === undefined ? 0 : va(t, 2 * T + 1.5, 2 * T + 2.1), N = [mezcla(nx, cx + (1.5 - q.junta || 0) * paso, j), Y + mezcla(ny, -paso / 2 - .6, j)], u = clamp((t - q.t) / q.d, 0, 1), g = entre(t, 2 * T + .02 + q.i * .02, 2 * T + .4 + q.i * .02); q.f.en(...q.en(a, blando(u), N), g, q.k(blando(u)) * mezcla(.3, 1, g)); q.f.tono(va(u, .03, .25));
        });
      },
      corre: vuelve(D)
    };
  }
};
/* ---------- La camioneta, abierta ----------
   De cada diez cuadritos de calor que suelta la gasolina, tres mueven las llantas; cuatro se van por el escape y tres, por el radiador. */
const CA = { W: [880, 300], K: .452, X: 112, PISO: 256, V: 170, T: 7.6, s: 30 };
const camioneta = {
  inicio: { t: .3 },
  final: { t: 3.5 },
  caja: () => [0, 0, ...CA.W],
  arma: capa => {
    const { W, K, X, PISO, V, T, s } = CA, n = 'termo-crv', m = IL[n], k = K / .6, w = m.de[0] * k, r = m.r * k * 1.01, y0 = PISO - r - m.atras[1] * k, G = escena(capa, W[0], 0, PISO + 14), P = [0, 1, 2].map(() => { const g = grupo(G), h = 214, [a, b] = IL['induccion-transformador-poste'].de; ilustra(g, 'induccion-transformador-poste', -h * a / b / 2, PISO - h, h * a / b); return g; });
    const D = Array.from({ length: 14 }, () => linea(G, 0, PISO + 9, 40, PISO + 9, 'lt-raya')); cortinas(G, W[0], 0, PISO + 14, 60); linea(capa, 0, PISO, W[0], PISO, 'lt-eje');
    const z = ilustra(capa, n, X, y0, w), R = [m.atras, m.adelante].map(([a, b]) => { const g = grupo(capa); ilustra(g, 'induccion-crv-rueda', -r, -r, 2 * r, 2 * r); return { g, x: X + a * k, y: y0 + b * k }; }), [mx, my] = z.en(m.motor), casa = i => [mx + (i % 5 - 2) * s * .82, my + (i < 5 ? -.41 : .41) * s], e = ['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'].map(q => z.en(m[q])), rad = z.en(m.radiador), Z = grupo(capa), detras = grupo(capa); R[0].g.before(detras);
    // Los de abajo y a la izquierda se van por el escape; los de la derecha, al radiador; los de en medio, a la llanta.
    const S = [[6, 'e'], [1, 'e'], [5, 'e'], [0, 'e'], [8, 'w'], [7, 'w'], [2, 'w'], [9, 'r'], [4, 'r'], [3, 'r']].map(([i, a], j) => { const q = casa(i), o = { e: j, w: j - 4, r: j - 7 }[a]; return { f: ficha(a === 'e' ? detras : Z, s, 'q', a === 'w' ? 'w' : null), a, i, q, t: { e: 1.7, w: 1.9, r: 1.8 }[a] + o * .5, d: { e: 3.6, w: 1.5, r: 1.7 }[a], r: { e: () => ruta([q, ...e, [e[7][0] - 96, e[7][1] - 6 - o * 9]], 22), w: () => ruta([q, [R[1].x, R[1].y]]), r: () => ruta([q, rad, [rad[0] + 122, rad[1] - 4 + (o - 1) * 30]], 20) }[a]() }; });
    rotulo(capa, 62, PISO + 38, 'calor', 'lt-lee lt-lee--acento lt-ancho'); rotulo(capa, R[1].x, PISO + 38, 'trabajo', 'lt-lee lt-ancho'); rotulo(capa, W[0] - 48, PISO + 38, 'calor', 'lt-lee lt-lee--acento lt-ancho');
    return {
      pinta: ({ t, x = t * V }) => {
        R.forEach(q => lleva(q.g, q.x, q.y, x / r * GR % 360)); P.forEach((g, i) => lleva(g, ((i * 420 + 130 - x) % 1260 + 1260) % 1260 - 120, 0)); D.forEach((l, i) => { const u = ((i * 72 - x) % 1008 + 1008) % 1008 - 60; pon(l, { x1: r1(u), x2: r1(u + 40) }); });
        S.forEach(({ f, a, i, r: q, t: t0, d }) => { const u = entre(t, t0, t0 + d), v = a === 'e' ? u : blando(u), o = entre(t, .2 + i * .06, .5 + i * .06) * (1 - entre(u, a === 'w' ? .82 : .84, 1)); f.en(...q(v), o, a === 'e' ? mezcla(.78, .62, entre(u, 0, .12)) : .78); f.tono(va(u, .1, .5)); });
      },
      corre: ({ t, x = t * V }, seg) => ({ t: (t + seg) % T, x: r2((x + seg * V) % 63e3) })
    };
  }
};
/* ---------- La máquina de vapor ----------
   El fuego calienta el agua, el vapor empuja el émbolo y la biela mueve el volante. De cada cuatro cuadritos, uno sale por el volante y tres, con el
   vapor usado. Arriba, sus 2,000 J: al revelar la respuesta se separan los 500 J de trabajo, y se marca hasta dónde llegaría la de Carnot. Las medidas
   van en los puntos de la imagen de la máquina (1536 × 1024). */
const VP = { r: 66, L: 379, eje: [1355, 628], R: 192, GIRA: 3.4, s: 25.5, ys: 62, CICLO: 8, TARDA: 6.6 };
const vapor = {
  inicio: { t: 2.6, u: 0, m: 0 },
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e0, modo) => {
    const { r, L, eje, R, GIRA, s, ys, CICLO, TARDA } = VP, I = IL['termo-vapor'], q = 516 / (eje[0] + R + 2 - I.x0), k = q / I.k, y0 = 460 - I.de[1] * k, P = ([a, b]) => [1 + (a - I.x0) * q, y0 + (b - I.y0) * q], N = grupo(capa), [ex, ey] = P(eje); ilustra(capa, 'termo-vapor', 1, y0, I.de[0] * k);
    const todo = (p, n, x, y, w, h) => { const [a, b] = IL[n].de; return trozo(p, n, [0, 0, a, b, a, b], x, y, w, h); }, V = todo(capa, 'termo-vapor-vastago', P([846, 0])[0], P([0, 610])[1], 10, 36 * q), C = grupo(capa); ilustra(C, 'termo-vapor-cruceta', -53 * q, -41 * q, 103 * q); const G = grupo(capa); ilustra(G, 'termo-vapor-volante', -R * q, -R * q, 2 * R * q);
    const B = grupo(capa); todo(B, 'termo-vapor-barra', 0, -12.5 * q, L * q, 25 * q); const perno = g => ilustra(g, 'termo-vapor-perno', -23 * q, -23 * q, 46 * q), p1 = grupo(capa), p2 = grupo(capa); perno(p1); perno(p2);
    const nubes = [0, 1].map(() => nubecita(N, 11)), sale = P([748, 400]);
    const Z = grupo(capa), sube = [[308, 790], [306, 640], [297, 470], [297, 341], [648, 341], [648, 560]].map(P), F = Array.from({ length: 8 }, (_, i) => { const w = i % 4 === 1; return { w, f: ficha(Z, 19, 'q', w ? 'w' : null), t: i * CICLO / 8, r: ruta([...sube, ...(w ? [[690, 628], [860, 628], eje] : [[748, 600], [748, 400], [752, 210]]).map(P)], 9) }; });
    const T = tira(capa, { x: 4, y: ys, s, n: 20, huecos: false }), M = tira(capa, { x: 4, y: ys, s, n: 5, tono: 'w', huecos: false }), raya = grupo(capa), xm = 4 + 10 * s; T(20); rotulo(capa, 4, ys - 16, 'Q_c = 2,000 J', 'lt-lee lt-lee--acento', der); linea(raya, xm, ys - 10, xm, ys + s + 14, 'lt-corte'); rotulo(raya, xm, ys - 18, 'Carnot: 50 %', 'lt-lee');
    const lw = rotulo(capa, 4, ys + s + 30, 'W = 500 J', 'lt-lee', der), lf = rotulo(capa, 4 + 20 * s, ys + s + 30, 'Q_f = 1,500 J', 'lt-lee lt-lee--acento', izq);
    return {
      pinta: ({ t, u }) => {
        const a = t / GIRA * TAU, kx = eje[0] + r * Math.cos(a), ky = eje[1] + r * Math.sin(a), cx = kx - Math.sqrt(L * L - (ky - eje[1]) ** 2), [X, Y] = P([cx, eje[1] - 1]), K = P([kx, ky]); lleva(C, X, Y); lleva(p1, X, Y); lleva(p2, ...K, a * GR); lleva(G, ex, ey, a * GR + 30); pon(V, { width: r2(Math.max(2, (cx - 48 - 846) * q)) }); lleva(B, X, Y, Math.atan2(K[1] - Y, K[0] - X) * GR);
        nubes.forEach((n, i) => { const v = (t / GIRA + i / 2) % 1; n(sale[0] + 12 * v * v, sale[1] - 78 * v, .5 + 1.2 * v, .8 * Math.min(1, v * 6) * (1 - v) ** .8); });
        F.forEach(({ f, r: z, t: t0, w }) => { const v = ((t - t0) % CICLO + CICLO) % CICLO / TARDA; f.en(...z(clamp(v, 0, 1)), v < 1 ? entre(v, 0, .06) * (1 - entre(v, w ? .93 : .88, 1)) : 0); f.tono(va(v, .6, .72)); });
        M(5 * va(u, 0, .4)); claro(lw, va(u, .3, .45)); claro(lf, va(u, .3, .45)); claro(raya, va(u, .7, .9));
      },
      corre: (e, seg) => ({ t: r5((e.t + seg) % (GIRA * CICLO * 5)), ...alRevelar(e, seg, modo, 3.4) })
    };
  }
};

/* ---------- Del trabajo al calor, y al revés ----------
   Al frotarse las manos, diez cuadritos de trabajo se vuelven diez de calor. En el motor, de diez de calor salen tres de trabajo. Los dos van
   al mismo paso: una vuelta dura los cuatro tiempos del motor, y lo que cae entre 0 y «SIGUE» todavía es de la vuelta anterior. */
const MN = { s: 24, x: [2, 277], arriba: 46, abajo: 404, y: 74, alto: 300, vaiven: 11, SIGUE: 1.6 };
const manos = {
  inicio: { t: 1.6 },
  final: { t: .8 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { s, x, arriba, abajo, y, alto, vaiven, SIGUE } = MN, { T } = MT, D = 4 * T, lugar = (c, i, Y) => [x[c] + (i + .5) * s, Y];
    for (const c of [0, 1]) for (const Y of [arriba, abajo]) for (let i = 0; i < 10; i++) recta(capa, x[c] + i * s + ORILLA, Y - s / 2 + ORILLA, s - 2 * ORILLA, s - 2 * ORILLA, 'lt-falta', { rx: 2 });
    for (const [c, Y, t, a] of [[0, 25, 'trabajo', 0], [1, 25, 'calor', 1], [0, 447, 'calor: 10 de 10', 1], [1, 447, 'trabajo: 3 de 10', 0]]) rotulo(capa, x[c], Y, t, a ? 'lt-lee lt-lee--acento' : 'lt-lee', der);
    // Las manos: los cuadritos pasan entre las dos palmas.
    const id = unico('lt-manos'), w = 150, xm = x[0] + 5 * s - w / 2; recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, 0, 260, y + alto); const mano = n => { const g = grupo(crea('g', { 'clip-path': `url(#${id})` }, capa)); ilustra(g, n, xm, y + vaiven, w); return g; }, atras = mano('termo-mano-atras'), medio = grupo(capa), adelante = mano('termo-mano-adelante'), cm = xm + 73;
    const A = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9].map((i, j) => { const lado = i < 5 ? 24 : 224, f = ficha(medio, s, 'w', 'q'); return { f, t: 2.4 + j * .4, r: ruta([lugar(0, i, arriba), [cm + (i - 4.5) * 6, 120], [cm + (i - 4.5) * 5, 218], [lado, 268], [lado, 345], lugar(0, i, abajo)], 26) }; });
    // El motor: entran juntos, y desde ahí van como en su propia pantalla.
    const xe = x[1] + 5 * s - alto / 3, E = motorcito(capa, xe, y, alto), { X, cx, yc } = E, h = .58, p = s * h + .5, aqui = ([a, b]) => [a - xe, b - y], tramo = (P, F, u) => { let i = 1; while (i < F.length - 1 && u > F[i]) i++; const k = clamp((u - F[i - 1]) / (F[i] - F[i - 1]), 0, 1); return [0, 1].map(j => mezcla(P[i - 1][j], P[i][j], k)); };
    const orilla = 519 - xe - 9, via = ruta([[X(668), X(452)], [X(670), X(350)], [X(745), X(276)], [X(860), X(264)], [orilla, X(264)], [orilla, abajo - y - 42]], 14);
    const B = Array.from({ length: 10 }, (_, i) => {
      const w_ = [1, 2, 3].indexOf(i), a_ = [4, 9, 8].indexOf(i), e_ = [7, 6, 5, 0].indexOf(i), j = Math.max(w_, a_, e_), fin = aqui(lugar(1, w_ >= 0 ? j : a_ >= 0 ? 3 + j : 9 - j, abajo)), alto_ = [fin[0], fin[1] - 42], q = (i % 5) * 2 + ((i > 4) === (i % 5 > 1)), f = ficha(e_ >= 0 ? E.escape : E.fichas, s, 'q', w_ >= 0 ? 'w' : null);
      const va_ = w_ >= 0 ? { t: 2 * T + .35 + j * .4, d: 2.1, en: (a, u, N) => tramo([N, E.perno(a), E.codo(a), [cx, yc], alto_, fin], [0, .18, .44, .56, .9, 1], u) } : a_ >= 0 ? { t: 2 * T + .95 + j * .42, d: 2.1, en: (a, u, N) => tramo([N, [X(784), N[1]], [X(784), X(900)], alto_, fin], [0, .28, .66, .9, 1], u) } : { t: 3 * T + .08 + j * .32, d: 2, en: (a, u, N) => u < .16 ? tramo([N, via(0)], [0, .16], u) : u < .84 ? via((u - .16) / .68) : tramo([via(1), alto_, fin], [.84, .94, 1], u) };
      return { f, w: w_ >= 0, de: aqui(lugar(1, q, arriba)), n: [cx + (i % 5 - 2) * p, -p / 2 - .5 - (i > 4 ? p : 0)], e: 2.8 + (i % 5) * .02 + (i > 4) * .4, ...va_ };
    });
    return {
      pinta: ({ t }) => {
        const v = t < SIGUE ? t + D : t, a = t / T * PI, o = v > D ? 1 - entre(v, D + 1, D + SIGUE) : entre(v, SIGUE, SIGUE + .6), d = vaiven * Math.sin(t / D * 6 * TAU); lleva(atras, 0, d); lleva(adelante, 0, -d); E.pinta(a); const Y = E.corona(a);
        for (const q of A) { const u = clamp((v - q.t) / 3.4, 0, 1); q.f.en(...q.r(blando(u)), o); q.f.tono(va(u, .4, .52)); }
        for (const q of B) { const u = clamp((v - q.t) / q.d, 0, 1), z = blando(clamp((v - q.e) / 1.2, 0, 1)), N = [mezcla(q.de[0], q.n[0], z), mezcla(q.de[1], Y + q.n[1], z)]; q.f.en(...(u > 0 ? q.en(a, blando(u), N) : N), o, mezcla(mezcla(1, h, z), 1, entre(blando(u), .8, 1))); q.f.tono(q.w ? va(u, .04, .26) : 0); }
      },
      corre: vuelve(D)
    };
  }
};

/* ---------- La energía que se tiene y la que pasa ----------
   El café y la mano tienen energía interna. Lo que cruza de uno a otro es el calor, y sólo se llama así mientras pasa. */
const MA_ = { s: 28, y: 104, C: 4, R: 5, PASAN: 4, CADA: 2, DURA: 2.3, D: 12 };
const mano = {
  inicio: { t: 0 },
  final: { t: 1.7 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { s, y, C, R, PASAN, CADA, DURA, D } = MA_, n = 'termo-mano-taza', I = IL[n], k = 519 / I.de[0], P = ([a, b]) => [a * k, y + b * k], [cx, cy] = P(I.cafe), [qx, qy] = P(I.cuadros), [wx, wy] = P(I.pared), [mx, my] = P(I.mano), N = grupo(capa); ilustra(capa, n, 0, y, 519);
    const hilos = [[-62, 72, 8], [4, 92, 10], [66, 66, 8]].map(([a, alto, r], i) => { const h = vaho(N, { x: cx + a, y: cy + 4, alto, r, ancho: 13, dura: D / 2 }); return t => h(t + i * 1.7); }), caja = (c, r) => [qx + (c + .5) * s, qy + (r + .5) * s], palma = i => [mx + (i % 4 + .5) * s, my + (Math.floor(i / 4) + .5) * s];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (c || r < R - PASAN) ficha(capa, s, 'u').en(...caja(c, r)); for (let i = 0; i < 4; i++) ficha(capa, s, 'u').en(...palma(4 + i));
    const S = Array.from({ length: PASAN }, (_, i) => ({ f: ficha(capa, s, 'u', 'q'), t: .7 + i * CADA, r: ruta([caja(0, R - 1 - i), [caja(0, 0)[0] - s * 1.06, caja(0, R - 1 - i)[1]], [wx, wy], [palma(3)[0] + s * 1.1, palma(0)[1]], palma(i)], 14), de: caja(0, R - 1 - i) }));
    const L = ['u', 'q'].map((c, i) => { const g = grupo(capa); ficha(g, s, c).en(s / 2 + 2, 392 + i * 40); rotulo(g, s + 14, 400 + i * 40, i ? 'calor: la que pasa' : 'energía interna: la que tienen', i ? 'lt-lee lt-lee--acento' : 'lt-lee', der); return g; });
    return {
      pinta: ({ t }) => {
        let pasa = 0; S.forEach(({ f, t: t0, r, de }) => { const u = clamp((t - t0) / DURA, 0, 1), fin = va(t, D - 1.4, D - .7), vuelve_ = va(t, D - .7, D); if (fin >= 1) f.en(...de, vuelve_); else f.en(...r(blando(u)), 1 - fin); const m = fin >= 1 ? 0 : entre(u, .2, .36) * (1 - entre(u, .76, .92)); f.tono(m); pasa = Math.max(pasa, m); }); claro(L[1], .35 + .65 * pasa);
        for (const h of hilos) h(t);
      },
      corre: vuelve(D)
    };
  }
};
// Con «menos movimiento», o impresa, cada pieza va quieta en el momento en que se entiende sola.
const quieta = (P, o, e) => typeof P.final === 'function' ? P.final({ ...o, ...e }) : P.final || {};
const PIEZAS = Object.fromEntries(Object.entries({ olla, camioneta, letras, reparte, maquina, cero, barras, interna, signo, cuenta, trabajo, fuerza, uno, proceso, bomba, area, natural, motor, reales, carnot, casi, grados: grados_, tinta, escalera, cuatro, enfria, vapor, manos, mano }).map(([n, P]) => [n, { ...P, inicio: o => { const e = typeof P.inicio === 'function' ? P.inicio(o) : P.inicio; return { ...e, ...(o.fijo || sinMovimiento.matches ? quieta(P, o, e) : {}) }; } }]));
arranca(PIEZAS);
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P.final) p.va(quieta(P, {}, p.estado())); }));
// Un ejemplo no enseña su resultado antes de tiempo: su dibujo lo cuenta cuando la respuesta se revela con la flecha.
for (const p of piezas) {
  const r = p.svg.closest('.ejemplo')?.querySelector('.tele-respuesta[data-revela]'); if (!r) continue;
  new MutationObserver(() => { const m = +r.classList.contains('es-revelado'); if (p.estado().m !== m) p.va(m ? { m } : { m, u: 0 }); }).observe(r, { attributes: true, attributeFilter: ['class'] });
}
