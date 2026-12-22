/* Escenas de «El binomio de Newton»: dos, cada una en su propio <svg> (data-escena-bn). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__bn la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- Los ocho productos (data-escena-bn="productos") ----------------
   (a + b)³ es (a + b)(a + b)(a + b). De cada paréntesis se escoge una letra, a o b, y se multiplican: salen
   2 · 2 · 2 = 8 productos, aaa, aab, aba, abb, baa, bab, bba y bbb.
   1. Los tres paréntesis, desde el principio (si el navegador no anima, la escena no queda en blanco).
   2. Uno por uno, se marcan las tres letras escogidas, una en cada paréntesis, y su producto aparece en la columna
      de los que tienen las mismas letras: sin b (aaa), con una b (aab, aba, baa), con dos (abb, bab, bba) y con tres
      (bbb). Nada se mueve: cada producto aparece ya en su lugar.
   3. Se juntan los iguales: bajo cada columna, su suma, a³, 3a²b, 3ab² y b³, con los + entre ellas, y antes,
      «(a + b)³ =». Los coeficientes, 1, 3, 3 y 1, son el renglón 3 del triángulo de Pascal.

   ---------------- El triángulo que crece (data-escena-bn="triangulo") ----------------
   El triángulo de Pascal, del renglón 0 al 6; el 1 de arriba ya está al empezar. Cada renglón empieza con sus
   orillas, dos 1. Luego, de izquierda a derecha, cada número de adentro: se marcan los dos de arriba con un + entre
   ellos, aparece su suma abajo, entre los dos, y el rótulo dice la cuenta («Renglón 4: 3 + 3 = 6»). Los primeros
   renglones van despacio; los últimos, un poco más rápido, con una pausa entre renglón y renglón. Al final: «Cada
   número, la suma de los dos de arriba.»

   Tres acomodos en cada escena: uno para leer en una pantalla ancha (la compu); otro, más alto, para una angosta (el
   celular); y en la tele, uno más ancho y con letra más grande, que llena la pantalla con el alto que le toca. Los
   rótulos cambian sin encimarse: un solo texto que se apaga, cambia y se prende. */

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
const op = node => +(node.getAttribute('opacity') || 1);
// Un rótulo que cambia: [{ desde, hasta, s }]. Se prende al empezar su tramo y se apaga antes de que empiece el
// siguiente, así que dos nunca se ven a la vez.
function rotulo(tramos, tiempo, fade = 0.2) {
  for (const tr of tramos) {
    if (tiempo >= tr.desde && tiempo < tr.hasta) {
      const sube = clamp((tiempo - tr.desde) / fade), baja = clamp((tr.hasta - tiempo) / fade);
      return { s: tr.s, op: suave(Math.min(sube, baja)) };
    }
  }
  return { s: '', op: 0 };
}

/* ============================ Los ocho productos ============================ */
const PRODUCTOS = [];
for (let m = 0; m < 8; m++) PRODUCTOS.push([0, 1, 2].map(i => ((m >> (2 - i)) & 1 ? 'b' : 'a')).join(''));
// aaa, aab, aba, abb, baa, bab, bba, bbb: la columna es el número de b; el lugar, el orden en que llegan.
const COLUMNA = PRODUCTOS.map(p => [...p].filter(c => c === 'b').length);
const LUGAR = PRODUCTOS.map((p, i) => COLUMNA.slice(0, i).filter(c => c === COLUMNA[i]).length);
const SUMAS = [['', 'a³'], ['3', 'a²b'], ['3', 'ab²'], ['', 'b³']];
const ACOMODOS_P = {
  ancha: { W: 640, H: 330, paren: { y: 48, x: [230, 320, 410] }, cols: [190, 300, 410, 520], filas: [114, 152, 190],
    raya: { y: 214, mitad: 40 }, sumas: { y: 252 }, igual: { x: 150, y: 252, ancla: 'end' }, leyenda: [{ x: 320, y: 306 }],
    tam: { paren: 30, producto: 24, suma: 22, leyenda: 16 } },
  estrecha: { W: 360, H: 356, paren: { y: 42, x: [108, 180, 252] }, cols: [60, 140, 220, 300], filas: [98, 132, 166],
    raya: { y: 186, mitad: 30 }, sumas: { y: 254 }, igual: { x: 20, y: 218, ancla: 'start' }, leyenda: [{ x: 180, y: 302 }, { x: 180, y: 326 }],
    tam: { paren: 24, producto: 22, suma: 21, leyenda: 15 } },
  tele: { W: 860, H: 330, paren: { y: 50, x: [290, 430, 570] }, cols: [220, 360, 500, 640], filas: [120, 162, 204],
    raya: { y: 230, mitad: 50 }, sumas: { y: 274 }, igual: { x: 175, y: 274, ancla: 'end' }, leyenda: [{ x: 430, y: 318 }],
    tam: { paren: 34, producto: 30, suma: 30, leyenda: 22 } }
};

