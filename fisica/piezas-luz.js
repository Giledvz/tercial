/* piezas-luz.js — lo que se mueve en «La luz» (Física, semana 19). El motor es assets/js/piezas.js y los trazos,
   ./trazos.js.

   Una sola idea manda: un láser que apuntas tú, siempre con su normal y sus ángulos. Donde la luz va más lenta, sus
   crestas quedan más juntas.
     sombra    la luz va en línea recta;                     curvos      la parábola y la elipse, y sus focos;
     medio     aire y agua: rebota y se desvía;              frentes     las crestas al entrar a otro material;
     espejo    el láser, el espejo y su gráfica;             carrera     cinco materiales, la misma salida;
     vidrio    un bloque de caras paralelas;                 popote      dónde se ve lo que está en el agua;
     vueltas   7.5 vueltas a la Tierra en 1 s;               prisma      cada color, con su propio índice;
     viaje     del Sol y de la Luna, en tiempo real;         espectro    todas las ondas, en una sola escala;
     onda      c = λf, en la radio y en los colores;         iguales     rayos X y radio, a la misma rapidez;
     fotones   uno por uno, y juntos hacen franjas;          imagen      una ilustración con sus letreros encima.
     gira      un espejo que se inclina;
     rugosa    de lisa a rugosa;
     plano     tu imagen en un espejo plano;
   Nada va a ojo: cada rayo sale de θ_r = θ_i y de la ley de Snell; lo que se refleja en el agua, de las fórmulas de
   Fresnel; los colores, de las curvas del ojo (CIE 1931); el prisma es de un vidrio denso (SF11), con su índice medido. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, cota, ejes, flecha, fr, grupo, imagen, linea, lleva, mezcla, miles, potencia, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';

const dos = () => [0, 0, 400, 412], signo = v => v < 0 ? -1 : 1, sen = g => Math.sin(g / GR), cos = g => Math.cos(g / GR), asen = v => Math.asin(v) * GR;
const foto = (p, n, x, y, w, h, a = {}) => crea('image', { href: `./img/luz-${n}.webp`, x: r1(x), y: r1(y), width: r1(w), height: r1(h), ...a }, p);
const diez = v => potencia(v).replace(/^1 × /, '');
// A la distancia r del centro, con el ángulo medido desde la normal que apunta hacia arriba.
const polar = (x, y, r, g) => [x + r * sen(g), y - r * cos(g)];
const seg = (l, a, b) => pon(l, { x1: r1(a[0]), y1: r1(a[1]), x2: r1(b[0]), y2: r1(b[1]) });
const rayo = (p, c = '') => linea(p, 0, 0, 0, 0, `luz-rayo ${c}`);
function arco(p, c = '') { const t = traza(p, '', `luz-arco ${c}`); return (x, y, r, a, b) => { const [m, n] = polar(x, y, r, a), [u, v] = polar(x, y, r, b); pon(t, { d: Math.abs(b - a) < .8 ? null : `M${r1(m)} ${r1(n)}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${r1(u)} ${r1(v)}` }); }; }
// El apuntador, ./img/luz-laser.webp: la punta está en su origen y la luz sale hacia la derecha.
function apuntador(p) { const g = crea('g', {}, p); crea('image', { href: './img/luz-laser.webp', x: -74.06, y: -11.85, width: 72.2, height: 23.67 }, g); return (x, y, g0) => lleva(g, x, y, g0 - 270); }
// La linterna del prisma, de luz blanca: la orilla de su reflector está en su origen y la luz sale hacia la derecha.
function linterna(p) { const g = crea('g', {}, p); foto(g, 'linterna', -86, -16, 86, 32); return (x, y, g0) => lleva(g, x, y, g0 - 270); }
// Los destellos que corren por el rayo: salen cada tanto y cada tramo va a su propia rapidez.
function destellos(p, n, r = 5) {
  const B = Array.from({ length: n }, () => circulo(p, 0, 0, r, 'luz-destello'));
  return (tramos, t, cada) => { let k = 0; const L = tramos.map(([a, b, v]) => Math.hypot(b[0] - a[0], b[1] - a[1]) / v), T = L.reduce((a, b) => a + b, 0); for (let s = t % cada; s < T && k < n; s += cada, k++) { let q = s, i = 0; while (q > L[i]) q -= L[i++]; const [a, b] = tramos[i], f = q / L[i]; ver(B[k], true); pon(B[k], { cx: r1(mezcla(a[0], b[0], f)), cy: r1(mezcla(a[1], b[1], f)) }); } for (; k < n; k++) ver(B[k], false); };
}
// El color de una longitud de onda, en nanómetros: las curvas CIE 1931, con el ajuste de Wyman, Sloan y Shirley (2013).
// Lo que una pantalla no alcanza a mostrar se recorta: si se le suma blanco, el rojo sale guinda.
const lomo = (v, m, a, b) => Math.exp(-.5 * ((v - m) * (v < m ? a : b)) ** 2);
function tono(nm) {
  const l = clamp(nm, 412, 670);
  const X = 1.056 * lomo(l, 599.8, .0264, .0323) + .362 * lomo(l, 442, .0624, .0374) - .065 * lomo(l, 501.1, .049, .0382), Y = .821 * lomo(l, 568.8, .0213, .0247) + .286 * lomo(l, 530.9, .0613, .0322), Z = 1.217 * lomo(l, 437, .0845, .0278) + .681 * lomo(l, 459, .0385, .0725);
  const c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(v => Math.max(0, v)), hi = Math.max(...c);
  return `rgb(${c.map(v => { const u = v / hi; return Math.round(222 * (u <= .0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - .055)); }).join(',')})`;
}
let ids = 0;
// Un resplandor, del color al aire. Es un degradado y no un blur(): Safari no difumina lo que va adentro de un <svg>.
const resplandor = (p, x, y, r, color, medio = .5) => { const id = `rs-${++ids}`, g = crea('radialGradient', { id }, p); for (const [o, a] of [[0, 1], [medio, .6], [1, 0]]) crea('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g); return circulo(p, x, y, r, 'luz-noche', { fill: `url(#${id})` }); };
// El lado de la pelota que no ve la lámpara: a oscuras.
const noche = p => { const id = `no-${++ids}`, g = crea('linearGradient', { id }, p); for (const [o, a] of [[.42, 0], [.62, .5], [1, .72]]) crea('stop', { offset: o, 'stop-color': '#1d120c', 'stop-opacity': a }, g); return `url(#${id})`; };
const arcoiris = p => { const id = `ir-${++ids}`, g = crea('linearGradient', { id }, p); for (let k = 0; k <= 20; k++) crea('stop', { offset: k / 20, 'stop-color': tono(400 + 17.5 * k) }, g); return `url(#${id})`; };

/* ---------- En línea recta: la sombra ----------
   Los dos rayos que rozan la pelota marcan la orilla de la sombra. */
const sombra = {
  inicio: { x: 196, y: 214, l: 214 }, caja: dos,
  arma: capa => {
    const L = 40, W = 370, R = 30, A = 16, B = 396, haz = traza(capa, '', 'luz-haz'), so = traza(capa, '', 'luz-sombra'), F = [0, 1].map(() => rayo(capa, 'luz-rayo--fino')), pe = grupo(capa); foto(pe, 'pelota', -R, -R, 2 * R, 2 * R); const br = circulo(pe, 0, 0, R - .4, 'luz-noche', { fill: noche(capa) }); recta(capa, W, A, 16, B - A, 'luz-pared'); const os = recta(capa, W - 6, 0, 8, 0, 'luz-pared__sombra'), ca = linea(capa, L, 0, L, 0, 'luz-cable'), f = grupo(capa); resplandor(f, 0, 0, 50, '#f8cf68', .42); crea('image', { href: './img/corriente-foco.webp', x: -17.5, y: -16.8, width: 34.9, height: 58, transform: 'rotate(180)' }, f); traza(f, 'M-10 -24.5H10V-40Q10 -46 3 -47V-52H-3V-47Q-10 -46 -10 -40Z', 'luz-linterna'); resplandor(f, 0, 0, 19, '#fff1c4', .5);
    return {
      pinta: ({ x, y, l }) => {
        const d = Math.hypot(x - L, y - l), g = Math.atan2(y - l, x - L), b = Math.asin(R / d), t = Math.sqrt(d * d - R * R), T = [-1, 1].map(s => [L + t * Math.cos(g + s * b), l + t * Math.sin(g + s * b)]), Q = [-1, 1].map(s => clamp(l + (W - L) * Math.tan(g + s * b), A, B));
        pon(haz, { d: `M${L} ${l}L${W} ${A}V${B}Z` }); pon(so, { d: `M${r1(T[0][0])} ${r1(T[0][1])}L${W} ${r1(Q[0])}V${r1(Q[1])}L${r1(T[1][0])} ${r1(T[1][1])}Z` }); F.forEach((q, i) => seg(q, [L, l], [W, Q[i]])); lleva(pe, x, y); pon(br, { transform: `rotate(${r1(g * GR)})` }); pon(ca, { y2: r1(l - 50) }); pon(os, { y: r1(Q[0]), height: r1(Q[1] - Q[0]) }); lleva(f, L, l);
      },
      asas: [{ nombre: 'La pelota', clase: 'luz-asa', en: ({ x, y }) => [x, y], r: 30, zona: { x: -36, y: -36, width: 72, height: 72 }, mueve: (e, x, y) => ({ x: r1(clamp(x, 108, 330)), y: r1(clamp(y, 60, 352)) }), pasa: (e, d, k) => /Left|Right/.test(k) ? { x: clamp(e.x + d * 12, 108, 330) } : { y: clamp(e.y - d * 12, 60, 352) } },
        { nombre: 'La lámpara', clase: 'luz-asa', en: ({ l }) => [L, l], r: 18, zona: { x: -34, y: -58, width: 68, height: 90 }, mueve: (e, x, y) => ({ l: r1(clamp(y, 60, 352)) }), pasa: ({ l }, d) => ({ l: clamp(l - d * 12, 60, 352) }) }]
    };
  },
  guion: { de: () => 0, pone: v => ({ x: r1(mezcla(196, v < 1 ? 312 : 312 - (v - 1) * 190, Math.min(1, v))) }), pasos: [[0, 0, 900], [1, 1500, 700], [2, 2300, 0]] }
};

