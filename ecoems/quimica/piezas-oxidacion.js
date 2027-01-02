/* piezas-oxidacion.js — los dibujos de «Números de oxidación» (Química, tema 3). El motor es assets/js/piezas.js; los pasos, pasos-piezas.js, y lo
   escrito y los átomos, taller-piezas.js.

   Una sola idea manda: la altura es el número. Cada átomo flota a la altura de su número de oxidación, como un globo con sacos de arena: suelta un
   electrón y sube uno; recibe uno y baja uno. Lo que unos suben, otros lo bajan: por eso la suma da cero. Lo terracota es el número que se averigua.
     clavo     al oxidarse, cada hierro pierde 3 electrones y cada oxígeno gana 2;
     globo     el globo suelta un saco y el cobre, un electrón: los dos suben igual;
     cero      Fe³⁺ baja a 0 y Br⁻ sube a 0: uno se reduce y el otro se oxida;
     pasan     un globo le pasa su saco al otro; lo mismo en NaCl y en CaCl₂;
     jalan     O₂ empata; en el agua el oxígeno jala más; en H₂O₂, empate entre los dos oxígenos;
     reglas    quién vale siempre lo mismo;
     chocan    el hidrógeno con cloro y con sodio, y qué regla manda;
     azufre    ocho lugares: dos los llena el hidrógeno y seis el azufre;
     carga     en un ion, los que faltan llegaron de fuera: son su carga;
     fosfato   primero el ion y luego el fósforo;
     mueve     para jugar: subir o bajar un átomo hasta que la suma cuadre;
     reaccion  4Fe + 3O₂ → 2Fe₂O₃: doce electrones que unos sueltan y otros reciben;
     bateria   un plomo sube de 0 a +2 y el otro baja de +4 a +2, y los faros prenden.
   Cada electrón se cuenta: el que se fue deja su hueco abajo del átomo; el que llegó le cuelga arriba. */
