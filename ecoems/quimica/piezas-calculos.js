/* piezas-calculos.js — los dibujos de «Cálculos estequiométricos» (Química, tema 3). El motor es assets/js/piezas.js; los pasos, pasos-piezas.js,
   y lo escrito, la báscula, la balanza y los átomos, taller-piezas.js.

   Una sola idea manda: arriba se cuenta y abajo se pesa. Arriba van los moles; abajo, los gramos. De una sustancia a otra sólo se cruza por arriba,
   con los coeficientes, como por un puente peatonal: se sube dividiendo, se cruza con la receta y se baja multiplicando. Lo terracota es la receta.
     molletes   2 quesos + 1 bolillo → 2 molletes: son menos piezas y la báscula no se mueve;
     receta     el O₂ se parte como el bolillo: lo mismo por pieza, por docena y por mol;
     masa       entran 3 mol y salen 2, pero son los mismos átomos: 36 g y 36 g;
     pide       los coeficientes bajan de la ecuación a la fracción;
     puente     de gramos de A a gramos de B: subir, cruzar y bajar;
     clavos     56 g de hierro, 1 mol, 0.5 mol, 80 g de óxido;
     medio      si dan moles ya se está arriba; si piden moles, no se baja;
     falta      4 quesos y 3 bolillos: se acaba primero el queso, aunque hay más;
     limitante  la misma cuenta con 4 mol de H₂ y 3 de O₂: cada O₂ queda entre dos H₂, como el bolillo entre sus quesos;
     globos     el mismo vinagre con 1, 2 y 6 cucharaditas de bicarbonato;
     tercero    el tercer globo, con números;
     cohete     un motor que lleva hidrógeno de sobra, a propósito;
     mezcla     para jugar: cuánto bicarbonato hace falta para que no sobre nada.
   Nada va a ojo: los tamaños salen de la masa, la densidad o el volumen de cada cosa. */
import { arranca, clamp, crea, escribe, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, linea, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { alImprimir, azar, boton, entre, pastilla, sigue, sinMovimiento, va } from './utiles-piezas.js?v=20261229-disuelve';
import { conPasos, corre, letra, pasos, reloj, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';
import { AGUA, CAE, H2, O2, RA, corte, elige, img, inclina, mece, suelta, taller } from './taller-piezas.js?v=20270101-calculos';

const { di, fraccion, flecha, bascula, molecula, pone, balanza } = taller('ce'), R = 'ce-r';   // R: lo terracota, la receta
// Cuánto mide de alto cada dibujo por cada punto de ancho.
const ALTO = { 'calc-bolillo': .4368, 'calc-mitad': .4368, 'calc-mollete': .4368, 'calc-queso': .5239, 'calc-bascula': .66, 'calc-oxido': .3625, 'mol-diez-clavos': .3419, 'calc-polvo': .3881, 'calc-cohete': 7.5682, 'acido-vinagre': 3.647, 'calc-crv': .8367, 'calc-microbus': 1.15, 'calc-taxi': .8367 };
const muestra = (p, n, x, piso, w) => img(p, n, x - w / 2, piso - w * ALTO[n], w, w * ALTO[n]);   // de lado, sobre su piso
const plano = (p, n, x, y, w) => img(p, n, x - w / 2, y - w * ALTO[n] / 2, w, w * ALTO[n]);       // desde arriba, por su centro
const AGUA_EQ = [['2', R], ['H_{2} + O_{2} → '], ['2', R], ['H_{2}O']], OXIDO_EQ = [['4', R], ['Fe + '], ['3', R], ['O_{2} → '], ['2', R], ['Fe_{2}O_{3}']];
const CM = { diez: 8.5, oxido: 8.67 };   // diez clavos, en centímetros; oxidados por completo abultan un tercio más

/* ---------- La receta, que baja de la ecuación ---------- */
// «× 3/4»: los dos números salen de la ecuación por abajo, van a su columna y caen en su lugar, primero el de abajo; la raya y el «×» llegan después, para no atravesarse. eq: lo que regresó di; quien: qué partes de ella son; se: su tamaño. k: segundos desde
// que empieza. [x, y]: el centro de la raya.
function razon(p, x, y, s, eq, quien, se) {
  const por = di(p, x - .92 * s, y + .35 * s, '×', s), raya = linea(p, r1(x - .44 * s), y, r1(x + .44 * s), y, 'ce-raya');
  const partes = [...eq.t.children], N = quien.map(q => di(p, 0, 0, typeof q === 'string' ? q : partes[q].textContent, s, R)), a = [[x, y - .3 * s], [x, y + .98 * s]]; let de;
  const mide = () => { try { if (document.fonts.status !== 'loaded') return null; return quien.map((q, m) => { if (typeof q === 'string') return null; let n = 0; for (let j = 0; j < q; j++) n += partes[j].textContent.length; const A = eq.t.getStartPositionOfChar(n), B = eq.t.getEndPositionOfChar(n); return [(A.x + B.x) / 2, A.y]; }); } catch { return null; } };   // la letra llega después que el dibujo
  return k => {
    tinte(raya, va(k, 1.2, 1.45)); por(va(k, 1.75, 2.1)); if (k > 0) de = de || mide();
    N.forEach((n, m) => { const z = entre(k, .1 + .6 * (1 - m), 1.2 + .6 * (1 - m)), [x1, y1] = a[m], [x0, y0] = (de && de[m]) || a[m], sale = de && de[m], pasillo = Math.min(y1, y0 + 1.12 * se); n(k <= 0 ? 0 : sale ? 1 : va(k, .9, 1.35)); pon(n.t, { transform: `translate(${r1(mezcla(x0, x1, va(z, .18, .88)))} ${r1(mezcla(mezcla(y0, pasillo, va(z, 0, .4)), y1, va(z, .62, 1)))}) scale(${mezcla(se / s, 1, z).toFixed(3)})` }); });
  };
}
// Un bolillo visto desde arriba que se abre como un libro: la tapa gira sobre su orilla de abajo y queda con el migajón hacia arriba. k: de 0 a 1; d: a cuánto quedan
// las dos mitades del centro.
function bolillo(p, x, y, w, d) {
  const h = w * ALTO['calc-bolillo'], B = crea('g', {}, p), T = crea('g', {}, p); plano(B, 'calc-mitad', 0, 0, w); const cara = plano(T, 'calc-bolillo', 0, 0, w), miga = plano(T, 'calc-mitad', 0, 0, w);
  return Object.assign(k => { const c = Math.cos(Math.PI * k), yb = y - d * k; lleva(B, x, yb); ver(B, k > 0); pon(T, { transform: `translate(${r2(x)} ${r2(yb + h / 2 * (1 - c) + (2 * d - h) * k)}) scale(1 ${Math.max(.004, Math.abs(c)).toFixed(4)})` }); ver(cara, c >= 0); ver(miga, c < 0); }, { g: [B, T] });
}
const queso = (p, w) => { const g = crea('g', {}, p); plano(g, 'calc-queso', 0, 0, w); return g; };
const QW = 10.5 / 15;   // la rebanada, de 10.5 × 5.5 cm; el bolillo mide 15

/* ---------- 2 · La receta de los molletes ---------- */
/* Un bolillo de 60 g y dos rebanadas de 20, en una báscula de 30 cm. */
const MO = {
  tele: { caja: [0, 0, 988, 412], b: [4, 12, 588], dice: [[796, 76], [796, 130]], s: 38, X: [690, 908], Y: [246, 330], st: [36, 46] },
  cel: { caja: [0, 0, 560, 670], b: [20, 118, 520], dice: [[280, 42], [280, 92]], s: 36, X: [150, 410], Y: [530, 606], st: [36, 42] }
};
const molletes = pasos(2, {
  caja: modo => elige(MO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MO, modo), hora = reloj(modo, [1.8, 6]), alPaso = conPasos(svg, [3.6, 1]), [bx, by, W] = o.b, H = W * ALTO['calc-bascula'], w = W / 2, f = [.22, .587].map(q => by + q * H), ym = (f[0] + f[1]) / 2, xb = bx + .3 * W, xq = bx + .79 * W;
    img(capa, 'calc-bascula', bx, by, W, H); const n = letra(capa, bx + W / 2, r1(by + .889 * H + .024 * W), '100 g', 'ce-cifra'); n.style.fontSize = `${r1(.068 * W)}px`;
    const B = bolillo(capa, xb, ym, w, (f[1] - f[0]) / 2), Q = f.map(y => ({ g: queso(capa, w * QW), y })); di(capa, ...o.dice[0], [['2', R], [' quesos + '], ['1', R], [' bolillo']], o.s); const salen = di(capa, ...o.dice[1], [['→ '], ['2', R], [' molletes']], o.s);
    const [xa, xc] = o.X, T = o.Y.map((y, i) => [di(capa, xa, y, ['3 piezas', '100 g'][i], o.st[i]), flecha(capa, [xa + 84, y - .33 * o.st[i]], [xc - 84, y - .33 * o.st[i]]), di(capa, xc, y, ['2 piezas', '100 g'][i], o.st[i])]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); B(va(u, .1, 1.4)); Q.forEach((q, j) => { const k = va(u, 1.6 + .4 * j, 2.6 + .4 * j); lleva(q.g, mezcla(xq, xb, k), q.y); }); salen(va(u, 3, 3.5)); T[0][1](u - 3); T[0][2](va(u, 3.2, 3.7)); T[1][0](va(v, 0, .5)); T[1][1](v - .1); T[1][2](va(v, .5, 1)); }, corre };
  }
});

