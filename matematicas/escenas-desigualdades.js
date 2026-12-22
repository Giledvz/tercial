/* Escenas de «Las desigualdades»: dos, cada una en su propio <svg> (data-escena-des). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__des la congela en cualquier instante y devuelve dónde quedó cada cosa.
   Las dos dibujan una recta numérica con una marca en cada entero y su número abajo: cada número cae en su marca
   (K unidades del dibujo por cada 1).

   ---------------- Lo que hace cada paso (data-escena-des="pasos") ----------------
   En la recta de −5 a 5, dos puntos: el −1, del color del nivel, y el 2, en un neutro oscuro. Como −1 < 2, el de color
   está a la izquierda. Tres pasos, cada uno desde −1 < 2:
     · suma 2: los dos se recorren 2 a la derecha, juntos: 1 < 4. El orden se queda.
     · por 2: cada uno se aleja del 0 al doble: −2 < 4. El orden se queda.
     · por −1: cada uno da media vuelta por arriba del 0, como en Los signos: el −1 por un semicírculo de radio 1 hasta
       el 1, y el 2 por uno de radio 2 hasta el −2. Los dos semicírculos tienen el centro en el 0, así que nunca se
       cruzan. Queda 1 > −2: el de color pasó a la derecha. El orden se voltea.
   Entre un paso y otro, los puntos se desvanecen donde quedaron y vuelven a aparecer en −1 y 2: el regreso no es una
   operación. Al final: sumar, o multiplicar por un positivo, deja el orden; por un negativo, se voltea.

   ---------------- La solución que se pinta (data-escena-des="pinta") ----------------
   7 − 3x ≤ 1. Resta 7: −3x ≤ −6. Entre −3, que es negativo, se voltea: x ≥ 2. En la recta de −3 a 7, el 2 entra: punto
   relleno. Desde él se pinta hacia la derecha, hasta la flecha (sigue sin fin): el intervalo [2, ∞). Para comprobar,
   una marca en el 3, de adentro (7 − 9 = −2 ≤ 1, sí) y otra en el 0, de afuera (7 − 0 = 7 ≤ 1, no).

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), lo que se lee va arriba en
   renglones; en una angosta (el celular), igual, más chico. Nada se dibuja fuera de su ventana ni se encima: los
   textos van arriba, la recta abajo, y las medias vueltas y las marcas de comprobar, entre los dos. Las escenas no
   miden su texto: todo va anclado a una orilla, con aire. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;     // px de ancho del dibujo: por debajo, el acomodo angosto
const MENOS = '−';
const num = v => (v < 0 ? MENOS : '') + Math.abs(v);

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
// Un renglón; cada parte puede llevar su clase (el número de color, el símbolo que se voltea).
function fila(parent, x, y, partes, cls) {
  const t = make('text', { x, y, class: 'des-fila' + (cls ? ' des-fila--' + cls : '') }, parent);
  for (const p of [].concat(partes)) {
    const [s, c] = Array.isArray(p) ? p : [p, null];
    const ts = make('tspan', c ? { class: 'des-fila__' + c } : {}, t);
    ts.textContent = s;
  }
  return t;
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
const textos = g => [...g.querySelectorAll('text')].map(n => n.textContent);

// La recta: los valores de v0 a v1 van de x0 a x1, a la altura y.
function recta(R) {
  const K = (R.x1 - R.x0) / (R.v1 - R.v0);
  return { ...R, K, X: v => R.x0 + (v - R.v0) * K };
}
function dibujaRecta(g, R, Ac) {
  make('path', { class: 'des-eje', d: `M${r2(R.x0 - R.sobra)} ${R.y}H${r2(R.x1 + R.sobra)}` }, g);
  let d = '';
  for (let v = R.v0; v <= R.v1; v++) d += `M${r2(R.X(v))} ${R.y - Ac.marca}V${R.y + Ac.marca}`;
  make('path', { class: 'des-marca', d }, g);
  for (let v = R.v0; v <= R.v1; v++) texto(g, { x: R.X(v), y: R.y + Ac.bajoNum, class: 'des-num', 'text-anchor': 'middle' }, num(v));
}
// Un punto en la recta (o arriba de ella, a «alto» unidades): su centro.
const centro = (R, v, alto = 0) => ({ x: R.X(v), y: R.y - alto * R.K });

/* ============================ Lo que hace cada paso ============================ */
const A0 = -1, B0 = 2;   // −1 < 2
const ACOMODOS_P = {
  ancha: { W: 640, H: 298, recta: { v0: -5, v1: 5, x0: 60, x1: 580, y: 262, sobra: 16 }, filas: { x: 40, y: [40, 70, 98, 126] }, r: 7, marca: 6, bajoNum: 26 },
  estrecha: { W: 360, H: 226, recta: { v0: -5, v1: 5, x0: 26, x1: 334, y: 192, sobra: 12 }, filas: { x: 20, y: [26, 50, 72, 94] }, r: 6, marca: 5, bajoNum: 22 }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_P)) {
  const R = recta(Ac.recta);
  // La media vuelta más alta (radio 2) con su punto no llega a los renglones; los números caben abajo.
  if (R.y - 2 * R.K - Ac.r - 12 < Ac.filas.y[3] + 6) throw new Error('desigualdades: la media vuelta se encima con los renglones en ' + nombre);
  if (R.y + Ac.bajoNum + 6 > Ac.H || R.x1 + R.sobra > Ac.W || R.x0 - R.sobra < 0) throw new Error('desigualdades: no cabe la recta en ' + nombre);
}
const LP = (() => {
  const L = {};
  let t = 0.3;
  L.recta = t; t += 1.0;   // un segundo con la recta sola
  L.puntos = t; L.inicio = t + 0.4; t += 4.2;
  const fase = (dura, ultima) => {
    const f = { titulo: t, mueve: t + 0.7, dura };
    f.lee = f.mueve + dura + 0.2;
    if (ultima) return f;
    f.sale = f.lee + 3.4; f.vuelve = f.sale + 0.5;
    t = f.vuelve + 0.9;
    return f;
  };
  L.suma = fase(1.6);
  L.por = fase(1.8);
  L.neg = fase(2.6, true);
  L.final = L.neg.lee + 3.4;
  L.fin = L.final + 4.6;
  return L;
})();
const FASES = [
  { id: 'suma', titulo: 'suma 2', a: 1, b: 4, filas: [[['1', 'a'], ' < ', ['4', 'b']], 'el orden se queda'] },
  { id: 'por', titulo: 'por 2', a: -2, b: 4, filas: [[['−2', 'a'], ' < ', ['4', 'b']], 'el orden se queda'] },
  { id: 'neg', titulo: 'por −1', a: 1, b: -2, filas: [[['1', 'a'], ' ', ['>', 'voltea'], ' ', ['−2', 'b']], 'el orden se voltea'] }
];
// Dónde va cada punto en el instante t: su valor en la recta y su altura (sólo en la media vuelta).
function posicionesP(t) {
  const L = LP;
  let a = A0, b = B0, altoA = 0, altoB = 0, fase = 'inicio';
  const p = f => suave((t - f.mueve) / f.dura);
  if (t >= L.neg.mueve) {
    fase = 'neg';
    const q = p(L.neg), ta = Math.PI * (1 - q), tb = Math.PI * q;
    a = Math.cos(ta); altoA = Math.sin(ta);
    b = 2 * Math.cos(tb); altoB = 2 * Math.sin(tb);
  } else if (t >= L.por.mueve && t < L.por.sale + 0.5) {
    fase = 'por';
    const s = 1 + p(L.por);
    a = A0 * s; b = B0 * s;
  } else if (t >= L.suma.mueve && t < L.suma.sale + 0.5) {
    fase = 'suma';
    const d = 2 * p(L.suma);
    a = A0 + d; b = B0 + d;
  }
  // los puntos se desvanecen donde quedaron y vuelven a aparecer en −1 y 2
  let o = aparece(t, L.puntos, 0.6);
  for (const f of [L.suma, L.por]) if (t >= f.sale && t < f.vuelve + 0.5) o = t < f.sale + 0.5 ? 1 - aparece(t, f.sale, 0.5) : aparece(t, f.sale + 0.5, 0.5);
  return { a, b, altoA, altoB, o, fase };
}
// La traza de la media vuelta de radio r, del ángulo de0 al ángulo a0 (en radianes, 0 a la derecha): una poligonal fina.
function trazaArco(R, r, de0, a0) {
  if (Math.abs(a0 - de0) < 1e-4) return 'M0 0';
  const n = Math.max(2, Math.ceil(Math.abs(a0 - de0) / (Math.PI / 60)));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const th = de0 + (a0 - de0) * i / n, P = centro(R, r * Math.cos(th), r * Math.sin(th));
    d += (i ? 'L' : 'M') + r2(P.x) + ' ' + r2(P.y);
  }
  return d;
}