import { arranca, clamp, crea, escribe, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { acerca, circulo, linea, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { alImprimir, azar, entre, pastilla, sinMovimiento, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { conPasos, corre, letra, pasos, reloj, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';
import { CLASE, elige, img, taller } from './taller-piezas.js?v=20270101-calculos';

Object.assign(CLASE, { P: 'no', F: 'no', Br: 'no', K: 'metal', Al: 'metal', Mn: 'metal', Pb: 'metal' });
const { di, fraccion, atomo } = taller('ox'), R = 'ox-r', N_ = 'ox-negra', FINA = 'ox-fina';   // R: lo terracota, el número que se averigua
const signo = n => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0', redondo = h => Math.sign(h) * Math.floor(Math.abs(h) + .5);
const electron = (p, r) => { const g = crea('g', { class: 'ox-e' }, p); circulo(g, 0, 0, r, 'ox-e__b'); traza(g, `M${r1(-.48 * r)} 0H${r1(.48 * r)}`, 'ox-e__s', { 'stroke-width': r1(.24 * r) }); return g; };
const cifra = (p, x, y, s, c = '', ancla = 'middle') => { const t = letra(p, r1(x), r1(y), '', `ox-t ${c}`, ancla); t.style.fontSize = `${r1(s)}px`; return t; };   // un letrero que cambia
// Una fórmula que corta la línea que pasa detrás, con un fondo liso. (Con un halo, Safari deja que el del superíndice tape la letra anterior.) El fondo llega hasta su átomo, que está a «junto» puntos.
const ANCHO = /* en tamaños de letra */ { Cu: 1.214, 'Cu^{+}': 1.604, 'Cu^{2+}': 1.994, Fe: 1.097, 'Fe^{3+}': 1.877, '2Br^{−}': 2.032, 'Br_{2}': 1.432 };
const conFondo = (p, q, s, ancla, junto) => { const g = crea('g', {}, p), w = ANCHO[q] * s; recta(g, ancla === 'end' ? -w - 7 : 1 - junto, -.85 * s, w + 6 + junto, s, 'ox-fondo'); di(g, 0, 0, q, s, '', ancla); return Object.assign(k => tinte(g, k), { g }); };
// Un globo que suelta lastre sube, se pasa tantito y se asienta en su nueva altura.
const flota = t => t <= 0 ? 0 : 1 - Math.exp(-2.1 * t) * (Math.cos(2.2 * t) + .955 * Math.sin(2.2 * t));
// Varios renglones desde [x, y], cada «da» puntos. L: [texto, clase, tamaño].
const renglones = (p, [x, y], da, s, L, ancla = 'start') => L.map(([q, c = '', t = s], i) => di(p, x, y + i * da, q, t, c, ancla));

/* ---------- La regla de alturas ---------- */
// El 0 cruza todo el dibujo; los demás números van sólo a la izquierda. La función que regresa enciende el número que va.
function alturas(p, { x, y0, L, de, a, x1, sn: s = 27 }) {
  linea(p, x + 12, y0, x1, y0, 'ox-cero'); const N = [];
  for (let n = de; n <= a; n++) { const y = y0 - n * L, t = cifra(p, x, y + .35 * s, s, n ? FINA : '', 'end'); escribe(t, signo(n)); if (n) linea(p, x + 12, y, x + 22, y, 'ox-tope'); N.push([n, t]); }
  return q => N.forEach(([n, t]) => t.classList.toggle('ox-aqui', n === q));
}

// La línea del 0 sola, con su número al principio: cuando cada átomo ya trae el suyo.
function cero0(p, [a, b], y, s = 26) { linea(p, a, y, b, y, 'ox-cero'); if (s) escribe(cifra(p, a - 7, y + .35 * s, s, '', 'end'), '0'); }

/* ---------- Por dónde va un electrón ---------- */
// Una ruta de puntos, con las vueltas redondas. f(q): dónde va, con q de 0 a 1.
const VUELTA = 9;
function ruta(P) {
  const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = D[D.length - 1];
  const en = d => { d = clamp(d, 0, T); let i = 1; while (i < P.length - 1 && D[i] < d) i++; const k = (d - D[i - 1]) / Math.max(1e-6, D[i] - D[i - 1]); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; };
  return Object.assign(q => { const d = mezcla(-VUELTA, T + VUELTA, clamp(q, 0, 1)); let x = 0, y = 0; for (let j = -2; j <= 2; j++) { const a = en(d + j * VUELTA / 2); x += a[0] / 5; y += a[1] / 5; } return [x, y]; }, { largo: T });
}

/* ---------- Quién suelta y quién recibe ---------- */
/* y0: la altura 0; L: un nivel; r: el radio de un átomo; re: el de un electrón. dan: [símbolo, x, cuántos suelta, clase de su número, dónde va], de
   izquierda a derecha; reciben: lo mismo, con el número negativo. El átomo que suelta sube y su electrón se queda abajo; el electrón sale de lado, baja
   al pasillo que pasa por encima de los átomos que siguen en 0 y cae en la columna de quien lo recibe. Van a paso parejo y separados: ninguno alcanza a otro.
   lugares: los que reciben ya están en su altura, con sus lugares vacíos. fuera: { n, x, casas }, los que llegan de fuera del ion, desde x.
   tandas: qué átomos sueltan con cada →. */
function reparto(p, { y0, L, r, re, dan = [], reciben = [], tandas = [dan.map((_, i) => i)], lugares = false, fuera = null, v = 235, tau = .46, salto = .42, st = 26, lado = r + re + 1 }) {
  const c = (L - r) / 2, yc = y0 - (L + r) / 2, H = crea('g', {}, p), E = crea('g', {}, p), A = crea('g', {}, p), BAJA = .42, SUBE = .5;
  const ficha = ([q, x, n, cl = '', pos = n > 0 ? 'arr' : 'aba']) => {
    const g = crea('g', {}, A); if (q.length > 2) { const w = r * 4; recta(g, -w / 2, -r, w, 2 * r, 'ox-a ox-a--no', { rx: r }); di(g, 0, .37 * 1.05 * r, q, 1.05 * r, 'ox-en'); } else atomo(g, q, r);
    const [dx, dy, an] = { arr: [0, -r - 9, 'middle'], aba: [0, r + .98 * st, 'middle'], der: [(q.length > 2 ? 2 * r : r) + 8, .35 * st, 'start'], izq: [-r - 8, .35 * st, 'end'] }[pos]; return { g, x, n, h: 0, t: cifra(g, dx, dy, st, (pos === 'der' || pos === 'izq' ? 'ox-halo ' : '') + cl, an), antes: '' };
  }, D = dan.map(ficha), Q = reciben.map(ficha), casas = Q.flatMap((a, j) => Array.from({ length: -a.n }, (_, m) => ({ j, m: m + 1 }))), libres = casas.filter((_, i) => !(fuera && fuera.casas.includes(i))), N = []; let van = 0;
  if (fuera) fuera.casas.forEach((i, n) => { const casa = casas[i], x = Q[casa.j].x, ts = .2 + tau * n; N.push({ b: 'fuera', casa, ts, ta: ts + Math.abs(fuera.x - x) / v, P: ruta([[fuera.x, yc], [x, yc]]) }); });
  tandas.forEach((I, b) => { const xr = D[I[0]].x; let turno = 0, T0 = null; I.forEach((i, s) => { if (s) turno += salto; const a = D[i]; for (let k = 1; k <= a.n; k++) {
    const casa = libres[van++], y = y0 - (k - 1) * L - c, xs = a.x + lado, x = Q[casa.j].x, sale = (lado + Math.abs(y - yc)) / v; T0 = T0 ?? SUBE + .05 + sale - (xs - xr) / v; const ts = T0 + turno + (xs - xr) / v - sale; turno += tau;
    N.push({ b, i, k, y, casa, ts, ta: ts + sale + (x - xs) / v, P: ruta([[a.x, y], [xs, y], [xs, yc], [x, yc]]), hueco: circulo(H, r1(a.x), r1(y), re, 'ox-hueco') });
  } }); });
  const vacios = lugares ? casas.map(q => circulo(H, 0, 0, re, 'ox-hueco ox-hueco--falta')) : []; N.forEach(n => { n.g = electron(E, re); });
  const fin = b => Math.max(...N.filter(n => n.b === b).map(n => n.ta)) + .5;
  // T[b]: cuánto lleva la tanda b; Tf: los de fuera; baja: de 0 a 1, cuánto han bajado los que tienen lugares
  return { D, Q, fin, pone(T, Tf = -1, baja = 1) {
    const reloj_ = n => n.b === 'fuera' ? Tf : T[n.b]; D.forEach(a => { a.h = 0; }); Q.forEach(a => { a.h = lugares ? a.n * baja : 0; });
    N.forEach(n => { const t = reloj_(n); if (n.i !== undefined) D[n.i].h += va(t, n.ts - SUBE, n.ts); if (!lugares) Q[n.casa.j].h -= va(t, n.ta, n.ta + BAJA); });
    [...D, ...Q].forEach(a => { lleva(a.g, a.x, y0 - a.h * L); const q = redondo(a.h); escribe(a.t, Math.abs(a.h) < .02 ? a.antes : signo(q)); });
    vacios.forEach((q, i) => { const { j, m } = casas[i], d = -Q[j].h; tinte(q, va(d - m + 1, .45, 1)); pon(q, { cx: r1(Q[j].x), cy: r1(y0 + (d - m) * L + c) }); });
    N.forEach(n => { const t = reloj_(n), a = Q[n.casa.j], y1 = y0 + (-a.h - n.casa.m) * L + c; if (n.hueco) tinte(n.hueco, va(t, n.ts + .05, n.ts + .35)); const si = n.b === 'fuera' ? t > n.ts : t > n.ts || (t > n.ts - SUBE && D[n.i].h * L > (n.k - 1) * L + c); ver(n.g, si); if (!si) return; if (n.b === 'fuera') tinte(n.g, entre(t, n.ts, n.ts + .3));
      const [x, y] = t < n.ta ? n.P((t - n.ts) / (n.ta - n.ts)) : [a.x, lugares ? Math.min(y1, yc + v * (t - n.ta)) : y1]; lleva(n.g, x, y); });
  } };
}

/* ---------- 2 · Un clavo se oxida ---------- */
/* Dos hierros y tres oxígenos, los de una fórmula de Fe₂O₃: 2 × 3 = 3 × 2. */
function clavoQueSeOxida(p, x, y, largo, giro = 0) {   // [x, y]: el centro de su cabeza
  const g = crea('g', { transform: `translate(${r1(x)} ${r1(y)}) rotate(${giro}) scale(${(largo / 947).toFixed(4)}) translate(-112 0)` }, p), id = unico('oxido'), gr = crea('radialGradient', { id: `${id}-g` }, g); for (const [o, a] of [[0, 1], [.62, 1], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, gr);
  img(g, 'oxida-clavo', 0, 0, 224, 947); const m = crea('mask', { id, maskUnits: 'userSpaceOnUse', x: -20, y: -20, width: 264, height: 990 }, g); img(crea('g', { mask: `url(#${id})` }, g), 'oxida-oxido', 0, 0, 224, 947);
  const z = azar(23), M = Array.from({ length: 40 }, (_, i) => [74 + 76 * z(), 24 + 910 * (i + z()) / 40, .1 + 2.1 * z(), 64 + 34 * z()]); [30, 112, 194].forEach(a => M.push([a, 22, .8 + .6 * z(), 84])); const n = M.map(([a, b]) => circulo(m, r1(a), r1(b), 0, 'ox-mascara', { style: `fill:url(#${id}-g)` }));
  return u => n.forEach((q, i) => pon(q, { r: r1(M[i][3] * (1 - Math.exp(-1.25 * Math.max(0, u - M[i][2])))) }));
}
const CL = {
  tele: { caja: [0, 0, 988, 412], clavo: [60, 4, 402], c: [396, 206, 200], en: [60, 236, 24], fe: [[306, 120], [306, 292]], ox: [[494, 92], [520, 206], [494, 320]], rf: 50, ro: 41, re: 13.5, T: [[642, 122], [642, 270]], da: 48, s: 36 },
  cel: { caja: [0, 0, 560, 500], clavo: [44, 4, 372], c: [356, 190, 186], en: [44, 220, 19], fe: [[272, 110], [272, 270]], ox: [[446, 84], [470, 190], [446, 296]], rf: 47, ro: 38, re: 12.5, T: [[14, 430], [318, 430]], da: 44, s: 29 }
};
const clavo = pasos(2, {
  caja: modo => elige(CL, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CL, modo), hora = reloj(modo, [1.8, 6.4]), alPaso = conPasos(svg, [3.6, 1]), [cx, cy, cr] = o.c, oxida = clavoQueSeOxida(capa, ...o.clavo);
    traza(capa, tangentes(o.en, o.c), 'ox-guia'); circulo(capa, ...o.en, 'ox-lente'); circulo(capa, cx, cy, cr, 'ox-lente__fondo'); circulo(capa, cx, cy, cr, 'ox-lente');
    o.fe.forEach(q => lleva(atomo(capa, 'Fe', o.rf), ...q)); o.ox.forEach(q => lleva(atomo(capa, 'O', o.ro), ...q));
    const G = Math.PI / 180, E = o.fe.flatMap(([x, y], f) => [-46, 0, 46].map((a, j) => { const i = 3 * f + j, [xo, yo] = o.ox[i >> 1], s = i % 2 ? 1 : -1; return { g: electron(capa, o.re), a: [x + o.rf * Math.cos(a * G), y + o.rf * Math.sin(a * G)], b: [xo - o.ro * Math.cos(32 * G), yo + s * o.ro * Math.sin(32 * G)], t: .3 + .3 * i }; }));
    const T = [[['cada hierro'], ['perdió 3 electrones', N_]], [['cada oxígeno'], ['ganó 2', N_]]].map((L, i) => renglones(capa, o.T[i], o.da, o.s, L)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), w = hora(e, 1); oxida(u - .5); E.forEach(q => { const k = va(u, q.t, q.t + 1.5); lleva(q.g, mezcla(q.a[0], q.b[0], k), mezcla(q.a[1], q.b[1], k)); }); T[0].forEach(f => f(va(u, 2.9, 3.4))); T[1].forEach(f => f(va(w, 0, .5))); }, corre };
  }
});

/* ---------- 3 · Si suelta un saco, ¿sube o baja? ---------- */
/* El globo y el cobre, a la par. El radio del cobre va a escala: 128 pm el átomo, 77 el Cu⁺ y 73 el Cu²⁺. Los dos sacos caen con la misma aceleración que los dos electrones. */
const GLOBO = { w: 460, h: 850, cx: 229.5, cy: 237, borde: 748, lados: [158, 302] }, SACO = { w: 220, h: 339, x: 110, panza: 236 };
function aerostato(p, H) {   // [0, 0]: el centro de la esfera. sitio(i): de dónde cuelga un saco, a la izquierda o a la derecha de la canasta
  const k = H / GLOBO.h, g = crea('g', {}, p); img(g, 'oxida-globo', -GLOBO.cx * k, -GLOBO.cy * k, GLOBO.w * k, H); return { g, sitio: i => [(GLOBO.lados[i] - GLOBO.cx) * k, (GLOBO.borde - GLOBO.cy) * k] };
}
function saco(p, h) { const k = h / SACO.h, g = crea('g', {}, p); img(g, 'oxida-saco', -SACO.x * k, -4 * k, SACO.w * k, h); lleva(electron(g, 62 * k), 0, SACO.panza * k); return g; }   // [0, 0]: su gancho
const GB = {
  tele: { caja: [0, 0, 988, 412], L: 80, y0: 236, x: 54, x1: 560, H: 200, hs: 48, xg: 172, xa: 400, px: .27, re: 12, T: [[630, 62], [630, 196], [630, 350]], da: 46, s: [33, 33, 36, 40] },
  cel: { caja: [0, 0, 560, 706], L: 80, y0: 236, x: 50, x1: 552, H: 200, hs: 48, xg: 176, xa: 400, px: .27, re: 12, T: [[24, 482], [24, 540], [24, 644]], da: 42, s: [30, 31, 32, 34], corto: true, apaga: [.25, .6] }
}, RADIO = { Cu: [128, 77, 73] };
const globo = pasos(3, {
  caja: modo => elige(GB, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(GB, modo), hora = reloj(modo, [1.8, 4.6, 7.6]), alPaso = conPasos(svg, [2, 2, 1]), { L, y0, xg, xa } = o, marca = alturas(capa, { ...o, de: 0, a: 2 }), B = aerostato(capa, o.H), S = [1, 0].map(i => ({ g: saco(capa, o.hs), d: B.sitio(i) })), A = crea('g', {}, capa), bola = circulo(A, 0, 0, 1, 'ox-a ox-a--metal'), M = ['Cu', 'Cu^{+}', 'Cu^{2+}'].map(q => conFondo(A, q, 38, 'start', 15)), E = [52, 128].map(a => ({ g: electron(capa, o.re), a: a * Math.PI / 180 })), [s1, s2, s3, s4] = o.s;
    const T = [renglones(capa, o.T[0], o.da, s1, o.corto ? [['su altura es su número de oxidación', FINA]] : [['su altura es su', FINA], ['número de oxidación', FINA]]), renglones(capa, o.T[1], o.da, s2, [['perdió 2 electrones'], [['subió de 0 a ', ['+2', R]].map(q => Array.isArray(q) ? q : [q])]]), renglones(capa, o.T[2], o.da + 4, s3, [['Cu → Cu^{2+} + 2e^{−}'], ['se oxida', N_, s4]])]; repite(capa, svg, o.caja, modo === 'tele');
    const CAE = 430, cae = t => t <= 0 ? 0 : CAE * t * t / 2;
    return { empieza: alPaso, pinta(e) {
      const U = [hora(e, 0), hora(e, 1)], w = hora(e, 2), sube = [flota(U[0] - .12), flota(U[1] - .12)], h = sube[0] + sube[1], y = y0 - h * L, r = o.px * mezcla(mezcla(128, 77, va(U[0], .05, .6)), 73, va(U[1], .05, .6));
      lleva(B.g, xg, y); lleva(A, xa, y); pon(bola, { r: r2(r) }); M.forEach(f => lleva(f.g, r + 15, 13)); marca(redondo(h)); const q = U[1] > .3 ? 2 : U[0] > .3 ? 1 : 0; M.forEach((f, i) => f(i === q ? 1 : 0));
      // al soltarse, cada uno cae desde donde iba: el segundo, desde la altura +1
      [0, 1].forEach(i => { const t = U[i], ya = i ? y0 - flota(U[0] - U[1] - .12) * L : y0, y1 = t > 0 ? ya + cae(t) : y, k = 1 - va(t, ...(o.apaga || [.45, .85])); [[S[i].g, xg + S[i].d[0], S[i].d[1]], [E[i].g, xa + (t > 0 ? o.px * (i ? 77 : 128) : r) * Math.cos(E[i].a), (t > 0 ? o.px * (i ? 77 : 128) : r) * Math.sin(E[i].a)]].forEach(([g, x, dy]) => { tinte(g, t > 0 ? k : 1); lleva(g, x, y1 + dy); }); });
      T[1][0](va(U[1], 1, 1.5)); T[1][1](va(U[1], 1.4, 1.9)); T[2][0](va(w, 0, .5)); T[2][1](va(w, .5, 1));
    }, corre };
  }
});

/* ---------- 4 · Los dos llegan a 0 ---------- */
/* Fe³⁺ (64.5 pm) gana tres y queda como hierro (126 pm); dos Br⁻ (196 pm) pierden uno cada uno y quedan como Br₂ (114 pm). */
const CE = {
  tele: { caja: [0, 0, 988, 412], L: 74, y0: 262, x: 46, x1: 976, px: .25, re: 10.5, fe: 200, viene: 250, br: [640, 752], T: [[250, 350], [730, 56]], da: 50, s: [35, 37] },
  cel: { caja: [0, 0, 560, 530], L: 74, y0: 250, x: 44, x1: 552, px: .22, re: 10.5, fe: 170, viene: 190, br: [376, 474], T: [[142, 446], [420, 446]], da: 46, s: [28, 30] }
};
const cero = pasos(3, {
  caja: modo => elige(CE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CE, modo), hora = reloj(modo, [1.8, 7, 10.2]), alPaso = conPasos(svg, [5, 3, 1]), { L, y0, px, re } = o; alturas(capa, { ...o, de: -1, a: 3 });
    const F = crea('g', {}, capa), fe = circulo(F, 0, 0, 1, 'ox-a ox-a--metal'), nF = ['Fe^{3+}', 'Fe'].map(q => conFondo(F, q, 35, 'end', 42 - 126 * px)), EF = [-72, 0, 72].map((a, i) => ({ g: electron(capa, re), a: a * Math.PI / 180, t: .2 + 1.2 * i }));
    const B = o.br.map((x, i) => { const g = crea('g', {}, capa); return { g, c: circulo(g, 0, 0, 1, 'ox-a ox-a--no'), x, s: i ? 1 : -1, e: electron(capa, re) }; }), xm = (o.br[0] + o.br[1]) / 2, nB = ['2Br^{−}', 'Br_{2}'].map(q => conFondo(capa, q, 35, 'end', 12)); nF.forEach(f => lleva(f.g, -42, 12));
    const T = [[['Fe^{3+} + 3e^{−} → Fe'], ['baja: se reduce', N_]], [['2Br^{−} → Br_{2} + 2e^{−}'], ['sube: se oxida', N_]]].map((L_, i) => renglones(capa, o.T[i], o.da, o.s[0], L_.map(q => [q[0], q[1] || '', q[1] ? o.s[1] : o.s[0]]), 'middle')); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), w = hora(e, 2), D = 1.05, h = 3 - EF.reduce((s, q) => s + flota(u - q.t - D + .1), 0), y = y0 - h * L, crece = va(u, 3.7, 4.4), r = px * mezcla(64.5, 126, crece);
      lleva(F, o.fe, y); pon(fe, { r: r2(r) }); nF[0](1 - va(u, 1, 1.25)); nF[1](va(u, 4.25, 4.55));   // el nombre dice su carga: mientras baja no es Fe³⁺ ni Fe, y su altura ya dice cuánto lleva
      EF.forEach((q, i) => { const k = va(u, q.t, q.t + D), dx = (px * 64.5 + 7) * Math.cos(q.a), dy = (px * 64.5 + 7) * Math.sin(q.a), de = y0 - (3 - i) * L + dy; lleva(q.g, mezcla(o.fe + o.viene, o.fe + dx, k), k < 1 ? mezcla(de, y + dy, va(k, .8, 1)) : y + dy); tinte(q.g, Math.min(entre(u, q.t, q.t + .3), 1 - va(crece, 0, .6))); });
      const s = flota(v - 1), yb = y0 + (1 - s) * L, m = va(v, 1, 1.8), rb = px * mezcla(196, 114, m); B.forEach(q => { const x = mezcla(q.x, xm + q.s * px * 114, m), k = va(v, .1, 1.5), a = (q.s < 0 ? -128 : -52) * Math.PI / 180, d = px * 196 + 110 * k; lleva(q.g, x, yb); pon(q.c, { r: r2(rb) }); lleva(q.e, q.x + d * Math.cos(a), y0 + L + d * Math.sin(a)); tinte(q.e, 1 - va(k, .6, 1)); });
      const xl = mezcla(o.br[0] - px * 196, xm - 2 * px * 114, m) - 12; nB.forEach((f, i) => { f(i ? va(v, 1.6, 1.9) : 1 - va(v, .15, .45)); lleva(f.g, xl, yb + 12); });
      T[0][0](va(u, 4.5, 5)); T[1][0](va(v, 2.2, 2.7)); T[0][1](va(w, 0, .5)); T[1][1](va(w, .5, 1));
    }, corre };
  }
});