/* ---------- 3 · El agua también tiene receta ---------- */
/* Los átomos de la izquierda se quedan marcados y sus copias pasan a la derecha: el O₂ se parte y cada oxígeno se junta con un H₂. */
const RE = {
  tele: { caja: [0, 0, 988, 412], X: [176, 494, 812], yc: 34, cm: 5.8, eq: [124, 50], m: 198, k: 36, dh: 44, da: 60, bajo: 46, Y: [298, 346, 394], s: 33 },
  cel: { caja: [0, 0, 560, 372], X: [92, 280, 464], yc: 24, cm: 3.7, eq: [88, 36], m: 148, k: 25, dh: 31, da: 42, bajo: 32, Y: [232, 286, 340], s: 25 }
};
const receta = pasos(3, {
  caja: modo => elige(RE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(RE, modo), hora = reloj(modo, [1.8, 5.6, 8]), alPaso = conPasos(svg, [3, 1, 1]), { X: [xh, xo, xa], k, m, cm } = o, w = 15 * cm, s = o.eq[1];
    [-1, 1].forEach(i => { plano(capa, 'calc-queso', xh + i * .38 * w, o.yc, w * QW); plano(capa, 'calc-mollete', xa + i * .53 * w, o.yc, w); }); plano(capa, 'calc-bolillo', xo, o.yc, w);
    [[xh, [['2', R], ['H_{2}']]], [(xh + xo) / 2, '+'], [xo, 'O_{2}'], [(xo + xa) / 2, '→'], [xa, [['2', R], ['H_{2}O']]]].forEach(([x, L]) => di(capa, x, o.eq[0], L, s));
    const sombra = crea('g', {}, capa); [-1, 1].forEach(i => { const g = molecula(sombra, H2, k); lleva(g, xh + i * o.dh, m); }); lleva(molecula(sombra, O2, k), xo, m);
    // cada átomo: de dónde sale, a dónde llega y a qué hora. Los oxígenos van por su altura y los hidrógenos, por debajo: ninguno pasa encima de otro
    const ya = m - 8, V = [-1, 1].flatMap(i => [...[-1, 1].map(j => ({ q: 'H', a: [xh + i * o.dh + j * .37 * k, m], b: [xa + i * o.da + j * .759 * k, ya + .588 * k], t: i > 0 ? .5 : 1, baja: o.bajo })), { q: 'O', a: [xo + i * .605 * k, m], b: [xa + i * o.da, ya], t: i > 0 ? .05 : .2, baja: 0 }]); V.forEach(v => { v.g = pone(capa, v.q, RA[v.q] * k, ...v.a); });
    const F = [['moléculas', 'molécula'], ['docenas', 'docena'], ['mol', 'mol']].map(([a, b], i) => [[xh, '2', a], [xo, '1', b], [xa, '2', a]].map(([x, n, t]) => di(capa, x, o.Y[i], [[n, R], [` ${t}`]], o.s))); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const H = [0, 1, 2].map(i => hora(e, i)), u = H[0]; tinte(sombra, u > 0 ? .3 : 1);
      V.forEach(v => { ver(v.g, u > 0); const z = entre(u, v.t, v.t + 1.6), q = z * z * (3 - 2 * z), x = mezcla(v.a[0], v.b[0], v.baja ? clamp((q - .12) / .78, 0, 1) : q), y = v.baja ? q < .18 ? mezcla(v.a[1], m + v.baja, va(q, 0, .18)) : mezcla(m + v.baja, v.b[1], va(q, .87, 1)) : mezcla(v.a[1], v.b[1], q); lleva(v.g, x, y); });
      F[0].forEach((f, i) => f(i < 2 ? 1 : va(u, 2.5, 3))); [1, 2].forEach(j => F[j].forEach((f, i) => f(va(H[j], .25 * i, .25 * i + .45))));
    }, corre };
  }
});

/* ---------- 4 · Entran 3 mol y salen 2 ---------- */
const MA = {
  tele: { caja: [0, 0, 988, 412], x: 494, y: 66, m: { w: 132, a: 262, c: 134, h: 340 }, k: 35, T: [[214, 346], [774, 346]], G: [[214, 398], [774, 398]], s: [38, 32] },
  cel: { caja: [0, 0, 560, 560], x: 280, y: 26, m: { w: 116, a: 142, c: 148, h: 330 }, k: 31, T: [[134, 418], [426, 418]], G: [[134, 470], [426, 470]], dos: 44, s: [32, 29] }
};
const masa = pasos(2, {
  caja: modo => elige(MA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MA, modo), hora = reloj(modo, [2, 6.4]), alPaso = conPasos(svg, [4, 1.2]), { k } = o, B = balanza(capa, o.x, o.y, o.m), rh = .5 * k, ro = .68 * k, hw = .74 * k + 2 * rh, ow = 1.21 * k + 2 * ro, todo = 2 * hw + ow + 8;
    [-todo / 2 + hw / 2, -todo / 2 + 1.5 * hw + 4].forEach(x => lleva(molecula(B.sobre[0], H2, k), x, -rh)); lleva(molecula(B.sobre[0], O2, k), todo / 2 - ow / 2, -ro);
    const A = [-1, 1].map(i => { const g = crea('g', {}, B.sobre[1]); lleva(molecula(g, AGUA, k), i * (.759 * k + rh + 3), -1.088 * k); return g; });
    di(capa, ...o.T[0], 'entran 3 mol', o.s[0]); di(capa, ...o.T[1], 'salen 2 mol', o.s[0]); const G = [[[['2', R], [' × 2 g + 32 g']], '= 36 g'], [[['2', R], [' × 18 g']], '= 36 g']].map(([a, b], i) => o.dos ? [di(capa, ...o.G[i], a, o.s[1]), di(capa, o.G[i][0], o.G[i][1] + o.dos, b, o.s[1])] : [di(capa, ...o.G[i], [...a, [` ${b}`]], o.s[1])]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), d = [36, 18, 0].map(inclina), T = [.2, 1.1]; B.pone(d[0] + (d[1] - d[0]) * mece(u - T[0] - CAE) + (d[2] - d[1]) * mece(u - T[1] - CAE)); A.forEach((g, i) => suelta(g, u - T[i], 54)); G.forEach((L, i) => L.forEach((f, j) => f(va(v, .5 * i + .25 * j, .5 * i + .25 * j + .5))));
    }, corre };
  }
});

