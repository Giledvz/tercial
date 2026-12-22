/* Escenas de «El teorema del residuo»: dos, cada una en su propio <svg> (data-escena-tr). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__tr la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- La división sintética (data-escena-tr="sintetica") ----------------
   x³ − 3x² − x + 3 entre x − 2, escrita como en la lección: los coeficientes en un renglón, a a la derecha, tras una
   raya vertical; abajo, el renglón de los productos; una raya; y abajo, el resultado.
   1. Aparecen los coeficientes, 1, −3, −1 y 3, uno por uno; luego la raya y el 2.
   2. Se baja el 1: una flechita en el lugar vacío de los productos, y el 1 aparece abajo de la raya.
   3. Tres vueltas, cada una en dos pasos con su pausa: se marca el número de abajo y el 2, y aparece su producto en el
      renglón del medio (1 · 2 = 2); se marca la columna, y aparece la suma abajo (−3 + 2 = −1).
   4. El último número, −3, se enmarca: es el residuo. Los demás, 1, −1 y −3, son el cociente: Q(x) = x² − x − 3.
   A un lado (o abajo, en el celular), cada paso en un renglón, con sus cuentas.

   ---------------- El residuo es una altura (data-escena-tr="altura") ----------------
   La gráfica de P(x) = x³ − 3x² − x + 3, con x de −2 a 4 y y de −5 a 5 (cortada donde se sale), y una recta vertical
   que prueba valores de x. En x = 2 crece la altura de la gráfica, de 0 a −3: el residuo de la otra escena. Luego se
   prueban los divisores de 3: en x = 3, x = 1 y x = −1 la altura es 0 y la gráfica toca el eje x, que queda marcado.
   Al moverse, la recta lleva consigo la altura hasta la curva (el punto siempre va sobre ella). Al final, los tres
   factores: P(x) = (x + 1)(x − 1)(x − 3).

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), lado a lado; en una angosta
   (el celular), uno abajo del otro. Nada se mueve mientras algo aparece o se va, y nada se detiene a medio camino. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto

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
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
// Aparece en «desde» y se va en «hasta».
const ventana = (tiempo, desde, hasta, dura = 0.5) => Math.min(aparece(tiempo, desde, dura), 1 - aparece(tiempo, hasta, dura));
const camino = pts => (pts.length ? 'M' + pts.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') : 'M0 0');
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
const num = v => (v < 0 ? '−' : '') + Math.abs(v);
const par = v => (v < 0 ? '(' + num(v) + ')' : String(v));
const SUP = { 2: '²', 3: '³', 4: '⁴' };
// Un polinomio de la potencia mayor a la menor: «x² − x − 3».
function polinomio(c) {
  const n = c.length - 1;
  let s = '';
  c.forEach((k, i) => {
    if (!k) return;
    const e = n - i, a = Math.abs(k);
    const t = e === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + (e > 1 ? SUP[e] : '');
    s += s ? (k < 0 ? ' − ' : ' + ') + t : (k < 0 ? '−' : '') + t;
  });
  return s;
}

/* El polinomio de las dos escenas y su división entre x − 2. */
const P_COEF = [1, -3, -1, 3];
const A = 2;
const P = x => P_COEF.reduce((s, k) => s * x + k, 0);
function sintetica(c, a) {
  const res = [c[0]], prod = [null];
  for (let i = 1; i < c.length; i++) { prod.push(a * res[i - 1]); res.push(c[i] + prod[i]); }
  return { prod, res };
}
const S = sintetica(P_COEF, A);              // prod: —, 2, −2, −6; res: 1, −1, −3, −3
const Q_COEF = S.res.slice(0, -1), RESIDUO = S.res[S.res.length - 1];
const PROBLEMA = polinomio(P_COEF) + ' entre x − ' + A;

/* ============================ La división sintética ============================ */
// Lo que se dice en cada paso: la primera parte llega con el producto; la segunda, con la suma.
const FILAS_S = [
  ['Coeficientes; a = ' + A + '.'],
  ['Baja el ' + num(P_COEF[0]) + '.'],
  ...[1, 2, 3].map(i => [num(S.res[i - 1]) + ' · ' + par(A) + ' = ' + num(S.prod[i]),
    ' y ' + num(P_COEF[i]) + ' + ' + par(S.prod[i]) + ' = ' + num(S.res[i])]),
  ['Q(x) = ' + polinomio(Q_COEF) + ', R = ' + num(RESIDUO)]
];
const ACOMODOS_S = {
  ancha: { W: 640, H: 284, tam: 30, col: 62, x0: 40, yProblema: 40, yCoef: 106, yProd: 150, yLinea: 168, yRes: 208, yRotulo: 244,
    problema: 17, rotulo: 13, filas: { x: 380, y: [86, 118, 150, 182, 214, 252], tam: 16 } },
  estrecha: { W: 360, H: 410, tam: 26, col: 52, x0: 26, yProblema: 30, yCoef: 88, yProd: 126, yLinea: 142, yRes: 178, yRotulo: 208,
    problema: 15, rotulo: 12.5, filas: { x: 24, y: [250, 277, 304, 331, 358, 392], tam: 15 } }
};

