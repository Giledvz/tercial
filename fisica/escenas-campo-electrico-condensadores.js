/* Escenas de «El campo eléctrico y los condensadores» (Física, semana 31). Mismo contrato que las demás escenas de
   Tercial: { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con movimiento reducido,
   dibuja su cuadro quieto (el final). Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve
   a empezar. Este módulo atiende data-escena-fisica="prueba" y data-escena-fisica="condensador".

   ---------------- La carga de prueba ----------------
   Una esfera de metal con Q = +4 nC, fija en x = 60 sobre un soporte aislante, y una carga de prueba positiva, más
   chica, en su propio soporte, a r = 10, 20 y 30 cm del centro (9 px por cm: x = 150, 240 y 330). El campo ahí es
       E = KQ/r² = (9 × 10⁹)(4 × 10⁻⁹)/r² = 36/r²  (r en m):  3,600, 900 y 400 N/C.
   Sobre la carga de prueba, la flecha de la fuerza, F = qE: mide 144 px · (10 cm / r)², así que 144, 36 y 16 px, 1,
   ¼ y 1/9 de la primera; arranca a 3 px de la superficie y apunta hacia afuera, como el campo. La carga de prueba se
   desliza con su soporte (3 s, arranque y frenado suaves) y la flecha sigue a la fuerza en cada instante. En cada
   parada aparecen la cota «r = … cm» y el rótulo con el campo, y abajo se apunta una fila: la flecha del campo, a la
   misma escala, desde un mismo arranque (x = 150), con su número. Al final regresa a 20 cm y la carga de prueba
   cambia de signo: la flecha se desvanece, el + pierde su raya vertical y la flecha vuelve al revés, hacia la esfera,
   con el mismo largo. Las filas de abajo no cambian: el campo no depende de la carga que lo siente.
   La flecha nunca se voltea a la vista, nunca toca la esfera ni la carga de prueba y nunca sale del cuadro.

   ---------------- El condensador que se carga ----------------
   Una pila de 6 V (la placa larga es el +), un interruptor en el cable de arriba y un condensador de 10 µF: dos
   placas, una arriba de la otra. La de arriba va al + de la pila; la de abajo, al −. Al cerrar el interruptor, los
   electrones (los puntos, en el acento) salen de la placa de arriba, suben por su cable, entran a la pila por el +,
   salen por el − y llegan por el cable de abajo a la otra placa. Nunca cruzan el hueco entre las placas.
   La carga crece cada vez más despacio, de 0 a 60 µC en 9 s: Q = 60 (1 − (1 − s)²), con s de 0 a 1; su rapidez baja
   pareja hasta 0, sin saltos. Los puntos avanzan 2.3 px por µC y van separados 23 px: cada punto son 10 µC. Justo
   cuando un punto entra a la placa de abajo, otro sale de la de arriba, y cada placa gana un signo: arriba un +,
   abajo un −; siempre los mismos de los dos lados. Los signos se reparten parejos a lo ancho de la placa (el nuevo
   aparece en su lugar y los demás se recorren medio segundo) y entre cada + y su − va una línea del campo, recta,
   de la placa + a la −. Los letreros dicen V con un decimal y Q = 10 V en µC: Q = CV en cada cuadro. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
const MENOS = '−';
const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const suave = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
// Un letrero por partes: texto, letras en cursiva ({ i: 'E' }) y subíndices ({ sub: 'e' }), que bajan 3 px.
function escribe(t, partes) {
  const clave = JSON.stringify(partes);
  if (t.__clave === clave) return;
  t.__clave = clave;
  while (t.firstChild) t.removeChild(t.firstChild);
  let abajo = false;
  for (const p of [].concat(partes)) {
    const vuelve = abajo ? { dy: -3 } : {};
    if (typeof p === 'string') { make('tspan', vuelve, t).textContent = p; abajo = false; }
    else if (p.i) { make('tspan', { class: 'cec-letra', ...vuelve }, t).textContent = p.i; abajo = false; }
    else if (p.sub) { make('tspan', { class: 'cec-sub', dy: 3 }, t).textContent = p.sub; abajo = true; }
  }
}
function letrero(attrs, parent, partes) {
  const t = make('text', attrs, parent);
  if (partes) escribe(t, partes);
  return t;
}
const plano = partes => [].concat(partes).map(p => (typeof p === 'string' ? p : p.i || p.sub)).join('');

// Una flecha de (x1, y) a (x2, y), con su punta en x2. Con menos de 3 px se oculta.
function flecha(g, cls, punta = 8) {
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
// Lo mismo, de arriba abajo: de (x, y1) a (x, y2), con la punta en y2.
function flechaV(g, cls, punta = 6) {
  const linea = make('path', { class: cls, d: 'M0,0' }, g);
  const cabeza = make('path', { class: cls + '__punta', d: 'M0,0' }, g);
  return {
    pon(x, y1, y2) {
      const L = Math.abs(y2 - y1), u = Math.sign(y2 - y1), p = Math.min(punta, L * 0.45), w = p * 0.6, yb = y2 - u * p;
      set(linea, { d: `M${r2(x)},${r2(y1)}L${r2(x)},${r2(yb)}` });
      set(cabeza, { d: `M${r2(x)},${r2(y2)}L${r2(x - w)},${r2(yb)}L${r2(x + w)},${r2(yb)}Z` });
    }
  };
}

/* ================================================================
   La carga de prueba: la física, sin dibujar
   ================================================================ */