/* ---------- 5 · ¿Cuánto pide la receta? ---------- */
/* Primero con molletes y luego con hierro: ochenta clavos son 8 mol. */
const PI = {
  tele: { caja: [0, 0, 988, 412], eq: [[520, 36], [520, 242]], se: 33, y: [114, 328], s: 40, x: [486, 486], panes: [[88], [40, 92, 144], 108], quesos: [[830, 916], [66, 112, 158], 77], clavos: [[52, 148], [268, 306, 344, 382], 90], o2: [[836, 930], [276, 328, 380], 28] },
  cel: { caja: [0, 0, 560, 612], eq: [[280, 30], [280, 366]], se: 29, y: [112, 450], s: 36, x: [272, 272], panes: [[150, 280, 410], [197], 118], quesos: [[65, 151, 237, 323, 409, 495], [259], 76], clavos: [[53, 118, 183, 248, 313, 378, 443, 508], [520], 62], o2: [[65, 151, 237, 323, 409, 495], [572], 27] }
};
const pide = pasos(3, {
  caja: modo => elige(PI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PI, modo), hora = reloj(modo, [1.6, 5, 7.6]), alPaso = conPasos(svg, [2.9, 2.2, 1]), { s, se } = o;
    const E1 = di(capa, ...o.eq[0], [['2', R], [' quesos + '], ['1', R], [' bolillo → '], ['2', R], [' molletes']], se), llena = (g, [X, Y, w], hace) => Y.forEach(y => X.forEach(x => hace(g, x, y, w))), pinta_ = n => (g, x, y, w) => plano(g, n, x, y, w); llena(capa, o.panes, pinta_('calc-bolillo'));
    di(capa, o.x[0] - 1.47 * s, o.y[0] + .35 * s, '3 bolillos', s, '', 'end'); const r1_ = razon(capa, o.x[0], o.y[0], s, E1, [0, 2], se), b1 = di(capa, o.x[0] + .72 * s, o.y[0] + .35 * s, '= 6 quesos', s, '', 'start'), Q = crea('g', {}, capa); llena(Q, o.quesos, pinta_('calc-queso'));
    const E2 = di(capa, ...o.eq[1], OXIDO_EQ, se + 2); llena(capa, o.clavos, pinta_('mol-diez-clavos'));
    di(capa, o.x[1] - 1.47 * s, o.y[1] + .35 * s, '8 mol de Fe', s, '', 'end'); const r2_ = razon(capa, o.x[1], o.y[1], s, E2, [2, 0], se + 2), b2 = di(capa, o.x[1] + .72 * s, o.y[1] + .35 * s, '= 6 mol de O_{2}', s, '', 'start'), O = crea('g', {}, capa); llena(O, o.o2, (g, x, y, k) => lleva(molecula(g, O2, k), x, y)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, z] = [0, 1, 2].map(i => hora(e, i)); r1_(u); b1(va(u, 2, 2.5)); tinte(Q, va(u, 2.3, 2.8)); r2_(v); b2(va(z, 0, .5)); tinte(O, va(z, .3, .8)); }, corre };
  }
});

/* ---------- 6 · El puente ---------- */
/* A 29 puntos por metro: el paso va a 6 m del piso, los escalones son de 18 cm, el barandal de 1.10 m y los coches miden lo suyo. */
function peatonal(p, { x0, x1, y, piso, largo, px }) {
  const g = crea('g', {}, p), al = piso - y, n = Math.round(al / (.18 * px)), a = largo / n, h = al / n, B = 1.1 * px; recta(g, x0 + .5 * px, y, .3 * px, al, 'ce-poste'); recta(g, x1 - .8 * px, y, .3 * px, al, 'ce-poste');
  [[x0, -1], [x1, 1]].forEach(([x, s]) => { traza(g, `M${x} ${r1(y + .1 * px)}L${r1(x + s * largo)} ${piso}h${r1(-s * .5 * px)}L${x} ${r1(y + .46 * px)}z`, 'ce-zanca'); let d = `M${x} ${y}`; for (let i = 0; i < n; i++) d += `h${r2(s * a)}v${r2(h)}`; traza(g, d, 'ce-escalon'); let b = `M${x} ${r1(y - B)}L${r1(x + s * largo)} ${r1(piso - B)}`; for (let i = 0; i <= n; i += 3) b += `M${r1(x + s * i * a)} ${r1(y + i * h)}v${r1(-B)}`; traza(g, b, 'ce-barandal'); });
  recta(g, x0, y, x1 - x0, .42 * px, 'ce-paso'); let b = `M${x0} ${r1(y - B)}H${x1}M${x0} ${r1(y - B / 2)}H${x1}`; const m = Math.round((x1 - x0) / (.9 * px)); for (let i = 0; i <= m; i++) b += `M${r1(x0 + (x1 - x0) * i / m)} ${y}v${r1(-B)}`; traza(g, b, 'ce-barandal'); return g;
}
const PU = {
  tele: { caja: [0, 0, 988, 412], p: { x0: 294, x1: 694, y: 202, piso: 378, largo: 240, px: 29 }, calle: [326, 662], coches: [['calc-microbus', 368, 2.5], ['calc-crv', 452, 2.1], ['calc-taxi', 620, 1.95]], g: [[50, 286], [938, 286]], m: [[268, 148], [720, 148]], op: [[108, 220], [880, 220]], f: [494, 88, 28, 226], s: [36, 28] },
  cel: { caja: [0, 0, 560, 500], p: { x0: 176, x1: 384, y: 282, piso: 404, largo: 142, px: 20 }, calle: [196, 364], coches: [['calc-microbus', 226, 2.5], ['calc-crv', 284, 2.1], ['calc-taxi', 336, 1.95]], g: [[62, 448], [498, 448]], m: [[110, 186], [450, 186]], op: [[88, 236], [472, 236]], f: [280, 84, 27, 218], s: [33, 25] }
};
const puente = pasos(3, {
  caja: modo => elige(PU, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PU, modo), hora = reloj(modo, [1.6, 3.8, 6]), alPaso = conPasos(svg, [1.4, 1.6, 1.4]), { x0, x1, y, piso, largo, px } = o.p, [c0, c1] = o.calle, B = 1.1 * px;
    recta(capa, 0, piso, c0, 8, 'ce-banqueta'); recta(capa, c1, piso, o.caja[2] - c1, 8, 'ce-banqueta'); recta(capa, c0, piso + 4, c1 - c0, 8, 'ce-asfalto'); o.coches.forEach(([n, x, m]) => muestra(capa, n, x, piso + 5, m * px)); peatonal(capa, o.p);
    const q = B * .55, al = (x, yy) => [x, yy - q], v = [[x0 - largo + 6, piso - 4], [x0 - 2, y], [x1 + 2, y], [x1 + largo - 6, piso - 4]];
    const sube = flecha(capa, al(...v[0]), al(...v[1]), null, 0, [0, 0], 'middle', 'ce-gruesa'), cruza = flecha(capa, al(x0 + 12, y), al(x1 - 4, y), null, 0, [0, 0], 'middle', 'ce-gruesa ce-gruesa--r'), baja_ = flecha(capa, al(...v[2]), al(...v[3]), null, 0, [0, 0], 'middle', 'ce-gruesa');
    const [s, t] = o.s; di(capa, ...o.g[0], 'g de A', s); di(capa, ...o.g[1], 'g de B', s); const T = [di(capa, ...o.op[0], '÷ masa molar', t, 'ce-fina'), di(capa, ...o.m[0], 'mol de A', s), di(capa, ...o.m[1], 'mol de B', s), di(capa, ...o.op[1], '× masa molar', t, 'ce-fina')], [fx, fy, fs, fw] = o.f, F = crea('g', {}, capa); fraccion(F, fx, fy, 'coeficiente de B', 'coeficiente de A', fs, fw, R); di(F, fx - fw / 2 - .62 * fs, fy + .35 * fs, '×', fs + 4); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [a, b, c] = [0, 1, 2].map(i => hora(e, i)); sube(a); T[0](va(a, .2, .7)); T[1](va(a, .8, 1.3)); cruza(b); tinte(F, va(b, .2, .7)); T[2](va(b, .8, 1.3)); baja_(c); T[3](va(c, .2, .7)); }, corre };
  }
});

