/* Escena de «La elipse»: el método del jardinero. Dos clavos en los focos, un hilo de largo 2a = 10 amarrado a
   ellos y un lápiz P que lo mantiene tenso: P recorre la elipse x²/25 + y²/16 = 1 y los dos tramos del hilo, de P a
   cada foco, siempre suman 10. Mismo contrato que las de Matemáticas: la escena es { update(dt), still() }; el reloj
   compartido sólo la avanza cuando se ve y, con movimiento reducido, dibuja su cuadro final. Usa su propio atributo
   (data-escena-eli).

   ---------------- Dos clavos y un hilo ----------------
   Unos ejes con la misma escala en x y en y (K unidades del dibujo por cada 1), de −6.4 a 6.4 en x y de −5 a 5 en
   y. Los focos, F₁(−3, 0) y F₂(3, 0); el hilo mide 2a = 10; a = 5, b = 4 y c = 3.
   1. Aparecen los ejes y los dos clavos, F₁ y F₂. En las cuentas: los focos y el hilo.
   2. P aparece arriba, en B(0, 4), el extremo del eje menor, y el hilo se tiende de P a cada clavo: 5 y 5.
   3. P baja por la derecha, con el hilo tenso, hasta (3, 3.2), justo arriba de F₂: 6.8 y 3.2.
   4. Sigue hasta el vértice V(5, 0): 8 y 2. El hilo va de F₁ a V por el eje y regresa a F₂: 8 + 2 es el eje mayor.
   5. Da la vuelta por abajo y sube por la izquierda hasta (−4, 2.4): 2.6 y 7.4.
   6. Cierra la elipse en B(0, 4), y aparece el triángulo de b, c y a: de B a F₂ el hilo mide a = 5; del centro a B,
      b = 4; del centro a F₂, c = 3. c² = 25 − 16 = 9, y la ecuación: x²/25 + y²/16 = 1.
   Ése es el cuadro final, el que se ve con movimiento reducido.
   En cada cuadro, P está sobre la elipse y el hilo va recto de P a cada clavo: los dos tramos suman 10 siempre. Los
   letreros de sus largos sólo están en las paradas, donde miden lo que dicen; mientras P se mueve, no llevan
   letrero. P avanza a lo largo de la curva a velocidad suave (por el largo del arco), arranca y frena sin saltos y se
   detiene sólo en las paradas: nada se queda quieto a medio camino.
   Los números de los ejes y los nombres de los focos se apartan cuando el hilo pasa sobre ellos.
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), las cuentas van a la derecha de la
   gráfica; en una angosta (el celular), abajo, en dos columnas. El acomodo se elige con el ancho del dibujo y cambia
   si cambia. Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__eli la congela en cualquier instante y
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
    if (i % 2) make('tspan', { class: 'eli-sub', dy: 3.5 }, t).textContent = q === '₁' ? '1' : '2';
    else if (i) make('tspan', { dy: -3.5 }, t).textContent = q;
    else t.appendChild(document.createTextNode(q));
  });
  return t;
}
// Un texto con subíndice: «F₁», con el 1 abajo y más chico.
function conSub(parent, attrs, letra, sub) {
  const t = make('text', attrs, parent);
  t.appendChild(document.createTextNode(letra));
  const s = make('tspan', { class: 'eli-sub', dy: 3.5 }, t);
  s.textContent = sub;
  return t;
}

/* ---------- La geometría ---------- */
const LOX = -6.4, HIX = 6.4, LOY = -5, HIY = 5;
const A = 5, B = 4, C = 3, HILO = 2 * A;
const F1 = { x: -C, y: 0 }, F2 = { x: C, y: 0 };
const punto = th => ({ x: A * Math.cos(th), y: B * Math.sin(th) });
// Las paradas, por su ángulo (P = (5 cos θ, 4 sen θ)); P va en el sentido del reloj, así que θ baja: B(0, 4) en 90°,
// (3, 3.2) en 53.13°, V(5, 0) en 0°, (−4, 2.4) en −216.87° y otra vez B(0, 4) en −270°.
const TH = [Math.PI / 2, Math.atan2(0.8, 0.6), 0, -Math.PI - Math.atan2(0.6, 0.8), -1.5 * Math.PI];
const PARADAS = [
  { x: 0, y: 4, nombre: 'B', d1: 5, d2: 5 },
  { x: 3, y: 3.2, nombre: 'P', d1: 6.8, d2: 3.2 },
  { x: 5, y: 0, nombre: 'V', d1: 8, d2: 2 },
  { x: -4, y: 2.4, nombre: 'P', d1: 2.6, d2: 7.4 },
  { x: 0, y: 4, nombre: 'B', d1: 5, d2: 5 }
];
// Lo largo del arco desde θ = π/2 hacia abajo (en el sentido del reloj): una tabla para ir y volver.
const PASOS_ARCO = 4000;
const TABLA = (() => {
  const t0 = TH[0], t1 = TH[4], th = [], s = [];
  let acum = 0;
  for (let i = 0; i <= PASOS_ARCO; i++) {
    const a = t0 + (t1 - t0) * i / PASOS_ARCO;
    if (i) {
      const m = a - (t1 - t0) / PASOS_ARCO / 2;
      acum += Math.hypot(A * Math.sin(m), B * Math.cos(m)) * Math.abs(t1 - t0) / PASOS_ARCO;
    }
    th.push(a); s.push(acum);
  }
  return { th, s };
})();
function arcoDe(th) {
  const i = clamp((th - TH[0]) / (TH[4] - TH[0]), 0, 1) * PASOS_ARCO, j = Math.floor(i), f = i - j;
  return j >= PASOS_ARCO ? TABLA.s[PASOS_ARCO] : TABLA.s[j] + (TABLA.s[j + 1] - TABLA.s[j]) * f;
}
function thDeArco(s) {
  let lo = 0, hi = PASOS_ARCO;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TABLA.s[m] < s) lo = m; else hi = m; }
  const f = (s - TABLA.s[lo]) / ((TABLA.s[hi] - TABLA.s[lo]) || 1);
  return TABLA.th[lo] + (TABLA.th[hi] - TABLA.th[lo]) * clamp(f);
}
const ESQ = 0.4;                                 // el lado de la marca del ángulo recto
const MARCAS_X = [-6, -4, 4, 6], MARCAS_Y = [-2, 2];
// Dónde va cada letrero de largo en cada parada (en unidades, el punto de anclaje y hacia dónde se ancla).
const LETREROS = [
  [{ x: -1.9, y: 2.25, anchor: 'end' }, { x: 1.9, y: 2.25, anchor: 'start' }],
  [{ x: 0.3, y: 1.05, anchor: 'start' }, { x: 3.25, y: 1.45, anchor: 'start' }],
  [{ x: 1, y: -0.62, anchor: 'middle' }, { x: 4, y: 0.32, anchor: 'middle' }],
  [{ x: -3.55, y: 0.55, anchor: 'end' }, { x: -0.66, y: 0.5, anchor: 'middle' }],
  [{ x: -1.9, y: 2.25, anchor: 'end' }, { x: 1.9, y: 2.25, anchor: 'start' }]
];
// En cada parada, el primer letrero es el del tramo a F₁ y el segundo, el del tramo a F₂.
const ACOMODOS = {
  ancha: { W: 640, H: 330, K: 26, O: { x: 16 - LOX * 26, y: 20 + HIY * 26 }, panel: [{ x: 392, y: 30 }, { x: 392, y: 30 }], unaColumna: true },
  estrecha: { W: 360, H: 490, K: 25, O: { x: 20 - LOX * 25, y: 16 + HIY * 25 }, panel: [{ x: 20, y: 300 }, { x: 196, y: 300 }], unaColumna: false }
};
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto

// Comprobaciones al cargar: los números que se escriben son los que miden los dibujos, y todo cabe.
for (const [i, p] of PARADAS.entries()) {
  const q = punto(TH[i]);
  if (Math.abs(q.x - p.x) > 1e-9 || Math.abs(q.y - p.y) > 1e-9) throw new Error('la elipse: una parada no está en su ángulo');
  if (Math.abs(p.x * p.x / (A * A) + p.y * p.y / (B * B) - 1) > 1e-12) throw new Error('la elipse: una parada no está sobre ella');
  const d1 = Math.hypot(p.x - F1.x, p.y - F1.y), d2 = Math.hypot(p.x - F2.x, p.y - F2.y);
  if (Math.abs(d1 - p.d1) > 1e-9 || Math.abs(d2 - p.d2) > 1e-9 || Math.abs(p.d1 + p.d2 - HILO) > 1e-9) throw new Error('la elipse: las cuentas no dicen lo que mide el dibujo');
}
if (C * C !== A * A - B * B) throw new Error('la elipse: c² no es a² − b²');
for (const [nombre, Ac] of Object.entries(ACOMODOS)) {
  if (Ac.O.x + LOX * Ac.K < 0 || Ac.O.x + HIX * Ac.K + 8 > (Ac.unaColumna ? Ac.panel[0].x - 6 : Ac.W)) throw new Error('la elipse: no cabe de ancho (' + nombre + ')');
  if (Ac.O.y - HIY * Ac.K < 0 || Ac.O.y - LOY * Ac.K > (Ac.unaColumna ? Ac.H : Ac.panel[0].y - 20)) throw new Error('la elipse: no cabe de alto (' + nombre + ')');
}

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.ejes = t; t += 1.0;
  L.clavos = t; t += 0.9;
  L.datos = t; L.hiloDato = t + 0.6; t += 1.4;               // «F₁(−3, 0) · F₂(3, 0)» y «hilo: 2a = 10» en las cuentas
  L.P = t; t += 0.6;
  L.hilo = { inicio: t, dura: 1.2 }; t += 1.2;               // el hilo se tiende de P a los dos clavos
  L.paradas.push({ llega: t, letreros: t + 0.1, cuentas: t + 0.5 }); t += 3.8;
  const duras = [2.8, 3.0, 7.6, 3.0];
  for (let i = 0; i < 4; i++) {
    const sale = t; t += 0.5;                                 // se van los letreros y las cuentas de la parada
    L.tramos.push({ sale, inicio: t, dura: duras[i], de: TH[i], a: TH[i + 1] }); t += duras[i];
    L.paradas.push({ llega: t, letreros: t + 0.2, cuentas: t + 0.5 });
    t += i < 3 ? 3.6 : 2.6;
  }
  L.b = { inicio: t, dura: 1.0 }; t += 1.0;                   // del centro a B: b
  L.c = { inicio: t, dura: 1.0 }; t += 1.0;                   // del centro a F₂: c
  L.recto = t; L.letrasABC = t + 0.2; t += 0.8;
  L.triangulo = t; L.cuenta = t + 0.6; L.ecuacion = t + 1.6; t += 3.4;
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const avance = (tiempo, tramo) => suave((tiempo - tramo.inicio) / tramo.dura);

