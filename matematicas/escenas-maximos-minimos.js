/* Escenas de «Máximos y mínimos»: dos, cada una en su propio <svg> (data-escena-mm). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__mm la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- La tangente recorre una cúbica (data-escena-mm="tangente") ----------------
   f(x) = x³ − 6x² + 9x = x(x − 3)², en una cuadrícula con la misma escala en los dos ejes (K unidades del dibujo por
   cada 1, igual en x y en y). f'(x) = 3x² − 12x + 9 = 3(x − 1)(x − 3) y f''(x) = 6x − 12.
   1. Aparecen el marco, la cuadrícula y los ejes; la curva se dibuja de izquierda a derecha; luego, f y f'.
   2. La tangente aparece en x = 0 y recorre la curva hasta x = 4. Se detiene en 0, 1, 2, 3 y 4, donde su pendiente es
      9, 0, −3, 0 y 9: la de la cuenta, f'(x). En cada parada, la tabla anota x, la pendiente y lo que hace la curva
      (sube, máximo, baja, mínimo, sube). En x = 1 y en x = 3, la tangente es horizontal. Entre parada y parada avanza
      arrancando y frenando con suavidad: nunca se detiene a medio tramo.
   3. La tangente se va. Se marcan el máximo (1, 4) y el mínimo (3, 0); aparece f''(x) = 6x − 12 y se marca la
      inflexión (2, 2): a la izquierda, la curva es una montaña (f'' < 0), y a la derecha, una taza (f'' > 0).
   La tangente es un tramo centrado en el punto, siempre del mismo largo. Cerca de la inflexión cruza la curva: ahí la
   curva cambia de lado de la tangente, y eso es lo que pasa en una inflexión.

   ---------------- La caja (data-escena-mm="caja") ----------------
   Una lámina cuadrada de 12 cm. Se cortan cuadros de lado x en las esquinas y se doblan las cuatro pestañas: la caja
   tiene base de (12 − 2x) por (12 − 2x) y alto x, y su volumen es V(x) = x(12 − 2x)². V'(x) = (12 − 2x)(12 − 6x): el
   más grande, con x = 2 cm, es 128 cm³.
   1. Aparece la lámina; se marcan con líneas punteadas los cuadros de 1 cm de las esquinas, y se quitan.
   2. Las cuatro pestañas se doblan a la vez hasta quedar paradas. Cada una gira sobre su orilla de la base: dos
      vecinas sólo comparten la esquina de la base y, al final, se juntan por su orilla; no se enciman.
   3. A la derecha, la gráfica de V(x). x crece de 1 a 5 cm y se detiene en 1, 2, 3, 4 y 5: la caja cambia (la base se
      achica y el alto crece) y el volumen se dibuja punto por punto: 100, 128, 108, 64 y 20 cm³. Con cada x se
      recortaría otra lámina; aquí la caja cambia sin desarmarse.
   4. x regresa a 2 cm: ahí la tangente de la gráfica es horizontal y se marca el más grande, 128 cm³.
   La gráfica no tiene la misma escala en los dos ejes: uno mide centímetros y el otro, centímetros cúbicos.
   La caja va en perspectiva caballera: el frente y lo alto, a su tamaño; lo hondo, a 0.6 de su largo y a 45°. Se pinta
   de atrás hacia adelante: la pared de atrás, la izquierda, la base, la derecha y la de enfrente. De cada cara se ve
   la cara de la lámina que da hacia quien mira: la de arriba de la lámina (adentro de la caja) es más oscura que la
   de abajo (afuera); el cambio ocurre cuando la pestaña se ve de canto, así que no se nota.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), la tabla o la gráfica van a
   la derecha; en una angosta (el celular), abajo. Las escenas no miden su texto: todo va anclado a una orilla o al
   centro, con aire. */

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
  const id = 'mm-marco-' + (++serie);
  const defs = make('defs', {}, svg);
  const cp = make('clipPath', { id }, defs);
  make('rect', { x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, cp);
  return { id, defs };
}
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const numero = v => (v < 0 ? MIN : '') + String(Math.abs(v));
const comoNumero = s => Number(String(s).replace(MIN, '-'));

