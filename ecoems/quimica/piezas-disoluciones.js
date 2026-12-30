/* piezas-disoluciones.js — los dibujos de «Disoluciones» (Química, tema 1). El motor es assets/js/piezas.js.

   Una sola idea manda: se deja de ver, pero la báscula lo sigue contando. El soluto empieza junto y acaba repartido, y es el
   mismo al principio y al final. Va siempre en terracota: en la lente, en los vasos, en las barras y en la cuenta.
     bascula   180 g de agua, 20 g de sal que caen y se revuelven: 200 g, se vean o no;
     lente     el mismo vaso, de cerca: el agua se lleva el cristal ion por ion y al final hay lo mismo en todas partes;
     cosa      un vaso, una botella o un montón, para decir qué se disuelve y en qué;
     tres      el agua salada, el aire y la cuchara: líquida, gaseosa y sólida, como su disolvente;
     cuatro    diluida, concentrada, saturada y sobresaturada, con la misma agua;
     formula   el % m/m, con lo que se pesa arriba y abajo de la raya.
   Nada va a ojo: 1 cm mide lo mismo en todo un dibujo; el montón crece con lo que ya cayó y los granos se encogen parejo al
   disolverse; el agua sube lo que ocupa la sal (20 g: 9 mL en granos, 6.5 ya disuelta); en la lente hay un ion por cada 14 o 15
   moléculas de agua, como en el vaso, y los tamaños son los medidos. */
