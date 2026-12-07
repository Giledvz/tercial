/* Escena de «Carga eléctrica y ley de Coulomb» (Física, semana 16). Mismo contrato que las demás escenas de
   Tercial: { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con movimiento
   reducido, dibuja su cuadro quieto. Al llegar a su pantalla en la tele (tercial:diapositiva) o con
   «Repetir», vuelve a empezar. Este módulo atiende data-escena-fisica="coulomb".

   Dos esferas de metal, sobre soportes aislantes, en una misma línea: la de la izquierda, A, con
   q₁ = 2 µC, quieta en x = 170; la de la derecha, B, con q₂ = 6 µC, en x = 170 + 8 r (8 px por cm, r en
   cm, de centro a centro). Sobre cada esfera, la flecha de la fuerza, con la misma escala para las dos:
       F = K q₁ q₂ / r² = (9 × 10⁹)(2 × 10⁻⁶)(6 × 10⁻⁶) / r² = 0.108 / r²  (r en m),
   10.8 N a 10 cm, 2.7 N a 20 cm y 1.2 N a 30 cm; la flecha mide 144 px · (10 cm / r)², así que
   144, 36 y 16 px: 1, ¼ y 1/9 de la primera. Las dos flechas miden siempre lo mismo y apuntan en
   sentidos contrarios (tercera ley), hacia afuera si se repelen y hacia adentro si se atraen. Arrancan a
   3 px de la superficie de su esfera, sobre la línea de los centros.
   Pasos, con una pausa entre uno y otro:
     · a 10 cm aparecen las flechas y el rótulo «Se repelen: F = 10.8 N sobre cada una»;
     · B se desliza con su soporte a 20 cm (2.8 s, arranque y frenado suaves; las flechas siguen a la
       fuerza en cada instante) y luego a 30 cm. En cada parada, la cota «r = … cm» y el rótulo de la fuerza;
       mientras se mueve, sólo la cota sin número;
     · a 30 cm, q₂ cambia de signo: las flechas se desvanecen, el signo de B pasa de + a − (se borra la
       raya vertical), su rótulo dice −6 µC y las flechas vuelven hacia adentro: se atraen, con 1.2 N;
     · B regresa a 20 cm, atraída: 2.7 N. Ahí se queda.
   Las esferas nunca se tocan (a 10 cm quedan 48 px entre ellas), las flechas nunca se enciman ni salen
   del cuadro, y una flecha que va a cambiar de sentido se oculta antes: nunca se dibuja volteada a
   medias. Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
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

/* ================================================================
   La física, sin dibujar
   ================================================================ */
const C = {
  S: 8, XA: 170, Y: 96, R: 16, HUECO: 3, L0: 144, R0: 10,
  Q1: 2e-6, Q2: 6e-6, K: 9e9,
  YBASE: 197, YMESA: 204, YCOTA: 150, ANCHO: 480
};
// La fuerza, en N, con r en cm; y el largo de su flecha, en px.
const fuerza = rcm => C.K * C.Q1 * C.Q2 / Math.pow(rcm / 100, 2);
const largo = rcm => C.L0 * Math.pow(C.R0 / rcm, 2);
// 10.8 → «10.8»; 2.7 → «2.7»: la fuerza con a lo más dos decimales (las de las paradas son exactas).
const enN = f => String(Math.round(f * 100) / 100);

// Los tiempos, en segundos de la escena.
const DUR = 2.8;                     // lo que tarda cada traslado
const P = { FLECHAS: 0.8, M1: 6.0, M2: 13.4, CAMBIO: 20.8, M3: 27.1 };
P.FIN = P.M3 + DUR + 0.6;
const QUIETA = 5;                    // el cuadro quieto: a 10 cm, con todo a la vista
const suave = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);
const TRASLADOS = [[P.M1, 10, 20], [P.M2, 20, 30], [P.M3, 30, 20]];

