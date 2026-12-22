/* Escenas de «Las otras funciones trigonométricas»: dos, cada una en su propio <svg> (data-escena-ot). Mismo contrato
   que las de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__ot la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- La tangente en el círculo (data-escena-ot="tangente") ----------------
   A la izquierda, el círculo de radio 1 y la recta vertical x = 1; a la derecha, la gráfica de y = tan x de 0 a 2π, con
   las marcas de π como en Funciones trigonométricas. Las dos partes van con la misma escala en los dos ejes (en el
   acomodo angosto, la gráfica se estira un poco a lo ancho) y la misma ventana de alto: de −3 a 3.
   Un punto gira en el círculo. Su radio, alargado (hacia adelante en el I y el IV; hacia atrás, por el centro, en el II
   y el III), corta la recta x = 1 a la altura tan θ: ese tramo de la recta va en el color del nivel, y una guía lo lleva
   a la gráfica, que se dibuja punto por punto. Si el corte pasa de la ventana, el radio alargado se corta en la orilla
   y la gráfica también: cada rama termina justo en la orilla, en x = arctan 3 (y en π − arctan 3, π + arctan 3…).
   Desde el primer cuadro se ven el círculo, la recta, la gráfica vacía y el radio en 0°.
   Paradas: 45° (vale 1), 70° (≈ 2.75: cerca de 90°, sube sin fin), 90° (el radio queda paralelo a la recta y no la
   corta: aparece la asíntota x = π/2, punteada), 135° (vale −1: el corte apareció desde abajo), 180° (vale 0), 225°
   (vale 1, como en 45°), 270° (la otra asíntota, x = 3π/2) y 360° (tres ramas: periodo π). Cada rama es un trazo
   aparte; ninguna cruza su asíntota.

   ---------------- El desfase (data-escena-ot="desfase") ----------------
   La onda y = sen(x − c), en el color del nivel, sobre la de y = sen x, punteada, de x = −π/2 a x = 3π, con la misma
   escala en los dos ejes (en el acomodo angosto, la x se aprieta). Un punto marca dónde empieza (x = c, donde lo de
   adentro vale 0) y una llave arriba mide su periodo, de c a c + 2π. Las rectas punteadas y = 1 y y = −1 muestran que
   la amplitud no cambia.
   Paradas: c = 0 (las dos ondas, juntas), π/4, π/2 y π (se recorre a la derecha), y al final c = −π/2:
   y = sen(x + π/2) = cos x, π/2 a la izquierda. La lectura de cada parada se ve mientras la onda está quieta.

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), en una angosta (el celular) y en la
   tele, uno más ancho y con letra más grande, que vuelve al de la lectura al salir. Nada se dibuja fuera de su
   ventana: las ramas y el radio alargado se cortan con cuentas (no con clipPath). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
const MIN = '−';
const PI = Math.PI;
const GRADO = PI / 180;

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
const ventana = (tiempo, desde, hasta, dura = 0.5) => Math.min(aparece(tiempo, desde, dura), 1 - aparece(tiempo, hasta, dura));
// Un número con el signo menos de verdad y punto decimal: «2.75», «−1».
const dec = (v, d = 2) => { const s = Math.abs(v).toFixed(d).replace(/\.?0+$/, ''); return (v < 0 && s !== '0' ? MIN : '') + s; };

// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

// Una marca del eje como fracción apilada (π sobre 2), como en Funciones trigonométricas, de letra f.
function fraccion(parent, x, y, num, den, cls, f) {
  const g = make('g', { class: cls, 'font-size': f }, parent);
  const w = Math.max(num.length, den.length) * f * 0.32 + 1.5;
  texto(g, { x, y: y - f * 0.24, 'text-anchor': 'middle' }, num);
  make('rect', { x: x - w, y: y - f * 0.04, width: 2 * w, height: Math.max(0.9, f * 0.075) }, g);
  texto(g, { x, y: y + f * 0.98, 'text-anchor': 'middle' }, den);
  return g;
}
// Las marcas n/d de π debajo de una gráfica: la fracción y, si se pide, los grados abajo.
function marcasPi(parent, lista, X, Ac) {
  for (const [n, d, gr] of lista) {
    const x = X(n * PI / d), a = Math.abs(n), arriba = (n < 0 ? MIN : '') + (a === 1 ? '' : a) + 'π';
    if (d === 1) texto(parent, { x, y: Ac.fracY + Ac.f * 0.36, class: 'ot-marca', 'font-size': Ac.f, 'text-anchor': 'middle' }, arriba);
    else fraccion(parent, x, Ac.fracY, arriba, String(d), 'ot-marca', Ac.f);
    if (gr) texto(parent, { x, y: Ac.gradosY, class: 'ot-grados', 'font-size': Ac.fg, 'text-anchor': 'middle' }, gr);
  }
}

/* ================= La tangente en el círculo ================= */
const YM = 3;                          // la ventana, de −3 a 3
const A1 = Math.atan(YM);              // donde la primera rama sale por arriba (71.57°)
// Las ramas de 0 a 2π, cada una entre su entrada y su salida de la ventana.
const RAMAS = [[0, A1], [PI - A1, PI + A1], [2 * PI - A1, 2 * PI]];
const T_MARCAS = [[1, 2, '90°'], [1, 1, '180°'], [3, 2, '270°'], [2, 1, '360°']];
const T_ACOMODOS = {
  ancha: { W: 640, H: 314, K: 40, KX: 40, Ox: 56, G0x: 146, top: 14, fracY: 278, gradosY: 306, f: 12, fg: 10.5,
    fp: 15, fn: 13.5, ang: [424, 62], val: [424, 94], notas: [[424, 136], [424, 157]] },
  estrecha: { W: 360, H: 328, K: 32, KX: 37, Ox: 40, G0x: 106, top: 80, fracY: 296, gradosY: 322, f: 11, fg: 9.5,
    fp: 14, fn: 12.5, ang: [8, 20], val: [118, 20], notas: [[8, 44], [8, 64]] },
  tele: { W: 880, H: 368, K: 47, KX: 47, Ox: 70, G0x: 180, top: 16, fracY: 326, gradosY: 360, f: 15, fg: 13,
    fp: 26, fn: 21, ang: [516, 84], val: [516, 132], notas: [[516, 196], [516, 228]] }
};
// Comprobaciones al cargar: el círculo, la recta y la gráfica caben y no chocan.
for (const [nombre, A] of Object.entries(T_ACOMODOS)) {
  const fin = A.G0x + 2 * PI * A.KX;
  if (A.Ox - A.K < 6 || A.Ox + A.K + 30 > A.G0x || fin + 8 > A.W) throw new Error('otras trigonométricas: la tangente no cabe (' + nombre + ')');
  if (A.top + 2 * YM * A.K + 12 > A.fracY - A.f || A.gradosY + 6 > A.H) throw new Error('otras trigonométricas: la tangente no cabe de alto (' + nombre + ')');
}
// Las paradas, en grados, y lo que se lee en cada una (además del ángulo y el valor).
const T_PARADAS = [
  { g: 0, notas: [] },
  { g: 45, notas: [] },
  { g: 70, notas: ['Cerca de 90°,', 'sube sin fin.'] },
  { g: 90, notas: ['El radio no corta la recta:', 'ahí está la asíntota.'] },
  { g: 135, notas: ['Pasado 90°, el corte', 'aparece desde abajo.'] },
  { g: 180, notas: [] },
  { g: 225, notas: ['Vale lo mismo que en 45°:', 'se repite cada π.'] },
  { g: 270, notas: ['Otra vez, el radio no corta', 'la recta: otra asíntota.'] },
  { g: 360, notas: ['Tres ramas, cada una sube.', 'Su periodo es π.'] }
];
const EXACTOS = { 0: '0', 45: '1', 135: MIN + '1', 180: '0', 225: '1', 315: MIN + '1', 360: '0' };
function lineaTangente() {
  // Cada parada: desde cuándo está quieta y hasta cuándo; entre una y otra, el giro.
  const quieta = [1.6, 3.0, 3.0, 4.0, 3.0, 2.2, 3.0, 2.8, 3.4];
  const giro = [3.0, 2.6, 3.2, 3.6, 2.6, 2.6, 3.2, 4.6];
  const L = { paradas: [] };
  let t = 0;
  T_PARADAS.forEach((p, i) => {
    L.paradas.push({ g: p.g, desde: t, hasta: t + quieta[i] });
    t += quieta[i] + (i < giro.length ? giro[i] : 0);
  });
  L.asintota1 = L.paradas[3].desde;
  L.asintota2 = L.paradas[7].desde;
  L.fin = L.paradas[L.paradas.length - 1].hasta;
  return L;
}
const LT = lineaTangente();
// El ángulo (en grados) en cada instante: quieto en cada parada; entre dos, con arranque y llegada suaves.
function anguloEn(tiempo) {
  const P = LT.paradas;
  for (let i = 0; i < P.length; i++) {
    if (tiempo <= P[i].hasta) return { g: P[i].g, parada: i };
    if (i + 1 < P.length && tiempo < P[i + 1].desde) {
      const s = suave((tiempo - P[i].hasta) / (P[i + 1].desde - P[i].hasta));
      return { g: P[i].g + (P[i + 1].g - P[i].g) * s, parada: -1, de: i };
    }
  }
  return { g: P[P.length - 1].g, parada: P.length - 1 };
}
// Donde el radio alargado toca la recta x = 1 (en unidades del círculo), o la orilla de la ventana si pasa de ella.
function corteEn(th) {
  const c = Math.cos(th), s = Math.sin(th);
  if (Math.abs(c) < 1e-9) return { x: 0, y: s > 0 ? YM : -YM, paralelo: true, dentro: false };
  const t = s / c;
  if (Math.abs(t) <= YM) return { x: 1, y: t, paralelo: false, dentro: true };
  return { x: YM / Math.abs(t), y: Math.sign(t) * YM, paralelo: false, dentro: false };
}

