/* piezas-energia-mecanica.js — lo que se mueve en «Energía mecánica» (Física, semana 13). El motor es
   assets/js/piezas.js.

   Una sola idea manda: la energía mecánica es una columna que no cambia de alto y se reparte. Abajo, la potencial,
   en el color del nivel; encima, la cinética, en el mismo color, claro; el calor, cuando hay fricción, en gris. Donde se
   puede, la columna está a la misma escala que la regla: el nivel de E_p queda justo a la altura del cuerpo.

   Siempre g = 10 m/s². Nada va a ojo: la caída es h = h₀ − 5t²; el columpio es un péndulo de verdad, θ'' = −(g/L) sen θ
   (Runge-Kutta de orden 4), con un frenado −cθ' cuando hay fricción; el carrito va a √(2g(h₀ − h)) sobre su pista; la
   caja aplasta la lata lo que dice F·d = mgh. Lo que se mueve solo va en cámara lenta pareja.
     lata      la energía es capacidad de hacer un trabajo;   maceta    2 kg, de 5 m al suelo: 100 J;
     columpio  25 kg, hasta 0.8 m: 200 J (y con fricción);    caja      3 kg: 30 J por cada metro;
     polea     el trabajo de jalar se queda guardado;         cuadrado  la rapidez al cuadrado, en cuadritos;
     pista     un carrito entre dos puntos;                   caen      dos masas caen igual;
     lanza     0.2 kg hacia arriba, con 10 J;                 rampa     la altura, no el largo;
     signo     hacia arriba o hacia abajo, E_c positiva;      pesa      20 N son 2 kg;
     ciclista, resbala   los dos ejemplos. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { columpia, dinamometro, pedalea, rama, resbaladilla } from './titeres.js?v=20261224-celular';

const G = 10, GR = 180 / Math.PI, r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const linea = (p, x1, y1, x2, y2, c) => crea('line', { x1, y1, x2, y2, class: c }, p);
const traza = (p, d, c, a = {}) => crea('path', { d, class: c, ...a }, p);
const recta = (p, x, y, width, height, c, a = {}) => crea('rect', { x, y, width, height, class: c, ...a }, p);
const ver = (n, si) => pon(n, { display: si ? null : 'none' });
const fr = (a, b) => `<span class="fr"><span class="fr__n">${a}</span><span class="fr__d">${b}</span></span>`;
const E = s => `E<sub>${s}</sub>`;

function flecha(p, c = '') {
  const l = crea('line', { class: 'en-flecha ' + c }, p), t = crea('path', { d: 'M0 0L-14 -8L-14 8Z', class: 'en-flecha__punta ' + c }, p);
  return (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), si = L > 5; ver(l, L > 14); ver(t, si); if (!si) return; const ux = (x2 - x1) / L, uy = (y2 - y1) / L; pon(l, { x1, y1, x2: r1(x2 - ux * 11), y2: r1(y2 - uy * 11) }); pon(t, { transform: `translate(${r1(x2)} ${r1(y2)}) rotate(${r1(Math.atan2(uy, ux) * GR)})` }); };
}
// La velocidad de lo que sube o cae: su flecha va junto al cuerpo, a su altura, y no se mete en el piso. v > 0, hacia abajo.
const junto = (fl, x, cy, v, piso, k = 8) => { const L = Math.abs(v) * k, a = Math.min(cy + L / 2, piso - 3), b = a - L; fl(x, v > 0 ? b : a, x, v > 0 ? a : b); };
// La altura del cuerpo, llevada hasta la columna: se interrumpe donde la regla (en xr) ya tiene su letrero.
function nivel(p, xr, base, U) {
  const l = traza(p, '', 'en-guia');
  return (x1, x2, h) => { const y = r1(base - h * U), n = Math.round(h), choca = n > 0 && Math.abs(h - n) * U < 11; pon(l, { d: choca ? `M${x1} ${y}H${xr + 9}M${xr + 50} ${y}H${x2}` : `M${x1} ${y}H${x2}` }); };
}
// Una medida de pie: su raya con topes y su letrero al lado.
function altura(p, lado = 1) {
  const l = traza(p, '', 'en-cota'), t = rotulo(p, 0, 0, '', 'en-t', { 'text-anchor': lado > 0 ? 'start' : 'end' });
  return (x, y1, y2, s) => { const si = Math.abs(y1 - y2) > 1; pon(l, { d: si ? `M${x - 6} ${y1}h12M${x} ${y1}V${y2}M${x - 6} ${y2}h12` : null }); escribe(t, s); pon(t, { x: x + lado * 12, y: (y1 + y2) / 2 + 7 }); };
}
/* La columna: x, base y ancho en unidades del dibujo; alto, lo que mide el total «max». Los letreros van a la derecha,
   cada uno junto a su parte, sin encimarse. */
function columna(capa, { x, base, w = 52, alto, max, dec = 0, calor = false, em = true, letra = '', nombres = {}, tramo = 31, sinNum = false, llave = false, orilla = false }) {
  const g = crea('g', {}, capa), P = recta(g, x, base, w, 0, 'en-p'), C = recta(g, x, base, w, 0, 'en-c'), Q = calor && recta(g, x, base, w, 0, 'en-q'), M = recta(g, x, base, w, 0, 'en-marco');
  linea(g, x - 12, base, x + w + 12, base, 'en-piso');
  const n = { p: 'E_p', c: 'E_c', q: 'calor', m: 'E_m', ...nombres }, rot = () => rotulo(g, x + w + 14, 0, '', 'en-t en-t--valor ' + letra, { 'text-anchor': 'start' });
  const tp = n.p && rot(), tc = n.c && rot(), tq = calor && rot(), tm = em && rotulo(g, llave ? x - 26 : orilla ? x + w : x + w / 2, 0, '', 'en-t en-t--valor ' + letra, llave || orilla ? { 'text-anchor': 'end' } : {}), ll = llave && traza(g, '', 'en-cota');
  // np y nc: la potencial y la cinética con las que se escribe la cuenta, si van redondeadas
  return ({ p, c = 0, q = 0, np = p, nc }) => {
    const k = alto / max, hp = Math.max(0, p * k), hc = Math.max(0, c * k), hq = Math.max(0, q * k), f = 10 ** dec, S = Math.round((nc != null ? np + nc : p + c - (c ? 0 : p - np)) * f) / f, a = Math.min(Math.round(np * f) / f, S), b = r2(S - a), di = (s, v) => sinNum ? s : `${s} = ${num(v, dec)} J`;
    pon(P, { y: r1(base - hp), height: r1(hp) }); pon(C, { y: r1(base - hp - hc), height: r1(hc) }); if (Q) pon(Q, { y: r1(base - hp - hc - hq), height: r1(hq) }); pon(M, { y: r1(base - hp - hc - hq), height: r1(hp + hc + hq) });
    // de abajo hacia arriba: E_p, E_c y el calor; si uno empuja al de arriba, se recorre
    const L = [[tp, base - hp / 2, di(n.p, a)], [tc, base - hp - hc / 2, di(n.c, b)], [tq, base - hp - hc - hq / 2, di(n.q, q)]].filter(z => z[0]);
    let y = base - 22; const ys = L.map(z => { y = Math.min(y, z[1]); const v = y; y -= tramo; return v; });
    const pasa = Math.max(0, (base - alto + 4) - ys[ys.length - 1]); 
    if (pasa) for (let i = ys.length - 1, lim = base - alto + 4; i >= 0; i--, lim += tramo) ys[i] = Math.max(ys[i], lim);
    L.forEach((z, i) => { escribe(z[0], z[2]); pon(z[0], { y: r1(ys[i] + 8) }); });
    if (tm) { escribe(tm, di(n.m, S)); pon(tm, { y: llave ? r1(Math.min(base - (hp + hc) / 2 + 9, base - 8)) : r1(base - hp - hc - hq - 14) }); }
    if (ll) pon(ll, { d: hp + hc > 3 ? `M${x - 8} ${base}h-9V${r1(base - hp - hc)}h9` : null });
  };
}
// La regla de pie, de 0 a n metros.
function regla(p, x, base, U, n, cada = 1) {
  linea(p, x, base, x, base - n * U, 'en-regla');
  for (let i = 0; i <= n; i += cada) { linea(p, x, base - i * U, x + 8, base - i * U, 'en-regla'); if (i) rotulo(p, x + 14, base - i * U + 6, `${i} m`, 'en-t en-t--regla', { 'text-anchor': 'start' }); }
}