// Lo que dice el rótulo de la fuerza en cada parada.
const PARADAS = [
  { r: 10, signo: 1, texto: `Se repelen: F = ${enN(fuerza(10))}${NB}N sobre cada una` },
  { r: 20, signo: 1, texto: `Al doble de distancia: F = ${enN(fuerza(20))}${NB}N, la cuarta parte` },
  { r: 30, signo: 1, texto: `Al triple: F = ${enN(fuerza(30))}${NB}N, la novena parte` },
  { r: 30, signo: -1, texto: `q₂ cambió de signo: se atraen, F = ${enN(fuerza(30))}${NB}N` },
  { r: 20, signo: -1, texto: `Se atraen: F = ${enN(fuerza(20))}${NB}N sobre cada una` }
];

// Todo lo que se dibuja en el instante t.
function estado(t) {
  let r = 10, moviendo = false;
  for (const [t0, de, a] of TRASLADOS) {
    if (t >= t0 + DUR) r = a;
    else if (t > t0) { r = de + (a - de) * suave((t - t0) / DUR); moviendo = true; break; }
    else break;
  }
  // q₂ cambia de signo: la raya vertical del + se borra de CAMBIO + 0.5 a CAMBIO + 1.1.
  const k = clamp((t - P.CAMBIO - 0.5) / 0.6);
  const atraen = t >= P.CAMBIO + 0.8;
  // Las flechas: aparecen al principio; en el cambio se van antes de voltearse y regresan después.
  let flechas;
  if (t < P.CAMBIO) flechas = sube(t, P.FLECHAS);
  else if (t < P.CAMBIO + 1.1) flechas = baja(t, P.CAMBIO);
  else flechas = sube(t, P.CAMBIO + 1.1);
  // La parada en la que va (o la última que pasó) y la opacidad de sus rótulos.
  let parada, rotF, rotR;
  if (t < P.M1) { parada = 0; rotF = Math.min(sube(t, 1.4), baja(t, P.M1 - 0.5)); rotR = Math.min(sube(t, 0.2), baja(t, P.M1 - 0.5)); }
  else if (t < P.M2) { parada = 1; rotF = Math.min(sube(t, P.M1 + DUR), baja(t, P.M2 - 0.5)); rotR = rotF; }
  else if (t < P.CAMBIO + 0.8) { parada = 2; rotF = Math.min(sube(t, P.M2 + DUR), baja(t, P.CAMBIO, 0.4)); rotR = Math.min(sube(t, P.M2 + DUR), 1); }
  else if (t < P.M3) { parada = 3; rotF = Math.min(sube(t, P.CAMBIO + 1.7), baja(t, P.M3 - 0.5)); rotR = baja(t, P.M3 - 0.5); }
  else { parada = 4; rotF = sube(t, P.M3 + DUR); rotR = rotF; }
  // El rótulo de q₂ se va y regresa con su nuevo signo.
  const rotQ2 = t < P.CAMBIO + 0.5 || t > P.CAMBIO + 1.1 ? 1 : Math.abs(t - (P.CAMBIO + 0.8)) / 0.3;
  const L = largo(r);
  const xB = C.XA + C.S * r;
  const d = C.R + C.HUECO;
  const fA = atraen ? [C.XA + d, C.XA + d + L] : [C.XA - d, C.XA - d - L];
  const fB = atraen ? [xB - d, xB - d - L] : [xB + d, xB + d + L];
  return {
    t, r, xB, moviendo, atraen, k, L, F: fuerza(r), flechas, fA, fB, parada,
    rotF: moviendo ? 0 : rotF, rotR: moviendo ? 0 : rotR, rotQ2,
    textoF: PARADAS[parada].texto, q2: atraen ? -6 : 6
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('ley-coulomb: ' + m); };
  if (Math.abs(fuerza(10) - 10.8) > 1e-9 || Math.abs(fuerza(20) - 2.7) > 1e-9 || Math.abs(fuerza(30) - 1.2) > 1e-9) error('las fuerzas de las paradas');
  let huecoMin = Infinity, entreFlechas = Infinity, bordeIzq = Infinity, bordeDer = -Infinity, razonMax = 0;
  for (let t = 0; t <= P.FIN + 3; t += 0.01) {
    const e = estado(t);
    huecoMin = Math.min(huecoMin, e.xB - C.XA - 2 * C.R);
    // Las dos flechas, del mismo largo y en sentidos contrarios.
    const la = e.fA[1] - e.fA[0], lb = e.fB[1] - e.fB[0];
    if (Math.abs(Math.abs(la) - Math.abs(lb)) > 1e-9 || Math.sign(la) !== -Math.sign(lb)) error('las flechas no son iguales y contrarias en ' + t);
    // El largo, proporcional a la fuerza: L / F es el mismo siempre.
    razonMax = Math.max(razonMax, Math.abs(e.L / e.F - C.L0 / fuerza(C.R0)));
    if (e.flechas > 0) {
      bordeIzq = Math.min(bordeIzq, e.fA[1], e.fA[0]);
      bordeDer = Math.max(bordeDer, e.fB[1], e.fB[0]);
      if (e.atraen) entreFlechas = Math.min(entreFlechas, e.fB[1] - e.fA[1]);
    }
    // Una flecha visible nunca cambia de sentido: el cambio pasa mientras están ocultas.
    const e2 = estado(t + 0.01);
    if (e.atraen !== e2.atraen && (e.flechas > 0 || e2.flechas > 0)) error('una flecha se voltea a la vista en ' + t);
  }
  if (huecoMin <= 0) error('las esferas se tocan');
  if (entreFlechas <= 0) error('las flechas se enciman');
  if (bordeIzq < 4 || bordeDer > C.ANCHO - 4) error('una flecha sale del cuadro');
  if (razonMax > 1e-9) error('el largo no es proporcional a la fuerza');
  // Los números de los rótulos son los de la física.
  PARADAS.forEach(p => { if (!p.texto.includes(enN(fuerza(p.r)) + NB + 'N')) error('rótulo de ' + p.r + ' cm'); });
  return { huecoMin: r2(huecoMin), entreFlechas: r2(entreFlechas), bordeIzq: r2(bordeIzq), bordeDer: r2(bordeDer), largos: [10, 20, 30].map(r => r2(largo(r))), fuerzas: [10, 20, 30].map(fuerza).map(enN), fin: r2(P.FIN) };
})();

