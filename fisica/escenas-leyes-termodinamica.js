/* Escenas de «Las leyes de la termodinámica» (Física, semana 29). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando está a la vista y, con movimiento
   reducido, dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve a
   empezar. Este módulo atiende dos escenas: data-escena-fisica="calor" y data-escena-fisica="maquina".

   · El calor se reparte («calor»): un cilindro con aire y un émbolo que carga una pesa, sobre una parrilla. La pesa y
     el aire de afuera empujan el émbolo: adentro, la presión se queda en 120 kPa. Empieza con 3 L a 300 K (27 °C). La
     parrilla se prende dos veces y calienta el aire a 400 K (127 °C) y a 500 K (227 °C). Con la presión fija, el
     volumen va en proporción a los kelvin (Charles): 4 L y 5 L. Los números son los de un gas ideal de moléculas de dos
     átomos, como el aire: a presión fija, W = PΔV = nRΔT, ΔU = (5/2)nRΔT y Q = ΔU + W = (7/2)nRΔT; de cada 7 partes del
     calor, 5 van a la energía interna y 2 al trabajo. Aquí nR = PV/T = 120 kPa × 3 L / 300 K = 1.2 J/K, así que cada
     100 K son W = 120 J, ΔU = 300 J y Q = 420 J. A la derecha, la gráfica de P contra V (el rectángulo bajo la recta de
     120 kPa mide W: 26 px por litro y 0.8 px por kPa) y tres barras, a 6 J por px: Q, ΔU y W, con W pegada al final de
     ΔU, para que se vea que juntas miden lo que Q. El termómetro es de escuadra: entra por la pared derecha, abajo
     (por arriba no puede: el émbolo se mueve), con el bulbo dentro del aire, y sube por fuera, donde se lee. Así mide
     el aire que toca.
   · La máquina térmica («maquina»): una fuente caliente a 500 K (227 °C), la máquina y una fuente fría a 300 K (27 °C).
     La máquina toma Q_c = 1,000 J, hace W = 300 J y tira Q_f = 700 J: Q_c = W + Q_f. El ancho de cada flecha es
     proporcional a sus joules, a 0.06 px por joule: 60, 18 y 42 px (60 = 18 + 42), y su punta va en el sentido en que
     pasa la energía. Su eficiencia, e = W/Q_c = 30 %, queda debajo de la de Carnot con esas temperaturas,
     1 − 300/500 = 40 %.

   ---------------- Cómo se mueven las partículas ----------------
   Como en Los gases ideales: discos de 3 px de radio, de la misma masa, con choques elásticos entre ellos y contra las
   paredes; cada choque se resuelve en el instante exacto en que se tocan, así que nada atraviesa nada ni se enciman.
   En las paredes y el fondo rebotan con el mismo ángulo con que llegan. El termómetro, dentro del aire, es un círculo
   (el bulbo) y una franja (el tubo, hasta la pared): en el bulbo rebotan como en un espejo curvo (se invierte su
   velocidad a lo largo de la línea que une los centros) y en el tubo, como en el fondo; ninguna empieza encima de él.
   El émbolo sólo sube: la partícula que lo
   alcanza rebota como en una pared quieta. Al final de cada paso, la suma de los cuadrados de las velocidades se
   ajusta a la que pide la temperatura (proporcional a los kelvin): al calentar, todas las velocidades crecen en la
   misma proporción, así que la rapidez va con la raíz de los kelvin (a 500 K, √(5/3) ≈ 1.29 veces la de 300 K). El
   tiempo avanza en pasos fijos de 1/240 s: lo que se ve en el segundo t es siempre lo mismo, con cualquier reloj. Sólo
   se usan +, −, ×, ÷ y raíz cuadrada (y un sorteo con enteros), que dan lo mismo en todos los navegadores.
   Todo se comprueba al cargar (ver «Se comprueba al cargar»); la simulación completa, de paso en paso, se comprueba
   fuera del navegador (scratch/semana-29/lt-prueba-escena.mjs), y los fotogramas, en el navegador
   (scratch/semana-29/lt-frames.mjs). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
// Arranca y frena con suavidad; es un polinomio, así que da lo mismo en todos los navegadores.
const suave = x => { const c = clamp(x); return c * c * (3 - 2 * c); };
const NB = '\u00a0';

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
// Un letrero con subíndice: «Q» + «c» + « = 1,000 J». El subíndice baja 3.5 px y es más chico.
function letrero(parent, attrs, partes) {
  const t = make('text', attrs, parent);
  pinta(t, partes);
  return t;
}
function pinta(t, partes) {
  while (t.firstChild) t.removeChild(t.firstChild);
  for (const p of [].concat(partes)) {
    if (typeof p === 'string') t.appendChild(document.createTextNode(p));
    else {
      make('tspan', { class: 'lt-sub', dy: 3.5 }, t).textContent = p.sub;
      make('tspan', { dy: -3.5 }, t).textContent = p.sigue;
    }
  }
}
const textoDe = partes => [].concat(partes).map(p => typeof p === 'string' ? p : p.sub + p.sigue).join('');

/* ==================================================================
   El calor se reparte: las medidas (viewBox 480 × 300)
   ================================================================== */
