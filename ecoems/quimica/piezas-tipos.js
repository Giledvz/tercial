/* piezas-tipos.js — lo que se mueve en «Tipos de reacción» (Química, tema 3). El motor es assets/js/piezas.js y los caminos
   de los átomos, reacciones.js.

   Una sola idea manda: el dedo lleva el átomo. Ninguno aparece ni desaparece; cambia con quién está.
     cuenta          2H₂ + O₂ → 2H₂O, con la flecha que se arrastra y los átomos contados de los dos lados;
     sintesis        juntar;      descomposicion  separar;
     simple          reemplazar;  doble           intercambiar;
     electrones      en la sustitución simple, los dos electrones del zinc pasan al cobre. */
import { arranca, clamp, crea, pon, rotulo } from '../../assets/js/piezas.js?v=20261223';
import * as Q from './reacciones.js?v=20261223';

const r1 = v => Math.round(v * 10) / 10, quieto = matchMedia('(prefers-reduced-motion: reduce)');
const traza = (p, d, c, a = {}) => crea('path', { d, class: c, ...a }, p);
const recta = (p, x, y, width, height, c, a = {}) => crea('rect', { x, y, width, height, class: c, ...a }, p);
const letra = (p, x, y, s, c, a = {}) => { const t = crea('text', { x, y, class: c, ...a }, p); t.textContent = s; return t; };
const ver = (n, si) => pon(n, { display: si ? null : 'none' });
const rampa = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const CLASE = { H: 'h', O: 'o', Zn: 'zn', 'Zn^{2+}': 'znion', 'Cu^{2+}': 'cuion', Cu: 'cu', 'SO_4^{2−}': 'so4', 'Ag^+': 'ag', 'Cl^−': 'cl', 'Na^+': 'na', 'NO_3^−': 'no3' };

// Un átomo o un ion: su cuerpo, su brillo y su símbolo
function atomo(capa, e, { k = 1, fuera = 0 } = {}) {
  const g = crea('g', {}, capa), c = crea('circle', { class: `q-at q-at--${CLASE[e]}` }, g), b = crea('ellipse', { class: 'q-brillo' }, g), t = rotulo(g, 0, 0, e, 'q-simbolo q-simbolo--' + CLASE[e]); let r0 = 0;
  const mide = r => { if (Math.abs(r - r0) < .05) return; r0 = r; pon(c, { r: r1(r) }); pon(b, { cx: r1(-r * .34), cy: r1(-r * .42), rx: r1(r * .3), ry: r1(r * .2), transform: `rotate(-32 ${r1(-r * .34)} ${r1(-r * .42)})` }); };
  mide(Q.R[e] * k); pon(t, fuera ? { x: Q.R[e] + 14, y: 7, 'text-anchor': 'start' } : { y: r1(8 * k), style: k > 1.1 ? `font-size:${r1(22 * k)}px` : null });
  return { g, c, t, en: (x, y, r) => { if (r) mide(r); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); } };
}
function moleculas(capa, f) {   // los hidrógenos van encima, con su orilla, para que se vean completos
  const L = f(0), A = [], orden = L.map((q, i) => i).sort((a, b) => (L[a].e === 'H') - (L[b].e === 'H')); for (const i of orden) A[i] = atomo(capa, L[i].e, { k: L[i].k || 1 });
  return a => f(a).forEach((q, i) => A[i].en(q.x, q.y));
}
// Qué parte del camino lleva el dedo: la más cercana, sin saltos
const lugar = (f, a, x, y) => { let mejor = [1e9, a]; for (let i = 0; i <= 200; i++) { const q = f(i / 200), d = Math.hypot(q[0] - x, q[1] - y) + 14 * Math.abs(i / 200 - a); if (d < mejor[0]) mejor = [d, i / 200]; } return mejor[1] < .02 ? 0 : mejor[1] > .98 ? 1 : mejor[1]; };
const tramo = (P, x, y) => { const dx = P.a[0] - P.de[0], dy = P.a[1] - P.de[1]; return clamp(((x - P.de[0]) * dx + (y - P.de[1]) * dy) / (dx * dx + dy * dy), 0, 1); };

