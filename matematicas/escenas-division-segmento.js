/* Escenas de «La división de un segmento»: dos, cada una en su propio <svg> (data-escena-ds). Mismo contrato que las
   de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__ds la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- El punto que se desliza (data-escena-ds="desliza") ----------------
   El plano de x = 0 a 15 y de y = 0 a 14, con la misma escala en los dos ejes, y el segmento de A(2, 1) a B(14, 13).
   1. Desde el primer cuadro se ven la cuadrícula y los ejes. Aparecen A y B, y el segmento se traza de A a B.
   2. P sale de A y recorre el segmento. El pedazo AP va en el color del nivel y el pedazo PB, en el del texto.
   3. Se detiene cuatro veces, con una pausa en cada una: en P(6, 5), con AP = 4√2 y PB = 8√2, r = 1/2; en P(8, 7),
      el punto medio, con AP = PB = 6√2, r = 1; en P(10, 9), con AP = 8√2 y PB = 4√2, r = 2; y en P(11, 10), con
      AP = 9√2 y PB = 3√2, r = 3. En cada parada, unas rayitas parten el segmento en pedazos iguales (1 y 2, 1 y 1,
      2 y 1, 3 y 1), y a un lado se leen el punto, los dos largos y su razón. Mientras P se mueve, la lectura se va.
   El segmento va en diagonal: cada cuadrito recorrido mide √2, así que los largos salen exactos.

   ---------------- En tres partes iguales (data-escena-ds="tercios") ----------------
   El plano de x = 0 a 12 y de y = 0 a 8, con la misma escala en los dos ejes, y el segmento de A(2, 7) a B(11, 1).
   1. Desde el primer cuadro se ven la cuadrícula, los ejes y sus marcas: 2, 5, 8 y 11 en x; 1, 3, 5 y 7 en y.
   2. Aparecen A y B, y el segmento se traza.
   3. Un escalón por pedazo: de A, 3 a la derecha y 2 abajo, y aparece P(5, 5); de P, otra vez, y aparece Q(8, 3);
      de Q, otra vez, y se llega a B. Cada escalón lleva su +3 y su −2.
   4. Al final, las marcas de los ejes se marcan: en x van de 3 en 3 y en y, de 2 en 2.
   A un lado se leen lo que avanza cada pedazo y las razones: P, con r = 1/2, y Q, con r = 2.

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), el plano y la lectura lado a lado; en
   una angosta (el celular), uno abajo del otro; y en la tele, uno más ancho y con letra más grande, que vuelve al de
   la lectura al salir. Las piezas de texto no se miden en la página: sus anchos salen de la letra del texto (IBM
   Plex Sans, con cifras tabulares), medida aparte con ds-mide-letra.mjs. Nada se dibuja fuera del dibujo. */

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

/* Los anchos de IBM Plex Sans regular, con cifras tabulares, en em (medidos con ds-mide-letra.mjs). */
const ANCHO = { A: 0.641, B: 0.653, P: 0.606, Q: 0.708, r: 0.367, x: 0.507, y: 0.499, '=': 0.6, '(': 0.335, ')': 0.335,
  ',': 0.272, ':': 0.292, ' ': 0.236, '−': 0.6, '+': 0.6, '/': 0.383, e: 0.55, n: 0.56 };
const mide = (s, f) => [...s].reduce((a, c) => a + (ANCHO[c] !== undefined ? ANCHO[c] : /\d/.test(c) ? 0.6 : 0.56), 0) * f;

// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