import { arranca, clamp, crea, num, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, grupo, lleva, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, blando, bolitas, boton, claro, con, entre, pastilla, puntos, sigue, sinMovimiento, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';

const img = (p, n, x, y, w, h, a = {}) => crea('image', { href: n.includes('/') ? n : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);

/* ---------- El vaso ---------- */
// Mide 7 cm de ancho por dentro y 9.2 de alto. Todo se da en centímetros (U: cuánto mide uno) y en mililitros.
const VASO = { izq: 27.75, der: 641.83, piso: 806.13, W: 726, H: 820 }, RADIO = 3.5, BASE = Math.PI * RADIO ** 2;
function vaso(p, x, piso, U, c = 'di-agua') {
  const k = 2 * RADIO * U / (VASO.der - VASO.izq), w = RADIO * U, cuerpo = traza(p, 'M0 0', c), cara = crea('ellipse', { cx: x, rx: r1(w), ry: r1(w * .07), class: `${c} di-cara` }, p), dentro = crea('g', {}, p), velo = traza(p, 'M0 0', `${c} di-velo`), sobre = crea('g', {}, p);
  img(p, '../../fisica/img/calor-vaso.webp', x - (VASO.izq + VASO.der) / 2 * k, piso - VASO.piso * k, VASO.W * k, VASO.H * k);
  return { dentro, sobre, x, piso, U, w, nivel(ml) { const y = piso - ml / BASE * U, d = `M${r1(x - w)} ${r1(y)}V${r1(piso - .5 * U)}Q${r1(x - w)} ${piso} ${r1(x - w + .4 * U)} ${piso}H${r1(x + w - .4 * U)}Q${r1(x + w)} ${piso} ${r1(x + w)} ${r1(piso - .5 * U)}V${r1(y)}Z`; pon(cuerpo, { d }); pon(velo, { d }); pon(cara, { cy: r1(y) }); return y; } };
}
// Lo que mide la disolución de g gramos de sal en 180 g de agua, a 20 °C (de su densidad medida: 1.071, 1.133 y 1.189 g/mL).
const AGUA = 180.3, DISUELTA = [[0, AGUA], [20, 186.8], [40, 194.1], [60, 201.9]], volumen = g => sigue(DISUELTA, g);

/* ---------- La báscula ---------- */
function bascula(p, x, plato, W, cifra) {
  const k = W / 1494; img(p, 'disuelve-bascula', x - W / 2, plato, W, 410 * k); const n = rotulo(p, x, plato + 232 * k + cifra * .35, '', 'di-cifra', { style: `font-size:${cifra}px` });
  return g => { const s = g === null ? '– – –' : `${Math.round(g)} g`; if (n.__s !== s) { n.__s = s; n.textContent = s; } };
}

/* ---------- La sal: la cucharada, los granos que caen, el montón y la cuchara que revuelve ---------- */
const MONTON = { R: 3.06, H: 1.63 };   // 20 g de sal de grano, en centímetros
const monton = (p, x, piso, U, m = 1) => { const g = crea('g', {}, p); img(g, 'lab-sal', x - MONTON.R * U * m, piso - MONTON.H * U * m, 2 * MONTON.R * U * m, MONTON.H * U * m); return q => { const s = Math.max(.04, Math.cbrt(Math.max(0, q))); ver(g, s > .04); pon(g, { transform: `translate(${r1(x)} ${piso}) scale(${r2(s)}) translate(${r1(-x)} ${-piso})` }); }; };
function cucharada(p, U) {   // su punta, en [0, 0]; el mango, a la derecha
  const k = U / 113.7, g = crea('g', {}, p), h = crea('g', {}, g); img(h, 'disuelve-monton', -6 * k, -227 * k, 568 * k, 237 * k); img(g, 'disuelve-cuchara', -8 * k, -30 * k, 1421 * k, 147 * k);
  return { g, pon(x, y, giro, q) { lleva(g, x, y, giro); ver(h, q > .02); pon(h, { transform: `scale(${r2(.3 + .7 * Math.sqrt(q))} ${r2(Math.max(.02, q ** .8))})` }); } };
}
const G = 2300, HUNDE = 92, GRANO = 4.4;   // la caída, en cámara lenta: g, a un tercio de su velocidad; en el agua, la sal gruesa baja pareja
function granos(p) { const a = traza(p, 'M0 0', 'di-grano di-grano--orilla'), b = traza(p, 'M0 0', 'di-grano'); return (L, d = GRANO) => { const s = puntos(L); pon(a, { d: s, 'stroke-width': r1(d + 1.8) }); pon(b, { d: s, 'stroke-width': r1(d) }); }; }
// Cae de [x, y0] entre a y a + dura, y se junta en el piso. Regresa cuánta llegó ya.
function caida(p, V, x, y0, agua, a, dura, semilla = 4) {
  const z = azar(semilla), N = 260, pinta = granos(p), alto = MONTON.H * V.U, ancho = MONTON.R * V.U, u1 = Math.sqrt(2 * (agua - y0) / G);
  const L = Array.from({ length: N }, (_, i) => { const lx = (z() - z()) * .82; return { t: a + dura * (i + z()) / N, x: x + 5 * (z() - .5), lx: x + lx * ancho, h: alto * (1 - Math.abs(lx)) }; });
  L.forEach((g, i) => { g.fin = g.t + u1 + (V.piso - agua - g.h * Math.cbrt(i / N)) / HUNDE; }); const F = L.map(g => g.fin).sort((m, n) => m - n);
  return { acaba: F[N - 1], pinta(t) { const D = []; for (const g of L) { const u = t - g.t; if (u <= 0 || t >= g.fin) continue; D.push(u < u1 ? [g.x, y0 + G * u * u / 2] : [mezcla(g.x, g.lx, blando(entre(t, g.t + u1, g.fin))), agua + HUNDE * (u - u1)]); } pinta(D); let n = 0; while (n < N && F[n] <= t) n++; return n / N; } };
}
// La cuchara entra en a, revuelve y sale en b: levanta el montón, y cada grano da vueltas y se encoge parejo hasta que ya no está.
function revuelve(p, V, x, a, b) {
  const { U, piso } = V, z = azar(9), M = 130, k = 12.5 * U / 920, T0 = a + .8, T1 = b - .9, atras = [3, 2, 1, 0].map(() => granos(p)), g = crea('g', {}, p); img(g, '../../fisica/img/calor-cuchara.webp', -60.5 * k, -920 * k, 93 * k, 920 * k); const frente = [3, 2, 1, 0].map(() => granos(p));
  const L = Array.from({ length: M }, (_, i) => ({ t: T0 + .1 + 1.5 * (i + z()) / M, R: U * (.5 + 2.6 * Math.sqrt(z())), f: TAU * z(), w: TAU * (.62 + .3 * z()), h: U * (.5 + 3.5 * z()), x: (z() - z()) * 2.4 * U, dura: 1.5 + (T1 - T0 - 3.4) * z() }));
  return { queda: t => 1 - entre(t, T0 + .1, T0 + 1.5), disuelta: t => entre(t, T0 + .6, T1 + .1), toca: t => t > a + .5 && t < b - .55,
    pinta(t) {
      const si = t > a && t < b; ver(g, si); if (si) { const giro = va(t, a + .5, a + 1) * (1 - va(t, T1, T1 + .5)), f = TAU * .8 * (t - T0), c = Math.cos(f), s = Math.sin(f), dy = -12.5 * U * (1 - va(t, a, a + .8) + va(t, T1 + .2, b)); lleva(g, x + 2.15 * U * c * giro, piso - .22 * U - .16 * U * (1 + s) * giro + dy, (-2.15 + .6) / 12.5 * 180 / Math.PI * c * giro * -1); }
      const A = [[], [], [], []], F = [[], [], [], []];
      for (const q of L) { const u = t - q.t; if (u <= 0 || u >= q.dura) continue; const d = 1 - u / q.dura, f = q.f + q.w * u, k2 = va(u, 0, .7), X = mezcla(x + q.x, V.x + q.R * Math.cos(f), k2), Y = piso - 4 - q.h * k2 * (1 - .25 * Math.sin(1.7 * u + q.f)); (Math.sin(f) > 0 ? F : A)[Math.min(3, Math.floor(d * 4))].push([X, Y]); }
      A.forEach((l, i) => atras[i](l, GRANO * (i + 1) / 4)); F.forEach((l, i) => frente[i](l, GRANO * (i + 1) / 4));
    } };
}
// Un letrero de dos renglones: la función y la sustancia.
const doble = (p, x, y, a, b, c, ancla = 'start', dy = 27) => { const g = crea('g', {}, p); rotulo(g, x, y, a, c, { 'text-anchor': ancla }); rotulo(g, x, y + dy, b, 'di-que', { 'text-anchor': ancla }); return g; };

/* ---------- 2 · Se deja de ver, y la báscula la sigue contando ---------- */
const BA = {
  tele: { caja: [74, -36, 524, 604], x: 284, plato: 452, U: 28, W: 410, cifra: 39, dy: 30 },
  cel: { caja: [34, -36, 566, 616], x: 288, plato: 452, U: 28, W: 470, cifra: 43, dy: 33 }
};
BA.lee = BA.tele;
const CAE = 1.9, VIERTE = 1.7, REV = 6.3, SALE = 12.2;
const enBascula = con({ t: 0 }, { t: 60 }, {
  caja: modo => BA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = BA[modo], { x, plato, U } = o, marca = bascula(capa, x, plato, o.W, o.cifra), V = vaso(capa, x, plato - 4, U), agua0 = V.piso - AGUA / BASE * U, xp = x - 8;
    const pila = monton(V.dentro, xp, V.piso, U), cae = caida(V.dentro, V, xp, plato - 9.9 * U, agua0, CAE + .5, VIERTE), rev = revuelve(V.dentro, V, xp, REV, SALE), C = cucharada(capa, U);
    const disolvente = doble(capa, x + 3.5 * U + 22, V.piso - 3.8 * U, 'disolvente', 'agua', 'di-nombre', 'start', o.dy), soluto = doble(capa, 0, 0, 'soluto', 'sal', 'di-nombre di-soluto', 'start', o.dy), fin = doble(capa, x + 3.5 * U + 22, V.piso - 3.8 * U, 'disolución', 'agua salada', 'di-nombre', 'start', o.dy);
    boton(recta(capa, x - 3.6 * U, plato - 9.6 * U, 7.2 * U, 9.6 * U, 'q-toca'), svg, 'Repetir', () => sinMovimiento.matches ? {} : { t: 0 });   // hasta arriba de todo, para que le llegue el dedo
    return {
      pinta({ t }) {
        const llega = cae.pinta(t), dis = rev.disuelta(t); V.nivel(AGUA + 9.24 * llega - 2.74 * dis); pila(llega * rev.queda(t)); rev.pinta(t);
        const entra = va(t, 0, 1), sale = va(t, CAE + VIERTE + 1.1, CAE + VIERTE + 2.1), giro = -36 * va(t, CAE, CAE + .7) * (1 - va(t, CAE + VIERTE + .5, CAE + VIERTE + 1.1)), q = 1 - entre(t, CAE + .45, CAE + VIERTE + .5);
        claro(C.g, entra * (1 - sale)); C.pon(xp + 1 + 190 * (1 - entra) + 210 * sale, plato - 10 * U - 26 * sale, giro, q);
        // el letrero de la sal: primero en la cuchara y luego junto al montón
        const abajo = t > CAE + 1.5; lleva(soluto, abajo ? x + 3.5 * U + 22 : xp + 5.9 * U, abajo ? V.piso - 1.1 * U : plato - 8.6 * U); claro(soluto, abajo ? va(t, CAE + 1.5, CAE + 2.1) * (1 - va(t, REV + 1.6, REV + 2.6)) : va(t, .85, 1.5) * (1 - va(t, CAE + .9, CAE + 1.4)));
        claro(disolvente, 1 - va(t, SALE - .9, SALE - .3)); claro(fin, va(t, SALE - .2, SALE + .6));
        marca(rev.toca(t) ? null : 180 + 20 * llega);   // con la cuchara adentro no se puede leer: al sacarla, otra vez 200
      },
      corre: ({ t }, seg) => t < SALE + 1.2 ? { t: t + seg } : null
    };
  },
  dice: ({ t }) => { const [total, ya] = ['200&nbsp;g', 'Ya no se distinguen, pero siguen ahí.'].map(s => t > SALE - .1 ? s : `<span class="di-falta">${s}</span>`); return { total, ya }; },   // cada cosa, cuando ya pasó
  todos: () => [{ t: 60 }]
});

/* ---------- 3 · De cerca: el agua y los iones de la sal ---------- */
/* Discos que chocan (Lennard-Jones en 2D: sólo lo que empuja; el agua sí se pega a los iones), en un cuadro que se repite por
   sus cuatro lados: la lente puede ir a donde sea y siempre hay agua. 26 puntos son 1 de tamaño y 10.5 son 1 Å; el agua, el Na⁺
   y el Cl⁻ llevan sus radios medidos. Mientras la cuchara revuelve, el agua corre hacia la derecha: se lleva los iones que se
   van soltando del cristal, de la orilla hacia adentro, y entra agua a su lugar. Al final queda en cada cuadro lo que hay en
   todo el vaso: un ion por cada 14 o 15 moléculas de agua. */
const ES = 26, AA = 10.5, RL = 172, MEDIO = RL / ES + 1.35, LADO = 2 * MEDIO, RED = 2.82 * AA / ES, ANG = 52.25 * Math.PI / 180, OH = .96 * AA, TAM = { 0: 1, 1: .714, '-1': 1.286 }, DT = .0061, QUIETA = 17;
const vuelta = d => d - LADO * Math.round(d / LADO), corre = t => 1.25 * va(t, 1.2, 2.2) * (1 - va(t, 9.4, 13.4));
function fluido(semilla, cristal) {
  const z = azar(semilla), P = [], normal = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(TAU * z());
  if (cristal) for (let j = 0; j < 6; j++) { const F = [], y = 1.55 + j * RED, fin = Math.min(1.3 + 1.45 * j, MEDIO - .9); for (let i = 0; ; i++) { const x = -MEDIO + .5 + i * RED; if (x > fin) break; F.push([x, y, (i + j) & 1 ? 1 : -1]); } F.reverse().forEach((q, k) => P.push([...q, 1.7 + .62 * j + .2 * k])); }
  for (let j = 0, d = LADO / 14, e = LADO / 15; j < 15; j++) for (let i = 0; i < 14; i++) { const x = -MEDIO + (i + (j & 1 ? .75 : .25)) * d, y = -MEDIO + (j + .5) * e; if (P.every(q => !q[2] || Math.hypot(vuelta(q[0] - x), vuelta(q[1] - y)) > .98)) P.push([x, y, 0]); }
  const N = P.length, IONES = 2 * Math.round(N / 31.2), F64 = () => new Float64Array(N), x = F64(), y = F64(), vx = F64(), vy = F64(), fx = F64(), fy = F64(), A = F64(), q = new Int8Array(N), fijo = new Uint8Array(N), sale = new Float64Array(N), sube = F64(), V = new Int32Array(N * 40); let nv = 0, reloj = 0, foto = null, llegan = 0;
  P.forEach((p, i) => { x[i] = p[0]; y[i] = p[1]; q[i] = p[2]; A[i] = i * 2.39996; vx[i] = .6 * normal(); vy[i] = .6 * normal(); if (p[3]) { fijo[i] = 1; sale[i] = p[3]; } });
  function vecinos() { nv = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = vuelta(x[i] - x[j]); if (dx > 3.4 || dx < -3.4) continue; const dy = vuelta(y[i] - y[j]), r = dx * dx + dy * dy; if (r < (q[i] || q[j] ? 11.5 : 2.6)) { V[nv++] = i; V[nv++] = j; } } }
  function fuerzas() {
    fx.fill(0); fy.fill(0);
    for (let k = 0; k < nv; k += 2) {
      const i = V[k], j = V[k + 1], s = (TAM[q[i]] + TAM[q[j]]) / 2, dx = vuelta(x[i] - x[j]), dy = vuelta(y[i] - y[j]), d2 = dx * dx + dy * dy, r = d2 / (s * s), iones = q[i] && q[j]; let F = 0;
      if (r < (!iones && (q[i] || q[j]) ? 6.25 : 1.26)) { const a = 1 / Math.max(r, .62), b = a * a * a; F = 24 * (iones ? 1 : q[i] || q[j] ? 1.3 : 1) * a * (2 * b * b - b) / (s * s); }
      if (iones && !fijo[i] && !fijo[j] && d2 < 10.2) { const d = Math.sqrt(d2) || 1; F += 1.6 * (1 - d / 3.2) / d; }   // los iones sueltos, con agua de por medio, no se juntan
      fx[i] += F * dx; fy[i] += F * dy; fx[j] -= F * dx; fy[j] -= F * dy;
    }
  }
  function paso(U) {
    let K = 0, n = 0, mx = 0, my = 0;
    for (let i = 0; i < N; i++) if (!fijo[i]) { vx[i] += fx[i] * DT / 2; vy[i] += fy[i] * DT / 2; x[i] += vx[i] * DT; y[i] += vy[i] * DT; }
    fuerzas();
    for (let i = 0; i < N; i++) if (!fijo[i]) { if (sube[i] > 0) { sube[i] -= DT; fy[i] -= 3.4; } vx[i] += fx[i] * DT / 2; vy[i] += fy[i] * DT / 2; mx += vx[i]; my += vy[i]; n++; }
    mx /= n; my /= n; for (let i = 0; i < N; i++) if (!fijo[i]) K += (vx[i] - mx) ** 2 + (vy[i] - my) ** 2;
    const T = K / (2 * n), l = Math.sqrt(clamp(1 + DT / .3 * (.5 / Math.max(T, 1e-4) - 1), .9, 1.1)), empuja = (U - mx) * DT / .25;
    for (let i = 0; i < N; i++) if (!fijo[i]) { vx[i] = mx + (vx[i] - mx) * l + empuja; vy[i] = (vy[i] - my) * l; }
  }
  const lejos = i => Math.hypot(vuelta(x[i]), vuelta(y[i])) > RL / ES + .75, cuantos = s => { let n = 0; for (let i = 0; i < N; i++) if (q[i] === s) n++; return n; }, solo = i => { let d = 99; for (let j = 0; j < N; j++) if (q[j] && j !== i) d = Math.min(d, Math.hypot(vuelta(x[i] - x[j]), vuelta(y[i] - y[j]))); return d; };
  function cuadro() {   // 1/60 de segundo
    reloj += 1 / 60; let cambia = false;
    for (let i = 0; i < N; i++) {
      if (fijo[i] && reloj >= sale[i]) { fijo[i] = 0; sube[i] = 1.1; }
      if (q[i] && !fijo[i] && lejos(i) && (cuantos(q[i]) > IONES / 2 || solo(i) < 2.9)) { q[i] = 0; cambia = true; }   // ya salió de la vista: de ahí en adelante es agua
    }
    // Los que trae la corriente entran por fuera de la vista, cada uno donde haya más lugar
    const s = cuantos(1) > cuantos(-1) ? -1 : 1;
    if (cuantos(s) < IONES / 2 && (cristal || (reloj > 2.2 + .5 * llegan))) { let m = -1, mejor = 2.9; for (let i = 0; i < N; i++) if (!q[i] && lejos(i)) { const d = Math.min(solo(i), 5.5) - .08 * vuelta(x[i]) + .3 * z(); if (d > mejor) { mejor = d; m = i; } } if (m >= 0) { q[m] = s; llegan++; cambia = true; } }
    if (cambia || nv === 0 || Math.round(reloj * 60) % 2 === 0) vecinos(); const U = corre(reloj); for (let k = 0; k < 6; k++) paso(U); gira(1 / 60);
  }
  // Cada molécula gira hasta acomodarse: el oxígeno hacia el Na⁺; un hidrógeno hacia el Cl⁻ o hacia el oxígeno de al lado.
  function gira(seg) {
    const tq = fx; tq.fill(0); const une = (i, dx, dy, d, s) => { const h = Math.atan2(dy, dx); if (s > 0) tq[i] += 5 * Math.sin(h + Math.PI - A[i]); else if (s < 0) tq[i] += 5 * (Math.cos(h - A[i] - ANG) > Math.cos(h - A[i] + ANG) ? Math.sin(h - A[i] - ANG) : Math.sin(h - A[i] + ANG)); else for (const u of [ANG, -ANG]) { const hx = OH * Math.cos(A[i] + u), hy = OH * Math.sin(A[i] + u), ex = hx - dx, ey = hy - dy, l = Math.hypot(ex, ey); if (l < 17 && l > .1) tq[i] += (hx * ey - hy * ex) * (17 - l) / l * .05; } };
    for (let k = 0; k < nv; k += 2) { const i = V[k], j = V[k + 1], dx = vuelta(x[j] - x[i]) * ES, dy = vuelta(y[j] - y[i]) * ES, d = Math.hypot(dx, dy); if (d > 44) continue; if (!q[i]) une(i, dx, dy, d, q[j]); if (!q[j]) une(j, -dx, -dy, d, q[i]); }
    for (let i = 0; i < N; i++) A[i] += clamp(tq[i], -9, 9) * seg + .25 * (i & 1 ? 1 : -1) * seg;
    fuerzas();
  }
  const TODO = [x, y, vx, vy, A, q, fijo, sube];
  vecinos(); fuerzas(); for (let k = 0; k < 700; k++) { if (k % 10 === 0) vecinos(); paso(0); } for (let k = 0; k < 60; k++) gira(1 / 60); foto = TODO.map(a => a.slice());
  const reinicia = () => { TODO.forEach((a, i) => a.set(foto[i])); reloj = 0; llegan = 0; vecinos(); fuerzas(); };
  function termina() {   // de un salto, el final: los iones repartidos y todo lo demás, agua
    q.fill(0); fijo.fill(0); sube.fill(0); for (let k = 0; k < IONES; k++) { const f = Math.floor(k / 4), a = -MEDIO + (k % 4 + (f & 1 ? .8 : .3)) * LADO / 4, b = -MEDIO + (f + .5) * LADO / Math.ceil(IONES / 4); let m = -1, d = 99; for (let i = 0; i < N; i++) { const r = Math.hypot(vuelta(x[i] - a), vuelta(y[i] - b)); if (!q[i] && r < d) { d = r; m = i; } } q[m] = k & 1 ? 1 : -1; }
    llegan = IONES; reloj = QUIETA; vecinos(); fuerzas(); for (let k = 0; k < 90; k++) cuadro();
  }
  return {
    N,
    hasta(t) { if (t < reloj - .02 && reloj > 0) { if (t < QUIETA) reinicia(); else return; } if (t > QUIETA && t - reloj > 1) { if (reloj < QUIETA) termina(); reloj = t; } while (reloj < t - .008) cuadro(); },
    // Lo que cae dentro de la lente, corrido lo que se movió: [oxígenos, hidrógenos, Na⁺, Cl⁻]
    ve(ox, oy, hasta = RL + 20) { const O = [], H = [], S = [], C = []; for (let i = 0; i < N; i++) { const w = fijo[i] ? .04 : 0, X = vuelta(x[i] + ox + w * Math.sin(9 * reloj + 3 * i)) * ES, Y = vuelta(y[i] + oy + w * Math.cos(8 * reloj + 5 * i)) * ES; if (Math.hypot(X, Y) > hasta) continue; if (q[i]) (q[i] > 0 ? S : C).push([X, Y]); else { O.push([X, Y]); for (const u of [ANG, -ANG]) H.push([X + OH * Math.cos(A[i] + u), Y + OH * Math.sin(A[i] + u)]); } } return [O, H, S, C]; },
    // El ion más cercano al centro y dónde va, para seguirle el rastro
    elige() { let m = -1, d = 99; for (let i = 0; i < N; i++) if (q[i]) { const r = Math.hypot(vuelta(x[i]), vuelta(y[i])); if (r < d) { d = r; m = i; } } return m; },
    donde: i => q[i] ? [vuelta(x[i]) * ES, vuelta(y[i]) * ES] : null
  };
}
const signos = (L, d) => L.map(([x, y]) => `M${r1(x - d)} ${r1(y)}h${2 * d}${d < 6 ? `M${r1(x)} ${r1(y - d)}v${2 * d}` : ''}`).join('') || 'M0 0';
function lente(p, x, y, k) {
  const id = unico('lente'), g = crea('g', { transform: `translate(${x} ${y}) scale(${k})` }, p); circulo(crea('clipPath', { id }, g), 0, 0, RL); circulo(g, 0, 0, RL, 'di-lente__fondo'); const caja = crea('g', { 'clip-path': `url(#${id})` }, g);
  const capa = () => { const c = crea('g', {}, caja), n = ['di-h', 'di-o', 'di-ion di-ion--mas', 'di-ion di-ion--menos', 'di-signo', 'di-signo di-signo--menos'].map(s => traza(c, 'M0 0', s)); return ([O, H, S, C], a) => { claro(c, a); if (a < .004) return; [H, O, S, C].forEach((l, i) => pon(n[i], { d: puntos(l) })); pon(n[4], { d: signos(S, 5) }); pon(n[5], { d: signos(C, 7) }); }; };
  const A = capa(), B = capa(); circulo(g, 0, 0, RL, 'di-lente'); return { A, B };
}
const LE = {
  tele: { caja: [0, 0, 960, 404], x: 150, piso: 392, U: 31, L: [500, 202, 1.13], ve: [728, 150, 56], igual: [716, 306] },
  cel: { caja: [0, 0, 560, 868], x: 124, piso: 388, U: 30, L: [280, 642, 1.27], ve: [310, 164, 62], igual: [324, 316] }
};
LE.lee = LE.tele;
const MUNDOS = [], mundo = i => MUNDOS[i] = MUNDOS[i] || fluido(i ? 23 : 21, !i);   // junto al montón y en el resto del vaso: se preparan una vez, cuando se van a ver
const deCerca = con({ t: 0, mano: null }, { t: 60, mano: null }, {
  caja: modo => LE[modo].caja,
  arma(capa, e0, modo) {
    const o = LE[modo], cel = modo === 'cel', { x, piso, U } = o, V = vaso(capa, x, piso, U), pila = monton(V.dentro, x, piso, U), rev = revuelve(V.dentro, V, x, .7, 8.8), cono = traza(capa, 'M0 0', 'di-cono'), L = lente(capa, ...o.L), chica = circulo(capa, 0, 0, 13, 'di-lente di-lente--chica');
    const hay = ['agua', 'sal'].map((s, i) => { const g = grupo(capa, o.ve[0], o.ve[1] + i * o.ve[2]), k = cel ? 1.35 : 1.15, y = cel ? -11 : -9; if (!i) { traza(g, puntos([1, -1].map(v => [OH * Math.cos(ANG) * k, y + v * OH * Math.sin(ANG) * k])), 'di-h', { 'stroke-width': r1(12 * k) }); traza(g, puntos([[0, y]]), 'di-o', { 'stroke-width': r1(18.2 * k) }); } else { circulo(g, 7 * k, y, 14 * k, 'di-ion--menos di-lleno'); circulo(g, -12 * k, y, 8 * k, 'di-ion--mas di-lleno'); } rotulo(g, cel ? 38 : 32, 0, s, 'di-nombre' + (i ? ' di-soluto' : ''), { 'text-anchor': 'start' }); return g; });
    const igual = crea('g', {}, capa); rotulo(igual, o.igual[0], o.igual[1], 'igual en', 'di-nombre', { 'text-anchor': 'start' }); rotulo(igual, o.igual[0], o.igual[1] + (cel ? 38 : 34), 'todo el vaso', 'di-nombre', { 'text-anchor': 'start' });
    // Por dónde va sola: la orilla del montón, en medio y casi arriba
    const S = [[x + 1.75 * U, piso - .74 * U], [x - 1.5 * U, piso - 2.7 * U], [x + 1.6 * U, piso - 4.25 * U]], guia = t => va(t, 10, 11.8) + va(t, 13.2, 15), lugar = e => { if (e.mano) return e.mano; const v = guia(e.t), i = Math.min(1, Math.floor(v)); return [mezcla(S[i][0], S[i + 1][0], v - i), mezcla(S[i][1], S[i + 1][1], v - i)]; };
    return {
      empieza: () => { mundo(0); },
      pinta(e) {
        const { t } = e, dis = rev.disuelta(t), Q = lugar(e); V.nivel(AGUA + 9.24 - 2.74 * dis); pila(rev.queda(t)); rev.pinta(t); lleva(chica, ...Q); pon(cono, { d: tangentes([o.L[0], o.L[1], RL * o.L[2]], [...Q, 13]) }); claro(igual, va(t, 14.4, 15.2));
        if (t > 0) mundo(0); if (t > .35) mundo(1);
        const a = Math.max(va(Q[1], piso - 2.1 * U, piso - 1.3 * U), va(t, 9.6, 10.2)),   // ya disuelta, es la misma mezcla en todas partes
           ox = -(Q[0] - S[0][0]) / U * 1.9, oy = -(Q[1] - S[0][1]) / U * 1.9, suelto = t > 9.6; let sal = t <= .35;   // la lente corre sobre la misma mezcla
        MUNDOS.forEach((m, i) => { const w = i ? 1 - a : a, capa = i ? L.B : L.A; if (!i || t < 10.3) m.hasta(t); if (w < .004) return capa([[], [], [], []], 0); const v = m.ve(i || suelto ? ox : 0, i || suelto ? oy : 0); capa(v, w); if (w > .5) sal = v[2].length + v[3].length > 0; });
        claro(hay[1], sal ? 1 : 0);
      },
      corre: ({ t }, seg) => ({ t: t + seg }),
      asas: [{ nombre: 'La lente', r: 13, clase: 'di-asa', zona: { x: -32, y: -32, width: 64, height: 64, rx: 32 }, en: lugar, mueve: (e, a, b) => ({ mano: [r1(clamp(a, x - 2.95 * U, x + 2.95 * U)), r1(clamp(b, piso - 4.35 * U, piso - .48 * U))] }), pasa: (e, s, k) => { const [a, b] = lugar(e), v = k === 'ArrowUp' || k === 'ArrowDown'; return { mano: [r1(clamp(v ? a : a + 12 * s, x - 2.95 * U, x + 2.95 * U)), r1(clamp(v ? b - 12 * s : b, piso - 4.35 * U, piso - .48 * U))] }; }, dicho: e => e.t > 9 ? 'agua y sal' : lugar(e)[1] > piso - 1.7 * U ? 'el cristal de sal y el agua' : 'agua' }]
    };
  }
});

