/* Escenas de «Calor y temperatura» (Física, semana 14). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro final. Al llegar a su pantalla en la tele
   (tercial:diapositiva) o con «Repetir», vuelve a empezar. Este módulo atiende dos escenas:
   data-escena-fisica="equilibrio" y "mismo-calor". Aquí T es la temperatura, en °C.

   ---------------- El equilibrio ----------------
   Un bloque de hierro de 500 g (C_e = 0.11 cal/(g·°C), de la tabla de Gil) sale del agua hirviendo, a
   100 °C, y baja colgado de un hilo a un vaso de precipitados con 550 g de agua a 23 °C. Un termómetro
   de dos sondas mide a los dos, y cada lectura es la de lo que toca su sonda: la del hierro va metida
   en un agujerito del bloque (su cable sube pegado al hilo) y la del agua cuelga del borde del vaso,
   con la punta dentro del agua, junto a la pared. El hierro cede 55 cal por cada grado que baja; el agua gana 550 por cada grado
   que sube: 55 (100 − T_e) = 550 (T_e − 23), así que T_e = 30 °C, exacta. Lo que cede uno es, en cada
   cuadro, lo que gana el otro: con D = T_hierro − T_agua, T_hierro = T_e + D · 550/605 y
   T_agua = T_e − D · 55/605, así que 55 (100 − T_hierro) = 550 (T_agua − 23) siempre; y como D nunca
   es negativa, ninguna pasa de T_e.
   El calor pasa sólo por la parte del bloque que ya está en el agua: dD/dt = −f · (D + ε)/τ, con f la
   fracción sumergida. Es la forma en que se enfría algo (rápido al principio y cada vez más despacio),
   con un ε chico (0.19 °C) para que llegue a T_e en un tiempo finito y la escena no se quede a medio
   camino. Las flechas de calor salen del bloque hacia el agua; su largo es proporcional al calor que
   pasa cada segundo, f · (D + ε): miden lo más cuando más pasa, y se ocultan cuando es casi cero.
   A escala (12.5 px por cm): el vaso mide 10 cm por dentro y 13 cm de alto; el hierro (7.87 g/cm³)
   ocupa 63.5 cm³, un cubo de 3.99 cm; el agua sube de 7.00 cm a 7.81 cm al meterlo, y lo cubre. El
   bloque baja con un arranque y una llegada suaves y se queda en el fondo.

   ---------------- El mismo calor ----------------
   100 g de agua en un vaso y 100 g de hierro, a 20 °C, sobre dos lamparillas iguales: las dos llamas
   les dan el mismo calor cada segundo, hasta 1,100 cal a cada uno. El mismo termómetro de dos sondas:
   una cuelga del borde del vaso, con la punta en el agua; la otra va metida en el cubito de hierro. ΔT = Q/(m C_e): el agua sube
   1,100/100 = 11 °C, hasta 31 °C, y el hierro 1,100/11 = 100 °C, hasta 120 °C: 1/0.11 ≈ 9 veces más.
   Las flechas de la llama miden lo mismo en las dos (el mismo calor cada segundo).

   La pantalla del termómetro tiene una barra por sonda, a escala: sube 1.75 px por grado (equilibrio,
   de 0 °C a 100 °C) o 1.25 px por grado (el mismo calor, de 0 °C a 140 °C), y marca lo que dice su
   número. Los cables cuelgan sin cruzarse con nada; las sondas no tocan el vaso, el bloque ni las
   flechas (ver «Se comprueba al cargar» y scratch/rigor-fisica). Todo se
   comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
const MENOS = '−';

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
// T con subíndice: T_e.
function conSub(attrs, parent, letra, sub) {
  const t = make('text', attrs, parent);
  t.appendChild(document.createTextNode(letra));
  const s = make('tspan', { class: 'calor-sub', dy: 3 }, t);
  s.textContent = sub;
  return t;
}
const miles = n => String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const grados = t => { const r = Math.round(t); return (r < 0 ? MENOS : '') + Math.abs(r) + NB + '°C'; };
const cal = q => miles(Math.round(q / 10) * 10) + NB + 'cal';

/* ================================================================
   La física de cada escena, sin dibujar
   ================================================================ */
