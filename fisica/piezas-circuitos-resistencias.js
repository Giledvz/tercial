/* piezas-circuitos-resistencias.js — los dibujos de «Los circuitos de resistencias» (Física, semana 27). El motor es
   assets/js/piezas.js.

   Una sola idea manda: cada resistencia es un rectángulo; de alto, su voltaje, y de ancho, su corriente. En serie se apilan y en paralelo
   van lado a lado, así que el rectángulo completo es el de la equivalente, R_e = alto ÷ ancho, y sus cuadritos son los watts. El circuito
   va dibujado a esa misma escala: cada cable acostado es un mismo voltaje. Los puntos son electrones: van del − al +, por fuera de la
   batería, igual de separados en todos los cables y más rápido donde hay más corriente. En el enchufe, que es corriente alterna, van y
   vienen. Nada va a ojo:

     casa       cuatro cuartos entre los dos cables que llegan de la calle: se apaga uno y los demás siguen;
     navidad    veinte focos en un solo camino: uno se funde y se apagan todos;
     caja       2 + 6 Ω, 12 y 24 Ω en paralelo y una de 8 Ω: afuera, siempre 1.5 A;
     dos        12 V con 2 y 6 Ω: en serie, 1.5 A, 3 y 9 V; en paralelo, 6 y 2 A; abre, con sus interruptores;
     cuenta     cuatro contadores en el mismo camino: siempre la misma cuenta;
     suma       los tres altos suman V; inversos, con 1 V, los anchos son 1/R; cruz, con R₁R₂ volts, los anchos son R₂ y R₁;
     crece      2, 4 y 6 Ω en serie: 6, 2 y 1 A; tres, 9 V con 10, 20 y 30 Ω: 0.15 A;
     puntas     el voltímetro marca 12 V en cualquiera de las ramas; ramas, 3, 4 y 6 Ω: 4 + 3 + 2 = 9 A;
     reduce     por pedazos: el rectángulo de afuera no cambia; una de 10 Ω son tres de 30 en paralelo, y así con las demás;
     iguales    30 Ω entre cuántas son; mixto, 3 Ω con 4 y 12 en paralelo: 6 y 6 V, 2, 1.5 y 0.5 A;
     area       la potencia: V I, I R por I y V por V/R; ambos, 4.5 y 13.5 W, 72 y 24 W; uno, el calor de cada una;
     pastilla   10 + 10 = 20 A contra 15 A; regla, en serie a la derecha de la mayor y en paralelo a la izquierda de la menor;
     medidores  el amperímetro marca el ancho y el voltímetro el alto; corto, el amperímetro en paralelo;
     milis      9 V con dos de 1,500 Ω, café, verde y rojo: 3 mA; enchufados y aparatos, los dos puntos del mismo enchufe. */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, acerca, circulo, cota, flecha, grupo, linea, lleva, mezcla, miles, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { claro, con, der, entre, izq, seVe, va, vuelve } from './escena.js?v=20261228';

// Las ilustraciones de esta lección y las que ya estaban en otras: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'circuitos-bateria-coche': { de: [630, 407], mas: [61.7, 1.7], menos: [569.5, 1.7] },
  'circuitos-bateria-9v': { de: [220, 388], mas: [51.0, 6.3], menos: [157.7, 1.3] },
  'circuitos-cafetera': { de: [291, 412] },
  'circuitos-refrigerador': { de: [210, 470] },
  'circuitos-pastilla': { de: [169, 581], arriba: [84.4, 23.2], abajo: [84.4, 559.2] },
  'circuitos-pastilla-botada': { de: [169, 581], arriba: [84.8, 23.6], abajo: [84.8, 559.6] },
  'circuitos-multimetro': { de: [331, 590], p0: [47.2, 68.0], p1: [284.0, 176.4], negra: [93.6, 498.0], roja: [235.2, 498.4] },
  'circuitos-foquito': { de: [88, 321], vidrio: [43.5, 103.2], punta: [43.7, 319.7], orilla: [43.5, 206.1], filamento: [43.5, 104.0] },
  'circuitos-enchufe': { de: [248, 384], arriba: [122.2, 115.8], abajo: [122.2, 264.4] },
  'circuitos-casa-por-dentro': { de: [1172, 767], r0: [67.2, 98.4], r1: [568.0, 389.6], b0: [602.4, 98.4], b1: [1104.8, 389.6], c0: [67.2, 414.4], c1: [568.0, 736.8], s0: [602.4, 414.4], s1: [1104.8, 736.8] },
  'circuitos-resistencia': { de: [866, 71], c0: [287.4, 1.8], c1: [579.0, 69.6], a: [1.2, 35.4], b: [864.6, 35.4] },
  'circuitos-foquito-fundido': { de: [109, 394] },
  'circuitos-plancha': { de: [547, 317], pilo: [153.0, 184.7] },
  'circuitos-lampara-techo': { de: [181, 244] },
  'circuitos-clavija': { de: [201, 342] },
  'circuitos-multicontacto-abierto': { de: [898, 224], a0: [221.7, 52.2], a1: [401.4, 52.2], a2: [580.8, 52.2], a3: [760.8, 52.2], b0: [221.7, 164.4], b1: [401.4, 164.4], b2: [580.8, 164.4], b3: [760.8, 164.4] }
}, { 'corriente-foco': { de: [602, 1000] }, 'corriente-licuadora': { de: [564, 1000] }, 'corriente-tostador': { de: [1000, 955] }, 'luz-espectro-microondas': { de: [560, 364] } });

