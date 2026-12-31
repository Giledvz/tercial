/* piezas-clasificacion.js — los dibujos de «Clasificación de la materia» (Química, tema 1). El motor es assets/js/piezas.js.

   Una sola idea manda: cada cosa sale dos veces, como se ve y, en la lente, de qué está hecha. Dos preguntas la mandan a su lugar.
     vasos     dos vasos que se ven iguales: uno es sólo agua y el otro, agua con sal;
     atomos    un alambre de cobre y la sal: un solo tipo de átomo o dos;
     cuenta    O₂, CO y H₂O: los átomos iguales se enciman, y quedan los tipos;
     unidos    el sodio arde en el cloro y aparece la sal; la sal se revuelve en el agua y sigue siendo sal;
     fases     el mismo vaso con sal, con aceite y con arena: una, dos y tres fases. Al tocarlo se agita;
     sangre    del tubo a las células: se ve uniforme hasta que uno se acerca;
     ruta      ocho cosas contestan las dos preguntas y llegan a su lugar;
     modelos   los cuatro modelos de partículas, para decir qué es cada uno.
   Un color, un elemento, el mismo en todas las pantallas. Nada va a ojo: en las lentes, 10.5 miden 1 Å y los tamaños y las distancias son
   los medidos; hay un ion por cada 14 o 15 moléculas de agua, como al echar 20 g de sal en 180 g de agua; en la sangre hay un
   glóbulo blanco por cada 700 rojos. */