const C = {
  X0: 70, X1: 170,          // las paredes del cilindro, por dentro
  PISO: 262,                // el fondo, por dentro
  BORDE: 40,                // la boca del cilindro
  PARED: 5,                 // el grueso de las paredes
  LITRO: 36,                // cada litro, 36 px de alto
  GROSOR: 10,               // el émbolo
  PESA: { x: 98, ancho: 44, alto: 24, perilla: { x: 114, ancho: 12, alto: 6 } },
  RP: 3,                    // el radio de cada partícula
  N: 24,                    // las partículas: siempre las mismas
  H: 1 / 240,               // el paso de la simulación, en s
  VRMS: 50,                 // a 300 K, la rapidez cuadrática media, en px/s
  // El termómetro en escuadra: de pie en x (por fuera), acostado en y (cruza la pared), con el bulbo en bulboX
  // (dentro del aire) y el doblez de radio curva; 0 °C en cero y porGrado px por grado.
  TERMO: { x: 184, y: 246, bulboX: 156, r: 6.5, curva: 9, cero: 236, porGrado: 0.5, tope: 84, ancho: 10 },
  PARRILLA: { x0: 52, x1: 188, y0: 267, y1: 291 },
  GRAF: { ox: 296, oy: 150, sx: 26, sy: 0.8, finV: 466, finP: 22 },   // V en L, P en kPa
  BARRAS: { x0: 336, porJ: 1 / 6, filas: [203, 229, 255], alto: 14, rotulo: 330 }
};
const cara = V => C.PISO - C.LITRO * V;               // la cara de abajo del émbolo con V litros
const yTermo = gradosC => C.TERMO.cero - C.TERMO.porGrado * gradosC;
// Lo que ocupa el termómetro dentro del aire, para los choques: el bulbo y el tubo, con el medio grueso de su borde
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
const xV = V => C.GRAF.ox + C.GRAF.sx * V;
const yP = P => C.GRAF.oy - C.GRAF.sy * P;

/* ---------- Los números: aire a presión fija ---------- */
const P_KPA = 120;                                    // la presión, fija
const NR = P_KPA * 3 / 300;                           // nR = PV/T = 1.2 J/K (kPa·L = J)
// La parrilla calienta de 300 K a 400 K (de los 3.5 s a los 9.5 s) y de 400 K a 500 K (de los 14 s a los 20 s).
const A = {
  QUIETO: 23,
  T: t => 300 + 100 * suave((t - 3.5) / 6) + 100 * suave((t - 14) / 6),
  // Las lecturas que cambian se apagan mientras la parrilla calienta y vuelven al pararse.
  CAMBIAN: [[0.6, 3.1], [9.7, 13.6], [20.2, Infinity]],
  FIJAS: [[0.6, Infinity]],
  PARRILLA: [[3, 9.5], [13.5, 20]]
};
const volumen = T => 3 * T / 300;                     // Charles: con P fija, V/T = 3 L / 300 K
// Lo que lleva desde que empezó, en J: W = PΔV (kPa × L = J), ΔU = (5/2)·W y Q = ΔU + W = (7/2)·W.
function energia(T) {
  const dV = volumen(T) - 3, W = P_KPA * dV, dU = 2.5 * NR * (T - 300);
  return { dV, W, dU, Q: dU + W };
}
const ventanas = (t, lista, fade = 0.4) => lista.reduce((m, [a, b]) => Math.max(m, Math.min(sube(t, a, fade), 1 - sube(t, b, fade))), 0);
const parrilla = t => ventanas(t, A.PARRILLA, 0.5);
const fmt = v => {
  const r = Math.round(v * 100) / 100, s = String(Math.abs(r)).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (r < 0 ? '−' : '') + s.join('.');
};
const con = (v, u) => fmt(v) + NB + u;

/* ---------- La simulación ---------- */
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
// Las rapideces de un gas en un plano se reparten así (distribución de Rayleigh): sus 24 cuantiles, en múltiplos de σ.
// Se barajan y se ajustan para que la rapidez cuadrática media sea C.VRMS.
const CUANTILES = [0.205, 0.359, 0.469, 0.561, 0.644, 0.722, 0.795, 0.866, 0.935, 1.004, 1.073, 1.142, 1.213, 1.286,
  1.361, 1.441, 1.525, 1.616, 1.717, 1.830, 1.962, 2.127, 2.355, 2.783];
const SEMILLA = 29;
const sumaObjetivo = T => C.N * C.VRMS * C.VRMS * T / 300;   // Σv² que corresponde a T kelvin

function nuevoEstado() {
  const az = sorteo(SEMILLA);
  const n = C.N, x = new Float64Array(n), y = new Float64Array(n), vx = new Float64Array(n), vy = new Float64Array(n);
  // Repartidas en una cuadrícula de 4 × 6 dentro de los 3 L, cada una en un lugar al azar de su casilla.
  const cx = (C.X1 - C.X0) / 4, cy = (C.PISO - cara(3)) / 6, m = C.RP + 1;
  for (let i = 0; i < n; i++) {
    const col = i % 4, fila = (i - col) / 4;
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
  const e = { k: 0, x, y, vx, vy, maxVueltas: 0, golpesEmbolo: 0, impulsoEmbolo: 0, golpesPared: 0, choques: 0, golpesTermo: 0 };
  ajusta(e, A.T(0));
  return e;
}
// Al final de cada paso: Σv² se ajusta a la que pide la temperatura; todas las velocidades crecen en la misma proporción.
function ajusta(e, T) {
  let s = 0;
  for (let i = 0; i < C.N; i++) s += e.vx[i] * e.vx[i] + e.vy[i] * e.vy[i];
  const f = Math.sqrt(sumaObjetivo(T) / s);
  for (let i = 0; i < C.N; i++) { e.vx[i] *= f; e.vy[i] *= f; }
}
const D2 = 4 * C.RP * C.RP;
// Un paso de 1/240 s: se busca el primer choque, todos avanzan hasta él, se resuelve, y así hasta completar el paso.
function paso(e) {
  const t0 = e.k * C.H, t1 = (e.k + 1) * C.H;
  const ya = cara(volumen(A.T(t0))), yb = cara(volumen(A.T(t1))), u = (yb - ya) / C.H;   // el émbolo, en px/s (sube: u ≤ 0)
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
    else if (tipo === 3) { e.impulsoEmbolo -= 2 * vy[a]; vy[a] = -vy[a]; e.golpesEmbolo++; }   // el émbolo sube: rebota como en una pared quieta
    else if (tipo === 5) {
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
      e.choques++;
    }
    if (++vueltas > 400) break;                                    // no pasa (lo revisa la prueba)
  }
  if (vueltas > e.maxVueltas) e.maxVueltas = vueltas;
  e.k++;
  ajusta(e, A.T(t1));
}
function copia(e) {
  return { ...e, x: Float64Array.from(e.x), y: Float64Array.from(e.y), vx: Float64Array.from(e.vx), vy: Float64Array.from(e.vy) };
}
// Para las pruebas: corre la escena desde el principio hasta el paso k, avisando en cada paso.
function simula(k, alPaso) {
  const e = nuevoEstado();
  while (e.k < k) { paso(e); if (alPaso) alPaso(e); }
  return e;
}