const A = {
  K: 9e9, Q: 4e-9,
  XQ: 60, Y: 84, RQ: 17,          // la esfera
  S: 9,                           // px por cm
  RP: 7, HUECO: 3,                // la carga de prueba y el hueco antes de su flecha
  L0: 144, R0: 10,                // a 10 cm, la flecha mide 144 px
  YBASE: 150, YMESA: 157, YCOTA: 124,
  X0: 150, FILAS: [210, 238, 266], YLEYENDA: 190,
  ANCHO: 480, ALTO: 300
};
const DISTANCIAS = [10, 20, 30];
// El campo, en N/C, con r en cm; y el largo de su flecha, en px.
const campo = rcm => A.K * A.Q / Math.pow(rcm / 100, 2);
const largo = rcm => A.L0 * Math.pow(A.R0 / rcm, 2);
const enNC = e => miles(Math.round(e));

const DUR_A = 3;                         // lo que tarda cada traslado
const PA = { FLECHA: 0.8, ROT: 1.6, FILA1: 2.6, M1: 6.5, M2: 14, M3: 21.5, CAMBIO: 25.3 };
PA.FIN = PA.CAMBIO + 3.6;
const TRASLADOS = [[PA.M1, 10, 20], [PA.M2, 20, 30], [PA.M3, 30, 20]];
const QUIETA_A = PA.FIN;                 // el cuadro quieto: el final, con las tres filas y la carga negativa

// Lo que dice el rótulo de arriba en cada parada: los números salen de campo(r).
const PARADAS = [
  ['A 10', NB, 'cm, ', { i: 'E' }, ` = ${enNC(campo(10))}${NB}N/C`],
  ['A 20', NB, 'cm, ', { i: 'E' }, ` = ${enNC(campo(20))}${NB}N/C: la cuarta parte`],
  ['A 30', NB, 'cm, ', { i: 'E' }, ` = ${enNC(campo(30))}${NB}N/C: la novena parte`],
  ['Carga de prueba negativa: la fuerza va al revés']
];

