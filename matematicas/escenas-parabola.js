/* Escena de «La parábola»: un punto P recorre la parábola x² = 8y y siempre queda a la misma distancia del foco y
   de la directriz. Mismo contrato que las de Matemáticas: la escena es { update(dt), still() }; el reloj compartido
   sólo la avanza cuando se ve y, con movimiento reducido, dibuja su cuadro final. Usa su propio atributo
   (data-escena-par).

   ---------------- A la misma distancia del foco y de la directriz ----------------
   Unos ejes con la misma escala en x y en y (K unidades del dibujo por cada 1), de −9.6 a 9.6 en x y de −3 a 9.6
   en y. El foco, F(0, 2); la directriz, la recta y = −2; p = 2.
   1. Aparecen los ejes, el foco F y la directriz.
   2. P aparece en el vértice, V(0, 0), a la mitad: a 2 del foco y a 2 de la directriz. Eso es p.
   3. P sube por la rama derecha hasta (4, 2): al foco, √(4² + 0²) = 4; a la directriz, 2 + 2 = 4.
   4. Sigue hasta (8, 8): al foco, √(8² + 6²) = √100 = 10; a la directriz, 8 + 2 = 10.
   5. Regresa por la misma rama, pasa por el vértice y sube por la izquierda hasta (−8, 8): otra vez 10 y 10.
   6. El lado recto, la cuerda que pasa por el foco, de (−4, 2) a (4, 2): mide 8 = 4p. Y la ecuación: x² = 8y.
   Ése es el cuadro final, el que se ve con movimiento reducido.
   En cada cuadro se dibujan los dos segmentos: de P al foco y de P a la directriz, en vertical (perpendicular a
   ella, con su ángulo recto en el pie). Los dos miden siempre lo mismo, porque P está sobre la parábola. Los
   letreros de sus largos sólo están en las paradas, donde miden lo que dicen; mientras P se mueve, no llevan
   letrero. P avanza a lo largo de la curva a velocidad suave (por el largo del arco, no por x), arranca y frena sin
   saltos y se detiene sólo en las paradas: nada se queda quieto a medio camino.
   Los números de los ejes se apartan cuando el segmento vertical pasa sobre ellos, y la «F» y la «V», cuando un
   segmento pasa junto a ellas.
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), las cuentas van a la derecha de la
   gráfica; en una angosta (el celular), abajo. El acomodo se elige con el ancho del dibujo y cambia si cambia. Las
   escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__par la congela en cualquier instante y
   devuelve dónde quedó cada cosa. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';
const num = n => (n < 0 ? MIN : '') + Math.abs(n);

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

/* ---------- La geometría ---------- */
const LOX = -9.6, HIX = 9.6, LOY = -3, HIY = 9.6;
const P_ = 2;                                  // p: del vértice al foco y del vértice a la directriz
const F = { x: 0, y: P_ }, DIR = -P_;          // el foco y la directriz, y = −p
const yDe = x => x * x / (4 * P_);             // la parábola: x² = 4py
// Lo largo del arco desde el vértice hasta x (con signo): con u = x / 2p, s = p (u √(1 + u²) + asinh u).
const arco = x => { const u = x / (2 * P_); return P_ * (u * Math.sqrt(1 + u * u) + Math.asinh(u)); };
function xDeArco(s) {
  let a = -20, b = 20;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (arco(m) < s) a = m; else b = m; }
  return (a + b) / 2;
}
// Las paradas de P: el vértice, (4, 2), (8, 8) y (−8, 8).
const PARADAS = [0, 4, 8, -8].map(x => ({ x, y: yDe(x) }));
const LADO = { a: -2 * P_, b: 2 * P_ };        // el lado recto: de (−2p, p) a (2p, p), mide 4p
const ESQ = 0.42;                              // el lado de la marca del ángulo recto
const MARCAS_X = [-6, -2, 2, 6], MARCAS_Y = [4, 6, 8];
const ACOMODOS = {
  ancha: { W: 640, H: 330, K: 18, O: { x: 16 - LOX * 18, y: 22 + HIY * 18 }, panel: { x: 396, y: 40 } },
  estrecha: { W: 360, H: 540, K: 16, O: { x: 26 - LOX * 16, y: 22 + HIY * 16 }, panel: { x: 24, y: 264 } }
};
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto

// Lo que se escribe en las cuentas de cada parada. La distancia al foco con Pitágoras y la de la directriz, en
// vertical: y − (−2).
const CUENTAS = PARADAS.map(({ x, y }, i) => {
  const dx = x - F.x, dy = y - F.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2);
  if (i === 0) return { nombre: `V(${x}, ${y})`, filas: [`al foco: ${d}`, `a la directriz: ${y - DIR}`, `p = ${P_}`], d };
  const cx = dx < 0 ? `(${num(dx)})²` : `${dx}²`, cy = dy < 0 ? `(${num(dy)})²` : `${dy}²`;
  return { nombre: `P(${num(x)}, ${y})`, filas: [`al foco: √(${cx} + ${cy})`, `= √${d2} = ${d}`, `a la directriz: ${y} + ${-DIR} = ${y - DIR}`], d };
});

// Comprobaciones al cargar: los números que se escriben son los que miden los dibujos, y todo cabe.
for (const [i, p] of PARADAS.entries()) {
  if (p.x * p.x !== 4 * P_ * p.y) throw new Error('la parábola: una parada no está sobre ella');
  const alFoco = Math.hypot(p.x - F.x, p.y - F.y), aDir = p.y - DIR;
  if (Math.abs(alFoco - aDir) > 1e-12 || !Number.isInteger(alFoco)) throw new Error('la parábola: una parada no está a la misma distancia');
  if (CUENTAS[i].d !== aDir) throw new Error('la parábola: las cuentas no dicen lo que mide el dibujo');
}
if (LADO.b - LADO.a !== 4 * P_ || yDe(LADO.b) !== F.y) throw new Error('la parábola: el lado recto no cuadra');
if (Math.max(...PARADAS.map(p => p.y)) + 1 > HIY || Math.max(...PARADAS.map(p => Math.abs(p.x))) + 1.2 > HIX || DIR - 0.9 < LOY) throw new Error('la parábola: no cabe en los ejes');
for (const [nombre, Ac] of Object.entries(ACOMODOS)) {
  if (Ac.O.x + LOX * Ac.K - 8 < 0 || Ac.O.x + HIX * Ac.K + 14 > Ac.W) throw new Error('la parábola: no cabe de ancho (' + nombre + ')');
  if (Ac.O.y - HIY * Ac.K - 14 < 0 || Ac.O.y - LOY * Ac.K + 4 > Ac.H) throw new Error('la parábola: no cabe de alto (' + nombre + ')');
}

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.ejes = t; t += 1.0;
  L.F = t; t += 0.8;
  L.dir = { inicio: t, dura: 1.3 }; t += 1.3;
  L.datos = t + 0.2; t += 1.0;                               // «F(0, 2) · y = −2» en las cuentas
  L.V = t; t += 0.8;
  L.segF = { inicio: t, dura: 0.9 }; t += 0.9;              // del vértice al foco
  L.segD = { inicio: t, dura: 0.9 }; t += 0.9;              // del vértice a la directriz
  L.recto = t; t += 0.3;
  L.paradas.push({ llega: t, letreros: t, cuentas: t + 0.4 }); t += 3.4;
  const duras = [2.8, 3.4, 6.6];
  for (let i = 0; i < 3; i++) {
    const sale = t; t += 0.5;                                 // se van los letreros y las cuentas de la parada
    L.tramos.push({ sale, inicio: t, dura: duras[i], de: PARADAS[i].x, a: PARADAS[i + 1].x }); t += duras[i];
    L.paradas.push({ llega: t, letreros: t + 0.2, cuentas: t + 0.5 });
    t += 3.2;
  }
  L.lado = { inicio: t, dura: 1.4 }; t += 1.4;               // el lado recto se dibuja de un extremo al otro
  L.ladoLetrero = t; t += 0.6;
  L.ecuacion = t; L.ecuacion4p = t + 0.3; L.ecuacionF = t + 1.3; L.ladoCuenta = t + 2.3; t += 3.6;
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const avance = (tiempo, tramo) => suave((tiempo - tramo.inicio) / tramo.dura);

