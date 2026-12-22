/* Escenas de «Los métodos de integración»: dos, cada una en su propio <svg> (data-escena-mi). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__mi la congela en cualquier instante y devuelve dónde quedó cada cosa.
   Las cuadrículas tienen la misma escala en los dos ejes (K unidades del dibujo por cada 1, igual en x y en y): un
   área de 1 se ve como un cuadrito de la cuadrícula.

   ---------------- El área que es un logaritmo (data-escena-mi="area") ----------------
   Dos cuadrículas con la misma x (de −0.25 a 4) y la misma escala: en una pantalla ancha, una junto a la otra, con su
   y = 0 a la misma altura; en una angosta, una arriba de la otra, con la misma x. En la primera, y = 1/x. En la
   segunda, la gráfica que se va trazando. Un borde vertical arranca en x = 1 y se mueve a la derecha: en la primera se
   sombrea el área bajo 1/x de 1 al borde; en la segunda, un punto sube a la altura que vale esa área y deja su trazo,
   y = ln x. Se detiene en 1 (área 0, ln 1 = 0), 2 (≈ 0.69 y ln 2 ≈ 0.69), e (1 y ln e = 1) y 3 (≈ 1.10 y
   ln 3 ≈ 1.10), y regresa a e. Al final: el área de 1 a x bajo 1/x es ln x, y en x = e vale 1.

   ---------------- El arco que se aprieta (data-escena-mi="arco") ----------------
   El arco de y = sen x de 0 a π, sombreado: su área es 2. El arco se aprieta de lado, sin cambiar de alto:
   y = sen(2x) de 0 a π/2 (área 1, la mitad) y y = sen(3x) de 0 a π/3 (área 2/3, un tercio). Al final: con 3x adentro,
   el área se divide entre 3; por eso la integral lleva 1/3.

   Entre parada y parada, lo que se mueve arranca y frena con suavidad: nunca se detiene a medio camino. Dos acomodos
   en cada escena: en una pantalla ancha (la lectura en la compu y la tele), lo que se lee va debajo de cada cuadrícula
   (el área) o a la derecha (el arco); en una angosta (el celular), abajo. Nada se dibuja fuera de su cuadrícula: las curvas se recortan con cuentas, no con un
   clipPath. Los números de las orillas y los nombres de los ejes van afuera del marco, donde no pasa ninguna curva. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;     // px de ancho del dibujo: por debajo, el acomodo angosto
const R_P = 4.2;        // el radio de los puntos
const ORILLA = 1.5;     // px: las curvas se quedan así de adentro del marco, con todo y su grueso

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
const op = n => +n.getAttribute('opacity');
const textos = g => [...g.querySelectorAll('text')].map(n => n.textContent);

// Una cuadrícula con la misma escala: K unidades del dibujo por cada 1. La caja da la esquina de arriba a la izquierda;
// el ancho y el alto salen de la ventana.
function cuadricula(caja, ventana, K) {
  const m = { x0: caja.x0, y0: caja.y0, x1: caja.x0 + K * (ventana.x1 - ventana.x0), y1: caja.y0 + K * (ventana.y1 - ventana.y0) };
  return { K, m, ventana, X: x => m.x0 + K * (x - ventana.x0), Y: y => m.y1 - K * (y - ventana.y0) };
}
// La ventana, un poco adentro del marco: así el grueso del trazo tampoco se sale.
const adentro = c => {
  const v = c.ventana, e = ORILLA / c.K;
  return { x0: v.x0 + e, x1: v.x1 - e, y0: v.y0 + e, y1: v.y1 - e };
};
// La gráfica de f de a a b como trazo de n pasos.
function traza(c, f, a, b, n) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = a + (b - a) * i / n;
    d += (i ? 'L' : 'M') + r2(c.X(x)) + ' ' + r2(c.Y(f(x)));
  }
  return d;
}
// La rejilla (en los enteros), los ejes, el marco y, afuera del marco, los números y los nombres de los ejes.
function plano(g, c, { numerosX = [], numerosY = [], nombreY = 'y' } = {}) {
  const { m, ventana: v } = c;
  let d = '';
  for (let k = Math.ceil(v.x0); k <= Math.floor(v.x1); k++) if (k) d += `M${r2(c.X(k))} ${m.y0}V${m.y1}`;
  for (let k = Math.ceil(v.y0); k <= Math.floor(v.y1); k++) if (k) d += `M${m.x0} ${r2(c.Y(k))}H${m.x1}`;
  make('path', { class: 'mi-rejilla', d }, g);
  make('path', { class: 'mi-eje', d: `M${m.x0} ${r2(c.Y(0))}H${m.x1}M${r2(c.X(0))} ${m.y0}V${m.y1}` }, g);
  make('rect', { class: 'mi-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, g);
  for (const [x, s] of numerosX) texto(g, { x: c.X(x), y: m.y1 + 15, class: 'mi-marca', 'text-anchor': 'middle' }, s);
  for (const [y, s] of numerosY) texto(g, { x: m.x0 - 6, y: c.Y(y) + 4, class: 'mi-marca', 'text-anchor': 'end' }, s);
  texto(g, { x: m.x1 + 6, y: c.Y(0) + 4, class: 'mi-nombre' }, 'x');
  texto(g, { x: c.X(0), y: m.y0 - 5, class: 'mi-nombre', 'text-anchor': 'middle' }, nombreY);
}
// Un grupo de renglones que se lee de una vez (aparece y se va junto).
function renglones(capa, x, filas, lista) {
  const g = make('g', { opacity: 0 }, capa);
  lista.forEach(([s, cls], i) => { if (s) texto(g, { x, y: filas[i], class: 'mi-fila' + (cls ? ' mi-fila--' + cls : '') }, s); });
  return g;
}
// La posición en el instante t: de parada en parada, arrancando y frenando con suavidad.
function posicionEn(L, tiempo) {
  let v = L.valores[0], tramo = -1;
  for (let i = 0; i < L.tramos.length; i++) {
    const tr = L.tramos[i];
    if (tiempo >= tr.inicio + tr.dura) v = tr.a;
    else if (tiempo >= tr.inicio) { v = tr.de + (tr.a - tr.de) * suave((tiempo - tr.inicio) / tr.dura); tramo = i; }
  }
  return { v, tramo };
}
// Lo que se lee en cada parada: aparece cuando el punto ya está quieto y se va antes de que arranque otra vez.
function opParada(tiempo, p) {
  return Math.min(aparece(tiempo, p.dato, 0.5), p.sale === null ? 1 : 1 - aparece(tiempo, p.sale - 0.5, 0.4));
}
// Arma la línea de tiempo: dibujo, paradas con su tiempo de lectura y tramos entre ellas.
function lineaDeTiempo(inicio, valores, quedas, duraTramo, alFinal) {
  const L = { valores, paradas: [], tramos: [] };
  let t = inicio;
  valores.forEach((v, i) => {
    if (i > 0) {
      const dura = duraTramo(valores[i - 1], v);
      L.tramos.push({ de: valores[i - 1], a: v, inicio: t, dura });
      t += dura;
    }
    const ultima = i === valores.length - 1;
    L.paradas.push({ i, llega: t, dato: t + 0.3, sale: ultima ? null : t + quedas[i] });
    t += ultima ? alFinal : quedas[i];
  });
  L.fin = t;
  return L;
}

/* ============================ El área que es un logaritmo ============================ */
const V_AREA = { x0: -0.25, x1: 4, y0: -0.25, y1: 2.5 };   // la primera: y = 1/x
const V_LN = { x0: -0.25, x1: 4, y0: -0.25, y1: 1.5 };     // la segunda: y = ln x
// Las paradas: x, cómo se escribe, el área y el logaritmo (redondeados a centésimos, con ≈; exactos, con =).
const PARADAS_A = [
  { x: 1, xh: '1', area: 'área = 0', ln: 'ln 1 = 0' },
  { x: 2, xh: '2', area: 'área ≈ 0.69', ln: 'ln 2 ≈ 0.69' },
  { x: Math.E, xh: 'e', area: 'área = 1', ln: 'ln e = 1' },
  { x: 3, xh: '3', area: 'área ≈ 1.10', ln: 'ln 3 ≈ 1.10' },
  { x: Math.E, xh: 'e', area: 'área = 1', ln: 'ln e = 1' }
];
// arriba: la caja de la primera cuadrícula. lado: la segunda va a la derecha (con su y = 0 a la altura de la otra) y
// cada lectura, debajo de su cuadrícula; si no, va abajo de la primera, con la misma x, y la lectura al final.
const ACOMODOS_A = {
  ancha: {
    W: 640, H: 262, K: 60, lado: true, arriba: { x0: 34, y0: 18 }, segunda: 330,
    lectura: { filas: [226, 250] }
  },
  estrecha: {
    W: 360, H: 430, K: 68, lado: false, arriba: { x0: 34, y0: 18 }, hueco: 26,
    lectura: { filas: [396, 420] }
  }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_A)) {
  const a = cuadricula(Ac.arriba, V_AREA, Ac.K).m;
  Ac.abajo = Ac.lado
    ? { x0: Ac.segunda, y0: a.y1 - Ac.K * (V_LN.y1 - V_LN.y0) }
    : { x0: Ac.arriba.x0, y0: a.y1 + Ac.hueco };
  const b = cuadricula(Ac.abajo, V_LN, Ac.K).m;
  // Afuera del marco: abajo, los números (su renglón acaba ~4 px abajo de su base); a la derecha, el nombre del eje x;
  // arriba, el del eje y. Junto a junto: entre las dos cuadrículas caben el nombre x de la primera (~8 px) y el 1 de
  // la segunda (~8 px), con aire. Una sobre otra: en el hueco, el nombre del eje y de la segunda.
  if (b.y1 + 19 > Ac.H || b.x1 + 16 > Ac.W) throw new Error('métodos de integración: no cabe el acomodo ' + nombre);
  if (Ac.lado && b.x0 - a.x1 < 36) throw new Error('métodos de integración: las cuadrículas quedan muy juntas');
  if (!Ac.lado && Ac.hueco < 20) throw new Error('métodos de integración: el hueco entre las cuadrículas es muy chico');
  const F = Ac.lectura.filas;
  if (F[0] - 14 < Math.max(a.y1, b.y1) + 19 || F[1] + 6 > Ac.H) throw new Error('métodos de integración: la lectura no cabe');
}
const LA = (() => {
  const L0 = { marco: 0.3, curva: { inicio: 1.3, dura: 2.0 }, rotulo: 1.8 };
  const inicio = 3.8;
  const L = lineaDeTiempo(inicio, PARADAS_A.map(p => p.x), [2.8, 3.4, 3.8, 3.4], (a, b) => 1.0 + 1.1 * Math.abs(b - a), 5.0);
  L.marco = L0.marco; L.curva = L0.curva; L.rotulo = L0.rotulo; L.aparece = inicio - 0.6;
  // Al regresar a e ya no se repiten sus números: llega el resumen.
  L.final = L.paradas[L.paradas.length - 1].dato;
  return L;
})();