function estadoA(t) {
  let r = 10, moviendo = false;
  for (const [t0, de, a] of TRASLADOS) {
    if (t >= t0 + DUR_A) r = a;
    else if (t > t0) { r = de + (a - de) * suave((t - t0) / DUR_A); moviendo = true; break; }
    else break;
  }
  // La carga de prueba cambia de signo con la flecha oculta: la raya vertical del + se borra de CAMBIO + 0.5 a + 1.1.
  const k = clamp((t - PA.CAMBIO - 0.5) / 0.6);
  const negativa = t >= PA.CAMBIO + 0.8;
  let opFlecha;
  if (t < PA.CAMBIO) opFlecha = sube(t, PA.FLECHA);
  else if (t < PA.CAMBIO + 1.1) opFlecha = baja(t, PA.CAMBIO);
  else opFlecha = sube(t, PA.CAMBIO + 1.1);
  let parada, rot;
  if (t < PA.M1) { parada = 0; rot = Math.min(sube(t, PA.ROT), baja(t, PA.M1 - 0.5)); }
  else if (t < PA.M2) { parada = 1; rot = Math.min(sube(t, PA.M1 + DUR_A), baja(t, PA.M2 - 0.5)); }
  else if (t < PA.M3) { parada = 2; rot = Math.min(sube(t, PA.M2 + DUR_A), baja(t, PA.M3 - 0.5)); }
  else { parada = 3; rot = sube(t, PA.CAMBIO + 1.7); }
  // La cota: se ve en las paradas; se va medio segundo antes de cada traslado y regresa al terminar.
  let cota = sube(t, PA.ROT);
  for (const [t0] of TRASLADOS) cota = Math.min(cota, t < t0 - 0.5 ? 1 : t < t0 + DUR_A ? baja(t, t0 - 0.5, 0.4) : sube(t, t0 + DUR_A, 0.5));
  const xP = A.XQ + A.S * r;
  const L = largo(r);
  const d = A.RP + A.HUECO;
  const f = negativa ? [xP - d, xP - d - L] : [xP + d, xP + d + L];
  const filas = [sube(t, PA.FILA1), sube(t, PA.M1 + DUR_A + 1), sube(t, PA.M2 + DUR_A + 1)];
  return {
    t, r, xP, moviendo, negativa, k, L, E: campo(r), opFlecha, f, parada,
    rot: moviendo ? 0 : rot, cota: moviendo ? 0 : cota, filas
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA_A = (() => {
  const error = m => { throw new Error('campo, carga de prueba: ' + m); };
  if ([3600, 900, 400].some((e, i) => Math.abs(campo(DISTANCIAS[i]) - e) > 1e-6)) error('los campos de las paradas');
  if ([144, 36, 16].some((l, i) => Math.abs(largo(DISTANCIAS[i]) - l) > 1e-9)) error('los largos de las flechas');
  let huecoMin = Infinity, aEsfera = Infinity, bordeIzq = Infinity, bordeDer = -Infinity, razonMax = 0;
  for (let t = 0; t <= PA.FIN + 2; t += 0.01) {
    const e = estadoA(t);
    huecoMin = Math.min(huecoMin, e.xP - A.RP - (A.XQ + A.RQ));
    // El largo, proporcional al campo (y a la fuerza, con la misma carga): L / E es el mismo siempre.
    razonMax = Math.max(razonMax, Math.abs(e.L / e.E - A.L0 / campo(A.R0)));
    if (e.opFlecha > 0) {
      bordeIzq = Math.min(bordeIzq, e.f[0], e.f[1]);
      bordeDer = Math.max(bordeDer, e.f[0], e.f[1]);
      // La flecha no toca la carga de prueba ni la esfera.
      const lejos = Math.min(Math.abs(e.f[0] - e.xP), Math.abs(e.f[1] - e.xP));
      if (lejos < A.RP + A.HUECO - 1e-9 && Math.sign(e.f[1] - e.f[0]) === Math.sign(e.xP - e.f[0])) error('la flecha toca la carga de prueba en ' + t);
      aEsfera = Math.min(aEsfera, Math.min(e.f[0], e.f[1]) - (A.XQ + A.RQ));
    }
    // Una flecha visible nunca cambia de sentido: el cambio pasa mientras está oculta.
    const e2 = estadoA(t + 0.01);
    if (e.negativa !== e2.negativa && (e.opFlecha > 0 || e2.opFlecha > 0)) error('la flecha se voltea a la vista en ' + t);
    // La flecha apunta hacia afuera con la carga positiva y hacia la esfera con la negativa.
    if (Math.sign(e.f[1] - e.f[0]) !== (e.negativa ? -1 : 1)) error('el sentido de la flecha en ' + t);
  }
  if (huecoMin <= 4) error('la carga de prueba toca la esfera');
  if (aEsfera <= 8) error('la flecha llega a la esfera');
  if (bordeIzq < 4 || bordeDer > A.ANCHO - 4) error('una flecha sale del cuadro');
  if (razonMax > 1e-9) error('el largo no es proporcional al campo');
  // Las filas de abajo: del mismo arranque, a la misma escala, y su número al lado.
  const finFila = Math.max(...DISTANCIAS.map(r => A.X0 + largo(r)));
  if (finFila + 8 + 80 > A.ANCHO - 4) error('el número de una fila sale del cuadro');
  PARADAS.slice(0, 3).forEach((p, i) => { if (!plano(p).includes(enNC(campo(DISTANCIAS[i])) + NB + 'N/C')) error('rótulo de ' + DISTANCIAS[i] + ' cm'); });
  return {
    huecoMin: r2(huecoMin), aEsfera: r2(aEsfera), bordeIzq: r2(bordeIzq), bordeDer: r2(bordeDer),
    largos: DISTANCIAS.map(r => r2(largo(r))), campos: DISTANCIAS.map(r => enNC(campo(r))), fin: r2(PA.FIN)
  };
})();

/* ================================================================
   El condensador que se carga: la física, sin dibujar
   ================================================================ */
const B = {
  C: 10, VP: 6, QF: 60,                 // µF, V y µC
  XB: 70, YMAS: 140, YMENOS: 160,       // la pila: la placa larga (+) arriba y la corta (−) abajo
  YT: 64, YB: 236,                      // los cables de arriba y de abajo
  XC: 330, YP1: 112, YP2: 188, W: 124, G: 6,   // las placas del condensador: centro, ancho y grueso
  LLAVE: [168, 200], ABIERTA: 30,       // los contactos del interruptor y su ángulo abierto, en grados
  SEP: 23, RE: 2.2, PORMC: 2.3,         // los electrones: separación, radio y px por µC (23 px = 10 µC)
  ANCHO: 480, ALTO: 300
};
const TB = { CIERRA: 1.8, DURC: 0.9, CARGA: 9, ACOMODO: 0.5 };
TB.INICIO = TB.CIERRA + TB.DURC;
TB.FIN_CARGA = TB.INICIO + TB.CARGA;
TB.FIN = TB.FIN_CARGA + 2.5;
const QUIETA_B = TB.FIN;

// La carga, en µC: crece cada vez más despacio y llega justo a 60 al final, con rapidez 0.
const cargaB = t => { const s = clamp((t - TB.INICIO) / TB.CARGA); return B.QF * (1 - (1 - s) * (1 - s)); };
// Lo que dicen los letreros: la carga en µC enteros y el voltaje con un decimal, V = Q / C.
const leidos = t => { const q = Math.floor(cargaB(t) + 1e-9); return { q, v: q / B.C }; };
const enV = v => (Number.isInteger(v) ? String(v) : v.toFixed(1));
// Cuántos signos hay en cada placa: uno por cada 10 µC que ya pasaron.
const signos = t => Math.floor(cargaB(t) / 10 + 1e-9);
// El instante en que la carga llega a 10k µC.
const llega = k => TB.INICIO + TB.CARGA * (1 - Math.sqrt(1 - k / 6));
// El orden de los signos, de izquierda a derecha: el nuevo entra cerca del centro, donde llega el cable.
const ORDEN = [[], [0], [0, 1], [0, 2, 1], [0, 2, 3, 1], [0, 2, 4, 3, 1], [0, 2, 4, 5, 3, 1]];
const xSigno = (id, n) => B.XC - B.W / 2 + (ORDEN[n].indexOf(id) + 0.5) * B.W / n;
// Dónde va cada signo (y su línea) en el instante t, y qué tan visible está.
function signosEn(t) {
  const n = signos(t);
  if (!n) return [];
  const u = suave((t - llega(n)) / TB.ACOMODO);
  return ORDEN[n].map(id => (id === n - 1
    ? { id, x: xSigno(id, n), op: u }
    : { id, x: xSigno(id, n - 1) + (xSigno(id, n) - xSigno(id, n - 1)) * u, op: 1 }));
}

// El camino de los electrones, en el sentido en que van: de la placa de arriba al + de la pila, por dentro de la pila
// (oculto) y del − de la pila a la placa de abajo.
const CAMINO = [[B.XC, B.YP1 - B.G / 2], [B.XC, B.YT], [B.LLAVE[1], B.YT], [B.LLAVE[0], B.YT], [B.XB, B.YT],
  [B.XB, B.YMAS], [B.XB, B.YMENOS], [B.XB, B.YB], [B.XC, B.YB], [B.XC, B.YP2 + B.G / 2]];
const TRAMOS = CAMINO.slice(1).map((p, i) => Math.hypot(p[0] - CAMINO[i][0], p[1] - CAMINO[i][1]));
const LARGO = TRAMOS.reduce((a, b) => a + b, 0);
const PILA = [TRAMOS.slice(0, 5).reduce((a, b) => a + b, 0), TRAMOS.slice(0, 6).reduce((a, b) => a + b, 0)];
const NE = Math.round(LARGO / B.SEP);
function enCamino(p) {
  let i = 0;
  while (i < TRAMOS.length - 1 && p > TRAMOS[i]) { p -= TRAMOS[i]; i++; }
  const [x0, y0] = CAMINO[i], [x1, y1] = CAMINO[i + 1], u = TRAMOS[i] ? p / TRAMOS[i] : 0;
  return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
}
// Los electrones en el instante t: su lugar en el camino y si se ven (no dentro de la pila ni de las placas).
function electrones(t) {
  const D = B.PORMC * cargaB(t);
  const lista = [];
  for (let j = 0; j < NE; j++) {
    const p = ((j * B.SEP + D) % LARGO + LARGO) % LARGO;
    const oculto = p < 3 || p > LARGO - 3 || (p > PILA[0] - 3 && p < PILA[1] + 3);
    lista.push({ j, p, xy: enCamino(p), oculto });
  }
  return lista;
}
// Los electrones se ven mientras corren: aparecen al cerrar y se desvanecen ya cargado el condensador.
const opElectrones = t => Math.min(sube(t, TB.INICIO - 0.2, 0.5), baja(t, TB.FIN_CARGA + 0.3, 1.2));
// La cuchilla del interruptor gira sobre su contacto de la izquierda; cerrada, toca el de la derecha.
const anguloB = t => B.ABIERTA * (1 - suave((t - TB.CIERRA) / TB.DURC));
function cuchilla(grados) {
  const a = grados * Math.PI / 180, L = B.LLAVE[1] - B.LLAVE[0];
  return [[B.LLAVE[0], B.YT], [B.LLAVE[0] + L * Math.cos(a), B.YT - L * Math.sin(a)]];
}
// El letrero de arriba, según el momento.
const AVISOS = [
  ['Interruptor abierto: el condensador no tiene carga'],
  ['Los electrones van por los cables y la pila, no entre las placas'],
  [{ i: 'Q' }, ' = ', { i: 'C' }, { i: 'V' }, ` = ${B.C} × ${B.VP} = ${B.QF}${NB}µC: ya tiene los ${B.VP}${NB}V de la pila`]
];
function avisoB(t) {
  if (t < TB.CIERRA) return { cual: 0, op: 1 };
  if (t < TB.INICIO + 0.3) return { cual: t < TB.CIERRA + 0.4 ? 0 : 1, op: t < TB.CIERRA + 0.4 ? baja(t, TB.CIERRA, 0.4) : sube(t, TB.CIERRA + 0.4, 0.5) };
  if (t < TB.FIN_CARGA) return { cual: 1, op: baja(t, TB.FIN_CARGA - 0.4, 0.4) };
  return { cual: 2, op: sube(t, TB.FIN_CARGA + 0.2, 0.6) };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA_B = (() => {
  const error = m => { throw new Error('condensador: ' + m); };
  if (Math.abs(LARGO - NE * B.SEP) > 1e-9) error('la fila de electrones no cierra pareja');
  if (Math.abs(B.SEP - 10 * B.PORMC) > 1e-9) error('un punto no son 10 µC');
  if (Math.abs(B.C * B.VP - B.QF) > 1e-9) error('Q = CV al final');
  let qAntes = -1, vAntes = -1, pasoAntes = Infinity, peorSigno = Infinity, peorLinea = 0;
  for (let t = 0; t <= TB.FIN + 1; t += 0.01) {
    const { q, v } = leidos(t);
    // Q = CV en cada cuadro, y la carga nunca baja.
    if (Math.abs(q - B.C * v) > 1e-9) error('Q = CV en ' + t);
    if (q < qAntes || v < vAntes) error('la carga baja en ' + t);
    qAntes = q; vAntes = v;
    // Cada vez más despacio: desde que se cierra el circuito, lo que avanza la carga en cada centésima nunca crece
    // (al cerrar, la corriente arranca de una vez con su valor más alto, como en un circuito de verdad).
    if (t >= TB.INICIO) {
      const paso = cargaB(t + 0.01) - cargaB(t);
      if (paso > pasoAntes + 1e-9) error('la carga se acelera en ' + t);
      pasoAntes = paso;
    }
    // Los signos: los mismos arriba que abajo (es la misma lista), dentro de la placa y sin encimarse.
    const s = signosEn(t);
    if (s.length !== signos(t) || s.length > 6) error('cuántos signos hay en ' + t);
    for (const a of s) if (a.x < B.XC - B.W / 2 + 4 || a.x > B.XC + B.W / 2 - 4) error('un signo sale de la placa en ' + t);
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) peorSigno = Math.min(peorSigno, Math.abs(s[i].x - s[j].x));
    if (s.length !== Math.floor(q / 10 + 1e-9)) error('los signos no cuadran con la carga en ' + t);
  }
  if (peorSigno < 9.5) error(`dos signos se enciman (${r2(peorSigno)} px)`);
  // En reposo, las líneas van separadas igual.
  for (let k = 1; k <= 6; k++) {
    const xs = signosEn(llega(k) + TB.ACOMODO + 0.01).map(a => a.x).sort((a, b) => a - b);
    for (let i = 2; i < xs.length; i++) peorLinea = Math.max(peorLinea, Math.abs((xs[i] - xs[i - 1]) - (xs[1] - xs[0])));
    if (xs.length !== k) error('cuántas líneas hay con ' + 10 * k + ' µC');
    // Justo cuando llega la carga 10k, un electrón entra a la placa de abajo: el camino corrido es un múltiplo de 23 px.
    const D = B.PORMC * cargaB(llega(k));
    if (Math.abs(D - k * B.SEP) > 1e-6) error('el signo no aparece cuando llega el electrón ' + k);
  }
  if (peorLinea > 1e-9) error('las líneas no van separadas igual');
  if (Math.abs(cargaB(TB.FIN_CARGA) - B.QF) > 1e-9 || leidos(TB.FIN).q !== B.QF || leidos(TB.FIN).v !== B.VP) error('no llega a 60 µC y 6 V');
  // Ningún electrón cruza el hueco: el camino no pasa entre las placas.
  for (let p = 0; p <= LARGO; p += 0.5) {
    const [x, y] = enCamino(p);
    if (Math.abs(x - B.XC) < B.W / 2 && y > B.YP1 && y < B.YP2) error('el camino cruza el hueco');
  }
  // Los electrones no se enciman.
  let peorE = Infinity;
  for (let t = TB.INICIO; t <= TB.FIN_CARGA; t += 0.05) {
    const es = electrones(t).filter(e => !e.oculto);
    for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) peorE = Math.min(peorE, Math.hypot(es[i].xy[0] - es[j].xy[0], es[i].xy[1] - es[j].xy[1]));
  }
  if (peorE < 2 * B.RE + 4) error('dos electrones se enciman');
  return { largo: LARGO, electrones: NE, peorSigno: r2(peorSigno), peorElectron: r2(peorE), llegadas: [1, 2, 3, 4, 5, 6].map(k => r2(llega(k))), fin: r2(TB.FIN) };
})();

/* ================================================================
   El dibujo
   ================================================================ */
// El botón «Repetir» y la pantalla de cada escena: la segunda vive en su propio bloque.
function controles(svg, empieza) {
  const raiz = svg.closest('.cec-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
}

// Un signo + o −, de trazos: el + puede perder su raya vertical.
function signo(g, x, y, medio, cls) {
  make('path', { class: cls, d: `M${x - medio},${y}H${x + medio}` }, g);
  return make('path', { class: cls, d: `M${x},${y - medio}V${y + medio}` }, g);
}

function escenaPrueba(svg) {
  const { XQ, Y, RQ, RP, YBASE, YMESA, YCOTA } = A;
  make('path', { class: 'cec-mesa', d: `M14,${YMESA}H466` }, svg);
  // La esfera fija, sobre su soporte.
  make('rect', { class: 'cec-soporte', x: XQ - 2.5, y: Y + RQ - 2, width: 5, height: YBASE - (Y + RQ - 2), rx: 1 }, svg);
  make('rect', { class: 'cec-soporte', x: XQ - 17, y: YBASE, width: 34, height: YMESA - YBASE - 1, rx: 1.5 }, svg);
  make('circle', { class: 'cec-esfera', cx: XQ, cy: Y, r: RQ }, svg);
  make('ellipse', { class: 'cec-brillo', cx: XQ - 6, cy: Y - 6.5, rx: 5.2, ry: 3.5, transform: `rotate(-35 ${XQ - 6} ${Y - 6.5})` }, svg);
  signo(svg, XQ, Y, 6, 'cec-signo');
  letrero({ class: 'cec-lectura', x: XQ, y: Y - RQ - 10, 'text-anchor': 'middle' }, svg, [{ i: 'Q' }, ` = +4${NB}nC`]);
  // La carga de prueba, con su soporte; se mueve entera.
  const gP = make('g', {}, svg);
  make('rect', { class: 'cec-soporte', x: -1.5, y: Y + RP - 1, width: 3, height: YBASE - (Y + RP - 1), rx: 1 }, gP);
  make('rect', { class: 'cec-soporte', x: -11, y: YBASE, width: 22, height: YMESA - YBASE - 1, rx: 1.5 }, gP);
  make('circle', { class: 'cec-prueba', cx: 0, cy: Y, r: RP }, gP);
  const vertical = signo(gP, 0, Y, 3.6, 'cec-signo cec-signo--chico');
  const rotP = letrero({ class: 'cec-lectura', y: Y - RP - 9, 'text-anchor': 'middle' }, svg);
  // La cota de la distancia, de varilla a varilla, y su número.
  const gCota = make('g', {}, svg);
  const cotaLinea = make('path', { class: 'cec-cota', d: 'M0,0' }, gCota);
  const cotaIzq = make('path', { class: 'cec-cota__punta', d: 'M0,0' }, gCota);
  const cotaDer = make('path', { class: 'cec-cota__punta', d: 'M0,0' }, gCota);
  const rotR = letrero({ class: 'cec-rotulo', y: YCOTA - 8, 'text-anchor': 'middle' }, gCota);
  // La flecha de la fuerza y su letra.
  const gF = make('g', { opacity: 0 }, svg);
  const fuerza = flecha(gF, 'cec-flecha', 8);
  const rotF = letrero({ class: 'cec-lectura', y: Y + 4 }, gF, [{ i: 'F' }]);
  // El rótulo de arriba.
  const aviso = letrero({ class: 'cec-lectura', x: A.ANCHO / 2, y: 24, 'text-anchor': 'middle', opacity: 0 }, svg);
  // Abajo: el campo en cada lugar, una fila por parada.
  const leyenda = letrero({ class: 'cec-nombre', x: 24, y: A.YLEYENDA, opacity: 0 }, svg, ['El campo en cada lugar']);
  const filas = DISTANCIAS.map((r, i) => {
    const g = make('g', { opacity: 0 }, svg);
    const y = A.FILAS[i];
    letrero({ class: 'cec-rotulo', x: A.X0 - 12, y: y + 4, 'text-anchor': 'end' }, g, [`a ${r}${NB}cm`]);
    flecha(g, 'cec-flecha', 8).pon(A.X0, y, A.X0 + largo(r));
    letrero({ class: 'cec-lectura', x: A.X0 + largo(r) + 8, y: y + 4 }, g, [{ i: 'E' }, ` = ${enNC(campo(r))}${NB}N/C`]);
    return g;
  });

  function draw(t) {
    const e = estadoA(t);
    set(gP, { transform: `translate(${r2(e.xP)},0)` });
    set(vertical, { opacity: r2(1 - e.k) });
    escribe(rotP, [e.negativa ? MENOS : '+', { i: 'q' }]);
    set(rotP, { x: r2(e.xP) });
    const x1 = XQ + 2.5, x2 = e.xP - 1.5, p = 5;
    set(cotaLinea, { d: `M${r2(x1)},${YCOTA}H${r2(x2)}` });
    set(cotaIzq, { d: `M${r2(x1)},${YCOTA}L${r2(x1 + p)},${YCOTA - 2.6}L${r2(x1 + p)},${YCOTA + 2.6}Z` });
    set(cotaDer, { d: `M${r2(x2)},${YCOTA}L${r2(x2 - p)},${YCOTA - 2.6}L${r2(x2 - p)},${YCOTA + 2.6}Z` });
    escribe(rotR, [{ i: 'r' }, ` = ${Math.round(e.r)}${NB}cm`]);
    set(rotR, { x: r2((x1 + x2) / 2) });
    set(gCota, { opacity: r2(e.cota) });
    fuerza.pon(e.f[0], Y, e.f[1]);
    set(rotF, e.negativa ? { x: r2(e.f[1] - 6), 'text-anchor': 'end' } : { x: r2(e.f[1] + 6), 'text-anchor': 'start' });
    set(gF, { opacity: r2(e.opFlecha) });
    escribe(aviso, PARADAS[e.parada]);
    set(aviso, { opacity: r2(e.rot) });
    set(leyenda, { opacity: r2(e.filas[0]) });
    filas.forEach((g, i) => set(g, { opacity: r2(e.filas[i]) }));
  }

  let t = 0;
  function empieza() { t = reducedMotion.matches ? QUIETA_A : 0; draw(t); }
  controles(svg, empieza);
  empieza();
  return {
    // Después del último paso, la escena se queda en su cuadro final: no hay nada a medio camino.
    update(dt) { if (t <= PA.FIN + 0.1) { t += dt; draw(t); } },
    still() { t = QUIETA_A; draw(t); }
  };
}

function escenaCondensador(svg) {
  const { XB, YMAS, YMENOS, YT, YB, XC, YP1, YP2, W, G, LLAVE } = B;
  // Los cables, con huecos donde van la pila y el interruptor.
  const cables = [
    [[XC, YP1 - G / 2], [XC, YT], [LLAVE[1], YT]],
    [[LLAVE[0], YT], [XB, YT], [XB, YMAS]],
    [[XB, YMENOS], [XB, YB], [XC, YB], [XC, YP2 + G / 2]]
  ];
  for (const c of cables) make('path', { class: 'cec-cable', d: 'M' + c.map(p => p.join(',')).join('L') }, svg);
  // La pila: la placa larga es el +.
  make('path', { class: 'cec-placa', d: `M${XB - 14},${YMAS}H${XB + 14}` }, svg);
  make('path', { class: 'cec-placa cec-placa--corta', d: `M${XB - 7},${YMENOS}H${XB + 7}` }, svg);
  letrero({ class: 'cec-signo-texto', x: XB - 22, y: YMAS + 4, 'text-anchor': 'middle' }, svg, ['+']);
  letrero({ class: 'cec-signo-texto', x: XB - 22, y: YMENOS + 4, 'text-anchor': 'middle' }, svg, [MENOS]);
  letrero({ class: 'cec-nombre', x: XB + 22, y: (YMAS + YMENOS) / 2 + 4 }, svg, [`pila de ${B.VP}${NB}V`]);
  // El interruptor: dos contactos y la cuchilla.
  const hoja = make('path', { class: 'cec-cuchilla', d: 'M0,0' }, svg);
  for (const x of LLAVE) make('circle', { class: 'cec-contacto', cx: x, cy: YT, r: 2.5 }, svg);
  letrero({ class: 'cec-nombre', x: (LLAVE[0] + LLAVE[1]) / 2, y: YT + 18, 'text-anchor': 'middle' }, svg, ['interruptor']);
  // Las placas del condensador.
  make('rect', { class: 'cec-lamina', x: XC - W / 2, y: YP1 - G / 2, width: W, height: G, rx: 1 }, svg);
  make('rect', { class: 'cec-lamina', x: XC - W / 2, y: YP2 - G / 2, width: W, height: G, rx: 1 }, svg);
  // Seis lugares por placa: un + arriba, un − abajo y la línea del campo entre los dos.
  const yMas = YP1 + G / 2 + 7, yMenos = YP2 - G / 2 - 7;
  const lugares = Array.from({ length: 6 }, () => {
    const g = make('g', { opacity: 0 }, svg);
    const mas = make('g', {}, g);
    signo(mas, 0, yMas, 4, 'cec-carga');
    const menos = make('g', {}, g);
    make('path', { class: 'cec-carga', d: `M-4,${yMenos}H4` }, menos);
    const linea = flechaV(make('g', {}, g), 'cec-linea', 6);
    linea.pon(0, yMas + 9, yMenos - 9);
    return g;
  });
  // Los electrones.
  const gE = make('g', { opacity: 0 }, svg);
  const puntos = Array.from({ length: NE }, () => make('circle', { class: 'cec-electron', r: B.RE, cx: 0, cy: 0 }, gE));
  // Los letreros: el condensador y lo que marca.
  const xL = XC + W / 2 + 16;
  letrero({ class: 'cec-nombre', x: xL, y: 134 }, svg, [{ i: 'C' }, ` = ${B.C}${NB}µF`]);
  const rotV = letrero({ class: 'cec-lectura', x: xL, y: 154 }, svg);
  const rotQ = letrero({ class: 'cec-lectura', x: xL, y: 174 }, svg);
  const aviso = letrero({ class: 'cec-lectura', x: B.ANCHO / 2, y: 30, 'text-anchor': 'middle' }, svg);

  function draw(t) {
    const [[x0, y0], [x1, y1]] = cuchilla(anguloB(t));
    set(hoja, { d: `M${x0},${y0}L${r2(x1)},${r2(y1)}` });
    const s = signosEn(t);
    lugares.forEach((g, id) => {
      const a = s.find(b => b.id === id);
      set(g, a ? { opacity: r2(a.op), transform: `translate(${r2(a.x)},0)` } : { opacity: 0 });
    });
    const es = electrones(t);
    es.forEach((e, i) => set(puntos[i], { cx: r2(e.xy[0]), cy: r2(e.xy[1]), opacity: e.oculto ? 0 : 1 }));
    set(gE, { opacity: r2(opElectrones(t)) });
    const { q, v } = leidos(t);
    escribe(rotV, [{ i: 'V' }, ` = ${enV(v)}${NB}V`]);
    escribe(rotQ, [{ i: 'Q' }, ` = ${q}${NB}µC`]);
    const a = avisoB(t);
    escribe(aviso, AVISOS[a.cual]);
    set(aviso, { opacity: r2(a.op) });
  }

  let t = 0;
  function empieza() { t = reducedMotion.matches ? QUIETA_B : 0; draw(t); }
  controles(svg, empieza);
  empieza();
  return {
    update(dt) { if (t <= TB.FIN + 0.1) { t += dt; draw(t); } },
    still() { t = QUIETA_B; draw(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { prueba: escenaPrueba, condensador: escenaCondensador };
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
window.__campoCondensadores = {
  A, PA, DUR_A, QUIETA_A, PARADAS, PRUEBA_A, estadoA, campo, largo,
  B, TB, QUIETA_B, PRUEBA_B, cargaB, leidos, signos, signosEn, llega, electrones, CAMINO, LARGO, NE, AVISOS, avisoB, plano
};
