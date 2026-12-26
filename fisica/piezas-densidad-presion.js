/* piezas-densidad-presion.js — lo que se mueve en «Densidad y presión» (Física, semana 18). El motor es
   assets/js/piezas.js y los trazos, ./trazos.js.

   Una sola idea manda: la presión se ve. Son flechitas, todas a la misma escala en cada dibujo, que empujan de frente a la
   superficie y crecen con la profundidad; el empuje es lo que las de abajo le ganan a las de arriba.
     botellas  un litro de agua y uno de aceite;             vasos       una presa angosta y un lago;
     clavija   la misma fuerza en menos área;                recta       la presión contra la profundidad;
     peso      F = mg, en un dinamómetro;                    botella     una botella con tres agujeros;
     tanque    un sensor que baja, y su gráfica;             empuje      por qué hay empuje;
     cubo      el cubo de Arquímedes;                        bola        flota o se hunde: su densidad y su tamaño;
     barras    ρ = m/V, en aluminio y en acero;              balon       lo empujas y lo sueltas;
     metro     un metro cúbico, por capas;                   cuadro      40 cm² en un metro cuadrado;
     ladrillo  acostado y parado;                            imagen      una ilustración con sus medidas encima.
     aire      la presión atmosférica, de la costa al Popo;
     prensa    el principio de Pascal;
     capas     cada metro de agua;                           buzo        el agua la aprieta por todos lados;
     acero     1 cm³ y 1 m³, a la misma escala;
   Siempre g = 10 m/s². Nada va a ojo: P = ρgh; el nivel sube lo que el cubo desaloja; la presión del aire es la de la
   atmósfera estándar; cada chorro es y = x²/4h; la bola y el balón se mueven con su peso, su empuje y la masa de agua que
   arrastran; el ladrillo cae girando sobre su orilla. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, cota, flecha, fr, grupo, imagen, linea, lleva, mezcla, miles, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';

let cuantos = 0;
const foto = (p, n, x, y, w, h, a = {}) => crea('image', { href: `./img/densidad-${n}.webp`, x, y, width: w, height: h, ...a }, p);
const dos = () => [0, 0, 400, 412], varias = (p, n, c = 'tz-flecha tz-flecha--fina', cab = 11) => Array.from({ length: n }, () => flecha(p, c, cab)), pa = v => `${miles(v)}&nbsp;Pa`, coma = v => num(v, 1).replace(/^\d+/, n => miles(+n));
// El agua de un recipiente: de su superficie al fondo, con su raya arriba.
function agua(p, x, w, clase = 'dp-agua') { const a = recta(p, x, 0, w, 0, clase), s = linea(p, x, 0, x + w, 0, 'dp-agua__linea'); return (y, fondo) => { pon(a, { y: r1(y), height: r1(Math.max(0, fondo - y)) }); pon(s, { y1: r1(y), y2: r1(y) }); }; }

/* ---------- Un litro de agua y uno de aceite: la misma altura, distinta masa ---------- */
const BO = { X: [100, 284], W: 96, B: 276, H: 164, R: [1, .92], N: ['agua', 'aceite'] };
const botellas = {
  inicio: { v: 1 }, caja: dos,
  arma: capa => {
    const { X, W, B, H } = BO, z = W / 2, T = B - H, forma = `M${-z} ${B - 6}Q${-z} ${B} ${-z + 6} ${B}H${z - 6}Q${z} ${B} ${z} ${B - 6}V${T}C${z} ${T - 34} 16 ${T - 26} 16 ${T - 52}V${T - 62}H-16V${T - 52}C-16 ${T - 26} ${-z} ${T - 34} ${-z} ${T}Z`, gu = traza(capa, '', 'fg-linea fg-linea--punteada');
    const O = X.map((x, i) => { const g = grupo(capa, x, 0), id = `bo-${++cuantos}`; traza(crea('clipPath', { id }, g), forma, null); const a = agua(crea('g', { 'clip-path': `url(#${id})` }, g), -z, W, i ? 'dp-aceite' : 'dp-agua'); traza(g, forma, 'dp-vidrio'); recta(g, -21, T - 78, 42, 17, 'dp-metal dp-metal--oscuro', { rx: 3 }); recta(g, -66, B, 132, 9, 'dp-metal', { rx: 3 }); recta(g, -60, B + 9, 120, 50, 'dp-bascula', { rx: 7 }); rotulo(g, 0, B + 92, BO.N[i], ''); return { a, n: rotulo(g, 0, B + 44, '', 'dp-t--grande') }; });
    return { pinta: ({ v }) => { const y = B - v * H; O.forEach((o, i) => { o.a(y, B); escribe(o.n, `${num(v * BO.R[i], 2)} kg`); }); pon(gu, { d: `M${X[0] - z - 14} ${r1(y)}H${X[1] + z + 14}` }); }, asas: [{ nombre: 'Cuánto le pones', en: ({ v }) => [192, B - v * H], r: 11, zona: { x: -150, y: -24, width: 300, height: 48 }, dicho: ({ v }) => `${num(v, 2)} litros`, mueve: (e, x, y) => ({ v: r2(imana(clamp((B - y) / H, .1, 1), [.25, .5, .75, 1], .03)) }), pasa: (e, d) => ({ v: r2(clamp(e.v + d * .25, .25, 1)) }) }] };
  },
  dice: ({ v }) => Object.fromEntries(['agua', 'aceite'].map((k, i) => [k, `${fr(`${num(v * BO.R[i], 2)}&nbsp;kg`, `${num(v, 2)}&nbsp;L`)} = ${num(BO.R[i], 2)}&nbsp;${fr('kg', 'L')}`])),
  todos: () => [{ v: .75 }],
  guion: { de: () => 1, pone: v => ({ v: r2(v) }), pasos: [[1, 0, 1600], [.5, 1800, 1800], [1, 1800, 0]] }
};

/* ---------- La misma fuerza, en menos área ----------
   20 N sobre una tabla de 10 cm de fondo: su ancho es su área. La esponja se hunde en proporción a la presión. */
const CL = { X: 200, Y: 214, B: 396, H: 84, U: .9 };
const clavija = {
  inicio: { A: 200 }, caja: dos,
  arma: capa => {
    const { X, Y, B, H, U } = CL, es = traza(capa, '', 'dp-esponja'), F = varias(capa, 10), t = recta(capa, 0, 0, 0, H, 'dp-madera', { rx: 2 }), f = flecha(capa, 'tz-flecha', 18); rotulo(capa, X + 26, 0, '', 'dp-t--grande', { 'text-anchor': 'start' }); const tf = rotulo(capa, X + 26, 0, '20 N', 'dp-t--grande', { 'text-anchor': 'start' }), ta = rotulo(capa, 0, 0, '', 'tz-t', { 'text-anchor': 'start' });
    return {
      pinta: ({ A }) => {
        const w = A * U, P = 2e5 / A, d = P / 80, l = P / 76, y = Y + d, S = []; for (let x = 12; x <= 388; x += 4) S.push([x, Y + d * Math.exp(-Math.max(0, Math.abs(x - X) - w / 2) / 13)]);
        pon(es, { d: `${camino([12, B], ...S.filter(([x]) => x <= X - w / 2), [X - w / 2, y], [X + w / 2, y], ...S.filter(([x]) => x >= X + w / 2), [388, B])}Z` }); pon(t, { x: r1(X - w / 2), y: r1(y - H), width: r1(w) }); f(X, y - H - 62, X, y - H); pon(tf, { y: r1(y - H - 28) }); escribe(ta, `${num(A)} cm²`); pon(ta, { x: r1(X + w / 2 + 20), y: Y - 9 });
        const n = Math.max(1, Math.round(w / 18)); F.forEach((q, i) => { ver(q.g, i < n); if (i < n) { const x = X - w / 2 + (i + .5) * w / n; q(x, y, x, y + l); } });
      },
      asas: [{ nombre: 'El área', en: ({ A }) => [X + A * U / 2, Y + 2500 / A - H / 2], r: 11, zona: { x: -30, y: -44, width: 60, height: 88 }, dicho: ({ A }) => `${num(A)} centímetros cuadrados, ${miles(2e5 / A)} pascales`, mueve: (e, x) => ({ A: r1(imana(clamp((x - X) * 2 / U, 40, 200), [40, 50, 80, 100, 160, 200], 5)) }), suelta: ({ A }) => ({ A: [40, 50, 80, 100, 160, 200].reduce((a, b) => Math.abs(b - A) < Math.abs(a - A) ? b : a) }), pasa: ({ A }, d) => { const L = [40, 50, 80, 100, 160, 200], i = L.findIndex(q => q >= A - .1); return { A: L[clamp(i + d, 0, 5)] }; } }]
    };
  },
  dice: ({ A }) => { const a = [40, 50, 80, 100, 160, 200].reduce((x, b) => Math.abs(b - A) < Math.abs(x - A) ? b : x); return { p: `${fr('20', num(a / 1e4, 4))} = ${pa(2e5 / a)}` }; },
  todos: () => [{ A: 160 }],
  guion: { de: () => 200, pone: A => ({ A: r1(A) }), pasos: [[200, 0, 1600], [40, 3400, 0]] }
};

