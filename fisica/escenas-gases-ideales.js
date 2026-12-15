/* Escenas de «Los gases ideales» (Física, semana 28). Mismo contrato que las demás escenas de Tercial: cada escena es
   { update(dt), still() }; el reloj compartido sólo la avanza cuando está a la vista y, con movimiento reducido,
   dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve a empezar.
   Este módulo atiende dos escenas: data-escena-fisica="boyle" y data-escena-fisica="gay-lussac".

   Las dos muestran el mismo gas: un cilindro con émbolo y 30 partículas que vuelan al azar, con un medidor de presión
   (conectado por un tubo al fondo), un termómetro y una escala de volumen. El termómetro es de escuadra: entra por la
   pared derecha, abajo (por arriba no puede: el émbolo se mueve), con el bulbo dentro del gas, y sube por fuera, donde
   se lee. Así mide el gas que toca. Las partículas chocan con el bulbo y con el tubo como con una pared. Empiezan igual:
   3 L, 1 atm y 27 °C = 300 K. Las lecturas cumplen PV/T = 0.01 atm·L/K en todo momento.
   · Con la temperatura fija (Boyle): el émbolo baja de 3 L a 2 L y luego a 1.5 L. La temperatura no cambia: el
     émbolo no acelera ni frena a ninguna partícula (rebota en él como en una pared quieta), pero chocan más seguido.
     P = 3/V: 1 atm, 1.5 atm y 2 atm. A la mitad del volumen, el doble de presión.
   · Con el volumen fijo (Gay-Lussac): dos pernos detienen el émbolo en 3 L y una flama calienta el gas de 300 K a
     450 K y luego a 600 K (27, 177 y 327 °C). La energía cinética del gas es proporcional a los kelvin: todas las
     velocidades crecen en la misma proporción, √(T₂/T₁); al doble de kelvin, ≈ 1.41 veces más rápido. P = T/300:
     1 atm, 1.5 atm y 2 atm. Al doble de kelvin, el doble de presión.

   ---------------- Cómo se mueven las partículas ----------------
   Discos de 3 px de radio, de la misma masa, con choques elásticos entre ellos y contra las paredes: cada choque se
   resuelve en el instante exacto en que se tocan, así que nada atraviesa nada ni se enciman. En las paredes y el
   fondo rebotan con el mismo ángulo con que llegan. El tiempo avanza en pasos fijos de 1/240 s: lo que se ve en el
   segundo t es siempre lo mismo, con cualquier reloj. Sólo se usan +, −, ×, ÷ y raíz cuadrada (y un sorteo con
   enteros), operaciones que dan el mismo resultado en todos los navegadores.
   El termómetro, dentro del gas, es un círculo (el bulbo) y una franja (el tubo, hasta la pared): la partícula que
   llega al bulbo rebota como en un espejo curvo (se invierte su velocidad a lo largo de la línea que une los centros) y
   la que llega al tubo, como en el fondo; tampoco cambia su rapidez. Ninguna empieza encima de él.
   El émbolo de Boyle no cambia la rapidez de nadie: la partícula que lo alcanza rebota como en una pared quieta; si
   así no se despegara de él (porque va casi de lado o hacia abajo, más despacio que el émbolo), sale con la misma
   rapidez y la menor desviación posible, apenas más rápido hacia abajo que el émbolo. Al final de cada paso, la
   suma de los cuadrados de las velocidades se ajusta a la que pide la temperatura (proporcional a los kelvin): con
   T fija no cambia nada; al calentar, todas las velocidades crecen en la misma proporción.
   Todo se comprueba al cargar (ver «Se comprueba al cargar»); la simulación completa, de paso en paso, se comprueba
   fuera del navegador (scratch/semana-28/gi-prueba-escena.mjs). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
// Arranca y frena con suavidad; es un polinomio, así que da lo mismo en todos los navegadores.
const suave = x => { const c = clamp(x); return c * c * (3 - 2 * c); };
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
   Las medidas de la escena (viewBox 480 × 300)
   ================================================================== */
