/* Escenas de «La luz» (Física, semana 19). Mismo contrato que las demás escenas de Tercial: cada escena es
   { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con movimiento reducido,
   cada una dibuja su cuadro final. Al llegar a su pantalla en la tele (tercial:diapositiva) o con
   «Repetir», vuelve a empezar. Este módulo atiende dos escenas: data-escena-fisica="reflexion" y
   "refraccion". Los ángulos se miden siempre desde la normal.

   ---------------- La reflexión ----------------
   Un espejo plano, horizontal, y su normal punteada en el punto O donde llega el rayo. Un apuntador láser,
   a 168 px de O y siempre apuntando a O, se enciende: el rayo avanza hasta O y rebota. El rayo reflejado
   sale de O con la ley de la reflexión, d' = d − 2(d·n)n, con n la normal; no se dibuja «a ojo». Con el
   rayo ya completo aparecen los dos arcos y sus números: el ángulo de incidencia y el de reflexión, los dos
   desde la normal. El láser se apaga, gira despacio por un arco alrededor de O (2.4 s, con arranque y
   frenado suaves) y vuelve a encenderse: 20°, 40° y 60°. Los números sólo se ven con el láser quieto y el
   rayo completo, y cada número va dentro de su ángulo, sin tocar el rayo ni la normal.

   ---------------- La refracción ----------------
   Un bloque de vidrio de caras paralelas (n = 1.5), en el aire (n = 1), con su cara de entrada vertical.
   El láser apunta siempre al mismo punto E de la cara de entrada. El rayo avanza en cámara lenta: 100 px
   por segundo en el aire y 100/1.5 adentro del vidrio, la misma proporción que c y c/n. Los ángulos salen
   de la ley de Snell de verdad, n₁ sen θ₁ = n₂ sen θ₂, en la entrada y en la salida (la lección no la
   escribe: sólo dice «se acerca» o «se aleja»). Así, adentro se acerca a la normal y, al salir por la cara
   paralela, se aleja otra vez y queda paralelo al de entrada. Pasos: 0° (de frente: no se desvía), 30°
   (adentro ≈ 19.47°) y 50° (adentro ≈ 30.71°). Los rótulos dicen la rapidez en cada medio: c = 3 × 10⁸ m/s
   en el aire y c/n = 2 × 10⁸ m/s en el vidrio. Nada atraviesa nada: el láser no toca el vidrio, el rayo
   entra y sale por las caras (no por arriba ni por abajo) y ningún letrero toca un rayo, una normal u otro
   letrero. Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const RAD = Math.PI / 180;
const suave = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
const sube = (t, desde, dura = 0.5) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);
const cruz = (u, v) => u[0] * v[1] - u[1] * v[0];
const punto = (u, v) => u[0] * v[0] + u[1] * v[1];
const mas = (p, d, s) => [p[0] + s * d[0], p[1] + s * d[1]];
const angulo = (u, v) => Math.acos(clamp(punto(u, v) / (Math.hypot(...u) * Math.hypot(...v)), -1, 1)) / RAD;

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
// «c = 3 × 10⁸ m/s»: el exponente, chico y arriba, en su tspan.
function conPot(attrs, parent, antes, exp, despues) {
  const t = make('text', attrs, parent);
  t.appendChild(document.createTextNode(antes));
  const s = make('tspan', { class: 'luz-pot', dy: -5 }, t);
  s.textContent = exp;
  const r = make('tspan', { dy: 5 }, t);
  r.textContent = despues;
  return t;
}

/* ---------------- Geometría que comparten las dos escenas ---------------- */
// Lo que mide un letrero, en px de la escena, con la letra más grande que usa (la del celular, 16 px): las
// cifras miden unos 0.6 em; el «°», 0.42; el espacio, 0.28. Así se acomoda una sola vez para todos los
// tamaños, sin medir el texto en el navegador.
const ANCHO = { '°': 0.42, ' ': 0.28, '≈': 0.62 };
const FS = 16;
const anchoDe = s => [...s].reduce((w, ch) => w + (ANCHO[ch] ?? 0.6), 0) * FS;
const ALTO = 0.78 * FS;
// Distancia con signo del punto q a la recta que pasa por V con dirección a: positiva del lado de b.
function lado(V, a, b, q) {
  return Math.sign(cruz(a, b)) * cruz(a, [q[0] - V[0], q[1] - V[1]]) / Math.hypot(...a);
}
// Un letrero de ancho w adentro de la cuña que forman, desde V, las direcciones a y b: sobre la bisectriz,
// lo más cerca de V que quepa con un margen m de las dos rectas. Devuelve su centro.
function enCuna(V, a, b, w, m = 6, rMin = 44) {
  const la = Math.hypot(...a), lb = Math.hypot(...b);
  let bx = a[0] / la + b[0] / lb, by = a[1] / la + b[1] / lb;
  const L = Math.hypot(bx, by);
  bx /= L; by /= L;
  for (let rho = rMin; rho < 400; rho += 0.5) {
    const c = [V[0] + rho * bx, V[1] + rho * by];
    const esquinas = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => [c[0] + i * w / 2, c[1] + j * ALTO / 2]);
    if (esquinas.every(q => lado(V, a, b, q) >= m && lado(V, b, a, q) >= m)) return { x: c[0], y: c[1], rho };
  }
  return null;
}
// Un arco de radio r alrededor de V, de la dirección a a la dirección b (el más corto).
function arco(V, a, b, r) {
  const ua = Math.atan2(a[1], a[0]), ub = Math.atan2(b[1], b[0]);
  const p = [V[0] + r * Math.cos(ua), V[1] + r * Math.sin(ua)], q = [V[0] + r * Math.cos(ub), V[1] + r * Math.sin(ub)];
  const barrido = cruz(a, b) > 0 ? 1 : 0;
  return `M${r2(p[0])},${r2(p[1])}A${r} ${r} 0 0 ${barrido} ${r2(q[0])},${r2(q[1])}`;
}
// Un rayo que avanza: la parte ya dibujada de la quebrada «puntos», hasta «largo» px desde el inicio.
function hasta(puntos, largo) {
  const out = [puntos[0]];
  let falta = largo;
  for (let i = 1; i < puntos.length && falta > 0; i++) {
    const a = puntos[i - 1], b = puntos[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (falta >= L) { out.push(b); falta -= L; }
    else { out.push([a[0] + (b[0] - a[0]) * falta / L, a[1] + (b[1] - a[1]) * falta / L]); falta = 0; }
  }
  return out;
}
const camino = pts => pts.length > 1 ? 'M' + pts.map(p => `${r2(p[0])},${r2(p[1])}`).join('L') : 'M0,0';
// Una punta de flecha sobre un rayo, a la fracción f de su tramo, en el sentido en que va la luz. Sólo si
// el frente ya pasó por ahí; si no, se oculta.
function puntaEn(a, b, f, dibujado, tam = 8) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 3 * tam || dibujado < f * L + tam) return 'M0,0';
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = [-u[1], u[0]];
  const tip = mas(a, u, f * L + tam / 2), base = mas(a, u, f * L - tam / 2);
  const p1 = mas(base, w, tam * 0.45), p2 = mas(base, w, -tam * 0.45);
  return `M${r2(tip[0])},${r2(tip[1])}L${r2(p1[0])},${r2(p1[1])}L${r2(p2[0])},${r2(p2[1])}Z`;
}
// El apuntador láser: un tubo con su botón y su boca; la boca va en (0, 0) y el tubo hacia atrás.
function laser(parent) {
  const g = make('g', {}, parent);
  make('rect', { class: 'luz-laser', x: -36, y: -5.5, width: 31, height: 11, rx: 3 }, g);
  make('rect', { class: 'luz-laser__punta', x: -6, y: -4, width: 6, height: 8, rx: 1.2 }, g);
  make('rect', { class: 'luz-laser__boton', x: -26, y: -8, width: 7, height: 2.6, rx: 1 }, g);
  return g;
}
// El reloj de cada escena, «Repetir» y la llegada a su pantalla. Sin movimiento, el cuadro final.
function reloj(svg, fin, draw) {
  const raiz = svg.closest('.luz-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza() { t = reducedMotion.matches ? fin : 0; draw(t); }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    // Después del último paso, la escena se queda en su cuadro final: nada queda a medio camino.
    update(dt) { if (t < fin) { t = Math.min(fin, t + dt); draw(t); } },
    still() { t = fin; draw(t); }
  };
}
// El horario de una escena por pasos: girar el láser (desde el segundo paso), encenderlo y dejar que el
// rayo avance, mostrar los números, mirar y apagar (menos en el último paso, que se queda).
function horario(cfg, viaje) {
  const pasos = [];
  let t = cfg.P0;
  cfg.ANG.forEach((a, k) => {
    const gira = k ? t : null;
    if (k) t += cfg.GIRA;
    const enciende = t;
    t += viaje(a);
    const numeros = t;
    t += cfg.LUZ + cfg.MIRA;
    const ultimo = k === cfg.ANG.length - 1;
    const apaga = ultimo ? Infinity : t;
    if (!ultimo) t += cfg.APAGA;
    pasos.push({ a, k, gira, enciende, numeros, apaga });
  });
  return { pasos, fin: pasos[pasos.length - 1].numeros + cfg.LUZ + 0.4 };
}
// En qué paso va la escena en t y cómo está: el ángulo del láser, cuánto avanzó el rayo (en segundos de
// viaje), qué tan encendido está y qué tan visibles los números.
function estado(cfg, plan, t) {
  let paso = plan.pasos[0];
  for (const p of plan.pasos) if (t >= (p.gira ?? p.enciende)) paso = p;
  const previo = paso.k ? cfg.ANG[paso.k - 1] : paso.a;
  let th = paso.a, moviendo = false;
  if (paso.gira !== null && t < paso.enciende) {
    th = previo + (paso.a - previo) * suave((t - paso.gira) / cfg.GIRA);
    moviendo = t > paso.gira;
  }
  const viaje = Math.max(0, t - paso.enciende);
  const haz = t < paso.enciende ? 0 : baja(t, paso.apaga, cfg.APAGA);
  const numeros = t < paso.numeros ? 0 : Math.min(sube(t, paso.numeros, cfg.LUZ), baja(t, paso.apaga, cfg.APAGA));
  return { t, k: paso.k, th, moviendo, viaje, haz, numeros };
}

