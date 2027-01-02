/* piezas-redox.js — los dibujos de «Balanceo por óxido-reducción» (Química, tema 3). El motor es assets/js/piezas.js; los pasos, pasos-piezas.js, y
   lo escrito y los átomos, taller-piezas.js.

   Una sola idea manda: dos filas que tienen que emparejar. Arriba, quien suelta electrones; abajo, quien los recibe. Cada electrón cae en un lugar: si
   queda un lugar vacío o sobra un electrón, falta un átomo. Cuando no falta ni sobra ninguno, ya se sabe cuántos van de cada uno: eso es lo terracota,
   el coeficiente, igual que en «Balanceo por tanteo». La misma reacción, la del alto horno, recorre los siete pasos.
     horno       el hierro baja por el horno de +3 a 0 y el gas sube: su carbono va de +2 a +4;
     cambia      dos reacciones: en una cambian de altura; en la otra, sólo de lugar;
     puente      pasos 1 y 2: el número de cada símbolo, quién sube y quién baja;
     agente      el agente de viajes no viaja: hace que otros viajen;
     mitades     pasos 3 y 4: el carbono suelta 2 y al hierro le faltan 3;
     pilas       paquetes de 2 y cajas de 3: cuántas, para que no sobre ninguna pila;
     filas       paso 5: lo mismo, con electrones;
     regresan    paso 6: el 3 y el 2 van a la ecuación;
     cuadra      paso 7: cada CO se lleva un oxígeno;
     gana        quien gana oxígeno sube; quien gana hidrógeno baja;
     nitrogenos  cobre en ácido nítrico: de cuatro nitrógenos sólo bajan dos;
     plata       la plata negra recibe los electrones del aluminio;
     empareja    para jugar: poner y quitar hasta que no falte ni sobre ninguno. */
