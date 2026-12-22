/* Escenas de «Las fracciones algebraicas»: dos, cada una en su propio <svg> (data-escena-fa). Mismo contrato que las
   de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__fa la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- Se cancelan factores (data-escena-fa="factores") ----------------
   La fracción (x² + 2x − 3)/(x² − 1).
   1. Aparece como se escribe.
   2. Se factoriza pieza por pieza: arriba, (x + 3)(x − 1); abajo, (x + 1)(x − 1). La raya se alarga a lo que miden.
   3. Los dos x − 1 se marcan: están arriba y abajo, multiplicando a todo. Se van.
   4. Lo que queda se junta en el centro y pierde sus paréntesis: (x + 3)/(x + 1). La raya se acorta. Se anota lo que
      no se vale: x ≠ −1 y x ≠ 1 (el 1, por el factor que se fue).
   5. La trampa: se tachan las x de x + 3 y de x + 1, y «daría 3». Con x = 2, (2 + 3)/(2 + 1) = 5/3, no 3: el «= 3»
      se vuelve «≠ 3» y las rayas se van.
   Las piezas no se miden en la página: sus anchos salen de la letra del texto (IBM Plex Sans, la misma en la tele),
   medida aparte, así que cada paso cae siempre en el mismo lugar. Nada se mueve mientras algo aparece o se va.

   ---------------- El hoyo (data-escena-fa="hoyo") ----------------
   Dos gráficas con la misma ventana (x de −5 a 4, y de −3 a 6) y la misma escala en los dos ejes: a la izquierda,
   f(x) = (x² + 2x − 3)/(x² − 1); a la derecha, g(x) = (x + 3)/(x + 1), la simplificada. Son la misma curva, con la
   asíntota x = −1 (punteada) donde el denominador simplificado vale 0; f tiene además un hoyo en (1, 2), un círculo
   vacío, donde valía 0/0. Un punto recorre cada una, a la par, sobre la rama de la derecha: sale de x = −1/2 (y = 5) y
   se detiene en x = 0 (las dos valen 3), en x = 1 (f no existe: 0/0; g vale 2) y en x = 3 (las dos valen 3/2). Al
   llegar al hoyo, el punto de f se apaga y se marca el hoyo; al salir, se vuelve a ver.

   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), lado a lado; en una angosta
   (el celular), uno abajo del otro. */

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
// Aparece en «desde» y se va en «hasta».
const ventana = (tiempo, desde, hasta, dura = 0.5) => Math.min(aparece(tiempo, desde, dura), 1 - aparece(tiempo, hasta, dura));
const camino = pts => (pts.length ? 'M' + pts.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') : 'M0 0');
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

/* Los anchos de IBM Plex Sans regular, en em (medidos en la página con fa-mide-letra.mjs). */
const ANCHO = { x: 0.507, '(': 0.335, ')': 0.335, '+': 0.6, '−': 0.6, '=': 0.6, '≠': 0.549, ' ': 0.236, '²': 0.346 };
const mide = (s, tam) => [...s].reduce((a, c) => a + (ANCHO[c] !== undefined ? ANCHO[c] : /\d/.test(c) ? 0.6 : 0.55), 0) * tam;
const ALTO_X = 0.52;   // la altura de la x, en em

/* ============================ Se cancelan factores ============================ */
const FILAS_F = ['Factoriza arriba y abajo.', 'x − 1 está arriba y abajo: se va.', 'Ojo: x ≠ −1 y x ≠ 1.',
  '¿Y si tachas las x? Daría 3.', 'Con x = 2: 5/3, no 3.'];
const ACOMODOS_F = {
  ancha: { W: 640, H: 300, cx: 166, raya: 150, tam: 36, filas: { x: 330, y: [78, 114, 150, 200, 236] } },
  estrecha: { W: 360, H: 410, cx: 180, raya: 112, tam: 28, filas: { x: 24, y: [228, 262, 296, 342, 376] } }
};

function lineaFactores() {
  const L = {};
  L.original = 0.3;                                  // aparece como se escribe
  L.arribaSale = 2.4; L.arriba1 = 3.0; L.arriba2 = 3.5; // arriba, pieza por pieza
  L.abajoSale = 4.4; L.abajo1 = 5.0; L.abajo2 = 5.5;   // abajo
  L.raya1 = { inicio: 2.4, dura: 1.2 };
  L.marca = 6.8;                                     // los x − 1 se marcan
  L.seVan = 8.4;                                     // y se van
  L.junta = { inicio: 9.4, dura: 1.4 };              // lo que queda se junta
  L.excluidos = 11.2;
  L.tacha = 13.6; L.igual = 14.0;                    // la trampa
  L.prueba = 16.6; L.cambia = 17.2; L.borra = 18.2;  // y la prueba con x = 2
  L.filas = [2.4, 6.8, 11.2, 13.6, 16.6];
  L.fin = 20;
  return L;
}
const LF = lineaFactores();

function escenaFactores(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="factores"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', G = null;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  // Las medidas de cada pieza en este acomodo.
  function geometria() {
    const s = Ac.tam, cx = Ac.cx;
    const w = {
      n0: mide('x² + 2x − 3', s), d0: mide('x² − 1', s), f: mide('(x + 3)', s), par: mide('(', s),
      nf: mide('x + 3', s), df: mide('x + 1', s), x: mide('x', s), igual: mide('= 3', s)
    };
    const ancho = 2 * w.f;   // (x + 3)(x − 1): las dos miden lo mismo
    return {
      s, cx, w, ancho,
      aire: 0.29 * s,   // lo que la raya sobra a cada lado
      baseN: Ac.raya - 0.43 * s, baseD: Ac.raya + s,
      izq: cx - ancho / 2 + w.f / 2, der: cx + ancho / 2 - w.f / 2,
      raya0: Math.max(w.n0, w.d0), raya1: ancho, raya2: Math.max(w.nf, w.df),
      igualX: cx + w.nf / 2 + 0.5 * s
    };
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_F[nombre];
    G = geometria();
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    // la letra de las piezas, del tamaño con el que se miden
    const pieza = (s, cls) => texto(capa, { class: 'fa-pieza' + (cls ? ' ' + cls : ''), 'font-size': Ac.tam, 'text-anchor': 'middle', opacity: 0 }, s);
    el.raya = make('path', { class: 'fa-raya', opacity: 0 }, capa);
    el.n0 = pieza('x² + 2x − 3'); el.d0 = pieza('x² − 1');
    // las que se quedan: el paréntesis aparte, para que se vaya sin que nada se encime
    el.n1 = { a: pieza('('), m: pieza('x + 3'), z: pieza(')') };
    el.d1 = { a: pieza('('), m: pieza('x + 1'), z: pieza(')') };
    el.n2 = pieza('(x − 1)'); el.d2 = pieza('(x − 1)');
    el.n2a = pieza('(x − 1)', 'fa-pieza--acento'); el.d2a = pieza('(x − 1)', 'fa-pieza--acento');
    el.tachas = [make('path', { class: 'fa-tacha', opacity: 0 }, capa), make('path', { class: 'fa-tacha', opacity: 0 }, capa)];
    el.igual = texto(capa, { class: 'fa-pieza', 'font-size': Ac.tam, 'text-anchor': 'start', opacity: 0 }, '= 3');
    el.distinto = texto(capa, { class: 'fa-pieza fa-pieza--acento', 'font-size': Ac.tam, 'text-anchor': 'start', opacity: 0 }, '≠ 3');
    el.filas = FILAS_F.map((s, i) => texto(capa, { x: Ac.filas.x, y: Ac.filas.y[i], class: 'fa-fila' + (i === 2 || i === 4 ? ' fa-fila--acento' : ''), opacity: 0 }, s));
  }

  function dibuja(tiempo) {
    const g = G, s = g.s;
    // la raya: del ancho de lo escrito, al de lo factorizado, al de lo que queda
    const pr1 = suave((tiempo - LF.raya1.inicio) / LF.raya1.dura), pj = suave((tiempo - LF.junta.inicio) / LF.junta.dura);
    const anchoRaya = (g.raya0 + (g.raya1 - g.raya0) * pr1) * (1 - pj) + g.raya2 * pj + 2 * g.aire;
    set(el.raya, { d: `M${r2(g.cx - anchoRaya / 2)} ${Ac.raya}H${r2(g.cx + anchoRaya / 2)}`, opacity: aparece(tiempo, LF.original, 0.8) });
    // como se escribe
    set(el.n0, { x: g.cx, y: g.baseN, opacity: ventana(tiempo, LF.original, LF.arribaSale, 0.5) });
    set(el.d0, { x: g.cx, y: g.baseD, opacity: ventana(tiempo, LF.original, LF.abajoSale, 0.5) });
    // lo que se queda: de su lugar al centro, y sus paréntesis se van
    const quedaX = g.izq + (g.cx - g.izq) * pj, parOp = 1 - pj;
    const coloca = (p, base, entra, anchoMedio) => {
      const op = aparece(tiempo, entra, 0.6);
      set(p.m, { x: quedaX, y: base, opacity: op });
      set(p.a, { x: quedaX - anchoMedio / 2 - g.w.par / 2, y: base, opacity: op * parOp });
      set(p.z, { x: quedaX + anchoMedio / 2 + g.w.par / 2, y: base, opacity: op * parOp });
    };
    coloca(el.n1, g.baseN, LF.arriba1, g.w.nf);
    coloca(el.d1, g.baseD, LF.abajo1, g.w.df);
    // lo que se cancela: aparece, se marca y se va
    const marca = aparece(tiempo, LF.marca, 0.6), seVa = 1 - aparece(tiempo, LF.seVan, 0.8);
    set(el.n2, { x: g.der, y: g.baseN, opacity: aparece(tiempo, LF.arriba2, 0.6) * seVa * (1 - marca) });
    set(el.d2, { x: g.der, y: g.baseD, opacity: aparece(tiempo, LF.abajo2, 0.6) * seVa * (1 - marca) });
    set(el.n2a, { x: g.der, y: g.baseN, opacity: marca * seVa });
    set(el.d2a, { x: g.der, y: g.baseD, opacity: marca * seVa });
    // la trampa: tachar las x
    const izqFinal = g.cx - g.w.nf / 2, izqFinalD = g.cx - g.w.df / 2, tacha = ventana(tiempo, LF.tacha, LF.borra, 0.6);
    const raya = (x0, base) => `M${r2(x0 - 3)} ${r2(base + 3)}L${r2(x0 + g.w.x + 3)} ${r2(base - ALTO_X * s - 3)}`;
    set(el.tachas[0], { d: raya(izqFinal, g.baseN), opacity: tacha });
    set(el.tachas[1], { d: raya(izqFinalD, g.baseD), opacity: tacha });
    const medio = Ac.raya + 0.36 * s;
    set(el.igual, { x: g.igualX, y: medio, opacity: ventana(tiempo, LF.igual, LF.cambia, 0.4) });
    set(el.distinto, { x: g.igualX, y: medio, opacity: aparece(tiempo, LF.cambia + 0.4, 0.4) });
    el.filas.forEach((n, i) => set(n, { opacity: aparece(tiempo, LF.filas[i], 0.7) }));
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, raya: { x0: g.cx - anchoRaya / 2, x1: g.cx + anchoRaya / 2, y: Ac.raya, op: op(el.raya) },
      queda: quedaX, junta: pj, parentesis: parOp,
      piezas: ['n0', 'd0', 'n2', 'd2', 'n2a', 'd2a'].map(k => ({ k, s: el[k].textContent, x: +el[k].getAttribute('x'), op: op(el[k]) }))
        .concat(['n1', 'd1'].flatMap(k => ['a', 'm', 'z'].map(p => ({ k: k + p, s: el[k][p].textContent, x: +el[k][p].getAttribute('x'), op: op(el[k][p]) })))),
      tachas: el.tachas.map(op), igual: op(el.igual), distinto: op(el.distinto),
      filas: el.filas.map(n => ({ s: n.textContent, op: op(n) }))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LF.fin : 0;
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

  svg.__fa = {
    L: LF, ACOMODOS: ACOMODOS_F, FILAS: FILAS_F, ANCHO, mide, geometria: () => G,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LF.fin) { t = Math.min(LF.fin, t + dt); dibuja(t); } },
    still() { t = LF.fin; dibuja(t); }
  };
}

