/* Escena de «La hipérbola»: lejano menos cercano. Dos focos, F₁(−5, 0) y F₂(5, 0), y un punto P que recorre la
   hipérbola x²/9 − y²/16 = 1, primero la rama de la derecha y luego la de la izquierda. En cada parada se miden los dos
   segmentos, de P a cada foco: el lejano menos el cercano siempre da 6 = 2a. Mismo contrato que las de Matemáticas:
   la escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con movimiento reducido,
   dibuja su cuadro final. Usa su propio atributo (data-escena-hip).

   ---------------- Lejano menos cercano ----------------
   Unos ejes con la misma escala en x y en y (K unidades del dibujo por cada 1), de −6.4 a 6.4 en x y de −5.5 a 5.5
   en y. Los focos, F₁(−5, 0) y F₂(5, 0); a = 3, b = 4 y c = 5. Cada rama es P(u) = (±3 cosh u, 4 senh u): así P
   siempre está sobre la hipérbola.
   1. Aparecen los ejes y los focos. En las cuentas: los focos y la diferencia, 2a = 6.
   2. P entra por abajo en la rama de la derecha, con sus dos segmentos, y frena en (3.75, −3): 9.25 y 3.25.
   3. Sube al vértice V(3, 0): 8 y 2. Los dos segmentos van sobre el eje.
   4. Sigue a (4.35, 4.2): 10.25 y 4.25. Luego sale por arriba.
   5. Entra por arriba en la rama de la izquierda y frena en (−3.75, 3): ahora el lejano es F₂: 9.25 y 3.25. Luego
      baja, pasa por V(−3, 0) y sale por abajo.
   6. Aparecen el rectángulo de 2a por 2b (6 por 8), sus diagonales (las asíntotas) y el triángulo de a = 3 y b = 4
      con c = 5 de hipotenusa, la mitad de la diagonal; un arco, como de compás, lleva esa mitad hasta F₂: c es lo que
      hay del centro a cada foco. En las cuentas: c² = 9 + 16 = 25, la ecuación y las asíntotas.
   Ése es el cuadro final, el que se ve con movimiento reducido.
   En cada cuadro, P está sobre la hipérbola y los segmentos van rectos de P a cada foco: su diferencia es 6 siempre.
   Los letreros de sus largos sólo están en las paradas, donde miden lo que dicen; mientras P se mueve, no llevan
   letrero. P avanza a lo largo de la curva a velocidad suave (por el largo del arco): arranca y frena sin saltos, se
   detiene sólo en las paradas y entra y sale por la orilla del dibujo sin detenerse (aparece y se desvanece en
   movimiento): nada se queda quieto a medio camino. Las ramas nunca tocan las asíntotas.
   Los números de los ejes y los nombres de los focos se apartan cuando un segmento pasa sobre ellos.
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), las cuentas van a la derecha de la
   gráfica; en una angosta (el celular), abajo, en dos columnas. El acomodo se elige con el ancho del dibujo y cambia
   si cambia. Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__hip la congela en cualquier instante y
   devuelve dónde quedó cada cosa. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';
const num = n => (n < 0 ? MIN : '') + String(Math.abs(n));

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
// En una cuenta, «F₁» lleva el número abajo y más chico, con la letra del sitio: el ₁ de la fuente no se lee de lejos.
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  String(contenido).split(/([₁₂])/).forEach((q, i, partes) => {
    if (!q) return;
    if (i % 2) make('tspan', { class: 'hip-sub', dy: 3.5 }, t).textContent = q === '₁' ? '1' : '2';
    else if (i) make('tspan', { dy: -3.5 }, t).textContent = q;
    else t.appendChild(document.createTextNode(q));
  });
  return t;
}
// Un texto con subíndice: «F₁», con el 1 abajo y más chico.
function conSub(parent, attrs, letra, sub) {
  const t = make('text', attrs, parent);
  t.appendChild(document.createTextNode(letra));
  const s = make('tspan', { class: 'hip-sub', dy: 3.5 }, t);
  s.textContent = sub;
  return t;
}

/* ---------- La geometría ---------- */
const LOX = -6.4, HIX = 6.4, LOY = -5.5, HIY = 5.5;
const A = 3, B = 4, C = 5, DIF = 2 * A;
const F1 = { x: -C, y: 0 }, F2 = { x: C, y: 0 };
const U = Math.asinh(HIY / B);                   // donde cada rama llega a la orilla de arriba (y abajo, −U)
const punto = (rama, u) => ({ x: (rama === 'd' ? 1 : -1) * A * Math.cosh(u), y: B * Math.sinh(u) });
// Las paradas: con u = ln 2, cosh u = 1.25 y senh u = 0.75; con u = ln 2.5, 1.45 y 1.05.
const PARADAS = [
  { rama: 'd', u: -Math.LN2, x: 3.75, y: -3, nombre: 'P', d1: 9.25, d2: 3.25 },
  { rama: 'd', u: 0, x: 3, y: 0, nombre: 'V', d1: 8, d2: 2 },
  { rama: 'd', u: Math.log(2.5), x: 4.35, y: 4.2, nombre: 'P', d1: 10.25, d2: 4.25 },
  { rama: 'i', u: Math.LN2, x: -3.75, y: 3, nombre: 'P', d1: 3.25, d2: 9.25 }
];
// Lo largo del arco de una rama desde u = −U (las dos ramas miden igual): una tabla para ir y volver.
const PASOS_ARCO = 4000;
const TABLA = (() => {
  const us = [], s = [];
  let acum = 0;
  for (let i = 0; i <= PASOS_ARCO; i++) {
    const u = -U + 2 * U * i / PASOS_ARCO;
    if (i) {
      const m = u - U / PASOS_ARCO;
      acum += Math.hypot(A * Math.sinh(m), B * Math.cosh(m)) * 2 * U / PASOS_ARCO;
    }
    us.push(u); s.push(acum);
  }
  return { us, s };
})();
function arcoDe(u) {
  const i = clamp((u + U) / (2 * U)) * PASOS_ARCO, j = Math.floor(i), f = i - j;
  return j >= PASOS_ARCO ? TABLA.s[PASOS_ARCO] : TABLA.s[j] + (TABLA.s[j + 1] - TABLA.s[j]) * f;
}
function uDeArco(s) {
  let lo = 0, hi = PASOS_ARCO;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TABLA.s[m] < s) lo = m; else hi = m; }
  const f = (s - TABLA.s[lo]) / ((TABLA.s[hi] - TABLA.s[lo]) || 1);
  return TABLA.us[lo] + (TABLA.us[hi] - TABLA.us[lo]) * clamp(f);
}
// Las asíntotas, y = ±(4/3)x, llegan a la orilla de arriba y de abajo en x = ±4.125.
const XAS = HIY * A / B;
const ESQ = 0.4;                                 // el lado de la marca del ángulo recto
const MARCAS_X = [-6, -4, -2, 2, 4, 6], MARCAS_Y = [-2, 2];
// Dónde va cada letrero de largo en cada parada (en unidades: el centro del letrero y hacia dónde se ancla). El
// primero es el del segmento a F₁ y el segundo, el del segmento a F₂; cada uno junto a su segmento, del lado libre.
const LETREROS = [
  [{ x: 0.75, y: -2.7, anchor: 'middle' }, { x: 4.78, y: -1.55, anchor: 'start' }],
  [{ x: -1, y: -0.62, anchor: 'middle' }, { x: 4, y: 0.32, anchor: 'middle' }],
  [{ x: -1, y: 1, anchor: 'middle' }, { x: 4.98, y: 2.1, anchor: 'start' }],
  [{ x: -4.72, y: 1.4, anchor: 'end' }, { x: 2.1, y: 1.5, anchor: 'middle' }]
];
const ACOMODOS = {
  ancha: { W: 640, H: 330, K: 26, O: { x: 16 - LOX * 26, y: 20 + HIY * 26 }, panel: [{ x: 392, y: 30 }, { x: 392, y: 30 }], unaColumna: true },
  estrecha: { W: 360, H: 500, K: 24, O: { x: 20 - LOX * 24, y: 16 + HIY * 24 }, panel: [{ x: 20, y: 310 }, { x: 196, y: 310 }], unaColumna: false }
};
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto

