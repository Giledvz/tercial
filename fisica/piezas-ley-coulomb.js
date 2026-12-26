/* piezas-ley-coulomb.js — lo que se mueve en «Carga eléctrica y ley de Coulomb» (Física, semana 16). El motor es
   assets/js/piezas.js y los trazos, ./trazos.js.

   Una sola idea manda: la carga se ve y se cuenta. Los + no se mueven; los electrones sí, y son lo que se agarra. La
   fuerza son siempre dos flechas del mismo largo, en sentidos contrarios, a escala: F = K q₁q₂/r², con K = 9 × 10⁹.
     cuerpo     9 protones fijos y los electrones que le pongas;   potencias  de un electrón a un rayo, por potencias de 10;
     globo      el que se frotó, quieto;                           coulomb    dos esferas sobre una regla: la flecha,
     frota      un globo y tu pelo;                                           levantada, dibuja la curva F contra r;
     toca       dos esferas de metal que se tocan;                 induce     un globo y un papelito;
     conduce    la misma carga en cobre y en plástico;             fuerza     el signo y el tamaño de cada carga;
     colgadas   dos esferas en hilos: se abren lo mismo;           cuadrados  por qué va al cuadrado;
     curva      de la fuerza a la distancia;                       plano      r con Pitágoras;
     par        dos esferas, quietas: ejemplos y trampas.
   Nada va a ojo: los electrones que sobran se empujan con 1/d² y corren por la orilla hasta repartirse; las esferas
   colgadas son dos péndulos, mL²θ'' = −mgL sen θ + F·L cos θ, con su frenado; el papelito sube cuando el jalón le gana a su peso. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, acerca, circulo, cota, ejes, electron, flecha, fr, grupo, linea, lleva, mezcla, potencia, proton, r1, r2, raiz, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';

// Las cargas, en µC; r, en cm: F = 90 q₁q₂/r², en newtons.
const fuerza = (a, b, r) => 90 * Math.abs(a * b) / r ** 2;
const suave = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, tramo = (v, i) => suave(clamp(v - i, 0, 1));
const conSigno = q => `${q < 0 ? '−' : ''}${num(Math.abs(q))}`;

/* ---------- Una esfera con carga ---------- */
const LUGAR = [[], [[0, 0]], [[-.38, 0], [.38, 0]], [[0, -.42], [-.4, .28], [.4, .28]], [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]], [[-.44, -.42], [.44, -.42], [0, 0], [-.44, .42], [.44, .42]], [[-.38, -.5], [.38, -.5], [-.38, 0], [.38, 0], [-.38, .5], [.38, .5]]];
const foto = (p, n, x, y, width, height, a = {}) => crea('image', { href: `./img/coulomb-${n}.webp`, x: r2(x), y: r2(y), width: r2(width), height: r2(height), ...a }, p);
// En su imagen (454 × 1000), el centro de la esfera está en (228, 209) y su radio mide 206.
const pedazo = (p, y0, h0, y, h, k, x0 = 0, w0 = 454) => trozo(p, 'coulomb-esfera-soporte', [x0, y0, w0, h0, 454, 1000], (x0 - 228) * k, y, w0 * k, h);
// La esfera, con un signo por cada µC. Con «alto», su soporte aislante hasta la mesa: el poste se estira lo que haga falta, y
// la base va más chica que en la imagen para que dos esferas se puedan tocar.
function esfera(p, R, alto = 0) {
  const g = crea('g', {}, p), k = R / 206, b = k * .7;
  if (alto) { const y = alto - 126 * b; pedazo(g, 450, 400, 180 * k, y - 179 * k, b, 192, 72); pedazo(g, 874, 126, y, 126 * b, b); }
  pedazo(g, 0, 417, -209 * k, 417 * k, k);
  const z = crea('path', { class: 'co-signo co-signo--sombra' }, g), s = crea('path', { class: 'co-signo' }, g);
  return { g, carga: q => { const n = Math.min(6, Math.round(Math.abs(q))), k = R * [0, .42, .27, .24, .23, .2, .2][n], d = LUGAR[n].map(([x, y]) => `M${r1(x * R - k)} ${r1(y * R)}h${r1(2 * k)}` + (q > 0 ? `M${r1(x * R)} ${r1(y * R - k)}v${r1(2 * k)}` : '')).join('') || null, w = R * (n > 1 ? .11 : .14); pon(z, { d, 'stroke-width': r1(w * 2.3) }); pon(s, { d, 'stroke-width': r1(w) }); } };
}
// Las dos flechas: siempre del mismo largo. s = 1 si se repelen, −1 si se atraen.
function dosFlechas(p, R) {
  const a = flecha(p, 'tz-flecha', 17), b = flecha(p, 'tz-flecha', 17);
  return (xa, ya, xb, yb, L, s) => { const d = Math.hypot(xb - xa, yb - ya) || 1, ux = (xb - xa) / d, uy = (yb - ya) / d, h = R + 4; a(xa - s * ux * h, ya - s * uy * h, xa - s * ux * (h + L), ya - s * uy * (h + L)); b(xb + s * ux * h, yb + s * uy * h, xb + s * ux * (h + L), yb + s * uy * (h + L)); };
}