/* ============================ El hoyo ============================ */
const VENTANA = { x0: -5, x1: 4, y0: -3, y1: 6 };
const fOriginal = x => (x * x + 2 * x - 3) / (x * x - 1);
const fSimple = x => (x + 3) / (x + 1);
const ASINTOTA = -1, HOYO = { x: 1, y: 2 };
// Las dos ramas, cortadas justo en la orilla de la ventana: g(−3/2) = −3 y g(−3/5) = 6.
const RAMAS = [{ x0: -5, x1: -1.5 }, { x0: -0.6, x1: 4 }];
const PARADAS = [-0.5, 0, 1, 3];
const TITULOS = ['f(x) = (x² + 2x − 3)/(x² − 1)', 'g(x) = (x + 3)/(x + 1)'];
const LECTURAS = [null, ['f(0) = 3', 'g(0) = 3'], ['f(1) = 0/0: no existe', 'g(1) = 2'], ['f(3) = 3/2', 'g(3) = 3/2']];
const ACOMODOS_H = {
  ancha: { W: 640, H: 312, paneles: [{ x0: 46, y0: 32, x1: 286, y1: 272 }, { x0: 374, y0: 32, x1: 614, y1: 272 }], titulo: 20, lectura: 306 },
  estrecha: { W: 360, H: 640, paneles: [{ x0: 64, y0: 40, x1: 296, y1: 272 }, { x0: 64, y0: 360, x1: 296, y1: 592 }], titulo: 26, lectura: 312 }
};
const R_P = 4.4, R_HOYO = 4.6;