/* ---------- Los letreros del calor ---------- */
// x, y y ancla de cada uno; op, qué tan visible está en el instante t.
function letrerosA(t) {
  const T = A.T(t), V = volumen(T), en = energia(T), yt = yTermo(T - 273), B = C.BARRAS;
  const cambia = ventanas(t, A.CAMBIAN), fija = ventanas(t, A.FIJAS);
  return [
    { partes: 'P = ' + con(P_KPA, 'kPa'), x: 8, y: 26, a: 'start', clase: 'lt-lectura', op: fija },
    { partes: 'V = ' + con(V, 'L'), x: 48, y: cara(V) + 4, a: 'end', clase: 'lt-lectura', op: cambia },
    { partes: 'T = ' + con(T, 'K'), x: 198, y: yt + 4, a: 'start', clase: 'lt-lectura', op: cambia },
    { partes: con(T - 273, '°C'), x: 198, y: yt + 19, a: 'start', clase: 'lt-nombre', op: cambia },
    { partes: 'Q = ' + con(en.Q, 'J'), x: B.rotulo, y: B.filas[0] + 4, a: 'end', clase: 'lt-lectura', op: cambia },
    { partes: 'ΔU = ' + con(en.dU, 'J'), x: B.rotulo, y: B.filas[1] + 4, a: 'end', clase: 'lt-lectura', op: cambia },
    { partes: 'W = ' + con(en.W, 'J'), x: B.rotulo, y: B.filas[2] + 4, a: 'end', clase: 'lt-lectura', op: cambia }
  ];
}
// El nombre del área en la gráfica: «W», en medio del rectángulo, cuando ya cabe (de 14 px de ancho en adelante).
function nombreArea(t) {
  const V = volumen(A.T(t)), ancho = xV(V) - xV(3);
  return { partes: 'W', x: (xV(3) + xV(V)) / 2, y: (yP(P_KPA) + C.GRAF.oy) / 2 + 4, a: 'middle', clase: 'lt-area-nombre', op: clamp((ancho - 14) / 4) };
}
// Los letreros que no cambian: los números de los ejes, sus nombres y la regla de las barras.
const FIJOS_A = [
  ...[1, 2, 3, 4, 5].map(v => ({ partes: String(v), x: xV(v), y: C.GRAF.oy + 17, a: 'middle', clase: 'lt-eje-texto' })),
  { partes: '60', x: C.GRAF.ox - 6, y: yP(60) + 4, a: 'end', clase: 'lt-eje-texto' },
  { partes: '120', x: C.GRAF.ox - 6, y: yP(120) + 4, a: 'end', clase: 'lt-eje-texto' },
  { partes: 'P (kPa)', x: 262, y: 14, a: 'start', clase: 'lt-eje-nombre' },
  { partes: 'V (L)', x: 476, y: C.GRAF.oy + 17, a: 'end', clase: 'lt-eje-nombre' },
  { partes: 'Q = ΔU + W', x: C.BARRAS.x0, y: 286, a: 'start', clase: 'lt-nombre' }
];

/* ==================================================================
   La máquina térmica: las medidas (viewBox 480 × 300)
   ================================================================== */
