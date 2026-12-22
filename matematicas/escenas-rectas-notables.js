/* Escenas de «Las rectas notables del triángulo»: dos, cada una en su propio <svg> (data-escena-rn). Mismo contrato que
   las de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__rn la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- Las tres que se cruzan (data-escena-rn="cruces") ----------------
   El plano de x = −5 a 8 y de y = −5 a 8, con la misma escala en los dos ejes, y el triángulo A(−3, −2), B(1, 6),
   C(6, 1). Desde el primer cuadro se ven la cuadrícula, los ejes y el triángulo.
   1. Las medianas, una por una: aparece el punto medio del lado de enfrente y la mediana se traza del vértice hasta
      él: de A a (7/2, 7/2), de B a (3/2, −1/2) y de C a (−1, 2). Se cruzan en G(4/3, 5/3).
   2. Las medianas se van. Las mediatrices, una por una: en cada punto medio, la marca del ángulo recto y la recta, que
      crece hacia los dos lados hasta la orilla: x + 2y − 3 = 0 (la de AB), x − y = 0 (la de BC) y 3x + y − 4 = 0 (la
      de CA). Se cruzan en O(1, 1), y la circunferencia de centro O y radio 5 se traza desde A y pasa por B y C.
   3. Se van. Las alturas, una por una: cada una baja del vértice hasta su pie, en ángulo recto con el lado de
      enfrente: de A a (3, 4), de B a (3, 0) y de C a (0, 4). Se cruzan en H(2, 3).
   4. Las alturas se van y quedan los tres centros: G, O y H.
   A un lado se leen el nombre de cada familia, qué hace y dónde se cruzan.

   ---------------- El triángulo que se deforma (data-escena-rn="deforma") ----------------
   El plano de x = −5 a 7.5 y de y = −6 a 5.5, con la misma escala en los dos ejes; A(−4, 0) y B(4, 0) quedan fijos y C
   recorre la recta y = 4. Los centros, exactos para cada C(p, 4): G(p/3, 4/3), O(0, p²/8) y H(p, (16 − p²)/4).
   1. Desde el primer cuadro: C(3, 4), acutángulo, con G(1, 4/3), O(0, 9/8) y H(3, 7/4) adentro.
   2. C avanza despacio a (4, 4): el ángulo en B se vuelve recto (con su marca); H llega a B y O, al punto medio de AC,
      (0, 2).
   3. C sigue a (6, 4): el ángulo en B es obtuso; G(2, 4/3) sigue adentro, O(0, 9/2) queda arriba y H(6, −5), abajo.
      Ahí se trazan las tres alturas, una por una: las de A y C llegan a la prolongación de su lado, que se dibuja
      punteada antes de que llegue la altura, en ángulo recto; lo que sigue de cada altura hasta H, también punteado, y
      las tres se cruzan en H, afuera.
   Los letreros de G, O y H y la lectura se ven en cada parada; mientras C se mueve, se van.

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), el plano y la lectura lado a lado; en
   una angosta (el celular), uno abajo del otro; y en la tele, uno más ancho y con letra más grande, que vuelve al de
   la lectura al salir. Las rectas se recortan con cuentas a la ventana del plano (no con clipPath): nada se dibuja
   fuera del dibujo. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
const MIN = '−';
const num = v => (v < 0 ? MIN : '') + Math.abs(v);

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
const unidad = v => { const n = Math.hypot(v.x, v.y); return { x: v.x / n, y: v.y / n }; };
const resta = (P, Q) => ({ x: P.x - Q.x, y: P.y - Q.y });
const entre = (P, Q, s) => ({ x: P.x + (Q.x - P.x) * s, y: P.y + (Q.y - P.y) * s });
const polar = (P, d, grados) => ({ x: P.x + d * Math.cos(grados * Math.PI / 180), y: P.y + d * Math.sin(grados * Math.PI / 180) });

// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

// La recta por P con dirección d, recortada a la ventana del plano (Liang–Barsky): sus dos puntas, o null.
function recorta(P, d, V) {
  let t0 = -Infinity, t1 = Infinity;
  for (const [p, q] of [[-d.x, P.x - V.x0], [d.x, V.x1 - P.x], [-d.y, P.y - V.y0], [d.y, V.y1 - P.y]]) {
    if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
  }
  if (t0 > t1) return null;
  return [{ x: P.x + d.x * t0, y: P.y + d.y * t0 }, { x: P.x + d.x * t1, y: P.y + d.y * t1 }];
}

// Lo que comparten las dos escenas: el plano (la cuadrícula y, si se piden, los ejes con sus marcas en la orilla).
function plano(capa, Ac, V, X, Y, conEjes) {
  const g = make('g', {}, capa);
  let d = '';
  for (let x = Math.ceil(V.x0); x <= V.x1; x++) if (x > V.x0) d += `M${r2(X(x))} ${r2(Y(V.y0))}V${r2(Y(V.y1))}`;
  for (let y = Math.ceil(V.y0); y <= V.y1; y++) if (y > V.y0) d += `M${r2(X(V.x0))} ${r2(Y(y))}H${r2(X(V.x1))}`;
  make('path', { class: 'rn-rejilla', d }, g);
  make('rect', { class: 'rn-marco', x: X(V.x0), y: Y(V.y1), width: X(V.x1) - X(V.x0), height: Y(V.y0) - Y(V.y1) }, g);
  if (conEjes) {
    make('path', { class: 'rn-eje', d: `M${r2(X(V.x0))} ${r2(Y(0))}H${r2(X(V.x1))}M${r2(X(0))} ${r2(Y(V.y0))}V${r2(Y(V.y1))}` }, g);
    const f = Ac.f * 0.85;
    for (let x = -4; x <= 6; x += 2) texto(g, { x: X(x), y: Y(V.y0) + f + 3, class: 'rn-marca', 'font-size': f, 'text-anchor': 'middle' }, num(x));
    for (let y = -4; y <= 6; y += 2) texto(g, { x: X(V.x0) - 5, y: Y(y) + f * 0.34, class: 'rn-marca', 'font-size': f, 'text-anchor': 'end' }, num(y));
  }
  return g;
}
// La marca del ángulo recto en F, entre las direcciones u y v (unitarias, en unidades del plano), de lado a.
function marcaRecta(F, u, v, a, X, Y) {
  const p1 = { x: F.x + u.x * a, y: F.y + u.y * a }, p3 = { x: F.x + v.x * a, y: F.y + v.y * a };
  const p2 = { x: p1.x + v.x * a, y: p1.y + v.y * a };
  return `M${r2(X(p1.x))} ${r2(Y(p1.y))}L${r2(X(p2.x))} ${r2(Y(p2.y))}L${r2(X(p3.x))} ${r2(Y(p3.y))}`;
}
const segmento = (P, Q, X, Y) => `M${r2(X(P.x))} ${r2(Y(P.y))}L${r2(X(Q.x))} ${r2(Y(Q.y))}`;
// Un letrero centrado en (x, y), en unidades del plano.
function letrero(parent, P, f, X, Y, clase, contenido) {
  return texto(parent, { x: X(P.x), y: Y(P.y) + f * 0.35, class: clase, 'font-size': f, 'text-anchor': 'middle', opacity: 0 }, contenido);
}

/* ================= Las tres que se cruzan ================= */
const C_VENTANA = { x0: -5, x1: 8, y0: -5, y1: 8 };
const C_V = [{ x: -3, y: -2 }, { x: 1, y: 6 }, { x: 6, y: 1 }];
const LETRAS = ['A', 'B', 'C'];
const C_G = { x: 4 / 3, y: 5 / 3 }, C_O = { x: 1, y: 1 }, C_RADIO = 5, C_H = { x: 2, y: 3 };
// Lo de cada vértice k: el lado de enfrente (de a a b), su punto medio y el pie de su altura.
const C_LADOS = [0, 1, 2].map(k => {
  const a = C_V[(k + 1) % 3], b = C_V[(k + 2) % 3], u = resta(b, a);
  const t = ((C_V[k].x - a.x) * u.x + (C_V[k].y - a.y) * u.y) / (u.x * u.x + u.y * u.y);
  return { a, b, u, M: entre(a, b, 0.5), pie: entre(a, b, t) };
});
// Dónde van los letreros (su centro, en unidades): cada uno en el hueco más ancho entre las rectas que pasan por su
// punto (A hacia afuera del círculo, B arriba, C a la derecha; G, O y H, entre sus tres rectas).
const C_ETIQ = { A: polar(C_V[0], 0.62, 220), B: polar(C_V[1], 0.62, 90), C: polar(C_V[2], 0.62, 0),
  G: polar(C_G, 0.7, 313), O: polar(C_O, 0.7, 189), H: polar(C_H, 0.7, 9) };
