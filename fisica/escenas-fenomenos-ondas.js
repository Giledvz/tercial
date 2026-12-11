/* Escenas de «Los fenómenos de las ondas» (Física, semana 30). Mismo contrato que las demás escenas de Tercial: cada
   escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando está a la vista y, con movimiento
   reducido, dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve a
   empezar. Este módulo atiende dos escenas: data-escena-fisica="fo-cuerda" y data-escena-fisica="fo-fuentes".

   ---------------- Una cuerda con dos partes (fo-cuerda, viewBox 480 × 232) ----------------
   Una cuerda delgada (de 0 a 240 px) amarrada a una gruesa (de 240 a 480 px), 4 veces más pesada por metro, con la
   misma tensión. 100 px son 1 m. En la delgada la onda va a v₁ = 10 m/s; en la gruesa, a v₂ = v₁ × √(1/4) = 5 m/s.
   Va en cámara lenta, 20 veces más lenta: 50 px/s en la delgada y 25 px/s en la gruesa. Mientras el pulso cruza el
   nudo, el reloj se frena con suavidad hasta 0.4 y luego vuelve a 1: nada se detiene.
   El pulso que llega mide 1 m (100 px), con la forma H·cos²(πu/100), y H = 54 px. En el nudo, con Z = √(tensión ×
   masa por metro), Z₂ = 2 Z₁:
     · rebota volteado, con r = (Z₁ − Z₂)/(Z₁ + Z₂) = −1/3 de la altura;
     · pasa derecho, con τ = 2 Z₁/(Z₁ + Z₂) = 2/3 de la altura, a la mitad de rapidez, así que mide la mitad: 0.5 m.
       Tarda lo mismo en pasar por un punto, 0.1 s, en las dos cuerdas: como la frecuencia, no cambia con el medio;
     · la energía que rebota es r² = 1/9 de la que llega, y la que pasa, (Z₂/Z₁)·τ² = 2 × 4/9 = 8/9. Suman 1.
   La cuerda es la suma: en la delgada, y = g(x − xc) + r·g(480 − x − xc); en la gruesa, y = τ·g(240 + 2(x − 240) − xc),
   con xc el centro que tendría el pulso que llega si siguiera de largo. En el nudo, la altura y la pendiente de los dos
   lados coinciden (1 + r = τ y 1 − r = 2τ): la cuerda no se rompe ni se dobla.
   Las flechas miden 4 px por m/s: 40 px las de 10 m/s y 20 px la de 5 m/s. Cada una se ve sólo cuando su pulso está
   entero, lejos del nudo y de las orillas.
   Cuando los dos pulsos salen, la cuerda se queda quieta y llega otro: el ciclo dura 22.65 s. El cuadro fijo es el de
   los 13.65 s: el pulso que rebota y el que pasa, ya separados.

   ---------------- Dos fuentes en el agua (fo-fuentes, viewBox 480 × 300) ----------------
   Un estanque visto desde arriba, a 4 px por cm. Dos fuentes, a 20 cm una de otra, golpean el agua al mismo ritmo, 4
   veces por segundo: f = 4 Hz. En agua honda, una onda de λ = 10 cm tiene esa frecuencia (con la gravedad y la tensión
   del agua, la cuenta da ≈ 4.0 Hz), así que v = λf = 40 cm/s. En cámara lenta, 4 veces más lenta: 40 px/s y una
   cresta cada segundo.
   Las crestas son circunferencias alrededor de cada fuente, a λ = 40 px una de otra. Los puntos son los cruces de una
   cresta con otra: ahí el agua sube más, y la diferencia de caminos es un número entero de λ. Las líneas del acento son
   los puntos quietos, cresta con valle: Δd = (n + ½)λ, las cuatro ramas de hipérbola con Δd = ±5 cm y ±15 cm, con los
   focos en las fuentes. P está a 30 cm de una fuente y a 35 cm de la otra: Δd = 5 cm = λ/2, en una línea quieta.
   El agua no se pinta afuera de su ventana: cada arco se corta con cuentas, sin recortes.
   Todo se comprueba al cargar (ver «Se comprueba al cargar»); los fotogramas, en el navegador, con
   scratch/semana-30/fo-frames.mjs. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
// Arranca y frena con suavidad; es un polinomio, así que da lo mismo en todos los navegadores.
const suave = x => { const c = clamp(x); return c * c * (3 - 2 * c); };
// Su integral, de 0 a x: x³ − x⁴/2 (vale 1/2 en x = 1).
const integraSuave = x => { const c = clamp(x); return c * c * c - c * c * c * c / 2; };
const NB = ' ';

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}

/* ==================================================================
   Una cuerda con dos partes
   ================================================================== */