const MQ = {
  QC: 1000, W: 300, QF: 700, TC: 500, TF: 300,
  PORJ: 0.06,                                   // el ancho de las flechas: 0.06 px por joule
  CALIENTE: { x: 100, y: 14, ancho: 200, alto: 46 },
  FRIA: { x: 100, y: 240, ancho: 200, alto: 46 },
  MAQ: { cx: 200, cy: 150, r: 36 },
  QUIETO: 15.5
};
// Cada flecha: de dónde sale, hacia dónde va (unitaria), su largo completo (la punta incluida), sus joules y cuándo
// crece. La de Q_c llega a lo más alto de la máquina; la de Q_f, a la fuente fría. Las de W y Q_f salen de adentro de
// la máquina, que se dibuja encima: se ven desde su orilla.
const FLECHAS = {
  qc: { x: 200, y: 60, ux: 0, uy: 1, L: 54, J: MQ.QC, crece: [1.5, 4] },
  w: { x: 226, y: 150, ux: 1, uy: 0, L: 104, J: MQ.W, crece: [6, 8.5] },
  qf: { x: 200, y: 150, ux: 0, uy: 1, L: 90, J: MQ.QF, crece: [6, 8.5] }
};
const largoPunta = w => 8 + 0.15 * w;
const anchoDe = J => MQ.PORJ * J;
// Una flecha gruesa: el cuerpo, de ancho w, y la punta, que sale 7 px a cada lado. L es el largo con la punta.
function flechaPuntos(f, L) {
  const w = anchoDe(f.J), hl = largoPunta(w), hw = w / 2 + 7, nx = -f.uy, ny = f.ux, b = L - hl;
  const P = (s, k) => [f.x + f.ux * s + nx * k, f.y + f.uy * s + ny * k];
  return [P(0, -w / 2), P(b, -w / 2), P(b, -hw), P(L, 0), P(b, hw), P(b, w / 2), P(0, w / 2)];
}
const flechaD = (f, L) => 'M' + flechaPuntos(f, L).map(p => r2(p[0]) + ',' + r2(p[1])).join('L') + 'Z';
// Cuánto mide en el instante t: empieza con la pura punta, en la orilla de donde sale, y crece con suavidad.
function largoFlecha(f, t) {
  const hl = largoPunta(anchoDe(f.J));
  return hl + (f.L - hl) * suave((t - f.crece[0]) / (f.crece[1] - f.crece[0]));
}
const opFlecha = (f, t) => sube(t, f.crece[0], 0.4);
const eReal = MQ.W / MQ.QC, eCarnot = 1 - MQ.TF / MQ.TC;
const pct = x => fmt(Math.round(x * 1000) / 10) + NB + '%';
function letrerosB(t) {
  const caja = MQ.CALIENTE, fria = MQ.FRIA;
  return [
    { partes: 'Fuente caliente', x: 200, y: caja.y + 18, a: 'middle', clase: 'lt-nombre', op: sube(t, 0.6, 0.4), dentro: 'fuente caliente' },
    { partes: ['T', { sub: 'c', sigue: ' = ' + con(MQ.TC, 'K') + ' (' + con(MQ.TC - 273, '°C') + ')' }], x: 200, y: caja.y + 36, a: 'middle', clase: 'lt-lectura', op: sube(t, 0.6, 0.4), dentro: 'fuente caliente' },
    { partes: 'Fuente fría', x: 200, y: fria.y + 18, a: 'middle', clase: 'lt-nombre', op: sube(t, 0.6, 0.4), dentro: 'fuente fría' },
    { partes: ['T', { sub: 'f', sigue: ' = ' + con(MQ.TF, 'K') + ' (' + con(MQ.TF - 273, '°C') + ')' }], x: 200, y: fria.y + 36, a: 'middle', clase: 'lt-lectura', op: sube(t, 0.6, 0.4), dentro: 'fuente fría' },
    { partes: 'Máquina', x: MQ.MAQ.cx, y: MQ.MAQ.cy + 4, a: 'middle', clase: 'lt-nombre', op: sube(t, 0.6, 0.4), dentro: 'máquina' },
    { partes: ['Q', { sub: 'c', sigue: ' = ' + con(MQ.QC, 'J') }], x: 156, y: 90, a: 'end', clase: 'lt-lectura', op: sube(t, 4.2, 0.5) },
    { partes: 'W = ' + con(MQ.W, 'J'), x: 278, y: 128, a: 'middle', clase: 'lt-lectura', op: sube(t, 8.7, 0.5) },
    { partes: ['Q', { sub: 'f', sigue: ' = ' + con(MQ.QF, 'J') }], x: 165, y: 210, a: 'end', clase: 'lt-lectura', op: sube(t, 8.7, 0.5) },
    { partes: 'e = ' + pct(eReal), x: 346, y: 172, a: 'start', clase: 'lt-lectura', op: sube(t, 10.5, 0.5) },
    { partes: con(MQ.W, 'J') + ' de ' + con(MQ.QC, 'J'), x: 346, y: 188, a: 'start', clase: 'lt-nombre', op: sube(t, 10.5, 0.5) },
    { partes: 'Carnot: ' + pct(eCarnot), x: 346, y: 222, a: 'start', clase: 'lt-lectura', op: sube(t, 13, 0.5) },
    { partes: '1 − ' + MQ.TF + '/' + MQ.TC, x: 346, y: 238, a: 'start', clase: 'lt-nombre', op: sube(t, 13, 0.5) }
  ];
}

/* ==================================================================
   Las piezas
   ================================================================== */