// Una fracción apilada: arriba y abajo centrados en cx, con la raya a la altura del «=». Devuelve su ancho.
function fraccion(parent, cx, y, f, arriba, abajo, clase) {
  const w = Math.max(mide(arriba, f), mide(abajo, f)) + 0.24 * f, yr = y - 0.3 * f;
  texto(parent, { x: cx, y: yr - 0.17 * f, class: clase, 'font-size': f, 'text-anchor': 'middle' }, arriba);
  make('path', { class: 'ds-raya' + (/acento/.test(clase) ? ' ds-raya--acento' : ''), d: `M${r2(cx - w / 2)} ${r2(yr)}H${r2(cx + w / 2)}`,
    'stroke-width': 0.07 * f }, parent);
  texto(parent, { x: cx, y: yr + 0.88 * f, class: clase, 'font-size': f, 'text-anchor': 'middle' }, abajo);
  return w;
}
// Una raíz con su techo, dibujada (no depende de que la letra traiga el signo), sobre una cifra. Devuelve dónde acaba.
function raiz(parent, x, y, f, dentro, clase) {
  const w = mide(dentro, f);
  const d = `M${r2(x)} ${r2(y - 0.36 * f)}L${r2(x + 0.1 * f)} ${r2(y - 0.42 * f)}L${r2(x + 0.27 * f)} ${r2(y + 0.02 * f)}` +
    `L${r2(x + 0.47 * f)} ${r2(y - 0.86 * f)}H${r2(x + 0.6 * f + w)}`;
  make('path', { class: 'ds-signo' + (/acento/.test(clase) ? ' ds-signo--acento' : ''), d, 'stroke-width': 0.075 * f }, parent);
  texto(parent, { x: x + 0.53 * f, y, class: clase, 'font-size': f }, dentro);
  return x + 0.6 * f + w;
}

/* ================= El punto que se desliza ================= */
const D_VENTANA = { x0: 0, x1: 15, y0: 0, y1: 14 };
const D_A = { x: 2, y: 1 }, D_B = { x: 14, y: 13 };
// Las paradas: la fracción del camino (AP/AB), el punto, la razón m/n y los largos en múltiplos de √2.
const D_PARADAS = [
  { t: 1 / 3, P: { x: 6, y: 5 }, m: 1, n: 2, AP: 4, PB: 8 },
  { t: 1 / 2, P: { x: 8, y: 7 }, m: 1, n: 1, AP: 6, PB: 6 },
  { t: 2 / 3, P: { x: 10, y: 9 }, m: 2, n: 1, AP: 8, PB: 4 },
  { t: 3 / 4, P: { x: 11, y: 10 }, m: 3, n: 1, AP: 9, PB: 3 }
];
const D_ACOMODOS = {
  ancha: { W: 640, H: 340, x0: 44, y0: 16, K: 21, f: 13, fp: 18, panel: { x: 420, filas: [92, 142, 186, 250] } },
  estrecha: { W: 360, H: 486, x0: 40, y0: 14, K: 20, f: 13, fp: 16, panel: { x: 44, filas: [346, 378, 410, 460] } },
  tele: { W: 860, H: 340, x0: 44, y0: 16, K: 21, f: 15, fp: 25, panel: { x: 470, filas: [86, 150, 206, 288] } }
};

function lineaDesliza() {
  const L = {};
  L.puntos = 0.3;
  L.segmento = { inicio: 1.2, dura: 1.8 };
  L.p = 3.4;
  // de A a cada parada: sale, frena, se queda; la lectura aparece al llegar y se va antes de arrancar
  L.tramos = [{ de: 0, a: 1, inicio: 4.0, dura: 2.4 }, { de: 1, a: 2, inicio: 11.8, dura: 1.8 },
    { de: 2, a: 3, inicio: 18.8, dura: 1.8 }, { de: 3, a: 4, inicio: 25.8, dura: 1.4 }];
  L.lecturas = L.tramos.map((tr, i) => ({
    desde: tr.inicio + tr.dura + 0.3,
    hasta: i + 1 < L.tramos.length ? L.tramos[i + 1].inicio - 0.5 : Infinity
  }));
  L.fin = 30.5;
  return L;
}
const LD = lineaDesliza();

