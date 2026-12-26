/* piezas-corriente-magnetismo.js — lo que se mueve en «Corriente eléctrica y magnetismo» (Física, semana 17). El motor es
   assets/js/piezas.js; los trazos, ./trazos.js, y el campo de los imanes, ./campo-magnetico.js.

   Una sola idea manda: lo invisible se ve. En los circuitos, la carga corre y su altura es el voltaje: la pila sube cada
   coulomb y la resistencia lo baja. En el magnetismo, una brújula que llevas con el dedo enseña el campo.
     cable     coulombs que pasan por un corte, cada segundo;   loma        la altura del circuito es su voltaje;
     alambre   de qué depende la resistencia;                   ohm         el circuito y su gráfica, a la misma altura;
     circuito  V = IR, con los dos datos en la mano;            potencia    P = VI es un rectángulo;
     imagen    un dibujo quieto, con sus datos;                 oersted     brújulas alrededor de un cable;
     imanes    dos imanes que se jalan o se empujan;            iman        las líneas y una brújula;
     partido   un imán que se parte;                            vueltas     el campo de un cable, en perspectiva;
     electroiman  un clavo con su bobina, y unos clips;         faraday     un imán que entra a una bobina;
     generador    la misma máquina, con un foco o con una pila.
   Nada va a ojo: I = V/R mueve las cargas; R = ρL/A con los datos del cobre y del hierro; el campo del cable es
   0.2·I/r, en µT con r en metros, más los 27 µT de la Tierra; la aguja del amperímetro sigue a −ΔΦ/Δt; el generador, a
   ω·cos θ. Las agujas tienen inercia. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, acerca, circulo, cota, ejes, electron, flecha, fr, grupo, imagen, linea, lleva, mezcla, miles, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { brujula, campo, caras, dibujaIman, dibujaLineas, gira } from './campo-magnetico.js?v=20261226-objetos';

const giro = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- La corriente: cuántos coulombs pasan cada segundo ----------
   Cada bolita es 1 C y van a 46 del dibujo una de otra: a 46·I por segundo, pasan I cada segundo. Los electrones van al
   revés que la flecha de la corriente. */
const CA = { Y: 172, H: 88, D: 46, CORTE: 206, N: 10 };
const pasan = (e, t) => Math.floor((e.f + e.I * CA.D * t - 214) / CA.D) - Math.floor((e.f - 214) / CA.D);
const cable = {
  inicio: { I: 2, f: 0, t: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { Y, H, D, CORTE, N } = CA, id = 'cable-corte'; recta(capa, -4, Y - H / 2, 408, H, 'cm-cobre'); recta(capa, -4, Y - H / 2 + 9, 408, 9, 'cm-lustre');
    crea('ellipse', { cx: CORTE, cy: Y, rx: 15, ry: H / 2, class: 'cm-corte' }, capa); void id; const c = crea('clipPath', { id: 'cable-vista' }, capa); recta(c, 0, Y - H / 2, 400, H, null); const g = crea('g', { 'clip-path': 'url(#cable-vista)' }, capa), E = Array.from({ length: N }, () => electron(g, 13));
    const fl = flecha(capa, 'tz-flecha', 17), ti = rotulo(capa, 0, 0, '', 'fg-t--acento cm-t--grande'); linea(capa, 82, 366, 338, 366, 'fg-eje'); const C = [0, 1, 2].map(s => { rotulo(capa, 130 + s * 80, 391, `${s + 1}.er s`.replace('2.er', '2.º'), 'fg-t--tenue'); return Array.from({ length: 5 }, (_, i) => { const b = electron(capa, 9); lleva(b, 130 + s * 80, 353 - i * 21); return b; }); });
    lleva(electron(capa, 9), 20, 353); rotulo(capa, 34, 360, '1 C', 'fg-t--tenue', { 'text-anchor': 'start' });
    return {
      pinta: e => { const f = e.f + e.I * D * e.t; E.forEach((n, k) => lleva(n, 420 - ((f + k * D) % (N * D)), Y + (k % 2 ? 17 : -17))); fl(96, 92, 96 + e.I * 44, 92); escribe(ti, `I = ${e.I} A`); pon(ti, { x: r1(96 + Math.max(e.I * 22, 44)), y: 66 }); C.forEach((L, s) => { const n = pasan(e, clamp(e.t, 0, s + 1)) - pasan(e, clamp(e.t, 0, s)); L.forEach((b, i) => ver(b, e.t > s && i < n)); }); },
      corre: (e, seg) => ({ t: e.t + seg }),
      asas: [{ nombre: 'La corriente', en: e => [112 + e.I * 44, 92], r: 11, dicho: e => `${e.I} amperes`, mueve: (e, x) => { const I = Math.round(clamp((x - 112) / 44, 1, 5)); return I === e.I ? null : { I, f: r2((e.f + e.I * D * e.t) % (N * D)) + .01, t: 0 }; }, pasa: (e, d) => { const I = clamp(e.I + d, 1, 5); return I === e.I ? null : { I, f: r2((e.f + e.I * D * e.t) % (N * D)) + .01, t: 0 }; } }]
    };
  },
  dice: e => { const s = Math.min(3, Math.floor(e.t)), q = pasan(e, s); return { rot: s ? `En ${s}&nbsp;s` : 'En 1&nbsp;s', cuenta: s ? `I = ${fr(q, s)} = ${num(q / s)}&nbsp;A` : `I = ${fr('q', '1')}` }; },
  todos: () => [{ I: 5, f: 0, t: 3 }]
};

/* ---------- El circuito: su altura es el voltaje ----------
   La carga da la vuelta en el sentido de la corriente, del + al −. Su altura dice cuántos joules lleva cada coulomb: la pila
   la sube y la resistencia la baja. Va a una rapidez proporcional a I = V/R. */