function escenaTangente(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="tangente"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const Xc = u => Ac.Ox + Ac.K * u;              // el círculo
  const Xg = x => Ac.G0x + Ac.KX * x;            // la gráfica
  const Y = v => Ac.top + Ac.K * (YM - v);       // el alto, común a las dos partes

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = T_ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const f = Ac.f, fin = Xg(2 * PI);
    // La gráfica: la rejilla (en ±1 y en cada cuarto de vuelta), el marco de la ventana, los ejes y las marcas.
    let rej = `M${r2(Xg(0))} ${r2(Y(1))}H${r2(fin)}M${r2(Xg(0))} ${r2(Y(-1))}H${r2(fin)}`;
    T_MARCAS.slice(0, 3).forEach(([n, d]) => { rej += `M${r2(Xg(n * PI / d))} ${r2(Y(YM))}V${r2(Y(-YM))}`; });
    make('path', { class: 'ot-rejilla', d: rej }, capa);
    make('rect', { class: 'ot-marco', x: Xg(0), y: Y(YM), width: fin - Xg(0), height: Y(-YM) - Y(YM) }, capa);
    make('path', { class: 'ot-eje', d: `M${r2(Xg(0))} ${r2(Y(0))}H${r2(fin)}M${r2(Xg(0))} ${r2(Y(YM))}V${r2(Y(-YM))}` }, capa);
    marcasPi(capa, T_MARCAS, Xg, Ac);
    // El círculo: sus ejes, el contorno y la recta x = 1, de orilla a orilla de la ventana.
    make('path', { class: 'ot-eje', d: `M${r2(Xc(-1) - 6)} ${r2(Y(0))}H${r2(Xc(1) + 6)}M${r2(Xc(0))} ${r2(Y(1) - 6)}V${r2(Y(-1) + 6)}` }, capa);
    make('circle', { class: 'ot-circulo', cx: Xc(0), cy: Y(0), r: Ac.K }, capa);
    make('path', { class: 'ot-recta', d: `M${r2(Xc(1))} ${r2(Y(YM))}V${r2(Y(-YM))}` }, capa);
    // Las asíntotas, punteadas; aparecen cuando el punto llega a 90° y a 270°.
    el.asintotas = [PI / 2, 3 * PI / 2].map(x => make('path', { class: 'ot-asintota', d: `M${r2(Xg(x))} ${r2(Y(YM))}V${r2(Y(-YM))}`, opacity: 0 }, capa));
    // Las ramas, cada una un trazo aparte.
    el.ramas = RAMAS.map(() => make('path', { class: 'ot-curva', d: 'M0 0', opacity: 0 }, capa));
    // El radio alargado (punteado), el radio, el tramo de la recta (tan θ), la guía y los puntos.
    el.alarga = make('path', { class: 'ot-alarga' }, capa);
    el.radio = make('path', { class: 'ot-radio' }, capa);
    el.barra = make('path', { class: 'ot-barra' }, capa);
    el.guia = make('path', { class: 'ot-guia' }, capa);
    make('circle', { class: 'ot-centro', cx: Xc(0), cy: Y(0), r: 2.2 }, capa);
    el.corte = make('circle', { class: 'ot-corte', r: f * 0.3 }, capa);
    el.punto = make('circle', { class: 'ot-punto', r: f * 0.36 }, capa);
    el.enGrafica = make('circle', { class: 'ot-punto', r: f * 0.36 }, capa);
    // Encima, con borde del color del fondo: los rótulos del eje y la recta.
    texto(capa, { x: Xg(0) - 6, y: Y(1) + f * 0.35, class: 'ot-marca ot-fondo', 'font-size': f, 'text-anchor': 'end' }, '1');
    texto(capa, { x: Xg(0) - 6, y: Y(-1) + f * 0.35, class: 'ot-marca ot-fondo', 'font-size': f, 'text-anchor': 'end' }, MIN + '1');
    texto(capa, { x: Xg(0) - 6, y: Y(YM) + f * 0.75, class: 'ot-marca ot-fondo', 'font-size': f, 'text-anchor': 'end' }, String(YM));
    texto(capa, { x: Xg(0) - 6, y: Y(-YM) - f * 0.1, class: 'ot-marca ot-fondo', 'font-size': f, 'text-anchor': 'end' }, MIN + YM);
    // El nombre de la recta, debajo de su pie: ahí no pasan el radio alargado ni el corte.
    texto(capa, { x: Xc(1), y: Y(-YM) + f * 1.15, class: 'ot-nombre', 'font-size': f, 'text-anchor': 'middle' }, 'x = 1');
    // La lectura: el ángulo, el valor y, en algunas paradas, una nota.
    el.ang = texto(capa, { x: Ac.ang[0], y: Ac.ang[1], class: 'ot-lectura ot-lectura--acento', 'font-size': Ac.fp }, '');
    el.val = texto(capa, { x: Ac.val[0], y: Ac.val[1], class: 'ot-lectura', 'font-size': Ac.fp }, '');
    el.notas = Ac.notas.map(([x, y]) => texto(capa, { x, y, class: 'ot-nota', 'font-size': Ac.fn, opacity: 0 }, ''));
  }

  // Una rama de y = tan x, de x0 a x1 (en radianes), con un punto cada grado y los extremos exactos.
  function trazo(x0, x1) {
    let d = `M${r2(Xg(x0))} ${r2(Y(Math.tan(x0)))}`;
    for (let x = x0 + GRADO; x < x1 - 1e-9; x += GRADO) d += `L${r2(Xg(x))} ${r2(Y(Math.tan(x)))}`;
    return d + `L${r2(Xg(x1))} ${r2(Y(Math.tan(x1)))}`;
  }

  function dibuja(tiempo) {
    const { g, parada } = anguloEn(tiempo);
    const th = g * GRADO, P = { x: Math.cos(th), y: Math.sin(th) }, K = corteEn(th);
    set(el.radio, { d: `M${r2(Xc(0))} ${r2(Y(0))}L${r2(Xc(P.x))} ${r2(Y(P.y))}` });
    set(el.punto, { cx: Xc(P.x), cy: Y(P.y) });
    // El radio alargado: desde el punto (en el I y el IV, o en 90° y 270°) o desde el centro (en el II y el III).
    const desde = K.paralelo || P.x > 0 ? P : { x: 0, y: 0 };
    const largo = Math.hypot(K.x - desde.x, K.y - desde.y);
    set(el.alarga, { d: largo > 0.02 ? `M${r2(Xc(desde.x))} ${r2(Y(desde.y))}L${r2(Xc(K.x))} ${r2(Y(K.y))}` : 'M0 0', opacity: largo > 0.02 ? 1 : 0 });
    // El tramo de la recta x = 1, del eje al corte (o a la orilla), y el corte.
    set(el.barra, { d: K.paralelo ? 'M0 0' : `M${r2(Xc(1))} ${r2(Y(0))}V${r2(Y(K.y))}`, opacity: K.paralelo ? 0 : 1 });
    set(el.corte, { cx: Xc(1), cy: Y(K.dentro ? K.y : 0), opacity: K.dentro ? 1 : 0 });
    // En la gráfica: el punto y la guía, si el corte está en la ventana.
    const xg = th;
    set(el.enGrafica, { cx: Xg(xg), cy: Y(K.dentro ? K.y : 0), opacity: K.dentro ? 1 : 0 });
    set(el.guia, { d: K.dentro ? `M${r2(Xc(1))} ${r2(Y(K.y))}H${r2(Xg(xg))}` : 'M0 0', opacity: K.dentro ? 1 : 0 });
    // Las ramas hasta donde va el punto.
    const ramas = RAMAS.map(([a, b], i) => {
      const hasta = Math.min(th, b), hay = hasta > a + 1e-6;
      set(el.ramas[i], { d: hay ? trazo(a, hasta) : 'M0 0', opacity: hay ? 1 : 0 });
      return hay ? { desde: a, hasta, y0: Math.tan(a), y1: Math.tan(hasta) } : null;
    });
    const asin = [LT.asintota1, LT.asintota2].map(t0 => aparece(tiempo, t0, 0.8));
    el.asintotas.forEach((n, i) => set(n, { opacity: asin[i] }));
    // La lectura: el ángulo redondeado y su valor (exacto en las paradas que lo tienen).
    const gr = Math.round(g), resto = ((gr % 360) + 360) % 360;
    let valor;
    if (resto === 90 || resto === 270) valor = `tan ${gr}° no existe`;
    else if (EXACTOS[gr] !== undefined) valor = `tan ${gr}° = ${EXACTOS[gr]}`;
    else valor = `tan ${gr}° ≈ ${dec(Math.tan(gr * GRADO))}`;
    el.ang.textContent = `θ = ${gr}°`;
    el.val.textContent = valor;
    const notas = parada >= 0 ? T_PARADAS[parada].notas : [];
    const opNota = parada >= 0 ? ventana(tiempo, LT.paradas[parada].desde + 0.2, LT.paradas[parada].hasta, 0.5) : 0;
    el.notas.forEach((n, i) => { n.textContent = notas[i] || ''; set(n, { opacity: notas[i] ? (parada === T_PARADAS.length - 1 ? aparece(tiempo, LT.paradas[parada].desde + 0.2, 0.5) : opNota) : 0 }); });
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, K: Ac.K, KX: Ac.KX, g, parada, P, corte: K, ramas, asintotas: asin,
      ventana: { x0: Xg(0), x1: Xg(2 * PI), y0: Y(YM), y1: Y(-YM), xc0: Xc(-1), xc1: Xc(1) },
      lectura: { ang: el.ang.textContent, val: el.val.textContent, notas: el.notas.map(n => +n.getAttribute('opacity') > 0.01 ? n.textContent : '') }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LT.fin : 0;
    dibuja(t);
  }
  arma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoPara(svg)); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__ot = {
    L: LT, ACOMODOS: T_ACOMODOS, YM, RAMAS, PARADAS: T_PARADAS, acomodo: () => nombreAcomodo, t: () => t, Xc, Xg, Y,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LT.fin) { t = Math.min(LT.fin, t + dt); dibuja(t); } },
    still() { t = LT.fin; dibuja(t); }
  };
}

