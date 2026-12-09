/* Escenas de «La torca y la ley de Hooke» (Física, semana 25). Mismo contrato que las demás escenas de Tercial: cada
   escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando está a la vista y, con movimiento
   reducido, dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve a
   empezar. Este módulo atiende dos escenas: data-escena-fisica="romana" y data-escena-fisica="resorte".

   ---------------- La romana ----------------
   Una romana cuelga de una viga. Su barra gira alrededor del eje: un costal de 5 kg (50 N) cuelga a 0.1 m a la
   izquierda del eje, y un pilón de 1 kg (10 N) se corre por el brazo largo: se detiene en 0.1, 0.3 y 0.5 m. La torca
   del costal es 50 × 0.1 = 5 N·m; la del pilón, 10 × d: 1, 3 y 5 N·m. Con 0.1 y 0.3 m gana el costal y la barra se
   queda recargada en la guarda (un tope que la deja inclinarse a lo más 8°); con 0.5 m las torcas se igualan y la
   barra se nivela sola. Así se gradúa una romana: cada 10 cm que se aleja el pilón equilibran 1 kg más en el gancho.
   Los ganchos cuelgan de puntos alineados con el eje: al inclinarse la barra, los dos brazos de palanca se acortan
   igual (d cos θ), y la comparación no cambia. La barra sola está hecha para quedar nivelada: su centro está 4 cm
   bajo el eje, y su peso (12 N) no hace torca cuando está derecha y la endereza cuando se inclina:
   0.48 sen θ N·m.
   El giro es el de verdad: I θ'' = 50 × 0.1 cos θ − 10 d cos θ − 0.48 sen θ − c θ', con θ positivo cuando baja el
   costal (contra las manecillas), I = 0.1 + 5 × 0.1² + 1 × d² kg·m² y un amortiguamiento c con el que, al final,
   ζ = 0.6. Se resuelve al cargar, con Runge-Kutta de 1/240 s; la guarda detiene la barra en seco. La barra despega
   de la guarda cuando (5 − 10 d) cos 8° < 0.48 sen 8°, con d > 0.493 m, y se nivela cuando el pilón llega a 0.5 m.
   Pasos: a 0.6 s, las cuentas; de 3.5 a 5.5 s, el pilón va de 0.1 a 0.3 m; de 8.5 a 11.5 s, de 0.3 a 0.5 m; cuando
   la barra queda a menos de 1° de nivel, «5 N·m = 5 N·m: equilibrio» (todavía se pasa 0.75° y regresa: en la punta,
   3 px). El cuadro fijo es el de la barra ya quieta, a menos de 0.05°.

   ---------------- El resorte que cuelga ----------------
   Un resorte de k = 40 N/m cuelga de un soporte, junto a una regla en centímetros con el cero en su punta. Se le
   cuelgan, una por una, tres pesas de 200 g (2 N cada una), cada una del asa de la anterior. Cada pesa llega quieta,
   se engancha y se suelta: el resorte baja y sube, cada vez menos, hasta quedarse en x = mg/k: 0.05, 0.1 y 0.15 m
   (5, 10 y 15 cm). El movimiento es el de un resorte amortiguado: m x'' = mg − kx − c x', con c = 1.6 N·s/m, el
   mismo para las tres (el aire frena igual), resuelto con la fórmula exacta. Va en cámara lenta, 3 veces más
   despacio. Cada vaivén dura 2π√(m/k) / √(1 − ζ²): con una pesa (ζ ≈ 0.28) dura 0.46 s, un 4% más que
   2π√(m/k) = 0.44 s; con dos, 0.64 s; con tres, 0.78 s (ζ ≈ 0.16, un 1.4% más que 0.77 s). Al enganchar la pesa nueva,
   que llega quieta, la cantidad de movimiento se conserva. A la derecha, la gráfica de F contra x: cuando el resorte
   se calma (lo que le queda de vaivén mide menos de 1 px), aparece su punto: (0.05, 2), (0.1, 4), (0.15, 6). Al
   final, la recta que pasa por el origen, con pendiente k = 40 N/m, y el triángulo bajo ella: su área,
   ½ × 0.15 × 6 = 0.45 J, es la energía que guarda el resorte, ½kx² = ½ × 40 × 0.15² = 0.45 J.
   Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
const suave = u => { const v = clamp(u); return v * v * (3 - 2 * v); };
const G = 10;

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
// Cambia el texto sólo si cambió (cada cuadro lo pide).
function escribe(nodo, contenido) { if (nodo.textContent !== contenido) nodo.textContent = contenido; }
// Lo que mide un letrero, en px de la escena, con la letra del celular (13 px), la más grande que usa: las letras
// y las cifras miden unos 0.6 em; el espacio y los signos angostos, 0.3. Sirve para comprobar al cargar que ningún
// letrero toca otro ni una figura (las pruebas de fotogramas lo miden de verdad, con getBBox).
const FS = 13;
const anchoDe = s => [...s].reduce((w, ch) => w + (/[\s,.:;·]/.test(ch) ? 0.3 : 0.6), 0) * FS;
function caja(x, y, txt, ancla = 'start', ancho) {
  const w = ancho || anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.22 * FS, txt };
}
const seEncima = (a, b, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;
const dentroDelCuadro = c => c.x0 >= 0 && c.x1 <= 480 && c.y0 >= 0 && c.y1 <= 300;
const num = v => String(r2(v));

/* ==================================================================
   La romana
   ================================================================== */
const RO = {
  PX: 400,                        // px por metro, a lo largo de la barra
  AX: 150, AY: 80,                // el eje
  M1: 5, D1: 0.1,                 // el costal: 5 kg, colgado a 0.1 m a la izquierda del eje
  M2: 1,                          // el pilón: 1 kg, se corre por el brazo largo
  PARADAS: [0.1, 0.3, 0.5],       // dónde se detiene el pilón
  CORRIDAS: [[3.5, 2], [8.5, 3]], // cuándo empieza cada corrida del pilón y cuánto dura, en s
  IZQ: -0.15, DER: 0.62,          // los extremos de la barra, en m
  MARCAS: [0.1, 0.2, 0.3, 0.4, 0.5],
  MEDIA: 3,                       // media barra, en px: se dibuja de 6 px, con las puntas redondas
  TOPE: 8 * Math.PI / 180,        // la guarda la deja inclinarse a lo más 8°
  K: 0.48,                        // lo que la endereza: 12 N de barra con su centro 4 cm bajo el eje, en N·m por radián
  IB: 0.1,                        // la inercia de la barra sola, en kg·m²
  ZETA: 0.6,                      // el amortiguamiento, con el pilón en 0.5 m
  T_LET: 0.6,
  VIGA: [96, 432, 8, 16],         // la viga del techo: x0, x1, y0, y1
  GUARDA: [388, 418, 2.4],        // la guarda: dónde empiezan sus topes, dónde baja su varilla y su grueso
  ANILLO: 4.5,                    // los anillos que abrazan la barra
  HILO1: 22, SACO: [72, 96],      // el costal: su cordón y su tamaño (18 × 24 cm)
  HILO2: 20, PESA: [22, 30],      // el pilón: su gancho y su tamaño (5.5 × 7.5 cm, de hierro)
  Y_CUENTA: 258, Y_VEREDICTO: 287,
  DT: 1 / 240, T_FIN: 24,
  NIVEL: 1 * Math.PI / 180,       // «nivelada»: a menos de 1° (en la punta, 4 px)
  QUIETA: 0.05 * Math.PI / 180    // el cuadro fijo: a menos de 0.05°
};
RO.inercia = d => RO.IB + RO.M1 * RO.D1 ** 2 + RO.M2 * d ** 2;
RO.C = 2 * RO.ZETA * Math.sqrt(RO.K * RO.inercia(RO.PARADAS[2]));
// Dónde despega la barra de la guarda: (5 − 10 d) cos 8° = 0.48 sen 8°.
RO.D_DESPEGA = (RO.M1 * RO.D1 - RO.K * Math.tan(RO.TOPE) / G) / RO.M2;
// La guarda: sus topes quedan justo donde toca la punta de la barra inclinada 8° (su orilla, con la punta redonda).
RO.SUBE = RO.DER * RO.PX * Math.sin(RO.TOPE) + RO.MEDIA;     // lo que sube (o baja) la orilla de la punta
RO.Y_TOPES = [RO.AY - RO.SUBE - RO.GUARDA[2] / 2, RO.AY + RO.SUBE + RO.GUARDA[2] / 2];