// El equilibrio, en g, cm, °C, cal y segundos de escena.
const EQ = { M1: 500, CE1: 0.11, T1: 100, M2: 550, T2: 23, RHO: 7.87, D: 10, H: 13, Y0: 14, PAUSA: 1.2, BAJA: 3.2, TAU: 1.5, S: 9, PASO: 0.005 };
EQ.C1 = EQ.M1 * EQ.CE1;                                // 55 cal por grado
EQ.C2 = EQ.M2 * 1;                                     // 550 cal por grado
EQ.TE = (EQ.C1 * EQ.T1 + EQ.C2 * EQ.T2) / (EQ.C1 + EQ.C2);   // 30 °C
EQ.D0 = EQ.T1 - EQ.T2;                                 // 77 °C
EQ.AREA = Math.PI * (EQ.D / 2) ** 2;                   // 78.54 cm²
EQ.LADO = Math.cbrt(EQ.M1 / EQ.RHO);                   // 3.99 cm
EQ.H0 = EQ.M2 / EQ.AREA;                               // 7.00 cm
EQ.EPS = EQ.D0 * Math.exp(-EQ.S / EQ.TAU) / (1 - Math.exp(-EQ.S / EQ.TAU));
// Dónde está la base del bloque (cm sobre el fondo del vaso) en el instante r de la escena.
function baseBloque(r) {
  const u = clamp((r - EQ.PAUSA) / EQ.BAJA), suave = (1 - Math.cos(Math.PI * u)) / 2;
  return EQ.Y0 * (1 - suave);
}
// El nivel del agua con el bloque en yb: lo sumergido empuja el agua hacia arriba.
function nivel(yb) {
  const a = EQ.LADO, a2 = a * a;
  if (yb >= EQ.H0) return EQ.H0;
  const h = (EQ.M2 - a2 * yb) / (EQ.AREA - a2);
  return h >= yb + a ? (EQ.M2 + a2 * a) / EQ.AREA : h;
}
// La tabla del enfriamiento: s = ∫ f dt (el tiempo de contacto) en cada paso de la escena.
const TABLA_EQ = (() => {
  const s = [0];
  let acum = 0, r = 0;
  while (acum < EQ.S && r < 60) {
    const yb = baseBloque(r), f = clamp((nivel(yb) - yb) / EQ.LADO);
    acum += f * EQ.PASO; r += EQ.PASO;
    s.push(Math.min(acum, EQ.S));
  }
  return { s: Float64Array.from(s), fin: r };
})();
EQ.FIN = TABLA_EQ.fin;
function equilibrio(r) {
  const yb = baseBloque(r), h = nivel(yb), f = clamp((h - yb) / EQ.LADO);
  const x = clamp(r, 0, EQ.FIN) / EQ.PASO, i = Math.min(Math.floor(x), TABLA_EQ.s.length - 2), u = x - i;
  const s = TABLA_EQ.s[i] + (TABLA_EQ.s[i + 1] - TABLA_EQ.s[i]) * u;
  const d = s >= EQ.S ? 0 : (EQ.D0 + EQ.EPS) * Math.exp(-s / EQ.TAU) - EQ.EPS;
  const tm = EQ.TE + d * EQ.C2 / (EQ.C1 + EQ.C2), ta = EQ.TE - d * EQ.C1 / (EQ.C1 + EQ.C2);
  return { yb, h, f, d, tm, ta, cede: EQ.C1 * (EQ.T1 - tm), gana: EQ.C2 * (ta - EQ.T2), flujo: f * (d > 0 ? d + EQ.EPS : 0) };
}

// El calor que pasa cada segundo, en su punto más alto: ahí las flechas miden lo más.
EQ.FLUJO_MAX = (() => { let m = 0; for (let r = 0; r <= EQ.FIN; r += EQ.PASO) m = Math.max(m, equilibrio(r).flujo); return m; })();

