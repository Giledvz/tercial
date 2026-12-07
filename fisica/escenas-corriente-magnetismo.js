/* Escenas de «Corriente eléctrica y magnetismo» (Física, semana 17). Mismo contrato que las demás escenas de
   Tercial: { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con movimiento
   reducido, dibuja su cuadro quieto. Al llegar a su pantalla en la tele (tercial:diapositiva) o con
   «Repetir», vuelve a empezar. Este módulo atiende tres figuras de data-escena-fisica:

   «ohm» · Una fuente de voltaje conectada a una resistencia de 4 Ω y a un amperímetro, y a la derecha la
   gráfica de V contra I. El voltaje sube por pasos, de 0 a 4, 8 y 12 V; en cada subida la perilla avanza
   de décima en décima (1.6 s, arranque y frenado suaves) y la corriente que marca el amperímetro es
   siempre I = V / R: 1, 2 y 3 A en las paradas. Los puntitos del cable son electrones: van del − de la
   fuente al +, por fuera de ella, con una rapidez proporcional a la corriente (10 px/s por ampere), y
   se ocultan dentro de la fuente, la resistencia y el amperímetro. Un aro marca en la gráfica la pareja
   (I, V) de cada instante; en cada parada queda un punto: (0, 0), (1, 4), (2, 8) y (3, 12). Al final se
   traza la recta que pasa por el origen y por los cuatro puntos, y el triángulo de la pendiente entre
   (1, 4) y (2, 8): avanza 1 A, sube 4 V, pendiente = R = 4 V ÷ 1 A = 4 Ω. Escala: 52 px por ampere y
   12.5 px por volt.

   «oersted» · Un cable recto visto desde arriba (el círculo del centro) y ocho brújulas a su alrededor, a
   74 px de su centro, en los ángulos 22.5° + 45° k. Sin corriente, todas apuntan al norte (arriba). La
   corriente sale de la pantalla (⊙): por la regla de la mano derecha, el campo da vuelta al revés de las
   manecillas del reloj, así que la brújula que está en el ángulo θ termina apuntando a θ + 90°, tangente a
   la circunferencia que pasa por ella; cada una gira por el camino corto (θ grados), sobre su propio
   centro. Luego se dibujan tres circunferencias con centro en el cable (r = 40, 74 y 108 px), en el
   sentido del campo. La corriente se invierte (⊗, entra a la pantalla): las circunferencias se van, todas
   las brújulas giran media vuelta (en el sentido de las manecillas, el del campo nuevo) y las
   circunferencias regresan, en el otro sentido. El campo del cable manda sobre el de la Tierra: así pasa
   con una corriente fuerte y las brújulas cerca.

   «iman» · Quieta: un imán de barra (norte a la derecha) con sus líneas de campo, calculadas como las de
   dos polos de signo contrario a 10 px de cada punta, y cinco brújulas alineadas con el campo en su
   centro. Las líneas salen del norte y entran por el sur.

   Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
const OHM = 'Ω';
const suave = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
const sube = (t, desde, dura = 0.5) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);
// Punto decimal y coma de miles, sin ceros de más: 1.25 → «1.25»; 3 → «3».
const num = x => String(Math.round(x * 1000) / 1000);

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
// Un texto de dos renglones (tspan), alineado a la izquierda en x.
function dosRenglones(attrs, parent, alto) {
  const t = make('text', attrs, parent);
  const a = make('tspan', { x: attrs.x, dy: 0 }, t);
  const b = make('tspan', { x: attrs.x, dy: alto }, t);
  return { t, pon(l1, l2) { a.textContent = l1; b.textContent = l2 || ''; } };
}

/* ================================================================
   «ohm» · la física, sin dibujar
   ================================================================ */