/* ---------- 4 · Qué se disuelve y en qué ---------- */
const BOTELLA = [[560, 283, 733], [1366, 283, 733], [1392, 284, 732], [1418, 290, 727], [1440, 309, 713], [1452, 340, 684]];
const cosa = con({ t: 0 }, { t: 0 }, {
  caja: (modo, { que }) => /salada|limonada|refresco/.test(que) ? [0, 0, 190, 196] : [0, 0, 132, 84],
  arma(capa, { que }) {
    const quieto = { pinta() {} };
    if (que === 'sal') { img(capa, 'lab-sal', 4, 32, 124, 33); return quieto; }
    if (que === 'azucar') { cucharada(capa, 10.2).pon(2, 54, 0, 1); return quieto; }
    if (que === 'co2') { traza(capa, bolitas([[40, 48, 15], [76, 62, 11], [84, 24, 18], [56, 16, 9], [110, 50, 8]]), 'di-burbuja'); return quieto; }
    if (que === 'refresco') {
      const k = 188 / 1483, X = 95 - 508 * k, x = v => r1(X + v * k), y = v => r1(4 + (v - 26) * k), R = BOTELLA.map(b => `L${x(b[2])} ${y(b[0])}`).join(''), I = [...BOTELLA].reverse().map(b => `L${x(b[1])} ${y(b[0])}`).join(''); traza(capa, `M${x(283)} ${y(560)}${R}${I}Z`, 'di-agua');
      const z = azar(3), B = Array.from({ length: 15 }, () => ({ x: 330 + 350 * z(), f: z(), v: .16 + .1 * z(), r: 1.6 + 1.7 * z() })), sube = traza(capa, 'M0 0', 'di-burbuja di-burbuja--chica'); img(capa, 'disuelve-botella', x(256), y(26), 504 * k, 1483 * k);
      return { pinta({ t }) { pon(sube, { d: bolitas(B.map(b => { const u = (b.f + b.v * t) % 1; return [x(b.x + 9 * Math.sin(5 * u + 9 * b.f)), y(1430 - u * 850), b.r * (.55 + .6 * u)]; })) }); }, corre: ({ t }, seg) => ({ t: t + seg }) };
    }
    if (que === 'limonada') img(capa, 'disuelve-limon', 118, 10, 62, 63);
    const chico = que === 'agua', V = vaso(capa, chico ? 64 : 95, chico ? 80 : 190, chico ? 8.4 : 18, que === 'limonada' ? 'di-limonada' : 'di-agua'); V.nivel(262); return quieto;
  }
});