// Dónde está P en el instante t: quieto en cada parada; en cada tramo, a lo largo del arco, arranca y frena suave.
function xEn(tiempo) {
  let x = PARADAS[0].x;
  for (const tr of L.tramos) {
    if (tiempo >= tr.inicio) {
      const sa = arco(tr.de), sb = arco(tr.a);
      x = xDeArco(sa + (sb - sa) * avance(tiempo, tr));
    }
  }
  return x;
}
// Lo que P ha recorrido hasta t: la parábola queda dibujada de la x más chica a la más grande.
function recorridoEn(tiempo) {
  let lo = 0, hi = 0;
  for (const tr of L.tramos) {
    if (tiempo < tr.inicio) break;
    const x = tiempo >= tr.inicio + tr.dura ? tr.a : xEn(tiempo);
    lo = Math.min(lo, x, tr.de); hi = Math.max(hi, x, tr.de);
  }
  return { lo, hi };
}
// Qué parada se ve y qué tan visibles están sus letreros y sus cuentas.
function paradaEn(tiempo) {
  for (let j = L.paradas.length - 1; j >= 0; j--) {
    const p = L.paradas[j];
    if (tiempo >= p.llega - 1e-9) {
      const sale = j < L.tramos.length ? L.tramos[j].sale : Infinity;
      const quita = 1 - aparece(tiempo, sale, 0.4);
      return { i: j, letreros: Math.min(aparece(tiempo, p.letreros, 0.5), quita), cuentas: quita, desdeCuentas: p.cuentas };
    }
  }
  return { i: 0, letreros: 0, cuentas: 0, desdeCuentas: Infinity };
}