/* ---------- 5 · Uno suelta, el otro recibe ---------- */
const PA = {
  tele: { caja: [0, 0, 988, 412], L: 74, y0: 180, x: 42, x1: 976, H: 118, hs: 30, g: [132, 250], a: { r: 25, re: 11, st: 30 }, na: [432, 532], ca: [690, 790, 890], F: [[482, 352], [790, 352]], S: [[198, 402], [482, 402], [790, 402]], s: [34, 34] },
  cel: { caja: [0, 0, 560, 764], L: 62, y0: 142, x: 44, x1: 552, H: 112, hs: 29, g: [150, 266], a: { r: 23, re: 10, st: 29 }, na: [400, 496], ca: [196, 292, 388], F: [[448, 304], [292, 700]], S: [[208, 352], [448, 352], [292, 748]], s: [31, 31], dos: 540 }
};
const pasan = pasos(3, {
  caja: modo => elige(PA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PA, modo), hora = reloj(modo, [1.8, 5.4, 8.6]), alPaso = conPasos(svg, [2.8, 2.6, 3.4]), { L, y0 } = o, y2 = o.dos || y0; alturas(capa, { ...o, de: -1, a: o.dos ? 1 : 2 }); if (o.dos) alturas(capa, { ...o, y0: y2, de: -1, a: 2 });
    const B = o.g.map(() => aerostato(capa, o.H)), S = [0, 1].map(() => saco(capa, o.hs)), num = [1, -1].map(() => cifra(capa, 0, 0, o.a.st, R, 'start'));
    const C1 = reparto(capa, { ...o.a, y0, L, dan: [['Na', o.na[0], 1, R, 'der']], reciben: [['Cl', o.na[1], -1, R]] }), C2 = reparto(capa, { ...o.a, y0: y2, L, dan: [['Ca', o.ca[0], 2, R, 'der']], reciben: o.ca.slice(1).map(x => ['Cl', x, -1, R]) });
    ['NaCl', 'CaCl_{2}'].forEach((q, i) => di(capa, ...o.F[i], q, o.s[0])); const T = ['+1 − 1 = 0', '+1 − 1 = 0', '+2 − 1 − 1 = 0'].map((q, i) => di(capa, ...o.S[i], q, o.s[1], N_)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), w = hora(e, 2), k = va(u, .2, 1.3), H = [flota(u - .45), -flota(u - 1.15)], Y = H.map(h => y0 - h * L); B.forEach((b, i) => lleva(b.g, o.g[i], Y[i]));
      // el saco pasa de la canasta que sube a la que baja: se levanta, camina y se cuelga
      const [a, b] = [B[0].sitio(1), B[1].sitio(0)], p0 = [o.g[0] + a[0], y0 + a[1]], p1 = [o.g[1] + b[0], Y[1] + b[1]]; lleva(S[0], mezcla(p0[0], p1[0], k), mezcla(p0[1], p1[1], k) - 14 * Math.sin(Math.PI * k)); const d = B[1].sitio(1); lleva(S[1], o.g[1] + d[0], Y[1] + d[1]);
      num.forEach((t, i) => { const q = redondo(H[i]); escribe(t, q ? signo(q) : ''); pon(t, { x: r1(o.g[i] + .285 * o.H + 5), y: r1(Y[i] + .35 * o.a.st) }); });
      C1.pone([v]); C2.pone([w]); T[0](va(u, 2.2, 2.7)); T[1](va(v, C1.fin(0), C1.fin(0) + .5)); T[2](va(w, C2.fin(0), C2.fin(0) + .5));
    }, corre };
  }
});