function circuito(capa, { x0, x1, yb, U, n = 7, r = 9, amp = q => 9 + q * 3, energia = false, medidor = false, calor = true }) {
  const g = crea('g', {}, capa), brillo = calor ? crea('rect', { class: 'cm-calor', rx: 14 }, g) : null, w = traza(g, '', 'cm-hilo'), z = traza(g, '', 'cm-resistencia'), pl = traza(g, '', 'cm-placa'), mi = traza(g, '', 'cm-placa cm-placa--menos'), mas = rotulo(g, x0 - 17, 0, '+', 'cm-t--signo'), men = rotulo(g, x0 - 17, 0, '−', 'cm-t--signo');
  const B = Array.from({ length: n }, () => { const b = crea('g', {}, g); circulo(b, 0, 0, r, 'cm-carga'); return { b, e: circulo(b, 0, 0, 0, 'cm-carga__lleva') }; });
  const am = medidor ? grupo(g, (x0 + x1) / 2, yb) : null, ta = am && (circulo(am, 0, 0, 27, 'cm-medidor'), rotulo(am, 0, 7, '', 'fg-t--acento cm-t--dentro'));
  let P = [], S = [0], ultimo = '';
  // Con poco voltaje la resistencia lleva menos vueltas, para que dos cargas nunca se encimen.
  function arma(V, R) {
    const yt = yb - V * U, h = V * U, a = amp(R), cabe = 2 * r + 6, l = Math.min(150, Math.max(h * .62, Math.min(h - 16, cabe * 3.05))), y0 = (yt + yb) / 2 - l / 2, d = l >= cabe * 3 ? 6 : l >= cabe * 2 ? 4 : 2, Z = [[x1, y0]]; for (let i = 0; i < d; i++) { const y = y0 + l * (i + .5) / d; Z.push([x1 + (i % 2 ? -a : a), y]); } Z.push([x1, y0 + l]);
    P = [[x0, yb], [x0, yt], [x1, yt], ...Z, [x1, yb], [x0, yb]]; S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const m = (yt + yb) / 2, s = Math.min(7, h * .1); pon(w, { d: `M${x0} ${r1(m - s)}V${r1(yt)}H${x1}V${r1(y0)}M${x1} ${r1(y0 + l)}V${yb}H${x0}V${r1(m + s)}` }); pon(z, { d: camino(...Z) }); pon(pl, { d: `M${x0 - 21} ${r1(m - s)}H${x0 + 21}` }); pon(mi, { d: `M${x0 - 11} ${r1(m + s)}H${x0 + 11}` }); pon(mas, { x: x0 - 34, y: r1(m - s + 5) }); pon(men, { x: x0 - 34, y: r1(m + s + 13) });
    if (brillo) pon(brillo, { x: r1(x1 - a - 14), y: r1(y0 - 4), width: r1(2 * a + 28), height: r1(l + 8), opacity: r2(clamp(V * V / R / 80, 0, .5)) });
  }
  const punto = u => { const s = (u - Math.floor(u)) * S[S.length - 1]; let i = 1; while (i < S.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; };
  return {
    alto: V => yb - V * U, amp, largo: () => S[S.length - 1],
    pinta: (V, R, u) => { const q = `${V} ${R}`; if (q !== ultimo) { ultimo = q; arma(V, R); } B.forEach((o, i) => { const [x, y] = punto(u + i / n); lleva(o.b, x, y); if (energia) pon(o.e, { r: r1((r - 1) * Math.sqrt(clamp((yb - y) / (V * U || 1), 0, 1))) }); else pon(o.e, { r: r - 1 }); }); if (ta) escribe(ta, `${num(V / R, V / R < 1 ? 2 : 1)} A`); },
    // px por segundo proporcionales a la corriente
    avanza: (V, R, u, seg) => { const q = `${V} ${R}`; if (q !== ultimo) { ultimo = q; arma(V, R); } return (u + V / R * 26 * seg / S[S.length - 1]) % 1; }
  };
}
const asaV = (C, x, min = 2, max = 12, U) => ({ nombre: 'El voltaje', en: e => [x, C.alto(e.V)], r: 11, zona: { x: -90, y: -24, width: 180, height: 48 }, dicho: e => `${num(e.V)} volts`, mueve: (e, a, y) => ({ V: r2(imana(clamp((C.alto(0) - y) / U, min, max), [2, 4, 6, 8, 9, 10, 12], .22)) }), suelta: e => ({ V: Math.round(e.V * 2) / 2 }), pasa: (e, d) => ({ V: clamp(Math.round(e.V) + d, min, max) }) });
// El dibujo de la resistencia crece poco de un ohm a otro; el dedo recorre más, 15 por ohm desde donde la tomó, para escoger bien.
const asaR = (C, x1, min = 2, max = 8) => ({ nombre: 'La resistencia', en: e => [x1 + C.amp(e.R) + 13, (C.alto(0) + C.alto(e.V)) / 2], r: 10, zona: { x: -46, y: -34, width: 72, height: 68 }, dicho: e => `${e.R} ohms`, toma: e => ({ de: e.R, dx: null }), mueve: (e, x) => e.dx == null ? { dx: x } : { R: r1(imana(clamp(e.de + (x - e.dx) / 15, min, max), [2, 3, 4, 5, 6, 7, 8], .25)) }, suelta: e => ({ R: Math.round(e.R) }), pasa: (e, d) => ({ R: clamp(Math.round(e.R) + d, min, max) }) });

const loma = {
  inicio: { V: 9, R: 3, u: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const U = 26, yb = 372, re = 32; linea(capa, re, yb, re, yb - 12 * U, 'fg-eje'); for (let v = 0; v <= 12; v += 2) { linea(capa, re - 5, yb - v * U, re + 5, yb - v * U, 'fg-eje'); if (v % 4 === 0) rotulo(capa, re - 10, yb - v * U + 6, `${v}`, 'fg-t--num', { 'text-anchor': 'end' }); } rotulo(capa, re, yb - 12 * U - 14, 'V', 'fg-t--eje'); const gu = traza(capa, '', 'fg-linea fg-linea--punteada');
    const C = circuito(capa, { x0: 116, x1: 296, yb, U, n: 7, r: 12, energia: true, amp: q => 10 + q * 3.4 }), t = rotulo(capa, 206, 0, '', 'fg-t--acento cm-t--grande'), tr = rotulo(capa, 0, 0, '', '', { 'text-anchor': 'start' });
    return { pinta: e => { C.pinta(e.V, e.R, e.u); const y = C.alto(e.V); pon(gu, { d: `M${re + 6} ${r1(y)}H112` }); escribe(t, `${num(e.V)} V`); pon(t, { y: r1(y - 24) }); escribe(tr, `${num(e.R)} Ω`); pon(tr, { x: r1(296 + C.amp(e.R) + 30), y: r1((yb + y) / 2 + 7) }); }, corre: (e, seg) => ({ u: C.avanza(e.V, e.R, e.u, seg) }), asas: [asaV(C, 206, 2, 12, U), asaR(C, 296)] };
  },
  dice: ({ V }) => ({ j: `sube ${num(V)}&nbsp;J` }),
  todos: () => [{ V: 11.5 }],
  guion: { de: () => 9, pone: V => ({ V: r2(V) }), pasos: [[9, 0, 2600], [4, 1800, 2200], [12, 2400, 0]] }
};
const VR = {
  inicio: { V: 12, R: 4, u: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const U = 22, yb = 352, C = circuito(capa, { x0: 92, x1: 290, yb, U, n: 8, r: 7.5, medidor: true, amp: q => 10 + q * 3.4 }), t = rotulo(capa, 0, 0, '', 'cm-t--grande'), tr = rotulo(capa, 0, 0, '', 'cm-t--grande', { 'text-anchor': 'start' });
    return { pinta: e => { C.pinta(e.V, e.R, e.u); const y = C.alto(e.V); escribe(t, `${num(e.V)} V`); pon(t, { x: 190, y: r1(y - 24) }); escribe(tr, `${num(e.R)} Ω`); pon(tr, { x: r1(290 + C.amp(e.R) + 30), y: r1((yb + y) / 2 + 9) }); }, corre: (e, seg) => ({ u: C.avanza(e.V, e.R, e.u, seg) }), asas: [asaV(C, 190, 2, 12, U), asaR(C, 290)] };
  },
  dice: ({ V, R }) => { const v = num(V), r = num(R), i = num(V / R, 2), s = Math.abs(+(V / R).toFixed(2) * R - V) < 1e-9 ? '=' : '≈'; return { i: `${fr(v, r)} ${s} ${i}&nbsp;A`, v: `${i} × ${r} ${s} ${v}&nbsp;V`, r: `${fr(v, i)} ${s} ${r}&nbsp;Ω` }; },
  todos: () => [{ V: 11.5, R: 7 }]
};

/* ---------- La ley de Ohm: el circuito y su gráfica, a la misma altura ---------- */
const OH = {
  tele: { caja: [0, 0, 1000, 562.5], x0: 120, x1: 400, yb: 448, U: 21, gx: 590, gw: 336, X: 6 },
  lee: { caja: [30, 142, 950, 368], x0: 120, x1: 400, yb: 448, U: 21, gx: 590, gw: 336, X: 6 },
  cel: { caja: [0, 0, 560, 372], x0: 66, x1: 196, yb: 316, U: 22, gx: 312, gw: 220, X: 6 }
};
const ohm = {
  inicio: { V: 4, R: 4, u: 0, p: [4] },
  caja: m => OH[m].caja,
  arma: (capa, e0, m) => {
    const o = OH[m], { x0, x1, yb, U, gx, gw, X } = o, cel = m === 'cel', G = ejes(capa, { x: gx, y: yb, w: gw, h: 12 * U, X, Y: 12, mx: [0, 1, 2, 3, 4, 5, 6], my: [4, 8, 12] }), gu = traza(capa, '', 'fg-linea fg-linea--punteada'); capa.append(...G.g.querySelectorAll('.fg-t--num'));   // los números, sobre la línea punteada: su orilla la tapa
    rotulo(capa, gx, yb - 12 * U - 18, 'V, en volts', 'fg-t--eje', { 'text-anchor': cel ? 'start' : 'middle' }); rotulo(capa, gx + gw + 4, yb + 50, 'I, en amperes', 'fg-t--eje', { 'text-anchor': 'end' });
    const re = traza(capa, '', 'cm-recta'), C = circuito(capa, { x0, x1, yb, U, n: cel ? 7 : 10, r: cel ? 7 : 7.5, medidor: true, amp: q => (cel ? 6 : 10) + q * (cel ? 2.4 : 3.6) }), pu = [4, 8, 12].map(v => [v, circulo(capa, 0, 0, 5, 'cm-punto')]), p = circulo(capa, 0, 0, 8, 'cm-punto cm-punto--manda'), t = rotulo(capa, 0, 0, '', 'cm-t--grande'), tr = rotulo(capa, 0, 0, '', 'cm-t--grande', { 'text-anchor': 'start' });
    return {
      pinta: e => {
        C.pinta(e.V, e.R, e.u); const y = C.alto(e.V), I = e.V / e.R, x = G.px(I), v = Math.min(12, X * e.R); pon(re, { d: `M${r1(G.px(0))} ${r1(G.py(0))}L${r1(G.px(v / e.R))} ${r1(G.py(v))}` }); pon(gu, { d: `M${x1 + 6} ${r1(y)}H${r1(x)}V${r1(G.py(0))}` }); pon(p, { cx: r1(x), cy: r1(y) }); pu.forEach(([q, c]) => { ver(c, e.p.includes(q)); pon(c, { cx: r1(G.px(q / e.R)), cy: r1(G.py(q)) }); });
        escribe(t, `${num(e.V)} V`); pon(t, { x: (x0 + x1) / 2, y: r1(y - 22) }); escribe(tr, `${num(e.R)} Ω`); pon(tr, { x: r1(x1 + C.amp(e.R) + 30), y: r1((yb + y) / 2 + 9) });
      },
      corre: (e, seg) => ({ u: C.avanza(e.V, e.R, e.u, seg), p: [4, 8, 12].some(v => Math.abs(v - e.V) < .02 && !e.p.includes(v)) ? [...e.p, Math.round(e.V)] : e.p }),
      asas: [asaV(C, (x0 + x1) / 2, 2, 12, U), asaR(C, x1)]
    };
  },
  dice: ({ V, R }) => ({ estado: `${num(V)}&nbsp;V entre ${num(R)}&nbsp;Ω: ${num(V / R, 2)}&nbsp;A.` }),
  todos: () => [{ V: 11.5, R: 7 }],
  guion: { de: () => 4, pone: V => ({ V: r2(V) }), pasos: [[4, 0, 2400], [8, 2200, 2400], [12, 2200, 0]] }
};

/* ---------- De qué depende la resistencia: un cable de cobre y uno de hierro ----------
   R = ρL/A, con ρ de 0.0168 y 0.097 Ω·mm²/m; por cada grado sube 0.39 % y 0.5 %. Los dos con el mismo voltaje. */
const ME = [{ n: 'cobre', rho: .0168, al: .0039, c: 'cm-cobre' }, { n: 'hierro', rho: .097, al: .005, c: 'cm-hierro' }];
let cuantos = 0;
const ohms = (m, { L, A, T }) => m.rho * L / A * (1 + m.al * (T - 20));
const alambre = {
  inicio: { L: 15, A: 1, T: 20, f: [0, 0] },
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0) => {
    const X = 20, U = 14.6, Y = e0.filas ? [108, 284] : [104, 288], K = e0.filas ? 66 : 52, D = A => K * Math.sqrt(A), TY = t => 360 - (t - 20) * 1.02, TX = 372;
    const F = e0.filas || [{ m: 0 }, { m: 1 }], O = F.map((fila, i) => { const m = { ...ME[fila.m], ...fila.n && { n: fila.n } }, g = crea('g', {}, capa), id = `alambre-${++cuantos}`, cp = crea('clipPath', { id }, g), cr = recta(cp, X, 0, 0, 0, null), cu = recta(g, X, 0, 0, 0, m.c, { rx: 3 }), h = crea('g', { 'clip-path': `url(#${id})` }, g); return { m, fila, y: Y[i], cr, cu, io: Array.from({ length: 48 }, () => traza(h, 'M-5 0H5M0 -5V5', 'cm-ion')), el: Array.from({ length: 30 }, () => circulo(h, 0, 0, 5, 'cm-electron')), t: rotulo(g, X, 0, '', '', { 'text-anchor': 'start' }) }; });
    const otro = crea('g', { display: e0.filas ? 'none' : null }, capa), cl = cota(otro, { dy: -8 }), ta = rotulo(otro, 0, 0, '', 'tz-t', { 'text-anchor': 'start' });
    linea(otro, TX, TY(20), TX, TY(320), 'cm-termo'); circulo(otro, TX, TY(20) + 12, 12, 'cm-termo__bulbo'); const me = crea('line', { class: 'cm-termo__nivel' }, otro), tt = rotulo(otro, TX, 402, '', 'tz-t');
    let j = 0;
    return {
      pinta: e => {
        j++;
        O.forEach((o, i) => {
          const { L, A, T, f } = { ...e, ...o.fila }, d = D(A), l = L * U, fi = Math.max(1, Math.round(d / 21)), tem = .5 + (T - 20) / 300 * 4.2;
          for (const q of [o.cr, o.cu]) pon(q, { y: r1(o.y - d / 2), width: r1(l), height: r1(d) }); const co = Math.floor((l - 8) / 30); let k = 0;
          for (let a = 0; a < fi; a++) for (let b = 0; b < co; b++, k++) if (o.io[k]) { const s = (n => { const z = Math.sin(n * 12.9898) * 43758.5453; return z - Math.floor(z) - .5; }); lleva(o.io[k], X + 20 + b * 30 + s(k * 7 + j) * tem * 2, o.y + (a - (fi - 1) / 2 - .14) * d / fi + s(k * 13 + j * 3) * tem * 2); ver(o.io[k], true); } for (; k < 48; k++) ver(o.io[k], false);
          const n = Math.min(30, fi * Math.max(1, Math.round(l / 46))); o.el.forEach((c, q) => { ver(c, q < n); if (q >= n) return; const a = q % fi, w = l + 16, x = X - 8 + ((f[i] + (Math.floor(q / fi) + a * .37) * 46) % w + w) % w; lleva(c, x, o.y + (a - (fi - 1) / 2 + .2) * d / fi); });
          escribe(o.t, `${o.m.n}: ${num(ohms(o.m, { L, A, T }), 2)} Ω`); pon(o.t, { y: r1(o.y + d / 2 + 28) });
        });
        const { L, A, T } = e, d = D(A), l = L * U; cl(X, 206, X + l, 206, `${num(L)} m`); escribe(ta, `${num(A)} mm²`); pon(ta, { x: X + 66, y: r1(Y[0] - d / 2 - 12) }); pon(me, { x1: TX, x2: TX, y1: TY(20) + 8, y2: r1(TY(T)) }); escribe(tt, `${Math.round(T)} °C`);
      },
      corre: (e, seg) => ({ f: ME.map((m, i) => r2((e.f[i] + 74 * (.0168 * 10) / (m.rho * e.L * (1 + m.al * (e.T - 20))) * seg) % 5000)) }),
      asas: [
        { nombre: 'La longitud', en: e => [X + e.L * U, Y[0]], r: 11, zona: { x: -30, y: -40, width: 60, height: 80 }, dicho: e => `${num(e.L)} metros`, mueve: (e, x) => ({ L: r2(imana(clamp((x - X) / U, 5, 20), [5, 10, 15, 20], .4)) }), suelta: e => ({ L: Math.round(e.L) }), pasa: (e, d) => ({ L: clamp(e.L + d, 5, 20) }) },
        { nombre: 'El grosor', en: e => [X + 42, Y[0] - D(e.A) / 2], r: 11, dicho: e => `${num(e.A)} milímetros cuadrados`, mueve: (e, x, y) => ({ A: r2(imana(clamp((Math.max(0, Y[0] - y) * 2 / K) ** 2, .5, 2.5), [.5, 1, 1.5, 2, 2.5], .12)) }), suelta: e => ({ A: Math.round(e.A * 2) / 2 }), pasa: (e, d) => ({ A: clamp(e.A + d * .5, .5, 2.5) }) },
        { nombre: 'La temperatura', en: e => [TX, TY(e.T)], r: 11, zona: { x: -26, y: -30, width: 52, height: 60 }, dicho: e => `${Math.round(e.T)} grados`, mueve: (e, x, y) => ({ T: Math.round(clamp((360 - y) / 1.02 + 20, 20, 320) / 10) * 10 }), pasa: (e, d) => ({ T: clamp(e.T + d * 20, 20, 320) }) }]
    };
  }
};