import { arranca, clamp, crea, escribe, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, linea, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { alImprimir, azar, boton, entre, pastilla, sinMovimiento, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { conPasos, corre, letra, pasos, reloj, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';
import { CLASE, elige, img, taller } from './taller-piezas.js?v=20270101-calculos';

Object.assign(CLASE, { Al: 'metal', Ag: 'metal' });
const { di, atomo } = taller('rx'), R = 'rx-r', N_ = 'rx-negra', FINA = 'rx-fina';   // R: lo terracota, el coeficiente
const signo = n => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0', redondo = h => Math.sign(h) * Math.floor(Math.abs(h) + .5);
const electron = (p, r) => { const g = crea('g', { class: 'rx-e' }, p); circulo(g, 0, 0, r, 'rx-e__b'); traza(g, `M${r1(-.48 * r)} 0H${r1(.48 * r)}`, 'rx-e__s', { 'stroke-width': r1(.24 * r) }); return g; };
const cifra = (p, x, y, s, c = '', ancla = 'middle') => { const t = letra(p, r1(x), r1(y), '', `rx-t ${c}`, ancla); t.style.fontSize = `${r1(s)}px`; return t; };   // un letrero que cambia
// Varios renglones desde [x, y], cada «da» puntos. L: [texto, clase, tamaño].
const renglones = (p, [x, y], da, s, L, ancla = 'start') => L.map(([q, c = '', t = s], i) => di(p, x, y + i * da, q, t, c, ancla));
const linea0 = (p, [a, b], y, s) => { linea(p, a, y, b, y, 'rx-cero'); escribe(cifra(p, a - 7, y + .35 * s, s, '', 'end'), '0'); };
const cae = (t, T = .55) => clamp(t / T, 0, 1) ** 2;   // lo que cae, acelerando

/* ---------- Una ecuación, símbolo por símbolo ---------- */
// Lo que mide cada símbolo en IBM Plex Sans, en tamaños de letra.
const ANCHO = { Fe: 1.097, O: .711, C: .634, N: .714, H: .714, Cu: 1.214, Ag: 1.198, Al: .945, S: .599, '+': .6, '→': 1 }, IND = .39;
/* L: sustancias, [[símbolo, cuántos], …], y entre ellas «+» o «→». hueco: lo que se aparta para el coeficiente, igual en todas o una por una; abre: lo que se
   separan los símbolos de una sustancia, para que quepa su número encima. Regresa, de cada sustancia, dónde va su
   coeficiente y el centro de cada símbolo. [x, y]: el centro de la ecuación y su renglón. */
function ecuacion(p, [x, y], s, L, { hueco = 0, sep = .34, abre = 0, clase = '' } = {}) {
  const S = [], M = []; let q = 0;
  L.forEach(e => {
    if (typeof e === 'string') { q += sep; M.push([e, q + ANCHO[e] / 2]); q += ANCHO[e] + sep; return; }
    const h = Array.isArray(hueco) ? hueco[S.length] : hueco, g = { coef: q + h - .07, at: [], h, x0: q }; q += h; e.forEach(([t, n], i) => { q += i ? abre : 0; g.at.push([t, n, q + ANCHO[t] / 2]); q += ANCHO[t] + (n ? IND : 0); }); g.x1 = q; S.push(g);
  });
  const X = v => x + (v - q / 2) * s; M.forEach(([t, c]) => di(p, X(c), y, t, s, FINA));
  return S.map(g => ({ coef: X(g.coef), x0: X(g.x0), x1: X(g.x1), cx: X((g.x0 + g.x1 + g.h) / 2), at: g.at.map(([t, n, c]) => { di(p, X(c), y, t, s, clase); if (n) di(p, X(c + ANCHO[t] / 2), y, `_{${n}}`, s, clase, 'start'); return X(c); }) }));
}

/* ---------- Las dos filas ---------- */
/* x: la orilla de la primera columna; w: lo que mide una; yA, yE: los que sueltan y sus electrones; yL, yB: los lugares y quienes los reciben. Cada grupo es
   [símbolos, cuántos electrones, su número, el número cuando ya recibió]; con dos símbolos iguales es una molécula. El electrón ya salió de quien lo suelta:
   por eso arriba el número es el de después. Las columnas embonan: lo que cae de la primera llega al primer lugar. */
const radio = (Q, r) => [1, .84, .68][Q.length - 1] * r, medio = (Q, r) => (.92 * (Q.length - 1) + 1) * radio(Q, r);   // el radio de cada átomo y la mitad de lo que mide la molécula
function bola(p, Q, r) {   // un átomo, o varios pegados
  const g = crea('g', {}, p), q = radio(Q, r); Q.forEach((s, i) => lleva(atomo(g, s, q), (i - (Q.length - 1) / 2) * 1.84 * q, 0)); return { g, a: medio(Q, r) };
}
function hileras(p, { x, w, yA, yE, yL, yB, r, re, st, lado = true, ladoB = lado }, dan, reciben) {
  const X = c => x + (c + .5) * w, alto = re + 7, T = crea('g', {}, p), E = crea('g', {}, p), A = crea('g', {}, p), va_ = { n: 0 };
  const arma = (L, arriba) => { let c = 0; return L.map(([Q, n, de, a = de]) => {
    const i0 = c, xc = x + (c + n / 2) * w, y = arriba ? yE : yL, t = crea('g', {}, T); c += n; recta(t, r1(x + i0 * w + 3), r1(y - alto), r1(n * w - 6), r1(2 * alto), 'rx-charola', { rx: 9 });
    const H = Array.from({ length: n }, (_, k) => circulo(t, r1(X(i0 + k)), y, re, arriba ? 'rx-hueco' : 'rx-hueco rx-hueco--falta')), b = crea('g', {}, A); lleva(b, xc, arriba ? yA : yB); const B = bola(b, Q, r);
    const num = (arriba ? lado : ladoB) ? cifra(b, B.a + 7, .35 * st, st, '', 'start') : cifra(b, 0, arriba ? -r - 8 : r + .95 * st, st); return { Q, n, de, a, i0, xc, t, b, H, num };
  }); };
  const D = arma(dan, true), B = arma(reciben, false), e = Array.from({ length: D.reduce((s, d) => s + d.n, 0) }, () => electron(E, re)), deQuien = D.flatMap((d, i) => Array.from({ length: d.n }, () => i)), aQuien = B.flatMap((d, i) => Array.from({ length: d.n }, () => i));
  D.forEach(d => escribe(d.num, d.a === null ? '' : signo(d.a))); va_.n = e.length;
  // vd, vb: qué tan visible está cada grupo; k[c]: cuánto ha caído cada electrón, de 0 a 1; sale[c]: cuánto ha salido de su átomo
  return { D, B, n: e.length, X, pone({ vd = () => 1, vb = () => 1, k = () => 0, sale = () => 1 }) {
    D.forEach((d, i) => { const o = vd(i); tinte(d.t, o); tinte(d.b, o); }); const llega = B.map(() => 0);
    e.forEach((g, c) => { const i = deQuien[c], q = k(c), s = sale(c), d = D[i]; tinte(g, vd(i) * entre(s, 0, .15)); lleva(g, mezcla(d.xc, X(c), s), mezcla(mezcla(yA + r * .5, yE, s), yL, q)); if (q > .98 && aQuien[c] !== undefined) llega[aQuien[c]]++; });
    B.forEach((d, j) => { const o = vb(j); tinte(d.t, o); tinte(d.b, o); if (d.de !== null) escribe(d.num, signo(llega[j] < d.n ? d.de : d.a)); });
  } };
}

/* ---------- 2 · El alto horno ---------- */
/* El mineral entra por arriba, con el hierro en +3, y abajo sale hierro, 0; el gas sube: al carbono del CO le pasa lo contrario. La escala va junto al horno, con el 0 a la
   altura de la salida. HORNO: las medidas del dibujo, en partes de su ancho y de su alto. */
const HORNO = { prop: 620 / 1006, boca: [.345, .636], sale: [.66, .925, .9255] };
const HO = {
  tele: { caja: [0, 0, 988, 412], h: [6, 40, 368], al: { x: 322, x1: 624, y0: 380, L: 78 }, X: [408, 548], r: 25, re: 11, st: 30, T: [[660, 70], [660, 388], [660, 212]], da: 43, s: [34, 30] },
  cel: { caja: [0, 0, 560, 706], h: [4, 36, 368], al: { x: 294, x1: 552, y0: 376, L: 78 }, X: [368, 482], r: 25, re: 11, st: 28, T: [[20, 462], [20, 596], [20, 650]], da: 40, s: [31, 28] }
};
function alturas(p, { x, y0, L, x1 }, a, s = 27) { linea(p, x + 12, y0, x1, y0, 'rx-cero'); for (let n = 0; n <= a; n++) { const y = y0 - n * L; escribe(cifra(p, x, y + .35 * s, s, n ? FINA : '', 'end'), signo(n)); if (n) linea(p, x + 12, y, x + 22, y, 'rx-tope'); } }
const horno = pasos(3, {
  caja: modo => elige(HO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(HO, modo), hora = reloj(modo, [1.4, 4.4, 9.4]), alPaso = conPasos(svg, [2.2, 4.4, 3.2]), [hx, hy, hh] = o.h, hw = hh * HORNO.prop, { al, r, re } = o, c = (al.L - r) / 2, id = unico('horno');
    // los pedazos caen por la boca y desaparecen detrás de su orilla
    const clip = crea('clipPath', { id }, capa); crea('rect', { x: hx, y: -40, width: hw, height: hy + 46 }, clip); const M = crea('g', { 'clip-path': `url(#${id})` }, capa), z = azar(11), [b0, b1] = HORNO.boca.map(f => hx + f * hw);
    const P = Array.from({ length: 9 }, (_, i) => { const q = 5 + 3 * z(), g = traza(M, `M${[0, 1, 2, 3, 4, 5].map(j => { const a = j * Math.PI / 3 + .5 * z(), d = q * (.75 + .35 * z()); return `${r1(d * Math.cos(a))} ${r1(d * Math.sin(a))}`; }).join('L')}Z`, i % 3 === 2 ? 'rx-coque' : 'rx-mineral'); return { g, x: mezcla(b0 + 12, b1 - 12, z()), t: .12 * i + .1 * z(), v: 200 * z() }; });
    img(capa, 'redox-horno', hx, hy, hw, hh); const chorro = traza(capa, `M${r1(hx + HORNO.sale[0] * hw)} ${r1(hy + HORNO.sale[2] * hh)}H${r1(hx + HORNO.sale[1] * hw)}`, 'rx-chorro');
    alturas(capa, al, 4); const Y = h => al.y0 - h * al.L, sitio = k => Y(k) - c;
    const H = crea('g', {}, capa), E = crea('g', {}, capa), fe = crea('g', {}, capa), cc = crea('g', {}, capa), [xf, xc] = o.X; atomo(fe, 'Fe', r); atomo(cc, 'C', r); const nf = cifra(fe, r + 8, .35 * o.st, o.st, 'rx-halo', 'start'), nc = cifra(cc, r + 8, .35 * o.st, o.st, 'rx-halo', 'start');
    const hf = [0, 1, 2].map(k => circulo(H, xf, r1(sitio(k)), re, 'rx-hueco')), hc = [0, 1, 2, 3].map(k => circulo(H, xc, r1(sitio(k)), re, 'rx-hueco')), ef = [2, 1, 0].map(k => ({ k, g: electron(E, re) })), ec = [2, 3].map(k => ({ k, g: electron(E, re) }));
    const [s1, s2] = o.s, T = [[['entra: Fe_{2}O_{3}'], ['óxido de hierro', FINA, s2]], [['sale: Fe'], ['ganó 3 electrones', N_, s2]], [['¿Quién se los dio?', FINA, s2], ['el CO, gas del carbón', N_, s2]]].map((L, i) => renglones(capa, i === 1 ? [o.T[1][0], o.T[1][1] - o.da] : o.T[i], o.da, s1, L)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const [u, v, w] = [0, 1, 2].map(i => hora(e, i)), PASO = 1.2; P.forEach(q => { const t = u - q.t; ver(q.g, t > 0 && t < .8); if (t > 0) lleva(q.g, q.x, -14 + 190 * t * t, q.v * t); });
      pon(chorro, { 'stroke-dashoffset': r1(-34 * Math.max(0, v)) }); tinte(chorro, va(v, 3, 3.5) * .9);
      // cada electrón llega de lado al lugar de abajo y el hierro baja uno
      const h = 3 - ef.reduce((s, _, i) => s + va(v, .7 + PASO * i, 1.25 + PASO * i), 0); tinte(fe, va(u, .9, 1.3)); lleva(fe, xf, Y(h)); escribe(nf, signo(redondo(h))); hf.forEach((g, k) => tinte(g, va(u, 1, 1.4) * va(h - k, .5, .8)));
      ef.forEach(({ k, g }, i) => { const t = v - PASO * i, x = mezcla(xf + 84, xf, va(t, .1, .7)); lleva(g, x, sitio(k)); tinte(g, t > .1 ? Math.min(va(t, .1, .35), va(h - k, .5, .8)) : 0); });
      const hq = 2 + va(w, .5, 1.2) + va(w, 1.5, 2.2); tinte(cc, va(w, 0, .4)); lleva(cc, xc, Y(hq)); escribe(nc, signo(redondo(hq))); hc.forEach((g, k) => tinte(g, va(w, 0, .4) * va(hq - k, .55, 1)));
      ec.forEach(({ k, g }, i) => { const t = w - .5 - i, x = mezcla(xc, xc - 84, va(t, .45, 1.15)); lleva(g, x, sitio(k)); tinte(g, t > 0 ? Math.min(va(hq - k, .45, .8), 1 - va(t, .85, 1.15)) : 0); });
      T[0].forEach((f, i) => f(va(u, .3 * i, .3 * i + .5))); T[1].forEach((f, i) => f(va(v, 3.6 + .4 * i, 4.1 + .4 * i))); T[2].forEach((f, i) => f(va(w, .4 * i, .4 * i + .5)));
    }, corre };
  }
});

/* ---------- 3 · ¿Cuál es redox? ---------- */
/* Un átomo de cada elemento, sobre su sustancia: el lugar es la sustancia y la altura, su número. Al reaccionar, todos cambian de lugar; sólo en una cambian de altura. */
const DOS = [
  { eq: [[['Fe', 2], ['O', 3]], '+', [['C'], ['O']], '→', [['Fe']], '+', [['C'], ['O', 2]]], A: [['Fe', 0, -23, 3, 2, 0, 0, 1], ['O', 0, 23, -2, 3, -21, -2, -1], ['C', 1, -21, 2, 3, 0, 4, 1], ['O', 1, 21, -2, 3, 21, -2, 1]] },
  { eq: [[['C'], ['O', 2]], '+', [['H', 2], ['O']], '→', [['H', 2], ['C'], ['O', 3]]], A: [['C', 0, 0, 4, 2, 0, 4, 1], ['O', 0, 0, -2, 2, -21, -2, -1], ['H', 1, 0, 1, 2, 0, 1, 1], ['O', 1, 0, -2, 2, 21, -2, 1]] }
];
const CM = {
  tele: { caja: [0, 0, 988, 412], P: [[238, 0], [752, 0]], an: 232, y0: 222, L: 40, r: 16.5, st: 25, eq: 366, se: 37, ti: 24, v: 407, sv: 30 },
  cel: { caja: [0, 0, 560, 868], P: [[280, 0], [280, 446]], an: 262, y0: 222, L: 40, r: 17, st: 25, eq: 366, se: 38, ti: 25, v: 409, sv: 30 }
};
const cambia = pasos(2, {
  caja: modo => elige(CM, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CM, modo), hora = reloj(modo, [1.6, 5.6]), alPaso = conPasos(svg, [3.4, 3]), { L, r, st } = o;
    const V = DOS.map((d, i) => {
      const [cx, dy] = o.P[i], y0 = o.y0 + dy; di(capa, cx - o.an, o.ti + dy, ['en el alto horno', 'en el agua mineral'][i], o.ti, FINA, 'start'); linea0(capa, [cx - o.an + 20, cx + o.an], y0, 24); const S = ecuacion(capa, [cx, o.eq + dy], o.se, d.eq);
      const A = d.A.map(([q, s0, d0, n0, s1, d1, n1, l]) => { const g = crea('g', {}, capa); atomo(g, q, r); return { g, n0, n1, x0: S[s0].cx + d0, x1: S[s1].cx + d1, t: cifra(g, l * (r + 6), .35 * st, st, 'rx-halo', l > 0 ? 'start' : 'end') }; });
      return { A, y0, f: di(capa, cx, o.v + dy, [[['Fe baja y C sube: '], ['es redox', N_]], [['nadie cambia: '], ['no es redox', N_]]][i], o.sv) };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { V.forEach((v, i) => { const u = hora(e, i), k = va(u, .1, 1.7), q = va(u, 1.5, 2.7); v.A.forEach(a => { const n = mezcla(a.n0, a.n1, q); lleva(a.g, mezcla(a.x0, a.x1, k), v.y0 - n * L); escribe(a.t, signo(redondo(n))); a.t.classList.toggle(N_, a.n0 !== a.n1 && q > 0); }); v.f(va(u, 2.8, 3.3)); }); }, corre };
  }
});

/* ---------- 4 · Pasos 1 y 2: los números y quién cambia ---------- */
const HIERRO = [[['Fe', 2], ['O', 3]], '+', [['C'], ['O']], '→', [['Fe']], '+', [['C'], ['O', 2]]];
const PU = {
  tele: { caja: [0, 0, 988, 412], c: [494, 244], s: 66, sn: 33, sube: 62, yb: 96, baja: 384, st: 34 },
  cel: { caja: [0, 0, 560, 340], c: [280, 196], s: 44, sn: 25, sube: 46, yb: 72, baja: 320, st: 27 }
};
const puente = pasos(3, {
  caja: modo => elige(PU, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PU, modo), hora = reloj(modo, [1.4, 5, 7.6]), alPaso = conPasos(svg, [3, 1.8, 1.8]), [cx, y] = o.c, { s, sn } = o, S = ecuacion(capa, [cx, y], s, HIERRO, { abre: .24 }), yn = y - .72 * s - .36 * sn;
    // primero el oxígeno y lo que está solo; luego, lo que falta para que la suma dé 0
    const N = [[0, 1, -2, 0], [1, 1, -2, 0], [3, 1, -2, 0], [2, 0, 0, .7], [0, 0, 3, 1.4], [1, 0, 2, 1.9], [3, 0, 4, 2.4]].map(([i, j, n, t]) => { const f = di(capa, S[i].at[j], yn, signo(n), sn); return { f, t, cambia: j === 0 }; });
    const arco = (x0, x1, ya, yb, q) => { const l = Math.abs(yb - ya), T = 2 * l + x1 - x0, p = traza(capa, `M${r1(x0)} ${r1(ya)}V${r1(yb)}H${r1(x1)}V${r1(ya)}`, 'rx-arco', { 'stroke-dasharray': `${r1(T)} ${r1(T)}` }), f = di(capa, (x0 + x1) / 2, q[1], q[0], o.st); return u => { pon(p, { 'stroke-dashoffset': r1(T * (1 - va(u, 0, 1.1))) }); ver(p, u > 0); f(va(u, 1, 1.5)); }; };
    const baja = arco(S[0].at[0], S[2].at[0], y + .3 * s, o.baja - 1.25 * o.st, [[['Fe baja de +3 a 0: '], ['se reduce', N_]], o.baja]), sube = arco(S[1].at[0], S[3].at[0], yn - 1.02 * sn, o.yb, [[['C sube de +2 a +4: '], ['se oxida', N_]], o.sube]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0); N.forEach(q => q.f(va(u, q.t, q.t + .5))); baja(hora(e, 1)); sube(hora(e, 2)); }, corre };
  }
});