// El mismo calor: 100 g de agua y 100 g de hierro, la misma llama.
const MC = { M: 100, CEA: 1, CEH: 0.11, T0: 20, Q: 1100, PAUSA: 1.2, CALIENTA: 8, ENCIENDE: 0.4 };
MC.FIN = MC.PAUSA + MC.CALIENTA + 0.6;
// La intensidad de la llama (de 0 a 1): sube y baja en ENCIENDE segundos. El calor que da cada
// segundo es proporcional a ella; el total, 1,100 cal.
function llama(r) {
  const t = r - MC.PAUSA;
  if (t <= 0 || t >= MC.CALIENTA) return 0;
  return Math.min(1, t / MC.ENCIENDE, (MC.CALIENTA - t) / MC.ENCIENDE);
}
MC.AREA = MC.CALIENTA - MC.ENCIENDE;                       // ∫ llama dt
function calorDado(r) {
  const t = clamp(r - MC.PAUSA, 0, MC.CALIENTA), e = MC.ENCIENDE, c = MC.CALIENTA;
  let area;
  if (t < e) area = t * t / (2 * e);
  else if (t <= c - e) area = e / 2 + (t - e);
  else area = MC.AREA - (c - t) * (c - t) / (2 * e);
  return MC.Q * area / MC.AREA;
}
function mismoCalor(r) {
  const q = calorDado(r);
  return { q, w: llama(r), ta: MC.T0 + q / (MC.M * MC.CEA), th: MC.T0 + q / (MC.M * MC.CEH) };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('calor-temperatura: ' + m); };
  if (Math.abs(EQ.TE - 30) > 1e-12) error('T_e no es 30 °C');
  if (Math.abs(EQ.C1 * (EQ.T1 - EQ.TE) - 3850) > 1e-9 || Math.abs(EQ.C2 * (EQ.TE - EQ.T2) - 3850) > 1e-9) error('el calor no es 3,850 cal');
  let maxCuadre = 0, nivelMax = 0, antes = Infinity;
  for (let r = 0; r <= EQ.FIN + 1; r += 0.01) {
    const e = equilibrio(r);
    maxCuadre = Math.max(maxCuadre, Math.abs(e.cede - e.gana));
    if (e.tm < EQ.TE - 1e-9 || e.ta > EQ.TE + 1e-9) error('una temperatura pasa de T_e en ' + r);
    if (e.d > antes + 1e-9) error('la diferencia crece en ' + r);
    antes = e.d;
    if (e.yb < 0) error('el bloque atraviesa el fondo');
    nivelMax = Math.max(nivelMax, e.h);
  }
  if (maxCuadre > 1e-6) error('lo que cede el hierro no es lo que gana el agua');
  if (nivelMax >= EQ.H) error('el agua se desborda');
  const fin = equilibrio(EQ.FIN + 0.5);
  if (fin.tm !== EQ.TE || fin.ta !== EQ.TE || fin.yb !== 0) error('no termina en T_e con el bloque en el fondo');
  if (fin.h < EQ.LADO) error('el agua no cubre el bloque');
  // El mismo calor: el mismo Q a los dos; el hierro sube 100 °C y el agua 11 °C.
  const m = mismoCalor(MC.FIN);
  if (Math.abs(m.q - 1100) > 1e-9 || Math.abs(m.ta - 31) > 1e-9 || Math.abs(m.th - 120) > 1e-9) error('el mismo calor no da 31 °C y 120 °C');
  return { te: EQ.TE, finEq: r2(EQ.FIN), nivelMax: r2(nivelMax), lado: r2(EQ.LADO), h0: r2(EQ.H0), maxCuadre };
})();

/* ================================================================
   Las piezas del dibujo
   ================================================================ */