/* ---------- Lo que comparten ---------- */
const PI = Math.PI, TAU = 2 * PI, ACENTO = 'fg-t--acento', TOMA = { r: 11 };
const suave = u => (1 - Math.cos(PI * clamp(u, 0, 1))) / 2, tramo = (t, a, b) => suave((t - a) / (b - a)), cerca = (v, L) => L.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
const luzEn = (p, x, y, r, color, medio = .5) => { const id = unico('cr-luz'), g = crea('radialGradient', { id }, crea('defs', {}, p)); for (const [o, a] of [[0, 1], [medio, .6], [1, 0]]) crea('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g); return circulo(p, x, y, r, 'ba-nada', { fill: `url(#${id})` }); };

/* Un arreglo: r, una resistencia; s, varias en serie, de arriba abajo, y p, en paralelo, de izquierda a derecha. Con «k» entre 0 y 1, su
   camino se está abriendo: por ahí pasa esa parte de su corriente. */
const serie = (...s) => ({ s }), paralelo = (...p) => ({ p }), res = (r, k = 1) => ({ r, k });
const equivale = q => q.s ? q.s.reduce((a, c) => a + equivale(c), 0) : q.p ? 1 / q.p.reduce((a, c) => a + 1 / equivale(c), 0) : q.r;
const deja = q => q.s ? Math.min(...q.s.map(deja)) : q.p ? Math.max(...q.p.map(deja)) : q.k, pasa = (q, V) => q.p ? q.p.reduce((a, c) => a + pasa(c, V), 0) : V / equivale(q) * deja(q);
/* Lo acomoda a escala: (x, y), la esquina de arriba a la izquierda; kx y ky, cuánto mide un ampere y un volt. De ahí salen los rectángulos,
   los cables, en el sentido en que van los electrones, y los nodos. Los cables llevan cuánto traen recorrido los puntos, para que al
   doblar una esquina sigan siendo los mismos. (ft, fb): por dónde llega el cable, arriba y abajo; si no se dice, por la izquierda. Con «cx» el
   arreglo se queda centrado ahí aunque cambie de ancho, y con «cola» no lleva batería: le salen dos puntas, arriba y abajo. */
function red(q, { x, cx, y, V, kx, ky, cola }) {
  if (cx != null) x = cx - V / equivale(q) * kx / 2;
  const hojas = [], cables = [], nodos = [], largo = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  const orden = []; (function ve(q) { (q.s || q.p || []).forEach(ve); if (q.r) orden.push(q); })(q);
  const cable = (I, c, P, z) => { cables.push({ I, c, P, z }); return c + largo(P); };
  const arma = (q, x, y, V, ft, fb, c) => {
    const I = V / equivale(q), w = I * kx, h = V * ky, cx = x + w / 2;
    if (q.s) { let v = y + h; for (let i = q.s.length - 1; i >= 0; i--) { const u = I * equivale(q.s[i]); v -= u * ky; c = arma(q.s[i], x, v, u, i ? cx : ft, i < q.s.length - 1 ? cx : fb, c); } return c; }
    if (!q.p) { const real = pasa(q, V); hojas[orden.indexOf(q)] = { x, y, w, h, cx, V, I: real, R: q.r, k: q.k }; return cable(real, c, [[cx, y + h], [cx, y]], true); }
    let u = x; const K = q.p.map(n => { const w = V / equivale(n) * kx, k = { n, i: pasa(n, V), x: u, m: u + w / 2 }; u += w; return k; });
    // El cable acostado, de por donde llega hacia cada rama: cada pedazo lleva lo que toman las ramas que faltan.
    const barra = (f, Y, abajo, C) => K.map((k, j) => {
      const s = Math.sign(k.m - f) || 1, del = K.filter(o => (o.m - k.m) * s >= -.01 && (o.m - f) * s >= -.01), I = del.reduce((a, o) => a + o.i, 0), antes = K.filter(o => (o.m - f) * s > .01 && (k.m - o.m) * s > .01).map(o => o.m), a = antes.length ? (s > 0 ? Math.max(...antes) : Math.min(...antes)) : f, fin = del.length === 1;
      const P = abajo ? [[a, Y], [k.m, Y]] : [[k.m, Y], [a, Y]]; if (!fin || Math.abs(k.m - f) < .01) nodos.push([k.m, Y]); const l = cable(I, abajo ? 0 : fin ? C[j] : 0, P); return fin && Math.abs(k.m - f) > .01 ? l : 0;
    });
    const fa = fb ?? K[0].m, fz = ft ?? K[0].m, c0 = barra(fa, y + h, true), C = K.map((k, j) => arma(k.n, k.x, y, V, k.m, k.m, c0[j])); barra(fz, y, false, C);
    for (const [f, Y] of [[fa, y + h], [fz, y]]) if (K.length > 1 && !nodos.some(n => Math.abs(n[0] - f) < .01 && Math.abs(n[1] - Y) < .01)) nodos.push([f, Y]);
    return 0;
  };
  const h = V * ky, w = V / equivale(q) * kx, I = pasa(q, V), m = cola ? x + w / 2 : null;
  const llega = (q, x, w, alto) => q.s ? llega(q.s[alto ? 0 : q.s.length - 1], x, w, alto) : q.p ? x + w / equivale(q.p[0]) * equivale(q) / 2 : x + w / 2;
  return { x, y, w, h, I, hojas, cables, nodos, abajo: [m ?? llega(q, x, w, false), y + h], arriba: [m ?? llega(q, x, w, true), y], arma: c => arma(q, x, y, V, m, m, c), cable };
}
// El zigzag de una resistencia parada, con sus alambres, entre dos alturas.
function zigzag(cx, y0, y1) { const h = y1 - y0, z = Math.min(56, h * .7), a = Math.min(10, z * .2), m = (y0 + y1) / 2, u = z / 12; return `M${r2(cx)} ${r2(y1)}V${r2(m + z / 2)}l${r2(a)} ${r2(-u)}${[1, 2, 3, 4, 5].map(i => `l${r2((i % 2 ? -2 : 2) * a)} ${r2(-2 * u)}`).join('')}L${r2(cx)} ${r2(m - z / 2)}V${r2(y0)}`; }
// La batería, con sus dos bornes arriba y su voltaje escrito en la caja.
function bateria(p, n, x, y, w, s) {
  const g = grupo(p), { h, en } = ilustra(g, 'circuitos-bateria-' + n, x, y, w), { mas, menos } = IL['circuitos-bateria-' + n];
  rotulo(g, x + w / 2, y + h * (n === '9v' ? .62 : .68), s, `cr-en-bateria cr-en-bateria--${n}`); return { mas: en(mas), menos: en(menos), x1: x + w, g };
}
/* El circuito completo. M: dónde va, su escala, sus cuadritos y su batería («bornes», si ya está dibujada); q: el arreglo. «pinta» acomoda todo con el arreglo de ese
   momento, y «anda» dice cuánto llevan los puntos de cada cable después de unos segundos. */
function circuito(p, M, q0) {
  const g = grupo(p), RE = grupo(g), CA = grupo(g), EL = grupo(g, 0, 0, 'cr-puntos'), NO = grupo(g), b = M.bornes || (M.bateria && bateria(g, ...M.bateria)), s = M.sale ?? 14, D = M.paso ?? 24; if (M.paso) pon(EL, { style: `stroke-dasharray:0 ${D}` });
  const traza_ = q => { const T = red(q, M), cb = b ? T.cable(T.I, 0, [b.menos, [b.menos[0], b.menos[1] - 12], [b.x1 + s, b.menos[1] - 12], [b.x1 + s, T.abajo[1]], ...(M.desvio || []), T.abajo]) : M.cola ? T.cable(T.I, 0, [[T.abajo[0], T.abajo[1] + M.cola], T.abajo]) : 0, ce = T.arma(cb); if (b) T.cable(T.I, ce, [T.arriba, ...(M.desvioAlto || []), [b.mas[0], T.arriba[1]], b.mas]); else if (M.cola) T.cable(T.I, ce, [T.arriba, [T.arriba[0], T.arriba[1] - M.cola]]); return T; };
  let T = traza_(q0), va = '', hecha = null, d = [];
  let trama = null; if (M.celda) { trama = unico('cr-trama'); const [a, v] = M.celda, w = a * M.kx, h = v * M.ky; traza(crea('pattern', { id: trama, width: r2(w), height: r2(h), patternUnits: 'userSpaceOnUse' }, crea('defs', {}, g)), `M0 0H${r2(w)}M0 0V${r2(h)}`, 'cr-reja'); }
  const H = T.hojas.map(() => { const q = grupo(RE); return { q, r: recta(q, 0, 0, 0, 0, 'cr-caja'), t: trama && recta(q, 0, 0, 0, 0, 'ba-nada', { fill: `url(#${trama})` }), o: recta(q, 0, 0, 0, 0, 'cr-orilla') }; });
  const C = T.cables.map(() => [traza(CA, null, 'cr-cable'), traza(EL, null, 'cr-electrones')]), N = T.nodos.map(() => circulo(NO, 0, 0, 6.5, 'cr-nodo'));
  const aqui = q => { const s = JSON.stringify(q); if (s !== va) { va = s; T = traza_(q); return true; } return false; };
  return {
    g, b, cuantos: T.cables.length, red: q => { aqui(q); return T; },
    pinta(q, f = []) {
      aqui(q);
      if (hecha !== va) {
        hecha = va;
        T.hojas.forEach((h, i) => { const { q: g, r, t, o } = H[i], w = h.w * (h.k ?? 1), si = w > .6 && h.h > 1; lleva(g, h.cx - w / 2, h.y + h.h); ver(g, si); if (si) for (const z of [r, t, o]) if (z) pon(z, { x: r2(Math.min(1.2, w / 4)), y: r2(-h.h + 1.2), width: r2(Math.max(.2, w - Math.min(2.4, w / 2))), height: r2(Math.max(.2, h.h - 2.4)) }); });
        T.cables.forEach(({ P, z }, i) => { d[i] = camino(...P); pon(C[i][0], { d: z ? zigzag(P[0][0], P[1][1], P[0][1]) : d[i] }); pon(C[i][1], { d: d[i] }); });
        N.forEach((n, i) => { const z = T.nodos[i]; ver(n, !!z); if (z) pon(n, { cx: r2(z[0]), cy: r2(z[1]) }); });
      }
      T.cables.forEach(({ c }, i) => pon(C[i][1], { 'stroke-dashoffset': r2((((c - (f[i] || 0)) % D) + D) % D) }));
      return T;
    },
    // Con todo quieto regresa null: no hay nada que mover.
    anda(q, f, seg, vel) { aqui(q); let algo = false; const n = T.cables.map(({ I }, i) => { const v = I * vel * seg; if (v) algo = true; return r2(((f[i] || 0) + v) % D); }); return algo ? n : null; }
  };
}

/* ---------- En serie y en paralelo ----------
   La misma batería de coche con las mismas dos resistencias. A la izquierda, en serie; a la derecha, en paralelo, y a la misma escala. Se puede
   cambiar R₂ desde cualquiera de los dos y, con interruptores, abrirlos: en serie se detiene todo; en paralelo, sólo esa rama. */
const DO = { V: 12, r1: 2, ky: 17.5, T: 46, RS: [2, 3, 4, 6, 10], VEL: 7, X: 188 };
const deSerie = (r, k = 1) => serie(res(DO.r1, k), res(r, k)), deParalelo = (r, k = 1) => paralelo(res(DO.r1), res(r, k));
const amp = v => `${num(v, 1)} A`, volt = v => `${num(v, 1)} V`, ohm = v => `${num(v, 1)} Ω`;
// Un interruptor, acostado o de pie: sus dos contactos y la cuchilla, que gira. Con k = 1 está cerrado.
function interruptor(p, x, y, L, pie) {
  const g = grupo(p); recta(g, x - (pie ? 6 : 0), y - (pie ? 0 : 6), pie ? 12 : L, pie ? L : 12, pie ? 'cr-hueco cr-hueco--caja' : 'cr-hueco');
  const h = linea(g, 0, 0, L, 0, 'cr-cuchilla'); for (const [a, b] of [[0, 0], pie ? [0, L] : [L, 0]]) circulo(g, x + a, y + b, 5.4, 'cr-contacto');
  return Object.assign(k => lleva(h, x, pie ? y + L : y, (pie ? -90 : 0) + (pie ? 1 : -1) * 36 * (1 - k)), { g });
}
function mitad(p, x0, y0, enSerie, o, kx) {
  const { V, ky, T, X } = DO, y1 = y0 + T + V * ky, M = { x: x0 + X, y: y0 + T, V, kx, ky, celda: [1, 1], bateria: ['coche', x0, y0 + T + V * ky / 2 - 30, 118, '12 V'] }, q = enSerie ? deSerie : deParalelo, c = circuito(p, M, q(o.r));
  rotulo(p, x0 + 71, y0 + 22, enSerie ? 'En serie' : 'En paralelo', 'cr-titulo');
  const L = [0, 1].map(() => rotulo(p, 0, 0, '', 'cr-valor')), v = [0, 1].map(() => cota(p, { dx: 11, letra: ACENTO })), i = [0, 1, 2].map(() => cota(p, { dy: 25, letra: ACENTO }));
  let s = o.ver === 'abre' && enSerie ? interruptor(p, x0 + X - 46, y1, 38) : null;
  return {
    c, q,
    pinta(r, k, f) {
      const Q = c.pinta(q(r, k), f), [a, b] = Q.hojas, abre = k < .999, y = y1 + 13;
      if (enSerie) {
        [a, b].forEach((h, j) => { escribe(L[j], ohm(h.R)); pon(L[j], { x: r1(h.x - 13), y: r1(h.y + h.h / 2 + 7), 'text-anchor': 'end' }); v[j](h.x + h.w + 14, h.y + 1, h.x + h.w + 14, h.y + h.h - 1, volt(h.V)); claro(v[j].g, (k - .5) * 2); });
        i[0](a.cx - a.w * a.k / 2, y, a.cx + a.w * a.k / 2, y, amp(a.I)); ver(i[1].g, false); ver(i[2].g, false);
      } else {
        const x1 = a.x + a.w + b.w; [a, b].forEach((h, j) => { escribe(L[j], ohm(h.R)); pon(L[j], { x: r1(h.cx), y: r1(y0 + T - 13), 'text-anchor': 'middle' }); const w = Math.max(1.2, h.w * h.k / 2); i[j](h.cx - w, y, h.cx + w, y, amp(h.I)); });
        v[0](x1 + 32, y0 + T + 1, x1 + 32, y1 - 1, volt(V)); ver(v[1].g, false); i[2](a.x, y1 + 50, a.x + a.w + b.w * b.k, y1 + 50, amp(Q.I));
        if (o.ver === 'abre' && !s) s = interruptor(p, b.cx, y1 - 62, 38, true);
      }
      if (s) s(k);
    }
  };
}
const dos = {
  inicio: { ver: '', r: 6, f: [], g: [], k: 1, t: 0, d: false },
  final: ({ ver: v }) => v === 'abre' ? { k: 0, t: 6 } : {},
  caja: modo => modo === 'cel' ? [0, 0, 500, 700] : [0, 0, 850, 332],
  arma: (capa, e0, modo) => {
    const cel = modo === 'cel', { V, r1: a, ky, T, RS, VEL, X } = DO, kx = cel ? 18 : 25, x1 = cel ? 0 : 6, y2 = cel ? 356 : 0, x2 = cel ? 0 : 378, abre = e0.ver === 'abre', S = mitad(capa, x1, 0, true, e0, kx), P = mitad(capa, x2, y2, false, e0, kx), y1 = T + V * ky, CICLO = 10;
    return {
      pinta: ({ r, f, g, k }) => { S.pinta(r, k, f); P.pinta(r, k, g); },
      corre: ({ r, f, g, k, t, d, ver: v }, seg) => {
        const n = { f: S.c.anda(deSerie(r, k), f, seg, VEL) || f, g: P.c.anda(deParalelo(r, k), g, seg, VEL) }; if (!abre) return n;
        const u = d ? t : (t + seg) % CICLO, cerrado = d ? d === 'cerrado' : u < 4.4; return { ...n, t: u, k: clamp(k + (cerrado ? seg : -seg) / .22, 0, 1) };
      },
      asas: abre ? [
        { nombre: 'Los dos interruptores', en: () => [x1 + X - 27, y1], ...TOMA, clase: 'cr-toca', zona: { x: -40, y: -40, width: 80, height: 60 }, dicho: ({ k }) => k > .5 ? 'cerrados' : 'abiertos: en serie, 0 A; en paralelo, 6 A', toma: e => ({ d: e.k > .5 ? 'abierto' : 'cerrado' }), mueve: () => null, pasa: e => ({ d: e.k > .5 ? 'abierto' : 'cerrado' }) },
        { nombre: 'Los dos interruptores, en paralelo', en: () => [x2 + X + (V / a + V / e0.r / 2) * kx, y2 + y1 - 43], ...TOMA, clase: 'cr-toca', zona: { x: -30, y: -40, width: 70, height: 80 }, dicho: ({ k }) => k > .5 ? 'cerrados' : 'abiertos', toma: e => ({ d: e.k > .5 ? 'abierto' : 'cerrado' }), mueve: () => null, pasa: e => ({ d: e.k > .5 ? 'abierto' : 'cerrado' }) }
      ] : [
        { nombre: 'La segunda resistencia, en serie', en: ({ r }) => [x1 + X + V / (a + r) * kx + 14, T + V * a / (a + r) * ky], ...TOMA, dicho: ({ r }) => `${r} Ω: ${num(V * r / (a + r), 1)} V y ${num(V / (a + r), 1)} A`, mueve: (e, x, y) => { const u = clamp((y - T) / ky, .3, 11); return { r: cerca(a * (V - u) / u, RS) }; }, pasa: (e, z) => ({ r: RS[clamp(RS.indexOf(e.r) + Math.sign(z), 0, RS.length - 1)] }) },
        { nombre: 'La segunda resistencia, en paralelo', en: ({ r }) => [x2 + X + (V / a + V / r) * kx, y2 + T + V * ky / 2], ...TOMA, dicho: ({ r }) => `${r} Ω: ${V} V y ${num(V / r, 1)} A`, mueve: (e, x) => { const u = clamp((x - x2 - X) / kx - V / a, .5, 12); return { r: cerca(V / u, RS) }; }, pasa: (e, z) => ({ r: RS[clamp(RS.indexOf(e.r) - Math.sign(z), 0, RS.length - 1)] }) }
      ]
    };
  }
};

/* ---------- Las sumas ----------
   Al lado de cada arreglo, la resistencia que lo sustituye: el mismo alto y el mismo ancho. En serie se suman los altos: V₁ + V₂ + V₃ = V. En
   paralelo, con un volt, el ancho de cada una es 1/R, y se suman los anchos. */
const SU = { T: 40, H: 330, W: 96, A: 74, B: 262, MIN: 52 };
const suma = {
  inicio: { a: .333, b: .667, f: [], g: [] },
  caja: () => [0, 0, 440, 410],
  arma: (capa, e0) => {
    const { T, H, W, A, B, MIN } = SU, V = 12, M = x => ({ x, y: T, V, kx: W, ky: H / V, cola: 26 }), arr = ({ a, b }) => serie(res(V * a), res(V * (b - a)), res(V * (1 - b))), uno = circuito(capa, M(A), res(V)), tres = circuito(capa, M(B), arr(e0));
    const vt = cota(capa, { dx: 11, lado: -1, letra: 'fg-t' }), vs = [0, 1, 2].map(() => cota(capa, { dx: 11, letra: ACENTO })), n = [0, 1, 2].map(i => rotulo(capa, B + W / 2 + 16, 0, `R_${i + 1}`, 'cr-valor', der)); vt(A - 18, T + 1, A - 18, T + H - 1, 'V'); rotulo(capa, A + W / 2 + 16, T + H / 2 + 7, 'R_e', 'cr-valor', der);
    for (const d of [-6, 6]) linea(capa, (A + W + B) / 2 - 12, T + H / 2 + d, (A + W + B) / 2 + 12, T + H / 2 + d, 'cr-igual');
    const mueve = (e, y, k) => { const u = clamp((y - T) / H, 0, 1), m = MIN / H; return k ? { b: clamp(u, e.a + m, 1 - m) } : { a: clamp(u, m, e.b - m) }; };
    return {
      pinta: e => { uno.pinta(res(V), e.f); tres.pinta(arr(e), e.g).hojas.forEach((h, i) => { vs[i](B + W + 18, h.y + 1, B + W + 18, h.y + h.h - 1, `V_${i + 1}`); pon(n[i], { y: r1(h.y + h.h / 2 + 7) }); }); },
      corre: (e, seg) => ({ f: uno.anda(res(V), e.f, seg, 22), g: tres.anda(arr(e), e.g, seg, 22) }),
      asas: [0, 1].map(k => ({ nombre: k ? 'Entre la segunda y la tercera' : 'Entre la primera y la segunda', en: e => [B + W + 18, T + H * (k ? e.b : e.a)], ...TOMA, dicho: e => `V1, V2 y V3 son ${[e.a, e.b - e.a, 1 - e.b].map(v => Math.round(v * 100)).join(', ')} por ciento de V`, mueve: (e, x, y) => mueve(e, y, k), pasa: (e, z) => mueve(e, T + H * (k ? e.b : e.a) - z * H * .05, k) }))
    };
  },
  guion: { de: () => 0, pone: u => ({ a: mezcla(.333, .18, u), b: mezcla(.667, .5, u) }), pasos: [[0, 500, 700], [1, 1800, 600]] }
};
const IN = { T: 56, H: 96, X: 66, K: 57, Y2: 292, MAX: 6.4, MIN: .8 };
const inversos = {
  inicio: { w: [3, 2, 1], f: [], g: [] },
  caja: modo => modo === 'tele' ? [4, 0, 450, 470] : [0, 0, 470, 470],
  arma: (capa, e0) => {
    const { T, H, X, K, Y2, MAX, MIN } = IN, M = (y, s) => ({ x: X, y, V: 1, kx: K, ky: H, cola: s }), arr = w => paralelo(...w.map(v => res(1 / v))), S = w => w[0] + w[1] + w[2], tres = circuito(capa, M(T, 18), arr(e0.w)), uno = circuito(capa, M(Y2, 18), res(1 / S(e0.w)));
    const alto = [T, Y2].map(y => { const c = cota(capa, { dx: 10, lado: -1, letra: 'fg-t' }); c(X - 14, y + 1, X - 14, y + H - 1, '1 V'); return c; }), L = [0, 1].map(() => traza(capa, null, 'cr-guia'));
    const an = [0, 1, 2, 3].map(() => cota(capa, { dy: 25, letra: ACENTO })), fr = [0, 1, 2, 3].map(i => { const g = grupo(capa); fraccion_(g, '1', i < 3 ? `R_${i + 1}` : 'R_e'); return g; }), n = [0, 1, 2, 3].map(i => rotulo(capa, 0, 0, i < 3 ? `R_${i + 1}` : 'R_e', 'cr-valor'));
    const mueve = (e, i, x) => { const w = [...e.w], antes = w.slice(0, i).reduce((a, b) => a + b, 0), otros = S(w) - w[i]; w[i] = r2(clamp((x - X) / K - antes, MIN, MAX - otros)); return { w }; };
    return {
      pinta: ({ w, f, g }) => {
        const Q = tres.pinta(arr(w), f), U = uno.pinta(res(1 / S(w)), g), pone = (h, i, y) => { an[i](h.x + 1, y + H + 27, h.x + h.w - 1, y + H + 27, ''); lleva(fr[i], h.cx, y + H + 57); pon(n[i], { x: r1(h.cx + (h.w > 74 ? 26 : 0)), y: r1(h.w > 74 ? y + H / 2 + 7 : y - 12) }); };
        Q.hojas.forEach((h, i) => pone(h, i, T)); pone(U.hojas[0], 3, Y2); L.forEach((l, i) => pon(l, { d: `M${r1(X + (i ? S(w) * K : 0))} ${T + H + 36}V${Y2}` }));
      },
      corre: (e, seg) => ({ f: tres.anda(arr(e.w), e.f, seg, 6), g: uno.anda(res(1 / S(e.w)), e.g, seg, 6) }),
      asas: [0, 1, 2].map(i => ({ nombre: `La orilla de la resistencia ${i + 1}`, en: ({ w }) => [X + w.slice(0, i + 1).reduce((a, b) => a + b, 0) * K, T + H / 2], ...TOMA, dicho: ({ w }) => `${num(w[i], 1)} de ${num(S(w), 1)}`, mueve: (e, x) => mueve(e, i, x), pasa: (e, z) => mueve(e, i, X + K * (e.w.slice(0, i + 1).reduce((a, b) => a + b, 0) + z * .25)) }))
    };
  },
  guion: { de: () => 0, pone: u => ({ w: [r2(3 - u), r2(2 + .5 * u), r2(1 + u)] }), pasos: [[0, 500, 900], [1, 1800, 900], [0, 1800, 400]] }
};
// Una fracción apilada, con la raya en (0, 0).
function fraccion_(g, a, b, c = ACENTO) { rotulo(g, 0, -7, a, c); rotulo(g, 0, 22, b, c); linea(g, -15, 0, 15, 0, 'cr-raya'); }

/* ---------- Más resistencias en serie ----------
   Doce volts: con 2 Ω pasan 6 A; con otra de 4 Ω, 2 A, y con otra de 6 Ω, 1 A. El rectángulo se adelgaza y se parte en más pisos. */
const CR = { V: 12, kx: 40, ky: 23, T: 40, CX: 322, R: [2, 4, 6] };
const crece = {
  inicio: { R: 2, f: [] },
  final: { R: 12 },
  caja: modo => [0, 0, modo === 'cel' ? 540 : 519, 376],
  arma: capa => {
    const { V, kx, ky, T, CX, R } = CR, B = T + V * ky, partes = q => { const [a, b, c] = R; return [a, clamp(q - a, .0001, b), clamp(q - a - b, .0001, c)]; }, arr = q => serie(...partes(q).map(r => res(r))), c = circuito(capa, { cx: CX, y: T, V, kx, ky, bateria: ['coche', 0, T + V * ky / 2 - 30, 118, '12 V'] }, arr(2));
    const vs = R.map(() => cota(capa, { dx: 11, letra: ACENTO })), n = R.map(r => rotulo(capa, 0, 0, `${r} Ω`, 'cr-valor', izq)), i = cota(capa, { dy: 25, letra: ACENTO }), LUGAR = [2, 3, 4, 6, 9, 12];
    return {
      pinta: ({ R: q, f }) => { const Q = c.pinta(arr(q), f), P = partes(q), x = CX + Q.w / 2, w = Q.w / 2; Q.hojas.forEach((h, j) => { const o = clamp((h.h - 22) / 14, 0, 1); vs[j](x + 32, h.y + 1, x + 32, h.y + h.h - 1, volt(h.V)); claro(vs[j].g, o); pon(n[j], { x: r1(CX - w - 13), y: r1(h.y + h.h / 2 + 7) }); claro(n[j], o); }); i(CX - w, B + 13, CX + w, B + 13, amp(Q.I)); },
      corre: (e, seg) => ({ f: c.anda(arr(e.R), e.f, seg, 11) }),
      asas: [{ nombre: 'Toda la resistencia', en: ({ R: q }) => [CX + V / q * kx / 2, T + V * ky / 2], ...TOMA, dicho: ({ R: q }) => `${q} Ω en total: ${num(V / q, 1)} A`, mueve: (e, x) => ({ R: cerca(V / clamp((x - CX) * 2 / kx, .9, 6.2), LUGAR) }), pasa: (e, z) => ({ R: LUGAR[clamp(LUGAR.indexOf(cerca(e.R, LUGAR)) - Math.sign(z), 0, 5)] }) }]
    };
  },
  guion: { de: () => 2, pone: v => ({ R: r2(v) }), pasos: [[2, 400, 1500], [6, 2200, 1900], [12, 2400, 400]] }
};

/* ---------- Con números, en serie ----------
   Nueve volts y 10, 20 y 30 Ω: 0.15 A. Cada cuadro mide 1.5 V de alto y 0.15 A de ancho, que son 10 Ω: uno, dos y tres. */
const TR = { V: 9, kx: 400, ky: 36, T: 34, X: 224, R: [10, 20, 30] };
const tres = {
  inicio: { ver: 'todo', f: [] },
  caja: modo => modo === 'tele' ? [18, 0, 350, 408] : [0, 0, 420, 408],
  arma: (capa, e0) => {
    const { V, kx, ky, T, X, R } = TR, B = T + V * ky, q = serie(...R.map(r => res(r))), c = circuito(capa, { x: X, y: T, V, kx, ky, celda: [.15, 1.5], bateria: ['9v', 26, T + V * ky / 2 - 60, 78, '9 V'], sale: 22 }, q), Q = c.pinta(q), x = X + Q.w + 18, i = cota(capa, { dy: 25, letra: ACENTO }), v = () => cota(capa, { dx: 11, letra: ACENTO });
    Q.hojas.forEach((h, j) => { rotulo(capa, X - 13, h.y + h.h / 2 + 7, `${R[j]} Ω`, 'cr-valor', izq); if (e0.ver === 'cada') v()(x, h.y + 1, x, h.y + h.h - 1, volt(h.V)); }); if (e0.ver !== 'cada') v()(x, T + 1, x, B - 1, '60 Ω'); i(X, B + 13, X + Q.w, B + 13, '0.15 A');
    return { pinta: ({ f }) => c.pinta(q, f), corre: ({ f }, seg) => ({ f: c.anda(q, f, seg, 190) }) };
  }
};

/* ---------- Las corrientes se suman ----------
   La misma batería para todas: el alto no cambia. Cada rama abre su propio ancho, y la menor resistencia, el mayor. */
const RA = {
  libre: { V: 12, kx: 25, ky: 22, T: 40, X: 166, R: [3, 4, 6], dec: 1, W: [519, 392], vel: 7, bat: ['coche', 0, 140, 104, '12 V'] },
  numeros: { V: 12, kx: 300, ky: 22, T: 40, X: 166, R: [20, 30], W: [519, 392], vel: 60, bat: ['coche', 0, 140, 104, '12 V'] }
}, RR = [2, 3, 4, 6], RMAX = 13;
const ramas = {
  inicio: ({ ver: v = 'libre' }) => ({ ver: v, R: RA[v].R, f: [] }),
  caja: (modo, { ver: v }) => [0, 0, ...RA[v].W],
  arma: (capa, e0) => {
    const { V, kx, ky, T, X, vel, bat } = RA[e0.ver], B = T + V * ky, arr = R => paralelo(...R.map(r => res(r))), c = circuito(capa, { x: X, y: T, V, kx, ky, bateria: bat }, arr(e0.R)), n = e0.R.map(() => rotulo(capa, 0, T - 13, '', 'cr-valor')), i = [...e0.R, 0].map(() => cota(capa, { dy: 25, letra: ACENTO })), total = R => R.reduce((a, r) => a + V / r, 0), libre = e0.ver === 'libre';
    const cambia = (R, j, r) => { const w = [...R]; w[j] = r; return total(w) <= RMAX + .01 ? { R: w } : null; };
    return {
      pinta: ({ R, f }) => { const Q = c.pinta(arr(R), f); Q.hojas.forEach((h, j) => { pon(n[j], { x: r1(h.cx) }); escribe(n[j], ohm(R[j])); i[j](h.x + 1, B + 13, h.x + h.w - 1, B + 13, amp(h.I)); }); i.at(-1)(X, B + 52, X + Q.w, B + 52, amp(Q.I)); ver(i.at(-1).g, libre); },
      corre: ({ R, f }, seg) => ({ f: c.anda(arr(R), f, seg, vel) }),
      asas: !libre ? [] : e0.R.map((_, j) => ({ nombre: `La resistencia ${j + 1}`, en: ({ R }) => [X + total(R.slice(0, j + 1)) * kx, T + V * ky / 2], ...TOMA, dicho: ({ R }) => `${R[j]} Ω: ${num(V / R[j], 1)} A; en total, ${num(total(R), 1)} A`, mueve: (e, x) => cambia(e.R, j, cerca(V / clamp((x - X) / kx - total(e.R.slice(0, j)), .7, 7), RR)), pasa: (e, z) => cambia(e.R, j, RR[clamp(RR.indexOf(e.R[j]) - Math.sign(z), 0, RR.length - 1)]) }))
    };
  }
};

/* ---------- Producto entre suma ----------
   Con un voltaje de R₁R₂, por la primera pasa R₂ y por la segunda, R₁. El rectángulo mide R₁R₂ de alto y R₁ + R₂ de ancho. */
const CZ = { r: [2, 3], kx: 58, ky: 46, T: 40, X: 118 };
const cruz = {
  inicio: { f: [] },
  caja: () => [0, 0, 440, 420],
  arma: capa => {
    const { r: [a, b], kx, ky, T, X } = CZ, V = a * b, B = T + V * ky, q = paralelo(res(a), res(b)), c = circuito(capa, { x: X, y: T, V, kx, ky, celda: [1, 1], cola: 14 }, q), Q = c.pinta(q), i = () => cota(capa, { dy: 26, letra: ACENTO });
    cota(capa, { dx: 11, lado: -1, letra: ACENTO })(X - 16, T + 1, X - 16, B - 1, 'R_1R_2'); Q.hojas.forEach((h, j) => { rotulo(capa, h.cx + 18, T + V * ky / 2 + 7, `R_${j + 1}`, 'cr-valor', der); i()(h.x + 1, B + 24, h.x + h.w - 1, B + 24, `R_${2 - j}`); }); i()(X, B + 66, X + Q.w, B + 66, 'R_1 + R_2');
    return { pinta: ({ f }) => c.pinta(q, f), corre: ({ f }, seg) => ({ f: c.anda(q, f, seg, 9) }) };
  }
};

/* ---------- La corriente no se gasta ----------
   Cuatro lugares del mismo camino donde se cuentan los electrones que pasan. Como van igual de separados y al mismo paso, los cuatro llevan
   siempre la misma cuenta. */
const CU = { V: 12, R: [2, 4, 6], kx: 44, ky: 22, T: 58, CX: 262, P: 22 };
const cuenta = {
  inicio: { u: 0, f: [] },
  final: { u: 130 },
  caja: () => [0, 0, 440, 366],
  arma: capa => {
    const { V, R, kx, ky, T, CX, P } = CU, q = serie(...R.map(r => res(r))), c = circuito(capa, { cx: CX, y: T, V, kx, ky, paso: P, bateria: ['coche', 0, T + V * ky / 2 - 30, 118, '12 V'] }, q), Q = c.pinta(q), ce = Q.cables[1].c, x = CX + Q.w / 2, X = x + 44, Y = [...Q.hojas.map(h => h.y), T + V * ky];
    Q.hojas.forEach((h, j) => rotulo(capa, CX - Q.w / 2 - 13, h.y + h.h / 2 + 7, `${R[j]} Ω`, 'cr-valor', izq)); rotulo(capa, X + 36, 22, 'electrones', 'fg-t');
    const M = Y.map(y => { linea(capa, CX + 9, y, X, y, 'cr-guia'); recta(capa, X, y - 19, 72, 38, 'cr-cuenta', { rx: 6 }); return { o: circulo(capa, CX, y, 11, 'cr-pasa'), n: rotulo(capa, X + 36, y + 9, '', 'cr-numero') }; });
    return {
      pinta: ({ u, f }) => { c.pinta(q, f); const v = (u - ce) / P, n = Math.floor(v) - Math.floor(-ce / P), o = 1 - clamp((v - Math.floor(v)) / .45, 0, 1); M.forEach(m => { escribe(m.n, String(n % 100)); claro(m.o, n > 0 ? o : 0); }); },
      corre: ({ u, f }, seg) => ({ u: r2(u + V / 12 * 24 * seg), f: c.anda(q, f, seg, 24) })
    };
  }
};

/* ---------- El mismo voltaje ----------
   Las puntas del voltímetro se recorren por los dos cables, de una resistencia a la otra, y la lectura no cambia: están entre los mismos dos
   puntos. */
function multimetro(p, x, y, w, espejo) {
  const g = grupo(p), m = IL['circuitos-multimetro'], q = grupo(g), z = ilustra(q, 'circuitos-multimetro', x, y, w), en = c => { const [a, b] = z.en(c); return [espejo ? 2 * x + w - a : a, b]; }, [a, b] = [en(m.p0), en(m.p1)]; if (espejo) pon(q, { transform: `translate(${r2(2 * x + w)} 0) scale(-1 1)` });
  const n = rotulo(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + w * .073, '', 'cr-lcd');
  return { g, h: z.h, negra: en(m.negra), roja: en(m.roja), marca: s => { escribe(n, s); pon(n, { style: `font-size:${r1(w * Math.min(.205, 1.25 / Math.max(1, s.length)))}px` }); } };
}
// Lo que se enchufa al multímetro: la negra y la roja.
function clavijas(p, m, L = 0) { for (const [a, k] of [[m.roja, 'roja'], [m.negra, 'negra']]) { if (L) linea(p, a[0], a[1], a[0], a[1] + L, `cr-mango cr-punta--${k}`); circulo(p, a[0], a[1], 7, `cr-clavija cr-punta--${k}`); } }
// Una punta de prueba: su metal toca en (0, 0) y el mango sale hacia (dx, dy).
function punta(p, k, dx, dy) { const g = grupo(p); linea(g, 0, 0, dx * 14, dy * 14, 'cr-metal'); linea(g, dx * 14, dy * 14, dx * 42, dy * 42, `cr-mango cr-punta--${k}`); return g; }
const PU = { V: 12, R: [3, 4, 6], kx: 23, ky: 17, T: 96, X: 150 };
const puntas = {
  inicio: { p: 0, f: [] },
  caja: () => [0, 0, 519, 394],
  arma: capa => {
    const { V, R, kx, ky, T, X } = PU, B = T + V * ky, q = paralelo(...R.map(r => res(r))), c = circuito(capa, { x: X, y: T, V, kx, ky, bateria: ['coche', 0, T + V * ky / 2 - 28, 104, '12 V'] }, q), C = c.pinta(q).hojas.map(h => h.cx), m = multimetro(capa, 416, 100, 92), [rx, ry] = m.roja, [nx, ny] = m.negra;
    m.marca('12.0 V'); const cable = k => traza(capa, null, `cr-punta cr-punta--${k}`), CR = cable('roja'), CN = cable('negra'), PR = punta(capa, 'roja', 0, -1), PN = punta(capa, 'negra', 0, 1); clavijas(capa, m);
    const en = p => mezcla(C[Math.floor(p)], C[Math.min(2, Math.floor(p) + 1)], p % 1);
    return {
      pinta: ({ p, f }) => {
        c.pinta(q, f); const x = en(p); lleva(PR, x, T); lleva(PN, x, B);
        pon(CR, { d: `M${r1(rx)} ${r1(ry)}C${r1(rx)} ${r1(ry + 62)} 513 ${r1(ry + 58)} 513 ${r1(ry)}V70Q513 26 470 26H${r1(x + 26)}Q${r1(x)} 26 ${r1(x)} ${T - 42}` }); pon(CN, { d: `M${r1(nx)} ${r1(ny)}V${B + 34}Q${r1(nx)} ${B + 72} ${r1(nx - 38)} ${B + 72}H${r1(x + 26)}Q${r1(x)} ${B + 72} ${r1(x)} ${B + 42}` });
      },
      corre: ({ f }, seg) => ({ f: c.anda(q, f, seg, 7) }),
      asas: [{ nombre: 'Las puntas del voltímetro', en: ({ p }) => [en(p), T - 28], ...TOMA, clase: 'cr-toca', zona: { x: -30, y: -34, width: 60, height: 300 }, dicho: () => 'marca 12 V', mueve: (e, x) => { const u = clamp(x, C[0], C[2]); return { p: r2(u < C[1] ? (u - C[0]) / (C[1] - C[0]) : 1 + (u - C[1]) / (C[2] - C[1])) }; }, pasa: (e, z) => ({ p: clamp(Math.round(e.p) + Math.sign(z), 0, 2) }) }]
    };
  },
  guion: { de: () => 0, pone: v => ({ p: v }), pasos: [[0, 300, 1400], [1, 1500, 1400], [2, 1500, 1800], [0, 2200, 600]] }
};

/* ---------- Por pedazos ----------
   Los pasos de una reducción: en cada uno, un pedazo se cambia por su equivalente y el rectángulo de afuera no se mueve, porque para la batería no
   cambió nada. Cada paso se dibuja encima del anterior. En columnas, cada resistencia se cambia por varias iguales, del valor del común
   denominador: cuántas caben es su numerador. */
const columnas = (n, r) => paralelo(...Array.from({ length: n }, () => res(r)));
const COCHE = (T, H, w = 104) => ['coche', 0, T + H / 2 - 28, w, '12 V'];
const RD = {
  general: { V: 12, kx: 100, ky: 25, T: 26, X: 182, W: [519, 414], vel: 24, bat: true, pasos: [serie(res(1), paralelo(res(3), serie(res(2), res(4))), res(3)), serie(res(1), paralelo(res(3), res(6)), res(3)), serie(res(1), res(2), res(3)), res(6)] },
  mixto: { V: 12, kx: 90, ky: 24, T: 26, X: 176, W: [519, 440], vel: 24, bat: true, fin: '2 A', pasos: [serie(res(3), paralelo(res(4), res(12))), serie(res(3), res(3)), res(6)] },
  par: { V: 12, kx: 300, ky: 22, T: 40, X: 166, W: [519, 420], vel: 50, bat: true, fin: '1 A', pasos: [paralelo(res(20), res(30)), res(12)] },
  tres: { V: 30, kx: 66, ky: 8.4, T: 60, X: 26, W: [450, 380], vel: 9, pasos: [paralelo(res(10), res(15), res(30)), columnas(6, 30), res(5)] },
  dos: { V: 60, kx: 128, ky: 4.2, T: 60, X: 26, W: [436, 380], vel: 14, pasos: [paralelo(res(30), res(60)), columnas(3, 60), res(20)] },
  voltea: { V: 12, kx: 128, ky: 21, T: 60, X: 26, W: [436, 380], vel: 14, pasos: [paralelo(res(6), res(12)), columnas(3, 12), res(4)] },
  cuatro: { V: 20, kx: 96, ky: 12.6, T: 60, X: 26, W: [436, 380], vel: 14, pasos: [paralelo(res(10), res(20), res(20)), columnas(4, 20), res(5)] }
};
const anchoDe = s => s.replace(/[_ ]/g, '').length * 12.4 + 5;
const reduce = {
  inicio: { ver: 'mixto', n: 0, m: 0, t: 0, d: false, f: [] },
  caja: (modo, { ver: v }) => [0, 0, ...RD[v].W],
  arma: (capa, { ver: v }) => {
    const { V, kx, ky, T, X, vel, bat, fin, pasos } = RD[v], H = V * ky, B = T + H, N = pasos.length, DURA = 2.8, bornes = bat && bateria(capa, ...COCHE(T, H));
    const P = pasos.map((q, i) => {
      const c = circuito(capa, { x: X, y: T, V, kx, ky, ...(bat ? { bornes } : { cola: 24 }) }, q), Q = c.red(q), g = grupo(capa); c.pinta(q);
      Q.hojas.forEach(h => { const s = ohm(h.R), w = anchoDe(s), alto = Math.abs(h.h - H) < 1 && Q.hojas.length > 1; if (alto) rotulo(g, h.cx, T - 13, s, 'cr-valor'); else if (h.w / 2 - 16 >= w) rotulo(g, h.cx + 18, h.y + h.h / 2 + 7, s, 'cr-valor', der); else rotulo(g, h.x + h.w + 9, h.y + h.h / 2 + 7, s, 'cr-valor', der); });
      if (i === N - 1 && fin) cota(g, { dy: 25, letra: ACENTO })(X, B + 13, X + Q.w, B + 13, fin); return { c, q, g };
    });
    if (bat) capa.append(bornes.g);
    const x0 = X + P[0].c.red(pasos[0]).w / 2 - (N - 1) * 34, y0 = B + (bat ? 60 : 50); linea(capa, x0, y0, x0 + (N - 1) * 68, y0, 'cr-riel'); P.forEach((_, i) => circulo(capa, x0 + i * 68, y0, 4.5, 'cr-parada'));
    return {
      pinta: ({ n, f }) => P.forEach(({ c, q, g }, i) => { const k = Math.floor(n), u = n - k, o = i === k ? 1 : i === k + 1 ? u : 0; claro(c.g, o); claro(g, i === k ? clamp(1 - 4 * u, 0, 1) : i === k + 1 ? clamp(4 * u - 3, 0, 1) : 0); if (o) c.pinta(q, Array.from({ length: c.cuantos }, (_, j) => (f[i] || 0) * c.red(q).cables[j].I)); }),
      corre: ({ n, m, t, d, f }, seg) => { let a = t, k = m; if (!d) { a = (t + seg) % (DURA * N + 1.2); k = Math.min(N - 1, Math.floor(a / DURA)); } return { t: a, m: k, n: n < k ? Math.min(k, n + seg / .8) : Math.max(k, n - seg / (d ? .5 : .5 / N)), f: P.map((_, i) => r2(((f[i] || 0) + vel * seg) % 7200)) }; },
      asas: [{ nombre: 'El paso', en: ({ m }) => [x0 + m * 68, y0], ...TOMA, dicho: ({ m }) => `paso ${m + 1} de ${N}`, mueve: (e, x) => ({ m: clamp(Math.round((x - x0) / 68), 0, N - 1), d: true }), pasa: (e, z) => ({ m: clamp(e.m + Math.sign(z), 0, N - 1), d: true }) }]
    };
  }
};

/* ---------- Iguales en paralelo ----------
   Cada una que se agrega pone otro tanto de corriente: con n, la enésima parte de la resistencia. */
const IG = { V: 12, r: 30, kx: 140, ky: 20, T: 40, X: 166, N: 6 };
const iguales = {
  inicio: { n: 1, f: [] },
  final: { n: 3 },
  caja: () => [0, 0, 519, 352],
  arma: capa => {
    const { V, r, kx, ky, T, X, N } = IG, w = V / r * kx, B = T + V * ky, bornes = bateria(capa, ...COCHE(T, V * ky)), C = Array.from({ length: N }, (_, i) => { const q = columnas(i + 1, r), c = circuito(capa, { x: X, y: T, V, kx, ky, bornes }, q); c.pinta(q); return { c, q }; }), L = C.map((_, i) => rotulo(capa, X + (i + .5) * w, T - 13, `${r} Ω`, 'cr-valor')), t = cota(capa, { dy: 34, letra: 'cr-cuentas' }); capa.append(bornes.g);
    return {
      pinta: ({ n, f }) => { const k = Math.floor(n), u = n - k; C.forEach(({ c, q }, i) => { const o = i === k - 1 ? 1 : i === k ? u : 0; claro(c.g, o); if (o) c.pinta(q, c.red(q).cables.map(z => (f[0] || 0) * z.I)); claro(L[i], i < k ? 1 : i === k ? u : 0); }); t(X, B + 13, X + n * w, B + 13, `${r} ÷ ${Math.round(n)} = ${num(r / Math.round(n), 1)} Ω`); },
      corre: ({ f }, seg) => ({ f: [r2(((f[0] || 0) + 50 * seg) % 7200)] }),
      asas: [{ nombre: 'Cuántas resistencias', en: ({ n }) => [X + n * w, T + V * ky / 2], ...TOMA, dicho: ({ n }) => `${Math.round(n)}: ${num(r / Math.round(n), 1)} ohms`, mueve: (e, x) => ({ n: clamp(Math.round((x - X) / w), 1, N) }), pasa: (e, z) => ({ n: clamp(Math.round(e.n) + Math.sign(z), 1, N) }) }]
    };
  },
  guion: { de: () => 1, pone: v => ({ n: r2(v) }), pasos: [[1, 300, 1100], [2, 700, 1300], [3, 700, 1500], [4, 500, 300], [5, 500, 300], [6, 500, 1600], [3, 1500, 600]] }
};

/* ---------- Un arreglo mixto, con números ----------
   Tres ohms en serie con el par de 4 y 12: 6 V y 6 V; 2 A que se reparten en 1.5 y 0.5. Cada cuadro mide 1 V por 0.5 A. */
const MX = { V: 12, kx: 90, ky: 26, T: 44, X: 176 };
const mixto = {
  inicio: { ver: 'datos', f: [] },
  caja: () => [0, 0, 519, 410],
  arma: (capa, { ver: v }) => {
    const { V, kx, ky, T, X } = MX, B = T + V * ky, todo = v === 'todo', q = serie(res(3), paralelo(res(4), res(12))), c = circuito(capa, { x: X, y: T, V, kx, ky, celda: todo ? [.5, 1] : null, bateria: COCHE(T, V * ky) }, q), [a, b, d] = c.pinta(q).hojas, x = X + a.w;
    const pon2 = (h, i, dentro) => { const u = dentro ? h.cx + 20 : h.x + h.w + 10, y = h.y + h.h / 2; rotulo(capa, u, y - 6, `R_${i}`, 'cr-valor', der); rotulo(capa, u, y + 21, ohm(h.R), 'cr-valor', der); };
    if (!todo) { pon2(a, 1, true); pon2(b, 2, true); pon2(d, 3, false); }
    else { [[a, 1], [b, 2]].forEach(([h, i]) => rotulo(capa, h.cx + 20, h.y + h.h / 2 + 7, `R_${i}`, 'cr-valor', der)); rotulo(capa, x + 8, d.y + d.h / 2 + 7, 'R_3', 'cr-valor', der); const vc = () => cota(capa, { dx: 11, letra: ACENTO }), ic = o => cota(capa, { letra: ACENTO, ...o }); vc()(x + 44, a.y + 1, x + 44, a.y + a.h - 1, '6 V'); vc()(x + 44, b.y + 1, x + 44, b.y + b.h - 1, '6 V'); ic({ dy: -9 })(X, T - 14, x, T - 14, '2 A'); ic({ dy: 25 })(X, B + 13, X + b.w - 1, B + 13, '1.5 A'); ic({ dy: 25 })(X + b.w + 1, B + 13, x, B + 13, '0.5 A'); }
    return { pinta: ({ f }) => c.pinta(q, f), corre: ({ f }, seg) => ({ f: c.anda(q, f, seg, 24) }) };
  }
};

/* ---------- La potencia es el área ----------
   El mismo rectángulo, medido de tres maneras: V por I; I por IR, y V por V/R. */
const AR = { ambos: ['V', 'I'], corriente: ['IR', 'I'], voltaje: ['V', null] };
const area = {
  inicio: { ver: 'ambos' },
  caja: () => [0, 0, 250, 208],
  arma: (capa, { ver: v }) => {
    const [a, b] = AR[v], x = 62, y = 12, w = 152, h = 132; recta(capa, x, y, w, h, 'cr-caja'); recta(capa, x, y, w, h, 'cr-orilla'); rotulo(capa, x + w / 2, y + h / 2 + 12, 'P', 'cr-potencia');
    cota(capa, { dx: 11, lado: -1, letra: ACENTO })(x - 16, y, x - 16, y + h, a); cota(capa, { dy: 27, letra: ACENTO })(x, y + h + 16, x + w, y + h + 16, b || ''); if (!b) { const g = grupo(capa, x + w / 2, y + h + 38); rotulo(g, 0, -3, 'V', ACENTO); linea(g, -13, 3, 13, 3, 'cr-raya'); rotulo(g, 0, 24, 'R', ACENTO); } return { pinta() {} };
  }
};

/* ---------- Uno de los dos circuitos, solo ----------
   watts: la cuenta de sus cuadritos, de 1 V por 1 A; calor: cada resistencia, tan al rojo como su potencia; icono: sólo cómo van conectadas. */
const UN = { V: 12, r: [2, 6], K: 19 };
const fuego = P => clamp((Math.log(P) - Math.log(3)) / (Math.log(80) - Math.log(3)), 0, 1), TONOS = ['#8c2f1c', '#c23a17', '#ea5a14', '#ff8a1c', '#ffc146'], tono = u => { const i = Math.min(3, Math.floor(u * 4)), k = u * 4 - i, h = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)), [a, b] = [h(TONOS[i]), h(TONOS[i + 1])]; return `rgb(${a.map((v, j) => Math.round(mezcla(v, b[j], k))).join(' ')})`; };
const uno = {
  inicio: { como: 'serie', ver: 'watts', f: [], t: 0 },
  caja: (modo, { ver: v, como }) => v === 'icono' ? (como === 'serie' ? [76, 0, 88, 170] : [40, 0, 160, 170]) : [0, 0, 430, 292],
  arma: (capa, { como, ver: v, K = UN.K }) => {
    const enSerie = como === 'serie', { V, r } = UN, q = (enSerie ? serie : paralelo)(...r.map(z => res(z)));
    if (v === 'icono') {
      const c = circuito(capa, { cx: 120, y: 22, V, kx: enSerie ? 40 : 18, ky: 10.5, cola: 18 }, q); c.pinta(q); return { pinta: ({ f }) => c.pinta(q, f), corre: ({ f }, seg) => ({ f: c.anda(q, f, seg, 9) }) };
    }
    const T = 30, B = T + V * K, X = enSerie ? 216 : 176, w = v === 'watts', c = circuito(capa, { x: X, y: T, V, kx: K, ky: K, celda: w ? [1, 1] : null, bateria: ['coche', 0, T + V * K / 2 - 28, 104, '12 V'] }, q), Q = c.pinta(q), P = Q.hojas.map(h => h.V * h.I), G = grupo(capa);
    Q.hojas.forEach((h, i) => {
      if (enSerie) { rotulo(capa, h.x - 13, h.y + h.h / 2 + 7, ohm(r[i]), 'cr-valor', izq); rotulo(capa, h.x + h.w + 14, h.y + h.h / 2 + 8, `${num(P[i], 1)} W`, 'cr-watts', der); }
      else { rotulo(capa, h.cx, T - 11, ohm(r[i]), 'cr-valor'); rotulo(capa, h.cx + (i ? 10 : 0), B + 30, `${num(P[i], 1)} W`, 'cr-watts'); }
      if (!w) { const u = fuego(P[i]), d = zigzag(h.cx, h.y, h.y + h.h), m = h.y + h.h / 2, z = Math.min(56, h.h * .7) / 2, soloZ = d.replace(/^M[^V]+V[\d.]+/, `M${r2(h.cx)} ${r2(m + z)}`).replace(/V[\d.-]+$/, ''); for (const [a, o] of [[26, .1 + .22 * u], [15, .16 + .3 * u], [7, .5 + .4 * u]]) traza(G, soloZ, 'cr-fuego', { style: `stroke:${tono(u)};stroke-width:${a}px`, opacity: r2(o) }); traza(G, soloZ, 'cr-fuego', { style: `stroke:${tono(Math.min(1, u + .2))};stroke-width:4px` }); }
    });
    return { pinta: ({ f, t }) => { c.pinta(q, f); if (!w) pon(G, { opacity: r2(.9 + .1 * Math.sin(t * 2.6)) }); }, corre: ({ f, t }, seg) => ({ t: r2((t + seg) % 1000), f: c.anda(q, f, seg, 7) }) };
  }
};
// Los dos, uno sobre otro, para ir junto a sus cuentas.
const ambos = {
  inicio: { f: [], g: [], t: 0 },
  caja: modo => modo === 'tele' ? [0, 0, 356, 510] : [0, 0, 400, 510],
  arma: capa => { const [S, P] = [['serie', 0], ['paralelo', 262]].map(([como, y]) => uno.arma(grupo(capa, 0, y), { como, ver: 'watts', K: 16 })); return { pinta: ({ f, g, t }) => { S.pinta({ f, t }); P.pinta({ f: g, t }); }, corre: ({ f, g, t }, seg) => ({ f: S.corre({ f, t }, seg).f, g: P.corre({ f: g, t }, seg).f }) }; }
};

