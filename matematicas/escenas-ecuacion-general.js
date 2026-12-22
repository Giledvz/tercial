/* Escenas de «La ecuación general de segundo grado»: dos, cada una en su propio <svg> (data-escena-eg). Mismo contrato
   que las de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y,
   con movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__eg la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- El plano corta el cono (data-escena-eg="cono") ----------------
   Un cono doble, de lado: su eje es vertical y su lado forma α = 35° con el eje; cada mitad mide H = 2 de alto. Un plano
   que se ve de canto (una recta) gira alrededor de un punto del eje, a D = 1 abajo del vértice; su inclinación β se mide
   desde el eje: β = 90° es horizontal y β = α, paralelo al lado. A la derecha, el corte de frente, a su tamaño: el
   plano se ve de frente (s, a lo largo de la recta, hacia arriba; t, de lado) y la curva es la que el cono deja en él,
   hasta los bordes del cono que se dibujan. Las dos vistas tienen la misma escala, la misma en los dos ejes.
   El corte, en el plano: con φ el ángulo alrededor del eje, en la mitad de abajo z = −D sen β / (sen β + tan α cos φ cos β)
   y en la de arriba z = D sen β / (tan α cos φ cos β − sen β); el punto está a |z| tan α del eje y en el plano, así que
   cumple x² + y² = z² tan² α. Su excentricidad es cos β / cos α.
   1. Aparecen el cono y el marco del corte; el plano está horizontal (β = 90°): el corte es una circunferencia de radio
      D tan α. La fila dice «Horizontal: circunferencia».
   2. El plano se inclina hasta β = 60°, menos que el lado: el corte se alarga y se cierra en una sola mitad, una
      elipse (de excentricidad cos 60° / cos 35° ≈ 0.61), entera adentro del cono.
   3. Se inclina hasta β = α = 35°, paralelo al lado: el corte ya no se cierra, una parábola, con su vértice a
      D / (2 cos α) del punto de giro, que llega al borde de abajo.
   4. Se inclina hasta β = 15°, más inclinado que el lado: corta las dos mitades. Desde β ≈ 25° la segunda rama sale por
      el borde de arriba; en 15° se ven las dos ramas de una hipérbola.
   En cada inclinación se detiene 3 s; entre una y otra gira arrancando y frenando con suavidad: nunca se detiene a
   medio giro. De lado, lo que el plano tiene adentro del cono se pinta del color de la curva: es la misma curva, vista
   de canto. Nunca pasa por el vértice del cono (ahí el corte sería un punto, una recta o dos rectas).

   ---------------- Los ejes se mueven (data-escena-eg="ejes") ----------------
   La elipse 4x² + 9y² + 16x − 18y − 11 = 0, en una cuadrícula con la misma escala en los dos ejes.
   1. Aparecen el marco, la cuadrícula y los ejes; la elipse se dibuja y, a un lado, su forma general.
   2. Se agrupa: 4(x² + 4x) + 9(y² − 2y) = 11.
   3. Se completa el cuadrado: 4(x + 2)² + 9(y − 1)² = 36 (del otro lado se suman 4 · 4 = 16 y 9 · 1 = 9); se marca el
      centro, C(−2, 1).
   4. Aparecen los ejes nuevos, x' y y', en el origen, y se deslizan en línea recta hasta el centro, siempre paralelos a
      los de antes. Se anota el cambio: x' = x + 2, y' = y − 1.
   5. La ecuación en los ejes nuevos: 4x'² + 9y'² = 36, sin términos de primer grado.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), las filas van a la derecha; en
   una angosta (el celular), abajo. Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire. */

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

/* ============================ El plano corta el cono ============================ */
const ALFA = 35 * Math.PI / 180, KC = Math.tan(ALFA);
const D = 1, H = 2;
const GRADOS = [90, 60, 35, 15];
const BETAS = GRADOS.map(g => g * Math.PI / 180);
const FILAS_C = [
  { plano: 'Horizontal', cual: 'circunferencia' },
  { plano: 'Menos inclinado que el lado', cual: 'elipse' },
  { plano: 'Paralelo al lado', cual: 'parábola' },
  { plano: 'Más inclinado que el lado', cual: 'hipérbola' }
];
// De lado, la recta del plano llega a este rectángulo (en unidades: x a lo ancho, z hacia arriba, el vértice en 0).
const LADO = { x0: -1.6, x1: 1.6, z0: -2.2, z1: 2.2 };
// De frente, la ventana del corte: t a lo ancho, s hacia arriba, el punto de giro en 0. Cabe todo el corte de
// cualquier inclinación entre 90° y 15°: s va de −1.72 (la elipse justo cuando toca el borde, en β ≈ 54.5°) a 3.31
// (la segunda rama de la hipérbola cuando asoma, en β ≈ 25°), y |t| llega a H tan α = 1.4.
const FRENTE = { t0: -1.5, t1: 1.5, s0: -1.8, s1: 3.4 };
const N_CORTE = 240;