const O = {
  R: 4, PASOS: [4, 8, 12],
  // El circuito: el lazo de cable, la fuente (placa larga + en 124, corta − en 136), la resistencia en el
  // tramo de arriba y el amperímetro en el de la derecha.
  XI: 46, XD: 206, YA: 62, YB: 200, MAS: 124, MENOS: 136,
  RES: [96, 156], AMP: { x: 206, y: 131, r: 17 },
  // La gráfica: el origen, px por ampere y px por volt.
  GX: 272, GY: 212, SX: 52, SY: 12.5,
  VEL: 10, SEP: 20, ANCHO: 480, ALTO: 250
};
const gx = i => O.GX + O.SX * i;
const gy = v => O.GY - O.SY * v;
// Los tiempos, en segundos de la escena.
const TO = { SUBE: [1.4, 6.6, 11.8], RAMPA: 1.6, RECTA: 17.0, DRECTA: 1.8, GUIAS: 19.0, TRI: 19.8 };
TO.FIN = TO.TRI + 3.6;
// El voltaje que marca la fuente en el instante t: de décima en décima durante cada subida.
function voltaje(t) {
  let v = 0;
  O.PASOS.forEach((p, k) => {
    const de = k ? O.PASOS[k - 1] : 0, s = TO.SUBE[k];
    if (t >= s + TO.RAMPA) v = p;
    else if (t > s) v = Math.round((de + (p - de) * suave((t - s) / TO.RAMPA)) * 10) / 10;
  });
  return v;
}
const corriente = v => v / O.R;
// El lazo por donde van los electrones, del − de la fuente al +, por fuera, y de regreso por dentro de ella.
const LAZO = [[O.XI, O.MENOS], [O.XI, O.YB], [O.XD, O.YB], [O.XD, O.YA], [O.XI, O.YA], [O.XI, O.MAS], [O.XI, O.MENOS]];
const TRAMOS = LAZO.slice(1).map((p, k) => ({ a: LAZO[k], b: p, L: Math.hypot(p[0] - LAZO[k][0], p[1] - LAZO[k][1]) }));
const LARGO_LAZO = TRAMOS.reduce((s, x) => s + x.L, 0);
function enLazo(s) {
  s = ((s % LARGO_LAZO) + LARGO_LAZO) % LARGO_LAZO;
  for (const x of TRAMOS) {
    if (s <= x.L) { const u = s / x.L; return [x.a[0] + (x.b[0] - x.a[0]) * u, x.a[1] + (x.b[1] - x.a[1]) * u]; }
    s -= x.L;
  }
  return LAZO[0];
}
// ¿Está dentro de una pieza? Ahí el electrón no se ve (pasa por dentro de la fuente, la resistencia o el
// amperímetro). Con 3 px de holgura, lo que mide el puntito.
const HOLGURA = 3;
function oculto([x, y]) {
  if (Math.abs(x - O.XI) < 1e-6 && y > O.MAS - HOLGURA - 2 && y < O.MENOS + HOLGURA + 2) return true;
  if (Math.abs(y - O.YA) < 1e-6 && x > O.RES[0] - HOLGURA && x < O.RES[1] + HOLGURA) return true;
  return Math.hypot(x - O.AMP.x, y - O.AMP.y) < O.AMP.r + HOLGURA;
}
// Lo que ha avanzado cada electrón hasta el instante t: la integral de VEL × I, de centésima en centésima.
const PASO_T = 0.01;
const AVANCE = (() => {
  const a = [0];
  for (let k = 1; k * PASO_T <= TO.FIN + 5; k++) a.push(a[k - 1] + O.VEL * corriente(voltaje((k - 0.5) * PASO_T)) * PASO_T);
  return a;
})();
function avance(t) {
  const k = clamp(t / PASO_T, 0, AVANCE.length - 1), k0 = Math.floor(k);
  return AVANCE[k0] + (AVANCE[Math.min(k0 + 1, AVANCE.length - 1)] - AVANCE[k0]) * (k - k0);
}
const N_ELECTRONES = Math.floor(LARGO_LAZO / O.SEP);

// Todo lo que se dibuja en el instante t.
function estadoOhm(t) {
  const v = voltaje(t), i = corriente(v);
  // Los puntos: el origen al empezar y el de cada parada, cuando la perilla ya se detuvo.
  const puntos = [{ i: 0, v: 0, op: sube(t, 0.4) }].concat(O.PASOS.map((p, k) => ({ i: p / O.R, v: p, op: sube(t, TO.SUBE[k] + TO.RAMPA + 0.3) })));
  const guias = Math.min(1, baja(t, TO.GUIAS, 0.6));
  const recta = suave((t - TO.RECTA) / TO.DRECTA);
  const tri = { h: suave((t - TO.TRI) / 0.7), v: suave((t - TO.TRI - 0.9) / 0.7), rh: sube(t, TO.TRI + 0.7), rv: sube(t, TO.TRI + 1.6), rp: sube(t, TO.TRI + 2.4) };
  const s0 = avance(t);
  const electrones = [];
  for (let k = 0; k < N_ELECTRONES; k++) {
    const p = enLazo(k * (LARGO_LAZO / N_ELECTRONES) + s0);
    electrones.push({ x: p[0], y: p[1], op: oculto(p) ? 0 : 1 });
  }
  return { t, v, i, marca: { x: gx(i), y: gy(v) }, puntos, guias, recta, tri, electrones };
}