/* ---------- 5 · Sólida, líquida o gaseosa ---------- */
/* En la mesa de siempre hay tres: el agua salada, el aire y la cuchara. De cada una sale su lente, con → o al tocarla. Las tres
   van a la misma escala (10.5 = 1 Å) y con el mismo reloj (un segundo de pantalla, un picosegundo), y cada soluto se mueve como
   su disolvente. Uno de sus pedacitos deja rastro: en el gas cruza la lente, en el líquido se abre paso y en el sólido no sale
   de su lugar. */
const R0 = 125;   // hasta dónde ve cada lente: 11.9 Å
// El aire: 12 moléculas de nitrógeno y 3 de oxígeno, en un cuadro que se repite. Vuelan derecho, giran y rebotan: a 300 K, el
// nitrógeno va a 298 m/s en cada eje, que aquí son 32 por segundo. Entre sus átomos hay 1.10 Å; entre los del oxígeno, 1.21.
function aire(semilla, L = 2 * R0 + 40) {
  const z = azar(semilla), normal = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(TAU * z()), kT = 29200, TOCA = 19.5, DURO = 5e4, H = 1 / 300, da = d => d - L * Math.round(d / L), M = [];
  for (let i = 0; i < 16; i++) { if (i === 7) continue; const o = [2, 5, 12].includes(i), m = o ? 32 : 28, d = o ? 6.35 : 5.75, I = m * d * d; M.push({ o, m, d, I, x: (i % 4 + .5) * L / 4 - L / 2, y: (Math.floor(i / 4) + .5) * L / 4 - L / 2, a: TAU * z(), vx: normal() * Math.sqrt(kT / m), vy: normal() * Math.sqrt(kT / m), w: normal() * Math.sqrt(kT / I), fx: 0, fy: 0, q: 0 }); }
  const S = f => M.reduce((s, b) => s + f(b), 0), X = S(b => b.m * b.vx) / S(b => b.m), Y = S(b => b.m * b.vy) / S(b => b.m); M.forEach(b => { b.vx -= X; b.vy -= Y; });
  function choca() {
    for (const b of M) b.fx = b.fy = b.q = 0;
    for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) {
      const A = M[i], B = M[j], dx = da(A.x - B.x), dy = da(A.y - B.y); if (dx * dx + dy * dy > 1100) continue;
      for (const s of [1, -1]) for (const u of [1, -1]) {
        const ax = s * A.d * Math.cos(A.a), ay = s * A.d * Math.sin(A.a), bx = u * B.d * Math.cos(B.a), by = u * B.d * Math.sin(B.a), ex = dx + ax - bx, ey = dy + ay - by, l = Math.hypot(ex, ey) || 1; if (l >= TOCA) continue;
        const F = DURO * (TOCA - l) / l, fx = F * ex, fy = F * ey; A.fx += fx; A.fy += fy; A.q += ax * fy - ay * fx; B.fx -= fx; B.fy -= fy; B.q -= bx * fy - by * fx;
      }
    }
  }
  const medio = () => { for (const b of M) { b.vx += b.fx / b.m * H / 2; b.vy += b.fy / b.m * H / 2; b.w += b.q / b.I * H / 2; } };
  let debe = 0; const avanza = seg => { debe += seg; while (debe > H) { debe -= H; medio(); for (const b of M) { b.x = da(b.x + b.vx * H); b.y = da(b.y + b.vy * H); b.a += b.w * H; } choca(); medio(); } };
  choca(); avanza(4);
  const atomos = o => M.filter(b => b.o === o).flatMap(b => [1, -1].map(s => [b.x + s * b.d * Math.cos(b.a), b.y + s * b.d * Math.sin(b.a)]));
  return { avanza, energia: () => S(b => (b.m * (b.vx ** 2 + b.vy ** 2) + b.I * b.w ** 2) / 2), pinta: n => { pon(n[0], { d: puntos(atomos(false)) }); pon(n[1], { d: puntos(atomos(true)) }); }, elige() { let m = -1, d = 1e9; M.forEach((b, i) => { const r = Math.hypot(b.x, b.y); if (b.o && r < d) { d = r; m = i; } }); return m; }, donde: i => [M[i].x, M[i].y] };
}
// El acero inoxidable: el plano más apretado de su cristal, con 2.54 Å entre vecinos. De cada 100 átomos, 73 son de hierro, 19 de
// cromo y 8 de níquel (74, 18 y 8 % en masa), cada uno en cualquier lugar. Tiemblan, pero no se mueven de ahí.
function acero(semilla) {
  const z = azar(semilla), D = 26.7, g = .19, P = []; for (let j = -7; j < 8; j++) for (let i = -8; i < 9; i++) { const a = (i + (j & 1) / 2) * D, b = j * D * Math.sqrt(3) / 2, x = a * Math.cos(g) - b * Math.sin(g), y = a * Math.sin(g) + b * Math.cos(g); if (Math.hypot(x, y) < R0 + 14) P.push([x, y]); }
  const N = P.length, orden = P.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; } const cromo = Math.round(.1915 * N), niquel = Math.round(.0754 * N), de = []; orden.forEach((q, k) => { de[q] = k < cromo ? 1 : k < cromo + niquel ? 2 : 0; });
  let t = 0; const en = i => [P[i][0] + 1.3 * Math.sin(9 * t + 3 * i), P[i][1] + 1.3 * Math.cos(8 * t + 5 * i)];
  return { avanza: seg => { t += seg; }, pinta: n => { const L = [[], [], []]; P.forEach((_, i) => L[de[i]].push(en(i))); L.forEach((l, k) => pon(n[k], { d: puntos(l) })); }, cuantos: () => [0, 1, 2].map(k => de.filter(q => q === k).length), elige: () => -1 };
}
// El agua salada, ya revuelta: la misma mezcla de la pantalla 3, con un ion por cada 14 o 15 moléculas de agua.
function salada(semilla) {
  const F = fluido(semilla, false); let t = 60; F.hasta(t);
  return { avanza: seg => { t += seg; F.hasta(t); }, pinta: n => { const v = F.ve(0, 0, R0 + 22); [v[1], v[0], v[2], v[3]].forEach((l, i) => pon(n[i], { d: puntos(l) })); pon(n[4], { d: signos(v[2], 5) }); pon(n[5], { d: signos(v[3], 7) }); }, elige: () => F.elige(), donde: i => F.donde(i) };
}
const TRES = [
  { dice: 'El agua', clases: ['di-h', 'di-o', 'di-ion di-ion--mas', 'di-ion di-ion--menos', 'di-signo', 'di-signo di-signo--menos'], nace: () => salada(29), letras: ['agua salada', 'sal', 'agua', 'líquido', 'líquida'] },
  { dice: 'El aire', clases: ['di-n2', 'di-o2'], nace: () => aire(7), letras: ['aire', 'oxígeno', 'nitrógeno', 'gas', 'gaseosa'] },
  { dice: 'La cuchara', clases: ['di-fe', 'di-cr', 'di-ni'], nace: () => acero(5), letras: ['acero inoxidable', 'cromo y níquel', 'hierro', 'sólido', 'sólida'] }
], CUCHARA = { x: -1.55, y: .12, giro: 30.2 }, LUGAR = [[1.75, 1.95], [6.1, 5.2], [CUCHARA.x + 8.1 * Math.sin(CUCHARA.giro / 180 * Math.PI), CUCHARA.y + 8.1 * Math.cos(CUCHARA.giro / 180 * Math.PI)]];   // en centímetros, desde el centro del fondo del vaso
const TR = {
  tele: { caja: [0, 0, 1100, 404], R: 111, C: [[374, 115], [664, 115], [954, 115]], x: 90, piso: 224, U: 19.4, grande: [550, 400, 1.86], filas: [262, 302, 342, 357, 398] },
  cel: { caja: [0, 0, 560, 1026], R: 104, C: [[108, 414], [108, 656], [108, 898]], x: 262, piso: 268, U: 23, grande: [262, 268, 1], filas: [] }
};
TR.lee = { ...TR.tele, caja: [0, 0, 1100, 420] };
const SOLAS = [.3, 1.5, 2.7], ARO = 10;   // al leer, salen solas, una tras otra
const tres = {
  inicio: o => ({ t: 0, h: [null, null, null], r: null, ...(o.fijo ? { t: 99, h: [0, 0, 0], r: 0 } : sinMovimiento.matches ? { t: 99 } : {}) }), final: { t: 99, h: [0, 0, 0], r: 0 },
  caja: modo => TR[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = TR[modo], tele = modo === 'tele', cel = modo === 'cel', { x, piso, U, R } = o, [GX, GY, GS] = o.grande, pantalla = svg.closest('[data-diapositiva]');
    const mesa = crea('g', {}, capa), mesaAros = crea('g', {}, capa), fondo = recta(mesa, x - 7.6 * U, piso - 11.6 * U, 15.2 * U, 11.8 * U, 'q-toca'), V = vaso(mesa, x, piso, U), k = 12.5 * U / 920, c = crea('g', {}, V.dentro); V.nivel(volumen(20)); lleva(c, x + CUCHARA.x * U, piso - CUCHARA.y * U, CUCHARA.giro); img(c, '../../fisica/img/calor-cuchara.webp', -60.5 * k, -920 * k, 93 * k, 920 * k);
    const toca = [recta(mesa, x - 3.5 * U, piso - 4.85 * U, 7 * U, 4.85 * U, 'q-toca'), fondo, recta(crea('g', { transform: c.getAttribute('transform') }, mesa), -1 * U, -12.7 * U, 2 * U, 12.9 * U, 'q-toca')];
    const conos = crea('g', {}, capa), pisos = TRES.map(() => crea('g', {}, capa)).reverse(), L = TRES.map((q, i) => {   // la que sale pasa por detrás de las que ya están
      const cono = traza(conos, 'M0 0', 'di-cono'), aro = circulo(mesaAros, 0, 0, 0, i ? 'di-lente di-aro' : 'di-lente di-lente--chica'), g = crea('g', {}, pisos[i]), id = unico('tres'); circulo(crea('clipPath', { id }, g), 0, 0, R0); circulo(g, 0, 0, R0, 'di-lente__fondo'); const caja = crea('g', { 'clip-path': `url(#${id})` }, g), estela = [.16, .32, .55].map(a => traza(caja, 'M0 0', 'di-rastro', { 'stroke-opacity': a })), n = q.clases.map(s => traza(caja, 'M0 0', s)), orilla = circulo(pisos[i], 0, 0, 0, 'di-lente');
      return { cono, aro, g, estela, n, orilla, mundo: null, va: -1, cola: [] };
    });
    const conEstado = (n, s) => { crea('tspan', { class: 'di-chico' }, n).textContent = ` (${s})`; return n; }, F = o.filas, bajo = crea('g', {}, capa); if (!cel) { const id = unico('tres'); recta(crea('clipPath', { id }, bajo), -20, F[3] + 2, o.caja[2] + 40, 70); bajo.setAttribute('clip-path', `url(#${id})`); }
    const T = TRES.map((q, i) => {
      const X = o.C[i][0], pie = (y, s, c) => rotulo(capa, X, y, s, c), v = q.letras;
      if (!cel) return [[pie(F[0], v[0], 'di-nombre')], [pie(F[1], v[1], 'di-dato di-soluto')], [conEstado(pie(F[2], v[2], 'di-dato'), v[3])], [rotulo(bajo, 0, 0, v[4], 'di-estado')]];
      const Y = o.C[i][1], ini = { 'text-anchor': 'start' }, r = (dy, s, c) => rotulo(capa, 232, Y + dy, s, c, ini); return [[r(-58, v[0], 'di-nombre')], [r(-14, v[1], 'di-dato di-soluto')], [conEstado(r(26, `en ${v[2]}`, 'di-dato'), v[3])], [r(78, `disolución ${v[4]}`, 'di-estado')]];
    }), rotulos = cel ? [] : [['Soluto', F[1], 'di-fila di-soluto'], ['Disolvente', F[2], 'di-fila'], ['Disolución', F[4], 'di-fila']].map(([s, y, c]) => rotulo(capa, 0, y, s, c, { 'text-anchor': 'start' })), suma = cel ? null : linea(capa, 0, F[3], o.caja[2], F[3], 'di-raya di-raya--suma');
    const H = e => e.h.map((h, i) => h === null ? tele ? null : SOLAS[i] : h);
    toca.forEach((n, i) => boton(n, svg, TRES[i].dice, e => { if (tele && e.h[i] === null && pantalla.__pasos) pantalla.__pasos.siguiente(); return { h: e.h.map((h, j) => j === i ? e.t - (sinMovimiento.matches ? 99 : 0) : h) }; }));
    // En la tele, cada → abre la que sigue y la última dice la regla: lo avisan las marcas que se revelan en su pantalla
    const marcas = [...svg.parentNode.querySelectorAll('[data-revela]')], alPaso = () => {
      const P = svg.__pieza; if (!P || P.modo() !== 'tele') return; const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, h = [...e.h], van = () => h.filter(v => v !== null).length, meta = Math.min(n, 3), ya = meta - van() > 1 || sinMovimiento.matches ? 99 : 0;
      while (van() < meta) h[h.indexOf(null)] = e.t - ya; while (van() > meta) h[h.indexOf(Math.max(...h.filter(v => v !== null)))] = null; const r = n > 3 ? e.r === null ? e.t - ya : e.r : null;
      if (r !== e.r || h.some((v, i) => v !== e.h[i])) P.va({ h, r });
    };
    if (marcas.length && !svg.__tres) { svg.__tres = new MutationObserver(alPaso); marcas.forEach(q => svg.__tres.observe(q, { attributes: true, attributeFilter: ['class'] })); }
    let antes = null;
    return {
      empieza() { queueMicrotask(alPaso); antes = null; L.forEach((l, i) => { l.cola = []; l.va = -1; if (tele && !l.mundo) l.mundo = TRES[i].nace(); }); },
      pinta(e) {
        const { t } = e, h = H(e), abre = Math.min(...h.map(v => v === null ? 1e9 : v)), seg = antes === null ? 0 : clamp(t - antes, 0, .1); antes = t;
        const m = va(t - abre, .5, 1.9), s = mezcla(GS, 1, m), mx = mezcla(GX, x, m), my = mezcla(GY, piso, m); pon(mesa, { transform: `translate(${r1(mx - x * s)} ${r1(my - piso * s)}) scale(${r2(s)})` }); const col = [0, 0, 0, 0];
        L.forEach((l, i) => {
          const u = h[i] === null ? -1 : t - h[i], si = u >= 0; [l.cono, l.aro, l.g, l.orilla].forEach(n => ver(n, si));
          T[i].forEach((L2, f) => { const a = si ? va(u, [2, 2.6, 3.3, 4.2][f], [2.5, 3.1, 3.8, 4.6][f]) : 0; L2.forEach(n => claro(n, a)); col[f] = Math.max(col[f], a); });
          // el estado del disolvente se marca y el de la disolución sale de la raya; con la regla, los tres se quedan marcados y los resultados vuelven a salir
          const q3 = e.r === null ? -1 : t - e.r, marca = r2(Math.max(si ? va(u, 3.8, 4.2) * (1 - va(u, 6.2, 7)) : 0, q3 < 0 ? 0 : va(q3, .4, .9))), chico = T[i][2][0].lastChild;
          if (marca !== l.marca) { l.marca = marca; const tinta = `color-mix(in srgb, var(--color-text-primary) ${Math.round(100 * marca)}%, var(--color-text-secondary))`; chico.style.cssText = marca ? `fill:${tinta};stroke:${tinta};stroke-width:${marca}px` : ''; }
          if (!cel) { const n = T[i][3][0], b = q3 < 0 ? va(u, 4.4, 5.3) : q3 < .4 ? 1 : va(q3, 1.2, 2.1); lleva(n, o.C[i][0], F[4] - 46 * (1 - b)); if (b < .02) ver(n, false); else if (q3 >= 0 && q3 < .4) claro(n, 1 - va(q3, 0, .35)); }
          if (!si) return; const Q = [mx + LUGAR[i][0] * U * s, my - LUGAR[i][1] * U * s], w = va(u, .5, 1.7), X = mezcla(Q[0], o.C[i][0], w), Y = mezcla(Q[1], o.C[i][1], w), r = mezcla(mezcla(ARO, 22, va(u, .5, .9)), R, va(u, 1.1, 2.2));
          if (!l.mundo) l.mundo = TRES[i].nace(); l.mundo.avanza(seg); l.mundo.pinta(l.n);
          pon(l.aro, { cx: r1(Q[0]), cy: r1(Q[1]), r: r1(ARO * va(u, 0, .4)) }); ver(l.g, u > .5); ver(l.orilla, u > .5); pon(l.g, { transform: `translate(${r1(X)} ${r1(Y)}) scale(${(r / R0).toFixed(3)})` }); pon(l.orilla, { cx: r1(X), cy: r1(Y), r: r1(r) }); claro(l.cono, va(u, .6, .9) * (1 - va(u, 2.3, 3))); pon(l.cono, { d: tangentes([X, Y, r], [...Q, ARO]) });
          // el rastro de un pedacito de soluto, mientras no salga de la lente
          let q = l.va >= 0 ? l.mundo.donde(l.va) : null; const u1 = l.cola[l.cola.length - 1]; if (!q || Math.hypot(...q) > R0 + 16 || (u1 && Math.hypot(q[0] - u1[0], q[1] - u1[1]) > 60)) { l.cola = []; l.va = l.mundo.elige(); q = l.va >= 0 ? l.mundo.donde(l.va) : null; }
          if (q) { l.cola.push([...q, t]); while (l.cola.length > 2 && t - l.cola[0][2] > 6) l.cola.shift(); } l.estela.forEach((n, j) => { const C = l.cola.filter(p => { const v = t - p[2]; return v <= 6 - 2 * j + .06 && v >= 4 - 2 * j - .06; }); pon(n, { d: C.length > 1 ? 'M' + C.map(p => `${r1(p[0])} ${r1(p[1])}`).join('L') : 'M0 0' }); });
        });
        rotulos.forEach((n, i) => claro(n, col[i + 1])); if (suma) claro(suma, col[3]);
      },
      corre: ({ t }, seg) => ({ t: t + seg })
    };
  },
  dice: ({ r }) => ({ frase: `<span class="di-dos">${['¿Cuántas disoluciones hay aquí?', 'El disolvente decide el estado de la disolución.'].map((s, i) => `<span${(r !== null) == i ? '' : ' class="di-falta" aria-hidden="true"'}>${s}</span>`).join('')}</span>` }),   // las dos ocupan el mismo lugar: al cambiar, nada se mueve
  todos: () => [{ r: null }, { r: 0 }]
};