/* La ecuación en dos renglones: arriba, la forma general; abajo, el ejemplo, cada parte debajo de su letra. */
const LETRA = { A: 21.5, B: 22, C: 21.5, D: 23, H: 24, N: 24, O: 24.5, S: 20, Z: 20.5, a: 19, g: 18.5, l: 10.5, n: 19.5, u: 19.5, '→': 31 };   // a 34 de letra
const ancho = s => s.replace(/[_^]./g, '~').split('').reduce((w, c) => w + (c === '~' ? 13.8 : LETRA[c] || 20.4), 0);
function ecuacion(capa, P, y1, y2, cx0 = 500, z = 1) {   // P: [letra, sustancia, ¿pegado al anterior?]; z, qué tanto más grande va en el celular
  const g = crea('g', { class: z > 1 ? 'q-ec-g--cel' : null }, capa), W = P.map(([a, b]) => z * Math.max(ancho(a), ancho(b))), hueco = P.map((p, i) => i && !p[2] ? 26 : i ? 1.5 : 0), total = W.reduce((a, b) => a + b) + hueco.reduce((a, b) => a + b); let x = cx0 - total / 2, pasada = false;
  const der = crea('g', {}, g);
  P.forEach(([a, b], i) => { x += hueco[i]; const cx = r1(x + W[i] / 2), p = pasada ? der : g; if (a === '→') pasada = true; rotulo(p, cx, y1, a, 'q-ec q-ec--letra'); rotulo(p, cx, y2, b, 'q-ec'); x += W[i]; });
  return a => pon(der, { opacity: (.32 + .68 * rampa(a, .55, 1)).toFixed(2) });
}
const CAJA = { tele: [0, 0, 1000, 562.5], lee: [100, 150, 800, 338] };

/* ---------- Los mismos átomos ---------- */
const cuenta = {
  inicio: { a: 0 },
  caja: m => m === 'tele' ? CAJA.tele : m === 'lee' ? [44, 162, 912, 336] : [48, 154, 902, 350],
  arma(capa, e0, m) {
    const X = [250, 736], T = [416, 566], yF = 206; rotulo(capa, X[0], yF + 14, '2H_2 + O_2', 'q-ec q-ec--grande'); const der = rotulo(capa, X[1], yF + 14, '2H_2O', 'q-ec q-ec--grande');
    crea('line', { x1: T[0], x2: T[1] - 12, y1: yF, y2: yF, class: 'q-flechota' }, capa); traza(capa, `M${T[1] + 6} ${yF}L${T[1] - 16} ${yF - 11}V${yF + 11}Z`, 'q-flechota__punta');
    const fijos = Q.cuenta(0).map(q => crea('circle', { cx: r1(q.x), cy: r1(q.y), r: r1(Q.R[q.e] * q.k), class: 'q-hueco' }, capa)); void fijos;
    const L = Q.cuenta(1); L.forEach(q => crea('circle', { cx: r1(q.x), cy: r1(q.y), r: r1(Q.R[q.e] * q.k), class: 'q-hueco' }, capa));
    const mueve = moleculas(crea('g', {}, capa), Q.cuenta);
    const N = [['Átomos de H', 4, m === 'cel' ? 454 : 446], ['Átomos de O', 2, m === 'cel' ? 499 : 490]].map(([s, n, y]) => { letra(capa, m === 'cel' ? 70 : 60, y - 4, m === 'cel' ? s.slice(-1) : s, 'q-rotulo'); rotulo(capa, X[0], y, String(n), 'q-cuenta'); rotulo(capa, 491, y, '→', 'q-cuenta q-cuenta--tenue'); return rotulo(capa, X[1], y, '0', 'q-cuenta'); });
    return {
      pinta(e) { mueve(e.a); const n = Q.llega(e.a); [n.H, n.O].forEach((v, i) => { const s = String(v); if (N[i].textContent !== s) N[i].textContent = s; pon(N[i], { opacity: v ? 1 : .32 }); }); pon(der, { opacity: (.32 + .68 * rampa(e.a, .8, 1)).toFixed(2) }); },
      asas: [{ nombre: 'La reacción', r: 13, zona: { x: -40, y: -34, width: 80, height: 68 }, en: e => [T[0] + (T[1] - 26 - T[0]) * e.a, yF], mueve: (e, x) => ({ a: clamp((x - T[0]) / (T[1] - 26 - T[0]), 0, 1) }), pasa: (e, s) => ({ a: clamp(e.a + s * .1, 0, 1) }), dicho: e => `Del lado de los productos, ${Q.llega(e.a).H} átomos de H y ${Q.llega(e.a).O} de O` }]
    };
  },
  guion: { de: () => 0, pone: a => ({ a }), lineal: true, pasos: [[0, 0, 1400], [1, 6200, 0]] }
};

