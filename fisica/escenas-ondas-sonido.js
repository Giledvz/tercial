/* Escenas de «Ondas y sonido» (Física, semana 15). Mismo contrato que las demás escenas de Tercial: cada
   escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro quieto. Al llegar a su pantalla en la tele
   (tercial:diapositiva) o con «Repetir», vuelve a empezar. Este módulo atiende dos escenas:
   data-escena-fisica="cuerda" y "resorte". Aquí T es el periodo, en segundos de la escena.

   ---------------- La cuerda (onda transversal) ----------------
   Una mano (un bloque que sube y baja por un riel) mueve la punta de una cuerda larga, que sigue más
   allá del cuadro. Cada punto de la cuerda, en x, está a la altura
       y(x, t) = A · e(τ) · sen(2π τ / T),   con τ = t − T0 − (x − XS)/v,
   y en reposo mientras τ ≤ 0 (la onda todavía no llega). e(τ) sube suave de 0 a 1 en el primer
   periodo: la mano arranca despacio. Así cada punto sólo sube y baja (su x nunca cambia) y lo que avanza
   es la forma, a v = λ/T. Una foto de la cuerda es la gráfica de un seno: A es la amplitud y su
   periodo, en px, es λ. A escala de la escena: λ = 160 px, A = 42 px, T = 2 s (cámara lenta), v = 80 px/s.
   Pasos, con una pausa entre uno y otro:
     · 0 a 1.2 s, la cuerda quieta; luego la mano empieza y la onda avanza; un punto marcado (x = 230)
       espera a que la onda llegue y después sólo sube y baja por su guía;
     · cuando la onda llena el cuadro, la línea de equilibrio, el nivel de las crestas y la flecha de la
       amplitud A (de la línea de equilibrio a la cresta: mide A); los rótulos «cresta» y «valle» viajan
       con una cresta y un valle;
     · con una cresta en el punto marcado, la llave de λ: de x = 230 a x = 390, de cresta a cresta;
     · un periodo después, un aro sigue a la cresta que estaba en el punto: en cada periodo T recorre
       exactamente la llave, una λ, mientras el punto baja y vuelve a subir. Así, v = λ/T.
   La escena no se detiene: la onda sigue igual, y el aro vuelve a empezar en cada periodo.

   ---------------- El resorte (onda longitudinal) ----------------
   Un émbolo empuja y jala la punta de un resorte largo. Cada espira, que en reposo está en u, se corre
       s(u, t) = AL · e(τ) · sen(2π τ / T),   con τ = t − T0 − (u − U0)/v,
   a lo largo del resorte: sólo va y viene alrededor de su lugar (la marca de abajo). AL · k = 0.55, con
   k = 2π/λ: dos espiras vecinas nunca se juntan ni se cruzan (con el arranque suave, la separación
   nunca baja de 0.46 del reposo, más que el grueso de dos espiras). Las compresiones (donde
   s cambia más rápido hacia atrás, fase 0) y las expansiones (fase π) avanzan a v; sus rótulos viajan
   con ellas. Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const TAU = 2 * Math.PI;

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
// Aparece en 0.6 s a partir de «desde».
const aparece = (t, desde) => clamp((t - desde) / 0.6);

/* ================================================================
   La física de cada escena, sin dibujar
   ================================================================ */
