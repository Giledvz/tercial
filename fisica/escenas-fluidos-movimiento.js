/* Escenas de «Fluidos en movimiento» (Física, semana 23). Mismo contrato que las demás escenas de Tercial: cada
   escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con movimiento
   reducido, cada una dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con
   «Repetir», vuelve a empezar. Este módulo atiende dos escenas: data-escena-fisica="tubo" y "bote".

   ---------------- El tubo que se angosta ----------------
   Un tubo horizontal, visto de lado, a 250 px por metro (2.5 px por cm). La parte ancha tiene 300 cm² de sección
   (un diámetro de 2√(300/π) ≈ 19.5 cm, 48.9 px) y la angosta, 100 cm² (≈ 11.3 cm, 28.2 px); entre las dos, un cono
   de 50 px. Con el agua a 1 m/s en lo ancho, el gasto es G = Av = 0.03 × 1 = 0.03 m³/s = 30 L/s y, por la
   continuidad, en lo angosto va a 0.03 ÷ 0.01 = 3 m/s: el mismo gasto en los dos tramos. Bernoulli en un tubo
   horizontal: P₁ − P₂ = 500 × (3² − 1²) = 4,000 Pa. Con 6,000 Pa en lo ancho (en el eje), quedan 2,000 Pa en lo
   angosto. Dos tubitos verticales (piezómetros) miden la presión: el agua sube en ellos P/(ρg) sobre el eje,
   6,000 ÷ 10,000 = 0.6 m (150 px) y 0.2 m (50 px); la diferencia, 0.4 m (100 px), es la de los 4,000 Pa:
   1,000 × 10 × 0.4.
   El agua corre en cámara lenta, 10 veces más despacio: las partículas van a 25 px/s en lo ancho, a 75 px/s en lo
   angosto y, en el cono, a la rapidez de su sección (v = G/A). Van en cuatro hileras, a ±0.25 y ±0.75 del radio de
   su sección, separadas por volumen: cada una avanza el mismo volumen por segundo, así que en lo angosto quedan
   tres veces más separadas, y ninguna alcanza a otra. Salen por la derecha y vuelven a entrar por la izquierda,
   fuera del cuadro. Las flechas miden 20 px por m/s.
   Pasos: a los 0.8 s, las áreas; a los 2.5 s, las rapideces con sus flechas; a los 4.5 s, el gasto en cada tramo; a
   los 6.5 s, las presiones y lo que baja. El agua no deja de correr.

   ---------------- La botella terminada ----------------
   Un bote en el piso, a 200 px por metro, con el agua a 1 m: una llave lo sigue llenando, así que el nivel no baja.
   Tres agujeros, a 0.8, 0.5 y 0.2 m del piso, es decir, a 0.2, 0.5 y 0.8 m bajo la superficie. El teorema de
   Torricelli, v² = 2gh: 2 m/s, √10 ≈ 3.2 m/s y 4 m/s. Cada chorro sale horizontal y cae como en MRUA: y = y₀ − 5t²,
   x = vt; es una parábola con el vértice en el agujero. Llegan al piso en 0.4 s, √0.1 ≈ 0.32 s y 0.2 s, a 0.8 m,
   1 m y 0.8 m de la pared: el de en medio llega más lejos. Cámara lenta: 8 veces más despacio. Los tapones salen
   al segundo 1; el frente de cada chorro avanza con la caída de verdad y, detrás, las gotas siguen bajando por la
   misma parábola. Los agujeros están un poco corridos, uno junto al otro: el chorro de arriba pasa detrás del de en
   medio, sin chocar con él. Ningún chorro baja del piso (los chorros van recortados en él: la gota que llega se
   aplasta contra el piso); el chorro de la llave cae dentro del bote, hasta el agua.

   Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.5) => clamp((t - desde) / dura);
const MENOS = '−';
const NB = ' ';
// Coma en los miles, punto decimal, signo menos tipográfico y a lo más «d» decimales: 6,000; 3.2.
function fmt(x, d = 1) {
  let v = Math.round(x * 10 ** d) / 10 ** d;
  if (v === 0) v = 0;
  const p = String(Math.abs(v)).split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (v < 0 ? MENOS : '') + p.join('.');
}

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
function texto(attrs, parent, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}
// Una flecha: el cuerpo y la punta, en el sentido de su largo. Si mide menos que su punta y un poco de cuerpo
// (9 px), no se dibuja: nunca una punta sola ni volteada.
const PUNTA = 7;
function flecha(parent) {
  const cuerpo = make('path', { class: 'fm-flecha', d: 'M0,0' }, parent);
  const punta = make('path', { class: 'fm-flecha__punta', d: 'M0,0' }, parent);
  return {
    horizontal(x, y, L, op = 1) {
      if (!(Math.abs(L) >= 9) || op <= 0) { set(cuerpo, { d: 'M0,0' }); set(punta, { d: 'M0,0' }); return false; }
      const s = Math.sign(L), x2 = x + L, xb = x2 - s * PUNTA;
      set(cuerpo, { d: `M${r2(x)},${r2(y)}H${r2(xb)}`, opacity: r2(op) });
      set(punta, { d: `M${r2(x2)},${r2(y)}L${r2(xb)},${r2(y - 3.6)}L${r2(xb)},${r2(y + 3.6)}Z`, opacity: r2(op) });
      return true;
    }
  };
}
// Lo que mide un letrero, en px de la escena, con la letra del celular (13 px), que es la más grande que usa: las
// cifras y las letras miden unos 0.6 em; el espacio y los signos angostos, 0.3. Para comprobar al cargar que
// ningún letrero toca otro (las pruebas de fotogramas lo miden de verdad, con getBBox).
const FS = 13;
const anchoDe = s => [...s].reduce((w, ch) => w + (ch === ' ' || ch === NB || ch === '·' || ch === ',' || ch === '.' ? 0.3 : 0.6), 0) * FS;
function caja(x, y, txt, ancla = 'start') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.22 * FS, txt };
}
const seEncima = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const dentroDelCuadro = c => c.x0 >= 0 && c.x1 <= 480 && c.y0 >= 0 && c.y1 <= 300;

/* ==================================================================
   El tubo que se angosta
   ================================================================== */