/* ---------- Juntar y separar ---------- */
const deUno = (f, mano, P, nombre, radio0) => ({   // radio0: el del átomo que se lleva
  inicio: { a: 0 },
  caja: m => m === 'cel' ? [196, 172, 608, 336] : CAJA[m],
  arma(capa, e0, m) {
    // en el celular, las moléculas van más juntas
    const Z = m === 'cel' ? .8 : 1, X = x => 500 + (x - 500) * Z, Y = y => 288 + (y - 288) * Z, ec = ecuacion(capa, P, 446, 490, 500, m === 'cel' ? 1.15 : 1), mueve = moleculas(crea('g', {}, capa), a => f(a).map(q => ({ ...q, x: X(q.x), y: Y(q.y), k: q.k * Z }))), lleva = a => { const q = mano(a); return [X(q[0]), Y(q[1])]; }, radio = radio0 * Z;
    return { pinta(e) { mueve(e.a); ec(e.a); }, asas: [{ nombre, r: radio + 5, zona: { x: -radio - 12, y: -radio - 12, width: 2 * radio + 24, height: 2 * radio + 24, rx: radio + 12 }, en: e => lleva(e.a), mueve: (e, x, y) => ({ a: lugar(lleva, e.a, x, y) }), pasa: (e, s) => ({ a: clamp(e.a + s * .1, 0, 1) }), dicho: e => e.a > .97 ? 'Ya son los productos' : e.a < .03 ? 'Son los reactivos' : 'En camino' }] };
  },
  guion: { de: () => 0, pone: a => ({ a }), pasos: [[0, 0, 1300], [1, 2800, 0]] }
});
const sintesis = deUno(Q.sintesis, Q.manoSintesis, [['A', '2H_2'], ['+', '+'], ['B', 'O_2'], ['→', '→'], ['AB', '2H_2O']], 'El hidrógeno', Q.R.H * 1.32);
const descomposicion = deUno(Q.descomposicion, Q.manoDescomposicion, [['AB', '2H_2O_2'], ['→', '→'], ['A', '2H_2O'], ['+', '+'], ['B', 'O_2']], 'El oxígeno', Q.R.O * 1.22);

/* ---------- Reemplazar e intercambiar: por fuera, el vaso; por dentro, sus iones ---------- */
const V = Q.VISTA;
function vista(capa, id) {   // la ventana con los iones y las dos líneas que la unen al vaso
  crea('clipPath', { id }, capa).appendChild(recta(null, V.x, V.y, V.w, V.h, null, { rx: 14 }));
  const g = crea('g', {}, capa), fondo = recta(g, V.x, V.y, V.w, V.h, 'q-vista', { rx: 14 }), agua = recta(g, V.x, V.y, V.w, V.h, 'q-azul', { rx: 14 }), dentro = crea('g', { 'clip-path': `url(#${id})` }, g); void fondo;
  return { g, agua, dentro, marco: () => recta(g, V.x, V.y, V.w, V.h, 'q-vista__marco', { rx: 14 }) };
}
function vasoDe(capa, x, y) {   // un vaso de precipitados de 150 × 170; regresa dónde dibujar lo de adentro
  const g = crea('g', { transform: `translate(${x} ${y})` }, capa), agua = traza(g, 'M-69 -124V-10Q-69 -3 -62 -3H62Q69 -3 69 -10V-124Z', 'q-agua'), azul = traza(g, 'M-69 -124V-10Q-69 -3 -62 -3H62Q69 -3 69 -10V-124Z', 'q-azul'), dentro = crea('g', {}, g); void agua;
  crea('line', { x1: -69, x2: 69, y1: -124, y2: -124, class: 'q-agua__orilla' }, g); traza(g, 'M-80 -170Q-72 -168 -72 -160V-10Q-72 0 -62 0H62Q72 0 72 -10V-170', 'q-vidrio');
  return { g, azul, dentro };
}
const idDe = svg => svg.dataset.n || (svg.dataset.n = String(Math.random()).slice(2, 8));
const cajaVista = m => m === 'cel' ? [292, 142, 656, 352] : m === 'lee' ? [44, 142, 906, 352] : CAJA.tele;
/* Lo que pasa al tocarse ya no lo lleva el dedo: sigue solo. a va hacia b sin brincos; si se jala de regreso, regresa. */
const alcanza = (a, b, seg) => { const fin = b >= .58 ? 1 : b, d = clamp(fin - a, -1.1 * seg, (a > .56 ? .34 : 1.1) * seg); return Math.abs(d) < 1e-4 ? a : a + d; };