/* ---------- 7 · Diez clavos ---------- */
/* 56 g de hierro son 1 mol; la receta da 2 de óxido por cada 4 de hierro: 0.5 mol, 80 g. Los 24 g de más son oxígeno del aire. */
const CV = {
  tele: { caja: [0, 0, 988, 412], X: [150, 838], W: 290, plato: 322, eq: [494, 38], se: 36, mol: 166, s: 37, y: [262, 186], lado: [[16, 9, 'start'], [-16, 9, 'end']], cruza: [[268, 153], [680, 153]], r: [490, 97, 36], mas: [[494, 288], [494, 334]], sm: [38, 30] },
  cel: { caja: [0, 0, 560, 790], X: [136, 424], W: 256, plato: 540, eq: [280, 38], se: 34, mol: 244, s: 31, y: [470, 268], lado: [[12, -14, 'start'], [-12, 44, 'end']], cruza: [[232, 234], [288, 234]], r: [272, 142, 34], mas: [[280, 692], [280, 742]], sm: [34, 30] }
};
const clavos = pasos(4, {
  caja: modo => elige(CV, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CV, modo), hora = reloj(modo, [1.8, 4.2, 7, 10]), alPaso = conPasos(svg, [1.5, 2.6, 1.8, 1]), [xa, xb] = o.X, cm = o.W / 17, [y0, y1] = o.y, { s } = o, E = di(capa, ...o.eq, OXIDO_EQ, o.se);
    bascula(capa, xa, o.plato, o.W)('56 g'); muestra(capa, 'mol-diez-clavos', xa, o.plato + 2, CM.diez * cm); const marca = bascula(capa, xb, o.plato, o.W), ox = crea('g', {}, capa); muestra(ox, 'calc-oxido', xb, o.plato + 3, CM.oxido * cm);
    const a = di(capa, xa, o.mol, '1 mol de Fe', s), b = di(capa, xb, o.mol, '0.5 mol de Fe_{2}O_{3}', s), [l0, l1] = o.lado, sube = flecha(capa, [xa, y0], [xa, y1], '÷ 56 g/mol', .84 * s, l0.slice(0, 2), l0[2]), cruza = flecha(capa, ...o.cruza, null, 0, [0, 0], 'middle', 'ce-flecha--r'), r = razon(capa, ...o.r, E, [4, 0], o.se), baja_ = flecha(capa, [xb, y1], [xb, y0], '× 160 g/mol', .84 * s, l1.slice(0, 2), l1[2]);
    const M = [di(capa, ...o.mas[0], '80 g − 56 g = 24 g', o.sm[0]), di(capa, ...o.mas[1], 'de oxígeno del aire', o.sm[1], 'ce-fina')]; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w, z] = [0, 1, 2, 3].map(i => hora(e, i)); sube(u); a(va(u, .9, 1.4)); r(v); cruza(v - 1.1); b(va(v, 2, 2.5)); baja_(w); tinte(ox, va(w, .9, 1.5)); marca(w > 1.4 ? '80 g' : '? g'); M[0](va(z, 0, .5)); M[1](va(z, .4, .9)); }, corre };
  }
});

/* ---------- 8 · Medio puente ---------- */
/* 168 g de clavos son 3 mol y piden 2.25 de O₂: no se baja. 2 mol de hierro dan 1 de óxido, 160 g: no se sube. */
const ME = {
  tele: { caja: [0, 0, 988, 412], eq: [494, 36], se: 34, W: 224, plato: 340, s: 39, de: 34, parte: [496, 84, 496, 396], A: { xa: 114, xb: 392, mol: 178, y: [262, 222], cruza: [[178, 164], [314, 164]], r: [256, 108, 32] }, B: { xa: 606, xb: 870, mol: 178, y: [222, 284], cruza: [[668, 164], [786, 164]], r: [738, 108, 32] }, lado: [[14, 9, 'start'], [-14, 9, 'end']] },
  cel: { caja: [0, 0, 560, 922], eq: [280, 36], eq2: [280, 534], se: 34, W: 230, plato: 388, s: 38, de: 34, parte: [30, 484, 530, 484], A: { xa: 128, xb: 436, mol: 184, y: [306, 234], cruza: [[196, 170], [352, 170]], r: [276, 112, 33] }, B: { xa: 124, xb: 428, mol: 682, y: [728, 798], cruza: [[192, 668], [342, 668]], r: [270, 610, 33], plato: 852 }, lado: [[14, 9, 'start'], [-14, 9, 'end']] }
};
const pila = (p, n, x, piso, w, N) => [[-.5, 0], [.5, 0], [0, 1]].slice(0, N).forEach(([i, j]) => muestra(p, n, x + i * w, piso - j * w * ALTO[n] * .76, w * .97));
const medio = pasos(2, {
  caja: modo => elige(ME, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(ME, modo), hora = reloj(modo, [1.8, 6.6]), alPaso = conPasos(svg, [4, 4]), { A, B, s, W } = o, cm = W / 17, E = di(capa, ...o.eq, OXIDO_EQ, o.se), E2 = o.eq2 ? di(capa, ...o.eq2, OXIDO_EQ, o.se) : E, [l0, l1] = o.lado, platoB = B.plato || o.plato, t = .76 * s; linea(capa, ...o.parte, 'ce-parte');
    bascula(capa, A.xa, o.plato, W)('168 g'); pila(capa, 'mol-diez-clavos', A.xa, o.plato + 2, CM.diez * cm, 3); const marca = bascula(capa, B.xb, platoB, W), ox = crea('g', {}, capa); pila(ox, 'calc-oxido', B.xb, platoB + 3, CM.oxido * cm, 2);
    const nom = (x, y, n, de) => { const f = [di(capa, x, y, n, s), di(capa, x, y + o.de, de, t, 'ce-fina')]; return k => f.forEach(q => q(k)); }, yA = A.mol - o.de, yB = B.mol - o.de, tres = nom(A.xa, yA, '3 mol', 'de Fe'), duda = di(capa, A.xb, yA, '? mol', s), sale = di(capa, A.xb, yA, '2.25 mol', s); di(capa, A.xb, A.mol, 'de O_{2}', t, 'ce-fina'); nom(B.xa, yB, '2 mol', 'de Fe'); const uno = nom(B.xb, yB, '1 mol', 'de Fe_{2}O_{3}');
    const sube = flecha(capa, [A.xa, A.y[0]], [A.xa, A.y[1]], '÷ 56 g/mol', t, l0.slice(0, 2), l0[2]), c1 = flecha(capa, ...A.cruza, null, 0, [0, 0], 'middle', 'ce-flecha--r'), r1_ = razon(capa, ...A.r, E, [2, 0], o.se), c2 = flecha(capa, ...B.cruza, null, 0, [0, 0], 'middle', 'ce-flecha--r'), r2_ = razon(capa, ...B.r, E2, [4, 0], o.se), baja_ = flecha(capa, [B.xb, B.y[0]], [B.xb, B.y[1]], '× 160 g/mol', t, l1.slice(0, 2), l1[2]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); sube(u); tres(va(u, .7, 1.2)); r1_(u - 1.2); c1(u - 2.3); duda(1 - va(u, 3.2, 3.4)); sale(va(u, 3.3, 3.8)); r2_(v); c2(v - 1.1); uno(va(v, 2, 2.5)); baja_(v - 2.4); tinte(ox, va(v, 3.1, 3.7)); marca(v > 3.6 ? '160 g' : '? g'); }, corre };
  }
});

