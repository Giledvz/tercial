/* Escenas de «Los circuitos de resistencias» (Física, semana 27). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando está a la vista y, con movimiento
   reducido, dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve
   a empezar. Este módulo atiende dos escenas: data-escena-fisica="serie-paralelo" y data-escena-fisica="interruptor".

   Las dos muestran los mismos dos circuitos, lado a lado: una batería de coche, de 12 V, con dos resistencias,
   R₁ = 2 Ω y R₂ = 6 Ω (resistencias de verdad, no focos: la de un foco no se queda fija).
   · A la izquierda, en serie (R₁ arriba, R₂ a la derecha): R_e = 2 + 6 = 8 Ω, I = 12/8 = 1.5 A por todo el
     circuito, V₁ = 1.5 × 2 = 3 V y V₂ = 1.5 × 6 = 9 V; 3 + 9 = 12 V, el voltaje de la batería.
   · A la derecha, en paralelo (cada una en su rama, entre los mismos dos nodos): las dos tienen los 12 V;
     I₁ = 12/2 = 6 A, I₂ = 12/6 = 2 A, I = 6 + 2 = 8 A y R_e = 12/8 = 1.5 Ω = 2 × 6/(2 + 6), menor que la menor.
   Los puntos son electrones, como en Corriente y magnetismo: fuera de la batería van del − al + (salen por la placa
   corta, abajo, y regresan por la larga, arriba); dentro de la batería, de las resistencias y del interruptor se
   ocultan. En todo el cable van igual de juntos (uno cada 20 px), así que su rapidez es proporcional a la corriente:
   5 px/s por ampere. En serie, 7.5 px/s en todo el circuito; en paralelo, 40 px/s en la línea de la batería,
   30 px/s en la rama de R₁ y 10 px/s en la de R₂.
   En el nodo de abajo, de cada 4 electrones que llegan, 3 suben por R₁ y 1 sigue hacia R₂ (6 A contra 2 A), y en
   el de arriba se vuelven a juntar. Ningún electrón aparece ni desaparece: la línea de la batería mide 280 px, la
   rama de R₁ 150 px y la de R₂ 310 px, de modo que cada electrón que llega al nodo de arriba ocupa justo un lugar
   libre de la fila que va a la batería, que sigue pareja (ver «Se comprueba al cargar»).

   ---------------- En serie y en paralelo ----------------
   Pasos: 1 s quieto; corre el de serie; a los 2 s aparecen sus lecturas (el voltaje y la corriente de cada
   resistencia, y junto a la batería, la corriente total). El de paralelo espera tenue y aparece a los 9 s; su
   corriente empieza a los 10 s y sus lecturas, a los 11 s. Luego los dos siguen corriendo.

   ---------------- El interruptor ----------------
   Los mismos dos circuitos, con un interruptor en el camino de R₂ (en el cable de abajo), cerrado, con sus
   corrientes (no se anotan voltajes). A los 5.2 s los dos se abren: en serie todo se detiene, 0 A; en paralelo, la
   rama de R₂ se queda en 0 A y la de R₁ sigue igual, con 6 A, así que la total baja de 8 A a 6 A.
   Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.6) => clamp((t - desde) / dura);
const suave = x => (1 - Math.cos(Math.PI * clamp(x))) / 2;
const mod = (a, b) => ((a % b) + b) % b;
const NB = ' ';

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}

/* ==================================================================
   Los números: la batería y las dos resistencias
   ================================================================== */
const V = 12, R1 = 2, R2 = 6;
const SERIE = (() => { const Re = R1 + R2, I = V / Re; return { Re, I, V1: I * R1, V2: I * R2 }; })();
const PARALELO = (() => { const I1 = V / R1, I2 = V / R2, I = I1 + I2; return { I1, I2, I, Re: V / I }; })();
const fmt = v => String(Math.round(v * 100) / 100);
const con = (v, u) => fmt(v) + NB + u;

/* ==================================================================
   El dibujo: los dos circuitos, en un cuadro de 480 × 300
   ================================================================== */
const C = {
  YT: 75, YB: 225,          // el cable de arriba y el de abajo
  MAS: 144, MENOS: 156,     // la placa larga (+) y la corta (−) de cada batería
  K: 5,                     // px/s por ampere
  SEP: 20,                  // px de cable entre electrón y electrón
  RADIO: 2.2,
  ZZ: 8                     // lo que sobresale el zigzag de una resistencia
};
// En serie: la batería en x = 40; R₁ en el cable de arriba (x de 90 a 150) y R₂ en el de la derecha (y de 120 a
// 180); el interruptor, en el cable de abajo (x de 150 a 174).
const S = { XB: 40, XR: 200, R1: [90, 150], R2: [120, 180], LLAVE: [150, 174] };
// En paralelo: la batería en x = 262; la rama de R₁ en x = 327 y la de R₂ en x = 407, las dos con su resistencia de
// y = 120 a 180; el interruptor, en el tramo de abajo que sólo es de la rama de R₂ (x de 355 a 379).
const P = { XB: 262, X1: 327, X2: 407, R1: [120, 180], R2: [120, 180], LLAVE: [355, 379] };

