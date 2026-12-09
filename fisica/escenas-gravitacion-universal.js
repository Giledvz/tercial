/* Escena de «La gravitación universal» (Física, semana 24). Mismo contrato que las demás escenas de Tercial: la
   escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando está a la vista y, con movimiento
   reducido, dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve
   a empezar. Este módulo atiende una escena: data-escena-fisica="orbita".

   ---------------- La órbita de Kepler ----------------
   Un planeta da vueltas alrededor del Sol en una elipse de semieje mayor a = 136 px y excentricidad e = 0.4
   (exagerada: la de la Tierra es 0.017). El Sol está en un foco, a c = ae = 54.4 px del centro, no en el centro. Lo
   más cerca del Sol pasa a a(1 − e) = 81.6 px y lo más lejos, a a(1 + e) = 190.4 px; b = a√(1 − e²) ≈ 124.6 px.
   El movimiento es el de verdad: la anomalía media crece pareja con el tiempo, M = M₀ + 2πt/T, con una vuelta cada
   T = 24 s; la anomalía excéntrica E sale de la ecuación de Kepler, M = E − e sen E (con Newton-Raphson), y la
   posición, de x = a(cos E − e), y = b sen E, con el Sol en el origen. Así el planeta va más rápido cerca del Sol
   y más lento lejos, como dice la segunda ley.
   Dos flechas salen del borde del planeta. La de la fuerza apunta al Sol y es proporcional a 1/r²: mide 60 px en lo
   más cerca y (3/7)² × 60 ≈ 11 px en lo más lejos (81.6/190.4 = 3/7); su punta nunca llega al Sol. La de la velocidad
   va tangente a la órbita, en el sentido del movimiento, y es proporcional a la rapidez de verdad, v ∝ √(2/r − 1/a):
   48 px en lo más cerca y 48 × 3/7 ≈ 20.6 px en lo más lejos (7/3 ≈ 2.33 veces menos).
   Dos áreas se sombrean mientras el planeta las barre, cada una en 1/8 de vuelta (3 s): una alrededor de lo más
   cerca (M de −π/8 a π/8) y otra alrededor de lo más lejos (M de 7π/8 a 9π/8). Por la ecuación de Kepler, el área
   que barre la línea del Sol al planeta es (ab/2)·ΔM: las dos miden πab/8 ≈ 6,657 px², un octavo de la elipse. La de
   cerca es ancha y corta; la de lejos, larga y angosta.
   Pasos: a 1 s, las flechas y su leyenda; de 4.5 a 7.5 s, la primera área (y su leyenda, «mismo tiempo,»); de 16.5 a
   19.5 s, la segunda; a 20 s, «misma área». El planeta no se detiene: sigue dando vueltas y las áreas se quedan.
   Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
const DOS_PI = 2 * Math.PI;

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
// Una flecha en cualquier dirección: el cuerpo y la punta, en el sentido de (ux, uy). Si mide menos que su punta y un
// poco de cuerpo (9 px), o está apagada, no se dibuja: nunca una punta sola ni volteada.
const PUNTA = 7, MEDIA = 3.4;
function flecha(parent, clase) {
  const cuerpo = make('path', { class: clase, d: 'M0,0' }, parent);
  const punta = make('path', { class: clase + '__punta', d: 'M0,0' }, parent);
  return {
    dibuja(x, y, ux, uy, L, op = 1) {
      if (!(L >= 9) || op <= 0) { set(cuerpo, { d: 'M0,0' }); set(punta, { d: 'M0,0' }); return null; }
      const xt = x + ux * L, yt = y + uy * L, xb = xt - ux * PUNTA, yb = yt - uy * PUNTA;
      set(cuerpo, { d: `M${r2(x)},${r2(y)}L${r2(xb)},${r2(yb)}`, opacity: r2(op) });
      set(punta, { d: `M${r2(xt)},${r2(yt)}L${r2(xb - uy * MEDIA)},${r2(yb + ux * MEDIA)}L${r2(xb + uy * MEDIA)},${r2(yb - ux * MEDIA)}Z`, opacity: r2(op) });
      return [x, y, xt, yt];
    }
  };
}
// Lo que mide un letrero, en px de la escena, con la letra del celular (13 px), la más grande que usa: las letras
// y las cifras miden unos 0.6 em; el espacio y los signos angostos, 0.3. Sirve para comprobar al cargar que ningún
// letrero toca otro ni una flecha (las pruebas de fotogramas lo miden de verdad, con getBBox).
const FS = 13;
const anchoDe = s => [...s].reduce((w, ch) => w + (/[\s,.:;]/.test(ch) ? 0.3 : 0.6), 0) * FS;
function caja(x, y, txt, ancla = 'start') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.22 * FS, txt };
}
const seEncima = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const dentroDelCuadro = c => c.x0 >= 0 && c.x1 <= 480 && c.y0 >= 0 && c.y1 <= 300;

/* ==================================================================
   La órbita de Kepler
   ================================================================== */