// Dónde va el pilón: se corre de una parada a la siguiente, arrancando y frenando suave.
function pilonEn(t) {
  let d = RO.PARADAS[0];
  RO.CORRIDAS.forEach(([t0, dura], i) => { d += (RO.PARADAS[i + 1] - RO.PARADAS[i]) * suave((t - t0) / dura); });
  return d;
}
// La torca sobre la barra, positiva cuando baja el costal (contra las manecillas del reloj).
const torcaRomana = (th, w, d) => G * (RO.M1 * RO.D1 - RO.M2 * d) * Math.cos(th) - RO.K * Math.sin(th) - RO.C * w;
// El giro, resuelto al cargar con Runge-Kutta; la guarda la detiene en seco. Empieza recargada en la guarda.
RO.N = Math.round(RO.T_FIN / RO.DT);
RO.TH = new Float64Array(RO.N + 1);
(() => {
  let th = RO.TOPE, w = 0;
  RO.TH[0] = th;
  const acel = (t, a, b) => { const d = pilonEn(t); return torcaRomana(a, b, d) / RO.inercia(d); };
  for (let i = 0; i < RO.N; i++) {
    const t = i * RO.DT, h = RO.DT;
    const k1t = w, k1w = acel(t, th, w);
    const k2t = w + h / 2 * k1w, k2w = acel(t + h / 2, th + h / 2 * k1t, w + h / 2 * k1w);
    const k3t = w + h / 2 * k2w, k3w = acel(t + h / 2, th + h / 2 * k2t, w + h / 2 * k2w);
    const k4t = w + h * k3w, k4w = acel(t + h, th + h * k3t, w + h * k3w);
    th += h / 6 * (k1t + 2 * k2t + 2 * k3t + k4t);
    w += h / 6 * (k1w + 2 * k2w + 2 * k3w + k4w);
    if (th > RO.TOPE) { th = RO.TOPE; w = 0; }
    if (th < -RO.TOPE) { th = -RO.TOPE; w = 0; }
    RO.TH[i + 1] = th;
  }
})();
function anguloRomana(t) {
  if (!(t > 0)) return RO.TH[0];
  const f = t / RO.DT, i = Math.floor(f);
  if (i >= RO.N) return RO.TH[RO.N];
  return RO.TH[i] + (RO.TH[i + 1] - RO.TH[i]) * (f - i);
}
// Cuándo queda nivelada para siempre (a menos de 1°), cuándo ya no se le nota el vaivén (a menos de 0.05°) y cuándo
// despega de la guarda.
const desdeQue = tol => { let i = RO.N; while (i > 0 && Math.abs(RO.TH[i - 1]) < tol) i--; return Math.ceil(i * RO.DT * 10) / 10; };
RO.T_EQ = desdeQue(RO.NIVEL);
RO.T_DESPEGA = (() => { let i = 0; while (i < RO.N && RO.TH[i] === RO.TOPE) i++; return i * RO.DT; })();
RO.QUIETO = Math.max(RO.T_EQ + 1.6, desdeQue(RO.QUIETA));
// Cuándo se ve cada cuenta del pilón: desde que se detiene hasta que vuelve a correrse.
RO.VENTANAS = RO.PARADAS.map((_, k) => [k === 0 ? RO.T_LET : RO.CORRIDAS[k - 1][0] + RO.CORRIDAS[k - 1][1] + 0.3,
  k < RO.CORRIDAS.length ? RO.CORRIDAS[k][0] : Infinity]);

// Todo lo que se dibuja en el instante t.
function romanaEn(t) {
  const th = anguloRomana(t), d = pilonEn(t), c = Math.cos(th), s = Math.sin(th);
  const enBarra = m => [RO.AX + m * RO.PX * c, RO.AY - m * RO.PX * s];
  const gancho = enBarra(-RO.D1), anillo = enBarra(d);
  const saco = [gancho[0], gancho[1] + RO.HILO1], pesa = [anillo[0], anillo[1] + RO.HILO2];
  return {
    t, th, d, c, s, enBarra, gancho, anillo, saco, pesa,
    izq: enBarra(RO.IZQ), der: enBarra(RO.DER),
    // Las torcas, con la barra derecha (F × d) y con la barra como esté (F × d cos θ).
    tau1: G * RO.M1 * RO.D1, tau2: G * RO.M2 * d,
    brazo1: RO.D1 * c, brazo2: d * c,
    cajaSaco: { x0: saco[0] - RO.SACO[0] / 2, x1: saco[0] + RO.SACO[0] / 2, y0: saco[1] - 6, y1: saco[1] + RO.SACO[1] },
    cajaPesa: { x0: pesa[0] - RO.PESA[0] / 2, x1: pesa[0] + RO.PESA[0] / 2, y0: pesa[1], y1: pesa[1] + RO.PESA[1] }
  };
}
// La parada en la que está detenido el pilón (o −1 si va corriendo).
function paradaEn(t) {
  const d = pilonEn(t);
  return RO.PARADAS.findIndex(p => Math.abs(p - d) < 1e-9);
}
function cuentaPilon(k) {
  const d = RO.PARADAS[k];
  return `pilón: 10 × ${num(d)} = ${num(G * RO.M2 * d)} N·m`;
}
const CUENTA_COSTAL = 'costal: 50 × 0.1 = 5 N·m';
const veredicto = k => `5 N·m contra ${num(G * RO.M2 * RO.PARADAS[k])} N·m: baja el lado del costal`;
const EQUILIBRIO = '5 N·m = 5 N·m: equilibrio';