/* ================================================================
   La reflexión, sin dibujar
   ================================================================ */
const RF = {
  OX: 240, OY: 232, R: 168, LR: 168, XE0: 70, XE1: 410, YN: 46, ARCO: 34,
  ANG: [20, 40, 60], P0: 0.6, GIRA: 2.4, VEL: 150, LUZ: 0.5, MIRA: 3.6, APAGA: 0.4
};
const NORMAL_RF = [0, -1];                           // la normal del espejo, hacia afuera
function geoRF(th) {
  const s = Math.sin(th * RAD), c = Math.cos(th * RAD);
  const O = [RF.OX, RF.OY];
  const A = [O[0] - RF.R * s, O[1] - RF.R * c];       // la boca del láser
  const d = [s, c];                                    // hacia dónde va la luz que llega
  const k = 2 * punto(d, NORMAL_RF);
  const d2 = [d[0] - k * NORMAL_RF[0], d[1] - k * NORMAL_RF[1]];   // la ley de la reflexión
  const B = mas(O, d2, RF.LR);
  return { O, A, B, d, d2, puntos: [A, O, B], largo: RF.R + RF.LR };
}
const PLAN_RF = horario(RF, () => (RF.R + RF.LR) / RF.VEL);
RF.FIN = PLAN_RF.fin;
function reflexion(t) {
  const e = estado(RF, PLAN_RF, t);
  const g = geoRF(e.th);
  return Object.assign(e, g, { frente: Math.min(g.largo, e.viaje * RF.VEL) });
}
// Dónde va cada número: adentro de su ángulo, entre la normal y el rayo.
function numerosRF(th) {
  const g = geoRF(th), txt = `${th}°`, w = anchoDe(txt);
  const atras = [-g.d[0], -g.d[1]];
  return {
    txt, w,
    inc: enCuna(g.O, NORMAL_RF, atras, w),
    ref: enCuna(g.O, NORMAL_RF, g.d2, w)
  };
}

