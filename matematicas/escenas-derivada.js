/* Escenas de «La derivada»: dos, cada una en su propio <svg> (data-escena-der). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__der la congela en cualquier instante y devuelve dónde quedó cada cosa.
   Las dos usan la misma función, f(x) = x²/2, en una cuadrícula con la misma escala en los dos ejes (K unidades del
   dibujo por cada 1, igual en x y en y).

   ---------------- De la secante a la tangente (data-escena-der="secante") ----------------
   P = (1, 0.5) se queda fijo sobre la curva y Q = (1 + h, f(1 + h)) se acerca a él. La pendiente de la secante PQ es
   [f(1 + h) − f(1)]/h = 1 + h/2.
   1. Aparecen el marco, la cuadrícula y los ejes; la parábola se dibuja de izquierda a derecha.
   2. Aparecen P y Q, con h = 1 (Q = (2, 2)), y la secante PQ, que cruza todo el marco. En la tabla: 1 → 1.5.
   3. Q baja por la curva hacia P y se detiene con h = 0.5, 0.2 y 0.1: la secante gira con él, siempre por los dos
      puntos, y la tabla anota 1.25, 1.1 y 1.05. Q avanza más despacio mientras más cerca está (h cambia de forma
      pareja en escala logarítmica, y en cada tramo arranca y frena con suavidad): nunca se detiene a medio tramo.
   4. Q y la secante se desvanecen y aparece la tangente en P, de pendiente 1: f'(1) = 1.
   Q nunca pisa a P: con h = 0.1, la menor, del centro de uno al del otro hay más que sus dos radios y aire.

   ---------------- La pendiente en cada punto (data-escena-der="tangente") ----------------
   Dos cuadrículas con la misma escala: a la izquierda, la curva; a la derecha, sus pendientes. La tangente recorre la
   curva de x = −2 a x = 2 y se detiene en −2, −1, 0, 1 y 2. Toca la parábola en un solo punto y queda abajo de ella
   (la parábola abre hacia arriba): no la cruza. A la derecha, un punto marca (x, pendiente) = (x, x) en cada
   instante y deja su rastro: la recta y = x, la derivada. En cada parada se lee la pendiente, que es la de la cuenta.
   Al final: la derivada es f'(x) = x.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), la tabla o la segunda
   cuadrícula van a la derecha; en una angosta (el celular), abajo. Las escenas no miden su texto: todo va anclado a
   una orilla o al centro, con aire. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
let serie = 0;        // para que cada recorte (clipPath) tenga su propio id

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}
// Un recorte con la forma del marco, para que nada se salga de la cuadrícula.
function recorte(svg, m) {
  const id = 'der-marco-' + (++serie);
  const defs = make('defs', {}, svg);
  const cp = make('clipPath', { id }, defs);
  make('rect', { x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, cp);
  return { id, defs };
}
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const numero = v => (v < 0 ? MIN : '') + String(Math.abs(v));

/* La función de las dos escenas. */
const F = x => x * x / 2;
const DF = x => x;

// Una cuadrícula con la misma escala: K unidades del dibujo por cada 1, y la ventana en unidades.
function cuadricula(m, ventana) {
  const K = (m.x1 - m.x0) / (ventana.x1 - ventana.x0);
  const y1 = ventana.y0 + (m.y1 - m.y0) / K;
  return {
    K, ventana: { ...ventana, y1 },
    X: x => m.x0 + K * (x - ventana.x0),
    Y: y => m.y1 - K * (y - ventana.y0)
  };
}
function rejilla(g, m, c, paso, clase) {
  let d = '';
  const v = c.ventana;
  for (let x = Math.ceil(v.x0 / paso) * paso; x <= v.x1 + 1e-9; x += paso) d += `M${r2(c.X(x))} ${m.y0}V${m.y1}`;
  for (let y = Math.ceil(v.y0 / paso) * paso; y <= v.y1 + 1e-9; y += paso) d += `M${m.x0} ${r2(c.Y(y))}H${m.x1}`;
  return make('path', { class: clase, d }, g);
}
function ejes(g, m, c) {
  const v = c.ventana;
  let d = '';
  if (v.y0 < 0 && v.y1 > 0) d += `M${m.x0} ${r2(c.Y(0))}H${m.x1}`;
  if (v.x0 < 0 && v.x1 > 0) d += `M${r2(c.X(0))} ${m.y0}V${m.y1}`;
  return make('path', { class: 'der-eje', d }, g);
}
// Una curva y = f(x) de xa a xb, como trazo.
function trazo(c, f, xa, xb, pasos = 240) {
  if (xb <= xa) return 'M0 0';
  let d = '';
  for (let i = 0; i <= pasos; i++) {
    const x = xa + (xb - xa) * i / pasos;
    d += (i ? 'L' : 'M') + r2(c.X(x)) + ' ' + r2(c.Y(f(x)));
  }
  return d;
}