/* ---------- La lata: la caja, arriba, puede hacer un trabajo ----------
   5 kg que caen sobre una lata de 12 cm; la lata resiste con 250 N mientras se aplasta: mg(h + d) = F·d, d = h/4. */
const LA = { U: 560, M: 5, F: 250, LATA: .12, MAX: .4, LENTO: .16 };
const lataE = h => LA.M * G * h * 1.25;
function dibujaLata(p) {
  const c = traza(p, '', 'en-lata'), b = traza(p, '', 'en-lata__raya'), t = crea('ellipse', { cx: 0, rx: 27, ry: 6.5, class: 'en-lata__tapa' }, p);
  return d => {
    const H = (LA.LATA - d) * LA.U, k = d / .1, D = [], n = 3;
    for (const s of [1, -1]) { const L = []; for (let i = 0; i <= 2 * n; i++) { const y = -H * i / (2 * n), a = i % 2 ? 9 * k : 0; L.push([s * (27 + a), y]); } D.push(s > 0 ? L : L.reverse()); }
    pon(c, { d: camino(...D[0], ...D[1]) + 'Z' }); pon(t, { cy: r1(-H) });
    pon(b, { d: [1, 3, 5].map(i => `M${r1(-(27 + 9 * k))} ${r1(-H * i / 6)}Q0 ${r1(-H * i / 6 + 7)} ${r1(27 + 9 * k)} ${r1(-H * i / 6)}`).join('') });
  };
}
const lata = {
  inicio: { h: .32, v: 0, d: 0, cae: false, vieja: 0, esp: 1.1 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const B = 386, X = 158, CB = [116, 88]; linea(capa, 4, B, 396, B, 'en-piso');
    const g0 = crea('g', { transform: `translate(42 ${B})` }, capa), vieja = dibujaLata(g0), g1 = crea('g', { transform: `translate(${X} ${B})` }, capa), nueva = dibujaLata(g1);
    const g = crea('g', {}, capa); recta(g, -CB[0] / 2, -CB[1], CB[0], CB[1], 'en-caja', { rx: 3 }); traza(g, `M${-CB[0] / 2} ${-CB[1] * .72}H${CB[0] / 2}M-14 ${-CB[1]}V${-CB[1] * .72}M14 ${-CB[1]}V${-CB[1] * .72}`, 'en-caja__raya'); rotulo(g, 0, -20, '5 kg', 'en-t en-t--caja');
    const col = columna(capa, { x: 268, base: B, w: 46, alto: 270, max: 25, calor: true, em: false, nombres: { p: '', c: 'E', q: 'T' } }), Y = e => B - (LA.LATA - e.d + e.h) * LA.U;
    return {
      pinta: e => { pon(g, { transform: `translate(${X} ${r1(Y(e))})` }); nueva(e.d); ver(g0, e.vieja > 0); if (e.vieja) vieja(e.vieja); const T = LA.F * e.d, tot = e.tot || lataE(e.h); col({ p: 0, c: Math.max(0, tot - T), q: T }); },
      corre: (e, seg) => {
        if (e.esp > 0) return { esp: e.esp - seg, tot: lataE(e.h), cae: e.esp - seg <= 0 };
        if (!e.cae) return null;
        let { h, v, d } = e; const n = 8, dt = seg * LA.LENTO * 1.6 / n;
        for (let i = 0; i < n; i++) { if (h > 0) { v += G * dt; h -= v * dt; if (h < 0) { d = -h; h = 0; } } else { v -= (LA.F / LA.M - G) * dt; if (v <= 0) return { h: 0, v: 0, d: e.tot / LA.F, cae: false }; d += v * dt; } }
        return { h, v, d };
      },
      asas: [{ nombre: 'La caja', en: e => [X, Y(e) - CB[1] / 2 - 14], r: 11, zona: { x: -60, y: -36, width: 120, height: 92 }, dicho: e => `E = ${num(e.tot || lataE(e.h), 0)} joules`,
        toma: e => ({ cae: false, v: 0, esp: 0, d: 0, vieja: e.d || e.vieja, h: e.d ? 0 : e.h, tot: 0 }), mueve: (e, x, y) => ({ h: clamp((B - y - CB[1] / 2 - 14) / LA.U - LA.LATA, 0, LA.MAX), tot: 0 }), suelta: e => e.h > .01 ? { cae: true, tot: lataE(e.h) } : { tot: lataE(e.h) }, pasa: (e, s) => ({ cae: false, d: 0, tot: 0, h: clamp(e.h + s * .04, 0, LA.MAX) }) }]
    };
  }
};