/* ================================================================
   El dibujo
   ================================================================ */
// Una flecha de x1 a x2 sobre la recta y, con su punta en x2. Con menos de 3 px se oculta.
function flecha(g, cls, punta = 7) {
  const linea = make('path', { class: cls, d: 'M0,0' }, g);
  const cabeza = make('path', { class: cls + '__punta', d: 'M0,0' }, g);
  return {
    pon(x1, y, x2) {
      const L = Math.abs(x2 - x1);
      if (!(L >= 3)) { set(linea, { d: 'M0,0' }); set(cabeza, { d: 'M0,0' }); return; }
      const u = Math.sign(x2 - x1), p = Math.min(punta, L * 0.45), w = p * 0.55, xb = x2 - u * p;
      set(linea, { d: `M${r2(x1)},${r2(y)}L${r2(xb)},${r2(y)}` });
      set(cabeza, { d: `M${r2(x2)},${r2(y)}L${r2(xb)},${r2(y - w)}L${r2(xb)},${r2(y + w)}Z` });
    }
  };
}

function escenaCoulomb(svg) {
  const { XA, Y, R, YBASE, YMESA, YCOTA } = C;
  make('path', { class: 'coulomb-mesa', d: `M14,${YMESA}H466` }, svg);
  // Un soporte aislante: la varilla, de la esfera a la base, y la base sobre la mesa.
  function soporte(x) {
    const g = make('g', { transform: `translate(${x},0)` }, svg);
    make('rect', { class: 'coulomb-soporte', x: -2.5, y: Y + R - 2, width: 5, height: YBASE - (Y + R - 2), rx: 1 }, g);
    make('rect', { class: 'coulomb-soporte', x: -17, y: YBASE, width: 34, height: YMESA - YBASE - 1, rx: 1.5 }, g);
    return g;
  }
  // Una esfera, con su brillo y su signo (la raya vertical del + se puede borrar).
  function esfera(x) {
    const g = make('g', { transform: `translate(${x},0)` }, svg);
    make('circle', { class: 'coulomb-esfera', cx: 0, cy: Y, r: R }, g);
    make('ellipse', { class: 'coulomb-brillo', cx: -5.5, cy: Y - 6, rx: 5, ry: 3.4, transform: `rotate(-35 -5.5 ${Y - 6})` }, g);
    make('path', { class: 'coulomb-signo', d: `M-6,${Y}H6` }, g);
    const vertical = make('path', { class: 'coulomb-signo', d: `M0,${Y - 6}V${Y + 6}` }, g);
    return { g, vertical };
  }
  soporte(XA);
  const soporteB = soporte(C.XA + C.S * 10);
  esfera(XA);
  const B = esfera(C.XA + C.S * 10);
  texto({ class: 'coulomb-carga', x: XA, y: Y - R - 12, 'text-anchor': 'middle' }, svg, `q₁ = 2${NB}µC`);
  const rotQ2 = texto({ class: 'coulomb-carga', y: Y - R - 12, 'text-anchor': 'middle' }, svg, '');
  texto({ class: 'coulomb-rotulo', x: XA, y: YMESA + 20, 'text-anchor': 'middle' }, svg, 'soportes aislantes');
  // La cota de la distancia, de centro a centro (de varilla a varilla), y su número.
  const cota = make('g', {}, svg);
  const cotaLinea = make('path', { class: 'coulomb-cota', d: 'M0,0' }, cota);
  const cotaIzq = make('path', { class: 'coulomb-cota__punta', d: 'M0,0' }, cota);
  const cotaDer = make('path', { class: 'coulomb-cota__punta', d: 'M0,0' }, cota);
  const rotR = texto({ class: 'coulomb-rotulo', y: YCOTA - 8, 'text-anchor': 'middle' }, svg, '');
  // Las dos flechas de la fuerza y su rótulo.
  const gF = make('g', { opacity: 0 }, svg);
  const flechaA = flecha(gF, 'coulomb-flecha', 8);
  const flechaB = flecha(gF, 'coulomb-flecha', 8);
  const rotF = texto({ class: 'coulomb-lectura', x: C.ANCHO / 2, y: 26, 'text-anchor': 'middle', opacity: 0 }, svg, '');

  function draw(t) {
    const e = estado(t);
    set(soporteB, { transform: `translate(${r2(e.xB)},0)` });
    set(B.g, { transform: `translate(${r2(e.xB)},0)` });
    set(B.vertical, { opacity: r2(1 - e.k) });
    rotQ2.textContent = `q₂ = ${e.q2 < 0 ? MENOS : ''}6${NB}µC`;
    set(rotQ2, { x: r2(e.xB), opacity: r2(e.rotQ2) });
    const x1 = XA + 2.5, x2 = e.xB - 2.5, p = 5;
    set(cotaLinea, { d: `M${r2(x1)},${YCOTA}H${r2(x2)}` });
    set(cotaIzq, { d: `M${r2(x1)},${YCOTA}L${r2(x1 + p)},${YCOTA - 2.6}L${r2(x1 + p)},${YCOTA + 2.6}Z` });
    set(cotaDer, { d: `M${r2(x2)},${YCOTA}L${r2(x2 - p)},${YCOTA - 2.6}L${r2(x2 - p)},${YCOTA + 2.6}Z` });
    rotR.textContent = `r = ${Math.round(e.r)}${NB}cm`;
    set(rotR, { x: r2((XA + e.xB) / 2), opacity: r2(e.rotR) });
    flechaA.pon(e.fA[0], Y, e.fA[1]);
    flechaB.pon(e.fB[0], Y, e.fB[1]);
    set(gF, { opacity: r2(e.flechas) });
    rotF.textContent = e.textoF;
    set(rotF, { opacity: r2(e.rotF) });
  }

  const raiz = svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza() { t = reducedMotion.matches ? QUIETA : 0; draw(t); }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    // Después del último paso, la escena se queda en su cuadro final: no hay nada a medio camino.
    update(dt) { if (t <= P.FIN + 0.1) { t += dt; draw(t); } },
    still() { t = QUIETA; draw(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { coulomb: escenaCoulomb };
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
window.__coulombEscena = { C, P, DUR, QUIETA, PARADAS, PRUEBA, estado, fuerza, largo };