/* ---------- Aire y agua ----------
   a es de dónde llega el láser: 0 es arriba, por la normal, y 180, por abajo. */
const Fresnel = (n1, n2, a, b) => { const [p, q, u, v] = [n1 * cos(a), n2 * cos(b), n1 * cos(b), n2 * cos(a)]; return (((p - q) / (p + q)) ** 2 + ((v - u) / (v + u)) ** 2) / 2; };
// Dónde va el número de un ángulo: entre su rayo y la normal si cabe; si no, del otro lado del rayo.
const junto = (b, g, cabe) => Math.abs(g - b) >= cabe ? (b + g) / 2 : g + signo(g - b || 1) * cabe * .55;
const medio = {
  inicio: { a: -50, n: 1.33, nombres: false }, caja: dos,
  arma: (capa, e0) => {
    const X = 200, Y = 206, R = 116, F = 186; recta(capa, 4, Y, 392, 202, 'luz-agua'); linea(capa, 4, Y, 396, Y, 'luz-agua__linea'); linea(capa, X, 12, X, 400, 'fg-linea fg-linea--punteada'); const medios = [rotulo(capa, 18, 34, 'aire', 'fg-t--tenue'), rotulo(capa, 18, 394, 'agua', 'fg-t--tenue')];
    const ri = rayo(capa), rr = rayo(capa), rt = rayo(capa), A = [arco(capa), arco(capa), arco(capa, 'luz-arco--tenue')], T = [0, 1, 2].map(i => rotulo(capa, 0, 0, '', i > 1 ? '' : 'fg-t--acento')), D = destellos(capa, 5), la = apuntador(capa), nr = e0.nombres ? [rotulo(capa, 0, 0, 'reflexión', ''), rotulo(capa, 0, 0, 'refracción', '')] : null; let t = 0;
    const mide = ({ a, n }) => { const arr = Math.abs(a) <= 90, n1 = arr ? 1 : n, n2 = arr ? n : 1, u = arr ? Math.abs(a) : 180 - Math.abs(a), s = sen(u) * n1 / n2, w = s < 1 ? asen(s) : null; return { arr, u, w, n1, n2, luz: w === null ? 1 : Fresnel(n1, n2, u, w), sale: w === null ? null : -signo(a) * (arr ? 180 - w : w) }; };
    return {
      pinta: e => {
        const m = mide(e), { a } = e, P = polar(X, Y, R, a), Q = polar(X, Y, F, -a); medios.forEach(n => pon(n, a > 0 ? { x: 382, 'text-anchor': 'end' } : { x: 18, 'text-anchor': 'start' })); la(P[0], P[1], a); seg(ri, P, [X, Y]); seg(rr, [X, Y], Q); pon(rr, { opacity: r2(Math.max(.3, m.luz ** .45)) }); ver(rt, m.w !== null); const base = m.arr ? 0 : 180 * signo(a), otra = m.arr ? 180 : 0;
        A[0](X, Y, 50, base, a); A[2](X, Y, 50, -base, -a); escribe(T[0], m.u > 3 ? `${num(m.u, 0)}°` : ''); { const [x, y] = polar(X, Y, 74, junto(base, a, 33)); pon(T[0], { x: r1(x), y: r1(y + 7) }); } escribe(T[2], m.u > 3 && !nr ? `${num(m.u, 0)}°` : ''); { const [x, y] = polar(X, Y, 74, -junto(base, a, 33)); pon(T[2], { x: r1(x), y: r1(y + 7) }); }
        if (m.w !== null) { const S = polar(X, Y, nr ? 150 : F, m.sale); seg(rt, [X, Y], S); const b = otra * signo(m.sale || 1); A[1](X, Y, 50, b, m.sale); escribe(T[1], m.w > 3 ? `${num(m.w, 0)}°` : ''); const [x, y] = polar(X, Y, 78, junto(b, m.sale || b, 32)); pon(T[1], { x: r1(x), y: r1(y + 7) }); } else { A[1](X, Y, 50, 0, 0); escribe(T[1], ''); }
        if (nr) { const pega = (n, q, chico, arriba, lado) => pon(n, chico ? { x: r1(q[0] + lado * 11), y: r1(q[1] + 7), 'text-anchor': lado > 0 ? 'start' : 'end' } : { x: r1(clamp(q[0], 60, 340)), y: r1(clamp(q[1] + (arriba ? -14 : 28), 26, 394)), 'text-anchor': 'middle' }), lado = -signo(a || -1); pega(nr[0], polar(X, Y, F, -a), m.u < 30, m.arr, lado); ver(nr[1], m.w !== null); if (m.w !== null) pega(nr[1], polar(X, Y, 150, m.sale), m.w < 28, !m.arr, lado); }
        const v = [110 / m.n1, 110 / m.n2]; D([[P, [X, Y], v[0]], m.w === null ? [[X, Y], Q, v[0]] : [[X, Y], polar(X, Y, nr ? 150 : F, m.sale), v[1]]], t, .8);
      },
      corre: (e, s) => { t += s; return true; },
      asas: [{ nombre: 'El láser', clase: 'luz-asa', en: ({ a }) => polar(X, Y, R + 42, a), r: 28, zona: { x: -46, y: -46, width: 92, height: 92 }, dicho: e => { const m = mide(e); return `llega a ${num(m.u, 0)} grados; ${m.w === null ? 'se refleja toda' : `sigue a ${num(m.w, 0)}`}`; }, mueve: (e, x, y) => { let a = Math.atan2(x - X, Y - y) * GR; const b = Math.abs(a); if (b > 82 && b < 98) a = signo(a) * (b < 90 ? 82 : 98); return { a: r1(imana(a, [-60, -50, -40, -30, 0, 30, 40, 50, 60, 180, -180], 1.4)) }; }, pasa: ({ a }, d) => { let b = Math.round(a / 10) * 10 + d * 10; if (Math.abs(b) === 90) b += d * 10; return { a: b > 180 ? b - 360 : b < -180 ? b + 360 : b }; } }]
    };
  },
  dice: ({ a, n }) => { const arr = Math.abs(a) <= 90, u = arr ? Math.abs(a) : 180 - Math.abs(a), s = arr ? sen(u) / n : sen(u) * n; return { de: arr ? 'Del aire al agua' : 'Del agua al aire', que: u < 1 ? 'no se desvía' : s >= 1 ? 'se refleja toda' : arr ? `se acerca: ${num(u, 0)}° → ${num(asen(s), 0)}°` : `se aleja: ${num(u, 0)}° → ${num(asen(s), 0)}°` }; },
  todos: () => [{ a: 150 }, { a: -50 }],
  guion: { de: () => -50, pone: a => ({ a: r1(a) }), pasos: [[-50, 0, 2200], [-20, 1300, 900], [-68, 1700, 1100], [-50, 900, 0]] }
};

