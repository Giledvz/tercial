/* titeres.js — las personas de «Energía mecánica», como títeres de papel: piezas sueltas que se unen y giran en sus
   articulaciones, y la rama, la resbaladilla y el dinamómetro, que van quietos. Las ilustraciones son ./img/energia-*.webp; aquí van sus
   medidas y dónde se une cada una. */
import { crea, pon } from '../assets/js/piezas.js?v=20261224-celular';

const GR = 180 / Math.PI, r2 = v => Math.round(v * 100) / 100, gira = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// Qué parte de su dibujo ocupa cada pieza: x, y, ancho y alto. Las articulaciones de abajo están en esas mismas medidas.
const PARTE = {
  nino: [60, 60, 830, 1396], 'nino-pierna': [305, 40, 430, 950], 'nino-resbala': [45, 3, 1430, 972],
  bici: [165, 110, 1270, 870], plato: [680, 802, 148, 148], rueda: [8, 11, 998, 998], ciclista: [0, 128, 990, 1276], muslo: [295, 40, 373, 945], espinilla: [295, 5, 420, 1013], dinamometro: [281, 0, 460, 1534]
};
// Una pieza se coloca con su articulación [jx, jy] en (x, y), girada «a» radianes y a escala k. «lejos»: la del otro lado, en sombra.
function pieza(p, n, [jx, jy], k, lejos = false) {
  const [x, y, width, height] = PARTE[n], g = crea('g', {}, p); crea('image', { href: `./img/energia-${n}${lejos ? '-lejos' : ''}.webp`, x, y, width, height }, g);
  return (X, Y, a = 0) => pon(g, { transform: `translate(${r2(X)} ${r2(Y)}) rotate(${r2(a * GR)}) scale(${k.toFixed(5)}) translate(${-jx} ${-jy})` });
}
const quieta = (p, n, x, y, width, height) => crea('image', { href: `./img/energia-${n}.webp`, x: r2(x), y: r2(y), width: r2(width), height: r2(height), preserveAspectRatio: 'none' }, p);
const linea = (p, x1, y1, x2, y2, c, a = {}) => crea('line', { x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), class: c, ...a }, p);

/* La rama: entra por la izquierda, desde x0, y sus cadenas cuelgan de (x, y), en su orilla de abajo. */
export function rama(p, x0, x, y, U) { const K = (x + 1.68 * U - x0) / 1476; quieta(p, 'rama', x0 - 5 * K, y - 158 * K * .84, 1486 * K, 170 * K * .84); }

// Una cadena de y0 a y1, en x = 0: un eslabón de frente y otro de canto. Los eslabones se cuentan desde el asiento.
function cadena(p, y0, y1, U) {
  const e = .05 * U, frente = [], canto = [];
  for (let i = 0; ; i++) { const y = -(i + .5) * e; if (y < y0) break; if (y > y1) continue; if (i % 2) canto.push(`M0 ${r2(y - e * .42)}v${r2(e * .84)}`); else frente.push(`M0 ${r2(y - e * .68)}a${r2(e * .32)} ${r2(e * .68)} 0 1 0 .01 0Z`); }
  crea('path', { d: frente.join(''), class: 'en-cadena', 'stroke-width': r2(.0125 * U) }, p); crea('path', { d: canto.join(''), class: 'en-cadena', 'stroke-width': r2(.02 * U) }, p);
}

/* El niño del columpio, a U puntos por metro. El origen es el centro del asiento y la cadena sube derecha. Va recargado
   15° hacia atrás, como en un columpio: así la cadena pasa por sus dos puños. */
export function columpia(p, U, L) {
  const K = U * .8 / 1383, IN = -15 / GR, A = [545, 1443], en = (x, y) => gira((x - A[0]) * K, (y - A[1]) * K, IN), g = crea('g', {}, p);
  const patas = [[868, 1284, true], [860, 1331, false]].map(([x, y, lejos]) => [pieza(g, 'nino-pierna', [430, 167], K, lejos), en(x, y)]);
  cadena(g, -L, 0, U); pieza(g, 'nino', A, K)(0, 0, IN); cadena(g, en(545, 1190)[1], 0, U);   // sobre el muslo, la cadena de este lado
  const s = crea('g', { transform: `rotate(${r2(IN * GR)})` }, g); crea('rect', { x: r2(-.18 * U), y: 0, width: r2(.28 * U), height: r2(.04 * U), rx: 2, class: 'en-asiento' }, s);
  return { g, piernas: a => { for (const [f, [x, y]] of patas) f(x, y, a / GR); } };
}

/* La resbaladilla, a U puntos por metro: su plataforma, a 1.8 m del piso B, acaba en x = XA; la rampa mide 3 m y avanza 2.4.
   El niño va adentro: el costado de la rampa le tapa la orilla de abajo. «baja» lo pone a m metros de la punta, medidos
   por la rampa, y da ese punto. */
export function resbaladilla(p, XA, B, U) {
  const sx = 2.4 * U / 1017, sy = 1.8 * U / 712, yt = B - 1.8 * U, a = Math.atan2(.6704 * sy, sx), en = (m, n = 0) => [XA + m * U * Math.cos(a) + n * Math.sin(a), yt + m * U * Math.sin(a) - n * Math.cos(a)];
  const nino = pieza(p, 'nino-resbala', [560, 944], U * .72 / 939); quieta(p, 'resbaladilla', XA - (440 - 50) * sx, yt - (263 - 78) * sy, 1420 * sx, 910 * sy);
  return { giro: a, en, baja: m => { const [x, y] = en(m, -3.5); nino(x, y, a); return [x, y]; } };
}