// Los caminos de los electrones, en el sentido en que van.
const LAZO_S = [[S.XB, C.YT], [S.XB, C.YB], [S.XR, C.YB], [S.XR, C.YT], [S.XB, C.YT]];
const LINEA = [[P.X1, C.YT], [P.XB, C.YT], [P.XB, C.YB], [P.X1, C.YB]];   // del nodo de arriba, por la batería, al de abajo
const RAMA1 = [[P.X1, C.YB], [P.X1, C.YT]];
const RAMA2 = [[P.X1, C.YB], [P.X2, C.YB], [P.X2, C.YT], [P.X1, C.YT]];
const CAMINOS = { S: LAZO_S, M: LINEA, B1: RAMA1, B2: RAMA2 };
const largo = pts => pts.slice(1).reduce((L, p, i) => L + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
function punto(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    if (s <= L || i === pts.length - 1) { const f = clamp(s / L); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; }
    s -= L;
  }
  return pts[pts.length - 1];
}
const LS = largo(LAZO_S), LM = largo(LINEA), L1 = largo(RAMA1), L2 = largo(RAMA2);

// Las rapideces y los tiempos.
const VS = C.K * SERIE.I, VM = C.K * PARALELO.I, V1 = C.K * PARALELO.I1, V2 = C.K * PARALELO.I2;
const DT = C.SEP / VM;            // cada cuánto llega un electrón al nodo de abajo (0.5 s)
const T1 = L1 / V1, T2 = L2 / V2;  // lo que tarda en cruzar cada rama (5 s y 31 s)
const NM = Math.round(LM / C.SEP); // los electrones de la línea de la batería (14)
const CADA = Math.round(PARALELO.I / PARALELO.I2);   // de cada 4 que llegan, 1 va a R₂

// Dónde se ocultan los electrones: dentro de la batería, de cada resistencia y del interruptor (con la holgura de
// su radio y del grueso de la pieza).
const caja = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
const OCULTO = {
  S: [caja(S.XB - 3, C.MAS - 5, S.XB + 3, C.MENOS + 5), caja(S.R1[0] - 4, C.YT - 3, S.R1[1] + 4, C.YT + 3),
    caja(S.XR - 3, S.R2[0] - 4, S.XR + 3, S.R2[1] + 4)],
  P: [caja(P.XB - 3, C.MAS - 5, P.XB + 3, C.MENOS + 5), caja(P.X1 - 3, P.R1[0] - 4, P.X1 + 3, P.R1[1] + 4),
    caja(P.X2 - 3, P.R2[0] - 4, P.X2 + 3, P.R2[1] + 4)],
  llaveS: caja(S.LLAVE[0] - 5, C.YB - 3, S.LLAVE[1] + 5, C.YB + 3),
  llaveP: caja(P.LLAVE[0] - 5, C.YB - 3, P.LLAVE[1] + 5, C.YB + 3)
};
const adentro = (c, [x, y]) => x >= c.x0 - 1e-9 && x <= c.x1 + 1e-9 && y >= c.y0 - 1e-9 && y <= c.y1 + 1e-9;

/* ---------------- Dónde está cada electrón ----------------
   En serie: 31 electrones, uno cada 20 px de los 620 px del lazo, que avanzan juntos a VS.
   En paralelo, tras correr u segundos: el electrón n llega al nodo de abajo a los n·DT s. Los que todavía no llegan
   (los 14 siguientes) van por la línea de la batería, a 280 − VM·(n·DT − u) px de su principio; los que ya llegaron
   van por su rama (la de R₂ si n es múltiplo de 4; si no, la de R₁) hasta que la cruzan. Al salir de la rama, el
   electrón n vuelve a la línea como el n + 24 (por R₁) o el n + 76 (por R₂): son los mismos 37 electrones. */
function enSerie(u) {
  const out = [];
  for (let j = 0; j < Math.round(LS / C.SEP); j++) out.push({ tramo: 'S', s: mod(VS * u + j * C.SEP, LS) });
  return out;
}
function enParalelo(u) {
  const k = u / DT, ahora = Math.floor(k + 1e-9), out = [];
  for (let n = ahora + 1; n <= ahora + NM; n++) out.push({ tramo: 'M', s: LM - VM * (n - k) * DT });
  for (let n = ahora; n > ahora - Math.ceil(T2 / DT) - 1; n--) {
    const r2a = mod(n, CADA) === 0, d = (k - n) * DT;
    if (d < (r2a ? T2 : T1) - 1e-9) out.push({ tramo: r2a ? 'B2' : 'B1', s: Math.max(0, (r2a ? V2 : V1) * d) });
  }
  return out;
}
const xy = e => punto(CAMINOS[e.tramo], e.s);

