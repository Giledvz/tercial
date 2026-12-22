/* Escenas de «La continuidad»: dos, cada una en su propio <svg> (data-escena-cnt). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__cnt la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- El lápiz que no se levanta (data-escena-cnt="lapiz") ----------------
   Cuatro gráficas con la misma ventana (x de −1 a 5, y de −1 a 5), la misma escala en los dos ejes y el mismo punto,
   x = 2:
     · continua:  f(x) = 4 − x;
     · un hoyo:   f(x) = (x² − 2x)/(x − 2), que vale x salvo en x = 2 (ahí da 0/0): un círculo vacío en (2, 2);
     · un salto:  f(x) = x + 1 si x < 2, x − 2 si x ≥ 2: círculo vacío en (2, 3) y punto lleno en (2, 0), que es f(2);
     · una asíntota: f(x) = 1/(x − 2) + 2, con la recta x = 2 punteada. La rama de la izquierda baja hasta la orilla de
       abajo de la ventana en x = 5/3 (ahí vale −1) y la de la derecha entra por la orilla de arriba en x = 7/3 (vale 5):
       las dos se cortan justo en la orilla, calculado, y nada se dibuja fuera.
   1. Aparecen los cuatro marcos (desde el primer cuadro), las fórmulas y la asíntota punteada.
   2. Un lápiz (un punto) en cada gráfica, todos a la par: salen de x = −1/2 y dibujan hasta x = 2. En el hoyo y en el
      salto, el lápiz se apaga antes de llegar y aparece el círculo vacío; en la asíntota, el lápiz se va por la orilla
      de abajo en x = 5/3. Sólo el de la continua llega a (2, 2).
   3. Pausa en x = 2: f(2) = 2 (punto lleno), f(2) no existe, f(2) = 0 (punto lleno en (2, 0)) y f(2) no existe.
   4. Siguen hasta x = 9/2. El de la continua no se levanta; el del hoyo vuelve después del círculo; el del salto
      vuelve en (2, 0), abajo; el de la asíntota entra por arriba en x = 7/3. Al final aparecen los nombres: continua,
      un hoyo, un salto, una asíntota, y los lápices se van. Ése es el cuadro final.
   El lápiz nunca se encima con un círculo: se apaga a un tercio de unidad de x = 2 y vuelve a la misma distancia;
   en la asíntota se apaga antes de que su círculo toque la orilla.

   ---------------- La k que cierra el salto (data-escena-cnt="k") ----------------
   f(x) = x² + k si x < 1, 4 − x si x ≥ 1, en la ventana x de −3 a 4, y de −1 a 6 (la misma escala en los dos ejes).
   La parte de la derecha no cambia: va de (1, 3), punto lleno porque f(1) = 4 − 1 = 3, a (4, 0). La de la izquierda es
   la parábola x² subida k: llega a x = 1 con 1 + k, en un círculo vacío, y entra por la orilla de arriba en
   x = −√(6 − k), calculado.
   1. Aparecen el marco, la fórmula, la parte de la derecha y la de la izquierda con k = 0, y la regla de k (de 0 a 4).
   2. k = 0: por la izquierda, 1² + 0 = 1; por la derecha, 4 − 1 = 3: 1 no es 3, hay un salto.
   3. k sube despacio hasta 4 (la parábola sube con ella): 1² + 4 = 5; 5 no es 3, otro salto, ahora hacia abajo.
   4. k baja hasta 2: 1² + 2 = 3, las dos dan 3 y el salto se cierra: el círculo vacío se apaga porque ya no hay hoyo.
      Ése es el cuadro final.
   Cada lectura sólo se ve con k quieta y dice la cuenta con ese k. El círculo vacío se apaga antes de encimarse con
   el punto lleno.

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), en una angosta (el celular) y en la
   tele, uno más ancho y con letra más grande que llena la pantalla con el alto que le toca. Los textos van anclados a
   una orilla o al centro, con aire; sus anchos salen de la letra (IBM Plex Sans), no de medir la página. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';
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
const num = v => (v < 0 ? MIN : '') + Math.abs(v);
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

/* Los anchos de IBM Plex Sans regular, en em: sólo para centrar una fórmula con llave. */
const ANCHO = { x: 0.507, f: 0.32, s: 0.47, i: 0.25, k: 0.52, '(': 0.335, ')': 0.335, '+': 0.6, '−': 0.6, '=': 0.6, '<': 0.6, '≥': 0.6, ' ': 0.236, '²': 0.346 };
const mide = (s, tam) => [...s].reduce((a, c) => a + (ANCHO[c] !== undefined ? ANCHO[c] : /\d/.test(c) ? 0.6 : 0.55), 0) * tam;