/* ---------- Dónde cae la equivalente ----------
   Una regla de ohms: en serie, siempre a la derecha de la mayor; en paralelo, siempre a la izquierda de la menor. */
const RG = { X: 44, K: 6.6, Y: 176, MAX: 60, FIN: 120 };
const regla = {
  inicio: { a: 20, b: 60 },
  caja: modo => [0, 34, modo === 'cel' ? 480 : 880, 184],
  arma: (capa, e0, modo) => {
    const { Y, FIN } = RG, [X, K, W] = modo === 'cel' ? [26, 3.4, 480] : [RG.X, RG.K, 880], x = v => X + v * K, ZP = recta(capa, 0, Y - 13, 0, 26, 'cr-zona'), ZS = recta(capa, 0, Y - 13, 0, 26, 'cr-zona'); linea(capa, X, Y, x(FIN) + 14, Y, 'fg-eje');
    for (let v = 0; v <= FIN; v += 10) { linea(capa, x(v), Y, x(v), Y + (v % 20 ? 7 : 11), 'fg-eje'); if (v % 20 === 0) rotulo(capa, x(v), Y + 34, v === FIN ? `${v} Ω` : String(v), 'fg-t'); }
    const banda = (s, y) => { const g = grupo(capa); return { l: linea(g, 0, y + 10, 0, Y, 'cr-asta'), t: rotulo(g, 0, y, '', 'cr-watts'), n: rotulo(g, 0, y - 28, s, 'fg-t cr-otra'), p: circulo(g, 0, Y, 7, 'cr-cae') }; }, P = banda('en paralelo', 84), S = banda('en serie', 84), L = ['R_1', 'R_2'].map(s => rotulo(capa, 0, Y - 30, s, 'cr-valor'));
    // Si las dos caen cerca, sus letreros se apartan: el de paralelo siempre queda a la izquierda.
    const pone = (o, v, t) => { const u = x(v); pon(o.l, { x1: r1(t), x2: r1(u) }); pon(o.p, { cx: r1(u) }); for (const z of [o.t, o.n]) pon(z, { x: r1(t) }); escribe(o.t, `${num(v, 1)} Ω`); };
    return {
      pinta: ({ a, b }) => { const m = Math.min(a, b), M = Math.max(a, b), s = a + b, p = a * b / s; pon(ZP, { x: X, width: r1(m * K) }); pon(ZS, { x: r1(x(M)), width: r1(x(FIN) + 14 - x(M)) }); const [u, v] = [x(p), x(s)], junta = Math.max(0, 128 - (v - u)) / 2, t = Math.max(62, u - junta); pone(P, p, t); pone(S, s, clamp(Math.max(v + junta, t + 128), 62, W - 62)); const c = Math.abs(a - b) * K < 34 ? 17 - Math.abs(a - b) * K / 2 : 0; [a, b].forEach((v, i) => pon(L[i], { x: r1(x(v) + ((v < (i ? a : b)) || (a === b && !i) ? -c : c)) })); },
      asas: ['a', 'b'].map((k, i) => ({ nombre: `La resistencia ${i + 1}`, en: e => [x(e[k]), Y], ...TOMA, dicho: e => `${e[k]} Ω; en serie, ${e.a + e.b}; en paralelo, ${num(e.a * e.b / (e.a + e.b), 1)}`, mueve: (e, u) => ({ [k]: clamp(Math.round((u - X) / K), 4, RG.MAX) }), pasa: (e, z) => ({ [k]: clamp(e[k] + z, 4, RG.MAX) }) }))
    };
  },
  guion: { de: () => 0, pone: u => ({ a: Math.round(20 + 20 * u), b: Math.round(60 - 20 * u) }), pasos: [[0, 300, 1500], [1, 2600, 1600], [0, 2600, 300]] }
};