/* ============================ De la secante a la tangente ============================ */
const A = 1;
const PASOS_H = [1, 0.5, 0.2, 0.1];
const FILAS = [{ h: '1', m: '1.5' }, { h: '0.5', m: '1.25' }, { h: '0.2', m: '1.1' }, { h: '0.1', m: '1.05' }];
const pendienteSecante = h => (F(A + h) - F(A)) / h;
// La tabla dice lo que da la cuenta: se comprueba al cargar.
FILAS.forEach((f, i) => {
  if (Number(f.h) !== PASOS_H[i] || Math.abs(pendienteSecante(PASOS_H[i]) - Number(f.m)) > 1e-12 || Math.abs(1 + PASOS_H[i] / 2 - Number(f.m)) > 1e-12) {
    throw new Error('la derivada: la tabla de la secante no dice lo que da la cuenta');
  }
});
if (DF(A) !== 1) throw new Error('la derivada: la pendiente de la tangente en P no es 1');
const VENTANA_S = { x0: -0.9, x1: 2.5, y0: -0.5 };
const ACOMODOS_S = {
  ancha: {
    W: 640, H: 340, m: { x0: 46, x1: 386, y0: 14, y1: 302 },
    panel: { x: 406, funcion: 30, p: 80, secante: 116, cab: 140, filas: [166, 190, 214, 238], tangente: 274, dato: 300 },
    cols: [406, 470]
  },
  estrecha: {
    W: 360, H: 576, m: { x0: 40, x1: 346, y0: 12, y1: 271.2 },
    panel: { x: 20, funcion: 304, p: 350, secante: 386, cab: 410, filas: [434, 458, 482, 506], tangente: 538, dato: 564 },
    cols: [20, 84]
  }
};
const R_P = 4.2;

function lineaSecante() {
  const L = { tramos: [], paradas: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: 2.4 }; L.funcion = t + 0.3; t += 2.7;
  L.p = t; L.pDato = t + 0.4; t += 1.3;
  L.q = t; t += 0.8;
  L.secante = { inicio: t, dura: 1.3 }; L.rotSecante = t; t += 1.5;
  L.paradas.push({ n: 0, llega: t, fila: t }); t += 2.8;
  for (let n = 1; n < PASOS_H.length; n++) {
    L.tramos.push({ de: n - 1, a: n, inicio: t, dura: 3.4 }); t += 3.4;
    L.paradas.push({ n, llega: t, fila: t + 0.3 }); t += 2.8;
  }
  L.apaga = { inicio: t, dura: 0.9 }; t += 1.1;
  L.tangente = { inicio: t, dura: 1.8 }; L.rotTangente = t + 0.3; L.tangenteDato = t + 1.2; t += 3.4;
  L.fin = t;
  return L;
}
const LS = lineaSecante();

// h en el instante t: de parada en parada, pareja en escala logarítmica, arrancando y frenando con suavidad.
function hEn(tiempo) {
  let h = PASOS_H[0], tramo = -1;
  for (let i = 0; i < LS.tramos.length; i++) {
    const tr = LS.tramos[i];
    if (tiempo >= tr.inicio + tr.dura) h = PASOS_H[tr.a];
    else if (tiempo >= tr.inicio) {
      const p = suave((tiempo - tr.inicio) / tr.dura), la = Math.log(PASOS_H[tr.de]), lb = Math.log(PASOS_H[tr.a]);
      h = Math.exp(la + (lb - la) * p); tramo = i;
    }
  }
  return { h, tramo };
}