const simple = {
  inicio: { b: [0, 0], a: [0, 0] },
  caja: cajaVista,
  arma(capa, e0, m, svg) {
    const ec = ecuacion(capa, [['A', 'Zn'], ['+', '+'], ['B', 'Cu'], ['C', 'SO_4', 1], ['→', '→'], ['A', 'Zn'], ['C', 'SO_4', 1], ['+', '+'], ['B', 'Cu']], 440, 484, m === 'cel' ? 620 : 500, m === 'cel' ? 1.15 : 1);
    if (m !== 'cel') traza(capa, `M164 330L${V.x + 1} ${V.y + 12}M164 350L${V.x + 1} ${V.y + V.h - 12}`, 'q-lupa__cono');
    const w = m === 'cel' ? null : vasoDe(capa, 160, 404); let baño = null; if (w) { recta(w.dentro, -15, -196, 30, 178, 'q-lamina', { rx: 2 }); baño = recta(w.dentro, -18, -124, 36, 108, 'q-bano', { rx: 4 }); recta(capa, 150, 326, 20, 28, 'q-lupa__chica', { rx: 4 }); }
    const v = vista(capa, 'q-v' + idDe(svg)), d = v.dentro; Q.LAMINA.filter(p => !Q.SITIOS.some(s => s[1] === p[1] && Math.abs(s[0] - p[0]) < 1)).forEach(([x, y]) => atomo(d, 'Zn').en(x, y)); Q.SULFATOS.forEach(([x, y]) => atomo(d, 'SO_4^{2−}').en(x, y));
    const I = [0, 1].map(() => ({ zn: atomo(d, 'Zn'), znion: atomo(d, 'Zn^{2+}', { fuera: 1 }), cu: atomo(d, 'Cu'), cuion: atomo(d, 'Cu^{2+}', { fuera: 1 }), el: [0, 1].map(() => crea('circle', { r: 6.5, class: 'q-electron' }, d)) })); v.marco();
    return {
      pinta(e) {
        I.forEach((q, k) => {
          const p = Q.simple(k, e.a[k]), ion = e.a[k] >= .67; q.zn.en(p.zn.x, p.zn.y, p.zn.r); q.znion.en(p.zn.x, p.zn.y, p.zn.r); q.cu.en(p.cu.x, p.cu.y, p.cu.r); q.cuion.en(p.cu.x, p.cu.y, p.cu.r); ver(q.zn.g, !ion); ver(q.znion.g, ion); ver(q.cu.g, ion); ver(q.cuion.g, !ion); ver(q.cu.t, p.cu.r > 24);
          const aro = svg.querySelectorAll('.fg-asa__punto')[k]; if (aro) pon(aro, { r: r1(p.cu.r + 5) });
          q.el.forEach((n, i) => { ver(n, p.e != null); if (p.e == null) return; const u = clamp(p.e * 1.25 - .25 * i, 0, 1), dx = p.cu.x - p.zn.x, dy = p.cu.y - p.zn.y, L = Math.hypot(dx, dy) || 1, lado = i ? -8 : 8; pon(n, { cx: r1(p.zn.x + dx * u - dy / L * lado), cy: r1(p.zn.y + dy * u + dx / L * lado) }); });
        });
        const quedan = e.a.reduce((s, a) => s + 1 - rampa(a, .6, .9), 0) / 2, op = (.16 + .84 * quedan).toFixed(2); pon(v.agua, { opacity: (quedan * 1).toFixed(2) }); if (w) { pon(w.azul, { opacity: quedan.toFixed(2) }); pon(baño, { opacity: (1 - quedan).toFixed(2) }); } void op; ec(1 - quedan);
      },
      corre(e, seg) { const a = e.a.map((v, k) => alcanza(v, e.b[k], seg)); return a.some((v, k) => v !== e.a[k]) ? { a } : null; },
      asas: [0, 1].map(k => ({ nombre: `Ion de cobre ${k + 1}`, r: Q.R['Cu^{2+}'] + 5, zona: { x: -40, y: -40, width: 80, height: 80, rx: 40 }, en: e => { const p = Q.simple(k, e.a[k]).cu; return [p.x, p.y]; }, mueve: (e, x, y) => { const u = tramo({ de: Q.planoSimple.de[k], a: Q.planoSimple.a[k] }, x, y) * .6, b = e.b.map((q, i) => i === k ? (e.a[k] > .62 && u > .48 ? 1 : u) : q); return quieto.matches ? { b, a: b.map(q => q >= .58 ? 1 : q) } : { b }; }, pasa: (e, s) => { const b = e.b.map((q, i) => i === k ? clamp((q > .58 ? .6 : q) + s * .1, 0, .6) : q); return quieto.matches ? { b, a: b.map(q => q >= .58 ? 1 : q) } : { b }; }, dicho: e => e.a[k] > .9 ? 'Ya es cobre metálico' : 'Cu²⁺ disuelto' }))
    };
  },
  guion: { de: () => 0, pone: (v, e) => ({ b: [v, e.b[1]] }), pasos: [[0, 0, 1300], [.6, 2600, 0]] }
};