const C_ACOMODOS = {
  ancha: { W: 640, H: 348, x0: 34, y0: 12, K: 24, f: 13, fp: 15, panel: { x: 372, filas: [44, 92, 118, 144, 190, 216] } },
  estrecha: { W: 360, H: 522, x0: 30, y0: 10, K: 24, f: 13, fp: 15, panel: { x: 30, filas: [368, 406, 430, 454, 490, 514] } },
  tele: { W: 860, H: 348, x0: 40, y0: 12, K: 24, f: 16, fp: 27, panel: { x: 396, filas: [52, 116, 158, 200, 266, 308] } }
};
const C_TEXTOS = {
  datos: `A(${MIN}3, ${MIN}2), B(1, 6), C(6, 1)`,
  medianas: ['Las medianas', 'van de cada vértice al punto', 'medio del lado de enfrente.', 'Se cruzan en G(4/3, 5/3).'],
  mediatrices: ['Las mediatrices', 'son perpendiculares a cada', 'lado, por su punto medio.', 'Se cruzan en O(1, 1).', 'OA = OB = OC = 5'],
  alturas: ['Las alturas', 'salen de cada vértice y son', 'perpendiculares al lado.', 'Se cruzan en H(2, 3).'],
  centros: ['Los tres centros', 'G(4/3, 5/3), el baricentro', 'O(1, 1), el circuncentro', 'H(2, 3), el ortocentro']
};