// El corte del plano β con el cono, hasta sus bordes: una o dos piezas, cada una con sus puntos { s, t, x, z }.
function corte(beta) {
  const sb = Math.sin(beta), cb = Math.cos(beta), piezas = [];
  const punto = (phi, z) => {
    const r = Math.abs(z) * KC, x = r * Math.cos(phi);
    return { s: x * sb + (z + D) * cb, t: r * Math.sin(phi), x, z };
  };
  // La mitad de abajo: el plano la corta donde sen β + tan α cos φ cos β > 0, y llega al borde (z = −H) en cos φ = cAbajo.
  const abajo = phi => -D * sb / (sb + KC * Math.cos(phi) * cb);
  const cAbajo = cb > 1e-12 ? sb * (D / H - 1) / (KC * cb) : -Infinity;
  if (cAbajo <= -1) {
    const pts = [];
    for (let i = 0; i < N_CORTE; i++) { const phi = 2 * Math.PI * i / N_CORTE; pts.push(punto(phi, abajo(phi))); }
    piezas.push({ cerrada: true, mitad: 'abajo', pts });
  } else if (cAbajo < 1) {
    const f0 = Math.acos(cAbajo), pts = [];
    for (let i = 0; i <= N_CORTE; i++) { const phi = -f0 + 2 * f0 * i / N_CORTE; pts.push(punto(phi, abajo(phi))); }
    piezas.push({ cerrada: false, mitad: 'abajo', pts });
  }
  // La mitad de arriba: sólo si el plano es más inclinado que el lado, y la alcanza antes del borde (z = H).
  const cArriba = cb > 1e-12 ? sb * (1 + D / H) / (KC * cb) : Infinity;
  if (cArriba < 1) {
    const f1 = Math.acos(cArriba), pts = [];
    for (let i = 0; i <= N_CORTE; i++) { const phi = -f1 + 2 * f1 * i / N_CORTE; pts.push(punto(phi, D * sb / (KC * Math.cos(phi) * cb - sb))); }
    piezas.push({ cerrada: false, mitad: 'arriba', pts });
  }
  return piezas;
}
// La recta del plano, de lado, dentro del rectángulo LADO: los valores de s de sus dos puntas.
function recta(beta) {
  const sb = Math.sin(beta), cb = Math.cos(beta);
  let a = -Infinity, b = Infinity;
  if (sb > 1e-12) { a = Math.max(a, LADO.x0 / sb); b = Math.min(b, LADO.x1 / sb); }
  if (cb > 1e-12) { a = Math.max(a, (LADO.z0 + D) / cb); b = Math.min(b, (LADO.z1 + D) / cb); }
  return [a, b];
}

const ACOMODOS_C = {
  ancha: { W: 640, H: 340, S: 54, lado: { cx: 100.4, cy: 145.6 }, frente: { x0: 214, y0: 16 }, pies: 322,
    filas: { x: 404, y: [84, 144, 204, 264], dy: 22 } },
  estrecha: { W: 360, H: 492, S: 42, lado: { cx: 102.2, cy: 114.8 }, frente: { x0: 199.4, y0: 14 }, pies: 256,
    filas: { x: 24, y: [296, 348, 400, 452], dy: 21 } }
};

function lineaCono() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.marco = t; t += 1.2;
  L.plano = t; t += 0.8;
  for (let i = 0; i < BETAS.length; i++) {
    if (i > 0) { const dura = i === 1 ? 3.6 : 4.2; L.tramos.push({ de: i - 1, a: i, inicio: t, dura }); t += dura; }
    L.paradas.push({ i, llega: t, fila: t + 0.3 });
    t += 3.2;
  }
  L.fin = t;
  return L;
}
const LC = lineaCono();