/* ================================================================
   «oersted» · la física, sin dibujar
   ================================================================ */
const B = { CX: 240, CY: 125, RB: 74, RC: 13, AGUJA: 11, CIRC: [40, 74, 108], ALAMBRE: 9, ANCHO: 480, ALTO: 250 };
B.ANG = Array.from({ length: 8 }, (_, k) => 22.5 + 45 * k);
// Las agujas empiezan a girar en cuanto pasa la corriente (y en cuanto se invierte): nunca hay corriente
// con las agujas quietas fuera de su lugar. El arranque suave es la inercia de la aguja.
const TB = { ON: 2.6, GIRO1: 2.6, D1: 3.2, CIRC1: 6.4, DC: 2.2, FUERA: 12.8, INV: 13.6, GIRO2: 13.9, D2: 3.6, CIRC2: 18.1 };
TB.FIN = TB.CIRC2 + TB.DC + 1.6;
// θ, de −180 a 180: lo que gira cada brújula (al revés de las manecillas si es positivo) para quedar
// tangente con la corriente saliendo.
const envuelve = a => { let x = ((a + 180) % 360 + 360) % 360 - 180; if (x === -180) x = 180; return x; };
const GIRO = B.ANG.map(envuelve);
// El giro de cada aguja en el instante t, en grados al revés de las manecillas, desde el norte.
function giro(k, t) {
  const g1 = GIRO[k] * suave((t - TB.GIRO1) / TB.D1);
  const g2 = -180 * suave((t - TB.GIRO2) / TB.D2);           // media vuelta, con las manecillas
  return g1 + g2;
}
function estadoOersted(t) {
  const sale = t < TB.INV;
  const conCorriente = t >= TB.ON;
  // La marca del cable: el punto (sale) o la cruz (entra).
  const punto = sale ? sube(t, TB.ON, 0.5) : baja(t, TB.INV, 0.3);
  const cruz = sube(t, TB.INV + 0.3, 0.5);
  // Las circunferencias: se trazan, se van antes de invertir y regresan.
  let circ = 0, opCirc = 0, sentido = 1;
  if (t >= TB.CIRC2) { circ = suave((t - TB.CIRC2) / TB.DC); opCirc = 1; sentido = -1; }
  else if (t >= TB.CIRC1) { circ = suave((t - TB.CIRC1) / TB.DC); opCirc = baja(t, TB.FUERA, 0.6); }
  // Los letreros: arriba, la corriente; abajo, lo que hacen las brújulas.
  let arriba, opArriba, abajo, opAbajo;
  if (t < TB.INV) {
    arriba = conCorriente ? ['La corriente sale', 'de la pantalla'] : ['Sin corriente', ''];
    opArriba = conCorriente ? Math.min(sube(t, TB.ON + 0.2), baja(t, TB.INV - 0.4, 0.4)) : Math.min(sube(t, 0.2), baja(t, TB.ON - 0.4, 0.4));
  } else { arriba = ['La corriente entra', 'a la pantalla']; opArriba = sube(t, TB.INV + 0.3); }
  if (t < TB.GIRO1) { abajo = ['Todas apuntan', 'al norte']; opAbajo = Math.min(sube(t, 0.4), baja(t, TB.GIRO1 - 0.4, 0.4)); }
  else if (t < TB.GIRO2) { abajo = ['Cada una, tangente', 'a su circunferencia']; opAbajo = Math.min(sube(t, TB.CIRC1 + TB.DC), baja(t, TB.FUERA, 0.6)); }
  else { abajo = ['Todas giraron', 'media vuelta']; opAbajo = sube(t, TB.GIRO2 + TB.D2 + 0.2); }
  return { t, punto, cruz, circ, opCirc, sentido, arriba, opArriba, abajo, opAbajo, giros: B.ANG.map((_, k) => giro(k, t)) };
}

/* ================================================================
   «iman» · las líneas de campo, calculadas
   ================================================================ */
