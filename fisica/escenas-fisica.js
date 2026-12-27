/* Escenas de Física de Tercial. Mismo contrato que las de Química y Matemáticas:
   cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas
   visibles y, con movimiento reducido, cada una dibuja su cuadro final. */

import { ALTO, LARGO, cocheLado } from './coche.js?v=20261226-crv';

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const r2 = v => Math.round(v * 100) / 100;
const MENOS = '−';
const conSigno = n => (n > 0 ? '+' + n : n < 0 ? MENOS + -n : '0');
const decimal = n => (n < 0 ? MENOS : '') + Math.abs(n).toFixed(1);

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}

function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}

/* ---------------- El auto en la pista ----------------
   La camioneta de ./coche.js: 4.6 m de largo, con las llantas en el piso. La
   pista mide 25 m y cada metro son 14 px. El auto ya viene rodando cuando empieza el video (t = 0) y la imagen se
   congela al final, como una pausa: nunca frena de golpe. Las llantas giran lo que
   avanza el auto, así que no patinan. Cada segundo
   queda una copia tenue con su tiempo: la distancia entre copias es la velocidad. */
const MOVIMIENTOS = {
  mas5: { v: 5, x0: 3, T: 4 },
  mas10: { v: 10, x0: 3, T: 2 },
  menos5: { v: -5, x0: 23, T: 4 }
};

const S = 14, X0 = 25, PISO = 132, EJE = 151, LARGO_PISTA = 25;
const PAUSA_INICIAL = 0.6;
const xDe = x => X0 + x * S;

for (const [clave, m] of Object.entries(MOVIMIENTOS)) {
  const fin = m.x0 + m.v * m.T;
  // El auto siempre queda sobre el piso, que se extiende 0.7 m más allá de cada punta del eje.
  if (Math.min(fin, m.x0) - LARGO / 2 < -0.7 || Math.max(fin, m.x0) + LARGO / 2 > LARGO_PISTA + 0.7) {
    throw new Error(`auto: ${clave} se sale de la pista`);
  }
  if (Math.abs(m.v) * 1 < LARGO + 0.2) throw new Error(`auto: ${clave} enciman sus copias`);
}