// El costal: un saco amarrado arriba, con la panza abajo. (x0, y0) es su amarre.
function caminoSaco(x0, y0) {
  const a = RO.SACO[0] / 2, h = RO.SACO[1];
  return `M${r2(x0 - 5)},${r2(y0)}L${r2(x0 + 5)},${r2(y0)}L${r2(x0 + 7)},${r2(y0 + 9)}` +
    `C${r2(x0 + 26)},${r2(y0 + 14)} ${r2(x0 + a)},${r2(y0 + 38)} ${r2(x0 + a - 2)},${r2(y0 + h - 16)}` +
    `Q${r2(x0 + a - 4)},${r2(y0 + h)} ${r2(x0)},${r2(y0 + h)}` +
    `Q${r2(x0 - a + 4)},${r2(y0 + h)} ${r2(x0 - a + 2)},${r2(y0 + h - 16)}` +
    `C${r2(x0 - a)},${r2(y0 + 38)} ${r2(x0 - 26)},${r2(y0 + 14)} ${r2(x0 - 7)},${r2(y0 + 9)}Z`;
}
// El pilón: una pera de hierro con su argolla. (x0, y0) es lo de arriba de la argolla.
function caminoPilon(x0, y0) {
  const a = RO.PESA[0] / 2, h = RO.PESA[1];
  return `M${r2(x0 - 3)},${r2(y0 + 6)}L${r2(x0 + 3)},${r2(y0 + 6)}` +
    `C${r2(x0 + 4)},${r2(y0 + 12)} ${r2(x0 + a)},${r2(y0 + 14)} ${r2(x0 + a)},${r2(y0 + 21)}` +
    `Q${r2(x0 + a)},${r2(y0 + h)} ${r2(x0)},${r2(y0 + h)}` +
    `Q${r2(x0 - a)},${r2(y0 + h)} ${r2(x0 - a)},${r2(y0 + 21)}` +
    `C${r2(x0 - a)},${r2(y0 + 14)} ${r2(x0 - 4)},${r2(y0 + 12)} ${r2(x0 - 3)},${r2(y0 + 6)}Z`;
}
function caminoGuarda() {
  const [x0, x1] = RO.GUARDA, [yT, yB] = RO.Y_TOPES;
  return `M${x0},${r2(yT)}H${x1}V${r2(yB)}H${x0}M${x1},${RO.VIGA[3]}V${r2(yT)}`;
}
// Las marcas de la barra, en su orilla de arriba: de la orilla hacia afuera, 4 px.
function caminoMarcas(p) {
  const nx = -p.s, ny = -p.c;
  return RO.MARCAS.map(m => {
    const [x, y] = p.enBarra(m);
    return `M${r2(x + nx * RO.MEDIA)},${r2(y + ny * RO.MEDIA)}L${r2(x + nx * (RO.MEDIA + 4))},${r2(y + ny * (RO.MEDIA + 4))}`;
  }).join('');
}
function letrerosRomana(t) {
  const p = romanaEn(t), k = paradaEn(t), L = [];
  L.push({ x: RO.AX - 14, y: RO.AY - 16, txt: 'eje', ancla: 'end' });
  L.push({ x: p.saco[0], y: p.saco[1] + RO.SACO[1] + 18, txt: '50 N', ancla: 'middle' });
  L.push({ x: p.pesa[0], y: p.pesa[1] + RO.PESA[1] + 16, txt: '10 N', ancla: 'middle' });
  L.push({ x: 16, y: RO.Y_CUENTA, txt: CUENTA_COSTAL, ancla: 'start' });
  if (k >= 0) L.push({ x: 464, y: RO.Y_CUENTA, txt: cuentaPilon(k), ancla: 'end' });
  if (k >= 0 && k < 2) L.push({ x: 240, y: RO.Y_VEREDICTO, txt: veredicto(k), ancla: 'middle' });
  if (k === 2) L.push({ x: 240, y: RO.Y_VEREDICTO, txt: EQUILIBRIO, ancla: 'middle' });
  return L;
}

function escenaRomana(svg) {
  const [vx0, vx1, vy0, vy1] = RO.VIGA;
  make('rect', { class: 'th-viga', x: vx0, y: vy0, width: vx1 - vx0, height: vy1 - vy0 }, svg);
  make('path', { class: 'th-varilla', d: `M${RO.AX},${vy1}V${RO.AY - 8}` }, svg);
  make('path', { class: 'th-guarda', d: caminoGuarda() }, svg);
  // Lo que cuelga: el cordón del costal y el saco; el gancho del pilón y el pilón.
  const cordon1 = make('path', { class: 'th-cordon', d: 'M0,0' }, svg);
  const saco = make('path', { class: 'th-saco', d: 'M0,0' }, svg);
  const amarre = make('path', { class: 'th-amarre', d: 'M0,0' }, svg);
  const cordon2 = make('path', { class: 'th-gancho', d: 'M0,0' }, svg);
  const pilon = make('path', { class: 'th-pilon', d: 'M0,0' }, svg);
  // La barra, sus marcas y los dos anillos que la abrazan.
  const barra = make('path', { class: 'th-barra', d: 'M0,0' }, svg);
  const marcas = make('path', { class: 'th-marca', d: 'M0,0' }, svg);
  const anillo1 = make('circle', { class: 'th-anillo', r: RO.ANILLO, cx: -20, cy: -20 }, svg);
  const anillo2 = make('circle', { class: 'th-anillo', r: RO.ANILLO, cx: -20, cy: -20 }, svg);
  // La placa de la armadura, encima de la barra, con el perno del eje.
  make('rect', { class: 'th-placa', x: RO.AX - 7, y: RO.AY - 13, width: 14, height: 20, rx: 4 }, svg);
  make('circle', { class: 'th-perno', cx: RO.AX, cy: RO.AY, r: 2.6 }, svg);
  // Los letreros.
  texto({ class: 'th-rotulo', 'text-anchor': 'end', x: RO.AX - 14, y: RO.AY - 16 }, svg, 'eje');
  const tPeso1 = texto({ class: 'th-rotulo', 'text-anchor': 'middle', x: -100, y: -100, opacity: 0 }, svg, '50 N');
  const tPeso2 = texto({ class: 'th-rotulo', 'text-anchor': 'middle', x: -100, y: -100, opacity: 0 }, svg, '10 N');
  const tCuenta1 = texto({ class: 'th-valor', x: 16, y: RO.Y_CUENTA, opacity: 0 }, svg, CUENTA_COSTAL);
  const tCuenta2 = texto({ class: 'th-valor', 'text-anchor': 'end', x: 464, y: RO.Y_CUENTA, opacity: 0 }, svg, cuentaPilon(0));
  const tVeredicto = texto({ class: 'th-valor', 'text-anchor': 'middle', x: 240, y: RO.Y_VEREDICTO, opacity: 0 }, svg, veredicto(0));
  const tEquilibrio = texto({ class: 'th-valor th-valor--fuerte', 'text-anchor': 'middle', x: 240, y: RO.Y_VEREDICTO, opacity: 0 }, svg, EQUILIBRIO);

  return relojContinuo(svg, RO.QUIETO, t => {
    const p = romanaEn(t);
    set(barra, { d: `M${r2(p.izq[0])},${r2(p.izq[1])}L${r2(p.der[0])},${r2(p.der[1])}` });
    set(marcas, { d: caminoMarcas(p) });
    set(anillo1, { cx: p.gancho[0], cy: p.gancho[1] });
    set(anillo2, { cx: p.anillo[0], cy: p.anillo[1] });
    // Lo que cuelga va siempre en vertical, bajo su anillo.
    set(cordon1, { d: `M${r2(p.gancho[0])},${r2(p.gancho[1] + RO.ANILLO)}V${r2(p.saco[1])}` });
    set(saco, { d: caminoSaco(...p.saco) });
    set(amarre, { d: `M${r2(p.saco[0] - 7)},${r2(p.saco[1] + 6)}H${r2(p.saco[0] + 7)}` });
    set(cordon2, { d: `M${r2(p.anillo[0])},${r2(p.anillo[1] + RO.ANILLO)}V${r2(p.pesa[1] + 6)}` });
    set(pilon, { d: caminoPilon(...p.pesa) });
    const op = r2(sube(t, RO.T_LET));
    set(tPeso1, { x: p.saco[0], y: p.saco[1] + RO.SACO[1] + 18, opacity: op });
    set(tPeso2, { x: p.pesa[0], y: p.pesa[1] + RO.PESA[1] + 16, opacity: op });
    set(tCuenta1, { opacity: op });
    // La cuenta del pilón, sólo cuando está detenido; el veredicto, un poco después.
    let k = RO.VENTANAS.findIndex(([a, b]) => t >= a - 0.6 && t < b + 0.3);
    if (k < 0) k = 0;
    const [a, b] = RO.VENTANAS[k];
    escribe(tCuenta2, cuentaPilon(k));
    set(tCuenta2, { opacity: r2(sube(t, a, 0.5) * (1 - sube(t, b, 0.3))) });
    if (k < 2) escribe(tVeredicto, veredicto(k));
    set(tVeredicto, { opacity: k < 2 ? r2(sube(t, a + 0.4, 0.5) * (1 - sube(t, b, 0.3))) : 0 });
    set(tEquilibrio, { opacity: r2(sube(t, RO.T_EQ, 0.6)) });
  });
}