const doble = {
  inicio: { b: 0, a: 0 },
  caja: cajaVista,
  arma(capa, e0, m, svg) {
    const ec = ecuacion(capa, [['A', 'Ag'], ['B', 'NO_3', 1], ['+', '+'], ['C', 'Na'], ['D', 'Cl', 1], ['→', '→'], ['A', 'Ag'], ['D', 'Cl', 1], ['+', '+'], ['C', 'Na'], ['B', 'NO_3', 1]], 440, 484, m === 'cel' ? 620 : 500, m === 'cel' ? 1.15 : 1);
    if (m !== 'cel') traza(capa, `M196 372L${V.x + 1} ${V.y + 12}M196 396L${V.x + 1} ${V.y + V.h - 12}`, 'q-lupa__cono');
    const w = m === 'cel' ? null : vasoDe(capa, 160, 404); let nieve = null, copos = []; if (w) { ver(w.azul, false); nieve = traza(w.dentro, '', 'q-solido'); copos = Array.from({ length: 22 }, (_, i) => ({ n: crea('circle', { r: 2.6 + (i % 3) * .7, class: 'q-solido' }, w.dentro), x: -58 + (i * 47) % 116, f: (i * .381966) % 1 })); recta(capa, 176, 370, 20, 28, 'q-lupa__chica', { rx: 4 }); }
    const v = vista(capa, 'q-v' + idDe(svg)), d = v.dentro; ver(v.agua, false); Q.ESPECTADORES.forEach(([n, x, y]) => atomo(d, n).en(x, y)); const ag = atomo(d, 'Ag^+'), cl = atomo(d, 'Cl^−'); v.marco();
    return {
      pinta(e) {
        const p = Q.doble(e.a), s = rampa(e.a, .62, 1); ag.en(...p.ag); cl.en(...p.cl); ec(s);
        if (w) { const h = 17 * s; pon(nieve, { d: h > .4 ? `M-68 -4V${r1(-4 - h * .8)}Q-34 ${r1(-6 - h * 1.15)} 0 ${r1(-4 - h)}T68 ${r1(-4 - h * .8)}V-4Z` : null }); copos.forEach(q => { const u = clamp((s * 1.5 - q.f * .5) / 1, 0, 1); pon(q.n, { cx: r1(q.x + 3 * Math.sin(9 * u + q.f * 6)), cy: r1(-116 + (112 - h * .8) * u), opacity: (s > .02 && u > .01 && u < .98 ? .95 : 0) }); }); }
      },
      corre(e, seg) { const a = alcanza(e.a, e.b, seg); return a !== e.a ? { a } : null; },
      asas: [{ nombre: 'El ion de plata', r: Q.R['Ag^+'] + 5, zona: { x: -46, y: -46, width: 92, height: 92, rx: 46 }, en: e => Q.doble(e.a).ag, mueve: (e, x, y) => { const u = tramo(Q.planoDoble, x, y) * .6, b = e.a > .62 && y > 290 ? 1 : u; return quieto.matches ? { b, a: b >= .58 ? 1 : b } : { b }; }, pasa: (e, s) => { const b = clamp((e.b > .58 ? .6 : e.b) + s * .1, 0, .6); return quieto.matches ? { b, a: b >= .58 ? 1 : b } : { b }; }, dicho: e => e.a > .9 ? 'Cloruro de plata, sólido' : 'Ag⁺ disuelto' }]
    };
  },
  guion: { de: () => 0, pone: b => ({ b }), pasos: [[0, 0, 1300], [.6, 2600, 0]] }
};