/* ---------- El peso es una fuerza: F = mg ---------- */
const PS = { X: 170, U: 3.1 };
const peso = {
  inicio: { m: 2 }, caja: dos,
  arma: capa => {
    const { X, U } = PS; recta(capa, X - 90, 6, 180, 10, 'dp-metal dp-metal--oscuro'); linea(capa, X, 16, X, 34, 'dp-hilo'); const va = linea(capa, X, 60, X, 0, 'dp-varilla'), g = crea('g', {}, capa); recta(g, X - 27, 32, 54, 152, 'dp-tubo', { rx: 8 }); for (let n = 0; n <= 30; n += 5) { linea(g, X - 27, 62 + n * U, X - (n % 10 ? 15 : 9), 62 + n * U, 'fg-eje'); if (n % 10 === 0) rotulo(g, X - 37, 68 + n * U, `${n}`, 'fg-t--num', { 'text-anchor': 'end' }); } const ag = linea(g, X - 27, 0, X + 27, 0, 'dp-aguja');
    const ga = traza(capa, `M${X} 0v10a9 9 0 1 0 9 9`, 'dp-gancho'), p = grupo(capa), b = traza(p, '', 'dp-metal'), f = flecha(capa, 'tz-flecha', 18), tf = rotulo(capa, 0, 0, '', 'fg-t--acento dp-t--grande', { 'text-anchor': 'start' }), tm = rotulo(capa, X, 0, '', 'dp-t--grande');
    return {
      pinta: ({ m }) => { const F = m * 10, y = 62 + F * U, h = 196 + F * U, s = 62 * Math.cbrt(m / 3); pon(va, { y2: r1(h) }); pon(ag, { y1: r1(y), y2: r1(y) }); pon(ga, { transform: `translate(0 ${r1(h)})` }); pon(b, { d: `M${r1(X - s * .5)} ${r1(h + 26)}H${r1(X + s * .5)}L${r1(X + s * .72)} ${r1(h + 26 + s)}H${r1(X - s * .72)}Z` }); escribe(tm, `${num(m)} kg`); pon(tm, { x: r1(X - s * .72 - 14), y: r1(h + 34 + s / 2), 'text-anchor': 'end' }); const c = h + 26 + s / 2; f(X + 74, c - F * 1.3, X + 74, c + F * 1.3); escribe(tf, `${num(+num(m) * 10)} N`); pon(tf, { x: X + 94, y: r1(c + 9) }); },
      asas: [{ nombre: 'La pesa', clase: 'dp-asa', en: ({ m }) => [X, 222 + m * 10 * U + 31 * Math.cbrt(m / 3)], r: 16, zona: { x: -48, y: -50, width: 96, height: 96 }, dicho: ({ m }) => `${num(m)} kilogramos pesan ${num(+num(m) * 10)} newtons`, mueve: (e, x, y) => ({ m: r2(imana(clamp((y - 248) / 10 / U, .5, 3), [.5, 1, 1.5, 2, 2.5, 3], .09)) }), suelta: ({ m }) => ({ m: Math.round(m * 2) / 2 }), pasa: ({ m }, d) => ({ m: clamp(m - d * .5, .5, 3) }) }]
    };
  },
  dice: ({ m }) => ({ f: `F = ${num(m)} × 10 = ${num(+num(m) * 10)}&nbsp;N` }),
  todos: () => [{ m: 2.5 }],
  guion: { de: () => .5, pone: m => ({ m: r2(m) }), pasos: [[.5, 0, 900], [1, 900, 900], [2, 1300, 900], [3, 1300, 0]] }
};

/* ---------- El tanque: un sensor que tú llevas, y su gráfica a la misma altura ----------
   Las flechas, todas a la misma escala: 6 del dibujo por cada metro de agua. */
const TA = {
  tele: { caja: [0, 0, 1000, 562.5], x0: 92, x1: 456, y0: 200, U: 45, gx: 624, gw: 300 },
  lee: { caja: [40, 132, 940, 372], x0: 92, x1: 456, y0: 200, U: 45, gx: 624, gw: 300 },
  cel: { caja: [0, 0, 560, 392], x0: 20, x1: 268, y0: 76, U: 45, gx: 340, gw: 196 }
};
const RUMBOS = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
const tanque = {
  inicio: { x: .5, h: 0, p: [] }, caja: m => TA[m].caja,
  arma: (capa, e0, m) => {
    const { x0, x1, y0, U, gx, gw } = TA[m], B = y0 + 6 * U, K = 6, px = P => gx + P / 6e4 * gw, py = h => y0 + h * U; traza(capa, `M${x0 - 18} ${y0 - 14}H${x0}V${B}H${x1}V${y0 - 14}H${x1 + 18}V${B + 18}H${x0 - 18}Z`, 'dp-concreto'); agua(capa, x0, x1 - x0)(y0, B);
    for (let k = .5; k <= 6; k += .5) for (const s of [-1, 1]) { const w = s < 0 ? x0 : x1; flecha(capa, 'tz-flecha tz-flecha--neutra tz-flecha--fina dp-suave', 9)(w - s * K * k, py(k) - (k === 6 ? 6 : 0), w, py(k) - (k === 6 ? 6 : 0)); }
    const riel = y0 - 34; linea(capa, x0 - 18, riel, x1 + 18, riel, 'dp-riel'); for (const x of [x0 - 9, x1 + 9]) linea(capa, x, riel, x, y0 - 14, 'dp-riel'); const ca = linea(capa, 0, riel, 0, 0, 'dp-hilo'), tr = recta(capa, 0, riel - 7, 26, 14, 'dp-metal dp-metal--oscuro', { rx: 3 }), gu = traza(capa, '', 'fg-linea fg-linea--punteada'), S = varias(capa, 8), c = circulo(capa, 0, 0, 12, 'dp-sensor');
    for (let h = 0; h <= 6; h++) { if (h) linea(capa, gx, py(h), gx + gw, py(h), 'fg-reja'); linea(capa, gx - 6, py(h), gx, py(h), 'fg-eje'); rotulo(capa, gx - 12, py(h) + 6, `${h}`, 'fg-t--num', { 'text-anchor': 'end' }); } for (const P of m === 'cel' ? [3e4, 6e4] : [2e4, 4e4, 6e4]) { linea(capa, px(P), y0, px(P), B, 'fg-reja'); linea(capa, px(P), y0 - 6, px(P), y0, 'fg-eje'); rotulo(capa, px(P), y0 - 13, miles(P), 'fg-t--num'); } linea(capa, gx, y0, gx + gw + 10, y0, 'fg-eje'); linea(capa, gx, y0, gx, B + 8, 'fg-eje'); rotulo(capa, gx + gw + 14, y0 - 40, 'P, en Pa', 'fg-t--eje', { 'text-anchor': 'end' }); rotulo(capa, gx + 12, B + 20, 'h, en m', 'fg-t--eje', { 'text-anchor': 'start' });
    linea(capa, gx, y0, gx + gw, B, 'dp-recta'); const pu = [1, 2, 3, 4, 5].map(h => circulo(capa, px(1e4 * h), py(h), 5, 'dp-punto')), p = circulo(capa, 0, 0, 8, 'dp-punto dp-punto--manda'), X = e => mezcla(x0 + 62, x1 - 62, e.x);
    return {
      pinta: e => { const x = X(e), y = py(e.h); pon(ca, { x1: r1(x), x2: r1(x), y2: r1(y) }); pon(tr, { x: r1(x - 13) }); pon(c, { cx: r1(x), cy: r1(y) }); S.forEach((f, i) => { const [a, b] = RUMBOS[i], l = K * e.h; f(x + a * (15 + l), y + b * (15 + l), x + a * 15, y + b * 15); }); pon(gu, { d: `M${r1(x + 20 + K * e.h)} ${r1(y)}H${r1(px(1e4 * e.h))}` }); pon(p, { cx: r1(px(1e4 * e.h)), cy: r1(y) }); pu.forEach((q, i) => ver(q, e.p.includes(i + 1))); },
      corre: e => { const h = Math.round(e.h); return h > 0 && h < 6 && Math.abs(h - e.h) < .02 && !e.p.includes(h) ? { p: [...e.p, h] } : null; },
      asas: [{ nombre: 'El sensor', clase: 'dp-asa', en: e => [X(e), py(e.h)], r: 13, zona: { x: -34, y: -34, width: 68, height: 68 }, dicho: e => `a ${num(e.h)} metros, ${miles(1e4 * e.h)} pascales`, mueve: (e, x, y) => ({ x: r2(clamp((x - x0 - 62) / (x1 - x0 - 124), 0, 1)), h: r2(imana(clamp((y - y0) / U, 0, 5), [0, 1, 2, 3, 4, 5], .12)) }), pasa: (e, d, k) => /Left|Right/.test(k) ? { x: clamp(e.x + d * .1, 0, 1) } : { h: clamp(Math.round(e.h * 2) / 2 - d * .5, 0, 5) } }]
    };
  },
  dice: ({ h }) => ({ estado: h < .05 ? 'En la superficie, el agua todavía no aprieta.' : `A ${num(h)}&nbsp;m: 1,000 × 10 × ${num(h)} = ${pa(1e4 * +num(h))}.` }),
  todos: () => [{ h: 4.5 }],
  guion: { de: () => 0, pone: h => ({ h: r2(h) }), pasos: [[0, 0, 900], [1, 1100, 700], [2, 1100, 700], [3, 1100, 700], [4, 1100, 700], [5, 1100, 0]] }
};

/* ---------- El cubo de Arquímedes ----------
   Un cubo de aluminio de 10 cm (27 N) y un vaso de 200 cm² con 2 L: por cada centímetro que se hunde, desaloja 0.1 L y el
   nivel sube medio. Con su cara de abajo a z cm del fondo, lo que lleva hundido es s = 2(10 − z), hasta 10 cm. */
