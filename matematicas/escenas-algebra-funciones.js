/* Escenas de «El álgebra de funciones»: dos, cada una en su propio <svg> (data-escena-alf). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__alf la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- La suma, punto por punto (data-escena-alf="suma") ----------------
   Las gráficas de f(x) = x² − 6x + 10 (una parábola) y de g(x) = x (una recta), en la ventana x de −1 a 5, y de −1 a
   7, con la misma escala en los dos ejes. Desde el primer cuadro se ven las dos. Luego, en x = 1, 2, 3 y 4, una por
   una:
   1. una guía vertical marca la x, con el punto de f y el de g; se leen f(x) y g(x);
   2. aparece una barra con la altura de g, del eje a g(x), y sube entera, sin estirarse, hasta quedar encima del punto
      de f: de f(x) a f(x) + g(x);
   3. su punta marca el punto de f + g, que se queda, y se lee la cuenta: (f + g)(1) = 5 + 1 = 6;
   4. la barra, la guía y las lecturas se van.
   Las sumas: 5 + 1 = 6, 2 + 2 = 4, 1 + 3 = 4 y 2 + 4 = 6. Al final, la curva de f + g, x² − 5x + 10, se traza por los
   cuatro puntos, y abajo de la leyenda se ve la cuenta: x² − 6x + 10 + x = x² − 5x + 10. Cada curva se corta justo en
   la orilla de la ventana: f entra por arriba en x = 3 − √6 (ahí vale 7); la suma, entre x = (5 − √13)/2 y
   x = (5 + √13)/2, donde vale 7; g va de (−1, −1) a (5, 5).

   ---------------- Las máquinas en fila (data-escena-alf="maquinas") ----------------
   Dos máquinas, g(x) = x² y f(x) = 2x + 1, como las de Funciones. Arriba, f(g(2)): el 2 entra a g (pasa por detrás de
   su frente) y adentro se ve la cuenta, 2² = 4; sale el 4, que entra a f: 2 · 4 + 1 = 9, y sale el 9. Abajo, con las
   máquinas al revés, g(f(2)): 2 · 2 + 1 = 5 y 5² = 25. Al final, un anillo marca los dos resultados, 9 y 25. Cada
   ficha se detiene entre una máquina y otra; nada se encima.

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), lado a lado; en una angosta (el
   celular), uno abajo del otro; y en la tele (la pantalla proyectada), uno más ancho y con letra más grande. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
const num = v => (v < 0 ? '−' : '') + Math.abs(v);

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
// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}
const op = n => +n.getAttribute('opacity');

/* ================= La suma, punto por punto ================= */
const VS = { x0: -1, x1: 5, y0: -1, y1: 7 };
const fS = x => x * x - 6 * x + 10, gS = x => x, sS = x => x * x - 5 * x + 10;
// Lo visible de cada curva, cortado justo en la orilla de la ventana.
const TRAMOS_S = {
  f: [3 - Math.sqrt(6), VS.x1],                              // f(3 − √6) = 7
  g: [VS.x0, VS.x1],                                         // de (−1, −1) a (5, 5)
  s: [(5 - Math.sqrt(13)) / 2, (5 + Math.sqrt(13)) / 2]      // la suma vale 7 en los dos
};
const PARADAS_S = [1, 2, 3, 4];
const LECTURAS_S = PARADAS_S.map(x => [
  `f(${x}) = ${num(fS(x))}`, `g(${x}) = ${num(gS(x))}`, `(f + g)(${x}) = ${num(fS(x))} + ${num(gS(x))} = ${num(sS(x))}`
]);
const CUENTA_S = ['(f + g)(x)', '= x² − 6x + 10 + x', '= x² − 5x + 10'];
const LEYENDA_S = ['f(x) = x² − 6x + 10', 'g(x) = x', 'f + g'];
const ACOMODOS_S = {
  ancha: { W: 640, H: 340, x0: 44, y0: 18, K: 37.5, marca: 12, R: 4.4, barra: 6,
    leyenda: { x: 300, y: 42, dy: 30, muestra: 28, tam: 15 }, lecturas: { x: 300, y: [176, 210, 246], tam: 16 } },
  estrecha: { W: 360, H: 606, x0: 56, y0: 14, K: 44, marca: 12, R: 4.6, barra: 7,
    leyenda: { x: 24, y: 414, dy: 28, muestra: 28, tam: 15 }, lecturas: { x: 24, y: [516, 546, 580], tam: 16 } },
  tele: { W: 744, H: 360, x0: 56, y0: 14, K: 40, marca: 17, R: 5.6, barra: 8,
    leyenda: { x: 348, y: 54, dy: 46, muestra: 46, tam: 30 }, lecturas: { x: 348, y: [222, 276, 330], tam: 40 } }
};