const ONDA = { T: 2, LAM: 160, A: 42, Y0: 125, XS: 30, XFIN: 482, T0: 1.2, RAMPA: 2, PASO_X: 4 };
ONDA.V = ONDA.LAM / ONDA.T;                                   // 80 px/s
ONDA.XP = ONDA.XS + 1.25 * ONDA.LAM;                          // 230: el punto marcado
// El arranque suave: de 0 a 1 en el primer periodo.
const arranque = (tau, rampa) => (tau <= 0 ? 0 : tau >= rampa ? 1 : (1 - Math.cos(Math.PI * tau / rampa)) / 2);
// La altura de la cuerda en x (px, hacia arriba) en el instante t.
function altura(x, t) {
  const tau = t - ONDA.T0 - (x - ONDA.XS) / ONDA.V;
  return tau <= 0 ? 0 : ONDA.A * arranque(tau, ONDA.RAMPA) * Math.sin(TAU * tau / ONDA.T);
}
// Cuándo la onda llena el cuadro: su frente, y el periodo del arranque, ya salieron.
ONDA.LLENA = ONDA.T0 + (ONDA.XFIN - ONDA.XS) / ONDA.V + ONDA.RAMPA;
// Los instantes en que hay una cresta en el punto marcado: T0 + (XP − XS)/v + T/4 + n T.
const crestaEnXP = n => ONDA.T0 + (ONDA.XP - ONDA.XS) / ONDA.V + ONDA.T / 4 + n * ONDA.T;
function primeraCrestaDesde(t) { let n = 0; while (crestaEnXP(n) < t - 1e-9) n++; return crestaEnXP(n); }
ONDA.P1 = Math.ceil((ONDA.LLENA + 0.6) * 10) / 10;            // la línea de equilibrio, A, cresta y valle
ONDA.P2 = primeraCrestaDesde(ONDA.P1 + 2.4);                  // la llave de λ
ONDA.P3 = ONDA.P2 + 2 * ONDA.T;                               // el aro que sigue a una cresta
ONDA.QUIETA = ONDA.P3 + 4 * ONDA.T;                           // el cuadro quieto: una cresta en el punto
// Dónde está la cresta (o el valle) que viaja en la ventana [a, a + λ): las crestas están en
// XS + v (t − T0 − T/4) − n λ; los valles, media λ atrás.
function enVentana(t, a, valle) {
  const base = ONDA.XS + ONDA.V * (t - ONDA.T0 - ONDA.T / 4) - (valle ? ONDA.LAM / 2 : 0);
  if (base < a) return null;
  const n = Math.floor((base - a) / ONDA.LAM);
  return base - n * ONDA.LAM;
}
// El aro: en el paso 3, recorre de XP a XP + λ en cada periodo.
function aro(t) {
  if (t < ONDA.P3) return null;
  const p = ((t - ONDA.P3) % ONDA.T) / ONDA.T;
  return { p, x: ONDA.XP + p * ONDA.LAM };
}

