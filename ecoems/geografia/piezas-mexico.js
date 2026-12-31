/* piezas-mexico.js — los dibujos de México en «Placas, volcanes, sismos y relieve» (Geografía). El motor es assets/js/piezas.js.
     mexico     un corte a escala, de la fosa a la Ciudad de México: la placa de Cocos se hunde, avanza acostada y cae;
     tiembla    los estados que están junto al límite de una placa;
     volcanes   el Eje Volcánico, de costa a costa, y cuatro volcanes en su lugar;
     vapor      el magma calienta el agua de abajo: géiser, aguas termales y fumarola;
     suelos     dos edificios iguales en el mismo sismo, uno sobre roca y otro sobre el lodo del antiguo lago;
     formas     las cuatro formas del relieve, sobre un corte de Veracruz a Acapulco;
     sierras    las sierras de México, y viajes: qué sierra se cruza al ir de una ciudad a otra.
   Los mapas salen de placas-mexico.js (Natural Earth, en la proyección del INEGI) y cada ciudad va en sus coordenadas. */
import { arranca, clamp, crea, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, blando, claro, entre, sigue, va } from '../quimica/utiles-piezas.js?v=20261229-disuelve';
import { cinta, corte, dibujo, gotas, humo, img, letra, limite, linea2, rango, recorte, rumbo, tela, temblores, texto, ya } from './utiles-placas.js?v=20261230-placas';
import { MEXICO } from './placas-mexico.js?v=20261230-placas';

const guia = (p, x1, y1, x2, y2) => linea(p, r1(x1), r1(y1), r1(x2), r1(y2), 'pl-guia');

/* ---------- 9 · De Acapulco al Popocatépetl ---------- */
// k son las unidades que mide un kilómetro, igual hacia abajo que de lado. Sólo el relieve va cuatro veces más alto. Las
// distancias son desde la fosa. La placa: baja unos 15°, va acostada a 45 km de profundidad y a 300 km de la fosa cae a 75°.
const ME = {
  tele: { caja: [0, 0, 960, 344], k: 2.05, x: 150, y: 92, mar: [8, 82], aca: [306, 60], popo: [808, 56], cdmx: [906, 26], na: [560, 142], cocos: [560, 221], flecha: 463, magma: [905, 236], escala: [40, 316] },
  cel: { caja: [0, 0, 560, 300], k: 1.3, x: 34, y: 86, aca: [140, 54], popo: [440, 50], cdmx: [516, 24], na: [282, 126], cocos: [316, 172], flecha: 238, magma: [506, 196], escala: [30, 276] }
};
const FONDO = [[14, 4.6], [30, 3.2], [46, 1.7], [60, .4]], TIERRA = [[70, 0], [76, 120], [84, 600], [96, 1500], [108, 2350], [118, 2750], [126, 2600], [138, 2150], [150, 1350], [160, 1250], [172, 900], [186, 600], [200, 500], [212, 560], [226, 820], [240, 1050], [258, 1150], [274, 1250], [288, 1550], [300, 2000], [312, 2350], [352, 2380], [366, 2240], [420, 2240]];
const mexico = dibujo(ME, 2, [1.4, 8], (capa, o) => {
  const { k, x: x0, y: y0 } = o, [, , W, H] = o.caja, f = k / 2.05, HO = 26 * k, X = q => x0 + q * k, Y = d => y0 + d * k, A = m => y0 - m * .004 * k;
  const p = crea('g', recorte(capa, `M0 0h${W}v${H}h${-W}Z`).a, capa), l = crea('g', {}, capa);
  const O = tela(p, 'oceanica', 264 * f, HO), C = tela(p, 'continental', 486 * f, 136 * f, { y: r2(y0 - 36 * f) }), M = tela(p, 'manto', 980, 492, { x: -10, y: y0 }), MG = tela(p, 'magma', 60, 60);
  recta(p, -5, y0 + 6 * f, W + 10, H, 'pl-tela', { style: M.url }); recta(p, -5, y0, X(72) + 5, 8 * k, 'pl-mar');
  const S = cinta(p, O, HO, [X(-95), Y(4.5)], [[85.24], [13.03, 17], [123.9], [15.93, -17], [162.7], [41.9, 75], [110]].map(([L, g]) => [L * k, g || 0])), en = q => [X(q), S.baja(X(q))];
  const toca = [en(0), ...S.eje.filter(q => q[0] > X(0) + 1 && q[0] < X(300) - 1).map(q => [q[0], q[1]]), en(300)], tierra = suaviza(TIERRA.map(([q, m]) => [X(q), A(m)]), 4);
  // El Popocatépetl va detrás del terreno: su falda no se ve cortada
  const [PW, PH, PY, PX] = POPO, hP = A(2350) - A(5419) + 4 * f, wP = hP * PW / (PH - PY), xP = X(337); corte(p, 'popocatepetl', [0, PY, PW, PH - PY], PW, PH, xP - PX * wP, A(5419), wP, hP); const echa = humo(p, xP, A(5419) + 2, 36 * f);
  traza(p, `${linea2([en(0), ...FONDO.map(([q, d]) => [X(q), Y(d)]), ...tierra, [X(420), Y(45)], [X(300), Y(45)], ...toca.slice().reverse()])}Z`, 'pl-tela pl-tinta', { style: C.url });
  traza(p, `M-5 ${y0}H${X(70)}`, 'pl-orilla'); traza(p, linea2(tierra.map(([a, b]) => [a, b + 2])), 'pl-suelo pl-suelo--fino'); traza(p, linea2(tierra), 'pl-pasto pl-pasto--fino');
  img(p, 'acapulco', X(76) - 23 * f, y0 - 19.4 * f, 46 * f, 19.8 * f);
  for (const [n, q, h, r] of [['edificio', 356.5, 15, 440 / PISOS.at(-1)], ['edificio', 362, 20, 440 / PISOS.at(-1)], ['torre', 367, 37, .2063], ['edificio', 372, 17, 440 / PISOS.at(-1)], ['edificio', 377.5, 13, 440 / PISOS.at(-1)]]) img(p, n, X(q) - h * f * r / 2, A(2240) - h * f + 1, h * f * r, h * f);
  // El magma: sale de la placa a unos 88 km de profundidad y se junta en una cámara, debajo del volcán
  const sube = gotas(p, [[X(336), Y(86)], [X(338), Y(64)], [X(336.6), Y(42)], [xP, Y(16)]], { n: 8, r: 5.2 * f, dura: 4.2 }), camara = crea('ellipse', { cx: 0, cy: 0, rx: r1(17 * f), ry: r1(8 * f), class: 'pl-tela pl-camara', style: MG.url }, p), tubo = recta(p, r1(xP - 2 * f), r1(A(2350)), r1(4 * f), r1(Y(8) - A(2350)), 'pl-tela pl-camara', { style: MG.url });
  limite(p, linea2(toca)); rumbo(p, o.flecha, Y(45) + HO / 2, 76 * f, 0, 12 * f);
  const s21 = en(61), s17 = [X(269), Y(57)], T21 = temblores(p, [[0, ...s21, 1.5]], 62 * f), T17 = temblores(p, [[0, ...s17, 1.5]], 62 * f);
  if (o.mar) letra(l, ...o.mar, 'océano Pacífico', 'pl-chico', 'start'); letra(l, ...o.aca, 'Acapulco'); letra(l, ...o.popo, 'Popocatépetl', '', 'end'); letra(l, ...o.cdmx, 'CDMX'); letra(l, ...o.na, 'Norteamericana', 'pl-placa pl-roca'); letra(l, ...o.cocos, 'Cocos', 'pl-placa pl-roca');
  const [ex, ey] = o.escala; traza(l, `M${ex} ${ey - 5}v10M${ex} ${ey}h${r1(100 * k)}m0 -5v10`, 'pl-escala'); letra(l, ex + 50 * k, ey - 11, '100 km', 'pl-chico pl-roca');
  const N21 = letra(l, s21[0] + 9 * f, s21[1] - 11 * f, '2021', 'pl-acento pl-roca', 'start'), N17 = letra(l, s17[0] + 14 * f, s17[1] + 10, '2017', 'pl-acento pl-roca', 'start'), Nm = letra(l, ...o.magma, 'magma', 'pl-roca');
  const vuelve = q => q < 0 ? -1 : q % 7 + .001;
  return (t, h) => {
    const a = ya(t, h[0]), b = ya(t, h[1]); O.mueve(10 * f * t); MG.mueve(0, -12 * t);
    T21(a < 0 ? -1 : vuelve(a - .2)); T17(a < 0 ? -1 : vuelve(a - 2.6)); claro(N21, va(a, .5, 1)); claro(N17, va(a, 2.9, 3.4));
    sube(b); const q = va(b, 2.4, 4.4); claro(camara, q); pon(camara, { transform: `translate(${r1(xP)} ${r1(Y(13))}) scale(${r2(.2 + .8 * q)})` }); claro(tubo, va(b, 4.2, 5)); echa(va(b, 4.8, 8), t); claro(Nm, va(b, .8, 1.4));
  };
});