/* ---------- 10 · ¿Qué se acaba primero? ---------- */
/* Tres bolillos y cuatro quesos, vistos desde arriba. Cada bolillo pide dos. */
const FA = {
  tele: { caja: [0, 0, 988, 412], X: [172, 494, 816], w: 250, y: 124, d: 60, q: [[206, 398, 590, 782], 314], fin: [[333, 312], [816, 312]], s: [36, 31, 44] },
  cel: { caja: [0, 0, 560, 332], X: [96, 280, 464], w: 168, y: 92, d: 42, q: [[82, 214, 346, 478], 232], fin: [[188, 232], [464, 232]], s: [30, 26, 38], tres: true }
};
const falta = pasos(2, {
  caja: modo => elige(FA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(FA, modo), hora = reloj(modo, [2.4, 8]), alPaso = conPasos(svg, [5.6, 1]), w = o.w, [qx, qy] = o.q, B = o.X.map(x => bolillo(capa, x, o.y, w, o.d)), M = [0, 1].flatMap(c => [-1, 1].map(j => { const g = crea('g', {}, capa); plano(g, 'calc-mollete', o.X[c], o.y + j * o.d, w); return g; }));
    const Q = [0, 1, 2, 3].map(i => ({ g: queso(capa, w * QW), de: [qx[i], qy], a: [o.X[i >> 1], o.y + (i % 2 ? 1 : -1) * o.d], t: 1.5 + .45 * (i % 2) + 1.9 * (i >> 1) })); M.forEach(g => capa.append(g));
    const [s, t, da] = o.s, N = [['limitante:', 'el queso', 'se acabó primero'], ['en exceso:', 'el bolillo', 'sobra 1']].map(([a, b, d], i) => (o.tres ? [a, b, d] : [`${a} ${b}`, d]).map((q, j, L) => di(capa, o.fin[i][0], o.fin[i][1] + j * da, q, j < L.length - 1 ? s : t, j < L.length - 1 ? '' : 'ce-fina'))); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); B.forEach((b, i) => b(i < 2 ? va(u, .1 + 1.9 * i, 1.4 + 1.9 * i) : 0)); Q.forEach((q, i) => { const k = va(u, q.t, q.t + 1); lleva(q.g, mezcla(q.de[0], q.a[0], k), mezcla(q.de[1], q.a[1], k)); const h = va(u, 4.7, 5.5); tinte(q.g, 1 - va(h, .6, 1)); tinte(M[i], h); }); N.forEach((L, i) => L.forEach((f, j) => f(va(v, .5 * i + .25 * j, .5 * i + .25 * j + .5)))); }, corre };
  }
});

/* ---------- Una receta de agua ---------- */
/* Un O₂ entre dos H₂, como el bolillo entre sus dos quesos. El O₂ se parte y cada oxígeno se queda con los dos hidrógenos que tiene enfrente: ninguno pasa encima
   de otro. x, y: su centro; k: un ångström; lejos: a cuánto está cada H₂. La función que regresa: z, de 0 a 1; de: cuánto les falta a los H₂ para llegar. */
function junta(p, x, y, k, { o = true, h = true, lejos = 2.7 } = {}) {
  const A = [...(h ? [-1, 1].flatMap(s => [-1, 1].map(j => ({ q: 'H', s, a: [j * .37, s * lejos], b: [j * .759, s * 1.468] }))) : []), ...(o ? [-1, 1].map(s => ({ q: 'O', s, a: [0, s * .605], b: [0, s * .88] })) : [])]; A.forEach(v => { v.g = pone(p, v.q, RA[v.q] * k, x, y); });
  return (z, de = {}) => A.forEach(v => { const d = (v.q === 'H' && de[v.s]) || [0, 0]; lleva(v.g, x + d[0] + k * mezcla(v.a[0], v.b[0], z), y + d[1] + k * mezcla(v.a[1], v.b[1], z)); });
}