/* ---------- La potencia, con lo que gasta cada aparato ---------- */
const foto = (p, n, x, y, w, h = w) => crea('image', { href: `./img/corriente-${n}.webp`, x, y, width: w, height: h }, p);
const PO = { X: 58, Y: 356, U: 26.5, H: 196, L: [[.5, 'foco', 'un foco de 60 W'], [3, 'licuadora', 'una licuadora'], [5, 'tostador', 'un tostador'], [10, 'plancha', 'una plancha']] };
const potencia = {
  inicio: { I: .5, t: 0, V: 120 },
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0) => {
    const { X, Y, U, H } = PO, L = e0.que ? [[e0.I, e0.que, e0.nota]] : PO.L, A = recta(capa, X, Y - H, 0, H, 'cm-area'), rj = traza(capa, '', 'cm-area__reja'); linea(capa, X, Y, X + 12.4 * U, Y, 'fg-eje'); linea(capa, X, Y, X, Y - H - 14, 'fg-eje'); for (let i = 0; i <= 12; i += 2) { linea(capa, X + i * U, Y, X + i * U, Y + 6, 'fg-eje'); rotulo(capa, X + i * U, Y + 25, `${i}`, 'fg-t--num'); } rotulo(capa, X - 10, Y - H + 6, `${e0.V} V`, '', { 'text-anchor': 'end' }); rotulo(capa, X + 12 * U, Y + 47, 'I, en amperes', 'fg-t--eje', { 'text-anchor': 'end' });
    const pulso = recta(capa, X, Y - H, 0, H, 'cm-area__pulso'), gs = L.map(([, k, s]) => { const g = grupo(capa, 118, 82); foto(g, k, -58, -66, 122); rotulo(g, 82, 8, s, '', { 'text-anchor': 'start' }); return g; }), t = rotulo(capa, 0, 0, '', 'cm-t--grande');
    return {
      pinta: ({ I, t: s }) => { const w = I * U, P = e0.V * I; pon(A, { width: r1(w) }); pon(pulso, { width: r1(w), opacity: e0.fijo ? 0 : r2(.5 * Math.max(0, 1 - (s % 1) * 2.2)) }); const D = []; for (let i = 1; i < I - .01; i++) D.push(`M${r1(X + i * U)} ${Y}V${Y - H}`); pon(rj, { d: D.join('') || null }); const c = L.findIndex(([q]) => Math.abs(q - I) < .2); gs.forEach((g, i) => ver(g, i === c)); escribe(t, `${miles(P)} W`); const cabe = w > 108; pon(t, { x: r1(cabe ? X + w / 2 : X + w + 12), y: Y - H / 2 + 9, 'text-anchor': cabe ? 'middle' : 'start' }); },
      corre: (e, seg) => ({ t: (e.t + seg) % 10 }),
      asas: [{ nombre: 'La corriente', en: e => [X + e.I * U, Y], r: 11, zona: { x: -34, y: -200, width: 68, height: 224 }, dicho: e => `${num(e.I)} amperes, ${miles(120 * e.I)} watts`, mueve: (e, x) => { const I = r1(imana(clamp((x - X) / U, .5, 12), [.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], .32)); return I === e.I ? null : { I, t: 0 }; }, pasa: (e, d) => { const N = [.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], i = N.findIndex(v => v >= e.I - .01); return { I: N[clamp(i + d, 0, 12)], t: 0 }; } }]
    };
  },
  dice: ({ I, t }) => { const P = 120 * I, s = Math.floor(t); return { p: `P = 120 × ${num(I)} = ${miles(P)}&nbsp;W`, rot: s === 1 ? 'En 1 segundo' : `En ${s} segundos`, j: `${miles(P * s)}&nbsp;J` }; },
  todos: () => [{ I: 10.5, t: 9.5 }],
  guion: { de: () => .5, pone: v => ({ I: r1(v) }), pasos: [[.5, 0, 3000], [5, 2200, 3000], [10, 2000, 0]] }
};
/* ---------- Oersted: un cable visto desde arriba y las brújulas a su alrededor ----------
   32 del dibujo son 1 cm. A r metros, el cable da 0.2·I/r µT; la Tierra, 27 µT hacia el norte. */