// El ángulo de P en el instante t: quieto en cada parada; en cada tramo, a lo largo del arco, arranca y frena suave.
function thEn(tiempo) {
  let th = TH[0];
  for (const tr of L.tramos) {
    if (tiempo >= tr.inicio) {
      const sa = arcoDe(tr.de), sb = arcoDe(tr.a);
      th = thDeArco(sa + (sb - sa) * avance(tiempo, tr));
    }
  }
  return th;
}
// Qué parada se ve y qué tan visibles están sus letreros y sus cuentas.
function paradaEn(tiempo) {
  for (let j = L.paradas.length - 1; j >= 0; j--) {
    const p = L.paradas[j];
    if (tiempo >= p.llega - 1e-9) {
      const sale = j < L.tramos.length ? L.tramos[j].sale : Infinity;
      const quita = 1 - aparece(tiempo, sale, 0.4);
      return { i: j, letreros: Math.min(aparece(tiempo, p.letreros, 0.5), quita), cuentas: quita, desdeCuentas: p.cuentas };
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
  // ¿Lo cruza? Se prueba con puntos del segmento dentro de la caja.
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

function escenaElipse(svg) {
  const root = svg.closest('[data-elipse]');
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
    make('path', { class: 'eli-rejilla', d: rej }, el.ejes);
    make('path', { class: 'eli-eje', d: `M${r2(X(LOX))} ${r2(Ac.O.y)}H${r2(X(HIX) + 6)}M${r2(Ac.O.x)} ${r2(Y(LOY))}V${r2(Y(HIY) - 6)}` }, el.ejes);
    const fsM = 11.5;
    for (const v of MARCAS_X) {
      const n = texto(el.ejes, { x: X(v), y: Ac.O.y + 15, class: 'eli-marca', 'text-anchor': 'middle' }, num(v));
      el.apartables.push({ nodo: n, caja: caja(v, -(15 / K), num(v).length, fsM, 'middle') });
    }
    for (const v of MARCAS_Y) {
      const n = texto(el.ejes, { x: Ac.O.x - 6, y: Y(v) + 4, class: 'eli-marca', 'text-anchor': 'end' }, num(v));
      el.apartables.push({ nodo: n, caja: caja(-6 / K, v - 4 / K, num(v).length, fsM, 'end') });
    }
    texto(el.ejes, { x: X(HIX) + 4, y: Ac.O.y - 6, class: 'eli-marca eli-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.ejes, { x: Ac.O.x + 7, y: Y(HIY) + 4, class: 'eli-marca eli-marca--letra' }, 'y');

    // La elipse, que P va dejando dibujada.
    el.traza = make('path', { class: 'eli-traza' }, capa);
    // El triángulo del final: del centro a B (b) y del centro a F₂ (c), con su ángulo recto.
    el.catB = make('path', { class: 'eli-cateto' }, capa);
    el.catC = make('path', { class: 'eli-cateto' }, capa);
    el.recto = make('path', { class: 'eli-angulo', d: `M${r2(X(ESQ))} ${r2(Y(0))}L${r2(X(ESQ))} ${r2(Y(ESQ))}L${r2(X(0))} ${r2(Y(ESQ))}`, opacity: 0 }, capa);
    // El hilo: de P a cada clavo.
    el.hilo1 = make('path', { class: 'eli-hilo' }, capa);
    el.hilo2 = make('path', { class: 'eli-hilo' }, capa);
    // Los clavos (los focos) y el lápiz.
    el.clavo1 = make('circle', { class: 'eli-clavo', cx: X(F1.x), cy: Y(F1.y), r: 4, opacity: 0 }, capa);
    el.clavo2 = make('circle', { class: 'eli-clavo', cx: X(F2.x), cy: Y(F2.y), r: 4, opacity: 0 }, capa);
    el.ptP = make('circle', { class: 'eli-punto', r: 4.6, opacity: 0 }, capa);

    // Los nombres de los focos, abajo de cada clavo.
    const fsF = 13;
    el.lblF1 = conSub(capa, { x: X(F1.x), y: Y(-0.8), class: 'eli-rotulo-fig', 'text-anchor': 'middle', opacity: 0 }, 'F', '1');
    el.lblF2 = conSub(capa, { x: X(F2.x), y: Y(-0.8), class: 'eli-rotulo-fig', 'text-anchor': 'middle', opacity: 0 }, 'F', '2');
    el.apartables.push({ nodo: el.lblF1, caja: caja(F1.x, -0.8, 2, fsF, 'middle'), foco: true });
    el.apartables.push({ nodo: el.lblF2, caja: caja(F2.x, -0.8, 2, fsF, 'middle'), foco: true });
    // El nombre de P en cada parada, por fuera de la elipse.
    el.lblP = texto(capa, { class: 'eli-rotulo-fig eli-rotulo-fig--acento', 'text-anchor': 'middle', opacity: 0 }, 'P');

    // Los letreros de cada parada: lo que mide cada tramo del hilo.
    const fs = 12.5;
    el.letreros = PARADAS.map((p, i) => {
      const g = make('g', { opacity: 0 }, capa);
      LETREROS[i].forEach((lt, j) => texto(g, { x: X(lt.x), y: Y(lt.y) + fs * 0.36, class: 'eli-medida', 'text-anchor': lt.anchor }, String(j ? p.d2 : p.d1)));
      return g;
    });
    // Los del triángulo, al final: a sobre el hilo de B a F₂, b junto al eje y, c abajo del eje x.
    el.lblA = texto(capa, { x: X(1.9), y: Y(2.25) + fs * 0.36, class: 'eli-medida eli-medida--letra', 'text-anchor': 'start', opacity: 0 }, `a = ${A}`);
    el.lblB = texto(capa, { x: X(0.2), y: Y(1.4) + fs * 0.36, class: 'eli-medida eli-medida--letra', 'text-anchor': 'start', opacity: 0 }, `b = ${B}`);
    el.lblC = texto(capa, { x: X(1.5), y: Y(-0.62) + fs * 0.36, class: 'eli-medida eli-medida--letra', 'text-anchor': 'middle', opacity: 0 }, `c = ${C}`);

    // Las cuentas, a un lado (o abajo, en dos columnas): cada renglón anclado a la orilla izquierda.
    const [P1, P2] = Ac.panel, uno = Ac.unaColumna;
    const rotulo = (x, y, s) => texto(capa, { x, y, class: 'eli-rotulo', opacity: 0 }, s);
    const fila = (x, y, s, acento) => texto(capa, { x, y, class: 'eli-fila' + (acento ? ' eli-fila--acento' : ''), opacity: 0 }, s);
    el.rotFocos = rotulo(P1.x, P1.y, 'LOS FOCOS');
    el.focos = uno ? [fila(P1.x, P1.y + 24, `F₁(${num(F1.x)}, 0) · F₂(${F2.x}, 0)`)]
      : [fila(P1.x, P1.y + 24, `F₁(${num(F1.x)}, 0)`), fila(P1.x + 82, P1.y + 24, `F₂(${F2.x}, 0)`)];
    el.hiloDato = fila(P1.x, P1.y + 48, `hilo: 2a = ${HILO}`);
    const yP = P1.y + 82;
    el.rotPunto = rotulo(P1.x, yP, 'EL PUNTO');
    el.cuentas = PARADAS.map(p => {
      const g = make('g', { opacity: 0 }, capa);
      const coord = `${p.nombre}(${num(p.x)}, ${num(p.y)})`;
      texto(g, { x: P1.x, y: yP + 24, class: 'eli-fila eli-fila--acento' }, coord);
      texto(g, { x: P1.x, y: yP + 48, class: 'eli-fila' }, `a F₁: ${p.d1}`);
      texto(g, { x: P1.x, y: yP + 72, class: 'eli-fila' }, `a F₂: ${p.d2}`);
      texto(g, { x: P1.x, y: yP + 96, class: 'eli-fila' }, `${p.d1} + ${p.d2} = ${HILO}`);
      return g;
    });
    const xT = uno ? P1.x : P2.x, yT = uno ? P1.y + 216 : P2.y;
    el.rotTri = rotulo(xT, yT, 'EL TRIÁNGULO');
    el.tri = fila(xT, yT + 24, `a = ${A} · b = ${B}`);
    el.cuenta = fila(xT, yT + 48, `c² = ${A * A} − ${B * B} = ${C * C}`);
    el.ecuacion = fila(xT, yT + 72, `x²/${A * A} + y²/${B * B} = 1`, true);
  }

  /* ---------- Dibujar el instante t ---------- */
  function dibuja(tiempo) {
    set(el.ejes, { opacity: aparece(tiempo, L.ejes, 1.0) });
    const opClavos = aparece(tiempo, L.clavos, 0.6);
    set(el.clavo1, { opacity: opClavos });
    set(el.clavo2, { opacity: opClavos });

    // P y la parte de la elipse que ya recorrió (de B hasta P, en el sentido del reloj).
    const th = thEn(tiempo), P = punto(th);
    const opP = aparece(tiempo, L.P);
    set(el.ptP, { cx: X(P.x), cy: Y(P.y), opacity: opP });
    let traza = '';
    if (TH[0] - th > 1e-6) {
      const pasos = Math.max(2, Math.ceil((TH[0] - th) / 0.02));
      for (let s = 0; s <= pasos; s++) {
        const q = punto(TH[0] + (th - TH[0]) * s / pasos);
        traza += (s ? 'L' : 'M') + r2(X(q.x)) + ' ' + r2(Y(q.y));
      }
    }
    set(el.traza, { d: traza || 'M0 0', opacity: traza ? 1 : 0 });

    // El hilo: al principio se tiende de P hacia los clavos; después sigue a P, recto y tenso.
    const pH = avance(tiempo, L.hilo);
    const fin1 = { x: P.x + (F1.x - P.x) * pH, y: P.y + (F1.y - P.y) * pH };
    const fin2 = { x: P.x + (F2.x - P.x) * pH, y: P.y + (F2.y - P.y) * pH };
    const opHilo = tiempo < L.hilo.inicio ? 0 : 1;
    set(el.hilo1, { d: linea(P, fin1), opacity: opHilo });
    set(el.hilo2, { d: linea(P, fin2), opacity: opHilo });

    // El triángulo del final.
    const pb = avance(tiempo, L.b), pc = avance(tiempo, L.c);
    set(el.catB, { d: `M${r2(X(0))} ${r2(Y(0))}V${r2(Y(B * pb))}`, opacity: tiempo < L.b.inicio ? 0 : 1 });
    set(el.catC, { d: `M${r2(X(0))} ${r2(Y(0))}H${r2(X(C * pc))}`, opacity: tiempo < L.c.inicio ? 0 : 1 });
    set(el.recto, { opacity: aparece(tiempo, L.recto, 0.4) });

    // Lo que se aparta: los números de los ejes y los nombres de los focos, cuando el hilo (o un cateto) pasa cerca.
    const segs = [];
    if (opHilo) segs.push([P.x, P.y, fin1.x, fin1.y], [P.x, P.y, fin2.x, fin2.y]);
    if (tiempo >= L.b.inicio) segs.push([0, 0, 0, B * pb]);
    if (tiempo >= L.c.inicio) segs.push([0, 0, C * pc, 0]);
    const opFocos = aparece(tiempo, L.clavos + 0.2, 0.6);
    for (const ap of el.apartables) {
      let d = Infinity;
      for (const s of segs) d = Math.min(d, cajaASegmento(ap.caja, ...s));
      const lejos = suave((d - 0.12) / 0.16);
      set(ap.nodo, { opacity: ap.foco ? Math.min(opFocos, lejos) : lejos });
    }

    // Los letreros de la parada y sus cuentas.
    const pa = paradaEn(tiempo);
    const ultima = L.paradas.length - 1;
    el.letreros.forEach((g, i) => set(g, { opacity: i === pa.i ? pa.letreros : 0 }));
    // Al final, el letrero del tramo a F₂ se vuelve «a = 5».
    // Primero se va el «5» y luego llega «a = 5», en el mismo lugar: nunca se ven los dos a la vez.
    if (pa.i === ultima) set(el.letreros[ultima].children[1], { opacity: Math.min(pa.letreros, 1 - aparece(tiempo, L.letrasABC, 0.4)) });
    set(el.lblA, { opacity: aparece(tiempo, L.letrasABC + 0.4, 0.5) });
    set(el.lblB, { opacity: aparece(tiempo, L.b.inicio + L.b.dura - 0.2) });
    set(el.lblC, { opacity: aparece(tiempo, L.c.inicio + L.c.dura - 0.2) });
    // El nombre de P: sólo en las paradas, por fuera de la elipse (a lo largo de su normal).
    // En el vértice V y en B, la normal va sobre un eje: ahí el nombre va a un lado, para no quedar sobre la línea del
    // eje (V, arriba del eje x; B, a la izquierda del eje y, lejos de su letra).
    const n = { x: P.x / (A * A), y: P.y / (B * B) }, nl = Math.hypot(n.x, n.y);
    const fuera = { x: P.x + 0.62 * n.x / nl, y: P.y + 0.62 * n.y / nl };
    const opNombre = Math.min(opP, pa.letreros);
    el.lblP.textContent = PARADAS[pa.i].nombre;
    if (Math.abs(P.y) < 0.3) set(el.lblP, { x: X(P.x + 0.3), y: Y(0.42), 'text-anchor': 'start', opacity: opNombre });
    else if (Math.abs(P.x) < 0.3) set(el.lblP, { x: X(-0.3), y: Y(P.y + 0.3 * Math.sign(P.y)), 'text-anchor': 'end', opacity: opNombre });
    else set(el.lblP, { x: X(fuera.x) + 3 * n.x / nl, y: Y(fuera.y) + 4.5, 'text-anchor': 'middle', opacity: opNombre });

    const op = (nodo, desde) => set(nodo, { opacity: aparece(tiempo, desde) });
    op(el.rotFocos, L.datos);
    el.focos.forEach(f => op(f, L.datos));
    op(el.hiloDato, L.hiloDato);
    op(el.rotPunto, L.paradas[0].cuentas);
    el.cuentas.forEach((g, i) => {
      set(g, { opacity: i === pa.i ? pa.cuentas : 0 });
      [...g.children].forEach((nodo, j) => set(nodo, { opacity: aparece(tiempo, pa.desdeCuentas + 0.3 * j, 0.45) }));
    });
    op(el.rotTri, L.triangulo);
    op(el.tri, L.triangulo);
    op(el.cuenta, L.cuenta);
    op(el.ecuacion, L.ecuacion);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, O: Ac.O, K, th, parada: pa.i,
      P: { x: +el.ptP.getAttribute('cx'), y: +el.ptP.getAttribute('cy'), op: +el.ptP.getAttribute('opacity') },
      F1: { x: +el.clavo1.getAttribute('cx'), y: +el.clavo1.getAttribute('cy') },
      F2: { x: +el.clavo2.getAttribute('cx'), y: +el.clavo2.getAttribute('cy') },
      traza: el.traza.getAttribute('d'), hilo1: el.hilo1.getAttribute('d'), hilo2: el.hilo2.getAttribute('d'), hiloOp: opHilo, hiloCompleto: pH >= 1,
      catB: el.catB.getAttribute('d'), catC: el.catC.getAttribute('d'), catBOp: +el.catB.getAttribute('opacity'), catCOp: +el.catC.getAttribute('opacity'),
      recto: el.recto.getAttribute('d'), rectoOp: +el.recto.getAttribute('opacity')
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
  svg.__eli = {
    L, ACOMODOS, A, B, C, HILO, F1, F2, TH, PARADAS, LETREROS, ESQ, LOX, HIX, LOY, HIY,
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
const factories = { elipse: escenaElipse };
const scenes = [...document.querySelectorAll('[data-escena-eli]')]
  .filter(svg => factories[svg.dataset.escenaEli])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaEli](svg) }));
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