const I = { CX: 240, CY: 105, MEDIO: 60, ALTO: 32, POLO: 50, ANCHO: 480, ALTO_V: 210 };
const POLOS = [{ x: I.CX + I.POLO, y: I.CY, q: 1 }, { x: I.CX - I.POLO, y: I.CY, q: -1 }];   // norte a la derecha
function campo(x, y) {
  let bx = 0, by = 0;
  for (const p of POLOS) { const dx = x - p.x, dy = y - p.y, d3 = Math.pow(dx * dx + dy * dy, 1.5); bx += p.q * dx / d3; by += p.q * dy / d3; }
  return [bx, by];
}
const dentroImán = (x, y) => Math.abs(x - I.CX) <= I.MEDIO && Math.abs(y - I.CY) <= I.ALTO / 2;
const fueraCuadro = (x, y) => x < -40 || x > I.ANCHO + 40 || y < -40 || y > I.ALTO_V + 40;
// Una línea: desde un polo, a lo largo del campo (sig = 1) o en contra (sig = −1), con pasos de 1 px (RK4).
function traza(x, y, sig) {
  const pts = [[x, y]];
  const dir = (x, y) => { const [bx, by] = campo(x, y), m = Math.hypot(bx, by); return [sig * bx / m, sig * by / m]; };
  for (let k = 0; k < 2400; k++) {
    const h = 1;
    const k1 = dir(x, y), k2 = dir(x + h / 2 * k1[0], y + h / 2 * k1[1]), k3 = dir(x + h / 2 * k2[0], y + h / 2 * k2[1]), k4 = dir(x + h * k3[0], y + h * k3[1]);
    x += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    pts.push([x, y]);
    const otro = POLOS[sig > 0 ? 1 : 0];
    if (Math.hypot(x - otro.x, y - otro.y) < 3) return { pts, llega: true };
    if (fueraCuadro(x, y)) return { pts, llega: false };
  }
  return { pts, llega: false };
}
// Desde el norte, a los ángulos α (desde la derecha, hacia arriba y hacia abajo); las que no regresan
// dentro del cuadro se completan con su pareja que entra al sur desde afuera.
const ALFAS = [0, 30, 55, 80, 105, 130];
const LINEAS = (() => {
  const out = [];
  for (const a of ALFAS) for (const s of a === 0 ? [1] : [1, -1]) {
    const r = a * Math.PI / 180, n = POLOS[0];
    const l = traza(n.x + 3 * Math.cos(r), n.y - s * 3 * Math.sin(r), 1);
    out.push({ pts: l.pts, desde: 'N', llega: l.llega });
    if (!l.llega) {
      const sp = POLOS[1], m = traza(sp.x - 3 * Math.cos(r), sp.y - s * 3 * Math.sin(r), -1);
      out.push({ pts: m.pts.slice().reverse(), desde: 'S', llega: true });
    }
  }
  return out;
})();
// La flecha de cada línea: en su punto más lejos del imán, si regresa; si no, a 34 px de la punta del imán.
function flechaDe(l) {
  const fuera = l.pts.map((p, k) => ({ p, k })).filter(o => !dentroImán(o.p[0], o.p[1]) && o.p[0] > 6 && o.p[0] < I.ANCHO - 6 && o.p[1] > 6 && o.p[1] < I.ALTO_V - 6);
  if (!fuera.length) return null;
  let o;
  if (l.llega && l.desde === 'N' && l.pts.length > 40) o = fuera.reduce((a, b) => (Math.abs(b.p[1] - I.CY) > Math.abs(a.p[1] - I.CY) ? b : a));
  else if (l.desde === 'N') o = fuera[Math.min(fuera.length - 1, 34)];
  else o = fuera[Math.max(0, fuera.length - 35)];
  const a = l.pts[Math.max(0, o.k - 1)], b = l.pts[Math.min(l.pts.length - 1, o.k + 1)];
  const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy);
  return { x: o.p[0], y: o.p[1], ux: dx / m, uy: dy / m };
}
const BRUJULAS_IMAN = [[240, 24], [240, 186], [416, 105], [64, 105], [392, 40]];
// La aguja apunta a lo largo del campo: ángulo con las manecillas, desde arriba.
const anguloAguja = (x, y) => { const [bx, by] = campo(x, y); return Math.atan2(bx, -by) * 180 / Math.PI; };

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('corriente-magnetismo: ' + m); };
  // «ohm»: cada parada cumple V = IR; la corriente nunca pasa de lo que dice la ley; ningún electrón a la
  // vista dentro de una pieza; los puntos y el aro, sobre la recta que pasa por el origen con pendiente R.
  O.PASOS.forEach((p, k) => {
    const e = estadoOhm(TO.SUBE[k] + TO.RAMPA + 0.5);
    if (e.v !== p || Math.abs(e.i * O.R - e.v) > 1e-12) error('la parada de ' + p + ' V');
  });
  let maxFuera = 0, maxSalto = 0, prevV = 0;
  for (let t = 0; t <= TO.FIN + 1; t += 0.01) {
    const e = estadoOhm(t);
    if (Math.abs(e.i * O.R - e.v) > 1e-9) error('V ≠ IR en ' + t);
    // El aro, sobre la recta V = R I: en pixeles, gy(R i) = y.
    maxFuera = Math.max(maxFuera, Math.abs(gy(O.R * (e.marca.x - O.GX) / O.SX) - e.marca.y));
    maxSalto = Math.max(maxSalto, Math.abs(e.v - prevV)); prevV = e.v;
    for (const q of e.electrones) if (q.op > 0 && oculto([q.x, q.y])) error('un electrón a la vista dentro de una pieza');
  }
  if (maxFuera > 1e-6) error('el aro se sale de la recta');
  if (maxSalto > 0.4) error('el voltaje salta ' + maxSalto + ' V en una centésima');
  // «oersted»: al terminar el primer giro, cada aguja es tangente y va al revés de las manecillas; al
  // terminar el segundo, tangente y con las manecillas; ningún giro de más de 180°.
  const tangente = (k, t, sentido) => {
    const th = B.ANG[k] * Math.PI / 180, phi = (90 + giro(k, t)) * Math.PI / 180;
    const radial = Math.cos(phi) * Math.cos(th) + Math.sin(phi) * Math.sin(th);
    const ccw = Math.cos(phi) * -Math.sin(th) + Math.sin(phi) * Math.cos(th);
    return Math.abs(radial) < 1e-9 && Math.abs(ccw - sentido) < 1e-9;
  };
  B.ANG.forEach((_, k) => {
    if (Math.abs(giro(k, 0)) > 1e-12) error('una brújula no empieza al norte');
    if (!tangente(k, TB.GIRO2 - 0.01, 1)) error('la brújula ' + k + ' no queda tangente al revés de las manecillas');
    if (!tangente(k, TB.FIN, -1)) error('la brújula ' + k + ' no queda tangente con las manecillas');
    if (Math.abs(GIRO[k]) >= 180) error('un giro de media vuelta o más');
  });
  // Las brújulas no se tocan entre sí ni con las circunferencias que no son la suya.
  const entre = 2 * B.RB * Math.sin(Math.PI / 8);
  if (entre <= 2 * B.RC + 4) error('las brújulas se tocan');
  if (B.CIRC.some(r => r !== B.RB && Math.abs(r - B.RB) <= B.RC + 2)) error('una circunferencia pasa por encima de una brújula');
  if (B.CY - Math.max(...B.CIRC) < 4 || B.CY + Math.max(...B.CIRC) > B.ALTO - 4) error('una circunferencia sale del cuadro');
  // «iman»: las líneas salen del norte y, si regresan, llegan al sur; cada brújula, alineada con el campo.
  for (const l of LINEAS) {
    const [x0, y0] = l.pts[0], [x1, y1] = l.pts[l.pts.length - 1];
    if (l.desde === 'N' && Math.hypot(x0 - POLOS[0].x, y0 - POLOS[0].y) > 3.01) error('una línea no sale del norte');
    if (l.llega && Math.hypot(x1 - POLOS[1].x, y1 - POLOS[1].y) > 3.01) error('una línea no llega al sur');
  }
  return {
    paradas: O.PASOS.map(p => `${p} V → ${p / O.R} A`), pendiente: `${O.PASOS[1] - O.PASOS[0]} V ÷ ${(O.PASOS[1] - O.PASOS[0]) / O.R} A = ${O.R} Ω`,
    giros: GIRO, lineas: LINEAS.length, fin: [r2(TO.FIN), r2(TB.FIN)]
  };
})();