function lineaProductos() {
  const L = { paren: -0.6, leyenda1: 1.0 };          // los paréntesis ya están al empezar
  L.elige = PRODUCTOS.map((_, i) => 1.8 + i * 1.6);     // se marcan las letras escogidas
  L.sale = L.elige.map(s => s + 0.5);                  // aparece el producto
  L.suelta = L.elige.map(s => s + 1.1);                // se desmarcan
  L.rayas = 15.0;
  L.sumas = [15.6, 16.3, 17.0, 17.7];                  // a³, 3a²b, 3ab², b³ (con su +)
  L.leyenda2 = 18.8;
  L.fin = 21;
  return L;
}
const LP = lineaProductos();
const LEYENDAS_P = {
  ancha: [[{ desde: LP.leyenda1, hasta: 14.6, s: 'Una letra de cada paréntesis: 2 · 2 · 2 = 8 productos.' },
    { desde: LP.leyenda2, hasta: Infinity, s: 'Se juntan los iguales: 1, 3, 3, 1, el renglón 3 de Pascal.' }]],
  estrecha: [[{ desde: LP.leyenda1, hasta: 14.6, s: 'Una letra de cada paréntesis:' },
    { desde: LP.leyenda2, hasta: Infinity, s: 'Se juntan los iguales: 1, 3, 3, 1,' }],
  [{ desde: LP.leyenda1, hasta: 14.6, s: '2 · 2 · 2 = 8 productos.' },
    { desde: LP.leyenda2, hasta: Infinity, s: 'el renglón 3 de Pascal.' }]]
};
// En la tele, «se juntan los iguales» ya va en la frase de abajo: aquí sólo de dónde salen esos números.
LEYENDAS_P.tele = [[LEYENDAS_P.ancha[0][0], { desde: LP.leyenda2, hasta: Infinity, s: '1, 3, 3 y 1: el renglón 3 del triángulo de Pascal.' }]];
// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