const OR = {
  E: 0.4,                       // la excentricidad: exagerada
  A: 136,                       // el semieje mayor, en px
  SX: 380, SY: 150,             // el Sol, en un foco
  T: 24,                        // una vuelta cada 24 s de escena
  M0: -Math.PI / 2,             // al empezar, un cuarto de vuelta antes de lo más cerca
  RS: 9, RP: 5,                 // los radios del Sol y del planeta
  LF: 60,                       // la flecha de la fuerza en lo más cerca (∝ 1/r²)
  LV: 48,                       // la flecha de la velocidad en lo más cerca (∝ √(2/r − 1/a))
  VENTANAS: [[-Math.PI / 8, Math.PI / 8], [7 * Math.PI / 8, 9 * Math.PI / 8]],   // cada área: 1/8 de vuelta
  T_FLECHAS: 1,
  QUIETO: 22,
  // La leyenda, en la columna de la izquierda, donde ni el planeta ni sus flechas llegan.
  NOTA: [[8, 20, 'órbita exagerada:'], [8, 36, 'la de la Tierra es'], [8, 52, 'casi un círculo']],
  XL: 36,                       // donde empiezan los textos de la leyenda
  YL: [236, 256, 276, 292]      // fuerza, velocidad, «mismo tiempo,», «misma área»
};
OR.B = OR.A * Math.sqrt(1 - OR.E * OR.E);          // ≈ 124.65 px
OR.C = OR.A * OR.E;                                 // 54.4 px: del centro al Sol
OR.CX = OR.SX - OR.C;                               // el centro de la elipse: x = 325.6
OR.RC = OR.A * (1 - OR.E);                          // lo más cerca: 81.6 px
OR.RL = OR.A * (1 + OR.E);                          // lo más lejos: 190.4 px
OR.AREA = Math.PI * OR.A * OR.B / 8;                // lo que mide cada área: 1/8 de la elipse
// Cuándo barre el planeta cada área, en la primera vuelta: de 4.5 a 7.5 s y de 16.5 a 19.5 s.
OR.T_AREAS = OR.VENTANAS.map(v => v.map(m => (m - OR.M0) / DOS_PI * OR.T));
OR.T_IGUAL = OR.T_AREAS[1][1] + 0.5;                // 20 s: «misma área»

