/* piezas-cambios.js — los dibujos de «Cambios físicos y químicos» (Química, tema 1). El motor es assets/js/piezas.js.

   Una sola idea manda: lo nuevo va en terracota. Cada dibujo empieza siendo algo y acaba cambiado; si sigue siendo lo mismo, su
   letrero va en tinta, y si apareció otra sustancia, su nombre va en terracota. Donde hay terracota, el cambio es químico.
     papel      dos hojas iguales: una se rompe y otra se quema;
     vuelve     cuáles se pueden revertir y cuáles no: los hay de los dos tipos;
     ocho       los ocho ejemplos de la tabla, pasando;
     burbujas   las mismas burbujas, vistas con una lente: de agua o de dióxido de carbono.
   Nada va a ojo: la rotura corre por la orilla de verdad de cada tira; el fuego sube más rápido de lo que avanza de lado y sus
   llamas van siempre hacia arriba; la pelota cae con g; el clavo que se dobla y el que se oxida son el mismo; en las dos lentes
   los átomos miden lo mismo (10.5 = 1 Å) y el reloj corre igual. */
import { arranca, clamp, crea, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, lleva, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, blando, bolitas, boton, claro, con, entre, puntos, sigue, sinMovimiento, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';

const FIS = '../../fisica/img/';
const img = (p, n, x, y, w, h, a = {}) => crea('image', { href: n.includes('/') ? `${n}.webp` : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);
// Un pedazo de una imagen: [x, y, ancho, alto] en sus puntos; W y H, lo que mide completa.
const corte = (p, n, [x, y, w, h], W, H, a, b, c, d) => { const s = crea('svg', { x: r2(a), y: r2(b), width: r2(c), height: r2(d), viewBox: `${r2(x)} ${r2(y)} ${r2(w)} ${r2(h)}`, preserveAspectRatio: 'none' }, p); img(s, n, 0, 0, W, H); return s; };
const letra = (p, x, y, s, c, ancla = 'middle') => rotulo(p, x, y, s, c, { 'text-anchor': ancla });
const YA = () => sinMovimiento.matches ? 99 : 0;
// En la tele, cada → revela una marca de la pantalla y el dibujo la sigue: h[k] es la hora en que empezó el paso k.
function conPasos(svg, hace) {
  const marcas = [...svg.parentNode.querySelectorAll('[data-revela]')], alPaso = () => {
    const P = svg.__pieza; if (!P || P.modo() !== 'tele') return; const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, van = e.h.filter(v => v !== null).length; if (n === van) return;
    const m = n > van && hace ? hace(e) : {}, t = m.t ?? e.t; P.va({ ...m, h: e.h.map((v, i) => i >= n ? null : v ?? t - (n - van > 1 ? 99 : YA())) });
  };
  if (marcas.length && !svg.__pasa) { svg.__pasa = new MutationObserver(alPaso); marcas.forEach(q => svg.__pasa.observe(q, { attributes: true, attributeFilter: ['class'] })); }
  return () => queueMicrotask(alPaso);
}

/* ---------- El cerillo y su flama ---------- */
// [0, 0] es el centro de la cabeza; K, cuánto mide un punto del dibujo original. La flama va aparte: apunta hacia arriba aunque el cerillo se incline.
function cerillo(p, K) {
  const g = crea('g', {}, p), nuevo = img(g, 'cambia-cerillo', -88 * K, -109 * K, 178 * K, 859 * K), usado = img(g, 'cambia-cerillo-quemado', -90 * K, -110 * K, 180 * K, 860 * K), f = crea('g', {}, p); img(f, 'cambia-flama-cerillo', -121 * K, -467 * K, 235 * K, 509 * K);
  return { g, f, pon(x, y, giro, quemado, fuego, t) { lleva(g, x, y, giro); claro(usado, quemado); claro(nuevo, quemado > .99 ? 0 : 1); ver(f, fuego > .04); if (fuego > .04) pon(f, { transform: `translate(${r1(x)} ${r1(y - 110 * K)}) skewX(${r1(1.6 * Math.sin(4.3 * t) + 1.1 * Math.sin(7.9 * t))}) scale(${r2(fuego * (1 + .03 * Math.sin(8 * t)))} ${r2(fuego * (1 + .05 * Math.sin(6.1 * t) + .03 * Math.sin(11.3 * t)))})` }); } };
}

/* ---------- 2 · Dos hojas iguales: una se rompe y otra se quema ---------- */
// Las cinco tiras, en su pliego: [de dónde, cuánto mide, a qué altura de la hoja va]. Y por dónde pasa cada rotura, de izquierda a derecha.
const TIRAS = [[0, 145.7, -.7], [162.4, 164.5, 109.4], [343.6, 147.1, 246], [507.4, 133.1, 372.2], [657.2, 119.9, 480.2]], ROTURA = [
  [142.2, 142.2, 142.2, 140.8, 140.8, 137.3, 130.3, 128.9, 124.7, 113.6, 111.5, 118.5, 123.4, 123.4, 123.4], [261.3, 260, 249.5, 254.4, 261.3, 259.3, 260.6, 260.6, 258.6, 262, 271.1, 259.3, 247.4, 246.7, 246.7],
  [383.3, 383.3, 388.9, 384.7, 381.9, 372.9, 375.6, 374.9, 381.9, 384.7, 388.9, 387.5, 379.8, 378.4, 378.4], [490.6, 487.8, 492, 489.2, 492, 497.6, 498.3, 493.4, 491.3, 487.1, 487.8, 487.8, 485.1, 483, 485.1]
].map(L => L.map((y, i) => [430 * i / 14, y]));
const HW = 192, HH = 267.5, KH = HW / 430, medio = i => TIRAS[i][2] + TIRAS[i][1] / 2;   // la hoja, en unidades del dibujo; las tiras, en puntos de su imagen
const LEJOS = [[0, 0, 0], [7, 24, 1.4], [-10, 49, -1.8], [9, 74, 1.3], [-6, 99, -1.6]], CADA = .95, ROMPE = 3 * CADA + 1.5;   // a dónde va a dar cada tira: [de lado, hacia abajo, giro]
const tira = (p, i) => { const q = crea('g', {}, p); corte(q, 'cambia-tiras', [0, TIRAS[i][0], 430, TIRAS[i][1]], 430, 777, 0, TIRAS[i][2], 430, TIRAS[i][1]); return q; };
const suelta = (n, i, x = 215 + LEJOS[i][0], y = medio(i) + LEJOS[i][1], giro = LEJOS[i][2]) => pon(n, { transform: `translate(${r1(x)} ${r1(y)}) rotate(${r2(giro)}) translate(-215 ${r1(-medio(i))})` });
function hojaRota(p) {
  const g = crea('g', { transform: `scale(${KH.toFixed(4)})` }, p), T = [4, 3, 2, 1, 0].map(i => tira(g, i)).reverse(), id = unico('hoja'), queda = traza(crea('clipPath', { id }, g), 'M0 0'), entera = crea('g', { 'clip-path': `url(#${id})` }, g); img(entera, 'cambia-papel', 0, 0, 430, 599);
  return t => {   // se rompe de abajo hacia arriba; cada rotura corre de izquierda a derecha y la tira gira alrededor de su punta
    let d = 'M-4 -4H434V604H-4Z';
    for (let o = 0; o < 4; o++) {
      const i = 4 - o, u = blando(entre(t, o * CADA, o * CADA + .85)), yc = medio(i); if (u <= 0) { pon(T[i], { transform: null }); continue; }
      const x = 430 * u, y = sigue(ROTURA[i - 1], x), a = -5.4 * Math.min(1, 1.5 * u), c = Math.cos(a / GR), s = Math.sin(a / GR), dx = 215 - x, dy = yc - y, v = va(t, o * CADA + .8, o * CADA + 1.5), [lx, ly, lg] = LEJOS[i];
      suelta(T[i], i, mezcla(x + dx * c - dy * s, 215 + lx, v), mezcla(y + dx * s + dy * c, yc + ly, v), mezcla(a, lg, v));
      d = `M-4 -4H434V${r1(medio(i - 1))}H-4Z` + (u < 1 ? `M${r1(x)} ${r1(medio(i - 1) - 1)}H434V${r1(ROTURA[i - 1][14][1] + 9)}${ROTURA[i - 1].filter(q => q[0] > x).reverse().map(q => `L${r1(q[0])} ${r1(q[1] + 9)}`).join('')}L${r1(x)} ${r1(y + 9)}Z` : '');
    }
    pon(queda, { d });
  };
}
// El fuego empieza en una esquina y avanza por la hoja: dos veces y media más rápido hacia arriba que de lado.
const VX = 40, VY = 98, QUEMA = 6.3, PRENDE = 1.3, PISO = HH + 45, FINB = PRENDE + QUEMA + .5;
const enOrilla = (f, t) => { const r = t * (1 + .085 * Math.sin(5 * f + 1.3) + .05 * Math.sin(11 * f + 2.1 + .5 * t) + .03 * Math.sin(27 * f - .7 * t) + .018 * Math.sin(61 * f + t)); return [HW - VX * r * Math.cos(f), HH - VY * r * Math.sin(f)]; };
const LLAMAS = [[7.4, 18.9, 56.6, 182.2], [71.3, 59.3, 72.7, 141.7], [151.3, 0, 83.3, 201], [242, 74.1, 45.5, 127], [294.9, 55.7, 68.1, 145.4], [370.3, 57, 51.5, 144], [429.2, 63.9, 72.2, 137.1], [508.8, 25.3, 70.8, 175.7]];   // en su pliego de 587 × 201
function llama(p, i, alto) {   // su base, en [0, 0]; se estira y se mece, siempre hacia arriba
  const L = LLAMAS[i % 8], k = alto / L[3], g = crea('g', {}, p); corte(g, 'cambia-llamas', L, 587, 201, -L[2] * k / 2, -L[3] * k * .92, L[2] * k, L[3] * k);
  return (x, y, s, t, f) => { ver(g, s > .04); if (s > .04) pon(g, { transform: `translate(${r1(x)} ${r1(y)}) skewX(${r1(4 * Math.sin(5.1 * t + f) + 3 * Math.sin(8.3 * t + 2 * f))}) scale(${r2(s * (1 + .07 * Math.sin(9 * t + 3 * f)))} ${r2(s * (1 + .15 * Math.sin(7.3 * t + f) + .08 * Math.sin(12.7 * t + 2 * f)))})` }); };
}
function hojaQuemada(p) {
  const id = unico('fuego'), queda = traza(crea('clipPath', { id }, p), 'M0 0', null, { 'clip-rule': 'evenodd' }); recta(crea('clipPath', { id: `${id}-h` }, p), 0, 0, HW, HH); const hoja = crea('g', { 'clip-path': `url(#${id}-h)` }, crea('g', { 'clip-path': `url(#${id})` }, p)); img(hoja, 'cambia-papel', 0, 0, HW, HH);
  const borde = ['ca-tosta', 'ca-dora', 'ca-carbon', 'ca-brasa'].map(c => traza(hoja, 'M0 0', c)), pila = crea('g', {}, p); img(pila, 'cambia-cenizas', -66, -37, 132, 37);
  const vuela = [traza(p, 'M0 0', 'ca-hojuela'), traza(p, 'M0 0', 'ca-hojuela ca-hojuela--clara')], z = azar(17), NF = 13, F = []; let suma = 0; const paso = f => Math.hypot(VX * Math.sin(f), VY * Math.cos(f)), A = Array.from({ length: 181 }, (_, i) => { const f = i / 360 * Math.PI; suma += paso(f); return [suma, f]; });
  for (let i = 0; i < NF; i++) F.push({ f: sigue(A, suma * (i + .35 + .3 * z()) / NF), llama: llama(p, i * 3 + 1, 38 + 26 * z()), g: TAU * z() });
  // Las hojuelas se sueltan de la orilla que se quema y bajan meciéndose
  const H = []; for (let i = 0; i < 40; i++) { const t0 = .5 + (QUEMA - 1) * i / 40; let q = null; for (let j = 0; j < 30; j++) { q = enOrilla(z() * Math.PI / 2, t0); if (q[0] > 4 && q[1] > 4) break; } const s = 1.8 + 2.6 * z(), baja = 66 + 16 * z(); H.push({ t0, x: q[0], y: q[1], s, g: TAU * z(), v: baja, xf: HW / 2 + (q[0] - HW / 2) * .5, dura: (PISO - 4 - q[1]) / baja, clara: z() > .6 }); }
  const llegan = H.map(q => q.t0 + q.dura).sort((a, b) => a - b), C = cerillo(p, .05), FI = Array.from({ length: 76 }, (_, i) => i / 75 * Math.PI / 2);
  return (t0, reloj) => {
    const t = t0 - PRENDE; let d = `M-6 -6H${HW + 6}V${HH + 6}H-6Z`;
    borde.forEach(n => ver(n, t > .02));
    if (t > 0) { const P = FI.map(f => enOrilla(f, t)), [x0] = P[0], y9 = P[75][1], s = P.map(q => `${r1(q[0])} ${r1(q[1])}`).join('L'); d += `M${HW + 7} ${HH + 7}L${r1(x0)} ${HH + 7}L${s}L${HW + 7} ${r1(y9)}Z`; const l = `M${s}`; borde.forEach(n => pon(n, { d: l })); }
    ver(hoja, t < QUEMA + 1); pon(queda, { d });
    F.forEach(q => { const [x, y] = enOrilla(q.f, Math.max(0, t - .04)); q.llama(x, y + 3, t > 0 && t < QUEMA + 1 ? va(t, 0, .9) * clamp(Math.min(x, y + 6) / 13, 0, 1) : 0, reloj, q.g); });
    const D = [[], []]; for (const q of H) { const u = t - q.t0; if (u <= 0 || u >= q.dura) continue; const v = u / q.dura, x = mezcla(q.x, q.xf, v) + 7 * Math.sin(2.6 * u + q.g) * Math.min(1, 2 * u), y = q.y + q.v * (u - .12 * (1 - Math.exp(-u / .12))), a = q.g + 1.3 * u, b = .35 + .65 * Math.abs(Math.cos(2.9 * u + q.g)), c = q.s * Math.cos(a), n = q.s * Math.sin(a); D[q.clara ? 1 : 0].push(`M${r1(x - c)} ${r1(y - n)}L${r1(x + n * b)} ${r1(y - c * b)}L${r1(x + c)} ${r1(y + n)}L${r1(x - n * b * .8)} ${r1(y + c * b * .8)}Z`); }
    vuela.forEach((n, i) => pon(n, { d: D[i].join('') || 'M0 0' }));
    let n = 0; while (n < 40 && llegan[n] <= t) n++; const s = Math.cbrt(n / 40); ver(pila, s > .1); pon(pila, { transform: `translate(${HW / 2} ${PISO}) scale(${r2(s)})` });
    const llega = va(t0, 0, .95), se = va(t0, 1.9, 2.8), si = t0 > 0 && t0 < 2.8; ver(C.g, si); C.pon(HW + 3 + 7 * (1 - llega + se), HH + 23 + 26 * (1 - llega) + 22 * se, -34, 1, si ? 1 : 0, reloj); for (const n of [C.g, C.f]) pon(n, { opacity: r2(va(t0, 0, .45) * (1 - va(t0, 2.3, 2.8))) });
  };
}
const PA = {
  tele: { caja: [0, 0, 566, 520], k: 1.3, L: [134, 414], y: 2, dice: 452, clase: 506, gas: [150, 190] },
  lee: { caja: [0, 0, 960, 414], k: 1, L: [270, 690], y: 2, dice: 360, clase: 404, gas: [96, 134] },
  cel: { caja: [0, 0, 560, 470], k: 1.14, L: [134, 420], y: 2, dice: 404, clase: 452, gas: [116, 154] }
};
const LA = .8, LB = LA + ROMPE + .9;
const papel = con({ t: 0, a: LA, b: LB, h: [null] }, { t: 99, a: 0, b: 0, h: [0] }, {
  caja: modo => PA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = PA[modo], tele = modo === 'tele', { k, L: [xa, xb] } = o, [A, B] = o.L.map(x => crea('g', { transform: `translate(${r1(x - HW * k / 2)} ${o.y}) scale(${k})` }, capa)), rompe = hojaRota(A), quema = hojaQuemada(B);
    const sigueSiendo = letra(capa, xa, o.dice, 'sigue siendo papel', 'ca-nombre'), ceniza = letra(capa, xb, o.dice, 'ceniza', 'ca-nombre ca-nuevo'), gas = crea('g', {}, capa); ['vapor de agua y', 'dióxido de carbono'].forEach((s, i) => letra(gas, xb, o.gas[i], s, 'ca-nombre ca-nuevo'));
    traza(gas, [-46, 0, 46].map((x, i) => { const y = o.gas[0] - 40 - (i === 1 ? 8 : 0); return `M${xb + x} ${y}V${y - 34}M${xb + x - 7} ${y - 26}L${xb + x} ${y - 35}L${xb + x + 7} ${y - 26}`; }).join(''), 'ca-flecha ca-flecha--nueva');
    const clase = [letra(capa, xa, o.clase, 'Cambio físico', 'ca-clase'), letra(capa, xb, o.clase, 'Cambio químico', 'ca-clase ca-nuevo')], alPaso = conPasos(svg, e => ({ t: Math.max(e.t, e.b + FINB + .5) }));
    boton(recta(capa, xa - 118 * k, 0, 236 * k, o.dice + 12, 'q-toca'), svg, 'Romper otra hoja', e => sinMovimiento.matches ? {} : { a: e.t }); boton(recta(capa, xb - 118 * k, 0, 236 * k, o.dice + 12, 'q-toca'), svg, 'Quemar otra hoja', e => sinMovimiento.matches ? {} : { b: e.t });
    const hora = e => tele ? e.h[0] : e.t > 90 ? 0 : LB + FINB + .4;
    return {
      empieza: alPaso,
      pinta(e) { const { t, a, b } = e, h = hora(e); rompe(t - a); quema(t - b, t); claro(sigueSiendo, va(t, a + ROMPE, a + ROMPE + .6)); claro(ceniza, va(t, b + FINB - .5, b + FINB + .1)); claro(gas, va(t, b + FINB, b + FINB + .7)); clase.forEach((n, i) => claro(n, h === null ? 0 : va(t, h + .15 * i, h + .15 * i + .5))); },
      corre: (e, seg) => e.t < Math.max(e.a + ROMPE, e.b + FINB, hora(e) ?? 0) + 1.2 ? { t: e.t + seg } : null
    };
  }
});

/* ---------- 3 · Cuáles se pueden revertir ---------- */
// Primero dos que hacen creer que es la regla: el hielo regresa y el huevo no. Con →, la hoja rota y la batería la rompen.
const alto = (n, W, H) => (p, h) => { const w = h * W / H; img(p, n, -w / 2, -h / 2, w, h); return w; };
const hojaEn = rota => (p, h) => { const k = h / (rota ? 712 : 599), g = crea('g', { transform: `scale(${k.toFixed(4)}) translate(-215 ${rota ? -350 : -299.5})` }, p); if (!rota) img(g, 'cambia-papel', 0, 0, 430, 599); else for (let i = 4; i >= 0; i--) suelta(tira(g, i), i); return 430 * k; };
const celular = carga => (p, h) => { const w = h * 240 / 454, k = w / 240; img(p, `${FIS}induccion-celular`, -w / 2, -h / 2, w, h); recta(p, -66 * k, -32 * k, 122 * k, 64 * k, 'ca-pila', { rx: 11 * k }); recta(p, 61 * k, -13 * k, 10 * k, 26 * k, 'ca-carga', { rx: 3 * k }); recta(p, -56 * k, -22 * k, 102 * k * carga, 44 * k, 'ca-carga', { rx: 4 * k }); return w; };
const PARES = [   // [columna, renglón, lo de antes, lo de después, si regresa, a qué hora empieza]
  [0, 0, alto('estados-hielos', 560, 501), alto('estados-vaso', 348, 520), true, .3], [1, 1, alto('cambia-huevo-crudo', 330, 332), alto('cambia-huevo-cocido', 330, 331), false, 3.4],
  [0, 1, hojaEn(false), hojaEn(true), false, .2], [1, 0, celular(.14), celular(1), true, 2.2]
];
const VU = {
  tele: { caja: [0, 0, 960, 336], col: [420, 790], fila: [108, 262], alto: 134, sep: 96, cab: 26, lado: [0, 0] },
  cel: { caja: [0, 0, 560, 520], col: [140, 424], fila: [174, 418], alto: 116, sep: 76, cab: 30, lado: [0, -76] }
};
VU.lee = VU.tele;
const EXC = 6.6;   // al leer, a qué hora salen las excepciones
const vuelve = con({ t: 0, h: [null] }, { t: 99, h: [0] }, {
  caja: modo => VU[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = VU[modo], tele = modo === 'tele', cel = modo === 'cel'; ['Físico', 'Químico'].forEach((s, i) => letra(capa, o.col[i], o.cab, s, `ca-clase${i ? ' ca-nuevo' : ''}`)); ['Se revierte', 'No se revierte'].forEach((s, i) => letra(capa, o.lado[0], o.fila[i] + (cel ? o.lado[1] : 10), s, 'ca-nombre', 'start'));
    const P = PARES.map(([c, f, antes, luego, regresa]) => {
      const g = crea('g', { transform: `translate(${o.col[c]} ${o.fila[f]})` }, capa), A = crea('g', { transform: `translate(${-o.sep} 0)` }, g), B = crea('g', { transform: `translate(${o.sep} 0)` }, g), wa = antes(A, o.alto), wb = luego(B, o.alto), x1 = -o.sep + wa / 2 + 9, x2 = o.sep - wb / 2 - 9, va1 = traza(g, 'M0 0', 'ca-flecha'), va2 = traza(g, 'M0 0', 'ca-flecha');
      const flecha = (n, de, a, y, u) => { const x = mezcla(de, a, u), q = a > de ? -9 : 9; ver(n, u > .03); pon(n, { d: `M${r1(de)} ${y}H${r1(x)}M${r1(x + q)} ${y - 8}L${r1(x)} ${y}L${r1(x + q)} ${y + 8}` }); };
      return t => { claro(A, va(t, 0, .5)); flecha(va1, x1, x2, regresa ? -12 : 0, va(t, .5, 1.2)); claro(B, va(t, 1, 1.6)); if (regresa) flecha(va2, x2, x1, 12, va(t, 2, 2.7)); else ver(va2, false); };
    }), alPaso = conPasos(svg), hora = e => tele ? e.h[0] : EXC;
    return {
      empieza: alPaso,
      pinta(e) { const h = hora(e); P.forEach((f, i) => f(e.t - PARES[i][5] - (i < 2 ? 0 : h === null ? 1e9 : h))); },
      corre: (e, seg) => e.t < Math.max(6.4, (hora(e) ?? 0) + 6.4) ? { t: e.t + seg } : null
    };
  },
  dice: ({ t, h }) => ({ regla: h[0] !== null && t > h[0] + 5 ? 'Que se pueda revertir es una pista, no la regla.' : '¿Todo lo que se revierte es un cambio físico?' }),
  todos: () => [{ t: 0, h: [null] }, { t: 99, h: [0] }]
});

/* ---------- 6 · Los ocho ejemplos ---------- */
// Cada uno vive en un cuadro de 220 × 128, con el piso abajo. Regresa [cómo se pinta a los u segundos, cuánto dura].
const CLAVO = `${FIS}corriente-clavo`;   // 133 × 560: la cabeza arriba y la punta abajo
function doblarClavo(p) {
  // De pie en la madera, con el martillo de lado. El doblez queda pegado a la madera: nueve cortes que giran parejo.
  const X = 74, Y = 100, LN = 112, HID = 26, B0 = 3, BL = 20, NB = 9, kn = LN / 560, g = crea('g', {}, p), pieza = (a, b) => { const n = crea('g', {}, g), c = Math.min(LN, b + .7); corte(n, CLAVO, [0, 560 - c / kn, 133, (c - a) / kn], 133, 560, -66 * kn, a - c, 133 * kn, c - a); return [n, b - a]; };
  const L = [pieza(0, HID + B0), ...Array.from({ length: NB }, (_, i) => pieza(HID + B0 + i * BL / NB, HID + B0 + (i + 1) * BL / NB)), pieza(HID + B0 + BL, LN)]; corte(p, `${FIS}torca-tabla`, [320, 0, 370, 110], 1199, 110, X - 50, Y, 100, 28);
  const dobla = al => { let x = X, y = Y + HID; L.forEach(([n, l], i) => { const a = i === 0 ? 0 : i > NB ? al : al * (i - .5) / NB; lleva(n, x, y, -a * GR); x -= l * Math.sin(a); y -= l * Math.cos(a); }); return x; };
  // El martillo gira alrededor del codo, abajo; su cara toca la cabeza del clavo y la empuja mientras se dobla. El mango se desvanece: es un acercamiento.
  const km = .36, D = 226, cara = 124.88 * km, PX = X + 13.3 + cara, PY = 20 + D, id = unico('mango'), gr = crea('linearGradient', { id: `${id}-g`, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 84, x2: 0, y2: 128 }, p); crea('stop', { offset: 0, 'stop-color': '#fff' }, gr); crea('stop', { offset: 1, 'stop-color': '#000' }, gr);
  recta(crea('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: -60, width: 330, height: 190 }, p), 0, -60, 330, 190, 'ca-mascara', { style: `fill:url(#${id}-g)` }); const M = crea('g', { mask: `url(#${id})` }, p), m = crea('g', {}, M); img(m, 'lab-martillo', -128.77 * km, -D - 42.99 * km, 264 * km, 560 * km);
  const FIN = 46 / GR;
  return [u => {
    const al = FIN * (1 - (1 - entre(u, 1.1, 1.5)) ** 2.2), x = dobla(al), toca = Math.asin((x + 13.3 * Math.cos(al) - PX + cara) / D) * GR, sube = mezcla(12, 17, va(u, .35, .75)), b = u < 1.1 ? sube * (1 - entre(u, .75, 1.1) ** 2) : toca + 26 * va(u, 1.65, 2.3);
    lleva(m, PX, PY, b); claro(M, va(u, 0, .35) * (1 - va(u, 2, 2.4)));
  }, 2.2];
}
function lanzarPelota(p) {
  // Tres tiros parabólicos, cada bote más bajo, y rueda hasta pararse. La misma g en todos.
  const R = 15, Y = 128 - R, g = 470, V = [[1.24, 88], [.76, 40], [.44, 17]], camino = traza(p, 'M0 0', 'ca-camino'), fue = circulo(p, 28, Y, R, 'ca-fue'), b = crea('g', {}, p); img(b, `${FIS}energia-pelota`, -R, -R, 2 * R, 2 * R);
  const T0 = .35, en = u => { let t = u - T0, x = 28; if (t <= 0) return [x, Y]; for (const [T, dx] of V) { if (t < T) return [x + dx * t / T, Y - g * t * (T - t) / 2]; t -= T; x += dx; } return [x + 12 * (1 - Math.exp(-t / .3)), Y]; };
  return [u => { const [x, y] = en(u); lleva(b, x, y, (x - 28) / R * GR); claro(fue, va(u, T0 + .25, T0 + .7)); const N = Math.ceil(clamp((u - T0) / 1.24, 0, 1) * 30); pon(camino, { d: N > 1 ? 'M' + Array.from({ length: N + 1 }, (_, i) => en(T0 + Math.min(u - T0, 1.24 * i / 30))).map(q => `${r1(q[0])} ${r1(q[1])}`).join('L') : 'M0 0' }); }, 3.3];
}
function disolverAzucar(p) {
  const U = 9.2, X = 70, piso = 126, agua = piso - 5 * U, k = 7 * U / 614.08, w = 3.5 * U, forma = `M${r1(X - w)} ${agua}V${r1(piso - 4)}Q${r1(X - w)} ${piso} ${r1(X - w + 4)} ${piso}H${r1(X + w - 4)}Q${r1(X + w)} ${piso} ${r1(X + w)} ${r1(piso - 4)}V${agua}Z`;
  traza(p, forma, 'ca-agua'); crea('ellipse', { cx: X, cy: agua, rx: w, ry: w * .07, class: 'ca-agua ca-cara' }, p); const atras = [3, 2, 1].map(() => traza(p, 'M0 0', 'ca-grano')), c = crea('g', {}, p), kc = 12 * U / 920; img(c, `${FIS}calor-cuchara`, -60.5 * kc, -920 * kc, 93 * kc, 920 * kc); const frente = [3, 2, 1].map(() => traza(p, 'M0 0', 'ca-grano')); traza(p, forma, 'ca-agua ca-velo'); img(p, `${FIS}calor-vaso`, X - 334.8 * k, piso - 806.1 * k, 726 * k, 820 * k);
  const ks = U / 113.7, S = crea('g', {}, p), lleno = crea('g', {}, S); img(lleno, 'disuelve-monton', -6 * ks, -227 * ks, 568 * ks, 237 * ks); img(S, 'disuelve-cuchara', -8 * ks, -30 * ks, 1421 * ks, 147 * ks);
  const z = azar(8), N = 80, y0 = piso - 9.3 * U + 3, G = 1100, cae = Math.sqrt(2 * (agua - y0) / G), D = Array.from({ length: N }, (_, i) => { const l = (z() - z()) * .85; return { t0: 1 + .75 * (i + z()) / N, x: X + 4 * (z() - .5), lx: X + l * 23, h: 10 * (1 - Math.abs(l)) * Math.cbrt(i / N), f: TAU * z(), R: 5 + 21 * Math.sqrt(z()), y: 5 + 34 * z(), w: TAU * (.8 + .4 * z()), t1: 3 + .5 * z(), dura: .7 + 1 * z() }; });
  return [u => {
    const giro = -25 * va(u, .75, 1.1) * (1 - va(u, 1.9, 2.3)), sale = va(u, 2, 2.5); lleva(S, X + 3 + 60 * (1 - va(u, 0, .6)) + 70 * sale, piso - 9.3 * U, giro); claro(S, va(u, 0, .4) * (1 - sale)); const q = 1 - entre(u, 1, 1.8); ver(lleno, q > .03); pon(lleno, { transform: `scale(${r2(.3 + .7 * Math.sqrt(q))} ${r2(Math.max(.02, q))})` });
    const A = [[], [], []], F = [[], [], []]; for (const d of D) { const v = u - d.t0; if (v <= 0 || u > d.t1 + d.dura) continue; let x, y, s = 1, f = 1; if (v < cae) { x = d.x; y = y0 + G * v * v / 2; } else { const m = va(u, d.t1, d.t1 + .5), b = piso - 2 - d.h, y1 = Math.min(b, agua + 62 * (v - cae)); x = mezcla(d.x, d.lx, blando(entre(y1, agua, b))); y = y1; if (m > 0) { const a = d.f + d.w * (u - d.t1); x = mezcla(x, X + d.R * Math.cos(a), m); y = mezcla(y, piso - d.y, m); f = Math.sin(a); s = 1 - entre(u, d.t1, d.t1 + d.dura); } } const i = s > .66 ? 0 : s > .33 ? 1 : 2; (f > 0 ? F : A)[i].push([x, y]); }
    [[A, atras], [F, frente]].forEach(([L, n]) => L.forEach((l, i) => pon(n[i], { d: puntos(l) || 'M0 0', 'stroke-width': [2.7, 1.9, 1][i] })));
    const e = va(u, 2.5, 3), a = va(u, 4.5, 5), g = va(u, 3, 3.3) * (1 - va(u, 4.3, 4.6)), f = TAU * .95 * (u - 3); ver(c, e > 0 && a < 1); lleva(c, X + 15 * Math.cos(f) * g, piso - 2 - 1.5 * (1 + Math.sin(f)) * g - 92 * (1 - e + a), 7 * Math.cos(f) * g); claro(c, e * (1 - a));
  }, 4.7];
}
function secarRopa(p) {
  const k = 112 / 734, X = 34, Y = 4, id = unico('moja'); linea(p, 8, Y + 62 * k, 160, Y + 62 * k, 'ca-cuerda'); traza(p, Array.from({ length: 12 }, (_, i) => { const a = TAU * i / 12, s = Math.cos(a), n = Math.sin(a); return `M${r1(196 + 17 * s)} ${r1(23 + 17 * n)}L${r1(196 + 23 * s)} ${r1(23 + 23 * n)}`; }).join(''), 'ca-rayos'); circulo(p, 196, 23, 13, 'ca-sol'); img(p, 'estados-playera', X, Y, 760 * k, 734 * k); const baja = traza(crea('clipPath', { id }, p), 'M0 0'); img(crea('g', { 'clip-path': `url(#${id})` }, p), 'cambia-playera-mojada', X, Y, 760 * k, 734 * k); const gotas = traza(p, 'M0 0', 'ca-gota'), G = [[70, .1], [104, .5], [128, 1], [84, 1.5]];
  return [u => {   // se seca de arriba hacia abajo: lo que escurre se junta abajo
    const y = mezcla(8, 124, va(u, .5, 3.9)); pon(baja, { d: `M0 130H200V${r1(y)}${Array.from({ length: 21 }, (_, i) => { const x = 200 - 10 * i; return `L${x} ${r1(y + 3.4 * Math.sin(x * .09 + 1) + 2 * Math.sin(x * .23))}`; }).join('')}Z` });
    pon(gotas, { d: bolitas(G.map(([x, t]) => { const v = u - t; return v > 0 && v < .32 ? [x, 117 + 190 * v * v, 2.3 * Math.min(1, 9 * v)] : null; }).filter(Boolean)) || 'M0 0' });
  }, 3.9];
}
function oxidarClavo(p) {
  // El mismo clavo, acostado. El óxido empieza bajo las gotas de agua y se extiende.
  const k = 178 / 560, g = crea('g', { transform: `translate(198 62) rotate(90) scale(${k.toFixed(4)})` }, p), id = unico('oxido'), gr = crea('radialGradient', { id: `${id}-g` }, g); for (const [o, a] of [[0, 1], [.62, 1], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, gr); img(g, CLAVO, 0, 0, 133, 560);
  const m = crea('mask', { id, maskUnits: 'userSpaceOnUse', x: -10, y: -10, width: 153, height: 580 }, g); img(crea('g', { mask: `url(#${id})` }, g), 'cambia-oxido', 0, 0, 133, 560);
  const z = azar(23), GO = [[62, 120, 27], [72, 250, 22], [58, 372, 25], [70, 474, 19]], M = Array.from({ length: 44 }, (_, i) => { const y = 14 + 540 * (i + z()) / 44, x = 44 + 44 * z(), d = Math.min(...GO.map(q => Math.hypot(q[0] - x, q[1] - y))); return [x, y, .9 + d * .017 + .7 * z(), 34 + 20 * z()]; }); [[20, 14], [112, 14], [66, 14]].forEach(([x, y]) => M.push([x, y, 2.2 + .5 * z(), 44]));
  const n = M.map(([x, y]) => circulo(m, x, y, 0, 'ca-mascara', { style: `fill:url(#${id}-g)` })), D = GO.map(([x, y, r]) => { const q = crea('g', { transform: `translate(${x} ${y})` }, g), s = crea('g', {}, q); circulo(s, 0, 0, r, 'ca-rocio'); traza(s, `M${-r * .1} ${r1(r * .55)}A${r1(r * .6)} ${r1(r * .6)} 0 0 1 ${r1(-r * .58)} ${r1(r * .05)}`, 'ca-brillo'); return s; });
  return [u => { n.forEach((q, i) => pon(q, { r: r1(M[i][3] * (1 - Math.exp(-1.25 * Math.max(0, u - M[i][2])))) })); D.forEach((q, i) => { const s = va(u, .12 * i, .12 * i + .4); pon(q, { transform: `scale(${r2(Math.max(.01, s))})` }); claro(q, s * (1 - va(u, 3.2, 4.1))); }); }, 4.2];
}
function encenderCerillo(p) {
  const K = 84 / 859; img(p, 'cambia-caja', 6, 56, 108, 24.5); const chispas = traza(p, 'M0 0', 'ca-chispa'), C = cerillo(p, K), z = azar(3), S = Array.from({ length: 11 }, () => [-2.6 + 1.9 * z(), 60 + 70 * z(), .05 * z()]);
  return [(u, reloj) => {   // la cabeza raspa la lija, prende y la mano lo endereza
    const raspa = entre(u, .85, 1.15), x = u < 1.15 ? 26 + 5 * (1 - va(u, 0, .5)) - 6 * va(u, .5, .85) + 82 * raspa ** 1.6 : mezcla(102, 152, va(u, 1.15, 2)), y = 68 - 9 * va(u, 1.15, 2), v = u - 1.08, fuego = u < 1.08 ? 0 : va(u, 1.08, 1.4) * (1 + .22 * Math.exp(-3.5 * Math.max(0, u - 1.4)));
    C.pon(x, y, -38 * (1 - va(u, 1.2, 2)), va(u, 1.3, 2.4), fuego, reloj); pon(chispas, { d: v > 0 && v < .26 ? S.map(([a, q, r]) => { const w = Math.max(0, v - r), d = q * w, e = d + 6; return `M${r1(x + d * Math.cos(a))} ${r1(y + d * Math.sin(a))}L${r1(x + e * Math.cos(a))} ${r1(y + e * Math.sin(a))}`; }).join('') : 'M0 0' });
  }, 2.4, true];
}
const LUZ = 'M232 120L262 111L300 86L342 69L382 67L415 85L434 112L446 150L447 190L440 230L424 262L408 285L372 342L330 384L282 411L230 424L180 417L140 399L112 379L97 358L102 336L120 323L150 331L190 327L220 306L240 270L247 230L245 190L240 152Z', TUBO = [[0, 190, -14], [.3, 195, 62], [.55, 213, 114], [.75, 246, 158], [1, 262, 214]], SALE = [[0, 92, 357], [.35, 62, 364], [.7, 36, 402], [1, 28, 452]];
function digerir(p) {
  // Tres bocados bajan, el estómago los revuelve con su jugo y se deshacen en moléculas más chicas, que siguen hacia el intestino.
  const k = 128 / 462, g = crea('g', { transform: `translate(38 0) scale(${k.toFixed(4)})` }, p), id = unico('luz'); traza(crea('clipPath', { id }, g), LUZ); img(g, 'cambia-estomago', 0, 0, 470, 462); const dentro = crea('g', { 'clip-path': `url(#${id})` }, g), jugo = traza(dentro, 'M0 0', 'ca-jugo'), N = ['ca-comida', 'ca-comida ca-comida--verde', 'ca-comida ca-comida--clara'].map(c => traza(g, 'M0 0', c)), moles = traza(g, 'M0 0', 'ca-molecula'), z = azar(41);
  const lugar = () => { for (;;) { const x = 130 + 250 * z(), y = 318 + 90 * z(); if (y > 318 + Math.max(0, (190 - x) * .32) && y < 408 - Math.max(0, (x - 262) * .5) - Math.max(0, (190 - x) * .3)) return [x, y]; } };
  const T = Array.from({ length: 21 }, (_, i) => ({ b: Math.floor(i / 7), de: [22 * (z() - .5), 34 * (z() - .5)], a: lugar(), r: 11 + 7 * z(), f: TAU * z(), c: i % 3, forma: Array.from({ length: 6 }, (_, j) => [TAU * j / 6 + .5 * z(), .75 + .4 * z()]) })), Q = Array.from({ length: 54 }, (_, i) => { const t = T[i % 21]; return { t0: 2.5 + 2 * z(), a: [t.a[0] + 26 * (z() - .5), t.a[1] + 20 * (z() - .5)], f: TAU * z(), sale: i % 3 === 0 ? 4.1 + 1.6 * z() : null }; });
  return [u => {
    const L = [[], [], []], nivel = 414 - 98 * (va(u, .7, 1.2) + va(u, 1.2, 1.7) + va(u, 1.7, 2.2)) / 3; pon(jugo, { d: nivel < 412 ? `M80 440V${r1(nivel)}${Array.from({ length: 25 }, (_, i) => { const x = 80 + 14 * i; return `L${x} ${r1(nivel + 3 * Math.sin(x * .05 + 3 * u) + 2 * Math.sin(x * .11 - 4 * u))}`; }).join('')}V440Z` : 'M0 0' });
    for (const q of T) { const t = u - .15 - .5 * q.b; if (t <= 0) continue; const e = entre(t, 0, .75), m = va(t, .75, 1.2); let x = sigue(TUBO, e, 1) + q.de[0] * .7, y = sigue(TUBO, e, 2) + q.de[1] * .8; const bx = 12 * Math.sin(1.7 * u + q.f), by = 7 * Math.cos(2.1 * u + q.f); x = mezcla(x, q.a[0] + bx, m); y = mezcla(y, q.a[1] + by, m * m); const s = q.r * (e < 1 ? .72 : 1) * (1 - entre(u, 2.1 + .1 * (q.f % 1), 4.6)) ** .6; if (s < 1) continue; L[q.c].push('M' + q.forma.map(([a, w]) => `${r1(x + s * w * Math.cos(a + .5 * u))} ${r1(y + s * w * Math.sin(a + .5 * u))}`).join('L') + 'Z'); }
    N.forEach((n, i) => pon(n, { d: L[i].join('') || 'M0 0' }));
    pon(moles, { d: puntos(Q.filter(q => u > q.t0).map(q => { let x = q.a[0] + 13 * Math.sin(1.9 * u + q.f), y = q.a[1] + 8 * Math.cos(2.3 * u + q.f); if (q.sale !== null && u > q.sale) { const m = va(u, q.sale, q.sale + .9), s = entre(u, q.sale + .9, q.sale + 1.9); if (s > 0) { x = sigue(SALE, s, 1) + 4 * Math.sin(q.f); y = sigue(SALE, s, 2); if (s >= 1) return null; } else { x = mezcla(x, 92, m); y = mezcla(y, 357, m); } } return [x, y]; }).filter(Boolean)) || 'M0 0' });
  }, 4.7, true];
}
function cocerHuevo(p) {
  // La clara se cuaja de la orilla hacia la yema.
  const k = 124 / 396, g = crea('g', { transform: `translate(16 2) scale(${k.toFixed(4)})` }, p), id = unico('clara'), gr = crea('radialGradient', { id: `${id}-g` }, g); for (const [o, a] of [[0, 1], [.7, 1], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, gr); img(g, 'cambia-sarten-crudo', 0, 0, 600, 396);
  const m = crea('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 600, height: 396 }, g); recta(m, 0, 0, 600, 396, 'ca-mascara', { style: 'fill:#fff' }); const falta = circulo(m, 195, 196, 0, 'ca-mascara', { style: `fill:url(#${id}-g)` }); img(crea('g', { mask: `url(#${id})` }, g), 'cambia-sarten-cocido', 0, 0, 600, 396);
  return [u => { const r = 168 * (1 - entre(u, .5, 3.6) ** .85); pon(falta, { r: r1(Math.max(0, r)) }); }, 3.6];
}
const OCHO = [[doblarClavo, 'Doblar un clavo', 'sigue siendo hierro'], [lanzarPelota, 'Lanzar una pelota', 'sigue siendo hule'], [disolverAzucar, 'Disolver azúcar', 'sigue siendo azúcar'], [secarRopa, 'Secar ropa al sol', 'el agua se hizo vapor'], [oxidarClavo, 'Oxidarse un clavo', 'óxido de hierro'], [encenderCerillo, 'Encender un cerillo', 'carbón y gases'], [digerir, 'Digerir los alimentos', 'nutrientes simples'], [cocerHuevo, 'Cocer un huevo', 'proteínas unidas']];
const OC = {
  tele: { caja: [0, 0, 988, 412], k: 1, cab: [25, 239], en: i => [251 * (i % 4) + 6, i < 4 ? 36 : 250], frase: ['Físico: cambia la forma, la posición, el tamaño o el estado', 'Químico: se forma una sustancia nueva'], dy: 27 },
  cel: { caja: [0, 0, 560, 962], k: 1.24, cab: [30, 518], en: i => [288 * (i % 2), (i < 4 ? 44 : 532) + 218 * (Math.floor(i / 2) % 2)], frase: ['Físico: la sustancia no cambia', 'Químico: aparece otra'], dy: 28 }
};
OC.lee = OC.tele;
const SALEN = [.4, 2.2, 4, 7.2, .4, 3, 4.8, 8.4], SEGUNDO = 11.4;
const ocho = con({ t: 0, h: [null], r: Array(8).fill(null) }, { t: 99, h: [0], r: Array(8).fill(0) }, {
  caja: modo => OC[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = OC[modo], tele = modo === 'tele', R = [crea('g', {}, capa), crea('g', {}, capa)]; o.frase.forEach((s, i) => { const [a, b] = s.split(': '), n = letra(R[i], 0, o.cab[i], '', 'ca-cabeza', 'start'); crea('tspan', { class: `ca-cabeza__que${i ? ' ca-nuevo' : ''}` }, n).textContent = `${a}:`; crea('tspan', { dx: 10 }, n).textContent = b; });
    const C = OCHO.map(([dibuja, nombre, dice], i) => { const [x, y] = o.en(i), g = crea('g', { transform: `translate(${x} ${y})` }, R[i < 4 ? 0 : 1]), [f, dura, vivo] = dibuja(crea('g', { transform: o.k === 1 ? null : `scale(${o.k})` }, g)), n = letra(g, 104 * o.k, 128 * o.k + o.dy, dice, `ca-dice${i < 4 ? '' : ' ca-nuevo'}`); boton(recta(g, 0, -6, 214 * o.k, 128 * o.k + o.dy + 14, 'q-toca'), svg, `${nombre}: otra vez`, e => ({ r: e.r.map((v, j) => j === i ? e.t - YA() : v) })); return { f, n, dura, vivo, antes: null }; });
    const alPaso = conPasos(svg), hora = (e, i) => e.r[i] ?? (i < 4 ? SALEN[i] : tele ? e.h[0] === null ? null : e.h[0] + SALEN[i] : SEGUNDO + SALEN[i]);
    return {
      empieza: () => { C.forEach(c => { c.antes = null; }); alPaso(); },
      pinta(e) {
        claro(R[1], !tele ? 1 : e.h[0] === null ? 0 : va(e.t, e.h[0], e.h[0] + .5));
        C.forEach((c, i) => { const h = hora(e, i), u = h === null ? -1 : e.t - h, v = clamp(u, 0, c.vivo ? 1e9 : c.dura + 1); if (v !== c.antes || c.vivo) { c.f(v, e.t); c.antes = v; } claro(c.n, va(u, c.dura - .2, c.dura + .4)); });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 7 · Las mismas burbujas ---------- */
/* Un gas: moléculas que vuelan derecho, giran y rebotan, en un cuadro que se repite. Cada una es [masa, giro, sus átomos], y
   cada átomo, [x, y, clase]. Con 10.5 = 1 Å y un segundo de pantalla por medio picosegundo, el agua a 100 °C va a 22 por
   segundo en cada eje; el dióxido de carbono a 20 °C, a 12. En una burbuja de verdad están mucho más lejos unas de otras. */
const AGUA = { vel: 21.8, giro: 6.6, atomos: [[-.7, 0, 0], [5.5, 8, 1], [5.5, -8, 1]] }, CO2 = { vel: 12.3, giro: 1.2, atomos: [[0, 0, 0], [12.2, 0, 1], [-12.2, 0, 1]] };
function gas(M, semilla, R) {
  const z = azar(semilla), L = 2 * R + 60, da = d => d - L * Math.round(d / L), normal = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(TAU * z()), B = []; for (let i = 0; i < 9; i++) if (i !== 4 || M === AGUA) B.push({ x: (i % 3 + .5) * L / 3 - L / 2 + 8 * normal(), y: (Math.floor(i / 3) + .5) * L / 3 - L / 2 + 8 * normal(), a: TAU * z(), vx: M.vel * normal(), vy: M.vel * normal(), w: M.giro * normal() });
  const H = 1 / 120, avanza = () => { for (const b of B) { b.x = da(b.x + b.vx * H); b.y = da(b.y + b.vy * H); b.a += b.w * H; } for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j], dx = da(p.x - q.x), dy = da(p.y - q.y), d = Math.hypot(dx, dy) || 1, v = ((p.vx - q.vx) * dx + (p.vy - q.vy) * dy) / d; if (d < 46 && v < 0) { p.vx -= v * dx / d; p.vy -= v * dy / d; q.vx += v * dx / d; q.vy += v * dy / d; } } };
  let debe = 0; return { corre(seg) { debe += Math.min(seg, .1); while (debe > H) { debe -= H; avanza(); } }, ve(c) { return B.flatMap(b => M.atomos.filter(a => a[2] === c).map(([x, y]) => [b.x + x * Math.cos(b.a) - y * Math.sin(b.a), b.y + x * Math.sin(b.a) + y * Math.cos(b.a)])); } };
}
// Burbujas que nacen en [x, y], suben meciéndose, crecen un poco y se acaban en la superficie. Siempre hay las mismas.
const burbujea = (p, L) => { const n = traza(p, 'M0 0', 'ca-burbuja'); return (t, q = 1) => pon(n, { d: bolitas(L.filter((_, i) => i < q * L.length).map(b => { const u = ((t / b.dura + b.f) % 1 + 1) % 1, s = Math.min(1, 6 * u); return [b.x + b.lado * u + b.mece * Math.sin(b.w * t + 9 * b.f), b.y - (b.y - b.sale) * u ** 1.25, b.r * s * (.7 + .5 * u)]; })) || 'M0 0' }); };
const BU = {
  tele: { caja: [0, 0, 604, 550], olla: [146, 100, .262], vaso: [146, 490, 21], L: [[470, 94], [470, 376]], R: 92, dice: [[146, 238], [146, 530]], quien: [[470, 222, 260], [470, 504, 542]] },
  lee: { caja: [0, 0, 960, 322], olla: [136, 106, .272], vaso: [580, 240, 21.5], L: [[382, 94], [820, 94]], R: 90, dice: [[136, 258], [580, 278]], quien: [[382, 222, 262], [820, 222, 262]] }
};
BU.cel = BU.tele;
const burbujas = con({ t: 0, h: [null, null, null] }, { t: 99, h: [0, 0, 0] }, {
  caja: modo => BU[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = BU[modo], tele = modo === 'tele', { R } = o, [ax, ay, kA] = o.olla, z = azar(6), x0 = ax - 490 * kA, y0 = ay - 378 * kA, en = (x, y) => [x0 + x * kA, y0 + y * kA];
    img(capa, `${FIS}calor-olla`, x0, y0, 980 * kA, 757 * kA); const [w0, arriba] = en(149, 176), [w1, fondo] = en(831, 560), hierve = burbujea(capa, Array.from({ length: 34 }, () => { const l = (z() + z()) / 2; return { x: mezcla(w0 + 12, w1 - 12, l), y: fondo - 3, sale: arriba + 6, lado: 60 * (l - .5) * z(), mece: 1.5 + 2.5 * z(), w: 3 + 3 * z(), f: z(), r: 3.2 + 4.6 * z(), dura: 1.4 + 1.1 * z() }; }));
    // El vinagre y su montón de bicarbonato: las burbujas nacen ahí, sin calentar, y arriba hacen espuma
    const [bx, piso, U] = o.vaso, w = 3.5 * U, vin = piso - 5.2 * U, kv = 7 * U / 614.08, forma = `M${r1(bx - w)} ${r1(vin)}V${r1(piso - 9)}Q${r1(bx - w)} ${piso} ${r1(bx - w + 9)} ${piso}H${r1(bx + w - 9)}Q${r1(bx + w)} ${piso} ${r1(bx + w)} ${r1(piso - 9)}V${r1(vin)}Z`; traza(capa, forma, 'ca-vinagre'); crea('ellipse', { cx: bx, cy: r1(vin), rx: w, ry: w * .07, class: 'ca-vinagre ca-cara' }, capa); img(capa, 'lab-sal', bx - 2.7 * U, piso - 1.25 * U, 5.4 * U, 1.25 * U);
    const reacciona = burbujea(capa, Array.from({ length: 54 }, () => { const l = (z() - z()) * .9; return { x: bx + l * 2.4 * U, y: piso - 1.1 * U * (1 - Math.abs(l)) - 2, sale: vin + 4, lado: 26 * (z() - .5), mece: 1 + 2 * z(), w: 3 + 4 * z(), f: z(), r: 2 + 3 * z(), dura: 1.1 + 1.2 * z() }; }));
    const espuma = traza(capa, 'M0 0', 'ca-burbuja'), E = Array.from({ length: 84 }, () => { const l = 2 * z() - 1, r = 2 + 4.4 * z() * z(), h = z() * z(); return { x: bx + l * (w - r - 2), y: vin + 3 - 13 * h * (1 - .5 * l * l), r, f: z(), dura: .9 + 1.4 * z() }; }).sort((a, b) => a.y - b.y); img(capa, `${FIS}calor-vaso`, bx - 334.8 * kv, piso - 806.1 * kv, 726 * kv, 820 * kv);
    letra(capa, ...o.dice[0], 'agua que hierve', 'ca-nombre'); if (modo === 'lee') ['vinagre y', 'bicarbonato'].forEach((s, i) => letra(capa, o.dice[1][0], o.dice[1][1] + 34 * i, s, 'ca-nombre')); else letra(capa, ...o.dice[1], 'vinagre y bicarbonato', 'ca-nombre');
    const chicas = [[...en(610, 372)], [bx + 1.5 * U, piso - 3.2 * U]], clases = [['ca-o', 'ca-h'], ['ca-c', 'ca-oc']], mundo = [gas(AGUA, 5, R), gas(CO2, 12, R)], L = o.L.map(([x, y], i) => {
      const g = crea('g', {}, capa), id = unico('gas'); traza(g, tangentes([x, y, R], [...chicas[i], 12]), 'ca-cono'); circulo(g, ...chicas[i], 12, 'ca-lente ca-lente--chica'); circulo(crea('clipPath', { id }, g), x, y, R); circulo(g, x, y, R, 'ca-lente__fondo'); const c = crea('g', { 'clip-path': `url(#${id})` }, crea('g', {}, g)), q = crea('g', { transform: `translate(${x} ${y})` }, c), n = [1, 0].map(k => traza(q, 'M0 0', clases[i][k])); circulo(g, x, y, R, 'ca-lente');
      const d = crea('g', {}, g); const [qx, q1, q2] = o.quien[i]; letra(d, qx, q1, i ? 'dióxido de carbono' : 'agua', `ca-nombre${i ? ' ca-nuevo' : ''}`); letra(d, qx, q2, i ? 'Cambio químico' : 'Cambio físico', `ca-clase${i ? ' ca-nuevo' : ''}`); return { g, n };
    });
    const alPaso = conPasos(svg), hora = (e, i) => tele ? e.h[i] : [1.4, 3][i];
    return {
      empieza: alPaso,
      pinta(e) { hierve(e.t); reacciona(e.t); pon(espuma, { d: bolitas(E.map(b => { const u = ((e.t / b.dura + b.f) % 1 + 1) % 1; return [b.x, b.y, b.r * Math.min(1, 7 * u)]; })) }); L.forEach((l, i) => { const h = hora(e, i), a = h === null ? 0 : va(e.t, h, h + .6); claro(l.g, a); if (a > 0) l.n.forEach((n, k) => pon(n, { d: puntos(mundo[i].ve(1 - k)) })); }); },
      corre: (e, seg) => { mundo.forEach(m => m.corre(seg)); return { t: e.t + seg }; }
    };
  },
  dice: ({ h }) => ({ pista: h[2] !== null ? 'También son pistas un sólido que aparece, otro color u olor, calor o luz.' : 'Las burbujas son una pista. Lo que decide es de qué son.' }),
  todos: () => [{ h: [null, null, null] }, { h: [0, 0, 0] }]
});

const PIEZAS = { papel, vuelve, ocho, burbujas };
arranca(PIEZAS);
alImprimir(PIEZAS);