/* ---------- Le sobran o le faltan: 9 protones fijos, y electrones que entran y salen ---------- */
const CU = (() => {
  const P = []; for (const y of [112, 206, 300]) for (const x of [62, 137, 212]) P.push([x, y]);
  return { P, H: [...P.map(([x, y]) => [x + 25, y + 22]), [112, 166], [187, 166], [112, 260], [187, 260]], F: [[330, 104], [330, 174], [330, 244], [330, 314], [374, 139], [374, 209], [374, 279]] };
})();
const adentro = ([x, y]) => x < 274 && y > 46 && y < 366;
const cuantos = e => e.p.filter(adentro).length;
const cuerpo = {
  inicio: o => ({ p: [...CU.H.slice(0, o.n ?? 9), ...CU.F.slice(0, o.afuera ?? 4)], m: -1 }),
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0) => {
    recta(capa, 14, 58, 248, 296, 'co-cuerpo', { rx: 26 }); CU.P.forEach(([x, y]) => proton(capa, x, y, 13));
    const t = rotulo(capa, 138, 38, '', 'co-t--grande'), E = e0.p.map(() => electron(capa, 12));
    // cada electrón de adentro se acomoda en el lugar libre que le queda más cerca
    const metas = e => {
      const M = e.p.map(q => q), libres = new Set(CU.H.keys()), D = [];
      e.p.forEach((q, i) => { if (adentro(q) && i !== e.m) CU.H.forEach((h, j) => D.push([Math.hypot(q[0] - h[0], q[1] - h[1]), i, j])); });
      const listo = new Set(); D.sort((a, b) => a[0] - b[0]).forEach(([, i, j]) => { if (listo.has(i) || !libres.has(j)) return; listo.add(i); libres.delete(j); M[i] = CU.H[j]; });
      e.p.forEach((q, i) => {
        if (adentro(q) || i === e.m) return;
        let [x, y] = [clamp(q[0], 288, 386), clamp(q[1], 16, 396)];
        e.p.forEach((w, k) => { if (k === i || adentro(w)) return; const d = Math.hypot(x - w[0], y - w[1]); if (d < 30) { const f = (30 - d) / 2 / (d || 1); x += d ? (x - w[0]) * f : 0; y += d ? (y - w[1]) * f : i > k ? 15 : -15; } });
        M[i] = [clamp(x, 288, 386), clamp(y, 16, 396)];
      });
      return M;
    };
    return {
      pinta: e => { e.p.forEach(([x, y], i) => lleva(E[i], x, y)); const d = cuantos(e) - 9; escribe(t, d > 0 ? `negativo: le sobra${d > 1 ? 'n' : ''} ${d}` : d < 0 ? `positivo: le falta${d < -1 ? 'n' : ''} ${-d}` : 'neutro'); },
      corre: (e, seg) => { const M = metas(e); let algo = false; const p = e.p.map((q, i) => { if (i === e.m || Math.hypot(M[i][0] - q[0], M[i][1] - q[1]) < .4) return q; algo = true; return [r2(acerca(q[0], M[i][0], seg)), r2(acerca(q[1], M[i][1], seg))]; }); return algo ? { p } : null; },
      asas: e0.p.map((_, i) => ({
        nombre: 'Un electrón', clase: i < 9 && e0.p.length > 9 ? 'co-asa co-asa--callada' : 'co-asa', r: 14, en: e => e.p[i], dicho: e => `${cuantos(e)} electrones adentro`,
        toma: () => ({ m: i }), suelta: () => ({ m: -1 }),
        mueve: (e, x, y) => ({ p: e.p.map((q, k) => k === i ? [clamp(x, 14, 386), clamp(y, 14, 398)] : q) }),
        pasa: e => ({ p: e.p.map((q, k) => k !== i ? q : adentro(q) ? CU.F.find(f => e.p.every(w => Math.hypot(w[0] - f[0], w[1] - f[1]) > 20)) || [340, 380] : CU.H.find(h => e.p.every(w => Math.hypot(w[0] - h[0], w[1] - h[1]) > 14)) || q) })
      }))
    };
  },
  dice: e => { const d = cuantos(e) - 9, q = 1.6 * Math.abs(d); return { q: d ? `q = ${d > 0 ? '−' : ''}${potencia(q * 1e-19, 2)}&nbsp;C` : 'q = 0' }; },
  todos: () => [{ p: CU.H.slice(0, 12) }],
  guion: { de: () => 0, pone: (v, e) => ({ p: e.p.map((q, i) => i < 9 || i > 10 ? q : [mezcla(CU.F[i - 9][0], CU.H[i][0], tramo(v, i - 9)), mezcla(CU.F[i - 9][1], CU.H[i][1], tramo(v, i - 9))]) }), lineal: true, pasos: [[0, 0, 1300], [1, 1300, 900], [2, 1300, 0]] }
};

/* ---------- De un electrón a un rayo: cada marca vale 10 veces la de abajo ---------- */
const PO = { X: 118, Y: v => 34 - v * 18.6 + 1.3 * 18.6 };
const potencias = {
  inicio: { n: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y } = PO; linea(capa, X, Y(1.3), X, Y(-18.8), 'co-regla');
    for (let i = -18; i <= 1; i++) linea(capa, X - (i % 3 ? 5 : 10), Y(i), X + (i % 3 ? 5 : 10), Y(i), 'co-regla');
    for (const [v, s] of [[0, '1 C'], [-6, '1 µC'], [-9, '1 nC']]) rotulo(capa, X - 22, Y(v) + 7, s, '', { 'text-anchor': 'end' });
    for (const [v, s] of [[1.3, 'un rayo'], [-6, 'el toque de una manija'], [-8.1, 'un globo frotado'], [-18.8, 'un electrón']]) { circulo(capa, X, Y(v), 5, 'co-regla__punto'); rotulo(capa, X + 24, Y(v) + 6, s, 'fg-t--tenue', { 'text-anchor': 'start' }); }
    return { pinta: () => {}, asas: [{ nombre: 'La carga', en: e => [X, Y(e.n)], r: 11, dicho: e => `10 a la ${e.n} coulombs`, mueve: (e, x, y) => ({ n: Math.round(clamp((58.18 - y) / 18.6, -18, 1)) }), pasa: (e, d) => ({ n: clamp(e.n + d, -18, 1) }) }] };
  },
  dice: ({ n }) => ({ q: n ? `10<sup>${conSigno(n)}</sup>&nbsp;C` : '1&nbsp;C', n: n === -18 ? '6 electrones' : `6.24 × 10<sup>${18 + n}</sup> electrones` }),
  todos: () => [{ n: -12 }],
  guion: { de: () => 0, pone: v => ({ n: Math.round(v) }), pasos: [[0, 0, 1500], [-6, 2200, 900], [-9, 1400, 900], [0, 2400, 0]] }
};

/* ---------- El globo: se agarra del nudo; lo que gana se queda donde se frotó ---------- */
const GL = { A: 50, B: 48, NUDO: 76, L: [[0, 37], [-19, 32], [19, 32], [-9, 17], [11, 16], [-34, 18], [34, 17], [0, 0]] };
const dibujaGlobo = p => { const g = crea('g', {}, p); foto(g, 'globo', -50.6, -77.4, 101.2, 125.6); return g; };
const globo = { inicio: {}, caja: () => [0, 0, 400, 412], arma: capa => { const g = grupo(capa, 200, 206); pon(g, { transform: 'translate(200 214) scale(2.3)' }); dibujaGlobo(g); GL.L.forEach(([x, y]) => { const e = electron(g, 8); lleva(e, x, y); }); return { pinta: () => {} }; } };

/* ---------- La fuerza, levantada, dibuja la curva: q₁ = 2 µC, q₂ = 6 µC ----------
   F = 1,080/r² con r en cm. La flecha de la esfera y la que se levanta en la gráfica miden lo mismo. */