const C = {
  X0: 175, X1: 295,        // las paredes del cilindro, por dentro
  PISO: 250,               // el fondo, por dentro
  BORDE: 40,               // la boca del cilindro
  PARED: 5,                // el grueso de las paredes
  LITRO: 60,               // cada litro, 60 px de alto
  GROSOR: 12,              // el émbolo
  VASTAGO: 39,             // del émbolo al mango
  RP: 3,                   // el radio de cada partícula
  N: 30,                   // las partículas: siempre las mismas
  H: 1 / 240,              // el paso de la simulación, en s
  VRMS: 55,                // a 300 K, la rapidez cuadrática media, en px/s
  DESPEGA: 2,              // cuánto más rápido que el émbolo sale la que se desvía, en px/s
  // El termómetro en escuadra: de pie en x (por fuera), acostado en y (cruza la pared), con el bulbo en bulboX
  // (dentro del gas) y el doblez de radio curva; 0 °C en cero y porGrado px por grado.
  TERMO: { x: 309, y: 232, bulboX: 281, r: 6.5, curva: 9, cero: 220, porGrado: 0.4, tope: 74, ancho: 10 },
  MEDIDOR: { cx: 437, cy: 88, r: 30 },
  TUBO: [[437, 118], [437, 284], [283, 284], [283, 255]],
  PERNOS: [[168, 183], [287, 302]],
  MECHERO: { x: 235, base: 296 }
};
const cara = V => C.PISO - C.LITRO * V;            // la cara de abajo del émbolo con V litros
const yTermo = gradosC => C.TERMO.cero - C.TERMO.porGrado * gradosC;
// Lo que ocupa el termómetro dentro del gas, para los choques: el bulbo y el tubo, con el medio grueso de su borde
// (1.5 px), más el radio de la partícula. DB: distancia del centro del bulbo; DW: del eje del tubo.
const TB = { cx: C.TERMO.bulboX, cy: C.TERMO.y, DB: C.TERMO.r + 0.75 + C.RP, DW: C.TERMO.ancho / 2 + 0.75 + C.RP };
TB.DB2 = TB.DB * TB.DB;
// ¿Una partícula con centro en (px, py) toca el termómetro (o queda a menos de m px)?
const tocaTermo = (px, py, m = 0) => Math.hypot(px - TB.cx, py - TB.cy) < TB.DB + m || (px >= TB.cx && Math.abs(py - TB.cy) < TB.DW + m);
// Cuánto tiene que alejarse del eje del termómetro, hacia arriba o hacia abajo, una partícula en px.
const holguraTermo = px => Math.max(px >= TB.cx ? TB.DW : 0, Math.abs(px - TB.cx) < TB.DB ? Math.sqrt(TB.DB2 - (px - TB.cx) ** 2) : 0);
// El contorno del tubo en escuadra (sin el bulbo) y el de su columna, de medio ancho h, hasta la altura yt.
function tuboEscuadra(tm) {
  const w = tm.ancho / 2, R = tm.curva, xe = tm.x, ye = tm.y;
  return `M${tm.bulboX},${ye - w}H${xe - R}A${R - w},${R - w} 0 0 0 ${xe - w},${ye - R}V${tm.tope + w}` +
    `A${w},${w} 0 0 1 ${xe + w},${tm.tope + w}V${ye - R}A${R + w},${R + w} 0 0 1 ${xe - R},${ye + w}H${tm.bulboX}Z`;
}
function columnaEscuadra(tm, yt, h = 2) {
  const R = tm.curva, xe = tm.x, ye = tm.y;
  return `M${tm.bulboX},${ye - h}H${xe - R}A${R - h},${R - h} 0 0 0 ${xe - h},${ye - R}V${r2(yt)}H${xe + h}` +
    `V${ye - R}A${R + h},${R + h} 0 0 1 ${xe - R},${ye + h}H${tm.bulboX}Z`;
}
// El medidor va de 0 atm (abajo a la izquierda) a 3 atm (abajo a la derecha): 80° por atm; 1.5 atm, hacia arriba.
const anguloAguja = P => (210 - 80 * P) * Math.PI / 180;

/* ==================================================================
   Los números: el mismo gas en las dos escenas
   ================================================================== */
const PV_T = 0.01;                                   // atm·L/K: 1 atm × 3 L / 300 K
const presion = (V, T) => PV_T * T / V;
const fmt = v => String(Math.round(v * 100) / 100);
const con = (v, u) => fmt(v) + NB + u;