/* ---------- La maceta: 2 kg, de 5 m al suelo ---------- */
const TERRA = { ABAJO: 17, ARRIBA: 24, ALTO: 36, BORDE: 7 };
function dibujaMaceta(p, k = 1) {
  const g = crea('g', { transform: `scale(${k})` }, p), { ABAJO: a, ARRIBA: b, ALTO: h, BORDE: o } = TERRA;
  traza(g, `M${-b + 2} ${-h}L0 ${-h - 46}L${b - 2} ${-h}`, 'en-cordel'); crea('circle', { cx: 0, cy: -h - 50, r: 4.5, class: 'en-cordel' }, g);
  for (const [x, r, l] of [[-9, -34, 25], [9, 34, 25], [-4, -14, 30], [5, 15, 29], [0, 0, 32]]) traza(g, `M0 0C-7 ${-l * .35} -6 ${-l * .75} 0 ${-l}C6 ${-l * .75} 7 ${-l * .35} 0 0Z`, 'en-hoja', { transform: `translate(${x} ${-h + 2}) rotate(${r})` });
  traza(g, `M${-a} 0H${a}L${b - 2} ${-h + o}H${-b + 2}Z`, 'en-barro'); recta(g, -b, -h, 2 * b, o, 'en-barro en-barro--borde', { rx: 1.5 });
  return g;
}
const MC = { U: 60, B: 400, X: 100 };   // a 5 m, su aro queda justo en el gancho de la losa
const maceta = {
  inicio: { h: 5 },
  caja: () => [0, 0, 400, 422],
  arma: capa => {
    const { U, B, X } = MC, Y = h => B - h * U; recta(capa, 0, 0, 34, B, 'en-muro'); linea(capa, 34, 0, 34, B, 'en-piso'); recta(capa, 0, 0, 150, 7, 'en-muro en-muro--losa'); linea(capa, 0, B, 396, B, 'en-piso');
    traza(capa, `M${X} 7v3`, 'en-cordel');
    const som = [0, .2, .4, .6, .8].map(t => { const g = crea('g', { transform: `translate(${X} ${r1(Y(5 - 5 * t * t))})` }, capa); traza(g, `M${-TERRA.ABAJO} 0H${TERRA.ABAJO}L${TERRA.ARRIBA} ${-TERRA.ALTO}H${-TERRA.ARRIBA}Z`, 'en-sombra'); return [5 - 5 * t * t, g]; });
    regla(capa, 152, B, U, 5); const gu = nivel(capa, 152, B, U), fl = flecha(capa), g = crea('g', {}, capa); dibujaMaceta(g);
    const col = columna(capa, { x: 232, base: B, w: 50, alto: 5 * U, max: 100 });
    return {
      pinta: ({ h }) => { const y = Y(h), v2 = 20 * (5 - h), v = Math.sqrt(v2); pon(g, { transform: `translate(${X} ${r1(y)})` }); som.forEach(([hs, n]) => ver(n, h < hs - .25)); gu(X + 26, 232, h); junto(fl, 54, y - 18, v, B); col({ p: 20 * h, c: v2, np: 20 * r1(h) }); },
      asas: [{ nombre: 'La maceta', en: e => [X, Y(e.h) - 18], r: 11, zona: { x: -34, y: -78, width: 68, height: 104 }, dicho: e => `a ${num(e.h)} metros, a ${num(Math.sqrt(20 * (5 - e.h)))} metros por segundo`, mueve: (e, x, y) => ({ h: imana(clamp((B - y - 18) / U, 0, 5), [0, 1, 1.8, 2, 3, 3.2, 4, 5], .09) }), suelta: e => ({ h: r1(e.h) }), pasa: (e, s) => ({ h: clamp(r1(e.h + s * .1), 0, 5) }) }]
    };
  },
  dice: ({ h }) => { const n = r1(h), v2 = Math.round(20 * (5 - n)); return { ep: `${E('p')} = 2 × 10 × ${num(n)} = ${Math.round(20 * n)} J`, ec: `${E('c')} = ${fr(`2 × ${v2}`, '2')} = ${v2} J`, em: `${E('m')} = ${Math.round(20 * n)} + ${v2} = 100 J`, v: `v = ${num(Math.sqrt(v2))} m/s`, h: `h = ${num(n)} m` }; },
  todos: () => [5, 3.1, 0].map(h => ({ h })),
  guion: { de: () => 0, pone: t => ({ h: Math.max(0, 5 - 5 * t * t) }), lineal: true, pasos: [[0, 0, 1500], [1, 5000, 0]] }
};

/* ---------- El columpio ----------
   Cadenas de 2.5 m; 25 kg entre los dos; h se mide desde el punto más bajo del asiento. */