function dibujaCalor(svg) {
  const g = make('g', {}, svg), m = C.PARED / 2;
  // La parrilla: su cuerpo, su resistencia y el brillo de la resistencia cuando está prendida.
  const pr = C.PARRILLA;
  make('rect', { class: 'lt-parrilla', x: pr.x0, y: pr.y0, width: pr.x1 - pr.x0, height: pr.y1 - pr.y0, rx: 3 }, g);
  let zig = `M${pr.x0 + 10},${pr.y0 + 12}`;
  for (let k = 0; k < 14; k++) zig += `L${pr.x0 + 14 + 8 * k},${pr.y0 + (k % 2 ? 12 : 6)}`;
  zig += `L${pr.x1 - 10},${pr.y0 + 12}`;
  make('path', { class: 'lt-resistencia', d: zig }, g);
  const brillo = make('path', { class: 'lt-resistencia-prendida', d: zig, opacity: 0 }, g);
  // El cilindro, abierto arriba, con la escala de volumen: cada medio litro; los litros enteros, más largos.
  make('path', { class: 'lt-pared', d: `M${C.X0 - m},${C.BORDE}V${C.PISO + m}H${C.X1 + m}V${C.BORDE}` }, g);
  let d = '';
  for (let k = 0; k <= 11; k++) { const yk = C.PISO - 18 * k; d += `M${k % 2 ? 57 : 53},${yk}H${C.X0 - C.PARED}`; }
  make('path', { class: 'lt-marca', d }, g);
  // El termómetro en escuadra: el bulbo dentro del aire, el tubo cruza la pared y sube por fuera; la columna sale
  // del bulbo y sube con la temperatura; una marca cada 50 °C.
  const tm = C.TERMO, w = tm.ancho;
  make('path', { class: 'lt-termo-tubo', d: tuboEscuadra(tm) }, g);
  make('circle', { class: 'lt-termo-bulbo', cx: tm.bulboX, cy: tm.y, r: tm.r }, g);
  const columna = make('path', { class: 'lt-termo-columna', d: columnaEscuadra(tm, yTermo(27)) }, g);
  let dt = '';
  for (let k = 0; k <= 6; k++) { const yk = yTermo(50 * k); dt += `M${tm.x + w / 2 + 1},${yk}H${tm.x + w / 2 + 6}`; }
  make('path', { class: 'lt-marca', d: dt }, g);
  // Las partículas y el émbolo, con la pesa que carga.
  const gp = make('g', {}, g);
  const puntos = Array.from({ length: C.N }, () => make('circle', { class: 'lt-particula', r: C.RP, cx: 0, cy: 0 }, gp));
  const embolo = make('g', { class: 'lt-embolo' }, g);
  make('rect', { class: 'lt-embolo-placa', x: C.X0, y: -C.GROSOR, width: C.X1 - C.X0, height: C.GROSOR, rx: 1.5 }, embolo);
  const ps = C.PESA, pe = ps.perilla;
  make('rect', { class: 'lt-pesa', x: ps.x, y: -C.GROSOR - ps.alto, width: ps.ancho, height: ps.alto, rx: 2 }, embolo);
  make('rect', { class: 'lt-pesa', x: pe.x, y: -C.GROSOR - ps.alto - pe.alto, width: pe.ancho, height: pe.alto, rx: 2 }, embolo);
  // La gráfica de P contra V: los ejes, el rectángulo del trabajo, la recta de 120 kPa y el punto del gas.
  const G = C.GRAF;
  let ejes = `M${G.ox},${G.oy}H${G.finV}M${G.ox},${G.oy}V${G.finP}`;
  for (let v = 1; v <= 5; v++) ejes += `M${xV(v)},${G.oy}v4`;
  for (const p of [60, 120]) ejes += `M${G.ox},${yP(p)}h-4`;
  make('path', { class: 'lt-eje', d: ejes }, g);
  const area = make('rect', { class: 'lt-area', x: xV(3), y: yP(P_KPA), width: 0, height: G.oy - yP(P_KPA) }, g);
  const recta = make('path', { class: 'lt-recta', d: `M${xV(3)},${yP(P_KPA)}H${xV(3)}` }, g);
  const punto = make('circle', { class: 'lt-punto', cx: xV(3), cy: yP(P_KPA), r: 3.5 }, g);
  // Las barras: Q; ΔU, y W, que empieza donde acaba ΔU. La guía punteada baja del final de Q al final de W.
  const B = C.BARRAS;
  const guia = make('path', { class: 'lt-guia', d: 'M0,0' }, g);
  const barras = ['lt-barra-q', 'lt-barra-du', 'lt-barra-w'].map((cls, k) => make('rect', { class: cls, x: B.x0, y: B.filas[k] - B.alto / 2, width: 0, height: B.alto }, g));
  make('path', { class: 'lt-eje', d: `M${B.x0},${B.filas[0] - B.alto / 2 - 4}V${B.filas[2] + B.alto / 2 + 4}` }, g);
  const gl = make('g', {}, g);
  for (const l of FIJOS_A) letrero(gl, { class: l.clase, x: l.x, y: l.y, 'text-anchor': l.a }, l.partes);
  return { columna, puntos, embolo, brillo, area, recta, punto, barras, guia, gl };
}

function escenaCalor(svg) {
  const p = dibujaCalor(svg);
  const nodos = letrerosA(0).map(l => letrero(p.gl, { class: l.clase, x: l.x, y: l.y, 'text-anchor': l.a }, l.partes));
  const na = nombreArea(0), nodoArea = letrero(p.gl, { class: na.clase, x: na.x, y: na.y, 'text-anchor': na.a }, na.partes);
  let e = nuevoEstado(), guardado = null;
  const kQuieto = Math.round(A.QUIETO / C.H);
  function avanza(k) {
    if (k < e.k) e = k >= kQuieto && guardado ? copia(guardado) : nuevoEstado();
    if (k >= kQuieto && e.k < kQuieto && guardado) e = copia(guardado);
    while (e.k < k) { paso(e); if (e.k === kQuieto && !guardado) guardado = copia(e); }
  }
  function draw(t) {
    const k = Math.floor(t / C.H + 1e-9);
    avanza(k);
    const tk = e.k * C.H, T = A.T(tk), V = volumen(T), en = energia(T), yc = cara(V);
    p.puntos.forEach((c, i) => set(c, { cx: e.x[i], cy: e.y[i] }));
    p.embolo.setAttribute('transform', `translate(0 ${r2(yc)})`);
    set(p.columna, { d: columnaEscuadra(C.TERMO, yTermo(T - 273)) });
    set(p.brillo, { opacity: r2(parrilla(tk)) });
    set(p.area, { width: xV(V) - xV(3) });
    set(p.recta, { d: `M${xV(3)},${yP(P_KPA)}H${r2(xV(V))}` });
    set(p.punto, { cx: xV(V) });
    const B = C.BARRAS, largo = [en.Q, en.dU, en.W].map(j => j * B.porJ);
    set(p.barras[0], { width: largo[0] });
    set(p.barras[1], { width: largo[1] });
    set(p.barras[2], { x: B.x0 + largo[1], width: largo[2] });
    const xf = B.x0 + largo[0];
    set(p.guia, { d: `M${r2(xf)},${B.filas[0] + B.alto / 2}V${B.filas[2] - B.alto / 2}`, opacity: largo[0] > 1 ? 1 : 0 });
    letrerosA(tk).forEach((l, i) => {
      if (nodos[i].textContent !== textoDe(l.partes)) pinta(nodos[i], l.partes);
      set(nodos[i], { y: l.y, opacity: r2(l.op) });
    });
    const a = nombreArea(tk);
    set(nodoArea, { x: a.x, opacity: r2(a.op) });
  }
  return relojContinuo(svg, A.QUIETO, draw);
}