/* ---------- 5 · El agente ---------- */
/* El avión se va: cerca se ve grande y pasa rápido; lejos, chico y lento, hacia el punto v[1]. Nunca frena en el aire. quieto: cómo sale impreso. */
const AG = {
  tele: { caja: [0, 0, 988, 412], a: [0, 122, 400], v: [[-270, 150], [560, 8]], av: 340, quieto: [440, 64, 236], T: [[610, 66], [610, 206], [610, 334]], da: 43, s: [35, 32, 30] },
  cel: { caja: [0, 0, 560, 760], a: [60, 122, 440], v: [[-270, 150], [540, 8]], av: 340, quieto: [430, 64, 230], T: [[20, 496], [20, 604], [20, 700]], da: 40, s: [31, 30, 28] }
}, AGENTE = .674, AVION = .3016;
const agente = pasos(3, {
  caja: modo => elige(AG, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AG, modo), hora = reloj(modo, [1.4, 5, 7.4]), alPaso = conPasos(svg, [3.4, 1, 1]), [ax, ay, aw] = o.a, [s1, s2, s3] = o.s, V = crea('g', {}, capa); img(V, 'redox-avion', -.5, -AVION / 2, 1, AVION); img(capa, 'redox-agente', ax, ay, aw, aw * AGENTE);
    const T = [[['No: hace que', '', s1], ['otros viajen', '', s1]], [['agente oxidante: Fe_{2}O_{3}', N_, s2], ['se reduce y oxida al otro', '', s3]], [['agente reductor: CO', N_, s2], ['se oxida y reduce al otro', '', s3]]].map((L, i) => renglones(capa, o.T[i], o.da, s1, L)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), [a, b] = o.v, k = 1 / (1 + .4 * Math.max(0, u)), [x, y, w] = e.fin || u > 90 ? o.quieto : [mezcla(b[0], a[0], k), mezcla(b[1], a[1], k), o.av * k]; ver(V, u > 0); tinte(V, e.fin || u > 90 ? 1 : 1 - va(u, 17, 22)); pon(V, { transform: `translate(${r1(x)} ${r1(y)}) rotate(-11) scale(${r2(w)})` }); T.forEach((L, i) => { const t = hora(e, i) - (i ? 0 : 1.6); L.forEach((f, j) => f(va(t, .35 * j, .35 * j + .5))); }); }, corre };
  }
});