/* ---------- 11 · La misma cuenta, en moles ---------- */
/* Cada molécula dibujada es 1 mol. Los cuatro H₂ se reparten: uno arriba y otro abajo de cada O₂. */
const LI = {
  tele: { caja: [0, 0, 988, 412], eq: [30, 46], se: 36, C: [550, 14, 434, 384], X: [622, 767, 912], yc: 192, k: 37, fila: [[598, 710, 824, 936], 60], t: [[30, 148], [30, 238], [30, 324]], r: [277, 134, 37], s: 36, hay: [[694, 372], [912, 372]], sh: 31 },
  cel: { caja: [0, 0, 560, 760], eq: [30, 40], se: 33, C: [24, 346, 512, 398], X: [110, 280, 450], yc: 534, k: 38, fila: [[84, 214, 346, 476], 396], t: [[30, 138], [30, 226], [30, 300]], r: [262, 124, 35], s: 33, hay: [[195, 718], [450, 718]], sh: 31 }
};
const limitante = pasos(3, {
  caja: modo => elige(LI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(LI, modo), hora = reloj(modo, [2, 5.2, 9.6]), alPaso = conPasos(svg, [2.6, 3.6, 1.2]), { k, s, X, yc } = o, [fx, fy] = o.fila, E = di(capa, ...o.eq, AGUA_EQ, o.se, '', 'start'); recta(capa, ...o.C, 'ce-caja', { rx: 18 });
    const C = X.map((x, c) => junta(capa, x, yc, k, { h: c < 2 })), L = 2.7 * k, falta_ = (c, u) => { const g = (X[c] + X[c + 1]) / 2, a = va(u, .1, .7), b = va(u, .55, .95), d = va(u, .85, 1.55), f = va(u, 1.45, 1.95); return { [-1]: [(1 - a) * (fx[2 * c] - X[c]), (1 - a) * (fy - yc + L)], 1: [mezcla(mezcla(fx[2 * c + 1], g, b), X[c], f) - X[c], (1 - d) * (fy - yc - L)] }; };
    const [[x1, y1], [x2, y2], [x3, y3]] = o.t; di(capa, x1, y1, '4 mol de H_{2}', s, '', 'start'); const r = razon(capa, ...o.r, E, ['1', 0], o.se), pideT = di(capa, o.r[0] + .7 * o.r[2], y1, '= 2 mol de O_{2}', s, '', 'start'), hay = di(capa, x2, y2, 'hay 3 mol: sobra 1', s, '', 'start'), lim = di(capa, x3, y3, 'limitante: H_{2}', s, '', 'start'), salen = [di(capa, ...o.hay[0], '4 mol de H_{2}O', o.sh), di(capa, ...o.hay[1], 'sobra 1', o.sh, 'ce-fina')]; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w] = [0, 1, 2].map(i => hora(e, i)); r(u); pideT(va(u, 2.1, 2.6)); hay(va(v, 0, .5)); C.forEach((f, c) => f(c < 2 ? va(v, 2.1, 3.3) : 0, c < 2 ? falta_(c, v) : {})); lim(va(w, 0, .5)); salen.forEach((f, i) => f(va(w, .4 + .2 * i, .9 + .2 * i))); }, corre };
  }
});

/* ---------- El globo y la botella ---------- */
/* La botella mide 21.5 cm y su boca, 2.9. El globo se infla con el volumen del CO₂ (24.47 L por mol, a 25 °C y al nivel del mar; en la Ciudad de México sería una tercera parte más: por eso no se escriben los litros): casi vacío es un costalito de 4 por 12 cm y al
   llenarse se hace redondo. V = .85 · π/6 · ancho² · alto, por su forma de pera. Su cuello no se estira: siempre mide lo que la boca de la botella. */
const BO = { alto: 21.5, ancho: 6.6, piso: 20.95, dentro: 6.42, cuello: 2.8 }, L_MOL = 24.47;
const altoDe = w => w < 13.3 ? mezcla(12, 15.6, (clamp(w - 4.1, 0, 9.2) / 9.2) ** 1.5) : 1.173 * w, TABLA = Array.from({ length: 90 }, (_, i) => { const w = 4.1 + i * .25; return [.85 * Math.PI / 6 * w * w * altoDe(w) / 1000, w]; }), anchoDe = V => sigue(TABLA, Math.max(V, TABLA[0][0]));
const CINTURA = [[75, 611], [88, 600], [136, 580], [191, 560], [326, 500], [465, 400]];   // del globo inflado: a qué renglón del dibujo mide cada ancho
function globo(p) {   // [0, 0]: la boca de la botella; en centímetros, hacia arriba es negativo
  const g = crea('g', {}, p), flaco = crea('g', {}, g), q = BO.cuello / 113; corte(flaco, 'calc-globo-flaco', [0, 0, 180, 496], 180, 585, -88.5 * q, -496 * q, 180 * q, 496 * q);
  const lleno = crea('svg', { preserveAspectRatio: 'none' }, g); img(lleno, 'calc-globo', 0, 0, 520, 666); const z = BO.cuello / 73; corte(g, 'calc-globo', [205, 608, 110, 58], 520, 666, (205 - 259.5) * z, -.5, 110 * z, 58 * z);
  return (V, giro) => {   // V: litros; giro: grados que cuelga hacia un lado
    const w = anchoDe(V), h = altoDe(w), sx = w / 520, sy = h / 611, yc = sigue(CINTURA, BO.cuello / sx), k = va(V, .02, .2); pon(flaco, { transform: `translate(0 ${r2(.95 * giro / 140 - .45)}) rotate(${r1(giro)})` }); tinte(flaco, 1 - va(k, .5, 1)); tinte(lleno, va(k, 0, .5));
    pon(lleno, { viewBox: `0 0 520 ${r2(yc)}`, x: (-259.5 * sx).toFixed(3), y: (-.45 - yc * sy).toFixed(3), width: (520 * sx).toFixed(3), height: (yc * sy).toFixed(3) });
  };
}
/* Una botella con su vinagre y su globo. x, piso: su base; cm: cuánto mide un centímetro; ml: el vinagre; gramos: el bicarbonato. Cada mol de bicarbonato pide uno de ácido. */
const MASAS = { bicarbonato: 84, acido: 60, co2: 44 }, reacciona = (gB, gA) => { const b = gB / MASAS.bicarbonato, a = gA / MASAS.acido, n = Math.min(a, b); return { n, sobraB: (b - n) * MASAS.bicarbonato, sobraA: (a - n) * MASAS.acido, L: n * L_MOL }; };
function botella(p, x, piso, cm) {
  const g = crea('g', { transform: `translate(${r1(x)} ${r1(piso - BO.alto * cm)}) scale(${r2(cm)})` }, p), rnd = azar(7), liq = traza(g, 'M0 0', 'ce-vinagre'), nivel = traza(g, 'M0 0', 'ce-vinagre__cara'), monton = img(g, 'calc-polvo', 0, 0, 1, 1), P = Array.from({ length: 26 }, () => ({ x: (rnd() - .5) * 1.5, t: rnd() * .7, r: .1 + .09 * rnd(), c: circulo(g, 0, 0, .1, 'ce-polvo') })), U = Array.from({ length: 30 }, () => ({ x: (rnd() - .5) * 5.8, t: rnd(), r: .1 + .2 * rnd(), v: .7 + .6 * rnd(), c: circulo(g, 0, 0, .1, 'ce-burbuja') }));
  img(g, 'calc-botella', -BO.ancho / 2, 0, BO.ancho, BO.alto); const G = globo(g);
  // k: segundos desde que se levanta el globo (negativo: todavía cuelga). Va en cámara lenta: el polvo tarda tres veces lo que tardaría en caer.
  return (k, { ml, gB, gA }) => {
    const r = reacciona(gB, gA), h = ml / (Math.PI * (BO.dentro / 2) ** 2), y0 = BO.piso - h, cae = .75, w = BO.dentro / 2, hierve = k > cae + .35 ? 1 - va(k, 2.6, 4.2) : 0, q = .45; pon(liq, { d: `M${-w} ${r2(y0)}V${BO.piso - q}q0 ${q} ${q} ${q}H${w - q}q${q} 0 ${q} ${-q}V${r2(y0)}z` }); pon(nivel, { d: `M${-w} ${r2(y0)}H${w}` });
    P.forEach(a => { const z = (k - cae - a.t) / .62, y = mezcla(.2, y0, clamp(z, 0, 1) ** 2); ver(a.c, z > 0 && z < 1); pon(a.c, { cx: r2(a.x * mezcla(.6, 1.6, clamp(z, 0, 1))), cy: r2(y), r: r2(a.r) }); });
    U.forEach(a => { const z = ((k * a.v + a.t * 2) % 1); ver(a.c, hierve > .02 && a.t < hierve); pon(a.c, { cx: r2(a.x), cy: r2(mezcla(BO.piso - .3, y0 - .1, z)), r: r2(a.r * mezcla(.5, 1, z)) }); });
    G(r.L * va(k, cae + .5, 4), k < 0 ? 140 : 140 * (1 - va(k, 0, .8)));
    const queda = Math.max(0, r.sobraB - .067 * ml) * va(k, 1.4, 3.6), b = Math.cbrt(queda / 1.1 / .1016); ver(monton, b > .2); pon(monton, { x: r2(-b / 2), y: r2(BO.piso - .05 - b * ALTO['calc-polvo']), width: r2(b), height: r2(b * ALTO['calc-polvo']) });   // se disuelven 6.7 g por cada 100 mL; lo demás se queda en el fondo
  };
}