/* ---------- Un cable con sus electrones ----------
   Por sus puntos, en el sentido en que van. «c»: cuánto camino traen ya los puntos, para que al pasar de un cable a otro sigan siendo los
   mismos. */
function hilo(p, q, { D = 24, clase = '' } = {}) {
  const g = grupo(p), d = camino(...q), largo = q.slice(1).reduce((a, b, i) => a + Math.hypot(b[0] - q[i][0], b[1] - q[i][1]), 0), k = traza(g, d, 'cr-cable' + clase), z = grupo(g, 0, 0, 'cr-puntos'), e = traza(z, d, 'cr-electrones'); if (D !== 24) pon(z, { style: `stroke-dasharray:0 ${D}` });
  return { g, largo, k, puntos: z, pinta: (f, c = 0) => pon(e, { 'stroke-dashoffset': r2((((c - f) % D) + D) % D) }) };
}
// Un multímetro en el camino, parado sobre el cable de altura Y: dónde queda y por dónde entra y sale ese cable.
function enCamino(x, Y, w, baja, espejo) { const m = IL['circuitos-multimetro'], k = w / m.de[0], X = q => espejo ? x + w - q[0] * k : x + q[0] * k, j = Y - baja, [n, r] = [X(m.negra), X(m.roja)]; return { y: j - m.negra[1] * k, desvio: [[n, Y], [n, j], [r, j], [r, Y]] }; }