function lineaCruces() {
  const L = {};
  L.medianas = [1.2, 4.2, 7.2].map(t0 => ({ medio: t0, traza: { inicio: t0 + 0.6, dura: 1.6 } }));
  L.G = 10.2;
  L.textoG = 10.6;
  L.salenMedianas = 15.0;
  L.mediatrices = [16.0, 19.0, 22.0].map(t0 => ({ marca: t0, traza: { inicio: t0 + 0.5, dura: 1.8 } }));
  L.O = 25.0;
  L.textoO = 25.4;
  L.circulo = { inicio: 25.8, dura: 2.8 };
  L.radio = 28.8;
  L.salenMediatrices = 33.0;
  L.alturas = [34.0, 37.0, 40.0].map(t0 => ({ traza: { inicio: t0, dura: 1.6 }, marca: t0 + 1.6 }));
  L.H = 43.2;
  L.textoH = 43.6;
  L.final = 48.0;
  L.fin = 51.5;
  return L;
}
const LC = lineaCruces();

function escenaCruces(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="cruces"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.x0 + Ac.K * (x - C_VENTANA.x0);
  const Y = y => Ac.y0 + Ac.K * (C_VENTANA.y1 - y);
  // La mediatriz de cada lado: por su punto medio, perpendicular, de orilla a orilla de la ventana.
  const MEDIATRICES = C_LADOS.map(l => recorta(l.M, { x: -l.u.y, y: l.u.x }, C_VENTANA));
  function acomodoQueToca() { return acomodoPara(svg); }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = C_ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const f = Ac.f;
    plano(capa, Ac, C_VENTANA, X, Y, true);
    // la circunferencia, debajo de todo lo demás
    el.circulo = make('path', { class: 'rn-circulo', opacity: 0 }, capa);
    // las tres familias de rectas
    el.medianas = C_LADOS.map(() => make('path', { class: 'rn-recta', opacity: 0 }, capa));
    el.mediatrices = C_LADOS.map(() => make('path', { class: 'rn-recta', opacity: 0 }, capa));
    el.alturas = C_LADOS.map(() => make('path', { class: 'rn-recta', opacity: 0 }, capa));
    // el triángulo, desde el primer cuadro
    el.triangulo = make('path', { class: 'rn-lado', d: `${segmento(C_V[0], C_V[1], X, Y)}L${r2(X(C_V[2].x))} ${r2(Y(C_V[2].y))}Z` }, capa);
    // las marcas de ángulo recto: en cada punto medio (mediatriz) y en cada pie (altura), hacia adentro
    const a = 0.34;
    el.marcasMediatriz = C_LADOS.map((l, k) => {
      const u = unidad(l.u), n = unidad({ x: -l.u.y, y: l.u.x });
      const v = (C_V[k].x - l.M.x) * n.x + (C_V[k].y - l.M.y) * n.y > 0 ? n : { x: -n.x, y: -n.y };
      return make('path', { class: 'rn-angulo', d: marcaRecta(l.M, u, v, a, X, Y), opacity: 0 }, capa);
    });
    el.marcasAltura = C_LADOS.map((l, k) => {
      const u = unidad(resta(l.b, l.pie)), v = unidad(resta(C_V[k], l.pie));
      return make('path', { class: 'rn-angulo', d: marcaRecta(l.pie, u, v, a, X, Y), opacity: 0 }, capa);
    });
    // los puntos medios
    el.medios = C_LADOS.map(l => make('circle', { class: 'rn-medio', cx: X(l.M.x), cy: Y(l.M.y), r: 0.27 * f, opacity: 0 }, capa));
    // los vértices y sus letreros
    C_V.forEach(v => make('circle', { class: 'rn-vertice', cx: X(v.x), cy: Y(v.y), r: 0.32 * f }, capa));
    el.letrasV = LETRAS.map(L => { const n = letrero(capa, C_ETIQ[L], f, X, Y, 'rn-letrero rn-fondo', L); set(n, { opacity: 1 }); return n; });
    // los centros
    el.centros = {};
    for (const [L, P] of [['G', C_G], ['O', C_O], ['H', C_H]]) {
      el.centros[L] = {
        punto: make('circle', { class: 'rn-centro', cx: X(P.x), cy: Y(P.y), r: 0.36 * f, opacity: 0 }, capa),
        letra: letrero(capa, C_ETIQ[L], f, X, Y, 'rn-letrero rn-letrero--acento rn-fondo', L)
      };
    }
    // la lectura: los vértices arriba y, abajo, la familia de cada momento
    const fp = Ac.fp, px = Ac.panel.x, fl = Ac.panel.filas;
    texto(capa, { x: px, y: fl[0], class: 'rn-fila', 'font-size': fp }, C_TEXTOS.datos);
    el.lecturas = {};
    for (const fam of ['medianas', 'mediatrices', 'alturas', 'centros']) {
      const g = make('g', { opacity: 0 }, capa);
      // el nombre de la familia y lo que hace; aparte, más abajo y en el color del nivel, dónde se cruzan (y el radio).
      // Los tres centros del final van en renglones seguidos.
      const filas = C_TEXTOS[fam].map((s, i) => {
        const y = fam === 'centros' && i === 3 ? fl[3] + (fl[3] - fl[2]) : fl[i + 1];
        const aparte = fam !== 'centros' && i >= 3;
        const clase = i === 0 ? 'rn-fila rn-fila--titulo' : aparte ? 'rn-fila rn-fila--acento' : 'rn-fila';
        return texto(aparte ? capa : g, { x: px, y, class: clase, 'font-size': fp, opacity: aparte ? 0 : 1 }, s);
      });
      el.lecturas[fam] = { g, filas };
    }
  }

  function dibuja(tiempo) {
    const f = Ac.f;
    // 1. las medianas
    const fueraMedianas = 1 - aparece(tiempo, LC.salenMedianas, 0.8);
    LC.medianas.forEach((m, k) => {
      const s = suave((tiempo - m.traza.inicio) / m.traza.dura), V = C_V[k], fin = entre(V, C_LADOS[k].M, s);
      set(el.medianas[k], { d: segmento(V, fin, X, Y), opacity: (s > 0 ? 1 : 0) * fueraMedianas });
    });
    // los puntos medios: con su mediana, y siguen con las mediatrices
    const fueraMediatrices = 1 - aparece(tiempo, LC.salenMediatrices, 0.8);
    C_LADOS.forEach((l, k) => {
      const op = Math.max(aparece(tiempo, LC.medianas[k].medio, 0.5) * fueraMedianas, aparece(tiempo, LC.mediatrices[k].marca, 0.5));
      set(el.medios[k], { opacity: Math.min(op, fueraMediatrices) });
    });
    const pG = aparece(tiempo, LC.G, 0.6) * fueraMedianas;
    // 2. las mediatrices, desde su punto medio hacia las dos orillas
    LC.mediatrices.forEach((m, k) => {
      const s = suave((tiempo - m.traza.inicio) / m.traza.dura), M = C_LADOS[k].M, [P0, P1] = MEDIATRICES[k];
      set(el.mediatrices[k], { d: segmento(entre(M, P0, s), entre(M, P1, s), X, Y), opacity: (s > 0 ? 1 : 0) * fueraMediatrices });
      set(el.marcasMediatriz[k], { opacity: aparece(tiempo, m.marca, 0.5) * fueraMediatrices });
    });
    const pO = aparece(tiempo, LC.O, 0.6) * fueraMediatrices;
    // la circunferencia: de A, contra las manecillas, por B y C
    const sC = suave((tiempo - LC.circulo.inicio) / LC.circulo.dura);
    const a0 = Math.atan2(C_V[0].y - C_O.y, C_V[0].x - C_O.x), pasos = Math.max(1, Math.ceil(96 * sC));
    let dc = '';
    for (let i = 0; i <= pasos; i++) {
      const a = a0 - 2 * Math.PI * sC * (i / pasos);
      dc += `${i ? 'L' : 'M'}${r2(X(C_O.x + C_RADIO * Math.cos(a)))} ${r2(Y(C_O.y + C_RADIO * Math.sin(a)))}`;
    }
    set(el.circulo, { d: dc, opacity: (sC > 0 ? 1 : 0) * fueraMediatrices });
    // 3. las alturas: del vértice a su pie
    const fueraAlturas = 1 - aparece(tiempo, LC.final, 0.8);
    LC.alturas.forEach((m, k) => {
      const s = suave((tiempo - m.traza.inicio) / m.traza.dura), V = C_V[k];
      set(el.alturas[k], { d: segmento(V, entre(V, C_LADOS[k].pie, s), X, Y), opacity: (s > 0 ? 1 : 0) * fueraAlturas });
      set(el.marcasAltura[k], { opacity: aparece(tiempo, m.marca, 0.5) * fueraAlturas });
    });
    const pH = aparece(tiempo, LC.H, 0.6);
    // 4. al final, los tres centros
    const pFinal = aparece(tiempo, LC.final + 0.8, 0.6);
    const ops = { G: Math.max(pG, pFinal), O: Math.max(pO, pFinal), H: pH };
    for (const L of ['G', 'O', 'H']) { set(el.centros[L].punto, { opacity: ops[L] }); set(el.centros[L].letra, { opacity: ops[L] }); }
    // la lectura
    const lec = el.lecturas;
    set(lec.medianas.g, { opacity: ventana(tiempo, 0.8, LC.salenMedianas, 0.6) });
    set(lec.medianas.filas[3], { opacity: ventana(tiempo, LC.textoG, LC.salenMedianas, 0.6) });
    set(lec.mediatrices.g, { opacity: ventana(tiempo, LC.mediatrices[0].marca, LC.salenMediatrices, 0.6) });
    set(lec.mediatrices.filas[3], { opacity: ventana(tiempo, LC.textoO, LC.salenMediatrices, 0.6) });
    set(lec.mediatrices.filas[4], { opacity: ventana(tiempo, LC.radio, LC.salenMediatrices, 0.6) });
    set(lec.alturas.g, { opacity: ventana(tiempo, LC.alturas[0].traza.inicio, LC.final, 0.6) });
    set(lec.alturas.filas[3], { opacity: ventana(tiempo, LC.textoH, LC.final, 0.6) });
    set(lec.centros.g, { opacity: aparece(tiempo, LC.final + 0.9, 0.6) });
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, K: Ac.K, x0: Ac.x0, y0: Ac.y0, f,
      medianas: el.medianas.map(op), mediatrices: el.mediatrices.map(op), alturas: el.alturas.map(op), circulo: op(el.circulo),
      centros: { G: ops.G, O: ops.O, H: ops.H },
      lecturas: Object.fromEntries(Object.entries(lec).map(([k, v]) => [k, op(v.g)]))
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

  svg.__rn = {
    L: LC, ACOMODOS: C_ACOMODOS, VENTANA: C_VENTANA, V: C_V, LADOS: C_LADOS, G: C_G, O: C_O, RADIO: C_RADIO, H: C_H,
    MEDIATRICES, acomodo: () => nombreAcomodo, t: () => t, X, Y,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LC.fin) { t = Math.min(LC.fin, t + dt); dibuja(t); } },
    still() { t = LC.fin; dibuja(t); }
  };
}