const MESA = 284;
// El termómetro de dos sondas: una caja sobre la mesa, de LECTOR.x1 a LECTOR.x2, con una barra por sonda
// en su pantalla (las dos barras, a la misma escala) y una toma por cable en su costado izquierdo.
const LECTOR = { x1: 206, x2: 332, arriba: 24, nombres: 266 };
function caja(svg, tomas) {
  const g = make('g', {}, svg);
  make('rect', { class: 'calor-lector', x: LECTOR.x1, y: LECTOR.arriba, width: LECTOR.x2 - LECTOR.x1, height: MESA - LECTOR.arriba, rx: 8 }, g);
  for (const y of tomas) make('rect', { class: 'calor-lector__toma', x: LECTOR.x1 - 3.5, y: y - 4, width: 4, height: 8, rx: .8 }, g);
}
// La barra de una sonda: y(T) = y0 − k T, de 0 °C a tope. Devuelve pon(T).
function termometro(svg, x, y0, k, tope, nombre) {
  const g = make('g', { class: 'calor-termometro' }, svg);
  const yTope = y0 - k * tope - 12, yBase = y0 + 6;
  make('rect', { class: 'calor-termometro__tubo', x: x - 5.5, y: yTope, width: 11, height: yBase - yTope, rx: 5.5 }, g);
  const col = make('rect', { class: 'calor-termometro__columna', x: x - 2, y: y0, width: 4, height: 3.5 }, g);
  const lectura = texto({ class: 'calor-lectura', x, y: yTope - 8, 'text-anchor': 'middle' }, g, '');
  texto({ class: 'calor-nombre', x, y: LECTOR.nombres, 'text-anchor': 'middle' }, g, nombre);
  return {
    pon(t) {
      const y = y0 - k * t;
      set(col, { y, height: y0 + 3.5 - y });
      lectura.textContent = grados(t);
    }
  };
}
// La punta de una sonda: un tubito de metal de 3.5 px de grueso, de y1 a y2.
const punta = (g, x, y1, y2) => make('rect', { class: 'calor-sonda__punta', x: x - 1.75, y: y1, width: 3.5, height: y2 - y1, rx: 1.75 }, g);
// La escala compartida entre dos termómetros: rayitas en cada tubo y los números en medio.
function escala(svg, x1, x2, y0, k, tope, cada) {
  const g = make('g', { class: 'calor-escala' }, svg);
  let d = '';
  for (let t = 0; t <= tope; t += cada / 2) {
    const y = r2(y0 - k * t), largo = t % cada === 0 ? 5 : 3;
    d += `M${r2(x1 + 6)},${y}h${largo}M${r2(x2 - 6)},${y}h${-largo}`;
    if (t % cada === 0) texto({ class: 'calor-escala__texto', x: (x1 + x2) / 2, y: y + 3.5, 'text-anchor': 'middle' }, g, String(t));
  }
  make('path', { class: 'calor-escala__raya', d }, g);
}
// Una flecha de largo L (px) desde (x, y) en la dirección (ux, uy). La punta crece con ella hasta 6 px;
// con menos de 3 px se oculta.
function flecha(g) {
  const linea = make('path', { class: 'calor-flecha', d: 'M0,0' }, g);
  const punta = make('path', { class: 'calor-flecha__punta', d: 'M0,0' }, g);
  return {
    pon(x, y, ux, uy, L) {
      if (!(L >= 3)) { set(linea, { d: 'M0,0' }); set(punta, { d: 'M0,0' }); return false; }
      const p = Math.min(6, L * 0.5), w = p * 0.6, xf = x + ux * L, yf = y + uy * L, xb = xf - ux * p, yb = yf - uy * p;
      set(linea, { d: `M${r2(x)},${r2(y)}L${r2(xb)},${r2(yb)}` });
      set(punta, { d: `M${r2(xf)},${r2(yf)}L${r2(xb - uy * w)},${r2(yb + ux * w)}L${r2(xb + uy * w)},${r2(yb - ux * w)}Z` });
      return true;
    }
  };
}
/* Los dibujos: el vaso, el hierro, la lamparilla y el tripié. Las medidas, en pixeles de cada imagen. */
const IMG = n => new URL(`./img/${n}.webp`, import.meta.url).href;
const VASO = { de: [726, 820], paredes: [27.75, 641.83], fondo: 806.13 };
const HIERRO = { de: 220, desde: .46, lado: 219.1 };
const LAMPARILLA = { de: [420, 350], mecha: [210.66, .89], piso: 349.4 };
const TRIPIE = { de: [450, 760], centro: 225.36, rejilla: 1.13, piso: 758.9 };
const imagen = (g, n, x, y, w, h) => make('image', { href: IMG(n), x, y, width: w, height: h }, g);
// Un vaso de precipitados de 10 por 13: x, el centro; ancho por dentro (px); el fondo por dentro en yF. El pico, a la izquierda.
function vaso(g, x, ancho, yF) {
  const [a, b] = VASO.paredes, k = ancho / (b - a), v = make('g', { transform: `translate(${r2(x)} ${r2(yF)}) scale(-1 1)` }, g);
  imagen(v, 'calor-vaso', -(a + b) / 2 * k, -VASO.fondo * k, VASO.de[0] * k, VASO.de[1] * k);
}
// El cubo de hierro, de lado a, con la base en (0, 0).
function hierro(g, a) { const k = a / HIERRO.lado; imagen(g, 'calor-cubo', -a / 2 - HIERRO.desde * k, -a - HIERRO.desde * k, HIERRO.de * k, HIERRO.de * k); }
// El reloj de cada escena, «Repetir» y la llegada a su pantalla.
function reloj(svg, fin, draw) {
  const raiz = svg.closest('.calor-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza(animar) { t = animar && !reducedMotion.matches ? 0 : fin; draw(t); }
  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < fin) { t += dt; draw(Math.min(t, fin)); } },
    still() { t = fin; draw(t); }
  };
}