function lineaHoyo() {
  const L = {};
  L.marco = 0.3; L.titulos = 1.3;
  L.curva = { inicio: 2.0, dura: 2.6 };
  L.hoyo = 4.8;
  L.puntos = 5.8;
  L.tramos = [{ de: 0, a: 1, inicio: 6.6, dura: 1.6 }, { de: 1, a: 2, inicio: 11.4, dura: 1.8 }, { de: 2, a: 3, inicio: 17.0, dura: 2.4 }];
  // cada lectura aparece al detenerse y se va antes de arrancar
  L.lecturas = [null, { desde: 8.4, hasta: 11.0 }, { desde: 13.4, hasta: 16.6 }, { desde: 19.6, hasta: Infinity }];
  L.nota = 13.4;
  L.fin = 22;
  return L;
}
const LH = lineaHoyo();

function escenaHoyo(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="hoyo"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', K = 1;
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  const X = (m, x) => m.x0 + K * (x - VENTANA.x0), Y = (m, y) => m.y1 - K * (y - VENTANA.y0);
  // La curva hasta donde va el trazo (p de 0 a 1, de izquierda a derecha).
  function curva(m, p) {
    const hasta = VENTANA.x0 + (VENTANA.x1 - VENTANA.x0) * p;
    let d = '';
    for (const r of RAMAS) {
      if (hasta <= r.x0) continue;
      const fin = Math.min(hasta, r.x1), pts = [], n = 240;
      for (let i = 0; i <= n; i++) { const x = r.x0 + (fin - r.x0) * i / n; pts.push([X(m, x), Y(m, fSimple(x))]); }
      d += camino(pts);
    }
    return d || 'M0 0';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_H[nombre];
    const m0 = Ac.paneles[0];
    K = (m0.x1 - m0.x0) / (VENTANA.x1 - VENTANA.x0);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = { paneles: [] };
    const num = v => (v < 0 ? '−' : '') + Math.abs(v);
    Ac.paneles.forEach((m, i) => {
      const P = {};
      P.marco = make('g', { opacity: 0 }, capa);
      let d = '';
      // la cuadrícula, cada 2 (las rayas de los números): así la nota del hoyo cabe en su cuadro sin que la cruce nada
      for (let x = VENTANA.x0 + 1; x < VENTANA.x1; x++) if (x !== 0 && x % 2 === 0) d += `M${r2(X(m, x))} ${m.y0}V${m.y1}`;
      for (let y = VENTANA.y0 + 1; y < VENTANA.y1; y++) if (y !== 0 && y % 2 === 0) d += `M${m.x0} ${r2(Y(m, y))}H${m.x1}`;
      make('path', { class: 'fa-rejilla', d }, P.marco);
      make('path', { class: 'fa-eje', d: `M${m.x0} ${r2(Y(m, 0))}H${m.x1}M${r2(X(m, 0))} ${m.y0}V${m.y1}` }, P.marco);
      make('rect', { class: 'fa-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, P.marco);
      for (const x of [-4, -2, 2, 4]) texto(P.marco, { x: X(m, x), y: m.y1 + 15, class: 'fa-marca', 'text-anchor': 'middle' }, num(x));
      for (const y of [-2, 2, 4, 6]) texto(P.marco, { x: m.x0 - 6, y: Y(m, y) + 4, class: 'fa-marca', 'text-anchor': 'end' }, num(y));
      const yTitulo = nombre === 'ancha' ? Ac.titulo : m.y0 - 14;
      P.titulo = texto(capa, { x: (m.x0 + m.x1) / 2, y: yTitulo, class: 'fa-titulo', 'text-anchor': 'middle', opacity: 0 }, TITULOS[i]);
      P.asintota = make('path', { class: 'fa-asintota', d: `M${r2(X(m, ASINTOTA))} ${m.y0}V${m.y1}`, opacity: 0 }, capa);
      P.curva = make('path', { class: 'fa-curva', opacity: 0 }, capa);
      if (i === 0) {
        P.anillo = make('circle', { class: 'fa-anillo', cx: X(m, HOYO.x), cy: Y(m, HOYO.y), r: 10, opacity: 0 }, capa);
        P.hoyo = make('circle', { class: 'fa-hoyo', cx: X(m, HOYO.x), cy: Y(m, HOYO.y), r: R_HOYO, opacity: 0 }, capa);
        // abajo del hoyo, donde no pasa la curva (para 0 < x < 2, la curva va arriba de y = 5/3)
        P.nota = texto(capa, { x: X(m, HOYO.x), y: Y(m, 1.1), class: 'fa-nota', 'text-anchor': 'middle', opacity: 0 }, 'hoyo');
      }
      P.punto = make('circle', { class: 'fa-punto', r: R_P, opacity: 0 }, capa);
      const yLectura = nombre === 'ancha' ? Ac.lectura : m.y1 + 40;
      P.lecturas = LECTURAS.map(l => (l ? texto(capa, { x: (m.x0 + m.x1) / 2, y: yLectura, class: 'fa-lectura' + (i === 0 && l === LECTURAS[2] ? ' fa-lectura--acento' : ''), 'text-anchor': 'middle', opacity: 0 }, l[i]) : null));
      el.paneles.push(P);
    });
  }

  function dibuja(tiempo) {
    const pc = suave((tiempo - LH.curva.inicio) / LH.curva.dura);
    const { x, tramo } = recorrido(LH.tramos, PARADAS, tiempo);
    const y = fSimple(x), quieto = tramo < 0 && tiempo >= LH.puntos;
    const puntos = aparece(tiempo, LH.puntos, 0.5);
    const enHoyo = clamp(Math.abs(x - HOYO.x) / 0.7);   // el punto de f se apaga al llegar al hoyo, sin encimarse con él
    const parada = quieto ? PARADAS.indexOf(x) : -1;
    Ac.paneles.forEach((m, i) => {
      const P = el.paneles[i];
      set(P.marco, { opacity: aparece(tiempo, LH.marco, 1.0) });
      set(P.titulo, { opacity: aparece(tiempo, LH.titulos, 0.7) });
      set(P.curva, { d: pc > 0 ? curva(m, pc) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
      set(P.asintota, { opacity: aparece(tiempo, LH.curva.inicio, 0.8) });
      if (i === 0) {
        set(P.hoyo, { opacity: aparece(tiempo, LH.hoyo, 0.6) });
        set(P.anillo, { opacity: ventana(tiempo, LH.lecturas[2].desde, LH.lecturas[2].hasta, 0.5) });
        set(P.nota, { opacity: aparece(tiempo, LH.nota, 0.6) });
      }
      set(P.punto, { cx: X(m, x), cy: Y(m, y), opacity: puntos * (i === 0 ? enHoyo : 1) });
      P.lecturas.forEach((n, j) => { if (n) set(n, { opacity: ventana(tiempo, LH.lecturas[j].desde, LH.lecturas[j].hasta, 0.4) }); });
    });
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, K, paneles: Ac.paneles, ventana: VENTANA, curva: pc, x, y, tramo, parada,
      puntos: el.paneles.map(P => ({ cx: +P.punto.getAttribute('cx'), cy: +P.punto.getAttribute('cy'), op: op(P.punto) })),
      hoyo: op(el.paneles[0].hoyo), anillo: op(el.paneles[0].anillo), nota: op(el.paneles[0].nota),
      lecturas: el.paneles.map(P => P.lecturas.filter(Boolean).map(n => ({ s: n.textContent, op: op(n) })))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LH.fin : 0;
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

  svg.__fa = {
    L: LH, ACOMODOS: ACOMODOS_H, VENTANA, RAMAS, PARADAS, LECTURAS, HOYO, ASINTOTA, fOriginal, fSimple,
    acomodo: () => nombreAcomodo, t: () => t, X: (i, x) => X(Ac.paneles[i], x), Y: (i, y) => Y(Ac.paneles[i], y), K: () => K,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LH.fin) { t = Math.min(LH.fin, t + dt); dibuja(t); } },
    still() { t = LH.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { factores: escenaFactores, hoyo: escenaHoyo };
const scenes = [...document.querySelectorAll('[data-escena-fa]')]
  .filter(svg => factories[svg.dataset.escenaFa])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaFa](svg) }));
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
