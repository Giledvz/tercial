/* Escenas de «La distancia de un punto a una recta»: dos, cada una en su propio <svg> (data-escena-dpr). Mismo
   contrato que las de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando
   se ve y, con movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las
   pruebas, svg.__dpr la congela en cualquier instante y devuelve dónde quedó cada cosa.
   Las dos usan el punto P(−2, −1) y la recta 3x + 4y − 15 = 0, en una cuadrícula con la misma escala en los dos ejes
   (K unidades del dibujo por cada 1, igual en x y en y), con x de −8.5 a 7.5 y y de −7.5 a 8.5. La perpendicular por P,
   4x − 3y + 5 = 0, cruza la recta en Q(1, 3), el pie: PQ = √(3² + 4²) = 5, y con la fórmula,
   |3(−2) + 4(−1) − 15| / √(3² + 4²) = 25/5 = 5.

   ---------------- El camino más corto (data-escena-dpr="camino") ----------------
   1. Desde el primer cuadro, la cuadrícula; se traza la recta y aparece P.
   2. Un punto aparece en la recta, a 7 unidades de Q hacia arriba y a la izquierda, unido a P con un segmento. Recorre
      la recta hasta 7 unidades del otro lado, arrancando y frenando con suavidad, y se lee el largo del segmento,
      √(5² + s²), con s lo que le falta para llegar a Q: baja hasta 5 al pasar por Q y vuelve a subir.
   3. Se detiene un momento y regresa a Q. Ahí se queda: el segmento PQ, del color del nivel, con la marca del ángulo
      recto. Se lee d = PQ = 5: el más corto llega en perpendicular. Ése es el cuadro final.

   ---------------- La circunferencia tangente (data-escena-dpr="tangente") ----------------
   1. La cuadrícula, la recta y P, como en la otra.
   2. Una circunferencia nace en P, con radio 0, y crece hasta radio 2, con su radio apuntando a la recta: le faltan 3
      para llegar. Crece a 4 (le falta 1) y luego a 5, arrancando y frenando con suavidad; en cada radio, una pausa.
   3. Con radio 5 la toca en un solo punto, Q(1, 3), el pie de la perpendicular: el radio PQ es la distancia, con la
      marca del ángulo recto. Al final, su ecuación, (x + 2)² + (y + 1)² = 25. Ése es el cuadro final.
   El radio nunca pasa de 5: la circunferencia nunca corta la recta. El nombre de P llega cuando la circunferencia ya
   pasó por donde va (con radio 2), para que nunca lo cruce al crecer.

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), lo que se lee va a la derecha; en una
   angosta (el celular), abajo; en la tele, uno más ancho y con letra más grande, que llena la pantalla con el alto que
   le toca. Nada se dibuja fuera de su cuadrícula: la recta se recorta con cuentas, no con un clipPath. Los nombres de
   los ejes y los números de las orillas van afuera del marco, donde no pasa ninguna recta. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;       // px de ancho del dibujo: por debajo, el acomodo angosto
const ESQUINA = 0.42;     // el lado de la marca del ángulo recto, en unidades
const VENTANA = { x0: -8.5, x1: 7.5, y0: -7.5, y1: 8.5 };
if (VENTANA.x1 - VENTANA.x0 !== VENTANA.y1 - VENTANA.y0) throw new Error('distancia: la ventana no es cuadrada');

// El punto, la recta y lo que sale de ellos, con cuentas: nada se escribe a mano.
const P0 = { x: -2, y: -1 };
const RECTA = { A: 3, B: 4, C: -15 };                                     // 3x + 4y − 15 = 0
const NORMA = Math.hypot(RECTA.A, RECTA.B);                                // √(3² + 4²) = 5
const ARRIBA = RECTA.A * P0.x + RECTA.B * P0.y + RECTA.C;                  // −25
const D0 = Math.abs(ARRIBA) / NORMA;                                       // 5
const N = { x: -Math.sign(ARRIBA) * RECTA.A / NORMA, y: -Math.sign(ARRIBA) * RECTA.B / NORMA };   // de P hacia la recta
const U = { x: RECTA.B / NORMA, y: -RECTA.A / NORMA };                     // a lo largo de la recta
const Q0 = { x: P0.x + D0 * N.x, y: P0.y + D0 * N.y };                      // el pie
if (D0 !== 5 || Math.abs(Q0.x - 1) > 1e-12 || Math.abs(Q0.y - 3) > 1e-12 ||
  Math.abs(RECTA.A * Q0.x + RECTA.B * Q0.y + RECTA.C) > 1e-12 || Math.abs(N.x * U.x + N.y * U.y) > 1e-12) {
  throw new Error('distancia: el pie no es Q(1, 3)');
}
const enRecta = s => ({ x: Q0.x + s * U.x, y: Q0.y + s * U.y });

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
function texto(parent, attrs, contenido, tam) {
  const t = make('text', Object.assign({ style: `font-size: ${tam}px` }, attrs), parent);
  t.textContent = contenido;
  return t;
}
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const op = n => +n.getAttribute('opacity');
const num = v => (v < 0 ? '−' : '') + Math.abs(v);
const punto = p => `(${num(p.x)}, ${num(p.y)})`;

// Los tres acomodos: la cuadrícula es un cuadrado (la misma escala en x y en y); lo que se lee, a la derecha o abajo.
const ACOMODOS = {
  ancha: { W: 640, H: 360, caja: { x0: 40, y0: 16, lado: 324 }, lectura: { x: 396, ancha: true, fija: [100, 126], filas: [176, 202, 226] },
    tam: { fila: 16, meta: 14, marca: 12.5, nombre: 14, etiqueta: 15 }, rP: 4.4, rM: 4.2, grueso: 1.5 },
  estrecha: { W: 360, H: 436, caja: { x0: 28, y0: 16, lado: 312 }, lectura: { x: 28, ancha: false, fija: [374], filas: [399, 423] },
    tam: { fila: 14.5, meta: 13, marca: 11.5, nombre: 13, etiqueta: 14 }, rP: 4, rM: 3.8, grueso: 1.5 },
  tele: { W: 1100, H: 420, caja: { x0: 48, y0: 26, lado: 360 }, lectura: { x: 476, ancha: true, fija: [112, 156], filas: [236, 282, 322] },
    tam: { fila: 34, meta: 28, marca: 18, nombre: 22, etiqueta: 24 }, rP: 6.5, rM: 6, grueso: 2 }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS)) {
  const m = Ac.caja, f = Ac.tam;
  m.x1 = m.x0 + m.lado; m.y1 = m.y0 + m.lado;
  // Afuera del marco: abajo, los números; a la derecha, el nombre del eje x; arriba, el del eje y.
  if (m.y1 + f.marca * 1.45 > Ac.H || m.x1 + f.nombre * 1.2 > Ac.W || m.y0 - f.nombre * 1.1 < 0) {
    throw new Error('distancia: no cabe el acomodo ' + nombre);
  }
  if (Ac.lectura.ancha && Ac.lectura.x < m.x1 + 24) throw new Error('distancia: la lectura se encima con la cuadrícula');
  if (!Ac.lectura.ancha && Ac.lectura.fija[0] - f.fila < m.y1 + f.marca * 1.45) throw new Error('distancia: la lectura se encima con la cuadrícula');
  if (!Ac.lectura.ancha && Ac.lectura.filas[1] + 5 > Ac.H) throw new Error('distancia: la lectura no cabe');
}
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

// Una cuadrícula con la misma escala: K unidades del dibujo por cada 1.
function cuadricula(m) {
  const K = m.lado / (VENTANA.x1 - VENTANA.x0);
  return { K, X: x => m.x0 + K * (x - VENTANA.x0), Y: y => m.y1 - K * (y - VENTANA.y0) };
}
// La ventana, un poco adentro del marco: así el grueso del trazo tampoco se sale.
const adentro = (c, px) => {
  const e = px / c.K;
  return { x0: VENTANA.x0 + e, x1: VENTANA.x1 - e, y0: VENTANA.y0 + e, y1: VENTANA.y1 - e };
};
// El tramo de p a q que cae adentro de la ventana v (Liang–Barsky), o null.
function recortaSegmento(p, q, v) {
  let t0 = 0, t1 = 1;
  const dx = q.x - p.x, dy = q.y - p.y;
  for (const [pp, qq] of [[-dx, p.x - v.x0], [dx, v.x1 - p.x], [-dy, p.y - v.y0], [dy, v.y1 - p.y]]) {
    if (pp === 0) { if (qq < 0) return null; continue; }
    const r = qq / pp;
    if (pp < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
    else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return { a: { x: p.x + t0 * dx, y: p.y + t0 * dy }, b: { x: p.x + t1 * dx, y: p.y + t1 * dy } };
}
const linea = (c, a, b) => `M${r2(c.X(a.x))} ${r2(c.Y(a.y))}L${r2(c.X(b.x))} ${r2(c.Y(b.y))}`;
// Lo que se ve de la recta: de arriba a la izquierda hacia abajo a la derecha, recortado a la ventana.
const tramoRecta = (c, grueso) => recortaSegmento(enRecta(-40), enRecta(40), adentro(c, grueso));
// La marca del ángulo recto en Q: un lado hacia P y otro a lo largo de la recta.
function esquina() {
  const e = ESQUINA;
  const A = { x: Q0.x - e * N.x, y: Q0.y - e * N.y };
  const B = { x: A.x + e * U.x, y: A.y + e * U.y };
  const C = { x: Q0.x + e * U.x, y: Q0.y + e * U.y };
  return { A, B, C };
}
// La cuadrícula, los ejes, el marco, los números de las orillas (±5) y los nombres de los ejes, afuera del marco.
function plano(g, Ac, c) {
  const m = Ac.caja, f = Ac.tam;
  let d = '';
  for (let k = Math.ceil(VENTANA.x0); k <= Math.floor(VENTANA.x1); k++) d += `M${r2(c.X(k))} ${m.y0}V${m.y1}`;
  for (let k = Math.ceil(VENTANA.y0); k <= Math.floor(VENTANA.y1); k++) d += `M${m.x0} ${r2(c.Y(k))}H${m.x1}`;
  make('path', { class: 'dpr-rejilla', d }, g);
  make('path', { class: 'dpr-eje', d: `M${m.x0} ${r2(c.Y(0))}H${m.x1}M${r2(c.X(0))} ${m.y0}V${m.y1}` }, g);
  make('rect', { class: 'dpr-marco', x: m.x0, y: m.y0, width: m.lado, height: m.lado }, g);
  for (const v of [-5, 5]) {
    texto(g, { x: c.X(v), y: m.y1 + f.marca * 1.2, class: 'dpr-marca', 'text-anchor': 'middle' }, num(v), f.marca);
    texto(g, { x: m.x0 - f.marca * 0.5, y: c.Y(v) + f.marca * 0.35, class: 'dpr-marca', 'text-anchor': 'end' }, num(v), f.marca);
  }
  texto(g, { x: m.x1 + f.nombre * 0.45, y: c.Y(0) + f.nombre * 0.3, class: 'dpr-nombre' }, 'x', f.nombre);
  texto(g, { x: c.X(0), y: m.y0 - f.nombre * 0.4, class: 'dpr-nombre', 'text-anchor': 'middle' }, 'y', f.nombre);
}
// Los nombres de P (abajo a la izquierda, lejos de todo lo que sale de P) y de Q (del otro lado de la recta).
function etiquetaP(capa, Ac, c) {
  const f = Ac.tam.etiqueta;
  return texto(capa, { x: c.X(P0.x) - f * 0.55, y: c.Y(P0.y) + f * 1.05, class: 'dpr-etiqueta', 'text-anchor': 'end', opacity: 0 }, 'P', f);
}
function etiquetaQ(capa, Ac, c) {
  const f = Ac.tam.etiqueta;
  return texto(capa, { x: c.X(Q0.x) + f * 0.45, y: c.Y(Q0.y) - f * 0.5, class: 'dpr-etiqueta', opacity: 0 }, 'Q', f);
}
// Un grupo de renglones que se lee de una vez (aparece y se va junto).
function renglones(capa, Ac, filas, lista) {
  const g = make('g', { opacity: 0 }, capa);
  const nodos = lista.map(([s, cls], i) => (s === null ? null : texto(g, {
    x: Ac.lectura.x, y: filas[i], class: 'dpr-fila' + (cls ? ' dpr-fila--' + cls : '')
  }, s, cls === 'meta' ? Ac.tam.meta : Ac.tam.fila)));
  g.__nodos = nodos;
  return g;
}
// El punto y la recta, arriba de lo que se lee: en la ancha, un renglón cada uno; en la angosta, los dos en uno.
function fijas(capa, Ac, nombreP) {
  const Lc = Ac.lectura;
  const p = renglones(capa, Ac, Lc.fija, [[nombreP, 'meta']]);
  let r;
  if (Lc.ancha) r = renglones(capa, Ac, Lc.fija, [[null], ['3x + 4y − 15 = 0', 'meta']]);
  else {
    r = make('g', { opacity: 0 }, capa);
    texto(r, { x: Ac.W - 20, y: Lc.fija[0], class: 'dpr-fila dpr-fila--meta', 'text-anchor': 'end' }, '3x + 4y − 15 = 0', Ac.tam.meta);
  }
  return { p, r };
}
const textos = g => [...g.querySelectorAll('text')].map(n => n.textContent);
// Para las pruebas: cada texto que se ve, con su caja en unidades del dibujo y su opacidad de verdad.
function visibles(svg) {
  const lista = [];
  for (const n of svg.querySelectorAll('text')) {
    let o = 1;
    for (let e = n; e && e !== svg; e = e.parentNode) if (e.hasAttribute && e.hasAttribute('opacity')) o *= +e.getAttribute('opacity');
    if (o <= 0.02) continue;
    const b = n.getBBox();
    lista.push({ s: n.textContent, op: o, clase: n.getAttribute('class'), caja: { x: b.x, y: b.y, w: b.width, h: b.height } });
  }
  return lista;
}

// Lo que comparten las dos escenas: el reloj propio, el acomodo, empezar de nuevo y la API de las pruebas.
function montaEscena(svg, repetirId, L, arma, dibuja, extra) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector(`[data-repetir="${repetirId}"]`);
  const estado = { t: 0, congelada: false, acomodo: '' };
  const rearma = nombre => { estado.acomodo = nombre; arma(nombre); };
  function empieza() {
    estado.congelada = false;
    estado.t = reducedMotion.matches ? L.fin : 0;
    dibuja(estado.t);
  }
  rearma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) {
    root.addEventListener('tercial:diapositiva', () => { rearma(acomodoPara(svg)); empieza(); });
    // Al salir de la tele, vuelve al acomodo de la lectura.
    root.addEventListener('tercial:sale', () => requestAnimationFrame(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== estado.acomodo) { rearma(nuevo); dibuja(estado.t); }
    }));
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== estado.acomodo) { rearma(nuevo); dibuja(estado.t); }
    }).observe(svg);
  }
  empieza();
  svg.__dpr = Object.assign({
    L, ACOMODOS, VENTANA, P: P0, Q: Q0, RECTA, N, U, D: D0, ESQUINA,
    acomodo: () => estado.acomodo, t: () => estado.t,
    congela(tiempo) { estado.congelada = true; estado.t = tiempo; return dibuja(tiempo); },
    suelta() { estado.congelada = false; }
  }, extra);
  return {
    update(dt) { if (!estado.congelada && estado.t < L.fin) { estado.t = Math.min(L.fin, estado.t + dt); dibuja(estado.t); } },
    still() { estado.t = L.fin; dibuja(estado.t); }
  };
}

/* ============================ El camino más corto ============================ */
const LEJOS = 7;          // hasta dónde llega el punto que recorre la recta, a cada lado de Q
const LC = (() => {
  const L = {};
  L.recta = { inicio: 0.4, dura: 1.6 }; L.ecuacion = 0.8;
  L.punto = 2.2; L.datoP = 2.4;
  L.movil = 3.2;
  L.ida = { inicio: 4.0, dura: 6.4, de: -LEJOS, a: LEJOS };
  L.vuelta = { inicio: 11.6, dura: 3.4, de: LEJOS, a: 0 };
  L.llega = L.vuelta.inicio + L.vuelta.dura;
  L.final = L.llega + 0.5;
  L.fin = L.final + 4.6;
  return L;
})();
function sEn(tiempo) {
  const { ida, vuelta } = LC;
  if (tiempo < ida.inicio) return ida.de;
  if (tiempo < ida.inicio + ida.dura) return ida.de + (ida.a - ida.de) * suave((tiempo - ida.inicio) / ida.dura);
  if (tiempo < vuelta.inicio) return ida.a;
  if (tiempo < vuelta.inicio + vuelta.dura) return vuelta.de + (vuelta.a - vuelta.de) * suave((tiempo - vuelta.inicio) / vuelta.dura);
  return vuelta.a;
}
// El largo con una cifra decimal mientras se mueve; si es entero, el número exacto.
function largoTexto(v) {
  const k = Math.round(v);
  return Math.abs(v - k) < 1e-9 ? '= ' + k : '≈ ' + v.toFixed(1);
}
const FINAL_C = {
  ancha: [['en Q(1, 3), el pie,'], ['d = PQ = 5', 'acento'], ['llega en perpendicular', 'meta']],
  estrecha: [['d = PQ = 5, en Q(1, 3)', 'acento'], ['llega en perpendicular', 'meta']]
};