// Una cuadrícula con la misma escala: K unidades del dibujo por cada 1, y la ventana en unidades.
function cuadricula(m, ventana) {
  const K = (m.x1 - m.x0) / (ventana.x1 - ventana.x0);
  const y1 = ventana.y0 + (m.y1 - m.y0) / K;
  return {
    K, KX: K, KY: K, ventana: { ...ventana, y1 },
    X: x => m.x0 + K * (x - ventana.x0),
    Y: y => m.y1 - K * (y - ventana.y0)
  };
}
// Una cuadrícula con una escala en cada eje (la gráfica del volumen: centímetros y centímetros cúbicos).
function escalas(m, ventana) {
  const KX = (m.x1 - m.x0) / (ventana.x1 - ventana.x0), KY = (m.y1 - m.y0) / (ventana.y1 - ventana.y0);
  return { KX, KY, ventana, X: x => m.x0 + KX * (x - ventana.x0), Y: y => m.y1 - KY * (y - ventana.y0) };
}
function rejilla(g, m, c, pasoX, pasoY, clase) {
  let d = '';
  const v = c.ventana;
  for (let x = Math.ceil(v.x0 / pasoX - 1e-9) * pasoX; x <= v.x1 + 1e-9; x += pasoX) d += `M${r2(c.X(x))} ${m.y0}V${m.y1}`;
  for (let y = Math.ceil(v.y0 / pasoY - 1e-9) * pasoY; y <= v.y1 + 1e-9; y += pasoY) d += `M${m.x0} ${r2(c.Y(y))}H${m.x1}`;
  return make('path', { class: clase, d }, g);
}
function ejes(g, m, c) {
  const v = c.ventana;
  let d = '';
  if (v.y0 < 0 && v.y1 > 0) d += `M${m.x0} ${r2(c.Y(0))}H${m.x1}`;
  if (v.x0 < 0 && v.x1 > 0) d += `M${r2(c.X(0))} ${m.y0}V${m.y1}`;
  return make('path', { class: 'mm-eje', d: d || 'M0 0' }, g);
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
// De parada en parada, arrancando y frenando con suavidad: el valor en el instante t.
function recorrido(tramos, paradas, tiempo) {
  let x = paradas[0], tramo = -1;
  for (let i = 0; i < tramos.length; i++) {
    const tr = tramos[i];
    if (tiempo >= tr.inicio + tr.dura) x = paradas[tr.a];
    else if (tiempo >= tr.inicio) { x = paradas[tr.de] + (paradas[tr.a] - paradas[tr.de]) * suave((tiempo - tr.inicio) / tr.dura); tramo = i; }
  }
  return { x, tramo };
}

/* ============================ La tangente recorre la cúbica ============================ */
const F = x => x * x * x - 6 * x * x + 9 * x;
const DF = x => 3 * x * x - 12 * x + 9;
const D2F = x => 6 * x - 12;
const PARADAS_T = [0, 1, 2, 3, 4];
const FILAS_T = [
  { x: '0', m: '9', dice: 'sube' },
  { x: '1', m: '0', dice: 'máximo' },
  { x: '2', m: '−3', dice: 'baja' },
  { x: '3', m: '0', dice: 'mínimo' },
  { x: '4', m: '9', dice: 'sube' }
];
const MAXIMO = { x: 1, y: 4 }, MINIMO = { x: 3, y: 0 }, INFLEXION = { x: 2, y: 2 };
// La tabla dice lo que da la cuenta, y los puntos marcados son los de la cuenta: se comprueba al cargar.
FILAS_T.forEach((f, i) => {
  const x = PARADAS_T[i], m = DF(x), antes = DF(x - 0.01), despues = DF(x + 0.01);
  const dice = m > 0 ? 'sube' : m < 0 ? 'baja' : antes > 0 && despues < 0 ? 'máximo' : antes < 0 && despues > 0 ? 'mínimo' : 'ninguno';
  if (comoNumero(f.x) !== x || comoNumero(f.m) !== m || f.dice !== dice) throw new Error('máximos y mínimos: la tabla de la tangente no dice lo que da la cuenta');
});
if (F(MAXIMO.x) !== MAXIMO.y || DF(MAXIMO.x) !== 0 || !(D2F(MAXIMO.x) < 0)) throw new Error('máximos y mínimos: el máximo no es el de la cuenta');
if (F(MINIMO.x) !== MINIMO.y || DF(MINIMO.x) !== 0 || !(D2F(MINIMO.x) > 0)) throw new Error('máximos y mínimos: el mínimo no es el de la cuenta');
if (F(INFLEXION.x) !== INFLEXION.y || D2F(INFLEXION.x) !== 0 || !(D2F(INFLEXION.x - 0.01) < 0 && D2F(INFLEXION.x + 0.01) > 0)) {
  throw new Error('máximos y mínimos: la inflexión no es la de la cuenta');
}
const punto = p => `(${numero(p.x)}, ${numero(p.y)})`;
// Los letreros de la curva: en x, y de la cuenta, corridos dx y dy unidades del dibujo (renglón por renglón).
const NOTAS_T = [
  { id: 'maximo', p: MAXIMO, ancla: 'middle', dx: 0, lineas: [['máximo', -29], [punto(MAXIMO), -12.5]] },
  { id: 'minimo', p: MINIMO, ancla: 'middle', dx: 0, lineas: [['mínimo', 20], [punto(MINIMO), 36.5]] },
  { id: 'inflexion', p: INFLEXION, ancla: 'end', dx: -9, lineas: [['inflexión', 18], [punto(INFLEXION), 34.5]] }
];
// Las dos formas de la curva, cada una en su lado de la inflexión, adentro de su arco.
const REGIONES_T = [{ texto: 'montaña', x: 1.1, y: 2.35 }, { texto: 'taza', x: 3, y: 0.9 }];
REGIONES_T.forEach(r => {
  const lado = Math.sign(D2F(r.x));
  if ((r.texto === 'montaña' && lado !== -1) || (r.texto === 'taza' && lado !== 1)) throw new Error('máximos y mínimos: la forma de la curva no es la de f\'\'');
});
const VENTANA_T = { x0: -0.5, x1: 4.5, y0: -1 };
const MEDIO = 1.2;   // media tangente, en unidades a lo largo de la recta
const ACOMODOS_T = {
  ancha: {
    W: 640, H: 340, m: { x0: 44, x1: 294, y0: 14, y1: 314 },
    panel: { x: 322, funcion: 30, f: 54, df: 78, tangente: 112, cab: 136, filas: [160, 184, 208, 232, 256], segunda: 290, d2f: 314 },
    cols: [322, 372, 470]
  },
  estrecha: {
    W: 360, H: 676, m: { x0: 48, x1: 318, y0: 12, y1: 336 },
    panel: { x: 24, funcion: 384, f: 408, df: 432, tangente: 464, cab: 488, filas: [512, 536, 560, 584, 608], segunda: 640, d2f: 664 },
    cols: [24, 80, 190]
  }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_T)) {
  if (Math.abs(cuadricula(Ac.m, VENTANA_T).ventana.y1 - 5) > 1e-9) throw new Error('máximos y mínimos: la ventana de la tangente no es la que dice (' + nombre + ')');
}
// La curva se dibuja sólo donde cabe en la ventana: desde donde entra por abajo (f = −1) hasta donde sale por arriba
// (f = 5). Así el trazo no tiene pedazos escondidos por el recorte y el lápiz pinta desde el primer instante.
function cruce(f, y, a, b) {   // f sube de a a b y pasa una sola vez por y
  for (let i = 0; i < 60; i++) { const medio = (a + b) / 2; if (f(medio) < y) a = medio; else b = medio; }
  return (a + b) / 2;
}
if (!(F(VENTANA_T.x0) < VENTANA_T.y0 && F(0) > VENTANA_T.y0 && F(4) < 5 && F(VENTANA_T.x1) > 5)) throw new Error('máximos y mínimos: la curva no entra y sale de la ventana donde se espera');
const XA_T = cruce(F, VENTANA_T.y0, VENTANA_T.x0, 0), XB_T = cruce(F, 5, 4, VENTANA_T.x1);
for (let i = 0; i <= 400; i++) {
  const y = F(XA_T + (XB_T - XA_T) * i / 400);
  if (y < VENTANA_T.y0 - 1e-9 || y > 5 + 1e-9) throw new Error('máximos y mínimos: la curva se sale de la ventana entre sus orillas');
}
const R_P = 4.2, R_CHICO = 3.2;