const AR = {
  tele: { caja: [0, 0, 1000, 562.5], X: 330, B: 496, U: 9.4, R: 44, hilo: 24, barra: 196, F: [672, 762, 470, 6.4, 930] },
  lee: { caja: [120, 132, 860, 392], X: 330, B: 496, U: 9.4, R: 44, hilo: 24, barra: 196, F: [672, 762, 470, 6.4, 930] },
  cel: { caja: [0, 0, 560, 420], X: 150, B: 404, U: 9.4, R: 44, hilo: 24, barra: 26, F: [432, 488, 388, 6.4] },
  col: { caja: [0, 0, 400, 412], X: 196, B: 394, U: 9.4, R: 44, hilo: 22, barra: 62 }
};
const hundido = z => clamp(2 * (10 - z), 0, 10);
const cubo = {
  inicio: { z: 12 }, caja: (m, e) => AR[e.col ? 'col' : m].caja,
  arma: (capa, e0, m) => {
    const o = AR[e0.col ? 'col' : m], { X, B, U, R, hilo, barra } = o, w = 16 * U / 2, yz = z => B - z * U, yd = z => yz(z) - 10 * U - hilo - 8 - R; linea(capa, barra, yd(12) - R - 16, barra, B, 'dp-riel'); recta(capa, barra - 34, B, X + w + 34 - barra, 9, 'dp-metal dp-metal--oscuro', { rx: 3 });
    const pinza = traza(capa, '', 'dp-riel'), hi = linea(capa, X, 0, X, 0, 'dp-hilo'), d = grupo(capa), a1 = agua(capa, X - w, 2 * w, 'dp-agua'), c = recta(capa, X - 5 * U, 0, 10 * U, 10 * U, 'dp-aluminio', { rx: 2 }), a2 = agua(capa, X - w, 2 * w, 'dp-agua dp-agua--frente'); traza(capa, `M${r1(X - w - 6)} ${r1(yz(18.6))}L${r1(X - w)} ${r1(yz(18))}V${B}H${r1(X + w)}V${r1(yz(18.6))}`, 'dp-vidrio');
    circulo(d, 0, 0, R, 'dp-caratula'); for (let n = 0; n <= 30; n += 5) { const g = (-135 + n * 9) / GR; linea(d, r1(R * .8 * Math.sin(g)), r1(-R * .8 * Math.cos(g)), r1(R * .94 * Math.sin(g)), r1(-R * .94 * Math.cos(g)), 'fg-eje'); } const ag = traza(d, `M-3 6L0 ${r1(-R * .74)}L3 6Z`, 'dp-aguja--dial'); circulo(d, 0, 0, 4.5, 'dp-eje'); const td = rotulo(capa, 0, 0, '', 'dp-t--grande', { 'text-anchor': 'start' }), sube = cota(capa, { dx: 12, lado: 1 });
    let F = null; if (o.F) { const [xa, xb, b, k, xv] = o.F; F = { E: flecha(capa, 'tz-flecha', 17), T: flecha(capa, 'tz-flecha tz-flecha--neutra', 17), P: flecha(capa, 'tz-flecha tz-flecha--neutra', 17), te: rotulo(capa, xa - 16, 0, '', 'fg-t--acento', { 'text-anchor': 'end' }), tt: rotulo(capa, xa - 16, 0, '', '', { 'text-anchor': 'end' }) }; rotulo(capa, xb + (m === 'cel' ? 0 : 14), m === 'cel' ? b + 20 : b - 13.5 * k + 7, 'pesa 27 N', '', { 'text-anchor': m === 'cel' ? 'middle' : 'start' }); F.P(xb, b - 27 * k, xb, b); if (xv) { F.v = agua(capa, xv - 34, 68); traza(capa, `M${xv - 34} ${b - 13 * k}V${b}H${xv + 34}V${b - 13 * k}`, 'dp-vidrio'); F.tv = rotulo(capa, xv, b - 13 * k - 14, '', ''); rotulo(capa, xv, b + 25, 'desalojada', 'fg-t--tenue'); } }
    return {
      pinta: ({ z }) => {
        const s = hundido(z), E = s, y = yz(z), n = yz(10 + s / 2), D = yd(z); a1(n, B); a2(n, B); pon(c, { y: r1(y - 10 * U) }); pon(hi, { y1: r1(D + R), y2: r1(y - 10 * U) }); lleva(d, X, D); pon(ag, { transform: `rotate(${r1(-135 + (27 - E) * 9)})` }); pon(pinza, { d: `M${barra - 9} ${r1(D - R - 10)}H${X}V${r1(D - R)}` }); escribe(td, `${num(27 - E)} N`); pon(td, { x: X + R + 14, y: r1(D + 9) }); sube(X + w + 22, yz(10), X + w + 22, n, s > .8 ? `+${num(s / 10, 2)} L` : '');
        if (F) { const [xa, , b, k] = o.F; F.E(xa, b, xa, b - E * k); F.T(xa, b - E * k, xa, b - 27 * k); escribe(F.te, E > .4 ? `E = ${num(E)} N` : ''); pon(F.te, { y: r1(b - E * k / 2 + 7) }); escribe(F.tt, `${m === 'cel' ? '' : 'marca '}${num(27 - E)} N`); pon(F.tt, { y: r1(b - (27 + E) / 2 * k + 7) }); if (F.v) F.v(b - E * k, b); if (F.tv) escribe(F.tv, E > .4 ? `${num(E / 10, 2)} L: ${num(E)} N` : ''); }
      },
      asas: [{ nombre: 'El cubo', clase: 'dp-asa', en: ({ z }) => [X, yz(z + 5)], r: 20, zona: { x: -50, y: -50, width: 100, height: 100 }, dicho: ({ z }) => `marca ${num(27 - hundido(z))} newtons`, mueve: (e, x, y) => ({ z: r2(imana(clamp((B - y) / U - 5, 1, 12), [5, 7.5, 10], .12)) }), pasa: ({ z }, d) => ({ z: clamp(Math.round(z * 2) / 2 + d * .5, 1, 12) }) }]
    };
  },
  dice: ({ z }) => { const E = +num(hundido(z)); return { estado: E < .1 ? 'En el aire marca 27&nbsp;N.' : `Desaloja ${num(E / 10, 2)}&nbsp;L, que pesa ${num(E)}&nbsp;N: marca ${num(27 - E)}&nbsp;N.`, l: `27 − ${num(E)} = ${num(27 - E)}&nbsp;N` }; },
  todos: () => [{ z: 6.25 }],
  guion: { de: () => 12, pone: z => ({ z: r2(z) }), pasos: [[12, 0, 1200], [10, 900, 300], [7.5, 1800, 1500], [5, 1800, 1200], [2, 1700, 0]] }
};

/* ---------- La densidad no cambia con el tamaño: dos barras de 10 cm² de cara ---------- */
const BA = [['aluminio', 2.7, 'dp-aluminio', 40], ['acero', 7.85, 'dp-acero', 250]], LV = [20, 40, 50, 100, 150, 200];
const barras = {
  inicio: { V: 100 }, caja: dos,
  arma: capa => {
    const X = 22, U = 1.5, O = BA.map(([n, r, c, y]) => { const b = recta(capa, X, y, 0, 60, c, { rx: 2 }); recta(capa, X - 12, y + 60, 200 * U + 24, 9, 'dp-metal', { rx: 3 }); recta(capa, X, y + 69, 140, 46, 'dp-bascula', { rx: 7 }); rotulo(capa, X, y - 14, n, '', { 'text-anchor': 'start' }); return { b, r, m: rotulo(capa, X + 70, y + 102, '', 'dp-t--grande'), q: rotulo(capa, X + 156, y + 100, '', '', { 'text-anchor': 'start' }) }; }), v = cota(capa, { dy: -10 });
    return { pinta: ({ V }) => { O.forEach(o => { pon(o.b, { width: r1(V * U) }); escribe(o.m, `${coma(V * o.r)} g`); escribe(o.q, `${coma(V * o.r)} ÷ ${num(V, 0)} = ${num(o.r, 2)}`); }); v(X, 200, X + V * U, 200, `${num(V, 0)} cm³`); }, asas: [{ nombre: 'El volumen', en: ({ V }) => [X + V * U, 70], r: 11, zona: { x: -30, y: -34, width: 60, height: 68 }, dicho: ({ V }) => `${num(V)} centímetros cúbicos`, mueve: (e, x) => ({ V: Math.round(imana(clamp((x - X) / U, 20, 200), LV, 5)) }), suelta: ({ V }) => ({ V: Math.round(V / 10) * 10 }), pasa: ({ V }, d) => ({ V: clamp(Math.round(V / 10) * 10 + d * 10, 20, 200) }) }] };
  },
  guion: { de: () => 100, pone: V => ({ V: Math.round(V) }), pasos: [[100, 0, 1400], [200, 1900, 1400], [40, 2400, 0]] }
};

/* ---------- Un metro cúbico: 10 capas de 100 litros ---------- */
const metro = {
  inicio: { n: 3 }, caja: dos,
  arma: capa => {
    const X = 54, B = 392, L = 210, P = [76, -56], u = L / 10, q = (x, y, z) => `${r1(X + x * u + z * u * P[0] / L)} ${r1(B - y * u + z * u * P[1] / L)}`, cara = (...v) => `M${v.map(k => q(...k)).join('L')}Z`; traza(capa, `M${q(0, 0, 10)}L${q(0, 10, 10)}L${q(10, 10, 10)}M${q(0, 0, 0)}L${q(0, 0, 10)}L${q(10, 0, 10)}`, 'dp-arista dp-arista--atras');
    const f = traza(capa, '', 'dp-litros'), l = traza(capa, '', 'dp-litros dp-litros--lado'), a = traza(capa, '', 'dp-litros dp-litros--arriba'), rj = traza(capa, '', 'dp-litros__reja'); traza(capa, cara([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]), 'dp-litro'); traza(capa, `${cara([0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0])}M${q(0, 10, 0)}L${q(0, 10, 10)}L${q(10, 10, 10)}L${q(10, 10, 0)}M${q(10, 10, 10)}L${q(10, 0, 10)}L${q(10, 0, 0)}`, 'dp-arista'); rotulo(capa, X - 12, B - 4, '1 L', 'fg-t--acento', { 'text-anchor': 'end' }); rotulo(capa, X + L / 2 + 42, B - L + P[1] - 14, '1 m', 'tz-t'); foto(capa, 'garrafon', 340, 289, 59, 103); rotulo(capa, 369, 280, '20 L', '');
    return {
      pinta: ({ n }) => { pon(f, { d: cara([0, 0, 0], [10, 0, 0], [10, n, 0], [0, n, 0]) }); pon(l, { d: cara([10, 0, 0], [10, 0, 10], [10, n, 10], [10, n, 0]) }); pon(a, { d: cara([0, n, 0], [10, n, 0], [10, n, 10], [0, n, 10]) }); const D = []; for (let k = 1; k < 10; k++) D.push(`M${q(k, n, 0)}L${q(k, n, 10)}M${q(0, n, k)}L${q(10, n, k)}M${q(k, 0, 0)}L${q(k, n, 0)}`); for (let k = 1; k <= n; k++) D.push(`M${q(0, k, 0)}L${q(10, k, 0)}L${q(10, k, 10)}`); pon(rj, { d: D.join('') }); },
      asas: [{ nombre: 'Cuántos litros', en: ({ n }) => [X, B - n * u], r: 11, zona: { x: -40, y: -26, width: 300, height: 52 }, dicho: ({ n }) => `${miles(100 * n)} litros`, mueve: (e, x, y) => ({ n: r2(imana(clamp((B - y) / u, 1, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], .3)) }), suelta: ({ n }) => ({ n: Math.round(n) }), pasa: ({ n }, d) => ({ n: clamp(Math.round(n) + d, 1, 10) }) }]
    };
  },
  dice: ({ n }) => ({ v: `${miles(100 * Math.round(n))}&nbsp;L = ${num(Math.round(n) / 10)}&nbsp;m³` }),
  todos: () => [{ n: 10 }],
  guion: { de: () => 1, pone: n => ({ n: r2(n) }), pasos: [[1, 0, 900], [10, 3600, 0]] }
};

