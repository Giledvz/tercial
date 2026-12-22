/* Escenas de «Derivadas de funciones trascendentes»: dos, cada una en su propio <svg> (data-escena-dt). Mismo
   contrato que las de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando
   se ve y, con movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las
   pruebas, svg.__dt la congela en cualquier instante y devuelve dónde quedó cada cosa.
   Las dos usan cuadrículas con la misma escala en los dos ejes (K unidades del dibujo por cada 1, igual en x y en y);
   en la del seno, x va en radianes.

   ---------------- La tangente sobre el seno (data-escena-dt="seno") ----------------
   Dos cuadrículas con la misma escala, una arriba de la otra y con las mismas x: arriba, y = sen x; abajo, sus
   pendientes. La tangente recorre la curva de x = 0 a x = 2π y se detiene en 0, π/2, π, 3π/2 y 2π. Abajo, un punto
   marca (x, pendiente) = (x, cos x) en cada instante y deja su rastro: la gráfica del coseno. En cada parada se lee la
   pendiente, que es la de la fórmula: 1, 0, −1, 0 y 1. Al final: f'(x) = cos x.
   En 0, π y 2π el seno cambia de curvatura y su tangente lo cruza: así es la tangente de verdad en esos puntos.

   ---------------- La exponencial, su propia pendiente (data-escena-dt="exp") ----------------
   La curva y = eˣ y, en cada punto (a, eᵃ), su tangente, que corta el eje x en a − 1: una unidad antes. El triángulo
   (a − 1, 0), (a, 0), (a, eᵃ) tiene base 1 y, de alto, la altura de la curva; su pendiente, alto entre base, es eᵃ.
   El punto recorre la curva de x = −1 a x = 1.2 y se detiene en −1, 0.3 y 1.2: altura y pendiente ≈ 0.37, ≈ 1.35 y
   ≈ 3.32. La tangente queda abajo de la curva (eˣ abre hacia arriba): no la cruza. Al final: f'(x) = eˣ.
   Las paradas no caen en el eje y: ahí la altura se encimaría con él.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), lo que se lee va a la
   derecha; en una angosta (el celular), abajo. Nada se dibuja fuera de su cuadrícula: la curva, la tangente y el
   rastro se recortan con cuentas, no con un clipPath. Las escenas no miden su texto: todo va anclado a una orilla o
   al centro, con aire. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';
const PI = Math.PI;
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
const R_P = 4.2;      // el radio de los puntos

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
// Un texto; con partes { sup: '…' }, el exponente va arriba y más chico: ['f(x) = e', { sup: 'x' }].
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  if (!Array.isArray(contenido)) { t.textContent = contenido; return t; }
  let arriba = false;
  for (const parte of contenido) {
    const sup = typeof parte !== 'string';
    const ts = make('tspan', sup ? { dy: -5, 'font-size': '75%' } : arriba ? { dy: 5 } : {}, t);
    ts.textContent = sup ? parte.sup : parte;
    arriba = sup;
  }
  return t;
}
// Una fracción apilada, para las marcas del eje: el número arriba, la raya y el de abajo.
function fraccion(parent, x, y, num, den, cls) {
  const g = make('g', { class: cls }, parent);
  const w = Math.max(num.length, den.length) * 11.5 * 0.32 + 1.5;
  texto(g, { x, y: y - 2.8, 'text-anchor': 'middle' }, num);
  make('rect', { class: 'dt-raya', x: x - w, y: y - 0.45, width: 2 * w, height: 0.9 }, g);
  texto(g, { x, y: y + 11.5, 'text-anchor': 'middle' }, den);
  return g;
}
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const numero = v => (v < 0 ? MIN : '') + String(Math.abs(v));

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
function rejilla(g, m, c, paso) {
  let d = '';
  const v = c.ventana;
  for (let x = Math.ceil(v.x0 / paso) * paso; x <= v.x1 + 1e-9; x += paso) d += `M${r2(c.X(x))} ${m.y0}V${m.y1}`;
  for (let y = Math.ceil(v.y0 / paso) * paso; y <= v.y1 + 1e-9; y += paso) d += `M${m.x0} ${r2(c.Y(y))}H${m.x1}`;
  return make('path', { class: 'dt-rejilla', d }, g);
}
function ejes(g, m, c) {
  const v = c.ventana;
  let d = '';
  if (v.y0 < 0 && v.y1 > 0) d += `M${m.x0} ${r2(c.Y(0))}H${m.x1}`;
  if (v.x0 < 0 && v.x1 > 0) d += `M${r2(c.X(0))} ${m.y0}V${m.y1}`;
  return make('path', { class: 'dt-eje', d }, g);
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
// El tramo de la recta de p a q que cae adentro de la ventana v (Liang–Barsky), o null.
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
// La ventana, un poco adentro del marco: así el grueso del trazo tampoco se sale.
const adentro = (c, px) => {
  const v = c.ventana, e = px / c.K;
  return { x0: v.x0 + e, x1: v.x1 - e, y0: v.y0 + e, y1: v.y1 - e };
};
// El rótulo de una cuadrícula, con su fondo, arriba y centrado en x = xc (en unidades).
function rotulo(g, m, c, xc, letrero) {
  const cx = c.X(xc), w = 7 * letrero.length + 8;
  const caja = { x: cx - w / 2, y: m.y0 + 4, width: w, height: 17 };
  make('rect', { class: 'dt-fondo', ...caja }, g);
  texto(g, { x: cx, y: m.y0 + 16, class: 'dt-rotulo', 'text-anchor': 'middle' }, letrero);
  return caja;
}
// Las paradas y los tramos de una escena: llega, se lee, se queda y sigue; al final, la derivada.
function linea(n, { curva = 2.4, tramo = 3.0, queda = 3.0 } = {}) {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: curva }; L.funcion = t + 0.3; t += curva + 0.4;
  for (let i = 0; i < n; i++) {
    if (i === 0) { L.aparece = t; t += 0.8; }
    else { L.tramos.push({ de: i - 1, a: i, inicio: t, dura: tramo }); t += tramo; }
    L.paradas.push({ i, llega: t, dato: t + 0.3, punto: t + 0.2, sale: i + 1 < n ? t + queda : null });
    t += queda;
  }
  L.derivada = t; t += 3.0;
  L.fin = t;
  return L;
}
// x en el instante t: de parada en parada, arrancando y frenando con suavidad (nunca se detiene a medio tramo).
function xEn(L, xs, tiempo) {
  let x = xs[0], tramo = -1;
  for (let i = 0; i < L.tramos.length; i++) {
    const tr = L.tramos[i];
    if (tiempo >= tr.inicio + tr.dura) x = xs[tr.a];
    else if (tiempo >= tr.inicio) { x = xs[tr.de] + (xs[tr.a] - xs[tr.de]) * suave((tiempo - tr.inicio) / tr.dura); tramo = i; }
  }
  return { x, tramo };
}

/* ============================ La tangente sobre el seno ============================ */
const PARADAS_S = [
  { x: 0, xs: '0', m: '1', nota: 'cruza el eje subiendo' },
  { x: PI / 2, xs: 'π/2', m: '0', nota: 'la cima' },
  { x: PI, xs: 'π', m: MIN + '1', nota: 'cruza el eje bajando' },
  { x: 3 * PI / 2, xs: '3π/2', m: '0', nota: 'el fondo' },
  { x: 2 * PI, xs: '2π', m: '1', nota: 'cruza el eje subiendo' }
];
const XS_S = PARADAS_S.map(p => p.x);
const MEDIO_S = 0.9;                                   // media tangente, en unidades a lo largo de la recta
const VENTANA_S = { x0: -0.3, x1: 6.6, y0: -1.2 };     // las dos cuadrículas: y de −1.2 a 1.2
const X_ROTULO_S = 3.55;                               // los rótulos, arriba, donde no pasan ni la curva ni la tangente
const ACOMODOS_S = {
  ancha: {
    W: 640, H: 340, K: 59.5,
    curva: { x0: 40, y0: 10 }, deriv: { x0: 40, y0: 186.8 }, marcasY: 169.8,
    lectura: { x: 474, f: 32, filas: [140, 162, 184], ancha: true }
  },
  estrecha: {
    W: 360, H: 316, K: 44.638,
    curva: { x0: 36, y0: 10 }, deriv: { x0: 36, y0: 151.13 }, marcasY: 134.1,
    lectura: { x: 36, filas: [284, 304], ancha: false }
  }
};
// Cada cuadrícula, a partir de su esquina y de K: 6.9 de ancho por 2.4 de alto, en unidades.
for (const Ac of Object.values(ACOMODOS_S)) {
  for (const p of [Ac.curva, Ac.deriv]) {
    p.x1 = p.x0 + Ac.K * (VENTANA_S.x1 - VENTANA_S.x0);
    p.y1 = p.y0 + Ac.K * 2.4;
  }
}
for (const [nombre, Ac] of Object.entries(ACOMODOS_S)) {
  const { curva: c, deriv: d } = Ac;
  if (c.x1 > Ac.W - 8 || d.y1 > Ac.H - 6 || c.y1 + 30 > d.y0) throw new Error('el seno: no cabe el acomodo ' + nombre);
  if (Ac.lectura.ancha && Ac.lectura.x < c.x1 + 16) throw new Error('el seno: la lectura se encima con la cuadrícula');
  if (!Ac.lectura.ancha && Ac.lectura.filas[0] - 16 < d.y1) throw new Error('el seno: la lectura se encima con la cuadrícula');
}
const LS = linea(PARADAS_S.length);

