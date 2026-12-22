/* Escenas de «La derivación implícita»: dos, cada una en su propio <svg> (data-escena-di). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__di la congela en cualquier instante y devuelve dónde quedó cada cosa.
   Las dos dibujan la circunferencia x² + y² = 25 en una cuadrícula con la misma escala en los dos ejes (K unidades del
   dibujo por cada 1, igual en x y en y), con x y y de −6.5 a 6.5.

   ---------------- La tangente da la vuelta (data-escena-di="vuelta") ----------------
   Se dibuja la circunferencia. Un punto P = (5 cos θ, 5 sen θ) le da la vuelta, contra las manecillas, con su radio,
   su recta tangente y la marca del ángulo recto entre los dos: la tangente es perpendicular al radio. Se detiene en
   (3, 4), (0, 5), (−4, 3), (−5, 0), (0, −5) y (5, 0), y regresa a (3, 4). En cada parada se lee la cuenta de
   y' = −x/y con la x y la y del punto: −3/4, 0, 4/3, no existe (vertical), 0 y no existe (vertical). Al final: la
   tangente es perpendicular al radio en cada punto.
   Entre parada y parada, el ángulo avanza arrancando y frenando con suavidad: nunca se detiene a medio camino.

   ---------------- Las dos ramas (data-escena-di="ramas") ----------------
   La circunferencia, en un neutro. Una recta vertical la recorre de x = −6 a x = 3; desde x = −5 la corta en dos
   puntos, (x, √(25 − x²)) y (x, −√(25 − x²)), que la siguen. En x = 3 se queda: dos valores de y, 4 y −4, así que la
   circunferencia no es una función. Luego se ilumina la rama de arriba, y = √(25 − x²), con su tangente en (3, 4),
   de pendiente −3/4; después, la de abajo, y = −√(25 − x²), con su tangente en (3, −4), de pendiente 3/4. Al final,
   las dos: una sola fórmula, y' = −x/y, da la pendiente en las dos ramas.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), lo que se lee va a la
   derecha; en una angosta (el celular), abajo. Nada se dibuja fuera de su cuadrícula: la tangente y la recta vertical
   se recortan con cuentas, no con un clipPath. Los nombres de los ejes y los números de las orillas van afuera del
   marco, donde no pasa ninguna recta. Las escenas no miden su texto: todo va anclado a una orilla, con aire. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;     // px de ancho del dibujo: por debajo, el acomodo angosto
const R_P = 4.2;        // el radio de los puntos
const RADIO = 5;        // x² + y² = 25
const VENTANA = { x0: -6.5, x1: 6.5, y0: -6.5, y1: 6.5 };
const MEDIO = 3.4;      // media tangente, en unidades a lo largo de la recta
const ESQUINA = 0.42;   // el lado de la marca del ángulo recto, en unidades
const GRADO = Math.PI / 180;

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
const op = n => +n.getAttribute('opacity');

// Los dos acomodos: la cuadrícula es un cuadrado (la misma escala en x y en y); lo que se lee, a la derecha o abajo.
const ACOMODOS = {
  ancha: { W: 640, H: 360, caja: { x0: 40, y0: 16, lado: 324 }, lectura: { x: 396, ancha: true, fija: [100, 126], filas: [176, 202, 226] } },
  estrecha: { W: 360, H: 436, caja: { x0: 28, y0: 16, lado: 312 }, lectura: { x: 28, ancha: false, fija: [374], filas: [399, 423] } }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS)) {
  const m = Ac.caja;
  m.x1 = m.x0 + m.lado; m.y1 = m.y0 + m.lado;
  // Afuera del marco: abajo, los números (su renglón acaba ~4 px abajo de su base); a la derecha, el nombre del eje x.
  if (m.y1 + 19 > Ac.H || m.x1 + 16 > Ac.W) throw new Error('derivación implícita: no cabe el acomodo ' + nombre);
  if (Ac.lectura.ancha && Ac.lectura.x < m.x1 + 24) throw new Error('derivación implícita: la lectura se encima con la cuadrícula');
  if (!Ac.lectura.ancha && Ac.lectura.fija[0] - 14 < m.y1 + 19) throw new Error('derivación implícita: la lectura se encima con la cuadrícula');
  if (!Ac.lectura.ancha && Ac.lectura.filas[1] + 6 > Ac.H) throw new Error('derivación implícita: la lectura no cabe');
}

// Una cuadrícula con la misma escala: K unidades del dibujo por cada 1.
function cuadricula(m) {
  const K = (m.x1 - m.x0) / (VENTANA.x1 - VENTANA.x0);
  return { K, ventana: VENTANA, X: x => m.x0 + K * (x - VENTANA.x0), Y: y => m.y1 - K * (y - VENTANA.y0) };
}
// La ventana, un poco adentro del marco: así el grueso del trazo tampoco se sale.
const adentro = (c, px) => {
  const v = c.ventana, e = px / c.K;
  return { x0: v.x0 + e, x1: v.x1 - e, y0: v.y0 + e, y1: v.y1 - e };
};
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
const segmento = (c, s) => (s ? `M${r2(c.X(s.a.x))} ${r2(c.Y(s.a.y))}L${r2(c.X(s.b.x))} ${r2(c.Y(s.b.y))}` : 'M0 0');
// Un arco de la circunferencia, de θa a θb (en radianes), como trazo de pasos de a lo más 1°.
function arco(c, ta, tb) {
  const n = Math.max(1, Math.ceil(Math.abs(tb - ta) / GRADO));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = ta + (tb - ta) * i / n;
    d += (i ? 'L' : 'M') + r2(c.X(RADIO * Math.cos(t))) + ' ' + r2(c.Y(RADIO * Math.sin(t)));
  }
  return d;
}
// La tangente en el punto de ángulo θ: un tramo de largo 2·MEDIO a lo largo de la recta, centrado en el punto y
// recortado a la ventana. Su dirección es la del radio girada 90°.
function tangenteEn(c, x, y) {
  const r = Math.hypot(x, y), tx = -y / r, ty = x / r;
  const s = recortaSegmento({ x: x - MEDIO * tx, y: y - MEDIO * ty }, { x: x + MEDIO * tx, y: y + MEDIO * ty }, adentro(c, 1.5));
  return { x, y, tx, ty, s };
}
// La cuadrícula, los ejes, el marco, los números de las orillas (±5) y los nombres de los ejes, afuera del marco.
function plano(g, m, c) {
  let d = '';
  for (let k = -6; k <= 6; k++) d += `M${r2(c.X(k))} ${m.y0}V${m.y1}M${m.x0} ${r2(c.Y(k))}H${m.x1}`;
  make('path', { class: 'di-rejilla', d }, g);
  make('path', { class: 'di-eje', d: `M${m.x0} ${r2(c.Y(0))}H${m.x1}M${r2(c.X(0))} ${m.y0}V${m.y1}` }, g);
  make('rect', { class: 'di-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, g);
  for (const v of [-5, 5]) {
    const s = (v < 0 ? '−' : '') + Math.abs(v);
    texto(g, { x: c.X(v), y: m.y1 + 15, class: 'di-marca', 'text-anchor': 'middle' }, s);
    texto(g, { x: m.x0 - 6, y: c.Y(v) + 4, class: 'di-marca', 'text-anchor': 'end' }, s);
  }
  texto(g, { x: m.x1 + 6, y: c.Y(0) + 4, class: 'di-nombre' }, 'x');
  texto(g, { x: c.X(0), y: m.y0 - 5, class: 'di-nombre', 'text-anchor': 'middle' }, 'y');
  make('circle', { class: 'di-centro', cx: c.X(0), cy: c.Y(0), r: 2.2 }, g);
}
// Un grupo de renglones que se lee de una vez (aparece y se va junto).
function renglones(capa, Lc, filas, lista) {
  const g = make('g', { opacity: 0 }, capa);
  lista.forEach(([s, cls], i) => { if (s) texto(g, { x: Lc.x, y: filas[i], class: 'di-fila' + (cls ? ' di-fila--' + cls : '') }, s); });
  return g;
}
const textos = g => [...g.querySelectorAll('text')].map(n => n.textContent);

/* ============================ La tangente da la vuelta ============================ */
const PARADAS_V = [
  { x: 3, y: 4, cuenta: 'y\' = −3/4', nota: 'la tangente baja' },
  { x: 0, y: 5, cuenta: 'y\' = −0/5 = 0', nota: 'la tangente es horizontal' },
  { x: -4, y: 3, cuenta: 'y\' = −(−4)/3 = 4/3', nota: 'la tangente sube' },
  { x: -5, y: 0, cuenta: 'y\' = −(−5)/0', nota: 'no existe: tangente vertical' },
  { x: 0, y: -5, cuenta: 'y\' = −0/(−5) = 0', nota: 'la tangente es horizontal' },
  { x: 5, y: 0, cuenta: 'y\' = −5/0', nota: 'no existe: tangente vertical' }
];
// Los ángulos de las paradas, siempre hacia adelante (contra las manecillas), y el regreso a (3, 4), una vuelta después.
const ANGULOS_V = (() => {
  const a = [];
  for (const p of PARADAS_V) {
    let t = Math.atan2(p.y, p.x);
    while (a.length && t <= a[a.length - 1]) t += 2 * Math.PI;
    a.push(t);
  }
  a.push(a[0] + 2 * Math.PI);
  return a;
})();
const QUEDA_V = 3.0;
const LV = (() => {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: 2.4 }; L.ecuacion = t + 0.3; t += 2.4 + 0.4;
  L.formula = t; t += 0.6;
  L.aparece = t; t += 0.9;
  for (let i = 0; i < ANGULOS_V.length; i++) {
    if (i > 0) {
      const dura = 1.2 + (ANGULOS_V[i] - ANGULOS_V[i - 1]) / GRADO / 60;
      L.tramos.push({ de: i - 1, a: i, inicio: t, dura });
      t += dura;
    }
    if (i < PARADAS_V.length) {
      L.paradas.push({ i, llega: t, dato: t + 0.3, sale: t + QUEDA_V });
      t += QUEDA_V;
    }
  }
  L.final = t + 0.3; t += 0.3 + 3.6;
  L.fin = t;
  return L;
})();
// El ángulo en el instante t: de parada en parada, arrancando y frenando con suavidad.
function anguloEn(L, angulos, tiempo) {
  let a = angulos[0], tramo = -1;
  for (let i = 0; i < L.tramos.length; i++) {
    const tr = L.tramos[i];
    if (tiempo >= tr.inicio + tr.dura) a = angulos[tr.a];
    else if (tiempo >= tr.inicio) { a = angulos[tr.de] + (angulos[tr.a] - angulos[tr.de]) * suave((tiempo - tr.inicio) / tr.dura); tramo = i; }
  }
  return { a, tramo };
}
const punto = (x, y) => `(${x < 0 ? '−' : ''}${Math.abs(x)}, ${y < 0 ? '−' : ''}${Math.abs(y)})`;