/* ---------- El láser y el espejo, con su gráfica ---------- */
const ES = {
  tele: { caja: [0, 0, 1000, 562.5], O: [340, 474], R: 234, x: [64, 616], g: [716, 432, 226, 210] },
  lee: { caja: [40, 138, 940, 372], O: [340, 474], R: 234, x: [64, 616], g: [716, 432, 226, 210] },
  cel: { caja: [0, 0, 560, 372], O: [178, 338], R: 176, x: [4, 352], g: [426, 300, 124, 150] }
};
const espejo = {
  inicio: { a: -20, p: [] }, caja: m => ES[m].caja,
  arma: (capa, e0, m) => {
    const { O: [X, Y], R, x: [xa, xb], g: [gx, gy, gw, gh] } = ES[m], c = m === 'cel', nu = []; traza(capa, `M${X - R} ${Y}A${R} ${R} 0 0 1 ${X + R} ${Y}`, 'luz-transportador'); for (let g = -80; g <= 80; g += 10) { const a = polar(X, Y, R, g), b = polar(X, Y, R - (g % 20 ? 8 : 14), g); linea(capa, r1(a[0]), r1(a[1]), r1(b[0]), r1(b[1]), 'fg-eje'); if (g % 20 === 0 && g) { const [x, y] = polar(X, Y, R - (c ? 32 : 34), g); nu.push([g, rotulo(capa, r1(x), r1(y + 6), `${Math.abs(g)}°`, 'fg-t--num')]); } }
    recta(capa, xa, Y, xb - xa, 12, 'luz-espejo'); { const D = []; for (let x = xa + 8; x < xb; x += 14) D.push(`M${x} ${Y + 12}l-8 11`); traza(capa, D.join(''), 'luz-espejo__atras'); } linea(capa, X, Y, X, Y - R - (c ? 24 : 14), 'fg-linea fg-linea--punteada'); const no = rotulo(capa, X + 10, Y - R - (c ? 20 : 8), 'normal', 'fg-t--romano', { 'text-anchor': 'start' });
    const ri = rayo(capa), rr = rayo(capa), A = [arco(capa), arco(capa)], T = [0, 1].map(() => rotulo(capa, 0, 0, '', 'fg-t--acento luz-t--grande')), D = destellos(capa, 9), la = apuntador(capa), q = c ? 62 : 84, mx = c ? [30, 60] : [20, 40, 60, 80], G = ejes(capa, { x: gx, y: gy, w: gw, h: gh, X: 80, Y: 80, mx, my: mx, nx: 'al llegar', ny: 'al salir', fx: v => `${v}°`, fy: v => `${v}°` });
    linea(capa, G.px(0), G.py(0), G.px(80), G.py(80), 'luz-recta'); const pu = [20, 40, 60].map(v => circulo(capa, G.px(v), G.py(v), 5.5, 'luz-punto')), pm = circulo(capa, 0, 0, 8, 'luz-punto luz-punto--manda'); let t = 0;
    return {
      pinta: ({ a, p }) => { const P = polar(X, Y, R + 6, a), Q = polar(X, Y, R + (c ? 20 : 56), -a), u = Math.abs(a); la(P[0], P[1], a); seg(ri, P, [X, Y]); seg(rr, [X, Y], Q); ver(no, a < (c ? -15 : -18.5) || a > (c ? 30 : 22)); nu.forEach(([g, n]) => ver(n, Math.abs(Math.abs(g) - u) > 7)); [a, -a].forEach((g, i) => { A[i](X, Y, q, 0, g); const cabe = c ? 36 : 28, [x, y] = polar(X, Y, q + (c ? 26 : 32), u >= cabe ? g / 2 : g + signo(g || (i ? 1 : -1)) * cabe * .58); escribe(T[i], `${num(u, 0)}°`); pon(T[i], { x: r1(x), y: r1(y + 8) }); }); pon(pm, { cx: r1(G.px(u)), cy: r1(G.py(u)) }); pu.forEach((n, i) => ver(n, p.includes([20, 40, 60][i]))); D([[P, [X, Y], 190], [[X, Y], Q, 190]], t, .36); },
      corre: (e, s) => { t += s; const u = Math.round(Math.abs(e.a) * 10) / 10; return [20, 40, 60].includes(u) && !e.p.includes(u) ? { p: [...e.p, u] } : true; },
      asas: [{ nombre: 'El láser', clase: 'luz-asa', en: ({ a }) => polar(X, Y, R + 48, a), r: 22, zona: { x: -48, y: -48, width: 96, height: 96 }, dicho: ({ a }) => `llega a ${num(Math.abs(a), 0)} grados y sale a ${num(Math.abs(a), 0)}`, mueve: (e, x, y) => ({ a: r1(imana(clamp(Math.atan2(x - X, Math.max(1, Y - y)) * GR, -78, 78), [-60, -40, -20, 0, 20, 40, 60], 1.6)) }), pasa: ({ a }, d) => ({ a: clamp(Math.round(a / 10) * 10 + d * 10, -70, 70) }) }]
    };
  },
  dice: ({ a }) => { const u = num(Math.abs(a), 0); return { estado: +u ? `Llega a ${u}° de la normal y sale a ${u}°.` : 'Llega por la normal y regresa por la normal.' }; },
  todos: () => [{ a: -40 }],
  guion: { de: () => -20, pone: a => ({ a: r1(a) }), pasos: [[-20, 0, 1800], [-40, 1300, 1700], [-60, 1300, 0]] }
};

/* ---------- Un bloque de vidrio de caras paralelas ---------- */
const VI = {
  tele: { caja: [0, 0, 1000, 562.5], O: [450, 338], T: 112, x: [40, 960], R: 104, sale: 54, L: 780 },
  lee: { caja: [30, 136, 940, 376], O: [450, 338], T: 112, x: [40, 960], R: 104, sale: 54, L: 780 },
  cel: { caja: [0, 0, 560, 430], O: [214, 214], T: 130, x: [6, 554], R: 128, sale: 78, L: 452 }
};
const vidrio = {
  inicio: { a: 0, n: 1.5 }, caja: m => VI[m].caja,
  arma: (capa, e0, m) => {
    const { O: [X, Y], T, x: [xa, xb], R, sale, L } = VI[m], B = Y + T; recta(capa, xa, Y, xb - xa, T, 'luz-vidrio', { rx: 3 }); rotulo(capa, L, Y - 58, 'aire', ''); rotulo(capa, L, Y - 28, '3 × 10^8 m/s', 'luz-t--grande'); rotulo(capa, L, Y + 46, 'vidrio, n = 1.5', ''); rotulo(capa, L, Y + 78, '2 × 10^8 m/s', 'luz-t--grande');
    linea(capa, X, Y - R + 18, X, Y + 92, 'fg-linea fg-linea--punteada'); const n2 = linea(capa, 0, B - 50, 0, B + sale, 'fg-linea fg-linea--punteada'), recto = linea(capa, 0, 0, 0, 0, 'luz-recto'), ra = rayo(capa), rb = rayo(capa), rc = rayo(capa), A = [0, 1, 2].map(() => arco(capa)), Tt = [0, 1, 2].map(() => rotulo(capa, 0, 0, '', 'fg-t--acento')), D = destellos(capa, 9), la = apuntador(capa); let t = 0;
    return {
      pinta: ({ a, n }) => {
        const u = Math.abs(a), s = signo(-a), w = asen(sen(u) / n), P = polar(X, Y, R, a), x2 = X + s * T * Math.tan(w / GR), k = sale * Math.tan(u / GR), Q = [x2 + s * k, B + sale]; la(P[0], P[1], a); seg(ra, P, [X, Y]); seg(rb, [X, Y], [x2, B]); seg(rc, [x2, B], Q); const xr = X + s * T * Math.tan(u / GR); ver(recto, u > 2); seg(recto, [X, Y], [xr + s * k, B + sale]); pon(n2, { x1: r1(x2), x2: r1(x2) });
        A[0](X, Y, 46, 0, a); A[1](X, Y, 58, 180 * s, s * (180 - w)); A[2](x2, B, 40, 180 * s, s * (180 - u)); [[X, Y - 34, u], [X, Y + 62, w], [x2, B + 44, u]].forEach(([x, y, v], i) => { escribe(Tt[i], u > 3 ? `${num(v, 0)}°` : ''); pon(Tt[i], { x: r1(x + (i ? -s : s) * 28), y }); });
        D([[P, [X, Y], 150], [[X, Y], [x2, B], 150 / n], [[x2, B], Q, 150]], t, .32);
      },
      corre: (e, s) => { t += s; return true; },
      asas: [{ nombre: 'El láser', clase: 'luz-asa', en: ({ a }) => polar(X, Y, R + 42, a), r: 22, zona: { x: -48, y: -48, width: 96, height: 96 }, dicho: ({ a, n }) => `afuera, ${num(Math.abs(a), 0)} grados; en el vidrio, ${num(asen(sen(Math.abs(a)) / n), 0)}`, mueve: (e, x, y) => ({ a: r1(imana(clamp(Math.atan2(x - X, Math.max(1, Y - y)) * GR, -66, 66), [-60, -50, -30, 0, 30, 50, 60], 1.6)) }), pasa: ({ a }, d) => ({ a: clamp(Math.round(a / 10) * 10 + d * 10, -60, 60) }) }]
    };
  },
  dice: ({ a, n }) => { const u = +num(Math.abs(a), 0); return { estado: u ? `Llega a ${u}°, en el vidrio va a ≈&nbsp;${num(asen(sen(Math.abs(a)) / n), 0)}° y sale a ${u}°.` : 'De frente no se desvía: sólo va más lenta.' }; },
  todos: () => [{ a: -50 }],
  guion: { de: () => 0, pone: a => ({ a: r1(a) }), pasos: [[0, 0, 2000], [-30, 1500, 2100], [-50, 1200, 0]] }
};

/* ---------- 7.5 vueltas a la Tierra en un segundo ----------
   40,000 km por vuelta. Va en tiempo real; cada vuelta se dibuja un poco más afuera, para que se vean todas. */
const vueltas = {
  inicio: { t: 1 }, caja: dos,
  arma: capa => {
    const X = 200, Y = 178, R = 104, p = v => { const g = v * 360; return polar(X, Y, 115 + 6 * v, g); }; foto(capa, 'tierra', X - R, Y - R, 2 * R, 2 * R); const c = traza(capa, '', 'luz-vuelta'), b = circulo(capa, 0, 0, 9, 'luz-destello luz-destello--grande'), a = rotulo(capa, 200, 376, '', 'fg-t--acento luz-t--grande'), k = rotulo(capa, 200, 404, '', '');
    return {
      pinta: ({ t }) => { const v = 7.5 * t, P = []; for (let q = 0; q < v; q += 1 / 48) P.push(p(q)); P.push(p(v)); pon(c, { d: P.length > 1 ? camino(...P) : null }); const [x, y] = p(v); pon(b, { cx: r1(x), cy: r1(y) }); escribe(a, `${num(v)} vueltas`); escribe(k, `${num(t, 2)} s: ${miles(3e5 * t)} km`); },
      asas: [{ nombre: 'El destello', clase: 'luz-asa', en: ({ t }) => p(7.5 * t), r: 16, zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ t }) => `${num(7.5 * t)} vueltas en ${num(t, 2)} segundos`, mueve: ({ t }, x, y) => { const v = 7.5 * t, g = (Math.atan2(x - X, Y - y) * GR / 360 + 1) % 1; let d = g - v % 1; if (d > .5) d--; if (d < -.5) d++; const w = clamp(v + d, 0, 7.5); return { t: w > 7.47 ? 1 : r2(w / 7.5 * 10) / 10 }; }, pasa: ({ t }, d) => ({ t: clamp(r2(t + d * .1), 0, 1) }) }]
    };
  },
  guion: { de: () => 0, lineal: true, pone: t => ({ t }), pasos: [[0, 0, 900], [1, 1000, 1500], [0, 1, 700], [1, 1000, 0]] }
};