/* ==================================================================
   Los horarios
   ================================================================== */
const A = { S_ON: 1, S_LEE: 2, P_ENTRA: 9, P_ON: 10, P_LEE: 11, QUIETO: 13 };
const B = { ABRE: 5.2, GIRA: 0.5, ANGULO: 30, QUIETO: 9 };
const uSerieA = t => Math.max(0, t - A.S_ON);
const uParaleloA = t => Math.max(0, t - A.P_ON);
const tenueA = t => 0.25 + 0.75 * sube(t, A.P_ENTRA);

function electronesA(t) {
  return {
    S: enSerie(uSerieA(t)).map(e => ({ ...e, p: xy(e) })),
    P: enParalelo(uParaleloA(t)).map(e => ({ ...e, p: xy(e) }))
  };
}
// Con el interruptor: hasta que se abre, los dos corren; luego el de serie se detiene, y en el de paralelo la rama
// de R₂ se queda quieta y la línea con la rama de R₁, un solo lazo de 430 px, sigue a 30 px/s (6 A).
function electronesB(t) {
  const u = Math.min(t, B.ABRE), S0 = enSerie(u).map(e => ({ ...e, p: xy(e) }));
  let P0 = enParalelo(u);
  if (t > B.ABRE) {
    const corre = V1 * (t - B.ABRE), LL = L1 + LM;
    P0 = P0.map(e => {
      if (e.tramo === 'B2') return e;
      const sg = mod((e.tramo === 'B1' ? e.s : L1 + e.s) + corre, LL);
      return sg < L1 ? { tramo: 'B1', s: sg } : { tramo: 'M', s: sg - L1 };
    });
  }
  return { S: S0, P: P0.map(e => ({ ...e, p: xy(e) })) };
}
const anguloB = t => B.ANGULO * suave(sube(t, B.ABRE, B.GIRA));
// La corriente de cada tramo, para las pruebas: en A, según quién ya corre; en B, según el interruptor.
function corrientes(escena, t) {
  if (escena === 'A') return { S: t >= A.S_ON ? SERIE.I : 0, M: t >= A.P_ON ? PARALELO.I : 0, B1: t >= A.P_ON ? PARALELO.I1 : 0, B2: t >= A.P_ON ? PARALELO.I2 : 0 };
  const abierto = t >= B.ABRE;
  return { S: abierto ? 0 : SERIE.I, M: abierto ? PARALELO.I1 : PARALELO.I, B1: PARALELO.I1, B2: abierto ? 0 : PARALELO.I2 };
}

/* ---------------- Los letreros ----------------
   Cada uno: x, y (línea base), ancla, el texto (o un nombre con subíndice: R₁ = 2 Ω), su clase, su opacidad y de qué
   lado está (S o P: los del paralelo van en su grupo, que en A está tenue hasta que le toca). */