function escenaVuelta(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="vuelta"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS[nombre];
    c = cuadricula(Ac.caja);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.marco = make('g', { opacity: 0 }, capa);
    plano(el.marco, Ac.caja, c);
    el.curva = make('path', { class: 'di-curva', d: 'M0 0', opacity: 0 }, capa);
    el.radio = make('path', { class: 'di-radio', d: 'M0 0', opacity: 0 }, capa);
    el.angulo = make('path', { class: 'di-angulo', d: 'M0 0', opacity: 0 }, capa);
    el.tangente = make('path', { class: 'di-tangente', d: 'M0 0', opacity: 0 }, capa);
    el.punto = make('circle', { class: 'di-punto', r: R_P, opacity: 0 }, capa);

    const Lc = Ac.lectura;
    if (Lc.ancha) {
      el.ecuacion = renglones(capa, Lc, Lc.fija, [['x² + y² = 25', 'meta']]);
      el.formula = renglones(capa, Lc, Lc.fija, [[null], ['y\' = −x/y']]);
      el.datos = PARADAS_V.map(p => renglones(capa, Lc, Lc.filas, [['en ' + punto(p.x, p.y)], [p.cuenta, 'acento'], [p.nota, 'meta']]));
      el.final = renglones(capa, Lc, Lc.filas, [['en cada punto,'], ['la tangente es', 'acento'], ['perpendicular al radio', 'acento']]);
    } else {
      el.ecuacion = renglones(capa, Lc, Lc.fija, [['x² + y² = 25', 'meta']]);
      el.formula = renglones(capa, Lc, Lc.fija.map(y => y), [[null]]);
      // En el celular, la fórmula va en el mismo renglón que la ecuación, a la derecha.
      texto(el.formula, { x: Ac.W - 20, y: Lc.fija[0], class: 'di-fila', 'text-anchor': 'end' }, 'y\' = −x/y');
      el.datos = PARADAS_V.map(p => renglones(capa, Lc, Lc.filas, [['en ' + punto(p.x, p.y) + ': ' + p.cuenta, 'acento'], [p.nota, 'meta']]));
      el.final = renglones(capa, Lc, Lc.filas, [['la tangente es perpendicular al radio', 'acento'], ['en cada punto', 'meta']]);
    }
  }

  function dibuja(tiempo) {
    set(el.marco, { opacity: aparece(tiempo, LV.marco, 1.0) });
    const pc = suave((tiempo - LV.curva.inicio) / LV.curva.dura);
    set(el.curva, { d: pc > 0 ? arco(c, 0, 2 * Math.PI * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    set(el.ecuacion, { opacity: aparece(tiempo, LV.ecuacion, 0.6) });
    set(el.formula, { opacity: aparece(tiempo, LV.formula, 0.6) });

    const { a, tramo } = anguloEn(LV, ANGULOS_V, tiempo);
    const x = RADIO * Math.cos(a), y = RADIO * Math.sin(a);
    const opP = aparece(tiempo, LV.aparece, 0.7);
    const tg = tangenteEn(c, x, y);
    set(el.tangente, { d: segmento(c, tg.s), opacity: opP });
    set(el.radio, { d: `M${r2(c.X(0))} ${r2(c.Y(0))}L${r2(c.X(x))} ${r2(c.Y(y))}`, opacity: opP });
    // La marca del ángulo recto: un cuadrito con un lado sobre el radio (hacia el centro) y otro sobre la tangente.
    const ux = x / RADIO, uy = y / RADIO, e = ESQUINA;
    const A = { x: x - e * ux, y: y - e * uy }, B = { x: A.x + e * tg.tx, y: A.y + e * tg.ty }, C = { x: x + e * tg.tx, y: y + e * tg.ty };
    set(el.angulo, { d: `M${r2(c.X(A.x))} ${r2(c.Y(A.y))}L${r2(c.X(B.x))} ${r2(c.Y(B.y))}L${r2(c.X(C.x))} ${r2(c.Y(C.y))}`, opacity: opP });
    const P = { x: c.X(x), y: c.Y(y) };
    set(el.punto, { cx: P.x, cy: P.y, opacity: opP });

    // Lo que se lee: la cuenta en cada parada (se va antes de que arranque el siguiente tramo: sólo se lee con el punto
    // quieto) y, al final, la perpendicular.
    const datos = el.datos.map((nodo, i) => {
      const p = LV.paradas[i];
      const o = Math.min(aparece(tiempo, p.dato, 0.5), 1 - aparece(tiempo, p.sale - 0.5, 0.4));
      set(nodo, { opacity: o });
      return o;
    });
    const opF = aparece(tiempo, LV.final, 0.6);
    set(el.final, { opacity: opF });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: c.K, ventana: c.ventana, caja: Ac.caja, W: Ac.W, H: Ac.H,
      angulo: a, tramo, punto: { x, y, px: P.x, py: P.y, op: opP, r: R_P },
      tangente: { s: tg.s, tx: tg.tx, ty: tg.ty, op: opP }, angulo90: { A, B, C, op: opP },
      datos: datos.map((o, i) => ({ op: o, textos: textos(el.datos[i]) })),
      final: { op: opF, textos: textos(el.final) },
      fijas: { ecuacion: op(el.ecuacion), formula: op(el.formula), textos: textos(el.ecuacion).concat(textos(el.formula)) },
      curva: { d: el.curva.getAttribute('d'), op: op(el.curva) }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LV.fin : 0;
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

  svg.__di = {
    L: LV, ACOMODOS, PARADAS: PARADAS_V, ANGULOS: ANGULOS_V, MEDIO, VENTANA, RADIO,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LV.fin) { t = Math.min(LV.fin, t + dt); dibuja(t); } },
    still() { t = LV.fin; dibuja(t); }
  };
}

/* ============================ Las dos ramas ============================ */
const CORTE = 3;        // donde se queda la recta vertical: x = 3, y = 4 o y = −4
const LR = (() => {
  const L = {};
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.curva = { inicio: t, dura: 2.0 }; L.ecuacion = t + 0.3; t += 2.0 + 0.4;
  L.barrido = { inicio: t, dura: 4.2, de: -6, a: CORTE }; t += 4.2;
  L.corte = t + 0.1;
  L.grupos = [{ entra: t + 0.4, sale: t + 4.0 }]; t += 4.0;
  L.quitaBarrido = t - 0.4;
  L.arriba = t + 0.2; L.tanArriba = t + 0.4; L.grupos.push({ entra: t + 0.6, sale: t + 4.4 }); t += 4.4;
  L.abajo = t + 0.2; L.tanAbajo = t + 0.4; L.grupos.push({ entra: t + 0.6, sale: t + 4.4 }); t += 4.4;
  L.ambas = t + 0.2; L.grupos.push({ entra: t + 0.6, sale: null }); t += 4.2;
  L.fin = t;
  return L;
})();
const GRUPOS_R = {
  ancha: [
    [['con x = 3,'], ['y = 4 o y = −4', 'acento'], ['dos valores: no es función', 'meta']],
    [['la rama de arriba'], ['y = √(25 − x²)'], ['en (3, 4): y\' = −3/4', 'acento']],
    [['la rama de abajo'], ['y = −√(25 − x²)'], ['en (3, −4): y\' = 3/4', 'acento']],
    [['una sola fórmula,'], ['y\' = −x/y,', 'acento'], ['para las dos ramas', 'meta']]
  ],
  estrecha: [
    [['con x = 3: y = 4 o y = −4', 'acento'], ['dos valores: no es función', 'meta']],
    [['arriba, y = √(25 − x²)'], ['en (3, 4): y\' = −3/4', 'acento']],
    [['abajo, y = −√(25 − x²)'], ['en (3, −4): y\' = 3/4', 'acento']],
    [['una sola fórmula, y\' = −x/y,', 'acento'], ['para las dos ramas', 'meta']]
  ]
};

function escenaRamas(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="ramas"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS[nombre];
    c = cuadricula(Ac.caja);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.marco = make('g', { opacity: 0 }, capa);
    plano(el.marco, Ac.caja, c);
    el.base = make('path', { class: 'di-curva di-curva--apagada', d: 'M0 0', opacity: 0 }, capa);
    el.arriba = make('path', { class: 'di-curva', d: arco(c, Math.PI, 0), opacity: 0 }, capa);
    el.abajo = make('path', { class: 'di-curva', d: arco(c, Math.PI, 2 * Math.PI), opacity: 0 }, capa);
    el.vertical = make('path', { class: 'di-vertical', d: 'M0 0', opacity: 0 }, capa);
    el.tanArriba = make('path', { class: 'di-tangente', d: segmento(c, tangenteEn(c, CORTE, 4).s), opacity: 0 }, capa);
    el.tanAbajo = make('path', { class: 'di-tangente', d: segmento(c, tangenteEn(c, CORTE, -4).s), opacity: 0 }, capa);
    el.cortes = [0, 1].map(() => make('circle', { class: 'di-corte', r: 3.6, opacity: 0 }, capa));
    el.puntos = [4, -4].map(y => make('circle', { class: 'di-punto', cx: c.X(CORTE), cy: c.Y(y), r: R_P, opacity: 0 }, capa));
    const Lc = Ac.lectura;
    el.ecuacion = renglones(capa, Lc, Lc.fija, [['x² + y² = 25', 'meta']]);
    el.grupos = GRUPOS_R[nombre].map(lista => renglones(capa, Lc, Lc.filas, lista));
  }

  function dibuja(tiempo) {
    set(el.marco, { opacity: aparece(tiempo, LR.marco, 1.0) });
    // Las dos mitades a la vez, de (−5, 0) a (5, 0): la de arriba y la de abajo.
    const pc = suave((tiempo - LR.curva.inicio) / LR.curva.dura);
    set(el.base, { d: pc > 0 ? arco(c, Math.PI, Math.PI - Math.PI * pc) + arco(c, Math.PI, Math.PI + Math.PI * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    set(el.ecuacion, { opacity: aparece(tiempo, LR.ecuacion, 0.6) });

    // La recta vertical x = cx, de −6 a 3, y sus cortes con la circunferencia.
    const B = LR.barrido, pb = suave((tiempo - B.inicio) / B.dura);
    const cx = B.de + (B.a - B.de) * pb;
    const opV = ventana(tiempo, B.inicio, LR.quitaBarrido, 0.5);
    const sv = recortaSegmento({ x: cx, y: VENTANA.y0 }, { x: cx, y: VENTANA.y1 }, adentro(c, 1.5));
    set(el.vertical, { d: segmento(c, sv), opacity: opV });
    const dentro = cx >= -RADIO ? Math.sqrt(Math.max(0, RADIO * RADIO - cx * cx)) : null;
    const opC = dentro === null ? 0 : Math.min(opV, clamp((cx + RADIO) / 0.25), 1 - aparece(tiempo, LR.corte, 0.4));
    const cortes = [1, -1].map((s, i) => {
      const yy = dentro === null ? 0 : s * dentro;
      set(el.cortes[i], { cx: c.X(cx), cy: c.Y(yy), opacity: opC });
      return { x: cx, y: yy, op: opC };
    });
    const opP = aparece(tiempo, LR.corte, 0.4);
    el.puntos.forEach(n => set(n, { opacity: opP }));

    // Las ramas que se iluminan por turnos, y sus tangentes.
    const luzArriba = ventana(tiempo, LR.arriba, LR.abajo, 0.6) + aparece(tiempo, LR.ambas, 0.6);
    const luzAbajo = aparece(tiempo, LR.abajo, 0.6);
    set(el.arriba, { opacity: luzArriba });
    set(el.abajo, { opacity: luzAbajo });
    const opTA = ventana(tiempo, LR.tanArriba, LR.abajo, 0.6) + aparece(tiempo, LR.ambas + 0.2, 0.6);
    const opTB = aparece(tiempo, LR.tanAbajo, 0.6);
    set(el.tanArriba, { opacity: opTA });
    set(el.tanAbajo, { opacity: opTB });

    const grupos = el.grupos.map((nodo, i) => {
      const g = LR.grupos[i];
      const o = Math.min(aparece(tiempo, g.entra, 0.5), g.sale === null ? 1 : 1 - aparece(tiempo, g.sale - 0.5, 0.4));
      set(nodo, { opacity: o });
      return { op: o, textos: textos(nodo) };
    });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: c.K, ventana: c.ventana, caja: Ac.caja, W: Ac.W, H: Ac.H,
      vertical: { x: cx, s: sv, op: opV }, cortes, puntos: [{ x: CORTE, y: 4, op: opP }, { x: CORTE, y: -4, op: opP }],
      luz: { arriba: luzArriba, abajo: luzAbajo },
      tangentes: [{ ...tangenteEn(c, CORTE, 4), op: opTA }, { ...tangenteEn(c, CORTE, -4), op: opTB }],
      grupos, ecuacion: { op: op(el.ecuacion), textos: textos(el.ecuacion) },
      curva: { base: el.base.getAttribute('d'), arriba: el.arriba.getAttribute('d'), abajo: el.abajo.getAttribute('d') }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LR.fin : 0;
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

  svg.__di = {
    L: LR, ACOMODOS, GRUPOS: GRUPOS_R, CORTE, MEDIO, VENTANA, RADIO,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LR.fin) { t = Math.min(LR.fin, t + dt); dibuja(t); } },
    still() { t = LR.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { vuelta: escenaVuelta, ramas: escenaRamas };
const scenes = [...document.querySelectorAll('[data-escena-di]')]
  .filter(svg => factories[svg.dataset.escenaDi])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaDi](svg) }));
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