function escenaCono(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="cono"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  // De lado: x a lo ancho y z hacia arriba, con el vértice del cono en (cx, cy). De frente: t a lo ancho y s hacia
  // arriba, con el punto de giro en (px, py).
  const LX = x => Ac.lado.cx + Ac.S * x, LZ = z => Ac.lado.cy - Ac.S * z;
  const FX = tt => Ac.px + Ac.S * tt, FY = s => Ac.py - Ac.S * s;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = { ...ACOMODOS_C[nombre] };
    Ac.px = Ac.frente.x0 - Ac.S * FRENTE.t0;
    Ac.py = Ac.frente.y0 + Ac.S * FRENTE.s1;
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const R = H * KC;

    el.marco = make('g', { opacity: 0 }, capa);
    make('path', { class: 'eg-cono', d: `M${r2(LX(0))} ${r2(LZ(0))}L${r2(LX(-R))} ${r2(LZ(H))}L${r2(LX(R))} ${r2(LZ(H))}Z` }, el.marco);
    make('path', { class: 'eg-cono', d: `M${r2(LX(0))} ${r2(LZ(0))}L${r2(LX(-R))} ${r2(LZ(-H))}L${r2(LX(R))} ${r2(LZ(-H))}Z` }, el.marco);
    make('path', { class: 'eg-eje-cono', d: `M${r2(LX(0))} ${r2(LZ(LADO.z1))}V${r2(LZ(LADO.z0))}` }, el.marco);
    make('rect', { class: 'eg-marco', x: FX(FRENTE.t0), y: FY(FRENTE.s1), width: Ac.S * (FRENTE.t1 - FRENTE.t0), height: Ac.S * (FRENTE.s1 - FRENTE.s0) }, el.marco);
    make('path', { class: 'eg-rejilla', d: `M${r2(FX(0))} ${r2(FY(FRENTE.s1))}V${r2(FY(FRENTE.s0))}` }, el.marco);
    texto(el.marco, { x: LX(0), y: Ac.pies, class: 'eg-pie', 'text-anchor': 'middle' }, 'De lado');
    texto(el.marco, { x: FX(0), y: Ac.pies, class: 'eg-pie', 'text-anchor': 'middle' }, 'El corte, de frente');

    el.plano = make('path', { class: 'eg-plano', opacity: 0 }, capa);
    el.tajos = [0, 1].map(() => make('path', { class: 'eg-tajo', opacity: 0 }, capa));
    el.curvas = [0, 1].map(() => make('path', { class: 'eg-curva', opacity: 0 }, capa));
    el.filas = FILAS_C.map((f, i) => ({
      plano: texto(capa, { x: Ac.filas.x, y: Ac.filas.y[i], class: 'eg-fila eg-fila--meta', opacity: 0 }, f.plano),
      cual: texto(capa, { x: Ac.filas.x, y: Ac.filas.y[i] + Ac.filas.dy, class: 'eg-fila eg-fila--nombre', opacity: 0 }, f.cual)
    }));
  }

  function dibuja(tiempo) {
    set(el.marco, { opacity: aparece(tiempo, LC.marco, 1.2) });
    const { x: beta, tramo } = recorrido(LC.tramos, BETAS, tiempo);
    const sb = Math.sin(beta), cb = Math.cos(beta), opP = aparece(tiempo, LC.plano, 0.8);
    const enLado = s => [LX(s * sb), LZ(-D + s * cb)];
    const [a, b] = recta(beta);
    set(el.plano, { d: camino([enLado(a), enLado(b)]), opacity: opP });
    const piezas = corte(beta), tajos = [];
    for (let i = 0; i < 2; i++) {
      const p = piezas[i];
      if (!p) { set(el.curvas[i], { d: 'M0 0', opacity: 0 }); set(el.tajos[i], { d: 'M0 0', opacity: 0 }); continue; }
      set(el.curvas[i], { d: camino(p.pts.map(q => [FX(q.t), FY(q.s)]), p.cerrada), opacity: opP });
      let s0 = Infinity, s1 = -Infinity;
      for (const q of p.pts) { s0 = Math.min(s0, q.s); s1 = Math.max(s1, q.s); }
      tajos.push([s0, s1]);
      set(el.tajos[i], { d: camino([enLado(s0), enLado(s1)]), opacity: opP });
    }
    // La fila de cada inclinación aparece cuando el plano llega a ella y se queda; el acento va sólo en la fila del
    // plano quieto en su parada: mientras gira, ninguna fila lleva acento.
    let actual = -1;
    LC.paradas.forEach((p, i) => { if (tiempo >= p.fila) actual = i; });
    const quieto = tramo < 0 && actual >= 0 && beta === BETAS[actual];
    el.filas.forEach((f, i) => {
      const op = aparece(tiempo, LC.paradas[i].fila, 0.6);
      set(f.plano, { opacity: op });
      set(f.cual, { opacity: op, class: 'eg-fila eg-fila--nombre' + (i === actual && quieto ? ' eg-fila--acento' : '') });
    });
    foto = {
      t: tiempo, acomodo: nombreAcomodo, S: Ac.S, beta, grados: beta * 180 / Math.PI, tramo, actual, quieto,
      lado: { cx: Ac.lado.cx, cy: Ac.lado.cy }, frente: { px: Ac.px, py: Ac.py }, recta: [a, b], tajos,
      piezas: piezas.map(p => ({ cerrada: p.cerrada, mitad: p.mitad, n: p.pts.length })),
      filas: el.filas.map(f => ({ plano: f.plano.textContent, cual: f.cual.textContent, op: +f.cual.getAttribute('opacity'), acento: /acento/.test(f.cual.getAttribute('class')) }))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LC.fin : 0;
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

  svg.__eg = {
    L: LC, ACOMODOS: ACOMODOS_C, LADO, FRENTE, ALFA, D, H, GRADOS, FILAS: FILAS_C, corte, recta,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LC.fin) { t = Math.min(LC.fin, t + dt); dibuja(t); } },
    still() { t = LC.fin; dibuja(t); }
  };
}