/* ---------- 6 · ¿Quién se queda con los electrones? ---------- */
/* Cada enlace, con sus dos electrones: uno de cada átomo. El que jala más se queda con los dos: el suyo entra y el otro le cuelga. Si jalan igual, cada quien recoge el suyo.
   M: átomos en fila, [símbolo, x]; U: enlaces [de quién, a quién, quién gana (null: empate), cuántos pares]. */
function molecula(p, { y0, L, re, st, rad }, M, U) {
  const V = crea('g', {}, p), E = crea('g', {}, p), A = crea('g', {}, p), H = crea('g', {}, V), at = M.map(([q, x, cl = R]) => { const g = crea('g', {}, A), r = rad[q]; atomo(g, q, r); return { q, x, r, g, t: cifra(g, 0, 0, st, cl), h: 0 }; }), lin = U.map(() => linea(V, 0, 0, 0, 0, 'ox-enlace')), N = [], cuelga = at.map(() => 0); let turno = 0;
  U.forEach(([i, j, gana, pares = 1], n) => { const a = at[i], b = at[j], x0 = a.x + a.r, x1 = b.x - b.r, xm = (x0 + x1) / 2, d = re + 1.2, t = .2 + .95 * turno; if (gana !== null) turno++;
    for (let q = 0; q < pares; q++) { const y = y0 + (pares > 1 ? (q - .5) * 2.5 * re : 0); [[i, -d], [j, d]].forEach(([de, dx]) => N.push({ g: electron(E, re), de, a: [xm + dx, y], t: gana === null ? .3 : t, gana, m: gana === null || de === gana ? 0 : ++cuelga[gana] })); } });
  at.forEach((a, i) => { const pierde = N.filter(n => n.de === i && n.m); a.pierde = pierde; pierde.forEach((n, k) => { n.hueco = circulo(H, a.x, r1(y0 - k * L - (L - a.r) / 2), re, 'ox-hueco'); }); });
  // u: cuánto lleva
  return Object.assign(u => {
    at.forEach((a, i) => { a.h = a.pierde.reduce((s, n) => s + va(u, n.t + .35, n.t + .95), 0) - N.reduce((s, n) => s + (n.gana === i && n.m ? va(u, n.t + .75, n.t + 1.25) : 0), 0); const y = y0 - a.h * L, q = redondo(a.h); lleva(a.g, a.x, y); escribe(a.t, u > .9 && (q || u > turno * .95 + 1) ? signo(q) : ''); pon(a.t, { y: r1(a.h > .3 ? -a.r - 9 : a.r + .98 * st) }); });
    U.forEach(([i, j], n) => pon(lin[n], { x1: at[i].x, y1: r1(y0 - at[i].h * L), x2: at[j].x, y2: r1(y0 - at[j].h * L) }));
    N.forEach(n => { const de = at[n.de]; if (n.hueco) tinte(n.hueco, va(u, n.t + .7, n.t + 1));
      if (!n.m) { const k = va(u, n.t + .05, n.t + .65), x = mezcla(n.a[0], de.x, k); tinte(n.g, 1 - va(k, .55, .95)); lleva(n.g, x, n.a[1]); return; }   // recoge el suyo
      const g = at[n.gana], c = (L - g.r) / 2, k = va(u, n.t, n.t + .75), y1 = u < n.t + .75 ? y0 - L + c : y0 + (-g.h - n.m) * L + c, w = Math.sin(Math.PI * Math.min(1, k) / 2); lleva(n.g, mezcla(n.a[0], g.x, 1 - Math.cos(Math.PI * k / 2)), mezcla(n.a[1], y1, w)); });
  }, { fin: .95 * Math.max(1, turno) + .6, at });
}
const JA = {
  tele: { caja: [0, 0, 988, 412], m: { y0: 138, L: 60, re: 9.6, st: 29, rad: { O: 27, H: 21 } }, x: 40, x1: 976, X: [[134, 238], [410, 500, 590], [678, 768, 866, 956]], C: [186, 500, 817], y: [356, 400], s: [36, 29] },
  cel: { caja: [0, 0, 560, 756], m: { y0: 110, L: 54, re: 9, st: 27, rad: { O: 25, H: 20 } }, x: 42, x1: 552, X: [[98, 196], [330, 416, 502], [140, 226, 320, 406]], C: [147, 416, 273], y: [302, 340], s: [32, 26], dos: 510 }
};
const jalan = pasos(3, {
  caja: modo => elige(JA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(JA, modo), hora = reloj(modo, [1.8, 4.8, 8.8]), alPaso = conPasos(svg, [1.6, 2.8, 2.8]), { m } = o, d = o.dos ? o.dos - m.y0 : 0; alturas(capa, { ...m, x: o.x, x1: o.x1, de: -2, a: 1, sn: 26 }); if (d) alturas(capa, { ...m, y0: m.y0 + d, x: o.x, x1: o.x1, de: -2, a: 1, sn: 26 });
    const [a, b, c] = o.X, M = [molecula(capa, m, [['O', a[0]], ['O', a[1]]], [[0, 1, null, 2]]), molecula(capa, m, [['H', b[0]], ['O', b[1]], ['H', b[2]]], [[0, 1, 1], [1, 2, 1]]), molecula(capa, { ...m, y0: m.y0 + d }, [['H', c[0]], ['O', c[1]], ['O', c[2]], ['H', c[3]]], [[0, 1, 1], [1, 2, null], [2, 3, 2]])];
    const T = [['O_{2}', 'jalan igual'], ['H_{2}O', 'el O jala más'], ['H_{2}O_{2}', 'entre O y O, empate']].map(([f, t], i) => { const q = i === 2 ? d : 0; di(capa, o.C[i], o.y[0] + q, f, o.s[0]); return di(capa, o.C[i], o.y[1] + q, t, o.s[1], FINA); }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { M.forEach((f, i) => { const u = hora(e, i); f(u); T[i](va(u, f.fin, f.fin + .5)); }); }, corre };
  }
});

