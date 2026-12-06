/* Escenas de «Trabajo mecánico» (Física, semana 12). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro final. Al llegar a su pantalla en la tele
   (tercial:diapositiva) o con «Repetir», vuelve a empezar. Este módulo atiende cuatro escenas:
   data-escena-fisica="empujar", "jalar", "mochila" y "estante".

   ---------------- Medidas ----------------
   Todo se mide en metros y se dibuja a 80 px por metro. Las flechas miden 0.012 m por newton: 50 N son
   0.6 m (48 px), en las cuatro escenas; si una fuerza es casi 0, su flecha no se dibuja.

   ---------------- La persona ----------------
   Un pictograma de 1.75 m, de lado: cabeza, torso, dos piernas (muslo y pierna de 0.44 m) y dos brazos
   (0.30 y 0.33 m), cada uno de dos tramos que se doblan en la rodilla o el codo (cinemática inversa: la
   rodilla hacia adelante, el codo hacia abajo). Lo de atrás (el brazo y la pierna lejanos) va más claro.
   Camina sin patinar: cada pie se apoya en el piso, en p_k = −L/2 + kL, y no se mueve mientras pisa; el
   otro va por el aire, de p_k a p_(k+2), sin ir nunca hacia atrás. La cadera sube y baja sobre el pie
   que pisa, con la pierna casi estirada (péndulo invertido). Todo depende de lo que avanzó la cadera,
   no del tiempo: aunque arranque y frene suave, los pies no patinan. Lo que empuja, jala o carga se
   mueve con la cadera, así que la persona y la carga avanzan juntas; las manos van a donde la tocan.

   ---------------- Empujar ----------------
   Empuja un mueble de 1.2 m de alto con 50 N, horizontal, a la altura de las manos (1 m). Avanza 3 m en
   6 pasos de 0.5 m. Arriba: T = 50 × d.

   ---------------- Jalar ----------------
   Jala una caja con una cuerda atada a su esquina de adelante, inclinada un ángulo θ con cos θ = 4/5 y
   sen θ = 3/5 (la terna 3-4-5): la cuerda sube 0.5 m en 0.667 m. La fuerza, 50 N, va a lo largo de la
   cuerda; sus componentes, punteadas, miden 50 × 4/5 = 40 N (horizontal) y 50 × 3/5 = 30 N (vertical).
   Arriba: T = 40 × d. La caja no se levanta: 30 N es mucho menos que su peso.

   ---------------- Mochila ----------------
   Camina 3 m con una mochila de 5 kg en la espalda. La sostiene con una fuerza hacia arriba igual a su
   peso, 50 N; la mochila avanza en horizontal. Arriba: T = 0.

   ---------------- Estante ----------------
   Sube una caja de 5 kg (50 N) de 0.75 m a 1.55 m (h = 0.8 m), frente a un estante cuya tabla queda a
   la altura final; luego la empuja sobre la tabla sin subirla y la suelta. Mientras sube, T = 50 × h;
   sobre la tabla, ya no cambia. La caja nunca toca la tabla por abajo ni atraviesa la pared.

   Las cuatro escenas se comprueban al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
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
// Un número con a lo más un decimal, sin «.0»: 1.5, 3, 0.8.
const uno = x => { const r = Math.round(x * 10) / 10; return String(r === 0 ? 0 : r); };

/* ================================================================
   Medidas (m) y dibujo (px)
   ================================================================ */
const S = 80;                 // px por metro
const K_F = 0.012;            // m de flecha por newton
const PUNTA = 7, MEDIA_PUNTA = 4, FLECHA_MIN = 9;
const CU = {
  TOBILLO: 0.07, MUSLO: 0.44, PIERNA: 0.44, ESTIRA: 0.97, TORSO: 0.52, CUELLO: 0.06, CABEZA: 0.11,
  BRAZO: 0.30, ANTEBRAZO: 0.33, TALON: 0.05, PUNTA: 0.14, LEVANTA: 0.07,
  G_TORSO: 0.22, G_PIERNA: 0.10, G_BRAZO: 0.075, G_PIE: 0.06
};
const R_PASO = CU.ESTIRA * (CU.MUSLO + CU.PIERNA);
const ALCANCE = CU.BRAZO + CU.ANTEBRAZO;

// La cinemática inversa de dos tramos: de a a b, con el codo (o la rodilla) del lado «lado».
// lado = +1: a la izquierda de a→b (para la pierna, adelante); −1: a la derecha (para el brazo, abajo).
function dosTramos(a, b, l1, l2, lado) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d0 = Math.hypot(dx, dy) || 1e-9;
  const alcanza = d0 <= l1 + l2 + 1e-9;
  const d = Math.min(d0, l1 + l2 - 1e-9), ux = dx / d0, uy = dy / d0;
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return {
    medio: [a[0] + ux * x - uy * h * lado, a[1] + uy * x + ux * h * lado],
    fin: [a[0] + ux * d, a[1] + uy * d],
    alcanza
  };
}