/* ---------- 6 · Pasos 3 y 4: cada mitad ---------- */
const MI = {
  tele: { caja: [0, 0, 988, 412], f: { x: 24, w: 74, yA: 42, yE: 112, yL: 296, yB: 368, r: 30, re: 16, st: 32 }, T: [[420, 92], [420, 296]], U: [[420, 142], [420, 346]], s: [45, 32], falta: [258, 308] },
  cel: { caja: [0, 0, 560, 596], f: { x: 20, w: 72, yA: 42, yE: 112, yL: 280, yB: 352, r: 30, re: 16, st: 30 }, T: [[20, 442], [20, 536]], U: [[20, 482], [20, 576]], s: [37, 28], falta: [250, 290] }
};
const mitades = pasos(3, {
  caja: modo => elige(MI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MI, modo), hora = reloj(modo, [1.4, 4.2, 7]), alPaso = conPasos(svg, [1.9, 1.6, 1.4]), F = hileras(capa, o.f, [[['C'], 2, 4, 2]], [[['Fe'], 3, 3, 0]]), { D, B } = F;
    const T = ['C^{+2} → C^{+4} + 2e^{−}', 'Fe^{+3} + 3e^{−} → Fe^{0}'].map((q, i) => di(capa, ...o.T[i], q, o.s[0], '', 'start')), U = ['sube 2: suelta 2 electrones', 'baja 3: le faltan 3 electrones'].map((q, i) => di(capa, ...o.U[i], q, o.s[1], FINA, 'start')), falta = di(capa, ...o.falta, 'falta 1', o.s[1], N_, 'start'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const [u, v, w] = [0, 1, 2].map(i => hora(e, i)), sal = c => va(u, .1 + .3 * c, .8 + .3 * c); F.pone({ k: c => cae(w - .1 - .25 * c), sale: sal });
      escribe(D[0].num, signo(2 + (sal(0) > .6) + (sal(1) > .6))); tinte(D[0].t, va(u, 0, .4)); D[0].H.forEach(h => tinte(h, w > .1 ? 1 : 0)); tinte(B[0].t, va(v, 0, .5)); T[0](va(u, 1.2, 1.7)); U[0](va(u, 1.5, 1.9)); T[1](va(v, .7, 1.2)); U[1](va(v, 1, 1.5)); falta(va(w, .9, 1.4));
    }, corre };
  }
});

/* ---------- 7 · Pilas de 2 en 2, cajas de 3 ---------- */
/* Una serie de lucecitas con tres pilas AA en serie: si falta una, no prende. Dentro de la caja, la pila de en medio va al revés, como en las de verdad.
   PILA, PAQ, CAJA: las medidas de cada dibujo; u: cuánto mide, en el dibujo, lo ancho de una pila. */
const PILA = { w: 383, h: 1324 }, PAQ = { w: 860, h: 1491, x: [244, 616], y: 859.5 }, CAJA = { w: 947, h: 963, x: [182.5, 473, 763], y: 484, ranura: 267 };
const PI = {
  tele: { caja: [0, 0, 988, 412], u: 36.5, P: [[52, 90], [161, 90], [270, 90]], C: [[84, 322], [236, 322]], luz: { x: [372, 980], y: [26, 92] }, guia: [344, 356], T: [384, 204], da: 50, s: [33, 33, 36] },
  cel: { caja: [0, 0, 560, 640], u: 38, P: [[56, 94], [164, 94], [272, 94]], C: [[100, 336], [260, 336]], luz: { x: [392, 552], y: [30, 120], cae: 330 }, guia: [346, 360], T: [20, 486], da: 46, s: [29, 29, 31] }
};
// Una guirnalda: el cable cuelga en ondas y lleva sus focos. prende(k): de apagada a prendida.
function guirnalda(p, [x0, x1], y, ondas, n, panza, id) {
  const w = (x1 - x0) / ondas, f = x => { const q = ((x - x0) % w) / w; return y + 4 * panza * q * (1 - q); }; let d = `M${r1(x0)} ${r1(y)}`; for (let i = 0; i < ondas; i++) d += `q${r1(w / 2)} ${r1(2 * panza)} ${r1(w)} 0`;
  traza(p, d, 'rx-cable'); const L = Array.from({ length: n }, (_, i) => { const x = x0 + (i + .5) * (x1 - x0) / n, yy = f(x) + 6; const halo = circulo(p, r1(x), r1(yy), 21, 'rx-halo-luz', { style: `fill:url(#${id})` }), b = circulo(p, r1(x), r1(yy), 5.4, 'rx-foco'); return { halo, b }; });
  return k => L.forEach((q, i) => { const o = va(k, .03 * i, .03 * i + .3); tinte(q.halo, o); q.b.classList.toggle('es-prendido', o > .5); });
}
const pilas = pasos(3, {
  caja: modo => elige(PI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PI, modo), hora = reloj(modo, [1.4, 4.4, 8]), alPaso = conPasos(svg, [2, 2.6, 4.4]), { u } = o, k = u / PILA.w, kc = u * 1.062 / CAJA.ranura, kp = 1.2 * k, ph = PILA.h * k, id = unico('luz'), gr = crea('radialGradient', { id }, capa); [[0, .95], [.3, .5], [1, 0]].forEach(([q, a]) => crea('stop', { offset: q, 'stop-color': '#ffd97a', 'stop-opacity': a }, gr));
    const { x: [lx0, lx1], y: [l1, l2] } = o.luz, [g1, g2] = o.guia, borde = [0, 1].map(i => o.C[i][0] + CAJA.w * kc / 2 - 2), yc = o.C[0][1], W = crea('g', {}, capa), S = [crea('g', {}, capa), crea('g', {}, capa)];
    // el cable de la primera caja pasa por detrás de la segunda y sube a la guirnalda de arriba; el de la segunda, a la de abajo
    traza(W, `M${r1(borde[0])} ${yc - 22}H${g1 - 10}Q${g1} ${yc - 22} ${g1} ${yc - 32}V${l1 + 10}Q${g1} ${l1} ${g1 + 10} ${l1}H${lx0}`, 'rx-cable'); const W2 = crea('g', {}, capa); traza(W2, `M${r1(borde[1])} ${yc + 26}H${g2 - 10}Q${g2} ${yc + 26} ${g2} ${yc + 16}V${l2 + 10}Q${g2} ${l2} ${g2 + 10} ${l2}H${lx0}`, 'rx-cable');
    const ondas = modo === 'cel' ? 1 : 3, focos = modo === 'cel' ? 5 : 15, G = [guirnalda(S[0], [lx0, lx1], l1, ondas, focos, modo === 'cel' ? 30 : 22, id), guirnalda(S[1], [lx0, lx1], l2, ondas, focos, modo === 'cel' ? 30 : 22, id)];
    const C = o.C.map(([x, y]) => { const g = crea('g', {}, capa); img(g, 'redox-caja', x - CAJA.w * kc / 2, y - CAJA.h * kc / 2, CAJA.w * kc, CAJA.h * kc); return g; }), P = o.P.map(([x, y]) => { const g = crea('g', {}, capa); img(g, 'redox-paquete', x - PAQ.w * kp / 2, y - PAQ.h * kp / 2, PAQ.w * kp, PAQ.h * kp); return g; });
    const pila = crea('g', {}, capa), Z = Array.from({ length: 6 }, (_, i) => { const a = i >> 1, b = i % 2, j = i / 3 | 0, m = i % 3, g = crea('g', {}, pila); img(g, 'redox-pila', -u / 2, -ph / 2, u, ph); const [px, py] = o.P[a], [cx, cy] = o.C[j]; return { g, a, de: [px + (PAQ.x[b] - PAQ.w / 2) * kp, py + (PAQ.y - PAQ.h / 2) * kp], a_: [cx + (CAJA.x[m] - CAJA.w / 2) * kc, cy], giro: m === 1 ? 180 : 0 }; });
    const T = renglones(capa, o.T, o.da, o.s[0], [['1 paquete: falta 1 pila'], ['2 paquetes: sobra 1 pila'], [[['3', R], [' paquetes y '], ['2', R], [' cajas:']]], ['no falta ni sobra ninguna', N_]]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const [a, b, c] = [0, 1, 2].map(i => hora(e, i)), sale = [a - .1, a - .45, b - .8, c - .9, c - 2.3, c - 2.65], DUR = .8, V = [1, va(b, 0, .5), va(c, 1.5, 2)], K = [1, va(c, 0, .5)];
      P.forEach((g, i) => { tinte(g, V[i]); lleva(g, 0, -16 * (1 - V[i])); }); C.forEach((g, i) => { tinte(g, K[i]); }); tinte(S[1], K[1]); tinte(W2, K[1]);
      Z.forEach((q, i) => { const t = sale[i], h = entre(t, 0, DUR), y = h < .22 ? -12 * Math.sin(Math.PI * h / .44) : mezcla(-12, q.a_[1] - q.de[1], ((h - .22) / .78) ** 2); tinte(q.g, V[q.a]); lleva(q.g, mezcla(q.de[0], q.a_[0], va(h, .1, .9)), q.de[1] - 16 * (1 - V[q.a]) + (t > 0 ? y : 0), q.giro * va(h, .2, .85)); });
      G[0](b - 1.7); G[1](c - 3.5); T[0](va(a, 1.4, 1.9)); T[1](va(b, 2, 2.5)); T[2](va(c, 3.6, 4.1)); T[3](va(c, 4, 4.5));
    }, corre };
  }
});