const EC = {
  tele: { caja: [0, 0, 1000, 562.5], X0: 246, S: 15.2, k: 14, eje: 384, cy: 442, mesa: 500, R: 23, RM: 40, letra: '', dice: 1 },
  lee: { caja: [0, 172, 1000, 338], X0: 246, S: 15.2, k: 14, eje: 384, cy: 442, mesa: 500, R: 23, RM: 40, letra: '' },
  cel: { caja: [0, 0, 560, 392], X0: 156, S: 8.3, k: 10, eje: 210, cy: 282, mesa: 352, R: 22, RM: 40, letra: '' }
};
const RMIN = 9;
const coulomb = {
  inicio: { r: 10, a: 10, b: 10 },
  caja: m => EC[m].caja,
  arma: (capa, e0, m) => {
    const o = EC[m], { X0, S, k, eje, cy, mesa, R, RM } = o, X = r => X0 + r * S, F = r => fuerza(2, 6, r), Y = r => eje - F(r) * k, cel = m === 'cel', alto = Math.min(...[RMIN].map(Y));
    linea(capa, cel ? 0 : 20, mesa, cel ? 560 : 980, mesa, 'co-mesa'); linea(capa, X0, eje, X(RM) + 14, eje, 'fg-eje'); linea(capa, X0, eje, X0, alto - 6, 'fg-eje');
    const baja = crea('line', { class: 'fg-linea fg-linea--punteada' }, capa);   // detrás de los números: su orilla la tapa
    for (const r of [10, 20, 30, 40]) { linea(capa, X(r), eje - 5, X(r), eje + 5, 'fg-eje'); rotulo(capa, X(r) + 9, eje + 21, `${r} cm`, 'fg-t--num', { 'text-anchor': 'start' }); }
    rotulo(capa, X0 - 10, alto + 10, 'F', 'fg-t--eje', { 'text-anchor': 'end' });
    const cu = traza(capa, '', 'co-curva'), pu = [10, 20, 30, 40].map(r => { const g = crea('g', {}, capa); circulo(g, X(r), Y(r), 5, 'co-curva__punto'); rotulo(g, X(r) + (cel && r > 20 ? r > 30 ? 70 : 16 : 10), Y(r) - 10, `${num(F(r), F(r) < 1 ? 2 : 1)} N`, '', { 'text-anchor': cel && r > 20 ? r > 30 ? 'end' : 'middle' : 'start' }); return [r, g]; });
    const sube = flecha(capa, 'tz-flecha', 17), par = dosFlechas(capa, R), A = esfera(capa, R, mesa - cy), B = esfera(capa, R, mesa - cy); lleva(A.g, X0, cy); A.carga(2); B.carga(6);
    rotulo(capa, cel ? X0 + 34 : X0 - 16, cel ? mesa + 27 : mesa - 14, 'q_1 = 2 µC', '', { 'text-anchor': 'end' }); const q2 = rotulo(capa, 0, cel ? mesa + 27 : mesa - 14, 'q_2 = 6 µC', '', { 'text-anchor': 'start' }), dr = cota(capa, { dy: -9 }), tf = rotulo(capa, 0, 0, '', 'fg-t--acento', { 'text-anchor': 'start' });
    return {
      pinta: ({ r, a, b }) => {
        const x = X(r), f = F(r), L = f * k; lleva(B.g, x, cy); pon(q2, { x: r1(cel ? Math.min(x - 30, 454) : x + 16) }); par(X0, cy, x, cy, L, 1); dr(X0 + 6, mesa - 20, x - 6, mesa - 20, cel && r < 18 ? `${num(r)} cm` : `r = ${num(r)} cm`);
        pon(baja, { x1: r1(x), x2: r1(x), y1: eje, y2: cy - R }); sube(x, eje, x, eje - L);
        const P = []; for (let i = 0; i <= 60; i++) { const q = a + (b - a) * i / 60; P.push([X(q), Y(q)]); } pon(cu, { d: b - a > .05 ? camino(...P) : null });
        const cerca = [10, 20, 30, 40].find(q => Math.abs(q - r) < .05); pu.forEach(([q, g]) => { ver(g, q >= a - .05 && q <= b + .05); g.lastChild.style.display = cerca == null && Math.abs(q - r) * S < 96 ? 'none' : ''; }); ver(tf, cerca == null); escribe(tf, `${num(f, f < 1 ? 2 : 1)} N`); pon(tf, { x: r1(x + 10), y: r1(eje - L - 12) });
      },
      asas: [{ nombre: 'La esfera de 6 microcoulombs', en: e => [X(e.r), mesa - 5], r: 11, zona: { x: -34, y: -(mesa - cy) - 30, width: 68, height: mesa - cy + 50 }, dicho: e => `a ${num(e.r)} centímetros, ${num(F(e.r), 2)} newtons`,
        mueve: (e, x) => { const r = r2(imana(clamp((x - X0) / S, RMIN, RM), [10, 20, 30, 40], .45)); return { r, a: Math.min(e.a, r), b: Math.max(e.b, r) }; }, suelta: e => ({ r: r1(e.r) }), pasa: (e, d) => { const r = clamp(Math.round(e.r) + d, RMIN, RM); return { r, a: Math.min(e.a, r), b: Math.max(e.b, r) }; } }]
    };
  },
  dice: ({ r }) => { const f = fuerza(2, 6, r), n = { 10: 'A 10&nbsp;cm, cada una siente 10.8&nbsp;N.', 20: 'Al doble de distancia, la cuarta parte: 2.7&nbsp;N.', 30: 'Al triple, la novena parte: 1.2&nbsp;N.', 40: 'A cuatro veces la distancia, la dieciseisava parte: 0.68&nbsp;N.' }[r]; return { estado: n || `A ${num(r)}&nbsp;cm, F = ${num(f, f < 1 ? 2 : 1)}&nbsp;N.` }; },
  todos: () => [{ r: 40 }],
  guion: { de: e => e.r, pone: (r, e) => ({ r: r2(r), a: Math.min(e.a, r), b: Math.max(e.b, r) }), pasos: [[10, 0, 2200], [20, 2800, 2200], [30, 2600, 2200], [10, 3200, 0]] }
};

/* ---------- Frotamiento: el globo le arranca electrones al pelo ----------
   Uno cada 26 de recorrido, mientras lo toca. Después, el pelo (positivo) se levanta hacia el globo (negativo): la misma
   niña en cuatro momentos, y lo de arriba de la frente se inclina hacia donde está el globo. */
const FR = { C: [200, 250], R: 60, X: 79.2, Y: 42, W: 246, H: 369, CORTE: .44, A: Array.from({ length: 8 }, (_, i) => (-152 + i * 124 / 7) / GR) };
const TOCA = FR.R + GL.B;
const separa = (x, y) => { const dx = x - FR.C[0], dy = y - FR.C[1], d = Math.hypot(dx, dy) || 1, k = Math.max(d, TOCA) / d; return [clamp(FR.C[0] + dx * k, 54, 346), clamp(FR.C[1] + dy * k, 88, 330)]; };
const VUELTA = [[-52, -128], [-128, -52], [-52, -90]];
const jalon = e => e.m / 8 * Math.min(1, (TOCA / Math.hypot(e.x - FR.C[0], e.y - FR.C[1])) ** 2);   // más carga y más cerca, más fuerte
const momento = (e, k = 1) => { const t = jalon(e) * k; return e.m < 1.6 ? 0 : t < .3 ? 1 : t < .5 ? 2 : 3; };
const frota = {
  inicio: { x: 316, y: 100, f: 0, m: 0, n: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const [cx, cy] = FR.C, { X, Y, W, H, CORTE } = FR, yc = Y + CORTE * H;
    const N = [1, 2, 3, 4].map(i => {
      const g = crea('g', {}, capa), parte = (p, y0, h0) => trozo(p, `coulomb-nina-${i}`, [0, r1(y0 * 1000), 667, r1(h0 * 1000), 667, 1000], X, Y + y0 * H, W, h0 * H);
      parte(g, CORTE - .003, 1.003 - CORTE); const alto = crea('g', {}, g); parte(alto, 0, CORTE); return { g, alto };
    });
    FR.A.forEach(a => proton(capa, cx + 48 * Math.cos(a), cy + 48 * Math.sin(a), 8)); const G = dibujaGlobo(capa), E = FR.A.map(() => electron(capa, 8));
    return {
      pinta: e => {
        const { x, y, m, n } = e, i0 = Math.min(3, Math.floor(n)), k = n - i0, lado = clamp((x - cx) / 80, -1, 1) * Math.min(1, jalon(e) * 1.5) * 13;
        N.forEach(({ g, alto }, i) => { const o = i === i0 ? Math.min(1, 2 - 2 * k) : i === i0 + 1 ? Math.min(1, 2 * k) : 0; pon(g, { display: o ? null : 'none', opacity: o < 1 ? r2(o) : null }); pon(alto, { transform: `translate(0 ${r2(yc)}) skewX(${r1(-lado * [0, .4, .8, 1][i])}) translate(0 ${r2(-yc)})` }); });
        lleva(G, x, y);
        FR.A.forEach((a, i) => { const q = suave(clamp(m - i, 0, 1)); lleva(E[i], mezcla(cx + 65 * Math.cos(a), x + GL.L[i][0], q), mezcla(cy + 65 * Math.sin(a), y + GL.L[i][1], q)); });
      },
      corre: (e, seg) => {
        const M = Math.min(8, Math.floor(e.f / 26)), va = Math.round(clamp(e.n, momento(e), momento(e, 1.12))), c = {};
        if (e.m < M) c.m = r2(Math.min(M, e.m + seg * 3.2)); if (e.n !== va) c.n = r2(e.n < va ? Math.min(va, e.n + seg * 4) : Math.max(va, e.n - seg * 4));
        return 'm' in c || 'n' in c ? c : null;
      },
      asas: [{ nombre: 'El globo', en: e => [e.x, e.y - GL.NUDO], r: 11, zona: { x: -54, y: -14, width: 108, height: 142 }, dicho: e => `le sobran ${Math.min(8, Math.floor(e.f / 26))} electrones`,
        mueve: (e, x, y) => { const [a, b] = separa(x, y + GL.NUDO), roza = Math.hypot(a - FR.C[0], b - FR.C[1]) < TOCA + 9; return { x: r1(a), y: r1(b), f: r1(e.f + (roza ? Math.min(60, Math.hypot(a - e.x, b - e.y)) : 0)) }; }, pasa: (e, d, k) => { const [a, b] = separa(e.x + (/Left|Right/.test(k) ? d * 16 : 0), e.y - (/Up|Down/.test(k) ? d * 16 : 0)), roza = Math.hypot(a - FR.C[0], b - FR.C[1]) < TOCA + 9; return { x: r1(a), y: r1(b), f: r1(e.f + (roza ? 16 : 0)) }; } }]
    };
  },
  dice: ({ m }) => { const n = Math.round(m); return { globo: n ? `le sobra${n > 1 ? 'n' : ''} ${n}` : 'neutro', pelo: n ? `le falta${n > 1 ? 'n' : ''} ${n}` : 'neutro' }; },
  todos: () => [{ m: 8 }],
  guion: {
    de: () => 0, lineal: true, pasos: [[0, 0, 900], [1, 900, 0], [4, 3300, 250], [5, 1500, 0]],
    pone: v => {
      const en = g => [FR.C[0] + TOCA * Math.cos(g / GR), FR.C[1] + TOCA * Math.sin(g / GR)];
      if (v <= 1) { const q = en(-52), k = tramo(v, 0); return { x: r1(mezcla(316, q[0], k)), y: r1(mezcla(100, q[1], k)), f: 0 }; }
      if (v <= 4) { const i = Math.min(2, Math.floor(v - 1)), g = mezcla(...VUELTA[i], suave(v - 1 - i)), q = en(g); return { x: r1(q[0]), y: r1(q[1]), f: r1((v - 1) * 74) }; }
      const q = en(-90), k = tramo(v, 4); return { x: 200, y: r1(mezcla(q[1], 100, k)), f: 222 };
    }
  }
};