function auto(svg) {
  const root = svg.closest('[data-auto]');
  const botones = root ? [...root.querySelectorAll('[data-movimiento]')] : [];
  const panel = root ? root.querySelector('[data-auto-texto]') : null;
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  const textos = {};
  if (root) root.querySelectorAll('[data-texto-movimiento]').forEach(n => { textos[n.dataset.textoMovimiento] = n.innerHTML; });

  // Pista: el piso, y abajo el eje x como una regla con una marca por metro.
  const fondo = make('g', {}, svg);
  make('path', { d: `M${xDe(-0.7)} ${PISO}H${xDe(LARGO_PISTA + 0.7)}`, class: 'pista__piso' }, fondo);
  make('path', { d: `M${xDe(0)} ${EJE}H${xDe(LARGO_PISTA) + 8}`, class: 'pista__eje' }, fondo);
  make('path', { d: `M${xDe(LARGO_PISTA) + 15} ${EJE}l-7 -4v8z`, class: 'pista__punta' }, fondo);
  for (let n = 0; n <= LARGO_PISTA; n++) {
    const larga = n % 5 === 0;
    make('path', { d: `M${xDe(n)} ${EJE - (larga ? 5 : 3)}V${EJE + (larga ? 5 : 3)}`, class: 'pista__marca' }, fondo);
    if (larga) {
      const t = make('text', { x: xDe(n), y: EJE + 17, class: 'pista__numero', 'text-anchor': 'middle' }, fondo);
      t.textContent = n;
    }
  }
  // El nombre del eje va entre el piso y la regla, al final, donde no lo tapa el auto.
  const nombreEje = make('text', { x: xDe(LARGO_PISTA) + 15, y: EJE - 8, class: 'pista__numero pista__numero--eje', 'text-anchor': 'end' }, fondo);
  nombreEje.textContent = 'x (m)';

  const capaCopias = make('g', {}, svg);
  const capaTiempos = make('g', {}, svg);
  const capaAuto = make('g', {}, svg);
  const lectura = make('text', { x: 25, y: 34, class: 'pista__lectura' }, svg);
  const lecturaT = make('tspan', {}, lectura);
  const lecturaX = make('tspan', { dx: 22 }, lectura);
  const flecha = make('g', { class: 'pista__velocidad' }, svg);
  const flechaCuerpo = make('path', { class: 'pista__flecha' }, flecha);
  const flechaPunta = make('path', { class: 'pista__flecha-punta' }, flecha);
  const flechaTexto = make('text', { class: 'pista__flecha-texto', 'text-anchor': 'middle' }, flecha);

  let clave = null, t = 0, m = null, principal = null, copias = [];

  function armar(nueva) {
    clave = nueva;
    m = MOVIMIENTOS[clave];
    capaCopias.innerHTML = '';
    capaTiempos.innerHTML = '';
    capaAuto.innerHTML = '';
    const sentido = Math.sign(m.v);
    // Una copia por segundo, con su tiempo encima; aparecen cuando el auto pasa.
    copias = [];
    for (let s = 0; s <= m.T; s++) {
      const copia = cocheLado(capaCopias, S);
      const x = m.x0 + m.v * s;
      copia.g.setAttribute('class', 'auto--copia');
      copia.pon(xDe(x), PISO, m.v * sentido * s, sentido);
      const etiqueta = make('text', { x: xDe(x), y: PISO - ALTO * S - 6, class: 'pista__tiempo', 'text-anchor': 'middle' }, capaTiempos);
      etiqueta.textContent = s + ' s';
      copias.push([copia.g, etiqueta]);
    }
    principal = cocheLado(capaAuto, S);
    flechaTexto.textContent = 'v = ' + conSigno(m.v) + ' m/s';
    if (panel) panel.innerHTML = textos[clave] ? '<p>' + textos[clave] + '</p>' : '';
  }

  function draw(tiempo) {
    const tv = Math.max(0, Math.min(m.T, tiempo - PAUSA_INICIAL));   // tiempo del video
    const x = m.x0 + m.v * tv;
    const sentido = Math.sign(m.v);
    principal.pon(xDe(x), PISO, m.v * sentido * tv, sentido);
    copias.forEach((par, s) => par.forEach(n => { n.style.display = tv >= s ? '' : 'none'; }));
    lecturaT.textContent = 't = ' + decimal(tv) + ' s';
    lecturaX.textContent = 'x = ' + decimal(x) + ' m';
    // La flecha de la velocidad viaja sobre el auto: 4 px por cada m/s.
    const yF = PISO - ALTO * S - 22, x1 = xDe(x), x2 = x1 + m.v * 4;
    set(flechaCuerpo, { d: `M${r2(x1)} ${yF}H${r2(x2 - sentido * 5)}` });
    set(flechaPunta, { d: `M${r2(x2)} ${yF}L${r2(x2 - sentido * 6)} ${yF - 3.5}L${r2(x2 - sentido * 6)} ${yF + 3.5}Z` });
    set(flechaTexto, { x: r2((x1 + x2) / 2), y: yF - 7 });
  }

  const fin = () => PAUSA_INICIAL + m.T;

  function elige(nueva, animar) {
    if (!MOVIMIENTOS[nueva]) return;
    botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.movimiento === nueva)));
    armar(nueva);
    t = animar && !reducedMotion.matches ? 0 : fin();
    draw(t);
  }

  botones.forEach(b => b.addEventListener('click', () => elige(b.dataset.movimiento, true)));
  if (repetir) repetir.addEventListener('click', () => elige(clave, true));
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => elige(clave, true));
  const inicial = botones.find(b => b.getAttribute('aria-pressed') === 'true');
  elige(inicial ? inicial.dataset.movimiento : 'mas5', true);
  return {
    update(dt) { if (t < fin()) { t += dt; draw(t); } },
    still() { t = fin(); draw(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { auto };
// Sólo las escenas de este módulo: otra lección puede traer las suyas con el mismo atributo.
const scenes = [...document.querySelectorAll('[data-escena-fisica]')].filter(svg => factories[svg.dataset.escenaFisica]).map(svg => ({
  svg, visible: false, ...factories[svg.dataset.escenaFisica](svg)
}));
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