function escenaSecante(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="secante"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '', clip = null;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_S[nombre];
    c = cuadricula(Ac.m, VENTANA_S);
    if (capa) capa.remove();
    if (clip) clip.defs.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    clip = recorte(svg, Ac.m);
    capa = make('g', {}, svg);
    el = {};
    const m = Ac.m, P = Ac.panel;

    el.marcoG = make('g', { opacity: 0 }, capa);
    const dentro = make('g', { 'clip-path': `url(#${clip.id})` }, el.marcoG);
    rejilla(dentro, m, c, 0.5, 'der-rejilla');
    ejes(dentro, m, c);
    make('rect', { class: 'der-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, el.marcoG);
    for (const x of [0, 1, 2]) texto(el.marcoG, { x: c.X(x), y: m.y1 + 16, class: 'der-marca', 'text-anchor': 'middle' }, String(x));
    for (const y of [0, 1, 2]) texto(el.marcoG, { x: m.x0 - 6, y: c.Y(y) + 4, class: 'der-marca', 'text-anchor': 'end' }, String(y));
    texto(el.marcoG, { x: m.x1, y: m.y1 + 16, class: 'der-marca der-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.marcoG, { x: m.x0 - 6, y: m.y0 + 10, class: 'der-marca der-marca--letra', 'text-anchor': 'end' }, 'y');

    const graf = make('g', { 'clip-path': `url(#${clip.id})` }, capa);
    el.curva = make('path', { class: 'der-curva' }, graf);
    el.secante = make('path', { class: 'der-secante', opacity: 0 }, graf);
    el.tangente = make('path', { class: 'der-tangente', opacity: 0 }, graf);
    el.q = make('circle', { class: 'der-punto', r: R_P, opacity: 0 }, graf);
    el.p = make('circle', { class: 'der-punto', r: R_P, opacity: 0 }, graf);
    el.letraP = texto(capa, { class: 'der-letra', 'text-anchor': 'end', opacity: 0 }, 'P');
    el.letraQ = texto(capa, { class: 'der-letra', 'text-anchor': 'start', opacity: 0 }, 'Q');

    const rot = (x, y, s) => texto(capa, { x, y, class: 'der-rotulo', opacity: 0 }, s);
    const fila = (x, y, s, clase) => texto(capa, { x, y, class: 'der-fila' + (clase ? ' ' + clase : ''), opacity: 0 }, s);
    el.rotFuncion = rot(P.x, P.funcion, 'LA FUNCIÓN');
    el.funcion = fila(P.x, P.funcion + 24, 'f(x) = x²/2');
    el.pDato = fila(P.x, P.p, 'P = (1, 0.5)', 'der-fila--meta');
    el.rotSecante = rot(P.x, P.secante, 'LA SECANTE PQ');
    el.cab = [fila(Ac.cols[0], P.cab, 'h', 'der-fila--meta'), fila(Ac.cols[1], P.cab, 'pendiente', 'der-fila--meta')];
    el.filas = FILAS.map((f, i) => [fila(Ac.cols[0], P.filas[i], f.h), fila(Ac.cols[1], P.filas[i], f.m)]);
    el.rotTangente = rot(P.x, P.tangente, 'LA TANGENTE EN P');
    el.tangenteDato = fila(P.x, P.dato, 'pendiente 1: f\'(1) = 1', 'der-fila--acento');
  }

  // Una recta por (x0, y0) con pendiente m, de orilla a orilla del marco (el recorte la corta).
  function rectaPor(x0, y0, m, alcance = 1) {
    const v = c.ventana, xa = x0 - (x0 - v.x0 + 1) * alcance, xb = x0 + (v.x1 - x0 + 1) * alcance;
    return { d: `M${r2(c.X(xa))} ${r2(c.Y(y0 + m * (xa - x0)))}L${r2(c.X(xb))} ${r2(c.Y(y0 + m * (xb - x0)))}`, xa, xb };
  }

  function dibuja(tiempo) {
    const m = Ac.m;
    set(el.marcoG, { opacity: aparece(tiempo, LS.marco, 1.0) });
    const pc = suave((tiempo - LS.curva.inicio) / LS.curva.dura);
    const v = c.ventana;
    set(el.curva, { d: pc > 0 ? trazo(c, F, v.x0, v.x0 + (v.x1 - v.x0) * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });

    const P = { x: c.X(A), y: c.Y(F(A)) };
    const opP = aparece(tiempo, LS.p, 0.6);
    set(el.p, { cx: P.x, cy: P.y, opacity: opP });
    set(el.letraP, { x: P.x - 9, y: P.y - 9, opacity: opP });

    const { h, tramo } = hEn(tiempo);
    const Q = { x: c.X(A + h), y: c.Y(F(A + h)) };
    const apagado = 1 - aparece(tiempo, LS.apaga.inicio, LS.apaga.dura);
    const opQ = Math.min(aparece(tiempo, LS.q, 0.6), apagado);
    set(el.q, { cx: Q.x, cy: Q.y, opacity: opQ });
    set(el.letraQ, { x: Q.x + 8, y: Q.y + 16, opacity: opQ });

    // La secante: por P y por Q. Al aparecer, se dibuja desde P hacia los dos lados.
    const ms = pendienteSecante(h);
    const ps = suave((tiempo - LS.secante.inicio) / LS.secante.dura);
    const sec = rectaPor(A, F(A), ms, ps);
    set(el.secante, { d: ps > 0 ? sec.d : 'M0 0', opacity: ps > 0 ? apagado : 0 });

    const pt = suave((tiempo - LS.tangente.inicio) / LS.tangente.dura);
    const tan = rectaPor(A, F(A), DF(A), pt);
    set(el.tangente, { d: pt > 0 ? tan.d : 'M0 0', opacity: pt > 0 ? 1 : 0 });

    const op = (nodo, desde, dura) => set(nodo, { opacity: aparece(tiempo, desde, dura) });
    op(el.rotFuncion, LS.funcion);
    op(el.funcion, LS.funcion + 0.2);
    op(el.pDato, LS.pDato);
    op(el.rotSecante, LS.rotSecante);
    el.cab.forEach(nodo => op(nodo, LS.rotSecante + 0.3));
    el.filas.forEach((f, i) => f.forEach((nodo, j) => op(nodo, LS.paradas[i].fila + (j ? 0.35 : 0))));
    op(el.rotTangente, LS.rotTangente);
    op(el.tangenteDato, LS.tangenteDato);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: c.K, ventana: c.ventana, marco: m, h, tramo,
      P: { ...P, op: opP, r: R_P }, Q: { ...Q, op: opQ, r: R_P }, mSecante: ms, secante: ps > 0 ? { x0: A, y0: F(A), m: ms, xa: sec.xa, xb: sec.xb, op: apagado } : null,
      tangente: pt > 0 ? { x0: A, y0: F(A), m: DF(A), xa: tan.xa, xb: tan.xb } : null, curva: el.curva.getAttribute('d')
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LS.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__der = {
    L: LS, ACOMODOS: ACOMODOS_S, VENTANA: VENTANA_S, PASOS_H, FILAS, A, F, DF,
    acomodo: () => nombreAcomodo, t: () => t, X: x => c.X(x), Y: y => c.Y(y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LS.fin) { t = Math.min(LS.fin, t + dt); dibuja(t); } },
    still() { t = LS.fin; dibuja(t); }
  };
}

/* ============================ La pendiente en cada punto ============================ */
const PARADAS_T = [-2, -1, 0, 1, 2];
const MEDIO = 1.3;   // media tangente, en unidades a lo largo de la recta
const VENTANA_C = { x0: -2.5, x1: 2.5, y0: -0.8 };   // la curva: y de −0.8 a 3.3
const VENTANA_D = { x0: -2.5, x1: 2.5, y0: -2.6 };   // las pendientes: y de −2.6 a 2.6
const ACOMODOS_T = {
  ancha: {
    W: 640, H: 340,
    curva: { x0: 40, x1: 300, y0: 18, y1: 231.2 },
    deriv: { x0: 360, x1: 620, y0: 18, y1: 288.4 },
    lectura: { x: 40, f: 270, dato: 300 }
  },
  estrecha: {
    W: 360, H: 640,
    curva: { x0: 50, x1: 310, y0: 14, y1: 227.2 },
    deriv: { x0: 50, x1: 310, y0: 336, y1: 606.4 },
    lectura: { x: 50, f: 266, dato: 294 }
  }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_T)) {
  const kc = (Ac.curva.x1 - Ac.curva.x0) / (VENTANA_C.x1 - VENTANA_C.x0), kd = (Ac.deriv.x1 - Ac.deriv.x0) / (VENTANA_D.x1 - VENTANA_D.x0);
  if (Math.abs(kc - kd) > 1e-9) throw new Error('la derivada: las dos cuadrículas no tienen la misma escala (' + nombre + ')');
  if (Math.abs(VENTANA_C.y0 + (Ac.curva.y1 - Ac.curva.y0) / kc - 3.3) > 1e-6 || Math.abs(VENTANA_D.y0 + (Ac.deriv.y1 - Ac.deriv.y0) / kd - 2.6) > 1e-6) throw new Error('la derivada: la ventana no es la que dice (' + nombre + ')');
}

function lineaTangente() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: 2.4 }; L.funcion = t + 0.3; t += 2.8;
  for (let i = 0; i < PARADAS_T.length; i++) {
    if (i === 0) { L.aparece = t; t += 0.8; }
    else { L.tramos.push({ de: i - 1, a: i, inicio: t, dura: 3.0 }); t += 3.0; }
    L.paradas.push({ i, llega: t, dato: t + 0.3, punto: t + 0.2, sale: i + 1 < PARADAS_T.length ? t + 3.0 : null });
    t += 3.0;
  }
  L.derivada = t; t += 3.0;
  L.fin = t;
  return L;
}
const LT = lineaTangente();

// x de la tangente en el instante t: de parada en parada, arrancando y frenando con suavidad.
function xEn(tiempo) {
  let x = PARADAS_T[0], tramo = -1;
  for (let i = 0; i < LT.tramos.length; i++) {
    const tr = LT.tramos[i];
    if (tiempo >= tr.inicio + tr.dura) x = PARADAS_T[tr.a];
    else if (tiempo >= tr.inicio) { x = PARADAS_T[tr.de] + (PARADAS_T[tr.a] - PARADAS_T[tr.de]) * suave((tiempo - tr.inicio) / tr.dura); tramo = i; }
  }
  return { x, tramo };
}

function escenaTangente(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="tangente"]');
  let Ac = null, cc = null, cd = null, capa = null, el = null, nombreAcomodo = '', clipC = null, clipD = null;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function panel(g, m, c, marcasY, rotulo) {
    const dentro = make('g', { 'clip-path': `url(#${(m === Ac.curva ? clipC : clipD).id})` }, g);
    rejilla(dentro, m, c, 0.5, 'der-rejilla');
    ejes(dentro, m, c);
    make('rect', { class: 'der-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, g);
    for (const x of [-2, -1, 0, 1, 2]) texto(g, { x: c.X(x), y: m.y1 + 16, class: 'der-marca', 'text-anchor': 'middle' }, numero(x));
    for (const y of marcasY) texto(g, { x: m.x0 - 6, y: c.Y(y) + 4, class: 'der-marca', 'text-anchor': 'end' }, numero(y));
    // El rótulo, arriba y al centro: ahí no pasa la curva (en las orillas de arriba, la parábola sí llega).
    const cx = (m.x0 + m.x1) / 2, w = 7 * rotulo.length + 8;
    make('rect', { class: 'der-fondo', x: cx - w / 2, y: m.y0 + 4, width: w, height: 17 }, g);
    texto(g, { x: cx, y: m.y0 + 16, class: 'der-rotulo', 'text-anchor': 'middle' }, rotulo);
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_T[nombre];
    cc = cuadricula(Ac.curva, VENTANA_C);
    cd = cuadricula(Ac.deriv, VENTANA_D);
    if (capa) capa.remove();
    if (clipC) clipC.defs.remove();
    if (clipD) clipD.defs.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    clipC = recorte(svg, Ac.curva);
    clipD = recorte(svg, Ac.deriv);
    capa = make('g', {}, svg);
    el = {};

    el.marcoG = make('g', { opacity: 0 }, capa);
    panel(el.marcoG, Ac.curva, cc, [0, 1, 2, 3], 'LA CURVA');
    panel(el.marcoG, Ac.deriv, cd, [-2, -1, 0, 1, 2], 'SUS PENDIENTES');

    const grafC = make('g', { 'clip-path': `url(#${clipC.id})` }, capa);
    el.curva = make('path', { class: 'der-curva' }, grafC);
    el.tangente = make('path', { class: 'der-tangente', opacity: 0 }, grafC);
    el.punto = make('circle', { class: 'der-punto', r: R_P, opacity: 0 }, grafC);

    const grafD = make('g', { 'clip-path': `url(#${clipD.id})` }, capa);
    el.rastro = make('path', { class: 'der-curva', opacity: 0 }, grafD);
    el.marcas = PARADAS_T.map(x => make('circle', { class: 'der-punto der-punto--chico', cx: cd.X(x), cy: cd.Y(DF(x)), r: 3.4, opacity: 0 }, grafD));
    el.puntoD = make('circle', { class: 'der-punto', r: R_P, opacity: 0 }, grafD);

    const Lc = Ac.lectura;
    el.funcion = texto(capa, { x: Lc.x, y: Lc.f, class: 'der-fila der-fila--meta', opacity: 0 }, 'f(x) = x²/2');
    el.datos = PARADAS_T.map(x => texto(capa, { x: Lc.x, y: Lc.dato, class: 'der-fila', opacity: 0 }, `en x = ${numero(x)}, pendiente ${numero(DF(x))}`));
    el.derivada = texto(capa, { x: Lc.x, y: Lc.dato, class: 'der-fila der-fila--acento', opacity: 0 }, 'la derivada: f\'(x) = x');
  }

  // La tangente en x: un tramo de largo 2·MEDIO a lo largo de la recta, centrado en el punto.
  function tangenteEn(x) {
    const m = DF(x), dx = MEDIO / Math.hypot(1, m);
    return { xa: x - dx, xb: x + dx, m, x0: x, y0: F(x) };
  }

  function dibuja(tiempo) {
    set(el.marcoG, { opacity: aparece(tiempo, LT.marco, 1.0) });
    const pc = suave((tiempo - LT.curva.inicio) / LT.curva.dura);
    const v = cc.ventana;
    set(el.curva, { d: pc > 0 ? trazo(cc, F, v.x0, v.x0 + (v.x1 - v.x0) * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    set(el.funcion, { opacity: aparece(tiempo, LT.funcion) });

    const { x, tramo } = xEn(tiempo);
    const opT = aparece(tiempo, LT.aparece, 0.7);
    const tg = tangenteEn(x);
    set(el.tangente, {
      d: `M${r2(cc.X(tg.xa))} ${r2(cc.Y(tg.y0 + tg.m * (tg.xa - x)))}L${r2(cc.X(tg.xb))} ${r2(cc.Y(tg.y0 + tg.m * (tg.xb - x)))}`,
      opacity: opT
    });
    const P = { x: cc.X(x), y: cc.Y(F(x)) };
    set(el.punto, { cx: P.x, cy: P.y, opacity: opT });

    // A la derecha: el punto (x, pendiente) y su rastro desde x = −2.
    const D = { x: cd.X(x), y: cd.Y(DF(x)) };
    set(el.puntoD, { cx: D.x, cy: D.y, opacity: opT });
    const x0 = PARADAS_T[0];
    set(el.rastro, { d: x > x0 + 1e-6 ? trazo(cd, DF, x0, x, 60) : 'M0 0', opacity: x > x0 + 1e-6 ? 1 : 0 });
    el.marcas.forEach((nodo, i) => set(nodo, { opacity: aparece(tiempo, LT.paradas[i].punto, 0.4) }));

    // Lo que se lee: la pendiente en cada parada (se va al arrancar el siguiente tramo) y, al final, la derivada.
    el.datos.forEach((nodo, i) => {
      const p = LT.paradas[i];
      const fuera = p.sale !== null ? aparece(tiempo, p.sale - 0.1, 0.4) : aparece(tiempo, LT.derivada - 0.6, 0.4);
      set(nodo, { opacity: Math.min(aparece(tiempo, p.dato, 0.5), 1 - fuera) });
    });
    set(el.derivada, { opacity: aparece(tiempo, LT.derivada, 0.6) });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: cc.K, Kd: cd.K, ventanaC: cc.ventana, ventanaD: cd.ventana, curvaMarco: Ac.curva, derivMarco: Ac.deriv,
      x, tramo, P: { ...P, op: opT, r: R_P }, D: { ...D, op: opT, r: R_P }, tangente: { ...tg, op: opT },
      rastro: el.rastro.getAttribute('d'), curva: el.curva.getAttribute('d')
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LT.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__der = {
    L: LT, ACOMODOS: ACOMODOS_T, PARADAS: PARADAS_T, F, DF, MEDIO,
    acomodo: () => nombreAcomodo, t: () => t,
    Xc: x => cc.X(x), Yc: y => cc.Y(y), Xd: x => cd.X(x), Yd: y => cd.Y(y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LT.fin) { t = Math.min(LT.fin, t + dt); dibuja(t); } },
    still() { t = LT.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { secante: escenaSecante, tangente: escenaTangente };
const scenes = [...document.querySelectorAll('[data-escena-der]')]
  .filter(svg => factories[svg.dataset.escenaDer])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaDer](svg) }));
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