const TU = {
  PXM: 250,                      // 250 px por metro: 2.5 px por cm
  AX: 205,                       // el eje del tubo
  A: [300, 100],                 // las secciones, en cm²
  V1: 1,                         // la rapidez en lo ancho, en m/s
  X1: 200, X2: 250,              // el cono: de lo ancho a lo angosto
  XM: [100, 365],                // los piezómetros
  MW: 3,                         // medio ancho de un piezómetro, por dentro
  YTOP: 26,                      // la boca de los piezómetros
  P1: 6000, RHO: 1000, G: 10,
  LENTO: 10,                     // cámara lenta: 10 veces más despacio
  PXV: 20,                       // las flechas: 20 px por m/s
  DV: 16,                        // la separación de las partículas, en volumen (px de lo ancho)
  FILAS: [-0.75, -0.25, 0.25, 0.75],
  RP: 1.8,                       // el radio de una partícula
  PASOS: [0.8, 2.5, 4.5, 6.5],   // las áreas, las rapideces, el gasto, las presiones
  XL: [40, 300],                 // donde empiezan los letreros de abajo de cada tramo
  YF: [252, 270, 288],           // sus renglones: área, rapidez, gasto
  XF: 76,                        // la flecha de la rapidez, a la derecha de su letrero
  XB: 345,                       // la llave que mide lo que baja
  QUIETO: 8
};
TU.R1 = TU.PXM * Math.sqrt(TU.A[0] / 10000 / Math.PI);   // 24.43 px
TU.R2 = TU.PXM * Math.sqrt(TU.A[1] / 10000 / Math.PI);   // 14.10 px
TU.V = [TU.V1, TU.V1 * TU.A[0] / TU.A[1]];                // 1 m/s y 3 m/s
TU.GASTO = TU.A.map((a, k) => a / 10000 * TU.V[k]);        // 0.03 m³/s en los dos
TU.DP = TU.RHO / 2 * (TU.V[1] ** 2 - TU.V[0] ** 2);        // 4,000 Pa
TU.P = [TU.P1, TU.P1 - TU.DP];                             // 6,000 Pa y 2,000 Pa
TU.H = TU.P.map(p => p / (TU.RHO * TU.G));                 // 0.6 m y 0.2 m
TU.NIVEL = TU.H.map(h => TU.AX - TU.PXM * h);              // y = 55 y y = 155
TU.S = TU.PXM * TU.V1 / TU.LENTO;                          // 25 px/s en lo ancho
const LC = TU.X2 - TU.X1;
const KC = 3 * (TU.R2 - TU.R1) * TU.R1 ** 2 / LC;
function radio(x) {
  if (x <= TU.X1) return TU.R1;
  if (x >= TU.X2) return TU.R2;
  return TU.R1 + (TU.R2 - TU.R1) * (x - TU.X1) / LC;
}
// El volumen que hay entre x = 0 y x, medido en px de lo ancho (en lo ancho, 1 px de largo es 1; en lo angosto,
// un tercio): ∫ (R/R₁)² dx.
const VX2 = TU.X1 + (TU.R2 ** 3 - TU.R1 ** 3) / KC;
function volumen(x) {
  if (x <= TU.X1) return x;
  if (x <= TU.X2) return TU.X1 + (radio(x) ** 3 - TU.R1 ** 3) / KC;
  return VX2 + (x - TU.X2) * TU.A[1] / TU.A[0];
}
function posicion(V) {
  if (V <= TU.X1) return V;
  if (V <= VX2) return TU.X1 + (Math.cbrt(TU.R1 ** 3 + KC * (V - TU.X1)) - TU.R1) * LC / (TU.R2 - TU.R1);
  return TU.X2 + (V - VX2) * TU.A[0] / TU.A[1];
}
// La rapidez del agua en x, en m/s: el mismo gasto entre el área de esa sección.
const rapidez = x => TU.V1 * (TU.R1 / radio(x)) ** 2;
// Las partículas recorren un ciclo de volumen que empieza y acaba fuera del cuadro.
const VMIN = -24;
const CICLO = TU.DV * Math.ceil((volumen(504) - VMIN) / TU.DV);
const NPF = CICLO / TU.DV;           // partículas por hilera
function particulas(t) {
  const out = [];
  TU.FILAS.forEach((f, j) => {
    for (let i = 0; i < NPF; i++) {
      const V = VMIN + (((i * TU.DV + j * TU.DV / 4 + TU.S * t) % CICLO) + CICLO) % CICLO;
      const x = posicion(V);
      out.push({ x, y: TU.AX + f * radio(x), fila: j, V });
    }
  });
  return out;
}
const letreroArea = k => 'A' + NB + '=' + NB + fmt(TU.A[k]) + NB + 'cm²';
const letreroVel = k => 'v' + NB + '=' + NB + fmt(TU.V[k]) + NB + 'm/s';
const letreroGasto = k => 'G' + NB + '=' + NB + fmt(TU.GASTO[k] * 1000) + NB + 'L/s';
const letreroP = k => 'P' + NB + '=' + NB + fmt(TU.P[k]) + NB + 'Pa';
const letreroBaja = () => 'baja' + NB + fmt(TU.DP) + NB + 'Pa';
function letrerosTubo() {
  const L = [];
  [0, 1].forEach(k => {
    L.push({ x: TU.XL[k], y: TU.YF[0], txt: letreroArea(k), ancla: 'start' });
    L.push({ x: TU.XL[k], y: TU.YF[1], txt: letreroVel(k), ancla: 'start' });
    L.push({ x: TU.XL[k], y: TU.YF[2], txt: letreroGasto(k), ancla: 'start' });
  });
  L.push({ x: TU.XM[0] - 10, y: TU.NIVEL[0] + 4, txt: letreroP(0), ancla: 'end' });
  L.push({ x: TU.XM[1] + 10, y: TU.NIVEL[1] + 4, txt: letreroP(1), ancla: 'start' });
  L.push({ x: TU.XB - 8, y: (TU.NIVEL[0] + TU.NIVEL[1]) / 2 + 4, txt: letreroBaja(), ancla: 'end' });
  L.push({ x: 472, y: 16, txt: 'cámara lenta', ancla: 'end' });
  return L;
}