function escenaArea(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="area"]');
  let Ac = null, cA = null, cB = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_A[nombre];
    cA = cuadricula(Ac.arriba, V_AREA, Ac.K);
    cB = cuadricula(Ac.abajo, V_LN, Ac.K);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.marco = make('g', { opacity: 0 }, capa);
    const numerosX = [[1, '1'], [2, '2'], [3, '3'], [4, '4']];
    // Una junto a la otra, cada una lleva sus números de x; una sobre otra, sólo la de abajo.
    plano(el.marco, cA, { numerosX: Ac.lado ? numerosX : [], numerosY: [[1, '1'], [2, '2']] });
    plano(el.marco, cB, { numerosX, numerosY: [[1, '1']] });
    el.e = (Ac.lado ? [cA, cB] : [cB]).map(c => texto(capa, { x: c.X(Math.E), y: c.m.y1 + 15, class: 'mi-marca mi-marca--letra', 'text-anchor': 'middle', opacity: 0 }, 'e'));
    el.area = make('path', { class: 'mi-area', d: 'M0 0', opacity: 0 }, capa);
    el.curva = make('path', { class: 'mi-curva', d: 'M0 0', opacity: 0 }, capa);
    el.rotuloA = texto(capa, { x: cA.X(0.95), y: cA.Y(2.05), class: 'mi-nota', opacity: 0 }, 'y = 1/x');
    el.borde = make('path', { class: 'mi-borde', d: 'M0 0', opacity: 0 }, capa);
    el.ln = make('path', { class: 'mi-curva', d: 'M0 0', opacity: 0 }, capa);
    el.rotuloB = texto(capa, { x: cB.X(0.1), y: cB.Y(1.15), class: 'mi-nota', opacity: 0 }, 'y = ln x');
    el.altura = make('path', { class: 'mi-borde', d: 'M0 0', opacity: 0 }, capa);
    el.puntoA = make('circle', { class: 'mi-punto', r: R_P, opacity: 0 }, capa);
    el.puntoB = make('circle', { class: 'mi-punto', r: R_P, opacity: 0 }, capa);

    const F = Ac.lectura.filas;
    if (Ac.lado) {
      // Debajo de cada cuadrícula, lo suyo: se lee de izquierda a derecha.
      el.datos = PARADAS_A.slice(0, -1).map(p => [
        renglones(capa, cA.m.x0, F, [['de 1 a ' + p.xh + ',', 'meta'], [p.area, 'acento']]),
        renglones(capa, cB.m.x0, F, [['en x = ' + p.xh + ',', 'meta'], [p.ln, 'acento']])
      ]);
      el.final = [
        renglones(capa, cA.m.x0, F, [['el área bajo 1/x,'], ['de 1 a x,']]),
        renglones(capa, cB.m.x0, F, [['es ln x', 'acento'], ['en x = e, vale 1', 'meta']])
      ];
    } else {
      el.datos = PARADAS_A.slice(0, -1).map(p => [renglones(capa, cA.m.x0, F, [['de 1 a ' + p.xh + ': ' + p.area, 'acento'], ['en x = ' + p.xh + ': ' + p.ln]])]);
      el.final = [renglones(capa, cA.m.x0, F, [['el área de 1 a x es ln x', 'acento'], ['en x = e, vale 1', 'meta']])];
    }
  }

  function dibuja(tiempo) {
    set(el.marco, { opacity: aparece(tiempo, LA.marco, 1.0) });
    // y = 1/x, de donde entra por arriba (1/x = y más alta) a la orilla derecha, recortada con cuentas.
    const vA = adentro(cA), xIni = 1 / vA.y1, xFin = vA.x1;
    const pc = suave((tiempo - LA.curva.inicio) / LA.curva.dura);
    set(el.curva, { d: pc > 0 ? traza(cA, x => 1 / x, xIni, xIni + (xFin - xIni) * pc, 240) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    set(el.rotuloA, { opacity: aparece(tiempo, LA.rotulo, 0.6) });

    const { v: x, tramo } = posicionEn(LA, tiempo);
    const opP = aparece(tiempo, LA.aparece, 0.6);
    // Lo más lejos que ha llegado el borde: hasta ahí va el trazo de abajo.
    let xMax = 1;
    for (const tr of LA.tramos) if (tiempo >= tr.inicio) xMax = Math.max(xMax, tiempo >= tr.inicio + tr.dura ? tr.a : x);
    // El área: de (1, 0) sube a (1, 1), sigue la curva hasta (x, 1/x) y baja al eje.
    const n = Math.max(2, Math.ceil((x - 1) * 80));
    const area = x > 1.0005 ? `M${r2(cA.X(1))} ${r2(cA.Y(0))}` + traza(cA, u => 1 / u, 1, x, n).replace(/^M/, 'L') + `L${r2(cA.X(x))} ${r2(cA.Y(0))}Z` : 'M0 0';
    set(el.area, { d: area, opacity: opP });
    set(el.borde, { d: `M${r2(cA.X(x))} ${r2(cA.Y(0))}L${r2(cA.X(x))} ${r2(cA.Y(1 / x))}`, opacity: opP });
    set(el.puntoA, { cx: cA.X(x), cy: cA.Y(1 / x), opacity: opP });
    // Abajo: el trazo de ln, de 1 a lo más lejos, y la altura en x.
    set(el.ln, { d: xMax > 1.0005 ? traza(cB, Math.log, 1, xMax, Math.max(2, Math.ceil((xMax - 1) * 80))) : 'M0 0', opacity: opP });
    set(el.altura, { d: x > 1.0005 ? `M${r2(cB.X(x))} ${r2(cB.Y(0))}L${r2(cB.X(x))} ${r2(cB.Y(Math.log(x)))}` : 'M0 0', opacity: opP });
    set(el.puntoB, { cx: cB.X(x), cy: cB.Y(Math.log(x)), opacity: opP });
    set(el.rotuloB, { opacity: opP });
    const opE = aparece(tiempo, LA.paradas[2].dato, 0.5);
    el.e.forEach(n => set(n, { opacity: opE }));

    const datos = el.datos.map((nodos, i) => {
      const o = opParada(tiempo, LA.paradas[i]);
      nodos.forEach(nd => set(nd, { opacity: o }));
      return { op: o, textos: nodos.flatMap(textos) };
    });
    const opF = aparece(tiempo, LA.final, 0.6);
    el.final.forEach(nd => set(nd, { opacity: opF }));

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: Ac.K, W: Ac.W, H: Ac.H,
      arriba: { m: cA.m, ventana: cA.ventana }, abajo: { m: cB.m, ventana: cB.ventana },
      x, xMax, tramo, op: opP, opE,
      area: { d: el.area.getAttribute('d'), op: op(el.area) },
      curva: { d: el.curva.getAttribute('d'), op: op(el.curva) },
      ln: { d: el.ln.getAttribute('d'), op: op(el.ln) },
      borde: { d: el.borde.getAttribute('d') }, altura: { d: el.altura.getAttribute('d') },
      puntos: [{ x, y: 1 / x, px: cA.X(x), py: cA.Y(1 / x) }, { x, y: Math.log(x), px: cB.X(x), py: cB.Y(Math.log(x)) }],
      rotulos: [{ x: 0.95, y: 2.05, texto: 'y = 1/x', op: op(el.rotuloA) }, { x: 0.1, y: 1.15, texto: 'y = ln x', op: op(el.rotuloB) }],
      datos, final: { op: opF, textos: el.final.flatMap(textos) }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LA.fin : 0;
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

  svg.__mi = {
    L: LA, ACOMODOS: ACOMODOS_A, PARADAS: PARADAS_A, V_AREA, V_LN, ORILLA,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LA.fin) { t = Math.min(LA.fin, t + dt); dibuja(t); } },
    still() { t = LA.fin; dibuja(t); }
  };
}