/* ---------- 7 · ¿Quién vale siempre lo mismo? ---------- */
const RG = {
  tele: { caja: [0, 0, 988, 412], L: 49, y0: 190, x: 46, x1: 976, r: 22, re: 10, st: 30, X: [112, 232, 350, 486, 640, 778, 908], y: [356, 396], s: [25, 24] },
  cel: { caja: [0, 0, 560, 556], L: 45, y0: 168, x: 44, x1: 552, r: 21, re: 9.5, st: 28, X: [126, 286, 446, 98, 236, 364, 482], y: [222, 256], s: [25, 23], dos: 356, ydos: [508, 542] }
};
const QUIEN = [['Na', 1, 'grupo IA', 'siempre', 0], ['Ca', 2, 'grupo IIA', 'siempre', 0], ['Al', 3, 'aluminio', 'siempre', 0], ['H', 1, 'hidrógeno', 'casi siempre', 2], ['O', -2, 'oxígeno', 'casi siempre', 2], ['F', -1, 'flúor', 'siempre', 1], ['Cl', -1, 'Cl, Br, I', 'con un metal', 1]];
const reglas = pasos(3, {
  caja: modo => elige(RG, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(RG, modo), hora = reloj(modo, [1.8, 4.6, 7.2]), alPaso = conPasos(svg, [2, 2, 2]), { L, r, re } = o, c = (L - r) / 2; alturas(capa, { ...o, de: o.dos ? 0 : -2, a: 3, sn: 26 }); if (o.dos) alturas(capa, { ...o, y0: o.dos, de: -2, a: 1, sn: 26 });
    const V = QUIEN.map(([q, n, a, b, paso], i) => { const x = o.X[i], abajo = o.dos && i > 2, y0 = abajo ? o.dos : o.y0, Y = abajo ? o.ydos : o.y, H = Array.from({ length: Math.abs(n) }, (_, k) => n > 0 ? circulo(capa, x, r1(y0 - k * L - c), re, 'ox-hueco') : electron(capa, re)), g = atomo(capa, q, r); di(capa, x, Y[0], a, o.s[0]); return { x, y0, n, paso, H, g, t: cifra(g, r + 8, .35 * o.st, o.st, R, 'start'), di: di(capa, x, Y[1], b, o.s[1], FINA) }; }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { V.forEach((q, i) => { const u = hora(e, q.paso) - .25 * (i % 3), m = Math.abs(q.n), h = va(u, .1, .5 + .45 * m) * m, s = Math.sign(q.n); lleva(q.g, q.x, q.y0 - s * h * L); escribe(q.t, h > .5 ? signo(s * redondo(h)) : ''); q.H.forEach((b, k) => { const z = va(h - k, .5, 1); if (s > 0) tinte(b, z); else { tinte(b, va(h - k, .3, .8)); lleva(b, q.x, q.y0 + (h - k - 1) * L + c); } }); q.di(va(u, .5 + .45 * m, 1 + .45 * m)); }); }, corre };
  }
});

/* ---------- 8 · El hidrógeno, con cloro y con sodio ---------- */
const CH = {
  tele: { caja: [0, 0, 988, 412], m: { y0: 172, L: 72, re: 10.5, st: 32, rad: { H: 23, Cl: 29, Na: 29 } }, x: 42, x1: 580, X: [[124, 224], [396, 496]], C: [174, 446], y: [350, 396], s: [37, 31], T: [650, 74], da: 54, st: [31, 33] },
  cel: { caja: [0, 0, 560, 652], m: { y0: 150, L: 66, re: 10.5, st: 30, rad: { H: 22, Cl: 28, Na: 28 } }, x: 42, x1: 552, X: [[116, 214], [376, 474]], C: [165, 425], y: [316, 358], s: [34, 27], T: [40, 428], da: 50, st: [30, 32] }
};
const chocan = pasos(3, {
  caja: modo => elige(CH, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CH, modo), hora = reloj(modo, [1.8, 4.8, 7.8]), alPaso = conPasos(svg, [1.8, 1.8, 1.4]), [a, b] = o.X; alturas(capa, { ...o.m, x: o.x, x1: o.x1, de: -1, a: 1 });
    const M = [molecula(capa, o.m, [['H', a[0]], ['Cl', a[1], '']], [[0, 1, 1]]), molecula(capa, o.m, [['Na', b[0], ''], ['H', b[1]]], [[0, 1, 1]])], T = [['HCl', 'el Cl jala más'], ['NaH', 'el H jala más']].map(([f, t], i) => { di(capa, o.C[i], o.y[0], f, o.s[0]); return di(capa, o.C[i], o.y[1], t, o.s[1], FINA); });
    const Z = renglones(capa, o.T, o.da, o.st[1], [['Si dos reglas chocan,', FINA, o.st[0]], ['manda la de más arriba:', FINA, o.st[0]], ['1.º  F, IA, IIA y Al'], ['2.º  H'], ['3.º  O']]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const w = hora(e, 2); M.forEach((f, i) => { const u = hora(e, i); f(u); T[i](va(u, 1.5, 2)); }); Z.forEach((f, i) => f(va(w, .28 * i, .28 * i + .5))); }, corre };
  }
});

/* ---------- 9 · El azufre del H₂SO₄ ---------- */
const AZ = {
  tele: { caja: [0, 0, 988, 412], q: { y0: 278, L: 42, r: 19, re: 9.6, st: 26 }, H: [48, 108], S: 174, O: [262, 330, 398, 466], cero: [24, 496], T: [[560, 60], [560, 190], [560, 304]], da: 50, s: [35, 35, 36, 44] },
  cel: { caja: [0, 0, 560, 660], q: { y0: 290, L: 42, r: 19, re: 9.6, st: 26 }, H: [48, 106], S: 170, O: [266, 344, 422, 500], cero: [24, 540], T: [[24, 470], [24, 570], [24, 618]], da: 46, s: [30, 30, 31, 31], junto: true }
};
const azufre = pasos(3, {
  caja: modo => elige(AZ, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AZ, modo), hora = reloj(modo, [1.8, 6.4, 12.6]), alPaso = conPasos(svg, [4.2, 5.8, 1]), [s1, s2, s3, s4] = o.s; cero0(capa, o.cero, o.q.y0);
    const Q = reparto(capa, { ...o.q, dan: [...o.H.map(x => ['H', x, 1]), ['S', o.S, 6, R, 'der']], reciben: o.O.map(x => ['O', x, -2]), lugares: true, tandas: [[0, 1], [2]] }); Q.D[2].antes = '?';
    const A = renglones(capa, o.T[0], o.da, s1, [['O: 4(−2) = −8'], ['H: 2(+1) = +2']]), B = renglones(capa, o.T[1], o.da, s2, [['faltan 6: los suelta el S', N_]]), C = o.junto ? [di(capa, ...o.T[2], [['2(+1) + '], ['S', R], [' + 4(−2) = 0']], s3, '', 'start'), di(capa, o.T[2][0] + 360, o.T[2][1], 'S = +6', s4, `${N_} ${R}`, 'start')] : renglones(capa, o.T[2], o.da + 12, s3, [[[['2(+1) + '], ['S', R], [' + 4(−2) = 0']]], ['S = +6', `${N_} ${R}`, s4]]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w] = [0, 1, 2].map(i => hora(e, i)); Q.pone([u - 1.3, v], -1, va(u, .1, 1.3)); A[0](va(u, 1, 1.5)); A[1](va(u, 1.3 + Q.fin(0) - .6, 1.3 + Q.fin(0))); B[0](va(v, .2, .7)); C[0](va(w, 0, .5)); C[1](va(w, .6, 1.1)); }, corre };
  }
});