function escenaTubo(svg) {
  // El agua del tubo (de borde a borde) y la de los piezómetros.
  let arriba = '', abajo = '';
  for (let x = -10; x <= 490; x += 5) {
    arriba += (x === -10 ? 'M' : 'L') + `${r2(x)},${r2(TU.AX - radio(x))}`;
    abajo = `L${r2(x)},${r2(TU.AX + radio(x))}` + abajo;
  }
  make('path', { class: 'fm-agua', d: arriba + abajo + 'Z' }, svg);
  TU.XM.forEach((xm, k) => {
    const techo = TU.AX - radio(xm);
    make('rect', { class: 'fm-agua', x: xm - TU.MW, y: TU.NIVEL[k], width: 2 * TU.MW, height: techo - TU.NIVEL[k] + 1 }, svg);
    make('path', { class: 'fm-nivel', d: `M${xm - TU.MW},${TU.NIVEL[k]}H${xm + TU.MW}` }, svg);
  });
  // Las partículas, que viajan con el agua.
  const grupo = make('g', { class: 'fm-particulas' }, svg);
  const puntos = particulas(0).map(() => make('circle', { class: 'fm-particula', r: TU.RP, cx: -50, cy: TU.AX }, grupo));
  // Las paredes: las del tubo (con la boca de cada piezómetro) y las de los piezómetros.
  let pared = '';
  const huecos = TU.XM.map(xm => [xm - TU.MW, xm + TU.MW]);
  // Un tramo de pared, de «desde» a «hasta», con sus quiebres en el cono.
  const trazo = (y, desde, hasta) => {
    const xs = [desde, hasta];
    for (let x = Math.ceil(desde / 5) * 5; x < hasta; x += 5) xs.push(x);
    [TU.X1, TU.X2].forEach(x => { if (x > desde && x < hasta) xs.push(x); });
    return [...new Set(xs)].sort((a, b) => a - b).map((x, i) => (i ? 'L' : 'M') + `${r2(x)},${r2(y(x))}`).join('');
  };
  const yArriba = x => TU.AX - radio(x) - 1, yAbajo = x => TU.AX + radio(x) + 1;
  pared += trazo(yArriba, -10, huecos[0][0]) + trazo(yArriba, huecos[0][1], huecos[1][0]) + trazo(yArriba, huecos[1][1], 490);
  pared += trazo(yAbajo, -10, 490);
  TU.XM.forEach(xm => {
    const techo = TU.AX - radio(xm) - 1;
    pared += `M${xm - TU.MW - 1},${r2(techo)}V${TU.YTOP}M${xm + TU.MW + 1},${r2(techo)}V${TU.YTOP}`;
  });
  make('path', { class: 'fm-pared', d: pared }, svg);
  texto({ class: 'fm-rotulo', 'text-anchor': 'end', x: 472, y: 16 }, svg, 'cámara lenta');
  // Los letreros de cada tramo, que se encienden por pasos.
  const areas = [0, 1].map(k => texto({ class: 'fm-valor', x: TU.XL[k], y: TU.YF[0], opacity: 0 }, svg, letreroArea(k)));
  const vels = [0, 1].map(k => texto({ class: 'fm-valor', x: TU.XL[k], y: TU.YF[1], opacity: 0 }, svg, letreroVel(k)));
  const flechas = [0, 1].map(() => flecha(svg));
  const gastos = [0, 1].map(k => texto({ class: 'fm-valor', x: TU.XL[k], y: TU.YF[2], opacity: 0 }, svg, letreroGasto(k)));
  // Las presiones: junto al nivel de cada piezómetro; la guía y la llave miden lo que baja.
  const guia = make('path', { class: 'fm-guia', d: `M${TU.XM[0] + TU.MW + 2},${TU.NIVEL[0]}H${TU.XB + 6}`, opacity: 0 }, svg);
  const llave = make('path', {
    class: 'fm-llave',
    d: `M${TU.XB - 4},${TU.NIVEL[0]}H${TU.XB + 4}M${TU.XB},${TU.NIVEL[0]}V${TU.NIVEL[1]}M${TU.XB - 4},${TU.NIVEL[1]}H${TU.XB + 4}`, opacity: 0
  }, svg);
  const presiones = [
    texto({ class: 'fm-valor', 'text-anchor': 'end', x: TU.XM[0] - 10, y: TU.NIVEL[0] + 4, opacity: 0 }, svg, letreroP(0)),
    texto({ class: 'fm-valor', x: TU.XM[1] + 10, y: TU.NIVEL[1] + 4, opacity: 0 }, svg, letreroP(1))
  ];
  const baja = texto({ class: 'fm-valor fm-valor--fuerte', 'text-anchor': 'end', x: TU.XB - 8, y: (TU.NIVEL[0] + TU.NIVEL[1]) / 2 + 4, opacity: 0 }, svg, letreroBaja());

  return relojContinuo(svg, TU.QUIETO, t => {
    particulas(t).forEach((p, i) => set(puntos[i], { cx: p.x, cy: p.y }));
    const [pa, pv, pg, pp] = TU.PASOS.map(s => sube(t, s));
    areas.forEach(n => set(n, { opacity: r2(pa) }));
    vels.forEach(n => set(n, { opacity: r2(pv) }));
    flechas.forEach((f, k) => f.horizontal(TU.XL[k] + TU.XF, TU.YF[1] - 4, TU.PXV * TU.V[k], pv));
    gastos.forEach(n => set(n, { opacity: r2(pg) }));
    [guia, llave, baja, ...presiones].forEach(n => set(n, { opacity: r2(pp) }));
  });
}