/* ---------- Cómo se mide ----------
   El amperímetro va en el camino: por él pasa la corriente, y marca el ancho. El voltímetro va entre los dos extremos, y marca el alto. Los
   electrones entran por la negra, que va del lado del −, y salen por la roja. */
const ME = { V: 12, r: [2, 6], kx: 25, ky: 17 };
const medidores = {
  inicio: { ver: 'corriente', f: [] },
  caja: (modo, { ver: v }) => v === 'iguales' ? [0, 14, 440, 372] : [0, 14, 440, 278],
  arma: (capa, { ver: v }) => {
    const { V, r, kx, ky } = ME, q = serie(...r.map(z => res(z))), T = v === 'iguales' ? 168 : 44, H = V * ky, B = T + H, X = { corriente: 312, voltaje: 188, iguales: 312 }[v], w = V / 8 * kx, bat = { bateria: COCHE(T, H) };
    let c; const anda = { pinta: ({ f }) => c.pinta(q, f), corre: ({ f }, seg) => ({ f: c.anda(q, f, seg, 14) }) }, omega = (lado, d = 13) => c.red(q).hojas.forEach((h, i) => rotulo(capa, lado < 0 ? h.x - d : h.x + h.w + d, h.y + h.h / 2 + 7, ohm(r[i]), 'cr-valor', lado < 0 ? izq : der));
    if (v === 'voltaje') {
      c = circuito(capa, { x: X, y: T, V, kx, ky, ...bat }, q); const [, h] = c.pinta(q).hojas, m = multimetro(capa, 322, 74, 92), cx = X + w / 2, [rx, ry] = m.roja, [nx, ny] = m.negra; omega(-1); m.marca('9.00 V');
      traza(capa, `M${r1(rx)} ${r1(ry)}C${r1(rx)} ${r1(ry + 52)} 434 ${r1(ry + 48)} 434 ${r1(ry)}V66Q434 38 406 38H318Q296 38 296 60V${h.y - 22}Q296 ${h.y} 274 ${h.y}H${cx + 42}`, 'cr-punta cr-punta--roja'); traza(capa, `M${r1(nx)} ${r1(ny)}V${B - 24}Q${r1(nx)} ${B} ${r1(nx - 24)} ${B}H${cx + 42}`, 'cr-punta cr-punta--negra');
      lleva(punta(capa, 'roja', 1, 0), cx, h.y); lleva(punta(capa, 'negra', 1, 0), cx, B); clavijas(capa, m); cota(capa, { dx: 10, letra: ACENTO })(cx + 32, h.y + 12, cx + 32, B - 12, '9 V'); return anda;
    }
    const w1 = v === 'iguales' ? 76 : 92, x1 = v === 'iguales' ? 166 : 162, a = enCamino(x1, B, w1, 32), b = v === 'iguales' && enCamino(x1, T, w1, 32, true);
    c = circuito(capa, { x: X, y: T, V, kx, ky, ...bat, desvio: a.desvio, desvioAlto: b ? b.desvio : null }, q); const Q = c.pinta(q);
    for (const [z, e] of [[a, false], [b, true]]) if (z) { const m = multimetro(capa, x1, z.y, w1, e); m.marca('1.50 A'); clavijas(capa, m, 14); }
    if (v === 'iguales') { omega(-1); Q.hojas.forEach(h => cota(capa, { dx: 11, letra: ACENTO })(X + w + 18, h.y + 1, X + w + 18, h.y + h.h - 1, volt(h.V))); } else { omega(1); cota(capa, { dy: 25, letra: ACENTO })(X, B + 13, X + w, B + 13, '1.5 A'); }
    return anda;
  }
};