function escenaDesliza(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="desliza"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.x0 + Ac.K * (x - D_VENTANA.x0);
  const Y = y => Ac.y0 + Ac.K * (D_VENTANA.y1 - y);
  const en = s => ({ x: D_A.x + (D_B.x - D_A.x) * s, y: D_A.y + (D_B.y - D_A.y) * s });   // el punto a s del camino
  function acomodoQueToca() { return acomodoPara(svg); }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = D_ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const f = Ac.f, V = D_VENTANA;
    // el plano, desde el primer cuadro
    const plano = make('g', {}, capa);
    let d = '';
    for (let x = V.x0 + 1; x < V.x1; x++) d += `M${r2(X(x))} ${r2(Y(V.y0))}V${r2(Y(V.y1))}`;
    for (let y = V.y0 + 1; y < V.y1; y++) d += `M${r2(X(V.x0))} ${r2(Y(y))}H${r2(X(V.x1))}`;
    make('path', { class: 'ds-rejilla', d }, plano);
    make('path', { class: 'ds-eje', d: `M${r2(X(V.x0))} ${r2(Y(V.y1))}V${r2(Y(V.y0))}H${r2(X(V.x1))}` }, plano);
    for (let x = 2; x <= 14; x += 2) texto(plano, { x: X(x), y: Y(0) + f + 3, class: 'ds-marca', 'font-size': f * 0.9, 'text-anchor': 'middle' }, String(x));
    for (let y = 2; y <= 14; y += 2) texto(plano, { x: X(0) - 7, y: Y(y) + f * 0.33, class: 'ds-marca', 'font-size': f * 0.9, 'text-anchor': 'end' }, String(y));
    texto(plano, { x: X(0) - 7, y: Y(0) + f + 3, class: 'ds-marca', 'font-size': f * 0.9, 'text-anchor': 'end' }, '0');
    // el segmento, sus dos pedazos y las rayitas de cada parada
    el.segmento = make('path', { class: 'ds-segmento', opacity: 0 }, capa);
    el.pb = make('path', { class: 'ds-pedazo', opacity: 0 }, capa);
    el.ap = make('path', { class: 'ds-pedazo ds-pedazo--acento', opacity: 0 }, capa);
    el.rayitas = D_PARADAS.map(pa => {
      const g = make('g', { opacity: 0 }, capa), k = pa.m + pa.n;
      let dd = '';
      for (let j = 1; j < k; j++) {
        if (j === pa.m) continue;
        const q = en(j / k), cx = X(q.x), cy = Y(q.y), h = 0.55 * f;   // perpendicular a la diagonal: (1, 1)/√2 en pantalla
        dd += `M${r2(cx - h * 0.7071)} ${r2(cy - h * 0.7071)}L${r2(cx + h * 0.7071)} ${r2(cy + h * 0.7071)}`;
      }
      make('path', { class: 'ds-rayita', d: dd || 'M0 0' }, g);
      return g;
    });
    // los puntos y sus letreros: A abajo a la derecha (lejos del camino de P) y B arriba a la izquierda; P, abajo a la
    // derecha
    el.a = make('circle', { class: 'ds-extremo', cx: X(D_A.x), cy: Y(D_A.y), r: 0.36 * f, opacity: 0 }, capa);
    el.b = make('circle', { class: 'ds-extremo', cx: X(D_B.x), cy: Y(D_B.y), r: 0.36 * f, opacity: 0 }, capa);
    el.la = texto(capa, { x: X(D_A.x) + 0.9 * f, y: Y(D_A.y) + 0.9 * f, class: 'ds-letrero ds-fondo', 'font-size': f, opacity: 0 }, 'A(2, 1)');
    el.lb = texto(capa, { x: X(D_B.x) - 0.7 * f, y: Y(D_B.y) - 0.5 * f, class: 'ds-letrero ds-fondo', 'font-size': f, 'text-anchor': 'end', opacity: 0 }, 'B(14, 13)');
    el.p = make('circle', { class: 'ds-punto', r: 0.42 * f, opacity: 0 }, capa);
    el.lp = texto(capa, { class: 'ds-letrero ds-letrero--acento ds-fondo', 'font-size': f, opacity: 0 }, 'P');
    // los nombres de los pedazos, del otro lado del segmento (arriba a la izquierda)
    el.nap = texto(capa, { class: 'ds-pieza ds-pieza--acento ds-fondo', 'font-size': f * 0.95, 'text-anchor': 'middle', opacity: 0 }, 'AP');
    el.npb = texto(capa, { class: 'ds-pieza ds-fondo', 'font-size': f * 0.95, 'text-anchor': 'middle', opacity: 0 }, 'PB');
    // la lectura de cada parada
    const fp = Ac.fp, px = Ac.panel.x, fl = Ac.panel.filas;
    el.lecturas = D_PARADAS.map(pa => {
      const g = make('g', { opacity: 0 }, capa);
      texto(g, { x: px, y: fl[0], class: 'ds-fila ds-fila--acento', 'font-size': fp }, `P(${pa.P.x}, ${pa.P.y})`);
      const sAP = `AP = ${pa.AP}`, sPB = `PB = ${pa.PB}`;
      texto(g, { x: px, y: fl[1], class: 'ds-fila ds-fila--acento', 'font-size': fp }, sAP);
      raiz(g, px + mide(sAP, fp) + 0.08 * fp, fl[1], fp, '2', 'ds-fila ds-fila--acento');
      texto(g, { x: px, y: fl[2], class: 'ds-fila', 'font-size': fp }, sPB);
      raiz(g, px + mide(sPB, fp) + 0.08 * fp, fl[2], fp, '2', 'ds-fila');
      // r = AP/PB = m/n
      texto(g, { x: px, y: fl[3], class: 'ds-fila', 'font-size': fp }, 'r =');
      let x = px + mide('r = ', fp) + ANCHO[' '] * fp;
      const w1 = Math.max(mide('AP', fp), mide('PB', fp)) + 0.24 * fp;
      fraccion(g, x + w1 / 2, fl[3], fp, 'AP', 'PB', 'ds-fila');
      x += w1 + ANCHO[' '] * fp;
      texto(g, { x, y: fl[3], class: 'ds-fila', 'font-size': fp }, '=');
      x += (ANCHO['='] + ANCHO[' ']) * fp;
      if (pa.n === 1) texto(g, { x, y: fl[3], class: 'ds-fila ds-fila--acento', 'font-size': fp }, String(pa.m));
      else {
        const w2 = mide(String(pa.n), fp) + 0.24 * fp;
        fraccion(g, x + w2 / 2, fl[3], fp, String(pa.m), String(pa.n), 'ds-fila ds-fila--acento');
      }
      return g;
    });
  }

  function dibuja(tiempo) {
    const f = Ac.f;
    const pPuntos = aparece(tiempo, LD.puntos, 0.6);
    set(el.a, { opacity: pPuntos }); set(el.b, { opacity: pPuntos });
    set(el.la, { opacity: pPuntos }); set(el.lb, { opacity: pPuntos });
    // el segmento se traza de A a B
    const pSeg = suave((tiempo - LD.segmento.inicio) / LD.segmento.dura), fin = en(pSeg);
    set(el.segmento, { d: `M${r2(X(D_A.x))} ${r2(Y(D_A.y))}L${r2(X(fin.x))} ${r2(Y(fin.y))}`, opacity: pSeg > 0 ? 1 : 0 });
    // P: dónde va (s, la fracción del camino) y en qué parada está
    const { x: s, tramo } = recorrido(LD.tramos, [0].concat(D_PARADAS.map(pa => pa.t)), tiempo);
    const P = en(s), pP = aparece(tiempo, LD.p, 0.5);
    let parada = -1;
    if (tramo < 0 && tiempo >= LD.tramos[0].inicio) parada = D_PARADAS.findIndex(pa => Math.abs(pa.t - s) < 1e-9);
    set(el.p, { cx: X(P.x), cy: Y(P.y), opacity: pP });
    set(el.ap, { d: `M${r2(X(D_A.x))} ${r2(Y(D_A.y))}L${r2(X(P.x))} ${r2(Y(P.y))}`, opacity: pP * (s > 0.002 ? 1 : 0) });
    set(el.pb, { d: `M${r2(X(P.x))} ${r2(Y(P.y))}L${r2(X(D_B.x))} ${r2(Y(D_B.y))}`, opacity: pP });
    // los letreros: P abajo a la derecha; AP y PB arriba a la izquierda, a los dos lados de P, a un octavo del camino
    // (o a media pieza, si la pieza es más corta): en cada parada caen a media parte, nunca en una rayita
    const o = 0.62 * f;
    set(el.lp, { x: X(P.x) + o * 1.05, y: Y(P.y) + o * 1.05 + 0.35 * f, opacity: pP * clamp((s - 0.06) / 0.06) });
    const mAP = en(s - Math.min(s / 2, 0.125)), mPB = en(s + Math.min((1 - s) / 2, 0.125)), oo = 0.95 * f;
    set(el.nap, { x: X(mAP.x) - oo * 0.7071, y: Y(mAP.y) - oo * 0.7071 + 0.33 * f, opacity: pP * clamp((s - 0.12) / 0.06) });
    set(el.npb, { x: X(mPB.x) - oo * 0.7071, y: Y(mPB.y) - oo * 0.7071 + 0.33 * f, opacity: pP });
    // en cada parada, las rayitas de los pedazos iguales y la lectura
    D_PARADAS.forEach((pa, i) => {
      const op = ventana(tiempo, LD.lecturas[i].desde, LD.lecturas[i].hasta, 0.45);
      set(el.rayitas[i], { opacity: op });
      set(el.lecturas[i], { opacity: op });
    });
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, s, tramo, parada, P,
      pantalla: { A: [X(D_A.x), Y(D_A.y)], B: [X(D_B.x), Y(D_B.y)], P: [X(P.x), Y(P.y)] },
      ap: op(el.ap), pb: op(el.pb), punto: op(el.p),
      lecturas: el.lecturas.map(g => op(g)), rayitas: el.rayitas.map(g => op(g)),
      textos: el.lecturas.map(g => [...g.querySelectorAll('text')].map(n => n.textContent))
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

  svg.__ds = {
    L: LD, ACOMODOS: D_ACOMODOS, VENTANA: D_VENTANA, A: D_A, B: D_B, PARADAS: D_PARADAS,
    acomodo: () => nombreAcomodo, t: () => t, X, Y, en,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LD.fin) { t = Math.min(LD.fin, t + dt); dibuja(t); } },
    still() { t = LD.fin; dibuja(t); }
  };
}