/* ---------- El ladrillo: 20 N, acostado o parado ----------
   Gira sobre su orilla derecha y cae como cae un ladrillo: α = 72.8 sen φ, con φ el ángulo de su centro. */
const LA = { X: 240, Y: 288, U: 11 };
const ladrillo = {
  inicio: { a: 0, w: 0, d: false }, caja: dos,
  arma: capa => {
    const { X, Y, U } = LA, L = 20 * U, h = 5 * U; linea(capa, 6, Y, 394, Y, 'dp-piso'); const zo = recta(capa, 0, Y, 0, 0, 'dp-reparte'), F = varias(capa, 12), g = crea('g', {}, capa); recta(g, -L, -h, L, h, 'dp-ladrillo', { rx: 3 }); for (const k of [.25, .5, .75]) crea('ellipse', { cx: r1(-L * k), cy: r1(-h / 2), rx: 9, ry: 9, class: 'dp-ladrillo__hoyo' }, g); const pe = flecha(capa, 'tz-flecha tz-flecha--neutra', 15), tp = rotulo(capa, 0, 0, '20 N', ''), t = rotulo(capa, 0, 0, '', 'fg-t--acento dp-t--grande'), ta = rotulo(capa, 0, 0, '', 'tz-t');
    return {
      pinta: ({ a }) => { lleva(g, X, Y, a * GR); const c = Math.cos(a), s = Math.sin(a), cx = X - L / 2 * c + h / 2 * s, cy = Y - L / 2 * s - h / 2 * c, ac = a < .01, pa_ = a > Math.PI / 2 - .01, w = ac ? L : pa_ ? h : 0, l = ac ? 22 : 88, x0 = ac ? X - L : X; pon(zo, { x: r1(x0), width: r1(w), height: w ? l : 0 }); const n = ac ? 12 : 3; F.forEach((f, i) => { ver(f.g, w && i < n); if (w && i < n) { const x = x0 + (i + .5) * w / n; f(x, Y + 1, x, Y + l); } }); pe(cx, cy, cx, cy + 46); { const k = h / 2 + 18 + 16 * s; pon(tp, { x: r1(cx + k * s), y: r1(cy - k * c + 7 * s) }); } escribe(t, w ? ac ? '1,000 Pa' : '4,000 Pa' : ''); pon(t, { x: ac ? X - L / 2 : X - 76, y: ac ? Y + 58 : Y + 60 }); escribe(ta, w ? ac ? '200 cm²' : '50 cm²' : ''); pon(ta, { x: ac ? X - L / 2 : X - 76, y: ac ? Y + 86 : Y + 88 }); },
      corre: (e, seg) => { if (e.d) return null; let { a, w } = e; if (!w && (a <= 0 || a >= Math.PI / 2)) return null; const n = 4, k = seg / n; for (let i = 0; i < n; i++) { w += 72.8 * Math.sin(a - 1.3258) * k; a += w * k; if (a <= 0) { a = 0; w = w < -1.4 ? -w * .22 : 0; } if (a >= Math.PI / 2) { a = Math.PI / 2; w = w > 1.4 ? -w * .22 : 0; } if (!w && (a === 0 || a === Math.PI / 2)) break; } return { a, w: r2(w * 100) / 100 }; },
      asas: [{ nombre: 'El ladrillo', en: ({ a }) => [X - L * Math.cos(a) + h / 2 * Math.sin(a), Y - L * Math.sin(a) - h / 2 * Math.cos(a)], r: 11, zona: { x: -34, y: -34, width: 68, height: 68 }, dicho: ({ a }) => a < .01 ? 'acostado, 1,000 pascales' : a > 1.56 ? 'parado, 4,000 pascales' : 'en el aire', toma: () => ({ d: true, w: 0 }), suelta: () => ({ d: false }), mueve: (e, x, y) => ({ a: r2(clamp(Math.atan2(Y - y, X - x) - (y < Y - 60 ? 0 : .12), 0, Math.PI / 2) * 100) / 100 }), pasa: (e, d) => ({ a: d > 0 ? Math.PI / 2 : 0, w: 0, d: false }) }]
    };
  },
  guion: { de: () => 0, pone: v => v < 1 ? { a: r2(v * 1.36 * 100) / 100, d: true, w: 0 } : { d: false }, pasos: [[0, 0, 1500], [.999, 2100, 0], [1, 10, 0]] }
};

/* ---------- La presión atmosférica, de la costa al Popocatépetl ----------
   La atmósfera estándar: P = (1 − 2.2558 × 10⁻⁵ h)^5.2559. Los puntos del aire están repartidos con esa misma cuenta; la
   bolsa, cerrada en la costa, crece como 1/P. */
const MO = [[0, 0], [52, 0], [78, 160], [112, 700], [146, 1500], [170, 1560], [196, 2180], [214, 2240], [276, 2240], [298, 2700], [322, 4100], [342, 5200], [352, 5400], [362, 5380], [380, 4500], [400, 3300]];
const AI = { B: 384, U: .062, atm: h => (1 - 2.2558e-5 * h) ** 5.2559, h: x => { let i = 1; while (i < MO.length - 1 && MO[i][0] < x) i++; const [a, p] = MO[i - 1], [b, q] = MO[i]; return mezcla(p, q, clamp((x - a) / (b - a), 0, 1)); } };
const aire = {
  inicio: { x: 26 }, caja: dos,
  arma: capa => {
    const { B, U } = AI, y = h => B - h * U; let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, D = []; for (let i = 0; i < 1150; i++) { const x = az() * 400, h = az() * 6200; if (y(h) < y(AI.h(x)) - 3 && az() < AI.atm(h) ** 1.35) D.push(`M${r1(x)} ${r1(y(h))}h.01`); } traza(capa, D.join(''), 'dp-aire'); traza(capa, `${camino([0, 412], ...MO.map(([x, h]) => [x, y(h)]), [400, 412])}Z`, 'dp-monte'); traza(capa, `M330 ${r1(y(4600))}L342 ${r1(y(5200))}L352 ${r1(y(5400))}L362 ${r1(y(5380))}L378 ${r1(y(4600))}L368 ${r1(y(4820))}L357 ${r1(y(4560))}L347 ${r1(y(4860))}Z`, 'dp-nieve'); recta(capa, 0, y(0), 52, 28, 'dp-mar');
    const gu = traza(capa, '', 'fg-linea fg-linea--punteada'), bo = grupo(capa), b = traza(bo, '', 'dp-bolsa'), bi = traza(bo, '', 'dp-bolsa__brillo'), t = rotulo(capa, 296, 334, '', 'dp-t--cima'), th = rotulo(capa, 296, 366, '', 'dp-t--monte');
    return {
      pinta: ({ x }) => { const h = AI.h(x), P = AI.atm(h), Y = y(h), g = 15 / P, by = Math.max(46, Y - 58); lleva(bo, clamp(x, 34, 366), by); pon(b, { d: `M-27 -34H27L24 -28C${r1(24 + g * .3)} -12 ${r1(24 + g * .3)} 12 24 28L27 34H-27L-24 28C${r1(-24 - g * .3)} 12 ${r1(-24 - g * .3)} -12 -24 -28Z` }); pon(bi, { d: `M${r1(-g * .42)} -22C${r1(-g * .95)} -8 ${r1(-g * .95)} 8 ${r1(-g * .42)} 22M${r1(g * .42)} -22C${r1(g * .95)} -8 ${r1(g * .95)} 8 ${r1(g * .42)} 22` }); pon(gu, { d: `M0 ${r1(Y)}H${r1(x)}` }); escribe(t, `${num(P, 2)} atm`); escribe(th, `${miles(h)} m`); },
      asas: [{ nombre: 'Qué tan alto', en: ({ x }) => [x, y(AI.h(x))], r: 11, dicho: ({ x }) => `a ${miles(AI.h(x))} metros, ${num(AI.atm(AI.h(x)), 2)} atmósferas`, mueve: (e, x) => ({ x: r1(imana(clamp(x, 20, 352), [146, 214, 352], 5)) }), pasa: (e, d) => ({ x: clamp(e.x + d * 16, 20, 352) }) }]
    };
  },
  dice: ({ x }) => ({ p: `${num(AI.atm(AI.h(x)), 2)}&nbsp;atm` }),
  guion: { de: () => 26, pone: x => ({ x: r1(x) }), pasos: [[26, 0, 1300], [146, 1900, 1200], [214, 1500, 1600], [352, 2400, 0]] }
};