const OE = {
  tele: { caja: [0, 0, 1000, 562.5], C: [600, 326], R: 152, r: 25, CX: 170, CY: 330, K: 1.15, r9: 33, ini: [872, 236], N: [946, 208] },
  lee: { caja: [70, 142, 910, 372], C: [600, 326], R: 152, r: 25, CX: 170, CY: 330, K: 1.15, r9: 33, ini: [872, 236], N: [946, 208] },
  cel: { caja: [0, 0, 560, 452], C: [318, 214], R: 138, r: 25, CX: 58, CY: 216, K: 1.3, r9: 31, ini: [512, 330], N: [524, 62] }
};
const campoCable = (I, dx, dy) => { const d = Math.max(Math.hypot(dx, dy), 26), b = .2 * I / (d / 3200); return [b * dy / d, -b * dx / d - 27]; };
const NORTE = -Math.PI / 2;
const oersted = {
  inicio: { I: 0, x: null, y: null, g: Array(9).fill(NORTE), w: Array(9).fill(0) },
  caja: m => OE[m].caja,
  arma: (capa, e0, m) => {
    const o = OE[m], [cx, cy] = o.C, A = Array.from({ length: 8 }, (_, i) => [cx + o.R * Math.cos((i + .5) * Math.PI / 4), cy + o.R * Math.sin((i + .5) * Math.PI / 4)]), CI = [.52, 1].map(k => [k * o.R, circulo(capa, cx, cy, k * o.R, 'cm-linea cm-linea--cable'), traza(capa, '', 'cm-punta')]);
    circulo(capa, cx, cy, 30, 'cm-cobre'); const pt = circulo(capa, cx, cy, 0, 'cm-sentido'), cr = traza(capa, '', 'cm-sentido cm-sentido--cruz'), B = A.map(() => brujula(capa, o.r)), b9 = brujula(capa, o.r9, true);
    linea(capa, o.CX, o.CY - 100 * o.K, o.CX, o.CY + 100 * o.K, 'cm-riel'); for (const v of [-100, 0, 100]) linea(capa, o.CX - 10, o.CY - v * o.K, o.CX + 10, o.CY - v * o.K, 'cm-riel cm-riel--marca'); const dc = m === 'cel' ? 0 : 1, ti = rotulo(capa, o.CX + (dc ? 28 : 0), 0, '', 'cm-t--grande', { 'text-anchor': dc ? 'start' : 'middle' }); rotulo(capa, o.CX, o.CY - 100 * o.K - 20, 'sale', 'fg-t--tenue'); rotulo(capa, o.CX, o.CY + 100 * o.K + 36, 'entra', 'fg-t--tenue');
    const no = grupo(capa, ...o.N); traza(no, 'M0 34V-20M-8 -10L0 -24L8 -10', 'cm-norte-flecha'); rotulo(no, 0, 58, 'norte', 'fg-t--tenue'); const mio = e => e.x == null ? o.ini : [e.x, e.y];
    return {
      pinta: e => {
        const q = clamp(Math.abs(e.I) / 100, 0, 1), s = Math.sign(e.I); A.forEach(([x, y], i) => B[i].en(x, y, e.g[i])); b9.en(...mio(e), e.g[8]);
        CI.forEach(([r, c, p], k) => { const op = r2(clamp(q * 1.6, 0, 1)); pon(c, { opacity: op }); const D = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (k ? 0 : Math.PI / 4), x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), ux = s * Math.sin(a), uy = -s * Math.cos(a); D.push(`M${r1(x + ux * 9)} ${r1(y + uy * 9)}L${r1(x - ux * 7 - uy * 7)} ${r1(y - uy * 7 + ux * 7)}L${r1(x - ux * 7 + uy * 7)} ${r1(y - uy * 7 - ux * 7)}Z`); } pon(p, { d: s ? D.join('') : null, opacity: op }); });
        pon(pt, { r: s > 0 ? r1(3 + 9 * q) : 0 }); const z = 5 + 12 * q; pon(cr, { d: s < 0 ? `M${cx - z} ${cy - z}L${cx + z} ${cy + z}M${cx + z} ${cy - z}L${cx - z} ${cy + z}` : null }); escribe(ti, `${Math.abs(Math.round(e.I))} A`); pon(ti, { y: r1(dc ? o.CY - e.I * o.K + 9 : o.CY + 100 * o.K + 74) });
      },
      corre: (e, seg) => { const P = [...A, mio(e)], g = [...e.g], w = [...e.w]; let algo = false; P.forEach(([x, y], i) => { const [bx, by] = campoCable(e.I, x - cx, y - cy), [a, b, v] = gira(g[i], w[i], bx, by, seg); if (v) { g[i] = r2(giro(a) * 100) / 100; w[i] = r2(b * 100) / 100; algo = true; } }); return algo ? { g, w } : null; },
      asas: [
        { nombre: 'La corriente', en: e => [o.CX, o.CY - e.I * o.K], r: 11, zona: { x: -44, y: -32, width: 88, height: 64 }, dicho: e => `${Math.abs(Math.round(e.I))} amperes${e.I > 0 ? ', hacia ti' : e.I < 0 ? ', hacia adentro' : ''}`, mueve: (e, x, y) => ({ I: Math.round(imana(clamp((o.CY - y) / o.K, -100, 100), [-100, 0, 100], 7)) }), pasa: (e, d) => ({ I: clamp(e.I + d * 20, -100, 100) }) },
        { nombre: 'La brújula', clase: 'cm-asa', en: e => mio(e), r: o.r9, dicho: e => `apunta a ${Math.round((90 - e.g[8] * GR + 720) % 360)} grados`, mueve: (e, x, y) => { let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy) || 1, min = 30 + o.r9 + 3; if (d < min) { dx *= min / d; dy *= min / d; } const [a, b, c, h] = o.caja; return { x: r1(clamp(cx + dx, a + o.r9, a + c - o.r9)), y: r1(clamp(cy + dy, m === 'tele' ? 150 : b + o.r9, m === 'tele' ? 470 : b + h - o.r9)) }; }, pasa: (e, d, k) => { const [x, y] = mio(e), [a, b, c, h] = o.caja; return { x: clamp(x + (/Left|Right/.test(k) ? d * 16 : 0), a + o.r9, a + c - o.r9), y: clamp(y - (/Up|Down/.test(k) ? d * 16 : 0), m === 'tele' ? 150 : b + o.r9, m === 'tele' ? 470 : b + h - o.r9) }; } }]
    };
  },
  dice: ({ I }) => ({ estado: Math.abs(I) < 3 ? 'Sin corriente, todas apuntan al norte.' : Math.abs(I) < 40 ? 'Con poca corriente, el norte de la Tierra todavía las jala.' : I > 0 ? 'Con corriente, cada una sigue su circunferencia.' : 'Si la corriente se invierte, el campo también.' }),
  todos: () => [{ I: 20 }],
  guion: { de: () => 0, pone: v => ({ I: Math.round(v) }), pasos: [[0, 0, 1900], [100, 2600, 3200], [-100, 3000, 0]] }
};