function escenaPasos(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="pasos"]');
  let Ac = null, R = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  function arma(nombre) {
    nombreAcomodo = nombre;
    svg.setAttribute('data-acomodo', nombre);
    Ac = ACOMODOS_P[nombre];
    R = recta(Ac.recta);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.recta = make('g', {}, capa);
    dibujaRecta(el.recta, R, Ac);
    el.guiaA = make('path', { class: 'des-guia', d: 'M0 0', opacity: 0 }, capa);
    el.guiaB = make('path', { class: 'des-guia', d: 'M0 0', opacity: 0 }, capa);
    el.b = make('circle', { class: 'des-punto des-punto--b', r: Ac.r, opacity: 0 }, capa);
    el.a = make('circle', { class: 'des-punto', r: Ac.r, opacity: 0 }, capa);
    const F = Ac.filas, y = F.y;
    el.inicio = make('g', { opacity: 0 }, capa);
    fila(el.inicio, F.x, y[0], [['−1', 'a'], ' < ', ['2', 'b']]);
    el.nota0 = make('g', { opacity: 0 }, capa);
    fila(el.nota0, F.x, y[1], 'el de color está a la izquierda', 'meta');
    el.fases = FASES.map(f => {
      const g = { titulo: make('g', { opacity: 0 }, capa), lee: make('g', { opacity: 0 }, capa) };
      fila(g.titulo, F.x, y[1], f.titulo);
      fila(g.lee, F.x, y[2], f.filas[0]);
      fila(g.lee, F.x, y[3], f.filas[1], f.id === 'neg' ? 'acento' : 'meta');
      return g;
    });
    el.final = make('g', { opacity: 0 }, capa);
    fila(el.final, F.x, y[1], 'sumar, o multiplicar por un positivo:');
    fila(el.final, F.x, y[2], 'el orden se queda', 'meta');
    fila(el.final, F.x, y[3], 'por un negativo, se voltea', 'acento');
  }

  function dibuja(tiempo) {
    const L = LP;
    set(el.recta, { opacity: 1 });   // la recta es el escenario: está desde el principio
    const P = posicionesP(tiempo);
    const pa = centro(R, P.a, P.altoA), pb = centro(R, P.b, P.altoB);
    set(el.a, { cx: pa.x, cy: pa.y, opacity: P.o });
    set(el.b, { cx: pb.x, cy: pb.y, opacity: P.o });
    // La traza de cada media vuelta se queda: dice por dónde pasó cada punto.
    const q = suave((tiempo - L.neg.mueve) / L.neg.dura);
    const oG = tiempo >= L.neg.mueve ? 1 : 0;
    set(el.guiaA, { d: trazaArco(R, 1, Math.PI, Math.PI * (1 - q)), opacity: oG });
    set(el.guiaB, { d: trazaArco(R, 2, 0, Math.PI * q), opacity: oG });
    // Lo que se lee: «−1 < 2» se queda; abajo, cada paso con su resultado; al final, la regla.
    set(el.inicio, { opacity: aparece(tiempo, L.inicio, 0.6) });
    // «el de color está a la izquierda» se va antes de que llegue «suma 2», en el mismo renglón
    set(el.nota0, { opacity: ventana(tiempo, L.inicio + 0.4, L.suma.titulo - 0.6, 0.5) });
    const fs = [L.suma, L.por, L.neg];
    const ops = el.fases.map((g, i) => {
      const f = fs[i], hasta = f.sale !== undefined ? f.sale : L.final - 0.5;
      const oT = ventana(tiempo, f.titulo, hasta, 0.5), oL = ventana(tiempo, f.lee, hasta, 0.5);
      set(g.titulo, { opacity: oT });
      set(g.lee, { opacity: oL });
      return { titulo: oT, lee: oL };
    });
    const oF = aparece(tiempo, L.final, 0.6);
    set(el.final, { opacity: oF });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, K: R.K, recta: { v0: R.v0, v1: R.v1, x0: R.x0, x1: R.x1, y: R.y }, r: Ac.r,
      puntos: { a: { v: P.a, alto: P.altoA, x: pa.x, y: pa.y }, b: { v: P.b, alto: P.altoB, x: pb.x, y: pb.y }, op: P.o, fase: P.fase },
      guias: { a: el.guiaA.getAttribute('d'), b: el.guiaB.getAttribute('d'), op: oG },
      inicio: { op: op(el.inicio), textos: textos(el.inicio) },
      fases: ops.map((o, i) => ({ ...o, textos: textos(el.fases[i].titulo).concat(textos(el.fases[i].lee)) })),
      final: { op: oF, textos: textos(el.final) }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LP.fin : 0;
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

  svg.__des = {
    L: LP, ACOMODOS: ACOMODOS_P, FASES,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LP.fin) { t = Math.min(LP.fin, t + dt); dibuja(t); } },
    still() { t = LP.fin; dibuja(t); }
  };
}

