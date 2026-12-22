/* Escenas de «Los sistemas 3 × 3 y la regla de Cramer»: dos, cada una en su propio <svg> (data-escena-sc). Mismo
   contrato que las de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se
   ve y, con movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las
   pruebas, svg.__sc la congela en cualquier instante y devuelve dónde quedó cada cosa.

   Las dos usan el mismo sistema, que no es el de las reglas, ni el de los ejemplos, ni el de la guía:
     2x + 2y − z = −6,   2x + y + 2z = −1,   x − y + z = −2      (x = −3, y = 1, z = 2).

   ---------------- Sarrus paso a paso (data-escena-sc="sarrus") ----------------
   Δ, el determinante de los coeficientes, | 2 2 −1 ; 2 1 2 ; 1 −1 1 |.
   1. Aparece entre sus dos rayas.
   2. Las dos primeras columnas se copian a la derecha, una por una: mientras su original se ilumina, cada copia
      aparece en su lugar, deslizándose un poco, sin pasar sobre ninguna otra columna.
   3. Las tres diagonales que bajan, una por una: una banda las cubre de arriba hacia abajo, sus tres números se
      iluminan y se lee el producto: 2·1·1 = 2, 2·2·1 = 4 y (−1)·2·(−1) = 2. El resultado queda abajo de la columna donde
      termina la diagonal. Se suman: 2 + 4 + 2 = 8.
   4. Las tres que suben, igual, de abajo hacia arriba: 1·1·(−1) = −1, (−1)·2·2 = −4 y 1·2·2 = 4; cada resultado queda
      arriba. Suman −1 − 4 + 4 = −1.
   5. Las que bajan menos las que suben: Δ = 8 − (−1) = 9.
   La banda va detrás de los números, como un marcador: no los tacha.

   ---------------- La columna que se cambia (data-escena-sc="columnas") ----------------
   El mismo Δ y, a su derecha, la columna de los números de la derecha: −6, −1 y −2.
   1. Δ = 9, el de Sarrus.
   2. La columna de la derecha sube, viaja por arriba del determinante y queda sobre la de x; la de x se va, y la de la
      derecha baja a su lugar: es Δx = −27. Vuelve a subir, la de x regresa, y lo mismo con la de y (Δy = 9) y con la
      de z (Δz = 18). Al final, la columna regresa a su lugar.
   3. Los tres cocientes: x = −27/9 = −3, y = 9/9 = 1 y z = 18/9 = 2.
   Nada se mueve sobre otra cosa: la columna viaja por arriba, y sólo baja a un lugar cuando la columna que estaba ahí
   ya se fue; ésa regresa cuando la de la derecha ya subió.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), el lector a la derecha; en
   una angosta (el celular), abajo. Los textos no se miden en la página: sus lugares son fijos y caben con IBM Plex
   Sans, la letra del texto, la misma al leer y en la tele. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
const MIN = '−';
const num = n => (n < 0 ? MIN + (-n) : String(n));
const par = n => (n < 0 ? '(' + num(n) + ')' : String(n));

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
// «Δ», «Δx = −27»: la Δ y, si va, su subíndice, más chico y abajo; luego el resto en el renglón.
function conDelta(parent, attrs, sub, cola) {
  const t = make('text', attrs, parent);
  const tam = +attrs['font-size'];
  make('tspan', {}, t).textContent = 'Δ';
  if (sub) {
    const s = make('tspan', { dy: r2(tam * 0.22), 'font-size': r2(tam * 0.68), 'font-style': 'italic' }, t);
    s.textContent = sub;
    const c = make('tspan', { dy: r2(-tam * 0.22) }, t);
    c.textContent = cola;
  } else {
    make('tspan', {}, t).textContent = cola;
  }
  return t;
}

/* El sistema de las dos escenas. */
const MAT = [[2, 2, -1], [2, 1, 2], [1, -1, 1]];
const DER = [-6, -1, -2];
const LETRAS = ['x', 'y', 'z'];
// La celda (i, j) de Δ con sus dos primeras columnas copiadas a la derecha (j de 0 a 4).
const celda = (m, i, j) => m[i][j % 3];
const BAJAN = [0, 1, 2].map(k => [[0, k], [1, k + 1], [2, k + 2]]);
const SUBEN = [0, 1, 2].map(k => [[2, k], [1, k + 1], [0, k + 2]]);
function sarrus(m) {
  const p = d => d.reduce((a, [i, j]) => a * celda(m, i, j), 1);
  const b = BAJAN.map(p), s = SUBEN.map(p);
  const D = b[0] + b[1] + b[2], U = s[0] + s[1] + s[2];
  return { bajan: b, suben: s, D, U, det: D - U };
}
const conColumna = (m, k) => m.map((r, i) => r.map((v, j) => (j === k ? DER[i] : v)));
const S = sarrus(MAT);
const DK = [0, 1, 2].map(k => sarrus(conColumna(MAT, k)).det);
// «Suben: −1 − 4 + 4 = −1»: la suma de tres números con signo, como se dice.
const suma = l => l.map((v, i) => (i === 0 ? num(v) : (v < 0 ? ' ' + MIN + ' ' + (-v) : ' + ' + v))).join('');
const producto = d => d.map(([i, j]) => par(celda(MAT, i, j))).join('·');