// Comprobaciones al cargar: los números que se escriben son los que miden los dibujos, y todo cabe.
for (const p of PARADAS) {
  const q = punto(p.rama, p.u);
  if (Math.abs(q.x - p.x) > 1e-9 || Math.abs(q.y - p.y) > 1e-9) throw new Error('la hipérbola: una parada no está en su u');
  if (Math.abs(p.x * p.x / (A * A) - p.y * p.y / (B * B) - 1) > 1e-12) throw new Error('la hipérbola: una parada no está sobre ella');
  const d1 = Math.hypot(p.x - F1.x, p.y - F1.y), d2 = Math.hypot(p.x - F2.x, p.y - F2.y);
  if (Math.abs(d1 - p.d1) > 1e-9 || Math.abs(d2 - p.d2) > 1e-9 || Math.abs(Math.abs(p.d1 - p.d2) - DIF) > 1e-9) throw new Error('la hipérbola: las cuentas no dicen lo que mide el dibujo');
}
if (C * C !== A * A + B * B) throw new Error('la hipérbola: c² no es a² + b²');
if (Math.abs(B * Math.sinh(U) - HIY) > 1e-9 || A * Math.cosh(U) > HIX) throw new Error('la hipérbola: las ramas no llegan a la orilla');
for (const [nombre, Ac] of Object.entries(ACOMODOS)) {
  if (Ac.O.x + LOX * Ac.K < 0 || Ac.O.x + HIX * Ac.K + 8 > (Ac.unaColumna ? Ac.panel[0].x - 6 : Ac.W)) throw new Error('la hipérbola: no cabe de ancho (' + nombre + ')');
  if (Ac.O.y - HIY * Ac.K < 0 || Ac.O.y - LOY * Ac.K > (Ac.unaColumna ? Ac.H : Ac.panel[0].y - 20)) throw new Error('la hipérbola: no cabe de alto (' + nombre + ')');
}