function lineaSuma() {
  const L = { inicio: 1.0, paso: 7.0 };
  // En cada parada (desde su inicio s): la guía y los puntos (s), f(x) (s + 0.4), g(x) (s + 0.9), la barra en el eje
  // (s + 1.5), la barra sube (de s + 2.3 a s + 4.1), el punto de la suma (s + 4.3) y su cuenta (s + 4.5); todo lo de
  // la parada, menos el punto de la suma, se va en s + 6.3.
  L.paradas = PARADAS_S.map((x, i) => {
    const s = L.inicio + i * L.paso;
    return { x, s, f: s + 0.4, g: s + 0.9, barra: s + 1.5, sube: { inicio: s + 2.3, dura: 1.8 }, punto: s + 4.3, cuenta: s + 4.5, sale: s + 6.3 };
  });
  L.leyendaSuma = L.paradas[0].punto;
  L.curva = { inicio: L.inicio + PARADAS_S.length * L.paso + 0.2, dura: 2.8 };
  L.cuentaFinal = [L.curva.inicio + 0.4, L.curva.inicio + 1.4, L.curva.inicio + 2.6];
  L.fin = L.curva.inicio + L.curva.dura + 1.6;
  return L;
}
const LS = lineaSuma();

function escenaSuma(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="suma"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const acomodoQueToca = () => acomodoPara(svg);
  const X = x => Ac.x0 + Ac.K * (x - VS.x0), Y = y => Ac.y0 + Ac.K * (VS.y1 - y);
  // La curva de una función, de a hasta b (o hasta donde va el trazo).
  function curva(fn, a, b) {
    const pts = [], n = 160;
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([X(x), Y(fn(x))]); }
    return camino(pts);
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_S[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const x1 = X(VS.x1), y1 = Y(VS.y0);
    // la cuadrícula, cada unidad; los ejes; el marco y sus números
    let d = '';
    for (let x = VS.x0 + 1; x < VS.x1; x++) if (x) d += `M${r2(X(x))} ${Ac.y0}V${r2(y1)}`;
    for (let y = VS.y0 + 1; y < VS.y1; y++) if (y) d += `M${Ac.x0} ${r2(Y(y))}H${r2(x1)}`;
    make('path', { class: 'alf-rejilla', d }, capa);
    make('path', { class: 'alf-eje', d: `M${Ac.x0} ${r2(Y(0))}H${r2(x1)}M${r2(X(0))} ${Ac.y0}V${r2(y1)}` }, capa);
    make('rect', { class: 'alf-marco', x: Ac.x0, y: Ac.y0, width: x1 - Ac.x0, height: y1 - Ac.y0 }, capa);
    for (const x of PARADAS_S) texto(capa, { x: X(x), y: y1 + Ac.marca + 3, class: 'alf-marca', 'text-anchor': 'middle', 'font-size': Ac.marca }, num(x));
    for (const y of [2, 4, 6]) texto(capa, { x: Ac.x0 - 6, y: Y(y) + Ac.marca * 0.36, class: 'alf-marca', 'text-anchor': 'end', 'font-size': Ac.marca }, num(y));
    // la guía de cada parada, las curvas, la barra y los puntos
    el.guia = make('path', { class: 'alf-guia', opacity: 0 }, capa);
    el.g = make('path', { class: 'alf-curva-g', d: curva(gS, TRAMOS_S.g[0], TRAMOS_S.g[1]) }, capa);
    el.f = make('path', { class: 'alf-curva-f', d: curva(fS, TRAMOS_S.f[0], TRAMOS_S.f[1]) }, capa);
    el.s = make('path', { class: 'alf-curva-suma', d: 'M0 0', opacity: 0 }, capa);
    el.barra = make('line', { class: 'alf-barra', 'stroke-width': Ac.barra, opacity: 0 }, capa);
    el.pf = make('circle', { class: 'alf-punto-f', r: Ac.R, opacity: 0 }, capa);
    el.pg = make('circle', { class: 'alf-punto-g', r: Ac.R, opacity: 0 }, capa);
    el.sumas = PARADAS_S.map(x => make('circle', { class: 'alf-punto-suma', cx: X(x), cy: Y(sS(x)), r: Ac.R + 0.8, opacity: 0 }, capa));
    // la leyenda: una muestra de cada curva y su nombre
    const Lg = Ac.leyenda;
    el.leyenda = LEYENDA_S.map((s, i) => {
      const y = Lg.y + i * Lg.dy, g = make('g', { opacity: i < 2 ? 1 : 0 }, capa);
      make('line', { class: ['alf-curva-f', 'alf-curva-g', 'alf-curva-suma'][i], x1: Lg.x, y1: y - Lg.tam * 0.32, x2: Lg.x + Lg.muestra, y2: y - Lg.tam * 0.32 }, g);
      texto(g, { x: Lg.x + Lg.muestra + 10, y, class: 'alf-texto', 'font-size': Lg.tam }, s);
      return g;
    });
    // las lecturas de cada parada y la cuenta del final, en los mismos tres renglones
    const Lc = Ac.lecturas;
    el.lecturas = LECTURAS_S.map(fila => fila.map((s, j) => texto(capa, { x: Lc.x, y: Lc.y[j], class: 'alf-texto' + (j === 2 ? ' alf-texto--acento' : ''), 'font-size': Lc.tam, opacity: 0 }, s)));
    el.cuenta = CUENTA_S.map((s, j) => texto(capa, { x: Lc.x, y: Lc.y[j], class: 'alf-texto' + (j === 2 ? ' alf-texto--acento' : ''), 'font-size': Lc.tam, opacity: 0 }, s));
  }

  function dibuja(tiempo) {
    // la parada en curso: la última que ya empezó y no ha terminado de irse
    let actual = null;
    for (const p of LS.paradas) if (tiempo >= p.s && tiempo < p.sale + 0.6) actual = p;
    if (actual) {
      const x = actual.x, vis = ventana(tiempo, actual.s, actual.sale, 0.5);
      const lift = fS(x) * suave((tiempo - actual.sube.inicio) / actual.sube.dura);
      set(el.guia, { d: `M${r2(X(x))} ${Ac.y0}V${r2(Y(VS.y0))}`, opacity: vis });
      set(el.pf, { cx: X(x), cy: Y(fS(x)), opacity: vis });
      set(el.pg, { cx: X(x), cy: Y(gS(x)), opacity: vis });
      set(el.barra, { x1: X(x), x2: X(x), y1: Y(lift), y2: Y(lift + gS(x)), opacity: ventana(tiempo, actual.barra, actual.sale, 0.5) });
    } else {
      set(el.guia, { opacity: 0 }); set(el.pf, { opacity: 0 }); set(el.pg, { opacity: 0 }); set(el.barra, { opacity: 0 });
    }
    LS.paradas.forEach((p, i) => {
      set(el.sumas[i], { opacity: aparece(tiempo, p.punto, 0.5) });
      const [lf, lg, ls] = el.lecturas[i];
      set(lf, { opacity: ventana(tiempo, p.f, p.sale, 0.4) });
      set(lg, { opacity: ventana(tiempo, p.g, p.sale, 0.4) });
      set(ls, { opacity: ventana(tiempo, p.cuenta, p.sale, 0.4) });
    });
    set(el.leyenda[2], { opacity: aparece(tiempo, LS.leyendaSuma, 0.5) });
    const pc = suave((tiempo - LS.curva.inicio) / LS.curva.dura);
    const [a, b] = TRAMOS_S.s;
    set(el.s, { d: pc > 0 ? curva(sS, a, a + (b - a) * pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    el.cuenta.forEach((n, j) => set(n, { opacity: aparece(tiempo, LS.cuentaFinal[j], 0.5) }));
    foto = {
      t: tiempo, acomodo: nombreAcomodo, Ac, ventana: VS, parada: actual ? actual.x : null,
      guia: { d: el.guia.getAttribute('d'), op: op(el.guia) },
      pf: { cx: +el.pf.getAttribute('cx'), cy: +el.pf.getAttribute('cy'), op: op(el.pf) },
      pg: { cx: +el.pg.getAttribute('cx'), cy: +el.pg.getAttribute('cy'), op: op(el.pg) },
      barra: { x: +el.barra.getAttribute('x1'), y1: +el.barra.getAttribute('y1'), y2: +el.barra.getAttribute('y2'), op: op(el.barra) },
      sumas: el.sumas.map(n => ({ cx: +n.getAttribute('cx'), cy: +n.getAttribute('cy'), op: op(n) })),
      curvas: { f: el.f.getAttribute('d'), g: el.g.getAttribute('d'), s: el.s.getAttribute('d'), sOp: op(el.s), trazo: pc },
      textos: [...el.lecturas.flat(), ...el.cuenta].map(n => ({ s: n.textContent, op: op(n) })),
      leyenda: el.leyenda.map(g => op(g))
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

  svg.__alf = {
    L: LS, ACOMODOS: ACOMODOS_S, VENTANA: VS, TRAMOS: TRAMOS_S, PARADAS: PARADAS_S, LECTURAS: LECTURAS_S, CUENTA: CUENTA_S,
    acomodo: () => nombreAcomodo, t: () => t, X: x => X(x), Y: y => Y(y), K: () => Ac.K,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LS.fin) { t = Math.min(LS.fin, t + dt); dibuja(t); } },
    still() { t = LS.fin; dibuja(t); }
  };
}

/* ================= Las máquinas en fila ================= */
const fM = x => 2 * x + 1, gM = x => x * x;
const ENTRA = 2;
// Cada fila: su nombre, sus dos máquinas en orden y los números que pasan.
const FILAS_M = [
  { nombre: 'f(g(2))', maquinas: ['g', 'f'] },
  { nombre: 'g(f(2))', maquinas: ['f', 'g'] }
].map(fila => {
  const fn = { f: fM, g: gM };
  const a = ENTRA, b = fn[fila.maquinas[0]](a), c = fn[fila.maquinas[1]](b);
  return { ...fila, numeros: [a, b, c] };
});
const REGLAS_M = { f: 'f(x) = 2x + 1', g: 'g(x) = x²' };
const cuentaM = (m, v) => (m === 'g' ? `${num(v)}² = ${num(gM(v))}` : `2 · ${num(v)} + 1 = ${num(fM(v))}`);
FILAS_M.forEach(fila => { fila.cuentas = [cuentaM(fila.maquinas[0], fila.numeros[0]), cuentaM(fila.maquinas[1], fila.numeros[1])]; });
// Acomodos. En la ancha y en la tele, cada fila va de izquierda a derecha: la ficha de entrada, la primera máquina, la
// ficha de en medio, la segunda y la de salida. En la angosta, cada fila es una columna, de arriba abajo.
const ACOMODOS_M = {
  ancha: { W: 640, H: 292, dir: 'h', r: 17, tam: 16, regla: 15, cuenta: 15, mw: 150, mh: 72, ranura: 40,
    filas: [{ y: 96, titulo: { x: 22, y: 34 } }, { y: 236, titulo: { x: 22, y: 174 } }], pos: [40, 180, 320, 460, 598] },
  estrecha: { W: 360, H: 444, dir: 'v', r: 17, tam: 16, regla: 15, cuenta: 15, mw: 150, mh: 72, ranura: 40,
    filas: [{ x: 90, titulo: { x: 90, y: 24 } }, { x: 270, titulo: { x: 270, y: 24 } }], pos: [66, 154, 242, 330, 410] },
  tele: { W: 960, H: 330, dir: 'h', r: 25, tam: 24, regla: 22, cuenta: 22, mw: 220, mh: 92, ranura: 54,
    filas: [{ y: 102, titulo: { x: 26, y: 36 } }, { y: 268, titulo: { x: 26, y: 202 } }], pos: [52, 262, 472, 682, 902] }
};

function lineaMaquinas() {
  // Cada fila, desde su inicio s: entra la ficha a la primera máquina (s a s + 2.2), su cuenta (s + 2.4), sale la
  // ficha nueva (s + 3.4 a s + 5.4); entra a la segunda (s + 6.2 a s + 8.4), su cuenta (s + 8.6), sale el resultado
  // (s + 9.6 a s + 11.6). La segunda fila aparece en 13.6 y arranca en 15.0.
  const fila = s => ({
    s, entra1: { inicio: s, dura: 2.2 }, cuenta1: s + 2.4, sale1: { inicio: s + 3.4, dura: 2.0 },
    entra2: { inicio: s + 6.2, dura: 2.2 }, cuenta2: s + 8.6, sale2: { inicio: s + 9.6, dura: 2.0 }
  });
  const L = { filas: [fila(1.0), fila(15.0)], aparece2: 13.6 };
  L.anillos = 27.4;
  L.fin = 29;
  return L;
}
const LM = lineaMaquinas();

function escenaMaquinas(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="maquinas"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const acomodoQueToca = () => acomodoPara(svg);
  // El centro de la posición k (0 a 4) de la fila i.
  const punto = (i, k) => (Ac.dir === 'h' ? { x: Ac.pos[k], y: Ac.filas[i].y } : { x: Ac.filas[i].x, y: Ac.pos[k] });

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_M[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = { filas: [] };
    FILAS_M.forEach((fila, i) => {
      const F = {};
      F.capa = make('g', { opacity: i ? 0 : 1 }, capa);
      F.titulo = texto(F.capa, { x: Ac.filas[i].titulo.x, y: Ac.filas[i].titulo.y, class: 'alf-texto alf-texto--titulo', 'text-anchor': Ac.dir === 'h' ? 'start' : 'middle', 'font-size': Ac.tam }, fila.nombre);
      // las flechas de una posición a la otra, por debajo de todo
      let d = '';
      for (let k = 0; k < 4; k++) {
        const a = punto(i, k), b = punto(i, k + 1);
        const ra = k % 2 ? Ac.mw / 2 : Ac.r, rb = k % 2 ? Ac.r : Ac.mw / 2;
        if (Ac.dir === 'h') d += `M${r2(a.x + ra + 4)} ${a.y}H${r2(b.x - rb - 4)}`;
        else {
          const ha = k % 2 ? Ac.mh / 2 : Ac.r, hb = k % 2 ? Ac.r : Ac.mh / 2;
          d += `M${a.x} ${r2(a.y + ha + 4)}V${r2(b.y - hb - 4)}`;
        }
      }
      make('path', { class: 'alf-flecha', d }, F.capa);
      // las fichas, debajo de las máquinas: al entrar, pasan por detrás de su frente
      F.fichas = fila.numeros.map((v, j) => {
        const g = make('g', { opacity: 0 }, F.capa);
        make('circle', { class: 'alf-ficha' + (j === 2 ? ' alf-ficha--sale' : ''), r: Ac.r, cx: 0, cy: 0 }, g);
        texto(g, { x: 0, y: Ac.tam * 0.36, class: 'alf-texto alf-ficha__numero' + (j === 2 ? ' alf-texto--acento' : ''), 'text-anchor': 'middle', 'font-size': Ac.tam }, num(v));
        return g;
      });
      F.maquinas = fila.maquinas.map((m, j) => {
        const c = punto(i, 1 + 2 * j), g = make('g', {}, F.capa);
        make('rect', { class: 'alf-maquina', x: c.x - Ac.mw / 2, y: c.y - Ac.mh / 2, width: Ac.mw, height: Ac.mh, rx: 10 }, g);
        // las ranuras: por donde entra y por donde sale la ficha
        const rr = Ac.ranura / 2;
        const dR = Ac.dir === 'h'
          ? `M${r2(c.x - Ac.mw / 2)} ${r2(c.y - rr)}V${r2(c.y + rr)}M${r2(c.x + Ac.mw / 2)} ${r2(c.y - rr)}V${r2(c.y + rr)}`
          : `M${r2(c.x - rr)} ${r2(c.y - Ac.mh / 2)}H${r2(c.x + rr)}M${r2(c.x - rr)} ${r2(c.y + Ac.mh / 2)}H${r2(c.x + rr)}`;
        make('path', { class: 'alf-ranura', d: dR }, g);
        texto(g, { x: c.x, y: c.y - Ac.mh * 0.1, class: 'alf-texto alf-regla', 'text-anchor': 'middle', 'font-size': Ac.regla }, REGLAS_M[m]);
        const cuenta = texto(g, { x: c.x, y: c.y + Ac.mh * 0.3, class: 'alf-texto alf-texto--acento', 'text-anchor': 'middle', 'font-size': Ac.cuenta, opacity: 0 }, fila.cuentas[j]);
        return { g, cuenta, c };
      });
      F.anillo = make('circle', { class: 'alf-anillo', cx: punto(i, 4).x, cy: punto(i, 4).y, r: Ac.r + 6, opacity: 0 }, F.capa);
      el.filas.push(F);
    });
  }

  // Dónde va cada ficha de la fila i en el instante dado: la de entrada, la de en medio y la de salida.
  function fichas(i, tiempo) {
    const L = LM.filas[i];
    const mueve = (tr, k0, k1) => {
      const p = suave((tiempo - tr.inicio) / tr.dura), a = punto(i, k0), b = punto(i, k1);
      return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, p };
    };
    // la de entrada: de la posición 0 al centro de la primera máquina; al llegar, se queda adentro
    const e = mueve(L.entra1, 0, 1);
    // la de en medio: sale del centro de la primera, espera en la posición 2 y entra al centro de la segunda
    const m1 = mueve(L.sale1, 1, 2), m2 = mueve(L.entra2, 2, 3);
    const medio = tiempo < L.entra2.inicio ? m1 : m2;
    // la de salida: del centro de la segunda a la posición 4
    const s = mueve(L.sale2, 3, 4);
    return [
      { ...e, op: e.p < 1 ? 1 : 0 },
      { x: medio.x, y: medio.y, op: tiempo >= L.sale1.inicio && m2.p < 1 ? 1 : 0 },
      { x: s.x, y: s.y, op: tiempo >= L.sale2.inicio ? 1 : 0 }
    ];
  }

  function dibuja(tiempo) {
    el.filas.forEach((F, i) => {
      const L = LM.filas[i];
      if (i) set(F.capa, { opacity: aparece(tiempo, LM.aparece2, 0.8) });
      fichas(i, tiempo).forEach((f, j) => set(F.fichas[j], { transform: `translate(${r2(f.x)} ${r2(f.y)})`, opacity: f.op }));
      set(F.maquinas[0].cuenta, { opacity: aparece(tiempo, L.cuenta1, 0.5) });
      set(F.maquinas[1].cuenta, { opacity: aparece(tiempo, L.cuenta2, 0.5) });
      set(F.anillo, { opacity: aparece(tiempo, LM.anillos, 0.6) });
    });
    foto = {
      t: tiempo, acomodo: nombreAcomodo, Ac,
      filas: el.filas.map((F, i) => ({
        op: op(F.capa), titulo: F.titulo.textContent,
        fichas: F.fichas.map(g => {
          const m = (g.getAttribute('transform') || '').match(/translate\(([-\d.]+) ([-\d.]+)\)/);
          return { x: m ? +m[1] : NaN, y: m ? +m[2] : NaN, op: op(g), s: g.textContent };
        }),
        maquinas: F.maquinas.map(M => ({ x: M.c.x, y: M.c.y, regla: M.g.querySelector('.alf-regla').textContent, cuenta: M.cuenta.textContent, op: op(M.cuenta) })),
        anillo: op(F.anillo)
      }))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LM.fin : 0;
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

  svg.__alf = {
    L: LM, ACOMODOS: ACOMODOS_M, FILAS: FILAS_M, f: fM, g: gM,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LM.fin) { t = Math.min(LM.fin, t + dt); dibuja(t); } },
    still() { t = LM.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { suma: escenaSuma, maquinas: escenaMaquinas };
const scenes = [...document.querySelectorAll('[data-escena-alf]')]
  .filter(svg => factories[svg.dataset.escenaAlf])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaAlf](svg) }));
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