/* ============================ Sarrus paso a paso ============================ */
const ACOMODOS_S = {
  ancha: {
    W: 640, H: 360, tam: 26, tamR: 20, tamP: 18, etiqueta: 74, barras: [92, 280], cols: [128, 186, 244, 316, 374],
    filas: [150, 202, 254], arriba: 92, abajo: 320, panel: { x: 420, y: [104, 182, 228, 292] }
  },
  estrecha: {
    W: 360, H: 470, tam: 23, tamR: 18, tamP: 17, etiqueta: 56, barras: [66, 222], cols: [96, 144, 192, 252, 300],
    filas: [150, 196, 242], arriba: 98, abajo: 298, panel: { x: 24, y: [346, 382, 416, 452] }
  }
};

function lineaSarrus() {
  const L = {};
  L.det = 0.3;
  L.copias = [1.8, 3.1];            // cada copia tarda 0.9 s
  L.bajan = [5.0, 8.6, 12.2];       // cada diagonal, 3.6 s: banda, números, producto, resultado y pausa
  L.sumaB = 15.8;
  L.suben = [18.6, 22.2, 25.8];
  L.sumaS = 29.4;
  L.delta = 31.8;
  L.fin = 34;
  return L;
}
const LS = lineaSarrus();
// Dentro de un paso de diagonal (desde su inicio). El producto se va con su banda: nunca se lee sin ella.
const ANCHO_BANDA = 1.4;   // el grueso de la banda, en tamaños de los números: cubre entero un «−1»
const PASO = { banda: 1.0, luz: 0.2, producto: 1.0, resultado: 1.8, apaga: 3.0, sinProducto: 3.0 };