function escenaProductos(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="productos"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  const acomodoQueToca = () => acomodoPara(svg);
  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_P[nombre];
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    if (capa) capa.remove();
    capa = make('g', {}, svg);
    el = { paren: [], letras: [], productos: [], rayas: [], sumas: [], mas: [] };
    // Los tres paréntesis, cada uno con su a y su b para marcarlas.
    Ac.paren.x.forEach(x => {
      const tx = make('text', { x, y: Ac.paren.y, class: 'bn-paren', 'text-anchor': 'middle', style: 'font-size: ' + Ac.tam.paren + 'px' }, capa);
      tx.appendChild(document.createTextNode('('));
      const a = make('tspan', {}, tx); a.textContent = 'a';
      tx.appendChild(document.createTextNode(' + '));
      const b = make('tspan', {}, tx); b.textContent = 'b';
      tx.appendChild(document.createTextNode(')'));
      el.paren.push(tx);
      el.letras.push({ a, b });
    });
    PRODUCTOS.forEach((p, i) => {
      el.productos.push(texto(capa, { x: Ac.cols[COLUMNA[i]], y: Ac.filas[LUGAR[i]], class: 'bn-producto', 'text-anchor': 'middle', style: 'font-size: ' + Ac.tam.producto + 'px' }, p));
    });
    Ac.cols.forEach((x, j) => {
      el.rayas.push(make('line', { x1: x - Ac.raya.mitad, x2: x + Ac.raya.mitad, y1: Ac.raya.y, y2: Ac.raya.y, class: 'bn-raya' }, capa));
      const s = make('text', { x, y: Ac.sumas.y, class: 'bn-suma', 'text-anchor': 'middle', style: 'font-size: ' + Ac.tam.suma + 'px' }, capa);
      if (SUMAS[j][0]) { const c = make('tspan', { class: 'bn-coef' }, s); c.textContent = SUMAS[j][0]; }
      s.appendChild(document.createTextNode(SUMAS[j][1]));
      el.sumas.push(s);
      if (j) el.mas.push(texto(capa, { x: (Ac.cols[j - 1] + x) / 2, y: Ac.sumas.y, class: 'bn-suma', 'text-anchor': 'middle', style: 'font-size: ' + Ac.tam.suma + 'px' }, '+'));
    });
    el.igual = texto(capa, { x: Ac.igual.x, y: Ac.igual.y, class: 'bn-suma', 'text-anchor': Ac.igual.ancla, style: 'font-size: ' + Ac.tam.suma + 'px' }, '(a + b)³ =');
    el.leyendas = Ac.leyenda.map(p => texto(capa, { x: p.x, y: p.y, class: 'bn-leyenda', 'text-anchor': 'middle', style: 'font-size: ' + Ac.tam.leyenda + 'px' }, ''));
  }

  function dibuja(tiempo) {
    set(capa, { opacity: 1 });
    el.paren.forEach(n => set(n, { opacity: aparece(tiempo, LP.paren, 0.6) }));
    // Las letras escogidas por el producto que está llegando.
    let marcado = -1;
    LP.elige.forEach((s, i) => { if (tiempo >= s && tiempo < LP.suelta[i]) marcado = i; });
    el.letras.forEach((l, j) => {
      const letra = marcado >= 0 ? PRODUCTOS[marcado][j] : '';
      l.a.setAttribute('class', letra === 'a' ? 'bn-elegida' : '');
      l.b.setAttribute('class', letra === 'b' ? 'bn-elegida' : '');
    });
    el.productos.forEach((n, i) => set(n, { opacity: aparece(tiempo, LP.sale[i], 0.5) }));
    el.rayas.forEach(n => set(n, { opacity: aparece(tiempo, LP.rayas, 0.6) }));
    el.sumas.forEach((n, j) => set(n, { opacity: aparece(tiempo, LP.sumas[j], 0.5) }));
    el.mas.forEach((n, j) => set(n, { opacity: aparece(tiempo, LP.sumas[j + 1], 0.5) }));
    set(el.igual, { opacity: aparece(tiempo, LP.sumas[0], 0.5) });
    LEYENDAS_P[nombreAcomodo].forEach((tramos, i) => {
      const r = rotulo(tramos, tiempo);
      if (el.leyendas[i].textContent !== r.s) el.leyendas[i].textContent = r.s;
      set(el.leyendas[i], { opacity: r.op });
    });
    foto = {
      t: tiempo, acomodo: nombreAcomodo,
      marcadas: el.letras.map(l => (l.a.getAttribute('class') ? 'a' : '') + (l.b.getAttribute('class') ? 'b' : '')).join(''),
      productos: el.productos.map((n, i) => ({ s: n.textContent, col: COLUMNA[i], x: +n.getAttribute('x'), y: +n.getAttribute('y'), op: op(n) })),
      sumas: el.sumas.map(n => ({ s: n.textContent, op: op(n) })),
      leyendas: el.leyendas.map(n => ({ s: n.textContent, op: op(n) }))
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

  svg.__bn = {
    L: LP, ACOMODOS: ACOMODOS_P, PRODUCTOS, COLUMNA, acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LP.fin) { t = Math.min(LP.fin, t + dt); dibuja(t); } },
    still() { t = LP.fin; dibuja(t); }
  };
}