const RES = { T: 2, LAM: 160, AK: 0.55, Y: 64, RY: 25, RX: 2.2, U0: 30, D: 12, N: 38, T0: 1.2, RAMPA: 2 };
RES.V = RES.LAM / RES.T;
RES.AL = RES.AK * RES.LAM / TAU;                              // 14.01 px
RES.IM = 17;                                                  // la espira marcada: en reposo, u = 234
RES.UM = RES.U0 + RES.IM * RES.D;
RES.LLENA = RES.T0 + (RES.U0 + RES.N * RES.D - RES.U0) / RES.V + RES.RAMPA;
RES.P1 = Math.ceil((RES.LLENA + 0.6) * 10) / 10;
RES.QUIETA = RES.P1 + 4 * RES.T + 0.3 * RES.T;
function corrimiento(u, t) {
  const tau = t - RES.T0 - (u - RES.U0) / RES.V;
  return tau <= 0 ? 0 : RES.AL * arranque(tau, RES.RAMPA) * Math.sin(TAU * tau / RES.T);
}
// Las compresiones están en U0 + v (t − T0) − n λ; las expansiones, media λ atrás.
function compresion(t, a, expansion) {
  const base = RES.U0 + RES.V * (t - RES.T0) - (expansion ? RES.LAM / 2 : 0);
  if (base < a) return null;
  return base - Math.floor((base - a) / RES.LAM) * RES.LAM;
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('ondas-sonido: ' + m); };
  if (Math.abs(ONDA.V * ONDA.T - ONDA.LAM) > 1e-9) error('en un periodo la forma no avanza una λ');
  let maxA = 0, sepMin = Infinity, maxS = 0;
  for (let t = 0; t <= ONDA.QUIETA + 6; t += 0.01) {
    for (let x = ONDA.XS; x <= ONDA.XFIN; x += 2) maxA = Math.max(maxA, Math.abs(altura(x, t)));
    // El aro va siempre sobre una cresta.
    const r = aro(t);
    if (r && Math.abs(altura(r.x, t) - ONDA.A) > 1e-6) error('el aro no va sobre la cresta en ' + t);
    // Las espiras no se juntan.
    let antes = -Infinity;
    for (let i = 0; i <= RES.N; i++) {
      const u = RES.U0 + i * RES.D, s = corrimiento(u, t), x = u + s;
      maxS = Math.max(maxS, Math.abs(s));
      if (i > 0) sepMin = Math.min(sepMin, x - antes);
      antes = x;
    }
  }
  if (maxA > ONDA.A + 1e-9) error('la cuerda pasa de la amplitud');
  if (sepMin <= 2 * RES.RX) error('dos espiras se juntan');
  // Con la onda llena, la cresta llega justo a A.
  const enLlena = Math.max(...Array.from({ length: 81 }, (_, i) => altura(ONDA.XP, ONDA.P1 + i * 0.025)));
  if (Math.abs(enLlena - ONDA.A) > 0.01) error('la amplitud de la cuerda llena no es A');
  if (Math.abs(altura(ONDA.XP, ONDA.P2) - ONDA.A) > 1e-9 || Math.abs(altura(ONDA.XP + ONDA.LAM, ONDA.P2) - ONDA.A) > 1e-9) error('la llave no va de cresta a cresta');
  return { lam: ONDA.LAM, A: ONDA.A, T: ONDA.T, v: ONDA.V, P1: ONDA.P1, P2: ONDA.P2, P3: ONDA.P3, maxA: r2(maxA), sepMin: r2(sepMin), sepMinRel: r2(sepMin / RES.D), maxS: r2(maxS), AL: r2(RES.AL) };
})();

/* ================================================================
   Las piezas del dibujo
   ================================================================ */
// Una flecha de (x1, y1) a (x2, y2), con su punta en (x2, y2). Con menos de 3 px se oculta.
function flecha(g, cls) {
  const linea = make('path', { class: cls, d: 'M0,0' }, g);
  const punta = make('path', { class: cls + '__punta', d: 'M0,0' }, g);
  return {
    pon(x1, y1, x2, y2) {
      const L = Math.hypot(x2 - x1, y2 - y1);
      if (!(L >= 3)) { set(linea, { d: 'M0,0' }); set(punta, { d: 'M0,0' }); return; }
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, p = Math.min(7, L * 0.45), w = p * 0.55;
      const xb = x2 - ux * p, yb = y2 - uy * p;
      set(linea, { d: `M${r2(x1)},${r2(y1)}L${r2(xb)},${r2(yb)}` });
      set(punta, { d: `M${r2(x2)},${r2(y2)}L${r2(xb - uy * w)},${r2(yb + ux * w)}L${r2(xb + uy * w)},${r2(yb - ux * w)}Z` });
    }
  };
}
// El reloj de cada escena, «Repetir» y la llegada a su pantalla. La onda no se detiene: update avanza
// siempre; still dibuja el cuadro quieto.
function reloj(svg, quieta, draw) {
  const raiz = svg.closest('.ondas-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza() { if (reducedMotion.matches) { t = quieta; draw(t, true); } else { t = 0; draw(t, false); } }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    update(dt) { t += dt; draw(t, false); },
    still() { t = quieta; draw(t, true); }
  };
}