/* ---------- Dos imanes: el de la derecha se mueve y se voltea ----------
   La fuerza es la suma de lo que el campo de uno le hace a las caras del otro. Al soltarlo, se va o se pega. */
const DI = { Y: 206, L: 122, H: 46, A: 88, MIN: 88 + 122, MAX: 332, V: 78 };
const fuerzaDi = (x, g) => { const Q = caras([{ x: DI.A, y: DI.Y, L: DI.L, H: DI.H }]); let f = 0; for (const [a, b, q] of caras([{ x: Math.max(x, DI.MIN + 4), y: DI.Y, g, L: DI.L, H: DI.H }])) f += q * campo(Q, a, b)[0]; return f * 2.6e4; };
const imanes = {
  inicio: { x: 318, g: 0, v: 0, m: true },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { Y, L, H, A } = DI, li = dibujaLineas(capa, [0, 56, 400, 312], { K: 7 }), a = dibujaIman(capa, L, H), b = dibujaIman(capa, L, H); lleva(a.g, A, Y); const f1 = flecha(capa, 'tz-flecha', 16), f2 = flecha(capa, 'tz-flecha', 16), t = rotulo(capa, 200, 36, '', 'fg-t--acento cm-t--grande'), pista = traza(capa, '', 'cm-pista');
    const mando = e => { const k = (52 + (1 - Math.abs(e.g) / Math.PI) * 0 + (Math.abs(e.g) / Math.PI) * 76) / GR; return [e.x + DI.V * Math.cos(k), Y + DI.V * Math.sin(k)]; };
    return {
      pinta: e => { li([{ x: A, y: Y, L, H }, { x: e.x, y: Y, g: e.g, L, H }]); lleva(b.g, e.x, Y, e.g * GR); b.derechas(e.g * GR); const F = fuerzaDi(e.x, e.g), l = clamp(Math.abs(F), 0, L), s = Math.sign(F), z = L / 2; f1(A + s * z, Y - 44, A + s * (z - l), Y - 44); f2(e.x - s * z, Y - 44, e.x - s * (z - l), Y - 44); const c = Math.cos(e.g); escribe(t, Math.abs(c) < .7 ? '' : c > 0 ? 'se atraen' : 'se repelen'); const P = []; for (let i = 0; i <= 12; i++) { const k = (52 + 76 * i / 12) / GR; P.push([e.x + DI.V * Math.cos(k), Y + DI.V * Math.sin(k)]); } pon(pista, { d: camino(...P) }); },
      corre: (e, seg) => { if (e.m) return null; const F = fuerzaDi(e.x, e.g); let v = (e.v + F * 26 * seg) * Math.exp(-2.2 * seg), x = e.x + v * seg; if (x < DI.MIN) { x = DI.MIN; v = 0; } if (x > DI.MAX) { x = DI.MAX; v = 0; } return Math.abs(x - e.x) > .02 ? { x: r2(x), v: r2(v) } : e.v ? { v: 0 } : null; },
      asas: [{ nombre: 'El imán de la derecha', clase: 'cm-asa', en: e => [e.x, Y], r: 22, zona: { x: -64, y: -40, width: 128, height: 74 }, toma: () => ({ m: true, v: 0 }), suelta: () => ({ m: false }), dicho: e => Math.cos(e.g) > 0 ? 'se atraen' : 'se repelen', mueve: (e, x) => ({ x: r1(clamp(x, DI.MIN, DI.MAX)) }), pasa: (e, d) => ({ x: clamp(e.x + d * 12, DI.MIN, DI.MAX), m: true }) },
        { nombre: 'Voltearlo', en: mando, r: 10, toma: () => ({ m: true, v: 0 }), suelta: e => ({ g: Math.abs(e.g) > Math.PI / 2 ? Math.PI : 0, m: false }), dicho: e => Math.cos(e.g) > 0 ? 'enfrente, su sur' : 'enfrente, su norte', mueve: (e, x, y) => { const k = clamp((Math.atan2(y - Y, x - e.x) * GR - 52) / 76, 0, 1), g = k * Math.PI, libre = A + L / 2 + Math.hypot(L / 2, H / 2) + 3; return { g: r2(g * 50) / 50, x: g > .06 && g < 3.08 ? Math.max(e.x, libre) : e.x }; }, pasa: (e, d) => ({ g: e.g > 1.5 ? 0 : Math.PI, m: false }) }]
    };
  },
  guion: { de: () => 0, pone: v => v <= 1 ? { x: r1(318 - 34 * v), g: 0, m: v < 1 } : v < 2 ? {} : { m: true, v: 0, x: r1(mezcla(DI.MIN, 300, clamp(v - 2, 0, 1))), g: r2(Math.PI * clamp(v - 3, 0, 1) * 50) / 50, ...(v >= 4 ? { m: false } : {}) }, lineal: true, pasos: [[0, 0, 1200], [1, 1000, 0], [1.5, 1700, 0], [2, 10, 900], [3, 1500, 200], [4, 1500, 0]] }
};

/* ---------- Un imán, sus líneas y una brújula ---------- */
const IM = { x: 200, y: 206, L: 150, H: 56 };
const iman = {
  inicio: { x: 322, y: 96, g: 0, w: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    dibujaLineas(capa, [0, 0, 400, 412], { K: 11 })([IM]); const m = dibujaIman(capa, IM.L, IM.H); lleva(m.g, IM.x, IM.y); const b = brujula(capa, 31, true), Q = caras([IM]);
    const fuera = (x, y) => { const m = 33, a = IM.L / 2 + m, c = IM.H / 2 + m, dx = x - IM.x, dy = y - IM.y; if (Math.abs(dx) >= a || Math.abs(dy) >= c) return [x, y]; return a - Math.abs(dx) < c - Math.abs(dy) ? [IM.x + Math.sign(dx || 1) * a, y] : [x, IM.y + Math.sign(dy || 1) * c]; };
    return { pinta: e => b.en(e.x, e.y, e.g), corre: (e, seg) => { const [bx, by] = campo(Q, e.x, e.y), [g, w, v] = gira(e.g, e.w, bx, by, seg); return v ? { g: r2(giro(g) * 100) / 100, w: r2(w * 100) / 100 } : null; }, asas: [{ nombre: 'La brújula', clase: 'cm-asa', en: e => [e.x, e.y], r: 31, dicho: e => `apunta a ${Math.round((90 - e.g * GR + 720) % 360)} grados`, mueve: (e, x, y) => { const [a, c] = fuera(clamp(x, 32, 368), clamp(y, 32, 380)); return { x: r1(a), y: r1(c) }; }, pasa: (e, d, k) => { const [a, c] = fuera(clamp(e.x + (/Left|Right/.test(k) ? d * 14 : 0), 32, 368), clamp(e.y - (/Up|Down/.test(k) ? d * 14 : 0), 32, 380)); return { x: a, y: c }; } }] };
  },
  guion: { de: () => -.95, pone: a => ({ x: r1(200 + 150 * Math.cos(a)), y: r1(206 + 138 * Math.sin(a)) }), pasos: [[-.95, 0, 1200], [-3.6, 5200, 0]] }
};