/* ---------- La prensa: cada 10 cm² reciben 50 N ---------- */
const PR = { x: 34, X: 156, U: 4, T: 140, B: 366, C: 326, y: 176, Y: 262, f: 50 };
const prensa = {
  inicio: { d: 0, A: 40 }, caja: dos,
  arma: capa => {
    const { x, X, U, T, B, C, y, Y } = PR, w = 10 * U, liq = traza(capa, '', 'dp-aceite'), pared = traza(capa, '', 'dp-vidrio dp-vidrio--grueso'), P = varias(capa, 6, 'tz-flecha', 15), pa1 = flecha(capa, 'tz-flecha', 15), ch = grupo(capa), gr = grupo(capa); recta(ch, x + 1, 0, w - 2, 14, 'dp-metal'); recta(ch, x + w / 2 - 5, -40, 10, 40, 'dp-metal'); recta(ch, x - 2, -50, w + 4, 11, 'dp-metal', { rx: 3 }); const eg = recta(gr, X + 1, 0, 0, 14, 'dp-metal'), ca = traza(gr, '', 'dp-metal dp-metal--oscuro'), tm = rotulo(gr, 0, 0, '', 'dp-t--sobre'), f = flecha(capa, 'tz-flecha', 17), tf = rotulo(capa, x + w / 2, 0, '50 N', 'fg-t--acento dp-t--grande'), tF = rotulo(capa, 0, 0, '', 'fg-t--acento dp-t--grande', { 'text-anchor': 'middle' }), t2 = rotulo(capa, 0, B + 32, '', 'tz-t'); rotulo(capa, x + w / 2, B + 32, '10 cm²', 'tz-t');
    return {
      pinta: ({ d, A }) => { const W = A * U, ys = y + d, yb = Y - d * 10 / A, F = 5 * A, n = Math.round(A / 10), h = 26 + F * .16; pon(liq, { d: `M${x} ${r1(ys + 14)}V${B}H${r1(X + W)}V${r1(yb + 14)}H${X}V${C}H${x + w}V${r1(ys + 14)}Z` }); pon(pared, { d: `M${x} ${T}V${B}H${r1(X + W)}V${T + 46}M${X} ${T + 46}V${C}H${x + w}V${T}` }); lleva(ch, 0, ys); lleva(gr, 0, yb); pon(eg, { width: r1(W - 2) }); const m = X + W / 2, z = Math.min(34 + A * .5, W / 2 - 5); pon(ca, { d: `M${r1(m - z * .8)} ${r1(-h)}H${r1(m + z * .8)}L${r1(m + z)} 0H${r1(m - z)}Z` }); escribe(tm, `${num(F / 10)} kg`); pon(tm, { x: r1(m), y: r1(-h / 2 + 7) }); f(x + w / 2, ys - 50 - 46, x + w / 2, ys - 50); pon(tf, { y: r1(Math.min(ys - 108, T - 12)) }); pa1(x + w / 2, ys + 16, x + w / 2, ys + 62); P.forEach((q, i) => { if (i < n) { const a = X + (i + .5) * W / n; q(a, yb + 62, a, yb + 16); } else ver(q.g, false); }); escribe(tF, `F = ${num(F)} N`); pon(tF, { x: r1(m), y: r1(Math.min(yb - h - 16, T + 34)) }); escribe(t2, `${num(A)} cm²`); pon(t2, { x: r1(m) }); },
      asas: [{ nombre: 'El émbolo chico', en: ({ d }) => [x + w / 2, y + d - 45], r: 11, zona: { x: -34, y: -60, width: 68, height: 120 }, dicho: ({ A }) => `50 newtons levantan ${num(5 * A)}`, mueve: (e, a, b) => ({ d: r1(clamp(b + 45 - y, 0, 84)) }), pasa: (e, d) => ({ d: clamp(e.d - d * 12, 0, 84) }) },
        { nombre: 'El área del émbolo grande', en: ({ A }) => [X + A * U, B - 28], r: 11, zona: { x: -26, y: -110, width: 52, height: 140 }, dicho: ({ A }) => `${num(A)} centímetros cuadrados, ${num(5 * A)} newtons`, mueve: (e, a) => ({ A: Math.round(imana(clamp((a - X) / U, 20, 50), [20, 30, 40, 50], 3)) }), suelta: ({ A }) => ({ A: Math.round(A / 10) * 10 }), pasa: ({ A }, d) => ({ A: clamp(Math.round(A / 10) * 10 + d * 10, 20, 50) }) }]
    };
  },
  dice: ({ A }) => { const a = Math.round(A); return { c: `${fr(num(5 * a), num(a))} = ${fr('50', '10')} = 5` }; },
  todos: () => [{ A: 50 }],
  guion: { de: () => 0, pone: d => ({ d: r1(d) }), pasos: [[0, 0, 1300], [84, 2600, 900], [0, 1800, 0]] }
};

/* ---------- Cada metro de agua suma lo mismo ---------- */
const CP = { X: 34, W: 74, B: 372, U: 32, x: 184, u: 19.6 };
const capas = {
  inicio: { n: 3 }, caja: dos,
  arma: capa => {
    const { X, W, B, U, x, u } = CP; const a = agua(capa, X, W); for (let i = 1; i <= 10; i++) { linea(capa, X, B - i * U, X + W, B - i * U, 'dp-capa'); } traza(capa, `M${X} 34V${B}H${X + W}V34`, 'dp-vidrio'); const Q = Array.from({ length: 10 }, (_, i) => recta(capa, x + i * u, B - 54, u - 2, 54, 'dp-suma')); linea(capa, x, B, x + 10.6 * u, B, 'fg-eje'); const xa = x + 10.13 * u; linea(capa, xa, B, xa, 176, 'fg-linea fg-linea--punteada'); rotulo(capa, xa, 164, '1 atm', ''); const t = rotulo(capa, 0, B - 72, '', 'fg-t--acento dp-t--grande', { 'text-anchor': 'start' }), h = rotulo(capa, X + W + 18, 0, '', '', { 'text-anchor': 'start' }), M = varias(capa, 4); rotulo(capa, x, B + 26, 'en el fondo', 'fg-t--tenue', { 'text-anchor': 'start' });
    return {
      pinta: ({ n }) => { a(B - n * U, B); Q.forEach((q, i) => { const k = clamp(n - i, 0, 1); pon(q, { width: r1(Math.max(0, k * u - (k > .1 ? 2 : 0))) }); }); escribe(t, `${miles(1e4 * n)} Pa`); pon(t, { x, y: B - 70 }); escribe(h, `${num(n)} m`); pon(h, { y: r1(B - n * U + 7) }); M.forEach((q, i) => { const m = X + (i + .5) * W / 4; q(m, B - n * 5.2 - 2, m, B - 2); }); },
      asas: [{ nombre: 'Cuánta agua', en: ({ n }) => [X, B - n * U], r: 11, zona: { x: -30, y: -24, width: 130, height: 48 }, dicho: ({ n }) => `${num(n)} metros, ${miles(1e4 * n)} pascales`, mueve: (e, m, y) => ({ n: r2(imana(clamp((B - y) / U, 0, 10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], .22)) }), suelta: ({ n }) => ({ n: Math.round(n) }), pasa: ({ n }, d) => ({ n: clamp(Math.round(n) + d, 0, 10) }) }]
    };
  },
  dice: ({ n }) => { const k = +num(n); return { p: `${num(k)} × 10,000 = ${pa(1e4 * k)}` }; },
  todos: () => [{ n: 10 }],
  guion: { de: () => 0, pone: n => ({ n: r2(n) }), pasos: [[0, 0, 700], [1, 900, 600], [2, 900, 600], [3, 900, 600], [10, 3200, 0]] }
};

/* ---------- Bucear: el agua aprieta por todos lados, y más mientras más hondo ----------
   S es su contorno, medido en la imagen: x, arriba y abajo. */
const BZ = { X: 226, Y: 44, U: 30, W: 220, K: 2.6, S: [[120, 5, 179], [300, 40, 245], [500, 114, 245], [700, 103, 202], [900, 51, 236]] };
const buzo = {
  inicio: { h: 4 }, caja: dos,
  arma: capa => {
    const { X, Y, U, W, K, S } = BZ, k = W / 1000, x0 = X - W / 2; recta(capa, 4, Y, 392, 412 - Y, 'dp-agua'); linea(capa, 4, Y, 396, Y, 'dp-agua__linea'); linea(capa, 52, Y, 52, Y + 10 * U + 8, 'fg-eje'); for (let h = 0; h <= 10; h += 2) { linea(capa, 46, Y + h * U, 52, Y + h * U, 'fg-eje'); rotulo(capa, 40, Y + h * U + 6, `${h}`, 'fg-t--num', { 'text-anchor': 'end' }); } rotulo(capa, 40, Y + 10 * U + 34, 'metros', 'fg-t--eje', { 'text-anchor': 'middle' }); const gu = traza(capa, '', 'fg-linea fg-linea--punteada'), F = varias(capa, 12), g = grupo(capa); foto(g, 'buza', 0, 0, W, W * .262); const t = rotulo(capa, 392, 30, '', 'fg-t--acento dp-t--grande', { 'text-anchor': 'end' });
    return { pinta: ({ h }) => { const y = Y + h * U, l = K * h, a = y - 131 * k; lleva(g, x0, a); pon(gu, { d: `M52 ${r1(y)}H${r1(x0 - l - 8)}` }); S.forEach(([x, u, d], i) => { const p = x0 + x * k; F[i](p, a + u * k - 3 - l, p, a + u * k - 3); F[i + 5](p, a + d * k + 3 + l, p, a + d * k + 3); }); F[10](x0 - 3 - l, a + 84 * k, x0 - 3, a + 84 * k); F[11](x0 + W + 3 + l, a + 150 * k, x0 + W + 3, a + 150 * k); escribe(t, `${miles(1e4 * +num(h))} Pa`); }, asas: [{ nombre: 'La buceadora', clase: 'dp-asa', en: ({ h }) => [X, Y + h * U], r: 30, zona: { x: -W / 2, y: -34, width: W, height: 68 }, dicho: ({ h }) => `a ${num(h)} metros, ${miles(1e4 * h)} pascales`, mueve: (e, x, y) => ({ h: r2(imana(clamp((y - Y) / U, 1, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], .15)) }), suelta: ({ h }) => ({ h: Math.round(h * 2) / 2 }), pasa: ({ h }, d) => ({ h: clamp(Math.round(h) - d, 1, 10) }) }] };
  },
  dice: ({ h }) => ({ p: `1,000 × 10 × ${num(h)}<br>= ${pa(1e4 * +num(h))}` }),
  todos: () => [{ h: 9.5 }],
  guion: { de: () => 1, pone: h => ({ h: r2(h) }), pasos: [[1, 0, 1000], [10, 4200, 900], [4, 2400, 0]] }
};