/* ---------- Los electrones que sobran se empujan y corren por la orilla ----------
   De la fuerza de los demás (1/d²) sólo cuenta la parte que va sobre la superficie. */
function reparte(C, R, a, s, seg) {
  const P = a.map((t, i) => [C[s[i]][0] + R * Math.cos(t), C[s[i]][1] + R * Math.sin(t)]); let mayor = 0;
  const b = a.map((t, i) => { let f = 0; P.forEach((q, j) => { if (j === i) return; const dx = P[i][0] - q[0], dy = P[i][1] - q[1], d = Math.max(Math.hypot(dx, dy), 5); f += (-dx * Math.sin(t) + dy * Math.cos(t)) / d ** 3; }); const w = clamp(f * 3400, -2.6, 2.6) * seg; mayor = Math.max(mayor, Math.abs(w) / seg); return t + w; });
  return mayor > .012 ? b : null;
}
const parejos = n => Array.from({ length: n }, (_, i) => r2((i + .5) * 2 * Math.PI / n));

/* ---------- Contacto: una esfera con 8 de más toca a otra neutra ---------- */
const TO = { R: 54, Y: 176, MESA: 372, XB: 300 };
const toca = {
  inicio: { x: 94, a: parejos(8), s: Array(8).fill(0) },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { R, Y, MESA, XB } = TO; linea(capa, 4, MESA, 396, MESA, 'co-mesa'); const A = esfera(capa, R, MESA - Y), B = esfera(capa, R, MESA - Y); lleva(B.g, XB, Y); const E = Array.from({ length: 8 }, () => electron(capa, 11)), ta = rotulo(capa, 0, 98, '', ''), tb = rotulo(capa, XB, 98, '', '');
    return {
      pinta: ({ x, a, s }) => { lleva(A.g, x, Y); a.forEach((t, i) => lleva(E[i], (s[i] ? XB : x) + (R - 2) * Math.cos(t), Y + (R - 2) * Math.sin(t))); const n = s.filter(v => !v).length; escribe(ta, `sobran ${n}`); pon(ta, { x: r1(x) }); escribe(tb, n < 8 ? `sobra${n < 7 ? 'n' : ''} ${8 - n}` : 'neutra'); },
      corre: (e, seg) => {
        const C = [[e.x, Y], [XB, Y]], junto = XB - e.x < 2 * R + 1; let a = e.a, s = e.s, algo = false;
        for (let k = 0; k < 4; k++) { const b = reparte(C, R, a, s, seg / 4); if (b) { a = b; algo = true; } }
        // al tocarse son un solo conductor: el que está más cerca de la unión corre hacia ella y pasa, hasta quedar parejas
        if (junto) { const n = s.filter(v => !v).length; if (n > 4) { const gira = t => Math.atan2(Math.sin(t), Math.cos(t)); let j = -1, d = 9; a.forEach((t, i) => { if (!s[i] && Math.abs(gira(t)) < d) { d = Math.abs(gira(t)); j = i; } }); const z = gira(a[j]); a = a.slice(); if (d > .13) a[j] = z - Math.sign(z) * Math.min(d, seg * 3.4); else { s = s.slice(); s[j] = 1; a[j] = Math.PI + (n % 2 ? .13 : -.13); } algo = true; } }
        return algo ? { a: a.map(r2), s } : null;
      },
      asas: [{ nombre: 'La esfera con carga', en: e => [e.x, MESA - 5], r: 11, zona: { x: -58, y: -256, width: 116, height: 276 }, dicho: e => `le sobran ${e.s.filter(v => !v).length} electrones`, mueve: (e, x) => ({ x: r1(clamp(x, 62, XB - 2 * R)) }), pasa: (e, d) => ({ x: clamp(e.x + d * 14, 62, XB - 2 * R) }) }]
    };
  },
  dice: ({ s }) => { const n = s.filter(v => !v).length; return { suma: `${n} + ${8 - n} = 8` }; },
  guion: { de: e => e.x, pone: x => ({ x: r1(x) }), pasos: [[94, 0, 1100], [192, 2200, 2600], [94, 2200, 0]] }
};

/* ---------- Inducción: el globo empuja los electrones del papelito y jala el lado que quedó positivo ----------
   Jalón − empujón = 1/d² al lado positivo menos 1/d² al negativo. Si le gana al peso, el papel sube. */