function escenaSarrus(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="sarrus"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  const yc = i => Ac.filas[i] - 0.36 * Ac.tam;   // el centro de las cifras del renglón i
  // La banda pasa por el centro de sus tres números: entre la tercera columna y su copia hay más espacio (la raya va
  // en medio), así que la recta de la primera a la última no pasaría por el de en medio. Es un trazo de dos tramos,
  // que se alarga un poco más allá de los extremos.
  function extremos(d) {
    const [a, m, b] = d.map(([i, j]) => [Ac.cols[j], yc(i)]);
    const e = 0.55 * Ac.tam;
    const l1 = Math.hypot(m[0] - a[0], m[1] - a[1]), l2 = Math.hypot(b[0] - m[0], b[1] - m[1]);
    const x1 = a[0] - (m[0] - a[0]) / l1 * e, y1 = a[1] - (m[1] - a[1]) / l1 * e;
    const x2 = b[0] + (b[0] - m[0]) / l2 * e, y2 = b[1] + (b[1] - m[1]) / l2 * e;
    return { x1, y1, xm: m[0], ym: m[1], x2, y2, largo: l1 + l2 + 2 * e };
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_S[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = { bandas: [], celdas: [], luces: [], resultados: [], productos: [] };
    // Las bandas, detrás de los números.
    const gB = make('g', {}, capa);
    BAJAN.concat(SUBEN).forEach((d, n) => {
      const e = extremos(d);
      el.bandas.push({ nodo: make('path', { class: 'sc-banda', d: `M${r2(e.x1)} ${r2(e.y1)}L${r2(e.xm)} ${r2(e.ym)}L${r2(e.x2)} ${r2(e.y2)}`, 'stroke-width': r2(ANCHO_BANDA * Ac.tam), 'stroke-dasharray': r2(e.largo), 'stroke-dashoffset': r2(e.largo), opacity: 0 }, gB), e, d, n });
    });
    // Las rayas del determinante.
    const arriba = Ac.filas[0] - 0.98 * Ac.tam, abajo = Ac.filas[2] + 0.36 * Ac.tam;
    el.rayas = Ac.barras.map(x => make('path', { class: 'sc-raya', d: `M${x} ${r2(arriba)}V${r2(abajo)}`, opacity: 0 }, capa));
    el.etiqueta = texto(capa, { class: 'sc-num', x: Ac.etiqueta, y: Ac.filas[1], 'font-size': Ac.tam, 'text-anchor': 'end', opacity: 0 }, 'Δ =');
    // Los números: los nueve de Δ y las seis copias; cada uno con su versión iluminada encima.
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 5; j++) {
        const v = num(celda(MAT, i, j));
        const base = texto(capa, { class: 'sc-num' + (j > 2 ? ' sc-num--copia' : ''), x: Ac.cols[j], y: Ac.filas[i], 'font-size': Ac.tam, 'text-anchor': 'middle', opacity: 0 }, v);
        const luz = texto(capa, { class: 'sc-num sc-num--luz', x: Ac.cols[j], y: Ac.filas[i], 'font-size': Ac.tam, 'text-anchor': 'middle', opacity: 0 }, v);
        el.celdas.push({ i, j, nodo: base, luz });
      }
    }
    // Los resultados de cada diagonal: abajo los que bajan, arriba los que suben, en la columna donde termina.
    BAJAN.forEach((d, k) => el.resultados.push({ tipo: 'baja', k, nodo: texto(capa, { class: 'sc-resultado', x: Ac.cols[k + 2], y: Ac.abajo, 'font-size': Ac.tamR, 'text-anchor': 'middle', opacity: 0 }, num(S.bajan[k])) }));
    SUBEN.forEach((d, k) => el.resultados.push({ tipo: 'sube', k, nodo: texto(capa, { class: 'sc-resultado', x: Ac.cols[k + 2], y: Ac.arriba, 'font-size': Ac.tamR, 'text-anchor': 'middle', opacity: 0 }, num(S.suben[k])) }));
    // El lector: el producto de la diagonal que se recorre y, abajo, las dos sumas y Δ.
    const P = Ac.panel;
    BAJAN.concat(SUBEN).forEach((d, n) => {
      const valor = n < 3 ? S.bajan[n] : S.suben[n - 3];
      el.productos.push(texto(capa, { class: 'sc-lector', x: P.x, y: P.y[0], 'font-size': Ac.tamP, opacity: 0 }, producto(d) + ' = ' + num(valor)));
    });
    el.sumaB = texto(capa, { class: 'sc-lector', x: P.x, y: P.y[1], 'font-size': Ac.tamP, opacity: 0 }, 'Bajan: ' + suma(S.bajan) + ' = ' + num(S.D));
    el.sumaS = texto(capa, { class: 'sc-lector', x: P.x, y: P.y[2], 'font-size': Ac.tamP, opacity: 0 }, 'Suben: ' + suma(S.suben) + ' = ' + num(S.U));
    el.delta = texto(capa, { class: 'sc-lector sc-lector--acento', x: P.x, y: P.y[3], 'font-size': Ac.tamP + 2, opacity: 0 }, 'Δ = ' + num(S.D) + ' ' + MIN + ' ' + par(S.U) + ' = ' + num(S.det));
  }

  // El inicio de la diagonal n (0 a 2, las que bajan; 3 a 5, las que suben).
  const inicio = n => (n < 3 ? LS.bajan[n] : LS.suben[n - 3]);

  function dibuja(tiempo) {
    const det = aparece(tiempo, LS.det, 0.6);
    el.rayas.forEach(r => set(r, { opacity: det }));
    set(el.etiqueta, { opacity: det });
    // Las copias: cada una aparece en su lugar, deslizándose desde un poco a la izquierda.
    const copia = [0, 1].map(c => aparece(tiempo, LS.copias[c], 0.9));
    el.celdas.forEach(c => {
      let op = det, x = Ac.cols[c.j], luz = 0;
      if (c.j > 2) {
        const p = copia[c.j - 3];
        op = p;
        x = Ac.cols[c.j] - 14 * (1 - p);
      }
      if (c.j < 2) luz = Math.max(luz, ventana(tiempo, LS.copias[c.j], LS.copias[c.j] + 1.1, 0.4));
      // Las diagonales que la pasan.
      BAJAN.concat(SUBEN).forEach((d, n) => {
        if (d.some(([i, j]) => i === c.i && j === c.j)) {
          const s = inicio(n);
          luz = Math.max(luz, ventana(tiempo, s + PASO.luz, s + PASO.apaga, 0.4));
        }
      });
      set(c.nodo, { x, opacity: op });
      set(c.luz, { x, opacity: Math.min(op, luz) });
      c.op = op; c.luzOp = Math.min(op, luz); c.x = x;
    });
    el.bandas.forEach(b => {
      const s = inicio(b.n);
      const p = suave((tiempo - s) / PASO.banda);
      const op = ventana(tiempo, s, s + PASO.apaga, 0.4);
      set(b.nodo, { 'stroke-dashoffset': r2(b.e.largo * (1 - p)), opacity: op });
      b.p = p; b.op = op;
    });
    el.resultados.forEach(r => {
      const s = inicio(r.tipo === 'baja' ? r.k : r.k + 3);
      const op = aparece(tiempo, s + PASO.resultado, 0.5);
      set(r.nodo, { opacity: op });
      r.op = op;
    });
    el.productos.forEach((n, i) => {
      const s = inicio(i);
      set(n, { opacity: ventana(tiempo, s + PASO.producto, s + PASO.sinProducto, 0.4) });
    });
    set(el.sumaB, { opacity: aparece(tiempo, LS.sumaB, 0.6) });
    set(el.sumaS, { opacity: aparece(tiempo, LS.sumaS, 0.6) });
    set(el.delta, { opacity: aparece(tiempo, LS.delta, 0.6) });
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, Ac,
      celdas: el.celdas.map(c => ({ i: c.i, j: c.j, x: c.x, y: Ac.filas[c.i], s: c.nodo.textContent, op: c.op, luz: c.luzOp })),
      bandas: el.bandas.map(b => ({ n: b.n, celdas: b.d, x1: b.e.x1, y1: b.e.y1, xm: b.e.xm, ym: b.e.ym, x2: b.e.x2, y2: b.e.y2, ancho: ANCHO_BANDA * Ac.tam, p: b.p, op: b.op })),
      resultados: el.resultados.map(r => ({ tipo: r.tipo, k: r.k, s: r.nodo.textContent, x: +r.nodo.getAttribute('x'), y: +r.nodo.getAttribute('y'), op: r.op })),
      productos: el.productos.map(n => ({ s: n.textContent, op: op(n) })),
      sumaB: { s: el.sumaB.textContent, op: op(el.sumaB) }, sumaS: { s: el.sumaS.textContent, op: op(el.sumaS) },
      delta: { s: el.delta.textContent, op: op(el.delta) }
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

  svg.__sc = {
    L: LS, PASO, ACOMODOS: ACOMODOS_S, MAT, BAJAN, SUBEN,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LS.fin) { t = Math.min(LS.fin, t + dt); dibuja(t); } },
    still() { t = LS.fin; dibuja(t); }
  };
}