/* ================= En tres partes iguales ================= */
const T_VENTANA = { x0: 0, x1: 12, y0: 0, y1: 8 };
const T_A = { x: 2, y: 7 }, T_B = { x: 11, y: 1 };
const T_PASO = { x: 3, y: -2 };   // lo que avanza cada pedazo: un tercio de (9, −6)
const T_PUNTOS = [{ letra: 'P', x: 5, y: 5, m: 1, n: 2 }, { letra: 'Q', x: 8, y: 3, m: 2, n: 1 }];
const T_ACOMODOS = {
  ancha: { W: 640, H: 300, x0: 40, y0: 14, K: 31, f: 13, fp: 17, panel: { x: 452, filas: [74, 102, 168, 220] } },
  estrecha: { W: 360, H: 400, x0: 34, y0: 12, K: 26, f: 13, fp: 15, panel: { x: 34, filas: [272, 298, 346, 384] } },
  tele: { W: 860, H: 300, x0: 40, y0: 14, K: 31, f: 15, fp: 24, panel: { x: 500, filas: [70, 108, 186, 256] } }
};
function lineaTercios() {
  const L = {};
  L.puntos = 0.3;
  L.segmento = { inicio: 1.2, dura: 1.6 };
  // cada escalón: el tramo de lado, su +3, el de bajada, su −2 y, al final, el punto
  L.escalones = [3.4, 8.4, 13.4].map(t0 => ({ lado: { inicio: t0, dura: 0.9 }, mas: t0 + 0.9, baja: { inicio: t0 + 1.5, dura: 0.7 },
    menos: t0 + 2.2, punto: t0 + 2.9 }));
  L.avanza = 6.0;         // la lectura de lo que avanza cada pedazo, al terminar el primer escalón
  L.razones = [6.6, 11.6];
  L.marcas = 17.2;        // las marcas de los ejes, de 3 en 3 y de 2 en 2
  L.fin = 21;
  return L;
}
const LT = lineaTercios();