/* ---------- 10 · La suma de un ion ---------- */
// Los corchetes de un ion y su carga. Se cierran cuando ya entraron los electrones que llegaron de fuera.
function corchetes(p, x0, x1, y0, y1, q, s) { const g = crea('g', {}, p); traza(g, `M${x0 + 9} ${y0}H${x0}V${y1}H${x0 + 9}M${x1 - 9} ${y0}H${x1}V${y1}H${x1 - 9}`, 'ox-corchete'); di(g, x1 + 8, y0 + .62 * s, q, s, '', 'start'); return k => tinte(g, k); }
const CA = {
  tele: { caja: [0, 0, 988, 412], q: { y0: 278, L: 42, r: 19, re: 9.6, st: 26 }, a: { H: 72, O: 160, de: 318, c: [32, 204, 182, 410] }, b: { S: 402, O: [500, 580, 660, 740], de: 920, c: [358, 786, 5, 410] }, cero: [22, 976], F: [[118, 54], [620, 50]], T: [[118, 106], [620, 110], [620, 168]], U: [118, 150], V: [[213, 230], [797, 230]], s: [41, 34, 36, 44, 25], v: 210 },
  cel: { caja: [0, 0, 560, 806], q: { y0: 220, L: 42, r: 19, re: 9.6, st: 26 }, a: { H: 94, O: 182, de: 360, c: [54, 226, 126, 352] }, b: { S: 76, O: [164, 234, 304, 374], de: 536, c: [34, 418, 384, 796], y0: 664 }, cero: [22, 552], F: [[130, 50], [270, 424]], T: [[300, 50], [270, 476], [270, 528]], U: [300, 96], V: [[238, 172], [427, 616]], s: [38, 31, 31, 38, 25], v: 210 }
};
const carga = pasos(3, {
  caja: modo => elige(CA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CA, modo), hora = reloj(modo, [1.8, 7, 11.4]), alPaso = conPasos(svg, [4.6, 3.6, 6.4]), { a, b, q } = o, yb = b.y0 || q.y0; [q.y0, ...(b.y0 ? [b.y0] : [])].forEach(y => cero0(capa, o.cero, y));
    const A = reparto(capa, { ...q, v: o.v, dan: [['H', a.H, 1]], reciben: [['O', a.O, -2]], lugares: true, fuera: { x: a.de, casas: [1] } }), B = reparto(capa, { ...q, y0: yb, v: o.v, dan: [['S', b.S, 6, R, 'der']], reciben: b.O.map(x => ['O', x, -2]), lugares: true, fuera: { x: b.de, casas: [6, 7] } }); B.D[0].antes = '?';
    const [s0, s1, s2, s3, s4] = o.s; di(capa, ...o.F[0], 'OH^{−}', s0); di(capa, ...o.F[1], 'SO_{4}^{2−}', s0); const K = [corchetes(capa, ...a.c, '−', 34), corchetes(capa, ...b.c, '2−', 34)], V = ['1 de fuera', '2 de fuera'].map((t, i) => di(capa, ...o.V[i], t, s4, FINA, 'start'));
    const T = [di(capa, ...o.T[0], [['−2 + 1 = '], ['−1', R]], s1), di(capa, ...o.T[1], [['S', R], [' + 4(−2) = −2']], s2), di(capa, ...o.T[2], 'S = +6', s3, `${N_} ${R}`)], U = di(capa, ...o.U, 'su carga', s1, FINA); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const [u, v, w] = [0, 1, 2].map(i => hora(e, i)), fa = 1.2 + A.fin(0) - .3, fb = 1.2 + B.fin('fuera'); A.pone([u - 1.2], u - fa, va(u, .1, 1.1)); const ca = fa + A.fin('fuera') - .1; K[0](va(u, ca, ca + .4)); T[0](va(u, ca + .3, ca + .8)); U(va(u, ca + .6, ca + 1.1)); V[0](va(u, fa, fa + .4));
      B.pone([w], v - 1.2, va(v, .1, 1.1)); K[1](va(v, fb, fb + .4)); V[1](va(v, 1.2, 1.6)); T[1](va(w, B.fin(0), B.fin(0) + .5)); T[2](va(w, B.fin(0) + .6, B.fin(0) + 1.1));
    }, corre };
  }
});

/* ---------- 11 · Primero el ion ---------- */
const FO = {
  tele: { caja: [0, 0, 988, 412], q: { y0: 218, L: 38, r: 17, re: 8.6, st: 24 }, Ca: [56, 120, 184], PO: [282, 370], P: 518, O: [608, 676, 744, 812], de: 964, c: [480, 850, 4, 342], cero: [[22, 414], [462, 976]], T: [[120, 292], [326, 66], [706, 76], [706, 136]], V: [860, 174], s: [32, 32, 35, 42, 24] },
  cel: { caja: [0, 0, 560, 748], q: { y0: 150, L: 38, r: 17, re: 8.6, st: 24 }, Ca: [54, 118, 182], PO: [300, 392], P: 94, O: [190, 260, 330, 400], de: 540, c: [54, 446, 372, 734], y2: 586, cero: [[22, 552], [22, 552]], T: [[118, 214], [470, 66], [318, 430], [318, 484]], V: [456, 542], s: [29, 27, 31, 37, 23], ab: [136, 320] }
};
const fosfato = pasos(4, {
  caja: modo => elige(FO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(FO, modo), hora = reloj(modo, [1.8, 7.4, 9.6, 14]), alPaso = conPasos(svg, [5.6, 1, 4, 5.6]), y2 = o.y2 || o.q.y0; o.cero.forEach((q, i) => cero0(capa, q, i ? y2 : o.q.y0, i && !o.y2 ? 0 : 24));
    const A = reparto(capa, { ...o.q, dan: o.Ca.map(x => ['Ca', x, 2]), reciben: o.PO.map(x => ['PO_{4}', x, -3]), tau: .42 }), B = reparto(capa, { ...o.q, y0: y2, dan: [['P', o.P, 5, R, 'der']], reciben: o.O.map(x => ['O', x, -2]), lugares: true, fuera: { x: o.de, casas: [6, 7, 4] } }); B.D[0].antes = '?';
    const K = corchetes(capa, ...o.c, '3−', 32), [s1, s2, s3, s4, s5] = o.s, V = di(capa, ...o.V, '3 de fuera', s5, FINA, 'start'), T1 = di(capa, ...o.T[0], 'Ca: 3(+2) = +6', s1), [x, y] = o.ab ? [o.ab[0], o.ab[1]] : [o.T[1][0] + 2, o.T[1][1]], f = crea('g', {}, capa); di(f, x - 26, y + .35 * s2, 'PO_{4}: ', s2, '', 'end'); fraccion(f, x, y, '−6', '2', s2, 1.35 * s2); di(f, x + 28, y + .35 * s2, '= −3', s2, '', 'start');
    const T3 = di(capa, ...o.T[2], [['P', R], [' + 4(−2) = −3']], s3), T4 = di(capa, ...o.T[3], 'P = +5', s4, `${N_} ${R}`); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const [a, b, c, d] = [0, 1, 2, 3].map(i => hora(e, i)); A.pone([a]); T1(va(a, .6, 1.1)); tinte(f, va(b, 0, .5)); B.pone([d], c - 1.2, va(c, .1, 1.1)); const fb = 1.2 + B.fin('fuera'); K(va(c, fb, fb + .4)); V(va(c, 1.2, 1.6)); T3(va(d, B.fin(0), B.fin(0) + .5)); T4(va(d, B.fin(0) + .6, B.fin(0) + 1.1));
    }, corre };
  }
});

/* ---------- 13 · Muévelo hasta que la suma cuadre ---------- */
/* Se mueve un solo átomo. Si sube, suelta electrones; si baja, abre lugares. da: los que sueltan, [símbolo, x]; toma: los que reciben; yo: el que se
   mueve; L, r, re: lo que mide un nivel, un átomo y un electrón. En el NH₄⁺ un electrón ya se fue: es su carga. */