// Con la temperatura fija: el émbolo baja de 3 L a 2 L (de los 3 s a los 9 s) y a 1.5 L (de los 13 s a los 17 s).
const A = {
  QUIETO: 20,
  V: t => 3 - suave((t - 3) / 6) - 0.5 * suave((t - 13) / 4),
  T: () => 300,
  // Las lecturas que cambian se apagan mientras el émbolo baja y vuelven al pararse.
  CAMBIAN: [[0.6, 2.6], [9.2, 12.6], [17.2, Infinity]],
  FIJAS: [[0.6, Infinity]],
  FLAMA: []
};
// Con el volumen fijo: la flama calienta de 300 K a 450 K (de los 3.5 s a los 9.5 s) y a 600 K (de los 14 s a los 20 s).
const B = {
  QUIETO: 23,
  V: () => 3,
  T: t => 300 + 150 * suave((t - 3.5) / 6) + 150 * suave((t - 14) / 6),
  CAMBIAN: [[0.6, 3.1], [9.7, 13.6], [20.2, Infinity]],
  FIJAS: [[0.6, Infinity]],
  FLAMA: [[3, 9.5], [13.5, 20]]
};
const LINEAS = { A, B };
const ventanas = (t, lista, fade = 0.4) => lista.reduce((m, [a, b]) => Math.max(m, Math.min(sube(t, a, fade), 1 - sube(t, b, fade))), 0);
const flama = (cual, t) => ventanas(t, LINEAS[cual].FLAMA, 0.5);

/* ==================================================================
   La simulación
   ================================================================== */