const IN = { MESA: 386, H: 56, W: 172, X: 200, CORRE: 15 };
const separaIn = (gy, py) => py - IN.H / 2 - (gy + GL.B);
const jala = (hueco, dx) => { const c = 20 / (1 + Math.exp((hueco - 62) / 16)); return { c, f: (1 / (hueco + 26) ** 2 - 1 / (hueco + 26 + c) ** 2) * 6.2e4 * Math.exp(-((dx / 90) ** 2)) }; };
const induce = {
  inicio: { x: 200, y: 92, p: IN.MESA - IN.H / 2, v: 0, u: false, px: IN.X },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { MESA, H, W, CORRE } = IN; linea(capa, 4, MESA, 396, MESA, 'co-mesa'); const pa = crea('g', {}, capa); traza(pa, `M${-W / 2} ${-H / 2 + 3}L-40 ${-H / 2}L10 ${-H / 2 + 2}L${W / 2 - 2} ${-H / 2}L${W / 2} ${H / 2 - 2}L30 ${H / 2}L-30 ${H / 2 - 2}L${-W / 2 + 3} ${H / 2}Z`, 'co-papel');
    const xs = [-71, -39, -7, 25, 57]; xs.forEach(x => proton(pa, x, -8, 10)); const E = xs.map(() => electron(pa, 10)), G = dibujaGlobo(capa); GL.L.forEach(([x, y]) => lleva(electron(G, 9), x, y)); const fl = flecha(capa, 'tz-flecha', 15);
    return {
      pinta: ({ x, y, p, px, u }) => { lleva(G, x, y); lleva(pa, px, p); const h = Math.max(0, separaIn(y, p)), { c } = jala(h, x - px), k = c / 20; xs.forEach((q, i) => lleva(E[i], q + 15 * (1 - k), mezcla(-8, CORRE - 1, k))); void fl; void u; },
      corre: (e, seg) => {
        const h = separaIn(e.y, e.p), reposo = MESA - H / 2;
        if (e.u) { const px = acerca(e.px, e.x, seg, 14), p = e.y + GL.B + H / 2 + 1; return Math.abs(px - e.px) > .1 || Math.abs(p - e.p) > .1 ? { px: r2(px), p: Math.min(reposo, r2(p)) } : null; }
        const { f } = jala(Math.max(0, h), e.x - e.px), a = 900 * (f - 1); let v = e.v - a * seg, p = e.p + v * seg; if (p >= reposo) { p = reposo; v = 0; }
        if (separaIn(e.y, p) <= 1 && f > 1) return { p: e.y + GL.B + H / 2 + 1, v: 0, u: true };
        return p !== e.p || v !== e.v ? { p: r2(p), v: r2(v) } : null;
      },
      asas: [{ nombre: 'El globo', en: e => [e.x, e.y - GL.NUDO], r: 11, zona: { x: -54, y: -14, width: 108, height: 152 }, dicho: e => e.u ? 'el papelito está pegado al globo' : `a ${num(separaIn(e.y, e.p) / 10)} centímetros del papelito`,
        mueve: (e, x, y) => ({ x: r1(clamp(x, 56, 344)), y: r1(clamp(y + GL.NUDO, 88, e.u ? IN.MESA - IN.H - GL.B - 1 : e.p - IN.H / 2 - GL.B - 2)) }), pasa: (e, d, k) => ({ x: clamp(e.x + (/Left|Right/.test(k) ? d * 16 : 0), 56, 344), y: clamp(e.y - (/Up|Down/.test(k) ? d * 16 : 0), 88, e.p - IN.H / 2 - GL.B - 2) }) }]
    };
  },
  dice: e => { const { c } = jala(Math.max(0, separaIn(e.y, e.p)), e.x - e.px); return { cerca: c > 7 ? 'positivo' : 'parejo', lejos: c > 7 ? 'negativo' : 'parejo' }; },
  todos: () => [{ y: 240, p: 356, x: 200, px: 200 }],
  guion: { de: e => e.y, pone: y => ({ y: r1(y) }), pasos: [[92, 0, 1200], [212, 2600, 0], [218, 900, 700], [120, 1900, 0]] }
};

/* ---------- Conductores y aislantes: la misma carga, puesta en el mismo punto ---------- */
const CN = { X: 252, R: 62, Y: [108, 304] };
const junta = a => Array.from({ length: 8 }, (_, i) => r2(a + (i - 3.5) * .19));
const conduce = {
  inicio: { g: -.7, c: junta(-.7), p: junta(-.7), m: true, k: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, R, Y } = CN, O = Y.map((y, i) => { const g = grupo(capa, X, y); circulo(g, 0, 0, R, i ? 'co-plastico' : 'co-cobre'); traza(g, `M${-R * .62} ${-R * .36}A${R * .72} ${R * .72} 0 0 1 ${-R * .2} ${-R * .69}`, 'co-lustre'); rotulo(capa, 150, y + 8, i ? 'plástico' : 'cobre', 'co-t--nombre', { 'text-anchor': 'end' }); const v = recta(capa, 0, -6, 52, 12, 'co-varilla', { rx: 6 }); return { v, E: Array.from({ length: 8 }, () => electron(capa, 9.5)) }; });
    return {
      pinta: ({ g, c, p, m, k }) => O.forEach((o, i) => { const d = R + 4 + k * 26; pon(o.v, { transform: `translate(${r1(X + d * Math.cos(g))} ${r1(Y[i] + d * Math.sin(g))}) rotate(${r1(g * GR)})` }); void m; (i ? p : c).forEach((t, j) => lleva(o.E[j], X + (R - 1) * Math.cos(t), Y[i] + (R - 1) * Math.sin(t))); }),
      corre: (e, seg) => { if (e.m) { if (e.va == null) return { va: 1.1 }; if (e.va > 0) return { va: e.va - seg }; if (e.va === -9) return null; return { m: false }; } let c = e.c, algo = false; for (let n = 0; n < 4; n++) { const b = reparte([[0, 0]], R, c, Array(8).fill(0), seg / 4); if (b) { c = b; algo = true; } } const k = Math.min(1, e.k + seg * 2.4); return algo || k !== e.k ? { c, k } : null; },
      asas: [0, 1].map(i => ({ nombre: i ? 'La varilla, en el plástico' : 'La varilla, en el cobre', en: ({ g, k }) => { const d = R + 56 + k * 26; return [X + d * Math.cos(g), Y[i] + d * Math.sin(g)]; }, r: 10, toma: () => ({ m: true, va: -9, k: 0 }), suelta: () => ({ m: false, va: 0 }), mueve: (e, x, y) => { const g = r2(clamp(Math.atan2(y - Y[i], x - X), -1.1, 1.1)); return { g, c: junta(g), p: junta(g), k: 0, m: true, va: -9 }; }, pasa: (e, d) => { const g = clamp(e.g - d * .2, -1.1, 1.1); return { g, c: junta(g), p: junta(g), k: 0, m: false, va: 0 }; } }))
    };
  }
};