/* ---------- 8 · Paso 5: que no sobre ningún electrón ---------- */
const FI = {
  tele: { caja: [0, 0, 988, 412], f: { x: 10, w: 60, yA: 40, yE: 104, yL: 268, yB: 332, r: 26, re: 14, st: 27 }, T: [[420, 62], [420, 262]], da: 68, s: 47, sm: 28 },
  cel: { caja: [0, 0, 560, 690], f: { x: 30, w: 82, yA: 42, yE: 110, yL: 268, yB: 336, r: 29, re: 15, st: 29 }, T: [[20, 482], [20, 608]], da: 54, s: 33, sm: 27 }
};
const filas = pasos(3, {
  caja: modo => elige(FI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(FI, modo), hora = reloj(modo, [1.4, 4.6, 7]), alPaso = conPasos(svg, [2.2, 1.2, 1.2]), F = hileras(capa, o.f, [0, 1, 2].map(() => [['C'], 2, 4]), [0, 1].map(() => [['Fe'], 3, 3, 0]));
    const y = o.f.yB + o.f.r + 8, [x0, x1] = [F.B[0].xc - 30, F.B[1].xc + 62]; traza(capa, `M${r1(x0)} ${y}v9H${r1(x1)}v-9`, 'rx-tope'); di(capa, (x0 + x1) / 2, y + 11 + o.sm, 'los 2 de un Fe_{2}O_{3}', o.sm, FINA);
    const L = [['C^{+2} → C^{+4} + 2e^{−}', '3', [['3', R], ['C^{+2} → '], ['3', R], ['C^{+4} + 6e^{−}']]], ['Fe^{+3} + 3e^{−} → Fe^{0}', '2', [['2', R], ['Fe^{+3} + 6e^{−} → '], ['2', R], ['Fe^{0}']]]].map(([a, n, b], i) => { const [x, y0] = o.T[i], [f] = [di(capa, x, y0, [[a], [` × ${n}`, R]], o.s, '', 'start')]; return { f, b: di(capa, x, y0 + o.da, b, o.s, '', 'start') }; }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w] = [0, 1, 2].map(i => hora(e, i)); F.pone({ k: c => cae(u - .1 - .24 * c) }); L.forEach((q, i) => { q.f.p[0](1); q.f.p[1](va(v, .5 * i, .5 * i + .5)); q.b(va(w, .5 * i, .5 * i + .5)); }); }, corre };
  }
});

/* ---------- 9 · Paso 6: a la ecuación ---------- */
/* Arriba, la mitad de quien suelta; abajo, la de quien recibe, como en las filas, y la ecuación en medio: los 3 bajan y el 2 sube, sin pasar sobre nada. */
// El número baja, camina y se asienta; nunca en diagonal. Regresa cuánto lleva andado.
function viaja(g, [x0, y0], ym, [x1, y1], k) { const a = Math.abs(ym - y0), b = Math.abs(x1 - x0), c = Math.abs(y1 - ym), d = clamp(k, 0, 1) * (a + b + c); lleva(g, d <= a ? x0 : d >= a + b ? x1 : x0 + Math.sign(x1 - x0) * (d - a), d <= a ? y0 + Math.sign(ym - y0) * d : d >= a + b ? ym + Math.sign(y1 - ym) * (d - a - b) : ym); return d; }
const SEMI = [[['3', 'C^{+2}'], ['→'], ['3', 'C^{+4}'], ['+'], ['', '6e^{−}']], [['2', 'Fe^{+3}'], ['+'], ['', '6e^{−}'], ['→'], ['2', 'Fe^{0}']]], MIDE = { 'C^{+2}': 1.414, 'C^{+4}': 1.414, '6e^{−}': 1.545, 'Fe^{+3}': 1.877, 'Fe^{0}': 1.487 };
const RG = {
  tele: { caja: [0, 0, 988, 412], x: 494, y: [46, 400], s: 46, c: [480, 224], se: 66, ym: [122, 332], nota: 296, sn: 31 },
  cel: { caja: [0, 0, 560, 420], x: 280, y: [38, 404], s: 37, c: [272, 214], se: 43, ym: [112, 328], nota: 278, sn: 28 }
};
const regresan = pasos(3, {
  caja: modo => elige(RG, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(RG, modo), hora = reloj(modo, [1.4, 5, 8.4]), alPaso = conPasos(svg, [3, 2.4, 1.6]), { s, se } = o, S = ecuacion(capa, o.c, se, HIERRO, { hueco: .68, sep: .26 }), Y = o.c[1];
    // las dos semirreacciones, ya multiplicadas; de cada una, dónde quedó su número
    const Q = SEMI.map((L, i) => { const t = L.map(([n, f]) => f ? (n ? .6 : 0) + MIDE[f] : ANCHO[n] + .5), T = t.reduce((a, b) => a + b, 0), N = []; let x = o.x - T * s / 2; L.forEach(([n, f], j) => { const w = t[j] * s; if (!f) di(capa, x + w / 2, o.y[i], n, s, FINA); else { if (n) { di(capa, x + .3 * s, o.y[i], n, s, R); N.push([x + .3 * s, o.y[i]]); } di(capa, x + (n ? .6 : 0) * s, o.y[i], f, s, '', 'start'); } x += w; }); return N; });
    const num = (n, de, ym, a, t) => { const g = crea('g', {}, capa), f = di(g, 0, 0, n, se, R); return u => { const k = va(u, t, t + 1.9), d = viaja(g, de, ym, a, k); tinte(g, va(d / s, .45, .9)); f.t.style.fontSize = `${r1(mezcla(s, se, entre(k, .1, .8)))}px`; }; }, lugar = i => [S[i].coef - .3 * se, Y];
    const tres = [num('3', Q[0][1], o.ym[0], lugar(3), .1), num('3', Q[0][0], o.ym[0], lugar(1), .7)], dos = num('2', Q[1][1], o.ym[1], lugar(2), .1), sub = S[0].at[0] + .5485 * se + .195 * se, aro = traza(capa, `M${r1(sub - .2 * se)} ${r1(Y + .29 * se)}h${r1(.4 * se)}`, 'rx-aro');
    const nota = di(capa, S[0].x0 + .68 * se - 4, o.nota, 'ya trae 2 Fe: lleva 1 y no se escribe', o.sn, '', 'start'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w] = [0, 1, 2].map(i => hora(e, i)); tres.forEach(f => f(u)); dos(v); tinte(aro, va(w, 0, .4)); nota(va(w, .5, 1)); }, corre };
  }
});