/* ---------- Lo que tarda la luz, en tiempo real ----------
   Los tamaños y las distancias no van a escala; los tiempos, sí: 500 s desde el Sol y 1.28 s desde la Luna. */
const viaje = {
  inicio: {}, caja: dos,
  arma: capa => {
    foto(capa, 'sol', 0, 26, 122, 120); foto(capa, 'tierra', 356, 65, 42, 42); foto(capa, 'tierra', 6, 250, 92, 92); foto(capa, 'luna', 360, 279, 34, 34); const f = (x1, x2, y) => linea(capa, x1, y, x2, y, 'luz-camino'); f(130, 348, 86); f(352, 106, 296); const u = linea(capa, 130, 86, 130, 86, 'luz-rayo'), v = linea(capa, 352, 296, 352, 296, 'luz-rayo'), a = circulo(capa, 130, 86, 8, 'luz-destello luz-destello--grande'), b = circulo(capa, 352, 296, 8, 'luz-destello luz-destello--grande');
    rotulo(capa, 239, 60, '500 s', 'fg-t--acento luz-t--grande'); const k = rotulo(capa, 239, 122, '', ''); rotulo(capa, 229, 268, '1.28 s', 'fg-t--acento luz-t--grande'); const q = rotulo(capa, 229, 332, '', ''); let t = 0;
    return { pinta: () => { const x = 130 + 218 * Math.min(1, t / 500), s = t % 2.3, h = Math.min(1, s / 1.28), y = 352 - 246 * h; pon(a, { cx: r1(x) }); pon(u, { x2: r1(x) }); pon(b, { cx: r1(y) }); pon(v, { x2: r1(y) }); escribe(k, `va en ${Math.floor(Math.min(500, t))} s`); escribe(q, h < 1 ? '' : 'llegó'); }, corre: (e, s) => { t += s; return true; } };
  }
};

/* ---------- c = λf ----------
   Todas corren igual. Los dos puntos están separados una longitud de onda: suben y bajan juntos. */
const onda = {
  inicio: { que: 'radio', l: 3 }, caja: dos,
  arma: (capa, e0) => {
    const V = e0.que === 'visible', X = 24, U = V ? .2 : 58, Y = 128, A = 62, Z = V ? 318 : 292, fin = 380, w = traza(capa, '', 'luz-onda'), gu = traza(capa, '', 'fg-linea fg-linea--punteada'), P = [0, 1].map(() => circulo(capa, 0, 0, 8, 'luz-punto luz-punto--manda')), c = cota(capa, { dy: 30, letra: 'fg-t--acento luz-t--grande' }), mx = l => V ? X + 8 + (l - 400) / 350 * 336 : X + l * U; let t = 0; capa.insertBefore(linea(capa, X, Y, fin, Y, 'fg-linea fg-linea--punteada'), capa.firstChild);
    if (V) { recta(capa, X + 8, Z, 336, 40, 'luz-franja', { fill: arcoiris(capa), rx: 3 }); for (const l of [400, 500, 600, 700]) rotulo(capa, mx(l), Z + 66, `${l}${l === 700 ? ' nm' : ''}`, 'fg-t--num'); } else { linea(capa, X, Z, X + 6 * U, Z, 'fg-eje'); for (let k = 0; k <= 6; k++) { linea(capa, X + k * U, Z, X + k * U, Z + 9, 'fg-eje'); rotulo(capa, X + k * U, Z + 31, `${k}`, 'fg-t--num'); } rotulo(capa, X + 6 * U, Z + 58, 'metros', 'fg-t--eje', { 'text-anchor': 'end' }); }
    return {
      pinta: ({ l }) => { const L = l * U, y = x => Y - A * Math.sin(2 * Math.PI * (x - X - t * 70) / L), Q = []; for (let x = X; x <= fin; x += 3) Q.push([x, y(x)]); pon(w, { d: camino(...Q), style: V ? `stroke:${tono(l)}` : null }); P.forEach((q, i) => pon(q, { cx: r1(X + i * L), cy: r1(y(X + i * L)) })); pon(gu, { d: `M${X} ${Y - A - 16}V${Y + A + 34}M${r1(X + L)} ${Y - A - 16}V${Y + A + 34}` }); c(X, Y + A + 30, X + L, Y + A + 30, V ? `${num(l, 0)} nm` : `λ = ${num(l)} m`); },
      corre: (e, s) => { t += s; return true; },
      asas: [{ nombre: 'La longitud de onda', en: ({ l }) => [mx(l), V ? Z + 20 : Z], r: 11, zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ l }) => V ? `${num(l, 0)} nanómetros` : `${num(l)} metros`, mueve: (e, x) => ({ l: V ? Math.round(clamp(400 + (x - X - 8) / 336 * 350, 400, 750)) : r1(imana(clamp((x - X) / U, 1, 6), [1, 2, 3, 4, 5, 6], .1)) }), pasa: ({ l }, d) => ({ l: V ? clamp(Math.round(l / 10) * 10 + d * 10, 400, 750) : clamp(r1(l + d * .5), 1, 6) }) }]
    };
  },
  dice: ({ que, l }) => { const V = que === 'visible', f = 3e8 / (V ? l * 1e-9 : l); return { f: `${diez(f)}&nbsp;Hz`, l: V ? `${num(l, 0)}&nbsp;nm` : `${num(l)}&nbsp;m`, c: `${fr('3 × 10<sup>8</sup>', diez(f))} = ${V ? num(l, 0) + '&nbsp;nm' : num(l) + '&nbsp;m'}` }; },
  todos: ({ que }) => que === 'visible' ? [{ l: 455 }] : [{ l: 4.7 }],
  guion: { de: () => 0, pone: (v, e) => ({ l: e.que === 'visible' ? Math.round(550 + 190 * v) : r1(3 + 2 * v) }), pasos: [[0, 0, 1700], [1, 1700, 1100], [-.6, 2200, 1100], [0, 1300, 0]] }
};

/* ---------- Fotones: llegan de uno en uno y, juntos, hacen las franjas de una onda ----------
   Dos rendijas: la probabilidad es cos²(πx/42) · sinc²(πx/150). */
const MAX = 1500, LLEGAN = (() => { let s = 4242; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, L = []; while (L.length < MAX) { const x = (az() - .5) * 372, q = Math.PI * x / 150, p = Math.cos(Math.PI * x / 42) ** 2 * (Math.abs(q) < 1e-6 ? 1 : (Math.sin(q) / q) ** 2); if (az() < p) L.push(`M${r1(200 + x)} ${r1(266 + az() * 116)}h.01`); } return L; })();
const fotones = {
  inicio: { n: 0 }, caja: dos,
  arma: capa => {
    foto(capa, 'retrato-newton', 26, 0, 150, 212); foto(capa, 'retrato-huygens', 224, 0, 150, 212); rotulo(capa, 101, 240, 'Newton', ''); rotulo(capa, 299, 240, 'Huygens', ''); recta(capa, 8, 258, 384, 132, 'luz-placa', { rx: 4 }); const d = traza(capa, '', 'luz-foton'), b = linea(capa, 8, 390, 8, 390, 'luz-avance'), px = n => 14 + 372 * Math.sqrt(n / MAX);
    return { pinta: ({ n }) => { pon(d, { d: LLEGAN.slice(0, Math.floor(n)).join('') || null }); pon(b, { x2: r1(px(n)) }); }, corre: (e, s) => e.d || e.n >= MAX ? null : { n: Math.min(MAX, e.n + s * (3 + e.n * .75)) }, asas: [{ nombre: 'Cuántos fotones', en: ({ n }) => [px(n), 390], r: 11, zona: { x: -30, y: -26, width: 60, height: 48 }, dicho: ({ n }) => `${Math.floor(n)} fotones`, toma: () => ({ d: true }), suelta: () => ({ d: false }), mueve: (e, x) => ({ n: Math.round(MAX * (clamp((x - 14) / 372, 0, 1)) ** 2) }), pasa: ({ n }, d) => ({ n: clamp(Math.round(n + d * 120), 0, MAX), d: false }) }] };
  }
};

/* ---------- Un espejo que se inclina: la normal se va con él ----------
   l es el ángulo del láser con la vertical; t, lo que se inclina el espejo. */