/* ---------- La línea de tiempo (segundos) ---------- */
// Cómo avanza P en cada tramo: suave arranca y frena; «entra» llega andando (aparece en la orilla) y frena; «sale»
// arranca desde quieto y se va andando por la orilla.
const AVANCE = {
  suave,
  entra: p => { const q = 1 - clamp(p); return 1 - q * q * (2 - q); },
  sale: p => { const q = clamp(p); return q * q * (2 - q); }
};
const APARECE = 0.6;   // lo que tarda P en aparecer o desvanecerse en la orilla
function lineaDeTiempo() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.ejes = t; t += 1.0;
  L.focos = t; t += 0.9;
  L.datos = t; L.difDato = t + 0.6; t += 1.4;                   // «F₁(−5, 0) · F₂(5, 0)» y «diferencia: 2a = 6»
  const plan = [
    { rama: 'd', de: -U, a: PARADAS[0].u, dura: 2.8, tipo: 'entra', parada: 0 },
    { rama: 'd', de: PARADAS[0].u, a: PARADAS[1].u, dura: 2.6, tipo: 'suave', parada: 1 },
    { rama: 'd', de: PARADAS[1].u, a: PARADAS[2].u, dura: 2.8, tipo: 'suave', parada: 2 },
    { rama: 'd', de: PARADAS[2].u, a: U, dura: 1.8, tipo: 'sale', parada: null },
    { rama: 'i', de: U, a: PARADAS[3].u, dura: 2.4, tipo: 'entra', parada: 3 },
    { rama: 'i', de: PARADAS[3].u, a: -U, dura: 4.4, tipo: 'sale', parada: null }
  ];
  let enParada = false;
  for (const p of plan) {
    const tramo = { ...p, sale: enParada ? t : null };
    if (enParada) t += 0.5;                                      // se van los letreros y las cuentas de la parada
    tramo.inicio = t; t += p.dura;
    L.tramos.push(tramo);
    if (p.parada !== null) {
      L.paradas.push({ i: p.parada, tramo: L.tramos.length - 1, llega: t, letreros: t + 0.2, cuentas: t + 0.5 });
      t += 3.8; enParada = true;
    } else { t += 0.5; enParada = false; }
  }
  L.sinPunto = L.tramos[L.tramos.length - 1].inicio + L.tramos[L.tramos.length - 1].dura;
  t += 0.2;
  L.rect = t; t += 1.2;                                          // el rectángulo de 2a por 2b
  L.asin = { inicio: t, dura: 1.6 }; t += 1.8;                   // sus diagonales, del centro hacia afuera
  L.catA = { inicio: t, dura: 0.8 }; t += 0.8;                   // del centro a V: a
  L.catB = { inicio: t, dura: 0.8 }; t += 0.8;                   // de V a la esquina: b
  L.hipC = { inicio: t, dura: 0.8 }; t += 0.8;                   // del centro a la esquina: c
  L.recto = t; L.letras = t + 0.1; L.cuenta = t + 0.6; t += 1.2;
  L.arco = { inicio: t, dura: 1.8 }; t += 2.2;                   // el compás: la mitad de la diagonal llega a F₂
  L.ecuacion = t; L.asinDato = t + 0.9; t += 3.4;
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const avance = (tiempo, tramo) => suave((tiempo - tramo.inicio) / tramo.dura);