// Caminar: s es lo que avanzó la cadera desde la postura de inicio (los dos pies en el piso).
function marcha(s, L, n) {
  const j = Math.min(Math.floor(s / L), n - 1), u = clamp(s / L - j, 0, 1);
  const p = k => -L / 2 + k * L;
  const apoyo = p(j + 1);
  const vuelo = p(j) + L * (1 - Math.cos(Math.PI * u));
  const pies = [];
  pies[(j + 1) % 2] = [apoyo, CU.TOBILLO];
  pies[j % 2] = [vuelo, CU.TOBILLO + CU.LEVANTA * Math.sin(Math.PI * u)];
  const dx = s - apoyo;
  return { cadera: [s, CU.TOBILLO + Math.sqrt(R_PASO * R_PASO - dx * dx)], pies, fase: Math.PI * s / L };
}
// Lo que avanzó en el tiempo tau de [0, T]: arranca y frena suave (en TR) y en medio va parejo.
function recorrido(tau, D, T, TR) {
  const V = D / (T - TR);
  const rampa = r => V * (r / 2 - TR / (2 * Math.PI) * Math.sin(Math.PI * r / TR));
  if (tau <= 0) return 0;
  if (tau >= T) return D;
  if (tau < TR) return rampa(tau);
  if (tau <= T - TR) return V * (TR / 2 + tau - TR);
  return D - rampa(T - tau);
}
function hombroDe(cadera, inclina) {
  return [cadera[0] + CU.TORSO * Math.sin(inclina), cadera[1] + CU.TORSO * Math.cos(inclina)];
}
// Un brazo que se balancea al caminar: ángulo del brazo desde la vertical (+ hacia adelante).
function manoLibre(hombro, a) {
  const b = a + 0.3;
  return [hombro[0] + CU.BRAZO * Math.sin(a) + CU.ANTEBRAZO * Math.sin(b), hombro[1] - CU.BRAZO * Math.cos(a) - CU.ANTEBRAZO * Math.cos(b)];
}
// La postura completa: cadera, inclinación, pies [lejos, cerca] y manos [lejos, cerca] (m).
function postura(cadera, inclina, pies, manos) {
  const hombro = hombroDe(cadera, inclina);
  const piernas = pies.map(p => dosTramos(cadera, p, CU.MUSLO, CU.PIERNA, 1));
  const brazos = manos.map(m => dosTramos(hombro, m, CU.BRAZO, CU.ANTEBRAZO, -1));
  const ic = inclina * 0.5;
  const cabeza = [hombro[0] + (CU.CUELLO + CU.CABEZA) * Math.sin(ic), hombro[1] + (CU.CUELLO + CU.CABEZA) * Math.cos(ic)];
  return { cadera, inclina, hombro, cabeza, pies, piernas, brazos };
}

/* ================================================================
   Las cuatro escenas: lo que pasa en cada instante (en m), sin dibujar
   ================================================================ */
const MARCHA = { PAUSA: 1.2, T: 7, TR: 1.4, FIN: 1.4 };
const FIN_MARCHA = MARCHA.PAUSA + MARCHA.T + MARCHA.FIN;
const sDe = (reloj, D) => recorrido(reloj - MARCHA.PAUSA, D, MARCHA.T, MARCHA.TR);

// Empujar: el mueble.
const EM = { L: 0.5, N: 6, X0: 0.55, INCLINA: 12 * Math.PI / 180, MANOS: 1.0, HUECO: 0.479, ANCHO: 0.5, ALTO: 1.2, F: 50 };
EM.D = EM.L * EM.N;
function empujar(reloj) {
  const s = sDe(reloj, EM.D), m = marcha(s, EM.L, EM.N);
  const cadera = [EM.X0 + m.cadera[0], m.cadera[1]];
  const pies = m.pies.map(p => [EM.X0 + p[0], p[1]]);
  const atras = EM.X0 + s + EM.HUECO;
  const manos = [[atras, EM.MANOS], [atras, EM.MANOS]];
  return { s, d: s, mueble: [atras, atras + EM.ANCHO], persona: postura(cadera, EM.INCLINA, pies, manos), F: EM.F, Fx: EM.F };
}

// Jalar: la caja con la cuerda inclinada (cos θ = 4/5).
const JA = { L: 0.5, N: 6, X0: 1.575, INCLINA: 6 * Math.PI / 180, CAJA: [0.5, 0.4], MANO: 0.9, COS: 4 / 5, SEN: 3 / 5, F: 50, A_MANO: 0.158 };
JA.D = JA.L * JA.N;
JA.CUERDA = (JA.MANO - JA.CAJA[1]) / JA.SEN;               // 0.833 m
function jalar(reloj) {
  const s = sDe(reloj, JA.D), m = marcha(s, JA.L, JA.N);
  const cadera = [JA.X0 + m.cadera[0], m.cadera[1]];
  const pies = m.pies.map(p => [JA.X0 + p[0], p[1]]);
  const mano = [cadera[0] - JA.A_MANO, JA.MANO];
  const esquina = [mano[0] - JA.CUERDA * JA.COS, JA.CAJA[1]];
  const hombro = hombroDe(cadera, JA.INCLINA);
  const libre = manoLibre(hombro, 0.3 * Math.cos(m.fase));
  return {
    s, d: s, esquina, mano, caja: [esquina[0] - JA.CAJA[0], esquina[0]],
    persona: postura(cadera, JA.INCLINA, pies, [libre, mano]), F: JA.F, Fx: JA.F * JA.COS, Fy: JA.F * JA.SEN
  };
}