const gira = {
  inicio: { l: 45, t: 0, conEspejo: false }, caja: dos,
  arma: (capa, e0) => {
    const X = 200, Y = 292, R = 164, e = grupo(capa, X, Y); recta(e, -150, 0, 300, 11, 'luz-espejo'); { const D = []; for (let x = -142; x < 150; x += 14) D.push(`M${x} 11l-7 10`); traza(e, D.join(''), 'luz-espejo__atras'); } linea(e, 0, 0, 0, -196, 'fg-linea fg-linea--punteada'); const nn = rotulo(capa, 0, 0, 'normal', 'fg-t--romano'), ri = rayo(capa), rr = rayo(capa), A = [arco(capa), arco(capa)], T = [0, 1].map(() => rotulo(capa, 0, 0, '', 'fg-t--acento luz-t--grande')), ax = e0.conEspejo ? [arco(capa, 'luz-arco--tenue'), rotulo(capa, 0, 0, '', '')] : null, D = destellos(capa, 6), la = apuntador(capa); let s = 0;
    return {
      pinta: ({ l, t }) => { const u = l + t, sale = l + 2 * t, P = polar(X, Y, R, -l), Q = polar(X, Y, R + 30, sale); lleva(e, X, Y, t); la(P[0], P[1], -l); seg(ri, P, [X, Y]); seg(rr, [X, Y], Q); { const [x, y] = polar(X, Y, 214, t); pon(nn, { x: r1(x), y: r1(y + 4) }); } A[0](X, Y, 64, t, -l); A[1](X, Y, 64, t, sale); [-l, sale].map(g => junto(t, g, 34)).forEach((g, i) => { const [x, y] = polar(X, Y, 96, g); escribe(T[i], `${num(u, 0)}°`); pon(T[i], { x: r1(x), y: r1(y + 8) }); }); if (ax) { ax[0](X, Y, 88, -90, -l); const [x, y] = polar(X, Y, 116, -(90 + l) / 2); escribe(ax[1], `${num(90 - l, 0)}°`); pon(ax[1], { x: r1(x), y: r1(y + 5) }); } D([[P, [X, Y], 130], [[X, Y], Q, 130]], s, .5); },
      corre: (q, d) => { s += d; return true; },
      asas: [{ nombre: 'El espejo', en: ({ t }) => polar(X, Y, 150, 90 + t), r: 11, zona: { x: -34, y: -40, width: 68, height: 80 }, dicho: ({ l, t }) => `llega a ${num(l + t, 0)} grados y sale a ${num(l + t, 0)}`, mueve: (q, x, y) => ({ t: r1(imana(clamp(Math.atan2(y - Y, Math.max(20, x - X)) * GR, -30, 20), [-20, -10, 0, 10, 20], 1.2)) }), pasa: ({ t }, d) => ({ t: clamp(Math.round(t) - d * 5, -30, 20) }) }]
    };
  },
  dice: ({ l, t }) => { const u = num(l + t, 0); return { i: `${u}° = ${u}°` }; },
  guion: { de: () => 0, pone: t => ({ t: r1(t) }), pasos: [[0, 0, 1500], [-20, 1700, 1100], [15, 2200, 0]] }
};

/* ---------- De lisa a rugosa ----------
   Cada pedacito de la superficie tiene su propia normal, y en cada uno se cumple θ_r = θ_i. */
const LADO = [14, -19, 9, 21, -16, -8, 22, -21, 6];
const rugosa = {
  inicio: { k: 0 }, caja: dos,
  arma: capa => {
    const W = 27, X0 = 96, Y = 262, LL = 36, su = traza(capa, '', 'luz-papel'), or = traza(capa, '', 'luz-papel__orilla'), I = LADO.map(() => rayo(capa, 'luz-rayo--fino')), F = LADO.map(() => flecha(capa, 'tz-flecha tz-flecha--fina', 12)); linea(capa, 74, 382, 306, 382, 'luz-riel'); rotulo(capa, 50, 388, 'lisa', '', { 'text-anchor': 'end' }); rotulo(capa, 330, 388, 'rugosa', '', { 'text-anchor': 'start' });
    return {
      pinta: ({ k }) => { let y = Y; const P = [[X0, y]]; LADO.forEach((g, i) => { y += W * Math.tan(g * k / GR); P.push([X0 + W * (i + 1), y]); }); pon(or, { d: camino(...P) }); pon(su, { d: `${camino(...P)}V330H${X0}Z` }); LADO.forEach((g, i) => { const x = X0 + W * (i + .5), h = (P[i][1] + P[i + 1][1]) / 2, a = [x, h], s = LL + 2 * g * k; seg(I[i], [x - 146 * Math.tan(LL / GR), h - 146], a); const q = polar(x, h, 100, s); F[i](x, h, q[0], q[1]); }); },
      asas: [{ nombre: 'Qué tan rugosa', en: ({ k }) => [74 + 232 * k, 382], r: 11, zona: { x: -34, y: -30, width: 68, height: 58 }, dicho: ({ k }) => k < .05 ? 'lisa' : `rugosa, ${num(100 * k, 0)} por ciento`, mueve: (e, x) => ({ k: r2(clamp((x - 74) / 232, 0, 1)) }), pasa: ({ k }, d) => ({ k: clamp(r2(k + d * .1), 0, 1) }) }]
    };
  },
  guion: { de: () => 0, pone: k => ({ k: r2(k) }), pasos: [[0, 0, 1500], [1, 2800, 0]] }
};

/* ---------- Tu imagen en un espejo plano ----------
   La estudiante mide 1.6 m. El rayo que le deja ver su zapato sale del zapato, rebota y llega a su ojo; ella lo sigue
   derecho, hasta donde está el zapato de su imagen. */
const PL = { X: 200, B: 370, U: 142, H: 1.6, eje: 104 };
const plano = {
  inicio: { d: 1 }, caja: dos,
  arma: capa => {
    const { X, B, U, H, eje } = PL, h = H * U, k = h / 996, w = 225 * k, o = grupo(capa), r = grupo(capa); foto(o, 'estudiante-perfil', -eje * k, B - h, w, 1000 * k); foto(r, 'estudiante-perfil', -eje * k, B - h, w, 1000 * k, { transform: 'scale(-1 1)', opacity: .5 }); linea(capa, 4, B, 396, B, 'luz-piso'); recta(capa, X, 88, 8, B - 88, 'luz-espejo'); { const D = []; for (let y = 98; y < B; y += 14) D.push(`M${X + 8} ${y}l9 -7`); traza(capa, D.join(''), 'luz-espejo__atras'); }
    const v = linea(capa, 0, 0, 0, 0, 'luz-recto'), a = rayo(capa), b = rayo(capa), c1 = cota(capa, { dy: 28, letra: 'fg-t--acento luz-t--grande' }), c2 = cota(capa, { dy: 28, letra: 'fg-t--acento luz-t--grande' });
    return {
      pinta: ({ d }) => { const x = X - d * U; lleva(o, x, 0); lleva(r, 2 * X - x, 0); const ojo = [x + (184 - eje) * k, B - h + 74 * k], pie = [x + (212 - eje) * k, B - h + 962 * k], pi = [2 * X - pie[0], pie[1]], f = (X - ojo[0]) / (pi[0] - ojo[0]), M = [X, ojo[1] + (pi[1] - ojo[1]) * f]; seg(a, pie, M); seg(b, M, ojo); seg(v, M, pi); c1(x, B + 16, X - 1, B + 16, `${num(d, 2)} m`); c2(X + 1, B + 16, 2 * X - x, B + 16, `${num(d, 2)} m`); pon(c1.g.lastChild, { x: r1(Math.min((x + X) / 2, X - 47)) }); pon(c2.g.lastChild, { x: r1(Math.max((3 * X - x) / 2, X + 49)) }); },
      asas: [{ nombre: 'Tú', clase: 'luz-asa', en: ({ d }) => [X - d * U, B - h / 2], r: 30, zona: { x: -40, y: -h / 2, width: 80, height: h }, dicho: ({ d }) => `a ${num(d, 2)} metros del espejo; tu imagen, a ${num(2 * d, 2)} de ti`, mueve: (e, x) => ({ d: r2(imana(clamp((X - x) / U, .36, 1.12), [.5, 1], .03)) }), pasa: ({ d }, s) => ({ d: clamp(r2(d - s * .1), .4, 1.1) }) }]
    };
  },
  dice: ({ d }) => ({ a: `a ${num(d, 2)}&nbsp;m del espejo`, b: `${num(d, 2)}&nbsp;m detrás:<br>a ${num(2 * d, 2)}&nbsp;m de ti` }),
  todos: () => [{ d: .75 }],
  guion: { de: () => 1, pone: d => ({ d: r2(d) }), pasos: [[1, 0, 1500], [.5, 1900, 1100], [1, 1900, 0]] }
};

/* ---------- La parábola y la elipse ----------
   Los caminos miden lo mismo: por eso todos los destellos llegan juntos al foco. */