import { arranca, clamp, crea, escribe, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, blando, bolitas, boton, claro, con, entre, puntos, sinMovimiento, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';

const FIS = '../../fisica/img/';
const img = (p, n, x, y, w, h, a = {}) => crea('image', { href: n.includes('/') ? `${n}.webp` : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);
const letra = (p, x, y, s, c, ancla = 'middle') => escribe(rotulo(p, x, y, '', c, { 'text-anchor': ancla }), s);
const YA = () => sinMovimiento.matches ? 99 : 0;
// En la tele, cada → revela una marca de la pantalla y el dibujo la sigue: h[k] es la hora en que empezó el paso k.
// dura[k]: lo que tarda el paso k; si se pica → antes, ese paso se termina.
function conPasos(svg, hace, dura = []) {
  const marcas = [...svg.parentNode.querySelectorAll('[data-revela]')], alPaso = () => {
    const P = svg.__pieza; if (!P || P.modo() !== 'tele') return; const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, van = e.h.filter(v => v !== null).length; if (n === van) return;
    const m = n > van && hace ? hace(e, n) : {}, t = m.t ?? e.t; P.va({ ...m, h: e.h.map((v, i) => i >= n ? null : i === n - 1 ? v ?? t - (n - van > 1 ? 99 : YA()) : Math.min(v ?? t - 99, n > van ? t - (dura[i] || 0) : 1e9)) });
  };
  if (marcas.length && !svg.__pasa) { svg.__pasa = new MutationObserver(alPaso); marcas.forEach(q => svg.__pasa.observe(q, { attributes: true, attributeFilter: ['class'] })); }
  return () => queueMicrotask(alPaso);
}
// La hora de cada paso: en la tele, cuando se picó →; al leer, sola. u es cuánto lleva (−1 si no empieza).
const reloj = (modo, SOLAS) => (e, i) => { const h = modo === 'tele' ? e.h[i] : e.t > 90 ? 0 : SOLAS[i] + (e.otra || 0); return h === null ? -1 : e.t - h; };

/* ---------- Lo que se ve en la lente ---------- */
const AA = 10.5, R0 = 125;   // 10.5 miden 1 Å: la lente ve 11.9 Å hacia cada lado
/* El agua, sola o con sal: la misma mezcla de «Disoluciones». Discos que chocan (Lennard-Jones en 2D: entre ellos sólo empujan; el agua sí se
   pega a los iones), en un cuadro que se repite por sus cuatro lados. 26 puntos son 1 de tamaño. El agua, el Na⁺ y el Cl⁻ llevan sus radios. */
function liquido(semilla, sal) {
  const z = azar(semilla), N = 132, ES = 26, L = 12.6, ANG = 52.25 / GR, OH = .96 * AA, TAM = [1, .714, 1.286], DT = .0061, F = () => new Float64Array(N), de = d => d - L * Math.round(d / L), normal = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(TAU * z());
  const x = F(), y = F(), vx = F(), vy = F(), fx = F(), fy = F(), A = F(), q = new Uint8Array(N), V = new Int32Array(N * 40); let nv = 0, cuadros = 0, debe = 0;
  for (let i = 0; i < N; i++) { const f = Math.floor(i / 11); x[i] = (i % 11 + (f & 1 ? .75 : .25)) * L / 11 - L / 2; y[i] = (f + .5) * L / 12 - L / 2; A[i] = i * 2.39996; vx[i] = .6 * normal(); vy[i] = .6 * normal(); }
  if (sal) for (let k = 0; k < 8; k++) { const f = k >> 2, a = (k % 4 + (f & 1 ? .8 : .3)) * L / 4 - L / 2, b = (f + .5) * L / 2 - L / 2; let m = -1, d = 99; for (let i = 0; i < N; i++) { const r = Math.hypot(de(x[i] - a), de(y[i] - b)); if (!q[i] && r < d) { d = r; m = i; } } q[m] = k & 1 ? 1 : 2; }
  function vecinos() { nv = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = de(x[i] - x[j]); if (dx > 3.4 || dx < -3.4) continue; const dy = de(y[i] - y[j]), r = dx * dx + dy * dy; if (r < (q[i] || q[j] ? 11.5 : 2.6)) { V[nv++] = i; V[nv++] = j; } } }
  function fuerzas() {
    fx.fill(0); fy.fill(0);
    for (let k = 0; k < nv; k += 2) {
      const i = V[k], j = V[k + 1], s = (TAM[q[i]] + TAM[q[j]]) / 2, dx = de(x[i] - x[j]), dy = de(y[i] - y[j]), d2 = dx * dx + dy * dy, r = d2 / (s * s), iones = q[i] && q[j]; let f = 0;
      if (r < (!iones && (q[i] || q[j]) ? 6.25 : 1.26)) { const a = 1 / Math.max(r, .62), b = a * a * a; f = 24 * (iones ? 1 : q[i] || q[j] ? 1.3 : 1) * a * (2 * b * b - b) / (s * s); }
      if (iones && d2 < 10.2) { const d = Math.sqrt(d2) || 1; f += 1.6 * (1 - d / 3.2) / d; }   // con agua de por medio, los iones no se juntan
      fx[i] += f * dx; fy[i] += f * dy; fx[j] -= f * dx; fy[j] -= f * dy;
    }
  }
  function paso() {
    let K = 0, mx = 0, my = 0; for (let i = 0; i < N; i++) { vx[i] += fx[i] * DT / 2; vy[i] += fy[i] * DT / 2; x[i] += vx[i] * DT; y[i] += vy[i] * DT; }
    fuerzas(); for (let i = 0; i < N; i++) { vx[i] += fx[i] * DT / 2; vy[i] += fy[i] * DT / 2; mx += vx[i] / N; my += vy[i] / N; }
    for (let i = 0; i < N; i++) K += (vx[i] - mx) ** 2 + (vy[i] - my) ** 2; const l = Math.sqrt(clamp(1 + DT / .3 * (.5 / Math.max(K / (2 * N), 1e-4) - 1), .9, 1.1)); for (let i = 0; i < N; i++) { vx[i] = (vx[i] - mx) * l; vy[i] = (vy[i] - my) * l; }
  }
  // Cada molécula gira hasta acomodarse: el oxígeno hacia el Na⁺; un hidrógeno hacia el Cl⁻ o hacia el oxígeno de al lado.
  function gira(seg) {
    const tq = fx; tq.fill(0); const une = (i, dx, dy, s) => { const h = Math.atan2(dy, dx); if (s === 1) tq[i] += 5 * Math.sin(h + Math.PI - A[i]); else if (s) tq[i] += 5 * (Math.cos(h - A[i] - ANG) > Math.cos(h - A[i] + ANG) ? Math.sin(h - A[i] - ANG) : Math.sin(h - A[i] + ANG)); else for (const u of [ANG, -ANG]) { const hx = OH * Math.cos(A[i] + u), hy = OH * Math.sin(A[i] + u), ex = hx - dx, ey = hy - dy, l = Math.hypot(ex, ey); if (l < 17 && l > .1) tq[i] += (hx * ey - hy * ex) * (17 - l) / l * .05; } };
    for (let k = 0; k < nv; k += 2) { const i = V[k], j = V[k + 1], dx = de(x[j] - x[i]) * ES, dy = de(y[j] - y[i]) * ES; if (Math.hypot(dx, dy) > 44) continue; if (!q[i]) une(i, dx, dy, q[j]); if (!q[j]) une(j, -dx, -dy, q[i]); }
    for (let i = 0; i < N; i++) A[i] += clamp(tq[i], -9, 9) * seg + .25 * (i & 1 ? 1 : -1) * seg; fuerzas();
  }
  vecinos(); fuerzas(); for (let k = 0; k < 900; k++) { if (k % 10 === 0) vecinos(); paso(); } for (let k = 0; k < 60; k++) gira(1 / 60);
  return {
    avanza(seg) { debe += seg; while (debe > 1 / 60) { debe -= 1 / 60; if (cuadros++ % 2 === 0) vecinos(); for (let k = 0; k < 6; k++) paso(); gira(1 / 60); } },
    pinta(n) { const S = [[], [], [], []]; for (let i = 0; i < N; i++) { const X = de(x[i]) * ES, Y = de(y[i]) * ES; if (Math.hypot(X, Y) > R0 + 22) continue; if (q[i]) S[q[i] + 1].push([X, Y]); else { S[1].push([X, Y]); for (const u of [ANG, -ANG]) S[0].push([X + OH * Math.cos(A[i] + u), Y + OH * Math.sin(A[i] + u)]); } } n.forEach((c, i) => pon(c, { d: puntos(S[i]) || 'M0 0' })); }
  };
}
// Un cristal: sus átomos tiemblan, pero no se salen de su lugar.
function cristal(D, alto, giro, corre, tipo) {
  const P = [], c = Math.cos(giro), s = Math.sin(giro); for (let j = -8; j < 9; j++) for (let i = -8; i < 9; i++) { const a = (i + corre(j)) * D, b = j * alto, x = a * c - b * s, y = a * s + b * c; if (Math.hypot(x, y) < R0 + 20) P.push([x, y, tipo(i + j)]); } let t = 0;
  return { avanza(seg) { t += seg; }, pinta(n) { const S = n.map(() => []); P.forEach(([x, y, k], i) => S[k].push([x + 1.3 * Math.sin(9 * t + 3 * i), y + 1.3 * Math.cos(8 * t + 5 * i)])); n.forEach((q, k) => pon(q, { d: puntos(S[k]) || 'M0 0' })); } };
}
const cobre = () => cristal(26.8, 26.8 * Math.sqrt(3) / 2, .19, j => (j & 1) / 2, () => 0);   // su plano más apretado: 2.56 Å entre vecinos
const sal = () => cristal(29.6, 29.6, .2, () => 0, k => k & 1);   // 2.82 Å del sodio al cloro, siempre uno y uno
const VISTAS = { agua: [['h', 'o'], () => liquido(31, false)], salada: [['h', 'o', 'na', 'cl'], () => liquido(29, true)], cobre: [['cu'], cobre], sal: [['na', 'cl'], sal] };

/* ---------- La lente ---------- */
// Un aro chico sobre la cosa, el cono y la lente grande, que sale de ahí. u: segundos desde que se abre.
const ARO = 10;
function lente(capa, vista, R) {
  const cono = traza(capa, 'M0 0', 'cl-cono'), halo = circulo(capa, 0, 0, 0, 'cl-aro cl-aro--halo'), aro = circulo(capa, 0, 0, 0, 'cl-aro'), g = crea('g', {}, capa), id = unico('lente'); circulo(crea('clipPath', { id }, g), 0, 0, R0); circulo(g, 0, 0, R0, 'cl-lente__fondo');
  const caja = crea('g', { 'clip-path': `url(#${id})` }, g), n = VISTAS[vista][0].map(s => traza(caja, 'M0 0', `cl-p cl-p--${s}`)), orilla = circulo(capa, 0, 0, 0, 'cl-lente'); let mundo = null, antes = null;
  return {
    prepara() { mundo = mundo || VISTAS[vista][1](); antes = null; },
    pinta(t, u, Q, C) {
      const si = u >= 0; [cono, halo, aro, g, orilla].forEach(q => ver(q, si)); const seg = antes === null ? 0 : clamp(t - antes, 0, .1); antes = t; if (!si) return;
      const w = va(u, .5, 1.7), X = mezcla(Q[0], C[0], w), Y = mezcla(Q[1], C[1], w), r = mezcla(mezcla(ARO, 22, va(u, .5, .9)), R, va(u, 1.1, 2.2)); if (!mundo) mundo = VISTAS[vista][1](); mundo.avanza(seg); mundo.pinta(n);
      [halo, aro].forEach(q => pon(q, { cx: r1(Q[0]), cy: r1(Q[1]), r: r1(ARO * va(u, 0, .4)) })); ver(g, u > .5); ver(orilla, u > .5); pon(g, { transform: `translate(${r1(X)} ${r1(Y)}) scale(${(r / R0).toFixed(3)})` }); pon(orilla, { cx: r1(X), cy: r1(Y), r: r1(r) }); claro(cono, va(u, .6, .9)); pon(cono, { d: tangentes([X, Y, r], [...Q, ARO]) });
    }
  };
}
// Lo que hay en la lente, con su dibujito y su nombre: [qué, x del nombre].
function icono(p, que, x, y) {
  const c = (dx, dy, r, s) => circulo(p, r1(x + dx), r1(y + dy), r, `cl-a cl-a--${s}`), k = 1.12;
  if (que === 'agua') { for (const s of [1, -1]) c(6.2 * k, 8 * k * s, 6 * k, 'h'); c(0, 0, 9.1 * k, 'o'); } else if (que === 'sal') { c(-12, 0, 8.4, 'na'); c(6, 0, 13.4, 'cl'); } else c(0, 0, { cobre: 12.5, sodio: 10.7, cloro: 14.5 }[que], { cobre: 'cu', sodio: 'na', cloro: 'cl' }[que]);
}
function inventario(p, L, x, y) { const g = crea('g', {}, p); for (const [que, dx] of L) { icono(g, que, x + dx - (que === 'sal' ? 27 : 23), y - 10); letra(g, x + dx, y, que, 'cl-nombre', 'start'); } return g; }

/* ---------- El vaso ---------- */
// Mide 7 cm de ancho por dentro y 9.2 de alto. x, piso: el centro de su fondo. U: cuánto mide un centímetro.
const VASO = { izq: 27.75, der: 641.83, piso: 806.13 }, RV = 3.5, BASE = Math.PI * RV * RV, CON_SAL = 186.8;
function vaso(p, x, piso, U, c = 'cl-agua') {
  const k = 2 * RV * U / (VASO.der - VASO.izq), w = RV * U, cuerpo = traza(p, 'M0 0', c), cara = crea('ellipse', { cx: x, rx: r1(w), ry: r1(w * .07), class: `${c} cl-cara` }, p), dentro = crea('g', {}, p), velo = traza(p, 'M0 0', `${c} cl-velo`), sobre = crea('g', {}, p); img(p, `${FIS}calor-vaso`, x - (VASO.izq + VASO.der) / 2 * k, piso - VASO.piso * k, 726 * k, 820 * k);
  return { dentro, sobre, x, piso, U, w, nivel(ml) { const y = piso - ml / BASE * U, d = `M${r1(x - w)} ${r1(y)}V${r1(piso - .5 * U)}Q${r1(x - w)} ${r1(piso)} ${r1(x - w + .4 * U)} ${r1(piso)}H${r1(x + w - .4 * U)}Q${r1(x + w)} ${r1(piso)} ${r1(x + w)} ${r1(piso - .5 * U)}V${r1(y)}Z`; pon(cuerpo, { d }); pon(velo, { d }); pon(cara, { cy: r1(y) }); return y; } };
}

/* ---------- 2 y 3 · Dos cosas, cada una con su lente ---------- */
// La cosa empieza grande, al centro de su mitad; al abrirse la lente se hace a un lado. Se dibuja con el centro de su base en [0, 0].
const PA = {
  tele: { caja: [0, 0, 988, 412], en: i => [508 * i, 0], cosa: [92, 268], grande: [240, 340, 1.42], L: [336, 140, 128], y: [318, 390], nombre: 390, medio: 240 },
  cel: { caja: [0, 0, 560, 812], en: i => [0, 424 * i], cosa: [112, 268], grande: [280, 316, 1.3], L: [410, 140, 128], y: [320, 376], nombre: 366, medio: 280 }
};
PA.lee = PA.tele;
const PAR = {
  vasos: [
    { cosa: g => vaso(g, 0, 0, 22).nivel(CON_SAL), aro: [30, -52], vista: 'agua', hay: [['agua', -20]], dice: 'una sola: sustancia pura' },
    { cosa: g => vaso(g, 0, 0, 22).nivel(CON_SAL), aro: [30, -52], vista: 'salada', hay: [['agua', -92], ['sal', 58]], dice: 'varias: mezcla' }
  ],
  atomos: [
    { cosa: g => img(g, 'clasifica-alambre', -94, -168, 184.4, 168), aro: [-73, -70], vista: 'cobre', nombre: 'alambre de cobre', hay: [['cobre', -20]], dice: 'sí: elemento' },
    { cosa: g => img(g, 'disuelve-monton', -92, -77, 184, 77), aro: [22, -34], vista: 'sal', nombre: 'sal de mesa', hay: [['sodio', -92], ['cloro', 58]], dice: 'no: compuesto' }
  ]
};
const par = clave => con({ t: 0, h: [null, null] }, { t: 99, h: [0, 0] }, {
  caja: modo => PA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = PA[modo], tele = modo === 'tele', hora = reloj(modo, [.9, 4.4]), M = PAR[clave].map((q, i) => {
      const g = crea('g', { transform: `translate(${o.en(i).join(' ')})` }, capa), C = crea('g', {}, g); q.cosa(C); const nombre = q.nombre && letra(g, o.medio, o.nombre, q.nombre, 'cl-nombre'), L = lente(g, q.vista, o.L[2]), hay = inventario(g, q.hay, o.L[0], o.y[0]), dice = letra(g, o.medio, o.y[1], q.dice, 'cl-dice');
      return { q, C, nombre, L, hay, dice };
    });
    const alPaso = conPasos(svg); boton(recta(capa, 0, 0, o.caja[2], o.caja[3] - 90, 'q-toca'), svg, 'Abrir la lente otra vez', e => sinMovimiento.matches || (tele && e.h[0] === null) ? {} : tele ? { h: [e.t, e.h[1]] } : { t: .9 });
    return {
      empieza() { M.forEach(m => m.L.prepara()); alPaso(); },
      pinta(e) {
        const u = hora(e, 0), v = hora(e, 1), k = va(u, .4, 1.7); M.forEach(({ q, C, nombre, L, hay, dice }, i) => {
          const x = mezcla(o.grande[0], o.cosa[0], k), y = mezcla(o.grande[1], o.cosa[1], k), s = mezcla(o.grande[2], 1, k); pon(C, { transform: `translate(${r1(x)} ${r1(y)}) scale(${r2(s)})` });
          if (nombre) claro(nombre, va(e.t, 0, .5) * (1 - va(u, .2, .7))); L.pinta(e.t, u, [x + q.aro[0] * s, y + q.aro[1] * s], o.L); claro(hay, va(u, 2.1, 2.7)); claro(dice, va(v, .25 * i, .25 * i + .5));
        });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});
const vasos = par('vasos'), atomos = par('atomos');

/* ---------- 4 · Cuenta los tipos, no los átomos ---------- */
// Las tres, a la misma escala: S mide 1 Å. O=O, 1.21 Å; C≡O, 1.13; O–H, 0.96 y 104.5°. Los radios se dibujan más chicos que los de verdad, para que se vean las uniones.
const RAD = { o: .867, c: .92, h: .571 }, HX = .96 * Math.sin(52.25 / GR), HY = .96 * Math.cos(52.25 / GR), MOLES = [
  { f: 'O_2', nombre: 'oxígeno', A: [['o', -.605, 0, -.2], ['o', .605, 0, .06]], dice: 'elemento' },
  { f: 'CO', nombre: 'monóxido de carbono', A: [['c', -.565, 0, -.24], ['o', .565, 0, .06]], dice: 'compuesto' },
  { f: 'H_2O', nombre: 'agua', A: [['o', 0, -HY * .2, 0, -.12], ['h', -HX, HY * .8], ['h', HX, HY * .8]], dice: 'compuesto' }
];
const CT = {
  tele: { caja: [0, 0, 988, 412], X: [300, 562, 836], S: 60, y: 60, f: 172, n: 208, filas: [272, 334, 400], b: 21, paso: 47, d: 46, letra: 36 },
  cel: { caja: [0, 0, 560, 432], X: [176, 322, 474], S: 36, y: 50, f: 142, n: 0, filas: [212, 306, 376], b: 17, paso: 30, d: 0, letra: 24 }
};
CT.lee = CT.tele;
const cuenta = con({ t: 0, h: [null, null, null] }, { t: 99, h: [0, 0, 0] }, {
  caja: modo => CT[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = CT[modo], tele = modo === 'tele', cel = modo === 'cel', hora = reloj(modo, [.9, 3.4, 6.2]), F = o.filas, bola = (p, s, r) => { const g = crea('g', {}, p); circulo(g, 0, 0, r1(r), `cl-a cl-a--${s} cl-a--orilla`); return g; };
    const filas = ['átomos', 'tipos'].map((s, i) => letra(capa, 0, F[i], s, 'cl-nombre', 'start')), M = MOLES.map((m, i) => {
      const X = o.X[i], tipos = [...new Set(m.A.map(a => a[0]))], T = tipos.length, abajo = m.A.map(([s]) => bola(capa, s, o.b)), arriba = m.A.map(([s, , , dx = 0, dy = 0]) => { const g = bola(capa, s, RAD[s] * o.S), aro = circulo(g, 0, 0, r1(RAD[s] * o.S + 5), 'cl-cuenta'); letra(g, r1(dx * o.S), r1(dy * o.S + o.letra * .35), s.toUpperCase(), `cl-simbolo cl-simbolo--${s}`); return { g, aro }; });
      letra(capa, X, o.f, m.f, 'cl-formula'); if (o.n) letra(capa, X, o.n, m.nombre, 'cl-chico'); const n = letra(capa, X, F[0], '', 'cl-dato'), k = letra(capa, X + (cel ? 0 : 0), F[1] + (cel ? 0 : 0), String(T), 'cl-dato'), dice = letra(capa, X, F[2], m.dice, 'cl-dice');
      return { m, X, T, arriba, abajo, lugar: m.A.map(([s]) => tipos.indexOf(s)), n, k, dice };
    });
    const alPaso = conPasos(svg); boton(recta(capa, o.X[0] - 110, 0, o.caja[2] - o.X[0] + 110, F[1], 'q-toca'), svg, 'Contar otra vez', e => { if (sinMovimiento.matches) return {}; if (!tele) return { t: .9 }; const n = e.h.filter(v => v !== null).length; return n ? { h: e.h.map((v, i) => i === n - 1 ? e.t : v) } : {}; });
    return {
      empieza: alPaso,
      pinta(e) {
        const { t } = e, u = hora(e, 0), v = hora(e, 1), w = hora(e, 2); claro(filas[0], va(u, 0, .4)); claro(filas[1], va(v, 0, .4));
        M.forEach((q, i) => {
          const a = .13 * Math.sin(1.05 * t + 1.9 * i), c = Math.cos(a), s = Math.sin(a), P = q.m.A.map(([, x, y]) => [q.X + (x * c - y * s) * o.S, o.y + (x * s + y * c) * o.S]), N = P.length, van = clamp(Math.floor((u - .4) / .55) + 1, 0, N);
          q.arriba.forEach((b, j) => { lleva(b.g, ...P[j]); const x = u - .4 - .55 * j; claro(b.aro, x < 0 ? 0 : va(x, 0, .12) * (1 - va(x, .35, .75))); }); escribe(q.n, u < 0 || !van ? '' : String(van));
          const fila = F[1] - (cel ? 34 : 11), x0 = cel ? q.X - o.paso * (q.T - 1) / 2 : q.X - o.d - o.paso * (q.T - 1);
          q.abajo.forEach((b, j) => { const f = va(v, .2 + .12 * j, 1.5 + .12 * j); claro(b, va(v, .1, .3)); const r = mezcla(RAD[q.m.A[j][0]] * o.S / o.b, 1, f); pon(b, { transform: `translate(${r1(mezcla(P[j][0], x0 + o.paso * q.lugar[j], f))} ${r1(mezcla(P[j][1], fila, f))}) scale(${r2(r)})` }); });
          claro(q.k, va(v, 1.7, 2.1)); claro(q.dice, va(w, .15 * i, .15 * i + .5));
        });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- Lo que cae y lo que se revuelve ---------- */
const G = 2300, MONTON = { R: 3.06, H: 1.63 };   // la caída, en cámara lenta. El montón: 20 g de sal de grano, en centímetros
const monton = (p, n, x, piso, U) => { const g = crea('g', {}, p); img(g, n, x - MONTON.R * U, piso - MONTON.H * U, 2 * MONTON.R * U, MONTON.H * U); return q => { const s = Math.max(.04, Math.cbrt(Math.max(0, q))); ver(g, s > .04); pon(g, { transform: `translate(${r1(x)} ${piso}) scale(${r2(s)}) translate(${r1(-x)} ${-piso})` }); }; };
function cucharada(p, U, n, alto = 237) {   // su punta, en [0, 0]; el mango, a la derecha
  const k = U / 113.7, g = crea('g', {}, p), h = crea('g', {}, g); img(h, n, -6 * k, (10 - alto) * k, 568 * k, alto * k); img(g, 'disuelve-cuchara', -8 * k, -30 * k, 1421 * k, 147 * k);
  return { g, pon(x, y, giro, q) { lleva(g, x, y, giro); ver(h, q > .02); pon(h, { transform: `scale(${r2(.3 + .7 * Math.sqrt(q))} ${r2(Math.max(.02, q ** .8))})` }); } };
}
function granos(p, c = 'sal') { const a = traza(p, 'M0 0', `cl-grano cl-grano--${c}-orilla`), b = traza(p, 'M0 0', `cl-grano cl-grano--${c}`); return (L, d = 4.4) => { const s = puntos(L) || 'M0 0'; pon(a, { d: s, 'stroke-width': r1(d + 1.8) }); pon(b, { d: s, 'stroke-width': r1(d) }); }; }
// Cae de [x, y0] entre a y a + dura, y se junta en el piso. C: los líquidos que cruza, [dónde empieza, qué tan rápido baja ahí]. Regresa cuánto llegó ya.
function caida(p, c, V, x, y0, C, a, dura, semilla = 4) {
  const z = azar(semilla), N = 240, pinta = granos(p, c), alto = MONTON.H * V.U, ancho = MONTON.R * V.U, u1 = Math.sqrt(2 * (C[0][0] - y0) / G);
  const L = Array.from({ length: N }, (_, i) => { const lx = (z() - z()) * .82; return { t: a + dura * (i + z()) / N, x: x + 5 * (z() - .5), lx: x + lx * ancho, piso: V.piso - alto * (1 - Math.abs(lx)) * Math.cbrt(i / N) }; });
  const pasa = (u, piso) => { let y = C[0][0], q = u; for (let i = 0; i < C.length; i++) { const fin = i + 1 < C.length ? C[i + 1][0] : piso, d = (fin - y) / C[i][1]; if (q < d) return y + q * C[i][1]; q -= d; y = fin; } return null; }, tarda = piso => C.reduce((s, [y, v], i) => s + ((i + 1 < C.length ? C[i + 1][0] : piso) - y) / v, 0);
  L.forEach(g => { g.fin = g.t + u1 + tarda(g.piso); }); const F = L.map(g => g.fin).sort((m, n) => m - n);
  return { acaba: F[N - 1], pinta(t) { const D = []; for (const g of L) { const u = t - g.t; if (u <= 0 || t >= g.fin) continue; D.push(u < u1 ? [g.x, y0 + G * u * u / 2] : [mezcla(g.x, g.lx, blando(entre(t, g.t + u1, g.fin))), pasa(u - u1, g.piso)]); } pinta(D); let n = 0; while (n < N && F[n] <= t) n++; return n / N; } };
}
// La cuchara aparece sobre el agua en a, revuelve y sale en b: levanta el montón, y cada grano da vueltas y se encoge parejo hasta que ya no está.
function revuelve(p, V, x, a, b) {
  const { U, piso } = V, z = azar(9), M = 130, k = 12.5 * U / 920, T0 = a + .8, T1 = b - .9, atras = [3, 2, 1, 0].map(() => granos(p)), g = crea('g', {}, p); img(g, `${FIS}calor-cuchara`, -60.5 * k, -920 * k, 93 * k, 920 * k); const frente = [3, 2, 1, 0].map(() => granos(p));
  const L = Array.from({ length: M }, (_, i) => ({ t: T0 + .1 + 1.3 * (i + z()) / M, R: U * (.5 + 2.6 * Math.sqrt(z())), f: TAU * z(), w: TAU * (.62 + .3 * z()), h: U * (.5 + 3.5 * z()), x: (z() - z()) * 2.4 * U, dura: 1.1 + (T1 - T0 - 2.6) * z() }));
  return { queda: t => 1 - entre(t, T0 + .1, T0 + 1.3),
    pinta(t) {
      const si = t > a && t < b; ver(g, si); if (si) { const giro = va(t, a + .5, a + 1) * (1 - va(t, T1, T1 + .5)), f = TAU * .8 * (t - T0), c = Math.cos(f), s = Math.sin(f), dy = -5.1 * U * (1 - va(t, a, a + .8) + va(t, T1 + .2, b)); claro(g, va(t, a, a + .4) * (1 - va(t, b - .4, b))); lleva(g, x + 2.15 * U * c * giro, piso - .22 * U - .16 * U * (1 + s) * giro + dy, (-2.15 + .6) / 12.5 * GR * c * giro * -1); }
      const A = [[], [], [], []], F = [[], [], [], []];
      for (const q of L) { const u = t - q.t; if (u <= 0 || u >= q.dura) continue; const d = 1 - u / q.dura, f = q.f + q.w * u, k2 = va(u, 0, .7), X = mezcla(x + q.x, V.x + q.R * Math.cos(f), k2), Y = piso - 4 - q.h * k2 * (1 - .25 * Math.sin(1.7 * u + q.f)); (Math.sin(f) > 0 ? F : A)[Math.min(3, Math.floor(d * 4))].push([X, Y]); }
      A.forEach((l, i) => atras[i](l, 4.4 * (i + 1) / 4)); F.forEach((l, i) => frente[i](l, 4.4 * (i + 1) / 4));
    } };
}

/* ---------- 5 · ¿Unidos o revueltos? ---------- */
// El matraz por dentro, en los puntos de su dibujo: [y, izquierda, derecha]. Con 500 mL, un centímetro mide 81.5. Ese cloro se acaba con
// 0.94 g de sodio (un cubito de 1 cm) y deja 2.4 g de sal: el montoncito de abajo. Matraz, cubito, vaso y cuchara van a la misma escala:
// 16.5 puntos por centímetro.
const MZ = { x: 28, y: 262, W: 967, H: 1172, eje: 512, cm: 81.5, P: [[299, 408, 616], [491, 400, 622], [587, 379, 640], [683, 336, 682], [875, 252, 767], [1067, 169, 850], [1163, 129, 891], [1259, 92, 930], [1355, 66, 954], [1402, 84, 936]] };
const ARDE = 3.4, SEACABA = 7.8, SALE_SAL = 9.8;
function arde(p, x, piso, alto) {
  const k = alto / MZ.H, X = v => r1(x + (v - MZ.eje) * k), Y = v => r1(piso - (MZ.y + MZ.H - v) * k), cm = MZ.cm * k, suelo = Y(1398), id = unico('matraz'), z = azar(12), xc = x + 5, mesa = x + 116;
  const d = `M${MZ.P.map(([y, a]) => `${X(a)} ${Y(y)}`).join('L')}L${[...MZ.P].reverse().map(([y, , b]) => `${X(b)} ${Y(y)}`).join('L')}Z`; traza(crea('clipPath', { id }, p), d);
  const degradado = (n, L) => { const g = crea('radialGradient', { id: `${id}-${n}` }, p); for (const [o, c, a] of L) crea('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g); return `fill:url(#${id}-${n})`; };
  const humo = degradado('humo', [[0, '#fff', .95], [.55, '#fff', .55], [1, '#fff', 0]]), luz = degradado('luz', [[0, '#fff8d2', 1], [.16, '#ffe36a', .95], [.45, '#ffc928', .5], [1, '#ffb91e', 0]]);
  const gas = traza(p, d, 'cl-gas'), dentro = crea('g', { 'clip-path': `url(#${id})` }, p), nube = Array.from({ length: 20 }, (_, i) => { const h = z(), a = (MZ.P[8][2] - MZ.P[8][1]) / 2 * k * (1 - .72 * h) * .8; return { n: circulo(dentro, 0, 0, 1, 'cl-humo', { style: humo }), t: ARDE + .25 + .17 * i, x: x + a * (2 * z() - 1), y: suelo - 8 - h * alto * .74, r: 26 + 22 * z() }; });
  const costra = traza(dentro, `M${X(70)} ${Y(1340)}L${X(84)} ${Y(1398)}H${X(936)}L${X(950)} ${Y(1340)}`, 'cl-costra'), sal = crea('g', {}, dentro); img(sal, 'lab-sal', -1.75 * cm, -1.05 * cm, 3.5 * cm, 1.05 * cm);
  const cubo = recta(p, -.5, -.5, 1, 1, 'cl-sodio', { rx: .08 }), brillo = circulo(p, 0, 0, 1, 'cl-luz', { style: luz }); img(p, 'clasifica-matraz', X(MZ.x), Y(MZ.y), MZ.W * k, MZ.H * k); const T = crea('g', {}, p), tx = x, ty = Y(195); img(T, 'clasifica-tapon', X(331), Y(121), 361 * k, 147 * k);
  return {
    aro: [x + 8, suelo - 6],
    pinta(u) {
      const f = entre(u, ARDE, SEACABA), sube = va(u, 0, .5) * (1 - va(u, 2.6, 3)), lado = va(u, .3, .8) * (1 - va(u, 2.15, 2.65)); pon(T, { transform: `translate(${r1(-76 * lado)} ${r1(-30 * sube)}) rotate(${r1(-14 * lado)} ${r1(tx)} ${r1(ty)})` });
      pon(gas, { 'fill-opacity': r2(.62 * (1 - f)) }); const s = Math.cbrt(1 - f) * cm, y = u < 1.4 ? mezcla(piso - cm / 2, 8, va(u, 0, .9)) : Math.min(suelo - s / 2, 8 + 500 * (u - 1.4) ** 2); ver(cubo, s > 1.5); pon(cubo, { transform: `translate(${r1(mezcla(mesa, xc, va(u, .45, 1.35)))} ${r1(y)}) rotate(${r1(-90 * entre(u, 1.4, 2.1))}) scale(${r1(s)})` });
      const I = va(u, ARDE, ARDE + .5) * (1 - va(u, SEACABA - .7, SEACABA + .1)); ver(brillo, I > .01); pon(brillo, { cx: r1(xc), cy: r1(suelo - 10), r: r1(alto * .5 * (.55 + .45 * I) * (1 + .05 * Math.sin(17 * u) + .035 * Math.sin(29 * u + 1))), opacity: r2(I) });
      for (const q of nube) { const v = u - q.t, a = v <= 0 ? 0 : va(v, 0, .8) * (1 - va(u, SEACABA + .2, SALE_SAL + .4)); ver(q.n, a > .01); if (a <= .01) continue; const w = 1 - Math.exp(-v / .9); pon(q.n, { cx: r1(mezcla(xc, q.x, w)), cy: r1(mezcla(suelo - 12, q.y, w) + 40 * va(u, SEACABA, SALE_SAL + .4)), r: r1(q.r * (.35 + .65 * w)), opacity: r2(.8 * a) }); }
      const g = entre(u, ARDE + 1.4, SALE_SAL); ver(sal, g > .01); lleva(sal, x + 2, suelo + 1); pon(sal, { transform: `translate(${r1(x + 2)} ${r1(suelo + 1)}) scale(${r2(Math.cbrt(g))})` }); claro(costra, .85 * g);
    }
  };
}
const CAE = 1.6, VIERTE = 1.4, REV = 4.9, SACA = 9.8;
function disuelve(p, x, piso, U, xs) {
  const V = vaso(p, x, piso, U), agua0 = piso - 180.3 / BASE * U, pila = monton(V.dentro, 'lab-sal', x - 8, piso, U), cae = caida(V.dentro, 'sal', V, x - 8, piso - 10.7 * U, [[agua0, 92]], CAE + .4, VIERTE), rev = revuelve(V.dentro, V, x - 8, REV, SACA), C = cucharada(p, U, 'disuelve-monton'), y0 = piso - 23 / 22 * U;
  return { aro: [x + 22, piso - 2.4 * U], pinta(v) {
    const llega = cae.pinta(v), dis = entre(v, REV + 1.4, SACA - .8); V.nivel(180.3 + 9.24 * llega - 2.74 * dis); pila(llega * rev.queda(v)); rev.pinta(v);
    const sube = va(v, 0, .8), entra = va(v, .45, 1.35), sale = va(v, CAE + VIERTE + .9, CAE + VIERTE + 1.8), giro = -36 * va(v, CAE, CAE + .6) * (1 - va(v, CAE + VIERTE + .3, CAE + VIERTE + .9));
    C.pon(mezcla(xs, x - 7, entra) + 210 * sale, mezcla(y0, piso - 10.8 * U, sube) - 26 * sale, giro, 1 - entre(v, CAE + .35, CAE + VIERTE + .4)); claro(C.g, 1 - sale);
  } };
}
const UN = {
  tele: { caja: [0, 0, 988, 412], en: i => [508 * i, 0] },
  cel: { caja: [0, 0, 560, 900], en: i => [36, 466 * i] }
};
UN.lee = UN.tele;
const PISO5 = 288, L5 = [374, 126, 108], ABRE = [SALE_SAL - .6, SACA - .3];
const unidos = con({ t: 0, h: [null, null, null] }, { t: 99, h: [0, 0, 0] }, {
  caja: modo => UN[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = UN[modo], tele = modo === 'tele', hora = reloj(modo, [1.2, 13.6, 25.6]), [A, B] = [0, 1].map(i => crea('g', { transform: `translate(${o.en(i).join(' ')})` }, capa)), nombre = (g, x, s, c = '') => letra(g, x, 326, s, `cl-nombre ${c}`), clase = (g, a, b, c = '') => { const q = crea('g', {}, g); letra(q, 240, 372, a, 'cl-dice'); letra(q, 240, 408, b, `cl-chico ${c}`); return q; };
    const F = arde(A, 112, PISO5, 238), sodio = crea('g', {}, A); img(sodio, 'clasifica-sodio', 254, PISO5 - 138, 199, 138); const LA = lente(A, 'sal', L5[2]), hayA = inventario(A, [['sodio', -106], ['cloro', 44]], L5[0], 292), cloro = nombre(A, 112, 'cloro'), na = nombre(A, 330, 'sodio'), nace = nombre(A, 112, 'sal', 'cl-nuevo'), dA = clase(A, 'unidos: compuesto', 'es otra sustancia', 'cl-nuevo');
    const D = disuelve(B, 92, PISO5, 16.5, 196), LB = lente(B, 'salada', L5[2]), hayB = inventario(B, [['agua', -92], ['sal', 58]], L5[0], 292), agua = nombre(B, 92, 'agua'), sal0 = nombre(B, 237, 'sal'), junta = nombre(B, 92, 'agua con sal'), dB = clase(B, 'revueltos: mezcla', 'siguen siendo agua y sal');
    const alPaso = conPasos(svg, null, [12.6, 13, 0]); [A, B].forEach((g, i) => boton(recta(g, 0, 0, 484, 336, 'q-toca'), svg, i ? 'Echar la sal otra vez' : 'Meter el sodio otra vez', e => sinMovimiento.matches || (tele && e.h[i] === null) ? {} : tele ? { h: e.h.map((v, j) => j === i ? e.t : v) } : { t: [1.2, 13.6][i] }));
    return {
      empieza() { LA.prepara(); LB.prepara(); alPaso(); },
      pinta(e) {
        const u = hora(e, 0), v = hora(e, 1), w = hora(e, 2);
        F.pinta(u); claro(sodio, 1 - va(u, ABRE[0] - .6, ABRE[0] + .1)); claro(na, 1 - va(u, ABRE[0] - .6, ABRE[0] + .1)); claro(cloro, 1 - va(u, ARDE - .5, ARDE)); claro(nace, va(u, SEACABA + .6, SALE_SAL)); LA.pinta(e.t, u < 0 ? -1 : u - ABRE[0], F.aro, L5); claro(hayA, va(u, ABRE[0] + 2, ABRE[0] + 2.6)); claro(dA, va(w, 0, .5));
        D.pinta(v); claro(agua, 1 - va(v, REV + .4, REV + 1)); claro(sal0, 1 - va(v, 0, .5)); claro(junta, va(v, SACA - 1.2, SACA - .5)); LB.pinta(e.t, v < 0 ? -1 : v - ABRE[1], D.aro, L5); claro(hayB, va(v, ABRE[1] + 2, ABRE[1] + 2.6)); claro(dB, va(w, .3, .8));
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 6 · ¿Se ve uniforme? ---------- */
/* Un solo vaso: 180 g de agua con 20 g de sal; luego, 60 mL de aceite; luego, una cucharada de arena. Cada líquido, según su densidad: arena
   2.65, agua con sal 1.07 y aceite 0.92. El aceite sale de su vasito inclinado con la superficie siempre acostada. */
const ACEITE = 60, ARENA = 10;   // mililitros: lo que ocupan de verdad
// Lo que queda en un vaso inclinado (ang, en radianes) con la superficie a la altura H. w, alto: por dentro.
const alza = ([x, y], a) => -(x * Math.sin(a) + y * Math.cos(a));
function bajo(w, alto, a, H) { const C = [[-w / 2, 0], [w / 2, 0], [w / 2, -alto], [-w / 2, -alto]], R = []; C.forEach((p, i) => { const q = C[(i + 1) % 4], h = alza(p, a), g = alza(q, a); if (h <= H) R.push(p); if ((h < H) !== (g < H)) { const k = (H - h) / (g - h); R.push([mezcla(p[0], q[0], k), mezcla(p[1], q[1], k)]); } }); return R; }
const area = R => Math.abs(R.reduce((s, [x, y], i) => { const [u, v] = R[(i + 1) % R.length]; return s + x * v - u * y; }, 0)) / 2;
function busca(f, meta, a, b) { for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(m) < meta) a = m; else b = m; } return (a + b) / 2; }
function vasito(p, U, ml) {   // se inclina alrededor de su pico, que está en [0, 0]
  const k = 2 * RV * U / (VASO.der - VASO.izq), w = 2 * RV * U, alto = 746 * k, A0 = w * ml / BASE * U, px = 374 * k, py = 794 * k, g = crea('g', {}, p), dentro = crea('g', { transform: `translate(${r1(-px)} ${r1(py)})` }, g), n = traza(dentro, 'M0 0', 'cl-aceite'); img(dentro, `${FIS}calor-vaso`, -(VASO.izq + VASO.der) / 2 * k, -VASO.piso * k, 726 * k, 820 * k);
  const cabe = a => area(bajo(w, alto, a, alza([w / 2, -alto], a))), giros = Array.from({ length: 41 }, (_, i) => i === 40 ? Math.PI / 2 : busca(a => -cabe(a), -A0 * (1 - i / 40), .02, Math.PI / 2));   // cuánto hay que inclinarlo para que quede cada parte
  return { g, giros, pon(x, y, a, q) { lleva(g, x, y, a * GR); const A = A0 * q; ver(n, q > .004); if (q <= .004) return; const E = [[-w / 2, 0], [w / 2, 0], [w / 2, -alto], [-w / 2, -alto]].map(c => alza(c, a)), H = busca(h => area(bajo(w, alto, a, h)), A, Math.min(...E), Math.max(...E)); pon(n, { d: `M${bajo(w, alto, a, H).map(c => c.map(r1).join(' ')).join('L')}Z` }); } };
}
const FA = {
  tele: { caja: [0, 0, 988, 412], X: 190, piso: 400, U: 27, nx: 312, f: [540, 684], y: [196, 289, 382] },
  cel: { caja: [0, 0, 560, 640], X: 176, piso: 394, U: 27, nx: 298, f: [40, 196], y: [476, 546, 616] }
};
FA.lee = FA.tele;
const LLEGA = 1.1, DERRAMA = 2.7, ECHA = 2.8, FASES = [['1 fase', 'sí: homogénea'], ['2 fases', 'no: heterogénea'], ['3 fases', 'no: heterogénea']];
const fases = con({ t: 0, h: [null, null, null, null, null], s: null }, { t: 99, h: [0, 0, 0, 0, 0], s: null }, {
  caja: modo => FA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = FA[modo], { X, piso, U } = o, tele = modo === 'tele', hora = reloj(modo, [1, 3, 9.6, 11, 19]), z = azar(21), vibra = crea('g', {}, capa), V = vaso(vibra, X, piso, U), w = V.w, nivel = ml => ml / BASE * U, eT = nivel(ACEITE);
    const id = unico('vaso'); recta(crea('clipPath', { id }, vibra), X - w, piso - 9.4 * U, 2 * w, 9.4 * U); pon(V.dentro, { 'clip-path': `url(#${id})` });
    const pila = monton(V.dentro, 'separa-arena', X + 6, piso, U), cama = crea('g', {}, V.dentro); img(cama, 'separa-arena', X - 1.3 * w, piso - 1.25 * nivel(16), 2.6 * w, 1.25 * nivel(16)); const suelta = granos(V.dentro, 'arena');
    const aceite = traza(V.sobre, 'M0 0', 'cl-aceite'), cara = crea('ellipse', { cx: X, rx: r1(w), ry: r1(w * .07), class: 'cl-aceite cl-cara' }, V.sobre), gotas = traza(V.sobre, 'M0 0', 'cl-aceite cl-aceite--gota'), chorro = traza(capa, 'M0 0', 'cl-chorro');
    const y0 = piso - nivel(CON_SAL + ACEITE), y1 = piso - nivel(CON_SAL), cae = caida(V.sobre, 'arena', V, X + 6, piso - 10.5 * U, [[y0, 20], [y1, 92]], 1.6 + .35, 1.4, 6), J = vasito(capa, U * .6, ACEITE), C = cucharada(capa, U, 'separa-arena', 175);
    // Al agitarlo, el aceite se hace gotas y la arena se levanta. Cada gota sube con el cuadrado de su tamaño (Stokes) y se junta arriba; la arena se asienta pareja.
    const R = Array.from({ length: 46 }, () => { const r = 5 + 6.5 * z() ** 1.3, x = X + (w - r - 4) * (2 * z() - 1), y = mezcla(y0 + r + 6, piso - r - 12, z()); return { r, x, y, x0: X + (w - 20) * (2 * z() - 1), v: .95 * r * r, f: TAU * z(), a: r * r }; }), RT = R.reduce((s, q) => s + q.a, 0); R.forEach(q => { q.T = 1.1 + Math.max(0, q.y - y0 - eT * .55) / q.v; });
    const P = Array.from({ length: 190 }, () => { const x = X + (w - 5) * (2 * z() - 1), y = mezcla(y1 + 8, piso - 14, z()); return { x, y, x0: X + 6 + 2.2 * U * (z() - z()), v: 80 * (.7 + .7 * z()), f: TAU * z() }; }), ASIENTA = 4.2;
    const N = [['aceite', 1], ['agua con sal', 0], ['arena', 3]].map(([s, k]) => { const g = crea('g', {}, capa), l = traza(g, 'M0 0', 'cl-llave'), n = letra(g, o.nx, 0, s, 'cl-nombre', 'start'); return { g, k, pon(a, b, y = (a + b) / 2) { pon(l, { d: `M${r1(X + w + 7)} ${r1(a + 3)}h7V${r1(b - 3)}h-7` }); pon(n, { y: r1(y + 11) }); } }; });
    const filas = FASES.map(([a, b], i) => { const g = crea('g', {}, capa); letra(g, o.f[0], o.y[i], a, 'cl-nombre', 'start'); letra(g, o.f[1], o.y[i], b, 'cl-dice', 'start'); return g; });
    const alPaso = conPasos(svg, () => ({ s: null }), [0, 7.6, 0, 8, 0]); boton(recta(capa, X - w - 8, piso - 9.6 * U, 2 * w + 16, 9.6 * U + 8, 'q-toca'), svg, 'Agitar el vaso', e => sinMovimiento.matches ? {} : { s: e.t });
    return {
      empieza: alPaso,
      pinta(e) {
        const u = hora(e, 1), v = hora(e, 3), s = e.s === null ? 99 : e.t - e.s, hay = u >= 0, sale = J.giros.length - 1;
        // el vasito llega, se inclina hasta que el aceite alcanza el pico, se vacía y se va. Pasa sobre la orilla ya inclinado y se endereza afuera: no cruza la pared del vaso
        const q = 1 - entre(u, DERRAMA, DERRAMA + ECHA), T1 = DERRAMA + ECHA, i = (1 - q) * sale, g0 = J.giros[0], gi = mezcla(J.giros[Math.floor(i)], J.giros[Math.min(sale, Math.floor(i) + 1)], i % 1), giro = u < DERRAMA ? g0 * va(u, LLEGA, DERRAMA) : gi * (1 - va(u, T1 + 1, T1 + 1.8)), lejos = 1 - va(u, LLEGA + .6, DERRAMA), px = X - .9 * U, py = piso - 10 * U, si = hay && u < T1 + 2;
        ver(J.g, si); if (si) J.pon(px - (w - .1 * U) * (lejos + va(u, T1 + .4, T1 + 1.3)) - 230 * (1 - va(u, 0, LLEGA + .1)) - 260 * va(u, T1 + 1, T1 + 2), py - 14 * lejos, giro, q); const Tc = Math.sqrt(2 * (y1 - py) / G), llego = entre(u, DERRAMA + Tc, T1 + Tc), a = u - DERRAMA, cabeza = Math.min(G * a * a / 2, y1 - eT * llego - py + 8), cola = u > T1 ? G * (u - T1) ** 2 / 2 : 0; ver(chorro, a > 0 && cola < cabeza - 2); pon(chorro, { d: `M${r1(px + 8 * Math.sqrt(cola / 120))} ${r1(py + cola)}Q${r1(px + 7)} ${r1(py + 24 + cola)} ${r1(px + 9)} ${r1(py + Math.max(cabeza, cola + 1))}` });
        // la arena cae por el aire, despacio por el aceite y más rápido por el agua
        const llega = v < 0 ? 0 : cae.pinta(v); if (v < 0) cae.pinta(-1); const arena = llega * ARENA; claro(C.g, v < 0 ? 0 : va(v, 0, .5) * (1 - va(v, 4.1, 4.8))); C.pon(X + 7, piso - 10.6 * U - 84 * (1 - va(v, 0, 1.2) + va(v, 3.9, 4.9)), -36 * va(v, 1.5, 2.1) * (1 - va(v, 3.3, 3.9)), 1 - entre(v, 1.9, 3.4));
        // agitado
        const bate = s < 99 ? va(s, .05, 1) : 1, m = s < 99 ? R.reduce((c, r) => c + r.a * va(s, r.T - .1, r.T + .35), 0) / RT : 1, capaE = eT * llego * (s < 99 ? Math.max(1 - bate, m) : 1), H = nivel(CON_SAL + arena) + eT * llego, yT = piso - H; V.nivel((H - capaE) * BASE / U);
        ver(aceite, capaE > .3); ver(cara, capaE > .3); if (capaE > .3) { const yi = yT + capaE; pon(aceite, { d: `M${r1(X - w)} ${r1(yT)}V${r1(yi)}A${r1(w)} ${r1(w * .07)} 0 0 0 ${r1(X + w)} ${r1(yi)}V${r1(yT)}Z` }); pon(cara, { cy: r1(yT) }); }
        const mueve = s < 1.3 ? Math.sin(TAU * 2.3 * s) * va(s, 0, .15) * (1 - va(s, .9, 1.3)) : 0; pon(vibra, { transform: mueve ? `translate(${r1(9 * mueve)} 0) rotate(${r1(3.4 * mueve)} ${X} ${piso})` : null });
        const D = []; if (s < 99 && llego > .5) for (const r of R) { if (s > r.T + .15) continue; const k = va(s, .05, 1), y = s < 1.1 ? mezcla(yT + eT / 2, r.y + 12 * Math.sin(7 * s + r.f) * (1 - k), k) : r.y - r.v * (s - 1.1); D.push([mezcla(r.x0, r.x, k) + 5 * Math.sin(2 * s + r.f) * k, Math.max(y, yT + r.r), r.r * va(s, .05, .5)]); } pon(gotas, { d: bolitas(D) || 'M0 0' });
        const alza2 = s < 99 && llega > .5, asentada = e.s !== null && llega > .5 ? 1 : 0, Q = []; let caen = 0; if (alza2) for (const p of P) { const k = va(s, .05, .95), y = s < 1.1 ? mezcla(piso - 6, p.y, k) : p.y + p.v * (s - 1.1); if (y > piso - 8 && s > .3) { caen++; continue; } Q.push([mezcla(p.x0, p.x, k) + 4 * Math.sin(5 * s + p.f), y]); } suelta(Q, 4);
        pila(asentada ? llega * (1 - va(s, .05, .5)) : llega); claro(cama, asentada ? (s >= ASIENTA + 3 ? 1 : va(caen / P.length, 0, 1) * va(s, .9, 1.3)) : 0);
        // los letreros, cada uno a la altura de su fase
        const yi = yT + capaE, alto = asentada ? nivel(16) : MONTON.H * U * Math.cbrt(llega), quieto = s >= 99 ? 1 : 1 - va(s, 0, .3) + va(s, 4.6, 5.4); N[0].pon(yT, yi); N[1].pon(yi, piso - alto * va(v, 4.5, 6)); N[2].pon(piso - alto, piso, piso - Math.max(alto / 2, 9));
        claro(N[0].g, va(u, T1 - .6, T1) * Math.min(1, quieto)); claro(N[1].g, va(e.t, .2, .7) * Math.min(1, quieto)); claro(N[2].g, va(v, 5.4, 6) * Math.min(1, quieto));
        [0, 2, 4].forEach((k, j) => claro(filas[j], va(hora(e, k), 0, .5)));
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 7 · ¿Y la sangre? ---------- */
// El campo es sangre con sus cuentas de verdad: un glóbulo blanco por cada 700 rojos. Mide 3600 puntos de lado (16 son 1 µm) y se repite;
// lo de cerca es un cuadro de 1100, dibujado con todo su detalle. rho: cuántos puntos caben del centro a la orilla de la vista.
const SA = {
  tele: { caja: [0, 0, 988, 412], tubo: [4, 20, 95], micro: [128, 26, 232], C: [580, 206, 196], ojo: [342, 40], n: [800, 98, 216, 306], dice: [800, 396] },
  cel: { caja: [0, 0, 560, 846], tubo: [96, 6, 68], micro: [214, 6, 168], C: [280, 506, 224], ojo: [369, 19], n: [[82, 768], [276, 768], [470, 768]], dice: [280, 828] }
};
SA.lee = SA.tele;
const LEJOS = 9000, CERCA = 520, VE = [1760, 1560];
const sangre = con({ t: 0, h: [null, null, null] }, { t: 99, h: [0, 0, 0] }, {
  caja: modo => SA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = SA[modo], [cx, cy, R] = o.C, cel = modo === 'cel', tele = modo === 'tele', hora = reloj(modo, [1.2, 5.2, 7.6]), id = unico('vista'), [xt, yt, wt] = o.tubo, [xm, ym, wm] = o.micro;
    img(capa, 'clasifica-tubo', xt, yt, wt, wt * 858 / 220); img(crea('g', { transform: `translate(${2 * xm + wm} 0) scale(-1 1)` }, capa), 'clasifica-microscopio', xm, ym, wm, wm * 823 / 520);
    traza(capa, tangentes([cx, cy, R], [...o.ojo, 13]), 'cl-cono'); circulo(crea('clipPath', { id }, capa), cx, cy, R); circulo(capa, cx, cy, R, 'cl-sangre');
    const caja = crea('g', { 'clip-path': `url(#${id})` }, capa), campo = crea('g', {}, caja), losas = [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => img(campo, 'clasifica-sangre-lejos', 3600 * i - 2, 3600 * j - 2, 3604, 3604))), cerca = img(campo, 'clasifica-sangre-cerca', 1210, 1010, 1100, 1100), velo = circulo(caja, cx, cy, R, 'cl-sangre'); circulo(capa, cx, cy, R, 'cl-lente');
    // cada letrero, con su raya hasta una de esas células: [nombre, x, y, qué tan lejos de su centro acaba la raya]
    const K = R / CERCA, en = (x, y) => [cx + (x + 1210 - VE[0]) * K, cy + (y + 1010 - VE[1]) * K], S = cel ? [['plaquetas', 196, 484, 20], ['glóbulos rojos', 461, 1008, 36], ['glóbulo blanco', 770, 550, 112]] : [['plaquetas', 1004, 347, 20], ['glóbulo blanco', 770, 550, 112], ['glóbulos rojos', 880, 757, 40]];
    const N = S.map(([s, x, y, r], i) => { const g = crea('g', {}, capa), [a, b] = en(x, y), [nx, ny] = cel ? o.n[i] : [o.n[0], o.n[i + 1]], [px, py] = cel ? [nx, ny - 26] : [nx - 8, ny - 10], d = Math.hypot(a - px, b - py), q = 1 - r * K / d, raya = `M${r1(px)} ${r1(py)}L${r1(mezcla(px, a, q))} ${r1(mezcla(py, b, q))}`; traza(g, raya, 'cl-guia cl-guia--halo'); traza(g, raya, 'cl-guia'); letra(g, nx, ny, s, 'cl-chico', cel ? 'middle' : 'start'); return g; });
    const dice = letra(capa, ...o.dice, 'heterogénea', 'cl-dice', cel ? 'middle' : 'start'), alPaso = conPasos(svg); boton(circulo(capa, cx, cy, R, 'q-toca'), svg, 'Acercarse otra vez', e => sinMovimiento.matches || (tele && e.h[0] === null) ? {} : tele ? { h: [e.t, e.h[1], e.h[2]] } : { t: 1.2 });
    return {
      empieza: alPaso,
      pinta(e) {
        const u = hora(e, 0), k = va(u, .2, 4), rho = LEJOS * (CERCA / LEJOS) ** k, z = R / rho; pon(campo, { transform: `translate(${r2(cx)} ${r2(cy)}) scale(${z.toFixed(5)}) translate(${-VE[0]} ${-VE[1]})` });
        losas.forEach((n, i) => ver(n, i === 4 || rho > 1500)); ver(cerca, rho < 2600); claro(velo, entre(Math.log(rho), Math.log(2600), Math.log(5000)));
        N.forEach((n, i) => claro(n, va(hora(e, 1), .3 * i, .3 * i + .5) * va(u, 3.6, 4.1))); claro(dice, va(hora(e, 2), 0, .5));
      },
      corre: (e, seg) => e.t < 90 ? { t: e.t + seg } : null
    };
  }
});

/* ---------- 8 · ¿Qué representa cada modelo? ---------- */
/* Cuatro cosas de verdad: monóxido de carbono; aire, con 4 de nitrógeno por cada 1 de oxígeno; oxígeno, y aceite sobre agua. Discos que chocan
   sin perder energía. Los gases andan por toda la caja; cada líquido, junto y en su lugar. */
const CAJA = [266, 188];
const MODELOS = [
  { letra: 'A', dice: ['compuesto'], ej: 'CO', L: [{ n: 9, r: 25, A: [['c', -11, 0, 16], ['o', 10.6, 0, 15]] }] },
  { letra: 'B', dice: ['mezcla', 'homogénea'], ej: 'aire', L: [{ n: 8, r: 24, A: [['n', -9.6, 0, 15.4], ['n', 9.6, 0, 15.4]] }, { n: 2, r: 24, A: [['o', -10.5, 0, 15], ['o', 10.5, 0, 15]] }] },
  { letra: 'C', dice: ['elemento'], ej: 'O_2', L: [{ n: 9, r: 24, A: [['o', -10.5, 0, 15], ['o', 10.5, 0, 15]] }] },
  { letra: 'D', dice: ['mezcla', 'heterogénea'], ej: 'agua y aceite', L: [{ n: 21, r: 13.4, zona: [3, 80], v: 26, A: [['aceite', 0, 0, 13]] }, { n: 44, r: 10.4, zona: [83, 185], v: 26, A: [['h', 5.6, 7.2, 5.4], ['h', 5.6, -7.2, 5.4], ['o', 0, 0, 8.2]] }] }
];
function mundo(p, L, semilla) {
  const z = azar(semilla), [W, H] = CAJA, B = [];
  for (const q of L) { const [a, b] = q.zona || [3, H - 3], w = W - 6 - 2 * q.r, h = b - a - 2 * q.r, col = Math.max(1, Math.round(Math.sqrt(q.n * w / Math.max(h, 1) * (q.zona ? 1 : 1)))), fil = Math.ceil(q.n / col);
    for (let i = 0; i < q.n; i++) { let x = 3 + q.r + w * ((i % col) + (q.zona && Math.floor(i / col) & 1 ? .75 : .3)) / col, y = a + q.r + h * (fil > 1 ? Math.floor(i / col) / (fil - 1) : .5); if (!q.zona) for (let k = 0; k < 400; k++) { x = 3 + q.r + w * z(); y = a + q.r + h * z(); if (B.every(c => Math.hypot(c.x - x, c.y - y) > c.r + q.r + 2)) break; }
      const f = TAU * z(), v = q.v || 34 + 14 * z(), g = crea('g', {}, p); for (const [s, dx, dy, r] of q.A) circulo(g, dx, dy, r, `cl-a cl-a--${s} cl-a--orilla`); B.push({ g, x, y, r: q.r, vx: v * Math.cos(f), vy: v * Math.sin(f), v, a: 360 * z(), w: (z() - .5) * (q.zona ? 60 : 90), zona: [a, b] }); } }
  const paso = h => {
    for (const c of B) { c.x += c.vx * h; c.y += c.vy * h; c.a += c.w * h; if (c.x < 3 + c.r) { c.x = 3 + c.r; c.vx = Math.abs(c.vx); } if (c.x > W - 3 - c.r) { c.x = W - 3 - c.r; c.vx = -Math.abs(c.vx); } if (c.y < c.zona[0] + c.r) { c.y = c.zona[0] + c.r; c.vy = Math.abs(c.vy); } if (c.y > c.zona[1] - c.r) { c.y = c.zona[1] - c.r; c.vy = -Math.abs(c.vy); } }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= s * s || !d2) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, sep = (s - d) / 2, k = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * sep; a.y -= ny * sep; b.x += nx * sep; b.y += ny * sep; if (k < 0) { a.vx += k * nx; a.vy += k * ny; b.vx -= k * nx; b.vy -= k * ny; } }
  };
  for (let i = 0; i < 400; i++) paso(1 / 90);
  let debe = 0; const pinta = () => B.forEach(c => lleva(c.g, c.x, c.y, c.a % 360)); pinta();
  return seg => { debe += seg; while (debe > 1 / 90) { debe -= 1 / 90; paso(1 / 90); } pinta(); };
}
const MO = {
  tele: { caja: [0, 0, 988, 412], en: [[0, 6], [510, 6], [0, 218], [510, 218]], tx: 284, ty: [70, 112, 160] },
  cel: { caja: [0, 0, 560, 872], en: [[0, 6], [0, 226], [0, 446], [0, 666]], tx: 292, ty: [72, 112, 156] }
};
MO.lee = MO.tele;
const modelos = con({ t: 0, h: [null, null, null, null] }, { t: 99, h: [0, 0, 0, 0] }, {
  caja: modo => MO[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = MO[modo], hora = reloj(modo, [2, 3.2, 4.4, 5.6]), M = MODELOS.map((m, i) => {
      const g = crea('g', { transform: `translate(${o.en[i].join(' ')})` }, capa), id = unico('caja'); recta(g, 0, 0, ...CAJA, 'cl-caja'); recta(crea('clipPath', { id }, g), 1, 1, CAJA[0] - 2, CAJA[1] - 2); const anda = mundo(crea('g', { 'clip-path': `url(#${id})` }, g), m.L, 5 + 3 * i);
      letra(g, o.tx, 28, m.letra, 'cl-chico cl-tenue', 'start'); const n = crea('g', {}, g); m.dice.forEach((s, j) => letra(n, o.tx, o.ty[j], s, 'cl-dice', 'start')); letra(n, o.tx, o.ty[m.dice.length], m.ej, 'cl-chico', 'start'); return { anda, n };
    });
    let antes = null; const alPaso = conPasos(svg);
    return {
      empieza() { antes = null; alPaso(); },
      pinta(e) { const seg = antes === null ? 0 : clamp(e.t - antes, 0, .1); antes = e.t; M.forEach(({ anda, n }, i) => { if (seg) anda(seg); claro(n, va(hora(e, i), 0, .5)); }); },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 9 · Dos preguntas, cuatro destinos ---------- */
// Cada cosa baja por su camino: izquierda, una sola sustancia; derecha, varias. a: su primera respuesta; b: la segunda; c: su lugar en la columna.
const COSAS = [
  { n: 'ensalada', f: 'verduras distintas', im: 'clasifica-ensalada', t: [380, 367], b: 3, c: 0 },
  { n: 'hielo', f: 'H_2O', im: 'estados-hielos', t: [560, 501], b: 1, c: 0 },
  { n: 'medalla de bronce', corto: 'bronce', f: 'cobre y estaño', im: 'propiedad-medalla-bronce', t: [420, 466], b: 2, c: 0 },
  { n: 'grafito', f: 'C', im: 'clasifica-grafito', t: [340, 183], b: 0, c: 0 },
  { n: 'aire', f: 'nitrógeno y oxígeno', im: `${FIS}coulomb-globo`, t: [419, 520], b: 2, c: 1 },
  { n: 'huevo', f: 'clara y yema', im: 'cambia-huevo-cocido', t: [330, 331], b: 3, c: 1 },
  { n: 'azúcar', f: 'C_{12}H_{22}O_{11}', im: 'clasifica-azucar', t: [420, 102], b: 1, c: 1 },
  { n: 'oxígeno', f: 'O_2', im: 'clasifica-oxigeno', t: [300, 595], b: 0, c: 1 }
];
const RU = {
  tele: { caja: [0, 0, 988, 412], X: [123, 369, 619, 865], q1: [494, 134], y1: 150, q2: [[246, 194], [742, 194]], y2: 212, baja: 238, obj: 296, sep: 57, alto: 84, ancho: 108, corto: 364, nom: 406, cosa: [494, 48, 96], y0: 96, tx: [566, 42, 80] },
  cel: { caja: [0, 0, 560, 656], X: [70, 210, 350, 490], q1: [280, 186], y1: 206, q2: [[140, 244, 274], [420, 244, 274]], y2: 294, baja: 320, obj: 376, sep: 0, fila: 134, alto: 82, ancho: 112, corto: 440, nom: 640, cosa: [178, 66, 112], y0: 132, tx: [262, 56, 92] }
};
RU.lee = RU.tele;
const VIAJA = 3;
const ruta = con({ t: 0, h: COSAS.map(() => null) }, { t: 99, h: COSAS.map(() => 0) }, {
  caja: modo => RU[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = RU[modo], cel = modo === 'cel', tele = modo === 'tele', hora = reloj(modo, COSAS.map((_, i) => 1.4 + 4.4 * i)), [x1, y1] = [o.q1[0], o.y1], XL = o.q2.map(q => q[0]);
    traza(capa, `M${x1} ${y1 - 7}V${y1}M${XL[0]} ${o.q2[0][1] - 32}V${y1}H${XL[1]}V${o.q2[1][1] - 32}`, 'cl-rama'); XL.forEach((x, i) => traza(capa, `M${o.X[2 * i]} ${o.baja}V${o.y2}H${o.X[2 * i + 1]}V${o.baja}M${x} ${o.y2 - 8}V${o.y2}`, 'cl-rama'));
    const sendero = traza(capa, 'M0 0', 'cl-sendero');
    letra(capa, ...o.q1, '¿una sola sustancia?', 'cl-nombre'); [['¿un solo tipo', 'de átomo?'], ['¿se ve', 'uniforme?']].forEach((q, i) => { const [x, a, b] = o.q2[i]; if (b) q.forEach((s, j) => letra(capa, x, [a, b][j], s, 'cl-nombre')); else letra(capa, x, a, q.join(' '), 'cl-nombre'); });
    const R1 = ['sí', 'no'].map((s, i) => letra(capa, XL[i] + (i ? 1 : -1) * (cel ? 10 : -6), y1 + (cel ? 9 : -9), s, 'cl-chico', !!i === cel ? 'start' : 'end')), R2 = [0, 1, 2, 3].map(i => letra(capa, o.X[i] + (i & 1 ? -12 : 12), o.y2 + 27, i & 1 ? 'no' : 'sí', 'cl-chico', i & 1 ? 'end' : 'start')), NOM = ['elemento', 'compuesto', 'homogénea', 'heterogénea'].map((s, i) => letra(capa, o.X[i], o.nom, s, 'cl-dice'));
    const C = COSAS.map(q => {
      const lado = q.b >> 1, k0 = Math.min(o.cosa[2] / q.t[1], 1.36 * o.cosa[2] / q.t[0]), k1 = Math.min(o.alto / q.t[1], o.ancho / q.t[0]), xf = o.X[q.b] + (o.sep ? (q.c ? 1 : -1) * o.sep : 0), dy = o.fila ? q.c * o.fila : 0, foto = (x, y, k) => { const g = crea('g', { transform: `translate(${r1(x)} ${r1(y)}) scale(${k.toFixed(4)})` }, capa); img(g, q.im, -q.t[0] / 2, -q.t[1] / 2, ...q.t); return g; };
      const d = redonda([[x1, o.y0], [x1, y1], [XL[lado], y1], [XL[lado], o.y2], [o.X[q.b], o.y2], [o.X[q.b], o.baja]], 12), camino = traza(crea('g', { opacity: 0 }, capa), d, 'cl-rama'), largo = camino.getTotalLength(), arriba = foto(o.cosa[0], o.cosa[1], k0), abajo = foto(xf, o.obj + dy, k1), pie = letra(capa, xf, o.corto + dy, q.corto || q.n, 'cl-pie'), lee = crea('g', {}, capa); letra(lee, o.tx[0], o.tx[1], q.n, 'cl-dice', 'start'); letra(lee, o.tx[0], o.tx[2], q.f, 'cl-chico', 'start');
      return { q, d, largo, arriba, abajo, pie, lee, x1: Math.abs(XL[lado] - x1) + y1 - o.y0 };   // x1: hasta dónde llega la primera respuesta
    });
    const alPaso = conPasos(svg, null, COSAS.map(() => VIAJA + 1.2));
    return {
      empieza: alPaso,
      pinta(e) {
        let va1 = null; C.forEach((c, i) => {
          const u = hora(e, i), sale = i ? hora(e, i - 1) - VIAJA - .3 : e.t, si = u < 0 ? va(sale, 0, .5) : 1 - va(u, VIAJA - .5, VIAJA - .1), ya = va(u, VIAJA - .3, VIAJA + .2);
          claro(c.arriba, si); claro(c.lee, si); claro(c.abajo, ya); claro(c.pie, ya); if (u >= 0 && u < VIAJA + 1) va1 = { c, u, L: c.largo * va(u, .1, VIAJA - .6) };
        });
        ver(sendero, !!va1); if (va1) { pon(sendero, { d: va1.c.d, 'stroke-dasharray': `${r1(va1.L)} ${r1(va1.c.largo + 9)}` }); claro(sendero, 1 - va(va1.u, VIAJA + .2, VIAJA + 1)); }
        const b = va1 ? va1.c.q.b : -1, enciende = (n, si) => { if (n.__si !== si) { n.__si = si; n.classList.toggle('cl-nuevo', si); } }, luz = !!va1 && va1.u < VIAJA + .7; R1.forEach((n, i) => enciende(n, luz && b >> 1 === i && va1.L > va1.c.x1 - 40)); R2.forEach((n, i) => enciende(n, luz && b === i && va1.L > va1.c.largo - 24)); NOM.forEach((n, i) => enciende(n, luz && b === i && va1.u > VIAJA - .4));
      },
      corre: (e, seg) => e.t < 90 ? { t: e.t + seg } : null
    };
  }
});
// Un camino de tramos rectos con sus esquinas redondas.
function redonda(P, r) { let d = `M${P[0].map(r1).join(' ')}`; for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]); if (u < 1 || v < 1) { d += `L${b.map(r1).join(' ')}`; continue; } const q = Math.min(r, u / 2, v / 2); d += `L${r1(b[0] - (b[0] - a[0]) / u * q)} ${r1(b[1] - (b[1] - a[1]) / u * q)}Q${b.map(r1).join(' ')} ${r1(b[0] + (c[0] - b[0]) / v * q)} ${r1(b[1] + (c[1] - b[1]) / v * q)}`; } return `${d}L${P[P.length - 1].map(r1).join(' ')}`; }

const PIEZAS = { vasos, atomos, cuenta, unidos, fases, sangre, modelos, ruta };
arranca(PIEZAS);
alImprimir(PIEZAS);