// Mochila: camina con la mochila en la espalda.
const MO = { L: 0.6, N: 5, X0: 1.0, INCLINA: 4 * Math.PI / 180, MASA: 5, BOLSA: [0.15, 0.40], SUBE: 0.32 };
MO.D = MO.L * MO.N;
MO.F = MO.MASA * 10;
function mochila(reloj) {
  const s = sDe(reloj, MO.D), m = marcha(s, MO.L, MO.N);
  const cadera = [MO.X0 + m.cadera[0], m.cadera[1]];
  const pies = m.pies.map(p => [MO.X0 + p[0], p[1]]);
  const hombro = hombroDe(cadera, MO.INCLINA);
  const a = 0.35 * Math.cos(m.fase);
  const manos = [manoLibre(hombro, a), manoLibre(hombro, -a)];
  const sube = [Math.sin(MO.INCLINA), Math.cos(MO.INCLINA)], atras = [-Math.cos(MO.INCLINA), Math.sin(MO.INCLINA)];
  const lejos = CU.G_TORSO / 2 + MO.BOLSA[0] / 2;
  const centro = [cadera[0] + sube[0] * MO.SUBE + atras[0] * lejos, cadera[1] + sube[1] * MO.SUBE + atras[1] * lejos];
  const arriba = [centro[0] + sube[0] * MO.BOLSA[1] / 2, centro[1] + sube[1] * MO.BOLSA[1] / 2];
  return { s, d: s, bolsa: { centro, arriba }, persona: postura(cadera, MO.INCLINA, pies, manos), F: MO.F, Fx: 0 };
}