// La anomalía excéntrica: E − e sen E = M, con Newton-Raphson.
function excentrica(M) {
  let E = M + OR.E * Math.sin(M);
  for (let i = 0; i < 40; i++) {
    const d = (E - OR.E * Math.sin(E) - M) / (1 - OR.E * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-14) break;
  }
  return E;
}
const anomalia = t => OR.M0 + DOS_PI * t / OR.T;
// Dónde está el planeta para una anomalía media M: su posición en la pantalla, su distancia al Sol y la dirección
// de su velocidad (la derivada de la posición respecto de E; en la pantalla, y va hacia abajo).
function enOrbita(M) {
  const E = excentrica(M);
  const x = OR.A * (Math.cos(E) - OR.E), y = OR.B * Math.sin(E);
  const dx = -OR.A * Math.sin(E), dy = -OR.B * Math.cos(E), n = Math.hypot(dx, dy);
  return { E, X: OR.SX + x, Y: OR.SY - y, r: OR.A * (1 - OR.E * Math.cos(E)), vx: dx / n, vy: dy / n };
}
const rapidez = r => Math.sqrt(2 / r - 1 / OR.A);
const largoFuerza = r => OR.LF * (OR.RC / r) ** 2;
const largoVelocidad = r => OR.LV * rapidez(r) / rapidez(OR.RC);
// Las dos flechas, desde el borde del planeta: [x0, y0, ux, uy, largo].
function flechas(p) {
  const fx = (OR.SX - p.X) / p.r, fy = (OR.SY - p.Y) / p.r;
  return {
    fuerza: [p.X + fx * OR.RP, p.Y + fy * OR.RP, fx, fy, largoFuerza(p.r)],
    velocidad: [p.X + p.vx * OR.RP, p.Y + p.vy * OR.RP, p.vx, p.vy, largoVelocidad(p.r)]
  };
}
// El área barrida de m1 a m2: del Sol a la órbita y de regreso.
function cuna(m1, m2, n = 48) {
  const pts = [[OR.SX, OR.SY]];
  for (let i = 0; i <= n; i++) { const p = enOrbita(m1 + (m2 - m1) * i / n); pts.push([p.X, p.Y]); }
  return pts;
}
const camino = pts => pts.map((p, i) => (i ? 'L' : 'M') + r2(p[0]) + ',' + r2(p[1])).join('') + 'Z';
const areaDe = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
function letrerosOrbita() {
  const L = OR.NOTA.map(([x, y, txt]) => ({ x, y, txt, ancla: 'start' }));
  L.push({ x: OR.XL, y: OR.YL[0], txt: 'fuerza: hacia el Sol', ancla: 'start' });
  L.push({ x: OR.XL, y: OR.YL[1], txt: 'velocidad', ancla: 'start' });
  L.push({ x: OR.XL, y: OR.YL[2], txt: 'mismo tiempo,', ancla: 'start' });
  L.push({ x: OR.XL, y: OR.YL[3], txt: 'misma área', ancla: 'start' });
  L.push({ x: OR.SX, y: OR.SY + 33, txt: 'Sol', ancla: 'middle' });
  L.push({ x: OR.CX, y: OR.SY + 33, txt: 'centro', ancla: 'middle' });
  return L;
}