const CO = { L: 2.5, M: 25, LENTO: .5, C: .55 };
const altoDe = th => CO.L * (1 - Math.cos(th)), angulo = h => Math.acos(1 - h / CO.L);
function pendulo(th, om, dt, c) {
  const f = (a, w) => -(G / CO.L) * Math.sin(a) - c * w, h = dt;
  const a1 = om, w1 = f(th, om), a2 = om + h / 2 * w1, w2 = f(th + h / 2 * a1, om + h / 2 * w1), a3 = om + h / 2 * w2, w3 = f(th + h / 2 * a2, om + h / 2 * w2), a4 = om + h * w3, w4 = f(th + h * a3, om + h * w3);
  return [th + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4), om + h / 6 * (w1 + 2 * w2 + 2 * w3 + w4)];
}
const CJ = {
  tele: { U: 102, X: 268, Y: 186, piso: 492, caja: [0, 0, 1000, 562.5], col: { x: 752, base: 492, w: 66, alto: 320, letra: 'en-t--grande', tramo: 40 }, xh: 514, v: [752, 96], ramaX: 0 },
  lee: { U: 102, X: 268, Y: 186, piso: 492, caja: [30, 136, 960, 366], col: { x: 752, base: 492, w: 66, alto: 300, letra: 'en-t--grande', tramo: 40 }, xh: 514, v: null, ramaX: 30 },
  cel: { U: 76, X: 158, Y: 44, piso: 298, caja: [0, 0, 560, 312], col: { x: 382, base: 298, w: 42, alto: 226, tramo: 34 }, xh: 0, v: null, ramaX: 0 }
};
function columpio(conFriccion) {
  const D = conFriccion ? CO.C : 0;
  return {
    inicio: { th: -angulo(.8), om: 0, E: 200, va: false, esp: 1.4 },
    caja: (m, e) => e.lado ? [0, 0, 400, 412] : CJ[m].caja,
    arma: (capa, e0, m) => {
      const o = e0.lado ? { U: 64, X: 143, Y: 172, piso: 392, xh: 0, ramaX: 0 } : CJ[m], { U, X, Y, piso, xh } = o, L = CO.L * U, cel = m === 'cel' || e0.lado, bajo = Y + L;
      linea(capa, o.ramaX, piso, m === 'cel' && !e0.lado ? 330 : e0.lado ? 270 : 590, piso, 'en-piso');
      rama(capa, o.ramaX - (m === 'lee' && !e0.lado ? 0 : 46 * U / 102), X, Y, U);
      const arco = traza(capa, '', 'en-guia'), XH = xh || X + 1.95 * U, g0 = linea(capa, X - 14, bajo, XH + 8, bajo, 'en-guia'), g1 = crea('line', { class: 'en-guia' }, capa), al = xh && altura(capa, 1); void g0;
      const g = crea('g', {}, capa), n = columpia(g, U, L), fl = flecha(capa), tv = o.v && rotulo(capa, o.v[0], o.v[1], '', 'en-t en-t--valor en-t--grande', { 'text-anchor': 'start' });
      const col = !e0.lado ? columna(capa, { ...o.col, max: 200, calor: conFriccion, orilla: true, llave: conFriccion && m !== 'cel', em: !(conFriccion && m === 'cel') }) : columna(capa, { x: 298, base: 392, w: 38, alto: 262, max: 200, calor: true, em: false, sinNum: true });
      return {
        pinta: s => {
          const h = altoDe(s.th), v = CO.L * Math.abs(s.om), top = altoDe(angulo(s.E / (CO.M * G))), p = CO.M * G * h, c = CO.M * v * v / 2, ax = X + L * Math.sin(s.th), ay = Y + L * Math.cos(s.th);
          pon(g, { transform: `translate(${r1(ax)} ${r1(ay)}) rotate(${r1(-s.th * GR)})` }); n.piernas(clamp(-s.om * 16, -26, 30));
          const a = angulo(Math.max(.0001, conFriccion ? .8 : top)); pon(arco, { d: `M${r1(X - L * Math.sin(a))} ${r1(Y + L * Math.cos(a))}A${L} ${L} 0 0 0 ${r1(X + L * Math.sin(a))} ${r1(Y + L * Math.cos(a))}` });
          pon(g1, { x1: r1(ax), y1: r1(ay), x2: XH + 8, y2: r1(ay) }); ver(g1, h > .02); if (al) al(xh, bajo, r1(ay), h > .02 ? `${num(h, 2)} m` : 'h = 0');
          // la rapidez, a lo largo del arco: sale delante o detrás del niño, para no taparlo
          const d = Math.sign(s.om), f0 = d * (d > 0 ? .34 : .31) * U, f1 = f0 + d * v * 24 * (U / 112), ca = Math.cos(s.th), sa = Math.sin(s.th); fl(ax + f0 * ca, ay - f0 * sa, ax + f1 * ca, ay - f1 * sa); if (tv) escribe(tv, `v = ${num(v)} m/s`);
          col({ p, c, q: conFriccion ? Math.max(0, s.E - p - c) : 0, np: CO.M * G * r2(h) });
        },
        corre: (s, seg) => {
          if (s.esp > 0) return { esp: s.esp - seg, va: s.esp - seg <= 0 };
          if (!s.va) return null;
          let { th, om } = s; const n1 = 10, dt = seg * CO.LENTO / n1; for (let i = 0; i < n1; i++) [th, om] = pendulo(th, om, dt, D);
          // sin fricción, la suma no cambia: se corrige lo que se pierde al redondear
          if (!D) { const k = 2 * (s.E / CO.M - G * altoDe(th)); if (k > 1e-6 && Math.abs(om) > .02) om = Math.sign(om) * Math.sqrt(k) / CO.L; } else if (altoDe(th) + (CO.L * om) ** 2 / 20 < .0012) return { th: 0, om: 0, va: false };
          return { th, om };
        },
        asas: [{ nombre: 'El columpio', en: s => [X + (L - .95 * U) * Math.sin(s.th), Y + (L - .95 * U) * Math.cos(s.th)], r: 11, zona: { x: -.95 * U, y: -.3 * U, width: 1.9 * U, height: 1.55 * U }, dicho: s => `a ${num(altoDe(s.th), 2)} metros`,
          toma: () => ({ va: false, om: 0, esp: 0 }), mueve: (s, x, y) => { const a = Math.atan2(x - X, Math.max(y - Y, 1)), h = imana(clamp(altoDe(a), 0, .85), [0, .2, .45, .8], .03), th = Math.sign(a || 1) * angulo(h); return { th, om: 0, E: CO.M * G * h }; }, suelta: () => ({ va: true }), pasa: (s, q) => { const h = clamp(altoDe(s.th) + q * .05, 0, .85); return { th: -angulo(h), om: 0, E: CO.M * G * h, va: false }; } }]
      };
    },
    dice: s => { const h = altoDe(s.th), c = s.E - CO.M * G * h; return { estado: conFriccion ? (s.va || s.esp > 0 || Math.abs(s.th) > .01 ? 'Con fricción, E<sub>m</sub> baja: se vuelve calor.' : 'Se detuvo: toda se volvió calor.') : s.E < 1 ? 'Abajo y quieto: no hay energía que repartir.' : c < s.E * .04 ? 'En los extremos, v = 0: toda es potencial.' : c > s.E * .96 ? 'Abajo, toda es cinética.' : s.th * s.om < 0 ? 'Al bajar, la potencial se vuelve cinética.' : 'Al subir, la cinética se vuelve potencial.' }; }
  };
}

/* ---------- La caja que se sube: 3 kg, 30 J por cada metro ---------- */
function cajita(p, w = 60, h = 46, s = '3 kg') { const g = crea('g', {}, p); recta(g, -w / 2, -h, w, h, 'en-caja', { rx: 3 }); traza(g, `M${-w / 2} ${-h * .7}H${w / 2}`, 'en-caja__raya'); rotulo(g, 0, -h * .2, s, 'en-t en-t--caja'); return g; }
const caja = {
  inicio: { h: 4 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const U = 54, B = 390, X = 74, Y = h => B - h * U; linea(capa, 0, B, 396, B, 'en-piso'); regla(capa, 138, B, U, 6); const gu = nivel(capa, 138, B, U), re = crea('rect', { x: X - 44, width: 88, height: 6, class: 'en-repisa', rx: 2 }, capa), g = crea('g', {}, capa); cajita(g);
    const col = columna(capa, { x: 222, base: B, w: 54, alto: 6 * U, max: 180, em: false, nombres: { c: '' } });
    return {
      pinta: ({ h }) => { const y = Y(h); pon(g, { transform: `translate(${X} ${r1(y)})` }); pon(re, { y: r1(y) }); ver(re, h > .05); gu(X + 44, 222, h); col({ p: 30 * h, np: 30 * r1(h) }); },
      asas: [{ nombre: 'La caja', en: e => [X, Y(e.h) - 60], r: 11, zona: { x: -40, y: -16, width: 80, height: 84 }, dicho: e => `a ${num(e.h)} metros, ${num(30 * e.h, 0)} joules`, mueve: (e, x, y) => ({ h: imana(clamp((B - y - 60) / U, 0, 6), [0, 1, 2, 3, 4, 5, 6], .1) }), suelta: e => ({ h: r1(e.h) }), pasa: (e, s) => ({ h: clamp(r1(e.h + s * .5), 0, 6) }) }]
    };
  },
  dice: ({ h }) => ({ cuenta: `${E('p')} = 3 × 10 × ${num(r1(h))} = ${num(30 * r1(h), 0)} J` }),
  todos: () => [6, 3.5].map(h => ({ h })),
  guion: { de: e => e.h, pone: h => ({ h }), pasos: [[0, 0, 900], [2, 1600, 900], [4, 1600, 0]] }
};