/* ================================================================
   La refracción, sin dibujar
   ================================================================ */
const RR = {
  XG0: 180, XG1: 330, YG0: 24, YG1: 276, EY: 140, R: 132, N1: 1, N2: 1.5, XMAX: 476, YMAX: 296,
  ANG: [0, 30, 50], P0: 0.6, GIRA: 2.4, VEL: 100, LUZ: 0.5, MIRA: 4.0, APAGA: 0.4
};
const snell = (n1, n2, th) => Math.asin(n1 * Math.sin(th) / n2);
function geoRR(th) {
  const t1 = th * RAD, t2 = snell(RR.N1, RR.N2, t1);
  const E = [RR.XG0, RR.EY];
  const d1 = [Math.cos(t1), Math.sin(t1)];
  const A = mas(E, d1, -RR.R);
  const d2 = [Math.cos(t2), Math.sin(t2)];
  const L2 = (RR.XG1 - RR.XG0) / d2[0];
  const X = mas(E, d2, L2);
  const t3 = snell(RR.N2, RR.N1, t2);
  const d3 = [Math.cos(t3), Math.sin(t3)];
  const L3 = Math.min((RR.XMAX - X[0]) / d3[0], d3[1] > 1e-9 ? (RR.YMAX - X[1]) / d3[1] : Infinity);
  const B = mas(X, d3, L3);
  // En segundos de viaje: hasta E, por el vidrio (más lento) y al salir.
  const tE = RR.R / RR.VEL, tX = tE + L2 * RR.N2 / RR.VEL, tB = tX + L3 / RR.VEL;
  return { E, A, X, B, d1, d2, d3, t1, t2, t3, L2, L3, tE, tX, tB, puntos: [A, E, X, B] };
}
const PLAN_RR = horario(RR, th => geoRR(th).tB);
RR.FIN = PLAN_RR.fin;
// Cuántos px de rayo hay dibujados después de «viaje» segundos: la luz va más lenta en el vidrio.
function frenteRR(g, viaje) {
  if (viaje <= g.tE) return viaje * RR.VEL;
  if (viaje <= g.tX) return RR.R + (viaje - g.tE) * RR.VEL / RR.N2;
  return Math.min(RR.R + g.L2 + g.L3, RR.R + g.L2 + (viaje - g.tX) * RR.VEL);
}
function refraccion(t) {
  const e = estado(RR, PLAN_RR, t);
  const g = geoRR(e.th);
  return Object.assign(e, g, { frente: frenteRR(g, e.viaje), enVidrio: e.viaje > g.tE && e.viaje < g.tX });
}
// Los tres números: el ángulo de llegada (en el aire), el de adentro (en el vidrio) y el de salida.
function numerosRR(th) {
  const g = geoRR(th);
  const exacto = v => Math.abs(v - Math.round(v)) < 1e-9;
  const grados = v => (exacto(v) ? '' : '≈ ') + Math.round(v) + '°';
  const t1 = grados(g.t1 / RAD), t2 = grados(g.t2 / RAD), t3 = grados(g.t3 / RAD);
  if (th === 0) return { t1, t2, t3, cero: true };
  return {
    t1, t2, t3,
    llega: enCuna(g.E, [-1, 0], [-g.d1[0], -g.d1[1]], anchoDe(t1)),
    adentro: enCuna(g.E, [1, 0], g.d2, anchoDe(t2)),
    sale: enCuna(g.X, [1, 0], g.d3, anchoDe(t3))
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('luz: ' + m); };
  const casi = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // La reflexión: en todo momento el reflejado sale de O con el mismo ángulo que el incidente, los dos
  // desde la normal, y los números sólo se ven con el láser quieto y el rayo completo.
  let peorRF = 0;
  for (let t = 0; t <= RF.FIN + 1; t += 0.01) {
    const e = reflexion(t);
    const inc = angulo([-e.d[0], -e.d[1]], NORMAL_RF), ref = angulo(e.d2, NORMAL_RF);
    peorRF = Math.max(peorRF, Math.abs(inc - ref), Math.abs(inc - e.th));
    if (e.numeros > 0 && (e.moviendo || e.frente < e.largo - 1e-9)) error('números con el láser en movimiento en ' + t);
    if (e.A[1] < 14 || e.B[1] < 14) error('un rayo sale por arriba en ' + t);
  }
  if (peorRF > 1e-9) error('el ángulo reflejado no es el incidente: ' + peorRF);
  for (const th of RF.ANG) {
    const n = numerosRF(th);
    if (!n.inc || !n.ref) error('el número de ' + th + '° no cabe en su ángulo');
    if (n.inc.y - ALTO / 2 < RF.YN + 8) error('el número de ' + th + '° toca el letrero «normal»');
  }
  // La refracción: Snell en la entrada y en la salida, el de salida paralelo al de entrada, el rayo entra
  // y sale por las caras del bloque y el láser queda fuera del vidrio.
  let peorRR = 0;
  for (let t = 0; t <= RR.FIN + 1; t += 0.01) {
    const e = refraccion(t);
    peorRR = Math.max(peorRR, Math.abs(RR.N1 * Math.sin(e.t1) - RR.N2 * Math.sin(e.t2)), Math.abs(RR.N2 * Math.sin(e.t2) - RR.N1 * Math.sin(e.t3)),
      Math.abs(cruz(e.d1, e.d3)));
    if (e.t1 > 1e-9 && !(e.t2 < e.t1)) error('adentro no se acerca a la normal en ' + t);
    if (e.X[1] > RR.YG1 - 8 || e.E[1] < RR.YG0 + 8) error('el rayo no sale por la cara de enfrente en ' + t);
    if (e.A[0] > RR.XG0 - 4 || e.A[1] - 30 < 0) error('el láser toca el vidrio o sale del cuadro en ' + t);
    if (e.numeros > 0 && (e.moviendo || e.frente < RR.R + e.L2 + e.L3 - 1e-9)) error('números con el láser en movimiento en ' + t);
  }
  if (peorRR > 1e-12) error('Snell o el paralelo no se cumplen: ' + peorRR);
  for (const th of RR.ANG) {
    const n = numerosRR(th);
    if (!n.cero && (!n.llega || !n.adentro || !n.sale)) error('un número de ' + th + '° no cabe en su ángulo');
    if (!n.cero && (n.adentro.x + anchoDe(n.t2) / 2 > RR.XG1 - 4)) error('el número de adentro se sale del vidrio');
  }
  return {
    reflexion: { fin: r2(RF.FIN), pasos: PLAN_RF.pasos.map(p => ({ a: p.a, enciende: r2(p.enciende), numeros: r2(p.numeros) })), peor: peorRF },
    refraccion: { fin: r2(RR.FIN), pasos: PLAN_RR.pasos.map(p => ({ a: p.a, enciende: r2(p.enciende), numeros: r2(p.numeros), adentro: r2(geoRR(p.a).t2 / RAD) })), peor: peorRR }
  };
})();