/* ---------------- La cuerda ---------------- */
function escenaCuerda(svg) {
  const { A, Y0, XS, XFIN, XP, LAM } = ONDA;
  // El riel de la mano y las guías.
  make('path', { class: 'ondas-riel', d: `M24,${Y0 - A - 16}V${Y0 + A + 16}` }, svg);
  const guias = make('g', { opacity: 0 }, svg);
  make('path', { class: 'ondas-equilibrio', d: `M${XS},${Y0}H${XFIN}` }, guias);
  make('path', { class: 'ondas-nivel', d: `M${XS},${Y0 - A}H${XFIN}` }, guias);
  make('path', { class: 'ondas-guia', d: `M${XP},${Y0 - A - 5}V${Y0 + A + 5}` }, svg);
  const cuerda = make('path', { class: 'ondas-cuerda', d: 'M0,0' }, svg);
  const mano = make('rect', { class: 'ondas-mano', x: 18, y: Y0 - 9, width: 12, height: 18, rx: 2.5 }, svg);
  const punto = make('circle', { class: 'ondas-punto', cx: XP, cy: Y0, r: 5.5 }, svg);
  texto({ class: 'ondas-rotulo', x: XP, y: 216, 'text-anchor': 'middle' }, svg, 'un punto: sólo sube y baja');
  // La amplitud: de la línea de equilibrio a la cresta.
  const gA = make('g', { class: 'ondas-amplitud', opacity: 0 }, svg);
  flecha(gA, 'ondas-flecha').pon(452, Y0, 452, Y0 - A);
  texto({ class: 'ondas-simbolo', x: 460, y: r2(Y0 - A / 2 + 5) }, gA, 'A');
  // Cresta y valle, que viajan con la onda.
  const rotCresta = texto({ class: 'ondas-rotulo', y: Y0 - A - 10, 'text-anchor': 'middle', opacity: 0 }, svg, 'cresta');
  const rotValle = texto({ class: 'ondas-rotulo', y: Y0 + A + 21, 'text-anchor': 'middle', opacity: 0 }, svg, 'valle');
  // La llave de λ, de cresta a cresta.
  const gL = make('g', { opacity: 0 }, svg);
  make('path', { class: 'ondas-llave', d: `M${XP},${Y0 - A - 6}V${Y0 - A - 28}H${XP + LAM}V${Y0 - A - 6}` }, gL);
  texto({ class: 'ondas-simbolo', x: XP + LAM / 2, y: Y0 - A - 35, 'text-anchor': 'middle' }, gL, 'λ');
  const rotPeriodo = texto({ class: 'ondas-rotulo', x: XP + LAM / 2, y: 22, 'text-anchor': 'middle', opacity: 0 }, svg, 'la cresta avanza una λ en cada periodo T');
  const anillo = make('circle', { class: 'ondas-aro', cx: XP, cy: Y0 - A, r: 8.5, opacity: 0 }, svg);
  // La forma avanza.
  const gV = make('g', { opacity: 0 }, svg);
  texto({ class: 'ondas-rotulo', x: 40, y: 242 }, gV, 'la forma avanza');
  flecha(gV, 'ondas-flecha-v').pon(142, 238, 196, 238);
  const VENTANA = XS + 0.2 * LAM, BORDE = 0.12 * LAM;
  return reloj(svg, ONDA.QUIETA, (t, quieto) => {
    let d = '';
    for (let x = XS; x <= XFIN + 1e-9; x += ONDA.PASO_X) d += (d ? 'L' : 'M') + x + ',' + r2(Y0 - altura(x, t));
    set(cuerda, { d });
    set(mano, { y: r2(Y0 - altura(XS, t) - 9) });
    set(punto, { cy: r2(Y0 - altura(XP, t)) });
    const a1 = aparece(t, ONDA.P1), a2 = aparece(t, ONDA.P2), a3 = aparece(t, ONDA.P3);
    set(guias, { opacity: a1 });
    set(gA, { opacity: a1 });
    set(gV, { opacity: aparece(t, ONDA.T0 + 0.6) });
    const borde = x => (quieto ? 1 : clamp(Math.min((x - VENTANA) / BORDE, (VENTANA + LAM - x) / BORDE)));
    const xc = enVentana(t, VENTANA, false), xv = enVentana(t, VENTANA, true);
    set(rotCresta, { x: r2(xc === null ? 0 : xc), opacity: xc === null ? 0 : r2(a1 * borde(xc)) });
    set(rotValle, { x: r2(xv === null ? 0 : xv), opacity: xv === null ? 0 : r2(a1 * borde(xv)) });
    set(gL, { opacity: a2 });
    set(rotPeriodo, { opacity: a3 });
    const r = aro(t);
    if (r) set(anillo, { cx: r2(r.x), opacity: r2(a3 * (quieto ? 1 : clamp(Math.min(r.p / 0.06, (1 - r.p) / 0.06)))) });
    else set(anillo, { opacity: 0 });
  });
}