/* ---------- La polea: lo que jalas de cuerda es lo que sube la caja; el trabajo se queda guardado ---------- */
const polea = {
  inicio: { h: 2 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const U = 58, B = 390, X = 66, R = 26, YP = 40, X2 = X + 2 * R, Y = h => B - h * U; linea(capa, 0, B, 396, B, 'en-piso'); recta(capa, 20, 0, 150, 8, 'en-muro en-muro--losa'); linea(capa, X + R, 8, X + R, YP, 'en-soporte');
    const cu = traza(capa, '', 'en-cuerda'); crea('circle', { cx: X + R, cy: YP, r: R, class: 'en-polea' }, capa); const rad = crea('g', {}, capa); for (const a of [0, 60, 120]) linea(rad, -R + 6, 0, R - 6, 0, 'en-polea__rayo').setAttribute('transform', `rotate(${a})`); crea('circle', { cx: X + R, cy: YP, r: 4.5, class: 'en-perno' }, capa);
    const g = crea('g', {}, capa); cajita(g, 58, 46); const fl = flecha(capa), col = columna(capa, { x: 222, base: B, w: 54, alto: 5 * U, max: 150, em: false, nombres: { c: '' } }), tt = rotulo(capa, 0, 0, '30 N', 'en-t', { 'text-anchor': 'start' }), gu = crea('line', { class: 'en-guia' }, capa);
    return {
      pinta: ({ h }) => { const y = Y(h), y2 = YP + 60 + h * U * .82; pon(g, { transform: `translate(${X} ${r1(y)})` }); pon(cu, { d: `M${X} ${r1(y - 46)}V${YP}A${R} ${R} 0 0 1 ${X2} ${YP}V${r1(YP + 60 + h * U)}` }); pon(rad, { transform: `translate(${X + R} ${YP}) rotate(${r1(h * U / R * GR)})` }); void y2; const ym = YP + 60 + h * U; fl(X2 + 22, ym - 26, X2 + 22, ym + 26); pon(tt, { x: X2 + 34, y: r1(ym + 7) }); pon(gu, { x1: X + 32, x2: 222, y1: r1(y), y2: r1(y) }); ver(gu, false); col({ p: 30 * h, np: 30 * r1(h) }); },
      asas: [{ nombre: 'La cuerda', en: e => [X2, YP + 60 + e.h * U], r: 11, dicho: e => `la caja, a ${num(e.h)} metros`, mueve: (e, x, y) => ({ h: imana(clamp((y - YP - 60) / U, 0, 4.6), [0, 1, 2, 3, 4], .1) }), suelta: e => ({ h: r1(e.h) }), pasa: (e, s, k) => ({ h: clamp(r1(e.h + (k === 'ArrowDown' || k === 'ArrowRight' ? .5 : -.5)), 0, 4.6) }) }]
    };
  },
  dice: ({ h }) => { const n = r1(h), v = num(30 * n, 0); return { t: `T = 30 × ${num(n)} = ${v} J`, ep: `${E('p')} = 3 × 10 × ${num(n)} = ${v} J` }; },
  todos: () => [4.6, 3.5].map(h => ({ h })),
  guion: { de: e => e.h, pone: h => ({ h }), pasos: [[0, 0, 900], [2, 2400, 900], [4, 2200, 0]] }
};

/* ---------- La rapidez al cuadrado ----------
   La flecha mide v; el cuadro que se levanta sobre ella tiene v² cuadritos. «antes» deja marcado otro cuadro. */
const cuadrado = {
  inicio: { v: 4, m: .5, antes: 0 },
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0) => {
    const T = e0.tope || 8, K = Math.min(330 / T, 42), X = 54, B = 366, fo = crea('g', {}, capa), an = e0.antes ? recta(capa, X, B - e0.antes * K, e0.antes * K, e0.antes * K, 'en-c en-c--antes') : null, re = traza(capa, '', 'en-reja'), ma = crea('rect', { x: X, class: 'en-marco en-marco--acento' }, capa);
    const cu = recta(fo, X, B, 0, 0, 'en-c'), fl = flecha(capa), tl = rotulo(capa, 0, 0, '', 'en-t en-t--valor'), tv = rotulo(capa, 0, 0, '', 'en-t en-t--acento en-t--grande'); crea('circle', { cx: X - 26, cy: B + 18, r: 15, class: 'en-pelota' }, capa); void an;
    return {
      pinta: ({ v }) => { const a = v * K, D = []; for (let i = 1; i < v - 1e-6; i++) D.push(`M${r1(X + i * K)} ${B}V${r1(B - a)}M${X} ${r1(B - i * K)}H${r1(X + a)}`); pon(cu, { y: r1(B - a), width: r1(a), height: r1(a) }); pon(ma, { y: r1(B - a), width: r1(a), height: r1(a) }); pon(re, { d: D.join('') || null }); fl(X - 6, B + 18, X + a, B + 18); const n = Math.round(v); escribe(tl, `v = ${n} m/s`); pon(tl, { x: r1(X + a / 2 - 4), y: B + 44 }); escribe(tv, `v^2 = ${n * n}`); pon(tv, { x: r1(X + a / 2), y: r1(B - a / 2 + 9) }); },
      asas: e0.fijo ? [] : [{ nombre: 'La rapidez', en: e => [X + e.v * K, B + 18], r: 11, zona: { x: -34, y: -34, width: 68, height: 60 }, dicho: e => `${num(e.v)} metros por segundo; al cuadrado, ${num(e.v * e.v)}`, mueve: (e, x) => ({ v: imana(clamp((x - X) / K, 1, T), Array.from({ length: T }, (_, i) => i + 1), .3) }), suelta: e => ({ v: Math.round(e.v) }), pasa: (e, s) => ({ v: clamp(Math.round(e.v) + s, 1, T) }) }]
    };
  },
  dice: ({ v, m }) => { const n = Math.round(v), q = n * n; return { cuenta: `${E('c')} = ${fr(`${num(m)} × ${q}`, '2')} = ${num(m * q / 2)} J`, v: `${n} m/s`, veces: `${num(q / 16, 2)}` }; },
  todos: e => [e.tope || 8, 7].map(v => ({ ...e, v })),
  guion: { de: e => e.v, pone: v => ({ v }), pasos: [[4, 0, 1800], [8, 3000, 0]] }
};

/* ---------- La pista: un carrito de 2 kg que sale de 5 m ----------
   Todo en unidades del dibujo; 60 miden 1 m. Cada cima y cada valle es un arco, y entre uno y otro va la recta que los toca:
   en el valle más cerrado caben las dos ruedas. El carrito va apoyado en las dos, así que nunca se mete en la pista. */