// Estante: sube la caja, la empuja sobre la tabla y la suelta.
const ES = {
  XH: 2.4, CAJA: 0.22, MASA: 5, Y0: 0.75, H: 0.8, X_CAJA: 0.15, TABLA: 0.47, PARED: 0.85, GRUESO: 0.03, X_FIN: 0.50,
  AGARRE: 0.07, PAUSA: 1.2, SUBE: 4.5, ESPERA: 0.8, DESLIZA: 2.2, ESPERA2: 0.6, SUELTA: 1.8, FIN: 1.4, PIES: [-0.09, 0.11]
};
ES.P = ES.MASA * 10;
ES.T_SUBE = ES.PAUSA;
ES.T_DESLIZA = ES.T_SUBE + ES.SUBE + ES.ESPERA;
ES.T_SUELTA = ES.T_DESLIZA + ES.DESLIZA + ES.ESPERA2;
ES.TOTAL = ES.T_SUELTA + ES.SUELTA + ES.FIN;
function estante(reloj) {
  const xh = ES.XH;
  const sube = suave((reloj - ES.T_SUBE) / ES.SUBE), corre = suave((reloj - ES.T_DESLIZA) / ES.DESLIZA);
  const y = ES.Y0 + ES.H * sube;
  const x = xh + ES.X_CAJA + (ES.X_FIN - ES.X_CAJA) * corre;
  const pies = ES.PIES.map(dx => [xh + dx, CU.TOBILLO]);
  const cadera = [xh, CU.TOBILLO + Math.sqrt(R_PASO * R_PASO - 0.01 * 0.01)];
  const agarre = [x + ES.AGARRE, y + ES.CAJA / 2];
  // Al soltarla: la mano se aparta de la caja hacia atrás (sin pasar por la tabla) y luego baja.
  const suelta = clamp((reloj - ES.T_SUELTA) / ES.SUELTA);
  const hombro = hombroDe(cadera, 0);
  const reposo = manoLibre(hombro, 0.05);
  const fuera = [xh + ES.TABLA - 0.09, agarre[1]];
  let mano = agarre;
  if (suelta > 0) {
    const a = suave(suelta / 0.4), b = suave((suelta - 0.4) / 0.6);
    mano = suelta < 0.4
      ? [agarre[0] + (fuera[0] - agarre[0]) * a, agarre[1]]
      : [fuera[0] + (reposo[0] - fuera[0]) * b, fuera[1] + (reposo[1] - fuera[1]) * b];
  }
  const sostiene = suelta <= 0;
  return {
    h: y - ES.Y0, caja: { x: [x, x + ES.CAJA], y: [y, y + ES.CAJA] }, agarre, sostiene,
    persona: postura(cadera, 0, pies, [mano, mano]), F: ES.P, opacidadF: 1 - suave(suelta / 0.25)
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
{
  const error = m => { throw new Error('trabajo-mecanico: ' + m); };
  // Un segmento y otro, ¿se cruzan?
  // La distancia de un punto p al segmento ab.
  const aSegmento = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1));
    return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy);
  };
  const cruzan = (a, b, c, d) => {
    const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  };
  // Caminar: los pies nunca bajan del piso, el que pisa no se mueve y el del aire nunca va hacia atrás.
  for (const [L, n] of [[EM.L, EM.N], [MO.L, MO.N]]) {
    let antes = marcha(0, L, n);
    for (let k = 1; k <= 2000; k++) {
      const m = marcha(k / 2000 * L * n, L, n);
      for (let i = 0; i < 2; i++) {
        if (m.pies[i][1] < CU.TOBILLO - 1e-9) error('un pie atraviesa el piso');
        if (m.pies[i][0] < antes.pies[i][0] - 1e-9) error('un pie va hacia atrás');
        if (Math.hypot(m.pies[i][0] - m.cadera[0], m.pies[i][1] - m.cadera[1]) > CU.MUSLO + CU.PIERNA) error('una pierna no alcanza');
        if (m.pies[i][1] === CU.TOBILLO && antes.pies[i][1] === CU.TOBILLO && Math.abs(m.pies[i][0] - antes.pies[i][0]) > 1e-9) error('un pie patina');
      }
      antes = m;
    }
  }
  if (Math.abs(recorrido(MARCHA.T, 3, MARCHA.T, MARCHA.TR) - 3) > 1e-9) error('el recorrido no llega');
  for (let k = 0; k <= 600; k++) {
    const r = k / 600 * FIN_MARCHA;
    // Empujar: las manos tocan el mueble y ningún pie se mete debajo de él.
    const e = empujar(r);
    e.persona.brazos.forEach(b => { if (!b.alcanza) error('empujar: las manos no llegan al mueble'); });
    e.persona.pies.forEach(p => { if (p[0] + CU.PUNTA > e.mueble[0] - 0.02) error('empujar: un pie se mete bajo el mueble'); });
    if (e.persona.cabeza[1] + CU.CABEZA > 1.8) error('empujar: la cabeza no cabe');
    // Jalar: la mano alcanza la cuerda; la cuerda y la componente horizontal no cruzan las piernas.
    const j = jalar(r);
    if (!j.persona.brazos[1].alcanza) error('jalar: la mano no llega a la cuerda');
    if (Math.abs(Math.hypot(j.mano[0] - j.esquina[0], j.mano[1] - j.esquina[1]) - JA.CUERDA) > 1e-9) error('jalar: la cuerda cambia de largo');
    const finX = [j.esquina[0] + JA.F * JA.COS * K_F, JA.CAJA[1]];
    j.persona.piernas.forEach((pi, i) => {
      for (const [a, b] of [[j.persona.cadera, pi.medio], [pi.medio, pi.fin]]) {
        if (cruzan(j.esquina, j.mano, a, b)) error('jalar: la cuerda cruza una pierna');
        if (cruzan(j.esquina, finX, a, b)) error('jalar: la componente cruza una pierna');
      }
      // La punta de la componente no toca la pierna ni el pie (a 2 cm, por lo menos, de su orilla).
      const f = pi.fin, pie = [[f[0] - CU.TALON, f[1] - 0.04], [f[0] + CU.PUNTA, f[1] - 0.04]];
      if (aSegmento(finX, j.persona.cadera, pi.medio) < CU.G_PIERNA / 2 + 0.02 || aSegmento(finX, pi.medio, f) < CU.G_PIERNA / 2 + 0.02 ||
        aSegmento(finX, pie[0], pie[1]) < CU.G_PIE / 2 + 0.02) error('jalar: la componente toca una pierna');
    });
    // Mochila: la flecha no toca la cabeza.
    const mo = mochila(r);
    if (Math.abs(mo.bolsa.arriba[0] - mo.persona.cabeza[0]) < CU.CABEZA + 0.06) error('mochila: la flecha toca la cabeza');
  }
  if (JA.F * K_F > JA.CUERDA) error('jalar: la flecha es más larga que la cuerda');
  if (JA.F * JA.SEN >= 10 * 10) error('jalar: la caja se levantaría');
  // Estante: la caja no toca la tabla por abajo ni atraviesa la pared, la persona ni la cabeza; las
  // manos llegan mientras la sostienen.
  for (let k = 0; k <= 1200; k++) {
    const e = estante(k / 1200 * ES.TOTAL);
    const tabla = [ES.XH + ES.TABLA, ES.XH + ES.PARED], arribaTabla = ES.Y0 + ES.H;
    if (e.caja.x[1] > tabla[0] + 1e-9 && e.caja.y[0] < arribaTabla - 1e-9) error('estante: la caja atraviesa la tabla');
    if (e.caja.x[1] > tabla[1]) error('estante: la caja atraviesa la pared');
    if (e.caja.x[0] < ES.XH + CU.G_TORSO / 2 + 0.005) error('estante: la caja atraviesa a la persona');
    const c = e.persona.cabeza;
    if (e.caja.y[1] > c[1] - CU.CABEZA && e.caja.y[0] < c[1] + CU.CABEZA && e.caja.x[0] < c[0] + CU.CABEZA + 0.03) error('estante: la caja toca la cabeza');
    if (e.caja.x[1] > ES.XH + 0.42 - 0.04 && e.caja.y[0] < ES.Y0 + ES.H - 1e-9) error('estante: la caja tapa la cota');
    if (e.sostiene && !e.persona.brazos[1].alcanza) error('estante: las manos no llegan a la caja');
    const m = e.persona.brazos[1].fin;
    if (m[0] > tabla[0] && m[1] < arribaTabla + 0.04 && !e.sostiene) error('estante: la mano atraviesa la tabla');
  }
  if (Math.abs(estante(ES.TOTAL).h - ES.H) > 1e-9) error('estante: no sube 0.8 m');
}