/* ==================================================================
   La botella terminada
   ================================================================== */
const BO = {
  PXM: 200, PISO: 278, G: 10, LENTO: 8, T0: 1,
  XI: 74, XD: 160, GROSOR: 4, BORDE: 48,   // las paredes por fuera (la derecha lleva los agujeros) y el borde
  NIVEL: 1,                                // el agua, en m sobre el piso
  Y0: [0.8, 0.5, 0.2],                     // los agujeros, en m sobre el piso: de arriba abajo
  REGLA: 44,
  LLAVE: 112, BOCA: 22,                    // la llave: dónde cae su chorro y desde qué altura
  DTAU: 0.035,                             // cada cuánto sale una gota, en segundos de verdad
  RG: 1.7,
  QUIETO: 7
};
BO.H = BO.Y0.map(y => r2(BO.NIVEL - y));                 // 0.2, 0.5 y 0.8 m bajo la superficie
BO.V = BO.H.map(h => Math.sqrt(2 * BO.G * h));           // 2, √10 y 4 m/s
BO.TC = BO.Y0.map(y => Math.sqrt(2 * y / BO.G));         // 0.4, √0.1 y 0.2 s
BO.XL = BO.V.map((v, k) => v * BO.TC[k]);                // 0.8, 1 y 0.8 m
const bx = x => BO.XD + BO.PXM * x;                      // de metros (desde la pared) al dibujo
const by = y => BO.PISO - BO.PXM * y;                    // de metros (sobre el piso) al dibujo
BO.YAGUA = by(BO.NIVEL);                                 // 78
// Dónde está, en el instante τ (segundos de verdad desde que sale), el agua que salió del agujero k: x = vτ,
// y = y₀ − 5τ². Nunca baja del piso.
function enChorro(k, tau) {
  const s = clamp(tau, 0, BO.TC[k]);
  return { x: BO.V[k] * s, y: BO.Y0[k] - BO.G / 2 * s * s };
}
// El chorro k en el instante t de la escena: hasta dónde llegó su frente y sus gotas.
function chorro(k, t) {
  const tau = (t - BO.T0) / BO.LENTO;
  const frente = clamp(tau, 0, BO.TC[k]);
  const gotas = [];
  if (tau > 0) {
    const n0 = Math.ceil((tau - BO.TC[k]) / BO.DTAU);
    for (let i = Math.max(0, n0); i * BO.DTAU <= tau; i++) {
      const s = tau - i * BO.DTAU;
      if (s >= 0 && s <= BO.TC[k]) gotas.push(enChorro(k, s));
    }
  }
  return { tau, frente, llego: tau >= BO.TC[k], gotas };
}
const letreroV = k => (k === 1 ? '≈' + NB : '') + fmt(BO.V[k]) + NB + 'm/s';
const letreroX = x => fmt(x) + NB + 'm';
function letrerosBote() {
  const L = [{ x: BO.LLAVE + 14, y: 20, txt: 'se sigue llenando', ancla: 'start' }, { x: 472, y: 16, txt: 'cámara lenta', ancla: 'end' }];
  BO.Y0.forEach((y, k) => L.push({ x: BO.XD + 6, y: by(y) - 7, txt: letreroV(k), ancla: 'start' }));
  [0.8, 1].forEach(x => L.push({ x: bx(x), y: BO.PISO + 17, txt: letreroX(x), ancla: 'middle' }));
  [[0, '0'], [0.2, '0.2'], [0.5, '0.5'], [0.8, '0.8'], [1, '1' + NB + 'm']].forEach(([y, txt]) => L.push({ x: BO.REGLA - 6, y: by(y) + 4, txt, ancla: 'end' }));
  return L;
}
// El chorro de la llave: cae desde la boca, con 0.5 m/s, como en MRUA, hasta el agua del bote.
const LL = { V0: 0.5, DTAU: 0.03 };
LL.ALTO = (BO.YAGUA - BO.BOCA) / BO.PXM;                       // 0.28 m
LL.T = (-LL.V0 + Math.sqrt(LL.V0 ** 2 + 2 * BO.G * LL.ALTO)) / BO.G;  // lo que tarda en caer