const PI = (() => {
  const Q = [[18, 300, 12], [83, 0, -19], [138, 192, 17], [187, 60, -19], [236, 314, 0]], C = Q.map(([x, h, r]) => [x, h - r, r]), L = [];   // [x, alto, radio]: el valle, con radio negativo
  for (let i = 1; i < C.length; i++) { const [a, b, r] = C[i - 1], [c, d, s] = C[i], al = Math.atan2(d - b, c - a) - Math.asin((r - s) / Math.hypot(c - a, d - b)); L.push([al, a - r * Math.sin(al), b + r * Math.cos(al), c - s * Math.sin(al)]); }
  const h = x => { if (x <= Q[0][0]) return Q[0][1]; for (let i = 0; i < L.length; i++) { const [al, x1, y1, x2] = L[i], [a, b, r] = C[i]; if (x < x1) return b + Math.sign(r) * Math.sqrt(Math.max(0, r * r - (x - a) ** 2)); if (x <= x2) return y1 + Math.tan(al) * (x - x1); } return Q[Q.length - 1][1]; };
  const S = .7, RU = 7 * S, EJES = 24 * S, X = 236, P = [];   // el carrito, a esta escala: el radio de sus ruedas y lo que hay de una a otra
  for (let x = 0; x <= X; x += .1) { const d = (h(Math.min(X, x + .02)) - h(Math.max(0, x - .02))) / .04, l = Math.hypot(1, d), u = RU + 2.5; P.push([x, h(x), x - u * d / l, h(x) + u / l]); }   // el riel mide 5 de grueso
  // dónde queda cada vez: el punto medio de sus dos ejes y su giro
  const V = [], dis = (a, b) => Math.hypot(a[2] - b[2], a[3] - b[3]); let i = 0, j = 0;
  for (let k = 0; k < P.length; k++) { let a = k, b = k; while (dis(P[a], P[b]) < EJES && a > 0 && b < P.length - 1) dis(P[a], P[k]) <= dis(P[k], P[b]) ? a-- : b++; if (dis(P[a], P[b]) < EJES) continue; const A = P[a], B = P[b], g = Math.atan2(B[3] - A[3], B[2] - A[2]), m = [(A[2] + B[2]) / 2, (A[3] + B[3]) / 2]; V.push({ x: P[k][0], o: [m[0] + RU * Math.sin(g), m[1] - RU * Math.cos(g)], g, asa: [m[0] - 9 * Math.sin(g), m[1] + 33] }); }
  const SALE = 10, LLEGA = P.find(p => p[0] > Q[3][0] && p[1] >= 300)[0], en = x => { let a = 0, b = V.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (V[m].x <= x) a = m; else b = m; } return V[x - V[a].x < V[b].x - x ? a : b]; };
  return { h, X, S, CIMA: Q[2][0], SALE, LLEGA, en, metros: x => h(x) / 60 };
})();
const pista = {
  inicio: { x: PI.SALE },
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0) => {
    const B = 384, X0 = 8, X = x => X0 + x, Y = h => B - h, P = []; for (let x = 0; x <= PI.X; x += .5) P.push([X(x), Y(PI.h(x))]);
    traza(capa, camino(...P) + `V${B}H${X0}Z`, 'en-tierra'); for (let x = 12; x < PI.X; x += 18) linea(capa, X(x), Y(PI.h(x)), X(x), B, 'en-poste'); traza(capa, camino(...P), 'en-riel'); linea(capa, 0, B, 396, B, 'en-piso');
    const punto = (x, s) => { const g = crea('g', { transform: `translate(${r1(X(x))} ${r1(Y(PI.h(x)) + 26)})` }, capa); crea('circle', { r: 13, class: 'en-num' }, g); const t = crea('text', { y: 6.5, 'text-anchor': 'middle', class: 'en-num__t' }, g); t.textContent = s; };
    if (e0.puntos !== false) { punto(12, 1); punto(PI.CIMA, 2); }
    const g = crea('g', {}, capa); recta(g, -21, -26, 42, 15, 'en-carro', { rx: 4 }); for (const x of [-12, 12]) crea('circle', { cx: x, cy: -7, r: 7, class: 'en-rueda' }, g); const col = columna(capa, { x: 262, base: B, w: 28, alto: 300, max: 100, em: false, sinNum: e0.puntos === false }); if (e0.puntos !== false) rotulo(capa, 262, 70, 'E_m = 100 J', 'en-t en-t--valor', { 'text-anchor': 'start' });
    return {
      pinta: ({ x }) => { const { o, g: a } = PI.en(x); pon(g, { transform: `translate(${r1(X(o[0]))} ${r1(Y(o[1]))}) rotate(${r1(-a * GR)}) scale(${PI.S})` }); const p = 20 * PI.metros(x); col({ p, c: 100 - p }); },
      // sigue al dedo por la pista: busca el lugar más cercano sin brincarse una subida
      asas: [{ nombre: 'El carrito', en: e => { const { asa } = PI.en(e.x); return [X(asa[0]), Y(asa[1])]; }, r: 10, zona: { x: -26, y: -16, width: 52, height: 64 }, dicho: e => `a ${num(PI.metros(e.x))} metros`, mueve: (e, x, y) => { let v = e.x, d = 1e9; for (let q = Math.max(PI.SALE, e.x - 20); q <= Math.min(PI.LLEGA, e.x + 20); q += .25) { const { asa } = PI.en(q), z = Math.hypot(X(asa[0]) - x, Y(asa[1]) - y); if (z < d) { d = z; v = q; } } return { x: v }; }, pasa: (e, s) => ({ x: clamp(e.x + s * 4, PI.SALE, PI.LLEGA) }) }]
    };
  },
  dice: ({ x }) => { const p = Math.round(20 * PI.metros(x)); return { suma: `${100 - p} + ${p} = 100 J` }; },
  todos: () => [PI.SALE, 60].map(x => ({ x })),
  guion: { de: () => 0, pone: t => ({ x: pistaEn(t) }), lineal: true, pasos: [[0, 0, 1300], [1, 8200, 0]] }
};
// Dónde va el carrito en cada instante, de 1 al otro lado, donde sube a la misma altura: dt = ds/v, con v² = 2g(5 − h) y un
// empujoncito para salir. La fracción t va de 0 a 1.
const PISTA = (() => { const T = [0], XS = [PI.SALE], dx = .05; let t = 0; for (let x = PI.SALE; x < PI.LLEGA; x += dx) { const a = PI.metros(x), b = PI.metros(x + dx); t += Math.hypot(dx / 60, b - a) / Math.sqrt(.16 + 2 * G * Math.max(0, 5 - (a + b) / 2)); T.push(t); XS.push(Math.min(PI.LLEGA, x + dx)); } return { T: T.map(q => q / t), XS }; })();
function pistaEn(t) { const { T, XS } = PISTA; let a = 0, b = T.length - 1; if (t >= 1) return XS[b]; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; } return XS[a] + (XS[b] - XS[a]) * (t - T[a]) / (T[b] - T[a]); }