const JUEGO = [
  { f: 'CO_2', dice: 'Dióxido de carbono', da: [], yo: ['C', 128], toma: [276, 366], meta: 0, y0: 286, L: 40, r: 18.5, re: 9.2, de: -2, a: 6 },
  { f: 'KMnO_4', dice: 'Permanganato de potasio', da: [['K', 46]], yo: ['Mn', 128], toma: [232, 300, 368, 436], meta: 0, y0: 296, L: 34, r: 16, re: 8, de: -2, a: 8 },
  { f: 'NH_3', dice: 'Amoniaco', da: [['H', 56], ['H', 124], ['H', 192]], yo: ['N', 366], toma: [], meta: 0, y0: 168, L: 40, r: 18.5, re: 9.2, de: -5, a: 2 },
  { f: 'NH_4^+', dice: 'Ion amonio', da: [['H', 44], ['H', 106], ['H', 168], ['H', 230]], yo: ['N', 380], toma: [], meta: 1, y0: 168, L: 40, r: 18.5, re: 9.2, de: -5, a: 1, fue: 484 }
];
const MU = {
  tele: { caja: [0, 0, 988, 412], st: 26, k: 1, dx: 0, cero: [22, 500], past: [[604, 32, 94], [712, 32, 104], [820, 32, 94], [926, 32, 94]], T: [556, 130], da: [72, 66], s: [35, 47, 37] },
  cel: { caja: [0, 0, 560, 690], st: 26, k: 1.04, dx: 8, dy: 74, cero: [22, 540], past: [[76, 32, 96], [208, 32, 112], [342, 32, 96], [472, 32, 96]], T: [24, 560], da: [56, 54], s: [31, 42, 32] }
};
const mueve = {
  inicio: { q: 0, n: 0, w: 0, mano: false, t: 0 },
  caja: modo => elige(MU, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MU, modo), { st } = o, X = x => o.dx + o.k * x, Y0 = j => j.y0 + (o.dy || 0); let J = null, cual = -1;
    const P = JUEGO.map((j, i) => pastilla(capa, svg, ...o.past[i].slice(0, 2), o.past[i][2], 46, j.f, j.dice, () => ({ q: i, n: 0, w: 0, mano: false }))), zona = crea('g', {}, capa), [tx, ty] = o.T, [s1, s2, s3] = o.s, meta = cifra(capa, tx, ty, s1, FINA, 'start'), dice = cifra(capa, tx, ty + o.da[0] + o.da[1], s3, '', 'start');
    const suma = cifra(capa, tx, ty + o.da[0], s2, '', 'start'), parte = ['', R, ''].map(c => crea('tspan', { class: c || null }, suma));
    function monta(i) {
      const j = JUEGO[i], { L, r, re } = j, c = (L - r) / 2, y0 = Y0(j), yc = y0 - (L + r) / 2; zona.replaceChildren(); cual = i; cero0(zona, o.cero, y0); const H = crea('g', {}, zona), E = crea('g', {}, zona), A = crea('g', {}, zona);
      const planta = (q, x, h) => { const g = atomo(A, q, r); lleva(g, X(x), y0 - h * L); escribe(cifra(g, 0, h > 0 ? -r - 9 : r + .98 * st, st), signo(h)); }; j.da.forEach(([q, x]) => { planta(q, x, 1); circulo(H, r1(X(x)), r1(y0 - c), re, 'ox-hueco'); }); j.toma.forEach(x => planta('O', x, -2));
      const fijas = j.toma.flatMap(x => [[X(x), y0 + L + c], [X(x), y0 + c]]); fijas.forEach(([x, y]) => circulo(H, r1(x), r1(y), re, 'ox-hueco ox-hueco--falta')); if (j.fue) di(zona, X(j.fue), yc - 20, 'se fue', 25, FINA);
      const x0 = X(j.yo[1]), mios = Array.from({ length: 8 }, () => circulo(H, r1(x0), 0, re, 'ox-hueco')), yo = atomo(A, j.yo[0], r); circulo(yo, 0, 0, r + 5, 'ox-aro');
      // los electrones: primero los de los demás, que ya salieron; luego los suyos, uno por nivel
      const Z = [...j.da.map(([, x]) => ({ x: X(x), y: y0 - c, k: 0 })), ...Array.from({ length: 8 }, (_, k) => ({ x: x0, y: y0 - k * L - c, k: k + 1 }))].map(z => ({ ...z, g: electron(E, re), P: null, d: 0, va: null }));
      J = { j, L, r, re, c, y0, yc, fijas, mios, yo, t: cifra(yo, r + 14, .35 * st, st + 2, 'ox-halo ' + R, 'start'), x0, ultimo: X(Math.max(j.yo[1], ...j.toma)) + 52, Z, n: null };
    }
    // a dónde le toca a cada electrón con el átomo en n: a un lugar vacío y, si ya no hay, a la fila de los que sobran
    const destino = n => { const { j, L, r, re, c, fijas, Z, x0, y0, yc, ultimo } = J, casas = [...fijas, ...Array.from({ length: Math.max(0, -n) }, (_, m) => [x0, y0 + (-n - m - 1) * L + c])]; let i = 0, sobra = 0; return Z.map(z => { if (z.k > n && z.k) return null; if (i < casas.length) return casas[i++]; i++; const q = sobra++; return j.fue && !q ? [X(j.fue), yc] : j.toma.length ? [ultimo + q * 2.3 * re, yc] : [x0 - (q + (j.fue ? 0 : 1)) * 2.3 * re - (r + 9), yc]; }); };
    // si cambia de lugar, sale de donde está, toma el pasillo y llega; si sólo sube o baja con su átomo, va derecho
    const acomoda = ya => { const { r, re, yc, Z, x0 } = J, lado = r + re + 3; destino(J.n).forEach((d, i) => { const z = Z[i], a = d || [z.x, z.y], hay = !!d; if (!ya && z.va && z.hay === hay && Math.hypot(z.va[0] - a[0], z.va[1] - a[1]) < .5) return; const de = z.va ? [z.px, z.py] : [z.x, z.y], suyo = z.k > 0, sale = suyo && Math.abs(de[0] - x0) < 1 && de[1] < yc, entra = !hay && suyo; z.va = a; z.hay = hay; z.d = 0;
      z.P = ya || Math.hypot(de[0] - a[0], de[1] - a[1]) < .5 ? null : Math.abs(de[0] - a[0]) < 1 ? ruta([de, a]) : ruta([de, ...(sale ? [[x0 + lado, de[1]], [x0 + lado, yc]] : [[de[0], yc]]), ...(entra ? [[x0 + lado, yc], [x0 + lado, a[1]]] : [[a[0], yc]]), a]); if (!z.P) [z.px, z.py] = a; }); };
    return { pinta(e) {
      const ya = cual !== e.q || sinMovimiento.matches; if (cual !== e.q) monta(e.q); const { j, L, c, y0, mios, yo, t, x0, Z } = J; if (J.n !== e.n || ya) { J.n = e.n; acomoda(ya); } P.forEach((f, i) => f(i === e.q));
      lleva(yo, x0, y0 - e.w * L); escribe(t, signo(e.n)); mios.forEach((m, k) => { tinte(m, va(Math.abs(e.w) - k, .5, 1)); pon(m, { cy: r1(e.w > 0 ? y0 - k * L - c : y0 + (-e.w - k - 1) * L + c) }); m.classList.toggle('ox-hueco--falta', e.w < 0); }); Z.forEach(z => { ver(z.g, z.hay || !!z.P); lleva(z.g, z.px, z.py); });
      const da = j.da.length, toma = -2 * j.toma.length, S = da + e.n + toma, d = S - j.meta, N = Math.abs(d), e_ = N === 1 ? 'electrón' : 'electrones'; [da ? `+${da}` : '', da ? (e.n < 0 ? ` − ${-e.n}` : ` + ${e.n}`) : signo(e.n), `${toma ? ` − ${-toma}` : ''} = ${signo(S)}`].forEach((q, i) => escribe(parte[i], q.replace(/ /g, '\u00a0')));
      escribe(meta, j.meta ? 'Debe dar +1, su carga' : 'Debe dar 0'); escribe(dice, !d ? `${j.yo[0]} = ${signo(e.n)} ✓` : d < 0 ? `${N === 1 ? 'falta' : 'faltan'} ${N} ${e_}` : `${N === 1 ? 'sobra' : 'sobran'} ${N} ${e_}`); dice.classList.toggle(R, !d); dice.classList.toggle(N_, !d);
    }, corre(e, seg) {
      let sigue = false; J.Z.forEach(z => { if (!z.P) return; z.d += seg * 300; const q = z.d / (z.P.largo + 1); [z.px, z.py] = z.P(q); if (q >= 1) { z.P = null; [z.px, z.py] = z.va; } sigue = true; });
      if (!e.mano && Math.abs(e.w - e.n) > .002) return { w: Math.abs(e.w - e.n) < .01 ? e.n : acerca(e.w, e.n, seg, 9) }; return sigue ? { t: e.t + seg } : null;
    }, asas: [{ nombre: 'El átomo que se mueve', r: 13, clase: 'ox-asa', en: e => [X(JUEGO[e.q].yo[1]), Y0(JUEGO[e.q]) - e.w * JUEGO[e.q].L], mueve: (e, x, y) => { const j = JUEGO[e.q], w = clamp((Y0(j) - y) / j.L, j.de, j.a); return { w, n: redondo(w) || 0, mano: true }; }, suelta: () => ({ mano: false }), pasa: (e, d) => { const j = JUEGO[e.q]; return { n: clamp(e.n + d, j.de, j.a), mano: false }; }, dicho: e => `${JUEGO[e.q].yo[0]}: ${signo(e.n)}` }] };
  }
};