function escenaBote(svg) {
  const { XI, XD, GROSOR, BORDE, PISO } = BO;
  // El piso, la regla y el bote con su agua.
  make('path', { class: 'fm-piso', d: `M${BO.REGLA + 6},${PISO}H474` }, svg);
  let marcas = `M${BO.REGLA},${PISO}V${by(1.1)}`;
  for (let i = 0; i <= 11; i++) marcas += `M${BO.REGLA - (i % 5 === 0 ? 5 : 3)},${r2(by(i / 10))}H${BO.REGLA}`;
  make('path', { class: 'fm-regla', d: marcas }, svg);
  for (const [y, txt] of [[0, '0'], [0.2, '0.2'], [0.5, '0.5'], [0.8, '0.8'], [1, '1' + NB + 'm']]) {
    texto({ class: 'fm-rotulo', 'text-anchor': 'end', x: BO.REGLA - 6, y: r2(by(y) + 4) }, svg, txt);
  }
  make('rect', { class: 'fm-agua', x: XI + GROSOR, y: BO.YAGUA, width: XD - XI - 2 * GROSOR, height: PISO - GROSOR - BO.YAGUA }, svg);
  make('path', { class: 'fm-nivel', d: `M${XI + GROSOR},${BO.YAGUA}H${XD - GROSOR}` }, svg);
  // La pared derecha, con sus tres agujeros (de 3 px).
  const ys = BO.Y0.map(by);
  let derecha = `M${XD - GROSOR / 2},${BORDE}`;
  ys.forEach(y => { derecha += `V${r2(y - 1.5)}M${XD - GROSOR / 2},${r2(y + 1.5)}`; });
  derecha += `V${PISO - GROSOR / 2}`;
  make('path', {
    class: 'fm-bote',
    d: `M${XI + GROSOR / 2},${BORDE}V${PISO - GROSOR / 2}H${XD - GROSOR / 2}` + derecha
  }, svg);
  // La llave y su chorro, que cae dentro del bote.
  make('path', { class: 'fm-tubo-llave', d: `M${BO.REGLA + 6},12H${BO.LLAVE}V${BO.BOCA - 2}` }, svg);
  const caida = make('path', { class: 'fm-chorro', d: `M${BO.LLAVE},${BO.BOCA}V${BO.YAGUA}` }, svg);
  const gotasLlave = make('g', { class: 'fm-gotas' }, svg);
  const nLlave = Math.ceil(LL.T / LL.DTAU) + 2;
  const puntosLlave = Array.from({ length: nLlave }, () => make('circle', { class: 'fm-gota', r: 1.3, cx: BO.LLAVE, cy: -10 }, gotasLlave));
  texto({ class: 'fm-rotulo', x: BO.LLAVE + 14, y: 20 }, svg, 'se sigue llenando');
  texto({ class: 'fm-rotulo', 'text-anchor': 'end', x: 472, y: 16 }, svg, 'cámara lenta');
  // Los chorros: primero el de arriba, que pasa detrás del de en medio. Van recortados en el piso: la gota que
  // llega se aplasta contra él y ningún trazo lo atraviesa.
  const recorte = make('clipPath', { id: 'fmSobrePiso' }, make('defs', {}, svg));
  make('rect', { x: 0, y: 0, width: 480, height: PISO }, recorte);
  const capa = make('g', { 'clip-path': 'url(#fmSobrePiso)' }, svg);
  const orden = [0, 2, 1];
  const chorros = [], gotas = [];
  orden.forEach(k => {
    chorros[k] = make('path', { class: 'fm-chorro', d: 'M0,0' }, capa);
    gotas[k] = make('g', { class: 'fm-gotas' }, capa);
  });
  const nGotas = BO.TC.map(tc => Math.ceil(tc / BO.DTAU) + 2);
  const puntos = BO.TC.map((tc, k) => Array.from({ length: nGotas[k] }, () => make('circle', { class: 'fm-gota', r: BO.RG, cx: -10, cy: -10 }, gotas[k])));
  const tapones = ys.map(y => make('rect', { class: 'fm-tapon', x: XD, y: r2(y - 2.5), width: 4, height: 5, rx: 1 }, svg));
  const vels = BO.Y0.map((y, k) => texto({ class: 'fm-valor', x: XD + 6, y: r2(by(y) - 7), opacity: 0 }, svg, letreroV(k)));
  // Las marcas donde cae cada chorro (los de arriba y abajo caen en la misma: 0.8 m).
  const marcas08 = make('path', { class: 'fm-marca', d: `M${bx(0.8)},${PISO - 4}V${PISO + 5}`, opacity: 0 }, svg);
  const marca1 = make('path', { class: 'fm-marca', d: `M${bx(1)},${PISO - 4}V${PISO + 5}`, opacity: 0 }, svg);
  const texto08 = texto({ class: 'fm-valor fm-valor--fuerte', 'text-anchor': 'middle', x: bx(0.8), y: PISO + 17, opacity: 0 }, svg, letreroX(0.8));
  const texto1 = texto({ class: 'fm-valor fm-valor--fuerte', 'text-anchor': 'middle', x: bx(1), y: PISO + 17, opacity: 0 }, svg, letreroX(1));

  return relojContinuo(svg, BO.QUIETO, t => {
    // La llave: las gotas caen con la caída de verdad, en cámara lenta, y se pierden al llegar al agua.
    const tl = t / BO.LENTO;
    puntosLlave.forEach((c, i) => {
      const s = ((tl - i * LL.DTAU) % (nLlave * LL.DTAU) + nLlave * LL.DTAU) % (nLlave * LL.DTAU);
      const y = BO.BOCA + BO.PXM * (LL.V0 * s + BO.G / 2 * s * s);
      set(c, { cy: r2(y), opacity: s <= LL.T ? 1 : 0 });
    });
    BO.Y0.forEach((y0, k) => {
      const c = chorro(k, t);
      const tap = 1 - sube(t, BO.T0 - 0.25, 0.25);
      set(tapones[k], { opacity: r2(tap) });
      set(vels[k], { opacity: r2(sube(t, BO.T0 + 0.1)) });
      // El chorro, del agujero a su frente, sobre la parábola.
      if (c.frente <= 0) { set(chorros[k], { d: 'M0,0' }); } else {
        let d = '';
        const n = 24;
        for (let i = 0; i <= n; i++) {
          const p = enChorro(k, c.frente * i / n);
          d += (i ? 'L' : 'M') + `${r2(bx(p.x))},${r2(by(p.y))}`;
        }
        set(chorros[k], { d });
      }
      puntos[k].forEach((pt, i) => {
        const g = c.gotas[i];
        if (g) set(pt, { cx: r2(bx(g.x)), cy: r2(by(g.y)), opacity: 1 });
        else set(pt, { opacity: 0 });
      });
    });
    const llego = BO.Y0.map((y, k) => chorro(k, t).llego);
    const op08 = llego[0] || llego[2] ? 1 : 0, op1 = llego[1] ? 1 : 0;
    [marcas08, texto08].forEach(n => set(n, { opacity: op08 }));
    [marca1, texto1].forEach(n => set(n, { opacity: op1 }));
  });
}