/* ---------- 6 · Diluida, concentrada, saturada y sobresaturada ---------- */
/* Los cuatro vasos tienen la misma agua. Cada punto es la misma cantidad de soluto; en esa agua caben 20 puntos a 20 °C. El que
   se disuelve se despega del montón y se reparte; lo que ya no cabe, se queda en el fondo. La sobresaturada se disuelve en
   caliente y se enfría sin moverla: el máximo baja y los puntos siguen ahí. Con →, o tocando el vaso, le cae un cristalito. */
const CABEN = 20, RP = 4.7, ALTO = 7, TIPOS = [
  { n: 4, filas: [2, 2], cada: .3, dice: ['Diluida', 'poco soluto', ''] },
  { n: 14, filas: [5, 5, 4], cada: .13, dice: ['Concentrada', 'mucho soluto:', 'aún admite más'] },
  { n: 26, filas: [7, 7, 6, 6], cada: .12, dice: ['Saturada', 'el máximo:', 'no admite más'] },
  { n: 28, filas: [7, 7, 7, 7], cada: .08, dice: ['Sobresaturada', 'más del máximo:', 'es inestable'], caliente: true }
], FRIA = [3.9, 5.4], LISTA = 6.2;
function reparto(tipo, w, h, serie) {   // los puntos de un vaso, en su agua: x de -w a w; y de -h a 0
  let z, D, reloj, pegados, semilla = 1e9; const paso = 2 * RP + .7, SITIOS = [[-1, 0], [1, 0], [-2, 0], [2, 0], [0, 1], [-1, 1], [1, 1], [0, 2]].map(([i, j]) => [i * paso, -RP - .5 - j * paso]);
  function reinicia() {
    z = azar(serie); reloj = 0; pegados = 0; D = []; tipo.filas.forEach((n, j) => { for (let i = 0; i < n; i++) D.push({ x: (i - (n - 1) / 2) * paso, y: -RP - .5 - j * paso, vx: 0, vy: 0, libre: false, sitio: null }); });
    [...D].sort((a, b) => a.y - b.y || Math.abs(b.x) - Math.abs(a.x)).forEach((d, i) => { d.sale = i < (tipo.caliente ? 99 : CABEN) ? 1 + tipo.cada * i : 1e9; });
  }
  const DTP = 1 / 60, normal = () => z() + z() + z() - 1.5;
  function cuadro() {
    reloj += DTP; const revuelve = 1 - va(reloj, 3, 5);
    for (const d of D) if (!d.libre && !d.sitio && reloj >= d.sale) { d.libre = true; d.vx = 40 * normal(); d.vy = -70 - 40 * z(); }
    if (tipo.caliente && pegados < SITIOS.length && reloj > semilla + .95 + .17 * pegados) { const [sx, sy] = SITIOS[pegados]; let m = null; for (const d of D) if (d.libre && !d.sitio && (!m || Math.hypot(d.x - sx, d.y - sy) < Math.hypot(m.x - sx, m.y - sy))) m = d; m.sitio = SITIOS[pegados++]; }
    for (const d of D) {
      if (!d.libre) continue;
      if (d.sitio) { const dx = d.sitio[0] - d.x, dy = d.sitio[1] - d.y, l = Math.hypot(dx, dy), v = 105 * DTP; if (l <= v) { [d.x, d.y] = d.sitio; d.libre = false; } else { d.x += dx / l * v; d.y += dy / l * v; } continue; }
      let ax = 150 * normal(), ay = 150 * normal(); const px = (d.x + w) / (2 * w), py = -d.y / h;   // una corriente que da la vuelta, mientras se revuelve
      ax += 2.4 * (62 * revuelve * Math.sin(Math.PI * px) * Math.cos(Math.PI * py) * (w / h) - d.vx); ay += 2.4 * (62 * revuelve * Math.cos(Math.PI * px) * Math.sin(Math.PI * py) - d.vy);
      for (const o of D) { if (o === d) continue; const dx = d.x - o.x, dy = d.y - o.y, l = Math.hypot(dx, dy) || 1, R = o.libre ? 27 : 13; if (l < R) { const F = (o.libre ? 330 : 700) * (1 - l / R) + (l < 2 * RP ? 1500 * (1 - l / (2 * RP)) : 0); ax += F * dx / l; ay += F * dy / l; } }
      const M = 13; for (const [l, sx, sy] of [[d.x + w, 1, 0], [w - d.x, -1, 0], [d.y + h, 0, 1], [-d.y, 0, -1]]) if (l < M) { ax += sx * 620 * (1 - l / M); ay += sy * 620 * (1 - l / M); }
      d.vx += ax * DTP; d.vy += ay * DTP; d.x = clamp(d.x + d.vx * DTP, -w + RP + 1, w - RP - 1); d.y = clamp(d.y + d.vy * DTP, -h + RP + 2, -RP - .5);
    }
  }
  reinicia();
  return { hasta(t, s) { if (t < reloj - .02 || (s !== semilla && reloj > Math.min(s, semilla))) reinicia(); semilla = s; while (reloj < t - .008) { if (t - reloj > 2 && reloj > 14 && (reloj < s - 1 || reloj > s + 7)) reloj = reloj < s ? Math.min(t, s - .5) : t; else cuadro(); } return D; }, disueltos: () => D.reduce((n, d) => n + (d.libre && !d.sitio ? 1 : 0), 0) };
}
const CU = {
  tele: { caja: [0, 0, 880, 400], L: [[107, 200], [326, 200], [545, 200], [764, 200]], U: 18 },
  cel: { caja: [0, 0, 560, 900], L: [[140, 222], [420, 222], [140, 676], [420, 676]], U: 19.5 }
};
CU.lee = CU.tele;
const YA = () => sinMovimiento.matches ? 9 : 0, HORA = [.4, 2.2, 4.6, 7.6], LISTO = [2.6, 3.2, 3.8, FRIA[1] + .1];
const cuatro = con({ t: 0, h: HORA, c: null }, { t: 99, h: [0, 0, 0, 0], c: null }, {
  caja: modo => CU[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = CU[modo], cel = modo === 'cel', U = o.U, H = ALTO * U, W = cel ? 190 : 176, P = TIPOS.map((tipo, i) => {
      const [x, piso] = o.L[i], g = crea('g', {}, capa); recta(g, x - W / 2 - 8, piso - 9.6 * U, W + 16, 9.6 * U + (cel ? 170 : 146), 'q-toca');
      const vapor = tipo.caliente ? [['a', -22, 0], ['b', 24, .4], ['a', 4, .7]].map(([n, dx, f]) => { const v = crea('g', {}, g); img(v, `separa-vapor-${n}`, -22, -70, 44, 70); return [v, dx, f]; }) : [];
      const V = vaso(g, x, piso, U); V.nivel(ALTO * BASE); const junto = traza(V.sobre, 'M0 0', 'di-punto'), suelto = traza(V.sobre, 'M0 0', 'di-punto'), grado = rotulo(g, x, piso - H - .72 * U, '20 °C', 'di-que', { 'text-anchor': 'middle' });
      const yb = piso + (cel ? 28 : 24), alto = cel ? 16 : 14, xb = x - W / 2, id = unico('barra'); recta(crea('clipPath', { id }, g), xb, yb, W, alto, null, { rx: alto / 2 }); recta(g, xb, yb, W, alto, 'di-barra', { rx: alto / 2 }); const llena = recta(crea('g', { 'clip-path': `url(#${id})` }, g), xb, yb, 0, alto, 'di-llena'), marca = crea('g', {}, g); linea(marca, 0, yb - 6, 0, yb + alto + 6, 'di-marca'); rotulo(marca, 0, yb + alto + (cel ? 34 : 30), 'máximo', 'di-que di-max');
      const yn = yb + alto + (cel ? 80 : 77), y1 = yn + (cel ? 36 : 38), y2 = y1 + (cel ? 33 : 35), dice = crea('g', {}, g), antes = crea('g', {}, dice), luego = crea('g', {}, dice); rotulo(dice, x, yn, tipo.dice[0], 'di-nombre'); [[antes, tipo.dice.slice(1)], [luego, ['el sobrante', 'cristaliza']]].forEach(([d, q]) => { rotulo(d, x, y1, q[0], 'di-que'); if (q[1]) rotulo(d, x, y2, q[1], 'di-que'); });
      const R = reparto(tipo, 3.5 * U, H, 31 + i), cristalito = traza(V.sobre, 'M0 0', 'di-punto');
      boton(g, svg, tipo.dice[0], e => tipo.caliente && e.c === null && e.t - e.h[i] > LISTA ? { c: e.t - YA() } : { h: sinMovimiento.matches ? e.h : e.h.map((q, j) => j === i ? e.t : q), ...(tipo.caliente ? { c: null } : {}) });
      return (t, cae1) => {
        const s = cae1 === null ? 1e9 : Math.max(LISTA, cae1), D = R.hasta(Math.max(0, t), s), baja = 1 - va(t, 0, .9), cae = -baja * (H + 3.1 * U), n = R.disueltos(), si = t > .02; ver(junto, si); claro(junto, entre(t, 0, .25)); pon(junto, { d: puntos(D.filter(d => !d.libre).map(d => [x + d.x, piso + d.y + (d.sitio ? 0 : cae)])) }); pon(suelto, { d: puntos(D.filter(d => d.libre).map(d => [x + d.x, piso + d.y])) });
        pon(llena, { width: r1(n / CABEN * 2 / 3 * W) }); claro(grado, 1 - va(t, -.35, -.05) * (1 - va(t, .85, 1.25)));   // el letrero se quita mientras pasa lo que cae
        const calor = tipo.caliente ? 1 - va(t, ...FRIA) : 0, prende = tipo.caliente && t > -1 ? va(t, -1, -.2) : 0; lleva(marca, xb + W * (2 / 3 + .3 * calor * prende), 0); if (tipo.caliente) { const gr = `${Math.round(20 + 40 * calor * prende)} °C`; if (grado.__s !== gr) { grado.__s = gr; grado.textContent = gr; } vapor.forEach(([v, dx, f]) => { const k = (Math.max(0, t + 1) * .32 + f) % 1; claro(v, .85 * calor * prende * Math.sin(Math.PI * k)); lleva(v, x + dx, piso - H - 1.4 * U - 26 * k); }); const c = t - s; ver(cristalito, c > 0); claro(antes, 1 - va(c, 1.2, 1.7)); claro(luego, va(c, 1.7, 2.4)); if (c > 0) pon(cristalito, { d: puntos([[x, Math.min(piso - RP - .5, piso - H - 2.4 * U + 210 * c)]]) }); }
        else ver(luego, false); claro(dice, va(t, LISTO[i], LISTO[i] + .7));
      };
    });
    // En la tele, → suelta el cristalito: lo avisa la marca que se revela en su pantalla
    const marca = svg.parentNode.querySelector('[data-revela]'); if (marca && !svg.__cae) { svg.__cae = new MutationObserver(() => { const P = svg.__pieza, si = marca.classList.contains('es-revelado'); if (!P || si === (P.estado().c !== null)) return; const { t, h } = P.estado(); P.va(si ? { c: Math.max(t, h[3]) - YA() } : { c: null }); }); svg.__cae.observe(marca, { attributes: true, attributeFilter: ['class'] }); }
    return { pinta: ({ t, h, c }) => P.forEach((f, i) => f(t - h[i], c === null ? null : c - h[3])), corre: ({ t }, seg) => ({ t: t + seg }) };
  }
});