/* ================================================================
   El dibujo
   ================================================================ */
function escenaOhm(svg) {
  const { XI, XD, YA, YB, MAS, MENOS, RES, AMP, GX, GY } = O;
  // El cable, en tramos: de la fuente a la resistencia, de ella al amperímetro y de regreso.
  const cable = `M${XI},${MAS}V${YA}H${RES[0]}M${RES[1]},${YA}H${XD}V${AMP.y - AMP.r}M${XD},${AMP.y + AMP.r}V${YB}H${XI}V${MENOS}`;
  make('path', { class: 'cm-cable', d: cable }, svg);
  // La fuente: la placa larga es el +; la corta y gruesa, el −.
  make('path', { class: 'cm-placa', d: `M${XI - 14},${MAS}H${XI + 14}` }, svg);
  make('path', { class: 'cm-placa cm-placa--corta', d: `M${XI - 7},${MENOS}H${XI + 7}` }, svg);
  texto({ class: 'cm-rotulo', x: XI - 22, y: MAS + 4, 'text-anchor': 'middle' }, svg, '+');
  texto({ class: 'cm-rotulo', x: XI - 22, y: MENOS + 6, 'text-anchor': 'middle' }, svg, '−');
  // Los nombres van bajo las esquinas, alineados hacia dentro: el del amperímetro no se junta con el 0 de la gráfica.
  texto({ class: 'cm-rotulo', x: XI - 12, y: YB + 20 }, svg, 'fuente');
  // La resistencia, en zigzag.
  let zz = `M${RES[0]},${YA}`;
  for (let k = 0; k < 6; k++) zz += `L${RES[0] + 5 + 10 * k},${YA + (k % 2 ? 8 : -8)}`;
  zz += `L${RES[1]},${YA}`;
  make('path', { class: 'cm-zigzag', d: zz }, svg);
  texto({ class: 'cm-lectura', x: (RES[0] + RES[1]) / 2, y: YA - 16, 'text-anchor': 'middle' }, svg, `R = 4${NB}${OHM}`);
  // El amperímetro.
  make('circle', { class: 'cm-amperimetro', cx: AMP.x, cy: AMP.y, r: AMP.r }, svg);
  texto({ class: 'cm-letra', x: AMP.x, y: AMP.y + 5, 'text-anchor': 'middle' }, svg, 'A');
  texto({ class: 'cm-rotulo', x: AMP.x + 12, y: YB + 20, 'text-anchor': 'end' }, svg, 'amperímetro');
  // Las lecturas: lo que marca la fuente y lo que marca el amperímetro.
  const lecV = texto({ class: 'cm-lectura', x: XI + 18, y: 120 }, svg, '');
  const lecI = texto({ class: 'cm-lectura', x: AMP.x - AMP.r - 5, y: 150, 'text-anchor': 'end' }, svg, '');
  // Los electrones.
  const gE = make('g', {}, svg);
  const puntitos = Array.from({ length: N_ELECTRONES }, () => make('circle', { class: 'cm-electron', r: 2.2, cx: 0, cy: 0 }, gE));

  // La gráfica: ejes, marcas y sus números.
  make('path', { class: 'cm-eje', d: `M${GX},${GY}H${gx(3.6)}M${GX},${GY}V${gy(14.4)}` }, svg);
  [1, 2, 3].forEach(i => {
    make('path', { class: 'cm-eje', d: `M${gx(i)},${GY}v4` }, svg);
    texto({ class: 'cm-rotulo', x: gx(i), y: GY + 18, 'text-anchor': 'middle' }, svg, String(i));
  });
  [4, 8, 12].forEach(v => {
    make('path', { class: 'cm-eje', d: `M${GX},${gy(v)}h-4` }, svg);
    texto({ class: 'cm-rotulo', x: GX - 8, y: gy(v) + 4, 'text-anchor': 'end' }, svg, String(v));
  });
  texto({ class: 'cm-rotulo', x: GX - 8, y: GY + 18, 'text-anchor': 'end' }, svg, '0');
  // El nombre del eje, más allá del 3 y de la punta del eje: así no se junta con el 3.
  texto({ class: 'cm-rotulo', x: gx(3.6) + 16, y: GY + 18, 'text-anchor': 'end' }, svg, 'I (A)');
  texto({ class: 'cm-rotulo', x: GX - 8, y: gy(14.4) + 4, 'text-anchor': 'end' }, svg, 'V (V)');
  // Las guías de cada punto, la recta, el triángulo, los puntos y el aro.
  const guias = O.PASOS.map(p => make('path', { class: 'cm-guia', d: `M${GX},${gy(p)}H${gx(p / O.R)}V${GY}`, opacity: 0 }, svg));
  const recta = make('path', { class: 'cm-recta', d: 'M0,0' }, svg);
  const triH = make('path', { class: 'cm-triangulo', d: 'M0,0' }, svg);
  const triV = make('path', { class: 'cm-triangulo', d: 'M0,0' }, svg);
  const rotH = texto({ class: 'cm-lectura', x: (gx(1) + gx(2)) / 2, y: gy(4) + 19, 'text-anchor': 'middle', opacity: 0 }, svg, `1${NB}A`);
  const rotV = texto({ class: 'cm-lectura', x: gx(2) + 7, y: (gy(4) + gy(8)) / 2 + 4, opacity: 0 }, svg, `4${NB}V`);
  const rotP = dosRenglones({ class: 'cm-lectura', x: GX + 12, y: gy(13.2), opacity: 0 }, svg, 17);
  rotP.pon('pendiente = R', `4${NB}V ÷ 1${NB}A = 4${NB}${OHM}`);
  const puntos = [0, ...O.PASOS].map(p => make('circle', { class: 'cm-punto', cx: gx(p / O.R), cy: gy(p), r: 4.2, opacity: 0 }, svg));
  const marca = make('circle', { class: 'cm-marca', r: 5.5, cx: GX, cy: GY }, svg);

  function draw(t) {
    const e = estadoOhm(t);
    lecV.textContent = `V = ${num(e.v)}${NB}V`;
    lecI.textContent = `I = ${num(e.i)}${NB}A`;
    e.electrones.forEach((q, k) => set(puntitos[k], { cx: q.x, cy: q.y, opacity: q.op }));
    e.puntos.forEach((p, k) => set(puntos[k], { opacity: p.op }));
    guias.forEach((g, k) => set(g, { opacity: r2(0.9 * Math.min(e.puntos[k + 1].op, e.guias)) }));
    set(marca, { cx: e.marca.x, cy: e.marca.y, opacity: e.recta > 0 ? r2(1 - e.recta) : 1 });
    const iFin = 3.4 * e.recta;
    set(recta, { d: e.recta > 0.005 ? `M${GX},${GY}L${r2(gx(iFin))},${r2(gy(O.R * iFin))}` : 'M0,0' });
    set(triH, { d: e.tri.h > 0.005 ? `M${gx(1)},${gy(4)}H${r2(gx(1 + e.tri.h))}` : 'M0,0' });
    set(triV, { d: e.tri.v > 0.005 ? `M${gx(2)},${gy(4)}V${r2(gy(4 + 4 * e.tri.v))}` : 'M0,0' });
    set(rotH, { opacity: r2(e.tri.rh) });
    set(rotV, { opacity: r2(e.tri.rv) });
    set(rotP.t, { opacity: r2(e.tri.rp) });
  }
  return reloj(svg, draw, TO.FIN, TO.FIN);
}