/* ---------------- El reloj de cada escena ----------------
   El agua no deja de correr: el tiempo de la escena sigue avanzando después del último paso. Con movimiento
   reducido, la escena se queda en su cuadro fijo (todo encendido). */
function relojContinuo(svg, quieto, draw) {
  const raiz = svg.closest('.fm-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza() { t = reducedMotion.matches ? quieto : 0; draw(t); }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    update(dt) { t += dt; draw(t); },
    still() { t = quieto; draw(t); }
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('fluidos-movimiento: ' + m); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // El tubo: 1 m/s y 3 m/s; el mismo gasto, 0.03 m³/s (30 L/s); baja 4,000 Pa; 6,000 Pa y 2,000 Pa; 0.6 m y 0.2 m.
  if (!cerca(TU.V[1], 3) || !cerca(TU.GASTO[0], 0.03) || !cerca(TU.GASTO[1], 0.03)) error('las rapideces o el gasto no son 1 m/s, 3 m/s y 0.03 m³/s');
  if (!cerca(TU.DP, 4000) || !cerca(TU.P[1], 2000)) error('Bernoulli no da 4,000 Pa');
  if (!cerca(TU.H[0], 0.6) || !cerca(TU.H[1], 0.2) || !cerca(TU.NIVEL[1] - TU.NIVEL[0], 100)) error('los piezómetros no miden 0.6 m y 0.2 m');
  if (!cerca(TU.P[0] + TU.RHO / 2 * TU.V[0] ** 2, TU.P[1] + TU.RHO / 2 * TU.V[1] ** 2)) error('P + ρv²/2 no es la misma en los dos tramos');
  if (!cerca((TU.R2 / TU.R1) ** 2, 1 / 3, 1e-12)) error('las secciones no están en razón 3 a 1');
  // El volumen y la posición son inversos; la rapidez en pantalla es la del agua, en cámara lenta.
  for (let x = -20; x <= 500; x += 0.5) if (!cerca(posicion(volumen(x)), x, 1e-6)) error('volumen y posición no cuadran en x = ' + x);
  let peorV = 0;
  for (let V = VMIN; V <= VMIN + CICLO; V += 0.7) {
    const x = posicion(V), dt = 1e-3, x2 = posicion(V + TU.S * dt);
    const enPantalla = (x2 - x) / dt, esperada = TU.PXM * rapidez((x + x2) / 2) / TU.LENTO;
    peorV = Math.max(peorV, Math.abs(enPantalla - esperada) / esperada);
    // El gasto es el mismo en cada sección: A v.
    if (!cerca(radio(x) ** 2 * rapidez(x), TU.R1 ** 2 * TU.V1, 1e-9)) error('el gasto cambia en x = ' + x);
  }
  if (peorV > 1e-3) error('las partículas no van a la rapidez del agua');
  if (!cerca(TU.PXM * rapidez(100) / TU.LENTO, 25) || !cerca(TU.PXM * rapidez(400) / TU.LENTO, 75, 1e-9)) error('no van a 25 px/s y 75 px/s');
  // Ninguna partícula toca otra ni sale del agua; ninguna salta dentro del cuadro.
  let menorHueco = Infinity;
  for (let t = 0; t < CICLO / TU.S; t += 0.37) {
    const ps = particulas(t), ps2 = particulas(t + 0.02);
    ps.forEach((p, i) => {
      if (p.x > -2 && p.x < 482) {
        if (Math.abs(p.y - TU.AX) + TU.RP > radio(p.x) - 1) error('una partícula se sale del agua');
        if (ps2[i].x < p.x - 1e-9 && ps2[i].x > -2) error('una partícula salta hacia atrás dentro del cuadro');
      }
      for (let j = i + 1; j < ps.length; j++) {
        const q = ps[j];
        if (p.x < -10 || q.x < -10 || p.x > 490 || q.x > 490) continue;
        menorHueco = Math.min(menorHueco, Math.hypot(p.x - q.x, p.y - q.y) - 2 * TU.RP);
      }
    });
  }
  if (menorHueco < 1) error('dos partículas se tocan');
  // Las flechas miden 20 px por m/s: 20 px y 60 px; ninguna es tan corta que no se dibuje.
  if (TU.PXV * TU.V[0] < 9) error('la flecha de lo ancho no se ve');
  // Los letreros del tubo no se enciman ni salen del cuadro, y las flechas caben en su renglón.
  const lt = letrerosTubo().map(l => caja(l.x, l.y, l.txt, l.ancla));
  [0, 1].forEach(k => lt.push({ x0: TU.XL[k] + TU.XF, x1: TU.XL[k] + TU.XF + TU.PXV * TU.V[k], y0: TU.YF[1] - 8, y1: TU.YF[1], txt: 'flecha ' + k }));
  lt.push({ x0: TU.XM[0] + TU.MW, x1: TU.XB + 6, y0: TU.NIVEL[0] - 1, y1: TU.NIVEL[0] + 1, txt: 'la guía' });
  lt.push({ x0: TU.XB - 4, x1: TU.XB + 4, y0: TU.NIVEL[0], y1: TU.NIVEL[1], txt: 'la llave' });
  TU.XM.forEach((xm, k) => lt.push({ x0: xm - TU.MW - 1.5, x1: xm + TU.MW + 1.5, y0: TU.YTOP, y1: TU.AX, txt: 'piezómetro ' + k }));
  lt.push({ x0: -10, x1: 490, y0: TU.AX - TU.R1 - 2, y1: TU.AX + TU.R1 + 2, txt: 'el tubo' });
  for (let i = 0; i < lt.length; i++) {
    if (!/piezómetro|tubo|guía|llave/.test(lt[i].txt) && !dentroDelCuadro(lt[i])) error(`«${lt[i].txt}» sale del cuadro`);
    for (let j = i + 1; j < lt.length; j++) {
      const a = lt[i].txt, b = lt[j].txt;
      if (/guía|llave/.test(a) && /guía|llave|piezómetro/.test(b)) continue;
      if (/piezómetro/.test(a) && /tubo|guía/.test(b)) continue;
      if (seEncima(lt[i], lt[j])) error(`«${a}» se encima con «${b}»`);
    }
  }
  // La botella: 2, √10 y 4 m/s; 0.4, √0.1 y 0.2 s; llegan a 0.8, 1 y 0.8 m.
  if (!cerca(BO.V[0], 2) || !cerca(BO.V[1], Math.sqrt(10)) || !cerca(BO.V[2], 4)) error('Torricelli no da 2, √10 y 4 m/s');
  if (!cerca(BO.TC[0], 0.4) || !cerca(BO.TC[1], Math.sqrt(0.1)) || !cerca(BO.TC[2], 0.2)) error('los tiempos de caída no son 0.4, √0.1 y 0.2 s');
  if (!cerca(BO.XL[0], 0.8) || !cerca(BO.XL[1], 1, 1e-12) || !cerca(BO.XL[2], 0.8)) error('los chorros no llegan a 0.8, 1 y 0.8 m');
  if (!(BO.XL[1] > BO.XL[0] && BO.XL[1] > BO.XL[2])) error('el de en medio no llega más lejos');
  if (!(BO.V[2] > BO.V[1] && BO.V[1] > BO.V[0])) error('el más rápido no es el de abajo');
  if (!cerca(BO.YAGUA, 78) || !cerca(by(BO.Y0[0]), 118) || !cerca(bx(1), 360)) error('la escala no es de 200 px por metro');
  // Cada chorro sale horizontal (el vértice en el agujero) y cae como en MRUA; nunca baja del piso.
  BO.Y0.forEach((y0, k) => {
    const a = enChorro(k, 0), b = enChorro(k, 1e-6);
    if (!cerca(a.x, 0) || !cerca(a.y, y0) || Math.abs((b.y - a.y) / (b.x - a.x)) > 1e-5) error('el chorro ' + k + ' no sale horizontal');
    for (let s = 0; s <= 1; s += 0.001) {
      const p = enChorro(k, s);
      if (p.y < -1e-12) error('el chorro ' + k + ' baja del piso');
      if (s <= BO.TC[k] && (!cerca(p.x, BO.V[k] * s) || !cerca(p.y, y0 - 5 * s * s))) error('el chorro ' + k + ' no cae como en MRUA');
    }
    const fin = enChorro(k, BO.TC[k]);
    if (!cerca(fin.y, 0, 1e-12) || !cerca(fin.x, BO.XL[k], 1e-12)) error('el chorro ' + k + ' no llega al piso donde debe');
  });
  // El frente sale al segundo 1 y llega al piso cuando debe, en cámara lenta.
  BO.TC.forEach((tc, k) => {
    if (chorro(k, BO.T0).frente !== 0 || chorro(k, BO.T0 + BO.LENTO * tc - 0.01).llego || !chorro(k, BO.T0 + BO.LENTO * tc + 0.01).llego) error('el frente del chorro ' + k + ' no llega a tiempo');
  });
  if (BO.QUIETO < BO.T0 + BO.LENTO * Math.max(...BO.TC)) error('el cuadro fijo llega antes de que caigan los chorros');
  // Los de arriba y en medio se cruzan en (0.632, 0.3) m: por eso los agujeros van corridos, y el de arriba, detrás.
  const xc = Math.sqrt(0.4);
  if (!cerca(BO.Y0[0] - 5 * (xc / BO.V[0]) ** 2, BO.Y0[1] - 5 * (xc / BO.V[1]) ** 2, 1e-9)) error('el cruce no está donde se dice');
  // El chorro de la llave cae dentro del bote y llega al agua.
  if (!(BO.LLAVE - 2 > BO.XI + BO.GROSOR && BO.LLAVE + 2 < BO.XD - BO.GROSOR) || BO.BOCA >= BO.BORDE) error('la llave no cae dentro del bote');
  // Los letreros de la botella no se enciman, no salen del cuadro y no tocan los chorros.
  const lb = letrerosBote().map(l => caja(l.x, l.y, l.txt, l.ancla));
  for (let i = 0; i < lb.length; i++) {
    if (!dentroDelCuadro(lb[i])) error(`«${lb[i].txt}» sale del cuadro`);
    for (let j = i + 1; j < lb.length; j++) if (seEncima(lb[i], lb[j])) error(`«${lb[i].txt}» se encima con «${lb[j].txt}»`);
    BO.Y0.forEach((y0, k) => {
      for (let s = 0; s <= BO.TC[k]; s += 0.002) {
        const p = enChorro(k, s), px = bx(p.x), py = by(p.y);
        if (px > lb[i].x0 - 2 && px < lb[i].x1 + 2 && py > lb[i].y0 - 2 && py < lb[i].y1 + 2) error(`«${lb[i].txt}» toca el chorro ${k}`);
      }
    });
  }
  return { tubo: { R1: r2(TU.R1), R2: r2(TU.R2), menorHueco: r2(menorHueco), peorV }, bote: { V: BO.V.map(r2), TC: BO.TC.map(r2), XL: BO.XL.map(r2) } };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { tubo: escenaTubo, bote: escenaBote };
// Sólo las escenas de este módulo: el atributo lo comparten las escenas de Física.
const scenes = [...document.querySelectorAll('[data-escena-fisica]')].filter(svg => factories[svg.dataset.escenaFisica]).map(svg => {
  const s = factories[svg.dataset.escenaFisica](svg);
  return { svg, visible: false, update: s.update, still: s.still };
});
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
// Para las pruebas: las medidas y lo que pasa en cada instante.
window.__fluidosMovimiento = { TU, BO, LL, PRUEBA, particulas, posicion, volumen, radio, rapidez, chorro, enChorro, letrerosTubo, letrerosBote };