// Dónde está P en el instante t: en qué rama, con qué u y qué tan visible.
function pEn(tiempo) {
  const T = L.tramos;
  if (tiempo < T[0].inicio) return { rama: 'd', u: T[0].de, op: 0, tramo: -1 };
  let j = 0;
  for (let i = 0; i < T.length; i++) if (tiempo >= T[i].inicio) j = i;
  const tr = T[j], p = clamp((tiempo - tr.inicio) / tr.dura);
  const sa = arcoDe(tr.de), sb = arcoDe(tr.a);
  const u = uDeArco(sa + (sb - sa) * AVANCE[tr.tipo](p));
  let op = 1;
  if (tr.tipo === 'entra') op = suave((tiempo - tr.inicio) / APARECE);
  if (tr.tipo === 'sale') op = 1 - suave((tiempo - (tr.inicio + tr.dura - APARECE)) / APARECE);
  return { rama: tr.rama, u, op, tramo: j };
}
// Qué parada se ve y qué tan visibles están sus letreros y sus cuentas.
function paradaEn(tiempo) {
  for (let j = L.paradas.length - 1; j >= 0; j--) {
    const p = L.paradas[j];
    if (tiempo >= p.llega - 1e-9) {
      const sig = L.tramos[p.tramo + 1];
      const sale = sig && sig.sale !== null ? sig.sale : Infinity;
      const quita = 1 - aparece(tiempo, sale, 0.4);
      return { i: p.i, letreros: Math.min(aparece(tiempo, p.letreros, 0.5), quita), cuentas: quita, desdeCuentas: p.cuentas };
    }
  }
  return { i: 0, letreros: 0, cuentas: 0, desdeCuentas: Infinity };
}
// La distancia de un punto a un segmento (en unidades).
function aSegmento(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy;
  const t = l2 ? clamp(((px - ax) * vx + (py - ay) * vy) / l2) : 0;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}
// La distancia de una caja (en unidades) a un segmento: 0 si lo toca.
function cajaASegmento(c, ax, ay, bx, by) {
  for (let s = 0; s <= 24; s++) {
    const x = ax + (bx - ax) * s / 24, y = ay + (by - ay) * s / 24;
    if (x >= c.x0 && x <= c.x1 && y >= c.y0 && y <= c.y1) return 0;
  }
  let d = Infinity;
  for (const [px, py] of [[c.x0, c.y0], [c.x1, c.y0], [c.x0, c.y1], [c.x1, c.y1]]) d = Math.min(d, aSegmento(px, py, ax, ay, bx, by));
  for (const [px, py] of [[ax, ay], [bx, by]]) {
    const dx = Math.max(c.x0 - px, 0, px - c.x1), dy = Math.max(c.y0 - py, 0, py - c.y1);
    d = Math.min(d, Math.hypot(dx, dy));
  }
  return d;
}