/* ============================ El triángulo que crece ============================ */
const RENGLONES = 7;   // del 0 al 6
const PASCAL = [[1]];
for (let n = 1; n < RENGLONES; n++) {
  const a = PASCAL[n - 1], r = [1];
  for (let k = 1; k < n; k++) r.push(a[k - 1] + a[k]);
  r.push(1);
  PASCAL.push(r);
}
const ACOMODOS_T = {
  ancha: { W: 640, H: 340, cx: 336, dx: 56, y0: 44, dy: 38, anillo: 17, rotulos: 40, leyenda: { x: 320, y: 322 },
    tam: { num: 24, mas: 18, rotulo: 14, leyenda: 17 } },
  estrecha: { W: 360, H: 330, cx: 180, dx: 46, y0: 40, dy: 35, anillo: 14.5, rotulos: null, leyenda: { x: 180, y: 302 },
    tam: { num: 20, mas: 16, rotulo: 13, leyenda: 16 } },
  tele: { W: 860, H: 340, cx: 500, dx: 64, y0: 46, dy: 40, anillo: 20, rotulos: 170, leyenda: { x: 430, y: 330 },
    tam: { num: 28, mas: 22, rotulo: 18, leyenda: 22 } }
};
const DURA = { 2: 1.6, 3: 1.4, 4: 1.1, 5: 0.95, 6: 0.85 };

function lineaTriangulo() {
  const L = { renglon: [], sumas: [] };
  let t = 0.4;
  for (let n = 0; n < RENGLONES; n++) {
    L.renglon.push(n === 0 ? -0.5 : t);              // el 1 de arriba ya está al empezar
    if (n < 2) { t += 1.4; continue; }
    let s = t + 0.8;
    for (let k = 1; k < n; k++) { L.sumas.push({ n, k, s, d: DURA[n] }); s += DURA[n]; }
    t = s + 0.5;
  }
  L.final = t + 0.1;
  L.fin = L.final + 2.4;
  return L;
}
const LT = lineaTriangulo();
const LEYENDAS_T = (() => {
  const tr = [];
  LT.renglon.forEach((r, n) => {
    const primera = LT.sumas.find(u => u.n === n);
    tr.push({ desde: r, hasta: primera ? primera.s : (LT.renglon[n + 1] || LT.final), s: n === 0 ? 'Renglón 0: un 1.' : 'Renglón ' + n + ': las orillas son 1.' });
    LT.sumas.filter(u => u.n === n).forEach((u, i, lista) => {
      const a = PASCAL[n - 1][u.k - 1], b = PASCAL[n - 1][u.k];
      tr.push({ desde: u.s, hasta: i + 1 < lista.length ? lista[i + 1].s : (LT.renglon[n + 1] || LT.final), s: 'Renglón ' + n + ': ' + a + ' + ' + b + ' = ' + (a + b) });
    });
  });
  tr.push({ desde: LT.final, hasta: Infinity, s: 'Cada número, la suma de los dos de arriba.' });
  return tr;
})();