const CU = { X: 200, V: 176, f: 42, Y: 308, a: 160, b: 88 };
const curvos = {
  inicio: { x: 75, g: 38 }, caja: dos,
  arma: capa => {
    const { X, V, f, Y, a, b } = CU, c = Math.sqrt(a * a - b * b), y = x => V - x * x / 4 / f, P = []; for (let x = -136; x <= 136; x += 8) P.push([X + x, y(x)]); traza(capa, camino(...P), 'luz-curvo'); crea('ellipse', { cx: X, cy: Y, rx: a, ry: b, class: 'luz-curvo' }, capa);
    const XS = [-120, -90, -60, -30, 30, 60, 90, 120], GS = Array.from({ length: 14 }, (_, i) => i * 360 / 14 + 8), pega = g => { const u = Math.cos(g / GR), w = Math.sin(g / GR), F = -c, A = u * u / a / a + w * w / b / b, B = 2 * F * u / a / a, C = F * F / a / a - 1, s = (-B + Math.sqrt(B * B - 4 * A * C)) / 2 / A; return [X + F + s * u, Y + s * w]; };
    XS.forEach(x => traza(capa, `M${X + x} 12V${r1(y(x))}L${X} ${V - f}`, 'luz-rayo luz-rayo--suave')); GS.forEach(g => { const q = pega(g); traza(capa, `M${r1(X - c)} ${Y}L${r1(q[0])} ${r1(q[1])}L${r1(X + c)} ${Y}`, 'luz-rayo luz-rayo--suave'); });
    const u = traza(capa, '', 'luz-rayo'), w = traza(capa, '', 'luz-rayo'), D1 = XS.map(() => circulo(capa, 0, 0, 4.5, 'luz-destello')), D2 = GS.map(() => circulo(capa, 0, 0, 4.5, 'luz-destello')), f1 = circulo(capa, X, V - f, 7, 'luz-foco1'), f2 = circulo(capa, X + c, Y, 7, 'luz-foco1'); circulo(capa, X - c, Y, 7, 'luz-foco1'); rotulo(capa, X, V - f + 27, 'foco', 'fg-t--tenue'); rotulo(capa, X - c - 9, Y + 30, 'un foco', 'fg-t--tenue', { 'text-anchor': 'start' }); rotulo(capa, X + c + 9, Y + 30, 'el otro', 'fg-t--tenue', { 'text-anchor': 'end' }); let t = 0;
    const va = (n, R, s) => { let q = s; for (let i = 0; i < R.length - 1; i++) { const L = Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]); if (q <= L) { pon(n, { cx: r1(mezcla(R[i][0], R[i + 1][0], q / L)), cy: r1(mezcla(R[i][1], R[i + 1][1], q / L)) }); return; } q -= L; } const z = R[R.length - 1]; pon(n, { cx: r1(z[0]), cy: r1(z[1]) }); };
    return {
      pinta: e => { const q = pega(e.g); pon(u, { d: `M${r1(X + e.x)} 12V${r1(y(e.x))}L${X} ${V - f}` }); pon(w, { d: `M${r1(X - c)} ${Y}L${r1(q[0])} ${r1(q[1])}L${r1(X + c)} ${Y}` }); const s = t % 4 * 110, L1 = V + f - 12, L2 = 2 * a; XS.forEach((x, i) => { ver(D1[i], s < L1); va(D1[i], [[X + x, 12], [X + x, y(x)], [X, V - f]], s); }); GS.forEach((g, i) => { ver(D2[i], s < L2); va(D2[i], [[X - c, Y], pega(g), [X + c, Y]], s); }); pon(f1, { r: s > L1 && s < L1 + 34 ? 12 : 7 }); pon(f2, { r: s > L2 && s < L2 + 34 ? 12 : 7 }); },
      corre: (e, s) => { t += s; return true; },
      asas: [{ nombre: 'Un rayo en la parábola', en: ({ x }) => [X + x, y(x)], r: 10, mueve: (e, x) => ({ x: r1(clamp(x - X, -124, 124)) }), pasa: ({ x }, d) => ({ x: clamp(x + d * 12, -124, 124) }) }, { nombre: 'Un rayo en la elipse', en: ({ g }) => pega(g), r: 10, mueve: (e, x, q) => ({ g: r1(Math.atan2(q - Y, x - X + c) * GR) }), pasa: ({ g }, d) => ({ g: (g + d * 10) % 360 }) }]
    };
  }
};

/* ---------- Por qué se desvía: las crestas ----------
   Llegan a 40° de la normal. En la frontera cada cresta sigue unida; adentro va más lenta, quedan más juntas y giran. */
const NN = [[1, 'aire'], [1.33, 'agua'], [1.5, 'vidrio'], [2.42, 'diamante']];
const frentes = {
  inicio: { n: 1.5 }, caja: dos,
  arma: (capa, e0) => {
    const X = 200, Y = 156, L = 34, U = 40, id = ++ids, d = crea('defs', {}, capa); recta(crea('clipPath', { id: `fr1-${id}` }, d), 10, 6, 190, 300); recta(crea('clipPath', { id: `fr2-${id}` }, d), 200, 6, 190, 300); recta(capa, 200, 6, 190, 300, 'luz-vidrio'); const g1 = crea('g', { 'clip-path': `url(#fr1-${id})` }, capa), g2 = crea('g', { 'clip-path': `url(#fr2-${id})` }, capa), A = Array.from({ length: 13 }, () => linea(g1, 0, 0, 0, 0, 'luz-cresta')), B = Array.from({ length: 26 }, () => linea(g2, 0, 0, 0, 0, 'luz-cresta')); linea(capa, 200, 6, 200, 306, 'luz-agua__linea'); linea(capa, 14, Y, 386, Y, 'fg-linea fg-linea--punteada'); const r = rayo(capa), F = flecha(capa, 'tz-flecha', 18), T = [0, 1].map(() => rotulo(capa, 0, 0, '', 'fg-t--acento luz-t--grande')), M = [arco(capa), arco(capa)], px = n => 40 + (n - 1) / 1.42 * 320; let t = 0;
    if (!e0.fijo) linea(capa, 40, 344, 360, 344, 'luz-riel'); for (const [n, s] of e0.fijo ? [] : NN) { linea(capa, px(n), 338, px(n), 350, 'fg-eje'); rotulo(capa, px(n), 376, `${n}`, 'fg-t--num'); rotulo(capa, px(n) + (n === 1.33 ? -8 : n === 1.5 ? 10 : n > 2 ? -12 : 0), 400, s, 'fg-t--chico'); }
    const pinta1 = (N, g, l, k0, p) => N.forEach((n, i) => { const f = (i + k0 + p) * l, x = X + f * cos(g), y = Y + f * sen(g); seg(n, [x - 400 * sen(g), y + 400 * cos(g)], [x + 400 * sen(g), y - 400 * cos(g)]); });
    return {
      pinta: ({ n }) => { const w = asen(sen(U) / n), p = t * 1.5 % 1; pinta1(A, U, L, -9, p); pinta1(B, w, L / n, -11, p); seg(r, [X - 170 * cos(U), Y - 170 * sen(U)], [X, Y]); F(X, Y, X + 176 * cos(w), Y + 176 * sen(w)); M[0](X, Y, 58, -90, -90 + U); M[1](X, Y, 58, 90, 90 + w); [[-90 + U / 2, U], [90 + w / 2, w]].forEach(([g, v], i) => { const [x, y] = polar(X, Y, 90, g); escribe(T[i], `${num(v, 0)}°`); pon(T[i], { x: r1(x), y: r1(y + 8) }); }); },
      corre: (e, s) => { t += s; return true; },
      asas: [{ nombre: 'El índice', en: ({ n }) => [px(n), 344], r: 11, zona: { x: -30, y: -32, width: 60, height: 60 }, dicho: ({ n }) => `n = ${num(n, 2)}; la luz va a ${num(3 / n, 2)} por 10 a la 8`, mueve: (e, x) => ({ n: r2(imana(clamp(1 + (x - 40) / 320 * 1.42, 1, 2.42), [1, 1.33, 1.5, 2, 2.42], .025)) }), pasa: ({ n }, d) => { const L = [1, 1.33, 1.5, 2, 2.42], i = L.reduce((a, q, k) => Math.abs(q - n) < Math.abs(L[a] - n) ? k : a, 0); return { n: L[clamp(i + d, 0, 4)] }; } }]
    };
  },
  dice: ({ n }) => ({ v: `v = ${fr('3 × 10<sup>8</sup>', num(n, 2))} ${Math.abs(3 / n - +num(3 / n, 2)) < 1e-6 ? '=' : '≈'} ${num(3 / n, 2)} × 10<sup>8</sup>` }),
  todos: () => [{ n: 1.33 }],
  guion: { de: () => 1, pone: n => ({ n: r2(n) }), pasos: [[1, 0, 1700], [1.5, 1900, 1700], [2.42, 1900, 1500], [1.5, 1500, 0]] }
};

/* ---------- La carrera: cinco materiales, la misma salida ---------- */
const CA = [['vacío', '1', 1, '3 × 10^8', ''], ['aire', '≈ 1', 1.0003, '≈ 3 × 10^8', ''], ['agua', '≈ 1.33', 1.33, '≈ 2.26 × 10^8', 'luz-agua'], ['vidrio', '≈ 1.5', 1.5, '≈ 2 × 10^8', 'luz-vidrio'], ['diamante', '≈ 2.42', 2.42, '≈ 1.24 × 10^8', 'luz-diamante']];
const CR = { tele: { caja: [0, 0, 1000, 562.5], y: 196, p: 63, h: 46, n: 164, i: 184, x: 282, w: 452, v: 764, cab: 154 }, lee: { caja: [30, 124, 950, 368], y: 196, p: 63, h: 46, n: 164, i: 184, x: 282, w: 452, v: 764, cab: 154 }, cel: { caja: [0, 0, 560, 400], y: 64, p: 66, h: 44, n: 104, i: 114, x: 206, w: 190, v: 406, cab: 22 } };
const carrera = {
  inicio: { t: 1 }, caja: m => CR[m].caja,
  arma: (capa, e0, m) => {
    const o = CR[m], F = CA.map(([s, i, n, v, c], k) => { const y = o.y + k * o.p; recta(capa, o.x, y - o.h / 2, o.w, o.h, `luz-carril ${c}`, { rx: 4 }); rotulo(capa, o.n, y + 8, s, 'luz-t--media', { 'text-anchor': 'end' }); rotulo(capa, o.i, y + 7, i, '', { 'text-anchor': 'start' }); rotulo(capa, o.v, y + 8, v, m === 'cel' ? '' : 'luz-t--media', { 'text-anchor': 'start' }); return { n, r: linea(capa, o.x, y, o.x, y, 'luz-rayo'), b: circulo(capa, o.x, y, 9, 'luz-destello luz-destello--grande') }; }); rotulo(capa, o.i + 8, o.cab, 'n', 'fg-t--eje', { 'text-anchor': 'start' }); rotulo(capa, o.v, o.cab, 'v, en m/s', 'fg-t--eje', { 'text-anchor': 'start' });
    const w = o.w - 12; return { pinta: ({ t }) => F.forEach(f => { const x = r1(o.x + w * t / f.n); pon(f.r, { x2: x }); pon(f.b, { cx: x }); }), asas: [{ nombre: 'El tiempo', clase: 'luz-asa', en: ({ t }) => [o.x + w * t, o.y], r: 16, zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ t }) => `${num(100 * t, 0)} por ciento del camino en el vacío`, mueve: (e, x) => ({ t: r2(clamp((x - o.x) / w, 0, 1) * 10) / 10 }), pasa: ({ t }, d) => ({ t: clamp(r2(t + d * .1), 0, 1) }) }] };
  },
  guion: { de: () => 0, lineal: true, pone: t => ({ t }), pasos: [[0, 0, 900], [1, 2800, 1800], [0, 1, 700], [1, 2800, 0]] }
};