/* ---------------- El equilibrio ---------------- */
const SE = 12.5;                                     // px por cm
const XV = 102.5, YF = MESA - 3;                     // el centro del vaso y su fondo por dentro
const yDeCm = h => YF - h * SE;
const TE_Y0 = 240, TE_K = 1.75;                      // los termómetros: 0 °C en y = 240, 1.75 px por grado
const XH = 238, XA = 298;                            // las barras del hierro y del agua
// Las sondas: la del hierro, metida en el bloque a 6 px de su centro (su cable sube junto al hilo); la del
// agua, colgada del borde derecho del vaso, con la punta en el agua a 5 px de la pared.
const XS_H = XV + 6, XS_A = 160, TOMAS_EQ = [40, 160];
function escenaEquilibrio(svg) {
  const fondo = make('g', {}, svg);
  make('path', { class: 'calor-mesa', d: `M0,${MESA}H${LECTOR.x2 + 2}` }, fondo);
  const anchoV = EQ.D * SE, a = EQ.LADO * SE;
  // El agua de atrás, el bloque, el agua de adelante (translúcida) y su superficie.
  const aguaAtras = make('rect', { class: 'calor-agua', x: XV - anchoV / 2, y: 0, width: anchoV, height: 0 }, svg);
  const hilo = make('path', { class: 'calor-hilo', d: 'M0,0' }, svg);
  const cableH = make('path', { class: 'calor-sonda', d: 'M0,0' }, svg);
  const bloque = make('g', {}, svg);
  hierro(bloque, a);
  make('circle', { class: 'calor-argolla', cx: 0, cy: r2(-a - 2.5), r: 2.5 }, bloque);
  punta(bloque, XS_H - XV, r2(-a - 6), r2(-a));
  // La sonda del agua: su punta, en el agua; el cable sube junto a la pared, pasa por el borde y cuelga
  // hasta su toma. Va antes del agua de adelante, para que se vea dentro.
  const sondaA = make('g', {}, svg);
  make('path', { class: 'calor-sonda', d: `M${XS_A},250V120Q${XS_A},114.5 ${XV + anchoV / 2},114.5Q170,114.5 170,121C170,146 180,${TOMAS_EQ[1]} ${LECTOR.x1 - 3.5},${TOMAS_EQ[1]}` }, sondaA);
  punta(sondaA, XS_A, 250, 266);
  const aguaFrente = make('rect', { class: 'calor-agua calor-agua--frente', x: XV - anchoV / 2, y: 0, width: anchoV, height: 0 }, svg);
  const superficie = make('path', { class: 'calor-agua__superficie', d: 'M0,0' }, svg);
  // El vaso, encima de todo.
  vaso(make('g', {}, svg), XV, anchoV, YF);
  // Las flechas de calor, del bloque hacia el agua, a los dos lados.
  const flechas = make('g', { class: 'calor-flechas' }, svg);
  const fIzq = flecha(flechas), fDer = flecha(flechas);
  const rotulo = texto({ class: 'calor-rotulo', x: 0, y: 0, 'text-anchor': 'middle', opacity: 0 }, flechas, 'calor');
  // Las flechas llegan hasta 3 px antes de la sonda del agua.
  const LMAX = (anchoV - a) / 2 - 13;
  // El termómetro: su caja, su escala, la línea de T_e y una barra por sonda.
  caja(svg, TOMAS_EQ);
  escala(svg, XH, XA, TE_Y0, TE_K, 100, 20);
  const yTe = TE_Y0 - TE_K * EQ.TE;
  make('path', { class: 'calor-guia', d: `M${XH - 12},${r2(yTe)}H${XA + 12}` }, svg);
  conSub({ class: 'calor-guia__texto', x: XA + 15, y: r2(yTe + 4), 'text-anchor': 'start' }, svg, 'T', 'e');
  const tH = termometro(svg, XH, TE_Y0, TE_K, 100, 'hierro');
  const tA = termometro(svg, XA, TE_Y0, TE_K, 100, 'agua');
  // El calor que cede uno y gana el otro.
  const X = 340;
  texto({ class: 'calor-cuenta__rotulo', x: X, y: 96 }, svg, 'el hierro cede');
  const qCede = texto({ class: 'calor-cuenta', x: X, y: 118 }, svg, '');
  texto({ class: 'calor-cuenta__rotulo', x: X, y: 146 }, svg, 'el agua gana');
  const qGana = texto({ class: 'calor-cuenta', x: X, y: 168 }, svg, '');
  return reloj(svg, EQ.FIN + 0.6, r => {
    const e = equilibrio(r);
    const yAgua = yDeCm(e.h), yBase = yDeCm(e.yb);
    set(aguaAtras, { y: yAgua, height: YF - yAgua });
    set(aguaFrente, { y: yAgua, height: YF - yAgua });
    set(superficie, { d: `M${r2(XV - anchoV / 2)},${r2(yAgua)}H${r2(XV + anchoV / 2)}` });
    set(bloque, { transform: `translate(${XV} ${r2(yBase)})` });
    set(hilo, { d: `M${XV},-2V${r2(yBase - a - 5)}` });
    // El cable de la sonda del hierro sube pegado al hilo, se dobla arriba y cuelga hasta su toma.
    set(cableH, { d: `M${XS_H},${r2(yBase - a - 6)}V28Q${XS_H},16 ${XS_H + 12},16C150,16 178,${TOMAS_EQ[0]} ${LECTOR.x1 - 3.5},${TOMAS_EQ[0]}` });
    // Las flechas, a media altura de lo sumergido.
    const L = LMAX * e.flujo / EQ.FLUJO_MAX;
    const ySub = (Math.max(yBase - a, yAgua) + yBase) / 2;
    const hay = fIzq.pon(XV - a / 2 - 3, ySub, -1, 0, L);
    fDer.pon(XV + a / 2 + 3, ySub, 1, 0, L);
    set(rotulo, { x: r2(XV + a / 2 + 3 + LMAX / 2), y: r2(ySub - 7), opacity: hay && L > LMAX * 0.35 ? 1 : 0 });
    tH.pon(e.tm);
    tA.pon(e.ta);
    qCede.textContent = cal(e.cede);
    qGana.textContent = cal(e.gana);
  });
}