function escenaMaquina(svg) {
  const g = make('g', {}, svg);
  const c = MQ.CALIENTE, f = MQ.FRIA, mq = MQ.MAQ;
  make('rect', { class: 'lt-fuente-caliente', x: c.x, y: c.y, width: c.ancho, height: c.alto, rx: 6 }, g);
  make('rect', { class: 'lt-fuente-fria', x: f.x, y: f.y, width: f.ancho, height: f.alto, rx: 6 }, g);
  const flechas = {};
  for (const [k, fl] of Object.entries(FLECHAS)) {
    flechas[k] = make('path', { class: k === 'w' ? 'lt-flecha-trabajo' : 'lt-flecha-calor', d: flechaD(fl, largoPunta(anchoDe(fl.J))), opacity: 0 }, g);
  }
  // La máquina va encima: tapa el principio de las flechas que salen de ella.
  make('circle', { class: 'lt-maquina', cx: mq.cx, cy: mq.cy, r: mq.r }, g);
  const gl = make('g', {}, g);
  const nodos = letrerosB(0).map(l => letrero(gl, { class: l.clase, x: l.x, y: l.y, 'text-anchor': l.a, opacity: 0 }, l.partes));
  function draw(t) {
    for (const [k, fl] of Object.entries(FLECHAS)) set(flechas[k], { d: flechaD(fl, largoFlecha(fl, t)), opacity: r2(opFlecha(fl, t)) });
    letrerosB(t).forEach((l, i) => set(nodos[i], { opacity: r2(l.op) }));
  }
  return relojContinuo(svg, MQ.QUIETO, draw);
}

