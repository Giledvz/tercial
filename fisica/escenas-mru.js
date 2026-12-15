/* Escenas de «Movimiento rectilíneo uniforme» (Física, semana 9). Mismo contrato que las demás
   escenas de Tercial: cada escena es { update(dt), still() }; el reloj compartido sólo avanza las
   escenas visibles y, con movimiento reducido, cada una dibuja su cuadro final. Al llegar a su
   pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve a empezar.
   Este módulo sólo atiende su escena (data-escena-fisica="marcas").

   ---------------- Una marca cada segundo ----------------
   Dos autos en una pista recta de dos carriles, vistos desde arriba, como en Gráficas I: la pista
   está de pie, junto a la gráfica x–t, y comparte su escala (8.4 px por metro), así que cada auto
   y su punto en la gráfica van a la misma altura; el tiempo corre hacia la derecha (56 px por s).
   - El de color va a velocidad constante: 5 m/s. Ya viene rodando cuando empieza.
   - El gris arranca del reposo y acelera 2 m/s²: x = t², v = 2t.
   Cada segundo, cada auto deja una marca en el piso, justo en su defensa de atrás: su posición x
   es la de esa defensa. Las marcas del de color quedan a 5 m una de otra (v·1 s); las del gris,
   a 1, 3, 5, 7 y 9 m. A los 5 s los dos van en x = 25 m, uno al lado del otro: la misma rapidez
   media, pero sólo uno va en MRU. La imagen se congela al final, como una pausa: nadie frena.
   El auto es el de Gráficas I: 4.0 m de largo, 1.8 m de ancho, ejes a 1.25 m y 1.3 m del centro.
   El movimiento va en cámara lenta (0.6 s de física por segundo), y lo dice un rótulo junto al reloj,
   como en Conversiones; con pausas entre los pasos: primero se mueven y se dibuja la gráfica; luego
   aparecen los letreros de la gráfica. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}

/* ---------- La física ---------- */
const T = 5;                                   // s de movimiento
const V_A = 5;                                 // m/s: el de color, constante
const A_B = 2;                                 // m/s²: el gris, desde el reposo
const xA = t => V_A * t;
const xB = t => A_B * t * t / 2;
const LARGO = 4.0, ANCHO = 1.8, EJES = [1.25, -1.3], LLANTA = 0.62;

/* ---------- El dibujo (viewBox de 460 × 300) ---------- */
const S = 8.4;                                 // px por metro, en la pista y en la gráfica
const Y0 = 262;                                // altura de x = 0
const yDe = x => Y0 - x * S;
const PISTA = { izq: 34, der: 100, medio: 67, desde: -0.8, hasta: 29.6 };
const CARRIL = { A: 50.5, B: 83.5 };
const AX = 150, TS = 56, XMAX = 25;            // la gráfica: t = 0 en AX, 56 px por segundo
const xT = t => AX + t * TS;
const ETIQUETA_B = 104;                        // los letreros del gris, a la derecha de su carril
const RITMO = 0.6, PAUSA = 0.9;                // s de física por s de reloj; pausa inicial
const FIN_MOV = PAUSA + T / RITMO;
const LETREROS = [FIN_MOV + 0.8, FIN_MOV + 1.6]; // los nombres de la recta y la curva
const FIN = LETREROS[1] + 0.4;
const alReloj = t => PAUSA + t / RITMO;        // en qué momento del reloj pasa el segundo t