/* ---------- Dónde se ve lo que está en el agua ----------
   Los dos ojos van uno al lado del otro: las prolongaciones de los rayos que les llegan se cruzan arriba del punto de
   verdad, a la profundidad en la que se ve. */
const PO = { S: 176, x: [86, 322], B: 384, T: [196, 380], P: [104, 30], n: 1.33 };
const cruza = (q, o) => { let a = Math.min(q[0], o[0]), b = Math.max(q[0], o[0]); const s = signo(o[0] - q[0]); for (let i = 0; i < 40; i++) { const x = (a + b) / 2, A = Math.abs(o[0] - x), B = Math.abs(x - q[0]), f = A / Math.hypot(A, PO.S - o[1]) - PO.n * B / Math.hypot(B, q[1] - PO.S); if ((f > 0) === (s > 0)) a = x; else b = x; } return (a + b) / 2; };
const seve = (q, o) => { const x = cruza(q, o), m = Math.abs(o[0] - x) / (PO.S - o[1]); return [q[0], m < .02 ? PO.S + (q[1] - PO.S) / PO.n : PO.S + Math.abs(x - q[0]) / m]; };
const popote = {
  inicio: { x: 352, y: 62 }, caja: dos,
  arma: capa => {
    const { S, x: [xa, xb], B, T, P } = PO, k = (S - P[1]) / (T[1] - P[1]), E = [mezcla(P[0], T[0], k), S], en = q => [mezcla(E[0], T[0], q), mezcla(S, T[1], q)]; recta(capa, xa, S, xb - xa, B - S, 'luz-agua'); linea(capa, E[0], S, T[0], T[1], 'luz-popote luz-popote--real'); const fo = traza(capa, '', 'luz-fondo'), ap = traza(capa, '', 'luz-popote'); linea(capa, P[0], P[1], E[0], S, 'luz-popote'); linea(capa, xa, S, xb, S, 'luz-agua__linea'); traza(capa, `M${xa} ${S - 40}V${B}H${xb}V${S - 40}`, 'luz-cristal'); const pr = linea(capa, 0, 0, 0, 0, 'luz-recto'), a = rayo(capa), b = rayo(capa), ojo = grupo(capa), z = grupo(ojo); traza(z, 'M30 3Q12 -20 -13 -17Q-22 0 -12 17Q12 18 30 3Z', 'luz-ojo'); crea('ellipse', { cx: -13.4, cy: 0, rx: 4.8, ry: 11, class: 'luz-ojo__iris' }, z); crea('ellipse', { cx: -15.6, cy: 0, rx: 2.2, ry: 5.4, class: 'luz-ojo__pupila' }, z); traza(z, 'M33 5Q13 -22 -15 -19M-15 -19l-9 -5M-8 -20l-6 -8M0 -20l-3 -9', 'luz-ojo__parpado');
    return {
      pinta: ({ x, y }) => { const o = [x, y], Q = []; for (let i = 0; i <= 10; i++) Q.push(seve(en(Math.max(.02, i / 10)), o)); pon(ap, { d: camino([E[0], S], ...Q) }); const G = []; for (let q = xa + 4; q < xb; q += 12) G.push(seve([q, B], o)); pon(fo, { d: camino(...G.filter(q => q[0] > xa && q[0] < xb)) }); const c = [cruza(T, o), S]; seg(a, T, c); seg(b, c, o); seg(pr, c, Q[10]); lleva(ojo, x, y, Math.atan2(y - S, x - c[0]) * GR); },
      asas: [{ nombre: 'Tu ojo', clase: 'luz-asa', en: ({ x, y }) => [x, y], r: 24, zona: { x: -38, y: -38, width: 76, height: 76 }, mueve: (e, x, y) => ({ x: r1(clamp(x, 214, 378)), y: r1(clamp(y, 24, 104)) }), pasa: (e, d, t) => /Left|Right/.test(t) ? { x: clamp(e.x + d * 12, 214, 378) } : { y: clamp(e.y - d * 10, 24, 104) } }]
    };
  },
  guion: { de: () => 0, pone: v => ({ x: r1(mezcla(226, 352, v)), y: r1(mezcla(30, 62, v)) }), pasos: [[0, 0, 1300], [1, 2600, 0]] }
};

/* ---------- El prisma ----------
   Vidrio SF11 (Schott), con su fórmula de Sellmeier: n = 1.77 para el rojo y 1.84 para el violeta. a es el ángulo con el que
   llega el rayo blanco. */
const nSF11 = l => { const x = (l / 1000) ** 2; return Math.sqrt(1 + 1.73759695 * x / (x - .013188707) + .313747346 * x / (x - .0623068142) + 1.89878101 * x / (x - 155.23629)); };
const dobla = (d, m, n1, n2) => { const r = n1 / n2, c = -(d[0] * m[0] + d[1] * m[1]), k = 1 - r * r * (1 - c * c); if (k < 0) return null; const q = r * c - Math.sqrt(k); return [r * d[0] + q * m[0], r * d[1] + q * m[1]]; };
const prisma = {
  inicio: { a: 62 }, caja: dos,
  arma: capa => {
    const A = [172, 52], L = 210, h = L * Math.sqrt(3) / 2, I = [A[0] - L / 2, A[1] + h], D = [A[0] + L / 2, A[1] + h], E = [mezcla(A[0], I[0], .5), mezcla(A[1], I[1], .5)], n1 = [-cos(30), -sen(30)], n2 = [cos(30), -sen(30)], N = 44, LS = Array.from({ length: N + 1 }, (_, i) => 700 - i * 300 / N), H = LS.slice(1).map((l, i) => traza(capa, '', 'luz-color', { fill: tono((l + LS[i]) / 2) })), J = LS.slice(1).map((l, i) => traza(capa, '', 'luz-color', { fill: tono((l + LS[i]) / 2) })), Z = LS.slice(1).map((l, i) => linea(capa, 0, 0, 0, 0, 'luz-color__pared')), b = linea(capa, 0, 0, E[0], E[1], 'luz-blanco luz-blanco--orilla'), b2 = linea(capa, 0, 0, E[0], E[1], 'luz-blanco'), la = linterna(capa), tr = rotulo(capa, 0, 0, 'rojo', ''), tv = rotulo(capa, 0, 0, 'violeta', ''); linea(capa, r1(E[0] + 60 * n1[0]), r1(E[1] + 60 * n1[1]), r1(E[0] - 44 * n1[0]), r1(E[1] - 44 * n1[1]), 'fg-linea fg-linea--punteada'); traza(capa, 'M396 176L250 404', 'luz-pantalla'); capa.insertBefore(traza(capa, `M${A}L${I.map(r1)}L${D.map(r1)}Z`, 'luz-prisma'), capa.firstChild);
    const toca = (o, d, P, m) => { const s = ((P[0] - o[0]) * m[0] + (P[1] - o[1]) * m[1]) / (d[0] * m[0] + d[1] * m[1]); return [o[0] + d[0] * s, o[1] + d[1] * s]; }, wm = (() => { const x = 396 - 250, y = 176 - 404, q = Math.hypot(x, y); return [y / q, -x / q]; })();
    return {
      pinta: ({ a }) => {
        const g = Math.atan2(n1[1], n1[0]) - a / GR, d = [-Math.cos(g), -Math.sin(g)], S = [E[0] - d[0] * 96, E[1] - d[1] * 96]; seg(b, S, E); seg(b2, S, E); la(S[0], S[1], Math.atan2(-d[0], d[1]) * GR);
        const R = LS.map(l => { const n = nSF11(l), u = dobla(d, n1, 1, n); if (!u) return null; const q = toca(E, u, D, n2), v = dobla(u, [-n2[0], -n2[1]], n, 1); if (!v || q[1] > D[1]) return null; return [q, toca(q, v, [250, 404], wm)]; });
        for (let i = 0; i < N; i++) { const x = R[i], y = R[i + 1], si = x && y && y[1][0] > 240; pon(H[i], { d: x && y ? `M${E.map(r1)}L${x[0].map(r1)}L${y[0].map(r1)}Z` : null }); pon(J[i], { d: si ? `M${x[0].map(r1)}L${x[1].map(r1)}L${y[1].map(r1)}L${y[0].map(r1)}Z` : null }); ver(Z[i], !!si); if (si) { seg(Z[i], x[1], y[1]); pon(Z[i], { stroke: tono((LS[i] + LS[i + 1]) / 2) }); } }
        const u = R[0], v = [...R].reverse().find(q => q && q[1][0] > 240); ver(tr, !!u); ver(tv, !!v); if (u) pon(tr, { x: r1(u[1][0] + 4), y: r1(u[1][1] - 18), 'text-anchor': 'end' }); if (v) pon(tv, { x: r1(v[1][0] - 14), y: r1(v[1][1] + 24), 'text-anchor': 'end' });
      },
      asas: [{ nombre: 'La luz blanca', clase: 'luz-asa', en: ({ a }) => { const g = Math.atan2(n1[1], n1[0]) - a / GR; return [E[0] + Math.cos(g) * 130, E[1] + Math.sin(g) * 130]; }, r: 26, zona: { x: -44, y: -40, width: 88, height: 80 }, dicho: ({ a }) => `llega a ${num(a, 0)} grados`, mueve: (e, x, y) => { let q = (Math.atan2(n1[1], n1[0]) - Math.atan2(y - E[1], x - E[0])) * GR; q = ((q + 180) % 360 + 360) % 360 - 180; return { a: r1(clamp(q, 57.5, 78)) }; }, pasa: ({ a }, d) => ({ a: clamp(r1(a + d * 2), 58, 78) }) }]
    };
  },
  guion: { de: () => 74, pone: a => ({ a: r1(a) }), pasos: [[74, 0, 1100], [59, 2800, 900], [62, 900, 0]] }
};