/* ---------- El signo y el tamaño: cada soporte es la escala de su carga ---------- */
const FU = { XA: 108, XB: 292, Y: 146, R: 30, MESA: 376, C0: 286, D: 17, k: 3.9 };
const cargaEn = q => FU.C0 - q * FU.D;
const cargada = {
  inicio: { a: 2, b: 4 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { XA, XB, Y, R, MESA, k } = FU; linea(capa, 4, MESA, 396, MESA, 'co-mesa'); const par = dosFlechas(capa, R), S = [XA, XB].map(x => { const s = esfera(capa, R, MESA - Y); lleva(s.g, x, Y); for (let i = -4; i <= 4; i++) linea(capa, x - (i % 4 ? 9 : 13), cargaEn(i), x + (i % 4 ? 9 : 13), cargaEn(i), 'co-regla'); for (const i of [4, 0, -4]) rotulo(capa, x + (x < 200 ? -1 : 1) * 24, cargaEn(i) + 6, i > 0 ? `+${i}` : `${i}`, 'fg-t--num', { 'text-anchor': x < 200 ? 'end' : 'start' }); return { s, t: rotulo(capa, x, Y - R - 18, '', '') }; }), que = rotulo(capa, 200, 46, '', 'co-t--grande fg-t--acento'), c = cota(capa, { dy: 26 });
    c(XA, MESA + 8, XB, MESA + 8, 'r = 10 cm');
    return {
      pinta: ({ a, b }) => { const L = fuerza(a, b, 10) * k; par(XA, Y, XB, Y, L, a * b > 0 ? 1 : -1); [a, b].forEach((q, i) => { S[i].s.carga(q); escribe(S[i].t, `q_${i + 1} = ${conSigno(q)} µC`); }); escribe(que, a * b > 0 ? 'se repelen' : a * b < 0 ? 'se atraen' : 'no hay fuerza'); },
      asas: ['a', 'b'].map((q, i) => ({ nombre: i ? 'La carga de la derecha' : 'La carga de la izquierda', en: e => [i ? XB : XA, cargaEn(e[q])], r: 11, zona: { x: -40, y: -30, width: 80, height: 60 }, dicho: e => `${e[q]} microcoulombs`, mueve: (e, x, y) => ({ [q]: Math.round(clamp((FU.C0 - y) / FU.D, -4, 4)) }), pasa: (e, d) => ({ [q]: clamp(e[q] + d, -4, 4) }) }))
    };
  },
  dice: ({ a, b }) => ({ f: `F = ${num(fuerza(a, b, 10))}&nbsp;N` }),
  todos: () => [{ a: 4, b: -4 }],
  guion: { de: () => 4, pone: v => ({ b: Math.round(v) }), pasos: [[4, 0, 1700], [-4, 2600, 0]] }
};

/* ---------- Dos esferas colgadas: aunque una traiga más carga, se abren lo mismo ----------
   Hilos de 25 cm, a 3 cm uno del otro; cada esfera pesa 2.4 N. */
const HI = { L: 25, D: 3, P: 2.4, U: 7.7, Y: 9, X: 200, R: 23 };
const lugarDe = (t, s) => [HI.X + s * (HI.D / 2 * HI.U + HI.L * HI.U * Math.sin(t)), HI.Y + HI.L * HI.U * Math.cos(t)];
const entre = (ta, tb) => { const [x, y] = lugarDe(ta, -1), [u, v] = lugarDe(tb, 1); return { r: Math.hypot(u - x, v - y) / HI.U, ux: (u - x) / Math.hypot(u - x, v - y), uy: (v - y) / Math.hypot(u - x, v - y) }; };
function abre(a, b) { let t = .3; for (let i = 0; i < 200; i++) { const r = HI.D + 2 * HI.L * Math.sin(t); t += (Math.atan(fuerza(a, b, r) / HI.P) - t) * .2; } return t; }
const colgadas = {
  inicio: o => { const a = o.a ?? 1, b = o.b ?? 6, t = r2(abre(a, b) * 1000) / 1000; return { a, b, t: [t, t], w: [0, 0], m: -1 }; },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    recta(capa, 60, 0, 280, 9, 'co-techo'); const H = [-1, 1].map(s => linea(capa, HI.X + s * HI.D / 2 * HI.U, 9, 0, 0, 'co-hilo')), par = dosFlechas(capa, HI.R), S = [0, 1].map(() => esfera(capa, HI.R)), T = [0, 1].map(() => rotulo(capa, 0, 0, '', 'fg-t--acento'));
    const ESC = [34, 366].map((x, i) => { linea(capa, x, 392, x, 292, 'co-regla'); for (let q = 1; q <= 6; q++) linea(capa, x - 7, 392 - (q - 1) * 20, x + 7, 392 - (q - 1) * 20, 'co-regla'); return rotulo(capa, x + (i ? -20 : 20), 349, '', '', { 'text-anchor': i ? 'end' : 'start' }); });
    return {
      pinta: ({ a, b, t }) => {
        const P = [lugarDe(t[0], -1), lugarDe(t[1], 1)], { r } = entre(...t), F = fuerza(a, b, r); P.forEach(([x, y], i) => { pon(H[i], { x2: r1(x), y2: r1(y) }); lleva(S[i].g, x, y); S[i].carga(i ? b : a); }); par(...P[0], ...P[1], Math.min(F * 19, P[0][0] - 30, 370 - P[1][0]), 1);
        P.forEach(([x, y], i) => { escribe(T[i], `${num(F, 2)} N`); pon(T[i], { x: r1(x), y: r1(y + HI.R + 24) }); }); escribe(ESC[0], `q_1 = ${a} µC`); escribe(ESC[1], `q_2 = ${b} µC`);
      },
      corre: (e, seg) => {
        let t = [...e.t], w = [...e.w]; const n = 6, dt = seg * .6 / n, m = HI.P / 10, L = HI.L / 100;
        for (let k = 0; k < n; k++) { const { r, ux, uy } = entre(...t), F = fuerza(e.a, e.b, Math.max(r, 5.4)); for (const i of [0, 1]) { if (i === e.m) { w[i] = 0; continue; } const s = i ? 1 : -1, fx = (i ? 1 : -1) * F * ux, fy = (i ? 1 : -1) * F * uy, tan = s * fx * Math.cos(t[i]) - fy * Math.sin(t[i]); w[i] += (-10 / L * Math.sin(t[i]) + tan / (m * L) - 1.6 * w[i]) * dt; t[i] += w[i] * dt; if (i ? t[i] < -t[0] : t[i] < -t[1]) { t[i] = i ? -t[0] : -t[1]; w[i] = 0; } } }
        // ya casi quietas, llegan justo al equilibrio: tan θ = F/peso
        const M = r2(abre(e.a, e.b) * 1e4) / 1e4; if (e.m < 0 && t.every(q => Math.abs(q - M) < .003) && w.every(q => Math.abs(q) < .02)) return e.t.every(q => q === M) && !e.w[0] && !e.w[1] ? null : { t: [M, M], w: [0, 0] };
        return { t, w };
      },
      asas: [...['a', 'b'].map((q, i) => ({ nombre: i ? 'La carga de la derecha' : 'La carga de la izquierda', en: e => [i ? 366 : 34, 392 - (e[q] - 1) * 20], r: 10, dicho: e => `${e[q]} microcoulombs`, mueve: (e, x, y) => ({ [q]: Math.round(clamp((392 - y) / 20 + 1, 1, 6)) }), pasa: (e, d) => ({ [q]: clamp(e[q] + d, 1, 6) }) })),
        ...[0, 1].map(i => ({ nombre: i ? 'La esfera de la derecha' : 'La esfera de la izquierda', clase: 'co-asa', r: 24, en: e => lugarDe(e.t[i], i ? 1 : -1), toma: () => ({ m: i }), suelta: () => ({ m: -1 }), mueve: (e, x, y) => { const s = i ? 1 : -1, g = clamp(Math.atan2(s * (x - HI.X) - HI.D / 2 * HI.U, Math.max(40, y - HI.Y)), Math.max(-.5, -e.t[1 - i] + .16), .86), t = [...e.t]; t[i] = g; return { t }; }, pasa: (e, d) => { const t = [...e.t]; t[i] = clamp(t[i] + (i ? d : -d) * .08, .1, .86); return { t }; } }))]
    };
  },
  dice: ({ a, b, t }) => { const F = num(fuerza(a, b, entre(...t).r), 2); return { fa: `${F}&nbsp;N`, fb: `${F}&nbsp;N` }; },
  todos: () => [{ a: 6, b: 6, t: [.7, .7] }],
  guion: { de: () => 0, pone: v => ({ a: Math.round(1 + 5 * v) }), lineal: true, pasos: [[0, 0, 2000], [1, 2600, 0]] }
};