function brujula(parent, x, y, r, largo) {
  const g = make('g', { transform: `translate(${x},${y})` }, parent);
  make('circle', { class: 'cm-brujula', cx: 0, cy: 0, r }, g);
  const aguja = make('g', {}, g);
  const w = largo * 0.3;
  make('path', { class: 'cm-aguja-n', d: `M0,${-largo}L${w},0L${-w},0Z` }, aguja);
  make('path', { class: 'cm-aguja-s', d: `M0,${largo}L${w},0L${-w},0Z` }, aguja);
  make('circle', { class: 'cm-pivote', cx: 0, cy: 0, r: 1.6 }, g);
  return { g, aguja, gira(a) { set(aguja, { transform: `rotate(${r2(a)})` }); } };
}

function escenaOersted(svg) {
  const { CX, CY, RB, RC, AGUJA } = B;
  // Las circunferencias del campo, con centro en el cable: se trazan desde arriba, en el sentido del campo.
  const circs = B.CIRC.map(r => {
    const L = 2 * Math.PI * r;
    const ccw = make('path', { class: 'cm-campo', d: `M${CX},${CY - r}A${r},${r} 0 1 0 ${CX},${CY + r}A${r},${r} 0 1 0 ${CX},${CY - r}`, 'stroke-dasharray': `${r2(L)} ${r2(L)}`, 'stroke-dashoffset': r2(L), opacity: 0 }, svg);
    const cw = make('path', { class: 'cm-campo', d: `M${CX},${CY - r}A${r},${r} 0 1 1 ${CX},${CY + r}A${r},${r} 0 1 1 ${CX},${CY - r}`, 'stroke-dasharray': `${r2(L)} ${r2(L)}`, 'stroke-dashoffset': r2(L), opacity: 0 }, svg);
    return { L, ccw, cw };
  });
  // El cable, visto desde arriba, y la marca del sentido de la corriente.
  make('circle', { class: 'cm-alambre', cx: CX, cy: CY, r: B.ALAMBRE }, svg);
  const punto = make('circle', { class: 'cm-sentido', cx: CX, cy: CY, r: 2.6, opacity: 0 }, svg);
  const cruz = make('path', { class: 'cm-sentido-cruz', d: `M${CX - 4.5},${CY - 4.5}L${CX + 4.5},${CY + 4.5}M${CX + 4.5},${CY - 4.5}L${CX - 4.5},${CY + 4.5}`, opacity: 0 }, svg);
  texto({ class: 'cm-rotulo', x: CX, y: CY + 26, 'text-anchor': 'middle' }, svg, 'cable');
  // Las brújulas.
  const bs = B.ANG.map(a => {
    const th = a * Math.PI / 180;
    return brujula(svg, CX + RB * Math.cos(th), CY - RB * Math.sin(th), RC, AGUJA);
  });
  // El norte, arriba a la derecha.
  make('path', { class: 'cm-norte', d: 'M452,64V30' }, svg);
  make('path', { class: 'cm-norte__punta', d: 'M452,24L447,33L457,33Z' }, svg);
  texto({ class: 'cm-rotulo', x: 452, y: 82, 'text-anchor': 'middle' }, svg, 'norte');
  // Los letreros.
  const arriba = dosRenglones({ class: 'cm-lectura', x: 16, y: 28 }, svg, 18);
  const abajo = dosRenglones({ class: 'cm-lectura', x: 16, y: 222 }, svg, 18);

  function draw(t) {
    const e = estadoOersted(t);
    set(punto, { opacity: r2(e.punto) });
    set(cruz, { opacity: r2(e.cruz) });
    circs.forEach(c => {
      const vivo = e.sentido > 0 ? c.ccw : c.cw, otro = e.sentido > 0 ? c.cw : c.ccw;
      set(vivo, { 'stroke-dashoffset': r2(c.L * (1 - e.circ)), opacity: e.circ > 0.002 ? r2(e.opCirc) : 0 });
      set(otro, { opacity: 0 });
    });
    // El giro, en grados al revés de las manecillas; el rotate de SVG va con las manecillas.
    bs.forEach((b, k) => b.gira(-e.giros[k]));
    arriba.pon(...e.arriba); set(arriba.t, { opacity: r2(e.opArriba) });
    abajo.pon(...e.abajo); set(abajo.t, { opacity: r2(e.opAbajo) });
  }
  // El cuadro quieto: la corriente sale y las brújulas ya están en sus circunferencias.
  return reloj(svg, draw, TB.FIN, TB.CIRC1 + TB.DC + 1.5);
}