/* ============================ La solución que se pinta ============================ */
const EXTREMO = 2, SONDAS = [{ v: 3, cuenta: 'x = 3: 7 − 9 = −2 ≤ 1, sí', dentro: true }, { v: 0, cuenta: 'x = 0: 7 − 0 = 7 ≤ 1, no', dentro: false }];
const ACOMODOS_S = {
  ancha: {
    W: 640, H: 262, recta: { v0: -3, v1: 7, x0: 60, x1: 560, y: 220, sobra: 16 }, finRayo: 578, punta: 16, r: 7, marca: 6, bajoNum: 26,
    izq: { x: 40, y: [40, 68, 96] }, der: { x: 352, y: [40, 68, 96, 124] }, sonda: { texto: 188, punta: 206, alto: 10, medio: 6 }
  },
  estrecha: {
    W: 360, H: 252, recta: { v0: -3, v1: 7, x0: 26, x1: 314, y: 224, sobra: 12 }, finRayo: 330, punta: 13, r: 6, marca: 5, bajoNum: 22,
    izq: { x: 20, y: [24, 46, 68] }, der: { x: 20, y: [90, 112, 134, 156] }, sonda: { texto: 194, punta: 210, alto: 9, medio: 5 }
  }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_S)) {
  const R = recta(Ac.recta);
  if (Ac.finRayo + Ac.punta > Ac.W - 4 || Ac.finRayo <= R.x1) throw new Error('desigualdades: la flecha no cabe en ' + nombre);
  if (Ac.sonda.texto - 14 < Math.max(Ac.izq.y[2], Ac.der.y[3]) + 6) throw new Error('desigualdades: las marcas se enciman con los renglones en ' + nombre);
  if (Ac.sonda.punta + 2 > R.y - Ac.r - 2) throw new Error('desigualdades: las marcas tocan los puntos en ' + nombre);
  if (R.y + Ac.bajoNum + 6 > Ac.H) throw new Error('desigualdades: no caben los números en ' + nombre);
}
const LS = (() => {
  const L = {};
  let t = 0.3;
  L.recta = t; t += 1.0;   // un segundo con la recta sola
  L.f0 = t; t += 1.6;
  L.f1 = t; t += 2.0;
  L.f2 = t; t += 2.2;
  L.punto = t; L.g0 = t + 0.3; t += 2.2;
  L.rayo = { inicio: t, dura: 2.2 }; t += 2.4;
  L.g1 = t; t += 2.0;
  L.sondas = SONDAS.map(() => { const s = { entra: t, lee: t + 0.4 }; t += 2.8; return s; });
  L.fin = t + 3.2;
  return L;
})();