/* ============================ La columna que se cambia ============================ */
const ACOMODOS_C = {
  ancha: {
    W: 640, H: 370, tam: 26, tamP: 19, etiqueta: 66, barras: [86, 268], cols: [120, 177, 234], reposo: 326,
    filas: [202, 254, 306], letras: 350, alza: 152, panel: { x: 420, yD: 66, y: [142, 214, 286] }
  },
  estrecha: {
    W: 360, H: 580, tam: 24, tamP: 18, etiqueta: 58, barras: [72, 226], cols: [104, 150, 196], reposo: 290,
    filas: [198, 246, 294], letras: 336, alza: 146, panel: { x: 24, yD: 392, y: [440, 492, 544] }
  }
};

// Los movimientos de la columna de la derecha: { desde, dura, de: [x, alza], a: [x, alza] }; el x es 'r' (su lugar) o
// la columna 0, 1 o 2. Y cuándo se va y regresa cada columna, y cuándo se lee cada cosa.
function lineaColumnas() {
  const L = {};
  L.det = 0.3;
  L.delta = 1.4;
  L.mov = [
    { desde: 3.0, dura: 1.2, de: ['r', 0], a: ['r', 1] },     // sube
    { desde: 4.2, dura: 1.4, de: ['r', 1], a: [0, 1] },       // viaja hasta arriba de la de x
    { desde: 5.8, dura: 1.2, de: [0, 1], a: [0, 0] },         // baja: Δx
    { desde: 9.6, dura: 1.2, de: [0, 0], a: [0, 1] },         // sube
    { desde: 11.0, dura: 0.8, de: [0, 1], a: [1, 1] },        // a la de y
    { desde: 12.4, dura: 1.2, de: [1, 1], a: [1, 0] },        // baja: Δy
    { desde: 16.2, dura: 1.2, de: [1, 0], a: [1, 1] },
    { desde: 17.6, dura: 0.8, de: [1, 1], a: [2, 1] },        // a la de z
    { desde: 19.0, dura: 1.2, de: [2, 1], a: [2, 0] },        // baja: Δz
    { desde: 22.8, dura: 1.2, de: [2, 0], a: [2, 1] },
    { desde: 24.2, dura: 1.2, de: [2, 1], a: ['r', 1] },      // de regreso
    { desde: 25.6, dura: 1.2, de: ['r', 1], a: ['r', 0] }
  ];
  // Cada columna se va antes de que baje la de la derecha y regresa cuando ésta ya subió.
  L.sale = [5.1, 11.7, 18.3];        // 0.6 s
  L.vuelve = [10.9, 17.5, 24.1];     // 0.6 s
  L.etiquetas = [{ desde: 7.0, hasta: 9.6 }, { desde: 13.6, hasta: 16.2 }, { desde: 20.2, hasta: 22.8 }];
  L.lecturas = [7.6, 14.2, 20.8];
  L.cambio = 27.4;                   // las Δ se van y llegan los cocientes
  L.cocientes = [28.0, 29.0, 30.0];
  L.fin = 32;
  return L;
}
const LC = lineaColumnas();