/* ---------- Una presa angosta y un lago, a la misma profundidad ---------- */
const VA = { Y: 74, U: 27, x: [63, 284], m: 133 }, VF = { Y: 156, U: 14.2, x: [85, 300], m: 192 };
const vasos = {
  inicio: { h: 4, foto: false }, caja: dos,
  arma: (capa, e0) => {
    const { Y, U, x: XS, m: XM } = e0.foto ? VF : VA, B = Y + 10.4 * U, id = `va-${++cuantos}`; if (e0.foto) { recta(crea('clipPath', { id }, capa), 0, 70, 400, 260, null, { rx: 10 }); foto(crea('g', { 'clip-path': `url(#${id})` }, capa), 'presa-y-lago', 0, 80, 625, 248); rotulo(capa, 78, 58, 'una presa', ''); rotulo(capa, 300, 58, 'un lago', ''); } else { traza(capa, `M30 ${Y}L42 ${B}H84V${Y}Z`, 'dp-agua'); traza(capa, `M30 ${Y}H84`, 'dp-agua__linea'); traza(capa, `M176 ${Y}C190 ${Y + 90} 196 ${B} 224 ${B}H348C376 ${B} 380 ${Y + 90} 394 ${Y}Z`, 'dp-agua'); traza(capa, `M176 ${Y}H394`, 'dp-agua__linea');
    traza(capa, `M0 ${Y - 26}C14 ${Y - 24} 24 ${Y - 14} 30 ${Y}L42 ${B}H150V${B + 30}H0Z`, 'dp-roca'); traza(capa, `M84 ${Y - 20}H98L128 ${B}H84Z`, 'dp-concreto'); traza(capa, `M164 ${B + 30}V${Y - 14}C168 ${Y - 14} 172 ${Y - 8} 176 ${Y}C190 ${Y + 90} 196 ${B} 224 ${B}H348C376 ${B} 380 ${Y + 90} 394 ${Y}L400 ${Y - 14}V${B + 30}Z`, 'dp-roca'); rotulo(capa, 62, Y - 42, 'una presa', ''); rotulo(capa, 284, Y - 42, 'un lago', ''); }
    const gu = traza(capa, '', 'fg-linea fg-linea--punteada'), S = XS.map(x => ({ x, F: varias(capa, 8, 'tz-flecha tz-flecha--fina', 9), c: circulo(capa, x, 0, 6, 'dp-sensor') })), t = rotulo(capa, XS[1], 0, '', 'fg-t--acento dp-t--grande', { 'text-anchor': 'middle' }), th = rotulo(capa, XM, 0, '', '');
    return { pinta: ({ h }) => { const y = Y + h * U, l = h * 1.55; pon(gu, { d: `M${XS[0]} ${r1(y)}H${XS[1]}` }); for (const s of S) { pon(s.c, { cy: r1(y) }); s.F.forEach((f, i) => { const [a, b] = RUMBOS[i], k = s.x < 100 && !b ? Math.min(l, 6) : l; f(s.x + a * (8 + k), y + b * (8 + k), s.x + a * 8, y + b * 8); }); } escribe(t, `${miles(1e4 * +num(h))} Pa`); pon(t, { y: r1(e0.foto ? 372 : h > 8 ? y - 30 : y + 48) }); escribe(th, `${num(h)} m`); pon(th, { y: r1(y - 10) }); }, asas: [{ nombre: 'La profundidad', clase: 'dp-asa', en: ({ h }) => [XS[1], Y + h * U], r: 13, zona: { x: -XS[1] + 6, y: -26, width: 390, height: 52 }, dicho: ({ h }) => `a ${num(h)} metros, ${miles(1e4 * h)} pascales en las dos`, mueve: (e, x, y) => ({ h: r2(imana(clamp((y - Y) / U, 0, 10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], .2)) }), suelta: ({ h }) => ({ h: Math.round(h * 2) / 2 }), pasa: ({ h }, d) => ({ h: clamp(Math.round(h) - d, 0, 10) }) }] };
  },
  dice: ({ h }) => ({ p: pa(1e4 * +num(h)), h: `A ${num(h)}&nbsp;m` }),
  todos: () => [{ h: 10 }],
  guion: { de: () => 1, pone: h => ({ h: r2(h) }), pasos: [[1, 0, 1100], [10, 4200, 0]] }
};

/* ---------- La presión contra la profundidad: una recta por el origen ---------- */
const RE = { X: 92, Y: 344, u: 28, U: 2.9 };
const recta_ = {
  inicio: { h: 4 }, caja: dos,
  arma: capa => {
    const { X, Y, u, U } = RE, px = h => X + h * u, py = P => Y - P / 1e3 * U, NU = []; for (let h = 0; h <= 10; h += 2) { if (h) linea(capa, px(h), Y, px(h), py(1e5), 'fg-reja'); linea(capa, px(h), Y, px(h), Y + 6, 'fg-eje'); NU.push([h, rotulo(capa, px(h), Y + 26, `${h}`, 'fg-t--num')]); } for (let P = 2e4; P <= 1e5; P += 2e4) { linea(capa, X, py(P), px(10), py(P), 'fg-reja'); rotulo(capa, X - 10, py(P) + 6, miles(P), 'fg-t--num', { 'text-anchor': 'end' }); } linea(capa, X, Y, px(10) + 10, Y, 'fg-eje'); linea(capa, X, Y, X, py(1e5) - 10, 'fg-eje'); rotulo(capa, X, py(1e5) - 22, 'P, en Pa', 'fg-t--eje', { 'text-anchor': 'middle' }); rotulo(capa, px(10) + 8, Y + 52, 'h, en metros', 'fg-t--eje', { 'text-anchor': 'end' });
    linea(capa, X, Y, px(10), py(1e5), 'dp-recta'); const gu = traza(capa, '', 'fg-linea fg-linea--punteada'), tr = traza(capa, '', 'dp-escalon'), t1 = rotulo(capa, 0, 0, '1 m', 'tz-t'), t2 = rotulo(capa, 0, 0, '10,000 Pa', 'fg-t--acento', { 'text-anchor': 'start' }), p = circulo(capa, 0, 0, 8, 'dp-punto dp-punto--manda');
    return { pinta: ({ h }) => { const x = px(h), y = py(1e4 * h); pon(p, { cx: r1(x), cy: r1(y) }); pon(gu, { d: `M${X} ${r1(y)}H${r1(x)}V${Y}` }); const a = Math.max(0, h - 1), xa = px(a), ya = py(1e4 * a); pon(tr, { d: h > .95 ? `M${r1(xa)} ${r1(ya)}H${r1(x)}V${r1(y)}` : null }); ver(t1, h > .95); ver(t2, h > .95); NU.forEach(([v, n]) => ver(n, h < .95 || h > 1.6 || Math.abs(v - h + .5) > 1)); pon(t1, { x: r1((x + xa) / 2), y: r1(ya + 24) }); const izq = h > 6.4; pon(t2, { x: r1(izq ? x - 44 : x + 12), y: r1(izq ? y - 14 : (y + ya) / 2 + 10), 'text-anchor': izq ? 'end' : 'start' }); }, asas: [{ nombre: 'La profundidad', en: ({ h }) => [px(h), py(1e4 * h)], r: 11, dicho: ({ h }) => `a ${num(h)} metros, ${miles(1e4 * h)} pascales`, mueve: (e, x) => ({ h: r2(imana(clamp((x - X) / u, 0, 10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], .2)) }), suelta: ({ h }) => ({ h: Math.round(h * 2) / 2 }), pasa: ({ h }, d) => ({ h: clamp(Math.round(h) + d, 0, 10) }) }] };
  },
  dice: ({ h }) => ({ p: `${num(h)} × 10,000 = ${pa(1e4 * +num(h))}` }),
  todos: () => [{ h: 9.5 }],
  guion: { de: () => 1, pone: h => ({ h: r2(h) }), pasos: [[1, 0, 900], [2, 1100, 900], [4, 1500, 900], [8, 2000, 0]] }
};

/* ---------- La botella con tres agujeros ----------
   Cada chorro sale con v = √(2gh), con h la profundidad del agujero, y dibuja la parábola y = x²/4h. */