/* ---------------- Reloj de cada escena ---------------- */
function enganches(svg, empieza) {
  const raiz = svg.closest('.lt-bloque') || svg.closest('.leccion-escena');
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
// y las cifras miden unos 0.6 em; el espacio y los signos angostos, 0.3. Un subíndice mide 0.45 em.
const FS = 13;
const anchoTexto = partes => [].concat(partes).reduce((w, p) => {
  const mide = s => [...s].reduce((a, ch) => a + (/[\s,.:;() ]/.test(ch) ? 0.3 : 0.6), 0);
  return w + (typeof p === 'string' ? mide(p) : 0.45 * p.sub.length + mide(p.sigue));
}, 0) * FS;
function cajaTexto(l) {
  const w = anchoTexto(l.partes), x0 = l.a === 'end' ? l.x - w : l.a === 'middle' ? l.x - w / 2 : l.x;
  const conSub = [].concat(l.partes).some(p => typeof p !== 'string');
  return { x0, x1: x0 + w, y0: l.y - 0.74 * FS, y1: l.y + (conSub ? 0.45 : 0.22) * FS, txt: textoDe(l.partes) };
}
const caja = (x0, y0, x1, y1, nombre) => ({ x0, y0, x1, y1, nombre });
const seEncima = (a, b, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;
const dentroDelCuadro = c => c.x0 >= 0 && c.x1 <= 480 && c.y0 >= 0 && c.y1 <= 300;
// Lo que ocupa el dibujo del calor en el instante t (el émbolo y la pesa suben; las barras crecen).
function piezasA(t) {
  const T = A.T(t), V = volumen(T), en = energia(T), yc = cara(V), m = C.PARED, tm = C.TERMO, G = C.GRAF, B = C.BARRAS, pr = C.PARRILLA;
  const ps = C.PESA, pe = ps.perilla, arriba = yc - C.GROSOR;
  const lista = [
    caja(C.X0 - m, C.BORDE, C.X0, C.PISO + m, 'pared'), caja(C.X1, C.BORDE, C.X1 + m, C.PISO + m, 'pared'), caja(C.X0 - m, C.PISO, C.X1 + m, C.PISO + m, 'fondo'),
    caja(C.X0, yc, C.X1, C.PISO, 'gas'),
    caja(53, C.PISO - 18 * 11, C.X0 - m, C.PISO, 'escala'),
    caja(tm.x - tm.ancho / 2, tm.tope, tm.x + tm.ancho / 2 + 6, tm.y + tm.ancho / 2, 'termómetro'),
    caja(tm.bulboX - tm.r, tm.y - tm.r, tm.x, tm.y + tm.r, 'bulbo del termómetro'),
    caja(pr.x0, pr.y0, pr.x1, pr.y1, 'parrilla'),
    caja(C.X0, arriba, C.X1, yc, 'émbolo'), caja(ps.x, arriba - ps.alto, ps.x + ps.ancho, arriba, 'pesa'),
    caja(pe.x, arriba - ps.alto - pe.alto, pe.x + pe.ancho, arriba - ps.alto, 'perilla'),
    caja(G.ox - 4, G.finP, G.ox, G.oy + 4, 'eje P'), caja(G.ox, G.oy - 0.7, G.finV, G.oy + 4, 'eje V'),
    caja(xV(3), yP(P_KPA) - 3.5, xV(V) + 3.5, G.oy, 'rectángulo'),
    caja(B.x0, B.filas[0] - B.alto / 2, B.x0 + en.Q * B.porJ, B.filas[0] + B.alto / 2, 'barra Q'),
    caja(B.x0, B.filas[1] - B.alto / 2, B.x0 + en.dU * B.porJ, B.filas[1] + B.alto / 2, 'barra ΔU'),
    caja(B.x0, B.filas[2] - B.alto / 2, B.x0 + en.Q * B.porJ, B.filas[2] + B.alto / 2, 'barra W'),
    caja(B.x0 - 0.7, B.filas[0] - B.alto / 2 - 4, B.x0 + 0.7, B.filas[2] + B.alto / 2 + 4, 'eje de las barras')
  ];
  return lista;
}
function piezasB(t) {
  const c = MQ.CALIENTE, f = MQ.FRIA, mq = MQ.MAQ;
  const lista = [caja(c.x, c.y, c.x + c.ancho, c.y + c.alto, 'fuente caliente'), caja(f.x, f.y, f.x + f.ancho, f.y + f.alto, 'fuente fría'),
    { ...caja(mq.cx - mq.r, mq.cy - mq.r, mq.cx + mq.r, mq.cy + mq.r, 'máquina'), circulo: mq }];
  for (const [k, fl] of Object.entries(FLECHAS)) {
    if (opFlecha(fl, t) <= 0) continue;
    const pts = flechaPuntos(fl, largoFlecha(fl, t)), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const z = caja(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 'flecha ' + k);
    // Las que salen de la máquina se ven desde su orilla: lo de adentro lo tapa el círculo. La orilla se toma donde
    // la cruza lo más ancho de la flecha, la punta, para no quedarse corto.
    const hw = anchoDe(fl.J) / 2 + 7, orilla = Math.sqrt(mq.r * mq.r - hw * hw);
    if (fl.ux > 0) z.x0 = Math.max(z.x0, mq.cx + orilla);
    if (fl.uy > 0 && fl.y > c.y + c.alto) z.y0 = Math.max(z.y0, mq.cy + orilla);
    if (z.x0 < z.x1 && z.y0 < z.y1) lista.push(z);
  }
  return lista;
}

const PRUEBA = (() => {
  const error = msg => { throw new Error('leyes-termodinamica: ' + msg); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // Las paradas: lo que dicen los letreros y la física de cada una.
  const paradas = [[2, 3, 300, 0, 0, 0], [12, 4, 400, 420, 300, 120], [22, 5, 500, 840, 600, 240]];
  for (const [t, V, T, Q, dU, W] of paradas) {
    const en = energia(A.T(t));
    if (!cerca(A.T(t), T) || !cerca(volumen(T), V)) error(`a los ${t} s no se lee ${V} L y ${T} K`);
    if (!cerca(en.Q, Q) || !cerca(en.dU, dU) || !cerca(en.W, W)) error(`a los ${t} s no son Q = ${Q}, ΔU = ${dU} y W = ${W}`);
    const dice = letrerosA(t).filter(l => l.op > 0.99).map(l => textoDe(l.partes)).join(' · ');
    const debe = [`P = 120${NB}kPa`, `V = ${V}${NB}L`, `T = ${T}${NB}K`, `${T - 273}${NB}°C`, `Q = ${Q}${NB}J`, `ΔU = ${dU}${NB}J`, `W = ${W}${NB}J`].join(' · ');
    if (dice !== debe) error(`a los ${t} s los letreros dicen «${dice}»`);
  }
  for (let i = 0; i <= 600; i++) {
    const t = i / 20, antes = (i - 1) / 20, luego = (i + 1) / 20, T = A.T(t), V = volumen(T), en = energia(T);
    if (T < 300 - 1e-9 || T > 500 + 1e-9) error('la temperatura se pasa');
    // Charles con P fija: V/T no cambia; y PV = nRT con nR = 1.2 J/K (kPa·L = J).
    if (!cerca(V / T, 0.01) || !cerca(P_KPA * V, NR * T)) error(`a los ${r2(t)} s, PV no es nRT`);
    // La primera ley en cada instante, y el reparto del aire: W = nRΔT, ΔU = (5/2)nRΔT.
    if (!cerca(en.Q, en.dU + en.W) || !cerca(en.W, NR * (T - 300)) || !cerca(en.dU, 2.5 * en.W)) error(`a los ${r2(t)} s no cuadra Q = ΔU + W`);
    // El rectángulo de la gráfica mide W: su ancho en L por su alto en kPa.
    if (!cerca(((xV(V) - xV(3)) / C.GRAF.sx) * ((C.GRAF.oy - yP(P_KPA)) / C.GRAF.sy), en.W, 1e-6)) error('el rectángulo no mide W');
    // Las barras: la de W acaba donde acaba la de Q.
    if (!cerca((en.dU + en.W) * C.BARRAS.porJ, en.Q * C.BARRAS.porJ)) error('las barras no cuadran');
    // Mientras la parrilla calienta, sus letreros están apagados; y sólo calienta prendida del todo.
    const cambia = A.T(antes) !== T || T !== A.T(luego);
    if (cambia && letrerosA(t).some((l, k) => k > 0 && l.op > 1e-6)) error(`a los ${r2(t)} s se ve un letrero que está cambiando`);
    if (T !== A.T(luego) && parrilla(t) < 1) error(`a los ${r2(t)} s se calienta sin la parrilla`);
  }
  // Al empezar: dentro del cilindro y sin encimarse.
  const e = nuevoEstado();
  for (let i = 0; i < C.N; i++) {
    if (e.x[i] < C.X0 + C.RP || e.x[i] > C.X1 - C.RP || e.y[i] < cara(3) + C.RP || e.y[i] > C.PISO - C.RP) error('una partícula empieza fuera');
    if (tocaTermo(e.x[i], e.y[i])) error('una partícula empieza encima del termómetro');
    for (let j = i + 1; j < C.N; j++) if (Math.hypot(e.x[j] - e.x[i], e.y[j] - e.y[i]) < 2 * C.RP + 1) error('dos partículas empiezan encimadas');
  }
  // La máquina: las flechas miden sus joules, la energía cuadra y la eficiencia queda debajo de la de Carnot.
  if (!cerca(MQ.QC, MQ.W + MQ.QF)) error('Q_c no es W + Q_f');
  if (!cerca(anchoDe(MQ.QC), anchoDe(MQ.W) + anchoDe(MQ.QF))) error('los anchos de las flechas no cuadran');
  if (!(eReal < eCarnot && eCarnot < 1)) error('la eficiencia no queda debajo de la de Carnot');
  for (const fl of Object.values(FLECHAS)) {
    const pts = flechaPuntos(fl, fl.L), punta = pts[3], base = [fl.x, fl.y];
    if ((punta[0] - base[0]) * fl.ux + (punta[1] - base[1]) * fl.uy <= 0) error('una punta va al revés');
  }
  const pf = flechaPuntos(FLECHAS.qc, FLECHAS.qc.L)[3], pff = flechaPuntos(FLECHAS.qf, FLECHAS.qf.L)[3];
  if (!cerca(pf[1], MQ.MAQ.cy - MQ.MAQ.r) || !cerca(pff[1], MQ.FRIA.y)) error('las flechas no llegan a donde van');
  // Los letreros: dentro del cuadro, sin encimarse ni tocar el dibujo. Los que van dentro de una pieza (el nombre de
  // cada fuente, su temperatura y el de la máquina) quedan dentro de ella, a 2 px o más de su orilla.
  const adentro = (l, z) => z.circulo
    ? [[l.x0, l.y0], [l.x1, l.y0], [l.x0, l.y1], [l.x1, l.y1]].every(([px, py]) => Math.hypot(px - z.circulo.cx, py - z.circulo.cy) <= z.circulo.r - 2)
    : l.x0 >= z.x0 + 2 && l.x1 <= z.x1 - 2 && l.y0 >= z.y0 + 2 && l.y1 <= z.y1 - 2;
  const revisa = (letreros, piezas, nombre) => {
    const vivos = letreros.filter(l => l.op === undefined || l.op > 0), ls = vivos.map(cajaTexto);
    for (let i = 0; i < ls.length; i++) {
      if (!dentroDelCuadro(ls[i])) error(`${nombre}: «${ls[i].txt}» sale del cuadro`);
      for (let j = i + 1; j < ls.length; j++) if (seEncima(ls[i], ls[j], 2)) error(`${nombre}: «${ls[i].txt}» se encima con «${ls[j].txt}»`);
      const casa = vivos[i].dentro || (ls[i].txt === 'W' ? 'rectángulo' : null);
      if (casa && !piezas.some(z => z.nombre === casa && (casa === 'rectángulo' || adentro(ls[i], z)))) error(`${nombre}: «${ls[i].txt}» no queda dentro de ${casa}`);
      const toca = piezas.find(z => z.nombre !== casa && seEncima(ls[i], z, 2));
      if (toca) error(`${nombre}: el dibujo (${toca.nombre}) toca «${ls[i].txt}»`);
    }
    for (const z of piezas) if (!dentroDelCuadro(z)) error(`${nombre}: ${z.nombre} sale del cuadro`);
  };
  for (let t = 0; t <= A.QUIETO + 2; t += 0.1) {
    const na = nombreArea(t);
    revisa(letrerosA(t).concat(FIJOS_A, na.op > 0 ? [na] : []), piezasA(t), `el calor a los ${r2(t)} s`);
    if (na.op > 0) {
      const z = cajaTexto(na);
      if (z.x0 < xV(3) + 1 || z.x1 > xV(volumen(A.T(t))) - 1) error(`la «W» no cabe en el rectángulo a los ${r2(t)} s`);
    }
  }
  for (let t = 0; t <= MQ.QUIETO + 2; t += 0.1) revisa(letrerosB(t), piezasB(t), `la máquina a los ${r2(t)} s`);
  // Las flechas no se enciman entre ellas, salvo dentro de la máquina, que las tapa.
  const fin = piezasB(MQ.QUIETO).filter(z => z.nombre.startsWith('flecha'));
  for (let i = 0; i < fin.length; i++) for (let j = i + 1; j < fin.length; j++) if (seEncima(fin[i], fin[j])) error(`se enciman ${fin[i].nombre} y ${fin[j].nombre}`);
  return { particulas: C.N, nR: NR, quietoA: A.QUIETO, quietoB: MQ.QUIETO, e: eReal, carnot: eCarnot };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { calor: escenaCalor, maquina: escenaMaquina };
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
window.__leyes = { C, A, MQ, FLECHAS, P_KPA, NR, CUANTILES, SEMILLA, cara, yTermo, xV, yP, volumen, energia, parrilla, nuevoEstado, paso, simula, copia,
  sumaObjetivo, letrerosA, letrerosB, nombreArea, FIJOS_A, piezasA, piezasB, cajaTexto, flechaPuntos, largoFlecha, opFlecha, anchoDe, textoDe, eReal, eCarnot, PRUEBA };