function escenaPinta(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="pinta"]');
  let Ac = null, R = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  function arma(nombre) {
    nombreAcomodo = nombre;
    svg.setAttribute('data-acomodo', nombre);
    Ac = ACOMODOS_S[nombre];
    R = recta(Ac.recta);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.recta = make('g', {}, capa);
    dibujaRecta(el.recta, R, Ac);
    el.rayo = make('path', { class: 'des-pinta', d: 'M0 0', opacity: 0 }, capa);
    el.punta = make('path', { class: 'des-punta', d: 'M0 0', opacity: 0 }, capa);
    el.punto = make('circle', { class: 'des-punto', r: Ac.r, cx: R.X(EXTREMO), cy: R.y, opacity: 0 }, capa);
    const S = Ac.sonda;
    el.sondas = SONDAS.map(s => {
      const g = make('g', { opacity: 0 }, capa), x = R.X(s.v);
      make('path', { class: 'des-sonda', d: `M${r2(x - S.medio)} ${S.punta - S.alto}L${r2(x + S.medio)} ${S.punta - S.alto}L${r2(x)} ${S.punta}Z` }, g);
      texto(g, { x, y: S.texto, class: 'des-sonda-texto', 'text-anchor': 'middle' }, 'x = ' + num(s.v));
      return g;
    });
    const I = Ac.izq, D = Ac.der;
    el.f = [
      fila(make('g', { opacity: 0 }, capa), I.x, I.y[0], '7 − 3x ≤ 1').parentNode,
      fila(make('g', { opacity: 0 }, capa), I.x, I.y[1], 'resta 7: −3x ≤ −6').parentNode,
      fila(make('g', { opacity: 0 }, capa), I.x, I.y[2], ['entre −3, se voltea: x ', ['≥', 'voltea'], ' 2']).parentNode
    ];
    el.g = [
      fila(make('g', { opacity: 0 }, capa), D.x, D.y[0], 'el 2 entra: punto relleno', 'meta').parentNode,
      fila(make('g', { opacity: 0 }, capa), D.x, D.y[1], '[2, ∞)', 'acento').parentNode,
      ...SONDAS.map((s, i) => fila(make('g', { opacity: 0 }, capa), D.x, D.y[2 + i], s.cuenta, s.dentro ? null : 'meta').parentNode)
    ];
  }

  function dibuja(tiempo) {
    const L = LS;
    set(el.recta, { opacity: 1 });   // la recta es el escenario: está desde el principio
    const oF = [L.f0, L.f1, L.f2].map((desde, i) => { const o = aparece(tiempo, desde, 0.6); set(el.f[i], { opacity: o }); return o; });
    const oP = aparece(tiempo, L.punto, 0.6);
    set(el.punto, { opacity: oP });
    // El rayo crece desde el 2 hacia la derecha; la flecha aparece cuando llega.
    const pr = suave((tiempo - L.rayo.inicio) / L.rayo.dura), x2 = R.X(EXTREMO), xf = x2 + (Ac.finRayo - x2) * pr;
    set(el.rayo, { d: pr > 0 ? `M${r2(x2)} ${R.y}H${r2(xf)}` : 'M0 0', opacity: pr > 0 ? 1 : 0 });
    const oPunta = aparece(tiempo, L.rayo.inicio + L.rayo.dura, 0.4), h = Ac.punta;   // sólo cuando el rayo ya llegó
    set(el.punta, { d: `M${Ac.finRayo} ${R.y - h * 0.45}L${Ac.finRayo + h} ${R.y}L${Ac.finRayo} ${R.y + h * 0.45}Z`, opacity: oPunta });
    const oG = [L.g0, L.g1, ...L.sondas.map(s => s.lee)].map((desde, i) => { const o = aparece(tiempo, desde, 0.6); set(el.g[i], { opacity: o }); return o; });
    const oS = L.sondas.map((s, i) => { const o = aparece(tiempo, s.entra, 0.6); set(el.sondas[i], { opacity: o }); return o; });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, K: R.K, recta: { v0: R.v0, v1: R.v1, x0: R.x0, x1: R.x1, y: R.y }, r: Ac.r,
      punto: { x: x2, y: R.y, op: oP, v: EXTREMO }, rayo: { de: x2, a: xf, op: pr > 0 ? 1 : 0 }, punta: { base: Ac.finRayo, pico: Ac.finRayo + h, op: oPunta },
      sondas: SONDAS.map((s, i) => ({ v: s.v, x: R.X(s.v), op: oS[i] })),
      izq: oF.map((o, i) => ({ op: o, textos: textos(el.f[i]) })), der: oG.map((o, i) => ({ op: o, textos: textos(el.g[i]) }))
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

  svg.__des = {
    L: LS, ACOMODOS: ACOMODOS_S, SONDAS,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LS.fin) { t = Math.min(LS.fin, t + dt); dibuja(t); } },
    still() { t = LS.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { pasos: escenaPasos, pinta: escenaPinta };
const scenes = [...document.querySelectorAll('[data-escena-des]')]
  .filter(svg => factories[svg.dataset.escenaDes])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaDes](svg) }));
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