/* ================================================================
   La reflexión
   ================================================================ */
function escenaReflexion(svg) {
  const { OX, OY, XE0, XE1, YN, ARCO } = RF;
  // El espejo: el vidrio, su cara plateada y el respaldo rayado.
  make('rect', { class: 'luz-espejo', x: XE0, y: OY, width: XE1 - XE0, height: 6 }, svg);
  let rayas = '';
  for (let x = XE0 + 8; x <= XE1; x += 12) rayas += `M${x},${OY + 6}l-8,10`;
  make('path', { class: 'luz-espejo__respaldo', d: rayas }, svg);
  make('path', { class: 'luz-espejo__cara', d: `M${XE0},${OY}H${XE1}` }, svg);
  texto({ class: 'luz-rotulo', x: XE1, y: OY + 34, 'text-anchor': 'end' }, svg, 'espejo');
  // La normal, punteada, en el punto donde llega el rayo.
  make('path', { class: 'luz-normal', d: `M${OX},${OY}V${YN + 8}` }, svg);
  texto({ class: 'luz-rotulo', x: OX, y: YN, 'text-anchor': 'middle' }, svg, 'normal');
  // Los arcos, el rayo, sus puntas y los números.
  const arcoInc = make('path', { class: 'luz-arco', d: 'M0,0' }, svg);
  const arcoRef = make('path', { class: 'luz-arco', d: 'M0,0' }, svg);
  const rayo = make('path', { class: 'luz-rayo', d: 'M0,0' }, svg);
  const punta1 = make('path', { class: 'luz-rayo__punta', d: 'M0,0' }, svg);
  const punta2 = make('path', { class: 'luz-rayo__punta', d: 'M0,0' }, svg);
  const nInc = texto({ class: 'luz-valor luz-valor--angulo', x: 0, y: 0, 'text-anchor': 'middle' }, svg, '');
  const nRef = texto({ class: 'luz-valor luz-valor--angulo', x: 0, y: 0, 'text-anchor': 'middle' }, svg, '');
  make('circle', { class: 'luz-punto', cx: OX, cy: OY, r: 2.6 }, svg);
  const apuntador = laser(svg);
  const lugares = Object.fromEntries(RF.ANG.map(th => [th, numerosRF(th)]));

  return reloj(svg, RF.FIN, t => {
    const e = reflexion(t);
    const giro = Math.atan2(e.d[1], e.d[0]) / RAD;
    set(apuntador, { transform: `translate(${r2(e.A[0])} ${r2(e.A[1])}) rotate(${r2(giro)})` });
    const dibujado = hasta(e.puntos, e.frente);
    set(rayo, { d: camino(dibujado), opacity: r2(e.haz) });
    set(punta1, { d: puntaEn(e.A, e.O, 0.5, e.frente), opacity: r2(e.haz) });
    set(punta2, { d: puntaEn(e.O, e.B, 0.55, e.frente - RF.R), opacity: r2(e.haz) });
    const n = lugares[e.th];
    if (n && e.numeros > 0) {
      set(arcoInc, { d: arco([OX, OY], NORMAL_RF, [-e.d[0], -e.d[1]], ARCO), opacity: r2(e.numeros) });
      set(arcoRef, { d: arco([OX, OY], NORMAL_RF, e.d2, ARCO), opacity: r2(e.numeros) });
      nInc.textContent = n.txt;
      nRef.textContent = n.txt;
      set(nInc, { x: r2(n.inc.x), y: r2(n.inc.y + 0.36 * FS), opacity: r2(e.numeros) });
      set(nRef, { x: r2(n.ref.x), y: r2(n.ref.y + 0.36 * FS), opacity: r2(e.numeros) });
    } else {
      for (const a of [arcoInc, arcoRef, nInc, nRef]) set(a, { opacity: 0 });
    }
  });
}