/* ---------- Por qué al cuadrado: lo mismo, repartido en 1, 4 y 9 cuadros ----------
   36 líneas salen de la carga. Al doble de distancia el marco mide el doble de lado; en un cuadro del tamaño del primero
   caen (6/d)² de ellas: 36, 9 y 4. */
const CD = { X: 26, Y: 214, U: 108, T: 62, dx: .44, dy: -.3 };
const esquina = (d, u, v) => [CD.X + d * CD.U + u * d * CD.T * CD.dx, CD.Y + u * d * CD.T * CD.dy + v * d * CD.T];
const cuadrados = {
  inicio: { d: 1 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, U, T } = CD, lad = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]], cam = d => camino(...lad.map(q => esquina(d, ...q))) + 'Z';
    lad.forEach(q => { const [x, y] = esquina(3, ...q); linea(capa, X, Y, x, y, 'co-guia'); }); const som = [1, 2, 3].map(d => traza(capa, cam(d), 'co-marco co-marco--antes')), eje = 388; linea(capa, X, eje, X + 3 * U + 26, eje, 'fg-eje'); [1, 2, 3].forEach(d => { linea(capa, X + d * U, eje - 6, X + d * U, eje + 6, 'fg-eje'); rotulo(capa, X + d * U + 13, eje - 12, d > 1 ? `${d}r` : 'r', 'fg-t--eje', { 'text-anchor': 'start' }); });
    const f = traza(capa, '', 'co-marco'), uno = traza(capa, '', 'co-marco--uno'), rej = traza(capa, '', 'co-marco__reja'), P = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) P.push([i, j, circulo(capa, 0, 0, 3.6, 'co-linea')]); const cu = traza(capa, '', 'co-marco--orilla'), S = esfera(capa, 17); lleva(S.g, X, Y); S.carga(1); void som;
    return {
      pinta: ({ d }) => {
        pon(f, { d: cam(d) }); const n = 1 / d, q = [[-.5, -.5], [-.5 + n, -.5], [-.5 + n, -.5 + n], [-.5, -.5 + n]], c = camino(...q.map(z => esquina(d, ...z))) + 'Z'; pon(uno, { d: c }); pon(cu, { d: c });
        const D = []; for (let i = 1; i < d - .02; i++) { const a = esquina(d, -.5 + i / d, -.5), b = esquina(d, -.5 + i / d, .5), g = esquina(d, -.5, -.5 + i / d), h = esquina(d, .5, -.5 + i / d); D.push(camino(a, b), camino(g, h)); } pon(rej, { d: D.join('') || null });
        P.forEach(([i, j, z]) => { const [x, y] = esquina(d, (i + .5) / 6 - .5, (j + .5) / 6 - .5), si = (i + .5) / 6 < n && (j + .5) / 6 < n; pon(z, { cx: r1(x), cy: r1(y), class: si ? 'co-linea co-linea--si' : 'co-linea' }); });
      },
      asas: [{ nombre: 'La distancia', en: e => [X + e.d * U, 388], r: 11, zona: { x: -40, y: -330, width: 80, height: 350 }, dicho: e => `${num(e.d)} veces la distancia`, mueve: (e, x) => ({ d: r2(imana(clamp((x - X) / U, 1, 3), [1, 1.5, 2, 3], .07)) }), suelta: e => ({ d: imana(e.d, [1, 1.5, 2, 3], .26) }), pasa: (e, s) => ({ d: clamp(Math.round(e.d) + s, 1, 3) }) }]
    };
  },
  dice: ({ d }) => { const n = Math.round((6 / d) ** 2), q = num(d * d, 2), e = Math.abs(d - Math.round(d)) < .01; return { veces: d < 1.01 ? 'r' : `r × ${num(d)}`, cuadros: d < 1.01 ? '1 cuadro' : `${e ? `${num(d)} × ${num(d)} = ${num((+num(d)) ** 2)}` : q} cuadros`, f: d < 1.01 ? 'F' : `F ÷ ${q}`, n: `${n}` }; },
  todos: () => [{ d: 3 }, { d: 1.5 }],
  guion: { de: () => 1, pone: d => ({ d: r2(d) }), pasos: [[1, 0, 1600], [2, 2400, 1700], [3, 2200, 0]] }
};

/* ---------- La misma curva, leída al revés: de F a r ---------- */
const curva = {
  inicio: { f: 2.7 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const G = ejes(capa, { x: 58, y: 346, w: 324, h: 290, X: 40, Y: 12, mx: [0, 10, 20, 30, 40], my: [3, 6, 9, 12], nx: 'r, en cm', ny: 'F, en N' }), P = []; for (let r = 9.5; r <= 40.01; r += .5) P.push([G.px(r), G.py(1080 / r ** 2)]); traza(capa, camino(...P), 'co-curva'); const g = traza(capa, '', 'fg-linea fg-linea--punteada'), ba = flecha(capa, 'tz-flecha', 15), p = circulo(capa, 0, 0, 6.5, 'fg-punto fg-punto--acento'), t = rotulo(capa, 0, 0, '', 'fg-t--acento', { 'text-anchor': 'start' });
    return { pinta: ({ f }) => { const r = Math.sqrt(1080 / f), x = G.px(r), y = G.py(f); pon(g, { d: `M${G.px(0)} ${r1(y)}H${r1(x)}` }); ba(x, y, x, G.py(0)); pon(p, { cx: r1(x), cy: r1(y) }); escribe(t, `r = ${num(r)} cm`); pon(t, { x: r1(Math.min(x + 14, 286)), y: r1(y - 14) }); }, asas: [{ nombre: 'La fuerza', en: e => [G.px(0), G.py(e.f)], r: 11, zona: { x: -26, y: -30, width: 76, height: 60 }, dicho: e => `${num(e.f, 2)} newtons: ${num(Math.sqrt(1080 / e.f))} centímetros`, mueve: (e, x, y) => ({ f: r2(imana(clamp((346 - y) / 290 * 12, .7, 12), [1.2, 2.7, 4.8, 10.8], .18)) }), suelta: e => ({ f: [1.2, 2.7, 4.8, 10.8].includes(e.f) ? e.f : r1(e.f) }), pasa: (e, d) => ({ f: clamp(r1(e.f + d * .3), .7, 12) }) }] };
  },
  dice: ({ f }) => { const c = .108 / f; return { r2: `r<sup>2</sup> = ${fr('0.108', num(f, 2))} = ${num(c, 3)}`, r: `r = ${raiz(num(c, 3))} = ${num(Math.sqrt(c), 2)}&nbsp;m` }; },
  todos: () => [{ f: 10.8 }, { f: 3.3 }],
  guion: { de: () => 10.8, pone: f => ({ f: r2(f) }), pasos: [[10.8, 0, 900], [2.7, 2800, 0]] }
};