function lineaTangente() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: 2.6 }; L.funcion = t + 0.4; t += 2.8;
  L.derivada = t; t += 1.4;
  for (let i = 0; i < PARADAS_T.length; i++) {
    if (i === 0) { L.aparece = t; L.cab = t; t += 0.8; }
    else { L.tramos.push({ de: i - 1, a: i, inicio: t, dura: 3.2 }); t += 3.2; }
    L.paradas.push({ i, llega: t, punto: t + 0.2, fila: t + 0.3 });
    t += 3.0;
  }
  L.apaga = { inicio: t, dura: 0.9 }; t += 1.1;
  L.extremos = t; t += 1.8;
  L.segunda = t; t += 1.6;
  L.inflexion = t; L.concavidad = t + 0.8; t += 3.8;
  L.fin = t;
  return L;
}
const LT = lineaTangente();

function escenaTangente(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="tangente"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '', clip = null;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_T[nombre];
    c = cuadricula(Ac.m, VENTANA_T);
    if (capa) capa.remove();
    if (clip) clip.defs.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    clip = recorte(svg, Ac.m);
    capa = make('g', {}, svg);
    el = {};
    const m = Ac.m, P = Ac.panel;

    el.marcoG = make('g', { opacity: 0 }, capa);
    const dentro = make('g', { 'clip-path': `url(#${clip.id})` }, el.marcoG);
    rejilla(dentro, m, c, 1, 1, 'mm-rejilla');
    ejes(dentro, m, c);
    make('rect', { class: 'mm-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, el.marcoG);
    for (const x of [0, 1, 2, 3, 4]) texto(el.marcoG, { x: c.X(x), y: m.y1 + 16, class: 'mm-marca', 'text-anchor': 'middle' }, String(x));
    for (const y of [0, 1, 2, 3, 4]) texto(el.marcoG, { x: m.x0 - 6, y: c.Y(y) + 4, class: 'mm-marca', 'text-anchor': 'end' }, String(y));
    texto(el.marcoG, { x: m.x1, y: m.y1 + 16, class: 'mm-marca mm-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.marcoG, { x: m.x0 - 6, y: m.y0 + 10, class: 'mm-marca mm-marca--letra', 'text-anchor': 'end' }, 'y');

    const graf = make('g', { 'clip-path': `url(#${clip.id})` }, capa);
    el.curva = make('path', { class: 'mm-curva' }, graf);
    el.marcas = PARADAS_T.map(x => make('circle', { class: 'mm-punto mm-punto--chico', cx: c.X(x), cy: c.Y(F(x)), r: R_CHICO, opacity: 0 }, graf));
    el.tangente = make('path', { class: 'mm-tangente', opacity: 0 }, graf);
    el.punto = make('circle', { class: 'mm-punto', r: R_P, opacity: 0 }, graf);
    el.notas = NOTAS_T.map(n => {
      const g = make('g', { opacity: 0 }, capa);
      make('circle', { class: 'mm-punto', cx: c.X(n.p.x), cy: c.Y(n.p.y), r: R_P }, g);
      n.lineas.forEach(([s, dy]) => texto(g, { x: c.X(n.p.x) + n.dx, y: c.Y(n.p.y) + dy, class: 'mm-nota', 'text-anchor': n.ancla }, s));
      return g;
    });
    el.regiones = REGIONES_T.map(r => texto(capa, { x: c.X(r.x), y: c.Y(r.y), class: 'mm-nota mm-nota--forma', 'text-anchor': 'middle', opacity: 0 }, r.texto));

    const rot = (x, y, s) => texto(capa, { x, y, class: 'mm-rotulo', opacity: 0 }, s);
    const fila = (x, y, s, clase) => texto(capa, { x, y, class: 'mm-fila' + (clase ? ' ' + clase : ''), opacity: 0 }, s);
    el.rotFuncion = rot(P.x, P.funcion, 'LA FUNCIÓN');
    el.funcion = fila(P.x, P.f, 'f(x) = x³ − 6x² + 9x');
    el.derivada = fila(P.x, P.df, 'f\'(x) = 3(x − 1)(x − 3)', 'mm-fila--meta');
    el.rotTangente = rot(P.x, P.tangente, 'LA TANGENTE');
    el.cab = ['x', 'pendiente', 'la curva'].map((s, j) => fila(Ac.cols[j], P.cab, s, 'mm-fila--meta'));
    el.filas = FILAS_T.map((f, i) => [f.x, f.m, f.dice].map((s, j) => fila(Ac.cols[j], P.filas[i], s, j === 2 && (f.dice === 'máximo' || f.dice === 'mínimo') ? 'mm-fila--acento' : '')));
    el.rotSegunda = rot(P.x, P.segunda, 'LA SEGUNDA DERIVADA');
    el.segunda = fila(P.x, P.d2f, 'f\'\'(x) = 6x − 12');
  }

  // La tangente en x: un tramo de largo 2·MEDIO a lo largo de la recta, centrado en el punto.
  function tangenteEn(x) {
    const m = DF(x), dx = MEDIO / Math.hypot(1, m);
    return { xa: x - dx, xb: x + dx, m, x0: x, y0: F(x) };
  }

  function dibuja(tiempo) {
    set(el.marcoG, { opacity: aparece(tiempo, LT.marco, 1.0) });
    const pc = suave((tiempo - LT.curva.inicio) / LT.curva.dura);
    set(el.curva, { d: pc > 0 ? trazo(c, F, XA_T, XA_T + (XB_T - XA_T) * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });

    const { x, tramo } = recorrido(LT.tramos, PARADAS_T, tiempo);
    const opT = Math.min(aparece(tiempo, LT.aparece, 0.7), 1 - aparece(tiempo, LT.apaga.inicio, LT.apaga.dura));
    const tg = tangenteEn(x);
    set(el.tangente, {
      d: `M${r2(c.X(tg.xa))} ${r2(c.Y(tg.y0 + tg.m * (tg.xa - x)))}L${r2(c.X(tg.xb))} ${r2(c.Y(tg.y0 + tg.m * (tg.xb - x)))}`,
      opacity: opT
    });
    const P = { x: c.X(x), y: c.Y(F(x)) };
    set(el.punto, { cx: P.x, cy: P.y, opacity: opT });
    el.marcas.forEach((nodo, i) => set(nodo, { opacity: aparece(tiempo, LT.paradas[i].punto, 0.4) }));

    const op = (nodo, desde, dura) => set(nodo, { opacity: aparece(tiempo, desde, dura) });
    op(el.rotFuncion, LT.funcion);
    op(el.funcion, LT.funcion + 0.2);
    op(el.derivada, LT.derivada, 0.6);
    op(el.rotTangente, LT.cab);
    el.cab.forEach(nodo => op(nodo, LT.cab + 0.3));
    el.filas.forEach((f, i) => f.forEach((nodo, j) => op(nodo, LT.paradas[i].fila + 0.3 * j)));
    op(el.notas[0], LT.extremos, 0.6);
    op(el.notas[1], LT.extremos + 0.5, 0.6);
    op(el.notas[2], LT.inflexion, 0.6);
    op(el.rotSegunda, LT.segunda);
    op(el.segunda, LT.segunda + 0.3);
    el.regiones.forEach((nodo, i) => op(nodo, LT.concavidad + 0.5 * i, 0.6));

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: c.K, ventana: c.ventana, marco: Ac.m, x, tramo,
      P: { ...P, op: opT, r: R_P }, tangente: { ...tg, op: opT }, curva: el.curva.getAttribute('d'),
      marcas: el.marcas.map((n, i) => ({ x: PARADAS_T[i], cx: +n.getAttribute('cx'), cy: +n.getAttribute('cy'), r: R_CHICO, op: +n.getAttribute('opacity') })),
      notas: NOTAS_T.map((n, i) => ({ id: n.id, x: n.p.x, y: n.p.y, cx: c.X(n.p.x), cy: c.Y(n.p.y), r: R_P, op: +el.notas[i].getAttribute('opacity'), textos: n.lineas.map(l => l[0]) })),
      filas: el.filas.map(f => f.map(n => ({ s: n.textContent, op: +n.getAttribute('opacity') })))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LT.fin : 0;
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

  svg.__mm = {
    L: LT, ACOMODOS: ACOMODOS_T, VENTANA: VENTANA_T, PARADAS: PARADAS_T, FILAS: FILAS_T, NOTAS: NOTAS_T, REGIONES: REGIONES_T,
    F, DF, D2F, MEDIO, MAXIMO, MINIMO, INFLEXION,
    acomodo: () => nombreAcomodo, t: () => t, X: x => c.X(x), Y: y => c.Y(y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LT.fin) { t = Math.min(LT.fin, t + dt); dibuja(t); } },
    still() { t = LT.fin; dibuja(t); }
  };
}

/* ============================ La caja ============================ */
const LADO = 12;
const V = x => x * (LADO - 2 * x) ** 2;
const DV = x => (LADO - 2 * x) * (LADO - 6 * x);
const PARADAS_C = [1, 2, 3, 4, 5];
const VOLUMENES = [100, 128, 108, 64, 20];
const X_MAX = 2, V_MAX = 128;
// Los volúmenes de la tabla son los de la cuenta, y el más grande es el de x = 2: se comprueba al cargar.
PARADAS_C.forEach((x, i) => { if (V(x) !== VOLUMENES[i] || x * (LADO - 2 * x) * (LADO - 2 * x) !== VOLUMENES[i]) throw new Error('máximos y mínimos: el volumen de la caja no es el de la cuenta'); });
if (DV(X_MAX) !== 0 || V(X_MAX) !== V_MAX) throw new Error('máximos y mínimos: el máximo de la caja no es el de la cuenta');
for (let i = 1; i < 6000; i++) { const x = i / 1000; if (V(x) > V_MAX + 1e-9) throw new Error('máximos y mínimos: hay una caja más grande que la de x = 2'); }
const FILAS_C = PARADAS_C.map(x => {
  const b = LADO - 2 * x;
  return { x, b, v: V(x), medidas: `x = ${x} cm: base de ${b} cm por ${b} cm`, volumen: `V = ${x} · ${b} · ${b} = ${V(x)} cm³` };
});
const VENTANA_V = { x0: 0, x1: 6, y0: 0, y1: 150 };
const HONDO = 0.6, ANGULO = Math.PI / 4;   // perspectiva caballera: lo hondo, a 0.6 de su largo y a 45°
const QC = HONDO * Math.cos(ANGULO), QS = HONDO * Math.sin(ANGULO);
const MEDIA_TANGENTE_V = 0.9;   // en centímetros, a cada lado del máximo
const ACOMODOS_C = {
  ancha: {
    W: 640, H: 340, caja: { s: 17.5, ox: 6, oy: 232 },
    filas: { x: 8, lamina: 262, medidas: 286, volumen: 310 },
    graf: { x0: 380, x1: 626, y0: 26, y1: 246 }, gfilas: { formula: 304, final: 328 }
  },
  estrecha: {
    W: 360, H: 626, caja: { s: 19, ox: 18, oy: 178 },
    filas: { x: 18, lamina: 206, medidas: 230, volumen: 254 },
    graf: { x0: 62, x1: 338, y0: 300, y1: 530 }, gfilas: { formula: 588, final: 612 }
  }
};

function lineaCaja() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.hoja = t; L.lamina = t + 0.3; t += 1.4;
  L.marca = t; t += 1.6;          // se marcan los cuadros de las esquinas
  L.corte = t; t += 1.4;          // se quitan
  L.doblez = { inicio: t, dura: 3.2 }; t += 3.6;
  L.grafica = t; L.formula = t + 0.4; t += 1.4;
  for (let i = 0; i < PARADAS_C.length; i++) {
    if (i > 0) { L.tramos.push({ de: i - 1, a: i, inicio: t, dura: 2.8 }); t += 2.8; }
    L.paradas.push({ i, llega: t, punto: t + 0.2, fila: t + 0.3 });
    t += 2.6;
  }
  L.vuelta = { de: PARADAS_C.length - 1, a: PARADAS_C.indexOf(X_MAX), inicio: t, dura: 3.6 };
  L.tramos.push(L.vuelta); t += 3.6;
  L.regreso = { llega: t, fila: t + 0.3 };
  L.maximo = t + 0.5; L.final = t + 1.3; t += 4.4;
  L.fin = t;
  return L;
}
const LC = lineaCaja();

// Las piezas de la lámina en el espacio (u, v en la lámina; z hacia arriba), con cuadros de lado x y las pestañas
// dobladas un ángulo phi (0: planas; 90°: paradas).
function piezas(x, phi) {
  const a = x, b = LADO - x, co = Math.cos(phi), se = Math.sin(phi);
  return {
    atras: [[a, b, 0], [b, b, 0], [b, b + x * co, x * se], [a, b + x * co, x * se]],
    izquierda: [[a, a, 0], [a, b, 0], [a - x * co, b, x * se], [a - x * co, a, x * se]],
    base: [[a, a, 0], [b, a, 0], [b, b, 0], [a, b, 0]],
    derecha: [[b, a, 0], [b, b, 0], [b + x * co, b, x * se], [b + x * co, a, x * se]],
    frente: [[a, a, 0], [b, a, 0], [b, a - x * co, x * se], [a, a - x * co, x * se]]
  };
}
const ORDEN = ['atras', 'izquierda', 'base', 'derecha', 'frente'];
// La cara de arriba de la lámina (la de adentro de la caja), vista desde quien mira, para cada pieza.
// Quien mira está hacia (QC, −1, QS): u más, v menos (al frente) y z más.
function seVeAdentro(nombre, phi) {
  const se = Math.sin(phi), co = Math.cos(phi);
  const n = { atras: [0, -se, co], izquierda: [se, 0, co], base: [0, 0, 1], derecha: [-se, 0, co], frente: [0, se, co] }[nombre];
  return n[0] * QC - n[1] + n[2] * QS > 0;
}
function esquinas(x) {
  const a = x, b = LADO - x, L = LADO;
  return [[[0, 0], [a, 0], [a, a], [0, a]], [[b, 0], [L, 0], [L, a], [b, a]], [[b, b], [L, b], [L, L], [b, L]], [[0, b], [a, b], [a, L], [0, L]]];
}
// Las líneas de corte: de cada cuadro de la esquina, los dos lados que no son orilla de la lámina.
function cortes(x) {
  const a = x, b = LADO - x, L = LADO;
  return [[[a, 0], [a, a], [0, a]], [[b, 0], [b, a], [L, a]], [[L, b], [b, b], [b, L]], [[a, L], [a, b], [0, b]]];
}

function escenaCaja(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="caja"]');
  let Ac = null, cv = null, capa = null, el = null, nombreAcomodo = '', clip = null;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  // De la lámina (u, v, z) al dibujo.
  const proyecta = ([u, v, z]) => [Ac.caja.ox + Ac.caja.s * (u + QC * v), Ac.caja.oy - Ac.caja.s * (QS * v + z)];
  const camino = pts => 'M' + pts.map(p => { const [X, Y] = proyecta(p); return r2(X) + ' ' + r2(Y); }).join('L') + 'Z';

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_C[nombre];
    cv = escalas(Ac.graf, VENTANA_V);
    if (capa) capa.remove();
    if (clip) clip.defs.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    clip = recorte(svg, Ac.graf);
    capa = make('g', {}, svg);
    el = {};
    const g = Ac.graf, Fi = Ac.filas;

    // La caja: la lámina entera, sus esquinas, las líneas de corte (punteadas; se van con los cuadros que se quitan) y
    // las cinco piezas, de atrás hacia adelante.
    el.hoja = make('path', { class: 'mm-cara mm-cara--dentro', d: camino([[0, 0, 0], [LADO, 0, 0], [LADO, LADO, 0], [0, LADO, 0]]), opacity: 0 }, capa);
    el.esquinas = make('g', { opacity: 0 }, capa);
    el.esquinasP = esquinas(PARADAS_C[0]).map(q => make('path', { class: 'mm-cara mm-cara--dentro', d: camino(q.map(([u, v]) => [u, v, 0])) }, el.esquinas));
    el.piezas = {};
    el.cortes = make('path', { class: 'mm-corte', opacity: 0 }, capa);
    for (const n of ORDEN) el.piezas[n] = make('path', { class: 'mm-cara', 'data-pieza': n, opacity: 0 }, capa);

    const fila = (x, y, s, clase) => texto(capa, { x, y, class: 'mm-fila' + (clase ? ' ' + clase : ''), opacity: 0 }, s);
    el.lamina = fila(Fi.x, Fi.lamina, 'lámina cuadrada de 12 cm', 'mm-fila--meta');
    el.medidas = FILAS_C.map(f => fila(Fi.x, Fi.medidas, f.medidas));
    el.volumen = FILAS_C.map(f => fila(Fi.x, Fi.volumen, f.volumen));

    // La gráfica del volumen.
    el.grafG = make('g', { opacity: 0 }, capa);
    const dentro = make('g', { 'clip-path': `url(#${clip.id})` }, el.grafG);
    rejilla(dentro, g, cv, 1, 25, 'mm-rejilla');
    make('rect', { class: 'mm-marco', x: g.x0, y: g.y0, width: g.x1 - g.x0, height: g.y1 - g.y0 }, el.grafG);
    for (let x = 0; x <= 6; x++) texto(el.grafG, { x: cv.X(x), y: g.y1 + 16, class: 'mm-marca', 'text-anchor': 'middle' }, String(x));
    for (const v of [0, 50, 100, 150]) texto(el.grafG, { x: g.x0 - 6, y: cv.Y(v) + 4, class: 'mm-marca', 'text-anchor': 'end' }, String(v));
    texto(el.grafG, { x: g.x0, y: g.y0 - 8, class: 'mm-marca', 'text-anchor': 'start' }, 'V (cm³)');
    texto(el.grafG, { x: g.x1, y: g.y1 + 34, class: 'mm-marca', 'text-anchor': 'end' }, 'x (cm)');
    el.formula = fila(g.x0, Ac.gfilas.formula, 'V(x) = x(12 − 2x)²', 'mm-fila--meta');

    const graf = make('g', { 'clip-path': `url(#${clip.id})` }, capa);
    el.trazo = make('path', { class: 'mm-curva', opacity: 0 }, graf);
    el.tangente = make('path', { class: 'mm-tangente', opacity: 0 }, graf);
    el.marcas = PARADAS_C.map(x => make('circle', { class: 'mm-punto mm-punto--chico', cx: cv.X(x), cy: cv.Y(V(x)), r: R_CHICO, opacity: 0 }, graf));
    el.punto = make('circle', { class: 'mm-punto', r: R_P, opacity: 0 }, graf);
    el.maximo = texto(capa, { x: cv.X(X_MAX), y: cv.Y(V_MAX) - 12, class: 'mm-nota', 'text-anchor': 'middle', opacity: 0 }, 'máximo');
    el.final = fila(g.x0, Ac.gfilas.final, 'el más grande: 128 cm³', 'mm-fila--acento');
  }

  function dibuja(tiempo) {
    const { x, tramo } = recorrido(LC.tramos, PARADAS_C, tiempo);
    const phi = (Math.PI / 2) * suave((tiempo - LC.doblez.inicio) / LC.doblez.dura);
    const cortada = tiempo >= LC.corte;

    // La lámina entera, hasta el corte; luego, las piezas (y las esquinas, que se desvanecen).
    set(el.hoja, { opacity: cortada ? 0 : aparece(tiempo, LC.hoja, 0.9) });
    set(el.esquinas, { opacity: cortada ? 1 - aparece(tiempo, LC.corte, 0.9) : 0 });
    // Las líneas de corte: se marcan sobre la lámina y se van con los cuadros que se quitan.
    set(el.cortes, {
      d: cortes(x).map(c3 => 'M' + c3.map(([u, v]) => proyecta([u, v, 0]).map(r2).join(' ')).join('L')).join(''),
      opacity: Math.min(aparece(tiempo, LC.marca, 0.8), 1 - aparece(tiempo, LC.corte, 0.9))
    });
    const pz = piezas(x, phi);
    const caras = {};
    for (const n of ORDEN) {
      const adentro = seVeAdentro(n, phi);
      set(el.piezas[n], { d: camino(pz[n]), class: 'mm-cara' + (adentro ? ' mm-cara--dentro' : ''), opacity: cortada ? 1 : 0 });
      caras[n] = { p3: pz[n], p2: pz[n].map(proyecta), adentro };
    }

    const op = (nodo, desde, dura) => set(nodo, { opacity: aparece(tiempo, desde, dura) });
    op(el.lamina, LC.lamina);
    // Lo que se lee en cada parada: entra al llegar y se va al arrancar el siguiente tramo. La de x = 2 vuelve al final.
    FILAS_C.forEach((f, i) => {
      const p = LC.paradas[i];
      const sale = i + 1 < LC.paradas.length ? LC.tramos[i].inicio : LC.vuelta.inicio;
      let o = Math.min(aparece(tiempo, p.fila), 1 - aparece(tiempo, sale - 0.1, 0.4));
      if (f.x === X_MAX) o = Math.max(o, aparece(tiempo, LC.regreso.fila));
      set(el.medidas[i], { opacity: o });
      set(el.volumen[i], { opacity: Math.min(o, aparece(tiempo, (f.x === X_MAX && tiempo >= LC.regreso.llega ? LC.regreso.fila : p.fila) + 0.3)) });
    });

    op(el.grafG, LC.grafica, 0.9);
    op(el.formula, LC.formula);
    const inicio = LC.paradas[0].llega;
    const hasta = tiempo >= LC.vuelta.inicio ? PARADAS_C[PARADAS_C.length - 1] : x;
    const hayTrazo = tiempo >= inicio && hasta > PARADAS_C[0] + 1e-6;
    set(el.trazo, { d: hayTrazo ? trazo(cv, V, PARADAS_C[0], hasta, 120) : 'M0 0', opacity: hayTrazo ? 1 : 0 });
    const opP = aparece(tiempo, inicio, 0.5);
    const Pv = { x: cv.X(x), y: cv.Y(V(x)) };
    set(el.punto, { cx: Pv.x, cy: Pv.y, opacity: opP });
    el.marcas.forEach((nodo, i) => op(nodo, LC.paradas[i].punto, 0.4));
    const pt = suave((tiempo - LC.maximo) / 0.9);
    const xa = X_MAX - MEDIA_TANGENTE_V * pt, xb = X_MAX + MEDIA_TANGENTE_V * pt;
    set(el.tangente, { d: pt > 0 ? `M${r2(cv.X(xa))} ${r2(cv.Y(V_MAX))}L${r2(cv.X(xb))} ${r2(cv.Y(V_MAX))}` : 'M0 0', opacity: pt > 0 ? 1 : 0 });
    op(el.maximo, LC.maximo + 0.4, 0.6);
    op(el.final, LC.final, 0.6);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, x, tramo, phi, cortada, caja: { ...Ac.caja, QC, QS }, caras, graf: Ac.graf, ventanaV: VENTANA_V,
      KX: cv.KX, KY: cv.KY, punto: { ...Pv, op: opP, r: R_P }, trazo: el.trazo.getAttribute('d'), hasta: hayTrazo ? hasta : null,
      tangente: pt > 0 ? { xa, xb, v: V_MAX } : null,
      marcas: el.marcas.map((n, i) => ({ x: PARADAS_C[i], cx: +n.getAttribute('cx'), cy: +n.getAttribute('cy'), r: R_CHICO, op: +n.getAttribute('opacity') })),
      filas: FILAS_C.map((f, i) => ({ x: f.x, medidas: el.medidas[i].textContent, volumen: el.volumen[i].textContent, op: +el.medidas[i].getAttribute('opacity'), opV: +el.volumen[i].getAttribute('opacity') }))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LC.fin : 0;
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

  svg.__mm = {
    L: LC, ACOMODOS: ACOMODOS_C, VENTANA: VENTANA_V, PARADAS: PARADAS_C, FILAS: FILAS_C, LADO, V, DV, X_MAX, V_MAX, QC, QS,
    acomodo: () => nombreAcomodo, t: () => t, X: x => cv.X(x), Y: v => cv.Y(v),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LC.fin) { t = Math.min(LC.fin, t + dt); dibuja(t); } },
    still() { t = LC.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { tangente: escenaTangente, caja: escenaCaja };
const scenes = [...document.querySelectorAll('[data-escena-mm]')]
  .filter(svg => factories[svg.dataset.escenaMm])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaMm](svg) }));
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