/* ---------------- El mismo calor ---------------- */
const SM = 10;                                       // px por cm
const MC_Y0 = 240, MC_K = 1.25;                      // 0 °C en y = 240, 1.25 px por grado
const XTA = 238, XTH = 298, TOMAS_MC = [84, 136];
// Una lamparilla de alcohol con su tripié y su rejilla: x, el centro. Devuelve la llama y la flecha.
function estufa(g, x) {
  // El tripié, de 12 cm; adentro, la lamparilla: con todo y mecha, 5 cm.
  const yRejilla = MESA - 12 * SM, yLlama = MESA - 5 * SM + 1, t = 12 * SM / (TRIPIE.piso - TRIPIE.rejilla), l = 5 * SM / (LAMPARILLA.piso - LAMPARILLA.mecha[1]);
  imagen(g, 'calor-tripie', x - TRIPIE.centro * t, yRejilla - TRIPIE.rejilla * t, TRIPIE.de[0] * t, TRIPIE.de[1] * t);
  imagen(g, 'calor-mechero', x - LAMPARILLA.mecha[0] * l, MESA - LAMPARILLA.piso * l, LAMPARILLA.de[0] * l, LAMPARILLA.de[1] * l);
  // La flama: azul en la base, donde se ve la mecha, y amarilla arriba.
  const llamaG = make('g', { class: 'calor-llama', opacity: 0 }, g);
  make('path', { class: 'calor-llama__fuera', d: 'M0,3C-5.4,3 -7.4,-3.6 -6.2,-10C-5,-16.4 -1.6,-20 0,-28.5C1.6,-20 5,-16.4 6.2,-10C7.4,-3.6 5.4,3 0,3Z' }, llamaG);
  make('path', { class: 'calor-llama__dentro', d: 'M0,-3C-2.6,-3 -3.5,-6.4 -2.9,-9.6C-2.3,-13 -.8,-15 0,-19.5C.8,-15 2.3,-13 2.9,-9.6C3.5,-6.4 2.6,-3 0,-3Z' }, llamaG);
  return { llamaG, yLlama, yRejilla };
}
function escenaMismoCalor(svg) {
  const fondo = make('g', {}, svg);
  make('path', { class: 'calor-mesa', d: `M0,${MESA}H${LECTOR.x2 + 2}` }, fondo);
  const XAG = 55, XFE = 150;
  const color = make('linearGradient', { id: 'calor-llama-color', x1: 0, y1: 1, x2: 0, y2: 0 }, make('defs', {}, svg));
  for (const [en, c, o] of [[0, '#5f8ccb', .5], [.2, '#7f9fd0', .55], [.42, '#f0a03a', .9], [1, '#f4b64c', .85]]) make('stop', { offset: en, 'stop-color': c, 'stop-opacity': o }, color);
  const eA = estufa(fondo, XAG), eH = estufa(fondo, XFE);
  // El agua: un vaso de 5.5 cm por dentro con 100 cm³: 4.21 cm de agua.
  const anchoV = 5.5 * SM, altoV = 7 * SM, yF = eA.yRejilla - 1.2;
  const hAgua = MC.M / (Math.PI * 2.75 * 2.75);
  // La sonda del agua cuelga del borde derecho del vaso, con la punta en el agua a 5 px de la pared; su cable
  // cuelga hasta la toma. Va antes del agua, para que se vea dentro.
  const xs = XAG + anchoV / 2 - 5, yB = r2(yF - altoV);
  make('path', { class: 'calor-sonda', d: `M${xs},138V${yB + 3.5}Q${xs},${yB - 3.5} ${XAG + anchoV / 2},${yB - 3.5}Q${xs + 10},${yB - 3.5} ${xs + 10},${yB + 3.5}C${xs + 12.5},110 180,100 ${LECTOR.x1 - 3.5},${TOMAS_MC[0]}` }, fondo);
  punta(fondo, xs, 138, 154);
  make('rect', { class: 'calor-agua calor-agua--sola', x: XAG - anchoV / 2, y: r2(yF - hAgua * SM), width: anchoV, height: r2(hAgua * SM) }, fondo);
  make('path', { class: 'calor-agua__superficie', d: `M${XAG - anchoV / 2},${r2(yF - hAgua * SM)}H${XAG + anchoV / 2}` }, fondo);
  vaso(fondo, XAG, anchoV, yF);
  // El hierro: 100 g a 7.87 g/cm³, un cubo de 2.33 cm, sobre la rejilla.
  const a = Math.cbrt(MC.M / EQ.RHO) * SM, yR = eH.yRejilla - .2;
  const bloque = make('g', { transform: `translate(${XFE} ${r2(yR)})` }, fondo);
  hierro(bloque, a);
  // La sonda del hierro, metida en un agujerito del cubito; su cable sube, se dobla y cuelga hasta su toma.
  punta(bloque, 0, r2(-a - 6), r2(-a));
  make('path', { class: 'calor-sonda', d: `M${XFE},${r2(yR - a - 6)}V126Q${XFE},117 ${XFE + 9},117C180,117 186,${TOMAS_MC[1]} ${LECTOR.x1 - 3.5},${TOMAS_MC[1]}` }, fondo);
  // Las flechas de calor, de la llama a la rejilla: miden lo mismo en las dos.
  const flechas = make('g', { class: 'calor-flechas' }, svg);
  const fA = flecha(flechas), fH = flecha(flechas);
  const LMAX = (eA.yLlama - 31) - (eA.yRejilla + 4);
  // El termómetro: su caja, su escala, de 0 °C a 140 °C, y una barra por sonda.
  caja(svg, TOMAS_MC);
  escala(svg, XTA, XTH, MC_Y0, MC_K, 140, 20);
  const tA = termometro(svg, XTA, MC_Y0, MC_K, 140, 'agua');
  const tH = termometro(svg, XTH, MC_Y0, MC_K, 140, 'hierro');
  const X = 340;
  texto({ class: 'calor-cuenta__rotulo', x: X, y: 110 }, svg, 'cada uno');
  texto({ class: 'calor-cuenta__rotulo', x: X, y: 126 }, svg, 'recibe');
  const qDado = texto({ class: 'calor-cuenta', x: X, y: 150 }, svg, '');
  return reloj(svg, MC.FIN, r => {
    const e = mismoCalor(r);
    // La llama titila un poco: crece y se encoge, nunca toca la rejilla.
    const titila = 1 + 0.05 * Math.sin(2 * Math.PI * 1.7 * r) + 0.03 * Math.sin(2 * Math.PI * 3.1 * r + 1);
    set(eA.llamaG, { opacity: r2(e.w), transform: `translate(${XAG} ${eA.yLlama}) scale(1 ${r2(titila)})` });
    set(eH.llamaG, { opacity: r2(e.w), transform: `translate(${XFE} ${eH.yLlama}) scale(1 ${r2(titila)})` });
    const L = LMAX * e.w;
    fA.pon(XAG, eA.yLlama - 31, 0, -1, L);
    fH.pon(XFE, eH.yLlama - 31, 0, -1, L);
    tA.pon(e.ta);
    tH.pon(e.th);
    qDado.textContent = cal(e.q);
  });
}

/* ---------------- Reloj compartido ---------------- */
const factories = { equilibrio: escenaEquilibrio, 'mismo-calor': escenaMismoCalor };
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
window.__calorEscenas = {
  EQ, MC, SE, SM, XV, YF, MESA, TE_Y0, TE_K, MC_Y0, MC_K, PRUEBA, equilibrio, mismoCalor, nivel, baseBloque, yDeCm
};