/* ================= El desfase ================= */
const D_V = { x0: -PI / 2 - 0.35, x1: 3 * PI + 0.35, y0: -1.3, y1: 1.8 };
const D_LLAVE = 1.35;                  // la altura de la llave del periodo
const D_MARCAS = [[-1, 2, MIN + '90°'], [1, 2, '90°'], [1, 1, '180°'], [3, 2, '270°'], [2, 1, '360°'], [5, 2, '450°'], [3, 1, '540°']];
const D_ACOMODOS = {
  ancha: { W: 640, H: 282, KX: 52, KY: 52, left: 16, top: 62, fracY: 248, gradosY: 275, f: 12, fg: 10.5,
    fp: 15, fn: 13.5, formula: [16, 22], leyenda: [624, 22, 'end'], empieza: [16, 46] },
  estrecha: { W: 360, H: 264, KX: 28.5, KY: 42, left: 13, top: 78, fracY: 232, gradosY: 257, f: 11, fg: 9.5,
    fp: 14, fn: 12.5, formula: [8, 18], leyenda: [8, 38, 'start'], empieza: [8, 58] },
  tele: { W: 880, H: 358, KX: 66, KY: 66, left: 54, top: 84, fracY: 316, gradosY: 350, f: 15, fg: 13,
    fp: 26, fn: 21, formula: [54, 34], leyenda: [826, 34, 'end'], empieza: [54, 68] }
};
for (const [nombre, A] of Object.entries(D_ACOMODOS)) {
  const fin = A.left + A.KX * (D_V.x1 - D_V.x0), abajo = A.top + A.KY * (D_V.y1 - D_V.y0);
  if (fin + 6 > A.W || abajo + 12 > A.fracY - A.f || A.gradosY + 6 > A.H) throw new Error('otras trigonométricas: el desfase no cabe (' + nombre + ')');
}
const D_PARADAS = [
  { c: 0, formula: 'y = sen x', empieza: 'Empieza en x = 0.' },
  { c: PI / 4, formula: `y = sen(x ${MIN} π/4)`, empieza: 'Empieza en x = π/4: π/4 a la derecha.' },
  { c: PI / 2, formula: `y = sen(x ${MIN} π/2)`, empieza: 'Empieza en x = π/2: π/2 a la derecha.' },
  { c: PI, formula: `y = sen(x ${MIN} π)`, empieza: 'Empieza en x = π: π a la derecha.' },
  { c: -PI / 2, formula: 'y = sen(x + π/2) = cos x', empieza: `Empieza en x = ${MIN}π/2: π/2 a la izquierda.` }
];
function lineaDesfase() {
  const quieta = [2.0, 4.0, 4.0, 4.0, 5.0];
  const mueve = [3.2, 3.2, 4.0, 5.6];
  const L = { paradas: [] };
  let t = 0;
  D_PARADAS.forEach((p, i) => {
    L.paradas.push({ c: p.c, desde: t, hasta: t + quieta[i] });
    t += quieta[i] + (i < mueve.length ? mueve[i] : 0);
  });
  L.fin = L.paradas[L.paradas.length - 1].hasta;
  return L;
}
const LD = lineaDesfase();
function cEn(tiempo) {
  const P = LD.paradas;
  for (let i = 0; i < P.length; i++) {
    if (tiempo <= P[i].hasta) return { c: P[i].c, parada: i };
    if (i + 1 < P.length && tiempo < P[i + 1].desde) {
      const s = suave((tiempo - P[i].hasta) / (P[i + 1].desde - P[i].hasta));
      return { c: P[i].c + (P[i + 1].c - P[i].c) * s, parada: -1 };
    }
  }
  return { c: P[P.length - 1].c, parada: P.length - 1 };
}