/* ---------- 7 · El % m/m, con lo que se pesa ---------- */
const FO = {
  tele: { caja: [0, 0, 1090, 412], x: 346, W: 288, raya: [200, 760, 140], arriba: 128, abajo: 330, dice: 508, pct: [188, 155], por: [769, 155], res: [942, 155], pas: [[832, 318], [932, 318], [1032, 318]], sal: [932, 274], PW: 88, PH: 44 },
  cel: { caja: [0, 0, 560, 754], x: 150, W: 292, raya: [4, 552, 204], arriba: 192, abajo: 414, dice: 312, pct: [4, 48], por: [4, 570], res: [196, 570], pas: [[190, 690], [316, 690], [442, 690]], sal: [66, 700], PW: 108, PH: 58 }
};
FO.lee = FO.tele;
const formula = con({ t: 0, de: 0, n: 1 }, { t: 9, de: 1, n: 1 }, {
  caja: modo => FO[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = FO[modo], cel = modo === 'cel', { x, W } = o, U = W / 17, cifra = 31, A = bascula(capa, x, o.arriba - 77, W, cifra), B = bascula(capa, x, o.abajo - 2, W, cifra), pila = monton(capa, x, o.arriba - 77, U), V = vaso(capa, x, o.abajo - 5, U), ini = { 'text-anchor': 'start' }, d = 34;
    linea(capa, o.raya[0], o.raya[2], o.raya[1], o.raya[2], 'di-raya'); rotulo(capa, ...o.pct, '% m/m =', 'di-formula', { 'text-anchor': cel ? 'start' : 'end' }); rotulo(capa, ...o.por, '× 100 =', 'di-formula', ini); const res = rotulo(capa, ...o.res, '', 'di-formula di-soluto', ini);
    rotulo(capa, o.dice, o.arriba - 72, 'masa', 'di-nombre', ini); rotulo(capa, o.dice, o.arriba - 72 + d, 'del soluto', 'di-nombre', ini); const s1 = rotulo(capa, o.dice, o.arriba - 72 + 2 * d, '', 'di-que di-soluto', ini);
    const y = o.raya[2] + (cel ? 66 : 58); rotulo(capa, o.dice, y, 'masa de la', 'di-nombre', ini); rotulo(capa, o.dice, y + d, 'disolución', 'di-nombre', ini); rotulo(capa, o.dice, y + 2 * d + 4, '180 g de agua', 'di-que', ini); const s2 = rotulo(capa, o.dice, y + 3 * d + 2, '', 'di-que di-soluto', ini);
    rotulo(capa, ...o.sal, 'sal', 'di-que'); const P = [1, 2, 3].map((n, i) => pastilla(capa, svg, ...o.pas[i], o.PW, o.PH, `${20 * n} g`, `${20 * n} gramos de sal`, e => sinMovimiento.matches ? { n, de: n, t: 9 } : { n, de: e.de + (e.n - e.de) * va(e.t, .1, 1.3), t: 0 }));
    const escribe = (t, s) => { if (t.__s !== s) { t.__s = s; t.textContent = s; } };
    return {
      pinta({ t, de, n }) { const g = Math.round(20 * mezcla(de, n, va(t, .1, 1.3))); pila(g / 20); V.nivel(volumen(g)); A(g); B(180 + g); escribe(s1, `${g} g de sal`); escribe(s2, `+ ${g} g de sal`); escribe(res, `${num(100 * g / (180 + g), 1)} %`); P.forEach((f, i) => f(n === i + 1)); },
      corre: ({ t }, seg) => t < 1.5 ? { t: t + seg } : null
    };
  }
});

const PIEZAS = { bascula: enBascula, lente: deCerca, cosa, tres, cuatro, formula };
arranca(PIEZAS);
alImprimir(PIEZAS);