/* ================================================================
   Dibujo
   ================================================================ */
function vista(piso) {
  return { x: x => x * S, y: y => piso - y * S, p: p => [p[0] * S, piso - p[1] * S] };
}

function persona(v, atrasG, cuerpoG, adelanteG, conMochila) {
  const lejos = make('g', { class: 'trabajo-persona trabajo-persona--lejos' }, atrasG);
  const brazoL = make('path', { class: 'trabajo-persona__brazo', d: 'M0,0' }, lejos);
  const piernaL = make('path', { class: 'trabajo-persona__pierna', d: 'M0,0' }, lejos);
  const pieL = make('path', { class: 'trabajo-persona__pie', d: 'M0,0' }, lejos);
  const centro = make('g', { class: 'trabajo-persona' }, cuerpoG);
  const torso = make('path', { class: 'trabajo-persona__torso', d: 'M0,0' }, centro);
  const cabeza = make('circle', { class: 'trabajo-persona__cabeza', r: CU.CABEZA * S }, centro);
  let bolsa = null, tirante = null;
  if (conMochila) {
    tirante = make('path', { class: 'trabajo-mochila__tirante', d: 'M0,0' }, centro);
    bolsa = make('rect', { class: 'trabajo-mochila', width: MO.BOLSA[0] * S, height: MO.BOLSA[1] * S, rx: 3.5, x: -MO.BOLSA[0] * S / 2, y: -MO.BOLSA[1] * S / 2 }, centro);
  }
  const cerca = make('g', { class: 'trabajo-persona trabajo-persona--cerca' }, adelanteG);
  const piernaC = make('path', { class: 'trabajo-persona__pierna', d: 'M0,0' }, cerca);
  const pieC = make('path', { class: 'trabajo-persona__pie', d: 'M0,0' }, cerca);
  const brazoC = make('path', { class: 'trabajo-persona__brazo', d: 'M0,0' }, cerca);
  const linea = pts => 'M' + pts.map(p => v.p(p).map(r2).join(',')).join('L');
  const pie = p => linea([[p[0] - CU.TALON, p[1] - 0.04], [p[0] + CU.PUNTA, p[1] - 0.04]]);
  return {
    pon(e, mo) {
      const q = e.persona;
      set(piernaL, { d: linea([q.cadera, q.piernas[0].medio, q.piernas[0].fin]) });
      set(piernaC, { d: linea([q.cadera, q.piernas[1].medio, q.piernas[1].fin]) });
      set(pieL, { d: pie(q.piernas[0].fin) });
      set(pieC, { d: pie(q.piernas[1].fin) });
      set(brazoL, { d: linea([q.hombro, q.brazos[0].medio, q.brazos[0].fin]) });
      set(brazoC, { d: linea([q.hombro, q.brazos[1].medio, q.brazos[1].fin]) });
      // El torso: de un poco arriba de la cadera a un poco abajo del hombro (las puntas son redondas).
      const u = [Math.sin(q.inclina), Math.cos(q.inclina)];
      set(torso, { d: linea([[q.cadera[0] + u[0] * 0.09, q.cadera[1] + u[1] * 0.09], [q.hombro[0] - u[0] * 0.05, q.hombro[1] - u[1] * 0.05]]) });
      const c = v.p(q.cabeza);
      set(cabeza, { cx: c[0], cy: c[1] });
      if (bolsa && mo) {
        const b = v.p(mo.bolsa.centro);
        set(bolsa, { transform: `translate(${r2(b[0])} ${r2(b[1])}) rotate(${r2(q.inclina * 180 / Math.PI)})` });
        // El tirante: de la orilla de arriba de la mochila, por encima del hombro, al pecho.
        const atras = [-Math.cos(q.inclina), Math.sin(q.inclina)];
        const a = [mo.bolsa.arriba[0] - atras[0] * 0.05, mo.bolsa.arriba[1] - atras[1] * 0.05 - 0.02];
        const pecho = [q.hombro[0] - atras[0] * 0.10 - u[0] * 0.16, q.hombro[1] - atras[1] * 0.10 - u[1] * 0.16];
        const sobre = [q.hombro[0] + u[0] * 0.07, q.hombro[1] + u[1] * 0.07];
        const [pa, ps, pp] = [a, sobre, pecho].map(v.p);
        set(tirante, { d: `M${r2(pa[0])},${r2(pa[1])}Q${r2(ps[0])},${r2(ps[1])} ${r2(pp[0])},${r2(pp[1])}` });
      }
    }
  };
}