/* ---------- 10 · Paso 7: cada CO se lleva un oxígeno ---------- */
/* Radios y distancias, a una misma escala (k puntos por ångström): C–O, 1.13 en el CO y 1.16 en el CO₂. Cada oxígeno va derecho a su CO: ninguno cruza a otro. */
const CU = {
  tele: { caja: [0, 0, 988, 412], k: 39, fe: [[44, 136], [44, 262]], o: [[92, 70], [98, 199], [92, 328]], co: 330, eq: [712, 54], se: 40, T: [[480, 142], [480, 250], [480, 358]], da: 46, s: 36 },
  cel: { caja: [0, 0, 560, 690], k: 39, fe: [[64, 130], [64, 256]], o: [[112, 64], [118, 193], [112, 322]], co: 400, eq: [280, 434], se: 39, T: [[20, 500], [20, 590], [20, 650]], da: 42, s: 31 }
};
const cuadra = pasos(3, {
  caja: modo => elige(CU, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CU, modo), hora = reloj(modo, [1.4, 5, 7.4]), alPaso = conPasos(svg, [2.9, 1.2, 1]), { k } = o, rO = .68 * k, rC = .66 * k, rF = .88 * k, B = (p, q, r, x, y) => { const g = atomo(p, q, r); lleva(g, x, y); return g; }, [f1, f2] = o.fe, ym = (f1[1] + f2[1]) / 2;
    const F = o.fe.map(([x, y]) => B(capa, 'Fe', rF, x, y)), M = o.o.map(([x, y]) => { const g = crea('g', {}, capa), der = B(g, 'O', rO, 1.13 * k, 0); B(g, 'C', rC, 0, 0); lleva(g, o.co, y); return { g, der, y }; }), O_ = o.o.map(([x, y]) => ({ g: B(capa, 'O', rO, x, y), x, y }));
    ecuacion(capa, o.eq, o.se, HIERRO, { hueco: [0, .62, .62, .62], sep: .26 }).forEach((q, i) => { const n = [0, 3, 2, 3][i]; if (n) di(capa, q.coef - .3 * o.se, o.eq[1], String(n), o.se, R); });
    const V = modo === 'cel' ? [[di(capa, ...o.T[0], 'O:  3 + 3 = 6', o.s, '', 'start'), di(capa, o.T[0][0], o.T[0][1] + o.da, 'y del otro lado, 3 × 2 = 6', o.s, '', 'start')], [di(capa, ...o.T[1], 'Fe: 2 y 2.  C: 3 y 3', o.s, '', 'start')], [di(capa, ...o.T[2], 'electrones: 6 y 6', o.s, '', 'start')]]
      : [[di(capa, ...o.T[0], 'O:  3 + 3 = 6', o.s, '', 'start'), di(capa, o.T[0][0], o.T[0][1] + o.da, 'y del otro lado, 3 × 2 = 6', o.s, '', 'start')], [di(capa, ...o.T[1], 'Fe:  2 y 2', o.s, '', 'start'), di(capa, o.T[1][0], o.T[1][1] + o.da, 'C:  3 y 3', o.s, '', 'start')], [di(capa, ...o.T[2], 'electrones:  6 y 6', o.s, '', 'start')]]; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const [u, v, w] = [0, 1, 2].map(i => hora(e, i)); O_.forEach((q, i) => { const t = .1 + .45 * i, x = va(u, t, t + 1.5); lleva(q.g, mezcla(q.x, o.co - 1.16 * k, x), q.y); lleva(M[i].der, mezcla(1.13, 1.16, x) * k, 0); });
      const j = va(u, 2, 2.8); F.forEach((g, i) => lleva(g, o.fe[i][0], mezcla(o.fe[i][1], ym + (i ? 1 : -1) * .96 * rF, j))); V[0].forEach((f, i) => f(va(v, .45 * i, .45 * i + .5))); V[1].forEach((f, i) => f(va(w, .3 * i, .3 * i + .5))); V[2].forEach(f => f(va(w, .7, 1.2)));
    }, corre };
  }
});

/* ---------- 11 · Gana oxígeno, gana hidrógeno ---------- */
/* El que jala más se queda con los electrones del enlace: el oxígeno le quita dos al carbono; cada hidrógeno le da el suyo al nitrógeno. */
const GA = {
  tele: { caja: [0, 0, 988, 412], L: 34, r: 21, re: 9.5, st: 28, C: { y0: 160, x: 200, o: 126, va: 274, de: 372, cero: [26, 470] }, N: { y0: 160, x: 690, h: [782, 850, 918], de: 1010, cero: [540, 980] }, T: [[248, 318], [758, 318]], da: 41, s: 33, al: [494, 408] },
  cel: { caja: [0, 0, 560, 860], L: 44, r: 22, re: 9.5, st: 28, C: { y0: 200, x: 190, o: 112, va: 268, de: 430, cero: [26, 548] }, N: { y0: 530, x: 150, h: [260, 328, 396], de: 510, cero: [26, 548] }, T: [[280, 352], [280, 736]], da: 42, s: 31, al: [280, 842] }
};
const gana = pasos(3, {
  caja: modo => elige(GA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(GA, modo), hora = reloj(modo, [1.4, 6, 10.6]), alPaso = conPasos(svg, [3.8, 4.2, 1]), { L, r, re, st, C, N } = o; linea0(capa, C.cero, C.y0, 24); linea0(capa, N.cero, N.y0, 24);
    const E = crea('g', {}, capa), uno = (q, l, c = '') => { const g = crea('g', {}, capa), R_ = q === 'H' ? .86 * r : r; atomo(g, q, R_); return { g, t: cifra(g, l * (R_ + 7), l ? .35 * st : -R_ - 8, st, `rx-halo ${c}`, l > 0 ? 'start' : l ? 'end' : 'middle') }; }, pone = (a, x, y0, h) => { lleva(a.g, x, y0 - h * L); escribe(a.t, signo(redondo(h))); };
    const fijo = uno('O', -1), cc = uno('C', -1, N_), nuevo = uno('O', 1), nn = uno('N', -1, N_), H = N.h.map(() => uno('H', 0)), e2 = [0, 1].map(() => electron(E, re)), e3 = [0, 1, 2].map(() => electron(E, re));
    const T = [[['CO → CO_{2}: gana oxígeno'], ['sube: se oxida', N_]], [['N_{2} → NH_{3}: gana hidrógeno'], ['baja: se reduce', N_]]].map((q, i) => renglones(capa, o.T[i], o.da, o.s, q, 'middle')), al = di(capa, ...o.al, 'si lo pierde, es al revés', o.s, FINA); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const [u, v, w] = [0, 1, 2].map(i => hora(e, i)), llega = va(u, .1, 1.2), q = [va(u, 1.5, 2.3), va(u, 2.1, 2.9)], k = q[0] + q[1]; pone(fijo, C.o, C.y0, -2); pone(cc, C.x, C.y0, 2 + k); pone(nuevo, mezcla(C.de, C.va, llega), C.y0, -k);
      e2.forEach((g, i) => { const y0 = C.y0 - 2 * L, y1 = C.y0 - (-k) * L - r - re - 2 - i * 2.1 * re; tinte(g, u > 1.3 + .6 * i ? 1 - va(u, 3.1, 3.5) : 0); lleva(g, mezcla(C.x + r, C.va, va(q[i], 0, .6)), mezcla(y0 + (i ? 8 : -8), y1, va(q[i], .35, 1))); });
      const z = [0, 1, 2].map(i => va(v, 1.3 + .7 * i, 2 + .7 * i)), s = z[0] + z[1] + z[2]; pone(nn, N.x, N.y0, -s); H.forEach((a, i) => { const x = mezcla(N.h[i] + (N.de - N.h[0]), N.h[i], va(v, .05 + .12 * i, 1 + .12 * i)); pone(a, x, N.y0, z[i]); tinte(a.g, v > 0 ? 1 - va(x, o.caja[2] - 62, o.caja[2] - 24) : 0); });
      e3.forEach((g, i) => { const t = z[i], x0 = N.h[i], yN = N.y0 + s * L; tinte(g, t > 0 ? 1 - va(v, 3.6, 4) : 0); lleva(g, mezcla(x0, N.x, va(t, .15, 1)), mezcla(N.y0 + .86 * r + re + 2, yN - r - re - 2 - i * 2.1 * re, va(t, .4, 1))); });
      T[0].forEach((f, i) => f(va(u, 3 + .4 * i, 3.5 + .4 * i))); T[1].forEach((f, i) => f(va(v, 3.5 + .4 * i, 4 + .4 * i))); al(va(w, 0, .6));
    }, corre };
  }
});