/* ---------- 12 · Tres globos ---------- */
const TRES = [4.2, 8.4, 25.2], GL = {
  tele: { caja: [0, 0, 988, 412], X: [170, 494, 818], piso: 356, cm: 8.5, t: 400, g: 29, sl: 29, pico: [44, -12, 30] },
  cel: { caja: [0, 0, 560, 420], X: [92, 280, 458], piso: 334, cm: 7.3, t: 376, g: 27, sl: 24, pico: [30, -10, 23], dos: 410 }
};
const medioGlobo = V => BO.alto + .607 * altoDe(anchoDe(V));   // a qué altura sobre la mesa queda el centro del globo, en centímetros
const globos = pasos(3, {
  caja: modo => elige(GL, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(GL, modo), hora = reloj(modo, [2, 7.6, 12.4]), alPaso = conPasos(svg, [5, 4.4, 1]), B = o.X.map(x => botella(capa, x, o.piso, o.cm)); TRES.forEach((g, i) => o.dos ? [di(capa, o.X[i], o.t, `${g} g`, o.g + 3), di(capa, o.X[i], o.dos, 'de bicarbonato', 22, 'ce-fina')] : di(capa, o.X[i], o.t, [[`${g} g`], [' de bicarbonato', 'ce-fina']], o.g));
    const L = ['el doble', 'lo mismo'].map((q, i) => di(capa, o.X[i + 1], o.piso - medioGlobo(.1 * L_MOL) * o.cm + .35 * o.sl, q, o.sl, 'ce-en')), [px, py, ps] = o.pico, pico = di(capa, o.X[2] + px, o.piso + py, 'sobró', ps, 'ce-fina', 'start'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w] = [0, 1, 2].map(i => hora(e, i)); B.forEach((b, i) => b(i < 2 ? u - .9 * i : v, { ml: 120, gB: TRES[i], gA: 6 })); L[0](va(u, 4.7, 5.2)); L[1](va(v, 3.9, 4.4)); pico(va(w, 0, .6)); }, corre };
  }
});

/* ---------- 13 · El tercer globo, con números ---------- */
/* La botella como quedó, con cada cuenta junto a lo que cuenta: a la izquierda lo que se puso, arriba el gas y abajo lo que sobró. */
const TE = {
  tele: { caja: [0, 0, 988, 412], eq: [494, 31], se: 30, x: 494, piso: 406, cm: 8.5, da: 46, s: 35, t: 30, B: [[16, 106], [16, 272], [606, 106], [606, 254]], guia: [[598, 95, 574, 95], [598, 380, 530, 392]] },
  cel: { caja: [0, 0, 560, 620], eq: [280, 28], se: 24.5, x: 118, piso: 604, cm: 8, da: 40, s: 25.5, t: 25.5, B: [[14, 92], [300, 92], [262, 274], [262, 446]], guia: [[254, 265, 194, 265], [254, 557, 152, 592]] }
};
const tercero = pasos(4, {
  caja: modo => elige(TE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(TE, modo), hora = reloj(modo, [1.8, 5, 7.4, 10.4]), alPaso = conPasos(svg, [1.6, 1, 1.4, 2]), { s, t, da } = o; di(capa, ...o.eq, 'NaHCO_{3} + CH_{3}COOH → CH_{3}COONa + H_{2}O + CO_{2}', o.se); botella(capa, o.x, o.piso, o.cm)(99, { ml: 120, gB: 25.2, gA: 6 });
    const bloque = ([x, y], L) => L.map((q, i) => di(capa, x, y + i * da, q[0], q[1] ? t : s, q[1] || '', 'start')), cab = q => [q, 'ce-fina'], [bic, aci, gas, sob] = [[['25.2 g de bicarbonato'], ['÷ 84 g/mol = 0.3 mol'], ['en exceso', 'ce-negra']], [['6 g de ácido'], ['÷ 60 g/mol = 0.1 mol'], ['limitante', 'ce-negra']], [cab('sale CO_{2}'), ['0.1 mol × 44 g/mol'], ['= 4.4 g']], [cab('sobra bicarbonato'), ['0.3 − 0.1 = 0.2 mol'], ['0.2 mol × 84 g/mol'], ['= 16.8 g']]].map((L, i) => bloque(o.B[i], L)), G = o.guia.map(q => linea(capa, ...q, 'ce-guia')); repite(capa, svg, o.caja, modo === 'tele');
    const fila = (L, k) => L.forEach((f, i) => f(va(k, .45 * i, .45 * i + .5)));
    return { empieza: alPaso, pinta(e) { const [u, v, w, z] = [0, 1, 2, 3].map(i => hora(e, i)); bic[1](va(u, 0, .5)); aci[1](va(u, .7, 1.2)); aci[2](va(v, 0, .5)); bic[2](va(v, .5, 1)); fila(gas, w); tinte(G[0], va(w, 0, .5)); fila(sob, z); tinte(G[1], va(z, 1.3, 1.8)); }, corre };
  }
});

/* ---------- 15 · Un cohete con hidrógeno de sobra ---------- */
/* Un motor de hidrógeno recibe 6 g de O₂ por cada gramo de H₂ (el RS-25, 6.03) y la receta pide 8. 8 H₂ con 3 O₂ son 16 g con 96 g: esa misma proporción. */
const CO = {
  tele: { caja: [0, 0, 988, 412], nave: [18, 2, 952], X: [110, 300, 490, 800], yc: 224, k: 29, T: [[300, 346], [800, 346]], s: 34, P: [[494, 402]], t: 31 },
  cel: { caja: [0, 0, 560, 460], nave: [8, 4, 544], X: [76, 204, 332, 484], yc: 176, k: 27, T: [[204, 300], [484, 300]], s: 28, P: [[280, 366], [280, 410]], t: 28 }
};
const cohete = pasos(2, {
  caja: modo => elige(CO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CO, modo), hora = reloj(modo, [2, 6]), alPaso = conPasos(svg, [2.4, 1]), [x, y, L] = o.nave, w = L / ALTO['calc-cohete'], g = crea('g', { transform: `translate(${x} ${r1(y + w)}) rotate(-90)` }, capa); img(g, 'calc-cohete', 0, 0, w, L);
    const C = o.X.map((q, c) => junta(capa, q, o.yc, o.k, { o: c < 3, lejos: 2.2 })), E = di(capa, ...o.T[0], 'al motor entran 8 H_{2} y 3 O_{2}', o.s), T = [di(capa, ...o.T[0], 'salen 6 H_{2}O', o.s), di(capa, ...o.T[1], 'sobran 2 H_{2}', o.s)], S = ['la flama se calienta menos', 'el chorro sale más rápido'], P = o.P.length > 1 ? S.map((q, i) => di(capa, ...o.P[i], q, o.t)) : [di(capa, ...o.P[0], `${S[0]} y ${S[1]}`, o.t)]; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); C.forEach((f, c) => f(c < 3 ? va(u, .1 + .15 * c, 1.3 + .15 * c) : 0)); E(1 - va(u, .1, .5)); T[0](va(u, 1.5, 2)); T[1](va(u, 1.9, 2.4)); P.forEach((f, i) => f(va(v, .4 * i, .4 * i + .6))); }, corre };
  }
});