function escenaIman(svg) {
  const { CX, CY, MEDIO, ALTO } = I;
  const gL = make('g', {}, svg);
  for (const l of LINEAS) {
    make('path', { class: 'cm-linea', d: 'M' + l.pts.map(p => `${r2(p[0])},${r2(p[1])}`).join('L') }, gL);
    const f = flechaDe(l);
    if (f) {
      const p = 7, w = 3.6, bx = f.x - f.ux * p / 2, by = f.y - f.uy * p / 2, tx = f.x + f.ux * p / 2, ty = f.y + f.uy * p / 2;
      make('path', { class: 'cm-linea__punta', d: `M${r2(tx)},${r2(ty)}L${r2(bx - f.uy * w)},${r2(by + f.ux * w)}L${r2(bx + f.uy * w)},${r2(by - f.ux * w)}Z` }, gL);
    }
  }
  // El imán: el sur a la izquierda, el norte a la derecha.
  make('rect', { class: 'cm-iman-s', x: CX - MEDIO, y: CY - ALTO / 2, width: MEDIO, height: ALTO, rx: 3 }, svg);
  make('rect', { class: 'cm-iman-n', x: CX, y: CY - ALTO / 2, width: MEDIO, height: ALTO, rx: 3 }, svg);
  texto({ class: 'cm-iman-letra', x: CX - MEDIO / 2, y: CY + 6, 'text-anchor': 'middle' }, svg, 'S');
  texto({ class: 'cm-iman-letra', x: CX + MEDIO / 2, y: CY + 6, 'text-anchor': 'middle' }, svg, 'N');
  for (const [x, y] of BRUJULAS_IMAN) brujula(svg, x, y, 11, 9).gira(anguloAguja(x, y));
  return { update() {}, still() {} };
}

// El reloj de cada escena: empieza en 0 (o en su cuadro quieto) al cargar, con «Repetir» y al llegar a
// su pantalla en la tele; después del último paso se queda en su cuadro final.
function reloj(svg, draw, fin, quieta) {
  const raiz = svg.closest('.cm-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza() { t = reducedMotion.matches ? quieta : 0; draw(t); }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    update(dt) { if (t <= fin + 0.1) { t += dt; draw(t); } },
    still() { t = quieta; draw(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { ohm: escenaOhm, oersted: escenaOersted, iman: escenaIman };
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
window.__corrienteEscena = { O, TO, B, TB, I, POLOS, LINEAS, BRUJULAS_IMAN, PRUEBA, estadoOhm, estadoOersted, campo, anguloAguja, gx, gy, oculto, voltaje };