function escenaTercios(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="tercios"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.x0 + Ac.K * (x - T_VENTANA.x0);
  const Y = y => Ac.y0 + Ac.K * (T_VENTANA.y1 - y);
  function acomodoQueToca() { return acomodoPara(svg); }
  // las esquinas del escalón i: de dónde sale, a dónde llega de lado y a dónde baja
  const esquina = i => ({ x: T_A.x + T_PASO.x * i, y: T_A.y + T_PASO.y * i });

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = T_ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const f = Ac.f, V = T_VENTANA;
    const plano = make('g', {}, capa);
    let d = '';
    for (let x = V.x0 + 1; x < V.x1; x++) d += `M${r2(X(x))} ${r2(Y(V.y0))}V${r2(Y(V.y1))}`;
    for (let y = V.y0 + 1; y < V.y1; y++) d += `M${r2(X(V.x0))} ${r2(Y(y))}H${r2(X(V.x1))}`;
    make('path', { class: 'ds-rejilla', d }, plano);
    make('path', { class: 'ds-eje', d: `M${r2(X(V.x0))} ${r2(Y(V.y1))}V${r2(Y(V.y0))}H${r2(X(V.x1))}` }, plano);
    // las marcas: las de los cuatro puntos, que se marcan al final
    el.marcasX = [2, 5, 8, 11].map(x => texto(plano, { x: X(x), y: Y(0) + f + 3, class: 'ds-marca', 'font-size': f * 0.9, 'text-anchor': 'middle' }, String(x)));
    el.marcasY = [1, 3, 5, 7].map(y => texto(plano, { x: X(0) - 7, y: Y(y) + f * 0.33, class: 'ds-marca', 'font-size': f * 0.9, 'text-anchor': 'end' }, String(y)));
    let dm = '';
    for (const x of [2, 5, 8, 11]) dm += `M${r2(X(x))} ${r2(Y(0) - 0.4 * f)}V${r2(Y(0) + 0.4 * f)}`;
    for (const y of [1, 3, 5, 7]) dm += `M${r2(X(0) - 0.4 * f)} ${r2(Y(y))}H${r2(X(0) + 0.4 * f)}`;
    el.tics = make('path', { class: 'ds-tic', d: dm, opacity: 0 }, capa);
    el.segmento = make('path', { class: 'ds-segmento', opacity: 0 }, capa);
    // los escalones y sus letreros: el +3 arriba del tramo de lado y el −2 a la derecha del de bajada
    el.escalones = [0, 1, 2].map(i => {
      const a = esquina(i), b = esquina(i + 1);
      const E = {};
      E.lado = make('path', { class: 'ds-escalon', opacity: 0 }, capa);
      E.baja = make('path', { class: 'ds-escalon', opacity: 0 }, capa);
      E.mas = texto(capa, { x: X((a.x + b.x) / 2), y: Y(a.y) - 0.45 * f, class: 'ds-paso ds-fondo', 'font-size': f, 'text-anchor': 'middle', opacity: 0 }, '+3');
      E.menos = texto(capa, { x: X(b.x) + 0.45 * f, y: Y((a.y + b.y) / 2) + 0.35 * f, class: 'ds-paso ds-fondo', 'font-size': f, opacity: 0 }, MIN + '2');
      E.a = a; E.b = b;
      return E;
    });
    // los puntos: A y B, y los dos de los tercios
    el.a = make('circle', { class: 'ds-extremo', cx: X(T_A.x), cy: Y(T_A.y), r: 0.36 * f, opacity: 0 }, capa);
    el.b = make('circle', { class: 'ds-extremo', cx: X(T_B.x), cy: Y(T_B.y), r: 0.36 * f, opacity: 0 }, capa);
    // A, arriba de su punto (a la izquierda chocaría, en el celular, con la marca del 7 del eje y)
    el.la = texto(capa, { x: X(T_A.x), y: Y(T_A.y) - 0.85 * f, class: 'ds-letrero ds-fondo', 'font-size': f, 'text-anchor': 'middle', opacity: 0 }, 'A(2, 7)');
    el.lb = texto(capa, { x: X(T_B.x) - 0.6 * f, y: Y(T_B.y) + 1.25 * f, class: 'ds-letrero ds-fondo', 'font-size': f, 'text-anchor': 'end', opacity: 0 }, 'B(11, 1)');
    el.puntos = T_PUNTOS.map(p => ({
      c: make('circle', { class: 'ds-punto', cx: X(p.x), cy: Y(p.y), r: 0.42 * f, opacity: 0 }, capa),
      l: texto(capa, { x: X(p.x) - 0.6 * f, y: Y(p.y) + 1.25 * f, class: 'ds-letrero ds-letrero--acento ds-fondo', 'font-size': f, 'text-anchor': 'end', opacity: 0 }, `${p.letra}(${p.x}, ${p.y})`)
    }));
    // la lectura: lo que avanza cada pedazo, y la razón de cada punto
    const fp = Ac.fp, px = Ac.panel.x, fl = Ac.panel.filas;
    el.avanza = make('g', { opacity: 0 }, capa);
    texto(el.avanza, { x: px, y: fl[0], class: 'ds-fila', 'font-size': fp }, 'Cada pedazo avanza');
    texto(el.avanza, { x: px, y: fl[1], class: 'ds-fila', 'font-size': fp }, `+3 en x y ${MIN}2 en y.`);
    el.razones = T_PUNTOS.map((p, i) => {
      const g = make('g', { opacity: 0 }, capa), y = fl[2 + i];
      const s = `${p.letra}(${p.x}, ${p.y}): r =`;
      texto(g, { x: px, y, class: 'ds-fila ds-fila--acento', 'font-size': fp }, s);
      const x = px + mide(s + ' ', fp);
      if (p.n === 1) texto(g, { x, y, class: 'ds-fila ds-fila--acento', 'font-size': fp }, String(p.m));
      else {
        const w = mide(String(p.n), fp) + 0.24 * fp;
        fraccion(g, x + w / 2, y, fp, String(p.m), String(p.n), 'ds-fila ds-fila--acento');
      }
      return g;
    });
  }

  function dibuja(tiempo) {
    const pPuntos = aparece(tiempo, LT.puntos, 0.6);
    for (const n of [el.a, el.b, el.la, el.lb]) set(n, { opacity: pPuntos });
    const pSeg = suave((tiempo - LT.segmento.inicio) / LT.segmento.dura);
    const fx = T_A.x + (T_B.x - T_A.x) * pSeg, fy = T_A.y + (T_B.y - T_A.y) * pSeg;
    set(el.segmento, { d: `M${r2(X(T_A.x))} ${r2(Y(T_A.y))}L${r2(X(fx))} ${r2(Y(fy))}`, opacity: pSeg > 0 ? 1 : 0 });
    const escalones = el.escalones.map((E, i) => {
      const Li = LT.escalones[i];
      const pl = suave((tiempo - Li.lado.inicio) / Li.lado.dura), pb = suave((tiempo - Li.baja.inicio) / Li.baja.dura);
      const xl = E.a.x + (E.b.x - E.a.x) * pl, yb = E.a.y + (E.b.y - E.a.y) * pb;
      set(E.lado, { d: `M${r2(X(E.a.x))} ${r2(Y(E.a.y))}H${r2(X(xl))}`, opacity: pl > 0 ? 1 : 0 });
      set(E.baja, { d: `M${r2(X(E.b.x))} ${r2(Y(E.a.y))}V${r2(Y(yb))}`, opacity: pb > 0 ? 1 : 0 });
      set(E.mas, { opacity: aparece(tiempo, Li.mas, 0.45) });
      set(E.menos, { opacity: aparece(tiempo, Li.menos, 0.45) });
      return { lado: pl, baja: pb };
    });
    el.puntos.forEach((p, i) => {
      const op = aparece(tiempo, LT.escalones[i].punto, 0.5);
      set(p.c, { opacity: op }); set(p.l, { opacity: op });
    });
    set(el.avanza, { opacity: aparece(tiempo, LT.avanza, 0.6) });
    el.razones.forEach((g, i) => set(g, { opacity: aparece(tiempo, LT.razones[i], 0.6) }));
    const pm = aparece(tiempo, LT.marcas, 0.8);
    set(el.tics, { opacity: pm });
    for (const n of el.marcasX.concat(el.marcasY)) n.setAttribute('class', pm > 0.5 ? 'ds-marca ds-marca--acento' : 'ds-marca');
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, segmento: pSeg, escalones,
      puntos: el.puntos.map(p => ({ cx: +p.c.getAttribute('cx'), cy: +p.c.getAttribute('cy'), op: op(p.c), s: p.l.textContent })),
      avanza: op(el.avanza), razones: el.razones.map(g => op(g)), marcas: pm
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

  svg.__ds = {
    L: LT, ACOMODOS: T_ACOMODOS, VENTANA: T_VENTANA, A: T_A, B: T_B, PASO: T_PASO, PUNTOS: T_PUNTOS,
    acomodo: () => nombreAcomodo, t: () => t, X, Y,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LT.fin) { t = Math.min(LT.fin, t + dt); dibuja(t); } },
    still() { t = LT.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { desliza: escenaDesliza, tercios: escenaTercios };
const scenes = [...document.querySelectorAll('[data-escena-ds]')]
  .filter(svg => factories[svg.dataset.escenaDs])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaDs](svg) }));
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