/* ============================ Los ejes se mueven ============================ */
const VENTANA_E = { x0: -6, x1: 2, y0: -2, y1: 4 };
const CENTRO = { x: -2, y: 1 }, SEMI_A = 3, SEMI_B = 2;
const FILAS_E = [
  '4x² + 9y² + 16x − 18y − 11 = 0',
  '4(x² + 4x) + 9(y² − 2y) = 11',
  '4(x + 2)² + 9(y − 1)² = 36',
  'x\' = x + 2, y\' = y − 1',
  '4x\'² + 9y\'² = 36'
];
const ACOMODOS_E = {
  ancha: { W: 640, H: 340, m: { x0: 44, y0: 36, x1: 348, y1: 264 }, filas: { x: 384, y: [82, 122, 162, 216, 256] } },
  estrecha: { W: 360, H: 470, m: { x0: 40, y0: 16, x1: 344, y1: 244 }, filas: { x: 28, y: [300, 334, 368, 414, 448] } }
};
const R_P = 4.2;

function lineaEjes() {
  const L = { filas: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: 2.2 }; L.filas.push(t + 0.4); t += 2.6;
  t += 2.2; L.filas.push(t); t += 3.0;
  L.filas.push(t); L.centro = t + 0.6; t += 3.4;
  L.ejes = t; t += 1.4;
  L.desliza = { inicio: t, dura: 3.2 }; t += 3.4;
  L.filas.push(t); t += 2.8;
  L.filas.push(t); t += 3.0;
  L.fin = t;
  return L;
}
const LE = lineaEjes();