/* ---------- r en el plano: de centro a centro, con Pitágoras ---------- */
const PL = { U: 34, X: 13, Y: 404 };
const plano = {
  inicio: { a: [2, 3], b: [8, 11 - 0] , d: 1 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { U, X, Y } = PL, px = v => X + v * U, py = v => Y - v * U; for (let i = 0; i <= 11; i++) { linea(capa, px(i), py(0), px(i), py(11.5), 'fg-reja'); linea(capa, px(0), py(i), px(11), py(i), 'fg-reja'); }
    const tri = traza(capa, '', 'fg-area'), cat = traza(capa, '', 'fg-linea fg-linea--tenue'), hip = traza(capa, '', 'fg-linea fg-linea--acento'), par = dosFlechas(capa, 17), S = [esfera(capa, 17), esfera(capa, 17)]; S[0].carga(2); S[1].carga(3); const tx = rotulo(capa, 0, 0, '', ''), ty = rotulo(capa, 0, 0, '', '', { 'text-anchor': 'start' }), tr = rotulo(capa, 0, 0, '', 'fg-t--acento');
    return {
      pinta: ({ a, b }) => {
        const A = [px(a[0]), py(a[1])], B = [px(b[0]), py(b[1])], C = [B[0], A[1]], dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]), r = Math.hypot(dx, dy), T = dx > .3 && dy > .3; pon(tri, { d: T ? camino(A, B, C) + 'Z' : null }); const sx = Math.sign(A[0] - B[0]) || 1, sy = Math.sign(B[1] - A[1]) || 1;
        pon(cat, { d: T ? camino(A, C, B) + `M${r1(C[0] + sx * 13)} ${r1(C[1])}V${r1(C[1] + sy * 13)}H${r1(C[0])}` : null }); pon(hip, { d: camino(A, B) }); par(...A, ...B, Math.min(62, fuerza(2, 3, Math.max(r, 2.4)) * 2.2), 1); lleva(S[0].g, ...A); lleva(S[1].g, ...B);
        ver(tx, T && dx > .7); ver(ty, T && dy > .7); escribe(tx, `${num(dx)} cm`); pon(tx, { x: r1(A[0] - sx * Math.max(dx * U / 2, 28 + 4 * num(dx).length + 12)), y: r1(C[1] + (B[1] < A[1] ? 27 : -14)) }); const der = B[0] >= A[0] ? B[0] < 366 : B[0] < 44; escribe(ty, `${num(dy)} cm`); const sep = 12 + Math.max(0, 1 - Math.abs(dy) * U / 46) * 14; pon(ty, { x: r1(C[0] + (der ? sep : -sep)), y: r1((C[1] + B[1]) / 2 + 7), 'text-anchor': der ? 'start' : 'end' });
        const nx = (B[1] - A[1]) / (r * U || 1), ny = (A[0] - B[0]) / (r * U || 1), lado = (T ? nx * ((A[0] + B[0]) / 2 - C[0]) + ny * ((A[1] + B[1]) / 2 - C[1]) : nx * (200 - (A[0] + B[0]) / 2)) >= 0 ? 1 : -1; const mx = (A[0] + B[0]) / 2 + lado * nx * 26, my = (A[1] + B[1]) / 2 + lado * ny * 26, xr = mx + lado * nx * 34, cabe = xr > 54 && xr < 346; escribe(tr, cabe ? `r = ${num(Math.hypot(Math.round(dx * 10) / 10, Math.round(dy * 10) / 10))} cm` : 'r'); pon(tr, { x: r1(cabe ? clamp(xr, 62, 338) : mx), y: r1(my + 7) });
      },
      asas: ['a', 'b'].map((q, i) => ({ nombre: i ? 'La otra carga' : 'Una carga', clase: 'co-asa', r: 19, en: e => [px(e[q][0]), py(e[q][1])], dicho: e => `r mide ${num(Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]))} centímetros`, mueve: (e, x, y) => { const v = [r2(clamp(imana((x - X) / U, Array.from({ length: 12 }, (_, i) => i), .16), 1, 10)), r2(clamp(imana((Y - y) / U, Array.from({ length: 12 }, (_, i) => i), .16), 1, 10.5))], w = e[i ? 'a' : 'b'], d = Math.hypot(v[0] - w[0], v[1] - w[1]); return d < 2.4 ? null : { [q]: v }; }, suelta: e => { const v = e[q].map(Math.round), w = e[i ? 'a' : 'b']; return Math.hypot(v[0] - w[0], v[1] - w[1]) < 2.4 ? null : { [q]: v }; }, pasa: (e, d, k) => { const v = [...e[q]]; v[/Up|Down/.test(k) ? 1 : 0] += d; const w = e[i ? 'a' : 'b']; return v[0] < 1 || v[0] > 10 || v[1] < 1 || v[1] > 10 || Math.hypot(v[0] - w[0], v[1] - w[1]) < 2.4 ? null : { [q]: v }; } }))
    };
  },
  dice: ({ a, b }) => { const de = i => Math.round(Math.abs(b[i] - a[i]) * 10) / 10, dx = de(0), dy = de(1), n = v => num(v), s = dx * dx + dy * dy; return { r: `r = ${raiz(`${n(dx)}² + ${n(dy)}²`)}`, v: `r = ${raiz(num(s))} ${Math.abs(Math.sqrt(s) * 10 % 1 - .5) > .4999999 ? '=' : '≈'} ${num(Math.sqrt(s))}&nbsp;cm` }; },
  todos: () => [{ a: [1, 1], b: [10, 10] }]
};
plano.inicio = { a: [2, 3], b: [8, 8] };
plano.guion = { de: () => 0, pone: v => ({ b: [r2(mezcla(8, 6, v)), r2(mezcla(3, 6, v))] }), pasos: [[0, 0, 1300], [1, 2400, 0]] };

/* ---------- Dos esferas, quietas: lo que acompaña a una trampa o a un ejemplo ----------
   filas: [{ q1, q2, r, u (px por cm), k (px por N), t1, t2, tf, tr }]; con «resp», lo que se busca sale con la respuesta. */
const par = {
  inicio: { filas: [] },
  caja: () => [0, 0, 400, 412],
  arma: (capa, { filas, resp }) => {
    const n = filas.length, H = 412 / n; filas.forEach((f, i) => {
      const y = n > 1 ? H * i + 92 : 176, mesa = y + (n > 1 ? 84 : 138), R = f.R || 30, d = f.r * f.u, xa = f.x ?? 200 - d / 2, xb = xa + d, s = f.q1 * f.q2 > 0 ? 1 : -1; linea(capa, 4, mesa, 396, mesa, 'co-mesa');
      const g = crea('g', { class: resp ? 'co-resp' : null }, capa); dosFlechas(g, R)(xa, y, xb, y, fuerza(f.q1, f.q2, f.r) * f.k, s); [[xa, f.q1, f.t1, 0], [xb, f.q2, f.t2, f.oculta]].forEach(([x, q, t, o]) => { const e = esfera(capa, R, mesa - y); lleva(e.g, x, y); if (o) { const c = esfera(crea('g', { class: 'co-resp' }, capa), R); lleva(c.g, x, y); c.carga(q); } else e.carga(q); rotulo(capa, x, y - R - 14, t, ''); });
      if (f.tf) { const L = fuerza(f.q1, f.q2, f.r) * f.k; if (s > 0) for (const q of [-1, 1]) { const x = q < 0 ? xa - R - 4 : xb + R + 4; if (L < 50) rotulo(g, x + q * (L + 8), y + 7, f.tf, 'fg-t--acento', { 'text-anchor': q < 0 ? 'end' : 'start' }); else rotulo(g, clamp(x + q * L / 2, 34, 366), y - 16, f.tf, 'fg-t--acento'); } else rotulo(f.dato ? capa : g, 200, y - 20, f.tf, 'fg-t--acento'); }
      cota(capa, { dy: 28 })(xa, mesa + 14, xb, mesa + 14, f.tr || `r = ${num(f.r)} cm`);
    });
    return { pinta: () => {} };
  }
};

arranca({ cuerpo, potencias, globo, coulomb, frota, toca, induce, conduce, cargada, colgadas, cuadrados, curva, plano, par });