const nombre = (sub, ohms) => ({ base: 'R', sub, resto: ' = ' + con(ohms, 'Ω') });
function fijos() {
  return [
    { x: 120, y: 262, a: 'middle', txt: 'En serie', clase: 'cr-titulo', lado: 'S' },
    { x: S.XB - 22, y: C.MAS, a: 'middle', txt: '+', clase: 'cr-signo', lado: 'S' },
    { x: S.XB - 22, y: C.MENOS + 8, a: 'middle', txt: '−', clase: 'cr-signo', lado: 'S' },
    { x: S.XB + 20, y: 146, a: 'start', txt: con(V, 'V'), clase: 'cr-lectura', lado: 'S' },
    { x: (S.R1[0] + S.R1[1]) / 2, y: 55, a: 'middle', ...nombre('1', R1), clase: 'cr-nombre', lado: 'S' },
    { x: (P.XB + P.X2) / 2, y: 262, a: 'middle', txt: 'En paralelo', clase: 'cr-titulo', lado: 'P' },
    { x: P.XB - 22, y: C.MAS, a: 'middle', txt: '+', clase: 'cr-signo', lado: 'P' },
    { x: P.XB - 22, y: C.MENOS + 8, a: 'middle', txt: '−', clase: 'cr-signo', lado: 'P' },
    { x: P.XB + 20, y: 146, a: 'start', txt: con(V, 'V'), clase: 'cr-lectura', lado: 'P' }
  ];
}
function letrerosA(t) {
  const s = sube(t, A.S_LEE), p = sube(t, A.P_LEE);
  return [
    ...fijos().map(l => ({ ...l, op: 1 })),
    { x: S.XB + 20, y: 164, a: 'start', txt: con(SERIE.I, 'A'), clase: 'cr-lectura', lado: 'S', op: s },
    { x: 120, y: 101, a: 'middle', txt: con(SERIE.V1, 'V'), clase: 'cr-lectura', lado: 'S', op: s },
    { x: 120, y: 116, a: 'middle', txt: con(SERIE.I, 'A'), clase: 'cr-lectura', lado: 'S', op: s },
    { x: S.XR - 12, y: 132, a: 'end', ...nombre('2', R2), clase: 'cr-nombre', lado: 'S', op: 1 },
    { x: S.XR - 12, y: 151, a: 'end', txt: con(SERIE.V2, 'V'), clase: 'cr-lectura', lado: 'S', op: s },
    { x: S.XR - 12, y: 169, a: 'end', txt: con(SERIE.I, 'A'), clase: 'cr-lectura', lado: 'S', op: s },
    { x: P.XB + 20, y: 164, a: 'start', txt: con(PARALELO.I, 'A'), clase: 'cr-lectura', lado: 'P', op: p },
    { x: P.X1 + 14, y: 132, a: 'start', ...nombre('1', R1), clase: 'cr-nombre', lado: 'P', op: 1 },
    { x: P.X1 + 14, y: 151, a: 'start', txt: con(V, 'V'), clase: 'cr-lectura', lado: 'P', op: p },
    { x: P.X1 + 14, y: 169, a: 'start', txt: con(PARALELO.I1, 'A'), clase: 'cr-lectura', lado: 'P', op: p },
    { x: P.X2 + 14, y: 132, a: 'start', ...nombre('2', R2), clase: 'cr-nombre', lado: 'P', op: 1 },
    { x: P.X2 + 14, y: 151, a: 'start', txt: con(V, 'V'), clase: 'cr-lectura', lado: 'P', op: p },
    { x: P.X2 + 14, y: 169, a: 'start', txt: con(PARALELO.I2, 'A'), clase: 'cr-lectura', lado: 'P', op: p }
  ];
}
// En B sólo se anotan las corrientes. Las que cambian al abrir se desvanecen (0.3 s) y vuelven con su valor nuevo.
function cambia(t, antes, despues) {
  if (antes === despues) return { txt: antes, op: 1 };
  return t < B.ABRE + 0.3 ? { txt: antes, op: 1 - sube(t, B.ABRE, 0.3) } : { txt: despues, op: sube(t, B.ABRE + 0.3, 0.3) };
}
function letrerosB(t) {
  const iS = cambia(t, con(SERIE.I, 'A'), con(0, 'A')), iP = cambia(t, con(PARALELO.I, 'A'), con(PARALELO.I1, 'A'));
  const i1 = cambia(t, con(PARALELO.I1, 'A'), con(PARALELO.I1, 'A')), i2 = cambia(t, con(PARALELO.I2, 'A'), con(0, 'A'));
  return [
    ...fijos().map(l => ({ ...l, op: 1 })),
    { x: S.XB + 20, y: 164, a: 'start', ...iS, clase: 'cr-lectura', lado: 'S' },
    { x: 120, y: 101, a: 'middle', ...iS, clase: 'cr-lectura', lado: 'S' },
    { x: S.XR - 12, y: 142, a: 'end', ...nombre('2', R2), clase: 'cr-nombre', lado: 'S', op: 1 },
    { x: S.XR - 12, y: 161, a: 'end', ...iS, clase: 'cr-lectura', lado: 'S' },
    { x: P.XB + 20, y: 164, a: 'start', ...iP, clase: 'cr-lectura', lado: 'P' },
    { x: P.X1 + 14, y: 142, a: 'start', ...nombre('1', R1), clase: 'cr-nombre', lado: 'P', op: 1 },
    { x: P.X1 + 14, y: 161, a: 'start', ...i1, clase: 'cr-lectura', lado: 'P' },
    { x: P.X2 + 14, y: 142, a: 'start', ...nombre('2', R2), clase: 'cr-nombre', lado: 'P', op: 1 },
    { x: P.X2 + 14, y: 161, a: 'start', ...i2, clase: 'cr-lectura', lado: 'P' }
  ];
}
const textoDe = l => (l.base ? l.base + l.sub + l.resto : l.txt);

/* ==================================================================
   Las piezas: cables, baterías, resistencias, nodos e interruptores
   ================================================================== */