// Se comprueba al cargar: las marcas, los autos y los letreros caen donde deben.
{
  const casi = (a, b) => Math.abs(a - b) < 1e-9;
  for (let n = 1; n <= T; n++) {
    if (!casi(xA(n) - xA(n - 1), V_A * 1)) throw new Error('marcas: el de color no avanza v·1 s cada segundo');
    if (!casi(xB(n) - xB(n - 1), 2 * n - 1)) throw new Error('marcas: el gris no avanza 1, 3, 5, 7, 9 m');
  }
  if (!casi(xA(T), XMAX) || !casi(xB(T), XMAX)) throw new Error('marcas: no terminan juntos en 25 m');
  // Cada auto (4 m hacia adelante de su defensa) cabe en la pista y en su carril.
  if (xA(T) + LARGO > PISTA.hasta || xA(0) < PISTA.desde) throw new Error('marcas: un auto se sale de la pista');
  for (const c of [CARRIL.A, CARRIL.B]) {
    const media = ANCHO / 2 * S + 0.1 * S;     // las llantas asoman 0.1 m
    if (c - media < (c === CARRIL.A ? PISTA.izq : PISTA.medio) + 1 || c + media > (c === CARRIL.A ? PISTA.medio : PISTA.der) - 1) throw new Error('marcas: un auto no cabe en su carril');
  }
  // El gris nunca rebasa al de color antes del final (x_A − x_B = 5t − t² ≥ 0).
  for (let t = 0; t <= T + 1e-9; t += 0.01) if (xB(t) > xA(t) + 1e-9) throw new Error('marcas: el gris rebasa antes de tiempo');
  // Los letreros del de color (5 m) van entre sus marcas y bajo su auto al final.
  for (let n = 1; n <= T; n++) {
    const medio = (xA(n - 1) + xA(n)) / 2;
    if ((medio + 0.7) * S > xA(T) * S - 1) throw new Error('marcas: un letrero del de color queda bajo el auto');
  }
  // Los del gris no se enciman: hay al menos 11 px entre uno y otro.
  for (let n = 2; n <= T; n++) {
    const a = (xB(n - 2) + xB(n - 1)) / 2, b = (xB(n - 1) + xB(n)) / 2;
    if ((b - a) * S < 11) throw new Error('marcas: dos letreros del gris se enciman');
  }
}

/* ---------- El auto visto desde arriba (el de Gráficas I) ---------- */
function dibujaAuto(capa, clase) {
  const g = make('g', { class: clase }, capa);
  EJES.forEach(u => [-1, 1].forEach(lado => {
    make('rect', { x: u - LLANTA / 2, y: lado > 0 ? 0.8 : -1.0, width: LLANTA, height: 0.2, rx: 0.06, class: 'auto__llanta' }, g);
  }));
  [-1, 1].forEach(lado => make('rect', { x: 0.47, y: lado > 0 ? 0.88 : -1.06, width: 0.18, height: 0.18, rx: 0.04, class: 'auto__carroceria' }, g));
  make('path', { class: 'auto__carroceria', d: 'M-1.72 -0.9L1.5 -0.9Q2 -0.88 2 -0.45L2 0.45Q2 0.88 1.5 0.9L-1.72 0.9Q-2 0.9 -2 0.6L-2 -0.6Q-2 -0.9 -1.72 -0.9Z' }, g);
  make('path', { class: 'auto__vidrio', d: 'M0.95 -0.72L0.95 0.72L0.4 0.62L0.4 -0.62Z' }, g);
  make('path', { class: 'auto__vidrio', d: 'M-0.95 -0.62L-0.95 0.62L-1.35 0.68L-1.35 -0.68Z' }, g);
  [-1, 1].forEach(lado => {
    make('rect', { x: 1.84, y: lado > 0 ? 0.5 : -0.78, width: 0.13, height: 0.28, class: 'auto__faro' }, g);
    make('rect', { x: -1.98, y: lado > 0 ? 0.52 : -0.8, width: 0.1, height: 0.28, class: 'auto__calavera' }, g);
  });
  return g;
}
// x es la defensa de atrás: el centro del auto va 2 m adelante. Mira hacia arriba.
function ponAuto(g, carril, x) {
  set(g, { transform: `translate(${r2(carril)} ${r2(yDe(x + LARGO / 2))}) rotate(-90) scale(${S})` });
}