function escenaOrbita(svg) {
  // Las áreas, debajo de todo.
  const areas = OR.VENTANAS.map(() => make('path', { class: 'gu-area', d: 'M0,0' }, svg));
  // La órbita, el centro de la elipse y el Sol, en un foco.
  let d = '';
  for (let i = 0; i < 240; i++) {
    const E = DOS_PI * i / 240;
    d += (i ? 'L' : 'M') + r2(OR.CX + OR.A * Math.cos(E)) + ',' + r2(OR.SY - OR.B * Math.sin(E));
  }
  make('path', { class: 'gu-orbita', d: d + 'Z' }, svg);
  make('path', { class: 'gu-centro', d: `M${OR.CX - 4},${OR.SY}H${OR.CX + 4}M${OR.CX},${OR.SY - 4}V${OR.SY + 4}` }, svg);
  make('circle', { class: 'gu-sol', cx: OR.SX, cy: OR.SY, r: OR.RS }, svg);
  // Los letreros: la nota de la órbita, el Sol y el centro, siempre; la leyenda, por pasos.
  OR.NOTA.forEach(([x, y, txt]) => texto({ class: 'gu-rotulo', x, y }, svg, txt));
  texto({ class: 'gu-rotulo', 'text-anchor': 'middle', x: OR.SX, y: OR.SY + 33 }, svg, 'Sol');
  texto({ class: 'gu-rotulo', 'text-anchor': 'middle', x: OR.CX, y: OR.SY + 33 }, svg, 'centro');
  const leyFuerza = flecha(svg, 'gu-fuerza'), leyVelocidad = flecha(svg, 'gu-flecha');
  const tFuerza = texto({ class: 'gu-valor', x: OR.XL, y: OR.YL[0], opacity: 0 }, svg, 'fuerza: hacia el Sol');
  const tVelocidad = texto({ class: 'gu-valor', x: OR.XL, y: OR.YL[1], opacity: 0 }, svg, 'velocidad');
  const muestra = make('rect', { class: 'gu-area', x: 8, y: OR.YL[2] - 10, width: 20, height: 12, opacity: 0 }, svg);
  const tTiempo = texto({ class: 'gu-valor', x: OR.XL, y: OR.YL[2], opacity: 0 }, svg, 'mismo tiempo,');
  const tArea = texto({ class: 'gu-valor gu-valor--fuerte', x: OR.XL, y: OR.YL[3], opacity: 0 }, svg, 'misma área');
  // Las flechas del planeta y el planeta, encima.
  const fFuerza = flecha(svg, 'gu-fuerza'), fVelocidad = flecha(svg, 'gu-flecha');
  const planeta = make('circle', { class: 'gu-planeta', r: OR.RP, cx: -20, cy: -20 }, svg);

  return relojContinuo(svg, OR.QUIETO, t => {
    const M = anomalia(t), p = enOrbita(M), f = flechas(p);
    set(planeta, { cx: p.X, cy: p.Y });
    const op = sube(t, OR.T_FLECHAS);
    fFuerza.dibuja(...f.fuerza, op);
    fVelocidad.dibuja(...f.velocidad, op);
    leyFuerza.dibuja(8, OR.YL[0] - 4, 1, 0, 20, op);
    leyVelocidad.dibuja(8, OR.YL[1] - 4, 1, 0, 20, op);
    [tFuerza, tVelocidad].forEach(n => set(n, { opacity: r2(op) }));
    // Cada área crece mientras el planeta la barre (sólo en la primera vuelta) y luego se queda.
    OR.VENTANAS.forEach(([m1, m2], k) => {
      if (M <= m1) { set(areas[k], { d: 'M0,0' }); return; }
      set(areas[k], { d: camino(cuna(m1, Math.min(M, m2))) });
    });
    const oa = sube(t, OR.T_AREAS[0][0], 0.4);
    [muestra, tTiempo].forEach(n => set(n, { opacity: r2(oa) }));
    set(tArea, { opacity: r2(sube(t, OR.T_IGUAL)) });
  });
}

/* ---------------- El reloj de la escena ----------------
   El planeta no deja de moverse: el tiempo sigue avanzando después del último paso. Con movimiento reducido, la
   escena se queda en su cuadro fijo (todo encendido). */