/* ---------- Los dos electrones ---------- */
const ZN = [296, 316], CUP = [704, 316], KE = 70;   // 70 unidades por Å
const electrones = {
  inicio: { a: 0 },
  caja: m => m === 'tele' ? CAJA.tele : m === 'lee' ? [100, 160, 800, 340] : [150, 160, 700, 340],
  arma(capa, e0, m) {
    const A = atomo(capa, 'Zn'), B = atomo(capa, 'Cu'), radio = (r0, rf, a) => KE * (r0 + (rf - r0) * a), fondo = 452;
    const tz = [rotulo(capa, ZN[0], fondo, 'pierde 2 electrones', 'q-pasa'), rotulo(capa, ZN[0], fondo + 34, 'se oxida', 'q-pasa q-pasa--acento')], tc = [rotulo(capa, CUP[0], fondo, 'gana 2 electrones', 'q-pasa'), rotulo(capa, CUP[0], fondo + 34, 'se reduce', 'q-pasa q-pasa--acento')];
    const lz = [rotulo(capa, ZN[0], 202, 'Zn', 'q-ec'), rotulo(capa, ZN[0], 202, 'Zn^{2+}', 'q-ec')], lc = [rotulo(capa, CUP[0], 202, 'Cu^{2+}', 'q-ec'), rotulo(capa, CUP[0], 202, 'Cu', 'q-ec')];
    const guia = traza(capa, 'M416 316Q512 226 606 300', 'q-guia'); void guia;
    const E = [-17, 17].map(d => { const g = crea('g', {}, capa); crea('circle', { r: 14, class: 'q-electron' }, g); crea('line', { x1: -6, x2: 6, y1: 0, y2: 0, class: 'q-electron__menos' }, g); return { g, d }; });
    const en = e => { const u = e.a, x = 440 * (1 - u) ** 2 + 2 * 530 * u * (1 - u) + 704 * u * u, y = 316 * (1 - u) ** 2 + 2 * 216 * u * (1 - u) + 316 * u * u; return [x, y]; };
    return {
      pinta(e) {
        const c = rampa(e.a, .12, .95), ya = e.a > .5; A.en(...ZN, radio(1.34, .74, c)); B.en(...CUP, radio(.73, 1.28, c)); ver(A.t, false); ver(B.t, false); pon(A.c, { class: `q-at q-at--${ya ? 'znion' : 'zn'}` }); pon(B.c, { class: `q-at q-at--${ya ? 'cu' : 'cuion'}` });
        lz.forEach((n, i) => ver(n, i === +ya)); lc.forEach((n, i) => ver(n, i === +ya)); const [x, y] = en(e); E.forEach(q => q.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + q.d * 1.2).toFixed(1)})`)); for (const n of [...tz, ...tc]) pon(n, { opacity: (.3 + .7 * rampa(e.a, .5, .95)).toFixed(2) });
      },
      asas: [{ nombre: 'Los dos electrones', r: 48, zona: { x: -54, y: -54, width: 108, height: 108, rx: 54 }, en, mueve: (e, x, y) => ({ a: lugar(a => en({ a }), e.a, x, y) }), pasa: (e, s) => ({ a: clamp(e.a + s * .1, 0, 1) }), dicho: e => e.a > .5 ? 'Con el cobre' : 'Con el zinc' }]
    };
  },
  guion: { de: () => 0, pone: a => ({ a }), pasos: [[0, 0, 1300], [1, 2600, 0]] }
};

arranca({ cuenta, sintesis, descomposicion, simple, doble, electrones });