const BT = { X: 26, W: 88, Y: 384, U: 9, A: [4, 12, 20], LL: 28 };
const botella = {
  inicio: { n: 28, t: 0 }, caja: dos,
  arma: capa => {
    const { X, W, Y, U, A, LL } = BT, T = Y - LL * U, XR = X + W, forma = `M${X} ${Y}V${T}C${X} ${T - 34} ${X + 28} ${T - 24} ${X + 28} ${T - 54}V${T - 66}H${XR - 28}V${T - 54}C${XR - 28} ${T - 24} ${XR} ${T - 34} ${XR} ${T}V${Y}Z`; linea(capa, 4, Y, 396, Y, 'dp-piso'); const a = agua(capa, X, W); traza(capa, forma, 'dp-vidrio'); const J = A.map(y => ({ y, c: traza(capa, '', 'dp-chorro'), d: Array.from({ length: 14 }, () => circulo(capa, 0, 0, 2.6, 'dp-gota')), h: recta(capa, XR - 3, Y - y * U - 4, 7, 8, 'dp-hoyo'), f: flecha(capa, 'tz-flecha tz-flecha--fina', 12), t: rotulo(capa, XR - 9, Y - y * U + 7, '', 'fg-t--acento', { 'text-anchor': 'end' }) }));
    return {
      pinta: ({ n, t }) => { a(Y - n * U, Y); for (const j of J) { const h = n - j.y, si = h > .25, v = Math.sqrt(.2 * Math.max(0, h)); ver(j.c, si); ver(j.t, si); const y0 = Y - j.y * U, al = 2 * Math.sqrt(Math.max(0, h) * j.y), P = []; for (let i = 0; i <= 24; i++) { const x = al * i / 24; P.push([XR + 4 + x * U, y0 + x * x / (4 * h || 1) * U]); } pon(j.c, { d: si ? camino(...P) : null }); const T = Math.sqrt(.2 * j.y) / 10; j.d.forEach((q, i) => { const s = ((t * .11 + i * .016) % (T * 1.0001)), x = v * 100 * s, y = 500 * s * s, va = si && i * .016 < T; ver(q, va); if (va) pon(q, { cx: r1(XR + 4 + x * U), cy: r1(y0 + y * U) }); }); if (si) j.f(XR + 6, y0 - 14, XR + 6 + v * 34, y0 - 14); else ver(j.f.g, false); escribe(j.t, `${num(v)} m/s`); } },
      corre: (e, seg) => e.n > 4.3 ? { t: (e.t + seg) % 1000 } : null,
      asas: [{ nombre: 'El nivel del agua', en: ({ n }) => [X - 14, Y - n * U], r: 11, zona: { x: -14, y: -24, width: 122, height: 48 }, dicho: ({ n }) => A.map(y => n > y ? `${num(Math.sqrt(.2 * (n - y)))}` : 'nada').join(', ') + ' metros por segundo', mueve: (e, x, y) => ({ n: r1(clamp((Y - y) / U, 1, LL)) }), pasa: ({ n }, d) => ({ n: clamp(n + d * 2, 2, LL) }) }]
    };
  },
  guion: { de: () => 28, pone: n => ({ n: r1(n) }), pasos: [[28, 0, 3600], [16, 3000, 2200], [28, 1800, 0]] }
};

/* ---------- Por qué hay empuje: abajo aprieta más que arriba ----------
   Un cubo de 10 cm: con su cara de arriba a h cm, el agua la empuja con h newtons, y a la de abajo, con h + 10. */
const EM = { X: 146, Y: 40, U: 8.4, K: 2.5 };
const empuje = {
  inicio: { h: 6 }, caja: dos,
  arma: capa => {
    const { X, Y, U, K } = EM, L = 10 * U, B = 400; agua(capa, 22, 248)(Y, B); traza(capa, `M22 ${Y - 20}V${B}H270V${Y - 20}`, 'dp-vidrio'); const c = recta(capa, X - L / 2, 0, L, L, 'dp-aluminio', { rx: 2 }), D = varias(capa, 5, 'tz-flecha tz-flecha--neutra tz-flecha--fina', 10), I = varias(capa, 5), l1 = varias(capa, 4, 'tz-flecha tz-flecha--neutra tz-flecha--fina dp-suave', 8), l2 = varias(capa, 4, 'tz-flecha tz-flecha--neutra tz-flecha--fina dp-suave', 8), ta = rotulo(capa, 0, 0, '', '', { 'text-anchor': 'start' }), tb = rotulo(capa, 0, 0, '', '', { 'text-anchor': 'start' }), E = flecha(capa, 'tz-flecha', 20), te = rotulo(capa, 0, 0, 'E = 10 N', 'fg-t--acento dp-t--grande', { 'text-anchor': 'middle' });
    return {
      pinta: ({ h }) => { const y = Y + h * U, x = i => X - L / 2 + (i + .5) * L / 5, k = v => v * K; pon(c, { y: r1(y) }); D.forEach((f, i) => f(x(i), y - k(h), x(i), y)); I.forEach((f, i) => f(x(i), y + L + k(h + 10), x(i), y + L)); for (let i = 0; i < 4; i++) { const v = h + (i + .5) * 2.5, q = y + (i + .5) * L / 4; l1[i](X - L / 2 - k(v), q, X - L / 2, q); l2[i](X + L / 2 + k(v), q, X + L / 2, q); } escribe(ta, `${num(h)} N`); pon(ta, { x: X + L / 2 + 10, y: r1(Math.max(Y + 22, y - k(h) / 2 - 6)) }); escribe(tb, `${num(h + 10)} N`); pon(tb, { x: X + L / 2 + 10, y: r1(y + L + k(h + 10) / 2 + 14) }); const m = y + L / 2, e = 25 * K; E(334, m + e, 334, m - e); pon(te, { x: 334, y: r1(m + e + 32) }); },
      asas: [{ nombre: 'El cubo', clase: 'dp-asa', en: ({ h }) => [X, Y + h * U + L / 2], r: 18, zona: { x: -44, y: -44, width: 88, height: 88 }, dicho: ({ h }) => `abajo ${num(h + 10)} newtons, arriba ${num(h)}`, mueve: (e, x, y) => ({ h: r1(imana(clamp((y - L / 2 - Y) / U, 2, 20), [5, 10, 15, 20], .3)) }), suelta: ({ h }) => ({ h: Math.round(h) }), pasa: ({ h }, d) => ({ h: clamp(Math.round(h) - d, 2, 20) }) }]
    };
  },
  dice: ({ h }) => ({ e: `${num(h + 10)} − ${num(h)} = 10&nbsp;N` }),
  todos: () => [{ h: 12.5 }],
  guion: { de: () => 2, pone: h => ({ h: r1(h) }), pasos: [[2, 0, 1000], [20, 3600, 900], [10, 1900, 0]] }
};

/* ---------- Flota o se hunde: importa de qué es, no cuánto pesa ----------
   Una bola de radio R: hundida h, su parte sumergida es (3h²R − h³)/4R³. Se mueve con a = g(ρ − ρ_w f)/(ρ + ½ρ_w f): su
   peso, su empuje y la mitad del agua que desaloja, que arrastra consigo. */
const MT = [['corcho', 240, 'dp-corcho'], ['madera', 600, 'dp-madera'], ['hielo', 920, 'dp-hielo'], ['aluminio', 2700, 'dp-aluminio'], ['acero', 7850, 'dp-acero'], ['oro', 19300, 'dp-oro']];
const parte = (y, R, S) => { const h = clamp(y + R - S, 0, 2 * R); return (3 * h * h * R - h ** 3) / (4 * R ** 3); };
const cae = (y, v, ro, R, S, B, seg, g = 900, freno = 2.6) => { const n = 5, k = seg / n; for (let i = 0; i < n; i++) { const f = parte(y, R, S); v += (g * (ro - 1000 * f) / (ro + 500 * f) - (f ? freno : .1) * v) * k; y += v * k; if (y > B - R) { y = B - R; v = v > 60 ? -v * .22 : 0; } } return [y, v]; };
// Dónde se queda: donde su parte sumergida es ρ/ρ_w, o en el fondo. Ya casi quieta, llega ahí justo: los números del reposo son exactos.
const queda = (ro, R, S, B) => { if (ro >= 1000) return B - R; let a = S - R, b = S + R; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (parte(m, R, S) < ro / 1000) a = m; else b = m; } return r2((a + b) / 2); };
const sigue = (e, [y, v], q) => Math.abs(y - q) < .3 && Math.abs(v) < 2 ? (e.y === q && !e.v ? null : { y: q, v: 0 }) : { y: r2(y), v: r2(v) };
const FL = { S: 120, B: 392, X: 138, U: 4.2 };
const bola = {
  inicio: { m: 2, R: 30, y: 60, v: 0, q: false }, caja: dos,
  arma: capa => {
    const { S, B, X } = FL, D8 = Math.SQRT1_2, Y = i => 72 + i * 60; agua(capa, 10, 256)(S, B); traza(capa, `M10 ${S - 30}V${B}H266V${S - 30}`, 'dp-vidrio'); const b = circulo(capa, X, 0, 0, ''), t = rotulo(capa, 0, 0, '', 'dp-t--grande', { 'text-anchor': 'start' }); linea(capa, 296, Y(0), 296, Y(5), 'dp-riel'); MT.forEach(([n], i) => rotulo(capa, 312, Y(i) + 7, n, '', { 'text-anchor': 'start' })); const ya = (Y(2) + Y(3)) / 2; linea(capa, 284, ya, 398, ya, 'dp-agua__linea'); rotulo(capa, 312, ya + 6, 'agua', 'fg-t--tenue', { 'text-anchor': 'start' }).setAttribute('class', 'fg-t fg-t--tenue dp-t--halo');
    return {
      pinta: ({ m, R, y }) => { pon(b, { r: R, cy: r1(y), class: MT[Math.round(m)][2] }); const k = MT[Math.round(m)][1] * 4 / 3 * Math.PI * (R / FL.U) ** 3 / 1e6; escribe(t, `${k < 10 ? num(k, 1) : num(k, 0)} kg`); const cabe = R > 37; pon(t, { x: cabe ? X : r1(X + R + 12), y: r1(clamp(y + 9, 26, B - 14)), 'text-anchor': cabe ? 'middle' : 'start' }); },
      corre: (e, seg) => { const ro = MT[Math.round(e.m)][1]; return sigue(e, cae(e.y, e.v, ro, e.R, S, B, seg), queda(ro, e.R, S, B)); },
      asas: [{ nombre: 'De qué es', en: ({ m }) => [296, Y(m)], r: 11, zona: { x: -26, y: -30, width: 130, height: 60 }, dicho: ({ m }) => MT[Math.round(m)][0], mueve: (e, x, y) => { const m = Math.round(clamp((y - 72) / 60, 0, 5)); return m === e.m ? null : { m }; }, pasa: ({ m }, d) => ({ m: clamp(m - d, 0, 5) }) },
        { nombre: 'De qué tamaño', en: ({ R, y }) => [X - R * D8, y - R * D8], r: 11, dicho: ({ R }) => `${num(R / FL.U)} centímetros de radio`, mueve: (e, x, y) => ({ R: Math.round(clamp((X - x + e.y - y) * D8, 16, 54)) }), pasa: ({ R }, d) => ({ R: clamp(R + d * 4, 16, 54) }) }]
    };
  },
  dice: ({ m }) => ({ q: `${MT[Math.round(m)][0]}: ${MT[Math.round(m)][1] < 1000 ? 'flota' : 'se hunde'}` }),
  todos: () => [{ m: 3 }],
  guion: { de: () => 0, pasos: [[0, 0, 2300], [1, 10, 2600], [2, 1700, 2000], [3, 10, 0]], pone: v => v < .5 ? { m: 2, R: 30 } : v <= 1 ? { m: 4 } : v <= 2 ? { m: 4, R: Math.round(mezcla(30, 17, v - 1)) } : { m: 2, R: Math.round(mezcla(17, 54, v - 2)) } }
};