function escenaTriangulo(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="triangulo"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  const acomodoQueToca = () => acomodoPara(svg);
  const xDe = (n, k) => Ac.cx + (k - n / 2) * Ac.dx;
  const yDe = n => Ac.y0 + n * Ac.dy;
  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_T[nombre];
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    if (capa) capa.remove();
    capa = make('g', {}, svg);
    el = { nums: [], rotulos: [] };
    if (Ac.rotulos !== null) {
      for (let n = 0; n < RENGLONES; n++) el.rotulos.push(texto(capa, { x: Ac.rotulos, y: yDe(n), class: 'bn-rotulo', style: 'font-size: ' + Ac.tam.rotulo + 'px' }, 'renglón ' + n));
    }
    // Los anillos y el + van debajo de los números.
    el.anillos = [0, 1].map(() => make('circle', { cx: 0, cy: 0, r: Ac.anillo, class: 'bn-anillo', opacity: 0 }, capa));
    el.mas = texto(capa, { x: 0, y: 0, class: 'bn-mas', 'text-anchor': 'middle', opacity: 0, style: 'font-size: ' + Ac.tam.mas + 'px' }, '+');
    PASCAL.forEach((fila, n) => fila.forEach((v, k) => {
      el.nums.push({ n, k, nodo: texto(capa, { x: xDe(n, k), y: yDe(n), class: 'bn-num', 'text-anchor': 'middle', style: 'font-size: ' + Ac.tam.num + 'px' }, String(v)) });
    }));
    el.leyenda = texto(capa, { x: Ac.leyenda.x, y: Ac.leyenda.y, class: 'bn-leyenda', 'text-anchor': 'middle', style: 'font-size: ' + Ac.tam.leyenda + 'px' }, '');
  }
  const alto = () => Ac.tam.num * 0.36;   // de la base al centro de las cifras

  function dibuja(tiempo) {
    el.rotulos.forEach((n, i) => set(n, { opacity: aparece(tiempo, LT.renglon[i], 0.5) }));
    let activa = null;
    LT.sumas.forEach(u => { if (tiempo >= u.s && tiempo < u.s + u.d) activa = u; });
    el.nums.forEach(({ n, k, nodo }) => {
      const u = LT.sumas.find(v => v.n === n && v.k === k);
      const desde = u ? u.s + 0.45 * u.d : LT.renglon[n];
      set(nodo, { opacity: aparece(tiempo, desde, u ? 0.35 : 0.45) });
      nodo.setAttribute('class', u && tiempo >= desde && tiempo < u.s + u.d ? 'bn-num bn-num--nueva' : 'bn-num');
    });
    if (activa) {
      const { n, k, s, d } = activa;
      const o = Math.min(aparece(tiempo, s, 0.3), 1 - aparece(tiempo, s + 0.7 * d, 0.15));
      [k - 1, k].forEach((kk, i) => set(el.anillos[i], { cx: xDe(n - 1, kk), cy: yDe(n - 1) - alto(), opacity: o }));
      set(el.mas, { x: (xDe(n - 1, k - 1) + xDe(n - 1, k)) / 2, y: yDe(n - 1), opacity: o });
    } else {
      el.anillos.forEach(a => set(a, { opacity: 0 }));
      set(el.mas, { opacity: 0 });
    }
    const r = rotulo(LEYENDAS_T, tiempo);
    if (el.leyenda.textContent !== r.s) el.leyenda.textContent = r.s;
    set(el.leyenda, { opacity: r.op });
    foto = {
      t: tiempo, acomodo: nombreAcomodo,
      nums: el.nums.map(({ n, k, nodo }) => ({ n, k, s: nodo.textContent, x: +nodo.getAttribute('x'), y: +nodo.getAttribute('y'), op: op(nodo) })),
      anillos: el.anillos.map(a => ({ x: +a.getAttribute('cx'), y: +a.getAttribute('cy'), op: op(a) })),
      mas: { x: +el.mas.getAttribute('x'), op: op(el.mas) },
      activa: activa ? { n: activa.n, k: activa.k } : null,
      leyenda: { s: el.leyenda.textContent, op: op(el.leyenda) }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LT.fin : 0;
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

  svg.__bn = {
    L: LT, ACOMODOS: ACOMODOS_T, PASCAL, LEYENDAS: LEYENDAS_T, acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LT.fin) { t = Math.min(LT.fin, t + dt); dibuja(t); } },
    still() { t = LT.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { productos: escenaProductos, triangulo: escenaTriangulo };
const scenes = [...document.querySelectorAll('[data-escena-bn]')]
  .filter(svg => factories[svg.dataset.escenaBn])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaBn](svg) }));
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