// Un sorteo con enteros (mulberry32): da los mismos números en todos los navegadores.
function sorteo(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Las rapideces de un gas en un plano se reparten así (distribución de Rayleigh): estos son sus 30 cuantiles, en
// múltiplos de σ. Se barajan y se ajustan para que la rapidez cuadrática media sea C.VRMS.
const CUANTILES = [0.183, 0.320, 0.417, 0.498, 0.570, 0.636, 0.699, 0.759, 0.816, 0.873, 0.928, 0.983, 1.038, 1.093,
  1.149, 1.206, 1.264, 1.323, 1.385, 1.449, 1.517, 1.588, 1.665, 1.749, 1.842, 1.948, 2.073, 2.229, 2.448, 2.862];
// La misma semilla en las dos: empiezan con el mismo gas. Con ésta, en Boyle ninguna partícula es más lenta que el
// émbolo cuando la alcanza (lo revisa gi-prueba-escena.mjs).
const SEMILLA = { A: 103, B: 103 };
const sumaObjetivo = T => C.N * C.VRMS * C.VRMS * T / 300;   // Σv² que corresponde a T kelvin

function nuevoEstado(cual) {
  const az = sorteo(SEMILLA[cual]);
  const n = C.N, x = new Float64Array(n), y = new Float64Array(n), vx = new Float64Array(n), vy = new Float64Array(n);
  // Repartidas en una cuadrícula de 5 × 6 dentro de los 3 L, cada una en un lugar al azar de su casilla.
  const cx = (C.X1 - C.X0) / 5, cy = (C.PISO - cara(3)) / 6, m = C.RP + 1;
  for (let i = 0; i < n; i++) {
    const col = i % 5, fila = (i - col) / 5;
    x[i] = C.X0 + cx * col + m + (cx - 2 * m) * az();
    y[i] = cara(3) + cy * fila + m + (cy - 2 * m) * az();
    // La que caería encima del termómetro se baja (o se sube) lo justo para no tocarlo, y 1 px más.
    if (tocaTermo(x[i], y[i], 1)) y[i] = TB.cy + (y[i] >= TB.cy ? 1 : -1) * (holguraTermo(x[i]) + 1);
  }
  const rap = CUANTILES.slice();
  for (let i = rap.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [rap[i], rap[j]] = [rap[j], rap[i]]; }
  for (let i = 0; i < n; i++) {
    // Una dirección al azar con puras sumas y divisiones: ((1 − s²)/(1 + s²), 2s/(1 + s²)) es un vector unitario.
    const s = 2 * az() - 1, d = 1 + s * s, signo = az() < 0.5 ? -1 : 1;
    vx[i] = signo * rap[i] * (1 - s * s) / d;
    vy[i] = signo * rap[i] * 2 * s / d;
  }
  const e = { cual, k: 0, x, y, vx, vy, desvios: 0, arrastres: 0, maxVueltas: 0, golpesEmbolo: 0, impulsoEmbolo: 0, golpesPared: 0, golpesTermo: 0 };
  ajusta(e, LINEAS[cual].T(0));
  return e;
}
// Al final de cada paso: Σv² se ajusta a la que pide la temperatura. Con T fija el factor es 1 (salvo el último
// decimal); al calentar, todas las velocidades crecen en la misma proporción.
function ajusta(e, T) {
  let s = 0;
  for (let i = 0; i < C.N; i++) s += e.vx[i] * e.vx[i] + e.vy[i] * e.vy[i];
  const f = Math.sqrt(sumaObjetivo(T) / s);
  for (let i = 0; i < C.N; i++) { e.vx[i] *= f; e.vy[i] *= f; }
}
const D2 = 4 * C.RP * C.RP;
// Un paso de 1/240 s: se busca el primer choque, todos avanzan hasta él, se resuelve, y así hasta completar el paso.
function paso(e) {
  const linea = LINEAS[e.cual], t0 = e.k * C.H, t1 = (e.k + 1) * C.H;
  const ya = cara(linea.V(t0)), yb = cara(linea.V(t1)), u = (yb - ya) / C.H;   // el émbolo, en px/s (+ hacia abajo)
  const { x, y, vx, vy } = e, n = C.N;
  const izq = C.X0 + C.RP, der = C.X1 - C.RP, fondo = C.PISO - C.RP;
  let hecho = 0, vueltas = 0;
  for (;;) {
    const resto = C.H - hecho, techo = ya + u * hecho + C.RP;
    let dt = resto, tipo = 0, a = -1, b = -1, c;
    for (let i = 0; i < n; i++) {
      if (vx[i] < 0) { c = (izq - x[i]) / vx[i]; if (c < dt) { dt = c; tipo = 1; a = i; } }
      else if (vx[i] > 0) { c = (der - x[i]) / vx[i]; if (c < dt) { dt = c; tipo = 1; a = i; } }
      if (vy[i] > 0) { c = (fondo - y[i]) / vy[i]; if (c < dt) { dt = c; tipo = 2; a = i; } }
      const rel = vy[i] - u;
      if (rel < 0) { c = (techo - y[i]) / rel; if (c < dt) { dt = c; tipo = 3; a = i; } }
      // El termómetro: el bulbo (tipo 5) y las caras de arriba y de abajo del tubo, del bulbo a la pared (tipo 6).
      const ex = x[i] - TB.cx, ey = y[i] - TB.cy, eb = ex * vx[i] + ey * vy[i];
      if (eb < 0) {
        const ev = vx[i] * vx[i] + vy[i] * vy[i], ec = ex * ex + ey * ey - TB.DB2, ed = eb * eb - ev * ec;
        if (ed >= 0) { c = ec <= 0 ? 0 : (-eb - Math.sqrt(ed)) / ev; if (c < dt) { dt = c; tipo = 5; a = i; } }
      }
      if (vy[i] > 0 && ey <= -TB.DW + 1e-6) { c = (-TB.DW - ey) / vy[i]; if (x[i] + vx[i] * c >= TB.cx && c < dt) { dt = c; tipo = 6; a = i; } }
      else if (vy[i] < 0 && ey >= TB.DW - 1e-6) { c = (TB.DW - ey) / vy[i]; if (x[i] + vx[i] * c >= TB.cx && c < dt) { dt = c; tipo = 6; a = i; } }
      for (let j = i + 1; j < n; j++) {
        const dx = x[j] - x[i], dy = y[j] - y[i], wx = vx[j] - vx[i], wy = vy[j] - vy[i];
        const bb = dx * wx + dy * wy;
        if (bb >= 0) continue;                       // se alejan
        const ww = wx * wx + wy * wy, cc = dx * dx + dy * dy - D2, disc = bb * bb - ww * cc;
        if (disc < 0) continue;                      // no se alcanzan
        c = cc <= 0 ? 0 : (-bb - Math.sqrt(disc)) / ww;
        if (c < dt) { dt = c; tipo = 4; a = i; b = j; }
      }
    }
    if (dt < 0) dt = 0;
    for (let i = 0; i < n; i++) { x[i] += vx[i] * dt; y[i] += vy[i] * dt; }
    hecho += dt;
    if (tipo === 0) break;
    if (tipo === 1) { vx[a] = -vx[a]; e.golpesPared++; }
    else if (tipo === 2) { vy[a] = -vy[a]; e.golpesPared++; }
    else if (tipo === 3) {
      const antes = vy[a];
      if (u <= 0 || -vy[a] >= u + C.DESPEGA) vy[a] = -vy[a];      // como en una pared quieta
      else {
        const v2 = vx[a] * vx[a] + vy[a] * vy[a], sale = u + C.DESPEGA;
        if (v2 > sale * sale) {                                    // la misma rapidez, la menor desviación
          const lado = Math.sqrt(v2 - sale * sale);
          vx[a] = vx[a] < 0 ? -lado : lado;
          vy[a] = sale;
          e.desvios++;
        } else { vy[a] = sale; e.arrastres++; }                  // más lenta que el émbolo: la empuja
      }
      e.golpesEmbolo++;
      e.impulsoEmbolo += vy[a] - antes;
    } else if (tipo === 5) {
      // En el bulbo: se invierte la componente de la velocidad sobre la línea que une los centros.
      const dx = x[a] - TB.cx, dy = y[a] - TB.cy, d = Math.sqrt(dx * dx + dy * dy), nx = dx / d, ny = dy / d;
      const p = vx[a] * nx + vy[a] * ny;
      vx[a] -= 2 * p * nx; vy[a] -= 2 * p * ny; e.golpesTermo++;
    } else if (tipo === 6) { vy[a] = -vy[a]; e.golpesTermo++; }
    else {
      // Choque elástico entre dos de la misma masa: intercambian la componente de su velocidad sobre la línea
      // que une sus centros (que en el choque mide 2 radios).
      const nx = (x[b] - x[a]) / (2 * C.RP), ny = (y[b] - y[a]) / (2 * C.RP);
      const p = (vx[b] - vx[a]) * nx + (vy[b] - vy[a]) * ny;
      vx[a] += p * nx; vy[a] += p * ny; vx[b] -= p * nx; vy[b] -= p * ny;
    }
    if (++vueltas > 400) break;                                    // no pasa (lo revisa la prueba)
  }
  if (vueltas > e.maxVueltas) e.maxVueltas = vueltas;
  e.k++;
  ajusta(e, linea.T(t1));
}
function copia(e) {
  return { ...e, x: Float64Array.from(e.x), y: Float64Array.from(e.y), vx: Float64Array.from(e.vx), vy: Float64Array.from(e.vy) };
}
// Para las pruebas: corre la escena desde el principio hasta el paso k, avisando en cada paso.
function simula(cual, k, alPaso) {
  const e = nuevoEstado(cual);
  while (e.k < k) { paso(e); if (alPaso) alPaso(e); }
  return e;
}

/* ==================================================================
   Los letreros
   ================================================================== */
function letreros(cual, t) {
  const L = LINEAS[cual], V = L.V(t), T = L.T(t), yc = cara(V), yt = yTermo(T - 273);
  const cambia = ventanas(t, L.CAMBIAN), fija = ventanas(t, L.FIJAS);
  const opV = cual === 'A' ? cambia : fija, opT = cual === 'A' ? fija : cambia;
  return [
    { txt: 'P = ' + con(presion(V, T), 'atm'), x: C.MEDIDOR.cx, y: 46, a: 'middle', clase: 'gi-lectura', op: cambia },
    { txt: 'V = ' + con(V, 'L'), x: 156, y: yc + 4, a: 'end', clase: 'gi-lectura', op: opV },
    { txt: 'T = ' + con(T, 'K'), x: 326, y: yt + 4, a: 'start', clase: 'gi-lectura', op: opT },
    { txt: con(T - 273, '°C'), x: 326, y: yt + 19, a: 'start', clase: 'gi-nombre', op: opT }
  ];
}

/* ==================================================================
   Las piezas
   ================================================================== */
function cilindro(svg, cual) {
  const g = make('g', {}, svg), m = C.PARED / 2;
  make('path', { class: 'gi-tubo', d: 'M' + C.TUBO.map(p => p.join(',')).join('L') }, g);
  make('path', { class: 'gi-pared', d: `M${C.X0 - m},${C.BORDE}V${C.PISO + m}H${C.X1 + m}V${C.BORDE}` }, g);
  // La escala de volumen: cada medio litro; los litros enteros, más largos.
  let d = '';
  for (let k = 0; k <= 7; k++) { const yk = C.PISO - 30 * k; d += `M${k % 2 ? 165 : 161},${yk}H${C.X0 - C.PARED}`; }
  make('path', { class: 'gi-marca', d }, g);
  // El termómetro en escuadra: el bulbo dentro del gas, el tubo cruza la pared y sube por fuera; la columna sale
  // del bulbo y sube con la temperatura.
  const tm = C.TERMO, w = tm.ancho;
  make('path', { class: 'gi-termo-tubo', d: tuboEscuadra(tm) }, g);
  make('circle', { class: 'gi-termo-bulbo', cx: tm.bulboX, cy: tm.y, r: tm.r }, g);
  const columna = make('path', { class: 'gi-termo-columna', d: columnaEscuadra(tm, yTermo(27)) }, g);
  let dt = '';
  for (let k = 0; k <= 7; k++) { const yk = yTermo(50 * k); dt += `M${tm.x + w / 2 + 2},${yk}H${tm.x + w / 2 + 7}`; }
  make('path', { class: 'gi-marca', d: dt }, g);
  // El medidor de presión: de 0 a 3 atm, con una marca cada media atmósfera.
  const md = C.MEDIDOR;
  make('circle', { class: 'gi-medidor', cx: md.cx, cy: md.cy, r: md.r }, g);
  let dm = '';
  for (let k = 0; k <= 6; k++) {
    const a = anguloAguja(k / 2), r0 = k % 2 ? md.r - 6 : md.r - 9, r1 = md.r - 3;
    dm += `M${r2(md.cx + r0 * Math.cos(a))},${r2(md.cy - r0 * Math.sin(a))}L${r2(md.cx + r1 * Math.cos(a))},${r2(md.cy - r1 * Math.sin(a))}`;
  }
  make('path', { class: 'gi-marca', d: dm }, g);
  const aguja = make('path', { class: 'gi-aguja', d: 'M0,0' }, g);
  make('circle', { class: 'gi-eje', cx: md.cx, cy: md.cy, r: 2.5 }, g);
  // Las partículas, el émbolo con su vástago y su mango.
  const gp = make('g', {}, g);
  const puntos = Array.from({ length: C.N }, () => make('circle', { class: 'gi-particula', r: C.RP, cx: 0, cy: 0 }, gp));
  const embolo = make('g', { class: 'gi-embolo' }, g);
  make('rect', { x: C.X0, y: -C.GROSOR, width: C.X1 - C.X0, height: C.GROSOR, rx: 1.5 }, embolo);
  make('rect', { x: 232, y: -C.GROSOR - C.VASTAGO, width: 6, height: C.VASTAGO }, embolo);
  make('rect', { x: 212, y: -C.GROSOR - C.VASTAGO - 5, width: 46, height: 5, rx: 2 }, embolo);
  let fuego = null;
  if (cual === 'B') {
    // Dos pernos atraviesan la pared y detienen el émbolo en 3 L; abajo, un mechero.
    const yp = cara(3) - C.GROSOR;
    for (const [x0, x1] of C.PERNOS) make('rect', { class: 'gi-perno', x: x0, y: yp - 6, width: x1 - x0, height: 6, rx: 1 }, g);
    const mc = C.MECHERO;
    make('rect', { class: 'gi-mechero', x: mc.x - 5, y: 272, width: 10, height: mc.base - 4 - 272 }, g);
    make('rect', { class: 'gi-mechero', x: mc.x - 15, y: mc.base - 4, width: 30, height: 4, rx: 1 }, g);
    fuego = make('path', { class: 'gi-flama', d: `M${mc.x},259C${mc.x + 3},264 ${mc.x + 6},268 ${mc.x + 5},271Q${mc.x},274 ${mc.x - 5},271C${mc.x - 6},268 ${mc.x - 3},264 ${mc.x},259Z` }, g);
  }
  const gl = make('g', {}, g);
  return { columna, aguja, puntos, embolo, fuego, gl };
}

function escena(svg, cual) {
  const p = cilindro(svg, cual), L = LINEAS[cual];
  const nodos = letreros(cual, 0).map(l => make('text', { class: l.clase, x: l.x, y: l.y, 'text-anchor': l.a }, p.gl));
  let e = nuevoEstado(cual), guardado = null;
  const kQuieto = Math.round(L.QUIETO / C.H);
  function avanza(k) {
    if (k < e.k) e = k >= kQuieto && guardado ? copia(guardado) : nuevoEstado(cual);
    if (k >= kQuieto && e.k < kQuieto && guardado) e = copia(guardado);
    while (e.k < k) { paso(e); if (e.k === kQuieto && !guardado) guardado = copia(e); }
  }
  function draw(t) {
    const k = Math.floor(t / C.H + 1e-9);
    avanza(k);
    const tk = e.k * C.H, V = L.V(tk), T = L.T(tk), yc = cara(V);
    p.puntos.forEach((c, i) => set(c, { cx: e.x[i], cy: e.y[i] }));
    p.embolo.setAttribute('transform', `translate(0 ${r2(yc)})`);
    set(p.columna, { d: columnaEscuadra(C.TERMO, yTermo(T - 273)) });
    const a = anguloAguja(presion(V, T)), md = C.MEDIDOR;
    set(p.aguja, { d: `M${md.cx},${md.cy}L${r2(md.cx + 22 * Math.cos(a))},${r2(md.cy - 22 * Math.sin(a))}` });
    if (p.fuego) set(p.fuego, { opacity: r2(flama(cual, tk)) });
    letreros(cual, tk).forEach((l, i) => {
      if (nodos[i].textContent !== l.txt) nodos[i].textContent = l.txt;
      set(nodos[i], { y: l.y, opacity: r2(l.op) });
    });
  }
  return relojContinuo(svg, L.QUIETO, draw);
}

/* ---------------- Reloj de cada escena ---------------- */
function enganches(svg, empieza) {
  const raiz = svg.closest('.gi-bloque') || svg.closest('.leccion-escena');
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
    update(dt) { t += dt; draw(t); },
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
const caja = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
const seEncima = (a, b, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;
const dentroDelCuadro = c => c.x0 >= 0 && c.x1 <= 480 && c.y0 >= 0 && c.y1 <= 300;
// Lo que ocupa el dibujo en el instante t (el émbolo se mueve en Boyle).
function piezas(cual, t) {
  const yc = cara(LINEAS[cual].V(t)), m = C.PARED, tm = C.TERMO, md = C.MEDIDOR;
  const lista = [
    caja(C.X0 - m, C.BORDE, C.X0, C.PISO + m), caja(C.X1, C.BORDE, C.X1 + m, C.PISO + m), caja(C.X0 - m, C.PISO, C.X1 + m, C.PISO + m),
    caja(C.X0, yc, C.X1, C.PISO),                                   // el gas
    caja(161, C.PISO - 210, C.X0 - m, C.PISO),                      // la escala de volumen
    caja(tm.x - tm.ancho / 2, tm.tope, tm.x + tm.ancho / 2 + 7, tm.y + tm.ancho / 2),   // el termómetro de pie y su escala
    caja(tm.bulboX - tm.r, tm.y - tm.r, tm.x, tm.y + tm.r),                          // el bulbo y el tubo que cruza la pared
    caja(md.cx - md.r, md.cy - md.r, md.cx + md.r, md.cy + md.r),
    caja(435.5, 118, 438.5, 285.5), caja(281.5, 282.5, 438.5, 285.5), caja(281.5, 255, 284.5, 285.5),
    caja(C.X0, yc - C.GROSOR, C.X1, yc), caja(232, yc - C.GROSOR - C.VASTAGO, 238, yc - C.GROSOR), caja(212, yc - C.GROSOR - C.VASTAGO - 5, 258, yc - C.GROSOR - C.VASTAGO)
  ];
  if (cual === 'B') {
    const yp = cara(3) - C.GROSOR;
    for (const [x0, x1] of C.PERNOS) lista.push(caja(x0, yp - 6, x1, yp));
    lista.push(caja(C.MECHERO.x - 15, 259, C.MECHERO.x + 15, C.MECHERO.base));
  }
  return lista;
}

const PRUEBA = (() => {
  const error = msg => { throw new Error('gases-ideales: ' + msg); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // Las lecturas al pararse: PV/T = 0.01 atm·L/K, y lo que dice cada una.
  const paradas = { A: [[2, 3, 300, 1], [11, 2, 300, 1.5], [19, 1.5, 300, 2]], B: [[2, 3, 300, 1], [12, 3, 450, 1.5], [22, 3, 600, 2]] };
  for (const cual of ['A', 'B']) {
    for (const [t, V, T, P] of paradas[cual]) {
      const L = LINEAS[cual];
      if (!cerca(L.V(t), V) || !cerca(L.T(t), T) || !cerca(presion(V, T), P)) error(`a los ${t} s no se lee ${P} atm, ${V} L y ${T} K`);
      if (!cerca(presion(V, T) * V / T, PV_T)) error('PV/T no es 0.01 atm·L/K');
      const dice = letreros(cual, t).filter(l => l.op > 0.99).map(l => l.txt).join(' · ');
      const debe = `P = ${fmt(P)}${NB}atm · V = ${fmt(V)}${NB}L · T = ${T}${NB}K · ${T - 273}${NB}°C`;
      if (dice !== debe) error(`a los ${t} s los letreros dicen «${dice}»`);
    }
  }
  // Boyle: a la mitad del volumen, el doble de presión; Gay-Lussac: al doble de kelvin, el doble de presión.
  if (!cerca(presion(1.5, 300) / presion(3, 300), 2) || !cerca(presion(3, 600) / presion(3, 300), 2)) error('no se duplica la presión');
  // El émbolo de Boyle no se pasa de 3 L ni de 1.5 L, y en Gay-Lussac no se mueve.
  for (let i = 1; i <= 600; i++) {
    const t = i / 20, antes = (i - 1) / 20, luego = (i + 1) / 20, v = A.V(t);
    if (v > 3 + 1e-9 || v < 1.5 - 1e-9 || B.V(t) !== 3) error('el émbolo se pasa');
    if (B.T(t) < 300 - 1e-9 || B.T(t) > 600 + 1e-9 || A.T(t) !== 300) error('la temperatura se pasa');
    // Mientras algo cambia, su letrero está apagado.
    const cambiaA = A.V(antes) !== A.V(t) || A.V(t) !== A.V(luego);
    const cambiaB = B.T(antes) !== B.T(t) || B.T(t) !== B.T(luego);
    if (cambiaA && letreros('A', t).some((l, k) => k < 2 && l.op > 1e-6)) error(`a los ${r2(t)} s se ve un letrero de Boyle que está cambiando`);
    if (cambiaB && letreros('B', t).some((l, k) => k !== 1 && l.op > 1e-6)) error(`a los ${r2(t)} s se ve un letrero de Gay-Lussac que está cambiando`);
    if (B.T(t) !== B.T(luego) && flama('B', t) < 1) error(`a los ${r2(t)} s se calienta sin la flama`);
  }
  // Al empezar: dentro del cilindro y sin encimarse.
  for (const cual of ['A', 'B']) {
    const e = nuevoEstado(cual);
    for (let i = 0; i < C.N; i++) {
      if (e.x[i] < C.X0 + C.RP || e.x[i] > C.X1 - C.RP || e.y[i] < cara(3) + C.RP || e.y[i] > C.PISO - C.RP) error('una partícula empieza fuera');
      if (tocaTermo(e.x[i], e.y[i])) error('una partícula empieza encima del termómetro');
      for (let j = i + 1; j < C.N; j++) if (Math.hypot(e.x[j] - e.x[i], e.y[j] - e.y[i]) < 2 * C.RP + 1) error('dos partículas empiezan encimadas');
    }
  }
  // Los letreros: dentro del cuadro, sin encimarse ni tocar el dibujo.
  for (const cual of ['A', 'B']) {
    for (let t = 0; t <= LINEAS[cual].QUIETO + 2; t += 0.1) {
      const ls = letreros(cual, t).filter(l => l.op > 0).map(l => cajaTexto(l.x, l.y, l.txt, l.a));
      const pz = piezas(cual, t);
      for (let i = 0; i < ls.length; i++) {
        if (!dentroDelCuadro(ls[i])) error(`«${ls[i].txt}» sale del cuadro`);
        for (let j = i + 1; j < ls.length; j++) if (seEncima(ls[i], ls[j], 2)) error(`«${ls[i].txt}» se encima con «${ls[j].txt}»`);
        if (pz.some(z => seEncima(ls[i], z, 3))) error(`el dibujo toca «${ls[i].txt}»`);
      }
    }
  }
  // El dibujo no se sale del cuadro.
  for (const cual of ['A', 'B']) for (const z of piezas(cual, 0).concat(piezas(cual, 30))) if (!dentroDelCuadro(z)) error('una pieza sale del cuadro');
  return { particulas: C.N, pvt: PV_T, quietoA: A.QUIETO, quietoB: B.QUIETO };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { boyle: svg => escena(svg, 'A'), 'gay-lussac': svg => escena(svg, 'B') };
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
// Para las pruebas: las medidas, la simulación y lo que dice cada letrero en cada instante.
window.__gases = { C, A, B, LINEAS, PV_T, CUANTILES, SEMILLA, presion, cara, yTermo, anguloAguja, flama, nuevoEstado, paso, simula, copia, sumaObjetivo, letreros, piezas, cajaTexto, PRUEBA };
