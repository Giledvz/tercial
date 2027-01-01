/* piezas-isotopos.js — los dibujos de «Isótopos, iones y alótropos» (Química, tema 2). El motor es assets/js/piezas.js y los pasos,
   pasos-piezas.js.

   Una sola idea manda: lo terracota no cambia. Los protones van en terracota y dicen qué elemento es; en cada pantalla hay dos
   versiones del mismo elemento y lo que cambia es lo demás. Se mira de adentro hacia afuera: neutrones, electrones y acomodo.
     decide      a un carbono le entra un neutrón y sigue siendo carbono; le entra un protón y ya es nitrógeno;
     numeros     el carbono‐13 se acomoda en renglones: A los cuenta todos; Z, sólo los terracota;
     hidrogenos  protio, deuterio y tritio: llegan los neutrones;
     hielos      dos cubos de hielo caen en el mismo vaso; el de agua pesada se hunde;
     carbonos    se pintan los 6 protones; los que quedan son neutrones;
     reloj       256 átomos de carbono‐14: cada 5,730 años queda la mitad;
     carga       el electrón que pierde el sodio lo gana el cloro;
     cuantos     Al³⁺ y O²⁻: los electrones que se fueron y los que llegaron;
     acomodo     un lápiz y un diamante escriben la misma palabra;
     ozono       el O₂ que respiramos; el O₃, arriba y a ras del suelo;
     resumen     las tres parejas juntas.
   Nada va a ojo: los hielos llevan su densidad, su peso, su empuje y su arrastre; el grafito y el diamante, sus distancias. */