/* ==================================================================
   El resorte que cuelga
   ================================================================== */
const RE = {
  K: 40, M: 0.2, N: 3,             // el resorte: 40 N/m; tres pesas de 200 g (2 N cada una)
  C: 1.6,                          // el amortiguamiento, en N·s/m: el mismo para las tres
  LENTO: 3,                        // cámara lenta: 3 veces más despacio
  PX: 480,                         // px por metro, de alto
  SX: 124, Y_ARRIBA: 26,           // de dónde cuelga el resorte (la orilla de abajo del brazo)
  L0: 0.15,                        // su largo sin estirar, con sus dos ganchos: 0.15 m = 72 px
  GANCHO: 6, VUELTAS: 12, RADIO: 8,
  PESA: [6, 14, 5, 18],            // cada pesa: su gancho, su cuerpo, su asa (de alto) y su ancho: 25 px de alto
  PISO: 288,
  REGLA: [90, 100],                // la regla: de x = 90 a 100, con el cero en la punta del resorte sin estirar
  REGLA_CM: 20,
  DESDE_X: 204,                    // de dónde llega cada pesa
  GRAF: { X0: 250, Y0: 252, PXM: 1000, PXN: 25, XMAX: 0.21, FMAX: 8.5 },
  T_LET: 0.6, A1: 1.2, LLEGA: 1.6, ESPERA: 0.4, TRAS: 0.8, UMBRAL: 1
};
RE.ALTO_PESA = RE.PESA[0] + RE.PESA[1] + RE.PESA[2];
RE.Y0 = RE.Y_ARRIBA + RE.L0 * RE.PX;                      // la punta del resorte sin estirar: y = 98
RE.masa = i => RE.M * i;
RE.equilibrio = i => RE.masa(i) * G / RE.K;               // x = mg/k: 0.05, 0.1 y 0.15 m
// Las tres fases: cuándo llega cada pesa, cuándo se suelta y cuándo se calma; y la fórmula exacta de cada vaivén.
RE.FASES = [];
(() => {
  let A = RE.A1, previa = null;
  for (let i = 1; i <= RE.N; i++) {
    const m = RE.masa(i), w0 = Math.sqrt(RE.K / m), z = RE.C / (2 * Math.sqrt(RE.K * m)), wd = w0 * Math.sqrt(1 - z * z);
    const R = A + RE.LLEGA + RE.ESPERA;
    // Al soltarla: la posición sigue donde estaba y la cantidad de movimiento se conserva (la pesa nueva llega quieta).
    let x0 = 0, v0 = 0;
    if (previa) { const e = estadoEn(previa, (R - previa.R) / RE.LENTO); x0 = e.x; v0 = e.v * previa.m / m; }
    const xe = RE.equilibrio(i), u0 = x0 - xe;
    const fase = { i, m, w0, z, wd, A, R, xe, x0, v0, a: u0, b: (v0 + z * w0 * u0) / wd };
    // Se calma cuando lo que le queda de vaivén (la envolvente) mide menos de 1 px.
    const amp = Math.hypot(fase.a, fase.b) * RE.PX;
    fase.S = R + RE.LENTO * Math.log(amp / RE.UMBRAL) / (z * w0);
    fase.periodo = 2 * Math.PI / wd;
    RE.FASES.push(fase);
    previa = fase;
    A = fase.S + RE.TRAS;
  }
})();
// x(τ) y su velocidad, con τ en segundos de verdad desde que se soltó la pesa: u = e^(−ζω₀τ)(a cos ω_d τ + b sen ω_d τ).
function estadoEn(f, tau) {
  const e = Math.exp(-f.z * f.w0 * tau), co = Math.cos(f.wd * tau), se = Math.sin(f.wd * tau);
  const u = e * (f.a * co + f.b * se);
  const du = e * ((-f.z * f.w0) * (f.a * co + f.b * se) + f.wd * (-f.a * se + f.b * co));
  return { x: f.xe + u, v: du };
}
RE.T_RECTA = RE.FASES[RE.N - 1].S + 1;
RE.T_K = RE.T_RECTA + 1.2;
RE.T_AREA = RE.T_K + 1.4;
RE.QUIETO = Math.ceil((RE.T_AREA + 2.2) * 10) / 10;
// Lo que se estira el resorte en el instante t, en metros, y cuántas pesas cuelgan de él.
function estiramiento(t) {
  let f = null;
  for (const fase of RE.FASES) if (t >= fase.R) f = fase;
  return f ? estadoEn(f, (t - f.R) / RE.LENTO).x : 0;
}
function resorteEn(t) {
  const x = estiramiento(t), punta = RE.Y0 + x * RE.PX;
  const colgadas = RE.FASES.filter(f => t >= f.R).length;
  const pesas = [];
  for (let j = 1; j <= RE.N; j++) {
    const f = RE.FASES[j - 1], arriba = punta + (j - 1) * RE.ALTO_PESA;
    if (j <= colgadas) { pesas.push({ x: RE.SX, y: arriba, op: 1 }); continue; }
    // La que viene llegando: la trae una mano invisible, quieta, a la altura de donde se va a enganchar.
    if (t >= f.A) {
      const u = suave((t - f.A) / RE.LLEGA);
      pesas.push({ x: RE.DESDE_X + (RE.SX - RE.DESDE_X) * u, y: arriba, op: sube(t, f.A, 0.3) });
    } else pesas.push(null);
  }
  return { t, x, punta, colgadas, pesas };
}
// Las espiras del resorte, parejas: un gancho de 6 px arriba y otro abajo, y la espiral entre los dos.
function caminoResorte(punta) {
  const y0 = RE.Y_ARRIBA + RE.GANCHO, y1 = punta - RE.GANCHO, n = 2 * RE.VUELTAS, paso = (y1 - y0) / n;
  let d = `M${RE.SX},${RE.Y_ARRIBA}V${r2(y0)}`;
  for (let k = 0; k < n; k++) d += `L${RE.SX + (k % 2 ? -RE.RADIO : RE.RADIO)},${r2(y0 + paso * (k + 0.5))}`;
  return d + `L${RE.SX},${r2(y1)}V${r2(punta)}`;
}
// Una pesa: su gancho (de su orilla de arriba), su cuerpo y su asa abajo, de donde cuelga la siguiente.
function caminosPesa(x, y) {
  const [g, c, a, w] = RE.PESA, yc = y + g, ya = yc + c;
  return {
    gancho: `M${r2(x)},${r2(y)}V${r2(yc)}`,
    cuerpo: `M${r2(x - w / 2)},${r2(yc + 2)}Q${r2(x - w / 2)},${r2(yc)} ${r2(x - w / 2 + 2)},${r2(yc)}H${r2(x + w / 2 - 2)}` +
      `Q${r2(x + w / 2)},${r2(yc)} ${r2(x + w / 2)},${r2(yc + 2)}V${r2(ya - 2)}Q${r2(x + w / 2)},${r2(ya)} ${r2(x + w / 2 - 2)},${r2(ya)}` +
      `H${r2(x - w / 2 + 2)}Q${r2(x - w / 2)},${r2(ya)} ${r2(x - w / 2)},${r2(ya - 2)}Z`,
    asa: `M${r2(x - 3)},${r2(ya)}V${r2(ya + a - 2)}Q${r2(x - 3)},${r2(ya + a)} ${r2(x)},${r2(ya + a)}` +
      `Q${r2(x + 3)},${r2(ya + a)} ${r2(x + 3)},${r2(ya + a - 2)}V${r2(ya)}`
  };
}
const enGraf = (x, F) => [RE.GRAF.X0 + x * RE.GRAF.PXM, RE.GRAF.Y0 - F * RE.GRAF.PXN];
RE.PUNTOS = RE.FASES.map(f => enGraf(f.xe, RE.K * f.xe));          // (0.05, 2), (0.1, 4), (0.15, 6)
RE.RECTA_FIN = enGraf(0.1875, RE.K * 0.1875);                       // hasta (0.1875 m, 7.5 N)
RE.TRIANGULO = [enGraf(0, 0), enGraf(RE.FASES[RE.N - 1].xe, 0), RE.PUNTOS[RE.N - 1]];
// La energía va con su nombre de la lección, E con el subíndice pe (E_p y E_c son las de Energía mecánica). Al medir el
// letrero, «pe» cuenta al 72 %, el tamaño del subíndice (.th-sub).
const ENERGIA = ['Epe = ½ × 0.15 × 6', 'Epe = 0.45 J'];
const anchoEpe = txt => anchoDe(txt) - 2 * 0.6 * 0.28 * FS;
const Y_ENERGIA = [231, 247.5];
function escribeEpe(nodo, txt) {
  nodo.textContent = 'E';
  make('tspan', { class: 'th-sub', dy: '0.3em' }, nodo).textContent = 'pe';
  make('tspan', { dy: '-0.3em' }, nodo).textContent = txt.slice(3);
}
const PESA_TXT = ['cada pesa:', '200 g, 2 N'];
function letrerosResorte(t) {
  const L = [];
  L.push({ x: 148, y: 46, txt: PESA_TXT[0] }, { x: 148, y: 64, txt: PESA_TXT[1] });
  L.push({ x: RE.REGLA[0] - 4, y: RE.Y0 - 14, txt: 'cm', ancla: 'end' });
  for (let c = 0; c <= RE.REGLA_CM; c += 5) L.push({ x: RE.REGLA[0] - 4, y: RE.Y0 + c / 100 * RE.PX + 4.3, txt: String(c), ancla: 'end' });
  L.push({ x: RE.GRAF.X0 + 8, y: 46, txt: 'F (N)' }, { x: 466, y: RE.GRAF.Y0 + 18, txt: 'x (m)', ancla: 'end' });
  [2, 4, 6, 8].forEach(F => L.push({ x: RE.GRAF.X0 - 7, y: enGraf(0, F)[1] + 4.3, txt: String(F), ancla: 'end' }));
  [0.05, 0.1, 0.15].forEach(x => L.push({ x: enGraf(x, 0)[0], y: RE.GRAF.Y0 + 18, txt: String(x), ancla: 'middle' }));
  if (t >= RE.T_K) L.push({ x: RE.GRAF.X0 + 14, y: 78, txt: 'k = 40 N/m' });
  if (t >= RE.T_AREA) ENERGIA.forEach((txt, i) => L.push({ x: 396, y: Y_ENERGIA[i], txt, ancla: 'end', ancho: anchoEpe(txt) }));
  return L.map(l => ({ ancla: 'start', ...l }));
}