/* ---------- Un imán que se parte: cada pedazo tiene sus dos polos ---------- */
const PA = { X: 58, L: 105, H: 54, Y: 206 }, PF = { X: 38, L: 128, H: 48, Y: 206 };
const partido = {
  inicio: { a: 0 },
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0) => {
    const { X, L, H, Y } = e0.foto ? PF : PA, li = dibujaLineas(capa, [0, 20, 400, 372], { K: 9 }), P = [0, 1].map(i => { const g = crea('g', {}, capa); const c = e0.foto ? crea('g', { display: 'none' }, g) : g; trozo(c, 'corriente-iman', [i ? 242 : 0, 0, 242, 185, 484, 185], -L / 2, -H / 2, L, H); const n = trozo(c, 'corriente-iman', [i ? 42 : 242, 0, 200, 185, 484, 185], i ? -L / 2 : 0, -H / 2, L / 2, H); if (e0.foto) trozo(g, 'corriente-iman-partido', [i ? 512 : 0, 0, i ? 488 : 492, 185, 1000, 185], -L / 2 - 1, -H / 2 - 2, L + 2, H + 4); const A = ['S', 'N'].map((s, k) => { const t = crea('text', { x: (k ? 1 : -1) * L / 4, y: 8, 'text-anchor': 'middle', class: 'cm-letra' }, g); t.textContent = s; return t; }); return { g, n, A }; });
    return {
      pinta: ({ a }) => { const k = clamp(a / 14, 0, 1), xs = [X + L / 2, X + L * 1.5 + a]; li([{ x: xs[0], y: Y, L, H }, { x: xs[1], y: Y, L, H }]); P.forEach((p, i) => { lleva(p.g, xs[i], Y); pon(p.n, { opacity: r2(k) }); pon(p.A[i ? 0 : 1], { opacity: r2(k) }); }); },
      asas: [{ nombre: 'El otro pedazo', en: e => [X + 2 * L + e.a, Y], r: 11, zona: { x: -96, y: -34, width: 122, height: 68 }, dicho: e => e.a > 1 ? 'dos imanes, cada uno con su norte y su sur' : 'un imán entero', mueve: (e, x) => ({ a: r1(imana(clamp(x - X - 2 * L, 0, 104), [0], 4)) }), pasa: (e, d) => ({ a: clamp(e.a + d * 13, 0, 104) }) }]
    };
  },
  guion: { de: () => 0, pone: a => ({ a: r1(a) }), pasos: [[0, 0, 1500], [84, 3000, 0]] }
};

/* ---------- El campo de un cable, en perspectiva ----------
   La mano derecha: con el pulgar hacia donde va I, los dedos dan la vuelta como las puntas. */
const VU = { X: 190, Y: 252, R: [58, 108, 158], K: .33 };
const vueltas = {
  inicio: { I: 8, f: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, R, K } = VU, arco = (r, ar) => `M${X - r} ${Y}A${r} ${r1(r * K)} 0 0 ${ar ? 1 : 0} ${X + r} ${Y}`; recta(capa, X - 11, Y, 22, 156, 'cm-cobre'); recta(capa, X - 6, Y, 4, 156, 'cm-lustre'); crea('ellipse', { cx: X, cy: Y, rx: 184, ry: r1(184 * K), class: 'cm-plano' }, capa); const at = R.map(r => traza(capa, arco(r, true), 'cm-linea')), Pt = R.map(() => traza(capa, '', 'cm-punta')); recta(capa, X - 11, 8, 22, Y - 8, 'cm-cobre'); recta(capa, X - 6, 8, 4, Y - 8, 'cm-lustre'); const de = R.map(r => traza(capa, arco(r, false), 'cm-linea')), Pd = R.map(() => traza(capa, '', 'cm-punta')), fl = flecha(capa, 'tz-flecha', 19), t = rotulo(capa, 0, 0, '', 'cm-t--grande', { 'text-anchor': 'start' }); linea(capa, 330, 30, 330, 170, 'cm-riel'); for (const v of [-10, 0, 10]) linea(capa, 320, 100 - v * 7, 340, 100 - v * 7, 'cm-riel cm-riel--marca');
    return {
      pinta: ({ I, f }) => {
        const q = clamp(Math.abs(I) / 10, 0, 1), s = Math.sign(I); fl(X + 34, 100 + I * 6, X + 34, 100 - I * 6); escribe(t, `I = ${num(Math.abs(I))} A`); pon(t, { x: 30, y: 60 }); [...at, ...de].forEach(n => pon(n, { opacity: r2(.12 + .88 * q) }));
        R.forEach((r, k) => { const A = [], D = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + f / r, c = Math.cos(a), n = Math.sin(a), x = X + r * c, y = Y + r * K * n; let ux = -n, uy = K * c; const h = Math.hypot(ux, uy) || 1; ux *= -s / h; uy *= -s / h; const e = 6 + 4 * (n + 1) / 2; (n < 0 ? A : D).push(`M${r1(x + ux * e)} ${r1(y + uy * e)}L${r1(x - ux * e - uy * e * .75)} ${r1(y - uy * e + ux * e * .75)}L${r1(x - ux * e + uy * e * .75)} ${r1(y - uy * e - ux * e * .75)}Z`); } pon(Pt[k], { d: (s && A.join('')) || null, opacity: r2(q) }); pon(Pd[k], { d: (s && D.join('')) || null, opacity: r2(q) }); });
      },
      // más rápido donde el campo es más fuerte; hacia arriba, van al revés de las manecillas vistas desde arriba
      corre: (e, seg) => e.I ? { f: r2(e.f - e.I * 5.2 * seg) } : null,
      asas: [{ nombre: 'La corriente', en: e => [330, 100 - e.I * 7], r: 11, zona: { x: -34, y: -30, width: 68, height: 60 }, dicho: e => `${num(Math.abs(e.I))} amperes hacia ${e.I < 0 ? 'abajo' : 'arriba'}`, mueve: (e, x, y) => ({ I: r1(imana(clamp((100 - y) / 7, -10, 10), [0, 10, -10], .8)) }), pasa: (e, d) => ({ I: clamp(Math.round(e.I) + d * 2, -10, 10) }) }]
    };
  },
  dice: ({ I }) => ({ que: I > .2 ? 'hacia arriba' : I < -.2 ? 'hacia abajo' : 'no hay', campo: I > .2 ? 'por enfrente, a la derecha' : I < -.2 ? 'por enfrente, a la izquierda' : 'no hay' }),
  guion: { de: () => 8, pone: I => ({ I: r1(I) }), pasos: [[8, 0, 3000], [-8, 2600, 0]] }
};