/* ---------- Dos masas que caen igual ---------- */
const caen = {
  inicio: { h: 5 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const U = 60, B = 388, Y = h => B - h * U; linea(capa, 0, B, 396, B, 'en-piso'); recta(capa, 0, Y(5), 14, 5 * U, 'en-muro'); linea(capa, 14, Y(5), 14, B, 'en-piso');
    const gu = crea('line', { class: 'en-guia' }, capa), C = [[2, 66, 27, 226, 100, 27], [1, 162, 21.4, 322, 50, 197]].map(([m, x, r, xc, max, xf]) => { const fl = flecha(capa), g = crea('g', {}, capa); crea('circle', { cy: -r, r, class: 'en-pelota' }, g); rotulo(g, 0, -r + 6, `${m} kg`, 'en-t en-t--bola' + (m > 1 ? ' en-t--bola2' : '')); return { m, x, xf, fl, g, col: columna(capa, { x: xc, base: B, w: 40, alto: 5 * U * m / 2, max, em: false, nombres: { p: '', c: '' } }), t: rotulo(capa, xc + 20, B - 5 * U * m / 2 - 14, `${max} J`, 'en-t en-t--valor') }; });
    const tv = rotulo(capa, 117, 0, '', 'en-t en-t--valor');
    return {
      pinta: ({ h }) => { const y = Y(h), v = Math.sqrt(20 * (5 - h)); C.forEach(q => { pon(q.g, { transform: `translate(${q.x} ${r1(y)})` }); junto(q.fl, q.xf, y - 24, v, B); q.col({ p: 10 * q.m * h, c: q.m * 10 * (5 - h) }); }); pon(gu, { x1: 18, x2: 208, y1: r1(y), y2: r1(y) }); escribe(tv, `${num(v)} m/s`); pon(tv, { y: r1(y - 62) }); },
      asas: [{ nombre: 'Las dos', en: e => [117, Y(e.h) - 22], r: 10, zona: { x: -82, y: -40, width: 164, height: 72 }, dicho: e => `a ${num(e.h)} metros, las dos a ${num(Math.sqrt(20 * (5 - e.h)))} metros por segundo`, mueve: (e, x, y) => ({ h: imana(clamp((B - y - 22) / U, 0, 5), [0, 1.8, 3.2, 5], .1) }), suelta: e => ({ h: r1(e.h) }), pasa: (e, s) => ({ h: clamp(r1(e.h + s * .2), 0, 5) }) }]
    };
  },
  guion: { de: () => 0, pone: t => ({ h: Math.max(0, 5 - 5 * t * t) }), lineal: true, pasos: [[0, 0, 1500], [1, 4200, 0]] }
};

/* ---------- Una pelota hacia arriba: 0.2 kg a 10 m/s, 10 J ---------- */
const lanza = {
  inicio: { h: 3 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const U = 66, B = 390, X = 74, Y = h => B - h * U; linea(capa, 0, B, 396, B, 'en-piso'); regla(capa, 128, B, U, 5); const gu = nivel(capa, 128, B, U), fl = flecha(capa), g = crea('g', {}, capa); crea('circle', { cy: -15, r: 15, class: 'en-pelota' }, g);
    const col = columna(capa, { x: 214, base: B, w: 52, alto: 5 * U, max: 10, dec: 1 });
    return {
      pinta: ({ h, baja }) => { const y = Y(h), v = Math.sqrt(Math.max(0, 20 * (5 - h))) * (baja ? -1 : 1); pon(g, { transform: `translate(${X} ${r1(y)})` }); gu(X + 20, 214, h); junto(fl, X - 34, y - 15, -v, B); col({ p: 2 * h, c: 10 - 2 * h, np: 2 * r1(h) }); },
      asas: [{ nombre: 'La pelota', en: e => [X, Y(e.h) - 15], r: 10, zona: { x: -34, y: -34, width: 68, height: 68 }, dicho: e => `a ${num(e.h)} metros`, toma: () => ({ baja: false }), mueve: (e, x, y) => ({ h: imana(clamp((B - y - 15) / U, 0, 5), [0, 1, 2, 3, 4, 5], .1) }), suelta: e => ({ h: r1(e.h) }), pasa: (e, s) => ({ h: clamp(r1(e.h + s * .5), 0, 5) }) }]
    };
  },
  dice: ({ h }) => { const n = r1(h), p = r1(2 * n); return { alt: `A ${num(n)} m`, ep: `${E('p2')} = 0.2 × 10 × ${num(n)} = ${num(p)} J`, ec: `${E('c2')} = 10 − ${num(p)} = ${num(10 - p)} J` }; },
  todos: () => [5, 3.6].map(h => ({ h })),
  // sube, baja y vuelve a subir hasta 3 m: t es el tiempo de vuelo, en segundos
  guion: { de: () => 0, pone: t => { const q = t > 2 ? t - 2 : t; return { h: Math.max(0, 10 * q - 5 * q * q), baja: q > 1 }; }, lineal: true, pasos: [[0, 0, 1000], [2, 7600, 0], [2 + 1 - Math.sqrt(.4), 1500, 0]] }
};

/* ---------- La rampa: cambia el largo, no la altura ---------- */
const rampa = {
  inicio: { b: 4 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const U = 54, B = 360, XA = 262, H = 3, yt = B - H * U; linea(capa, 0, B, 396, B, 'en-piso');
    const su = traza(capa, '', 'en-tierra en-tierra--fuerte'), ra = crea('line', { class: 'en-riel' }, capa), g = crea('g', { transform: `translate(${XA + 30} ${yt})` }, capa); recta(capa, XA, yt, 60, H * U, 'en-tierra en-tierra--fuerte'); linea(capa, XA, yt, XA + 60, yt, 'en-riel'); cajita(g, 52, 42);
    const al = altura(capa, 1), tl = rotulo(capa, 0, 0, '', 'en-t en-t--valor'), te = rotulo(capa, XA + 30, yt - 62, 'E_p = 90 J', 'en-t en-t--acento en-t--grande');
    return {
      pinta: ({ b }) => { const x = XA - b * U, L = Math.hypot(b, H), a = Math.atan2(H, b); pon(su, { d: `M${r1(x)} ${B}L${XA} ${yt}V${B}Z` }); pon(ra, { x1: r1(x), y1: B, x2: XA, y2: yt }); al(XA + 80, B, yt, '3 m'); escribe(tl, `${num(L)} m`); pon(tl, { transform: `translate(${r1((x + XA) / 2 - 16 * Math.sin(a))} ${r1((B + yt) / 2 - 16 * Math.cos(a))}) rotate(${r1(-a * GR)})` }); void te; },
      asas: [{ nombre: 'El pie de la rampa', en: e => [XA - e.b * U, B], r: 11, dicho: e => `la rampa mide ${num(Math.hypot(e.b, H))} metros; la altura, 3`, mueve: (e, x) => ({ b: imana(clamp((XA - x) / U, 1.25, 4.6), [2.25, 4], .1) }), pasa: (e, s, k) => ({ b: clamp(r1(e.b + (k === 'ArrowLeft' || k === 'ArrowUp' ? .25 : -.25)), 1.25, 4.6) }) }]
    };
  },
  guion: { de: e => e.b, pone: b => ({ b }), pasos: [[4, 0, 1500], [2.25, 2200, 1500], [4, 2200, 0]] }
};