function escenaColumnas(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="columnas"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  const xDe = c => (c === 'r' ? Ac.reposo : Ac.cols[c]);
  // Dónde va la columna de la derecha en el instante t: x y cuánto ha subido (0 a 1 del alza), y en qué movimiento.
  function columnaDer(tiempo) {
    let x = Ac.reposo, a = 0, mov = -1;
    for (let i = 0; i < LC.mov.length; i++) {
      const m = LC.mov[i];
      if (tiempo >= m.desde + m.dura) { x = xDe(m.a[0]); a = m.a[1]; }
      else if (tiempo >= m.desde) {
        const p = suave((tiempo - m.desde) / m.dura);
        x = xDe(m.de[0]) + (xDe(m.a[0]) - xDe(m.de[0])) * p;
        a = m.de[1] + (m.a[1] - m.de[1]) * p;
        mov = i;
        break;
      } else break;
    }
    return { x, a, mov };
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_C[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = { columnas: [], etiquetas: [], lecturas: [], cocientes: [] };
    const arriba = Ac.filas[0] - 0.98 * Ac.tam, abajo = Ac.filas[2] + 0.36 * Ac.tam;
    el.rayas = Ac.barras.map(x => make('path', { class: 'sc-raya', d: `M${x} ${r2(arriba)}V${r2(abajo)}`, opacity: 0 }, capa));
    // «Δ =», «Δx =», «Δy =», «Δz =», una encima de otra: se cambian con la columna.
    el.etiquetas.push(conDelta(capa, { class: 'sc-num', x: Ac.etiqueta, y: Ac.filas[1], 'font-size': Ac.tam, 'text-anchor': 'end', opacity: 0 }, '', ' ='));
    LETRAS.forEach(l => el.etiquetas.push(conDelta(capa, { class: 'sc-num', x: Ac.etiqueta, y: Ac.filas[1], 'font-size': Ac.tam, 'text-anchor': 'end', opacity: 0 }, l, ' =')));
    // Las tres columnas de Δ, con su letra abajo.
    for (let j = 0; j < 3; j++) {
      const g = make('g', { opacity: 0 }, capa);
      const nodos = [0, 1, 2].map(i => texto(g, { class: 'sc-num', x: Ac.cols[j], y: Ac.filas[i], 'font-size': Ac.tam, 'text-anchor': 'middle' }, num(MAT[i][j])));
      el.columnas.push({ g, nodos });
    }
    el.letras = LETRAS.map((l, j) => texto(capa, { class: 'sc-letra', x: Ac.cols[j], y: Ac.letras, 'font-size': Ac.tamP, 'text-anchor': 'middle', opacity: 0 }, l));
    el.rotuloDer = texto(capa, { class: 'sc-letra sc-letra--recta', x: Ac.reposo, y: Ac.letras, 'font-size': Ac.tamP - 2, 'text-anchor': 'middle', opacity: 0 }, 'derecha');
    // La columna de la derecha.
    el.der = make('g', { opacity: 0 }, capa);
    el.derNodos = [0, 1, 2].map(i => texto(el.der, { class: 'sc-num sc-num--luz', x: 0, y: Ac.filas[i], 'font-size': Ac.tam, 'text-anchor': 'middle' }, num(DER[i])));
    // El lector.
    const P = Ac.panel, tp = Ac.tamP;
    el.delta = conDelta(capa, { class: 'sc-lector', x: P.x, y: P.yD, 'font-size': tp + 1, opacity: 0 }, '', ' = ' + num(S.det));
    LETRAS.forEach((l, k) => el.lecturas.push(conDelta(capa, { class: 'sc-lector', x: P.x, y: P.y[k] + 0.36 * tp, 'font-size': tp + 1, opacity: 0 }, l, ' = ' + num(DK[k]))));
    // Los cocientes, con la fracción apilada: «x =», Δx sobre Δ, «= −3».
    LETRAS.forEach((l, k) => {
      const g = make('g', { opacity: 0 }, capa);
      const y = P.y[k], n = num(DK[k]), d = num(S.det);
      const ancho = Math.max(n.length, d.length) * 0.6 * tp;
      const x0 = P.x, xf = x0 + 1.62 * tp, cx = xf + ancho / 2 + 0.25 * tp, xr = xf + ancho + 0.5 * tp;
      texto(g, { class: 'sc-lector', x: x0, y: y + 0.36 * tp, 'font-size': tp, 'font-style': 'italic' }, l);
      texto(g, { class: 'sc-lector', x: x0 + 0.78 * tp, y: y + 0.36 * tp, 'font-size': tp }, '=');
      texto(g, { class: 'sc-lector', x: cx, y: y - 0.32 * tp, 'font-size': tp, 'text-anchor': 'middle' }, n);
      make('path', { class: 'sc-raya-fr', d: `M${r2(xf)} ${r2(y)}H${r2(xf + ancho + 0.5 * tp)}` }, g);
      texto(g, { class: 'sc-lector', x: cx, y: y + 1.02 * tp, 'font-size': tp, 'text-anchor': 'middle' }, d);
      texto(g, { class: 'sc-lector sc-lector--acento', x: xr + 0.45 * tp, y: y + 0.36 * tp, 'font-size': tp + 1 }, '= ' + num(DK[k] / S.det));
      el.cocientes.push({ g, s: `${l} = ${n}/${d} = ${num(DK[k] / S.det)}` });
    });
  }

  function dibuja(tiempo) {
    const det = aparece(tiempo, LC.det, 0.6);
    el.rayas.forEach(r => set(r, { opacity: det }));
    el.letras.forEach(n => set(n, { opacity: det }));
    set(el.rotuloDer, { opacity: det });
    // La etiqueta: Δ, salvo mientras la columna está en el lugar de x, y o z. Se cambian una tras otra, en el mismo
    // lugar: la que se va termina de irse antes de que llegue la otra; nunca se ven dos a la vez.
    const fuera = Math.max(...LC.etiquetas.map(e => ventana(tiempo, e.desde, e.hasta + 0.25, 0.25)));
    set(el.etiquetas[0], { opacity: Math.min(det, 1 - fuera) });
    LC.etiquetas.forEach((e, k) => set(el.etiquetas[k + 1], { opacity: ventana(tiempo, e.desde + 0.25, e.hasta, 0.25) }));
    // Las columnas de Δ: cada una se va mientras la de la derecha ocupa su lugar.
    const opCol = el.columnas.map((c, j) => {
      const fuera = Math.min(aparece(tiempo, LC.sale[j], 0.6), 1 - aparece(tiempo, LC.vuelve[j], 0.6));
      const o = Math.min(det, 1 - fuera);
      set(c.g, { opacity: o });
      return o;
    });
    const pos = columnaDer(tiempo);
    const dy = -Ac.alza * pos.a;
    set(el.der, { opacity: det, transform: `translate(${r2(pos.x)} ${r2(dy)})` });
    set(el.delta, { opacity: aparece(tiempo, LC.delta, 0.6) });
    const cambio = aparece(tiempo, LC.cambio, 0.5);
    el.lecturas.forEach((n, k) => set(n, { opacity: Math.min(aparece(tiempo, LC.lecturas[k], 0.6), 1 - cambio) }));
    el.cocientes.forEach((c, k) => set(c.g, { opacity: aparece(tiempo, LC.cocientes[k], 0.6) }));
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, Ac,
      der: { x: pos.x, alza: pos.a, dy, mov: pos.mov, valores: el.derNodos.map(n => n.textContent) },
      columnas: el.columnas.map((c, j) => ({ j, x: Ac.cols[j], op: opCol[j], valores: c.nodos.map(n => n.textContent) })),
      etiquetas: el.etiquetas.map(n => ({ s: n.textContent, op: op(n) })),
      delta: { s: el.delta.textContent, op: op(el.delta) },
      lecturas: el.lecturas.map(n => ({ s: n.textContent, op: op(n) })),
      cocientes: el.cocientes.map(c => ({ s: c.s, op: op(c.g) }))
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

  svg.__sc = {
    L: LC, ACOMODOS: ACOMODOS_C, MAT, DER,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LC.fin) { t = Math.min(LC.fin, t + dt); dibuja(t); } },
    still() { t = LC.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { sarrus: escenaSarrus, columnas: escenaColumnas };
const scenes = [...document.querySelectorAll('[data-escena-sc]')]
  .filter(svg => factories[svg.dataset.escenaSc])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaSc](svg) }));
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