let ids = 0;
// Un resplandor, del color al aire. Es un degradado y no un blur(): Safari no difumina lo que va adentro de un <svg>.
const resplandor = (p, x, y, r, color, medio = .5) => { const id = `rs-${++ids}`, g = crea('radialGradient', { id }, p); for (const [o, a] of [[0, 1], [medio, .6], [1, 0]]) crea('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g); return circulo(p, x, y, r, 'cm-halo', { fill: `url(#${id})` }); };
// La pila, ./img/corriente-pila.webp: su cuerpo mide 92 × 42 y su botón, 9. (x, y) es su esquina de arriba.
const pila = (p, x, y) => { crea('image', { href: './img/corriente-pila.webp', x, y, width: 101, height: 42.1 }, p); rotulo(p, x + 16, y + 29, '−', 'cm-t--signo cm-t--signo-claro'); rotulo(p, x + 76, y + 29, '+', 'cm-t--signo cm-t--signo-oscuro'); };

/* ---------- El electroimán: un clavo con su bobina, y unos clips ---------- */
const EL = { MESA: 384, CL: [62, 112, 168, 226, 280, 332], S: [[0, 13, 90], [-9, 23, 112], [9, 25, 66], [0, 40, 94], [-13, 50, 118], [13, 53, 62]] };
const electroiman = {
  inicio: { x: 206, y: 170, on: true, c: EL.CL.map(x => [x, EL.MESA - 8, 0, -1, 0]) },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { MESA, S } = EL, BAJO = MESA - 112; linea(capa, 4, MESA, 396, MESA, 'cm-mesa'); const w1 = traza(capa, '', 'cm-alambre'), w2 = traza(capa, '', 'cm-alambre'); pila(capa, 26, 26);
    circulo(capa, 176, 47, 5, 'cm-borne'); circulo(capa, 228, 47, 5, 'cm-borne'); const pal = crea('line', { class: 'cm-palanca' }, capa);
    const cl = EL.CL.map(() => { const q = crea('g', {}, capa); foto(q, 'clip', -15, -5.4, 30, 10); return q; }), g = crea('g', {}, capa); foto(g, 'clavo', -19.95, -92.1, 40, 168.4); const bo = []; for (let i = 0; i < 10; i++) bo.push(`M-13 ${-62 + i * 10.4}C-15 ${-56 + i * 10.4} 15 ${-60 + i * 10.4} 13 ${-54 + i * 10.4}`); traza(g, bo.join(''), 'cm-bobina');
    return {
      pinta: ({ x, y, on, c }) => { lleva(g, x, y); c.forEach(([a, b, , , z], i) => lleva(cl[i], a, b, z)); pon(pal, { x1: 176, y1: 47, x2: on ? 226 : 214, y2: on ? 47 : 14 }); pon(w1, { d: `M127 47H172M232 47C300 47 ${r1(x + 70)} ${r1(y - 96)} ${r1(x + 13)} ${r1(y - 60)}` }); pon(w2, { d: `M26 47H12V150C12 ${r1(y + 70)} ${r1(x - 60)} ${r1(y + 60)} ${r1(x - 13)} ${r1(y + 34)}` }); },
      // con corriente, los clips cercanos se van a la punta y quedan colgados; sin ella, caen y se apilan
      corre: (e, seg) => {
        let algo = false; const libres = S.map((_, s) => s).filter(s => !e.c.some(q => q[3] === s)), px = e.x, py = e.y + 76, suelo = MESA - 8;
        const c = e.c.map(([x, y, v, s, z], i) => {
          if (s >= 0 && e.on) { const X = px + S[s][0], Y = Math.min(py + S[s][1], MESA - 17), k = [r1(acerca(x, X, seg, 24)), r1(acerca(y, Y, seg, 24)), 0, s, r1(acerca(z, S[s][2], seg, 16))]; if (Math.hypot(X - x, Y - y) < .3 && Math.abs(S[s][2] - z) < .6) return [x, y, 0, s, z]; algo = true; return k; }
          if (e.on && libres.length && Math.hypot(px - x, py - y) < 58) { algo = true; return [x, y, 0, libres.shift(), z]; }
          const debajo = e.c.filter((q, j) => j !== i && q[3] < 0 && !q[2] && Math.abs(q[0] - x) < 27 && q[1] > y + 1).length, piso = suelo - 8 * debajo, meta = debajo % 2 ? 12 : 0;
          if (y < piso - .05 || v || s >= 0) { algo = true; v += 1500 * seg; y += v * seg; x += (i - 2.5) * 84 * seg; if (y >= piso) return [r1(clamp(x, 24, 376)), piso, 0, -1, meta]; return [r1(clamp(x, 24, 376)), r1(y), r1(v), -1, r1(acerca(z, meta, seg, 7))]; }
          return [x, y, 0, -1, z];
        }); return algo ? { c } : null;
      },
      asas: [{ nombre: 'El clavo', en: e => [e.x, e.y - 100], r: 11, zona: { x: -30, y: -12, width: 60, height: 190 }, dicho: e => `${e.c.filter(q => q[3] >= 0).length} clips pegados`, mueve: (e, x, y) => ({ x: r1(clamp(x, 60, 340)), y: r1(clamp(y + 100, 176, BAJO)) }), pasa: (e, d, k) => ({ x: clamp(e.x + (/Left|Right/.test(k) ? d * 18 : 0), 60, 340), y: clamp(e.y - (/Up|Down/.test(k) ? d * 18 : 0), 176, BAJO) }) },
        { nombre: 'El interruptor', en: e => e.on ? [226, 47] : [214, 14], r: 10, zona: { x: -36, y: -26, width: 72, height: 43 }, dicho: e => e.on ? 'con corriente' : 'sin corriente', toma: e => ({ on: !e.on }), mueve: (e, x, y) => Math.abs(y - (e.on ? 47 : 14)) < 26 ? null : { on: y > 30 }, pasa: e => ({ on: !e.on }) }]
    };
  },
  guion: { de: () => 0, pasos: [[0, 0, 700], [1, 1500, 100], [2, 1700, 200], [3, 1700, 900], [4, 10, 0]], pone: v => v <= 1 ? { x: r1(mezcla(206, 118, v)), y: r1(mezcla(176, 272, v)), on: true } : v <= 2 ? { x: r1(mezcla(118, 296, v - 1)), y: 272, on: true } : v <= 3 ? { x: r1(mezcla(296, 206, v - 2)), y: r1(mezcla(272, 178, v - 2)), on: true } : { on: v < 3.5 } }
};

/* ---------- Faraday: el imán que entra a la bobina ----------
   El flujo por cada vuelta, el de un dipolo en su eje: 1/(1 + (d/a)²)^1.5. La aguja sigue a −ΔΦ/Δt. */
const FA = { Y: 292, X0: 70, X1: 268, B: [226, 246, 266, 286, 306], A: 46 };
const flujo = x => FA.B.reduce((s, b) => s + (1 + ((x + 26 - b) / FA.A) ** 2) ** -1.5, 0);
const faraday = {
  inicio: { x: 78, p: 78, q: 0, w: 0 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { Y, B, A } = FA, CX = 200, CY = 118, RR = 84, arc = (b, s) => `M${b} ${Y - A}A15 ${A} 0 0 ${s} ${b} ${Y + A}`; traza(capa, `M${B[0]} ${Y - A}V206C${B[0]} 172 172 190 172 ${CY + 24}M${B[4]} ${Y - A}V200C${B[4]} 168 228 190 228 ${CY + 24}`, 'cm-alambre'); B.forEach(b => traza(capa, arc(b, 1), 'cm-vuelta cm-vuelta--atras')); const m = dibujaIman(capa, 128, 40); B.forEach(b => traza(capa, arc(b, 0), 'cm-vuelta'));
    traza(capa, `M${CX - RR - 12} ${CY + 28}V${CY - 4}A${RR + 12} ${RR + 12} 0 0 1 ${CX + RR + 12} ${CY - 4}V${CY + 28}Z`, 'cm-medidor'); for (let i = -4; i <= 4; i++) { const a = i * .24; linea(capa, r1(CX + (RR - (i ? 9 : 14)) * Math.sin(a)), r1(CY + 8 - (RR - (i ? 9 : 14)) * Math.cos(a)), r1(CX + RR * Math.sin(a)), r1(CY + 8 - RR * Math.cos(a)), 'cm-riel cm-riel--marca'); } rotulo(capa, CX, CY - 46, '0', 'fg-t--num'); rotulo(capa, CX - 62, CY - 12, '−', 'fg-t--tenue'); rotulo(capa, CX + 62, CY - 12, '+', 'fg-t--tenue'); const ag = traza(capa, `M-3 0L0 ${-RR + 16}L3 0Z`, 'cm-aguja cm-aguja--n'); circulo(capa, CX, CY + 8, 6, 'cm-eje');
    return {
      pinta: e => { lleva(m.g, e.x, Y); lleva(ag, CX, CY + 8, e.q * GR); },
      corre: (e, seg) => { const f = clamp((flujo(e.x) - flujo(e.p)) / seg * .17, -1.02, 1.02); let { q, w } = e; const n = 3, h = seg / n; for (let i = 0; i < n; i++) { w += ((f - q) * 210 - 19 * w) * h; q += w * h; } return Math.abs(q) < .002 && Math.abs(w) < .01 && e.p === e.x ? (e.q ? { q: 0, w: 0 } : null) : { q: r2(q * 100) / 100, w: r2(w * 100) / 100, p: e.x }; },
      asas: [{ nombre: 'El imán', clase: 'cm-asa', en: e => [e.x, Y], r: 24, zona: { x: -70, y: -34, width: 140, height: 68 }, dicho: e => Math.abs(e.q) > .05 ? 'hay corriente' : 'no hay corriente', mueve: (e, x) => ({ x: r1(clamp(x, FA.X0, FA.X1)) }), pasa: (e, d) => ({ x: clamp(e.x + d * 24, FA.X0, FA.X1) }) }]
    };
  },
  dice: ({ q }) => ({ que: q > .06 ? 'entra: sí hay' : q < -.06 ? 'sale: sí, al revés' : 'quieto: no hay' }),
  todos: () => [{ q: -1 }],
  guion: { de: () => 78, pone: x => ({ x: r1(x) }), pasos: [[78, 0, 1200], [262, 1100, 1900], [78, 1100, 1500], [262, 520, 0]] }
};

/* ---------- El generador y el motor son la misma máquina ----------
   Una bobina entre dos imanes, vista de frente. Si la giras con el dedo, la corriente va con ω·cos θ y prende el foco; con
   la pila, la fuerza del campo la hace girar sola. */
const GE = { X: 200, Y: 262, R: 74 };
const generador = {
  inicio: { g: -.5, w: 0, m: false, d: false, b: 0 },
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0) => {
    const { X, Y, R } = GE; for (const s of [-1, 1]) { const g = grupo(capa, X, Y); traza(g, `M${s * 158} -74H${s * 96}C${s * 78} -34 ${s * 78} 34 ${s * 96} 74H${s * 158}Z`, s < 0 ? 'cm-norte' : 'cm-sur'); const t = crea('text', { x: s * 126, y: 9, 'text-anchor': 'middle', class: 'cm-letra' }, g); t.textContent = s < 0 ? 'N' : 'S'; }
    for (const y of [-46, 0, 46]) { linea(capa, X - 78, Y + y, X + 78, Y + y, 'cm-linea'); traza(capa, `M${X + 60} ${Y + y}L${X + 48} ${Y + y - 6}V${Y + y + 6}Z`, 'cm-punta'); }
    traza(capa, `M${X - 10} ${Y}V${Y + R + 14}M${X + 10} ${Y}V${Y + R + 14}`, 'cm-alambre cm-alambre--fino cm-alambre--atras'); const hi = traza(capa, '', 'cm-alambre cm-alambre--fino'); const fo = grupo(capa, 96, 60), ha = resplandor(fo, 0, -12, 60, '#eda23c'); foto(fo, 'foco', -48, -52, 96); const hb = resplandor(fo, 0, -14, 25, '#ffd98f'); const pi = grupo(capa, 96, 62); pila(pi, -46, -21);
    if (!e0.fijo) { linea(capa, 246, 66, 342, 66, 'cm-riel cm-riel--ancho'); rotulo(capa, 246, 106, 'foco', 'fg-t--tenue'); rotulo(capa, 342, 106, 'pila', 'fg-t--tenue'); }
    const br = linea(capa, 0, 0, 0, 0, 'cm-brazo'); circulo(capa, X, Y, 8, 'cm-eje'); const F = [0, 1].map(() => flecha(capa, 'tz-flecha tz-flecha--fina', 13)), C = [0, 1].map(() => { const g = crea('g', {}, capa); circulo(g, 0, 0, 16, 'cm-cobre'); return { g, p: circulo(g, 0, 0, 0, 'cm-sentido'), c: traza(g, '', 'cm-sentido cm-sentido--cruz') }; });
    // En el generador, la corriente va con v × B; en el motor, al revés: es la que hace que F = I L × B lo empuje hacia donde gira.
    const fem = e => e.m ? -Math.sign(Math.cos(e.g)) * .9 : clamp(e.w * Math.cos(e.g) / 7, -1, 1);
    return {
      pinta: e => { const c = Math.cos(e.g), s = Math.sin(e.g), i = fem(e); pon(br, { x1: r1(X - R * c), y1: r1(Y - R * s), x2: r1(X + R * c), y2: r1(Y + R * s) }); C.forEach((o, k) => { const q = k ? -1 : 1, j = i * q; lleva(o.g, X + q * R * c, Y + q * R * s); pon(o.p, { r: j > .04 ? r1(2 + 5 * j) : 0 }); const z = 3 + 6 * -j; pon(o.c, { d: j < -.04 ? `M${r1(-z)} ${r1(-z)}L${r1(z)} ${r1(z)}M${r1(z)} ${r1(-z)}L${r1(-z)} ${r1(z)}` : null }); const f = e.m && !e.d ? 38 * Math.sign(c) * q : 0; F[k](X + q * R * c, Y + q * R * s + Math.sign(f) * 18, X + q * R * c, Y + q * R * s + Math.sign(f) * 18 + f); }); ver(fo, !e.m); ver(pi, e.m); pon(hi, { d: `M${X - 10} ${Y + R + 14}V${Y + 112}H28${e.m ? 'V62H50' : 'V116H96V104'}M${X + 10} ${Y + R + 14}V${Y + 126}H14${e.m ? 'V22H168V62H151' : 'V92H84'}` }); pon(ha, { opacity: r2(e.b * .75) }); pon(hb, { opacity: r2(e.b) }); },
      corre: (e, seg) => {
        let { g, w, b } = e;
        if (!e.d) { const n = 4, h = seg / n; for (let k = 0; k < n; k++) { const c = Math.cos(g); w += (e.m ? 13 * Math.abs(c) + 1.2 - 1.9 * w : -(.55 + 1.1 * c * c) * w) * h; g += w * h; } if (!e.m && Math.abs(w) < .05) w = 0; } else if (e.t) { w = r2(mezcla(w, clamp((g - (e.a ?? g)) / seg, -16, 16), Math.min(1, seg * 14))); }
        const luz = e.m ? 0 : Math.min(1, (w * Math.cos(g) / 6) ** 2); b = acerca(b, luz, seg, luz > b ? 22 : 8); if (b < .004 && !luz) b = 0;
        const algo = Math.abs(g - e.g) > 1e-4 || Math.abs(b - e.b) > 1e-3 || Math.abs(w - e.w) > 1e-3 || e.a !== e.g; return algo ? { g: r2(g * 100) / 100, w: r2(w * 100) / 100, b: r2(b * 100) / 100, a: r2(g * 100) / 100 } : null;
      },
      asas: [{ nombre: 'La bobina', en: e => [X + R * Math.cos(e.g), Y + R * Math.sin(e.g)], r: 12, zona: { x: -28, y: -28, width: 56, height: 56 }, dicho: e => Math.abs(e.w) > .2 ? 'gira' : 'quieta', toma: e => ({ d: true, t: true, a: e.g, m: false }), suelta: () => ({ d: false, t: false }), mueve: (e, x, y) => { const a = Math.atan2(y - Y, x - X); return { g: r2((e.g + giro(a - e.g)) * 100) / 100 }; }, pasa: (e, d) => ({ w: clamp(e.w + d * 4, -12, 12), m: false }) },
        { nombre: 'Con un foco o con una pila', en: e => [e.m ? 342 : 246, 66], r: 12, zona: { x: -124, y: -30, width: 248, height: 78 }, dicho: e => e.m ? 'pila: es un motor' : 'foco: es un generador', toma: () => ({ d: false, t: false }), mueve: (e, x) => ({ m: x > 294, d: false, t: false }), pasa: e => ({ m: !e.m, d: false, t: false }) }]
    };
  },
  dice: ({ m }) => ({ que: m ? 'motor' : 'generador' }),
  guion: { de: () => 0, lineal: true, pasos: [[0, 0, 900], [1, 5200, 900], [2, 10, 0]], pone: (v, e) => v < 1 ? { g: r2((-.5 + 26 * v * v * (3 - 2 * v) * .9) * 100) / 100, d: true, t: true } : v < 2 ? { d: false, t: false } : { m: true, d: false } }
};
generador.inicio = o => ({ g: -.5, w: 0, m: !!o.motor, d: false, b: 0, fijo: o.fijo });

arranca({ cable, loma, circuito: VR, ohm, alambre, potencia, imagen, oersted, imanes, iman, partido, vueltas, electroiman, faraday, generador });