function escenaDesfase(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="desfase"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.left + Ac.KX * (x - D_V.x0);
  const Y = y => Ac.top + Ac.KY * (D_V.y1 - y);

  function onda(c) {
    let d = '';
    for (let x = D_V.x0, i = 0; x < D_V.x1 + 1e-9; x = Math.min(D_V.x1, x + 2 * GRADO), i++) {
      d += `${i ? 'L' : 'M'}${r2(X(x))} ${r2(Y(Math.sin(x - c)))}`;
      if (x >= D_V.x1) break;
    }
    return d;
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = D_ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};
    const f = Ac.f;
    // La rejilla: en cada cuarto de vuelta y en y = ±1 (la amplitud).
    let rej = `M${r2(X(D_V.x0))} ${r2(Y(1))}H${r2(X(D_V.x1))}M${r2(X(D_V.x0))} ${r2(Y(-1))}H${r2(X(D_V.x1))}`;
    D_MARCAS.forEach(([n, d]) => { rej += `M${r2(X(n * PI / d))} ${r2(Y(D_V.y0))}V${r2(Y(1))}`; });
    make('path', { class: 'ot-rejilla', d: rej }, capa);
    make('path', { class: 'ot-eje', d: `M${r2(X(D_V.x0))} ${r2(Y(0))}H${r2(X(D_V.x1))}M${r2(X(0))} ${r2(Y(D_V.y0))}V${r2(Y(1.15))}` }, capa);
    marcasPi(capa, D_MARCAS, X, Ac);
    // y = sen x, punteada, para comparar; encima, la que se recorre.
    make('path', { class: 'ot-curva ot-curva--tenue', d: onda(0) }, capa);
    el.onda = make('path', { class: 'ot-curva' }, capa);
    // Dónde empieza: una raya punteada, el punto, y la llave del periodo arriba.
    el.inicio = make('path', { class: 'ot-inicio' }, capa);
    el.llave = make('path', { class: 'ot-llave' }, capa);
    el.periodo = texto(capa, { class: 'ot-nombre ot-fondo', 'font-size': f, 'text-anchor': 'middle' }, 'periodo 2π');
    el.punto = make('circle', { class: 'ot-punto', r: f * 0.36 }, capa);
    texto(capa, { x: X(0) - 5, y: Y(1) + f * 0.35, class: 'ot-marca ot-fondo', 'font-size': f, 'text-anchor': 'end' }, '1');
    texto(capa, { x: X(0) - 5, y: Y(-1) + f * 0.35, class: 'ot-marca ot-fondo', 'font-size': f, 'text-anchor': 'end' }, MIN + '1');
    // La lectura: la onda de cada parada, dónde empieza y, aparte, cuál es la punteada.
    el.formula = texto(capa, { x: Ac.formula[0], y: Ac.formula[1], class: 'ot-lectura ot-lectura--acento', 'font-size': Ac.fp }, '');
    el.empieza = texto(capa, { x: Ac.empieza[0], y: Ac.empieza[1], class: 'ot-lectura', 'font-size': Ac.fn }, '');
    texto(capa, { x: Ac.leyenda[0], y: Ac.leyenda[1], class: 'ot-nota', 'font-size': Ac.fn, 'text-anchor': Ac.leyenda[2] }, 'La punteada: y = sen x');
  }

  function dibuja(tiempo) {
    const { c, parada } = cEn(tiempo), f = Ac.f;
    set(el.onda, { d: onda(c) });
    set(el.punto, { cx: X(c), cy: Y(0) });
    set(el.inicio, { d: `M${r2(X(c))} ${r2(Y(D_V.y0))}V${r2(Y(D_LLAVE))}` });
    const a = X(c), b = X(c + 2 * PI), yl = Y(D_LLAVE), tic = Ac.KY * 0.1;
    set(el.llave, { d: `M${r2(a)} ${r2(yl + tic)}V${r2(yl)}H${r2(b)}V${r2(yl + tic)}` });
    set(el.periodo, { x: (a + b) / 2, y: yl - f * 0.45 });
    const op = parada >= 0 ? ventana(tiempo, LD.paradas[parada].desde + 0.2, parada === D_PARADAS.length - 1 ? 1e9 : LD.paradas[parada].hasta, 0.5) : 0;
    const p = parada >= 0 ? D_PARADAS[parada] : null;
    el.formula.textContent = p ? p.formula : '';
    el.empieza.textContent = p ? p.empieza : '';
    // La primera parada se lee desde el primer cuadro; las demás aparecen al pararse la onda.
    const opLectura = parada === 0 ? 1 - aparece(tiempo, LD.paradas[0].hasta - 0.5, 0.5) : op;
    set(el.formula, { opacity: opLectura });
    set(el.empieza, { opacity: opLectura });
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H, KX: Ac.KX, KY: Ac.KY, c, parada,
      inicio: X(c), llave: [a, b], ventana: { x0: X(D_V.x0), x1: X(D_V.x1), y0: Y(D_V.y1), y1: Y(D_V.y0) },
      lectura: { formula: +el.formula.getAttribute('opacity') > 0.01 ? el.formula.textContent : '', empieza: +el.empieza.getAttribute('opacity') > 0.01 ? el.empieza.textContent : '' }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LD.fin : 0;
    dibuja(t);
  }
  arma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoPara(svg)); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__ot = {
    L: LD, ACOMODOS: D_ACOMODOS, VENTANA: D_V, PARADAS: D_PARADAS, acomodo: () => nombreAcomodo, t: () => t, X, Y,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LD.fin) { t = Math.min(LD.fin, t + dt); dibuja(t); } },
    still() { t = LD.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { tangente: escenaTangente, desfase: escenaDesfase };
const scenes = [...document.querySelectorAll('[data-escena-ot]')]
  .filter(svg => factories[svg.dataset.escenaOt])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaOt](svg) }));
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