function escenaResorte(svg) {
  const { X0, Y0 } = RE.GRAF;
  // El piso, el soporte (base, varilla y brazo) y la regla, colgada del brazo.
  make('path', { class: 'th-piso', d: `M8,${RE.PISO + 0.7}H236` }, svg);
  make('rect', { class: 'th-soporte', x: 12, y: RE.PISO - 8, width: 70, height: 8, rx: 1.5 }, svg);
  make('rect', { class: 'th-soporte', x: 27, y: 18, width: 6, height: RE.PISO - 8 - 18 }, svg);
  make('rect', { class: 'th-soporte', x: 26, y: 18, width: 116, height: RE.Y_ARRIBA - 18, rx: 1.5 }, svg);
  const [rx0, rx1] = RE.REGLA, ry0 = RE.Y0 - 6, ry1 = RE.Y0 + RE.REGLA_CM / 100 * RE.PX + 6;
  make('path', { class: 'th-cordon', d: `M${(rx0 + rx1) / 2},${RE.Y_ARRIBA}V${ry0}` }, svg);
  make('rect', { class: 'th-regla', x: rx0, y: ry0, width: rx1 - rx0, height: ry1 - ry0 }, svg);
  let marcas = '';
  for (let c = 0; c <= RE.REGLA_CM; c++) {
    const y = r2(RE.Y0 + c / 100 * RE.PX);
    marcas += `M${c % 5 ? rx1 - 3 : rx0 + 2},${y}H${rx1}`;
  }
  make('path', { class: 'th-regla__marca', d: marcas }, svg);
  // La gráfica: sus ejes, sus marcas y el triángulo (abajo de todo).
  const triangulo = make('path', { class: 'th-area', d: 'M' + RE.TRIANGULO.map(p => p.map(r2).join(',')).join('L') + 'Z', opacity: 0 }, svg);
  let ejes = `M${X0},${Y0}H${r2(enGraf(RE.GRAF.XMAX, 0)[0])}M${X0},${Y0}V${r2(enGraf(0, RE.GRAF.FMAX)[1])}`;
  [2, 4, 6, 8].forEach(F => { ejes += `M${X0 - 4},${r2(enGraf(0, F)[1])}H${X0}`; });
  [0.05, 0.1, 0.15].forEach(x => { ejes += `M${r2(enGraf(x, 0)[0])},${Y0}V${Y0 + 4}`; });
  make('path', { class: 'th-eje', d: ejes }, svg);
  const recta = make('path', { class: 'th-recta', d: 'M0,0' }, svg);
  const puntos = RE.PUNTOS.map(([cx, cy]) => make('circle', { class: 'th-punto', cx, cy, r: 4, opacity: 0 }, svg));
  // El resorte, la aguja que marca en la regla y las pesas.
  const resorte = make('path', { class: 'th-resorte', d: 'M0,0' }, svg);
  const aguja = make('path', { class: 'th-aguja', d: 'M0,0' }, svg);
  const pesas = RE.FASES.map(() => ({
    gancho: make('path', { class: 'th-gancho', d: 'M0,0' }, svg),
    cuerpo: make('path', { class: 'th-metal', d: 'M0,0' }, svg),
    asa: make('path', { class: 'th-gancho', d: 'M0,0' }, svg)
  }));
  // Los letreros: los de la regla y la gráfica, siempre; los demás, a su tiempo.
  const fijos = letrerosResorte(0).slice(2);
  fijos.forEach(l => texto({ class: 'th-rotulo', 'text-anchor': l.ancla, x: l.x, y: l.y }, svg, l.txt));
  const tPesa = texto({ class: 'th-valor', x: 148, y: 46, opacity: 0 }, svg, PESA_TXT[0]);
  const tPeso = texto({ class: 'th-valor', x: 148, y: 64, opacity: 0 }, svg, PESA_TXT[1]);
  const tK = texto({ class: 'th-valor', x: X0 + 14, y: 78, opacity: 0 }, svg, 'k = 40 N/m');
  const tE1 = texto({ class: 'th-valor', 'text-anchor': 'end', x: 396, y: Y_ENERGIA[0], opacity: 0 }, svg, ENERGIA[0]);
  const tE2 = texto({ class: 'th-valor th-valor--fuerte', 'text-anchor': 'end', x: 396, y: Y_ENERGIA[1], opacity: 0 }, svg, ENERGIA[1]);
  escribeEpe(tE1, ENERGIA[0]);
  escribeEpe(tE2, ENERGIA[1]);

  return relojContinuo(svg, RE.QUIETO, t => {
    const p = resorteEn(t);
    set(resorte, { d: caminoResorte(p.punta) });
    set(aguja, { d: `M${RE.REGLA[1] + 1},${r2(p.punta)}H${RE.SX - 4}` });
    p.pesas.forEach((q, j) => {
      const n = pesas[j];
      if (!q || q.op <= 0) { ['gancho', 'cuerpo', 'asa'].forEach(k => set(n[k], { d: 'M0,0' })); return; }
      const c = caminosPesa(q.x, q.y);
      ['gancho', 'cuerpo', 'asa'].forEach(k => set(n[k], { d: c[k], opacity: r2(q.op) }));
    });
    RE.FASES.forEach((f, j) => set(puntos[j], { opacity: r2(sube(t, f.S, 0.4)) }));
    // La recta crece desde el origen; luego, k y el triángulo con su área.
    const u = suave((t - RE.T_RECTA) / 1.2);
    if (u <= 0) set(recta, { d: 'M0,0' });
    else set(recta, { d: `M${X0},${Y0}L${r2(X0 + (RE.RECTA_FIN[0] - X0) * u)},${r2(Y0 + (RE.RECTA_FIN[1] - Y0) * u)}` });
    const op = r2(sube(t, RE.T_LET));
    [tPesa, tPeso].forEach(n => set(n, { opacity: op }));
    set(tK, { opacity: r2(sube(t, RE.T_K, 0.5)) });
    set(triangulo, { opacity: r2(sube(t, RE.T_AREA, 0.6)) });
    set(tE1, { opacity: r2(sube(t, RE.T_AREA + 0.4, 0.5)) });
    set(tE2, { opacity: r2(sube(t, RE.T_AREA + 0.9, 0.5)) });
  });
}