/* ---------- 12 · Cobre en ácido nítrico ---------- */
const MATRAZ = 620 / 944, NI = {
  tele: { caja: [0, 0, 988, 412], m: [4, 8, 400], f: { x: 292, w: 74, yA: 50, yE: 118, yL: 246, yB: 312, r: 27, re: 14, st: 27, lado: false }, otros: [[477, 500], [551, 574]], T: [[366, 404], [537, 404]], U: [[664, 74], [664, 196]], da: 46, s: [28, 32] },
  cel: { caja: [0, 0, 560, 746], m: [0, 24, 360], f: { x: 252, w: 72, yA: 50, yE: 118, yL: 242, yB: 308, r: 27, re: 14, st: 27, lado: false }, otros: [[432, 454], [504, 526]], T: [[326, 404], [490, 404]], U: [[20, 482], [20, 600]], da: 44, s: [26, 31] }
};
const nitrogenos = pasos(4, {
  caja: modo => elige(NI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(NI, modo), hora = reloj(modo, [1.4, 5, 7.6, 10.4]), alPaso = conPasos(svg, [2.8, 1, 1, 1.4]), [mx, my, mh] = o.m, mw = mh * MATRAZ; img(capa, 'redox-nitrico-antes', mx, my, mw, mh); const des = crea('g', {}, capa); img(des, 'redox-nitrico-despues', mx, my, mw, mh);
    const F = hileras(capa, o.f, [[['Cu'], 2, 2]], [[['N'], 1, 5, 4], [['N'], 1, 5, 4]]), { f } = o, [D] = F.D, Z = o.otros.map(([x]) => { const g = crea('g', {}, capa); lleva(g, x, f.yB); atomo(g, 'N', f.r); escribe(cifra(g, 0, f.r + .95 * f.st, f.st), '+5'); return g; });
    const [s1, s2] = o.s, T = [di(capa, ...o.T[0], 'NO_{2}, gas café', s1, FINA), di(capa, ...o.T[1], 'con el Cu', s1, FINA)], A = renglones(capa, o.U[0], o.da, s2, [['cambian 2 N'], ['y otros 2 siguen en +5']]), B = renglones(capa, o.U[1], o.da, s2, [[[['2 + 2 = '], ['4', R], [' HNO_{3}']], N_], ['El Cu va con los 2', FINA], ['que no cambian:', FINA], ['Cu(NO_{3})_{2}']]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w, z] = [0, 1, 2, 3].map(i => hora(e, i)); const sal = c => va(u, .2 + .3 * c, .9 + .3 * c); tinte(des, va(u, 1.4, 3.6)); F.pone({ k: c => cae(u - 1.7 - .3 * c), sale: sal }); escribe(D.num, signo((sal(0) > .6) + (sal(1) > .6))); tinte(D.t, va(u, 0, .4)); F.B.forEach(b => tinte(b.t, va(u, 1, 1.5))); Z.forEach((g, i) => lleva(g, mezcla(...o.otros[i], va(w, 0, .8)), f.yB)); T[0](va(v, 0, .5)); T[1](va(w, 0, .5)); A.forEach((g, i) => g(va(i ? w : v, .3, .8))); B.forEach((g, i) => g(va(z, .3 * i, .3 * i + .5))); }, corre };
  }
});

/* ---------- 13 · La plata vuelve a brillar ---------- */
const PLATA = .495, PL = {
  tele: { caja: [0, 0, 988, 412], d: [0, 6, 396], f: { x: 440, w: 54, yA: 34, yE: 92, yL: 226, yB: 282, r: 25, re: 12.5, st: 25, ladoB: false }, T: [[778, 62], [778, 246]], da: 44, s: 30, eq: [494, 396], se: 48, cu: [.16, .86] },
  cel: { caja: [0, 0, 560, 860], d: [40, 4, 480], f: { x: 42, w: 78, yA: 346, yE: 412, yL: 546, yB: 608, r: 29, re: 14, st: 28, ladoB: false }, T: [[20, 712], [20, 754]], da: 0, s: 29, eq: [280, 832], se: 42, cu: [.16, .86] }
};
const SULFURO = [[['Ag', 2], ['S']], '+', [['Al']], '→', [['Ag']], '+', [['Al', 2], ['S', 3]]];
const plata = pasos(4, {
  caja: modo => elige(PL, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PL, modo), hora = reloj(modo, [1.4, 5, 8, 11]), alPaso = conPasos(svg, [2.8, 1, 2.4, 1]), [dx, dy, dw] = o.d, dh = dw * PLATA, id = unico('plata'); img(capa, 'redox-plata-antes', dx, dy, dw, dh);
    // el brillo avanza a lo largo de la cuchara
    const gr = crea('linearGradient', { id: `${id}-g` }, capa); [[0, 1], [.8, 1], [1, 0]].forEach(([q, a]) => crea('stop', { offset: q, 'stop-color': '#fff', 'stop-opacity': a }, gr)); const m = crea('mask', { id, maskUnits: 'userSpaceOnUse', x: dx - 2 * dw, y: dy, width: 4 * dw, height: dh }, capa), paso = crea('rect', { y: dy, width: 1.5 * dw, height: dh, class: 'rx-mascara', style: `fill:url(#${id}-g)` }, m); img(crea('g', { mask: `url(#${id})` }, capa), 'redox-plata-despues', dx, dy, dw, dh);
    const F = hileras(capa, o.f, [0, 1].map(() => [['Al'], 3, 3]), [0, 1, 2].map(() => [['Ag', 'S', 'Ag'], 2, 1, 0])), S = ecuacion(capa, o.eq, o.se, SULFURO, { hueco: [.62, .62, .62, 0], sep: .28 }), n = ['3', '2', '6', ''].map((q, i) => q ? di(capa, S[i].coef - .3 * o.se, o.eq[1], q, o.se, R) : null);
    const T = modo === 'cel' ? [[di(capa, ...o.T[0], 'Al: 0 → +3, pierde 3', o.s, '', 'start')], [di(capa, ...o.T[1], 'Ag: +1 → 0, gana 1; son 2', o.s, '', 'start')]] : [renglones(capa, o.T[0], o.da, o.s, [['Al: 0 → +3'], ['pierde 3']]), renglones(capa, o.T[1], o.da, o.s, [['Ag: +1 → 0'], ['gana 1, y son 2']])]; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const [u, v, w, z] = [0, 1, 2, 3].map(i => hora(e, i)), q = va(u, .1, 2.6); pon(paso, { x: r1(dx - 1.5 * dw + dw * mezcla(o.cu[0], o.cu[1] + .32, q)) }); const ve = (i, mas) => i ? va(w, mas, mas + .4) : va(v, 0, .5);
      F.pone({ vd: i => ve(i, 0), vb: j => ve(j, .2 * j), k: c => cae(w - .9 - .2 * c) }); T.forEach((L, i) => L.forEach((f, j) => f(va(v, .4 + .5 * i + .25 * j, .9 + .5 * i + .25 * j)))); n.forEach((f, i) => f && f(va(z, .25 * i, .25 * i + .5))); }, corre };
  }
});