// Una flecha de fuerza: sale de (x1, y1) (px) en la dirección (ux, uy) (px, unitaria) y mide «largo» px.
function flecha(parent, clase) {
  const g = make('g', { class: 'trabajo-flecha' + (clase ? ' ' + clase : ''), opacity: 0 }, parent);
  const cuerpo = make('path', { class: 'trabajo-flecha__cuerpo', d: 'M0,0' }, g);
  const punta = make('path', { class: 'trabajo-flecha__punta', d: 'M0,0' }, g);
  return {
    g,
    pon(x1, y1, ux, uy, largo, opacidad = 1) {
      if (!(largo >= FLECHA_MIN) || opacidad <= 0.01) { g.setAttribute('opacity', 0); return false; }
      const x2 = x1 + ux * largo, y2 = y1 + uy * largo;
      const bx = x2 - ux * PUNTA, by = y2 - uy * PUNTA, nx = -uy * MEDIA_PUNTA, ny = ux * MEDIA_PUNTA;
      g.setAttribute('opacity', r2(opacidad));
      set(cuerpo, { d: `M${r2(x1)},${r2(y1)}L${r2(x2 - ux * (PUNTA - 1))},${r2(y2 - uy * (PUNTA - 1))}` });
      set(punta, { d: `M${r2(x2)},${r2(y2)}L${r2(bx + nx)},${r2(by + ny)}L${r2(bx - nx)},${r2(by - ny)}Z` });
      return true;
    }
  };
}

// La cota de la distancia, abajo del piso: de x0 a x1 (m), con su letrero.
function cota(parent, v) {
  const g = make('g', { class: 'trabajo-cota' }, parent);
  const linea = make('path', { class: 'trabajo-cota__linea', d: 'M0,0' }, g);
  const marcas = make('path', { class: 'trabajo-cota__linea', d: 'M0,0' }, g);
  const letrero = texto({ class: 'trabajo-cota__texto', 'text-anchor': 'middle' }, g, '');
  return {
    pon(x0, x1, d) {
      const y = v.y(-0.2), a = v.x(x0), b = v.x(x1);
      set(linea, { d: `M${r2(a)},${r2(y)}H${r2(b)}` });
      set(marcas, { d: `M${r2(a)},${r2(y - 4)}V${r2(y + 4)}` + (b - a > 1 ? `M${r2(b)},${r2(y - 4)}V${r2(y + 4)}` : '') });
      set(letrero, { x: Math.max(30, (a + b) / 2), y: v.y(-0.48) });
      letrero.textContent = 'd = ' + uno(d) + NB + 'm';
    }
  };
}

function lectura(svg, x, piso, ancla) {
  const v = vista(piso);
  const sub = texto({ x, y: v.y(2.02), class: 'trabajo-lectura trabajo-lectura--sub', 'text-anchor': ancla }, svg, '');
  const main = texto({ x, y: v.y(2.24), class: 'trabajo-lectura', 'text-anchor': ancla }, svg, '');
  return { pon(a, b) { sub.textContent = a; main.textContent = b; } };
}
function piso(parent, v, ancho) {
  make('path', { class: 'trabajo-piso', d: `M0,${r2(v.y(0))}H${ancho}` }, parent);
}