/* ============================ El arco que se aprieta ============================ */
const V_ARCO = { x0: -0.2, x1: 3.5, y0: -0.25, y1: 1.25 };
const PARADAS_C = [
  { k: 1, nombre: 'y = sen x', hasta: 'π', area: 'área = 2', nota: '' },
  { k: 2, nombre: 'y = sen(2x)', hasta: 'π/2', area: 'área = 1', nota: 'la mitad de ancho: la mitad' },
  { k: 3, nombre: 'y = sen(3x)', hasta: 'π/3', area: 'área = 2/3', nota: 'un tercio de ancho: un tercio' }
];
const ACOMODOS_C = {
  ancha: { W: 640, H: 250, K: 80, caja: { x0: 36, y0: 48 }, lectura: { x: 372, ancha: true, filas: [92, 118, 144] } },
  estrecha: { W: 360, H: 232, K: 84, caja: { x0: 22, y0: 18 }, lectura: { x: 22, ancha: false, filas: [190, 214] } }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_C)) {
  const m = cuadricula(Ac.caja, V_ARCO, Ac.K).m;
  if (m.y1 + 19 > Ac.H || m.x1 + 16 > Ac.W) throw new Error('métodos de integración: no cabe el arco en ' + nombre);
  const L = Ac.lectura;
  if (L.ancha && L.x < m.x1 + 24) throw new Error('métodos de integración: la lectura se encima con el arco');
  if (!L.ancha && (L.filas[0] - 14 < m.y1 + 19 || L.filas[1] + 6 > Ac.H)) throw new Error('métodos de integración: la lectura del arco no cabe');
}
const LC = (() => {
  const inicio = 3.6;
  const L = lineaDeTiempo(inicio, PARADAS_C.map(p => p.k), [3.6, 3.8], (a, b) => 1.4 + 0.8 * Math.abs(b - a), 7.6);
  L.marco = 0.3; L.curva = { inicio: 1.3, dura: 1.8 }; L.area = 3.1;
  L.final = L.paradas[2].dato + 3.6;
  return L;
})();