/* ---------- El amperímetro, en paralelo ----------
   Casi no tiene resistencia: conectado entre los dos cables, casi toda la corriente se va por él, su fusible se
   funde y se queda en 0. En serie marca los 2 A.
   Arriba, así no; abajo, así sí. */
const CO = { V: 12, r: 6, kx: 26, ky: 12.4, T: 40, X: 372, Y2: 236, CICLO: 9, TOCA: 1.6, FUNDE: 2.7 };
const corto = {
  inicio: { t: 0, a: 0, b: 0, c: 0, f: [] },
  final: { t: 8, a: 0, b: 0, c: 0, f: [] },
  caja: () => [0, 0, 500, 432],
  arma: capa => {
    const { V, r, kx, ky, T, X, Y2, CICLO, TOCA, FUNDE } = CO, H = V * ky, B = T + H, w = V / r * kx, cx = X + w / 2, q = res(r);
    // así no
    const bt = bateria(capa, 'coche', 0, T + H / 2 - 28, 104, '12 V'), x = 150, N = 60, y = 54, k = N / IL['circuitos-multimetro'].de[0], xn = x + 93.6 * k, xr = x + 235.2 * k, yj = y + 498 * k, xp = 240, yb = yj + 20, ROJA = ' cr-punta cr-punta--roja', NEGRA = ' cr-punta cr-punta--negra';
    const h1 = hilo(capa, [bt.menos, [bt.menos[0], bt.menos[1] - 12], [118, bt.menos[1] - 12], [118, B], [xn, B]]), h2 = hilo(capa, [[xn, B], [cx, B]]), h3 = hilo(capa, [[cx, T], [xp, T]]), h4 = hilo(capa, [[xp, T], [bt.mas[0], T], bt.mas]), R = circuito(capa, { x: X, y: T, V, kx, ky }, q);
    const h5 = hilo(capa, [[xn, B], [xn, yj]], { clase: NEGRA }), h6 = hilo(capa, [[xr, yj], [xr, yb], [xp, yb], [xp, T]], { clase: ROJA }), P = punta(capa, 'roja', 0, 1); circulo(capa, xn, B, 6.5, 'cr-nodo'); const n2 = circulo(capa, xp, T, 6.5, 'cr-nodo'), luz = luzEn(capa, x + N / 2, y + 50, 74, '#ffb347', .5), m = multimetro(capa, x, y, N); clavijas(capa, m);
    const nota = rotulo(capa, xp + 16, T + 62, 'fusible', 'cr-aviso', der), nota2 = rotulo(capa, xp + 16, T + 88, 'fundido', 'cr-aviso', der); rotulo(capa, 0, 20, 'En paralelo', 'cr-titulo', der); rotulo(capa, X + w + 12, T + H / 2 + 7, '6 Ω', 'cr-valor', der);
    // así sí
    const T2 = Y2 + 40, B2 = T2 + H, W2 = 78, d = enCamino(178, B2, W2, 24), S = circuito(capa, { x: X, y: T2, V, kx, ky, bateria: ['coche', 0, T2 + H / 2 - 28, 104, '12 V'], desvio: d.desvio }, q), m2 = multimetro(capa, 178, d.y, W2); m2.marca('2.00 A'); clavijas(capa, m2, 10); rotulo(capa, 0, Y2 + 20, 'En serie', 'cr-titulo', der); rotulo(capa, X + w + 12, T2 + H / 2 + 7, '6 Ω', 'cr-valor', der); S.pinta(q);
    return {
      pinta: ({ t, a, b, c, f }) => {
        const toca = t >= TOCA, funde = t >= FUNDE, L = h1.largo, sale = clamp((CICLO - t) / .4, 0, 1); h1.pinta(a); h4.pinta(a); h2.pinta(b, L); R.pinta(q, [b - L - h2.largo]); h3.pinta(b, L + h2.largo + H); h5.pinta(c, L); h6.pinta(c, L + h5.largo);
        m.marca(toca && !funde ? (Math.floor(t * 9) % 2 ? '' : '– – –') : '0.00 A'); const baja = 30 * (1 - tramo(t, .7, TOCA)); lleva(P, xp, T + baja); pon(h6.k, { d: camino([xr, yj], [xr, yb], [xp, yb], [xp, T + baja + 20]) }); ver(h6.puntos, toca); ver(n2, toca); pon(luz, { opacity: r2(toca ? (funde ? Math.max(0, 1 - (t - FUNDE) / .5) : .25 + .2 * Math.sin(t * 40)) : 0) }); for (const z of [nota, nota2]) claro(z, funde ? tramo(t, FUNDE, FUNDE + .4) * sale : 0); S.pinta(q, f);
      },
      corre: ({ t, a, b, c, f }, seg) => { const n = (t + seg) % CICLO, ya = n >= TOCA && n < FUNDE ? 1 : 0; return { t: n, a: r2((a + (28 + 300 * ya) * seg) % 7200), b: r2((b + 28 * seg) % 7200), c: r2((c + 300 * ya * seg) % 7200), f: S.anda(q, f, seg, 14) }; }
    };
  }
};

/* ---------- La equivalente ----------
   En la caja se cambia un arreglo por una sola resistencia y afuera no se nota: la misma batería y los mismos 1.5 A. */