function lineaSintetica() {
  const L = {};
  L.problema = 0.3;
  L.coef = [1.0, 1.4, 1.8, 2.2];
  L.a = 2.9;                                          // la raya y el 2
  L.linea = { inicio: 3.9, dura: 0.8 };
  L.baja = 5.0; L.bajaRes = 5.6;                      // se baja el primero
  // cada vuelta: se marcan el de abajo y a, sale el producto; se marca la columna, sale la suma; pausa
  L.vueltas = [1, 2, 3].map(i => {
    const b = 7.4 + (i - 1) * 5.0;
    return { mult: b, prod: b + 0.7, suma: b + 2.4, res: b + 3.1, fin: b + 4.6 };
  });
  L.residuo = 22.6;
  L.filas = [2.9, 5.0, ...L.vueltas.map(v => [v.prod, v.res]), 22.6];
  L.fin = 25;
  return L;
}
const LS = lineaSintetica();

function escenaSintetica(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="sintetica"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  // el borde derecho de la columna i (los números se alinean a la derecha, como se escriben)
  const xr = i => Ac.x0 + (i + 1) * Ac.col;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_S[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const s = Ac.tam;
    // cada número, dos veces: en el color del texto y en el del nivel (se cruzan al marcarse)
    const numero = (v, x, y, ancla = 'end') => ({
      v,
      n: texto(capa, { x, y, class: 'tr-num', 'font-size': s, 'text-anchor': ancla, opacity: 0 }, num(v)),
      a: texto(capa, { x, y, class: 'tr-num tr-num--acento', 'font-size': s, 'text-anchor': ancla, opacity: 0 }, num(v))
    });
    el.problema = texto(capa, { x: Ac.x0, y: Ac.yProblema, class: 'tr-problema', 'font-size': Ac.problema, opacity: 0 }, PROBLEMA);
    el.coef = P_COEF.map((v, i) => numero(v, xr(i), Ac.yCoef));
    el.prod = S.prod.map((v, i) => (v === null ? null : numero(v, xr(i), Ac.yProd)));
    el.res = S.res.map((v, i) => numero(v, xr(i), Ac.yRes));
    // la raya vertical que separa a, y la raya de abajo de los productos
    const xBarra = xr(P_COEF.length - 1) + 0.5 * s;
    el.xBarra = xBarra;
    el.aNum = numero(A, xBarra + 0.45 * s, Ac.yCoef, 'start');
    el.barra = make('path', { class: 'tr-raya', d: `M${r2(xBarra)} ${r2(Ac.yCoef - 0.95 * s)}V${Ac.yLinea}`, opacity: 0 }, capa);
    el.linea = make('path', { class: 'tr-raya', opacity: 0 }, capa);
    // se baja el primero: una flechita en el lugar vacío de los productos, sin tocar la raya
    const xc = xr(0) - 0.3 * s, y0 = Ac.yCoef + 0.32 * s, y1 = Ac.yLinea - 0.3 * s;
    el.flecha = make('path', { class: 'tr-flecha', d: `M${r2(xc)} ${r2(y0)}V${r2(y1)}M${r2(xc - 5)} ${r2(y1 - 6)}L${r2(xc)} ${r2(y1)}L${r2(xc + 5)} ${r2(y1 - 6)}`, opacity: 0 }, capa);
    // el residuo, enmarcado; y los rótulos de abajo
    const anchoR = 0.6 * s * num(RESIDUO).length, pad = 0.2 * s;
    const xR = xr(P_COEF.length - 1);
    el.caja = make('rect', { class: 'tr-caja', x: xR - anchoR - pad, y: Ac.yRes - 0.82 * s, width: anchoR + 2 * pad, height: 1.04 * s, rx: 4, opacity: 0 }, capa);
    const izqQ = xr(0) - 0.6 * s * num(Q_COEF[0]).length;
    el.rotuloQ = texto(capa, { x: (izqQ + xr(Q_COEF.length - 1)) / 2, y: Ac.yRotulo, class: 'tr-rotulo', 'font-size': Ac.rotulo, 'text-anchor': 'middle', opacity: 0 }, 'cociente');
    el.rotuloR = texto(capa, { x: xR - anchoR / 2, y: Ac.yRotulo, class: 'tr-rotulo tr-rotulo--acento', 'font-size': Ac.rotulo, 'text-anchor': 'middle', opacity: 0 }, 'residuo');
    // los renglones de lo que se dice
    el.filas = FILAS_S.map((f, i) => {
      const nodo = make('text', { x: Ac.filas.x, y: Ac.filas.y[i], class: 'tr-fila' + (i === FILAS_S.length - 1 ? ' tr-fila--acento' : ''), 'font-size': Ac.filas.tam }, capa);
      const partes = f.map(p => { const sp = make('tspan', { 'fill-opacity': 0 }, nodo); sp.textContent = p; return sp; });
      return { nodo, partes };
    });
  }

  // qué tanto está marcado cada número en el instante t (0 a 1). Un número que se acaba de sumar sigue marcado hasta
  // que se multiplica, sin apagarse en medio; el residuo se queda marcado.
  function marcas(tiempo) {
    const m = { coef: P_COEF.map(() => 0), prod: S.prod.map(() => 0), res: S.res.map(() => 0), a: 0 };
    const w = (d, h) => ventana(tiempo, d, h, 0.35);
    const V = LS.vueltas, ult = S.res.length - 1;
    m.coef[0] = w(LS.baja, V[0].mult);
    m.res[0] = w(LS.bajaRes, V[0].suma);
    V.forEach((v, k) => {
      const i = k + 1;
      m.a = Math.max(m.a, w(v.mult, v.suma));
      m.prod[i] = w(v.prod, v.fin);
      m.coef[i] = w(v.suma, v.fin);
      m.res[i] = i < ult ? w(v.res, V[k + 1].suma) : aparece(tiempo, v.res, 0.35);
    });
    return m;
  }

  function dibuja(tiempo) {
    const m = marcas(tiempo);
    const pon = (x, vis, h) => { if (!x) return; set(x.n, { opacity: vis * (1 - h) }); set(x.a, { opacity: vis * h }); };
    set(el.problema, { opacity: aparece(tiempo, LS.problema, 0.7) });
    el.coef.forEach((x, i) => pon(x, aparece(tiempo, LS.coef[i], 0.5), m.coef[i]));
    pon(el.aNum, aparece(tiempo, LS.a, 0.6), m.a);
    set(el.barra, { opacity: aparece(tiempo, LS.a, 0.6) });
    const pl = suave((tiempo - LS.linea.inicio) / LS.linea.dura);
    const xIni = Ac.x0 + 0.1 * Ac.col;
    set(el.linea, { d: `M${r2(xIni)} ${Ac.yLinea}H${r2(xIni + (el.xBarra - xIni) * Math.max(pl, 0.001))}`, opacity: pl > 0 ? 1 : 0 });
    set(el.flecha, { opacity: ventana(tiempo, LS.baja, LS.vueltas[0].mult, 0.5) });
    el.prod.forEach((x, i) => { if (x) pon(x, aparece(tiempo, LS.vueltas[i - 1].prod, 0.5), m.prod[i]); });
    el.res.forEach((x, i) => pon(x, aparece(tiempo, i === 0 ? LS.bajaRes : LS.vueltas[i - 1].res, 0.5), m.res[i]));
    set(el.caja, { opacity: aparece(tiempo, LS.residuo, 0.6) });
    set(el.rotuloQ, { opacity: aparece(tiempo, LS.residuo + 0.4, 0.6) });
    set(el.rotuloR, { opacity: aparece(tiempo, LS.residuo + 0.4, 0.6) });
    el.filas.forEach((f, i) => {
      const cuando = [].concat(LS.filas[i]);
      f.partes.forEach((sp, j) => set(sp, { 'fill-opacity': aparece(tiempo, cuando[j], 0.6) }));
    });
    const op = n => +n.getAttribute('opacity');
    const celda = x => (x ? { s: x.n.textContent, v: x.v, x: +x.n.getAttribute('x'), y: +x.n.getAttribute('y'), op: op(x.n) + op(x.a), marca: op(x.a) } : null);
    foto = {
      t: tiempo, acomodo: nombreAcomodo, xBarra: el.xBarra, yLinea: Ac.yLinea, linea: pl,
      coef: el.coef.map(celda), prod: el.prod.map(celda), res: el.res.map(celda), a: celda(el.aNum),
      flecha: op(el.flecha), caja: op(el.caja), rotulos: [op(el.rotuloQ), op(el.rotuloR)],
      filas: el.filas.map(f => f.partes.map(sp => ({ s: sp.textContent, op: +sp.getAttribute('fill-opacity') })))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LS.fin : 0;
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

  svg.__tr = {
    L: LS, ACOMODOS: ACOMODOS_S, FILAS: FILAS_S, P_COEF, A, S,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LS.fin) { t = Math.min(LS.fin, t + dt); dibuja(t); } },
    still() { t = LS.fin; dibuja(t); }
  };
}