const K = {
  ANCHO: 480, ALTO: 232,
  Y0: 120,              // la cuerda en reposo
  XJ: 240,              // el nudo
  PX_M: 100,            // 100 px por metro
  V1: 10, V2: 5,        // m/s
  MU: 4,                // la gruesa pesa 4 veces más por metro
  LENTA: 20,            // cámara lenta
  H: 54,                // la altura del pulso que llega, en px
  W: 100,               // su largo, en px: 1 m
  PX_POR_MS: 4,         // las flechas: 4 px por m/s
  // El reloj: se frena con suavidad de los 3.8 s a los 4.8 s, va a 0.4 hasta los 11.55 s y regresa a 1 a los 12.55 s.
  LENTO_DESDE: 3.8, LENTO_HASTA: 11.55, LENTO: 0.4,
  S_FIN: 18,            // el pulso que pasa sale a los 16.4 s de la escena; luego, la cuerda quieta
  LETREROS: 12.2,       // cuando los dos pulsos ya se separaron
  QUIETO: 13.65         // el cuadro fijo: 9 s de la escena
};
// Lo que vale cada cosa, con la masa por metro y la tensión: Z = √(T μ) ∝ √μ con la misma tensión.
const Z1 = 1, Z2 = Math.sqrt(K.MU);
K.R = (Z1 - Z2) / (Z1 + Z2);          // −1/3
K.TAU = 2 * Z1 / (Z1 + Z2);           // 2/3
const VP1 = K.V1 * K.PX_M / K.LENTA;  // 50 px por segundo de la escena
const VP2 = K.V2 * K.PX_M / K.LENTA;  // 25
// La escena en el segundo t del reloj: s(t) = t − (1 − 0.4) ∫₀ᵗ W, con W la ventana de la cámara lenta.
function escenaDe(t) {
  const a = K.LENTO_DESDE, b = K.LENTO_HASTA, x = clamp(t - b);
  const I = integraSuave(t - a) + clamp(t - a - 1, 0, b - a - 1) + (x - integraSuave(x));
  return t - (1 - K.LENTO) * I;
}
const CICLO = K.S_FIN + (1 - K.LENTO) * (K.LENTO_HASTA - K.LENTO_DESDE);   // 22.65 s
const forma = u => Math.abs(u) >= K.W / 2 ? 0 : K.H * Math.cos(Math.PI * u / K.W) ** 2;
// El centro del pulso que llega, como si siguiera de largo.
const centro = s => -K.W / 2 + VP1 * s;
// La altura de la cuerda en x (hacia arriba, en px).
function altura(x, xc) {
  if (x <= K.XJ) return forma(x - xc) + K.R * forma(2 * K.XJ - x - xc);
  return K.TAU * forma(K.XJ + (x - K.XJ) * (K.V1 / K.V2) - xc);
}
// Las tres flechas: dónde están, cuánto miden y qué tanto se ven.
function flechas(xc) {
  const xr = 2 * K.XJ - xc, xt = K.XJ + (xc - K.XJ) * (K.V2 / K.V1), m = 16;
  const lejos = (izq, der, desde, hasta) => clamp((izq - desde) / m) * clamp((hasta - der) / m);
  const L1 = K.V1 * K.PX_POR_MS, L2 = K.V2 * K.PX_POR_MS;
  return [
    { cola: xc - L1 / 2, punta: xc + L1 / 2, y: K.Y0 - K.H - 12, op: lejos(xc - K.W / 2, xc + K.W / 2, 2, K.XJ - 10) },
    { cola: xr + L1 / 2, punta: xr - L1 / 2, y: K.Y0 - K.R * K.H + 12, op: lejos(xr - K.W / 2, xr + K.W / 2, 2, K.XJ - 10) },
    { cola: xt - L2 / 2, punta: xt + L2 / 2, y: K.Y0 - K.TAU * K.H - 12, op: lejos(xt - K.W / 4, xt + K.W / 4, K.XJ + 10, K.ANCHO - 2) }
  ];
}
function trazoFlecha(f) {
  const dir = Math.sign(f.punta - f.cola), base = f.punta - dir * 8;
  return `M${r2(f.cola)},${r2(f.y)}H${r2(base)}M${r2(f.punta)},${r2(f.y)}L${r2(base)},${r2(f.y - 4.5)}L${r2(base)},${r2(f.y + 4.5)}Z`;
}
function letrerosCuerda(t) {
  const arriba = sube(t, 0.3, 0.8), abajo = sube(t, K.LETREROS, 0.8), x2 = K.XJ + 12;
  return [
    { x: 12, y: 30, a: 'start', clase: 'fo-lectura', txt: `cuerda delgada: 10${NB}m/s`, op: arriba },
    { x: x2, y: 30, a: 'start', clase: 'fo-lectura', txt: `cuerda gruesa: 5${NB}m/s`, op: arriba },
    { x: 12, y: 178, a: 'start', clase: 'fo-lectura', txt: 'rebota volteado', op: abajo },
    { x: 12, y: 198, a: 'start', clase: 'fo-nombre', txt: '1/3 de la altura', op: abajo },
    { x: 12, y: 218, a: 'start', clase: 'fo-nombre', txt: '1/9 de la energía', op: abajo },
    { x: x2, y: 178, a: 'start', clase: 'fo-lectura', txt: 'pasa derecho', op: abajo },
    { x: x2, y: 198, a: 'start', clase: 'fo-nombre', txt: '2/3 de la altura', op: abajo },
    { x: x2, y: 218, a: 'start', clase: 'fo-nombre', txt: '8/9 de la energía', op: abajo }
  ];
}
const PASO_X = 2;
function trazoCuerda(xc, desde, hasta) {
  let d = '';
  for (let x = desde; x <= hasta + 1e-9; x += PASO_X) d += `${d ? 'L' : 'M'}${x},${r2(K.Y0 - altura(x, xc))}`;
  return d;
}
function cuerda(svg) {
  const g = make('g', {}, svg);
  const delgada = make('path', { class: 'fo-cuerda fo-cuerda--delgada' }, g);
  const gruesa = make('path', { class: 'fo-cuerda fo-cuerda--gruesa' }, g);
  const nudo = make('circle', { class: 'fo-nudo', cx: K.XJ, cy: K.Y0, r: 4.5 }, g);
  const fl = [0, 1, 2].map(() => make('path', { class: 'fo-flecha', display: 'none' }, g));
  const nodos = letrerosCuerda(0).map(l => make('text', { class: l.clase, x: l.x, y: l.y, 'text-anchor': l.a }, g));
  function draw(t) {
    const s = escenaDe(t % CICLO), xc = centro(s);
    delgada.setAttribute('d', trazoCuerda(xc, 0, K.XJ));
    gruesa.setAttribute('d', trazoCuerda(xc, K.XJ, K.ANCHO));
    set(nudo, { cy: K.Y0 - altura(K.XJ, xc) });
    flechas(xc).forEach((f, i) => {
      if (f.op <= 0) { fl[i].setAttribute('display', 'none'); return; }
      fl[i].removeAttribute('display');
      set(fl[i], { d: trazoFlecha(f), opacity: r2(f.op) });
    });
    letrerosCuerda(t).forEach((l, i) => {
      if (nodos[i].textContent !== l.txt) nodos[i].textContent = l.txt;
      set(nodos[i], { opacity: r2(l.op) });
    });
  }
  return relojContinuo(svg, K.QUIETO, draw);
}