/* ---------- El mapa de México ---------- */
// k: unidades del dibujo por unidad del mapa; x, y: el punto del mapa que queda en la esquina.
function mapa(p, [, , W, H], { k = 1, x = 0, y = 0 } = {}) {
  const r = crea('g', recorte(p, `M0 0h${W}v${H}h${-W}Z`).a, p); recta(r, 0, 0, W, H, 'pl-agua');
  const bajo = crea('g', {}, r), g = crea('g', {}, r), m = crea('g', { transform: 'scale(.1)' }, g), todos = Object.values(MEXICO.estados).join('');
  traza(m, MEXICO.vecinos, 'pl-vecino'); traza(m, todos, 'pl-costa'); traza(m, todos, 'pl-pais');
  const v = {
    bajo, encima: crea('g', {}, g), sobre: crea('g', {}, r), tinte: (L, c) => traza(m, L.map(q => MEXICO.estados[q]).join(''), c), en: ([a, b]) => [(a - v.x) * v.k, (b - v.y) * v.k],
    mira(k2, x2, y2) { v.k = k2; v.x = x2; v.y = y2; pon(g, { transform: `scale(${k2.toFixed(4)}) translate(${r2(-x2)} ${r2(-y2)})` }); }
  };
  v.mira(k, x, y); return v;
}
const L = MEXICO.lugares;