const EQ = { V: 12, kx: 88, ky: 20, T: 84, CX: 398, B: 324, CAJA: [284, 34, 230, 340] }, EQS = [serie(res(2), res(6)), res(8), paralelo(res(12), res(24)), res(8)];
const caja = {
  inicio: { n: 0, m: 0, t: 0, d: false, f: 0, g: [[], [], [], []] },
  caja: () => [0, 14, 519, 384],
  arma: capa => {
    const { V, kx, ky, T, CX, B, CAJA: [x, y, w, h] } = EQ, COLA = 14, bt = bateria(capa, 'coche', 0, T + 92, 112, '12 V'), a = enCamino(174, B + COLA, 92, 34);
    const h1 = hilo(capa, [bt.menos, [bt.menos[0], bt.menos[1] - 12], [126, bt.menos[1] - 12], [126, B + COLA], ...a.desvio, [CX, B + COLA]]), h2 = hilo(capa, [[CX, T - COLA], [bt.mas[0], T - COLA], bt.mas]); recta(capa, x, y, w, h, 'cr-negra', { rx: 14 });
    const m = multimetro(capa, 174, a.y, 92); m.marca('1.50 A'); clavijas(capa, m, 14); for (const v of [T - COLA, B + COLA]) circulo(capa, x, v, 6.5, 'cr-contacto');
    const C = EQS.map(q => { const c = circuito(grupo(capa, 0, 0, 'cr-sin-caja'), { cx: CX, y: T, V, kx, ky, cola: COLA }, q), g = grupo(capa), sola = !!q.r; c.pinta(q).hojas.forEach((z, i) => { const l = q.p && !i ? -1 : 1; rotulo(g, z.cx + 18 * l, z.y + z.h / 2 + 7, sola ? 'R_e = 8 Ω' : ohm(z.R), sola ? ACENTO : 'cr-valor', l < 0 ? izq : der); }); return { c, q, g }; });
    return {
      pinta: ({ n, f, g }) => { h1.pinta(f, -h1.largo); h2.pinta(f); C.forEach(({ c, q, g: r }, i) => { const u = Math.min(Math.abs(n - i), Math.abs(n - i - 4), Math.abs(n - i + 4)), o = clamp(1 - 2 * u, 0, 1); claro(c.g, o); claro(r, o); if (o) c.pinta(q, g[i]); }); },
      corre: ({ n, m: k, t, d, f, g }, seg) => { let a = t, z = k; if (!d) { a = t + seg; if (a > 2.9) { a = 0; z = (k + 1) % 4; } } const va = ((z - n) % 4 + 4) % 4; return { t: a, m: z, n: va < .001 ? z : (n + Math.min(va, seg / .8)) % 4, f: r2((f + 30 * seg) % 7200), g: C.map(({ c, q }, i) => c.anda(q, g[i], seg, 20)) }; },
      asas: [{ nombre: 'Lo que hay en la caja', en: () => [CX, (T + B) / 2], ...TOMA, clase: 'cr-toca', zona: { x: -98, y: -160, width: 196, height: 320 }, dicho: ({ m: k }) => ['2 y 6 ohms en serie', 'una de 8 ohms', '12 y 24 ohms en paralelo', 'una de 8 ohms'][k], toma: e => ({ d: true, m: (e.m + 1) % 4 }), mueve: () => null, pasa: e => ({ d: true, m: (e.m + 1) % 4 }) }]
    };
  }
};

/* ---------- Los kΩ y los mA ----------
   Una pila de 9 V con dos resistencias de verdad, café, verde y rojo: 1,500 Ω cada una. El multímetro va en el camino: 3 mA. */
const MI = { T: 62, B: 424, XR: 496, w: 128 };
const milis = {
  inicio: { f: 0 },
  caja: () => [0, 14, 510, 424],
  arma: capa => {
    const { T, B, XR, w } = MI, bt = bateria(capa, '9v', 14, 206, 98, '9 V'), a = enCamino(280, B, w, 46), h = hilo(capa, [bt.menos, [bt.menos[0], bt.menos[1] - 14], [136, bt.menos[1] - 14], [136, B], ...a.desvio, [XR, B], [XR, T], [bt.mas[0], T], bt.mas]), m = multimetro(capa, 280, a.y, w); m.marca('3.00 mA'); clavijas(capa, m, 20);
    const R = IL['circuitos-resistencia'], k = .46, i = R.c0[0], j = R.c1[0]; for (const x of [120, 316]) { const s = crea('svg', { x, y: r1(T - R.de[1] * k / 2), width: r1((j - i + 60) * k), height: r1(R.de[1] * k), viewBox: `${i - 30} 0 ${j - i + 60} ${R.de[1]}` }, capa); ilustra(s, 'circuitos-resistencia', 0, 0, R.de[0]); rotulo(capa, x + (j - i + 60) * k / 2, T + 46, '1.5 kΩ', 'cr-valor'); }
    return { pinta: ({ f }) => h.pinta(f), corre: ({ f }, seg) => ({ f: r2((f + 14 * seg) % 7200) }) };
  }
};

/* ---------- Una casa ----------
   Los dos cables que llegan de la calle: uno sube por el muro de en medio y el otro por los de afuera. Cada aparato va entre los dos, con sus
   120 V. Se apagan uno por uno y los demás siguen. */
const CS = { X: 9.5, Y: 2, k: .4266, A: 30.4, B: 259.1, D: 487.7, techo: 42.1, base: 322, LUZ: [[178, 51], [373.4, 51], [178, 185], [373.4, 185]] };
const TURNO = 2.6, casa = {
  inicio: { o: [1, 1, 1, 1, 1], l: [1, 1, 1, 1, 1], t: 0, d: false },
  final: { l: [1, 1, 1, 0, 1] },
  caja: () => [0, 0, 519, 372],
  arma: capa => {
    const { X, Y, k, A, B, D, techo, base, LUZ } = CS, C = IL['circuitos-casa-por-dentro'], { en } = ilustra(capa, 'circuitos-casa-por-dentro', X, Y, 500), cuarto = ['r', 'b', 'c', 's'].map(n => { const [a, b] = [en(C[n + 0]), en(C[n + 1])]; return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; });
    const defs = crea('defs', {}, capa), L = grupo(capa), noche = cuarto.map(([x, y, w, h]) => { const id = unico('cr-cuarto'); crea('rect', { x, y, width: w, height: h }, crea('clipPath', { id }, defs)); return { n: recta(L, x, y, w, h, 'cr-noche'), g: grupo(L, 0, 0) , id }; });
    const re = [204, 210, 44.7, 100], refri = ilustra(capa, 'circuitos-refrigerador', re[0], re[1], re[2]), oscuro = recta(capa, re[0] + 1, re[1] + 1, re[2] - 2, refri.h - 2, 'cr-noche', { rx: 4 }), frio = grupo(capa);
    // Los cables: el de afuera, negro; el de en medio, blanco. Las ramas de cada aparato, hasta el centro de su lámpara.
    const W = grupo(capa), negro = d => traza(W, d, 'cr-fase'), blanco = d => { traza(W, d, 'cr-neutro cr-neutro--orilla'); traza(W, d, 'cr-neutro'); };
    negro(`M${A} ${Y + 326}V${techo}H${D}V${LUZ[3][1]}`); LUZ.forEach(([x, y], i) => negro(`M${i % 2 ? D : A} ${y}H${i % 2 ? x + 3 : x - 3}`)); negro(`M${A} ${base}H${re[0] + 22}V${re[1] + refri.h - 2}`);
    blanco(`M${B} ${Y + 326}V${LUZ[0][1]}`); LUZ.forEach(([x, y], i) => blanco(`M${B} ${y}H${i % 2 ? x - 3 : x + 3}`)); blanco(`M${B} 268H${re[0] + re[2] - 1}`); for (const y of [LUZ[0][1], LUZ[2][1]]) circulo(W, B, y, 4.4, 'cr-union'); circulo(W, B, 268, 4.4, 'cr-union'); for (const [x, y] of [[A, LUZ[0][1]], [D, LUZ[1][1]], [A, LUZ[2][1]], [A, base]]) circulo(W, x, y, 4.4, 'cr-union cr-union--fase');
    const luces = LUZ.map(([x, y], i) => { const g = noche[i].g; g.setAttribute('clip-path', `url(#${noche[i].id})`); luzEn(g, x, y + 40, 124, '#ffd98a', .42); ilustra(capa, 'circuitos-lampara-techo', x - 18, y - 2, 36); return luzEn(capa, x, y + 43, 15, '#fff6d6', .5); });
    const led = circulo(frio, re[0] + 9, re[1] + 13, 2.6, 'cr-led'), brillo = luzEn(frio, re[0] + 9, re[1] + 13, 8, '#7fe0ff', .4);
    cota(capa, { dy: 27, letra: ACENTO })(A, Y + 339, B, Y + 339, '120 V');
    const toca = i => e => ({ d: true, o: e.o.map((v, j) => j === i ? 1 - v : v) }), nombres = ['La luz de la recámara', 'La luz del baño', 'La luz de la cocina', 'La luz de la sala', 'El refrigerador'], ORDEN = [0, 3, 1, 2, 4];
    return {
      pinta: ({ l }) => { noche.forEach((z, i) => { pon(z.n, { opacity: r2(.62 * (1 - l[i])) }); pon(z.g, { opacity: r2(.85 * l[i]) }); pon(luces[i], { opacity: r2(l[i]) }); }); pon(oscuro, { opacity: r2(.3 * (1 - l[2])) }); pon(led, { opacity: r2(.25 + .75 * l[4]) }); pon(brillo, { opacity: r2(l[4]) }); },
      corre: ({ o, l, t, d }, seg) => { const n = d ? t : (t + seg) % (TURNO * 6), i = Math.floor(n / TURNO) - 1, z = d ? o : o.map((_, j) => i >= 0 && ORDEN[i] === j && n % TURNO < TURNO - .5 ? 0 : 1); return { t: n, o: z, l: l.map((v, j) => r2(clamp(v + clamp(z[j] - v, -seg / .18, seg / .18), 0, 1))) }; },
      asas: [...cuarto.map(([x, y, w, h], i) => ({ nombre: nombres[i], en: () => [LUZ[i][0], LUZ[i][1] + 36], ...TOMA, clase: i ? 'cr-toca cr-callada' : 'cr-toca', zona: { x: x - LUZ[i][0], y: y - LUZ[i][1] - 36, width: i === 2 ? re[0] - x - 4 : w, height: h }, dicho: ({ o }) => o[i] ? 'prendida' : 'apagada; las demás siguen', toma: toca(i), mueve: () => null, pasa: toca(i) })), { nombre: nombres[4], en: () => [re[0] + re[2] / 2, re[1] + 50], ...TOMA, clase: 'cr-toca cr-callada', zona: { x: -24, y: -50, width: 48, height: 100 }, dicho: ({ o }) => o[4] ? 'prendido' : 'apagado; lo demás sigue', toma: toca(4), mueve: () => null, pasa: toca(4) }]
    };
  }
};

/* ---------- La pastilla ----------
   Cada aparato toma 10 A: su rectángulo mide 120 V de alto y 10 A de ancho. Por la pastilla pasa todo el ancho, y aguanta 15 A. El tiempo va
   apretado: con 20 A, una de 15 A tarda unos minutos en botarse. En el enchufe los electrones van y vienen. */
const PS = { V: 120, kx: 12.6, ky: 1.9, R: 12, CICLO: 11, PRENDE: 2.6, BOTA: 6 };
const pastilla = {
  inicio: { ver: 'suma', t: 0, d: false, a: 1, b: 1, w: 0 },
  final: { t: 4.6, b: 1 },
  caja: (modo, { ver: v }) => v === 'cada' ? [0, 0, 420, 372] : [0, 0, 519, 414],
  arma: (capa, { ver: v }) => {
    const { V, kx, ky, CICLO, PRENDE, BOTA } = PS, cada = v === 'cada', T = cada ? 40 : 76, H = V * ky, B = T + H, X = cada ? 100 : 232, w = 10 * kx, NOM = ['plancha', 'microondas'];
    const caj = [0, 1].map(i => { const g = grupo(capa), x = X + i * w; recta(g, x + 1.2, T, w - 2.4, H, 'cr-caja'); if (i && !cada) recta(g, x + w / 2, T, w / 2 - 1.2, H, 'cr-exceso'); recta(g, x + 1.2, T, w - 2.4, H, 'cr-orilla'); return g; });
    const cx = i => X + (i + .5) * w, ap = [{ n: 'circuitos-plancha', w: 112 }, { n: 'luz-espectro-microondas', w: 114 }].map((a, i) => { const z = IL[a.n].de, h = z[1] / z[0] * a.w; return { ...a, h, x: cx(i) - a.w / 2, y: T + H / 2 - h / 2 }; });
    // Cada rama, arriba y abajo de su aparato; los puntos van y vienen.
    const R = ap.map((a, i) => [hilo(capa, [[cx(i), B], [cx(i), a.y + a.h - 6]]), hilo(capa, [[cx(i), a.y + 6], [cx(i), T]])]), rieles = [hilo(capa, [[cx(0), B], [cx(1), B]]), hilo(capa, [[cx(1), T], [cx(0), T]])], _ = ap.forEach(a => ilustra(capa, a.n, a.x, a.y, a.w)), kp = ap[0].w / IL['circuitos-plancha'].de[0], foco = luzEn(capa, ap[0].x + 153 * kp, ap[0].y + 185 * kp, 11, '#ff5a3c', .45), h = grupo(capa, ap[1].x + 45, ap[1].y + 34); h.setAttribute('transform', `translate(${r1(ap[1].x + 45)} ${r1(ap[1].y + 34)}) scale(1.5 1)`); const luz = [foco, luzEn(h, 0, 0, 25, '#ffe2a0', .55)]; let P = null, pasa = null;
    if (cada) { cota(capa, { dx: 11, lado: -1, letra: ACENTO })(X - 16, T + 1, X - 16, B - 1, '120 V'); }
    else {
      const z = IL['circuitos-pastilla'], W = 62, x = 24, k = W / z.de[0], y = 122, a = [x + z.arriba[0] * k, y + z.arriba[1] * k], b = [x + z.abajo[0] * k, y + z.abajo[1] * k], Y2 = 392;
      P = [hilo(capa, [[142, Y2], [142, B], [cx(0), B]]), hilo(capa, [[cx(0), T], [a[0], T], a]), hilo(capa, [b, [b[0], Y2]])]; const bien = grupo(capa), mal = grupo(capa); ilustra(bien, 'circuitos-pastilla', x, y, W); ilustra(mal, 'circuitos-pastilla-botada', x, y, W); pasa = { bien, mal }; for (const u of [b[0], 142]) circulo(capa, u, Y2, 6, 'cr-contacto');
      cota(capa, { dy: -11, letra: 'fg-t' })(X, T - 18, X + 15 * kx, T - 18, 'aguanta 15 A'); rotulo(capa, (b[0] + 142) / 2, Y2 + 6, '120 V', 'fg-t');
    }
    const cot = [0, 1].map(i => { const c = cota(capa, { dy: 27, letra: ACENTO }); c(X + i * w + 2, B + 15, X + (i + 1) * w - 2, B + 15, '10 A'); return c.g; }), suma_ = cada ? null : cota(capa, { dy: 27, letra: ACENTO }); if (suma_) suma_(X + 2, B + 56, X + 2 * w - 2, B + 56, '20 A');
    const nivel = t => { const bota = t >= BOTA, prende = t >= PRENDE; return [bota ? 0 : 1, prende && !bota ? 1 : 0]; };
    return {
      pinta: ({ a, b, w: g, t }) => {
        const S = 9 * Math.sin(g * 5); caj.forEach((z, i) => pon(z, { opacity: r2(i ? b : a) })); luz.forEach((z, i) => pon(z, { opacity: r2((i ? b : a) * .8) })); R.forEach((q, i) => q.forEach(h => h.pinta(S * (i ? b : a)))); rieles.forEach(h => h.pinta(S * b)); cot.forEach((z, i) => claro(z, i ? b : a));
        if (P) { P.forEach(h => h.pinta(S * (a + b))); claro(suma_.g, Math.min(a, b)); const bota = t >= BOTA; ver(pasa.bien, !bota); ver(pasa.mal, bota); }
      },
      corre: ({ a, b, w: g, t, d }, seg) => { if (cada) return { w: r2((g + seg) % 125.66) }; const n = d && t >= BOTA ? t : (t + seg) % CICLO, [x, y] = nivel(n), va = (p, q) => clamp(p + clamp(q - p, -seg / .25, seg / .25), 0, 1); return { t: n, w: r2((g + seg) % 125.66), a: r2(va(a, x)), b: r2(va(b, y)) }; },
      asas: cada ? [] : [{ nombre: 'La pastilla', en: () => [55, 234], ...TOMA, clase: 'cr-toca', zona: { x: -40, y: -110, width: 80, height: 220 }, dicho: ({ t }) => t >= BOTA ? 'botada' : 'arriba', toma: e => e.t >= BOTA ? { t: .4, d: false } : { t: BOTA, d: true }, mueve: () => null, pasa: e => e.t >= BOTA ? { t: .4, d: false } : { t: BOTA, d: true } }]
    };
  }
};