// La llave de una función por partes, de yArriba a yAbajo, con su pico a la izquierda (en x).
function llave(x, yArriba, yAbajo, w) {
  const xm = x + w / 2, ym = (yArriba + yAbajo) / 2, c = w * 0.9;
  return `M${r2(x + w)} ${r2(yArriba)}Q${r2(xm)} ${r2(yArriba)} ${r2(xm)} ${r2(yArriba + c)}V${r2(ym - c)}Q${r2(xm)} ${r2(ym)} ${r2(x)} ${r2(ym)}` +
    `Q${r2(xm)} ${r2(ym)} ${r2(xm)} ${r2(ym + c)}V${r2(yAbajo - c)}Q${r2(xm)} ${r2(yAbajo)} ${r2(x + w)} ${r2(yAbajo)}`;
}
// «f(x) =», la llave y dos renglones (fórmula y «si …»), centrado en cx; y1 y y2, las líneas base de los renglones.
function porPartes(capa, cx, y1, y2, tam, filas, clase, extra) {
  const g = make('g', Object.assign({ class: clase }, extra || {}), capa);
  const anchoF = mide('f(x) =', tam), anchoFila = Math.max(...filas.map(f => mide(f[0], tam))), anchoSi = Math.max(...filas.map(f => mide(f[1], tam)));
  const hueco = tam * 0.5, w = tam * 0.42;
  const total = anchoF + hueco * 0.6 + w + hueco * 0.5 + anchoFila + hueco * 1.2 + anchoSi;
  let x = cx - total / 2;
  const medio = (y1 + y2) / 2 - tam * 0.32;
  texto(g, { x, y: medio + tam * 0.36, style: `font-size: ${tam}px` }, 'f(x) =');
  x += anchoF + hueco * 0.6;
  make('path', { class: 'cnt-llave-trazo', d: llave(x, y1 - tam * 0.95, y2 + tam * 0.3, w) }, g);
  x += w + hueco * 0.5;
  filas.forEach((f, i) => {
    texto(g, { x, y: i ? y2 : y1, style: `font-size: ${tam}px` }, f[0]);
    texto(g, { x: x + anchoFila + hueco * 1.2, y: i ? y2 : y1, style: `font-size: ${tam}px` }, f[1]);
  });
  return g;
}
// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}
// Una rejilla cada unidad, los ejes y el marco, con números en las orillas (abajo y a la izquierda).
function marco(capa, m, V, X, Y, tam, marcasX, marcasY) {
  const g = make('g', {}, capa);
  let d = '';
  for (let x = V.x0 + 1; x < V.x1; x++) if (x !== 0) d += `M${r2(X(m, x))} ${m.y0}V${m.y1}`;
  for (let y = V.y0 + 1; y < V.y1; y++) if (y !== 0) d += `M${m.x0} ${r2(Y(m, y))}H${m.x1}`;
  make('path', { class: 'cnt-rejilla', d }, g);
  make('path', { class: 'cnt-eje', d: `M${m.x0} ${r2(Y(m, 0))}H${m.x1}M${r2(X(m, 0))} ${m.y0}V${m.y1}` }, g);
  make('rect', { class: 'cnt-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, g);
  for (const x of marcasX) texto(g, { x: X(m, x), y: m.y1 + tam * 1.35, class: 'cnt-marca', 'text-anchor': 'middle', style: `font-size: ${tam}px` }, num(x));
  for (const y of marcasY) texto(g, { x: m.x0 - tam * 0.6, y: Y(m, y) + tam * 0.36, class: 'cnt-marca', 'text-anchor': 'end', style: `font-size: ${tam}px` }, num(y));
  return g;
}

/* ============================ El lápiz que no se levanta ============================ */
const VL = { x0: -1, x1: 5, y0: -1, y1: 5 };
const A = 2, X_INI = -0.5, X_FIN = 4.5;
const PARADAS_L = [X_INI, A, X_FIN];
const CASOS = [
  { id: 'continua', nombre: 'Continua', formula: 'f(x) = 4 − x', f: x => 4 - x, ramas: [[X_INI, X_FIN]], lleno: [2, 2], lectura: 'f(2) = 2' },
  { id: 'hoyo', nombre: 'Un hoyo', formula: 'f(x) = (x² − 2x)/(x − 2)', f: x => (x === A ? NaN : (x * x - 2 * x) / (x - 2)), g: x => x,
    ramas: [[X_INI, A], [A, X_FIN]], hoyo: [2, 2], lectura: 'f(2) no existe' },
  { id: 'salto', nombre: 'Un salto', partes: [['x + 1', 'si x < 2'], ['x − 2', 'si x ≥ 2']], f: x => (x < A ? x + 1 : x - 2), g: (x, rama) => (rama ? x - 2 : x + 1),
    ramas: [[X_INI, A], [A, X_FIN]], hoyo: [2, 3], lleno: [2, 0], lectura: 'f(2) = 0' },
  { id: 'asintota', nombre: 'Una asíntota', formula: 'f(x) = 1/(x − 2) + 2', f: x => (x === A ? NaN : 1 / (x - 2) + 2),
    // las ramas se cortan en la orilla: 1/(x − 2) + 2 = −1 en x = 5/3, y = 5 en x = 7/3
    ramas: [[X_INI, 5 / 3], [7 / 3, X_FIN]], asintota: A, lectura: 'f(2) no existe' }
];
CASOS.forEach(c => { if (!c.g) c.g = c.f; });
const ACOMODOS_L = {
  ancha: { W: 640, H: 676, lado: 216, cols: [72, 384], filas: [0, 338], nombre: 16, formula: 40, partes: [32, 54], marco: 66, marca: 16, lectura: 322,
    tam: { nombre: 15, formula: 14, marca: 11.5, lectura: 14 }, rP: 4.4, rH: 4.6 },
  estrecha: { W: 360, H: 480, lado: 140, cols: [34, 206], filas: [0, 242], nombre: 14, formula: 34, partes: [28, 45], marco: 56, marca: 13.5, lectura: 230,
    tam: { nombre: 13, formula: 11.5, marca: 10.5, lectura: 12 }, rP: 3.6, rH: 3.8 },
  tele: { W: 1150, H: 392, lado: 230, cols: [50, 330, 610, 890], filas: [0], nombre: 24, formula: 62, partes: [52, 80], marco: 96, marca: 21, lectura: 382,
    tam: { nombre: 22, formula: 21, marca: 17, lectura: 21 }, rP: 6, rH: 6.2 }
};
// Cada panel: su marco en el dibujo (de x0 a x1, de y0 a y1) y el centro de sus textos.
function panelesL(Ac) {
  const out = [];
  Ac.filas.forEach(fy => Ac.cols.forEach(cx0 => {
    if (out.length < 4) out.push({ x0: cx0, x1: cx0 + Ac.lado, y0: fy + Ac.marco, y1: fy + Ac.marco + Ac.lado, top: fy, cx: cx0 + Ac.lado / 2 });
  }));
  return out;
}

function lineaLapiz() {
  const L = {};
  L.formulas = 0.6;
  L.lapices = 1.6;
  L.tramos = [{ de: 0, a: 1, inicio: 2.4, dura: 4.2 }, { de: 1, a: 2, inicio: 10.6, dura: 4.2 }];
  L.llenos = 7.0;
  L.lecturas = 7.4;
  L.nombres = 15.2;
  L.fin = 16.6;
  return L;
}
const LL = lineaLapiz();

function escenaLapiz(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="lapiz"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', K = 1, P = [];
  let t = 0, congelada = false, foto = null;

  const acomodoQueToca = () => acomodoPara(svg);
  const X = (m, x) => m.x0 + K * (x - VL.x0), Y = (m, y) => m.y1 - K * (y - VL.y0);
  // La curva de un caso hasta donde va el lápiz.
  function curva(m, c, hasta) {
    let d = '';
    c.ramas.forEach((r, j) => {
      if (hasta <= r[0]) return;
      const fin = Math.min(hasta, r[1]), pts = [], n = 200;
      for (let i = 0; i <= n; i++) { const x = r[0] + (fin - r[0]) * i / n; pts.push([X(m, x), Y(m, c.g(x, j))]); }
      d += camino(pts);
    });
    return d || 'M0 0';
  }
  // Dónde está el lápiz de un caso y cuánto se ve. Si su punto se sale de la ventana, se queda en la orilla, apagado.
  function lapiz(m, c, x) {
    if (c.id === 'asintota') {
      let y = c.f(x), xs = x;
      if (!(y >= VL.y0 && y <= VL.y1)) {
        if (x < A) { xs = c.ramas[0][1]; y = VL.y0; } else { xs = c.ramas[1][0]; y = VL.y1; }
      }
      const dist = Math.min(y - VL.y0, VL.y1 - y);
      return { x: xs, y, op: clamp((dist - 0.2) / 0.3) };
    }
    const rama = x < A || (x === A && t < LL.tramos[1].inicio) ? 0 : 1;
    const y = c.g(x, rama), lejos = c.id === 'continua' ? 1 : clamp((Math.abs(x - A) - 1 / 3) / 0.25);
    return { x, y, op: lejos };
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_L[nombre];
    P = panelesL(Ac);
    K = Ac.lado / (VL.x1 - VL.x0);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = { paneles: [] };
    const T = Ac.tam;
    CASOS.forEach((c, i) => {
      const m = P[i], E = {};
      E.marco = marco(capa, m, VL, X, Y, T.marca, [0, 2, 4], [0, 2, 4]);
      E.nombre = texto(capa, { x: m.cx, y: m.top + Ac.nombre, class: 'cnt-nombre', 'text-anchor': 'middle', style: `font-size: ${T.nombre}px`, opacity: 0 }, c.nombre);
      E.formula = c.partes
        ? porPartes(capa, m.cx, m.top + Ac.partes[0], m.top + Ac.partes[1], T.formula, c.partes, 'cnt-formula', { opacity: 0 })
        : texto(capa, { x: m.cx, y: m.top + Ac.formula, class: 'cnt-formula', 'text-anchor': 'middle', style: `font-size: ${T.formula}px`, opacity: 0 }, c.formula);
      E.asintota = c.asintota !== undefined ? make('path', { class: 'cnt-asintota', d: `M${r2(X(m, c.asintota))} ${m.y0}V${m.y1}`, opacity: 0 }, capa) : null;
      E.curva = make('path', { class: 'cnt-curva', opacity: 0 }, capa);
      E.hoyo = c.hoyo ? make('circle', { class: 'cnt-hoyo', cx: X(m, c.hoyo[0]), cy: Y(m, c.hoyo[1]), r: Ac.rH, opacity: 0 }, capa) : null;
      E.lleno = c.lleno ? make('circle', { class: 'cnt-punto', cx: X(m, c.lleno[0]), cy: Y(m, c.lleno[1]), r: Ac.rP, opacity: 0 }, capa) : null;
      E.lapiz = make('circle', { class: 'cnt-lapiz', r: Ac.rP, opacity: 0 }, capa);
      E.lectura = texto(capa, { x: m.cx, y: m.top + Ac.lectura, class: 'cnt-lectura', 'text-anchor': 'middle', style: `font-size: ${T.lectura}px`, opacity: 0 }, c.lectura);
      el.paneles.push(E);
    });
  }

  function dibuja(tiempo) {
    const { x, tramo } = recorrido(LL.tramos, PARADAS_L, tiempo);
    const anda = tiempo >= LL.tramos[0].inicio;
    const verLapiz = aparece(tiempo, LL.lapices, 0.5) * (1 - aparece(tiempo, LL.nombres, 0.6));
    const fotoP = [];
    CASOS.forEach((c, i) => {
      const m = P[i], E = el.paneles[i];
      set(E.formula, { opacity: aparece(tiempo, LL.formulas, 0.6) });
      if (E.asintota) set(E.asintota, { opacity: aparece(tiempo, LL.formulas, 0.6) });
      set(E.curva, { d: anda ? curva(m, c, x) : 'M0 0', opacity: anda ? 1 : 0 });
      // el círculo vacío aparece cuando el lápiz llega cerca de x = 2 (y ya no se va)
      const hoyoOp = c.hoyo ? clamp((x - 1.7) / 0.2) : 0;
      if (E.hoyo) set(E.hoyo, { opacity: hoyoOp });
      if (E.lleno) set(E.lleno, { opacity: aparece(tiempo, LL.llenos, 0.5) });
      const lp = lapiz(m, c, x);
      set(E.lapiz, { cx: X(m, lp.x), cy: Y(m, lp.y), opacity: verLapiz * lp.op });
      set(E.lectura, { opacity: aparece(tiempo, LL.lecturas, 0.5) });
      set(E.nombre, { opacity: aparece(tiempo, LL.nombres, 0.6) });
      fotoP.push({ id: c.id, lapiz: { x: lp.x, y: lp.y, cx: +E.lapiz.getAttribute('cx'), cy: +E.lapiz.getAttribute('cy'), op: +E.lapiz.getAttribute('opacity') },
        curva: E.curva.getAttribute('d'), hoyo: E.hoyo ? +E.hoyo.getAttribute('opacity') : null, lleno: E.lleno ? +E.lleno.getAttribute('opacity') : null,
        lectura: +E.lectura.getAttribute('opacity'), nombre: +E.nombre.getAttribute('opacity') });
    });
    foto = { t: tiempo, acomodo: nombreAcomodo, K, paneles: P, ventana: VL, x, tramo, paneles_: fotoP };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LL.fin : 0;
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

  svg.__cnt = {
    L: LL, ACOMODOS: ACOMODOS_L, VENTANA: VL, CASOS, A, X_INI, X_FIN,
    acomodo: () => nombreAcomodo, t: () => t, K: () => K, paneles: () => P,
    X: (i, x) => X(P[i], x), Y: (i, y) => Y(P[i], y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LL.fin) { t = Math.min(LL.fin, t + dt); dibuja(t); } },
    still() { t = LL.fin; dibuja(t); }
  };
}

/* ============================ La k que cierra el salto ============================ */
const VK = { x0: -3, x1: 4, y0: -1, y1: 6 };
const B = 1;                                  // donde cambia de fórmula
const fIzq = (x, k) => x * x + k, fDer = x => 4 - x;
const K_BIEN = 2;                             // 1² + k = 4 − 1
const PARADAS_K = [0, 4, 2];
const FILAS_K = [['x² + k', 'si x < 1'], ['4 − x', 'si x ≥ 1']];
// Las tres lecturas de cada parada, calculadas con su k.
function lecturasK(k) {
  const izq = fIzq(B, k), der = fDer(B);
  return [
    'Por la izquierda: 1² + ' + num(k) + ' = ' + num(izq),
    'Por la derecha: 4 − 1 = ' + num(der),
    izq === der ? 'Las dos dan ' + num(der) + ': se cierra el salto.' : num(izq) + ' no es ' + num(der) + ': hay un salto.'
  ];
}
const LECTURAS_K = PARADAS_K.map(lecturasK);
const ACOMODOS_K = {
  ancha: { W: 640, H: 306, graf: { x0: 52, y0: 28, lado: 252 }, formula: { cx: 472, y: [66, 92] }, regla: { x0: 362, x1: 590, y: 152 }, etiqueta: 132,
    lecturas: { x: 340, y: [216, 242, 268], ancla: 'start' }, tam: { formula: 16, marca: 11.5, regla: 12, etiqueta: 14, lectura: 14 }, rP: 4.4, rH: 4.6, rPerilla: 6.5 },
  estrecha: { W: 360, H: 548, graf: { x0: 44, y0: 70, lado: 280 }, formula: { cx: 180, y: [24, 46] }, regla: { x0: 70, x1: 290, y: 414 }, etiqueta: 396,
    lecturas: { x: 180, y: [474, 500, 526], ancla: 'middle' }, tam: { formula: 15, marca: 11, regla: 11.5, etiqueta: 13.5, lectura: 13.5 }, rP: 4.4, rH: 4.6, rPerilla: 6 },
  tele: { W: 1080, H: 424, graf: { x0: 74, y0: 28, lado: 350 }, formula: { cx: 760, y: [70, 108] }, regla: { x0: 520, x1: 1000, y: 200 }, etiqueta: 174,
    lecturas: { x: 500, y: [296, 340, 384], ancla: 'start' }, tam: { formula: 26, marca: 18, regla: 18, etiqueta: 22, lectura: 24 }, rP: 6.4, rH: 6.6, rPerilla: 9 }
};

function lineaK() {
  const L = {};
  L.formula = 0.5;
  L.derecha = { inicio: 1.4, dura: 1.2 };
  L.izquierda = { inicio: 2.8, dura: 1.4 };
  L.regla = 4.6;
  L.tramos = [{ de: 0, a: 1, inicio: 9.4, dura: 4.0 }, { de: 1, a: 2, inicio: 17.8, dura: 2.4 }];
  L.lecturas = [{ desde: 5.4, hasta: 9.0 }, { desde: 13.8, hasta: 17.4 }, { desde: 20.6, hasta: Infinity }];
  L.fin = 23;
  return L;
}
const LK = lineaK();

function escenaK(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="k"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', K = 1, m = null;
  let t = 0, congelada = false, foto = null;

  const acomodoQueToca = () => acomodoPara(svg);
  const X = (mm, x) => mm.x0 + K * (x - VK.x0), Y = (mm, y) => mm.y1 - K * (y - VK.y0);
  const xEntra = k => Math.max(VK.x0, -Math.sqrt(VK.y1 - k));   // la parábola entra por la orilla de arriba
  function curvaIzq(k, p) {   // de la orilla a x = 1, hasta la fracción p del camino
    const x0 = xEntra(k), x1 = x0 + (B - x0) * p, pts = [], n = 160;
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; pts.push([X(m, x), Y(m, fIzq(x, k))]); }
    return camino(pts);
  }
  function curvaDer(p) {
    const x1 = B + (VK.x1 - B) * p, pts = [], n = 40;
    for (let i = 0; i <= n; i++) { const x = B + (x1 - B) * i / n; pts.push([X(m, x), Y(m, fDer(x))]); }
    return camino(pts);
  }
  const reglaX = k => Ac.regla.x0 + (Ac.regla.x1 - Ac.regla.x0) * k / 4;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_K[nombre];
    const G = Ac.graf;
    m = { x0: G.x0, y0: G.y0, x1: G.x0 + G.lado, y1: G.y0 + G.lado };
    K = G.lado / (VK.x1 - VK.x0);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    const T = Ac.tam;
    el = {};
    el.marco = marco(capa, m, VK, X, Y, T.marca, [-2, 0, 2, 4], [0, 2, 4, 6]);
    el.formula = porPartes(capa, Ac.formula.cx, Ac.formula.y[0], Ac.formula.y[1], T.formula, FILAS_K, 'cnt-formula', { opacity: 0 });
    el.der = make('path', { class: 'cnt-curva', opacity: 0 }, capa);
    el.izq = make('path', { class: 'cnt-curva', opacity: 0 }, capa);
    el.hoyo = make('circle', { class: 'cnt-hoyo', r: Ac.rH, opacity: 0 }, capa);
    el.lleno = make('circle', { class: 'cnt-punto', cx: X(m, B), cy: Y(m, fDer(B)), r: Ac.rP, opacity: 0 }, capa);
    // la regla de k: de 0 a 4, con su perilla
    el.regla = make('g', { opacity: 0 }, capa);
    make('path', { class: 'cnt-regla', d: `M${Ac.regla.x0} ${Ac.regla.y}H${Ac.regla.x1}` + [0, 1, 2, 3, 4].map(k => `M${r2(reglaX(k))} ${Ac.regla.y - 5}V${Ac.regla.y + 5}`).join('') }, el.regla);
    [0, 1, 2, 3, 4].forEach(k => texto(el.regla, { x: reglaX(k), y: Ac.regla.y + T.regla * 1.7, class: 'cnt-marca', 'text-anchor': 'middle', style: `font-size: ${T.regla}px` }, num(k)));
    el.perilla = make('circle', { class: 'cnt-perilla', cy: Ac.regla.y, r: Ac.rPerilla }, el.regla);
    el.etiquetas = PARADAS_K.map(k => texto(capa, { x: reglaX(k), y: Ac.etiqueta, class: 'cnt-etiqueta', 'text-anchor': 'middle', style: `font-size: ${T.etiqueta}px`, opacity: 0 }, 'k = ' + num(k)));
    el.lecturas = LECTURAS_K.map((filas, j) => filas.map((s, i) => texto(capa, {
      x: Ac.lecturas.x, y: Ac.lecturas.y[i], class: 'cnt-lectura' + (i === 2 && j === 2 ? ' cnt-lectura--acento' : ''), 'text-anchor': Ac.lecturas.ancla,
      style: `font-size: ${T.lectura}px`, opacity: 0
    }, s)));
  }

  function dibuja(tiempo) {
    const { x: k, tramo } = recorrido(LK.tramos, PARADAS_K, tiempo);
    const pDer = suave((tiempo - LK.derecha.inicio) / LK.derecha.dura), pIzq = suave((tiempo - LK.izquierda.inicio) / LK.izquierda.dura);
    set(el.formula, { opacity: aparece(tiempo, LK.formula, 0.6) });
    set(el.der, { d: pDer > 0 ? curvaDer(pDer) : 'M0 0', opacity: pDer > 0 ? 1 : 0 });
    set(el.lleno, { opacity: aparece(tiempo, LK.derecha.inicio, 0.5) });
    set(el.izq, { d: pIzq > 0 ? curvaIzq(k, pIzq) : 'M0 0', opacity: pIzq > 0 ? 1 : 0 });
    // el círculo vacío: en (1, 1 + k); se apaga antes de encimarse con el punto lleno de (1, 3)
    const lejos = clamp((Math.abs(fIzq(B, k) - fDer(B)) - 0.45) / 0.35);
    set(el.hoyo, { cx: X(m, B), cy: Y(m, fIzq(B, k)), opacity: aparece(tiempo, LK.izquierda.inicio + LK.izquierda.dura - 0.2, 0.4) * lejos });
    set(el.regla, { opacity: aparece(tiempo, LK.regla, 0.6) });
    set(el.perilla, { cx: reglaX(k) });
    const quieta = tramo < 0 ? PARADAS_K.indexOf(k) : -1;
    el.etiquetas.forEach((n, j) => set(n, { opacity: ventana(tiempo, LK.lecturas[j].desde, LK.lecturas[j].hasta, 0.4) }));
    el.lecturas.forEach((filas, j) => filas.forEach(n => set(n, { opacity: ventana(tiempo, LK.lecturas[j].desde, LK.lecturas[j].hasta, 0.4) })));
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, K, marco: m, ventana: VK, k, tramo, quieta, xEntra: xEntra(k),
      izq: el.izq.getAttribute('d'), der: el.der.getAttribute('d'), pIzq, pDer,
      hoyo: { cx: +el.hoyo.getAttribute('cx'), cy: +el.hoyo.getAttribute('cy'), op: op(el.hoyo) },
      lleno: { cx: +el.lleno.getAttribute('cx'), cy: +el.lleno.getAttribute('cy'), op: op(el.lleno) },
      perilla: +el.perilla.getAttribute('cx'), regla: op(el.regla),
      etiquetas: el.etiquetas.map(n => ({ s: n.textContent, op: op(n) })),
      lecturas: el.lecturas.map(filas => filas.map(n => ({ s: n.textContent, op: op(n) })))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LK.fin : 0;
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

  svg.__cnt = {
    L: LK, ACOMODOS: ACOMODOS_K, VENTANA: VK, PARADAS: PARADAS_K, LECTURAS: LECTURAS_K, K_BIEN, B, fIzq, fDer,
    acomodo: () => nombreAcomodo, t: () => t, K: () => K, marco: () => m, reglaX,
    X: x => X(m, x), Y: y => Y(m, y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LK.fin) { t = Math.min(LK.fin, t + dt); dibuja(t); } },
    still() { t = LK.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { lapiz: escenaLapiz, k: escenaK };
const scenes = [...document.querySelectorAll('[data-escena-cnt]')]
  .filter(svg => factories[svg.dataset.escenaCnt])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaCnt](svg) }));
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