/* ---------- 16 · Que no sobre nada ---------- */
/* El vinagre trae 3, 6 o 12 g de ácido (al 5 %: 60, 120 o 240 mL). Se escoge cuánto bicarbonato lleva el globo, se levanta y se ve qué sobró. Le tocan 84 g por cada 60. */
const ACIDO = [3, 6, 12], PASO = .2, TOPE_G = 20, dec = n => String(Math.round(n * 10) / 10), justo = e => Math.abs(e.g - ACIDO[e.q] * 1.4) < .05;
const JU = {
  tele: { caja: [0, 0, 988, 412], x: 822, piso: 406, cm: 8.5, past: [[280, 30, 92], [387, 30, 92], [498, 30, 100]], T: [[20, 40], [562, 40]], N: [[20, 152], [20, 198]], via: [86, 486, 264], menos: [36, 264], mas: [536, 264], alza: [20, 358], pista: [360, 348], R: [[330, 128], [330, 178]], M: [[20, 358], [20, 404]], da: [[430, 340], [430, 384]], s: [30, 76, 34, 36] },
  cel: { caja: [0, 0, 560, 900], x: 280, piso: 888, cm: 8.2, past: [[270, 30, 84], [369, 30, 84], [472, 30, 92]], T: [[16, 40], [16, 84]], N: [[16, 176], [16, 218]], via: [96, 464, 282], menos: [44, 282], mas: [516, 282], alza: [16, 364], pista: [440, 354], R: [[264, 150], [264, 196]], M: [[16, 364], [16, 408]], da: [[16, 416], [16, 456]], s: [30, 70, 31, 32] }
};
const mezcla_ = {
  inicio: { t: 0, q: 1, g: 0, h: -9, pista: false },
  caja: modo => elige(JU, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(JU, modo), [s, sn, sd, sr] = o.s, [x0, x1, yv] = o.via, X = g => mezcla(x0, x1, g / TOPE_G), echa = (e, g) => { g = Math.round(clamp(g, 0, TOPE_G) / PASO) * PASO; g = Math.round(g * 10) / 10; return g === e.g ? null : { g, h: -9 }; }, F = botella(capa, o.x, o.piso, o.cm);
    di(capa, ...o.T[0], 'El vinagre trae', s, 'ce-fina', 'start'); di(capa, ...o.T[1], 'de ácido', s, 'ce-fina', 'start'); const P = ACIDO.map((g, i) => pastilla(capa, svg, ...o.past[i].slice(0, 2), o.past[i][2], 44, `${g} g`, `${g} gramos de ácido`, () => ({ q: i, h: -9 })));
    let va_ = ''; const num = di(capa, ...o.N[0], '0 g', sn, '', 'start'), cifra = num.t.firstChild.firstChild; di(capa, ...o.N[1], 'de bicarbonato', sd, 'ce-fina', 'start');
    linea(capa, x0, yv, x1, yv, 'ce-via'); const lleno = linea(capa, x0, yv, x0, yv, 'ce-via ce-via--llena'); [[o.mas, 1, 'Un poco más de bicarbonato'], [o.menos, -1, 'Un poco menos de bicarbonato']].forEach(([[x, y], d, dice]) => { const g = crea('g', { transform: `translate(${x} ${y})`, class: 'ce-mas' }, capa); recta(g, -34, -34, 68, 68, 'q-toca'); traza(g, d > 0 ? 'M-12 0H12M0 -12V12' : 'M-12 0H12', 'ce-mas__t'); boton(g, svg, dice, e => echa(e, e.g + d * PASO) || {}); });
    const alza = crea('g', { class: 'ce-alza' }, capa); di(alza, ...o.alza, 'Levanta el globo', 34, 'ce-accion', 'start'); linea(alza, o.alza[0], o.alza[1] + 11, o.alza[0] + 262, o.alza[1] + 11, 'ce-accion__raya'); recta(alza, o.alza[0] - 10, o.alza[1] - 40, 286, 66, 'q-toca'); boton(alza, svg, 'Levanta el globo', e => e.g ? { h: e.t - (sinMovimiento.matches ? 9 : 0) } : {});
    const ayuda = crea('g', {}, capa), da = [di(ayuda, ...o.da[0], 'ácido: 60 g/mol', 29, '', 'start'), di(ayuda, ...o.da[1], 'bicarbonato: 84 g/mol', 29, '', 'start')], pista = pastilla(ayuda, svg, ...o.pista, 104, 44, 'Pista', 'Pista', e => ({ pista: !e.pista }));
    const dos = (A, sz) => A.map((q, i) => { const f = di(capa, ...q, ' ', sz[i], '', 'start'); return { f, n: f.t.firstChild.firstChild }; }), R_ = dos(o.R, [sr - 2, sr + 6]), M_ = dos(o.M, [sr - 3, sr - 3]);
    return { pinta(e) {
      const gA = ACIDO[e.q], k = e.h < 0 ? -1 : e.t - e.h, r = reacciona(e.g, gA), bien = justo(e), fin = e.h < 0 ? 0 : va(k, 4.1, 4.7), n = `${dec(e.g)} g`; P.forEach((f, i) => f(i === e.q)); if (va_ !== n) escribe(cifra, va_ = n); pon(lleno, { x2: r1(X(e.g)) }); F(k, { ml: 20 * gA, gB: e.g, gA });
      if (fin) { const B = r.sobraB > r.sobraA; escribe(R_[0].n, bien ? 'No sobró nada ✓' : B ? 'Sobró bicarbonato' : 'Sobró ácido'); escribe(R_[1].n, bien ? '' : `${dec(B ? r.sobraB : r.sobraA)}\u00a0g`); escribe(M_[0].n, `${gA}\u00a0g ÷ 60\u00a0g/mol = ${gA / 60}\u00a0mol`); escribe(M_[1].n, `${gA / 60}\u00a0mol × 84\u00a0g/mol = ${dec(gA * 1.4)}\u00a0g`); } R_.forEach(q => q.f(fin)); M_.forEach(q => q.f(bien ? fin : 0)); const calla = bien && fin > 0; ver(alza, !calla); tinte(alza, calla ? 0 : e.g ? 1 : .4); ver(ayuda, !calla); da.forEach(f => f(e.pista ? 1 : 0)); pista(e.pista);
    }, corre: (e, seg) => e.h < 0 || e.t - e.h > 6 ? null : { t: e.t + seg }, asas: [{ nombre: 'Cuánto bicarbonato', en: e => [X(e.g), yv], mueve: (e, x) => echa(e, (x - x0) / (x1 - x0) * TOPE_G), pasa: (e, d) => echa(e, e.g + d * PASO), dicho: e => `${dec(e.g)} gramos de bicarbonato` }] };
  }
};

const PIEZAS = { molletes, receta, masa, pide, puente, clavos, medio, falta, limitante, globos, tercero, cohete, mezcla: mezcla_ };
arranca(PIEZAS); alImprimir(PIEZAS);