function escenaCamino(svg) {
  let Ac = null, c = null, capa = null, el = null, nombre = '';

  function arma(n) {
    nombre = n;
    Ac = ACOMODOS[n];
    c = cuadricula(Ac.caja);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (n !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.marco = make('g', {}, capa);
    plano(el.marco, Ac, c);
    el.tramo = tramoRecta(c, Ac.grueso);
    el.recta = make('path', { class: 'dpr-recta', d: 'M0 0', opacity: 0 }, capa);
    el.segmento = make('path', { class: 'dpr-segmento', d: 'M0 0', opacity: 0 }, capa);
    el.pq = make('path', { class: 'dpr-pq', d: linea(c, P0, Q0), opacity: 0 }, capa);
    const { A, B, C } = esquina();
    el.angulo = make('path', { class: 'dpr-angulo', d: `M${r2(c.X(A.x))} ${r2(c.Y(A.y))}L${r2(c.X(B.x))} ${r2(c.Y(B.y))}L${r2(c.X(C.x))} ${r2(c.Y(C.y))}`, opacity: 0 }, capa);
    el.movil = make('circle', { class: 'dpr-movil', r: Ac.rM, opacity: 0 }, capa);
    el.pie = make('circle', { class: 'dpr-pie', cx: c.X(Q0.x), cy: c.Y(Q0.y), r: Ac.rP, opacity: 0 }, capa);
    el.punto = make('circle', { class: 'dpr-punto', cx: c.X(P0.x), cy: c.Y(P0.y), r: Ac.rP, opacity: 0 }, capa);
    el.nombreP = etiquetaP(capa, Ac, c);
    el.nombreQ = etiquetaQ(capa, Ac, c);
    el.fijas = fijas(capa, Ac, 'P' + punto(P0));
    const Lc = Ac.lectura;
    if (Lc.ancha) {
      el.vivo = renglones(capa, Ac, Lc.filas, [['el segmento mide', 'meta'], ['', 'acento']]);
      el.valor = el.vivo.__nodos[1];
      el.final = renglones(capa, Ac, Lc.filas, FINAL_C.ancha);
    } else {
      el.vivo = renglones(capa, Ac, Lc.filas, [['', 'acento']]);
      el.valor = el.vivo.__nodos[0];
      el.final = renglones(capa, Ac, Lc.filas, FINAL_C.estrecha);
    }
  }

  function dibuja(tiempo) {
    const pr = suave((tiempo - LC.recta.inicio) / LC.recta.dura);
    const s = el.tramo;
    const fin = { x: s.a.x + (s.b.x - s.a.x) * pr, y: s.a.y + (s.b.y - s.a.y) * pr };
    set(el.recta, { d: pr > 0 ? linea(c, s.a, fin) : 'M0 0', opacity: pr > 0 ? 1 : 0 });
    set(el.fijas.r, { opacity: aparece(tiempo, LC.ecuacion, 0.6) });
    const opP = aparece(tiempo, LC.punto, 0.6);
    set(el.punto, { opacity: opP });
    set(el.nombreP, { opacity: opP });
    set(el.fijas.p, { opacity: aparece(tiempo, LC.datoP, 0.6) });

    // El punto que recorre la recta y su segmento; al llegar a Q, el segmento cambia al color del nivel.
    const sm = sEn(tiempo), E = enRecta(sm);
    const largo = Math.hypot(E.x - P0.x, E.y - P0.y);
    const opLlega = aparece(tiempo, LC.llega, 0.6);
    const opM = aparece(tiempo, LC.movil, 0.6) * (1 - opLlega);
    set(el.movil, { cx: c.X(E.x), cy: c.Y(E.y), opacity: opM });
    set(el.segmento, { d: linea(c, P0, E), opacity: opM });
    set(el.pq, { opacity: opLlega });
    set(el.pie, { opacity: opLlega });
    set(el.nombreQ, { opacity: opLlega });
    const opA = aparece(tiempo, LC.llega + 0.3, 0.6);
    set(el.angulo, { opacity: opA });
    el.valor.textContent = (nombre === 'estrecha' ? 'el segmento mide ' : '') + largoTexto(largo);
    const opV = Math.min(aparece(tiempo, LC.movil + 0.2, 0.6), 1 - aparece(tiempo, LC.llega, 0.4));
    set(el.vivo, { opacity: opV });
    const opF = aparece(tiempo, LC.final, 0.6);
    set(el.final, { opacity: opF });

    const A90 = esquina();
    return {
      t: tiempo, acomodo: nombre, K: c.K, W: Ac.W, H: Ac.H, caja: Ac.caja, ventana: VENTANA, grueso: Ac.grueso,
      recta: { a: s.a, b: s.b, hasta: fin, op: op(el.recta), d: el.recta.getAttribute('d') },
      P: { ...P0, px: c.X(P0.x), py: c.Y(P0.y), op: opP, r: Ac.rP },
      movil: { s: sm, x: E.x, y: E.y, px: c.X(E.x), py: c.Y(E.y), op: opM, r: Ac.rM, largo },
      segmento: { a: P0, b: E, op: opM, d: el.segmento.getAttribute('d') },
      pq: { a: P0, b: Q0, op: opLlega, d: el.pq.getAttribute('d') },
      Q: { ...Q0, op: opLlega }, angulo90: { ...A90, op: opA },
      vivo: { op: opV, textos: textos(el.vivo) }, final: { op: opF, textos: textos(el.final) },
      fijas: { p: op(el.fijas.p), r: op(el.fijas.r), textos: textos(el.fijas.p).concat(textos(el.fijas.r)) },
      textos: visibles(svg)
    };
  }

  return montaEscena(svg, 'camino', LC, arma, dibuja, { LEJOS, FINAL: FINAL_C });
}

/* ============================ La circunferencia tangente ============================ */
const LT = (() => {
  const L = {};
  L.recta = { inicio: 0.4, dura: 1.4 }; L.ecuacion = 0.8;
  L.punto = 1.6; L.datoP = 1.8;
  L.circulo = 2.6;                                         // nace en P, con radio 0, y crece hasta 2
  L.crece = [
    { inicio: L.circulo, dura: 1.6, de: 0, a: 2 },
    { inicio: 7.2, dura: 1.8, de: 2, a: 4 },
    { inicio: 11.6, dura: 1.6, de: 4, a: 5 }
  ];
  L.toca = L.crece[2].inicio + L.crece[2].dura;           // r = 5
  // El nombre P llega cuando la circunferencia ya pasó por donde va: así ella nunca lo cruza al crecer.
  L.nombreP = L.crece[0].inicio + L.crece[0].dura;
  // Cada lectura sólo se ve con el radio quieto: se va antes de que vuelva a crecer.
  L.grupos = [{ entra: 4.4, sale: 7.0 }, { entra: 9.2, sale: 11.4 }, { entra: L.toca + 0.4, sale: L.toca + 3.8 }];
  L.final = L.toca + 4.0;
  L.grupos.push({ entra: L.final, sale: null });
  L.fin = L.final + 4.6;
  return L;
})();
function radioEn(tiempo) {
  let r = LT.crece[0].de;
  for (const k of LT.crece) {
    if (tiempo >= k.inicio + k.dura) r = k.a;
    else if (tiempo >= k.inicio) return k.de + (k.a - k.de) * suave((tiempo - k.inicio) / k.dura);
  }
  return r;
}
const GRUPOS_T = {
  ancha: [
    [['r = 2', 'acento'], ['le faltan 3', 'meta'], ['para llegar a la recta', 'meta']],
    [['r = 4', 'acento'], ['le falta 1', 'meta'], ['para llegar a la recta', 'meta']],
    [['r = d = 5', 'acento'], ['la toca sólo en Q(1, 3),', 'meta'], ['el pie de la perpendicular', 'meta']],
    [['tangente en Q(1, 3):'], ['(x + 2)² + (y + 1)² = 25', 'acento'], ['el radio es la distancia', 'meta']]
  ],
  estrecha: [
    [['r = 2: le faltan 3', 'acento'], ['para llegar a la recta', 'meta']],
    [['r = 4: le falta 1', 'acento'], ['para llegar a la recta', 'meta']],
    [['r = d = 5: la toca en Q(1, 3)', 'acento'], ['el pie de la perpendicular', 'meta']],
    [['(x + 2)² + (y + 1)² = 25', 'acento'], ['tangente en Q(1, 3)', 'meta']]
  ]
};

function escenaTangente(svg) {
  let Ac = null, c = null, capa = null, el = null, nombre = '';

  function arma(n) {
    nombre = n;
    Ac = ACOMODOS[n];
    c = cuadricula(Ac.caja);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (n !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.marco = make('g', {}, capa);
    plano(el.marco, Ac, c);
    el.tramo = tramoRecta(c, Ac.grueso);
    el.recta = make('path', { class: 'dpr-recta', d: 'M0 0', opacity: 0 }, capa);
    el.circulo = make('circle', { class: 'dpr-circulo', cx: c.X(P0.x), cy: c.Y(P0.y), r: 0, opacity: 0 }, capa);
    el.radio = make('path', { class: 'dpr-radio', d: 'M0 0', opacity: 0 }, capa);
    el.pq = make('path', { class: 'dpr-pq', d: linea(c, P0, Q0), opacity: 0 }, capa);
    const { A, B, C } = esquina();
    el.angulo = make('path', { class: 'dpr-angulo', d: `M${r2(c.X(A.x))} ${r2(c.Y(A.y))}L${r2(c.X(B.x))} ${r2(c.Y(B.y))}L${r2(c.X(C.x))} ${r2(c.Y(C.y))}`, opacity: 0 }, capa);
    el.pie = make('circle', { class: 'dpr-pie', cx: c.X(Q0.x), cy: c.Y(Q0.y), r: Ac.rP, opacity: 0 }, capa);
    el.punto = make('circle', { class: 'dpr-punto', cx: c.X(P0.x), cy: c.Y(P0.y), r: Ac.rP, opacity: 0 }, capa);
    el.nombreP = etiquetaP(capa, Ac, c);
    el.nombreQ = etiquetaQ(capa, Ac, c);
    el.fijas = fijas(capa, Ac, 'centro P' + punto(P0));
    const lista = GRUPOS_T[n === 'estrecha' ? 'estrecha' : 'ancha'];
    el.grupos = lista.map(g => renglones(capa, Ac, Ac.lectura.filas, g));
  }

  function dibuja(tiempo) {
    const pr = suave((tiempo - LT.recta.inicio) / LT.recta.dura);
    const s = el.tramo;
    const fin = { x: s.a.x + (s.b.x - s.a.x) * pr, y: s.a.y + (s.b.y - s.a.y) * pr };
    set(el.recta, { d: pr > 0 ? linea(c, s.a, fin) : 'M0 0', opacity: pr > 0 ? 1 : 0 });
    set(el.fijas.r, { opacity: aparece(tiempo, LT.ecuacion, 0.6) });
    const opP = aparece(tiempo, LT.punto, 0.6);
    set(el.punto, { opacity: opP });
    set(el.nombreP, { opacity: aparece(tiempo, LT.nombreP, 0.6) });
    set(el.fijas.p, { opacity: aparece(tiempo, LT.datoP, 0.6) });

    // La circunferencia y su radio hacia la recta; al tocarla, el radio PQ va del color del nivel.
    const r = radioEn(tiempo);
    const opC = aparece(tiempo, LT.circulo, 0.7);
    const opToca = aparece(tiempo, LT.toca, 0.6);
    set(el.circulo, { r: r * c.K, opacity: opC });
    const R = { x: P0.x + r * N.x, y: P0.y + r * N.y };
    // El radio se ve cuando ya mide algo (desde 0.3 hasta 0.7): de unos cuantos píxeles, su dirección no se distingue.
    const opR = Math.min(1, Math.max(0, (r - 0.3) / 0.4));
    set(el.radio, { d: linea(c, P0, R), opacity: opC * opR * (1 - opToca) });
    set(el.pq, { opacity: opToca });
    set(el.pie, { opacity: opToca });
    set(el.nombreQ, { opacity: opToca });
    const opA = aparece(tiempo, LT.toca + 0.3, 0.6);
    set(el.angulo, { opacity: opA });

    const grupos = el.grupos.map((nodo, i) => {
      const g = LT.grupos[i];
      const o = Math.min(aparece(tiempo, g.entra, 0.5), g.sale === null ? 1 : 1 - aparece(tiempo, g.sale - 0.5, 0.4));
      set(nodo, { opacity: o });
      return { op: o, textos: textos(nodo) };
    });

    return {
      t: tiempo, acomodo: nombre, K: c.K, W: Ac.W, H: Ac.H, caja: Ac.caja, ventana: VENTANA, grueso: Ac.grueso,
      recta: { a: s.a, b: s.b, hasta: fin, op: op(el.recta), d: el.recta.getAttribute('d') },
      P: { ...P0, px: c.X(P0.x), py: c.Y(P0.y), op: opP, r: Ac.rP },
      circulo: { x: P0.x, y: P0.y, r, rpx: r * c.K, op: opC },
      radio: { a: P0, b: R, op: opC * (1 - opToca) }, pq: { a: P0, b: Q0, op: opToca },
      Q: { ...Q0, op: opToca }, angulo90: { ...esquina(), op: opA },
      grupos, fijas: { p: op(el.fijas.p), r: op(el.fijas.r), textos: textos(el.fijas.p).concat(textos(el.fijas.r)) },
      textos: visibles(svg)
    };
  }

  return montaEscena(svg, 'tangente', LT, arma, dibuja, { GRUPOS: GRUPOS_T, radioEn });
}

/* ---------------- Reloj compartido ---------------- */
const factories = { camino: escenaCamino, tangente: escenaTangente };
const scenes = [...document.querySelectorAll('[data-escena-dpr]')]
  .filter(svg => factories[svg.dataset.escenaDpr])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaDpr](svg) }));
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