/* ==================================================================
   Dos fuentes en el agua
   ================================================================== */
const FU = {
  ANCHO: 480, ALTO: 300,
  AGUA: { x0: 0, y0: 0, x1: 480, y1: 232 },
  S1: { x: 200, y: 28 }, S2: { x: 280, y: 28 },
  PX_CM: 4,
  LAMBDA: 10, FREQ: 4,  // cm y Hz
  LENTA: 4,             // cámara lenta
  DATOS: 1,             // f, λ y v
  LEYENDA: 3,           // cresta con cresta
  LINEAS: 9.5,          // las líneas quietas, cuando el agua ya está llena de ondas
  PUNTO: 12,            // P y sus dos caminos
  CUENTA: 12.5,         // la cuenta de P
  QUIETO: 15            // el cuadro fijo
};
FU.V = FU.LAMBDA * FU.FREQ;                  // 40 cm/s
const LP = FU.LAMBDA * FU.PX_CM;             // λ = 40 px
const VPX = FU.V * FU.PX_CM / FU.LENTA;      // 40 px por segundo de la escena
const PERIODO = FU.LENTA / FU.FREQ;          // una cresta cada segundo
const SEP = FU.S2.x - FU.S1.x;               // 80 px = 20 cm
// P: a 30 cm de la fuente 1 y a 35 cm de la 2, abajo de ellas.
const P = (() => {
  const d1 = 30 * FU.PX_CM, d2 = 35 * FU.PX_CM, a = (d1 * d1 - d2 * d2 + SEP * SEP) / (2 * SEP);
  return { x: FU.S1.x + a, y: FU.S1.y + Math.sqrt(d1 * d1 - a * a), d1, d2 };
})();
// Lo más lejos que llega una cresta dentro del agua.
const R_MAX = Math.max(...[FU.S1, FU.S2].flatMap(s => [[0, 0], [480, 0], [0, 232], [480, 232]].map(([x, y]) => Math.hypot(x - s.x, y - s.y)))) + 2;
const radios = t => {
  const lista = [];
  for (let k = Math.max(0, Math.floor((t - R_MAX / VPX) / PERIODO)); k * PERIODO <= t + 1e-9; k++) {
    const r = VPX * (t - k * PERIODO);
    if (r > 0.5 && r <= R_MAX) lista.push(r);
  }
  return lista;
};
const enAgua = (x, y, m = 0) => x >= FU.AGUA.x0 + m - 1e-6 && x <= FU.AGUA.x1 - m + 1e-6 && y >= FU.AGUA.y0 + m - 1e-6 && y <= FU.AGUA.y1 - m + 1e-6;
// Los arcos de una circunferencia que quedan dentro del agua: se corta en las orillas con cuentas, sin recortes.
function arcos(cx, cy, r) {
  const q = FU.AGUA, VUELTA = 2 * Math.PI, angs = [];
  const add = a => angs.push(((a % VUELTA) + VUELTA) % VUELTA);
  for (const X of [q.x0, q.x1]) { const c = (X - cx) / r; if (Math.abs(c) < 1) { const a = Math.acos(c); add(a); add(-a); } }
  for (const Y of [q.y0, q.y1]) { const s = (Y - cy) / r; if (Math.abs(s) < 1) { const a = Math.asin(s); add(a); add(Math.PI - a); } }
  const punto = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  // Dos cortes casi en el mismo lugar (la circunferencia apenas toca una orilla) cuentan como uno.
  angs.sort((a, b) => a - b);
  const cortes = angs.filter((a, i) => i === 0 || a - angs[i - 1] > 1e-6);
  if (cortes.length > 1 && cortes[0] + VUELTA - cortes[cortes.length - 1] <= 1e-6) cortes.pop();
  // Un arco de más de media vuelta se parte en dos, para que ninguno empiece y termine en el mismo punto.
  const arco = (a0, a1) => {
    if (a1 - a0 > Math.PI) return arco(a0, (a0 + a1) / 2) + arco((a0 + a1) / 2, a1);
    const [x0, y0] = punto(a0), [x1, y1] = punto(a1);
    return `M${r2(x0)},${r2(y0)}A${r2(r)},${r2(r)} 0 0 1 ${r2(x1)},${r2(y1)}`;
  };
  if (cortes.length < 2) return enAgua(...punto((cortes[0] || 0) + Math.PI)) ? arco(0, VUELTA) : '';
  let d = '';
  for (let i = 0; i < cortes.length; i++) {
    const a0 = cortes[i], a1 = i + 1 < cortes.length ? cortes[i + 1] : cortes[0] + VUELTA;
    if (a1 - a0 < 1e-4 || !enAgua(...punto((a0 + a1) / 2))) continue;
    d += arco(a0, a1);
  }
  return d;
}
// Donde una cresta de la fuente 1 cruza una de la 2: ahí el agua sube más.
function cruces(t) {
  const rs = radios(t), out = [];
  for (const ra of rs) for (const rb of rs) {
    if (Math.abs(ra - rb) > SEP + 1e-9 || ra + rb < SEP - 1e-9) continue;
    const a = (ra * ra - rb * rb + SEP * SEP) / (2 * SEP), h = Math.sqrt(Math.max(0, ra * ra - a * a));
    for (const y of h < 1e-3 ? [FU.S1.y] : [FU.S1.y - h, FU.S1.y + h]) {
      const x = FU.S1.x + a;
      if (enAgua(x, y, 3.5)) out.push({ x, y, d1: ra, d2: rb });
    }
  }
  return out;
}
// Las líneas quietas: las ramas de hipérbola con focos en las fuentes y d₂ − d₁ = ±(n + ½)λ, n = 0 y 1.
const QUIETAS = [0.5, 1.5].flatMap(k => [-1, 1].map(lado => ({ dd: lado * k * LP, k, lado })));
function trazoQuieta(q) {
  const cx = (FU.S1.x + FU.S2.x) / 2, c = SEP / 2, a = Math.abs(q.dd) / 2, b = Math.sqrt(c * c - a * a);
  // Rama cerca de la fuente 1 (d₂ − d₁ > 0, a la izquierda) o de la 2. Va de la orilla de arriba a la de abajo.
  const u0 = Math.asinh((FU.AGUA.y0 - FU.S1.y) / b), u1 = Math.asinh((FU.AGUA.y1 - FU.S1.y) / b), n = 160;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = u0 + (u1 - u0) * i / n;
    pts.push([cx - Math.sign(q.dd) * a * Math.cosh(u), FU.S1.y + b * Math.sinh(u)]);
  }
  return pts;
}
const PUNTOS_QUIETOS = QUIETAS.map(trazoQuieta);
function letrerosFuentes(t) {
  return [
    { x: 12, y: 254, a: 'start', clase: 'fo-lectura', txt: `f = 4${NB}Hz · λ = 10${NB}cm · v = λf = 40${NB}cm/s`, op: sube(t, FU.DATOS, 0.8) },
    { x: 28, y: 274, a: 'start', clase: 'fo-nombre', txt: 'cresta con cresta: sube', op: sube(t, FU.LEYENDA, 0.8) },
    { x: 266, y: 274, a: 'start', clase: 'fo-nombre', txt: 'cresta con valle: quieta', op: sube(t, FU.LINEAS, 1) },
    { x: 12, y: 294, a: 'start', clase: 'fo-lectura', txt: `En P: Δd = 35 − 30 = 5${NB}cm = λ/2: quieta`, op: sube(t, FU.CUENTA, 0.8) },
    { x: r2(P.x + 9), y: r2(P.y + 15), a: 'start', clase: 'fo-lectura fo-sobre-agua', txt: 'P', op: sube(t, FU.PUNTO, 0.8) }
  ];
}
function fuentes(svg) {
  const g = make('g', {}, svg), q = FU.AGUA;
  make('rect', { class: 'fo-agua', x: q.x0, y: q.y0, width: q.x1 - q.x0, height: q.y1 - q.y0 }, g);
  const crestas = [FU.S1, FU.S2].map(() => make('path', { class: 'fo-cresta' }, g));
  const quietas = make('path', { class: 'fo-quieta', d: PUNTOS_QUIETOS.map(p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)},${r2(y)}`).join('')).join(''), opacity: 0 }, g);
  const puntos = Array.from({ length: 140 }, () => make('circle', { class: 'fo-suma', r: 3, display: 'none' }, g));
  const caminos = make('path', { class: 'fo-camino', d: `M${FU.S1.x},${FU.S1.y}L${r2(P.x)},${r2(P.y)}L${FU.S2.x},${FU.S2.y}`, opacity: 0 }, g);
  [FU.S1, FU.S2].forEach(s => make('circle', { class: 'fo-fuente', cx: s.x, cy: s.y, r: 4.5 }, g));
  const punto = make('circle', { class: 'fo-punto', cx: P.x, cy: P.y, r: 5, opacity: 0 }, g);
  const muestra = make('circle', { class: 'fo-suma', cx: 18, cy: 270, r: 3.5, opacity: 0 }, g);
  const raya = make('path', { class: 'fo-quieta', d: 'M238,270H258', opacity: 0 }, g);
  const nodos = letrerosFuentes(0).map(l => make('text', { class: l.clase, x: l.x, y: l.y, 'text-anchor': l.a }, g));
  function draw(t) {
    const rs = radios(t);
    [FU.S1, FU.S2].forEach((s, i) => crestas[i].setAttribute('d', rs.map(r => arcos(s.x, s.y, r)).join('')));
    const cs = cruces(t);
    puntos.forEach((c, i) => {
      if (i >= cs.length) { if (!c.hasAttribute('display')) c.setAttribute('display', 'none'); return; }
      c.removeAttribute('display');
      set(c, { cx: cs[i].x, cy: cs[i].y });
    });
    const ls = letrerosFuentes(t);
    set(quietas, { opacity: r2(sube(t, FU.LINEAS, 1)) });
    set(caminos, { opacity: r2(sube(t, FU.PUNTO, 0.8)) });
    set(punto, { opacity: r2(sube(t, FU.PUNTO, 0.8)) });
    set(muestra, { opacity: ls[1].op });
    set(raya, { opacity: ls[2].op });
    ls.forEach((l, i) => {
      if (nodos[i].textContent !== l.txt) nodos[i].textContent = l.txt;
      set(nodos[i], { opacity: r2(l.op) });
    });
  }
  return relojContinuo(svg, FU.QUIETO, draw);
}

/* ---------------- Reloj de cada escena ---------------- */
function enganches(svg, empieza) {
  const raiz = svg.closest('.fo-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
}
function relojContinuo(svg, quieto, draw) {
  let t = 0;
  function empieza() { t = reducedMotion.matches ? quieto : 0; draw(t); }
  enganches(svg, empieza);
  empieza();
  return {
    // El reloj, redondeado al microsegundo: a los 15 s de animación se dibuja lo mismo que en el cuadro fijo de 15 s.
    update(dt) { t = Math.round((t + dt) * 1e6) / 1e6; draw(t); },
    still() { t = quieto; draw(t); }
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
// Lo que mide un letrero, en px de la escena, con la letra del celular (13 px), la más grande que usa: las letras
// y las cifras miden unos 0.6 em; el espacio y los signos angostos, 0.3.
const FS = 13;
const anchoDe = s => [...s].reduce((w, ch) => w + (/[\s,.:; ]/.test(ch) ? 0.3 : 0.6), 0) * FS;
function cajaTexto(x, y, txt, ancla = 'start') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.22 * FS, txt };
}
const seEncima = (a, b, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;
const dentro = (c, w, h) => c.x0 >= 0 && c.x1 <= w && c.y0 >= 0 && c.y1 <= h;

const PRUEBA = (() => {
  const error = msg => { throw new Error('fenomenos-ondas: ' + msg); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // ---- La cuerda ----
  // Con 4 veces la masa por metro y la misma tensión, la mitad de rapidez; r = −1/3 y τ = 2/3; la energía, 1/9 + 8/9.
  if (!cerca(K.V1 / Math.sqrt(K.MU), K.V2) || !cerca(VP2, VP1 / 2)) error('la gruesa no va a la mitad de rapidez');
  if (!cerca(K.R, -1 / 3) || !cerca(K.TAU, 2 / 3) || !cerca(1 + K.R, K.TAU) || !cerca(1 - K.R, 2 * K.TAU)) error('r y τ no son −1/3 y 2/3');
  const eR = K.R * K.R, eT = (Z2 / Z1) * K.TAU * K.TAU;
  if (!cerca(eR, 1 / 9) || !cerca(eT, 8 / 9) || !cerca(eR + eT, 1)) error('la energía no se reparte en 1/9 y 8/9');
  // El reloj: continuo, sin detenerse, y el ciclo dura lo que dice.
  if (!cerca(escenaDe(CICLO), K.S_FIN, 1e-6) || !cerca(escenaDe(K.QUIETO), 9, 1e-6) || !cerca(CICLO, 22.65, 1e-6)) error('el reloj de la cuerda no cuadra');
  for (let i = 1; i <= 2400; i++) {
    const t = i / 100, ds = escenaDe(t) - escenaDe(t - 0.01);
    if (ds < 0.01 * K.LENTO - 1e-9 || ds > 0.01 + 1e-9) error(`a los ${t} s el reloj de la cuerda se detiene o se acelera de más`);
  }
  // En el nudo, la altura y la pendiente de los dos lados coinciden, en todo el paso del pulso.
  for (let xc = 150; xc <= 340; xc += 0.5) {
    const e = 1e-4, izq = altura(K.XJ, xc), der = altura(K.XJ + e, xc);
    if (!cerca(izq, der, 0.02)) error('la cuerda se rompe en el nudo');
    const pi = (altura(K.XJ, xc) - altura(K.XJ - e, xc)) / e, pd = (altura(K.XJ + e, xc) - altura(K.XJ, xc)) / e;
    if (!cerca(pi, pd, 0.05)) error('la cuerda se dobla en el nudo');
  }
  // En el cuadro fijo: el que rebota, volteado y con 1/3 de la altura, de 1 m; el que pasa, derecho, con 2/3, de 0.5 m.
  {
    const xc = centro(escenaDe(K.QUIETO));
    let min = 0, max = 0, ancho1 = 0, ancho2 = 0;
    for (let x = 0; x <= K.ANCHO; x += 0.5) {
      const y = altura(x, xc);
      if (x <= K.XJ) { min = Math.min(min, y); if (y < -1e-9) ancho1 += 0.5; if (y > 1e-9) error('a la izquierda queda algo hacia arriba'); }
      else { max = Math.max(max, y); if (y > 1e-9) ancho2 += 0.5; if (y < -1e-9) error('a la derecha queda algo hacia abajo'); }
    }
    if (!cerca(min, -K.H / 3) || !cerca(max, 2 * K.H / 3)) error(`las alturas son ${min} y ${max}`);
    if (Math.abs(ancho1 - K.W) > 1 || Math.abs(ancho2 - K.W / 2) > 1) error(`los largos son ${ancho1} y ${ancho2} px`);
  }
  // Las flechas: 40 px para 10 m/s y 20 px para 5 m/s, con la punta hacia donde va su pulso.
  for (let s = 0; s <= K.S_FIN; s += 0.05) {
    const [a, b, c] = flechas(centro(s));
    if (!cerca(a.punta - a.cola, 40) || !cerca(b.punta - b.cola, -40) || !cerca(c.punta - c.cola, 20)) error('una flecha no mide lo que debe');
    for (const f of [a, b, c]) if (f.op > 0 && (Math.min(f.cola, f.punta) < 0 || Math.max(f.cola, f.punta) > K.ANCHO)) error('una flecha se sale');
  }
  // La cuerda se queda en su franja, y los letreros y las flechas no la tocan.
  const franja = { x0: 0, x1: K.ANCHO, y0: K.Y0 - K.H - 2, y1: K.Y0 + K.H / 3 + 2 };
  const flechaCaja = f => ({ x0: Math.min(f.cola, f.punta), x1: Math.max(f.cola, f.punta), y0: f.y - 5.6, y1: f.y + 5.6 });
  for (let t = 0; t <= CICLO + 1; t += 0.05) {
    const xc = centro(escenaDe(t % CICLO));
    for (let x = 0; x <= K.ANCHO; x += 4) { const y = K.Y0 - altura(x, xc); if (y < franja.y0 || y > franja.y1) error('la cuerda se sale de su franja'); }
    const ls = letrerosCuerda(t).filter(l => l.op > 0).map(l => cajaTexto(l.x, l.y, l.txt, l.a));
    const fs = flechas(xc).filter(f => f.op > 0).map(flechaCaja);
    for (const c of ls.concat(fs)) if (!dentro(c, K.ANCHO, K.ALTO)) error(`«${c.txt || 'una flecha'}» sale del cuadro`);
    for (let i = 0; i < ls.length; i++) {
      if (seEncima(ls[i], franja, 2)) error(`«${ls[i].txt}» toca la cuerda`);
      for (let j = i + 1; j < ls.length; j++) if (seEncima(ls[i], ls[j], 2)) error(`«${ls[i].txt}» se encima con «${ls[j].txt}»`);
      for (const f of fs) if (seEncima(ls[i], f, 2)) error(`una flecha toca «${ls[i].txt}»`);
    }
    // Cada flecha, afuera de la cuerda: arriba de su pulso o abajo del que rebota.
    for (const f of flechas(xc).filter(f => f.op > 0)) {
      const c = flechaCaja(f);
      for (let x = Math.floor(c.x0); x <= c.x1; x++) { const y = K.Y0 - altura(x, xc); if (y > c.y0 - 2 && y < c.y1 + 2) error('una flecha toca la cuerda'); }
    }
  }
  // ---- Las dos fuentes ----
  if (!cerca(FU.LAMBDA * FU.FREQ, FU.V) || !cerca(LP, VPX * PERIODO)) error('v = λf no cuadra en el agua');
  if (!cerca(Math.hypot(P.x - FU.S1.x, P.y - FU.S1.y) / FU.PX_CM, 30) || !cerca(Math.hypot(P.x - FU.S2.x, P.y - FU.S2.y) / FU.PX_CM, 35)) error('P no está a 30 cm y a 35 cm');
  if (!enAgua(P.x, P.y, 10)) error('P no está en el agua');
  PUNTOS_QUIETOS.forEach((pts, i) => pts.forEach(([x, y]) => {
    const dd = Math.hypot(x - FU.S2.x, y - FU.S2.y) - Math.hypot(x - FU.S1.x, y - FU.S1.y);
    if (!cerca(dd, QUIETAS[i].dd, 1e-6)) error('una línea quieta no cumple Δd = (n + ½)λ');
    if (!enAgua(x, y)) error('una línea quieta se sale del agua');
  }));
  // P, en la línea quieta de Δd = +λ/2.
  if (!cerca(P.d2 - P.d1, LP / 2)) error('Δd en P no es λ/2');
  for (const t of [1.3, 4.7, 8.2, 15, 31.6]) {
    const rs = radios(t);
    for (let i = 1; i < rs.length; i++) if (!cerca(rs[i - 1] - rs[i], LP, 1e-6)) error('las crestas no están a λ');
    for (const c of cruces(t)) {
      const d1 = Math.hypot(c.x - FU.S1.x, c.y - FU.S1.y), d2 = Math.hypot(c.x - FU.S2.x, c.y - FU.S2.y), n = (d2 - d1) / LP;
      if (!cerca(d1, c.d1, 1e-6) || !cerca(d2, c.d2, 1e-6) || !cerca(n, Math.round(n), 1e-6)) error('un cruce no es de cresta con cresta');
    }
    if (cruces(t).length > 140) error('faltan puntos para los cruces');
  }
  // Los letreros: dentro del cuadro y sin encimarse; los de abajo, fuera del agua.
  for (let t = 0; t <= FU.QUIETO + 1; t += 0.25) {
    const ls = letrerosFuentes(t).filter(l => l.op > 0).map(l => cajaTexto(l.x, l.y, l.txt, l.a));
    const formas = [{ x0: 14.5, x1: 21.5, y0: 266.5, y1: 273.5, txt: 'la muestra' }, { x0: 237, x1: 259, y0: 268.9, y1: 271.1, txt: 'la raya' },
      { x0: P.x - 6, x1: P.x + 6, y0: P.y - 6, y1: P.y + 6, txt: 'P' }];
    for (let i = 0; i < ls.length; i++) {
      if (!dentro(ls[i], FU.ANCHO, FU.ALTO)) error(`«${ls[i].txt}» sale del cuadro`);
      if (ls[i].txt !== 'P' && ls[i].y0 < FU.AGUA.y1 + 4) error(`«${ls[i].txt}» queda en el agua`);
      for (let j = i + 1; j < ls.length; j++) if (seEncima(ls[i], ls[j], 2)) error(`«${ls[i].txt}» se encima con «${ls[j].txt}»`);
      for (const f of formas) if (seEncima(ls[i], f, 1)) error(`«${ls[i].txt}» toca ${f.txt}`);
    }
    // La letra P no toca las líneas quietas ni los caminos.
    const cp = cajaTexto(P.x + 9, P.y + 15, 'P');
    for (const pts of PUNTOS_QUIETOS) for (const [x, y] of pts) if (x > cp.x0 - 2 && x < cp.x1 + 2 && y > cp.y0 - 2 && y < cp.y1 + 2) error('la P toca una línea quieta');
  }
  return { r: K.R, tau: K.TAU, energia: [eR, eT], ciclo: CICLO, P: [r2(P.x), r2(P.y)] };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { 'fo-cuerda': cuerda, 'fo-fuentes': fuentes };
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
// Para las pruebas: las medidas, las cuentas y lo que dice cada letrero en cada instante.
window.__fenomenos = { K, FU, P, LP, VPX, PERIODO, CICLO, escenaDe, centro, altura, forma, flechas, letrerosCuerda, radios, cruces, QUIETAS, PUNTOS_QUIETOS, letrerosFuentes, arcos, cajaTexto, PRUEBA };