/* ---------- Una serie de luces ----------
   Veinte focos en un solo camino, del enchufe al enchufe. Cuando uno se funde, el camino se abre y se apagan todos; al cambiarlo, prenden otra
   vez. Los electrones van y vienen, como en todo enchufe. */
const NV = { cx: 259.5, cy: 199, a: 197, b: 136, r: 62, N: 20, H: 60, CICLO: 10, FUNDE: 3.4, CAMBIA: 7.6, TURNOS: [8, 14, 11, 5, 9, 16] };
const lazo = (() => { const { cx, cy, a, b, r } = NV, q = PI * r / 2, L = [a - r - 5, q, 2 * (b - r), q, 2 * (a - r), q, 2 * (b - r), q, a - r - 5], T = L.reduce((x, y) => x + y, 0), arco = (X, Y, g0) => t => { const g = (g0 - t / r); return [X + r * Math.cos(g), Y + r * Math.sin(g), Math.cos(g), Math.sin(g)]; };
  const F = [t => [cx + 5 + t, cy + b, 0, 1], arco(cx + a - r, cy + b - r, PI / 2), t => [cx + a, cy + b - r - t, 1, 0], arco(cx + a - r, cy - b + r, 0), t => [cx + a - r - t, cy - b, 0, -1], arco(cx - a + r, cy - b + r, -PI / 2), t => [cx - a, cy - b + r + t, -1, 0], arco(cx - a + r, cy + b - r, -PI), t => [cx - a + r + t, cy + b, 0, 1]];
  return { T, en: s => { let i = 0; while (i < 8 && s > L[i]) s -= L[i++]; return F[i](s); } }; })();
const navidad = {
  inicio: { ver: '', roto: -1, i: 0, t: 0, d: false, l: 1, w: 0, z: false },
  caja: () => [0, 0, 519, 400],
  arma: (capa, { ver: v }) => {
    const { cx, cy, a, b, r, N, H, CICLO, FUNDE, CAMBIA, TURNOS } = NV, m = IL['circuitos-foquito'], k = H / m.de[1], ancho = m.de[0] * k, yB = cy + b, en = (i, d = 0) => { const [x, y, p, q] = lazo.en((i + .5) / N * lazo.T); return [x + p * d, y + q * d, p, q]; };
    const he = 126, we = he * IL['circuitos-enchufe'].de[0] / IL['circuitos-enchufe'].de[1], enc = ilustra(capa, 'circuitos-enchufe', cx - we / 2, 116, we), [, yc] = enc.en(IL['circuitos-enchufe'].abajo), wc = 38, hc = wc * 342 / 201, y0 = yc - hc * .36;
    const G = [grupo(capa), grupo(capa)], id = unico('cr-tibio'), dg = crea('radialGradient', { id }, crea('defs', {}, capa)); for (const [o, z] of [[0, 1], [.45, .55], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#ffc95c', 'stop-opacity': z }, dg);
    const cable = [hilo(capa, [[cx + 5, y0 + hc - 4], [cx + 5, yB]]), hilo(capa, [[cx - 5, yB], [cx - 5, y0 + hc - 4]])], d = `M${cx + 5} ${yB}H${cx + a - r}A${r} ${r} 0 0 0 ${cx + a} ${yB - r}V${cy - b + r}A${r} ${r} 0 0 0 ${cx + a - r} ${cy - b}H${cx - a + r}A${r} ${r} 0 0 0 ${cx - a} ${cy - b + r}V${yB - r}A${r} ${r} 0 0 0 ${cx - a + r} ${yB}H${cx - 5}`;
    traza(capa, d, 'cr-cable'); const puntos = traza(grupo(capa, 0, 0, 'cr-puntos'), d, 'cr-electrones'); ilustra(capa, 'circuitos-clavija', cx - wc / 2, y0, wc);
    const F = Array.from({ length: N }, (_, i) => { const [x, y, p, q] = en(i), g = grupo(capa); lleva(g, x, y, Math.atan2(q, p) * GR + 90); const luz = circulo(G[0], x + p * H * .68, y + q * H * .68, 34, 'ba-nada', { fill: `url(#${id})` }), bien = grupo(g), mal = grupo(g); ilustra(bien, 'circuitos-foquito', -ancho / 2, -H + 6, ancho); ilustra(mal, 'circuitos-foquito-fundido', -ancho / 2, -H + 6, ancho); const hilito = circulo(bien, 0, -H * .68 + 6, 6.5, 'cr-filamento'); return { luz, bien, mal, hilito }; });
    const nota = rotulo(capa, 0, 0, 'se fundió', 'cr-aviso'); if (v === 'ejemplo') { rotulo(capa, cx - we / 2 - 12, 116 + he / 2 + 7, '120 V', 'cr-valor', izq); const [x, y] = en(12, -14); rotulo(capa, x, y + 16, '30 Ω', 'cr-valor'); }
    const cambia = (e, i) => e.roto >= 0 ? { roto: -1, d: true, z: false } : { roto: i, d: true, z: false };
    return {
      pinta: ({ roto, l, w }) => {
        const S = 7 * Math.sin(w * 5) * (roto < 0 ? 1 : 0); pon(puntos, { 'stroke-dashoffset': r2(-S) }); cable.forEach(h => h.pinta(S)); F.forEach((f, i) => { ver(f.mal, i === roto); ver(f.bien, i !== roto); claro(f.luz, l); claro(f.hilito, l); });
        ver(nota, roto >= 0); if (roto >= 0) { const [x, y, p, q] = en(roto, -20); pon(nota, { x: r1(x), y: r1(y + (Math.abs(q) > .7 ? (q < 0 ? 16 : -4) : 7)), 'text-anchor': Math.abs(p) > .7 ? (p > 0 ? 'end' : 'start') : 'middle' }); }
      },
      corre: ({ roto, i, t, d, l, w: g }, seg) => { let n = t, j = i, z = roto; if (!d && v !== 'ejemplo') { n = t + seg; if (n >= CICLO) { n = 0; j = (i + 1) % TURNOS.length; } z = n >= FUNDE && n < CAMBIA ? TURNOS[j] : -1; } return { t: n, i: j, roto: z, l: r2(clamp(l + (z < 0 ? seg / .3 : -seg / .08), 0, 1)), w: r2((g + seg) % 125.66) }; },
      asas: [{ nombre: 'Los focos', en: () => en(10, 38).slice(0, 2), ...TOMA, clase: 'cr-toca', zona: { x: -260, y: -30, width: 519, height: 400 }, dicho: ({ roto }) => roto < 0 ? 'todos prendidos' : `el foco ${roto + 1} se fundió: todos apagados`, toma: () => ({ z: true }), mueve: (e, x, y) => { if (!e.z) return null; let j = 0, m = 1e9; for (let i = 0; i < N; i++) { const [u, h] = en(i, 30), q = Math.hypot(u - x, h - y); if (q < m) { m = q; j = i; } } return cambia(e, j); }, pasa: e => cambia(e, 10) }]
    };
  }
};

/* ---------- Dos aparatos en el mismo enchufe ----------
   El tostador y la cafetera, cada uno con su cable: los dos van entre los mismos dos puntos. */
const cordon = (p, d) => { traza(p, d, 'cr-cordon cr-cordon--orilla'); traza(p, d, 'cr-cordon'); };
const enchufados = {
  inicio: {},
  caja: () => [0, 0, 519, 440],
  arma: capa => {
    const enc = ilustra(capa, 'circuitos-enchufe', 6, 110, 134), E = IL['circuitos-enchufe'], C = IL['circuitos-clavija'], w = 50, h = w * C.de[1] / C.de[0], pone = (y, d) => { const g = grupo(capa), [x, v] = enc.en(E[y]); cordon(capa, d(x + h * .64 - 6, v)); lleva(g, x, v, -90); capa.append(g); ilustra(g, 'circuitos-clavija', -w / 2, -h * .36, w); };
    pone('arriba', (x, y) => `M${r1(x)} ${r1(y)}H190C250 ${r1(y)} 214 128 290 128`); pone('abajo', (x, y) => `M${r1(x)} ${r1(y)}H190C250 ${r1(y)} 214 372 326 372`);
    ilustra(capa, 'corriente-tostador', 276, 6, 206); ilustra(capa, 'circuitos-cafetera', 312, 224, 148); rotulo(capa, 73, 92, '120 V', 'cr-valor'); rotulo(capa, 250, 72, '15 Ω', 'cr-valor'); rotulo(capa, 280, 312, '30 Ω', 'cr-valor'); return { pinta() {} };
  }
};
/* ---------- Los cuatro, a los mismos dos puntos ----------
   Un multicontacto sin su tapa: dos barras de latón, y cada clavija toca las dos. Los cuatro aparatos tienen los mismos 120 V. */
const aparatos = {
  inicio: {},
  caja: () => [0, 0, 519, 388],
  arma: capa => {
    const M = IL['circuitos-multicontacto-abierto'], m = ilustra(capa, 'circuitos-multicontacto-abierto', 2, 256, 515), PISO = 172;
    [['circuitos-refrigerador', 74], ['corriente-licuadora', 92], ['corriente-tostador', 98], ['circuitos-cafetera', 96]].forEach(([n, w], i) => {
      const [x, a] = m.en(M['a' + i]), b = m.en(M['b' + i])[1], h = IL[n].de[1] / IL[n].de[0] * w; cordon(capa, `M${r1(x)} ${PISO - 6}V${r1(a - 16)}`); ilustra(capa, n, x - w / 2, PISO - h, w);
      for (const y of [a, b]) recta(capa, x - 2.4, y - 11, 4.8, 21, 'cr-pata', { rx: 1.4 }); recta(capa, x - 23, a - 20, 46, b - a + 40, 'cr-clavo', { rx: 11 }); rotulo(capa, x + 11, 220, '120 V', 'cr-watts', der);
    });
    return { pinta() {} };
  }
};
const PIEZAS = { dos, suma, inversos, crece, tres, ramas, cruz, cuenta, puntas, reduce, iguales, mixto, area, uno, ambos, regla, medidores, corto, caja, milis, casa, pastilla, navidad, enchufados, aparatos };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const { final: f } = PIEZAS[p.svg.dataset.pieza]; if (f) p.va(typeof f === 'function' ? f(p.estado()) : f); }));
