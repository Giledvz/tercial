/* Escenas de «La integral»: dos, cada una en su propio <svg> (data-escena-int). Mismo contrato que las de Matemáticas:
   cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con movimiento reducido,
   dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas, svg.__int la congela en
   cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- Los rectángulos se vuelven el área (data-escena-int="rectangulos") ----------------
   La curva y = x², de 0 a 1, con la misma escala en los dos ejes. Debajo, n rectángulos del mismo ancho, 1/n; el k-ésimo
   va de (k − 1)/n a k/n y mide de alto lo que vale la curva en su orilla derecha, (k/n)²: la esquina de arriba a la
   derecha toca la curva y el resto se pasa un poco. La suma de sus áreas es (n + 1)(2n + 1)/(6n²).
   1. Aparecen el marco, los ejes y el cuadrado de 1 por 1 (punteado); la curva se dibuja de 0 a 1; a un lado, la nota
      de la altura.
   2. Crecen desde el eje 2 rectángulos, de alto 1/4 y 1: la suma es 5/8 = 0.625.
   3. Cada rectángulo se parte en dos por la mitad: la mitad derecha conserva su altura (su orilla derecha es la misma)
      y la izquierda baja, sin brincos, hasta lo que vale la curva en su nueva orilla derecha. Así pasa de 2 a 4 (suma
      15/32 ≈ 0.469), a 8 (51/128 ≈ 0.398), a 16 (187/512 ≈ 0.365) y a 32 (715/2048 ≈ 0.349). Cada suma, con su fila.
   4. Los rectángulos se desvanecen y queda el área bajo la curva, del color de la curva; la última fila la escribe
      con su integral: ∫₀¹ x² dx = 1/3 ≈ 0.333.
   Entre un paso y otro, una pausa de casi 3 s; nada se detiene a medio bajar.

   ---------------- El área crece (data-escena-int="area") ----------------
   Dos cuadros con la misma escala, la misma en los dos ejes. A la izquierda, la recta y = x y el área bajo ella desde 0
   hasta un borde que se mueve, en x = s: un triángulo de base s y altura s, que mide s²/2. A la derecha, la gráfica de
   esa área, A(x) = x²/2, que se va trazando junto con el borde, hasta el punto (s, s²/2).
   1. Aparecen los marcos y los ejes; la recta se dibuja; la primera fila dice qué es el área.
   2. El borde sale de 0 y llega a x = 1, arrancando y frenando con suavidad: el área es 1/2. A la derecha aparece la
      tangente de A en x = 1: pasa por (1, 1/2) con pendiente 1, la altura de la recta ahí.
   3. El borde sigue hasta x = 2: el área es 2 y la tangente, por (2, 2), tiene pendiente 2.
   4. La última fila lo junta: A(x) = x²/2, y su derivada es x, la recta. Las dos tangentes miden lo mismo (1.2) y se
      quedan adentro del cuadro.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), las filas van a la derecha; en
   una angosta (el celular), abajo. Las escenas no miden su texto: todo va anclado a una orilla, con aire. */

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
// Un texto con partes: cada parte es una cadena o [cadena, atributos de su tspan] (el exponente sube con dy y la parte
// que le sigue baja otra vez).
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  for (const parte of [].concat(contenido)) {
    if (typeof parte === 'string') t.appendChild(document.createTextNode(parte));
    else make('tspan', parte[1], t).textContent = parte[0];
  }
  return t;
}
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const camino = (pts, cerrada) => (pts.length ? 'M' + pts.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') + (cerrada ? 'Z' : '') : 'M0 0');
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
const SUP = { class: 'int-fila__sup', dy: -6 }, BAJA = { dy: 6 };

/* ============================ Los rectángulos se vuelven el área ============================ */
const f = x => x * x;
const ETAPAS = [2, 4, 8, 16, 32];
// La suma con la altura a la derecha, exacta: Σ (k/n)² · (1/n) = (n + 1)(2n + 1)/(6n²).
const sumaExacta = n => ({ num: (n + 1) * (2 * n + 1), den: 6 * n * n });
const suma = n => { const q = sumaExacta(n); return q.num / q.den; };
const conTres = v => (Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9 ? '' : '≈ ') + v.toFixed(3);
const FILAS_R = ETAPAS.map(n => n + ' rectángulos: ' + conTres(suma(n)));
const META_R = ['Cada altura: la de la curva', 'en la orilla derecha.'];
const VENTANA_R = { x0: -0.16, x1: 1.32, y0: -0.13, y1: 1.1 };
const ACOMODOS_R = {
  ancha: { W: 640, H: 336, S: 250, marco: { x: 14, y: 14 }, filas: { x: 410, meta: [44, 61], y: [104, 136, 168, 200, 232], integral: 290 } },
  estrecha: { W: 360, H: 494, S: 222, marco: { x: 15.72, y: 12 }, filas: { x: 22, meta: [316], y: [346, 370, 394, 418, 442], integral: 480 } }
};

function lineaRect() {
  const L = { etapas: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: 1.8 }; t += 1.8;
  L.meta = t + 0.2; t += 0.9;
  L.crecen = { inicio: t, dura: 1.5 }; t += 1.5;
  L.etapas.push({ n: 2, llega: t, fila: t + 0.3 });
  t += 0.3 + 2.8;
  for (let i = 1; i < ETAPAS.length; i++) {
    const parte = t, baja = { inicio: t + 0.6, dura: 1.8 };
    t += 2.4;
    L.etapas.push({ n: ETAPAS[i], parte, baja, llega: t, fila: t + 0.3 });
    t += 0.3 + 2.7;
  }
  L.area = { inicio: t, dura: 2.0 }; t += 2.0;
  L.integral = t + 0.3; t += 0.3 + 3.5;
  L.fin = t;
  return L;
}
const LR = lineaRect();

// Las alturas de los n rectángulos en el instante t: la mitad izquierda de cada uno de la etapa anterior baja de
// f(k/(n/2)) a f(j/n); la derecha ya mide lo suyo.
function alturas(tiempo) {
  let etapa = -1;
  LR.etapas.forEach((e, i) => { if (i === 0 ? tiempo >= LR.crecen.inicio : tiempo >= e.parte) etapa = i; });
  if (etapa < 0) return { n: 0, h: [], etapa, bajando: false };
  const n = ETAPAS[etapa], h = [];
  if (etapa === 0) {
    const p = suave((tiempo - LR.crecen.inicio) / LR.crecen.dura);
    for (let j = 1; j <= n; j++) h.push(f(j / n) * p);
    return { n, h, etapa, bajando: p < 1, p };
  }
  const e = LR.etapas[etapa], p = suave((tiempo - e.baja.inicio) / e.baja.dura);
  for (let j = 1; j <= n; j++) {
    const fin = f(j / n);
    h.push(j % 2 ? fin + (1 - p) * (f((j + 1) / n) - fin) : fin);
  }
  return { n, h, etapa, bajando: p > 0 && p < 1, p };
}

function escenaRectangulos(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="rectangulos"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const V = VENTANA_R;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  const X = x => Ac.OX + Ac.S * x, Y = y => Ac.OY - Ac.S * y;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = { ...ACOMODOS_R[nombre] };
    Ac.OX = Ac.marco.x - Ac.S * V.x0;
    Ac.OY = Ac.marco.y + Ac.S * V.y1;
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};

    el.marco = make('g', { opacity: 0 }, capa);
    make('rect', { class: 'int-marco', x: X(V.x0), y: Y(V.y1), width: Ac.S * (V.x1 - V.x0), height: Ac.S * (V.y1 - V.y0) }, el.marco);
    // El cuadrado de 1 por 1, punteado, con su cruz en 1/2: el área de abajo de la curva es una parte de él.
    make('path', { class: 'int-rejilla', d: `M${r2(X(0.5))} ${r2(Y(0))}V${r2(Y(1))}M${r2(X(1))} ${r2(Y(0))}V${r2(Y(1))}M${r2(X(0))} ${r2(Y(0.5))}H${r2(X(1))}M${r2(X(0))} ${r2(Y(1))}H${r2(X(1))}` }, el.marco);

    el.rects = make('g', {}, capa);
    el.lista = Array.from({ length: ETAPAS[ETAPAS.length - 1] }, () => make('rect', { class: 'int-rect', x: 0, y: 0, width: 0, height: 0, opacity: 0 }, el.rects));
    el.area = make('path', { class: 'int-area', d: 'M0 0', opacity: 0 }, capa);

    el.ejes = make('g', { opacity: 0 }, capa);
    make('path', { class: 'int-eje', d: `M${r2(X(V.x0))} ${r2(Y(0))}H${r2(X(V.x1))}M${r2(X(0))} ${r2(Y(V.y0))}V${r2(Y(V.y1))}` }, el.ejes);
    texto(el.ejes, { x: X(0) - 5, y: Y(0) + 15, class: 'int-marca', 'text-anchor': 'end' }, '0');
    texto(el.ejes, { x: X(1), y: Y(0) + 15, class: 'int-marca', 'text-anchor': 'middle' }, '1');
    texto(el.ejes, { x: X(0) - 6, y: Y(1) + 4, class: 'int-marca', 'text-anchor': 'end' }, '1');

    el.curva = make('path', { class: 'int-curva', d: 'M0 0', opacity: 0 }, capa);
    el.rotulo = texto(capa, { x: X(1) + 9, y: Y(1) + 5, class: 'int-nota', opacity: 0 }, ['y = x', ['2', { class: 'int-fila__sup', dy: -5 }]]);

    const F = Ac.filas;
    const meta = nombre === 'ancha' ? META_R : [META_R.join(' ')];
    el.meta = meta.map((m, i) => texto(capa, { x: F.x, y: F.meta[i], class: 'int-nota int-nota--meta', opacity: 0 }, m));
    el.filas = FILAS_R.map((s, i) => texto(capa, { x: F.x, y: F.y[i], class: 'int-fila', opacity: 0 }, s));
    // La integral: el signo, sus límites (0 abajo, 1 arriba) y lo demás, cada uno en su lugar.
    const xi = F.x, yi = F.integral;
    el.integral = texto(capa, { class: 'int-fila int-fila--acento', opacity: 0 }, [
      ['∫', { class: 'int-signo', x: xi, y: yi + 4 }],
      ['0', { class: 'int-fila__lim', x: xi + 12, y: yi + 9 }],
      ['1', { class: 'int-fila__lim', x: xi + 16, y: yi - 12 }],
      ['x', { x: xi + 27, y: yi }], ['2', SUP], [' dx = 1/3 ≈ 0.333', BAJA]
    ]);
  }

  function dibuja(tiempo) {
    const opMarco = aparece(tiempo, LR.marco, 1.0);
    set(el.marco, { opacity: opMarco });
    set(el.ejes, { opacity: opMarco });
    // La curva se dibuja de 0 a u.
    const u = suave((tiempo - LR.curva.inicio) / LR.curva.dura);
    const pts = [];
    if (u > 0) { const m = Math.max(1, Math.ceil(u * 100)); for (let i = 0; i <= m; i++) { const x = u * i / m; pts.push([X(x), Y(f(x))]); } }
    set(el.curva, { d: camino(pts), opacity: u > 0 ? 1 : 0 });
    set(el.rotulo, { opacity: aparece(tiempo, LR.curva.inicio + LR.curva.dura - 0.4, 0.6) });
    el.meta.forEach(m => set(m, { opacity: aparece(tiempo, LR.meta, 0.6) }));

    // Los rectángulos y, al final, el área.
    const A = alturas(tiempo), ancho = A.n ? 1 / A.n : 0;
    const opRects = 1 - aparece(tiempo, LR.area.inicio, LR.area.dura);
    el.lista.forEach((r, i) => {
      if (i < A.n) set(r, { x: X(i * ancho), y: Y(A.h[i]), width: Ac.S * ancho, height: Ac.S * A.h[i], opacity: A.h[i] > 0 ? 1 : 0 });
      else set(r, { x: 0, y: 0, width: 0, height: 0, opacity: 0 });
    });
    set(el.rects, { opacity: opRects });
    const opArea = aparece(tiempo, LR.area.inicio, LR.area.dura);
    const bajo = [[X(0), Y(0)]];
    for (let i = 0; i <= 100; i++) bajo.push([X(i / 100), Y(f(i / 100))]);
    bajo.push([X(1), Y(0)]);
    set(el.area, { d: opArea > 0 ? camino(bajo, true) : 'M0 0', opacity: opArea });

    // Las filas: la de cada etapa aparece cuando sus rectángulos llegan; la última que apareció va con el color del
    // texto y las de antes, en el secundario. Al final, la integral.
    let actual = -1;
    LR.etapas.forEach((e, i) => { if (tiempo >= e.fila) actual = i; });
    const final = tiempo >= LR.integral;
    el.filas.forEach((fl, i) => set(fl, { opacity: aparece(tiempo, LR.etapas[i].fila, 0.6), class: 'int-fila' + (i === actual && !final ? '' : ' int-fila--meta') }));
    set(el.integral, { opacity: aparece(tiempo, LR.integral, 0.8) });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, S: Ac.S, OX: Ac.OX, OY: Ac.OY, u, n: A.n, etapa: A.etapa, bajando: A.bajando,
      alturas: A.h.slice(), suma: A.h.reduce((s, h) => s + h * ancho, 0), opRects, opArea, actual, final,
      rects: el.lista.slice(0, A.n).map(r => ({ x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height') })),
      filas: el.filas.map(fl => ({ s: fl.textContent, op: +fl.getAttribute('opacity'), meta: /meta/.test(fl.getAttribute('class')) })),
      integral: { s: el.integral.textContent, op: +el.integral.getAttribute('opacity') }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LR.fin : 0;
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

  svg.__int = {
    L: LR, ACOMODOS: ACOMODOS_R, VENTANA: V, ETAPAS, FILAS: FILAS_R, sumaExacta, f,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LR.fin) { t = Math.min(LR.fin, t + dt); dibuja(t); } },
    still() { t = LR.fin; dibuja(t); }
  };
}

/* ============================ El área crece ============================ */
const recta = x => x;
const areaHasta = x => x * x / 2;
const PARADAS_A = [0, 1, 2];
const LARGO_TANGENTE = 1.2;
const FIN_RECTA = 2.55;   // la recta llega casi a la orilla del cuadro, sin tocarla
const FILAS_A = [
  [['El área bajo y = x,'], ['de 0 a x: un triángulo.']],
  [['En x = 1: área 1/2;'], ['su pendiente, 1.']],
  [['En x = 2: área 2;'], ['su pendiente, 2.']],
  [['A(x) = x', ['2', SUP], ['/2,', BAJA]], ['y su derivada es x.']]
];
const FILAS_A_UNA = [
  ['El área bajo y = x, de 0 a x: un triángulo.'],
  ['En x = 1: área 1/2; su pendiente, 1.'],
  ['En x = 2: área 2; su pendiente, 2.'],
  ['A(x) = x', ['2', SUP], ['/2, y su derivada es x.', BAJA]]
];
const VENTANA_A = { x0: -0.3, x1: 2.6, y0: -0.36, y1: 2.7 };
const ACOMODOS_A = {
  ancha: { W: 640, H: 254, S: 68, izq: { x: 14, y: 14 }, der: { x: 229.2, y: 14 }, pies: 240,
    filas: { x: 446, y: [42, 98, 154, 210], dy: 19 } },
  estrecha: { W: 360, H: 312, S: 55, izq: { x: 14, y: 12 }, der: { x: 186.5, y: 12 }, pies: 197,
    filas: { x: 20, y: [228, 251, 274, 297], dy: 0 } }
};

function lineaArea() {
  const L = { filas: [], tangentes: [], tramos: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.recta = { inicio: t, dura: 1.4 }; t += 1.4;
  L.filas.push(t + 0.2); t += 0.9;
  L.borde = t; t += 0.7;
  L.tramos.push({ de: 0, a: 1, inicio: t, dura: 3.2 }); t += 3.2;
  L.tangentes.push(t + 0.3); L.filas.push(t + 0.6); t += 0.6 + 3.0;
  L.tramos.push({ de: 1, a: 2, inicio: t, dura: 3.4 }); t += 3.4;
  L.tangentes.push(t + 0.3); L.filas.push(t + 0.6); t += 0.6 + 2.6;
  L.filas.push(t); t += 0.8 + 3.2;
  L.fin = t;
  return L;
}
const LA = lineaArea();

// La tangente de A(x) = x²/2 en x = P: pasa por (P, P²/2) con pendiente P y mide LARGO_TANGENTE, mitad y mitad.
function tangente(P) {
  const dx = LARGO_TANGENTE / 2 / Math.sqrt(1 + P * P);
  return [[P - dx, areaHasta(P) - P * dx], [P + dx, areaHasta(P) + P * dx]];
}

function escenaArea(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="area"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const V = VENTANA_A;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  // Cada cuadro, con su origen; los dos con la misma escala.
  const XI = x => Ac.oi.x + Ac.S * x, YI = y => Ac.oi.y - Ac.S * y;
  const XD = x => Ac.od.x + Ac.S * x, YD = y => Ac.od.y - Ac.S * y;

  function cuadro(o, X, Y, pie) {
    const g = make('g', { opacity: 0 }, capa);
    make('rect', { class: 'int-marco', x: X(V.x0), y: Y(V.y1), width: Ac.S * (V.x1 - V.x0), height: Ac.S * (V.y1 - V.y0) }, g);
    make('path', { class: 'int-rejilla', d: `M${r2(X(1))} ${r2(Y(0))}V${r2(Y(V.y1))}M${r2(X(2))} ${r2(Y(0))}V${r2(Y(V.y1))}M${r2(X(0))} ${r2(Y(1))}H${r2(X(V.x1))}M${r2(X(0))} ${r2(Y(2))}H${r2(X(V.x1))}` }, g);
    make('path', { class: 'int-eje', d: `M${r2(X(V.x0))} ${r2(Y(0))}H${r2(X(V.x1))}M${r2(X(0))} ${r2(Y(V.y0))}V${r2(Y(V.y1))}` }, g);
    texto(g, { x: X(0) - 5, y: Y(0) + 15, class: 'int-marca', 'text-anchor': 'end' }, '0');
    for (const k of [1, 2]) {
      texto(g, { x: X(k), y: Y(0) + 15, class: 'int-marca', 'text-anchor': 'middle' }, String(k));
      texto(g, { x: X(0) - 6, y: Y(k) + 4, class: 'int-marca', 'text-anchor': 'end' }, String(k));
    }
    texto(g, { x: X((V.x0 + V.x1) / 2), y: Ac.pies, class: 'int-nota int-nota--meta', 'text-anchor': 'middle' }, pie);
    return g;
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = { ...ACOMODOS_A[nombre] };
    Ac.oi = { x: Ac.izq.x - Ac.S * V.x0, y: Ac.izq.y + Ac.S * V.y1 };
    Ac.od = { x: Ac.der.x - Ac.S * V.x0, y: Ac.der.y + Ac.S * V.y1 };
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};

    el.area = make('path', { class: 'int-area', d: 'M0 0', opacity: 0 }, capa);
    el.cuadros = [cuadro(Ac.oi, XI, YI, 'La recta y = x'), cuadro(Ac.od, XD, YD, 'El área, A(x)')];
    el.recta = make('path', { class: 'int-curva', d: 'M0 0', opacity: 0 }, capa);
    el.borde = make('path', { class: 'int-borde', d: 'M0 0', opacity: 0 }, capa);
    el.tangentes = PARADAS_A.slice(1).map(() => ({
      linea: make('path', { class: 'int-tangente', d: 'M0 0', opacity: 0 }, capa),
      punto: make('circle', { class: 'int-punto', cx: 0, cy: 0, r: 3.4, opacity: 0 }, capa)
    }));
    el.curvaA = make('path', { class: 'int-curva', d: 'M0 0', opacity: 0 }, capa);
    el.puntoI = make('circle', { class: 'int-punto', cx: 0, cy: 0, r: 4.5, opacity: 0 }, capa);
    el.puntoD = make('circle', { class: 'int-punto', cx: 0, cy: 0, r: 4.5, opacity: 0 }, capa);

    const F = Ac.filas;
    el.filas = (nombre === 'ancha' ? FILAS_A : FILAS_A_UNA.map(f1 => [f1])).map((partes, i) =>
      partes.map((p, j) => texto(capa, { x: F.x, y: F.y[i] + j * F.dy, class: 'int-fila int-fila--chica' + (i === 3 ? ' int-fila--acento' : ''), opacity: 0 }, p)));
  }

  function dibuja(tiempo) {
    const opMarco = aparece(tiempo, LA.marco, 1.0);
    el.cuadros.forEach(g => set(g, { opacity: opMarco }));
    // La recta se dibuja de 0 hasta la orilla del cuadro.
    const u = suave((tiempo - LA.recta.inicio) / LA.recta.dura), xr = u * FIN_RECTA;
    set(el.recta, { d: u > 0 ? camino([[XI(0), YI(0)], [XI(xr), YI(recta(xr))]]) : 'M0 0', opacity: u > 0 ? 1 : 0 });

    // El borde, el triángulo y la gráfica del área, hasta s.
    const { x: s, tramo } = recorrido(LA.tramos, PARADAS_A, tiempo);
    const opB = aparece(tiempo, LA.borde, 0.6);
    set(el.area, { d: opB > 0 && s > 0 ? camino([[XI(0), YI(0)], [XI(s), YI(0)], [XI(s), YI(recta(s))]], true) : 'M0 0', opacity: opB });
    set(el.borde, { d: opB > 0 && s > 0 ? camino([[XI(s), YI(0)], [XI(s), YI(recta(s))]]) : 'M0 0', opacity: opB });
    const pts = [];
    if (s > 0) { const m = Math.max(1, Math.ceil(s * 50)); for (let i = 0; i <= m; i++) { const x = s * i / m; pts.push([XD(x), YD(areaHasta(x))]); } }
    set(el.curvaA, { d: pts.length ? camino(pts) : 'M0 0', opacity: pts.length ? opB : 0 });
    set(el.puntoI, { cx: XI(s), cy: YI(recta(s)), opacity: opB });
    set(el.puntoD, { cx: XD(s), cy: YD(areaHasta(s)), opacity: opB });

    // Las tangentes, en x = 1 y en x = 2, con su punto.
    el.tangentes.forEach((tg, i) => {
      const P = PARADAS_A[i + 1], [a, b] = tangente(P), op = aparece(tiempo, LA.tangentes[i], 0.6);
      set(tg.linea, { d: op > 0 ? camino([[XD(a[0]), YD(a[1])], [XD(b[0]), YD(b[1])]]) : 'M0 0', opacity: op });
      set(tg.punto, { cx: XD(P), cy: YD(areaHasta(P)), opacity: op });
    });

    // Las filas, en orden; la última va con el color de la curva.
    el.filas.forEach((partes, i) => partes.forEach(p => set(p, { opacity: aparece(tiempo, LA.filas[i], i === 3 ? 0.8 : 0.6) })));

    foto = {
      t: tiempo, acomodo: nombreAcomodo, S: Ac.S, oi: { ...Ac.oi }, od: { ...Ac.od }, s, tramo, u,
      filas: el.filas.map(partes => ({ s: partes.map(p => p.textContent).join(' '), op: +partes[0].getAttribute('opacity') })),
      tangentes: el.tangentes.map((tg, i) => ({ P: PARADAS_A[i + 1], op: +tg.linea.getAttribute('opacity') }))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LA.fin : 0;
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

  svg.__int = {
    L: LA, ACOMODOS: ACOMODOS_A, VENTANA: V, PARADAS: PARADAS_A, LARGO_TANGENTE, FIN_RECTA, FILAS: FILAS_A_UNA, tangente, recta, areaHasta,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LA.fin) { t = Math.min(LA.fin, t + dt); dibuja(t); } },
    still() { t = LA.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { rectangulos: escenaRectangulos, area: escenaArea };
const scenes = [...document.querySelectorAll('[data-escena-int]')]
  .filter(svg => factories[svg.dataset.escenaInt])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaInt](svg) }));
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