// El reloj de cada escena, «Repetir» y la llegada a su pantalla.
function reloj(svg, fin, draw) {
  // Cada escena tiene su «Repetir»: la primera, en la sección; las demás, en su bloque.
  const raiz = svg.closest('.trabajo-bloque') || svg.closest('.leccion-escena');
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

/* ---------------- Empujar ---------------- */
const PISO_MARCHA = 192, ANCHO_MARCHA = 440;
function escenaEmpujar(svg) {
  const v = vista(PISO_MARCHA);
  const fondo = make('g', {}, svg);
  piso(fondo, v, ANCHO_MARCHA);
  const d = cota(fondo, v);
  const atras = make('g', {}, svg), cuerpo = make('g', {}, svg), adelante = make('g', {}, svg);
  const quien = persona(v, atras, cuerpo, adelante, false);
  const mueble = make('g', { class: 'trabajo-mueble' }, svg);
  make('rect', { class: 'trabajo-mueble__cuerpo', x: 0, y: -EM.ALTO * S, width: EM.ANCHO * S, height: EM.ALTO * S, rx: 1.5 }, mueble);
  make('path', { class: 'trabajo-mueble__linea', d: `M${EM.ANCHO * S / 2},${r2(-EM.ALTO * S + 6)}V-6M6,${r2(-EM.ALTO * S * 0.62)}H${r2(EM.ANCHO * S - 6)}` }, mueble);
  for (const x of [EM.ANCHO * S / 2 - 5, EM.ANCHO * S / 2 + 5]) make('circle', { class: 'trabajo-mueble__perilla', cx: x, cy: r2(-EM.ALTO * S * 0.8), r: 1.6 }, mueble);
  const fuerza = flecha(svg);
  const nombre = texto({ class: 'trabajo-dato', 'text-anchor': 'middle' }, svg, '50' + NB + 'N');
  const lee = lectura(svg, 428, PISO_MARCHA, 'end');
  const x0 = EM.X0 + EM.HUECO + EM.ANCHO;
  return reloj(svg, FIN_MARCHA, r => {
    const e = empujar(r);
    quien.pon(e);
    set(mueble, { transform: `translate(${r2(v.x(e.mueble[0]))} ${PISO_MARCHA})` });
    const x1 = v.x(e.mueble[1]) + 1.5, largo = EM.F * K_F * S;
    fuerza.pon(x1, v.y(EM.MANOS), 1, 0, largo);
    set(nombre, { x: x1 + largo / 2, y: v.y(EM.MANOS) - 8 });
    d.pon(x0, e.mueble[1], e.d);
    lee.pon('F = 50' + NB + 'N', 'T = 50 × ' + uno(e.d) + ' = ' + Math.round(EM.F * Math.round(e.d * 10) / 10) + NB + 'J');
  });
}

/* ---------------- Jalar ---------------- */
function escenaJalar(svg) {
  const v = vista(PISO_MARCHA);
  const fondo = make('g', {}, svg);
  piso(fondo, v, ANCHO_MARCHA);
  const d = cota(fondo, v);
  const caja = make('rect', { class: 'trabajo-caja', x: 0, y: -JA.CAJA[1] * S, width: JA.CAJA[0] * S, height: JA.CAJA[1] * S, rx: 1.5 }, svg);
  const guias = make('path', { class: 'trabajo-guia', d: 'M0,0' }, svg);
  const arco = make('path', { class: 'trabajo-arco', d: 'M0,0' }, svg);
  const theta = texto({ class: 'trabajo-dato trabajo-dato--theta', 'text-anchor': 'middle' }, svg, 'θ');
  const atras = make('g', {}, svg), cuerpo = make('g', {}, svg);
  const cuerda = make('path', { class: 'trabajo-cuerda', d: 'M0,0' }, svg);
  const adelante = make('g', {}, svg);
  const quien = persona(v, atras, cuerpo, adelante, false);
  const fx = flecha(svg, 'trabajo-flecha--componente'), fy = flecha(svg, 'trabajo-flecha--componente'), f = flecha(svg);
  const nF = texto({ class: 'trabajo-dato', 'text-anchor': 'middle' }, svg, '50' + NB + 'N');
  const nX = texto({ class: 'trabajo-dato', 'text-anchor': 'middle' }, svg, '40' + NB + 'N');
  const nY = texto({ class: 'trabajo-dato', 'text-anchor': 'end' }, svg, '30' + NB + 'N');
  const lee = lectura(svg, 428, PISO_MARCHA, 'end');
  const x0 = jalar(0).esquina[0];
  return reloj(svg, FIN_MARCHA, r => {
    const e = jalar(r);
    quien.pon(e);
    set(caja, { transform: `translate(${r2(v.x(e.caja[0]))} ${PISO_MARCHA})` });
    const [ex, ey] = v.p(e.esquina), [mx, my] = v.p(e.mano);
    set(cuerda, { d: `M${r2(ex)},${r2(ey)}L${r2(mx)},${r2(my)}` });
    const lf = JA.F * K_F * S, lx = e.Fx * K_F * S, ly = e.Fy * K_F * S;
    f.pon(ex, ey, JA.COS, -JA.SEN, lf);
    fx.pon(ex, ey, 1, 0, lx);
    fy.pon(ex, ey, 0, -1, ly);
    set(guias, { d: `M${r2(ex)},${r2(ey - ly)}H${r2(ex + lx)}V${r2(ey)}` });
    const ra = 16, ang = Math.atan2(JA.SEN, JA.COS);
    set(arco, { d: `M${r2(ex + ra)},${r2(ey)}A${ra},${ra} 0 0 0 ${r2(ex + ra * Math.cos(ang))},${r2(ey - ra * Math.sin(ang))}` });
    set(theta, { x: ex + 24 * Math.cos(ang / 2), y: ey - 24 * Math.sin(ang / 2) + 4 });
    set(nF, { x: ex + lx / 2 - 2, y: ey - ly - 7 });
    set(nX, { x: ex + lx / 2, y: ey + 13 });
    set(nY, { x: ex - 5, y: ey - ly / 2 + 4 });
    d.pon(x0, e.esquina[0], e.d);
    lee.pon('F cos θ = 40' + NB + 'N', 'T = 40 × ' + uno(e.d) + ' = ' + Math.round(e.Fx * Math.round(e.d * 10) / 10) + NB + 'J');
  });
}

/* ---------------- Mochila ---------------- */
function escenaMochila(svg) {
  const v = vista(PISO_MARCHA);
  const fondo = make('g', {}, svg);
  piso(fondo, v, ANCHO_MARCHA);
  const d = cota(fondo, v);
  const atras = make('g', {}, svg), cuerpo = make('g', {}, svg), adelante = make('g', {}, svg);
  const quien = persona(v, atras, cuerpo, adelante, true);
  const f = flecha(svg);
  const nF = texto({ class: 'trabajo-dato', 'text-anchor': 'end' }, svg, '50' + NB + 'N');
  const lee = lectura(svg, 428, PISO_MARCHA, 'end');
  const x0 = mochila(0).bolsa.centro[0];
  return reloj(svg, FIN_MARCHA, r => {
    const e = mochila(r);
    quien.pon(e, e);
    const [ax, ay] = v.p(e.bolsa.arriba), largo = e.F * K_F * S;
    f.pon(ax, ay - 1.5, 0, -1, largo);
    set(nF, { x: ax - 6, y: ay - largo / 2 });
    d.pon(x0, e.bolsa.centro[0], e.d);
    lee.pon('F = 50' + NB + 'N', 'T = 0' + NB + 'J');
  });
}

/* ---------------- Estante ---------------- */
const PISO_ESTANTE = 220, ANCHO_ESTANTE = 330;
function escenaEstante(svg) {
  const v = vista(PISO_ESTANTE);
  const fondo = make('g', {}, svg);
  const pared = v.x(ES.XH + ES.PARED);
  make('rect', { class: 'trabajo-pared', x: pared, y: 0, width: ANCHO_ESTANTE - pared, height: PISO_ESTANTE }, fondo);
  make('path', { class: 'trabajo-pared__orilla', d: `M${r2(pared)},0V${PISO_ESTANTE}` }, fondo);
  piso(fondo, v, ANCHO_ESTANTE);
  const yT = v.y(ES.Y0 + ES.H), xT = v.x(ES.XH + ES.TABLA);
  make('rect', { class: 'trabajo-tabla', x: xT, y: yT, width: pared - xT, height: ES.GRUESO * S }, fondo);
  make('path', { class: 'trabajo-mensula', d: `M${r2(pared)},${r2(yT + ES.GRUESO * S)}L${r2(pared - 0.2 * S)},${r2(yT + ES.GRUESO * S)}L${r2(pared)},${r2(yT + 0.25 * S)}` }, fondo);
  // La cota de h: de donde empieza la caja a donde está, entre la caja y la tabla.
  const xc = v.x(ES.XH + 0.42), y0 = v.y(ES.Y0);
  const guia = make('path', { class: 'trabajo-guia', d: `M${r2(v.x(ES.XH + ES.X_CAJA + ES.CAJA))},${r2(y0)}H${r2(xc + 4)}` }, fondo);
  const cotaH = make('path', { class: 'trabajo-cota__linea', d: 'M0,0' }, fondo);
  const nH = texto({ class: 'trabajo-cota__texto', 'text-anchor': 'start' }, fondo, 'h');
  const atras = make('g', {}, svg), cuerpo = make('g', {}, svg);
  const caja = make('rect', { class: 'trabajo-caja', x: 0, y: 0, width: ES.CAJA * S, height: ES.CAJA * S, rx: 1.2 }, svg);
  const adelante = make('g', {}, svg);
  const quien = persona(v, atras, cuerpo, adelante, false);
  const f = flecha(svg);
  const nF = texto({ class: 'trabajo-dato', 'text-anchor': 'middle' }, svg, '50' + NB + 'N');
  const lee = lectura(svg, 10, PISO_ESTANTE, 'start');
  return reloj(svg, ES.TOTAL, r => {
    const e = estante(r);
    quien.pon(e);
    const [cx, cy] = v.p([e.caja.x[0], e.caja.y[1]]);
    set(caja, { x: cx, y: cy });
    const arriba = v.p([(e.caja.x[0] + e.caja.x[1]) / 2, e.caja.y[1]]), largo = e.F * K_F * S;
    const vista1 = f.pon(arriba[0], arriba[1] - 1.5, 0, -1, largo, e.opacidadF);
    set(nF, { x: arriba[0], y: arriba[1] - 1.5 - largo - 5, opacity: vista1 ? r2(e.opacidadF) : 0 });
    const yb = v.y(ES.Y0 + e.h);
    set(cotaH, { d: e.h > 0.005 ? `M${r2(xc)},${r2(y0)}V${r2(yb)}M${r2(xc - 4)},${r2(y0)}H${r2(xc + 4)}M${r2(xc - 4)},${r2(yb)}H${r2(xc + 4)}` : 'M0,0' });
    set(guia, { opacity: e.h > 0.005 ? 1 : 0 });
    set(nH, { x: xc + 5, y: (y0 + yb) / 2 + 4, opacity: e.h > 0.12 ? 1 : 0 });
    lee.pon('F = P = 50' + NB + 'N', 'T = 50 × ' + uno(e.h) + ' = ' + Math.round(ES.P * Math.round(e.h * 10) / 10) + NB + 'J');
  });
}

/* ---------------- Reloj compartido ---------------- */
const factories = { empujar: escenaEmpujar, jalar: escenaJalar, mochila: escenaMochila, estante: escenaEstante };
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

// Para las pruebas: las medidas y lo que pasa en cada instante.
window.__trabajoEscenas = {
  S, K_F, CU, EM, JA, MO, ES, MARCHA, FIN_MARCHA, PISO_MARCHA, PISO_ESTANTE, empujar, jalar, mochila, estante, marcha, recorrido
};