function escenaEjes(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="ejes"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', K = 1;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  const X = x => Ac.m.x0 + K * (x - VENTANA_E.x0), Y = y => Ac.m.y1 - K * (y - VENTANA_E.y0);
  const elipse = p => {
    const pts = [], n = Math.max(1, Math.round(240 * p));
    for (let i = 0; i <= n; i++) { const th = 2 * Math.PI * p * i / n; pts.push([X(CENTRO.x + SEMI_A * Math.cos(th)), Y(CENTRO.y + SEMI_B * Math.sin(th))]); }
    return pts;
  };

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_E[nombre];
    K = (Ac.m.x1 - Ac.m.x0) / (VENTANA_E.x1 - VENTANA_E.x0);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const m = Ac.m;

    el.marco = make('g', { opacity: 0 }, capa);
    let d = '';
    for (let x = VENTANA_E.x0 + 1; x < VENTANA_E.x1; x++) d += `M${r2(X(x))} ${m.y0}V${m.y1}`;
    for (let y = VENTANA_E.y0 + 1; y < VENTANA_E.y1; y++) d += `M${m.x0} ${r2(Y(y))}H${m.x1}`;
    make('path', { class: 'eg-rejilla', d }, el.marco);
    make('path', { class: 'eg-eje', d: `M${m.x0} ${r2(Y(0))}H${m.x1}M${r2(X(0))} ${m.y0}V${m.y1}` }, el.marco);
    make('rect', { class: 'eg-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, el.marco);
    const num = v => (v < 0 ? '−' : '') + Math.abs(v);
    for (let x = VENTANA_E.x0; x <= VENTANA_E.x1; x++) texto(el.marco, { x: X(x), y: m.y1 + 16, class: 'eg-marca', 'text-anchor': 'middle' }, num(x));
    for (let y = VENTANA_E.y0 + 1; y <= VENTANA_E.y1; y++) texto(el.marco, { x: m.x0 - 6, y: Y(y) + 4, class: 'eg-marca', 'text-anchor': 'end' }, num(y));
    texto(el.marco, { x: m.x1 - 5, y: Y(0) + 15, class: 'eg-marca eg-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.marco, { x: X(0) + 6, y: m.y0 + 13, class: 'eg-marca eg-marca--letra', 'text-anchor': 'start' }, 'y');

    el.curva = make('path', { class: 'eg-curva', opacity: 0 }, capa);
    el.nuevos = make('g', { opacity: 0 }, capa);
    el.ejeX = make('path', { class: 'eg-eje-nuevo' }, el.nuevos);
    el.ejeY = make('path', { class: 'eg-eje-nuevo' }, el.nuevos);
    el.letraX = texto(el.nuevos, { class: 'eg-marca eg-marca--letra eg-marca--nueva', 'text-anchor': 'end' }, 'x\'');
    // Las letras de los ejes nuevos van del lado hacia donde no se mueven: x' arriba de su eje y y' a la izquierda del
    // suyo; la y de los ejes de antes, a la derecha del suyo. Así, al deslizarse, ninguna recta pasa sobre una letra.
    el.letraY = texto(el.nuevos, { class: 'eg-marca eg-marca--letra eg-marca--nueva', 'text-anchor': 'end' }, 'y\'');
    el.centro = make('g', { opacity: 0 }, capa);
    make('circle', { class: 'eg-punto', cx: X(CENTRO.x), cy: Y(CENTRO.y), r: R_P }, el.centro);
    texto(el.centro, { x: X(CENTRO.x) - 8, y: Y(CENTRO.y) - 9, class: 'eg-nota', 'text-anchor': 'end' }, 'C(−2, 1)');
    el.filas = FILAS_E.map((s, i) => texto(capa, { x: Ac.filas.x, y: Ac.filas.y[i], class: 'eg-fila' + (i === FILAS_E.length - 1 ? ' eg-fila--acento' : ''), opacity: 0 }, s));
  }

  function dibuja(tiempo) {
    const m = Ac.m;
    set(el.marco, { opacity: aparece(tiempo, LE.marco, 1.0) });
    const pc = suave((tiempo - LE.curva.inicio) / LE.curva.dura);
    set(el.curva, { d: pc > 0 ? camino(elipse(pc), pc >= 1) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    const p = suave((tiempo - LE.desliza.inicio) / LE.desliza.dura);
    const u = CENTRO.x * p, v = CENTRO.y * p;
    set(el.nuevos, { opacity: aparece(tiempo, LE.ejes, 0.8) });
    set(el.ejeX, { d: `M${m.x0} ${r2(Y(v))}H${m.x1}` });
    set(el.ejeY, { d: `M${r2(X(u))} ${m.y0}V${m.y1}` });
    set(el.letraX, { x: m.x1 - 5, y: Y(v) - 7 });
    set(el.letraY, { x: X(u) - 7, y: m.y0 + 32 });
    set(el.centro, { opacity: aparece(tiempo, LE.centro, 0.6) });
    el.filas.forEach((n, i) => set(n, { opacity: aparece(tiempo, LE.filas[i], 0.7) }));
    foto = {
      t: tiempo, acomodo: nombreAcomodo, K, marco: m, ventana: VENTANA_E, curva: pc, origen: { x: u, y: v, p },
      nuevos: +el.nuevos.getAttribute('opacity'), centro: +el.centro.getAttribute('opacity'),
      filas: el.filas.map(n => ({ s: n.textContent, op: +n.getAttribute('opacity') }))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LE.fin : 0;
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

  svg.__eg = {
    L: LE, ACOMODOS: ACOMODOS_E, VENTANA: VENTANA_E, CENTRO, SEMI_A, SEMI_B, FILAS: FILAS_E,
    acomodo: () => nombreAcomodo, t: () => t, X: x => X(x), Y: y => Y(y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LE.fin) { t = Math.min(LE.fin, t + dt); dibuja(t); } },
    still() { t = LE.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { cono: escenaCono, ejes: escenaEjes };
const scenes = [...document.querySelectorAll('[data-escena-eg]')]
  .filter(svg => factories[svg.dataset.escenaEg])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaEg](svg) }));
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