/* ---------------- El reloj de cada escena ----------------
   El tiempo sigue avanzando después del último paso (todo está ya quieto). Con movimiento reducido, la escena se
   queda en su cuadro fijo (todo encendido). La segunda escena vive en su propio bloque, con su «Repetir». */
function relojContinuo(svg, quieto, draw) {
  const raiz = svg.closest('.th-bloque') || svg.closest('.leccion-escena');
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
  const error = m => { throw new Error('torca-hooke: ' + m); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  const toca = (seg, c, m = 1.5) => {
    const [x0, y0, x1, y1] = seg, k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5));
    for (let i = 0; i <= k; i++) {
      const x = x0 + (x1 - x0) * i / k, y = y0 + (y1 - y0) * i / k;
      if (x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m) return true;
    }
    return false;
  };

  /* ----- La romana ----- */
  // Las torcas: 50 × 0.1 = 5 N·m contra 10 × 0.1, 0.3 y 0.5 = 1, 3 y 5 N·m.
  if (!cerca(G * RO.M1 * RO.D1, 5) || RO.PARADAS.map(d => G * RO.M2 * d).some((v, i) => !cerca(v, [1, 3, 5][i], 1e-12))) error('las torcas no son 5 contra 1, 3 y 5 N·m');
  // La barra empieza recargada en la guarda y no se mueve mientras gana el costal; despega donde dice la cuenta.
  for (let i = 0; RO.TH[i] === RO.TOPE; i++) {
    const d = pilonEn(i * RO.DT);
    if (G * (RO.M1 * RO.D1 - RO.M2 * d) * Math.cos(RO.TOPE) < RO.K * Math.sin(RO.TOPE) - 1e-3) error('la barra sigue en la guarda cuando ya debía despegar');
  }
  const dDespega = pilonEn(RO.T_DESPEGA);
  // Despega en el paso de 1/240 s en que la torca cambia de signo, o en los dos siguientes (el pilón avanza 0.16 mm
  // por paso): nunca antes.
  if (!(pilonEn(RO.T_DESPEGA - 3 * RO.DT) <= RO.D_DESPEGA && RO.D_DESPEGA <= dDespega)) error(`la barra despega con el pilón en ${dDespega} m y no en ${RO.D_DESPEGA}`);
  if (RO.T_DESPEGA < RO.CORRIDAS[1][0]) error('la barra despega antes de que el pilón llegue a 0.5 m');
  // Nunca pasa de la guarda; al final queda nivelada, con el pilón en 0.5 m.
  let peorTope = 0, menor = 0;
  for (let i = 0; i <= RO.N; i++) { peorTope = Math.max(peorTope, Math.abs(RO.TH[i]) - RO.TOPE); menor = Math.min(menor, RO.TH[i]); }
  if (peorTope > 1e-12) error('la barra atraviesa la guarda');
  if (Math.abs(RO.TH[RO.N]) > 1e-3 || !cerca(pilonEn(RO.T_FIN), 0.5)) error('la barra no queda nivelada con el pilón en 0.5 m');
  if (RO.T_EQ < RO.T_DESPEGA || RO.T_EQ > RO.QUIETO - 1) error('«equilibrio» llega a destiempo');
  for (let t = RO.T_EQ; t <= RO.T_FIN; t += 0.01) if (Math.abs(anguloRomana(t)) >= RO.NIVEL) error('la barra deja de estar nivelada después de «equilibrio»');
  // La segunda ley de la rotación, cuadro por cuadro (con diferencias finitas sobre lo calculado), donde la barra
  // está libre: I θ'' = (5 − 10 d) cos θ − 0.48 sen θ − c θ'.
  let peorGiro = 0;
  for (let i = 2; i < RO.N - 2; i++) {
    const th = RO.TH[i];
    if (Math.abs(RO.TH[i - 2]) >= RO.TOPE || Math.abs(RO.TH[i + 2]) >= RO.TOPE) continue;
    const t = i * RO.DT, h = RO.DT, d = pilonEn(t);
    const w = (RO.TH[i + 1] - RO.TH[i - 1]) / (2 * h), a = (RO.TH[i + 1] - 2 * th + RO.TH[i - 1]) / (h * h);
    peorGiro = Math.max(peorGiro, Math.abs(RO.inercia(d) * a - torcaRomana(th, w, d)));
  }
  if (peorGiro > 1e-4) error('el giro no cumple I θ\'\' = τ');
  // La guarda: la punta de la barra la toca justo a ±8°.
  const pT = { s: Math.sin(RO.TOPE) }, puntaArriba = RO.AY - RO.DER * RO.PX * pT.s - RO.MEDIA;
  if (!cerca(puntaArriba, RO.Y_TOPES[0] + RO.GUARDA[2] / 2) || !cerca(2 * RO.AY - puntaArriba, RO.Y_TOPES[1] - RO.GUARDA[2] / 2)) error('la guarda no está donde toca la barra');
  // Nada atraviesa nada, en todo el tiempo: el costal y el pilón no se tocan ni tocan la guarda, la varilla, la
  // placa del eje o la viga; las marcas no llegan a la guarda; nada sale del cuadro. Los letreros no se enciman.
  const placa = { x0: RO.AX - 7, x1: RO.AX + 7, y0: RO.AY - 13, y1: RO.AY + 7 };
  const guarda = [[RO.GUARDA[0], RO.Y_TOPES[0], RO.GUARDA[1], RO.Y_TOPES[0]], [RO.GUARDA[0], RO.Y_TOPES[1], RO.GUARDA[1], RO.Y_TOPES[1]],
    [RO.GUARDA[1], RO.VIGA[3], RO.GUARDA[1], RO.Y_TOPES[1]]];
  const varilla = [RO.AX, RO.VIGA[3], RO.AX, RO.AY - 8];
  for (let t = 0; t <= RO.QUIETO + 0.5; t += 0.02) {
    const p = romanaEn(t), s = p.cajaSaco, q = p.cajaPesa;
    if (seEncima(s, q, 2)) error('el costal toca el pilón');
    for (const c of [s, q]) {
      if (!dentroDelCuadro(c)) error('algo que cuelga sale del cuadro');
      if (guarda.some(g => toca(g, c, 1)) || toca(varilla, c, 1) || seEncima(c, placa)) error('algo que cuelga toca la guarda, la varilla o la placa');
    }
    if (p.der[0] + RO.MEDIA > RO.GUARDA[1] - RO.GUARDA[2] / 2) error('la punta de la barra toca la varilla de la guarda');
    const nx = -p.s, ny = -p.c;
    for (const m of RO.MARCAS) {
      const [x, y] = p.enBarra(m), xm = x + nx * (RO.MEDIA + 4), ym = y + ny * (RO.MEDIA + 4);
      if (xm > RO.GUARDA[0] - 2 && ym < RO.Y_TOPES[0] + 4) error('una marca toca la guarda');
    }
    const lt = letrerosRomana(t).map(l => caja(l.x, l.y, l.txt, l.ancla));
    const barra = [p.izq[0], p.izq[1], p.der[0], p.der[1]];
    for (let i = 0; i < lt.length; i++) {
      if (!dentroDelCuadro(lt[i])) error(`«${lt[i].txt}» sale del cuadro`);
      for (let j = i + 1; j < lt.length; j++) if (seEncima(lt[i], lt[j])) error(`«${lt[i].txt}» se encima con «${lt[j].txt}»`);
      if (toca(barra, lt[i], RO.MEDIA + 2) || seEncima(lt[i], s) || seEncima(lt[i], q) || seEncima(lt[i], placa)) error(`«${lt[i].txt}» toca la romana`);
      if (guarda.some(g => toca(g, lt[i])) || toca(varilla, lt[i])) error(`«${lt[i].txt}» toca la guarda o la varilla`);
    }
  }

  /* ----- El resorte ----- */
  // Cada pesa estira lo mismo: x = mg/k = 0.05, 0.1 y 0.15 m; F = kx = 2, 4 y 6 N.
  RE.FASES.forEach((f, j) => {
    if (!cerca(f.xe, 0.05 * (j + 1), 1e-12) || !cerca(RE.K * f.xe, f.m * G, 1e-12)) error('el equilibrio no es x = mg/k');
  });
  // El movimiento cumple m x'' = mg − kx − c x' (en segundos de verdad), cada fase empieza donde acabó la anterior y
  // la cantidad de movimiento se conserva al enganchar la pesa nueva.
  let peorResorte = 0;
  RE.FASES.forEach((f, j) => {
    for (let tau = 0.001; tau < 3; tau += 0.01) {
      const h = 1e-4, a = estadoEn(f, tau - h).x, b = estadoEn(f, tau).x, c = estadoEn(f, tau + h).x;
      const v = (c - a) / (2 * h), ac = (c - 2 * b + a) / (h * h);
      peorResorte = Math.max(peorResorte, Math.abs(f.m * ac - (f.m * G - RE.K * b - RE.C * v)));
      if (!cerca(estadoEn(f, tau).v, v, 1e-5)) error('la velocidad no es la derivada de la posición');
    }
    if (j > 0) {
      const p = RE.FASES[j - 1], antes = estadoEn(p, (f.R - p.R) / RE.LENTO), despues = estadoEn(f, 0);
      if (!cerca(antes.x, despues.x, 1e-12)) error('el resorte brinca al enganchar una pesa');
      if (!cerca(p.m * antes.v, f.m * despues.v, 1e-12)) error('no se conserva la cantidad de movimiento al enganchar una pesa');
    }
  });
  if (peorResorte > 1e-3) error('el resorte no cumple m x\'\' = mg − kx − c x\'');
  // El vaivén dura lo de un resorte amortiguado: se miden los cruces por el equilibrio en lo dibujado.
  const periodos = RE.FASES.map(f => {
    const cruces = [];
    let antes = estiramiento(f.R + 1e-6) - f.xe;
    for (let t = f.R + 0.002; t < f.S; t += 0.002) {
      const u = estiramiento(t) - f.xe;
      if (antes < 0 && u >= 0) cruces.push(t - 0.002 * u / (u - antes));
      antes = u;
    }
    if (cruces.length < 2) error('el resorte no da vaivenes');
    const medido = (cruces[cruces.length - 1] - cruces[0]) / (cruces.length - 1) / RE.LENTO;
    if (Math.abs(medido - f.periodo) > 2e-3) error('el periodo no es el de un resorte amortiguado');
    const libre = 2 * Math.PI * Math.sqrt(f.m / RE.K);
    if (f.periodo / libre > 1.05) error('el amortiguamiento cambia demasiado el periodo');
    return [r2(medido * 1000) / 1000, r2(libre * 1000) / 1000];
  });
  // Cuando aparece cada punto, el resorte ya está en su equilibrio (a menos de 1 px) y ahí se queda.
  RE.FASES.forEach((f, j) => {
    const fin = j + 1 < RE.N ? RE.FASES[j + 1].R : f.S + 10;
    for (let t = f.S; t < fin; t += 0.01) if (Math.abs(estiramiento(t) - f.xe) * RE.PX > RE.UMBRAL + 1e-9) error('un punto aparece antes de que el resorte se calme');
    // Y el punto está en (x, F) de la cuenta: x = mg/k, F = mg.
    const [px, py] = RE.PUNTOS[j];
    if (!cerca(px, RE.GRAF.X0 + f.xe * RE.GRAF.PXM) || !cerca(py, RE.GRAF.Y0 - f.m * G * RE.GRAF.PXN)) error('un punto no está donde va');
  });
  // La recta pasa por el origen y por los tres puntos: su pendiente es k.
  RE.PUNTOS.forEach(([px, py]) => {
    const x = (px - RE.GRAF.X0) / RE.GRAF.PXM, F = (RE.GRAF.Y0 - py) / RE.GRAF.PXN;
    if (!cerca(F / x, RE.K, 1e-9)) error('la recta no tiene pendiente k');
  });
  // El área del triángulo es ½kx²: ½ × 0.15 × 6 = 0.45 J.
  const [o, b, c] = RE.TRIANGULO;
  const areaJ = 0.5 * ((b[0] - o[0]) / RE.GRAF.PXM) * ((b[1] - c[1]) / RE.GRAF.PXN);
  if (!cerca(areaJ, 0.45, 1e-12) || !cerca(0.5 * RE.K * 0.15 ** 2, 0.45, 1e-12)) error('el área no es ½kx² = 0.45 J');
  // Las espiras están parejas; nada atraviesa nada: la cadena no llega al piso, no toca la regla ni el soporte; la
  // pesa que llega no toca nada; los letreros no se enciman ni tocan una figura; nada sale del cuadro.
  let masBajo = 0;
  const soporte = [{ x0: 26, x1: 142, y0: 18, y1: RE.Y_ARRIBA }, { x0: 27, x1: 33, y0: 18, y1: RE.PISO }, { x0: 12, x1: 82, y0: RE.PISO - 8, y1: RE.PISO }];
  const regla = { x0: RE.REGLA[0], x1: RE.REGLA[1] + 1, y0: RE.Y0 - 6, y1: RE.Y0 + RE.REGLA_CM / 100 * RE.PX + 6 };
  const graf = { x0: RE.GRAF.X0 - 12, x1: 470, y0: 34, y1: RE.GRAF.Y0 + 22 };
  for (let t = 0; t <= RE.QUIETO + 0.5; t += 0.02) {
    const p = resorteEn(t), y0 = RE.Y_ARRIBA + RE.GANCHO, y1 = p.punta - RE.GANCHO;
    if (!(y1 - y0 > 2 * RE.VUELTAS)) error('las espiras se juntan');
    const cajas = [{ x0: RE.SX - RE.RADIO, x1: RE.SX + RE.RADIO, y0: RE.Y_ARRIBA, y1: p.punta }];
    p.pesas.forEach((q, j) => {
      if (!q) return;
      const cq = { x0: q.x - RE.PESA[3] / 2, x1: q.x + RE.PESA[3] / 2, y0: q.y, y1: q.y + RE.ALTO_PESA };
      masBajo = Math.max(masBajo, cq.y1);
      if (seEncima(cq, regla, 2) || soporte.some(s => seEncima(cq, s, 1)) || seEncima(cq, graf)) error('una pesa toca la regla, el soporte o la gráfica');
      if (!dentroDelCuadro(cq)) error('una pesa sale del cuadro');
      // La que llega no toca las que ya cuelgan ni el resorte: llega por debajo de la última.
      if (j + 1 > p.colgadas && cajas.some(c => seEncima({ ...cq, y0: cq.y0 + 1 }, c))) error('la pesa que llega atraviesa algo');
      cajas.push(cq);
    });
    const lt = letrerosResorte(t).map(l => caja(l.x, l.y, l.txt, l.ancla, l.ancho));
    const recta = [RE.GRAF.X0, RE.GRAF.Y0, ...RE.RECTA_FIN];
    const bordes = RE.TRIANGULO.map((a, i) => [...a, ...RE.TRIANGULO[(i + 1) % 3]]);
    const ejes = [[RE.GRAF.X0, RE.GRAF.Y0, enGraf(RE.GRAF.XMAX, 0)[0], RE.GRAF.Y0], [RE.GRAF.X0, RE.GRAF.Y0, RE.GRAF.X0, enGraf(0, RE.GRAF.FMAX)[1]],
      [(RE.REGLA[0] + RE.REGLA[1]) / 2, RE.Y_ARRIBA, (RE.REGLA[0] + RE.REGLA[1]) / 2, RE.Y0 - 6]];
    for (let i = 0; i < lt.length; i++) {
      if (!dentroDelCuadro(lt[i])) error(`«${lt[i].txt}» sale del cuadro`);
      for (let j = i + 1; j < lt.length; j++) if (seEncima(lt[i], lt[j])) error(`«${lt[i].txt}» se encima con «${lt[j].txt}»`);
      if (cajas.some(c => seEncima(lt[i], c, 1.5)) || soporte.some(s => seEncima(lt[i], s, 1.5))) error(`«${lt[i].txt}» toca el resorte, una pesa o el soporte`);
      if (toca(recta, lt[i], 3) || bordes.some(s => toca(s, lt[i], 1)) || ejes.some(s => toca(s, lt[i], 1))) error(`«${lt[i].txt}» toca la gráfica o el cordón de la regla`);
      if (RE.PUNTOS.some(([x, y]) => seEncima(lt[i], { x0: x - 4, x1: x + 4, y0: y - 4, y1: y + 4 }, 2))) error(`«${lt[i].txt}» toca un punto`);
    }
  }
  if (masBajo > RE.PISO - 10) error('la cadena de pesas llega al piso');
  return {
    romana: { despega: r2(RO.T_DESPEGA), dDespega: Math.round(dDespega * 1e4) / 1e4, equilibrio: RO.T_EQ, quieto: r2(RO.QUIETO), rebote: r2(menor * 180 / Math.PI), peorGiro },
    resorte: { sueltas: RE.FASES.map(f => r2(f.R)), calmas: RE.FASES.map(f => r2(f.S)), periodos, quieto: RE.QUIETO, masBajo: r2(masBajo), peorResorte }
  };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { romana: escenaRomana, resorte: escenaResorte };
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
window.__torcaHooke = { RO, RE, PRUEBA, romanaEn, pilonEn, anguloRomana, paradaEn, letrerosRomana, resorteEn, estiramiento, estadoEn, letrerosResorte, caminoResorte, enGraf };