/* ================= El triángulo que se deforma ================= */
const D_VENTANA = { x0: -5, x1: 7.5, y0: -6, y1: 5.5 };
const D_A = { x: -4, y: 0 }, D_B = { x: 4, y: 0 };
const D_PARADAS = [3, 4, 6];
// Todo sale de C(p, 4): los centros exactos y, de cada vértice, su altura (el pie en la recta del lado de enfrente).
function dTriangulo(p) {
  const C = { x: p, y: 4 }, V = [D_A, D_B, C];
  const alturas = [0, 1, 2].map(k => {
    const a = V[(k + 1) % 3], b = V[(k + 2) % 3], u = resta(b, a);
    const s = ((V[k].x - a.x) * u.x + (V[k].y - a.y) * u.y) / (u.x * u.x + u.y * u.y);
    return { a, b, s, pie: entre(a, b, s) };
  });
  return { V, C, alturas, G: { x: p / 3, y: 4 / 3 }, O: { x: 0, y: p * p / 8 }, H: { x: p, y: (16 - p * p) / 4 } };
}
// Dónde van los letreros de G, O y H en cada parada (su centro, en unidades).
const D_ETIQ = [
  { G: { x: 1, y: 1.9 }, O: { x: -0.55, y: 1.125 }, H: { x: 2.45, y: 1.75 } },
  { G: { x: 4 / 3, y: 1.9 }, O: { x: -0.35, y: 2.6 }, H: { x: 4.5, y: 0.45 } },
  { G: { x: 2, y: 1.9 }, O: { x: -0.55, y: 4.5 }, H: { x: 6.55, y: -5 } }
];
const D_TEXTOS = [
  ['C(3, 4)', 'Acutángulo:', 'G, O y H quedan adentro.'],
  ['C(4, 4)', 'Rectángulo en B:', 'H es B, y O es el punto', 'medio de la hipotenusa AC.'],
  ['C(6, 4)', 'Obtusángulo en B:', 'O y H quedan afuera;', 'G sigue adentro.']
];
const D_ACOMODOS = {
  ancha: { W: 640, H: 340, x0: 22, y0: 12, K: 27, f: 13, fp: 15, panel: { x: 384, filas: [104, 148, 174, 200] } },
  estrecha: { W: 360, H: 448, x0: 11, y0: 8, K: 27, f: 13, fp: 15, panel: { x: 24, filas: [348, 380, 404, 428] } },
  tele: { W: 860, H: 340, x0: 30, y0: 12, K: 27, f: 16, fp: 27, panel: { x: 410, filas: [92, 156, 200, 244] } }
};
function lineaDeforma() {
  const L = {};
  L.tramos = [{ de: 0, a: 1, inicio: 5.6, dura: 3.2 }, { de: 1, a: 2, inicio: 15.0, dura: 5.2 }];
  L.lecturas = [{ desde: -1, hasta: 5.0 }, { desde: 9.1, hasta: 14.4 }, { desde: 20.5, hasta: Infinity }];
  // C, A y B: primero, si el pie cae fuera del lado, la prolongación del lado (0.5 s); luego la altura (1 s) y, al
  // llegar, su ángulo recto y lo que sigue hasta H (0.5 s); una pausa entre una y otra.
  L.alturas = [21.2, 23.6, 26.0];
  L.fin = 30.0;
  return L;
}
const LD = lineaDeforma();
const D_ORDEN = [2, 0, 1];   // las alturas, en el orden en que se trazan: la de C, la de A y la de B