/* ---------- Hacia arriba o hacia abajo, la cinética es positiva: 2 kg, E_c = v² ---------- */
const signo = {
  inicio: { v: 5 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const B = 390, X = 92, YM = 206, K = 26; linea(capa, X - 50, YM, X + 50, YM, 'en-guia'); const fl = flecha(capa), tv = rotulo(capa, 0, 0, '', 'en-t en-t--valor', { 'text-anchor': 'start' }); crea('circle', { cx: X, cy: YM, r: 22, class: 'en-pelota' }, capa); rotulo(capa, X, YM + 6, '2 kg', 'en-t en-t--bola');
    const col = columna(capa, { x: 238, base: B, w: 56, alto: 320, max: 36, em: false, nombres: { p: '' } });
    return {
      pinta: ({ v }) => { const s = Math.sign(v) || 1; fl(X, YM - s * 22, X, YM - v * K - s * (Math.abs(v) > .2 ? 22 : 0)); const n = Math.round(v); escribe(tv, `v = ${num(n)} m/s`); pon(tv, { x: X + 34, y: r1(YM - v * K * .6 - s * 22 + 6) }); col({ p: 0, c: v * v, nc: n * n }); },
      asas: [{ nombre: 'La velocidad', en: e => [X, YM - e.v * K - (Math.sign(e.v) || 1) * 36], r: 10, dicho: e => `${num(e.v)} metros por segundo; energía cinética, ${num(e.v * e.v)} joules`, mueve: (e, x, y) => { const d = YM - y, s = Math.sign(d) || 1; return { v: imana(clamp((d - s * 36) / K * (Math.abs(d) > 36 ? 1 : 0), -6, 6), [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], .3) }; }, suelta: e => ({ v: Math.round(e.v) }), pasa: (e, s) => ({ v: clamp(Math.round(e.v) + s, -6, 6) }) }]
    };
  },
  dice: ({ v }) => { const n = Math.round(v); return { cuenta: `${E('c')} = ${fr(`2 × ${n < 0 ? `(${num(n)})` : n}²`, '2')} = ${n * n} J` }; },
  todos: () => [-6, 6].map(v => ({ v })),
  guion: { de: e => e.v, pone: v => ({ v }), pasos: [[5, 0, 1600], [-5, 3600, 0]] }
};

/* ---------- El dinamómetro: 20 N son 2 kg ---------- */
const pesa = {
  inicio: {},
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const X = 140; recta(capa, X - 84, 0, 168, 9, 'en-muro en-muro--losa'); const d = dinamometro(capa, X, 9, 410, 20, '2 kg');
    rotulo(capa, d.derecha + 18, d.aguja + 10, 'P = 20 N', 'en-t en-t--acento en-t--grande', { 'text-anchor': 'start' });
    return { pinta() { /* no se mueve */ } };
  }
};

/* ---------- La ciclista: sus ruedas dan las vueltas que tocan a 5 m/s, en cámara lenta ---------- */
const ciclista = {
  inicio: {},
  caja: () => [0, 0, 460, 400],
  arma: capa => {
    const S = .161, B = 346, X = 70; linea(capa, 0, B, 456, B, 'en-piso');
    const c = pedalea(capa, X, B, S), M = 1123 * S, pas = crea('g', {}, capa), P = Array.from({ length: 7 }, () => linea(pas, 0, B + 16, 34, B + 16, 'en-paso')); let s = .1;   // M: un metro, en el dibujo
    const fl = flecha(capa); fl(344, B - 118, 434, B - 118); rotulo(capa, 389, B - 136, '18 km/h', 'en-t en-t--valor'); rotulo(capa, 56, 112, '60 kg', 'en-t en-t--valor');
    const pinta = () => { c.pinta(s * 1123); P.forEach((n, i) => { const x = ((i * 76 - s * M) % 532 + 532) % 532 - 40; pon(n, { x1: r1(Math.max(0, x)), x2: r1(Math.min(456, x + 34)) }); ver(n, x + 34 > 0 && x < 456); }); };
    return { pinta, corre: (e, seg) => { s += seg * 5 * .16; pinta(); return true; } };
  }
};

/* ---------- La resbaladilla: 3 m de largo, 1.8 m de alto ---------- */
const resbala = {
  inicio: { s: 0 },
  caja: () => [0, 0, 460, 400],
  arma: (capa, e0) => {
    const U = 92, B = 356, XA = 104, yt = B - 1.8 * U, M0 = .36, M1 = 2.22, gr = crea('g', { class: e0.resp ? 'en-resp' : null }, capa), F = XA + 2.4 * U, de = s => M0 + s * (M1 - M0); linea(capa, 0, B, 456, B, 'en-piso');
    linea(capa, XA + 8, yt, F + 40, yt, 'en-guia'); const re = resbaladilla(capa, XA, B, U), al = altura(capa, 1); al(F + 28, B, yt, '1.8 m'); const [lx, ly] = re.en(.62, -46); rotulo(capa, 0, 0, '3 m', 'en-t en-t--valor', { transform: `translate(${r1(lx)} ${r1(ly)}) rotate(${r1(re.giro * GR)})` });
    const tx = rotulo(gr, 296, 40, '', 'en-t en-t--valor en-t--grande', { 'text-anchor': 'start' }), tc = rotulo(gr, 296, 76, '', 'en-t en-t--valor en-t--grande', { 'text-anchor': 'start' });
    const aro = m => re.en(m + .37, 38), c = Math.cos(re.giro), s1 = Math.sin(re.giro), a0 = aro(0);   // el aro va delante de él, sobre sus piernas
    return {
      pinta: ({ s }) => { const h = Math.round((1 - s) * 540); re.baja(de(s)); escribe(tx, `E_p = ${h} J`); escribe(tc, `E_c = ${540 - h} J`); },
      asas: [{ nombre: 'El niño', en: ({ s }) => aro(de(s)), r: 10, zona: { x: -78, y: -46, width: 108, height: 96 }, dicho: e => `${Math.round((1 - e.s) * 540)} joules de potencial`, mueve: (e, x, y) => ({ s: clamp((((x - a0[0]) * c + (y - a0[1]) * s1) / U - M0) / (M1 - M0), 0, 1) }), pasa: (e, d, t) => ({ s: clamp(r1(e.s + (t === 'ArrowRight' || t === 'ArrowDown' ? .1 : -.1)), 0, 1) }) }]
    };
  }
};

const PIEZAS = { lata, maceta, columpio: columpio(false), friccion: columpio(true), caja, polea, cuadrado, pista, caen, lanza, rampa, signo, pesa, ciclista, resbala };
arranca(PIEZAS);
export { PIEZAS };