function zigzag(x0, y0, x1, y1) {
  // De (x0, y0) a (x1, y1), horizontal o vertical: 6 picos de ±8 px, como en Corriente y magnetismo. Los picos avanzan
  // hacia (x1, y1) aunque el tramo se dibuje de derecha a izquierda o de abajo arriba (sg): nunca se salen del tramo.
  const h = y0 === y1, L = h ? x1 - x0 : y1 - y0, sg = Math.sign(L), paso = (Math.abs(L) - 10) / 5;
  let d = `M${x0},${y0}`;
  for (let k = 0; k < 6; k++) {
    const a = sg * (5 + paso * k), o = k % 2 ? C.ZZ : -C.ZZ;
    d += h ? `L${r2(x0 + a)},${y0 + o}` : `L${x0 + o},${r2(y0 + a)}`;
  }
  return d + `L${x1},${y1}`;
}
// Los tramos de cable de cada circuito (con huecos donde van la batería, las resistencias y el interruptor).
function cablesS(conLlave) {
  const abajo = conLlave ? [[[S.XR, S.R2[1]], [S.XR, C.YB], [S.LLAVE[1], C.YB]], [[S.LLAVE[0], C.YB], [S.XB, C.YB], [S.XB, C.MENOS]]]
    : [[[S.XR, S.R2[1]], [S.XR, C.YB], [S.XB, C.YB], [S.XB, C.MENOS]]];
  return [[[S.XB, C.MAS], [S.XB, C.YT], [S.R1[0], C.YT]], [[S.R1[1], C.YT], [S.XR, C.YT], [S.XR, S.R2[0]]], ...abajo];
}
function cablesP(conLlave) {
  const abajo = conLlave ? [[[P.X2, P.R2[1]], [P.X2, C.YB], [P.LLAVE[1], C.YB]], [[P.LLAVE[0], C.YB], [P.XB, C.YB], [P.XB, C.MENOS]]]
    : [[[P.X2, P.R2[1]], [P.X2, C.YB], [P.XB, C.YB], [P.XB, C.MENOS]]];
  return [[[P.XB, C.MAS], [P.XB, C.YT], [P.X2, C.YT], [P.X2, P.R2[0]]], [[P.X1, C.YT], [P.X1, P.R1[0]]],
    [[P.X1, P.R1[1]], [P.X1, C.YB]], ...abajo];
}
const zigzagsS = () => [zigzag(S.R1[1], C.YT, S.R1[0], C.YT), zigzag(S.XR, S.R2[1], S.XR, S.R2[0])];
const zigzagsP = () => [zigzag(P.X1, P.R1[1], P.X1, P.R1[0]), zigzag(P.X2, P.R2[1], P.X2, P.R2[0])];
const NODOS = [[P.X1, C.YT], [P.X1, C.YB]];
// La cuchilla del interruptor gira sobre su contacto de la izquierda; cerrada, toca el de la derecha.
function cuchilla(llave, grados) {
  const a = grados * Math.PI / 180, L = llave[1] - llave[0];
  return [[llave[0], C.YB], [llave[0] + L * Math.cos(a), C.YB - L * Math.sin(a)]];
}

function circuito(svg, lado, conLlave) {
  const g = make('g', { class: 'cr-lado' }, svg);
  const X = lado === 'S' ? S.XB : P.XB;
  for (const c of lado === 'S' ? cablesS(conLlave) : cablesP(conLlave)) make('path', { class: 'cr-cable', d: 'M' + c.map(p => p.join(',')).join('L') }, g);
  for (const d of lado === 'S' ? zigzagsS() : zigzagsP()) make('path', { class: 'cr-zigzag', d }, g);
  make('path', { class: 'cr-placa', d: `M${X - 14},${C.MAS}H${X + 14}` }, g);
  make('path', { class: 'cr-placa cr-placa--corta', d: `M${X - 7},${C.MENOS}H${X + 7}` }, g);
  if (lado === 'P') for (const [x, y] of NODOS) make('circle', { class: 'cr-nodo', cx: x, cy: y, r: 3 }, g);
  let hoja = null;
  if (conLlave) {
    const llave = lado === 'S' ? S.LLAVE : P.LLAVE;
    hoja = make('path', { class: 'cr-cuchilla', d: 'M0,0' }, g);
    for (const x of llave) make('circle', { class: 'cr-contacto', cx: x, cy: C.YB, r: 2.5 }, g);
  }
  const ge = make('g', {}, g);
  const n = lado === 'S' ? Math.round(LS / C.SEP) : NM + Math.round((L1 + L2) / C.SEP);
  const puntos = Array.from({ length: n }, () => make('circle', { class: 'cr-electron', r: C.RADIO, cx: 0, cy: 0 }, ge));
  const gl = make('g', {}, g);
  return { g, hoja, puntos, gl, lado };
}
function letrero(l, parent) {
  const t = make('text', { class: l.clase, x: l.x, y: l.y, 'text-anchor': l.a }, parent);
  if (l.base) {
    t.appendChild(document.createTextNode(l.base));
    make('tspan', { class: 'cr-sub', dy: 3 }, t).textContent = l.sub;
    make('tspan', { dy: -3 }, t).textContent = l.resto;
  } else t.textContent = l.txt;
  return t;
}