/* ---------- El balón: flota donde el empuje iguala su peso ----------
   400 g y 11 cm de radio: 4 N de peso. Hundido completo recibiría 56 N. */
const BL = { X: 170, S: 176, B: 402, R: 66, K: 8, ro: 71.7, V: 55.8 };
const balon = {
  inicio: { y: 131.62, v: 0, d: false }, caja: dos,
  arma: capa => {
    const { X, S, B, R, K, ro, V } = BL, a = agua(capa, 8, 324); a(S, B); const g = grupo(capa); circulo(g, 0, 0, R, 'dp-balon'); const pe = 27, P5 = Array.from({ length: 5 }, (_, i) => { const k = (i * 72 - 90) / GR; return [Math.cos(k), Math.sin(k)]; }); traza(g, `${camino(...P5.map(([c, s]) => [pe * c, pe * s]))}Z`, 'dp-balon__gajo'); traza(g, P5.map(([c, s], i) => { const [e, f] = P5[(i + 1) % 5], p = 47, m = R * .93; return `M${r1(pe * c)} ${r1(pe * s)}L${r1(p * c)} ${r1(p * s)}M${r1(p * c)} ${r1(p * s)}L${r1(m * (c * .93 + e * .07) / Math.hypot(c * .93 + e * .07, s * .93 + f * .07) * 1)} ${r1(m * (s * .93 + f * .07) / Math.hypot(c * .93 + e * .07, s * .93 + f * .07))}`; }).join(''), 'dp-balon__costura'); traza(g, P5.map(([c, s]) => { const p = 47, n = [-s, c], q = 17, r = R * .985; const A = [p * c, p * s], b = [p * 1.12 * c + n[0] * q, p * 1.12 * s + n[1] * q], d = [p * 1.12 * c - n[0] * q, p * 1.12 * s - n[1] * q], k = Math.atan2(s, c), e1 = [r * Math.cos(k + .3), r * Math.sin(k + .3)], e2 = [r * Math.cos(k - .3), r * Math.sin(k - .3)]; return `${camino(A, b, e1)}A${r} ${r} 0 0 0 ${r1(e2[0])} ${r1(e2[1])}L${r1(d[0])} ${r1(d[1])}Z`; }).join(''), 'dp-balon__gajo');
    recta(capa, 8, S, 324, B - S, 'dp-agua dp-agua--frente'); linea(capa, 8, S, 332, S, 'dp-agua__linea'); traza(capa, `M8 ${S - 24}V${B}H332V${S - 24}`, 'dp-vidrio'); const W = flecha(capa, 'tz-flecha tz-flecha--neutra', 17), E = flecha(capa, 'tz-flecha', 17), tw = rotulo(capa, 0, 0, '4 N', 'dp-t--grande', { 'text-anchor': 'start' }), te = rotulo(capa, 0, 0, '', 'fg-t--acento dp-t--grande', { 'text-anchor': 'start' }), emp = y => V * parte(y, R, S);
    return {
      pinta: ({ y }) => { lleva(g, X, y); const F = emp(y), b = y + R; W(X + R + 26, y, X + R + 26, y + 4 * K); pon(tw, { x: X + R + 40, y: r1(y + 26) }); E(X, b + F * K + 4, X, b + 4); escribe(te, `${num(F)} N`); pon(te, { x: X + 18, y: r1(b + F * K / 2 + 14) }); },
      corre: (e, seg) => { if (e.d) return null; return sigue(e, cae(e.y, e.v, ro, R, S, B, seg, 760, 2.1), queda(ro, R, S, B)); },
      asas: [{ nombre: 'El balón', clase: 'dp-asa', en: ({ y }) => [X, y], r: 24, zona: { x: -66, y: -66, width: 132, height: 132 }, dicho: ({ y }) => `el empuje es de ${num(emp(y))} newtons`, toma: () => ({ d: true, v: 0 }), suelta: () => ({ d: false }), mueve: (e, x, y) => ({ y: r1(clamp(y, 80, 158)) }), pasa: ({ y }, d) => ({ y: clamp(y - d * 12, 80, 158), v: 0, d: false }) }]
    };
  },
  dice: ({ y }) => { const F = +num(BL.V * parte(y, BL.R, BL.S)); return { e: `E = ${num(F)}&nbsp;N`, q: Math.abs(F - 4) < .15 ? 'se queda' : F > 4 ? 'sube' : 'baja' }; },
  todos: () => [{ y: 158 }, { y: 80 }],
  guion: { de: () => 0, pone: v => v < 1 ? { y: r2(mezcla(131.62, 156, v)), d: true, v: 0 } : { d: false }, pasos: [[0, 0, 1500], [.999, 1500, 900], [1, 10, 0]] }
};

/* ---------- Un metro cuadrado, con su pedacito ---------- */
const cuadro = {
  inicio: { w: 8, h: 5 }, caja: dos,
  arma: capa => {
    const X = 26, Y = 26, U = 3.48; recta(capa, X, Y, 100 * U, 100 * U, 'dp-metro2'); const D = []; for (let k = 10; k < 100; k += 10) D.push(`M${r1(X + k * U)} ${Y}V${r1(Y + 100 * U)}M${X} ${r1(Y + k * U)}H${r1(X + 100 * U)}`); traza(capa, D.join(''), 'dp-metro2__reja'); const p = recta(capa, X, 0, 0, 0, 'dp-pedazo'), t = rotulo(capa, 0, 0, '', 'fg-t--acento dp-t--grande', { 'text-anchor': 'start' }), t2 = rotulo(capa, 0, 0, '', 'fg-t--acento', { 'text-anchor': 'start' }); rotulo(capa, X + 50 * U, Y + 100 * U + 28, '100 cm = 1 m', 'tz-t');
    const B = Y + 100 * U; return { pinta: ({ w, h }) => { pon(p, { y: r1(B - h * U), width: r1(w * U), height: r1(h * U) }); const lado = w < 56, dentro = !lado && h > 21, x = lado ? X + w * U + 34 : X + 22, y = lado || dentro ? clamp(B - h * U / 2, Y + 30, B - 34) : B - h * U - 41; [t, t2].forEach(q => q.classList.toggle('dp-t--dentro', dentro)); escribe(t, `${miles(w * h)} cm²`); escribe(t2, `= ${num(w * h / 1e4, 4)} m²`); pon(t, { x: r1(x), y: r1(y) }); pon(t2, { x: r1(x), y: r1(y + 27) }); }, asas: [{ nombre: 'El pedazo', en: ({ w, h }) => [X + w * U + 11, B - h * U - 11], r: 10, dicho: ({ w, h }) => `${miles(w * h)} centímetros cuadrados son ${num(w * h / 1e4, 4)} metros cuadrados`, mueve: (e, x, y) => ({ w: Math.round(imana(clamp((x - 11 - X) / U, 1, 100), [10, 20, 50, 100], 1.5)), h: Math.round(imana(clamp((B - 11 - y) / U, 1, 100), [10, 20, 50, 100], 1.5)) }), pasa: (e, d, k) => /Left|Right/.test(k) ? { w: clamp(e.w + d, 1, 100) } : { h: clamp(e.h + d, 1, 100) } }] };
  }
};

/* ---------- Un centímetro cúbico y un metro cúbico de acero, a la misma escala ----------
   El cm³ mide la centésima parte: 2.2 del dibujo. La lupa lo agranda 24 veces. */
const acero = {
  inicio: {}, caja: dos,
  arma: capa => {
    const cubo_ = (p, x, y, L, a = '') => { const P = [L * .36, -L * .27]; traza(p, `M${x} ${y}V${r1(y - L)}H${r1(x + L)}V${y}Z`, `dp-acero ${a}`); traza(p, `M${x} ${r1(y - L)}L${r1(x + P[0])} ${r1(y - L + P[1])}H${r1(x + L + P[0])}L${r1(x + L)} ${r1(y - L)}Z`, 'dp-acero dp-acero--arriba'); traza(p, `M${r1(x + L)} ${y}V${r1(y - L)}L${r1(x + L + P[0])} ${r1(y - L + P[1])}V${r1(y + P[1])}Z`, 'dp-acero dp-acero--lado'); };
    linea(capa, 4, 398, 396, 398, 'dp-piso'); cubo_(capa, 96, 397, 218); recta(capa, 62, 394.8, 2.2, 2.2, 'dp-litro'); traza(capa, 'M61 392L34 300M66 393L112 262', 'fg-linea fg-linea--punteada'); circulo(capa, 70, 244, 62, 'dp-lupa'); cubo_(capa, 40, 272, 46);
    rotulo(capa, 70, 166, '1 cm³', ''); rotulo(capa, 70, 138, '7.85 g', 'fg-t--acento dp-t--grande'); rotulo(capa, 232, 306, '1 m³', 'dp-t--sobre'); rotulo(capa, 232, 278, '7,850 kg', 'dp-t--sobre dp-t--grande');
    return { pinta() {} };
  }
};

arranca({ acero, buzo, imagen, botellas, clavija, peso, tanque, cubo, barras, metro, ladrillo, aire, prensa, capas, vasos, recta: recta_, botella, empuje, bola, balon, cuadro });