/* ================================================================
   La refracción
   ================================================================ */
function escenaRefraccion(svg) {
  const { XG0, XG1, YG0, YG1, EY } = RR;
  // El bloque de vidrio, sus rótulos y los del aire.
  make('rect', { class: 'luz-vidrio', x: XG0, y: YG0, width: XG1 - XG0, height: YG1 - YG0, rx: 2 }, svg);
  const XM = (XG0 + XG1) / 2;
  texto({ class: 'luz-rotulo luz-rotulo--fuerte', x: XM, y: 52, 'text-anchor': 'middle' }, svg, 'vidrio, n = 1.5');
  conPot({ class: 'luz-valor', x: XM, y: 74, 'text-anchor': 'middle' }, svg, 'c/n = 2 × 10', '8', ' m/s');
  texto({ class: 'luz-rotulo luz-rotulo--fuerte', x: XG1 + 14, y: 52 }, svg, 'aire');
  conPot({ class: 'luz-valor', x: XG1 + 14, y: 74 }, svg, 'c = 3 × 10', '8', ' m/s');
  texto({ class: 'luz-rotulo luz-rotulo--fuerte', x: 14, y: 250 }, svg, 'aire');
  conPot({ class: 'luz-valor', x: 14, y: 272 }, svg, 'c = 3 × 10', '8', ' m/s');
  // Las normales: la de la entrada, fija; la de la salida, donde sale el rayo.
  make('path', { class: 'luz-normal', d: `M${XG0 - 74},${EY}H${XG0 + 74}` }, svg);
  const normalSale = make('path', { class: 'luz-normal', d: 'M0,0' }, svg);
  const arcos = [0, 1, 2].map(() => make('path', { class: 'luz-arco', d: 'M0,0' }, svg));
  const rayo = make('path', { class: 'luz-rayo', d: 'M0,0' }, svg);
  const puntas = [0, 1, 2].map(() => make('path', { class: 'luz-rayo__punta', d: 'M0,0' }, svg));
  const pulso = make('circle', { class: 'luz-pulso', cx: 0, cy: 0, r: 4, opacity: 0 }, svg);
  const numeros = [0, 1, 2].map(() => texto({ class: 'luz-valor luz-valor--angulo', x: 0, y: 0, 'text-anchor': 'middle' }, svg, ''));
  const deFrente = make('g', { opacity: 0 }, svg);
  texto({ class: 'luz-rotulo', x: 14, y: 92 }, deFrente, 'por la normal:');
  texto({ class: 'luz-rotulo', x: 14, y: 112 }, deFrente, 'no se desvía');
  const apuntador = laser(svg);
  const lugares = Object.fromEntries(RR.ANG.map(th => [th, numerosRR(th)]));

  return reloj(svg, RR.FIN, t => {
    const e = refraccion(t);
    const giro = Math.atan2(e.d1[1], e.d1[0]) / RAD;
    set(apuntador, { transform: `translate(${r2(e.A[0])} ${r2(e.A[1])}) rotate(${r2(giro)})` });
    const dibujado = hasta(e.puntos, e.frente);
    set(rayo, { d: camino(dibujado), opacity: r2(e.haz) });
    const total = RR.R + e.L2 + e.L3;
    set(puntas[0], { d: puntaEn(e.A, e.E, 0.5, e.frente), opacity: r2(e.haz) });
    set(puntas[1], { d: puntaEn(e.E, e.X, 0.5, e.frente - RR.R), opacity: r2(e.haz) });
    set(puntas[2], { d: puntaEn(e.X, e.B, 0.5, e.frente - RR.R - e.L2), opacity: r2(e.haz) });
    // El pulso: el frente de la luz, mientras avanza.
    const f = dibujado[dibujado.length - 1];
    const avanza = e.haz > 0 && e.frente > 0 && e.frente < total - 1e-9;
    set(pulso, { cx: r2(f[0]), cy: r2(f[1]), opacity: avanza ? 1 : 0 });
    // La normal de la salida aparece cuando la luz llega a la otra cara.
    const salio = e.haz > 0 && e.frente >= RR.R + e.L2 - 1e-9;
    set(normalSale, { d: salio ? `M${XG1 - 60},${r2(e.X[1])}H${XG1 + 74}` : 'M0,0', opacity: r2(e.haz) });
    const n = lugares[e.th];
    const ver = n && e.numeros > 0;
    set(deFrente, { opacity: ver && n.cero ? r2(e.numeros) : 0 });
    if (ver && !n.cero) {
      const cunas = [[e.E, [-1, 0], [-e.d1[0], -e.d1[1]]], [e.E, [1, 0], e.d2], [e.X, [1, 0], e.d3]];
      const lugar = [n.llega, n.adentro, n.sale], txt = [n.t1, n.t2, n.t3];
      cunas.forEach(([V, a, b], i) => {
        set(arcos[i], { d: arco(V, a, b, 30), opacity: r2(e.numeros) });
        numeros[i].textContent = txt[i];
        set(numeros[i], { x: r2(lugar[i].x), y: r2(lugar[i].y + 0.36 * FS), opacity: r2(e.numeros) });
      });
    } else {
      for (const a of arcos.concat(numeros)) set(a, { opacity: 0 });
    }
  });
}

/* ---------------- Reloj compartido ---------------- */
const factories = { reflexion: escenaReflexion, refraccion: escenaRefraccion };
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
window.__luzEscenas = { RF, RR, PRUEBA, reflexion, refraccion, geoRF, geoRR, numerosRF, numerosRR, PLAN_RF, PLAN_RR };