function escena(svg, cual) {
  const conLlave = cual === 'B';
  const lados = { S: circuito(svg, 'S', conLlave), P: circuito(svg, 'P', conLlave) };
  const leer = cual === 'A' ? letrerosA : letrerosB;
  const nodos = leer(0).map(l => letrero(l, lados[l.lado].gl));
  const ocultos = {
    S: conLlave ? [...OCULTO.S, OCULTO.llaveS] : OCULTO.S,
    P: conLlave ? [...OCULTO.P, OCULTO.llaveP] : OCULTO.P
  };
  function draw(t) {
    const es = cual === 'A' ? electronesA(t) : electronesB(t);
    for (const lado of ['S', 'P']) {
      lados[lado].puntos.forEach((c, i) => {
        const e = es[lado][i];
        if (!e) { set(c, { opacity: 0 }); return; }
        set(c, { cx: e.p[0], cy: e.p[1], opacity: ocultos[lado].some(z => adentro(z, e.p)) ? 0 : 1 });
      });
    }
    if (cual === 'A') set(lados.P.g, { opacity: r2(tenueA(t)) });
    else for (const lado of ['S', 'P']) {
      const [[x0, y0], [x1, y1]] = cuchilla(lado === 'S' ? S.LLAVE : P.LLAVE, anguloB(t));
      set(lados[lado].hoja, { d: `M${x0},${y0}L${r2(x1)},${r2(y1)}` });
    }
    leer(t).forEach((l, i) => {
      if (!l.base && nodos[i].textContent !== l.txt) nodos[i].textContent = l.txt;
      set(nodos[i], { opacity: r2(l.op) });
    });
  }
  return relojContinuo(svg, cual === 'A' ? A.QUIETO : B.QUIETO, draw);
}

/* ---------------- Reloj de cada escena ---------------- */
function enganches(svg, empieza) {
  const raiz = svg.closest('.cr-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
}
function relojContinuo(svg, quieto, draw) {
  let t = 0;
  function empieza() { t = reducedMotion.matches ? quieto : 0; draw(t); }
  enganches(svg, empieza);
  empieza();
  return {
    update(dt) { t += dt; draw(t); },
    still() { t = quieto; draw(t); }
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
// Lo que mide un letrero, en px de la escena, con la letra del celular (13 px), la más grande que usa: las letras
// y las cifras miden unos 0.6 em; el espacio y los signos angostos, 0.3 (el subíndice se cuenta como letra entera).
const FS = 13;
const anchoDe = s => [...s].reduce((w, ch) => w + (/[\s,.:; ]/.test(ch) ? 0.3 : 0.6), 0) * FS;
function cajaTexto(x, y, txt, ancla = 'start') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.22 * FS + (/[₁₂]|R\d/.test(txt) ? 3 : 0), txt };
}
const seEncima = (a, b, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;
const dentroDelCuadro = c => c.x0 >= 0 && c.x1 <= 480 && c.y0 >= 0 && c.y1 <= 300;
function toca(seg, c, m = 1.5) {
  const [x0, y0, x1, y1] = seg, k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5));
  for (let i = 0; i <= k; i++) {
    const x = x0 + (x1 - x0) * i / k, y = y0 + (y1 - y0) * i / k;
    if (x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m) return true;
  }
  return false;
}
const segmentos = linea => linea.slice(1).map((p, i) => [...linea[i], ...p]);