/* ---------- 10 · ¿Dónde tiembla más? ---------- */
const TI = { tele: { caja: [0, 0, 600, 470] }, cel: { caja: [0, 0, 600, 470] } };
// Cocos avanza hacia el noreste (unos 32° del norte) y la placa del Pacífico, hacia el noroeste (unos 53°)
const NE = [Math.sin(32 / 57.3), -Math.cos(32 / 57.3)], NO = [-Math.sin(53 / 57.3), -Math.cos(53 / 57.3)];
const tiembla = dibujo(TI, 2, [4.5, 9], (capa, o) => {
  const m = mapa(capa, o.caja), l = crea('g', {}, capa), sur = ['JAL', 'COL', 'MIC', 'GRO', 'OAX', 'CHP'].map(q => m.tinte([q], 'pl-sacude')), norte = m.tinte(['BCN'], 'pl-sacude'), menos = m.tinte(['BCS'], 'pl-sacude pl-sacude--menos');
  // Los sismos de verdad y, encima, las orillas de las placas. Las flechas se meten en la fosa: ahí Cocos pasa debajo
  const en = crea('g', { transform: 'scale(.1)' }, m.encima), S = crea('g', {}, en), [fondo, raya] = ['pl-limite pl-limite--fondo pl-limite--mapa', 'pl-limite pl-limite--mapa'].map(c => Object.fromEntries(['otros', 'golfo', 'fosa'].map(q => [q, traza(en, MEXICO.limites[q], c)]))); MEXICO.sismos.forEach((d, i) => traza(S, d, `pl-sismo pl-sismo--mx${i}`));
  const [, , W, H] = o.caja, mar = crea('g', recorte(m.bajo, `${linea2(MEXICO.fosa)}H-60V${H + 60}H${W + 60}Z`).a, m.bajo), giro = v => Math.atan2(v[1], v[0]) * 57.3, F = [[297, 338, 0], [389, 373, .33], [456, 371, .66]].map(([x, y, f]) => [rumbo(mar, 0, 0, 58, 0, 12), x, y, f]), R = rumbo(mar, 0, 0, 34, 0, 9), P = rumbo(m.sobre, 0, 0, 62, 0, 12);
  const pone = (g, x, y, v, s, o2) => { claro(g, o2); if (o2 > .004) pon(g, { transform: `translate(${r1(x + v[0] * s)} ${r1(y + v[1] * s)}) rotate(${r1(giro(v))})` }); };
  letra(l, 224, 448, 'placa de Cocos', 'pl-placa', 'end'); letra(l, 10, 232, 'placa del', 'pl-placa', 'start'); letra(l, 10, 262, 'Pacífico', 'pl-placa', 'start'); const na = crea('g', {}, l); letra(na, 288, 128, 'placa Norteamericana', 'pl-placa pl-en-tierra'); letra(na, 134, 306, 'Rivera', 'pl-chico', 'end'); guia(na, 138, 298, 176, 284); letra(na, 562, 426, 'Caribe', 'pl-chico pl-en-tierra');
  const N1 = [['Jalisco', 190, 290, 'end'], ['Colima', 212, 325, 'end'], ['Michoacán', 250, 355, 'end'], ['Guerrero', 304, 381, 'end'], ['Oaxaca', 404, 411, 'end'], ['Chiapas', 478, 441, 'end']].map(([s, x, y, a]) => letra(l, x, y, s, 'pl-medio', a)), N2 = [letra(l, 74, 28, 'Baja California', 'pl-medio', 'start'), letra(l, 130, 172, 'Baja California Sur', 'pl-medio pl-en-tierra', 'start')];
  return (t, h) => {
    const a = ya(t, h[0]), b = ya(t, h[1]), hay = 1 - va(a, 0, .5); claro(S, .75 - .75 * va(a, 0, .8)); const fuera = .8 * va(a, 0, .8); for (const [q, v] of [['otros', fuera], ['golfo', fuera * (1 - va(b, 0, .8))]]) { claro(raya[q], 1 - v); claro(fondo[q], 1 - 1.25 * v); }
    F.forEach(([g, x, y, f]) => { const u = ((t / 5 + f) % 1 + 1) % 1; pone(g, x, y, NE, -92 + 96 * u, hay * Math.min(1, 6 * u)); }); { const u = (t / 7 + .5) % 1; pone(R, 206, 268, NE, -42 + 44 * u, hay * Math.min(1, 6 * u, 5 * (1 - u))); }
    { const u = (t / 5.5) % 1; pone(P, 66, 172, NO, 40 * u - 8, (a < 0 ? 1 : mezcla(.0, 1, va(b, 0, .5))) * Math.min(1, 6 * u, 6 * (1 - u))); }
    sur.forEach((n, i) => claro(n, va(a, .3 + .32 * i, .9 + .32 * i))); claro(norte, va(b, 0, .8)); claro(menos, va(b, .4, 1.2)); claro(na, 1 - va(a, 0, .5)); N1.forEach((n, i) => claro(n, va(a, .4 + .32 * i, 1 + .32 * i))); N2.forEach((n, i) => claro(n, va(b, .4 + .4 * i, 1 + .4 * i)));
  };
}, { dice: ({ h }) => ({ tiembla: h[0] === null ? '¿Qué estados están junto al límite de una placa?' : h[1] === null ? 'De Jalisco a Chiapas, una placa se hunde debajo.' : 'En Baja California, las placas se deslizan de lado.' }), todos: () => [{ h: [null, null] }, { h: [0, null] }, { h: [0, 0] }] });

/* ---------- 11 · El Eje Volcánico ---------- */
// El edificio: la altura de cada línea entre pisos, de la azotea a la base, en una imagen de 440 de ancho
const PISOS = [0, 62.4, 162.8, 255.4, 347.6, 439.5, 531, 618.4, 701];
const POPO = [800, 513, 128, .478];   // lo que mide su imagen y dónde queda el cráter: su altura y qué parte del ancho
const CERRO = { b1: [5.6, 6.3, 134.6, 92.1], b2: [214.1, 5.6, 144.4, 92.7], b3: [427.5, 4.9, 156.9, 93.4], b4: [659.7, 15.3, 116.5, 83], s1: [852.9, 27.2, 142.3, 71.1], s2: [4.9, 325, 137.4, 61.4], n1: [224.5, 314.5, 124.8, 71.8], n2: [429.6, 320.1, 137.4, 66.2], h: [650.6, 276.2, 121.3, 110.2] };
const cerro = (p, c, x, y, w) => { const b = CERRO[c], h = w * b[3] / b[2]; return corte(p, 'cerros', b, 1000, 391, x - w / 2, y - h, w, h); };
const VO = { tele: { caja: [0, 0, 600, 470] }, cel: { caja: [0, 0, 600, 470] } };
const volcanes = dibujo(VO, 4, [4.2, 5.4, 6.6, 7.8], (capa, o) => {
  const m = mapa(capa, o.caja), l = crea('g', {}, capa), eje = crea('g', {}, m.encima); traza(eje, linea2(MEXICO.sierras.eje), 'pl-eje', { 'stroke-width': 17 });
  const Z = [2.9, 212, 226], a0 = q => [(q[0] - Z[1]) * Z[0], (q[1] - Z[2]) * Z[0]], V = crea('g', {}, m.sobre);
  const N = [['Colima', L.Colima, g => cerro(g, 'h', 0, 0, 58), [104, 304], [112, 280]], ['Paricutín', L['Paricutín'], g => img(g, 'cono', -31, -17.7, 62, 17.7), [196, 148], [204, 156]], ['Popocatépetl', L['Popocatépetl'], g => img(g, 'popocatepetl', -37, 1.5 - 74 * POPO[1] / POPO[0], 74, 74 * POPO[1] / POPO[0]), [406, 316], [412, 292]], ['Pico de Orizaba', L['Pico de Orizaba'], g => img(g, 'montana', -37, 2.5 - 74 * RAZON.montana, 74, 74 * RAZON.montana), [592, 156, 'end'], [500, 164]]].map(([s, q, pinta, [x, y, a], [gx, gy]]) => {
    const [X, Y] = a0(q), g = crea('g', { transform: `translate(${r1(X)} ${r1(Y)})` }, V), n = crea('g', {}, l), arriba = gy < Y; pinta(g); guia(n, gx, gy, X, arriba ? Y - 40 : Y + 5); letra(n, x, y, s, 'pl-placa pl-en-tierra', a || 'middle'); return [g, n];
  });
  const orden = [1, 0, 2, 3]; orden.forEach(i => V.append(N[i][0]));
  return (t, h) => {
    const u = blando(entre(t, .8, 3.2)), k = Math.exp(mezcla(0, Math.log(Z[0]), u)), w = u < 1e-6 ? 0 : (1 - 1 / k) / (1 - 1 / Z[0]); m.mira(k, Z[1] * w, Z[2] * w); claro(eje, va(t, 2.6, 3.6));
    N.forEach(([g, n], i) => { claro(g, va(t, 3.4 + .2 * i, 4 + .2 * i)); claro(n, va(ya(t, h[i]), 0, .5)); });
  };
});