function escenaParabola(svg) {
  const root = svg.closest('[data-parabola]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  let Ac = null, K = 0, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.O.x + K * x, Y = y => Ac.O.y - K * y;
  const linea = (p, q) => `M${r2(X(p.x))} ${r2(Y(p.y))}L${r2(X(q.x))} ${r2(Y(q.y))}`;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  /* ---------- Armar los elementos del acomodo ---------- */
  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS[nombre];
    K = Ac.K;
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};

    // Los ejes, la cuadrícula y sus números.
    el.ejes = make('g', { opacity: 0 }, capa);
    let rej = '';
    for (let v = Math.ceil(LOX); v <= Math.floor(HIX); v++) if (v) rej += `M${r2(X(v))} ${r2(Y(LOY))}V${r2(Y(HIY))}`;
    for (let v = Math.ceil(LOY); v <= Math.floor(HIY); v++) if (v) rej += `M${r2(X(LOX))} ${r2(Y(v))}H${r2(X(HIX))}`;
    make('path', { class: 'par-rejilla', d: rej }, el.ejes);
    make('path', { class: 'par-eje', d: `M${r2(X(LOX))} ${r2(Ac.O.y)}H${r2(X(HIX) + 6)}M${r2(Ac.O.x)} ${r2(Y(LOY))}V${r2(Y(HIY) - 6)}` }, el.ejes);
    el.marcasX = MARCAS_X.map(v => texto(el.ejes, { x: X(v), y: Ac.O.y + 15, class: 'par-marca', 'text-anchor': 'middle' }, num(v)));
    for (const v of MARCAS_Y) texto(el.ejes, { x: Ac.O.x - 6, y: Y(v) + 4, class: 'par-marca', 'text-anchor': 'end' }, String(v));
    texto(el.ejes, { x: X(HIX) + 4, y: Ac.O.y - 6, class: 'par-marca par-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.ejes, { x: Ac.O.x + 7, y: Y(HIY) + 4, class: 'par-marca par-marca--letra' }, 'y');

    // La directriz, que se dibuja de izquierda a derecha, y su nombre.
    el.dir = make('path', { class: 'par-directriz' }, capa);
    el.lblDir = texto(capa, { x: X(HIX) - 2, y: Y(DIR) + 14, class: 'par-nombre', 'text-anchor': 'end', opacity: 0 }, 'directriz');
    // La parábola, que P va dejando dibujada.
    el.traza = make('path', { class: 'par-traza' }, capa);
    // El lado recto y sus extremos.
    el.lado = make('path', { class: 'par-lado' }, capa);
    el.ladoA = make('circle', { class: 'par-extremo', cx: X(LADO.a), cy: Y(F.y), r: 3, opacity: 0 }, capa);
    el.ladoB = make('circle', { class: 'par-extremo', cx: X(LADO.b), cy: Y(F.y), r: 3, opacity: 0 }, capa);
    el.lblLado = texto(capa, { x: X(-P_), y: Y(F.y) - 6, class: 'par-medida', 'text-anchor': 'middle', opacity: 0 }, String(4 * P_));
    // Los dos segmentos: de P al foco y de P a la directriz, con el ángulo recto en el pie.
    el.segF = make('path', { class: 'par-segmento' }, capa);
    el.segD = make('path', { class: 'par-segmento' }, capa);
    el.recto = make('path', { class: 'par-angulo' }, capa);

    // Los puntos.
    el.ptV = make('circle', { class: 'par-vertice', cx: X(0), cy: Y(0), r: 3, opacity: 0 }, capa);
    el.ptF = make('circle', { class: 'par-foco', cx: X(F.x), cy: Y(F.y), r: 3.8, opacity: 0 }, capa);
    el.ptP = make('circle', { class: 'par-punto', r: 4.4, opacity: 0 }, capa);

    // Los letreros: la «F» abajo a la izquierda del foco, la «V» abajo a la izquierda del vértice, la «P» por fuera
    // de la parábola; y en cada parada, lo que miden los dos segmentos.
    el.lblF = texto(capa, { x: X(F.x) - 7, y: Y(F.y) + 15, class: 'par-rotulo-fig', 'text-anchor': 'end', opacity: 0 }, 'F');
    el.lblV = texto(capa, { x: X(0) - 7, y: Y(0) + 15, class: 'par-rotulo-fig', 'text-anchor': 'end', opacity: 0 }, 'V');
    el.lblP = texto(capa, { class: 'par-rotulo-fig par-rotulo-fig--acento', 'text-anchor': 'middle', opacity: 0 }, 'P');
    const fs = 12.5;   // la letra de los letreros (px): para anclarlos sin medirlos
    el.letreros = PARADAS.map((p, i) => {
      const g = make('g', { opacity: 0 }, capa);
      const d = CUENTAS[i].d;
      if (i === 0) {
        // En el vértice, los dos segmentos van sobre el eje y: sus letreros, a la derecha.
        texto(g, { x: X(0) + 7, y: Y(F.y / 2) + fs * 0.36, class: 'par-medida', 'text-anchor': 'start' }, String(d));
        texto(g, { x: X(0) + 7, y: Y(DIR / 2) + fs * 0.36, class: 'par-medida', 'text-anchor': 'start' }, String(d));
        return g;
      }
      const s = Math.sign(p.x);
      // Al foco: del lado de afuera del ángulo entre los dos segmentos (hacia el eje y, arriba).
      const m = { x: (p.x + F.x) / 2, y: (p.y + F.y) / 2 };
      const u = { x: (p.x - F.x) / d, y: (p.y - F.y) / d };
      let n = { x: -u.y, y: u.x };
      if (n.y < 0) n = { x: -n.x, y: -n.y };
      const base = n.y > 0.9 ? Y(m.y + 0.35) : Y(m.y + n.y * 0.55) + fs * 0.36;
      texto(g, { x: X(m.x + n.x * 0.55), y: base, class: 'par-medida', 'text-anchor': Math.abs(n.x) < 0.3 ? 'middle' : n.x < 0 ? 'end' : 'start' }, String(d));
      // A la directriz: junto al segmento vertical, del lado del eje y, sin tocar el eje x.
      let yv = (p.y + DIR) / 2;
      if (Math.abs(yv) < 0.9) yv = 0.55;
      texto(g, { x: X(p.x) - s * 7, y: Y(yv) + fs * 0.36, class: 'par-medida', 'text-anchor': s > 0 ? 'end' : 'start' }, String(d));
      return g;
    });

    // Las cuentas, a un lado (o abajo): cada renglón anclado a la orilla izquierda.
    const Px = Ac.panel.x, Py = Ac.panel.y;
    const rotulo = (y, s) => texto(capa, { x: Px, y, class: 'par-rotulo', opacity: 0 }, s);
    el.rotDatos = rotulo(Py, 'EL FOCO Y LA DIRECTRIZ');
    el.datos = texto(capa, { x: Px, y: Py + 24, class: 'par-fila', opacity: 0 }, `F(${F.x}, ${F.y}) · y = ${num(DIR)}`);
    el.rotPunto = rotulo(Py + 58, 'EL PUNTO');
    el.cuentas = CUENTAS.map(c => {
      const g = make('g', { opacity: 0 }, capa);
      texto(g, { x: Px, y: Py + 82, class: 'par-fila par-fila--acento' }, c.nombre);
      c.filas.forEach((s, j) => texto(g, { x: Px, y: Py + 106 + 24 * j, class: 'par-fila' }, s));
      return g;
    });
    el.rotEcuacion = rotulo(Py + 188, 'LA ECUACIÓN');
    el.ec4p = texto(capa, { x: Px, y: Py + 212, class: 'par-fila', opacity: 0 }, `x² = 4py, con p = ${P_}`);
    el.ecuacion = texto(capa, { x: Px, y: Py + 236, class: 'par-fila par-fila--acento', opacity: 0 }, `x² = ${4 * P_}y`);
    el.ladoCuenta = texto(capa, { x: Px, y: Py + 260, class: 'par-fila', opacity: 0 }, `lado recto: 4p = ${4 * P_}`);
  }

  /* ---------- Dibujar el instante t ---------- */
  function dibuja(tiempo) {
    set(el.ejes, { opacity: aparece(tiempo, L.ejes, 1.0) });
    set(el.ptF, { opacity: aparece(tiempo, L.F) });
    const pDir = avance(tiempo, L.dir);
    set(el.dir, { d: `M${r2(X(LOX))} ${r2(Y(DIR))}H${r2(X(LOX + (HIX - LOX) * pDir))}`, opacity: tiempo < L.dir.inicio ? 0 : 1 });
    set(el.lblDir, { opacity: aparece(tiempo, L.dir.inicio + L.dir.dura - 0.2) });

    // P y la parte de la parábola que ya recorrió.
    const x = xEn(tiempo), P = { x, y: yDe(x) };
    const opP = aparece(tiempo, L.V);
    set(el.ptP, { cx: X(P.x), cy: Y(P.y), opacity: opP });
    set(el.ptV, { opacity: tiempo >= L.tramos[0].inicio ? 1 : 0 });
    const { lo, hi } = recorridoEn(tiempo);
    let traza = '';
    if (hi - lo > 1e-6) {
      const pasos = Math.max(2, Math.ceil((hi - lo) / 0.1));
      for (let s = 0; s <= pasos; s++) {
        const xs = lo + (hi - lo) * s / pasos;
        traza += (s ? 'L' : 'M') + r2(X(xs)) + ' ' + r2(Y(yDe(xs)));
      }
    }
    set(el.traza, { d: traza || 'M0 0', opacity: traza ? 1 : 0 });

    // Los dos segmentos: al principio se dibujan del vértice hacia afuera; después siguen a P.
    const pie = { x: P.x, y: DIR };
    const pF = avance(tiempo, L.segF), pD = avance(tiempo, L.segD);
    const finF = { x: P.x + (F.x - P.x) * pF, y: P.y + (F.y - P.y) * pF };
    const finD = { x: P.x, y: P.y + (DIR - P.y) * pD };
    set(el.segF, { d: linea(P, finF), opacity: tiempo < L.segF.inicio ? 0 : 1 });
    set(el.segD, { d: linea(P, finD), opacity: tiempo < L.segD.inicio ? 0 : 1 });
    // El ángulo recto en el pie, siempre a la derecha del segmento: así no salta de lado cuando P cruza el eje y.
    const e1 = { x: pie.x + ESQ, y: pie.y }, e2 = { x: pie.x + ESQ, y: pie.y + ESQ }, e3 = { x: pie.x, y: pie.y + ESQ };
    set(el.recto, {
      d: `M${r2(X(e1.x))} ${r2(Y(e1.y))}L${r2(X(e2.x))} ${r2(Y(e2.y))}L${r2(X(e3.x))} ${r2(Y(e3.y))}`,
      opacity: aparece(tiempo, L.recto, 0.3)
    });

    // Los números del eje x se apartan cuando el segmento vertical pasa sobre ellos.
    el.marcasX.forEach((n, i) => set(n, { opacity: tiempo < L.segD.inicio ? 1 : suave((Math.abs(P.x - MARCAS_X[i]) - 0.45) / 0.35) }));
    // La «F» se aparta cuando el segmento al foco llega por su lado (abajo a la izquierda), y la «V», cuando el
    // segmento vertical pasa junto a ella.
    // (Vista desde el foco, la «F» ocupa de unos −159° a −115°: el hueco está en −136°.)
    const dirF = Math.atan2(P.y - F.y, P.x - F.x), hueco = Math.atan2(-0.58, -0.61);
    const difF = Math.abs(((dirF - hueco) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
    set(el.lblF, { opacity: Math.min(aparece(tiempo, L.F), tiempo < L.segF.inicio ? 1 : suave((difF - 0.52) / 0.2)) });
    // La «V» ocupa unos 9 px a la izquierda de X(0) − 7: se aparta mientras el segmento vertical o el punto P pasan
    // por ahí. Se mide en px del dibujo, para que valga igual en los dos acomodos.
    const oV = P.x * K, lejosV = Math.max(-21 - oV, oV + 2.4);
    set(el.lblV, { opacity: Math.min(aparece(tiempo, L.V), suave(lejosV / 2)) });
    // La «P», por fuera de la parábola y sólo en las paradas (en el vértice se lee «V»).
    const n = { x: P.x / (2 * P_), y: -1 }, nl = Math.hypot(n.x, n.y);
    const fuera = { x: P.x + 0.95 * n.x / nl, y: P.y + 0.95 * n.y / nl };
    const enTramo = Math.max(...L.tramos.map(tr => Math.min(aparece(tiempo, tr.sale, 0.4), 1 - aparece(tiempo, tr.inicio + tr.dura, 0.5))));
    set(el.lblP, { x: X(fuera.x), y: Y(fuera.y) + 4.5, opacity: tiempo < L.tramos[0].inicio + L.tramos[0].dura ? 0 : Math.min(opP, 1 - enTramo) });

    // Los letreros de la parada y sus cuentas.
    const pa = paradaEn(tiempo);
    el.letreros.forEach((g, i) => set(g, { opacity: i === pa.i ? pa.letreros : 0 }));
    // En el vértice, cada letrero espera a que se dibuje su segmento.
    if (pa.i === 0) {
      const [lf, ld] = el.letreros[0].children;
      set(el.letreros[0], { opacity: Math.min(1, pa.cuentas) });
      set(lf, { opacity: aparece(tiempo, L.segF.inicio + L.segF.dura) });
      set(ld, { opacity: aparece(tiempo, L.segD.inicio + L.segD.dura) });
    }
    const op = (nodo, desde) => set(nodo, { opacity: aparece(tiempo, desde) });
    op(el.rotDatos, L.datos);
    op(el.datos, L.datos);
    op(el.rotPunto, L.paradas[0].cuentas);
    el.cuentas.forEach((g, i) => {
      set(g, { opacity: i === pa.i ? pa.cuentas : 0 });
      [...g.children].forEach((nodo, j) => set(nodo, { opacity: aparece(tiempo, pa.desdeCuentas + 0.3 * j, 0.45) }));
    });

    // El lado recto: de un extremo al otro, pasando por el foco.
    const pL = avance(tiempo, L.lado);
    set(el.lado, { d: `M${r2(X(LADO.a))} ${r2(Y(F.y))}H${r2(X(LADO.a + (LADO.b - LADO.a) * pL))}`, opacity: tiempo < L.lado.inicio ? 0 : 1 });
    set(el.ladoA, { opacity: aparece(tiempo, L.lado.inicio, 0.3) });
    set(el.ladoB, { opacity: aparece(tiempo, L.lado.inicio + L.lado.dura - 0.2, 0.3) });
    op(el.lblLado, L.ladoLetrero);
    op(el.rotEcuacion, L.ecuacion);
    op(el.ec4p, L.ecuacion4p);
    op(el.ecuacion, L.ecuacionF);
    op(el.ladoCuenta, L.ladoCuenta);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, O: Ac.O, K, x: P.x, parada: pa.i,
      F: { x: +el.ptF.getAttribute('cx'), y: +el.ptF.getAttribute('cy') },
      P: { x: +el.ptP.getAttribute('cx'), y: +el.ptP.getAttribute('cy'), op: +el.ptP.getAttribute('opacity') },
      traza: el.traza.getAttribute('d'), segF: el.segF.getAttribute('d'), segD: el.segD.getAttribute('d'),
      dir: el.dir.getAttribute('d'), lado: el.lado.getAttribute('d'), recto: el.recto.getAttribute('d'),
      segFOp: +el.segF.getAttribute('opacity'), segDOp: +el.segD.getAttribute('opacity'), rectoOp: +el.recto.getAttribute('opacity'),
      ladoOp: +el.lado.getAttribute('opacity')
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? L.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  // Si el dibujo cambia de ancho (la tele, girar el celular), se vuelve a armar con el acomodo que toca.
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  // Para las pruebas: la línea de tiempo y dónde queda todo en un instante.
  svg.__par = {
    L, ACOMODOS, F, DIR, P: P_, PARADAS, CUENTAS, LADO, ESQ, LOX, HIX, LOY, HIY, MARCAS_X,
    yDe, arco,
    acomodo: () => nombreAcomodo,
    t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };

  return {
    update(dt) { if (!congelada && t < L.fin) { t = Math.min(L.fin, t + dt); dibuja(t); } },
    still() { t = L.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { parabola: escenaParabola };
const scenes = [...document.querySelectorAll('[data-escena-par]')]
  .filter(svg => factories[svg.dataset.escenaPar])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaPar](svg) }));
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