/* La ciclista. Todo en las medidas del dibujo de la bici, a escala S; (x, y) es donde la rueda de atrás toca el piso.
   Las piernas no van a ojo: la cadera y el pedal mandan, y la rodilla sale de los largos del muslo y de la espinilla. */
const BI = { EJES: [[207, 878], [1398, 878]], R: 345, PLATO: [754, 876], BIELA: 186, CADERA: [636, 150], K: .62, MUSLO: [[487, 215], [497, 885]], ESP: [[432, 135], [590, 1014]] };
export function pedalea(p, x, y, S) {
  const { EJES, R, PLATO: C, BIELA, CADERA: H, K, MUSLO: [m0, m1], ESP: [e0, e1] } = BI, g = crea('g', { transform: `translate(${r2(x)} ${r2(y)}) scale(${S}) translate(${-EJES[0][0]} ${-EJES[0][1] - R})` }, p);
  const lm = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) * K, le = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) * K, am = Math.atan2(m1[1] - m0[1], m1[0] - m0[0]), ae = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]);
  const biela = lejos => { const q = crea('g', { class: lejos ? 'en-biela en-biela--lejos' : 'en-biela' }, g), a = linea(q, 0, 0, 0, 0, 'en-biela__orilla'), b = linea(q, 0, 0, 0, 0, 'en-biela__metal'), t = crea('rect', { x: -58, y: -13, width: 116, height: 26, rx: 7, class: 'en-pedal' }, q);
    return (px, py, ang) => { for (const l of [a, b]) pon(l, { x1: C[0], y1: C[1], x2: r2(px), y2: r2(py) }); pon(t, { transform: `translate(${r2(px)} ${r2(py)}) rotate(${r2(ang * GR)})` }); }; };
  const pierna = lejos => { const b = biela(lejos), m = pieza(g, 'muslo', m0, K, lejos), e = pieza(g, 'espinilla', e0, K, lejos);
    return a => { const P = [C[0] + BIELA * Math.cos(a), C[1] + BIELA * Math.sin(a)], dx = P[0] - H[0], dy = P[1] - H[1], d = Math.min(Math.hypot(dx, dy), lm + le - 1), k = (lm * lm - le * le + d * d) / (2 * d), h = Math.sqrt(Math.max(lm * lm - k * k, 0)), Q = [H[0] + dx / d * k + dy / d * h, H[1] + dy / d * k - dx / d * h], ge = Math.atan2(P[1] - Q[1], P[0] - Q[0]) - ae;
      m(H[0], H[1], Math.atan2(Q[1] - H[1], Q[0] - H[0]) - am); e(Q[0], Q[1], ge); b(P[0], P[1], ge); }; };
  const lejana = pierna(true), ruedas = EJES.map(() => pieza(g, 'rueda', [506.5, 510], R / 494)); pieza(g, 'bici', [0, 0], 1)(0, 0);
  const plato = pieza(g, 'plato', C, 1), cercana = pierna(false); pieza(g, 'ciclista', [180, 1250], .715)(H[0], H[1], 3 / GR);
  // «avance», en las medidas del dibujo; la biela da una vuelta por cada 2.6 de la rueda
  return { g, R: R * S, pinta: avance => { const v = avance / R; ruedas.forEach((f, i) => f(EJES[i][0], EJES[i][1], v)); const a = v / 2.6; plato(C[0], C[1], a); cercana(a); lejana(a + Math.PI); } };
}

/* El dinamómetro con su pesa: su gancho cuelga de una argolla, vista de canto, que baja del techo (y0) en x; la pesa acaba
   en y1. La carátula se escribe aquí, de 0 a 25 N: el resorte se estira hasta la aguja, que marca «n» newtons. */
export function dinamometro(p, x, y0, y1, n, masa) {
  const T = 8, K = (y1 - y0 - T) / 1526, g = crea('g', { transform: `translate(${r2(x)} ${r2(y0 + T)}) scale(${K.toFixed(5)}) translate(-509 -3)` }, p), [X, Y, width, height] = PARTE.dinamometro;
  crea('image', { href: './img/energia-dinamometro.webp', x: X, y: Y, width, height }, g); linea(g, 509, 3 - T / K, 509, 36, 'en-argolla');
  const en = v => 352 + v * 17.6, a = en(n), vueltas = 16, tinta = (c, d) => crea('path', { d, class: c }, g);
  tinta('en-resorte', 'M449 324V336' + Array.from({ length: vueltas }, (_, i) => `L${i % 2 ? 438 : 460} ${r2(336 + (a - 350) * (i + .5) / vueltas)}`).join('') + `L449 ${a - 14}V831`);
  for (let i = 0; i <= 25; i++) linea(g, i % 5 ? 494 : 484, en(i), 511, en(i), i % 5 ? 'en-raya' : 'en-raya en-raya--cinco');
  for (let i = 0; i <= 25; i += 5) crea('text', { x: 551, y: en(i) + 17, class: 'en-numero', 'text-anchor': 'middle' }, g).textContent = i;
  tinta('en-aguja', `M431 ${a - 9}H462L482 ${a}L462 ${a + 9}H431Z`); crea('text', { x: 510, y: 1414, class: 'en-masa', 'text-anchor': 'middle' }, g).textContent = masa;
  return { aguja: y0 + T + (a - 3) * K, derecha: x + (X + width - 509) * K };
}