const PRUEBA = (() => {
  const error = msg => { throw new Error('circuitos-resistencias: ' + msg); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // Las cuentas de la lección: en serie, R_e = R₁ + R₂, la misma corriente y los voltajes que suman el de la batería;
  // en paralelo, el mismo voltaje, las corrientes que suman la total y R_e = R₁R₂/(R₁ + R₂), menor que la menor.
  if (!cerca(SERIE.Re, 8) || !cerca(SERIE.I, 1.5) || !cerca(SERIE.V1, 3) || !cerca(SERIE.V2, 9)) error('la serie no da 8 Ω, 1.5 A, 3 V y 9 V');
  if (!cerca(SERIE.V1 + SERIE.V2, V) || !cerca(SERIE.I * SERIE.Re, V)) error('en serie los voltajes no suman el de la batería');
  if (!cerca(PARALELO.I1, 6) || !cerca(PARALELO.I2, 2) || !cerca(PARALELO.I, 8) || !cerca(PARALELO.Re, 1.5)) error('el paralelo no da 6 A, 2 A, 8 A y 1.5 Ω');
  if (!cerca(PARALELO.Re, R1 * R2 / (R1 + R2)) || !(PARALELO.Re < Math.min(R1, R2))) error('en paralelo R_e no es producto entre suma o no es menor que la menor');
  if (!cerca(PARALELO.I1 * R1, V) || !cerca(PARALELO.I2 * R2, V)) error('en paralelo cada rama no tiene el voltaje de la batería');
  // Las rapideces, proporcionales a la corriente, y los largos que hacen que ningún electrón aparezca ni desaparezca:
  // los lazos, múltiplos de 20 px; el que sale de la rama de R₁ cae en un lugar de la fila (280 + 40 × 5 = 480, múltiplo
  // de 20), y el que sale de la de R₂, 4·13 lugares después (31 s − 5 s = 26 s = 52 llegadas): el lugar que dejó libre.
  if (!cerca(VS, 7.5) || !cerca(VM, 40) || !cerca(V1, 30) || !cerca(V2, 10)) error('las rapideces no son 5 px/s por ampere');
  if (!cerca(V1 + V2, VM)) error('lo que entra al nodo no es lo que sale');
  if (!cerca(LS, 620) || !cerca(LM, 280) || !cerca(L1, 150) || !cerca(L2, 310)) error('los caminos no miden lo que dicen');
  if (!cerca(mod(LS, C.SEP), 0) || !cerca(mod(LM, C.SEP), 0) || !cerca(mod(LM + VM * T1, C.SEP), 0)) error('la fila de electrones no cierra pareja');
  const salto = (T2 - T1) / DT;
  if (!cerca(salto, Math.round(salto)) || mod(Math.round(salto), CADA) !== 0) error('los que salen de la rama de R₂ no caen en los lugares libres');
  // Con los electrones mismos, de centésima en centésima: siempre son 37 en el paralelo; cada uno, a la centésima
  // siguiente, está donde lo deja su rapidez (o al otro lado de un nodo), y ninguno se encima con otro.
  const total = NM + Math.round((L1 + L2) / C.SEP);
  const h = 0.01;
  const avanza = (e, dt) => {
    const v = { M: VM, B1: V1, B2: V2 }[e.tramo], L = { M: LM, B1: L1, B2: L2 }[e.tramo], s = e.s + v * dt;
    if (s < L - 1e-9) return [{ tramo: e.tramo, s }];
    const resto = (s - L) / v;   // el tiempo que le sobra al cruzar el nodo
    if (e.tramo === 'M') return [{ tramo: 'B1', s: V1 * resto }, { tramo: 'B2', s: V2 * resto }];
    return [{ tramo: 'M', s: VM * resto }];
  };
  let peorDist = Infinity;
  for (let u = 0; u < 64; u += 0.05) {
    const a = enParalelo(u), b = enParalelo(u + h);
    if (a.length !== total || b.length !== total) error(`en paralelo hay ${a.length} electrones y no ${total}`);
    const usados = new Set();
    for (const e of a) {
      const i = b.findIndex((f, j) => !usados.has(j) && avanza(e, h).some(g => g.tramo === f.tramo && cerca(g.s, f.s, 1e-6)));
      if (i < 0) error(`a los ${r2(u)} s un electrón no sigue su camino`);
      usados.add(i);
    }
    if (u < 2.05) for (let w = u; w < u + 0.05; w += 0.005) {
      const pts = enParalelo(w).map(xy);
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) peorDist = Math.min(peorDist, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
    }
  }
  if (!(peorDist >= 2 * C.RADIO + 0.4)) error(`dos electrones se enciman (${r2(peorDist)} px)`);
  // En la rama de R₁ pasan 3 de cada 4: en 40 s, 60 por R₁ y 20 por R₂.
  const cuenta = { B1: 0, B2: 0 };
  for (let n = 0; n < 80; n++) cuenta[mod(n, CADA) === 0 ? 'B2' : 'B1']++;
  if (cuenta.B1 * PARALELO.I2 !== cuenta.B2 * PARALELO.I1) error('los electrones no se reparten como las corrientes');
  // En la batería van de la placa + (arriba) a la − (abajo); fuera de ella, del − al +.
  for (const camino of [LAZO_S, LINEA]) {
    const i = camino.findIndex((p, k) => k && p[0] === camino[k - 1][0] && (p[0] === S.XB || p[0] === P.XB));
    if (i < 0 || !(camino[i][1] > camino[i - 1][1])) error('los electrones no cruzan la batería del + al −');
  }
  // Con el interruptor: al abrirse, ningún electrón quieto de la rama de R₂ queda a menos de 10 px de un nodo, y
  // luego siguen siendo los mismos.
  const quietos = enParalelo(B.ABRE).filter(e => e.tramo === 'B2').map(xy);
  if (quietos.some(p => NODOS.some(n => Math.hypot(p[0] - n[0], p[1] - n[1]) < 10))) error('un electrón quieto queda junto a un nodo');
  for (let t = B.ABRE; t < B.ABRE + 20; t += 0.1) if (electronesB(t).P.length !== total) error('al abrir cambia el número de electrones');
  // Cada zigzag se queda en su tramo: de punta a punta y 8 px a cada lado, sin pasarse.
  const tramos = [[zigzagsS()[0], [S.R1[0], C.YT - C.ZZ, S.R1[1], C.YT + C.ZZ]], [zigzagsS()[1], [S.XR - C.ZZ, S.R2[0], S.XR + C.ZZ, S.R2[1]]],
    [zigzagsP()[0], [P.X1 - C.ZZ, P.R1[0], P.X1 + C.ZZ, P.R1[1]]], [zigzagsP()[1], [P.X2 - C.ZZ, P.R2[0], P.X2 + C.ZZ, P.R2[1]]]];
  for (const [d, [x0, y0, x1, y1]] of tramos) {
    const n = d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
    if (!cerca(Math.min(...xs), x0) || !cerca(Math.max(...xs), x1) || !cerca(Math.min(...ys), y0) || !cerca(Math.max(...ys), y1)) error('una resistencia se sale de su tramo');
  }
  // Los letreros: dentro del cuadro, sin encimarse ni tocar cables, resistencias, placas, nodos ni interruptores.
  const piezas = [
    ...cablesS(true).concat(cablesS(false), cablesP(true), cablesP(false)).flatMap(segmentos),
    ...[S.LLAVE, P.LLAVE].flatMap(ll => [0, B.ANGULO].map(a => cuchilla(ll, a).flat())),
    ...[S.XB, P.XB].flatMap(x => [[x - 14, C.MAS, x + 14, C.MAS], [x - 7, C.MENOS, x + 7, C.MENOS]])
  ];
  const cajas = [
    caja(S.R1[0], C.YT - C.ZZ, S.R1[1], C.YT + C.ZZ), caja(S.XR - C.ZZ, S.R2[0], S.XR + C.ZZ, S.R2[1]),
    caja(P.X1 - C.ZZ, P.R1[0], P.X1 + C.ZZ, P.R1[1]), caja(P.X2 - C.ZZ, P.R2[0], P.X2 + C.ZZ, P.R2[1]),
    ...NODOS.map(([x, y]) => caja(x - 3, y - 3, x + 3, y + 3)),
    ...[S.LLAVE, P.LLAVE].flatMap(ll => ll.map(x => caja(x - 2.5, C.YB - 2.5, x + 2.5, C.YB + 2.5)))
  ];
  for (const [leer, fin] of [[letrerosA, 20], [letrerosB, 12]]) {
    for (let t = 0; t <= fin; t += 0.1) {
      const ls = leer(t).filter(l => l.op > 0).map(l => cajaTexto(l.x, l.y, textoDe(l), l.a));
      for (let i = 0; i < ls.length; i++) {
        if (!dentroDelCuadro(ls[i])) error(`«${ls[i].txt}» sale del cuadro`);
        for (let j = i + 1; j < ls.length; j++) if (seEncima(ls[i], ls[j], 2)) error(`«${ls[i].txt}» se encima con «${ls[j].txt}»`);
        if (piezas.some(s => toca(s, ls[i], 3))) error(`un cable o una placa toca «${ls[i].txt}»`);
        if (cajas.some(c => seEncima(ls[i], c, 3))) error(`una resistencia, un nodo o un interruptor toca «${ls[i].txt}»`);
      }
    }
  }
  // Lo que dicen los letreros es lo que da la cuenta.
  const dice = leer => leer(30).map(textoDe).join(' · ');
  if (dice(letrerosA) !== `En serie · + · − · 12${NB}V · R1 = 2${NB}Ω · En paralelo · + · − · 12${NB}V · 1.5${NB}A · 3${NB}V · 1.5${NB}A · R2 = 6${NB}Ω · 9${NB}V · 1.5${NB}A · 8${NB}A · R1 = 2${NB}Ω · 12${NB}V · 6${NB}A · R2 = 6${NB}Ω · 12${NB}V · 2${NB}A`) error('los letreros de A no dicen lo que da la cuenta: ' + dice(letrerosA));
  if (dice(letrerosB) !== `En serie · + · − · 12${NB}V · R1 = 2${NB}Ω · En paralelo · + · − · 12${NB}V · 0${NB}A · 0${NB}A · R2 = 6${NB}Ω · 0${NB}A · 6${NB}A · R1 = 2${NB}Ω · 6${NB}A · R2 = 6${NB}Ω · 0${NB}A`) error('los letreros de B no dicen lo que da la cuenta: ' + dice(letrerosB));
  return { electronesSerie: Math.round(LS / C.SEP), electronesParalelo: total, menorDistancia: r2(peorDist), llegadas: DT, cruzaR1: T1, cruzaR2: T2, salto };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { 'serie-paralelo': svg => escena(svg, 'A'), interruptor: svg => escena(svg, 'B') };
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
window.__circuitos = {
  V, R1, R2, SERIE, PARALELO, C, S, P, A, B, LAZO_S, LINEA, RAMA1, RAMA2, OCULTO, NODOS, PRUEBA,
  enSerie, enParalelo, electronesA, electronesB, corrientes, letrerosA, letrerosB, anguloB, cuchilla, textoDe
};