/* ---------- 14 · El clavo, con números ---------- */
const RE = {
  tele: { caja: [0, 0, 988, 412], q: { y0: 232, L: 44, r: 20, re: 10, st: 27 }, Fe: [50, 114, 178, 242], O: [324, 386, 448, 510, 572, 634], cero: [22, 664], eq: [342, 34], se: 36, clavo: [974, 34, 270, 90], T: [[710, 124], [710, 244], [710, 356]], da: 46, s: 32 },
  cel: { caja: [0, 0, 560, 660], q: { y0: 226, L: 42, r: 18, re: 9, st: 24 }, Fe: [42, 96, 150, 204], O: [266, 318, 370, 422, 474, 526], cero: [22, 552], eq: [214, 34], se: 32, clavo: [556, 32, 130, 90], T: [[24, 416], [24, 508], [24, 600]], da: 42, s: 30 }
};
const reaccion = pasos(4, {
  caja: modo => elige(RE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(RE, modo), hora = reloj(modo, [1.6, 3.8, 12.4, 14.8]), alPaso = conPasos(svg, [.8, 8.6, 1.2, 1]); cero0(capa, o.cero, o.q.y0); di(capa, ...o.eq, '4Fe + 3O_{2} → 2Fe_{2}O_{3}', o.se); const oxida = clavoQueSeOxida(capa, ...o.clavo);
    const Q = reparto(capa, { ...o.q, tau: .36, salto: .34, v: 260, dan: o.Fe.map(x => ['Fe', x, 3, R]), reciben: o.O.map(x => ['O', x, -2, R]) }), cero_ = di(capa, ...o.T[0], 'sin combinar: 0', o.s, '', 'start'), A = renglones(capa, o.T[0], o.da, o.s, [[[['2'], ['Fe', R], [' + 3(−2) = 0']]], ['Fe = +3', `${N_} ${R}`]]), B = renglones(capa, o.T[1], o.da, o.s, [['Fe sube: se oxida'], ['O baja: se reduce']]), C = renglones(capa, o.T[2], o.da, o.s, [['4 × 3 = 6 × 2'], ['12 electrones', FINA]]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [a, b, c, d] = [0, 1, 2, 3].map(i => hora(e, i)), f = Q.fin(0); [...Q.D, ...Q.Q].forEach(q => { q.antes = a > .3 ? '0' : ''; }); Q.pone([b]); Q.D.forEach(q => tinte(q.t, Math.abs(q.h) < .02 ? 1 - va(b, 0, .2) : 1)); oxida(b - .8); cero_(Math.min(va(a, .2, .7), 1 - va(b, .2, .6))); A[0](va(b, f, f + .5)); A[1](va(b, f + .5, f + 1)); B.forEach((g, i) => g(va(c, .5 * i, .5 * i + .5))); C.forEach((g, i) => g(va(d, .4 * i, .4 * i + .5))); }, corre };
  }
});

/* ---------- 15 · La batería ---------- */
/* Por fuera, los electrones van de la placa de plomo, la terminal negra, a la de dióxido de plomo, la roja. Las dos acaban en sulfato de plomo, donde el plomo vale +2. */
const BA = {
  tele: { caja: [0, 0, 988, 412], b: [6, 192, 314], crv: [690, 146, 296], c1: [62, 808], c2: [24, 872], al: { x: 362, x1: 668, y0: 322, L: 52 }, X: [444, 590], r: 22, re: 10, st: 30, y: [371, 405], s: [29, 28], re2: 9 },
  cel: { caja: [0, 0, 560, 742], b: [8, 130, 268], crv: [306, 84, 246], c1: [62, 400], c2: [24, 470], al: { x: 120, x1: 520, y0: 636, L: 66 }, X: [226, 400], r: 27, re: 12, st: 34, y: [688, 729], s: [33, 30], re2: 9 }
};
const bateria = pasos(3, {
  caja: modo => elige(BA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(BA, modo), hora = reloj(modo, [1.8, 4.4, 9.4]), alPaso = conPasos(svg, [1, 3.4, 1]), [bx, by, bw] = o.b, bh = bw * .6433, [cx, cy, cw] = o.crv, ch = cw * .8368, px = f => bx + f * bw, { al, r, re } = o, c = (al.L - r) / 2;
    const [neg, pos] = [px(.9), px(.095)], c1 = [[neg, by + 4], [neg, o.c1[0]], [o.c1[1], o.c1[0]], [o.c1[1], cy + .42 * ch]], c2 = [[o.c2[1], cy + .42 * ch], [o.c2[1], o.c2[0]], [pos, o.c2[0]], [pos, by + 4]], cable = P => traza(capa, `M${P.map(q => q.map(r1).join(' ')).join('L')}`, 'ox-cable'); cable(c1); cable(c2); const PASO = 44, flujo = [c1, c2].map(P => { const f = ruta(P); return { f, E: Array.from({ length: Math.floor(f.largo / PASO) }, () => electron(capa, o.re2)) }; });
    img(capa, 'oxida-bateria', bx, by, bw, bh); di(capa, px(.29), by + bh * .665, 'PbO_{2}', .088 * bw, 'ox-claro'); di(capa, px(.735), by + bh * .665, 'Pb', .088 * bw, 'ox-claro'); const id = unico('faro'), gr = crea('radialGradient', { id }, capa); [[0, .95], [.25, .7], [1, 0]].forEach(([q, a]) => crea('stop', { offset: q, 'stop-color': '#ffe9a8', 'stop-opacity': a }, gr));
    img(capa, 'oxida-crv', cx, cy, cw, ch); const faros = [.158, .842].map(f => circulo(capa, r1(cx + f * cw), r1(cy + .452 * ch), r1(.17 * cw), 'ox-faro', { style: `fill:url(#${id})` }));
    // las columnas, en el orden de las placas: la de PbO₂ a la izquierda y la de Pb a la derecha
    alturas(capa, { ...al, de: 0, a: 4 }); const V = [0, 1].map(i => { const g0 = crea('g', {}, capa), H = Array.from({ length: 4 }, (_, k) => circulo(g0, o.X[i], r1(al.y0 - k * al.L - c), re, 'ox-hueco')), g = atomo(g0, 'Pb', r); return { g0, H, g, t: cifra(g, r + 8, .35 * o.st, o.st, 'ox-halo ' + R, 'start') }; });
    ['PbO_{2}', 'Pb'].forEach((q, i) => di(capa, o.X[i], o.y[0], q, o.s[0])); const T = ['se reduce', 'se oxida'].map((q, i) => di(capa, o.X[i], o.y[1], q, o.s[1], N_)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), w = hora(e, 2), prende = va(v, .5, 1.1), k2 = 2 * va(v, .8, 3); [4 - k2, k2].forEach((h, i) => { const q = V[i]; tinte(q.g0, va(u, .5 * i, .5 * i + .5)); lleva(q.g, o.X[i], al.y0 - h * al.L); escribe(q.t, signo(redondo(h))); q.H.forEach((b, k) => tinte(b, va(h - k, .5, 1))); });
      faros.forEach(f => tinte(f, prende)); flujo.forEach(({ f, E }) => E.forEach((g, k) => { const d = ((k * PASO + Math.max(0, v - .2) * 62) % (E.length * PASO)) / f.largo, [x, y] = f(d); tinte(g, v > 0 ? Math.min(va(v, .1, .5), entre(d, 0, .03), entre(1 - d, 0, .03)) : 0); lleva(g, x, y); })); T.forEach((f, i) => f(va(w, .5 * (1 - i), .5 * (1 - i) + .5)));
    }, corre };
  }
});

const PIEZAS = { clavo, globo, cero, pasan, jalan, reglas, chocan, azufre, carga, fosfato, mueve, reaccion, bateria };
arranca(PIEZAS); alImprimir(PIEZAS);