/* ---------- El espectro, en una sola escala ----------
   Cada marca es diez veces la anterior. Las fronteras son las de la tabla de la hoja. */
const RE = [['gamma', 'rayos gamma', -13, -11], ['rayos-x', 'rayos X', -11, -8], ['ultravioleta', 'ultravioleta', -8, Math.log10(4e-7)], ['visible', 'luz visible', Math.log10(4e-7), Math.log10(7.5e-7)], ['infrarrojo', 'infrarrojo', Math.log10(7.5e-7), -3], ['microondas', 'microondas', -3, 0], ['radio', 'radio', 0, 4]];
const MED = { gamma: [560, 517], 'rayos-x': [531, 560], ultravioleta: [560, 205], visible: [560, 505], infrarrojo: [180, 560], microondas: [560, 364], radio: [223, 560] };
const SP = { tele: { caja: [0, 0, 1000, 562.5], x: 52, w: 896, y: 334, h: 46, f: 158, a: 112, t: 292, o: 452, am: 32 }, lee: { caja: [30, 138, 940, 366], x: 52, w: 896, y: 334, h: 46, f: 158, a: 112, t: 292, o: 452, am: 32 }, cel: { caja: [0, 0, 560, 392], x: 16, w: 528, y: 180, h: 46, f: 6, a: 92, t: 0, o: 316, am: 34 } };
const largo = q => { const u = 10 ** q, [v, s] = u < 1e-6 ? [u * 1e9, 'nm'] : u < 1e-3 ? [u * 1e6, 'µm'] : u < 1e-2 ? [u * 1e3, 'mm'] : u < 1 ? [u * 100, 'cm'] : u < 1e3 ? [u, 'm'] : [u / 1e3, 'km']; return `${v < .01 ? v.toFixed(4).replace(/0+$/, '') : v < 1 ? num(v, 3) : v < 10 ? num(v, 1) : miles(v)}&nbsp;${s}`; };
const espectro = {
  inicio: { q: Math.log10(5.5e-7) }, caja: m => SP[m].caja,
  arma: (capa, e0, m) => {
    const o = SP[m], px = q => o.x + (q + 13) / 17 * o.w, paso = o.w / 7, F = RE.map(([k, s, a, b], i) => { const [w, h] = MED[k], u = Math.min(o.a / h, (paso - 10) / w), cx = o.x + (i + .5) * paso, x = (px(a) + px(b)) / 2, g = crea('g', {}, capa); foto(g, `espectro-${k}`, cx - w * u / 2, o.f + (o.a - h * u) / 2, w * u, h * u); if (o.t) { rotulo(g, cx, o.t, s, ''); if (i !== 3) traza(g, `M${r1(cx)} ${o.t + 10}V${o.t + 18}L${r1(x)} ${o.y - 6}`, 'luz-guia'); } else if (i !== 3) traza(g, `M${r1(cx)} ${o.f + o.a + 6}V${o.f + o.a + 22}L${r1(x)} ${o.y - 6}`, 'luz-guia'); if (i === 3) { const N = 24, y0 = o.t ? o.t + 12 : o.f + o.a + 6, W = paso * .46; for (let j = 0; j < N; j++) { const u0 = j / N, u1 = (j + 1.15) / N; traza(g, `M${r1(cx - W + 2 * W * u0)} ${y0}H${r1(cx - W + 2 * W * u1)}L${r2(mezcla(px(a), px(b), u1))} ${o.y}H${r2(mezcla(px(a), px(b), u0))}Z`, 'luz-color', { fill: tono(400 + 350 * (j + .5) / N) }); } } const f = recta(capa, px(a), o.y, px(b) - px(a), o.h, 'luz-region'); return { g, f, a, b, s }; });
    pon(F[3].f, { class: 'luz-region luz-region--color' }); F[3].f.style.fill = arcoiris(capa); for (const [q, s] of [[-12, '10^{−12} m'], [-9, '1 nm'], [-6, '1 µm'], [-3, '1 mm'], [0, '1 m'], [3, '1 km']]) { linea(capa, px(q), o.y + o.h, px(q), o.y + o.h + 8, 'fg-eje'); rotulo(capa, px(q), o.y + o.h + 29, s, 'fg-t--num'); } const nom = o.t ? null : rotulo(capa, 280, o.y - 16, '', 'fg-t--acento'), cu = linea(capa, 0, o.y - 4, 0, o.o, 'luz-cursor'), w = traza(capa, '', 'luz-onda luz-onda--fina'), W = []; for (let x = o.x; x <= o.x + o.w; x += 1.5) { const s = (x - o.x) / o.w; W.push([x, o.o - o.am * Math.sin(2 * Math.PI * 34 * (1 - Math.exp(-2.9 * s)) / (1 - Math.exp(-2.9)))]); } pon(w, { d: camino(...W) });
    return { pinta: ({ q }) => { const x = px(q); pon(cu, { x1: r1(x), x2: r1(x) }); const k = F.findIndex((f, i) => q < f.b || i === 6); F.forEach((f, i) => { f.g.setAttribute('class', i === k ? 'luz-vive' : 'luz-calla'); }); if (nom) escribe(nom, F[k].s); }, asas: [{ nombre: 'La longitud de onda', en: ({ q }) => [px(q), o.o], r: 12, zona: { x: -34, y: -140, width: 68, height: 190 }, dicho: ({ q }) => F.find((f, i) => q < f.b || i === 6).s, mueve: (e, x) => ({ q: r2(clamp((x - o.x) / o.w * 17 - 13, -13, 4) * 10) / 10 }), pasa: ({ q }, d) => ({ q: clamp(r2(q + d * .25), -13, 4) }) }] };
  },
  dice: ({ q }) => { const k = RE.find((f, i) => q < f[3] || i === 6), u = 10 ** q, V = k[0] === 'visible', leida = V ? Math.round(u * 1e9) / 1e9 : +u.toPrecision(2); return { estado: `${k[1][0].toUpperCase() + k[1].slice(1)}: λ = ${V ? num(u * 1e9, 0) + '&nbsp;nm' : largo(q)}, f = ${diez(3e8 / leida)}&nbsp;Hz.` }; },
  todos: () => [{ q: -9.5 }],
  guion: { de: () => 2, pone: q => ({ q: r2(q * 10) / 10 }), pasos: [[2, 0, 1300], [-1.5, 1500, 1000], [-5, 1300, 1000], [Math.log10(5.5e-7), 900, 1300], [-7.2, 800, 900], [-9.5, 1000, 900], [-12, 1000, 1200], [Math.log10(5.5e-7), 1900, 0]] }
};

/* ---------- Rayos X y radio: salen juntas y llegan juntas ---------- */
const iguales = {
  inicio: {}, caja: dos,
  arma: capa => {
    const X = 16, L = 368, O = [['rayos X', 104, 7], ['radio', 288, 62]].map(([s, y, l]) => { rotulo(capa, X + 14, y - 58, s, '', { 'text-anchor': 'start' }); linea(capa, X, y, X + L, y, 'luz-camino'); return { y, l, w: traza(capa, '', 'luz-onda luz-onda--fina') }; }); linea(capa, X + L, 40, X + L, 356, 'luz-meta'); const g = linea(capa, 0, 40, 0, 356, 'fg-linea fg-linea--punteada'); let t = 0;
    return { pinta: () => { const f = Math.min(1, (t % 4.2) / 3), x = X + L * f; for (const o of O) { const P = []; for (let q = Math.max(X, x - 128); q <= x; q += 1) { const s = (x - q) / 128; P.push([q, o.y - 34 * Math.sin(Math.PI * s) * Math.sin(2 * Math.PI * (x - q) / o.l)]); } pon(o.w, { d: P.length > 1 ? camino(...P) : null }); } pon(g, { x1: r1(x), x2: r1(x) }); }, corre: (e, s) => { t += s; return true; } };
  }
};

arranca({ sombra, medio, espejo, vidrio, vueltas, viaje, onda, fotones, gira, rugosa, plano, curvos, frentes, carrera, popote, prisma, espectro, iguales, imagen });