/* ============================ El residuo es una altura ============================ */
const VENTANA = { x0: -2, x1: 4, y0: -5, y1: 5 };
// Donde la curva sale de la ventana (P vale −5 a la izquierda y 5 a la derecha): se busca partiendo a la mitad.
function cruce(objetivo, a, b) {
  let lo = a, hi = b;
  const sube = P(b) > P(a);
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if ((P(m) < objetivo) === sube) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const TRAMO_CURVA = { x0: cruce(VENTANA.y0, -2, -1), x1: cruce(VENTANA.y1, 3, 4) };
const PARADAS = [2, 3, 1, -1];
const RAICES = [3, 1, -1];
const LOGS = [
  'P(2) = ' + num(P(2)) + ': la altura en x = 2',
  'Los divisores de 3: ±1 y ±3.',
  ...RAICES.map(r => 'P(' + num(r) + ') = ' + num(P(r)) + ': x ' + (r > 0 ? '− ' + r : '+ ' + (-r)) + ' es factor.'),
  'P(x) = (x + 1)(x − 1)(x − 3)'
];
const TITULO = 'P(x) = ' + polinomio(P_COEF);
const ACOMODOS_A = {
  ancha: { W: 640, H: 300, panel: { x0: 56, y0: 22, x1: 326, y1: 262 }, titulo: { x: 360, y: 46, ancla: 'start' },
    log: { x: 360, y: [88, 120, 152, 184, 216, 258], tam: 15 } },
  estrecha: { W: 360, H: 500, panel: { x0: 46, y0: 44, x1: 334, y1: 296 }, titulo: { x: 190, y: 26, ancla: 'middle' },
    log: { x: 24, y: [344, 370, 396, 422, 448, 482], tam: 14.5 } }
};
const R_P = 5, R_RAIZ = 8;

function lineaAltura() {
  const L = {};
  L.marco = 0.3; L.titulo = 1.0;
  L.curva = { inicio: 2.0, dura: 2.4 };
  L.sonda = 5.0;                                   // la recta en x = 2
  L.crece = { inicio: 5.6, dura: 1.4 };            // la altura crece de 0 a P(2)
  L.punto = 6.8;
  L.tramos = [{ de: 0, a: 1, inicio: 10.8, dura: 1.6 }, { de: 1, a: 2, inicio: 15.0, dura: 2.4 }, { de: 2, a: 3, inicio: 20.0, dura: 2.4 }];
  L.raices = [12.6, 17.6, 22.6];                   // al detenerse en cada una
  L.logs = [7.0, 9.4, ...L.raices, 25.4];
  L.salida = 24.8;                                 // la recta se va; los tres factores
  L.fin = 28;
  return L;
}
const LA = lineaAltura();

function escenaAltura(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="altura"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', KX = 1, KY = 1;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  const X = x => Ac.panel.x0 + KX * (x - VENTANA.x0), Y = y => Ac.panel.y1 - KY * (y - VENTANA.y0);
  function curva(p) {
    const hasta = TRAMO_CURVA.x0 + (TRAMO_CURVA.x1 - TRAMO_CURVA.x0) * p, pts = [], n = 240;
    for (let i = 0; i <= n; i++) { const x = TRAMO_CURVA.x0 + (hasta - TRAMO_CURVA.x0) * i / n; pts.push([X(x), Y(P(x))]); }
    return camino(pts);
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_A[nombre];
    const m = Ac.panel;
    KX = (m.x1 - m.x0) / (VENTANA.x1 - VENTANA.x0);
    KY = (m.y1 - m.y0) / (VENTANA.y1 - VENTANA.y0);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.marco = make('g', { opacity: 0 }, capa);
    let d = '';
    for (let x = VENTANA.x0 + 1; x < VENTANA.x1; x++) if (x !== 0) d += `M${r2(X(x))} ${m.y0}V${m.y1}`;
    for (let y = VENTANA.y0 + 1; y < VENTANA.y1; y++) if (y !== 0 && y % 2 === 0) d += `M${m.x0} ${r2(Y(y))}H${m.x1}`;
    make('path', { class: 'tr-rejilla', d }, el.marco);
    make('path', { class: 'tr-eje', d: `M${m.x0} ${r2(Y(0))}H${m.x1}M${r2(X(0))} ${m.y0}V${m.y1}` }, el.marco);
    make('rect', { class: 'tr-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, el.marco);
    // los números de los ejes, afuera del cuadro: nada se les encima
    for (const x of [-1, 1, 2, 3]) texto(el.marco, { x: X(x), y: m.y1 + 16, class: 'tr-marca', 'text-anchor': 'middle' }, num(x));
    for (const y of [-4, -2, 2, 4]) texto(el.marco, { x: m.x0 - 7, y: Y(y) + 4, class: 'tr-marca', 'text-anchor': 'end' }, num(y));
    el.titulo = texto(capa, { x: Ac.titulo.x, y: Ac.titulo.y, class: 'tr-titulo', 'text-anchor': Ac.titulo.ancla, opacity: 0 }, TITULO);
    el.curva = make('path', { class: 'tr-curva', opacity: 0 }, capa);
    el.sonda = make('path', { class: 'tr-sonda', opacity: 0 }, capa);
    el.altura = make('path', { class: 'tr-altura', opacity: 0 }, capa);
    el.raices = RAICES.map(r => make('circle', { class: 'tr-raiz', cx: X(r), cy: Y(0), r: R_RAIZ, opacity: 0 }, capa));
    el.punto = make('circle', { class: 'tr-punto', r: R_P, opacity: 0 }, capa);
    el.logs = LOGS.map((s, i) => texto(capa, { x: Ac.log.x, y: Ac.log.y[i], class: 'tr-log' + (i === LOGS.length - 1 ? ' tr-log--acento' : ''), 'font-size': Ac.log.tam, opacity: 0 }, s));
  }

  function dibuja(tiempo) {
    const m = Ac.panel;
    const pc = suave((tiempo - LA.curva.inicio) / LA.curva.dura);
    const { x, tramo } = recorrido(LA.tramos, PARADAS, tiempo);
    const crece = suave((tiempo - LA.crece.inicio) / LA.crece.dura);
    const y = P(x) * crece;                         // la altura: de 0 a P(2) al principio; luego, la de la curva
    const vis = Math.min(aparece(tiempo, LA.sonda, 0.6), 1 - aparece(tiempo, LA.salida, 0.6));
    set(el.marco, { opacity: aparece(tiempo, LA.marco, 1.0) });
    set(el.titulo, { opacity: aparece(tiempo, LA.titulo, 0.7) });
    set(el.curva, { d: pc > 0 ? curva(pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    set(el.sonda, { d: `M${r2(X(x))} ${m.y0}V${m.y1}`, opacity: vis });
    set(el.altura, { d: `M${r2(X(x))} ${r2(Y(0))}V${r2(Y(y))}`, opacity: vis * (Math.abs(y) > 0.02 ? 1 : 0) });
    set(el.punto, { cx: X(x), cy: Y(y), opacity: vis * aparece(tiempo, LA.punto - 1.2, 0.5) });
    el.raices.forEach((c, i) => set(c, { opacity: aparece(tiempo, LA.raices[i], 0.6) }));
    el.logs.forEach((n, i) => set(n, { opacity: aparece(tiempo, LA.logs[i], 0.7) }));
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, KX, KY, panel: m, ventana: VENTANA, curva: pc, x, y, crece, tramo,
      sonda: op(el.sonda), altura: { y0: Y(0), y1: Y(y), op: op(el.altura) },
      punto: { cx: +el.punto.getAttribute('cx'), cy: +el.punto.getAttribute('cy'), op: op(el.punto) },
      raices: el.raices.map((c, i) => ({ r: RAICES[i], cx: +c.getAttribute('cx'), cy: +c.getAttribute('cy'), op: op(c) })),
      logs: el.logs.map(n => ({ s: n.textContent, op: op(n) })), titulo: op(el.titulo)
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LA.fin : 0;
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

  svg.__tr = {
    L: LA, ACOMODOS: ACOMODOS_A, VENTANA, PARADAS, RAICES, LOGS, TITULO, TRAMO_CURVA, P,
    acomodo: () => nombreAcomodo, t: () => t, X: x => X(x), Y: y => Y(y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LA.fin) { t = Math.min(LA.fin, t + dt); dibuja(t); } },
    still() { t = LA.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { sintetica: escenaSintetica, altura: escenaAltura };
const scenes = [...document.querySelectorAll('[data-escena-tr]')]
  .filter(svg => factories[svg.dataset.escenaTr])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaTr](svg) }));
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