/* ---------------- El resorte ---------------- */
function escenaResorte(svg) {
  const { Y, RY, RX, U0, D, N, UM, AL } = RES;
  // El émbolo: una varilla y un disco que empujan la punta del resorte.
  const varilla = make('path', { class: 'ondas-varilla', d: 'M0,0' }, svg);
  const disco = make('rect', { class: 'ondas-mano', x: U0 - 8, y: Y - RY - 8, width: 6, height: 2 * RY + 16, rx: 2 }, svg);
  // La marca del lugar de la espira marcada y su recorrido.
  make('path', { class: 'ondas-guia', d: `M${r2(UM - AL)},${Y + RY + 9}H${r2(UM + AL)}` }, svg);
  make('path', { class: 'ondas-reposo', d: `M${UM},${Y + RY + 4}V${Y + RY + 14}` }, svg);
  texto({ class: 'ondas-rotulo', x: UM, y: Y + RY + 31, 'text-anchor': 'middle' }, svg, 'una espira: sólo va y viene');
  const espiras = [];
  for (let i = 1; i <= N; i++) {
    espiras.push(make('ellipse', { class: i === RES.IM ? 'ondas-espira ondas-espira--marca' : 'ondas-espira', cx: U0 + i * D, cy: Y, rx: RX, ry: RY }, svg));
  }
  const rotC = texto({ class: 'ondas-rotulo', y: Y - RY - 10, 'text-anchor': 'middle', opacity: 0 }, svg, 'compresión');
  const rotE = texto({ class: 'ondas-rotulo', y: Y - RY - 10, 'text-anchor': 'middle', opacity: 0 }, svg, 'expansión');
  const gV = make('g', { opacity: 0 }, svg);
  texto({ class: 'ondas-rotulo', x: 330, y: Y + RY + 31 }, gV, 'avanzan');
  flecha(gV, 'ondas-flecha-v').pon(390, Y + RY + 27, 444, Y + RY + 27);
  const VENTANA = U0 + 0.35 * RES.LAM, BORDE = 0.12 * RES.LAM;
  return reloj(svg, RES.QUIETA, (t, quieto) => {
    const s0 = corrimiento(U0, t);
    set(disco, { x: r2(U0 - 8 + s0) });
    set(varilla, { d: `M0,${Y}H${r2(U0 - 8 + s0)}` });
    espiras.forEach((e, k) => { const u = U0 + (k + 1) * D; set(e, { cx: r2(u + corrimiento(u, t)) }); });
    const a1 = aparece(t, RES.P1);
    const borde = x => (quieto ? 1 : clamp(Math.min((x - VENTANA) / BORDE, (VENTANA + RES.LAM - x) / BORDE)));
    const xc = compresion(t, VENTANA, false), xe = compresion(t, VENTANA, true);
    set(rotC, { x: r2(xc === null ? 0 : xc), opacity: xc === null ? 0 : r2(a1 * borde(xc)) });
    set(rotE, { x: r2(xe === null ? 0 : xe), opacity: xe === null ? 0 : r2(a1 * borde(xe)) });
    set(gV, { opacity: aparece(t, RES.T0 + 0.6) });
  });
}

/* ---------------- Reloj compartido ---------------- */
const factories = { cuerda: escenaCuerda, resorte: escenaResorte };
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
window.__ondasEscenas = { ONDA, RES, PRUEBA, altura, corrimiento, aro, enVentana, compresion };