function escenaSeno(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="seno"]');
  let Ac = null, cc = null, cd = null, capa = null, el = null, nombreAcomodo = '', cajas = null;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function panel(g, m, c, letrero) {
    rejilla(g, m, c, 0.5);
    ejes(g, m, c);
    // Rayitas en el eje x, en π/2, π, 3π/2 y 2π: ahí apuntan las marcas de entre las dos cuadrículas.
    let d = '';
    for (let k = 1; k <= 4; k++) d += `M${r2(c.X(k * PI / 2))} ${r2(c.Y(0) - 4)}V${r2(c.Y(0) + 4)}`;
    make('path', { class: 'dt-eje', d }, g);
    make('rect', { class: 'dt-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, g);
    for (const y of [-1, 0, 1]) texto(g, { x: m.x0 - 6, y: c.Y(y) + 4, class: 'dt-marca', 'text-anchor': 'end' }, numero(y));
    return rotulo(g, m, c, X_ROTULO_S, letrero);
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_S[nombre];
    cc = cuadricula(Ac.curva, VENTANA_S);
    cd = cuadricula(Ac.deriv, VENTANA_S);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};

    el.marcoG = make('g', { opacity: 0 }, capa);
    cajas = { curva: panel(el.marcoG, Ac.curva, cc, 'EL SENO'), deriv: panel(el.marcoG, Ac.deriv, cd, 'SUS PENDIENTES') };
    // Las marcas de x, entre las dos cuadrículas: valen para las dos (tienen las mismas x).
    const ym = Ac.marcasY;
    texto(el.marcoG, { x: cc.X(0), y: ym + 4, class: 'dt-marca', 'text-anchor': 'middle' }, '0');
    fraccion(el.marcoG, cc.X(PI / 2), ym, 'π', '2', 'dt-marca');
    texto(el.marcoG, { x: cc.X(PI), y: ym + 4, class: 'dt-marca', 'text-anchor': 'middle' }, 'π');
    fraccion(el.marcoG, cc.X(3 * PI / 2), ym, '3π', '2', 'dt-marca');
    texto(el.marcoG, { x: cc.X(2 * PI), y: ym + 4, class: 'dt-marca', 'text-anchor': 'middle' }, '2π');

    el.curva = make('path', { class: 'dt-curva' }, capa);
    el.tangente = make('path', { class: 'dt-tangente', opacity: 0 }, capa);
    el.punto = make('circle', { class: 'dt-punto', r: R_P, opacity: 0 }, capa);

    el.rastro = make('path', { class: 'dt-curva', opacity: 0 }, capa);
    el.marcas = PARADAS_S.map(p => make('circle', { class: 'dt-punto dt-punto--chico', cx: cd.X(p.x), cy: cd.Y(Math.cos(p.x)), r: 3.4, opacity: 0 }, capa));
    el.puntoD = make('circle', { class: 'dt-punto', r: R_P, opacity: 0 }, capa);

    const Lc = Ac.lectura, F = Lc.filas;
    el.funcion = Lc.ancha ? texto(capa, { x: Lc.x, y: Lc.f, class: 'dt-fila dt-fila--meta', opacity: 0 }, 'f(x) = sen x') : null;
    el.datos = PARADAS_S.map(p => {
      const g = make('g', { opacity: 0 }, capa);
      if (Lc.ancha) {
        texto(g, { x: Lc.x, y: F[0], class: 'dt-fila' }, `en x = ${p.xs}`);
        texto(g, { x: Lc.x, y: F[1], class: 'dt-fila' }, `pendiente ${p.m}`);
        texto(g, { x: Lc.x, y: F[2], class: 'dt-fila dt-fila--meta' }, p.nota);
      } else {
        texto(g, { x: Lc.x, y: F[0], class: 'dt-fila' }, `en x = ${p.xs}, pendiente ${p.m}`);
        texto(g, { x: Lc.x, y: F[1], class: 'dt-fila dt-fila--meta' }, p.nota);
      }
      return g;
    });
    el.derivada = make('g', { opacity: 0 }, capa);
    texto(el.derivada, { x: Lc.x, y: F[0], class: 'dt-fila dt-fila--acento' }, 'f\'(x) = cos x');
    if (Lc.ancha) {
      texto(el.derivada, { x: Lc.x, y: F[1], class: 'dt-fila dt-fila--meta' }, 'las pendientes');
      texto(el.derivada, { x: Lc.x, y: F[2], class: 'dt-fila dt-fila--meta' }, 'dibujan el coseno');
    } else texto(el.derivada, { x: Lc.x, y: F[1], class: 'dt-fila dt-fila--meta' }, 'las pendientes dibujan el coseno');
  }

  // La tangente en x: un tramo de largo 2·MEDIO a lo largo de la recta, centrado en el punto y recortado a la ventana.
  function tangenteEn(x) {
    const m = Math.cos(x), y0 = Math.sin(x), dx = MEDIO_S / Math.hypot(1, m);
    const s = recortaSegmento({ x: x - dx, y: y0 - m * dx }, { x: x + dx, y: y0 + m * dx }, adentro(cc, 1.5));
    return { m, x0: x, y0, s };
  }

  function dibuja(tiempo) {
    set(el.marcoG, { opacity: aparece(tiempo, LS.marco, 1.0) });
    const pc = suave((tiempo - LS.curva.inicio) / LS.curva.dura);
    const v = cc.ventana;
    set(el.curva, { d: pc > 0 ? trazo(cc, Math.sin, v.x0, v.x0 + (v.x1 - v.x0) * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    if (el.funcion) set(el.funcion, { opacity: aparece(tiempo, LS.funcion) });

    const { x, tramo } = xEn(LS, XS_S, tiempo);
    const opT = aparece(tiempo, LS.aparece, 0.7);
    const tg = tangenteEn(x);
    set(el.tangente, {
      d: tg.s ? `M${r2(cc.X(tg.s.a.x))} ${r2(cc.Y(tg.s.a.y))}L${r2(cc.X(tg.s.b.x))} ${r2(cc.Y(tg.s.b.y))}` : 'M0 0',
      opacity: opT
    });
    const P = { x: cc.X(x), y: cc.Y(Math.sin(x)) };
    set(el.punto, { cx: P.x, cy: P.y, opacity: opT });

    // Abajo: el punto (x, pendiente) y su rastro desde x = 0.
    const D = { x: cd.X(x), y: cd.Y(Math.cos(x)) };
    set(el.puntoD, { cx: D.x, cy: D.y, opacity: opT });
    const x0 = XS_S[0];
    set(el.rastro, { d: x > x0 + 1e-6 ? trazo(cd, Math.cos, x0, x, 160) : 'M0 0', opacity: x > x0 + 1e-6 ? 1 : 0 });
    el.marcas.forEach((nodo, i) => set(nodo, { opacity: aparece(tiempo, LS.paradas[i].punto, 0.4) }));

    // Lo que se lee: la pendiente en cada parada (se va al arrancar el siguiente tramo) y, al final, la derivada.
    const datos = el.datos.map((nodo, i) => {
      const p = LS.paradas[i];
      const fuera = p.sale !== null ? aparece(tiempo, p.sale - 0.1, 0.4) : aparece(tiempo, LS.derivada - 0.6, 0.4);
      const op = Math.min(aparece(tiempo, p.dato, 0.5), 1 - fuera);
      set(nodo, { opacity: op });
      return op;
    });
    const opD = aparece(tiempo, LS.derivada, 0.6);
    set(el.derivada, { opacity: opD });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: cc.K, Kd: cd.K, ventanaC: cc.ventana, ventanaD: cd.ventana,
      curvaMarco: Ac.curva, derivMarco: Ac.deriv, cajas, x, tramo,
      P: { ...P, op: opT, r: R_P }, D: { ...D, op: opT, r: R_P },
      tangente: { m: tg.m, x0: tg.x0, y0: tg.y0, a: tg.s && tg.s.a, b: tg.s && tg.s.b, op: opT },
      datos, derivada: opD, rastro: el.rastro.getAttribute('d'), curva: el.curva.getAttribute('d')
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

  svg.__dt = {
    L: LS, ACOMODOS: ACOMODOS_S, PARADAS: PARADAS_S, MEDIO: MEDIO_S, VENTANA: VENTANA_S,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LS.fin) { t = Math.min(LS.fin, t + dt); dibuja(t); } },
    still() { t = LS.fin; dibuja(t); }
  };
}

/* ============================ La exponencial, su propia pendiente ============================ */
const PARADAS_E = [
  { x: -1, xs: MIN + '1', v: '0.37' },
  { x: 0.3, xs: '0.3', v: '1.35' },
  { x: 1.2, xs: '1.2', v: '3.32' }
];
const XS_E = PARADAS_E.map(p => p.x);
const VENTANA_E = { x0: -2.6, x1: 1.9, y0: -0.35 };   // y de −0.35 a 3.95
const ACOMODOS_E = {
  ancha: {
    W: 640, H: 340, m: { x0: 40, x1: 353.95, y0: 12, y1: 312 },
    lectura: { x: 380, f: 36, filas: [140, 162, 184] }
  },
  estrecha: {
    W: 360, H: 390, m: { x0: 38, x1: 342, y0: 10, y1: 300.49 },
    lectura: { x: 38, filas: [338, 358, 378] }
  }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_E)) {
  const K = (Ac.m.x1 - Ac.m.x0) / (VENTANA_E.x1 - VENTANA_E.x0);
  if (Math.abs(VENTANA_E.y0 + (Ac.m.y1 - Ac.m.y0) / K - 3.95) > 1e-3) throw new Error('la exponencial: la ventana no es la que dice (' + nombre + ')');
  for (const p of PARADAS_E) {
    if (Math.abs(Math.exp(p.x) - Number(p.v)) > 0.005) throw new Error('la exponencial: el valor de la parada no cuadra');
    // Ni la altura (en x = a) ni el 1 de la base (en x = a − 0.5) caen a menos de 12 px del eje y.
    if (Math.abs(p.x) * K < 12 || Math.abs(p.x - 0.5) * K < 12) throw new Error('la exponencial: una parada se encima con el eje y');
    if (Math.exp(p.x) > 3.95 - 0.3 || p.x - 1 < VENTANA_E.x0 + 0.3) throw new Error('la exponencial: el triángulo no cabe');
  }
}
const LE = linea(PARADAS_E.length);

function escenaExp(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="exp"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '', caja = null;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_E[nombre];
    c = cuadricula(Ac.m, VENTANA_E);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const m = Ac.m;

    el.marcoG = make('g', { opacity: 0 }, capa);
    rejilla(el.marcoG, m, c, 0.5);
    ejes(el.marcoG, m, c);
    make('rect', { class: 'dt-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, el.marcoG);
    for (const x of [-2, -1, 0, 1]) texto(el.marcoG, { x: c.X(x), y: m.y1 + 16, class: 'dt-marca', 'text-anchor': 'middle' }, numero(x));
    for (const y of [1, 2, 3]) texto(el.marcoG, { x: m.x0 - 6, y: c.Y(y) + 4, class: 'dt-marca', 'text-anchor': 'end' }, numero(y));
    caja = rotulo(el.marcoG, m, c, -1.3, 'LA EXPONENCIAL');

    // Abajo de todo, el triángulo; encima, su altura, la tangente, la curva y el punto.
    el.triangulo = make('path', { class: 'dt-triangulo', opacity: 0 }, capa);
    el.altura = make('path', { class: 'dt-altura', opacity: 0 }, capa);
    el.tangente = make('path', { class: 'dt-tangente', opacity: 0 }, capa);
    el.curva = make('path', { class: 'dt-curva' }, capa);
    el.punto = make('circle', { class: 'dt-punto', r: R_P, opacity: 0 }, capa);
    el.uno = texto(capa, { class: 'dt-nota', 'text-anchor': 'middle', opacity: 0 }, '1');

    const Lc = Ac.lectura, F = Lc.filas;
    el.funcion = Lc.f ? texto(capa, { x: Lc.x, y: Lc.f, class: 'dt-fila dt-fila--meta', opacity: 0 }, ['f(x) = e', { sup: 'x' }]) : null;
    el.datos = PARADAS_E.map(p => {
      const g = make('g', { opacity: 0 }, capa);
      texto(g, { x: Lc.x, y: F[0], class: 'dt-fila' }, `en x = ${p.xs}`);
      texto(g, { x: Lc.x, y: F[1], class: 'dt-fila' }, `altura ≈ ${p.v}`);
      texto(g, { x: Lc.x, y: F[2], class: 'dt-fila' }, `pendiente ≈ ${p.v}`);
      return g;
    });
    el.derivada = make('g', { opacity: 0 }, capa);
    texto(el.derivada, { x: Lc.x, y: F[0], class: 'dt-fila dt-fila--acento' }, ['f\'(x) = e', { sup: 'x' }]);
    texto(el.derivada, { x: Lc.x, y: F[1], class: 'dt-fila dt-fila--meta' }, 'su pendiente');
    texto(el.derivada, { x: Lc.x, y: F[2], class: 'dt-fila dt-fila--meta' }, 'es su altura');
  }

  // La tangente en a corta el eje x en a − 1: el triángulo (a − 1, 0), (a, 0), (a, eᵃ) tiene base 1.
  function tangenteEn(a) {
    const h = Math.exp(a);
    const s = recortaSegmento({ x: a - 1.25, y: -0.25 * h }, { x: a + 0.45, y: 1.45 * h }, adentro(c, 1.5));
    return { m: h, a, h, s };
  }

  function dibuja(tiempo) {
    set(el.marcoG, { opacity: aparece(tiempo, LE.marco, 1.0) });
    const v = c.ventana, xTope = Math.log(v.y1 - 1.5 / c.K);
    const pc = suave((tiempo - LE.curva.inicio) / LE.curva.dura);
    set(el.curva, { d: pc > 0 ? trazo(c, Math.exp, v.x0, v.x0 + (xTope - v.x0) * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    if (el.funcion) set(el.funcion, { opacity: aparece(tiempo, LE.funcion) });

    const { x: a, tramo } = xEn(LE, XS_E, tiempo);
    const opT = aparece(tiempo, LE.aparece, 0.7);
    const tg = tangenteEn(a);
    set(el.tangente, {
      d: tg.s ? `M${r2(c.X(tg.s.a.x))} ${r2(c.Y(tg.s.a.y))}L${r2(c.X(tg.s.b.x))} ${r2(c.Y(tg.s.b.y))}` : 'M0 0',
      opacity: opT
    });
    const h = tg.h;
    set(el.triangulo, { d: `M${r2(c.X(a - 1))} ${r2(c.Y(0))}L${r2(c.X(a))} ${r2(c.Y(0))}L${r2(c.X(a))} ${r2(c.Y(h))}Z`, opacity: opT });
    set(el.altura, { d: `M${r2(c.X(a))} ${r2(c.Y(0))}V${r2(c.Y(h))}`, opacity: opT });
    const P = { x: c.X(a), y: c.Y(h) };
    set(el.punto, { cx: P.x, cy: P.y, opacity: opT });

    // El 1 de la base sólo se lee en las paradas: al moverse, pasaría encima del eje y.
    const opUno = LE.paradas.reduce((op, p) => {
      const fuera = p.sale !== null ? aparece(tiempo, p.sale - 0.1, 0.3) : 0;
      return Math.max(op, Math.min(aparece(tiempo, p.llega, 0.4), 1 - fuera));
    }, 0);
    set(el.uno, { x: c.X(a - 0.5), y: c.Y(0) + 15, opacity: opUno });

    const datos = el.datos.map((nodo, i) => {
      const p = LE.paradas[i];
      const fuera = p.sale !== null ? aparece(tiempo, p.sale - 0.1, 0.4) : aparece(tiempo, LE.derivada - 0.6, 0.4);
      const op = Math.min(aparece(tiempo, p.dato, 0.5), 1 - fuera);
      set(nodo, { opacity: op });
      return op;
    });
    const opD = aparece(tiempo, LE.derivada, 0.6);
    set(el.derivada, { opacity: opD });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: c.K, ventana: c.ventana, marco: Ac.m, caja, a, tramo,
      P: { ...P, op: opT, r: R_P }, tangente: { m: tg.m, a, h, s: tg.s, op: opT },
      uno: { x: c.X(a - 0.5), y: c.Y(0) + 15, op: opUno }, datos, derivada: opD,
      curva: el.curva.getAttribute('d'), triangulo: el.triangulo.getAttribute('d')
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

  svg.__dt = {
    L: LE, ACOMODOS: ACOMODOS_E, PARADAS: PARADAS_E, VENTANA: VENTANA_E,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LE.fin) { t = Math.min(LE.fin, t + dt); dibuja(t); } },
    still() { t = LE.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { seno: escenaSeno, exp: escenaExp };
const scenes = [...document.querySelectorAll('[data-escena-dt]')]
  .filter(svg => factories[svg.dataset.escenaDt])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaDt](svg) }));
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