import { arranca, clamp, crea, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, entre, puntos, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { color, conPasos, corre, letra, pasos, reloj, renglon, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';

const FIS = '../../fisica/img/', CRANEO = `${FIS}atomo-craneo-mamut`, RAD = Math.PI / 180;
const TAM = { hielo: [300, 310], mamut: [620, 402], 'mano-lapiz': [620, 399], 'mano-diamante': [620, 343], valle: [1100, 357], [CRANEO]: [700, 399] };
const alto = (n, w) => w * TAM[n][1] / TAM[n][0], img = (p, n, x, y, w, a = {}) => crea('image', { href: n.includes('/') ? `${n}.webp` : `./img/iso-${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(alto(n, w)), preserveAspectRatio: 'none', ...a }, p);
// Un renglón que primero dice una cosa y luego, otra.
const relevo = (p, x, y, A, B, c, ancla) => { const a = renglon(p, x, y, A, c, ancla), b = renglon(p, x, y, B, c, ancla); return k => { a.forEach(q => q(1 - 2 * k)); b.forEach(q => q(2 * k - 1)); }; };
const dicho = (L, k) => L.forEach(q => q(k)), en = (p, x, y) => crea('g', { transform: `translate(${r1(x)} ${r1(y)})` }, p);

/* ---------- Las bolitas ---------- */
// Protón, terracota y con «+»; neutrón, gris y sin signo; electrón, oscuro y con «−». x: todavía sin pintar.
const BRAZO = .46, mas = r => `M${r1(-r * BRAZO)} 0H${r1(r * BRAZO)}M0 ${r1(-r * BRAZO)}V${r1(r * BRAZO)}`, menos = r => `M${r1(-r * BRAZO)} 0H${r1(r * BRAZO)}`;
function bola(p, q, r, x = 0, y = 0) { const g = en(p, x, y), b = circulo(g, 0, 0, r, `iso-b iso-b--${q}`), s = q === 'n' ? null : traza(g, q === 'e' ? menos(r) : mas(r), 'iso-s', { 'stroke-width': r1(r * .2) }); return { g, b, s }; }
// Un núcleo: cada uno jala hacia el centro y ninguno se encima en otro. Con radio 1, dos que se tocan quedan a 1.8.
const TOCA = 1.8;
function aprieta(Q, jala) {
  Q.forEach((p, i) => { const k = jala(i); p[0] *= k; p[1] *= k; });
  for (let i = 0; i < Q.length; i++) for (let j = 0; j < i; j++) { const dx = Q[i][0] - Q[j][0], dy = Q[i][1] - Q[j][1], d = Math.hypot(dx, dy) || 1e-6; if (d < TOCA) { const f = (TOCA - d) / 2 / d; Q[i][0] += dx * f; Q[i][1] += dy * f; Q[j][0] -= dx * f; Q[j][1] -= dy * f; } }
}
// A qué hora pasa algo, buscando cuadro por cuadro.
const cuando = si => { let u = 0; while (u < 8 && !si(u)) u += 1 / 60; return u; };
const listos = {};
function junta(n) {
  if (!listos[n]) { const Q = Array.from({ length: n }, (_, i) => { const a = 2.39996 * i + .5, q = Math.sqrt(i + .3); return [q * Math.cos(a), q * Math.sin(a)]; }); for (let k = 0; k < 500; k++) aprieta(Q, () => .99); const c = [0, 1].map(k => Q.reduce((s, p) => s + p[k] / n, 0)); listos[n] = Q.map(([x, y]) => [x - c[0], y - c[1]]); }
  return listos[n];
}
const reparte = (Z, N) => Array.from({ length: Z + N }, (_, i) => Math.floor((i + 1) * Z / (Z + N) + 1e-9) > Math.floor(i * Z / (Z + N) + 1e-9) ? 'p' : 'n');
// Llegan otros, desde sus lugares L: empujan a los que estaban y todos se vuelven a apretar. Se calcula una vez, a 60 cuadros por segundo.
function entran(P, L) {
  const Q = [...P, ...L].map(p => [...p]), n = P.length, F = [], toco = L.map(() => 0);
  for (let k = 0; k < 260; k++) { F.push(Q.map(p => [...p])); aprieta(Q, i => i < n || toco[i - n] ? .99 : 1 - .03 * va(k, 0, 34)); L.forEach((_, j) => { if (!toco[j] && Q.some((q, i) => i < n + j && Math.hypot(q[0] - Q[n + j][0], q[1] - Q[n + j][1]) < TOCA + .01)) toco[j] = k; }); }
  return { ya: Math.max(...toco) / 60, en(u) { const k = clamp(u * 60, 0, F.length - 1), i = Math.min(F.length - 2, Math.floor(k)), f = k - i; return F[i].map((p, j) => [mezcla(p[0], F[i + 1][j][0], f), mezcla(p[1], F[i + 1][j][1], f)]); } };
}

/* ---------- 2 · Los protones deciden el elemento ---------- */
const DE = {
  tele: { caja: [0, 0, 988, 412], c: [[164, 192], [494, 192], [824, 192]], r: 17.5, de: [0, -138], que: [0, -170, 'middle'], t: [0, 116, 152, 204, 'middle'] },
  cel: { caja: [0, 0, 560, 618], c: [[126, 318], [126, 100], [126, 530]], r: 15.5, de: [-98, -84], que: [-74, -75, 'start'], t: [104, -28, 9, 56, 'start'] }
};
const decide = pasos(2, {
  caja: modo => (DE[modo] || DE.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = DE[modo] || DE.tele, hora = reloj(modo, [1.2, 5.4]), alPaso = conPasos(svg, [3.6, 3.6]), P = junta(12), T = reparte(6, 6), [tx, y1, y2, y3, an] = o.t;
    const N = o.c.map(([x, y], i) => {
      const g = en(capa, x, y), q = ['n', null, 'p'][i], B = P.map((p, k) => bola(g, T[k], o.r, p[0] * o.r, p[1] * o.r)), pr = [['6 protones']], ne = [['6 neutrones']];
      const Lp = relevo(g, tx, y1, pr, i === 2 ? [['7 protones', 'iso-fuerte']] : pr, 'iso-nombre iso-acento', an), Ln = relevo(g, tx, y2, ne, i === 0 ? [['7 neutrones', 'iso-fuerte']] : ne, 'iso-nombre iso-tenue', an), Lq = relevo(g, tx, y3, [['carbono']], [[['sigue siendo carbono'], ['carbono'], ['ya es nitrógeno']][i]].map(s => [s[0]]), 'iso-dice', an);
      if (!q) { [Lp, Ln, Lq].forEach(f => f(0)); return () => {}; }
      B.push(bola(g, q, o.r)); const M = entran(P, [[o.de[0] / o.r, o.de[1] / o.r]]), dice = renglon(g, ...o.que.slice(0, 2), [[q === 'n' ? '+ 1 neutrón' : '+ 1 protón', q === 'n' ? null : 'iso-acento']], 'iso-nombre', o.que[2]);
      return (u, t) => { const Q = M.en(u), ya = va(u, M.ya, M.ya + .5), flota = u < 0 ? 1 : 1 - va(u, 0, .4); B.forEach((b, k) => lleva(b.g, Q[k][0] * o.r, Q[k][1] * o.r + (k === 12 ? 2.6 * Math.sin(1.9 * t) * flota : 0))); dicho(dice, 1 - va(u, 0, .5)); Lp(i === 2 ? ya : 0); Ln(i === 0 ? ya : 0); Lq(va(u, M.ya + .5, M.ya + 1.1)); };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { N.forEach((f, i) => f(hora(e, i ? 1 : 0), e.t)); }, corre };
  }
});

/* ---------- 3 · Qué dicen los dos números ---------- */
// El símbolo con sus dos números: A arriba y Z abajo. x, y: donde se apoya la letra; m: su tamaño.
function simbolo(p, x, y, m, s, A, Z) { const g = en(p, x, y); letra(g, 0, 0, s, 'iso-simbolo', 'start').style.fontSize = `${m}px`; [[A, -.52, ''], [Z, .17, ' iso-acento']].forEach(([n, dy, c]) => { letra(g, -m * .05, dy * m, String(n), `iso-simbolo${c}`, 'end').style.fontSize = `${r1(m * .46)}px`; }); return g; }
const NM = {
  tele: { caja: [0, 0, 988, 412], s: [150, 256, 176], pila: [660, 204, 1.5], r: 19.5, x0: 392, p: 45, y: [126, 268], a: [34, 78], z: [332, 372], resta: [797, 212, 'middle'] },
  cel: { caja: [0, 0, 560, 560], s: [250, 124, 122], pila: [280, 356, 1.6], r: 17.5, x0: 31, p: 41.5, y: [278, 432], a: [200, 238], z: [490, 526], resta: [552, 356, 'end'] }
};
const numeros = pasos(3, {
  caja: modo => (NM[modo] || NM.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = NM[modo] || NM.tele, hora = reloj(modo, [1.2, 4.6, 7.4]), alPaso = conPasos(svg, [2.4, 2, 1.6]), T = reparte(6, 7), P = junta(13), tx = o.x0 - o.r, X = i => o.x0 + i * o.p;
    simbolo(capa, ...o.s, 'C', 13, 6);
    // en el renglón van primero los protones, y cada uno toma el lugar que le queda más cerca
    const lugar = []; ['p', 'n'].forEach((q, k) => T.map((s, i) => i).filter(i => T[i] === q).sort((a, b) => P[a][0] - P[b][0]).forEach((i, j) => { lugar[i] = j + 6 * k; }));
    const copia = Array.from({ length: 6 }, (_, i) => bola(capa, 'p', o.r, X(i), o.y[0])), B = P.map((_, i) => bola(capa, T[i], o.r));
    const La = [renglon(capa, tx, o.a[0], [['número de masa']], 'iso-nombre iso-tenue', 'start'), renglon(capa, tx, o.a[1], [['A = 13', 'iso-fuerte'], [': protones y neutrones']], 'iso-dice iso-dice--fina', 'start')], Lz = [renglon(capa, tx, o.z[0], [['Z = 6', 'iso-fuerte iso-acento'], [': sólo protones']], 'iso-dice iso-dice--fina', 'start'), renglon(capa, tx, o.z[1], [['número atómico']], 'iso-nombre iso-tenue', 'start')];
    const yl = o.y[0] + o.r + 7, llave = traza(capa, `M${r1(X(6) - o.r)} ${r1(yl)}v9H${r1(X(12) + o.r)}v-9`, 'iso-llave'), resta = renglon(capa, ...o.resta.slice(0, 2), [['13 - '], ['6', 'iso-acento'], [' = '], ['7 neutrones', 'iso-fuerte']], 'iso-dice iso-dice--fina', o.resta[2]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const a = hora(e, 0), z = hora(e, 1), n = hora(e, 2);
      B.forEach((b, i) => { const k = va(a, .07 * lugar[i], .07 * lugar[i] + 1), m = o.pila[2] * o.r; pon(b.g, { transform: `translate(${r2(mezcla(o.pila[0] + P[i][0] * m, X(lugar[i]), k))} ${r2(mezcla(o.pila[1] + P[i][1] * m, o.y[0], k))}) scale(${r2(mezcla(o.pila[2], 1, k))})` }); });
      La.forEach(L => dicho(L, va(a, 1.5, 2))); copia.forEach((b, i) => { const u = z - .1 * i; ver(b.g, u > 0); lleva(b.g, X(i), mezcla(o.y[0], o.y[1], va(u, 0, .8))); }); Lz.forEach(L => dicho(L, va(z, 1.2, 1.7))); tinte(llave, va(n, 0, .5)); dicho(resta, va(n, .4, .9));
    }, corre };
  }
});

/* ---------- 4 · Mismo elemento, distinta masa ---------- */
const HI = {
  tele: { caja: [0, 0, 988, 412], c: [[164, 152], [494, 152], [824, 152]], R: 88, r: 19.5, de: [22, -121], t: [0, 136, 176, 240, 'middle'] },
  cel: { caja: [0, 0, 560, 626], c: [[112, 92], [112, 306], [112, 520]], R: 76, r: 17.5, de: [20, -107], t: [114, -22, 16, 70, 'start'] }
};
const GIRA = .95;   // radianes por segundo del electrón
const hidrogenos = pasos(2, {
  caja: modo => (HI[modo] || HI.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = HI[modo] || HI.tele, hora = reloj(modo, [1.2, 5]), alPaso = conPasos(svg, [3.2, 3.2]), [tx, y1, y2, y3, an] = o.t, [dx, dy] = o.de, N0 = [['1 protón', 'iso-acento'], [', 0 neutrones']];
    const A = o.c.map(([x, y], i) => {
      const g = en(capa, x, y); circulo(g, 0, 0, o.R, 'iso-orbita'); const vienen = [[], [[0, dy]], [[-dx, dy], [dx, dy]]][i], M = entran([[0, 0]], vienen.map(p => p.map(v => v / o.r))), cruza = i ? cuando(u => Math.hypot(...M.en(u)[1]) < o.R / o.r) : 0, lejos = .36 + .34 * i, B = [bola(g, 'p', o.r), ...vienen.map(() => bola(g, 'n', o.r))], e1 = bola(g, 'e', 10), f = [.4, 2.3, 4.4][i];
      const L = [relevo(g, tx, y1, [['protio']], [[['protio', 'deuterio', 'tritio'][i]]], 'iso-dice', an), relevo(g, tx, y2, N0, [N0[0], [[', 0 neutrones', ', 1 neutrón', ', 2 neutrones'][i]]], 'iso-nombre', an), relevo(g, tx, y3, [['1 uma']], [[`${i + 1} uma`]], 'iso-dato', an)];
      return (u, t) => {
        // los neutrones pasan por la órbita a la hora «cruza»: si al electrón le tocaba estar ahí, se apura o se espera un poco
        let a = GIRA * t + f; if (i && u > -50) { const d = ((GIRA * (t - u + cruza) + f + TAU / 4) % TAU + 1.5 * TAU) % TAU - Math.PI; if (Math.abs(d) < lejos) a += (Math.sign(d || 1) * lejos - d) * va(u, 0, cruza); }
        const Q = M.en(u); B.forEach((b, k) => lleva(b.g, Q[k][0] * o.r, Q[k][1] * o.r + (k && u < .4 ? 2.4 * Math.sin(1.9 * t + k) * (1 - va(u, 0, .4)) : 0))); lleva(e1.g, o.R * Math.cos(a), o.R * Math.sin(a)); L.forEach((q, k) => q(i ? va(u, M.ya + [.9, 0, .5][k], M.ya + [1.5, .6, 1.1][k]) : 0));
      };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { A.forEach((f, i) => f(hora(e, i === 2 ? 1 : 0), e.t)); }, corre };
  }
});

/* ---------- Una lente ---------- */
// El aro chico sobre la cosa, el cono y la ventana redonda, que sale de ahí. Lo de adentro se dibuja con el centro en [0, 0].
function lente(capa, R) {
  const cono = traza(capa, 'M0 0', 'iso-cono'), aro = circulo(capa, 0, 0, 0, 'iso-aro'), g = crea('g', {}, capa), id = unico('lente'); circulo(crea('clipPath', { id }, g), 0, 0, R); circulo(g, 0, 0, R, 'iso-lente__fondo');
  const dentro = crea('g', { 'clip-path': `url(#${id})` }, g); circulo(g, 0, 0, R, 'iso-lente');
  return { dentro, pinta(u, [x0, y0], [x1, y1], ra = 11) { const si = u > 0, k = va(u, .25, 1.35), x = mezcla(x0, x1, k), y = mezcla(y0, y1, k), s = mezcla(ra / R, 1, k); [cono, aro, g].forEach(q => ver(q, si)); if (!si) return; pon(g, { transform: `translate(${r1(x)} ${r1(y)}) scale(${s.toFixed(3)})` }); pon(aro, { cx: r1(x0), cy: r1(y0), r: r1(ra * va(u, 0, .25)) }); pon(cono, { d: tangentes([x, y, R * s], [x0, y0, ra]) }); tinte(cono, va(u, .4, .9)); } };
}

/* ---------- 5 · Un hielo flota; el otro se hunde ---------- */
/* Dos cubos de 2.4 cm, uno de agua común (0.917 g/cm³) y otro de agua pesada (1.018), caen en 235 ml de agua (1.000). Cada uno lleva su
   peso, el empuje de lo que tiene sumergido, el arrastre del agua (Cd 1.05) y el agua que mueve consigo, la mitad de su volumen.
   En centímetros, gramos y segundos; z es la altura de su cara de abajo. Se ve a la tercera parte de su velocidad. */
const CUBO = 2.4, RV = 3.5, BASE = Math.PI * RV * RV, AGUA = 235;
function caen(z0) {
  const a = CUBO, a2 = a * a, g = 980, dt = 1 / 2400, F = [], Q = [.917, 1.018].map(d => ({ m: d * a ** 3, z: z0, v: 0, h: 0 })); let L = AGUA / BASE;
  for (let k = 0; k < 960; k++) {
    F.push([Q[0].z, Q[1].z, L]);
    for (let n = 0; n < 13; n++) {
      for (const q of Q) {
        const h = clamp(L - q.z, 0, a), M = q.m + .5 * a2 * h; if (h > q.h) q.v *= (q.m + .5 * a2 * q.h) / M; q.h = h;
        q.v += dt * (-q.m * g + a2 * h * g - .525 * a * h * q.v * Math.abs(q.v) - (h > 0 && h < a ? .3 * Math.sqrt(g * a2 * M) * q.v : 0)) / M; q.z += q.v * dt; if (q.z < 0) { q.z = 0; q.v = q.v < -3 ? -.15 * q.v : 0; }
      }
      L = (AGUA + a2 * (Q[0].h + Q[1].h)) / BASE;
    }
  }
  return u => { const k = clamp((u - .2) * 60, 0, F.length - 1), i = Math.min(F.length - 2, Math.floor(k)); return F[i].map((v, j) => mezcla(v, F[i + 1][j], k - i)); };
}
// Mide 7 cm de ancho por dentro y 9.2 de alto. x, piso: el centro de su fondo. U: cuánto mide un centímetro.
function vaso(p, x, piso, U) {
  const k = 2 * RV * U / 614.08, w = RV * U, cuerpo = traza(p, 'M0 0', 'iso-agua'), cara = crea('ellipse', { cx: x, rx: r1(w), ry: r1(w * .07), class: 'iso-agua iso-agua--cara' }, p), ondas = crea('g', {}, p), dentro = crea('g', {}, p), velo = traza(p, 'M0 0', 'iso-agua iso-agua--velo'); img2(p, x - 334.79 * k, piso - 806.13 * k, 726 * k, 820 * k);
  return { dentro, ondas, w, nivel(z) { const y = piso - z * U, d = `M${r1(x - w)} ${r1(y)}V${r1(piso - .5 * U)}Q${r1(x - w)} ${r1(piso)} ${r1(x - w + .4 * U)} ${r1(piso)}H${r1(x + w - .4 * U)}Q${r1(x + w)} ${r1(piso)} ${r1(x + w)} ${r1(piso - .5 * U)}V${r1(y)}Z`; pon(cuerpo, { d }); pon(velo, { d }); pon(cara, { cy: r1(y) }); return y; } };
}
const img2 = (p, x, y, width, height) => crea('image', { href: `${FIS}calor-vaso.webp`, x: r2(x), y: r2(y), width: r2(width), height: r2(height), preserveAspectRatio: 'none' }, p);
// La molécula de agua: el oxígeno, con 8 protones y 8 neutrones; cada hidrógeno, con 1 protón y, en el agua pesada, también 1 neutrón.
function molecula(p, pesada) {
  const r = 9.3, H = [-1, 1].map(s => [s * 65, 21]); H.forEach(([x, y]) => circulo(p, x, y, 41, 'iso-nube iso-nube--h')); circulo(p, 0, -29, 61, 'iso-nube'); const T = reparte(8, 8); junta(16).forEach(([x, y], i) => bola(p, T[i], r, x * r, -29 + y * r));
  return H.map(([x, y]) => { bola(p, 'p', r, x - (pesada ? .92 * r : 0), y + 4); return pesada ? bola(p, 'n', r, x + .92 * r, y + 4).g : null; }).filter(Boolean);
}
const HE = {
  tele: { caja: [0, 0, 988, 412], x: 494, piso: 352, U: 30, l: [[150, 212], [838, 212]], t: [30, 70, 394], agua: [[494, 394, 'agua: 1.00 g/cm^3']] },
  cel: { caja: [0, 0, 560, 786], x: 280, piso: 352, U: 30, l: [[136, 512], [424, 512]], t: [672, 708, 758], agua: [[482, 196, 'agua:'], [482, 232, '1.00 g/cm^3']] }
};
const hielos = pasos(3, {
  caja: modo => (HE[modo] || HE.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = HE[modo] || HE.tele, hora = reloj(modo, [1, 6, 9.6]), alPaso = conPasos(svg, [7, 2.4, 1]), lado = CUBO * o.U, z0 = (o.piso - 74) / o.U, M = caen(z0), v = vaso(capa, o.x, o.piso, o.U), dx = 1.6 * o.U, X = [o.x - dx, o.x + dx];
    const onda = X.map(x => crea('ellipse', { cx: x, class: 'iso-onda' }, v.ondas)), C = X.map(x => img(v.dentro, 'hielo', -lado / 2, -lado, lado)), L = o.l.map((c, i) => { const q = lente(capa, 118); return { q, c, n: molecula(q.dentro, i === 1) }; });
    const D = [['agua común', '1 + 1 + 16 = 18 uma', '0.92 g/cm^3'], ['agua pesada', '2 + 2 + 16 = 20 uma', '1.02 g/cm^3']].map((q, i) => q.map((s, k) => renglon(capa, o.l[i][0], o.t[k], [[s]], ['iso-dice', 'iso-nombre', 'iso-dice'][k]))), W = o.agua.flatMap(([x, y, s]) => renglon(capa, x, y, [[s]], 'iso-nombre')); repite(capa, svg, o.caja, modo === 'tele');
    const moja = [0, 1].map(i => cuando(u => M(u)[i] < M(u)[2]));
    return { empieza: alPaso, pinta(e) {
      const a = hora(e, 0), b = hora(e, 1), c = hora(e, 2), Q = M(a), y = v.nivel(Q[2]), P = C.map((n, i) => { const h = o.piso - Q[i] * o.U + (a < 0 ? 2 * Math.sin(1.7 * e.t) : 0); lleva(n, X[i], h); return [X[i], h - lado * .5]; });
      onda.forEach((n, i) => { const u = a - moja[i], k = entre(u, 0, 1.3); ver(n, u > 0 && k < 1); pon(n, { cy: r1(y), rx: r1(mezcla(lado * .5, lado * .74, k)), ry: r1(mezcla(2, v.w * .066, k)) }); pon(n, { 'stroke-opacity': r2(1 - k) }); });
      L.forEach(({ q, c: f, n }, i) => { const u = b - .25 * i; q.pinta(u, P[i], f, 12); n.forEach(g => tinte(g, va(u, 1.4, 1.9))); }); D.forEach((d, i) => { dicho(d[0], va(b, 1.2 + .25 * i, 1.7 + .25 * i)); dicho(d[1], va(b, 1.7 + .25 * i, 2.2 + .25 * i)); dicho(d[2], va(c, 0, .5)); }); dicho(W, va(c, 0, .5));
    }, corre };
  }
});

/* ---------- 6 · Cuántos neutrones tiene cada uno ---------- */
const CA = {
  tele: { caja: [0, 0, 988, 412], en: i => [494 * i, 0], s: [132, 186, 128], c: [352, 138], r: 20.5, t: [247, 302, 356] },
  cel: { caja: [0, 0, 560, 700], en: i => [0, 356 * i], s: [150, 176, 124], c: [372, 122], r: 20.5, t: [280, 274, 318] }
};
const carbonos = pasos(2, {
  caja: modo => (CA[modo] || CA.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = CA[modo] || CA.tele, hora = reloj(modo, [1.4, 5.4]), alPaso = conPasos(svg, [3.4, 3.6]);
    const L = [[12, 'casi 99 de cada 100 carbonos'], [14, 'es radiactivo']].map(([A, dato], i) => {
      const g = en(capa, ...o.en(i)), T = reparte(6, A - 6), P = junta(A); simbolo(g, ...o.s, 'C', A, 6); const orden = {}; ['p', 'n'].forEach(q => T.map((s, k) => k).filter(k => T[k] === q).sort((a, b) => P[a][1] - P[b][1]).forEach((k, j) => { orden[k] = j; }));
      const B = P.map(([x, y]) => bola(g, 'x', o.r, o.c[0] + x * o.r, o.c[1] + y * o.r)), f = renglon(g, o.t[0], o.t[1], [[`${A} - `], ['6', 'iso-acento'], [' = '], [`${A - 6} neutrones`, 'iso-fuerte']], 'iso-dice iso-dice--fina'), d = renglon(g, o.t[0], o.t[2], [[dato]], 'iso-nombre');
      return u => { B.forEach((b, k) => { const s = .2 * orden[k] + (T[k] === 'p' ? 0 : 1.3), w = va(u, s, s + .35); color(b.b, '--iso-x', T[k] === 'p' ? '--iso-p' : '--iso-n', w); tinte(b.s, T[k] === 'p' ? w : 0); b.b.classList.toggle('iso-b--lista', w > .5); }); f.forEach((q, k) => q(va(u, k < 2 ? 1.2 : 2.9, k < 2 ? 1.6 : 3.3))); dicho(d, va(u, 3.4, 3.9)); };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { L.forEach((f, i) => f(hora(e, i))); }, corre };
  }
});

/* ---------- 7 · Hace cuánto murió este mamut ---------- */
const VIDA = 5730, CUANTOS = 256;
const MA = {
  tele: { caja: [0, 0, 988, 412], m: [18, 264, 386], c: [44, 268, 330], suelo: [6, 418, 262], q: [452, 8, 15.8], n: [738, 46, 138, 178, 240], l: [112, 254, 308, 346], dice: [494, 399] },
  cel: { caja: [0, 0, 560, 706], m: [92, 240, 376], c: [116, 244, 322], suelo: [70, 490, 238], q: [22, 268, 15.8], n: [306, 304, 392, 430, 498], l: [62, 140, 566, 604], dice: [280, 676] }
};
const reloj14 = pasos(3, {
  caja: modo => (MA[modo] || MA.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = MA[modo] || MA.tele, cel = modo === 'cel', hora = reloj(modo, [1.6, 6, 10]), alPaso = conPasos(svg, [4, 3.2, 3.6]), ANDA = 2.8;
    const foto = (n, [x, piso, w]) => img(capa, n, x, piso - alto(n, w), w), vivo = foto('mamut', o.m), hueso = foto(CRANEO, o.c); traza(capa, `M${o.suelo[0]} ${o.suelo[2]}H${o.suelo[1]}`, 'iso-suelo');
    // cada átomo tiene su hora: salen al azar, pero a los 5,730 años quedan justo la mitad
    const z = azar(14), orden = Array.from({ length: CUANTOS }, (_, i) => [z(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), [qx, qy, qp] = o.q, D = orden.map(i => [qx + (i % 16 + .5) * qp, qy + (Math.floor(i / 16) + .5) * qp]), se = traza(capa, 'M0 0', 'iso-c14 iso-c14--ido'), es = traza(capa, 'M0 0', 'iso-c14');
    const [nx, n1, n2, n3, n4] = o.n; letra(capa, nx, n1, 'carbono\u201014', 'iso-nombre', 'start'); const num = letra(capa, nx, n2, '256', 'iso-cuenta', 'start'); letra(capa, nx, n3, 'átomos', 'iso-nombre', 'start'); const parte = ['queda la mitad', 'queda un cuarto', 'queda un octavo'].map(s => renglon(capa, nx, n4, [[s]], 'iso-nombre iso-fuerte', 'start'));
    const [x0, dx, yl, yt] = o.l, X = k => x0 + k * dx, fondo = traza(capa, `M${x0} ${yl}H${X(3)}`, 'iso-via'), van = traza(capa, 'M0 0', 'iso-via iso-via--ya'), T = [0, 1, 2, 3].map(k => { const g = crea('g', {}, capa); circulo(g, X(k), yl, 8, 'iso-via__punto'); letra(g, X(k), yt, k ? `${(VIDA * k).toLocaleString('en-US')}${cel ? '' : ' años'}` : 'muere', 'iso-chico'); return g; }), aqui = circulo(capa, x0, yl, 11, 'iso-via__aqui');
    const F = ['mientras come, repone el que pierde', 'cada 5,730 años queda la mitad', 'murió hace unos 17,000 años'].map(s => renglon(capa, ...o.dice, [[s]], 'iso-dice')); repite(capa, svg, o.caja, modo === 'tele'); let antes = -1;
    return { empieza: alPaso, pinta(e) {
      const H = [0, 1, 2].map(k => hora(e, k)), muere = va(H[0], 0, 1), v = entre(H[0], .9, .9 + ANDA) + entre(H[1], 0, ANDA) + entre(H[2], 0, ANDA), quedan = Math.round(CUANTOS * 2 ** -v);
      tinte(vivo, 1 - muere); tinte(hueso, muere); if (quedan !== antes) { antes = quedan; num.textContent = quedan; pon(es, { d: puntos(D.slice(0, quedan)) }); pon(se, { d: puntos(D.slice(quedan)) || 'M-20 -20' }); }
      // vivo, uno se va y otro entra: siempre hay 256
      if (v === 0) { const c = Math.floor(e.t / 1.1), k = entre(e.t / 1.1 - c, 0, .5), i = (c * 37 + 11) % CUANTOS; pon(es, { d: puntos(D.filter((_, j) => j !== i || k >= 1 || H[0] >= 0)) }); antes = -2; }
      parte.forEach((L, k) => dicho(L, va(H[k], (k ? 0 : .9) + ANDA, (k ? 0 : .9) + ANDA + .4) * (k < 2 ? 1 - va(H[k + 1], 0, .3) : 1))); [fondo, van, aqui, ...T].forEach((n, k) => tinte(n, k > 3 ? va(v, k - 3.05, k - 3) * muere : muere)); pon(van, { d: `M${x0} ${yl}H${r1(X(v) + .1)}` }); pon(aqui, { cx: r1(X(v)) });
      const fin = va(H[2], ANDA + .3, ANDA + .8), mitad = va(H[0], .9 + ANDA, 1.4 + ANDA); dicho(F[0], 1 - va(H[0], 0, .5)); dicho(F[1], mitad * (1 - va(H[2], ANDA, ANDA + .3))); dicho(F[2], fin);
    }, corre };
  }
});

/* ---------- 8 · Mismo elemento, distinta carga ---------- */
const CG = {
  tele: { caja: [0, 0, 988, 412], c: [[250, 162], [738, 162]], R: [48, 80, 112], nuc: 26, e: 10.5, alza: 34, nom: 32, fila: [[250, 314], [738, 314]], p: 25, b: 10.5, dy: 28, t: [[250, 398], [738, 398]] },
  cel: { caja: [0, 0, 560, 520], c: [[132, 138], [428, 138]], R: [40, 66, 92], nuc: 23, e: 10, alza: 26, nom: 28, fila: [[280, 282], [280, 426]], p: 27.5, b: 11.5, dy: 30, t: [[280, 364], [280, 508]] }
};
// Un átomo por capas. Sus electrones se mecen en su lugar; el último de la capa de afuera queda en el ángulo que se le diga.
function atomo(p, x, y, Z, capas, R, nuc, re, fuera = -30) {
  const g = en(p, x, y), anillos = capas.map((_, k) => circulo(g, 0, 0, R[k], 'iso-orbita')); circulo(g, 0, 0, nuc, 'iso-b iso-b--p'); if (nuc > 15) letra(g, 0, nuc * .36, `${Z}+`, 'iso-nucleo');
  const lugar = (k, j, n, t) => { const a = (k === 2 ? fuera + 360 / (n > 1 ? 8 : 1) * j : 90 + 50 * k + 360 / n * j) * RAD + .09 * Math.sin(.8 * t + 1.7 * k); return [R[k] * Math.cos(a), R[k] * Math.sin(a)]; };
  const E = capas.map((n, k) => Array.from({ length: n }, () => bola(g, 'e', re)));
  return { g, anillos, E, lugar: (t, j = 0, n = 1) => lugar(2, j, n, t), pinta(t) { E.forEach((L, k) => L.forEach((b, j) => { const [a, c] = lugar(k, capas[k] === 7 ? j + 1 : j, capas[k], t); lleva(b.g, a, c); })); } };
}
const carga = pasos(2, {
  caja: modo => (CG[modo] || CG.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = CG[modo] || CG.tele, hora = reloj(modo, [1.4, 5.4]), alPaso = conPasos(svg, [3, 3]), D = [['sodio', 'Na', 11, [2, 8, 1], -30], ['cloro', 'Cl', 17, [2, 8, 7], -150]], A = D.map(([, , Z, C, f], i) => atomo(capa, ...o.c[i], Z, C, o.R, o.nuc, o.e, f)); D.forEach(([n], i) => letra(capa, o.c[i][0], o.nom, n, 'iso-nombre'));
    // cada renglón junta a los protones con los electrones, uno con uno: el que se queda sin pareja es la carga
    const F = D.map(([, s, Z], i) => { const n = Z + i, [cx, y] = o.fila[i], x0 = cx - (n - 1) / 2 * o.p, g = crea('g', {}, capa), mas = Array.from({ length: Z }, (_, k) => bola(g, 'p', o.b, x0 + k * o.p, y)), men = Array.from({ length: n }, (_, k) => bola(g, 'e', o.b, x0 + k * o.p, y + o.dy)), x = x0 + (n - 1) * o.p; return { x, y, ult: men[n - 1], aro: circulo(g, x, i ? y + o.dy : y, o.b + 4.5, 'iso-marca'), t: relevo(capa, ...o.t[i], [[`${s}: neutro`]], i ? [['Cl^-', 'iso-fuerte'], [': anión, ganó 1 electrón']] : [['Na^+', 'iso-fuerte'], [': catión, perdió 1 electrón']], 'iso-nombre') }; });
    const viaja = A[0].E[2][0]; capa.appendChild(viaja.g); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const a = hora(e, 0), b = hora(e, 1); A.forEach(q => q.pinta(e.t)); const q0 = A[0].lugar(e.t), q1 = A[1].lugar(e.t, 0, 8), s = .5 * va(a, .1, 1.7) + .5 * va(b, 0, 1.6), flota = s === .5 ? 2.4 * Math.sin(1.9 * e.t) : 0;
      lleva(viaja.g, mezcla(o.c[0][0] + q0[0], o.c[1][0] + q1[0], s), mezcla(o.c[0][1] + q0[1], o.c[1][1] + q1[1], s) - o.alza * 4 * s * (1 - s) + flota); tinte(A[0].anillos[2], 1 - va(a, .6, 1.5));
      F.forEach((f, i) => { const u = i ? b : a, k = i ? va(u, 1.3, 1.9) : 1 - va(u, .1, .8); tinte(f.ult.g, k); lleva(f.ult.g, f.x + 16 * (1 - k), f.y + o.dy); tinte(f.aro, va(u, i ? 1.9 : 1.1, i ? 2.3 : 1.5)); f.t(va(u, 1.7, 2.3)); });
    }, corre };
  }
});

/* ---------- 9 · Cuántos electrones tiene cada ion ---------- */
const CU = {
  tele: { caja: [0, 0, 988, 412], en: i => [494 * i, 0], s: [112, 108, 112], z: [290, 100], fila: [247, 180], p: 33, b: 13.5, dy: 39, t: [247, 308, 362] },
  cel: { caja: [0, 0, 560, 676], en: i => [0, 350 * i], s: [150, 92, 104], z: [330, 86], fila: [280, 148], p: 37, b: 14.5, dy: 42, t: [280, 262, 306] }
};
const cuantos = pasos(2, {
  caja: modo => (CU[modo] || CU.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = CU[modo] || CU.tele, hora = reloj(modo, [1.4, 5.4]), alPaso = conPasos(svg, [3.4, 3.4]);
    const L = [['Al', '3+', 13, -3, 'perdió 3'], ['O', '2-', 8, 2, 'ganó 2']].map(([s, q, Z, d, dice], i) => {
      const g = en(capa, ...o.en(i)), [sx, sy, m] = o.s, t = letra(g, sx + (i ? 18 : 0), sy, s, 'iso-simbolo', 'middle'), w = m * (i ? .39 : .5); t.style.fontSize = `${m}px`; letra(g, sx + (i ? 18 : 0) + w, sy - m * .4, q, 'iso-simbolo', 'start').style.fontSize = `${r1(m * .5)}px`; letra(g, ...o.z, `Z = ${Z}`, 'iso-dice iso-acento', 'start');
      const n = Math.max(Z, Z + d), [cx, y] = o.fila, X = k => cx + (k - (n - 1) / 2) * o.p, ye = y + o.dy; for (let k = 0; k < Z; k++) bola(g, 'p', o.b, X(k), y); const H = Array.from({ length: Math.max(0, -d) }, (_, k) => circulo(g, X(Z + d + k), ye, o.b - 1, 'iso-hueco')), E = Array.from({ length: n }, () => bola(g, 'e', o.b));
      const f = renglon(g, o.t[0], o.t[1], [[String(Z), 'iso-acento'], [` ${d < 0 ? '-' : '+'} ${Math.abs(d)} = `], [`${Z + d} electrones`, 'iso-fuerte']], 'iso-dice iso-dice--fina'), di = renglon(g, o.t[0], o.t[2], [[`${q}: `], [`${dice} electrones`]], 'iso-nombre');
      return u => {
        E.forEach((b, k) => { const j = k - Math.min(Z, Z + d), cambia = j >= 0, s0 = 1.5 + .22 * j; let op = va(u, .05 * k, .05 * k + .3), x = X(k), yy = ye; if (cambia && d < 0) { const v = va(u, s0, s0 + .9); op *= 1 - v; x += 34 * v; yy += 26 * v; } else if (cambia) { const v = va(u, s0, s0 + .9); op = va(u, s0, s0 + .3); x += 70 * (1 - v); yy += 30 * (1 - v); } tinte(b.g, op); lleva(b.g, x, yy); });
        H.forEach((h, k) => tinte(h, va(u, 1.6 + .22 * k, 2 + .22 * k))); dicho(di, va(u, 1.7, 2.2)); dicho(f, va(u, 2.7, 3.2));
      };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { L.forEach((f, i) => f(hora(e, i))); }, corre };
  }
});

/* ---------- 10 · Mismo elemento, distinto acomodo ---------- */
/* Los dos cristales, con sus distancias en ångströms. Grafito: capas de hexágonos, con 1.42 entre átomos y 3.35 de una capa a otra; entre
   capas no hay enlaces. Diamante: 1.54 y cada átomo con cuatro vecinos; se ve una rebanada, con uno de sus átomos y sus cuatro enlaces
   más oscuros. psi: cuánto se gira; fi: desde qué tan arriba se mira, en grados. */
const REDES = { grafito: { p: 1.42, sube: 0, alto: 3.35, N: 1, psi: 7, fi: 20 }, diamante: { p: 1.4519, sube: .5133, alto: 2.0533, N: 3, psi: 22, fi: 20 } };
function red(tipo) {
  // del grafito, dos hileras de hexágonos por capa; del diamante, una rebanada de 2.8 Å de fondo
  const { p, sube, alto: al, N } = REDES[tipo], di = tipo === 'diamante', m = Math.sqrt(3) / 2 * p, g = REDES[tipo].psi * RAD, A = [], U = [], cabe = ([x, , z, c]) => di ? Math.abs(x * Math.sin(g) + z * Math.cos(g)) < 1.42 : Math.abs(z + (c & 1) * p / 2) < 1.76 * p;
  for (let c = -N; c <= N; c++) for (let j = -7; j <= 7; j++) for (let i = -8; i <= 8; i++) {
    const z = 1.5 * p * j + (di ? c * p : .25 * p - (c & 1) * p / 2), x = (2 * i + (j & 1)) * m + (di ? 0 : (c & 1) * m), y = c * al, a = [x, y, z, c], b = [x, y + sube, z + p, c]; for (const q of [a, b]) if (cabe(q)) A.push(q);
    for (const [q, w] of [[a, b], ...[1, -1].map(s => [a, [x + s * m, y + sube, z - p / 2, c]]), ...(di ? [[b, [x, y + al, z + p, c + 1]]] : [])]) if (cabe(q) && cabe(w)) U.push([q, w]);
  }
  return { A, U };
}
// Tres tantos, de atrás hacia adelante: los enlaces, los átomos y, en cada átomo, sus protones.
function cristal(p, tipo, S) {
  const { A, U } = red(tipo), { psi, fi } = REDES[tipo], [cp, sp, cf, sf] = [Math.cos(psi * RAD), Math.sin(psi * RAD), Math.cos(fi * RAD), Math.sin(fi * RAD)], ve = ([x, y, z, c], s) => { const X = x + s * c, a = X * cp - z * sp, b = X * sp + z * cp; return [a * S, -(y * cf + b * sf) * S, b]; };
  const hojas = tipo === 'grafito' ? [-1, 0, 1].map(k => [k, traza(p, 'M0 0', 'iso-capa')]) : [], capa = k => ({ u: traza(p, 'M0 0', `iso-enlace iso-enlace--${k}`, { 'stroke-width': r1(.2 * S) }), a: traza(p, 'M0 0', `iso-at iso-at--${k}`, { 'stroke-width': r1(.68 * S) }), n: traza(p, 'M0 0', 'iso-at__p', { 'stroke-width': r1(.28 * S) }) }), G = [0, 1, 2].map(capa), D = A.map(q => ve(q, 0)[2]), a0 = Math.min(...D), a1 = Math.max(...D), tanto = b => 2 - clamp(Math.floor(3 * (b - a0) / (a1 - a0 + .01)), 0, 2);
  const pinta = (g, E, P) => { const d = puntos(P) || 'M0 0'; pon(g.u, { d: E.map(([q, w]) => `M${r1(q[0])} ${r1(q[1])}L${r1(w[0])} ${r1(w[1])}`).join('') || 'M0 0' }); pon(g.a, { d }); pon(g.n, { d }); };
  if (tipo === 'diamante') { const o = [0, 0, 0, 0], V = U.filter(q => q.some(w => Math.hypot(...w.slice(0, 3)) < .01)).map(q => q.map(w => ve(w, 0))); pinta(capa(3), V, [ve(o, 0), ...V.flat()]); }
  return s => { const E = [[], [], []], P = [[], [], []]; hojas.forEach(([k, n]) => { const z = -(k & 1) * 1.42 / 2, L = [[-12, -2.5], [12, -2.5], [12, 2.5], [-12, 2.5]].map(([x, d]) => ve([x, k * 3.35, z + d, k], s)); pon(n, { d: 'M' + L.map(q => `${r1(q[0])} ${r1(q[1])}`).join('L') + 'Z' }); }); U.forEach(q => { const [a, b] = q.map(w => ve(w, s)); E[tanto((a[2] + b[2]) / 2)].push([a, b]); }); A.forEach(q => { const a = ve(q, s); P[tanto(a[2])].push(a); }); G.forEach((g, k) => pinta(g, E[k], P[k])); };
}
// «carbono», en letra cursiva y de un solo trazo: los puntos por los que pasa la punta; la «o» mide 10 de alto.
const TRAZO = '7.7,8 6.9,9.5 4.7,10 2.2,8.5 0.9,4.8 2,1.3 4.8,0 8,1.6 10.2,5.2 12.6,8.8 15.6,10.1 18.3,9.3 15.9,9.7 13,8 11.6,4.6 12.5,1.1 14.6,0 17.2,2.2 19,7 19.6,9.8 19,5 19.3,1.2 21.2,0 23.6,1.5 26.4,6 27.8,10.8 28.9,10.9 29.6,9.5 32.2,9.6 32.9,8.6 32.2,4.4 32.6,1 34.4,0 36.8,1.5 40.4,7.6 43.3,15 43.5,19.6 42,20.8 40.3,18.2 39.7,11 40,3.4 41.6,0.4 44.2,0 46.8,2.4 47.4,6 46.2,8.9 44.6,8.6 45.2,7.2 48.4,7.2 51.6,8.8 55.4,10 53.4,9.2 51.9,6.4 52,3 53.8,0.3 56.6,0.3 58.9,3 59.2,6.8 57.4,9.7 55.9,9.4 56.6,7.9 59.6,7.5 62.6,8.6 64.4,10 65.3,8.6 65,4 64.9,0.3 65.6,3.4 68,8.4 70.5,10 72.2,8.4 72.2,4 72.7,1 74.4,0 76.6,1.4 78.4,4.8 80.4,8.4 83.2,10 81.5,8.8 80.2,6.2 80.1,3 81.6,0.3 84.4,0.3 86.7,3 87,6.8 85.2,9.7 83.7,9.4 84.4,7.9 87.4,7.5 90.4,8.6';
const PALABRA = (() => {
  const P = TRAZO.split(' ').map(s => s.split(',').map(Number)), Q = [P[0], ...P, P[P.length - 1]], R = [], d = (a, b) => Math.max(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** .25, 1e-3);
  for (let i = 1; i < Q.length - 2; i++) { const [a, b, c, e] = Q.slice(i - 1, i + 3), t1 = d(a, b), t2 = t1 + d(b, c), t3 = t2 + d(c, e); for (let k = 0; k < 6; k++) { const t = t1 + (t2 - t1) * k / 6, m = (p, q, u, v) => [0, 1].map(j => ((v - t) * p[j] + (t - u) * q[j]) / (v - u)), x = m(a, b, 0, t1), y = m(b, c, t1, t2), z = m(c, e, t2, t3); R.push(m(m(x, y, 0, t2), m(y, z, t1, t3), t1, t2)); } }
  R.push(P[P.length - 1]); const I = R.map(([x, y]) => [x + .2 * y, -y]), L = [0]; for (let i = 1; i < I.length; i++) L.push(L[i - 1] + Math.hypot(I[i][0] - I[i - 1][0], I[i][1] - I[i - 1][1]));
  const T = L[L.length - 1]; return f => { const s = clamp(f, 0, 1) * T; let i = 1; while (i < I.length - 1 && L[i] < s) i++; const k = clamp((s - L[i - 1]) / (L[i] - L[i - 1]), 0, 1), fin = [mezcla(I[i - 1][0], I[i][0], k), mezcla(I[i - 1][1], I[i][1], k)]; return { fin, L: [...I.slice(0, i), fin] }; };
})();
const AC = {
  tele: { caja: [0, 0, 988, 412], en: i => [504 * i, 0], hoja: [0, 268, 484, 144], w: [34, 374, 2.06], mano: .185, l: [112, 106], t: [232, 62, 108, 146] },
  cel: { caja: [0, 0, 560, 860], en: i => [0, 444 * i], hoja: [0, 268, 560, 148], w: [44, 378, 2.4], mano: .2, l: [124, 112], t: [248, 62, 110, 148] }
};
const MANOS = [['mano-lapiz', 1277, [1, 399.1]], ['mano-diamante', 1326, [42.3, 343.2]]], ESCRIBE = 3.4;
const acomodo = pasos(2, {
  caja: modo => (AC[modo] || AC.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = AC[modo] || AC.tele, hora = reloj(modo, [1, 7]), alPaso = conPasos(svg, [6.2, 6.2]), [wx, wy, k] = o.w, lugar = ([x, y]) => [wx + k * x, wy + k * y];
    const L = [['grafito', 'suave: sus capas', 'se deslizan'], ['diamante', 'duro: cada átomo,', 'unido a cuatro']].map((D, i) => {
      const g = en(capa, ...o.en(i)), [hx, hy, hw, hh] = o.hoja, id = unico('hoja'); recta(crea('clipPath', { id }, g), hx, hy, hw, hh, null, { rx: 5 }); recta(g, hx, hy, hw, hh, i ? 'iso-vidrio' : 'iso-papel', { rx: 5 }); const c = crea('g', { 'clip-path': `url(#${id})` }, g);
      if (i) traza(c, [[70, 44], [136, 14], [330, 60], [410, 12]].map(([x, w]) => `M${x} ${hy + hh}l${hh * .7} ${-hh}h${w}l${r1(-hh * .7)} ${hh}Z`).join(''), 'iso-vidrio__brillo'); else traza(c, [0, 1, 2].map(j => `M${hx} ${wy + 6 - 46 + 46 * j}H${hx + hw}`).join(''), 'iso-papel__raya');
      const sombra = i ? traza(g, 'M0 0', 'iso-raya iso-raya--sombra', { transform: 'translate(1 1.6)' }) : null, tr = traza(g, 'M0 0', `iso-raya iso-raya--${i ? 'vidrio' : 'lapiz'}`), q = lente(g, 98), pintaRed = cristal(q.dentro, ['grafito', 'diamante'][i], i ? 21 : 20); pintaRed(0);
      const [n, px, punta] = MANOS[i], w = px * o.mano, m = img(g, n, 0, 0, w), T = D.map((s, j) => renglon(g, o.t[0], o.t[j + 1], [[s, j ? null : 'iso-fuerte']], j ? 'iso-nombre' : 'iso-dice', 'start')), [lx, ly] = o.l, inicio = lugar(PALABRA(.06).fin); let antes = null;
      return (u, t) => {
        const f = entre(u, .4, .4 + ESCRIBE), W = PALABRA(f), [x, y] = lugar(W.fin), alza = 1 - va(u, 0, .4) + va(u, .5 + ESCRIBE, 1 + ESCRIBE), flota = u < 0 ? 1.6 * Math.sin(1.6 * t + 2 * i) : 0; lleva(m, x - punta[0] * w / 620 + 9 * alza, y - punta[1] * w / 620 - 13 * alza + flota);
        if (f !== antes) { antes = f; const d = f > 0 ? 'M' + W.L.map(p => lugar(p).map(r1).join(' ')).join('L') : 'M-20 -20'; pon(tr, { d }); if (sombra) pon(sombra, { d }); } const v = u - ESCRIBE - .7; q.pinta(v, inicio, [lx, ly], 12); if (!i && v > 0) pintaRed(1.3 * Math.sin(.8 * v)); T.slice(1).forEach(r => dicho(r, va(v, 1.2, 1.7)));
      };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { L.forEach((f, i) => f(hora(e, i), e.t)); }, corre };
  }
});

/* ---------- 11 · O₂ y O₃ ---------- */
// Cada átomo de oxígeno lleva sus protones al centro. En el O₃, los tres hacen un ángulo de 117°.
const O2 = [[-.6, 0], [.6, 0]], O3 = [[-1.09, .33], [1.09, .33], [0, -.33]];
const moleculaO = (p, F, r, c = '') => { const g = crea('g', {}, p), k = r * 1.24; F.forEach(([x, y]) => circulo(g, x * k, y * k, r, `iso-o${c}`)); F.forEach(([x, y]) => circulo(g, x * k, y * k, r * .3, 'iso-o__p')); return g; };
const OZ = {
  tele: { caja: [0, 0, 988, 412], v: [428, 0, 560, 412], ix: 46, tx: 102, y: [52, 176], t: [[62, 100], [186, 228, 264, 322, 358]] },
  cel: { caja: [0, 0, 560, 764], v: [0, 0, 560, 408], ix: 56, tx: 122, y: [454, 566], t: [[466, 504], [578, 618, 654, 708, 744]] }
};
const ozono = pasos(3, {
  caja: modo => (OZ[modo] || OZ.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = OZ[modo] || OZ.tele, hora = reloj(modo, [1, 4, 8]), alPaso = conPasos(svg, [1.4, 3, 2.4]), [vx, vy, W, H] = o.v, g = en(capa, vx, vy), id = unico('cielo'), cielo = unico('azul'), bruma = unico('bruma'); recta(crea('clipPath', { id }, g), 0, 0, W, H, null, { rx: 10 });
    const defs = crea('defs', {}, g), tono = (n, L) => { const q = crea('linearGradient', { id: n, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); L.forEach(([offset, c, a]) => crea('stop', { offset, 'stop-color': c, 'stop-opacity': a ?? 1 }, q)); }; tono(cielo, [[0, '#2f5c8f'], [.3, '#6fa3cb'], [.62, '#d3e5ee'], [1, '#e6eff2']]); tono(bruma, [[0, '#a8763f', 0], [.4, '#a8763f', .62], [.75, '#a8763f', .5], [1, '#a8763f', 0]]);
    const c = crea('g', { 'clip-path': `url(#${id})` }, g); recta(c, 0, 0, W, H, 'iso-liso', { fill: `url(#${cielo})` }); const banda = recta(c, 0, 62, W, 52, 'iso-liso iso-banda'), rayos = Array.from({ length: 10 }, () => [traza(c, 'M0 0', 'iso-uv iso-uv--halo'), traza(c, 'M0 0', 'iso-uv')]), hv = alto('valle', W); img(c, 'valle', 0, H - hv, W);
    const humo = recta(c, 0, H - 168, W, 130, 'iso-liso', { fill: `url(#${bruma})` }), z = azar(8), nube = (F, n, y0, y1, r) => { const q = crea('g', {}, c), L = Array.from({ length: n }, (_, i) => ({ g: moleculaO(q, F, r, ' iso-o--aire'), x: (i + .2 + .6 * z()) * (W + 60) / n, y: mezcla(y0, y1, ((i * 5 + 2) % n + z()) / n), v: 5 + 5 * z(), f: TAU * z() })); return { q, pinta(t) { L.forEach(m => lleva(m.g, (m.x + m.v * t) % (W + 60) - 30, m.y + 3 * Math.sin(.6 * t + m.f), 14 * Math.sin(.4 * t + m.f))); } }; };
    const N = [nube(O2, 9, 168, H - 92, 8), nube(O3, 9, 76, 100, 7), nube(O3, 8, H - 142, H - 66, 8)];
    [O2, O3].forEach((M, i) => lleva(moleculaO(capa, M, 19), o.ix, o.y[i])); const dos = (y, a, b) => renglon(capa, o.tx, y, [[a, 'iso-fuerte'], [b]], 'iso-nombre', 'start'), uno = (y, s) => renglon(capa, o.tx, y, [[s]], 'iso-nombre', 'start');
    ['O_2, oxígeno', 'O_3, ozono'].forEach((s, i) => renglon(capa, o.tx, o.t[i][0], [[s]], 'iso-dice', 'start')); const F = [[uno(o.t[0][1], 'el que respiramos')], [dos(o.t[1][1], 'arriba', ' detiene 9 de cada'), uno(o.t[1][2], '10 rayos UV\u2010B')], [dos(o.t[1][3], 'a ras del suelo', ' irrita'), uno(o.t[1][4], 'los pulmones')]]; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const T = [0, 1, 2].map(k => hora(e, k)); N.forEach((n, k) => { tinte(n.q, va(T[k], k === 1 ? 0 : .2, k === 1 ? .6 : .9)); n.pinta(e.t); }); tinte(banda, va(T[1], 0, .6)); tinte(humo, va(T[2], 0, 1.2));
      rayos.forEach((R, i) => { const pasa = i === 6, yf = pasa ? H - 74 : 84 + 7 * ((i * 3) % 4), k = entre(T[1], .6 + .05 * i, (pasa ? 2.1 : 1.3) + .05 * i), x0 = W * (.34 + .068 * i), y = (yf + 14) * k - 14, d = `M${r1(x0 + 4)} -14L${r1(x0 - .28 * y)} ${r1(y)}`; R.forEach((n, j) => { ver(n, k > 0); pon(n, { d }); if (j) pon(n, { 'stroke-dashoffset': r1(-(30 * e.t) % 24) }); }); });
      F.forEach((L, k) => L.forEach(f => dicho(f, va(T[k], k ? 1.4 : .5, k ? 1.9 : 1))));
    }, corre };
  }
});

/* ---------- 12 · Qué cambia en cada uno ---------- */
const RE = {
  tele: { caja: [0, 0, 988, 412], c: [[164, 142], [494, 142], [824, 142]], n: -108, d: 114, t: 166, fin: [494, 398] },
  cel: { caja: [0, 0, 560, 944], c: [[280, 126], [280, 420], [280, 714]], n: -94, d: 104, t: 148, fin: [280, 926] }
};
const resumen = pasos(3, {
  caja: modo => (RE[modo] || RE.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = RE[modo] || RE.tele, hora = reloj(modo, [1, 3, 5]), alPaso = conPasos(svg, [1, 1, 2.6]), D = [['isótopos', '^1^2C  y  ^1^4C', 'los neutrones'], ['iones', 'Na  y  Na^+', 'los electrones'], ['alótropos', 'grafito y diamante', 'el acomodo']];
    const C = o.c.map(([x, y], i) => { const g = en(capa, x, y), m = []; letra(g, 0, o.n, D[i][0], 'iso-dice'); renglon(g, 0, o.d, [[D[i][1]]], 'iso-nombre');
      if (i === 0) [12, 14].forEach((A, k) => { const r = 13.4, T = reparte(6, A - 6), q = en(g, k ? 72 : -72, 0); const P = junta(A).map(([a, b], j) => ({ n: bola(q, T[j], r, a * r, b * r), q: T[j], y: b })); if (k) P.filter(p => p.q === 'n').sort((a, b) => a.y - b.y).slice(0, 2).forEach(p => { m.push(circulo(p.n.g, 0, 0, r + 2.4, 'iso-marca')); }); });
      if (i === 1) [[2, 8, 1], [2, 8]].forEach((K, k) => { const a = atomo(g, k ? 76 : -76, 0, 11, K, [27, 46, 65], 13, 6.5); a.pinta(0); if (!k) m.push(circulo(a.E[2][0].g, 0, 0, 12, 'iso-marca')); });
      if (i === 2) ['grafito', 'diamante'].forEach((n, k) => { const q = en(g, k ? 76 : -76, 0), ix = unico('red'); circulo(crea('clipPath', { id: ix }, q), 0, 0, 66); circulo(q, 0, 0, 66, 'iso-lente__fondo'); cristal(crea('g', { 'clip-path': `url(#${ix})` }, q), n, 14)(0); circulo(q, 0, 0, 66, 'iso-lente iso-lente--fina'); });
      const t = renglon(g, 0, o.t, [[D[i][2]]], 'iso-dice'); return u => { dicho(t, va(u, .1, .6)); m.forEach(n => tinte(n, va(u, .1, .6))); }; });
    const fin = renglon(capa, ...o.fin, [['los protones, nunca']], 'iso-dato iso-acento'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { C.forEach((f, i) => f(hora(e, i))); dicho(fin, va(hora(e, 2), 1.7, 2.3)); }, corre };
  }
});

const PIEZAS = { decide, numeros, hidrogenos, hielos, carbonos, reloj: reloj14, carga, cuantos, acomodo, ozono, resumen };
arranca(PIEZAS); alImprimir(PIEZAS);