function relojContinuo(svg, quieto, draw) {
  const raiz = svg.closest('.leccion-escena');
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
  const error = m => { throw new Error('gravitacion-universal: ' + m); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // La ecuación de Kepler se cumple.
  let peorKepler = 0;
  for (let M = -3 * Math.PI; M <= 3 * Math.PI; M += 0.003) {
    const E = excentrica(M);
    peorKepler = Math.max(peorKepler, Math.abs(E - OR.E * Math.sin(E) - M));
  }
  if (peorKepler > 1e-12) error('la ecuación de Kepler no se cumple');
  // El Sol está en un foco: de cada punto, la suma de las distancias a los dos focos es 2a; el Sol no está en el centro.
  const otro = [OR.SX - 2 * OR.C, OR.SY];
  let peorFoco = 0, peorR = 0;
  for (let M = 0; M < DOS_PI; M += 0.01) {
    const p = enOrbita(M), d1 = Math.hypot(p.X - OR.SX, p.Y - OR.SY), d2 = Math.hypot(p.X - otro[0], p.Y - otro[1]);
    peorFoco = Math.max(peorFoco, Math.abs(d1 + d2 - 2 * OR.A));
    peorR = Math.max(peorR, Math.abs(d1 - p.r));
    // Y está sobre la elipse dibujada: ((x − h)/a)² + ((y − k)/b)² = 1.
    if (!cerca(((p.X - OR.CX) / OR.A) ** 2 + ((p.Y - OR.SY) / OR.B) ** 2, 1, 1e-9)) error('el planeta se sale de la órbita');
  }
  if (peorFoco > 1e-9 || peorR > 1e-9) error('el Sol no está en un foco');
  if (!cerca(OR.SX - OR.CX, OR.A * OR.E) || OR.SX === OR.CX) error('el Sol está en el centro');
  if (!cerca(OR.RC, 81.6, 1e-9) || !cerca(OR.RL, 190.4, 1e-9)) error('lo más cerca y lo más lejos no son 81.6 y 190.4 px');
  // La rapidez es la de verdad: la que sale de la posición en el tiempo es la de v² = (2π/T)² a³ (2/r − 1/a).
  let peorV = 0;
  const n = DOS_PI / OR.T;
  for (let t = 0; t < OR.T; t += 0.05) {
    const h = 1e-5, p = enOrbita(anomalia(t)), q = enOrbita(anomalia(t + h));
    const v = Math.hypot(q.X - p.X, q.Y - p.Y) / h, vv = n * Math.sqrt(OR.A ** 3 * (2 / p.r - 1 / OR.A));
    peorV = Math.max(peorV, Math.abs(v - vv) / vv);
    // La flecha de la velocidad va en el sentido del movimiento.
    if ((q.X - p.X) * p.vx + (q.Y - p.Y) * p.vy <= 0) error('la velocidad apunta al revés');
  }
  if (peorV > 1e-4) error('el planeta no va a la rapidez de la ecuación de Kepler');
  // Las flechas: la fuerza, 60 px en lo más cerca y (3/7)² × 60 ≈ 11 px en lo más lejos (1/r²); la velocidad, 48 y
  // 48 × 3/7 ≈ 20.6 px (en esos dos puntos, v ∝ 1/r). Ninguna es tan corta que no se dibuje.
  if (!cerca(largoFuerza(OR.RC), 60) || !cerca(largoFuerza(OR.RL), 60 * 9 / 49, 1e-9)) error('la fuerza no baja con 1/r²');
  if (!cerca(largoVelocidad(OR.RC), 48) || !cerca(largoVelocidad(OR.RL), 48 * 3 / 7, 1e-9)) error('la velocidad no es la de verdad');
  if (largoFuerza(OR.RL) < 11 || largoVelocidad(OR.RL) < 9) error('una flecha es tan corta que no se dibujaría');
  // La fuerza apunta al Sol y nunca llega a él; ninguna flecha sale del cuadro.
  let menorHolgura = Infinity;
  const segmentos = [];
  for (let t = 0; t < OR.T; t += 0.05) {
    const p = enOrbita(anomalia(t)), f = flechas(p);
    const [x, y, ux, uy, L] = f.fuerza;
    if (!cerca(ux * (OR.SX - p.X) + uy * (OR.SY - p.Y), p.r, 1e-9)) error('la fuerza no apunta al Sol');
    menorHolgura = Math.min(menorHolgura, p.r - OR.RP - L - OR.RS);
    // Las dos salen del borde del planeta; la velocidad, tangente: perpendicular a la normal de la elipse.
    for (const [x0, y0, a, b, l] of [f.fuerza, f.velocidad]) {
      if (!cerca(Math.hypot(x0 - p.X, y0 - p.Y), OR.RP, 1e-9)) error('una flecha no sale del borde del planeta');
      const xt = x0 + a * l, yt = y0 + b * l;
      if (xt < 2 || xt > 478 || yt < 2 || yt > 298) error('una flecha sale del cuadro');
      segmentos.push([x0, y0, xt, yt]);
    }
    const nx = (p.X - OR.CX) / OR.A ** 2, ny = (p.Y - OR.SY) / OR.B ** 2;
    if (Math.abs(nx * f.velocidad[2] + ny * f.velocidad[3]) > 1e-9 * Math.hypot(nx, ny)) error('la velocidad no es tangente a la órbita');
  }
  if (menorHolgura < 4) error('la fuerza llega al Sol');
  // Las dos áreas miden lo mismo: πab/8.
  const areas = OR.VENTANAS.map(([m1, m2]) => areaDe(cuna(m1, m2, 4000)));
  areas.forEach(a => { if (Math.abs(a - OR.AREA) / OR.AREA > 1e-5) error('un área no mide πab/8'); });
  const dibujadas = OR.VENTANAS.map(([m1, m2]) => areaDe(cuna(m1, m2)));
  dibujadas.forEach(a => { if (Math.abs(a - OR.AREA) / OR.AREA > 3e-3) error('un área dibujada no mide πab/8'); });
  if (!cerca(OR.T_AREAS[0][0], 4.5) || !cerca(OR.T_AREAS[0][1], 7.5) || !cerca(OR.T_AREAS[1][0], 16.5) || !cerca(OR.T_AREAS[1][1], 19.5)) error('las áreas no se barren cuando debe');
  if (OR.QUIETO < OR.T_IGUAL + 1) error('el cuadro fijo llega antes de «misma área»');
  // Los letreros no se enciman, no salen del cuadro y no los toca la órbita, una flecha ni un área.
  const lt = letrerosOrbita().map(l => caja(l.x, l.y, l.txt, l.ancla));
  const toca = (seg, c, m = 1.5) => {
    const [x0, y0, x1, y1] = seg, k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5));
    for (let i = 0; i <= k; i++) {
      const x = x0 + (x1 - x0) * i / k, y = y0 + (y1 - y0) * i / k;
      if (x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m) return true;
    }
    return false;
  };
  const orbita = [];
  for (let i = 0; i < 720; i++) {
    const E1 = DOS_PI * i / 720, E2 = DOS_PI * (i + 1) / 720;
    orbita.push([OR.CX + OR.A * Math.cos(E1), OR.SY - OR.B * Math.sin(E1), OR.CX + OR.A * Math.cos(E2), OR.SY - OR.B * Math.sin(E2)]);
  }
  const bordes = OR.VENTANAS.flatMap(([m1, m2]) => { const p = cuna(m1, m2, 200); return p.map((a, i) => [...a, ...p[(i + 1) % p.length]]); });
  for (let i = 0; i < lt.length; i++) {
    if (!dentroDelCuadro(lt[i])) error(`«${lt[i].txt}» sale del cuadro`);
    for (let j = i + 1; j < lt.length; j++) if (seEncima(lt[i], lt[j])) error(`«${lt[i].txt}» se encima con «${lt[j].txt}»`);
    if (orbita.some(s => toca(s, lt[i], OR.RP + 1))) error(`la órbita toca «${lt[i].txt}»`);
    if (segmentos.some(s => toca(s, lt[i], 4))) error(`una flecha toca «${lt[i].txt}»`);
    if (bordes.some(s => toca(s, lt[i]))) error(`un área toca «${lt[i].txt}»`);
    if (Math.hypot(Math.max(lt[i].x0 - OR.SX, 0, OR.SX - lt[i].x1), Math.max(lt[i].y0 - OR.SY, 0, OR.SY - lt[i].y1)) < OR.RS + 2) error(`«${lt[i].txt}» toca el Sol`);
  }
  return { b: r2(OR.B), area: Math.round(OR.AREA), areas: areas.map(Math.round), dibujadas: dibujadas.map(a => r2(a)), peorKepler, peorFoco, peorV, holguraSol: r2(menorHolgura), fuerza: [60, r2(largoFuerza(OR.RL))], velocidad: [48, r2(largoVelocidad(OR.RL))] };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { orbita: escenaOrbita };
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
window.__gravitacion = { OR, PRUEBA, excentrica, anomalia, enOrbita, flechas, cuna, areaDe, largoFuerza, largoVelocidad, rapidez, letrerosOrbita };