function escenaArco(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="arco"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_C[nombre];
    c = cuadricula(Ac.caja, V_ARCO, Ac.K);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    el.marco = make('g', { opacity: 0 }, capa);
    plano(el.marco, c, { numerosY: [[1, '1']] });
    el.marcas = PARADAS_C.map(p => texto(capa, { x: c.X(Math.PI / p.k), y: c.m.y1 + 15, class: 'mi-marca', 'text-anchor': 'middle', opacity: 0 }, p.hasta));
    el.area = make('path', { class: 'mi-area', d: 'M0 0', opacity: 0 }, capa);
    el.curva = make('path', { class: 'mi-curva', d: 'M0 0', opacity: 0 }, capa);
    const Lc = Ac.lectura;
    if (Lc.ancha) {
      el.datos = PARADAS_C.map(p => renglones(capa, Lc.x, Lc.filas, [[p.nombre + ', de 0 a ' + p.hasta], [p.area, 'acento'], [p.nota, 'meta']]));
      el.final = renglones(capa, Lc.x, Lc.filas, [['con 3x adentro,'], ['el área se divide entre 3', 'acento'], ['por eso la integral lleva 1/3', 'meta']]);
    } else {
      el.datos = PARADAS_C.map(p => renglones(capa, Lc.x, Lc.filas, [[p.nombre + ', de 0 a ' + p.hasta], [p.area + (p.k === 1 ? '' : p.k === 2 ? ': la mitad' : ': un tercio'), 'acento']]));
      el.final = renglones(capa, Lc.x, Lc.filas, [['con 3x adentro, el área'], ['se divide entre 3', 'acento']]);
    }
  }

  function dibuja(tiempo) {
    set(el.marco, { opacity: aparece(tiempo, LC.marco, 1.0) });
    const { v: k, tramo } = posicionEn(LC, tiempo);
    const ancho = Math.PI / k;
    // El arco: al principio se dibuja de izquierda a derecha; después se aprieta.
    const pc = suave((tiempo - LC.curva.inicio) / LC.curva.dura);
    const n = 160;
    set(el.curva, { d: pc > 0 ? traza(c, x => Math.sin(k * x), 0, ancho * pc, n) : 'M0 0', opacity: pc > 0 ? 1 : 0 });
    const opA = aparece(tiempo, LC.area, 0.8);
    set(el.area, { d: traza(c, x => Math.sin(k * x), 0, ancho, n) + 'Z', opacity: opA });
    const marcas = el.marcas.map((nodo, i) => {
      const o = i === 0 ? aparece(tiempo, LC.curva.inicio + LC.curva.dura - 0.4, 0.5) : aparece(tiempo, LC.paradas[i].dato, 0.5);
      set(nodo, { opacity: o });
      return o;
    });
    const datos = el.datos.map((nodo, i) => {
      const p = LC.paradas[i];
      const o = i === el.datos.length - 1 ? Math.min(opParada(tiempo, p), 1 - aparece(tiempo, LC.final - 0.5, 0.4)) : opParada(tiempo, p);
      set(nodo, { opacity: o });
      return { op: o, textos: textos(nodo) };
    });
    const opF = aparece(tiempo, LC.final, 0.6);
    set(el.final, { opacity: opF });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: Ac.K, W: Ac.W, H: Ac.H, caja: c.m, ventana: c.ventana,
      k, ancho, tramo, curva: { d: el.curva.getAttribute('d'), op: op(el.curva) }, area: { d: el.area.getAttribute('d'), op: opA },
      marcas, datos, final: { op: opF, textos: textos(el.final) }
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

  svg.__mi = {
    L: LC, ACOMODOS: ACOMODOS_C, PARADAS: PARADAS_C, V_ARCO, ORILLA,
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
const factories = { area: escenaArea, arco: escenaArco };
const scenes = [...document.querySelectorAll('[data-escena-mi]')]
  .filter(svg => factories[svg.dataset.escenaMi])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaMi](svg) }));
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