/* ---------- 15 · Que no sobre ninguno ---------- */
/* da, toma: [símbolos, electrones, su número, el número al terminar]; f: la fórmula en la ecuación; sale: el producto, su coeficiente por cada uno de los que reciben. */
const JUEGO = [
  { f: 'Na, Cl_2', dice: 'Sodio y cloro', da: [['Na'], 1, 1], toma: [['Cl', 'Cl'], 2, 0, -1], D: 'Na', T: 'Cl_{2}', P: 'NaCl', por: a => a, max: [6, 3], w: 62 },
  { f: 'Al, Cl_2', dice: 'Aluminio y cloro', da: [['Al'], 3, 3], toma: [['Cl', 'Cl'], 2, 0, -1], D: 'Al', T: 'Cl_{2}', P: 'AlCl_{3}', por: a => a, max: [4, 6], w: 46 },
  { f: 'H_2, N_2', dice: 'Hidrógeno y nitrógeno', da: [['H', 'H'], 2, 1], toma: [['N', 'N'], 6, 0, -3], D: 'H_{2}', T: 'N_{2}', P: 'NH_{3}', por: (a, b) => 2 * b, max: [6, 2], w: 46 },
  { f: 'Al, O_2', dice: 'Aluminio y oxígeno', da: [['Al'], 3, 3], toma: [['O', 'O'], 4, 0, -2], D: 'Al', T: 'O_{2}', P: 'Al_{2}O_{3}', por: (a, b) => 2 * b / 3, max: [5, 4], w: 37 }
];
const EM = {
  tele: { caja: [0, 0, 988, 412], past: [[64, 26, 112], [192, 26, 112], [320, 26, 112], [444, 26, 104]], f: { x: 86, yA: 112, yE: 168, yL: 292, yB: 348, r: 20, re: 11, st: 23 }, bot: [[34, 140], [34, 320]], T: [700, 128], da: [52, 74, 78], s: [32, 36, 35], ancho: 594 },
  cel: { caja: [0, 0, 560, 690], past: [[70, 28, 124], [210, 28, 124], [350, 28, 124], [486, 28, 116]], f: { x: 74, yA: 112, yE: 170, yL: 302, yB: 360, r: 20, re: 11, st: 23 }, bot: [[32, 141], [32, 331]], T: [20, 470], da: [46, 62, 70], s: [30, 33, 33], ancho: 482 }
};
const mcd = (a, b) => b ? mcd(b, a % b) : a;
const empareja = {
  inicio: { q: 1, a: 1, b: 1, n: 0, m: 0 }, final: { q: 1, a: 1, b: 1, n: 2, m: 0 },   // a, b: cuántos sueltan y cuántos reciben; n: los electrones que ya cayeron; m: cuánto lleva cayendo el que sigue. final: como sale impreso
  caja: modo => elige(EM, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(EM, modo), P = JUEGO.map((j, i) => pastilla(capa, svg, ...o.past[i].slice(0, 2), o.past[i][2], 46, j.f, j.dice, () => ({ q: i, a: 1, b: 1, n: 0, m: 0 }))), zona = crea('g', {}, capa); let F = null, cual = '';
    const pica = (x, y, mas, k, dice) => { const g = crea('g', { transform: `translate(${x} ${y})`, class: 'rx-mas' }, capa); circulo(g, 0, 0, 30, 'q-toca'); circulo(g, 0, 0, 20, 'rx-mas__b'); traza(g, mas ? 'M-9 0H9M0 -9V9' : 'M-9 0H9', 'rx-mas__s'); return boton(g, svg, dice, e => { const j = JUEGO[e.q], v = clamp(e[k] + (mas ? 1 : -1), 1, j.max[k === 'a' ? 0 : 1]); return v === e[k] ? {} : { [k]: v, n: Math.min(e.n, Math.min((k === 'a' ? v : e.a) * j.da[1], (k === 'b' ? v : e.b) * j.toma[1])), m: 0 }; }); };
    o.bot.forEach(([x, y], i) => { const k = i ? 'b' : 'a', q = i ? 'abajo' : 'arriba'; pica(x, y - 31, true, k, `Poner uno ${q}`); pica(x, y + 31, false, k, `Quitar uno de ${q}`); });
    const [tx, ty] = o.T, [d1, d2, d3] = o.da, [s1, s2, s3] = o.s, sueltan = cifra(capa, tx, ty, s1, '', 'start'), reciben = cifra(capa, tx, ty + d1, s1, '', 'start'), dice = cifra(capa, tx, ty + d1 + d2, s2, '', 'start'), eq = crea('g', {}, capa); let eqs = '';
    return { pinta(e) {
      const j = JUEGO[e.q], na = e.a * j.da[1], nb = e.b * j.toma[1], id = `${e.q} ${e.a} ${e.b}`; P.forEach((f, i) => f(i === e.q));
      if (cual !== id) { cual = id; zona.replaceChildren(); const w = Math.min(j.w, o.ancho / Math.max(j.max[0] * j.da[1], j.max[1] * j.toma[1])), r = Math.min(o.f.r, w * j.da[1] * .46, w * j.toma[1] * .46), cabe = ([Q, n]) => 2 * medio(Q, r) + 1.25 * o.f.st + 13 <= n * w; F = hileras(zona, { ...o.f, w, r, re: Math.min(o.f.re, w * .36), lado: cabe(j.da), ladoB: cabe(j.toma) },   // el número va al lado sólo si cabe antes del que sigue
        Array.from({ length: e.a }, () => j.da), Array.from({ length: e.b }, () => j.toma)); }
      F.pone({ k: c => c < e.n ? 1 : c === e.n ? cae(e.m, .3) : 0 });
      escribe(sueltan, `arriba sueltan ${na}`); escribe(reciben, `abajo caben ${nb}`); const d = na - nb, ya = e.n >= Math.min(na, nb), N = Math.abs(d); escribe(dice, !ya ? '' : !d ? 'no falta ni sobra' : d < 0 ? `${N === 1 ? 'falta' : 'faltan'} ${N}` : `${N === 1 ? 'sobra' : 'sobran'} ${N}`); dice.classList.toggle(N_, !d);
      const k = mcd(e.a, e.b), a = e.a / k, b = e.b / k, c = j.por(a, b), q = !d && ya ? `${a}|${b}|${c}|${e.q}` : ''; if (q !== eqs) { eqs = q; eq.replaceChildren(); if (q) { const f = v => v > 1 ? [[String(v), R]] : []; di(eq, tx, ty + d1 + d2 + d3, [...f(a), [`${j.D} + `], ...f(b), [`${j.T} → `], ...f(c), [j.P]], s3, '', 'start'); } }
    }, corre(e, seg) { const j = JUEGO[e.q], tope = Math.min(e.a * j.da[1], e.b * j.toma[1]); if (e.n >= tope) return null; if (sinMovimiento.matches) return { n: tope, m: 0 }; const m = e.m + seg; return m >= .3 ? { n: e.n + 1, m: 0 } : { m }; } };
  }
};

const PIEZAS = { horno, cambia, puente, agente, mitades, pilas, filas, regresan, cuadra, gana, nitrogenos, plata, empareja };
arranca(PIEZAS); alImprimir(PIEZAS);