function escenaDeforma(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="deforma"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.x0 + Ac.K * (x - D_VENTANA.x0);
  const Y = y => Ac.y0 + Ac.K * (D_VENTANA.y1 - y);
  function acomodoQueToca() { return acomodoPara(svg); }
  // p en el instante t: de parada en parada, arrancando y frenando con suavidad
  function pEn(tiempo) {
    let p = D_PARADAS[0], tramo = -1;
    LD.tramos.forEach((tr, i) => {
      if (tiempo >= tr.inicio + tr.dura) p = D_PARADAS[tr.a];
      else if (tiempo >= tr.inicio) { p = D_PARADAS[tr.de] + (D_PARADAS[tr.a] - D_PARADAS[tr.de]) * suave((tiempo - tr.inicio) / tr.dura); tramo = i; }
    });
    return { p, tramo };
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = D_ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const f = Ac.f;
    plano(capa, Ac, D_VENTANA, X, Y, false);
    // las prolongaciones de los lados y las de las alturas (punteadas), las alturas y el triángulo
    el.prolongas = [0, 1, 2].map(() => make('path', { class: 'rn-prolonga', opacity: 0 }, capa));
    el.extensiones = [0, 1, 2].map(() => make('path', { class: 'rn-prolonga rn-prolonga--acento', opacity: 0 }, capa));
    el.alturas = [0, 1, 2].map(() => make('path', { class: 'rn-recta', opacity: 0 }, capa));
    el.marcas = [0, 1, 2].map(() => make('path', { class: 'rn-angulo', opacity: 0 }, capa));
    el.triangulo = make('path', { class: 'rn-lado' }, capa);
    el.recto = make('path', { class: 'rn-angulo', opacity: 0 }, capa);
    el.vertices = [0, 1, 2].map(() => make('circle', { class: 'rn-vertice', r: 0.32 * f }, capa));
    el.letraA = letrero(capa, { x: -4.6, y: 0 }, f, X, Y, 'rn-letrero rn-fondo', 'A');
    el.letraB = letrero(capa, polar(D_B, 0.66, 212), f, X, Y, 'rn-letrero rn-fondo', 'B');
    el.letraC = make('text', { class: 'rn-letrero rn-fondo', 'font-size': f, 'text-anchor': 'middle' }, capa);
    el.letraC.textContent = 'C';
    set(el.letraA, { opacity: 1 }); set(el.letraB, { opacity: 1 });
    el.centros = {};
    for (const L of ['G', 'O', 'H']) {
      el.centros[L] = {
        punto: make('circle', { class: 'rn-centro', r: 0.36 * f }, capa),
        letras: D_ETIQ.map(e => letrero(capa, e[L], f, X, Y, 'rn-letrero rn-letrero--acento rn-fondo', L))
      };
    }
    const fp = Ac.fp, px = Ac.panel.x, fl = Ac.panel.filas;
    el.lecturas = D_TEXTOS.map(filas => {
      const g = make('g', { opacity: 0 }, capa);
      filas.forEach((s, i) => texto(g, { x: px, y: fl[i], class: i === 1 ? 'rn-fila rn-fila--titulo' : 'rn-fila', 'font-size': fp }, s));
      return g;
    });
  }

  function dibuja(tiempo) {
    const f = Ac.f;
    const { p, tramo } = pEn(tiempo);
    const T = dTriangulo(p);
    set(el.triangulo, { d: `${segmento(T.V[0], T.V[1], X, Y)}L${r2(X(T.C.x))} ${r2(Y(T.C.y))}Z` });
    T.V.forEach((v, k) => set(el.vertices[k], { cx: X(v.x), cy: Y(v.y) }));
    set(el.letraC, { x: X(T.C.x), y: Y(T.C.y + 0.55) + f * 0.35 });
    for (const L of ['G', 'O', 'H']) set(el.centros[L].punto, { cx: X(T[L].x), cy: Y(T[L].y) });
    // en cada parada, los letreros de los centros y la lectura
    const lect = LD.lecturas.map(l => ventana(tiempo, l.desde, l.hasta, 0.5));
    D_ETIQ.forEach((_, i) => {
      for (const L of ['G', 'O', 'H']) set(el.centros[L].letras[i], { opacity: lect[i] });
      set(el.lecturas[i], { opacity: lect[i] });
    });
    // el ángulo recto en B, cuando C está arriba de B
    set(el.recto, { d: marcaRecta(D_B, { x: -1, y: 0 }, { x: 0, y: 1 }, 0.36, X, Y), opacity: lect[1] });
    // al final, las tres alturas: del vértice al pie; punteadas, la prolongación del lado y lo que sigue hasta H
    const parada = tramo < 0 ? D_PARADAS.indexOf(p) : -1;
    const alturas = [];
    D_ORDEN.forEach((k, j) => {
      const h = T.alturas[k], V = T.V[k], t0 = LD.alturas[j];
      // el lado se prolonga, antes de que llegue la altura, si el pie cae fuera de él
      const fuera = h.s < 0 ? h.a : h.s > 1 ? h.b : null;
      const s = parada === 2 ? suave((tiempo - t0 - 0.6) / 1.0) : 0;
      const op2 = parada === 2 ? aparece(tiempo, t0 + 1.6, 0.5) : 0;
      set(el.alturas[k], { d: segmento(V, entre(V, h.pie, s), X, Y), opacity: s > 0 ? 1 : 0 });
      set(el.prolongas[k], { d: fuera ? segmento(fuera, h.pie, X, Y) : 'M0 0', opacity: fuera && parada === 2 ? aparece(tiempo, t0, 0.5) : 0 });
      // la altura sigue hasta H si H no queda entre el vértice y el pie
      const d = resta(h.pie, V), tH = ((T.H.x - V.x) * d.x + (T.H.y - V.y) * d.y) / (d.x * d.x + d.y * d.y);
      const desde = tH > 1 ? h.pie : tH < 0 ? V : null;
      set(el.extensiones[k], { d: desde ? segmento(desde, T.H, X, Y) : 'M0 0', opacity: desde ? op2 : 0 });
      // la marca del ángulo recto en el pie: entre el lado (hacia el extremo más cercano) y la altura
      const hacia = h.s > 0.5 ? h.a : h.b, u = unidad(resta(fuera || hacia, h.pie)), v = unidad(resta(V, h.pie));
      set(el.marcas[k], { d: marcaRecta(h.pie, u, v, 0.34, X, Y), opacity: op2 });
      alturas.push({ k, s, pie: h.pie, ladoFuera: !!fuera, hastaH: !!desde, tH });
    });
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, K: Ac.K, x0: Ac.x0, y0: Ac.y0, f, p, tramo, parada,
      C: T.C, G: T.G, O: T.O, Hc: T.H, alturas, lecturas: el.lecturas.map(op), recto: op(el.recto),
      letreros: D_ETIQ.map((_, i) => op(el.centros.G.letras[i]))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LD.fin : 0;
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

  svg.__rn = {
    L: LD, ACOMODOS: D_ACOMODOS, VENTANA: D_VENTANA, A: D_A, B: D_B, PARADAS: D_PARADAS, ETIQ: D_ETIQ, triangulo: dTriangulo,
    acomodo: () => nombreAcomodo, t: () => t, X, Y,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LD.fin) { t = Math.min(LD.fin, t + dt); dibuja(t); } },
    still() { t = LD.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { cruces: escenaCruces, deforma: escenaDeforma };
const scenes = [...document.querySelectorAll('[data-escena-rn]')]
  .filter(svg => factories[svg.dataset.escenaRn])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaRn](svg) }));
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