/* ---------- 12 · Agua que calienta el magma ---------- */
// Un hilo de vapor: sube por un camino que ondula y se deshace arriba.
function vaho(p, x, y, alto, W, f) {
  const n = traza(p, 'M0 0', 'pl-vaho');
  return (t, q = 1) => {
    const a = ((t * .15 + f) % 1 + 1) % 1, u0 = Math.max(0, 1.55 * a - .6), u1 = Math.min(1, 1.55 * a + .04), L = u1 - u0, si = q > .02 && L > .14; ver(n, si); if (!si) return;
    const iz = [], de = []; for (let i = 0; i <= 14; i++) { const s = i / 14, u = mezcla(u0, u1, s), c = x + .12 * alto * u ** .6 * Math.sin(TAU * (1.25 * u - .2 * t + 3 * f)), w = W * Math.min(1, 2 * L) * Math.sin(Math.PI * s) ** .75 * (.5 + .7 * u); iz.push([c - w / 2, y - alto * u]); de.push([c + w / 2, y - alto * u]); }
    pon(n, { d: `${linea2([...iz, ...de.reverse()])}Z`, opacity: r2(q * .9 * Math.min(1, 6 * a, 3.5 * (1 - a), (L - .14) / .3)) });
  };
}
const VA = { tele: { caja: [0, 0, 600, 510] } }, CICLO = 11;
// La base del géiser y su chorro vienen en el mismo lienzo: la boca de los dos cae en el mismo punto. [x, y, ancho, alto]; de la boca, su centro y sus medios ejes
const GEISER = { boca: [318, 749, 53, 9], base: [0, 588, 605, 316], chorro: [0, 0, 605, 904] };
const vapor = dibujo(VA, 0, [], capa => {
  const p = crea('g', recorte(capa, 'M0 0h600v510h-600Z').a, capa), l = crea('g', {}, capa), PISO = 304, C = tela(p, 'continental', 786, 220, { y: PISO - 19 }), MG = tela(p, 'magma', 84, 84);
  recta(p, 0, PISO, 600, 210, 'pl-tela', { style: C.url });
  // El agua metida entre las rocas y las grietas por donde sale
  const agua = 'M58 404C92 388 176 396 246 390S404 386 470 392S566 404 540 420S392 432 300 428S118 434 82 424S34 412 58 404Z';
  traza(p, 'M281 396C277 372 288 352 281 332C278 320 284 312 283 300H298C298 314 303 322 299 340C294 356 301 374 297 396ZM484 396C480 374 494 360 488 340C485 326 490 314 488 300H501C500 316 505 328 501 342C497 360 502 376 498 396Z', 'pl-pozo'); traza(p, 'M92 402C86 378 98 362 91 342C88 328 94 316 92 300H101C101 316 106 328 101 344C98 362 107 380 103 402Z', 'pl-grieta2'); traza(p, agua, 'pl-pozo');
  const magma = traza(p, 'M-10 520V488C60 462 160 452 300 452S540 462 610 488V520Z', 'pl-tela pl-camara', { style: MG.url }); void magma;
  traza(p, `M-5 ${PISO}V244C50 236 100 240 160 234S300 238 390 232S550 238 605 234V${PISO}Z`, 'pl-llano'); traza(p, `M-5 ${PISO}H605`, 'pl-filo'); traza(p, 'M70 276C80 270 90 273 97 269S116 270 124 274C116 279 106 277 98 281S78 281 70 276Z', 'pl-grieta');
  const z = azar(5), burbujas = rango(26, i => ({ n: circulo(p, 0, 0, 0, 'pl-burbuja'), x: 80 + 440 * z(), f: z(), r: 1.6 + 2.2 * z(), v: .22 + .2 * z(), i })), XV = 290, k = 172 / GEISER.base[2], YV = 309 - (GEISER.base[1] + GEISER.base[3] - GEISER.boca[1]) * k, alza = 214, kc = alza / (GEISER.boca[1] - GEISER.chorro[1]), pone = (q, n, [x, y, w, h], e) => img(q, n, XV + (x - GEISER.boca[0]) * e, YV + (y - GEISER.boca[1]) * e, w * e, h * e);
  img(p, 'termales', 398, 211.0, 190, 99.6);
  // El chorro sale detrás del borde de la boca. Se descubre de abajo hacia arriba, con la punta deshecha
  const id = `pl-chorro-${Math.round(1e6 * Math.random())}`, gr = crea('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, p); [[0, 0], [.16, .9], [.3, 1], [1, 1]].forEach(([a, b]) => crea('stop', { offset: a, 'stop-color': '#fff', 'stop-opacity': b }, gr));
  const mk = crea('mask', { id: `${id}-m`, maskUnits: 'userSpaceOnUse', x: 150, y: 0, width: 300, height: 320 }, p), velo = recta(mk, 150, 0, 300, 10, 'pl-tela', { style: `fill:url(#${id})` });
  pone(p, 'geiser-base', GEISER.base, k); const J = crea('g', { mask: `url(#${id}-m)` }, p), chorro = crea('g', {}, J); pone(chorro, 'geiser-chorro', GEISER.chorro, kc);
  // El borde de enfrente de la boca tapa el arranque del chorro
  const [, , ea, eb] = GEISER.boca.map(v => v * k); pone(crea('g', recorte(p, `M${r1(XV - 90)} ${r1(YV)}H${r1(XV - ea)}A${r1(ea)} ${r1(eb)} 0 0 0 ${r1(XV + ea)} ${r1(YV)}H${r1(XV + 90)}V320H${r1(XV - 90)}Z`).a, p), 'geiser-base', GEISER.base, k);
  const G = rango(16, i => ({ n: circulo(p, 0, 0, r1(1.3 + 1.2 * z()), 'pl-gota'), t0: 6.2 + 3.1 * i / 16, vx: 58 * (z() - .5), vy: 250 + 70 * z() }));
  const hilos = [vaho(p, 98, 270, 132, 15, 0), vaho(p, 92, 270, 118, 12, .36), vaho(p, 103, 270, 126, 13, .69), vaho(p, 446, 262, 78, 12, .12), vaho(p, 492, 252, 92, 15, .5), vaho(p, 536, 262, 72, 11, .82)];
  letra(l, 98, 112, 'fumarola'); letra(l, 370, 84, 'géiser', '', 'start'); letra(l, 492, 146, 'aguas termales'); letra(l, 180, 421, 'agua', 'pl-medio pl-roca'); letra(l, 300, 496, 'magma', 'pl-roca');
  return t => {
    const u = (t + 3.4) % CICLO, H = Math.min(blando(entre(u, 5.6, 6.8)), 1 - blando(entre(u, 9.2, 10.7))), alto = (alza + 8) * H * (1 + .03 * Math.sin(9 * u) + .02 * Math.sin(14.3 * u)); MG.mueve(6 * Math.sin(.5 * t), -9 * t);
    ver(J, H > .01); if (H > .01) { pon(velo, { y: r1(YV + 6 - alto), height: r1(alto) }); pon(chorro, { transform: `translate(${XV} ${r1(YV)}) scale(${(1 + .014 * Math.sin(6.1 * u)).toFixed(4)} ${(1 + .012 * Math.sin(8.3 * u + 1)).toFixed(4)}) translate(${-XV} ${r1(-YV)})` }); }
    G.forEach(g => { const s = u - g.t0, y = YV - g.vy * s + 135 * s * s, si = s > 0 && y < YV + 18 && H > .02; ver(g.n, si); if (si) pon(g.n, { cx: r1(XV + g.vx * s), cy: r1(y) }); });
    // Hierve más conforme se acerca la erupción; las de la derecha y las de en medio suben por su grieta
    const calor = u < 5.6 ? .35 + .65 * u / 5.6 : 1 - .65 * entre(u, 9, 11); burbujas.forEach(b => { const s = (b.v * t + b.f) % 1, tubo = b.i % 3, si = b.i / 26 < calor; ver(b.n, si); if (!si) return; const x = tubo === 0 ? 290 + 3 * Math.sin(5 * s + b.i) : tubo === 1 ? 493 + 3 * Math.sin(5 * s + b.i) : b.x, y = tubo === 2 ? mezcla(424, 398, s) : mezcla(422, 306, s); pon(b.n, { cx: r1(x), cy: r1(y), r: r1(b.r * Math.min(1, 6 * s, 6 * (1 - s))) }); });
    hilos.forEach(f => f(t));
  };
});

/* ---------- 13 · El mismo sismo, dos suelos ---------- */
// El suelo, en aceleración: 30 gal en la roca y 160 en el lodo del antiguo lago, que se mece cada dos segundos (Ciudad de México,
// 1985). El edificio es un resorte con masa: se le mete ese movimiento y se calcula paso a paso cuánto se ladea.
const DT = .02, DURA = 34, SISMO = (() => {
  const roca = [[.5, 1.9, 0], [.4, 1.25, 1], [.32, .8, 2.2], [.2, .5, .7]], lago = [[.86, 2, 0], [.24, 2.4, 1.4], [.1, 1.2, .6]], N = Math.round(DURA / DT), w = TAU / 1.6, z = .06;
  return [[roca, t => (.12 * va(t, .8, 1.4) + .88 * va(t, 3, 5)) * (1 - va(t, 6.5, 12)), 30], [lago, t => (.05 * va(t, .8, 1.4) + .95 * va(t, 3.4, 9)) * (1 - va(t, 17, 29)), 160]].map(([L2, sobre, gal]) => {
    const a = [], d = []; for (let i = 0; i <= N; i++) { const t = i * DT, s = sobre(t); a.push(s * L2.reduce((q, [A, T, f]) => q + A * Math.sin(TAU * t / T + f), 0)); d.push(-s * L2.reduce((q, [A, T, f]) => q + A * (T / TAU) ** 2 * Math.sin(TAU * t / T + f), 0)); }
    const k = gal / Math.max(...a.map(Math.abs)), u = [0]; let x = 0, v = 0; for (let i = 0; i < N; i++) { v += DT * (-k * a[i] - 2 * z * w * v - w * w * x); x += DT * v; u.push(x); } return { a: a.map(q => q * k), d: d.map(q => q * k), u };
  });
})();
const SU = {
  tele: { caja: [0, 0, 960, 344], x: [240, 716], alto: 176, piso: 214, vaso: [474, 990], tira: [[74, 332], [550, 332]], letrero: 254 },
  cel: { caja: [0, 0, 560, 344], x: [138, 420], alto: 150, piso: 214, vaso: [284, 590], tira: [[24, 228], [306, 228]], letrero: 254, corto: true }
};
const POR = .46;   // POR: unidades del dibujo por centímetro (exagerado, igual en los dos)
const suelos = dibujo(SU, 1, [0], (capa, o) => {
  const [, , W, H] = o.caja, { piso } = o, p = crea('g', recorte(capa, `M0 0h${W}v${H}h${-W}Z`).a, capa), l = crea('g', {}, capa), [va0, va1] = o.vaso, hondo = 66;
  // El lodo del lago va detrás de la roca, que le deja su hueco
  const lodo = crea('g', {}, p); recta(lodo, va0 - 40, piso, va1 - va0 + 80, hondo + 6, 'pl-lodo'); traza(lodo, rango(5, i => rango(14, j => `M${r1(va0 - 20 + j * 42 + (i % 2) * 20)} ${piso + 12 + i * 12}h16`).join('')).join(''), 'pl-humedad');
  const roca = crea('g', {}, p), C = tela(roca, 'continental', 470, 150, { y: piso - 13 }), borde = `M${va0} ${piso}C${va0 + 16} ${piso + 38} ${va0 + 54} ${piso + hondo - 4} ${va0 + 120} ${piso + hondo}H${va1 + 60}`; traza(roca, `M-40 ${piso}H${va0}${borde.slice(borde.indexOf('C'))}V${H + 20}H-40Z`, 'pl-tela', { style: C.url }); traza(roca, `M-40 ${piso}H${va0}${borde.slice(borde.indexOf('C'))}`, 'pl-tinta');
  const casas = o.x.map(cx => { const g = crea('g', {}, p), E = PISOS.at(-1), k = o.alto / E, w = 440 * k; return PISOS.slice(0, -1).map((a, i) => { const b = PISOS[i + 1], n = crea('g', {}, g); corte(n, 'edificio', [0, a, 440, Math.min(E, b + .9) - a], 440, E, cx - w / 2, piso - o.alto + a * k, w, (Math.min(E, b + .9) - a) * k); return { n, y0: piso - o.alto + a * k, y1: piso - o.alto + b * k, f0: Math.sin(Math.PI / 2 * (1 - a / E)), f1: Math.sin(Math.PI / 2 * (1 - b / E)) }; }); });
  const pasto = [traza(p, `M-40 ${piso}H${va0}`, 'pl-suelo pl-suelo--fino'), traza(p, `M${va0} ${piso}H${va1 + 40}`, 'pl-suelo pl-suelo--fino')];
  // Los dos sismogramas, a la misma escala
  const T = o.tira.map(([x, w], s) => { const g = crea('g', {}, p), R = SISMO[s].a, y = 308; recta(g, x, y - 28, w, 56, 'pl-tira', { rx: 4 }); const id = recorte(g, `M${x} ${y - 28}h1v56h-1Z`), n = crea('g', id.a, g); traza(n, linea2(rango(Math.floor(R.length / 2), i => [x + 8 + (w - 16) * 2 * i / R.length, y - R[2 * i] * 24 / 160])), 'pl-registro'); return { id, x, w, y, R, punta: circulo(g, 0, 0, 3.4, 'pl-foco') }; });
  letra(l, o.x[0], o.letrero, 'roca', 'pl-placa pl-roca'); letra(l, o.corto ? o.x[1] : (va0 + W) / 2, o.letrero, o.corto ? 'antiguo lago' : 'lodo del antiguo lago', 'pl-placa pl-roca');
  return t => {
    const u = t % (DURA + 3), i = Math.min(SISMO[0].a.length - 1, Math.floor(u / DT)), q = [0, 1].map(s => [SISMO[s].d[i] * POR, SISMO[s].u[i] * POR]);
    pon(roca, { transform: `translate(${r2(q[0][0])} 0)` }); const m = (q[0][0] - q[1][0]) / hondo; pon(lodo, { transform: `matrix(1 0 ${m.toFixed(5)} 1 ${r2(q[1][0] - m * piso)} 0)` }); pasto.forEach((n, s) => pon(n, { transform: `translate(${r2(q[s][0])} 0)` }));
    casas.forEach((R, s) => R.forEach(c => { const a = q[s][0] + 1.27 * q[s][1] * c.f0, b = q[s][0] + 1.27 * q[s][1] * c.f1, k = (b - a) / (c.y1 - c.y0); pon(c.n, { transform: `matrix(1 0 ${k.toFixed(5)} 1 ${r2(a - k * c.y0)} 0)` }); }));
    T.forEach(({ id, x, w, y, R, punta }) => { const e = x + 8 + (w - 16) * Math.min(1, u / DURA); id.pon(`M${x} ${y - 28}H${r1(e)}v56H${x}Z`); pon(punta, { cx: r1(e), cy: r1(y - R[i] * 24 / 160) }); });
  };
}, { dice: ({ h }) => ({ riesgo: h[0] === null ? 'En 1985, el suelo del antiguo lago se movió cinco veces más que la roca.' : 'También cuentan la construcción y las laderas. La altitud, no.' }) });

/* ---------- 14 · Las cuatro formas del relieve ---------- */
// De Veracruz a Acapulco, pasando por el Pico de Orizaba y Puebla: [kilómetros, metros]. Las altitudes van a escala.
const PERFIL = [[0, 0], [12, 12], [30, 35], [48, 70], [60, 120], [74, 420], [88, 880], [101, 1250], [109, 2300], [115, 3500], [119, 4700], [121, 5610], [123, 4750], [127, 3650], [133, 2850], [141, 2520], [158, 2400], [178, 2260], [200, 2170], [216, 2130], [230, 1850], [246, 1420], [264, 1150], [280, 880], [294, 620], [306, 510], [318, 480], [328, 560], [340, 940], [352, 1280], [364, 1850], [376, 2450], [384, 2380], [394, 1750], [406, 850], [416, 330], [424, 110], [430, 0]];
// Las distancias no van a escala: cada forma ocupa lo suficiente para reconocerla. [kilómetros, parte del ancho]
const ANCHOS = [[0, 0], [62, .2], [101, .285], [121, .375], [141, .455], [216, .665], [294, .76], [330, .865], [378, .935], [430, 1]];
// Una curva que pasa por todos los puntos sin subir de más entre ellos (interpolación monótona).
function suaviza(P, n = 6) {
  const m = P.map((_, i) => { if (!i || i === P.length - 1) return 0; const a = (P[i][1] - P[i - 1][1]) / (P[i][0] - P[i - 1][0]), b = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  return P.slice(1).flatMap(([x1, y1], i) => { const [x0, y0] = P[i], d = x1 - x0; return rango(n, j => { const u = j / n, v = 1 - u; return [x0 + u * d, y0 * (1 + 2 * u) * v * v + m[i] * d * u * v * v + y1 * u * u * (3 - 2 * u) - m[i + 1] * d * u * u * v]; }); }).concat([P.at(-1)]);
}
const FORMAS = [['llanura', 'Llanura', 'baja y plana', 'menos de 200 m', [2, 62]], ['montana', 'Montaña', 'alta y con cima', '5,610 m', [109, 133]], ['meseta', 'Meseta', 'alta y plana', 'unos 2,200 m', [141, 216]], ['depresion', 'Depresión', 'baja, entre montañas', 'unos 500 m', [294, 330]]], RAZON = { llanura: .5170, montana: .5197, meseta: .3979, depresion: .5349 };
const FO = {
  tele: { caja: [0, 0, 988, 412], w: 214, col: i => [117 + 252 * i, 118], perfil: [22, 970, 394, .031], alt: [[116, 368, 'middle'], [396, 238, 'start'], [558, 304, 'middle'], [792, 356, 'middle']] },
  cel: { caja: [0, 0, 560, 640], w: 226, col: i => [138 + 284 * (i % 2), 122 + 208 * Math.floor(i / 2)], perfil: [8, 552, 618, .031], alt: [[6, 586, 'start', 'hasta 200 m'], [226, 466, 'start', '5,610 m'], [310, 530, 'middle', '2,200 m'], [450, 584, 'middle', '500 m']] }
};
const formas = dibujo(FO, 4, [1, 2.2, 3.4, 4.6], (capa, o) => {
  const [, , W, H] = o.caja, [xa, xb, y0, k] = o.perfil, X = q => mezcla(xa, xb, sigue(ANCHOS, q)), Y = m => y0 - m * k, p = crea('g', recorte(capa, `M0 0h${W}v${H}h${-W}Z`).a, capa), l = crea('g', {}, capa), S = suaviza(PERFIL.map(([q, m]) => [X(q), Y(m)])), C = tela(p, 'continental', 760, 208, { y: Y(5610) - 18 });
  recta(p, -5, y0, W + 10, H - y0 + 5, 'pl-mar'); traza(p, `M-5 ${y0}H${W + 5}`, 'pl-orilla'); traza(p, `${linea2([...S, [xb + 6, H + 6], [xa - 6, H + 6]])}Z`, 'pl-tela pl-tinta', { style: C.url }); traza(p, linea2(S.map(([a, b]) => [a, b + 2])), 'pl-suelo pl-suelo--fino'); traza(p, linea2(S), 'pl-pasto pl-pasto--fino');
  const N = FORMAS.map(([n, s, d, a, [q0, q1]], i) => {
    const [cx, base] = o.col(i), h = o.w * RAZON[n]; img(p, n, cx - o.w / 2, base - h, o.w, h); const g = crea('g', {}, l), M = S.filter(([x]) => x >= X(q0) - .1 && x <= X(q1) + .1).map(([x, y]) => [x, y - 1]);
    traza(g, linea2(M), 'pl-marca pl-marca--fondo'); traza(g, linea2(M), 'pl-marca'); letra(g, cx, base + 38, s, 'pl-placa pl-grande'); letra(g, cx, base + 64, d, 'pl-chico'); const [ax, ay, an, corta] = o.alt[i]; letra(g, ax, ay, corta || a, 'pl-medio', an); return g;
  });
  return (t, h) => N.forEach((n, i) => claro(n, va(ya(t, h[i]), 0, .6)));
});

/* ---------- 15 y 16 · Las sierras ---------- */
// Los cerros se riegan al azar en la franja de cada sierra, siempre igual: uno se acepta si no queda encima de otro.
function siembra(p, eje, { ancho, w, tipos, semilla, junto = .5 }) {
  const z = azar(semilla), S = [0]; for (let i = 1; i < eje.length; i++) S.push(S[i - 1] + Math.hypot(eje[i][0] - eje[i - 1][0], eje[i][1] - eje[i - 1][1]));
  const total = S.at(-1), N = [], en = s => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const u = (s - S[i - 1]) / (S[i] - S[i - 1]), [ax, ay] = eje[i - 1], [bx, by] = eje[i], d = Math.hypot(bx - ax, by - ay); return [ax + (bx - ax) * u, ay + (by - ay) * u, -(by - ay) / d, (bx - ax) / d]; };
  for (let i = 0; i < 700; i++) { const [x, y, nx, ny] = en(total * z()), d = ancho * (z() - .5), a = w * (.72 + .62 * z() * z()), X = x + nx * d, Y = y + ny * d, tipo = tipos[Math.floor(z() * tipos.length)]; if (N.every(q => Math.hypot((q[0] - X) / (junto * (q[3] + a) * .62), (q[1] - Y) / (junto * (q[3] + a) * .42)) > 1)) N.push([X, Y, tipo, a]); }
  N.sort((a, b) => a[1] - b[1]).forEach(([x, y, c, a]) => cerro(p, c, x, y + .32 * a, a));
}
const SIERRAS = {
  occidental: ['Sierra Madre Occidental', { ancho: 30, w: 24, tipos: ['b1', 'b2', 'b3', 'b4'], semilla: 3 }], oriental: ['Sierra Madre Oriental', { ancho: 15, w: 22, tipos: ['b1', 'b2', 'b4', 'b3'], semilla: 8 }],
  eje: ['Eje Volcánico', { ancho: 9, w: 24, tipos: ['h', 'n1', 'h', 'n2'], semilla: 4, junto: .72 }], sur: ['Sierra Madre del Sur', { ancho: 10, w: 20, tipos: ['b1', 'b2', 'b3'], semilla: 6 }],
  california: ['Sierra de Baja California', { ancho: 3, w: 14, tipos: ['s1', 's2'], semilla: 2, junto: .6 }], chiapas: ['Sierra Madre de Chiapas', { ancho: 3, w: 16, tipos: ['b2', 'b3'], semilla: 5 }]
};
const levanta = m => Object.fromEntries(['california', 'occidental', 'oriental', 'eje', 'sur', 'chiapas'].map(s => { const g = crea('g', {}, m.encima); siembra(g, MEXICO.sierras[s], SIERRAS[s][1]); return [s, g]; }));
const SI = { tele: { caja: [0, 0, 600, 470] }, cel: { caja: [0, 0, 600, 470] } }, VI = { tele: { caja: [0, 0, 600, 470] }, lee: { caja: [0, 0, 600, 520] }, cel: { caja: [0, 0, 600, 520] } };
const sierras = dibujo(SI, 4, [1, 2, 3, 4], (capa, o) => {
  const m = mapa(capa, o.caja); levanta(m); const l = crea('g', {}, capa), dos = (g, x, y, a, b, an) => { letra(g, x, y, a, 'pl-medio', an); letra(g, x, y + 27, b, 'pl-medio', an); };
  const N = rango(4, () => crea('g', {}, l)); dos(N[0], 196, 250, 'Madre', 'Occidental', 'end'); dos(N[1], 398, 190, 'Madre', 'Oriental', 'start'); dos(N[2], 300, 388, 'Madre', 'del Sur', 'middle'); letra(N[3], 218, 316, 'Eje Volcánico', 'pl-medio', 'end');
  const chicas = crea('g', {}, l); letra(chicas, 10, 200, 'Baja', 'pl-chico', 'start'); letra(chicas, 10, 225, 'California', 'pl-chico', 'start'); letra(chicas, 474, 426, 'Chiapas', 'pl-chico');
  return (t, h) => { N.forEach((n, i) => claro(n, va(ya(t, h[i]), 0, .6))); claro(chicas, va(ya(t, h[3]), .8, 1.4)); };
});

const VIAJES = [
  { a: 'Chihuahua', b: 'Los Mochis', s: 'occidental', la: 'La', k: 1.9, A: [12, 0, 'start'], B: [-12, 26, 'end'] }, { a: 'San Luis Potosí', b: 'Tampico', s: 'oriental', la: 'La', k: 2.1, A: [30, 34, 'end'], B: [12, 8, 'start'] },
  { a: 'Puebla', b: 'Ciudad de México', s: 'eje', la: 'El', k: 2.9, A: [12, 22, 'start'], B: [-8, -22, 'end'] }, { a: 'Oaxaca', b: 'Puerto Escondido', s: 'sur', la: 'La', k: 2.7, A: [12, -8, 'start'], B: [4, 34, 'middle'] },
  { a: 'Ensenada', b: 'San Felipe', s: 'california', la: 'La', k: 2.3, A: [6, -16, 'start'], B: [12, 8, 'start'] }
].map(v => { const p = L[v.a], q = L[v.b], W = 600 / v.k, H = 470 / v.k; return { ...v, p, q, vista: [v.k, clamp((p[0] + q[0]) / 2 - W / 2, -14, 614 - W), clamp((p[1] + q[1]) / 2 - H / 2, -16, 470 - H)] }; });
const cual = h => { const n = h.filter(v => v !== null).length; return [Math.floor(n / 2), n % 2 === 1, n]; }, VUELTA = 6.4;
const viajes = dibujo(VI, 9, [], (capa, o, modo) => {
  const m = mapa(capa, SI.tele.caja), G = levanta(m), l = crea('g', {}, m.sobre), via = traza(l, 'M0 0', 'pl-via pl-via--fondo'), via2 = traza(l, 'M0 0', 'pl-via'), pa = circulo(l, 0, 0, 6, 'pl-ciudad'), pb = circulo(l, 0, 0, 6, 'pl-ciudad'), na = letra(l, 0, 0, '', 'pl-placa pl-en-tierra'), nb = letra(l, 0, 0, '', 'pl-placa pl-en-tierra'), ns = modo === 'tele' ? null : letra(crea('g', {}, capa), 300, 506, '', 'pl-placa pl-abajo');
  return (t, h) => {
    let [i, si, n] = cual(h), t0 = n ? h[n - 1] : 0; if (modo !== 'tele') { const v = Math.floor(t / VUELTA); i = v % 5; si = t - v * VUELTA > 2.8; t0 = v * VUELTA + (si ? 2.8 : 0); n = 2 * i + si; }
    const v = VIAJES[i], de = VIAJES[Math.max(0, i - 1)].vista, u = si || (!i && t0 === 0) ? 1 : blando(entre(t - t0, 0, 1.3)), [k, x, y] = v.vista, kk = Math.exp(mezcla(Math.log(de[0]), Math.log(k), u)), cx = mezcla(de[1] + 300 / de[0], x + 300 / k, u), cy = mezcla(de[2] + 235 / de[0], y + 235 / k, u); m.mira(kk, cx - 300 / kk, cy - 235 / kk);
    const A = m.en(v.p), B = m.en(v.q), w = si ? 1 : blando(entre(t - t0, 1.5, 3)), hay = si ? 1 : va(t - t0, .9, 1.4), hayB = si ? 1 : va(t - t0, 2.7, 3.1), d = `M${r1(A[0])} ${r1(A[1])}L${r1(mezcla(A[0], B[0], w))} ${r1(mezcla(A[1], B[1], w))}`;
    pon(via, { d }); pon(via2, { d }); claro(via, w > 0 ? 1 : 0); claro(via2, w > 0 ? 1 : 0); [[pa, A, hay], [pb, B, hayB]].forEach(([g, q, c]) => { pon(g, { cx: r1(q[0]), cy: r1(q[1]) }); claro(g, c); });
    [[na, A, v.A, v.a, hay], [nb, B, v.B, v.b, hayB]].forEach(([g, q, [dx, dy, an], s, c]) => { texto(g, s); pon(g, { x: r1(q[0] + dx), y: r1(q[1] + dy), 'text-anchor': an }); claro(g, c); }); const c = si ? va(t - t0, 0, .7) : 0; Object.entries(G).forEach(([s, g]) => pon(g, { opacity: s === v.s ? null : r2(1 - .72 * c) })); if (ns) texto(ns, si ? `Cruzas ${v.la === 'El' ? 'el' : 'la'} ${SIERRAS[v.s][0]}.` : '¿Qué sierra cruzas?');
  };
}, { dice: ({ h }) => { const [i, si] = cual(h), v = VIAJES[i]; return { viaje: `Vas de ${v.a} a${v.b === 'Ciudad de México' ? ' la' : ''} ${v.b}.`, cruza: si ? `Cruzas ${v.la === 'El' ? 'el' : 'la'} ${SIERRAS[v.s][0]}.` : '' }; }, todos: () => rango(10, n => ({ h: rango(9, i => i < n ? 0 : null) })) });

const PIEZAS = { mexico, tiembla, volcanes, vapor, suelos, formas, sierras, viajes };
arranca(PIEZAS);
alImprimir(PIEZAS);