function escenaHiperbola(svg) {
  const root = svg.closest('[data-hiperbola]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  let Ac = null, K = 0, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.O.x + K * x, Y = y => Ac.O.y - K * y;
  const linea = (p, q) => `M${r2(X(p.x))} ${r2(Y(p.y))}L${r2(X(q.x))} ${r2(Y(q.y))}`;
  // La caja (en unidades) de un texto anclado en (x, y) con fs px de letra y n caracteres.
  const caja = (x, y, n, fs, anchor) => {
    const w = 0.6 * fs * n / K, h = 0.75 * fs / K;
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { x0, x1: x0 + w, y0: y - 0.22 * fs / K, y1: y + h };
  };
  // Un trozo de rama, de u0 a u1, como camino.
  const rama = (lado, u0, u1) => {
    if (Math.abs(u1 - u0) < 1e-6) return '';
    const pasos = Math.max(2, Math.ceil(Math.abs(u1 - u0) / 0.02));
    let d = '';
    for (let s = 0; s <= pasos; s++) {
      const q = punto(lado, u0 + (u1 - u0) * s / pasos);
      d += (s ? 'L' : 'M') + r2(X(q.x)) + ' ' + r2(Y(q.y));
    }
    return d;
  };

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  /* ---------- Armar los elementos del acomodo ---------- */
  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS[nombre];
    K = Ac.K;
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = { apartables: [] };

    // Los ejes, la cuadrícula y sus números.
    el.ejes = make('g', { opacity: 0 }, capa);
    let rej = '';
    for (let v = Math.ceil(LOX); v <= Math.floor(HIX); v++) if (v) rej += `M${r2(X(v))} ${r2(Y(LOY))}V${r2(Y(HIY))}`;
    for (let v = Math.ceil(LOY); v <= Math.floor(HIY); v++) if (v) rej += `M${r2(X(LOX))} ${r2(Y(v))}H${r2(X(HIX))}`;
    make('path', { class: 'hip-rejilla', d: rej }, el.ejes);
    make('path', { class: 'hip-eje', d: `M${r2(X(LOX))} ${r2(Ac.O.y)}H${r2(X(HIX) + 6)}M${r2(Ac.O.x)} ${r2(Y(LOY))}V${r2(Y(HIY) - 6)}` }, el.ejes);
    const fsM = 11.5;
    for (const v of MARCAS_X) {
      const n = texto(el.ejes, { x: X(v), y: Ac.O.y + 15, class: 'hip-marca', 'text-anchor': 'middle' }, num(v));
      el.apartables.push({ nodo: n, caja: caja(v, -(15 / K), num(v).length, fsM, 'middle') });
    }
    for (const v of MARCAS_Y) {
      const n = texto(el.ejes, { x: Ac.O.x - 6, y: Y(v) + 4, class: 'hip-marca', 'text-anchor': 'end' }, num(v));
      el.apartables.push({ nodo: n, caja: caja(-6 / K, v - 4 / K, num(v).length, fsM, 'end') });
    }
    texto(el.ejes, { x: X(HIX) + 4, y: Ac.O.y - 6, class: 'hip-marca hip-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.ejes, { x: Ac.O.x + 7, y: Y(HIY) + 4, class: 'hip-marca hip-marca--letra' }, 'y');

    // El rectángulo de 2a por 2b y sus diagonales, las asíntotas (al final).
    el.rect = make('path', { class: 'hip-rect', d: `M${r2(X(-A))} ${r2(Y(-B))}H${r2(X(A))}V${r2(Y(B))}H${r2(X(-A))}Z`, opacity: 0 }, capa);
    el.asin1 = make('path', { class: 'hip-asintota' }, capa);
    el.asin2 = make('path', { class: 'hip-asintota' }, capa);
    // Las dos ramas, que P va dejando dibujadas.
    el.trazaD = make('path', { class: 'hip-traza' }, capa);
    el.trazaI = make('path', { class: 'hip-traza' }, capa);
    // El triángulo del final: del centro a V (a), de V a la esquina (b) y del centro a la esquina (c), con su ángulo
    // recto en V; y el arco del compás, de la esquina a F₂.
    el.catA = make('path', { class: 'hip-cateto' }, capa);
    el.catB = make('path', { class: 'hip-cateto' }, capa);
    el.hipC = make('path', { class: 'hip-hipotenusa' }, capa);
    el.recto = make('path', { class: 'hip-angulo', d: `M${r2(X(A - ESQ))} ${r2(Y(0))}L${r2(X(A - ESQ))} ${r2(Y(ESQ))}L${r2(X(A))} ${r2(Y(ESQ))}`, opacity: 0 }, capa);
    el.arco = make('path', { class: 'hip-arco' }, capa);
    // Los dos segmentos: de P a cada foco.
    el.seg1 = make('path', { class: 'hip-tramo' }, capa);
    el.seg2 = make('path', { class: 'hip-tramo' }, capa);
    // Los focos y el punto.
    el.foco1 = make('circle', { class: 'hip-foco', cx: X(F1.x), cy: Y(F1.y), r: 4, opacity: 0 }, capa);
    el.foco2 = make('circle', { class: 'hip-foco', cx: X(F2.x), cy: Y(F2.y), r: 4, opacity: 0 }, capa);
    el.ptP = make('circle', { class: 'hip-punto', r: 4.6, opacity: 0 }, capa);

    // Los nombres de los focos, abajo de cada uno.
    const fsF = 13;
    el.lblF1 = conSub(capa, { x: X(F1.x), y: Y(-0.8), class: 'hip-rotulo-fig', 'text-anchor': 'middle', opacity: 0 }, 'F', '1');
    el.lblF2 = conSub(capa, { x: X(F2.x), y: Y(-0.8), class: 'hip-rotulo-fig', 'text-anchor': 'middle', opacity: 0 }, 'F', '2');
    el.apartables.push({ nodo: el.lblF1, caja: caja(F1.x, -0.8, 2, fsF, 'middle'), foco: true });
    el.apartables.push({ nodo: el.lblF2, caja: caja(F2.x, -0.8, 2, fsF, 'middle'), foco: true });
    // El nombre de P en cada parada, del lado de afuera de la rama (hacia el centro).
    el.lblP = texto(capa, { class: 'hip-rotulo-fig hip-rotulo-fig--acento', 'text-anchor': 'middle', opacity: 0 }, 'P');

    // Los letreros de cada parada: lo que mide cada segmento.
    const fs = 12.5;
    el.letreros = PARADAS.map((p, i) => {
      const g = make('g', { opacity: 0 }, capa);
      LETREROS[i].forEach((lt, j) => texto(g, { x: X(lt.x), y: Y(lt.y) + fs * 0.36, class: 'hip-medida', 'text-anchor': lt.anchor }, String(j ? p.d2 : p.d1)));
      return g;
    });
    // Los del triángulo, al final: a arriba del eje x (abajo están sus números), b dentro del triángulo y c junto a la hipotenusa, por fuera.
    el.lblA = texto(capa, { x: X(A / 2), y: Y(0.42) + fs * 0.36, class: 'hip-medida hip-medida--letra', 'text-anchor': 'middle', opacity: 0 }, `a = ${A}`);
    el.lblB = texto(capa, { x: X(A - 0.2), y: Y(1.15) + fs * 0.36, class: 'hip-medida hip-medida--letra', 'text-anchor': 'end', opacity: 0 }, `b = ${B}`);
    el.lblC = texto(capa, { x: X(1.75), y: Y(3.1) + fs * 0.36, class: 'hip-medida hip-medida--letra', 'text-anchor': 'end', opacity: 0 }, `c = ${C}`);

    // Las cuentas, a un lado (o abajo, en dos columnas): cada renglón anclado a la orilla izquierda.
    const [P1, P2] = Ac.panel, uno = Ac.unaColumna;
    const rotulo = (x, y, s) => texto(capa, { x, y, class: 'hip-rotulo', opacity: 0 }, s);
    const fila = (x, y, s, acento) => texto(capa, { x, y, class: 'hip-fila' + (acento ? ' hip-fila--acento' : ''), opacity: 0 }, s);
    el.rotFocos = rotulo(P1.x, P1.y, 'LOS FOCOS');
    el.focos = uno ? [fila(P1.x, P1.y + 24, `F₁(${num(F1.x)}, 0) · F₂(${F2.x}, 0)`)]
      : [fila(P1.x, P1.y + 24, `F₁(${num(F1.x)}, 0)`), fila(P1.x + 82, P1.y + 24, `F₂(${F2.x}, 0)`)];
    el.difDato = fila(P1.x, P1.y + 48, `diferencia: 2a = ${DIF}`);
    const yP = P1.y + 82;
    el.rotPunto = rotulo(P1.x, yP, 'EL PUNTO');
    el.cuentas = PARADAS.map(p => {
      const g = make('g', { opacity: 0 }, capa);
      const lejos = Math.max(p.d1, p.d2), cerca = Math.min(p.d1, p.d2);
      texto(g, { x: P1.x, y: yP + 24, class: 'hip-fila hip-fila--acento' }, `${p.nombre}(${num(p.x)}, ${num(p.y)})`);
      texto(g, { x: P1.x, y: yP + 48, class: 'hip-fila' }, `a F₁: ${p.d1}`);
      texto(g, { x: P1.x, y: yP + 72, class: 'hip-fila' }, `a F₂: ${p.d2}`);
      texto(g, { x: P1.x, y: yP + 96, class: 'hip-fila' }, `${lejos} − ${cerca} = ${DIF}`);
      return g;
    });
    // El rectángulo: en la ancha, en el lugar de «EL PUNTO» cuando P ya se fue; en la angosta, en la otra columna.
    const xT = uno ? P1.x : P2.x, yT = uno ? yP : P2.y;
    el.rotRect = rotulo(xT, yT, 'EL RECTÁNGULO');
    el.cuenta = fila(xT, yT + 24, `c² = ${A * A} + ${B * B} = ${C * C}`);
    el.ecuacion = fila(xT, yT + 48, `x²/${A * A} − y²/${B * B} = 1`, true);
    el.asinDato = uno ? [fila(xT, yT + 72, `asíntotas: y = ±(${B}/${A})x`)]
      : [fila(xT, yT + 72, 'asíntotas:'), fila(xT, yT + 96, `y = ±(${B}/${A})x`)];
  }

  /* ---------- Dibujar el instante t ---------- */
  function dibuja(tiempo) {
    set(el.ejes, { opacity: aparece(tiempo, L.ejes, 1.0) });
    const opFocos = aparece(tiempo, L.focos, 0.6);
    set(el.foco1, { opacity: opFocos });
    set(el.foco2, { opacity: opFocos });

    // P y las ramas que ya recorrió: la derecha de abajo hacia arriba, la izquierda de arriba hacia abajo.
    const q = pEn(tiempo), P = punto(q.rama, q.u);
    set(el.ptP, { cx: X(P.x), cy: Y(P.y), opacity: q.op });
    const dD = q.tramo < 0 ? '' : q.rama === 'd' ? rama('d', -U, q.u) : rama('d', -U, U);
    const dI = q.rama === 'i' ? rama('i', U, q.u) : '';
    set(el.trazaD, { d: dD || 'M0 0', opacity: dD ? 1 : 0 });
    set(el.trazaI, { d: dI || 'M0 0', opacity: dI ? 1 : 0 });

    // Los segmentos: de P a cada foco, rectos, con P.
    set(el.seg1, { d: linea(P, F1), opacity: q.op });
    set(el.seg2, { d: linea(P, F2), opacity: q.op });

    // El final: el rectángulo, las asíntotas, el triángulo y el arco.
    set(el.rect, { opacity: aparece(tiempo, L.rect, 1.0) });
    const pa = avance(tiempo, L.asin), opA = tiempo < L.asin.inicio ? 0 : 1;
    set(el.asin1, { d: linea({ x: -XAS * pa, y: -HIY * pa }, { x: XAS * pa, y: HIY * pa }), opacity: opA });
    set(el.asin2, { d: linea({ x: -XAS * pa, y: HIY * pa }, { x: XAS * pa, y: -HIY * pa }), opacity: opA });
    const pA = avance(tiempo, L.catA), pB = avance(tiempo, L.catB), pC = avance(tiempo, L.hipC);
    set(el.catA, { d: `M${r2(X(0))} ${r2(Y(0))}H${r2(X(A * pA))}`, opacity: tiempo < L.catA.inicio ? 0 : 1 });
    set(el.catB, { d: `M${r2(X(A))} ${r2(Y(0))}V${r2(Y(B * pB))}`, opacity: tiempo < L.catB.inicio ? 0 : 1 });
    set(el.hipC, { d: linea({ x: 0, y: 0 }, { x: A * pC, y: B * pC }), opacity: tiempo < L.hipC.inicio ? 0 : 1 });
    set(el.recto, { opacity: aparece(tiempo, L.recto, 0.4) });
    const pArc = avance(tiempo, L.arco), th0 = Math.atan2(B, A);
    let arco = '';
    if (pArc > 1e-6) {
      const pasos = Math.max(2, Math.ceil(40 * pArc));
      for (let s = 0; s <= pasos; s++) {
        const th = th0 * (1 - pArc * s / pasos);
        arco += (s ? 'L' : 'M') + r2(X(C * Math.cos(th))) + ' ' + r2(Y(C * Math.sin(th)));
      }
    }
    set(el.arco, { d: arco || 'M0 0', opacity: arco ? 1 : 0 });

    // Lo que se aparta: los números de los ejes y los nombres de los focos, cuando un segmento pasa cerca.
    const segs = [];
    if (q.op > 0.02) segs.push([P.x, P.y, F1.x, F1.y], [P.x, P.y, F2.x, F2.y]);
    if (opA) segs.push([-XAS * pa, -HIY * pa, XAS * pa, HIY * pa], [-XAS * pa, HIY * pa, XAS * pa, -HIY * pa]);
    if (tiempo >= L.catA.inicio) segs.push([0, 0, A * pA, 0]);
    if (tiempo >= L.catB.inicio) segs.push([A, 0, A, B * pB]);
    if (tiempo >= L.rect) segs.push([-A, -B, A, -B], [A, -B, A, B], [A, B, -A, B], [-A, B, -A, -B]);
    const opNombresF = aparece(tiempo, L.focos + 0.2, 0.6);
    for (const ap of el.apartables) {
      let d = Infinity;
      for (const s of segs) d = Math.min(d, cajaASegmento(ap.caja, ...s));
      const lejos = suave((d - 0.12) / 0.16);
      set(ap.nodo, { opacity: ap.foco ? Math.min(opNombresF, lejos) : lejos });
    }

    // Los letreros de la parada y sus cuentas.
    const pd = paradaEn(tiempo);
    el.letreros.forEach((g, i) => set(g, { opacity: i === pd.i ? pd.letreros : 0 }));
    set(el.lblA, { opacity: aparece(tiempo, L.catA.inicio + L.catA.dura - 0.2) });
    set(el.lblB, { opacity: aparece(tiempo, L.catB.inicio + L.catB.dura - 0.2) });
    set(el.lblC, { opacity: aparece(tiempo, L.letras, 0.5) });
    // El nombre de P: sólo en las paradas, del lado de afuera de la rama (contra su normal, que apunta al foco). En el
    // vértice, la normal va sobre el eje: ahí el nombre va arriba del eje, del lado del centro.
    const g = { x: P.x / (A * A), y: -P.y / (B * B) }, gl = Math.hypot(g.x, g.y);
    const fuera = { x: P.x - 0.62 * g.x / gl, y: P.y - 0.62 * g.y / gl };
    const opNombre = Math.min(q.op, pd.letreros);
    el.lblP.textContent = PARADAS[pd.i].nombre;
    if (Math.abs(P.y) < 0.3) set(el.lblP, { x: X(P.x - Math.sign(P.x) * 0.3), y: Y(0.42), 'text-anchor': P.x > 0 ? 'end' : 'start', opacity: opNombre });
    else set(el.lblP, { x: X(fuera.x) - 3 * g.x / gl, y: Y(fuera.y) + 4.5, 'text-anchor': 'middle', opacity: opNombre });

    const op = (nodo, desde) => set(nodo, { opacity: aparece(tiempo, desde) });
    op(el.rotFocos, L.datos);
    el.focos.forEach(f => op(f, L.datos));
    op(el.difDato, L.difDato);
    // «EL PUNTO» se va cuando P sale por la orilla de abajo.
    set(el.rotPunto, { opacity: Math.min(aparece(tiempo, L.paradas[0].cuentas), 1 - aparece(tiempo, L.sinPunto - 0.6, 0.5)) });
    el.cuentas.forEach((gr, i) => {
      set(gr, { opacity: i === pd.i ? pd.cuentas : 0 });
      [...gr.children].forEach((nodo, j) => set(nodo, { opacity: aparece(tiempo, pd.desdeCuentas + 0.3 * j, 0.45) }));
    });
    op(el.rotRect, L.rect);
    op(el.cuenta, L.cuenta);
    op(el.ecuacion, L.ecuacion);
    el.asinDato.forEach(f => op(f, L.asinDato));

    foto = {
      t: tiempo, acomodo: nombreAcomodo, O: Ac.O, K, rama: q.rama, u: q.u, parada: pd.i, tramo: q.tramo,
      P: { x: +el.ptP.getAttribute('cx'), y: +el.ptP.getAttribute('cy'), op: +el.ptP.getAttribute('opacity') },
      F1: { x: +el.foco1.getAttribute('cx'), y: +el.foco1.getAttribute('cy') },
      F2: { x: +el.foco2.getAttribute('cx'), y: +el.foco2.getAttribute('cy') },
      trazaD: el.trazaD.getAttribute('d'), trazaI: el.trazaI.getAttribute('d'),
      seg1: el.seg1.getAttribute('d'), seg2: el.seg2.getAttribute('d'), segOp: q.op,
      asin1: el.asin1.getAttribute('d'), asin2: el.asin2.getAttribute('d'), asinOp: opA,
      rect: el.rect.getAttribute('d'), rectOp: +el.rect.getAttribute('opacity'),
      catA: el.catA.getAttribute('d'), catB: el.catB.getAttribute('d'), hipC: el.hipC.getAttribute('d'),
      catAOp: +el.catA.getAttribute('opacity'), catBOp: +el.catB.getAttribute('opacity'), hipCOp: +el.hipC.getAttribute('opacity'),
      recto: el.recto.getAttribute('d'), rectoOp: +el.recto.getAttribute('opacity'),
      arco: el.arco.getAttribute('d'), arcoOp: +el.arco.getAttribute('opacity')
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? L.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  // Si el dibujo cambia de ancho (la tele, girar el celular), se vuelve a armar con el acomodo que toca.
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  // Para las pruebas: la línea de tiempo y dónde queda todo en un instante.
  svg.__hip = {
    L, ACOMODOS, A, B, C, DIF, F1, F2, U, XAS, PARADAS, LETREROS, ESQ, LOX, HIX, LOY, HIY,
    punto, arcoDe,
    acomodo: () => nombreAcomodo,
    t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };

  return {
    update(dt) { if (!congelada && t < L.fin) { t = Math.min(L.fin, t + dt); dibuja(t); } },
    still() { t = L.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { hiperbola: escenaHiperbola };
const scenes = [...document.querySelectorAll('[data-escena-hip]')]
  .filter(svg => factories[svg.dataset.escenaHip])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaHip](svg) }));
let frame = 0, previous = 0;

function stop() { cancelAnimationFrame(frame); frame = 0; previous = 0; }
function tick(timestamp) {
  frame = 0;
  if (document.hidden || reducedMotion.matches) return;
  const dt = previous ? Math.min((timestamp - previous) / 1000, 1 / 20) : 0;
  previous = timestamp;
  if (dt > 0) for (const scene of scenes) if (scene.visible) scene.update(dt);
  schedule();
}
function schedule() {
  if (frame || document.hidden || reducedMotion.matches) return;
  if (!scenes.some(scene => scene.visible)) { previous = 0; return; }
  frame = requestAnimationFrame(tick);
}
function applyPreference() {
  stop();
  for (const scene of scenes) {
    scene.svg.toggleAttribute('data-quieta', reducedMotion.matches);
    if (reducedMotion.matches) scene.still();
    else scene.update(0);
  }
  schedule();
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.find(candidate => candidate.svg === entry.target);
      if (scene) scene.visible = entry.isIntersecting;
    }
    if (!scenes.some(scene => scene.visible)) stop();
    schedule();
  }, { threshold: .1 });
  scenes.forEach(scene => observer.observe(scene.svg));
} else {
  scenes.forEach(scene => { scene.visible = true; });
}
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreference);
else reducedMotion.addListener(applyPreference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else schedule(); });
window.addEventListener('pagehide', stop);
window.addEventListener('pageshow', schedule);
applyPreference();