function marcas(svg) {
  const root = svg.closest('[data-marcas]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;

  /* El fondo, de una vez. */
  const fondo = make('g', {}, svg);
  // La pista: dos carriles, sus orillas, la raya del centro y, cada 5 m, una raya clara que es el
  // mismo renglón de la gráfica.
  make('rect', { x: PISTA.izq, y: yDe(PISTA.hasta), width: PISTA.der - PISTA.izq, height: yDe(PISTA.desde) - yDe(PISTA.hasta), class: 'mru-pista' }, fondo);
  let rayas = '', regla = '', rejilla = '';
  for (let x = 0; x <= PISTA.hasta; x++) {
    const y = yDe(x);
    regla += `M${x % 5 ? 29 : 25},${r2(y)}H${PISTA.izq}`;
    if (x % 5 === 0 && x <= XMAX) {
      rayas += `M${PISTA.izq},${r2(y)}H${PISTA.der}`;
      if (x > 0) rejilla += `M${AX},${r2(y)}H${xT(T)}`;
      make('text', { x: 21, y: y + 3.5, class: 'mru-escena__num', 'text-anchor': 'end' }, fondo).textContent = x;
    }
  }
  for (let t = 1; t <= T; t++) rejilla += `M${xT(t)},${Y0}V${yDe(XMAX)}`;
  make('path', { d: rayas, class: 'mru-pista__raya' }, fondo);
  make('path', { d: `M${PISTA.medio},${r2(yDe(PISTA.hasta))}V${r2(yDe(PISTA.desde))}`, class: 'mru-pista__centro' }, fondo);
  make('path', { d: `M${PISTA.izq},${r2(yDe(PISTA.hasta))}V${r2(yDe(PISTA.desde))}M${PISTA.der},${r2(yDe(PISTA.hasta))}V${r2(yDe(PISTA.desde))}`, class: 'mru-pista__orilla' }, fondo);
  make('path', { d: regla, class: 'mru-escena__eje' }, fondo);
  // El nombre del eje, de pie junto a la regla, entre los números de 10 y 15 m.
  const medio = r2((yDe(10) + yDe(15)) / 2);
  make('text', { x: 9, y: medio, class: 'mru-escena__titulo', 'text-anchor': 'middle', transform: `rotate(-90 9 ${medio})` }, fondo).textContent = 'x (m)';
  // La gráfica: rejilla (cada 5 m y cada segundo), ejes con su punta, los segundos y el nombre del eje.
  make('path', { d: rejilla, class: 'mru-escena__rejilla' }, fondo);
  make('path', { d: `M${AX},${Y0}V${r2(yDe(XMAX) - 12)}M${AX},${Y0}H${xT(T) + 14}`, class: 'mru-escena__eje' }, fondo);
  make('path', { d: `M${AX},${r2(yDe(XMAX) - 18)}l-3.5 7h7z M${xT(T) + 20},${Y0}l-7 -3.5v7z`, class: 'mru-escena__punta' }, fondo);
  for (let t = 0; t <= T; t++) make('text', { x: xT(t), y: Y0 + 15, class: 'mru-escena__num', 'text-anchor': 'middle' }, fondo).textContent = t;
  make('text', { x: 458, y: Y0 + 30, class: 'mru-escena__titulo', 'text-anchor': 'end' }, fondo).textContent = 't (s)';

  /* Lo que cambia. */
  const capaMarcas = make('g', {}, svg);
  const marcasA = [], marcasB = [], letrerosA = [], letrerosB = [], puntosA = [], puntosB = [];
  for (let n = 0; n <= T; n++) {
    marcasA.push(make('circle', { cx: CARRIL.A, cy: yDe(xA(n)), r: 0, class: 'mru-marca mru-marca--a' }, capaMarcas));
    marcasB.push(make('circle', { cx: CARRIL.B, cy: yDe(xB(n)), r: 0, class: 'mru-marca mru-marca--b' }, capaMarcas));
    if (n > 0) {
      const da = xA(n) - xA(n - 1), db = xB(n) - xB(n - 1);
      const la = make('text', { x: CARRIL.A, y: yDe((xA(n - 1) + xA(n)) / 2) + 3.5, class: 'mru-salto mru-salto--a', 'text-anchor': 'middle', opacity: 0 }, capaMarcas);
      la.textContent = da + NB + 'm';
      const lb = make('text', { x: ETIQUETA_B, y: yDe((xB(n - 1) + xB(n)) / 2) + 3.5, class: 'mru-salto mru-salto--b', opacity: 0 }, capaMarcas);
      lb.textContent = db + NB + 'm';
      letrerosA.push(la); letrerosB.push(lb);
    }
  }
  const cursor = make('path', { class: 'mru-escena__cursor', d: 'M0,0' }, svg);
  const curvaB = make('path', { class: 'mru-curva mru-curva--b', d: 'M0,0' }, svg);
  const curvaA = make('path', { class: 'mru-curva mru-curva--a', d: 'M0,0' }, svg);
  for (let n = 0; n <= T; n++) {
    puntosB.push(make('circle', { cx: xT(n), cy: yDe(xB(n)), r: 3, class: 'mru-punto mru-punto--b' }, svg));
    puntosA.push(make('circle', { cx: xT(n), cy: yDe(xA(n)), r: 3, class: 'mru-punto mru-punto--a' }, svg));
  }
  const ahoraB = make('circle', { r: 4.2, class: 'mru-punto mru-punto--b mru-punto--ahora' }, svg);
  const ahoraA = make('circle', { r: 4.2, class: 'mru-punto mru-punto--a mru-punto--ahora' }, svg);
  // Los nombres de la recta y de la curva: cada uno del lado libre (comprobado con la escala).
  const nombreA = make('text', { x: xT(2.05), y: yDe(xA(2.05)) - 10, class: 'mru-nombre mru-nombre--a', 'text-anchor': 'end', opacity: 0 }, svg);
  nombreA.textContent = 'constante: recta';
  const nombreB = make('text', { x: xT(3.55), y: yDe(xB(3.55)) + 18, class: 'mru-nombre mru-nombre--b', opacity: 0 }, svg);
  nombreB.textContent = 'acelera: curva';
  const autoB = dibujaAuto(svg, 'auto mru-auto--gris');
  const autoA = dibujaAuto(svg, 'auto');
  const lectura = make('text', { x: xT(T), y: 22, class: 'mru-lectura', 'text-anchor': 'end' }, svg);
  make('text', { x: 360, y: 22, class: 'mru-nota', 'text-anchor': 'end' }, svg).textContent = 'cámara lenta';

  let t = 0;

  function draw(reloj) {
    const tv = clamp((reloj - PAUSA) * RITMO, 0, T);              // el tiempo de la física
    const a = xA(tv), b = xB(tv);
    ponAuto(autoA, CARRIL.A, a);
    ponAuto(autoB, CARRIL.B, b);
    for (let n = 0; n <= T; n++) {
      // La marca del segundo n aparece justo cuando la defensa pasa por ahí, y «cae» en 0.25 s.
      const p = n === 0 ? 1 : suave((reloj - alReloj(n)) / 0.25);
      const ya = n === 0 || tv >= n - 1e-9;
      set(marcasA[n], { r: ya ? 2.7 * p : 0 });
      set(marcasB[n], { r: ya ? 2.7 * p : 0 });
      puntosA[n].style.display = ya ? '' : 'none';
      puntosB[n].style.display = ya ? '' : 'none';
      if (n > 0) {
        const o = tv >= n - 1e-9 ? suave((reloj - alReloj(n)) / 0.5) : 0;
        set(letrerosA[n - 1], { opacity: o });
        set(letrerosB[n - 1], { opacity: o });
      }
    }
    // En x–t: la recta, y la parábola como Bézier cuadrática exacta (control en el cruce de tangentes).
    set(curvaA, { d: `M${AX},${Y0}L${r2(xT(tv))},${r2(yDe(a))}` });
    set(curvaB, { d: tv > 0 ? `M${AX},${Y0}Q${r2(xT(tv / 2))},${Y0},${r2(xT(tv))},${r2(yDe(b))}` : 'M0,0' });
    set(ahoraA, { cx: xT(tv), cy: yDe(a) });
    set(ahoraB, { cx: xT(tv), cy: yDe(b) });
    set(cursor, { d: tv > 0 && tv < T ? `M${r2(xT(tv))},${Y0}V${r2(yDe(XMAX) - 4)}` : 'M0,0' });
    set(nombreA, { opacity: suave((reloj - LETREROS[0]) / 0.6) });
    set(nombreB, { opacity: suave((reloj - LETREROS[1]) / 0.6) });
    lectura.textContent = 't = ' + tv.toFixed(1) + NB + 's';
  }

  function empieza(animar) {
    t = animar && !reducedMotion.matches ? 0 : FIN;
    draw(t);
  }

  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < FIN) { t += dt; draw(Math.min(t, FIN)); } },
    still() { t = FIN; draw(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { marcas };
// Sólo las escenas de este módulo: el atributo lo comparten las escenas de Física.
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
