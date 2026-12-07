/* Escenas de «Densidad y presión» (Física, semana 18). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro final. Al llegar a su pantalla en la tele
   (tercial:diapositiva) o con «Repetir», vuelve a empezar. Este módulo atiende dos escenas:
   data-escena-fisica="hidrostatica" y "arquimedes". Aquí P es la presión, como en la lección, y g = 10.

   ---------------- La presión hidrostática ----------------
   Un tanque de agua de 6 m de hondo, en corte, a escala: 36 px por metro. Un sensor de presión cuelga de
   un cable; su membrana, abajo, es el punto que mide. Baja desde la superficie (h = 0) y se detiene a 1,
   2, 3, 4 y 5 m, con un arranque y un frenado suaves (2.4 s cada tramo) y una pausa de 3 s en cada
   parada. En cada parada, el letrero dice h y P_h = ρgh = 1,000 × 10 × h: 10,000, 20,000… 50,000 Pa, y
   un segundo después la pareja se apunta en la gráfica de P_h contra h, a la derecha: 32 px por metro en
   el eje horizontal y 3.2 px por cada 1,000 Pa en el vertical, así que cada punto cae en (32 h, 32 h)
   desde el origen. Mientras el sensor baja, el letrero se apaga: sólo dice números de una profundidad
   quieta. Al final se traza la recta que pasa por el origen y por los cinco puntos, hasta h = 6 m, con
   su pendiente, ρg = 10,000 Pa por metro. La cota h va de la superficie a la membrana.

   ---------------- Arquímedes ----------------
   Un cubo de aluminio de 10 cm (1,000 cm³, 2,700 kg/m³: 2.7 kg y 27 N) cuelga de un dinamómetro, y el
   dinamómetro, del brazo de un soporte universal, que baja poco a poco. Abajo, un vaso de precipitados de
   16 cm por dentro (201.06 cm²) con 2 L de agua: 9.95 cm de alto. Todo a escala: 5 px por cm.
   El dinamómetro: un resorte de 1.5 cm sin carga que se estira 0.3 cm por newton; la aguja va en su
   extremo y marca en la escala la lectura R, y una varilla de 10 cm baja de la aguja a un aro. Del
   aro, un hilo a la argolla del cubo: 4.5 cm de la varilla al cubo. Así, la base del cubo está en
       y_b = y_T − 26.4 − 0.3 R      (cm sobre el fondo del vaso; y_T, la tapa del dinamómetro),
   con R = 27 − E y E = ρgV = 1,000 × 10 × V (V sumergido, en m³) = V/100 con V en cm³. Lo sumergido
   sube el agua: nivel = (2,000 + V)/201.06. Las tres cosas se cumplen a la vez (el resorte se encoge al
   entrar el cubo y lo sube un poco): para cada altura del brazo se resuelve la ecuación, que es lineal.
   Paradas, con el brazo bajando suave entre una y otra:
     A · en el aire, 3 cm arriba del agua: E = 0, R = 27 N;
     B · sumergido a la mitad: 500 cm³, E = 5 N, R = 22 N, y el agua en la marca de 2.5 L;
     C · sumergido por completo, 0.6 cm bajo la superficie: 1,000 cm³, E = 10 N, R = 17 N, agua en 3 L;
     D · 1.8 cm más abajo: lo mismo; la lectura ya no cambia.
   A la derecha, las fuerzas sobre el cubo, con la misma escala (2.4 px por newton): el peso hacia abajo;
   el empuje y lo que sostiene el dinamómetro hacia arriba, que juntos miden lo que el peso. Con menos de
   3 px, una flecha se oculta. Los números sólo se ven con el cubo quieto.
   Nada atraviesa nada: el cubo no toca el vaso ni su fondo, el gancho y el dinamómetro nunca entran al
   agua, el tubo del dinamómetro queda arriba del borde del vaso y el agua no se derrama. Todo se
   comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
const suave = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
const sube = (t, desde, dura = 0.5) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);
const miles = n => { const s = String(Math.round(Math.abs(n) * 100) / 100).split('.'); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (s[1] ? '.' + s[1] : ''); };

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
// «P_h = 30,000 Pa»: la letra, su subíndice y el resto, que se puede cambiar.
function conSub(attrs, parent, letra, sub, resto) {
  const t = make('text', attrs, parent);
  t.appendChild(document.createTextNode(letra));
  const s = make('tspan', { class: 'dp-sub', dy: 3 }, t);
  s.textContent = sub;
  const r = make('tspan', { dy: -3 }, t);
  r.textContent = resto;
  return { t, resto: r };
}
// Una flecha de (x, y1) a (x, y2), vertical, con su punta en y2. Con menos de 3 px se oculta.
function flecha(g, cls, punta = 7) {
  const linea = make('path', { class: cls, d: 'M0,0' }, g);
  const cabeza = make('path', { class: cls + '__punta', d: 'M0,0' }, g);
  return {
    pon(x, y1, y2) {
      const L = Math.abs(y2 - y1);
      if (!(L >= 3)) { set(linea, { d: 'M0,0' }); set(cabeza, { d: 'M0,0' }); return false; }
      const u = Math.sign(y2 - y1), p = Math.min(punta, L * 0.45), w = p * 0.55, yb = y2 - u * p;
      set(linea, { d: `M${r2(x)},${r2(y1)}V${r2(yb)}` });
      set(cabeza, { d: `M${r2(x)},${r2(y2)}L${r2(x - w)},${r2(yb)}L${r2(x + w)},${r2(yb)}Z` });
      return true;
    }
  };
}
// El reloj de cada escena, «Repetir» y la llegada a su pantalla. Sin movimiento, el cuadro final.
function reloj(svg, fin, draw) {
  const raiz = svg.closest('.dp-bloque') || svg.closest('.leccion-escena');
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

/* ================================================================
   La física de cada escena, sin dibujar
   ================================================================ */
// La presión hidrostática, en m, Pa y segundos de escena; los dibujos, en px.
const H = {
  RHO: 1000, G: 10, S: 36, PROF: 6, XT0: 16, XT1: 196, YG: 44, YS: 52, XS: 160,
  GX0: 262, GY0: 268, GPX: 32, GPY: 3.2, HMAX: 6,
  P0: 2.2, DUR: 2.4, PAUSA: 3.0, PARADAS: 5
};
H.YF = H.YS + H.PROF * H.S;                       // el fondo del tanque, por dentro: y = 268
H.T = k => H.P0 + (k - 1) * (H.DUR + H.PAUSA);   // cuándo sale hacia la parada k
H.LINEA = H.T(H.PARADAS) + H.DUR + H.PAUSA;       // cuándo empieza a trazarse la recta
H.FIN = H.LINEA + 2.8;
const presion = h => H.RHO * H.G * h;              // P_h = ρgh, en Pa
// Dónde cae en la gráfica la pareja (h, P_h).
const enGrafica = (h, p) => ({ x: H.GX0 + H.GPX * h, y: H.GY0 - H.GPY * p / 1000 });
function hidro(t) {
  let h = 0, moviendo = false, parada = 0, llegada = 0;
  for (let k = 1; k <= H.PARADAS; k++) {
    const t0 = H.T(k);
    if (t >= t0 + H.DUR) { h = k; parada = k; llegada = t0 + H.DUR; }
    else if (t > t0) { h = (k - 1) + suave((t - t0) / H.DUR); moviendo = true; parada = k - 1; break; }
    else break;
  }
  const proxima = parada < H.PARADAS ? H.T(parada + 1) : Infinity;
  const lectura = moviendo ? 0 : Math.min(sube(t, parada === 0 ? 0.4 : llegada + 0.2), baja(t, proxima - 0.4, 0.4));
  const puntos = [];
  for (let k = 0; k <= H.PARADAS; k++) puntos.push(sube(t, k === 0 ? 1.0 : H.T(k) + H.DUR + 1.0));
  return {
    t, h, moviendo, parada, lectura, puntos,
    recta: clamp((t - H.LINEA) / 2.0),
    rotRecta: sube(t, H.LINEA + 1.6, 0.6),
    ym: H.YS + H.S * h
  };
}

// Arquímedes, en cm, cm³, N y segundos de escena.
const A = {
  S: 5, YF: 280, XV: 112, D: 16, HV: 19, VW: 2000, LADO: 10, RHO_C: 2700, RHO_F: 1000, G: 10,
  CAP: 0.4, S0: 1.5, C: 0.3, TUBO: 11, VARILLA: 10, HILO: 4.5, ARO: 0.88, AS: 2.4
};
A.AREA = Math.PI * (A.D / 2) ** 2;                 // 201.06 cm²
A.V = A.LADO ** 3;                                  // 1,000 cm³
A.PESO = A.RHO_C * A.V * 1e-6 * A.G;                // 27 N
A.K0 = A.CAP + A.S0 + A.VARILLA + A.HILO + A.LADO;  // 26.4 cm: de la tapa a la base del cubo, sin estirar
A.H0 = A.VW / A.AREA;                               // 9.95 cm de agua
A.HLLENO = (A.VW + A.V) / A.AREA;                   // 14.92 cm con el cubo adentro
const empuje = v => A.RHO_F * A.G * v * 1e-6;       // E = ρgV, con V en cm³
// Con la tapa del dinamómetro a yT cm del fondo del vaso: dónde queda todo.
function cuelga(yT) {
  const a2 = A.LADO * A.LADO;
  const u = yT - A.K0 - A.C * A.PESO;               // la base del cubo si no hubiera empuje
  let d = 0;
  if (u < A.H0) d = Math.min(A.LADO, (A.H0 - u) / (1 - a2 / A.AREA + A.C * A.RHO_F * A.G * 1e-6 * a2));
  const v = a2 * d, E = empuje(v), R = A.PESO - E;
  return { yT, yb: yT - A.K0 - A.C * R, d, v, E, R, nivel: (A.VW + v) / A.AREA, resorte: A.S0 + A.C * R };
}
// Las paradas: la altura de la tapa que deja al cubo donde se quiere.
const ANCLA = {
  A: 13 + A.K0 + A.C * A.PESO,                                                         // 3 cm arriba del agua
  B: (A.H0 - 5 * (1 - A.LADO ** 2 / A.AREA + A.C * A.RHO_F * A.G * 1e-6 * A.LADO ** 2)) + A.K0 + A.C * A.PESO,
  C: (A.HLLENO - A.LADO - 0.6) + A.K0 + A.C * (A.PESO - empuje(A.V)),
  D: 2.5 + A.K0 + A.C * (A.PESO - empuje(A.V))
};
const TRAMOS = [['A', 'B', 2.4, 4.0], ['B', 'C', 9.6, 3.2], ['C', 'D', 16.0, 2.4]];   // de, a, sale, dura
const QUIETOS = [[0, 2.4, 'A'], [6.4, 9.6, 'B'], [12.8, 16.0, 'C'], [18.4, Infinity, 'D']];
A.FIN = 20.0;
function arquimedes(t) {
  let yT = ANCLA.A, moviendo = false;
  for (const [de, a, t0, dura] of TRAMOS) {
    if (t >= t0 + dura) yT = ANCLA[a];
    else if (t > t0) { yT = ANCLA[de] + (ANCLA[a] - ANCLA[de]) * suave((t - t0) / dura); moviendo = true; break; }
    else break;
  }
  const e = cuelga(yT);
  // Los números: sólo con el cubo quieto; se encienden al llegar y se apagan antes de salir.
  let numeros = 0, parada = null;
  for (const [desde, hasta, p] of QUIETOS) {
    if (t >= desde && t < hasta + 1e-9) { parada = p; numeros = Math.min(desde === 0 ? 1 : sube(t, desde + 0.3), baja(t, hasta - 0.4, 0.4)); }
  }
  return Object.assign(e, { t, moviendo, parada, numeros, noCambia: sube(t, 19.0, 0.6) });
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('densidad-presion: ' + m); };
  const casi = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // La hidrostática: las paradas y su presión; cada punto, sobre la recta que pasa por el origen.
  for (let k = 0; k <= H.PARADAS; k++) {
    if (!casi(presion(k), 10000 * k)) error('la presión a ' + k + ' m');
    const p = enGrafica(k, presion(k));
    if (!casi(H.GY0 - p.y, (H.GPY * 10) * (p.x - H.GX0) / H.GPX)) error('un punto fuera de la recta');
  }
  let hMax = 0;
  for (let t = 0; t <= H.FIN + 1; t += 0.01) {
    const e = hidro(t);
    hMax = Math.max(hMax, e.h);
    if (e.lectura > 0 && (e.moviendo || !casi(e.h, Math.round(e.h)))) error('el letrero se ve con el sensor en movimiento en ' + t);
    if (e.ym > H.YF - 20) error('el sensor toca el fondo');
  }
  if (hMax !== H.PARADAS) error('el sensor no llega a 5 m');
  // Arquímedes: en cada instante, lo sumergido es lo del dibujo, la lectura es el peso menos ρgV y el
  // nivel sube V entre el área; nada atraviesa nada.
  if (!casi(A.PESO, 27) || !casi(empuje(A.V), 10)) error('el peso o el empuje del cubo');
  const esperadas = { A: [0, 27], B: [5, 22], C: [10, 17], D: [10, 17] };
  for (const [p, [E, R]] of Object.entries(esperadas)) {
    const e = cuelga(ANCLA[p]);
    if (!casi(e.E, E, 1e-9) || !casi(e.R, R, 1e-9)) error('la parada ' + p);
  }
  if (!casi(cuelga(ANCLA.B).nivel * A.AREA, 2500, 1e-6) || !casi(cuelga(ANCLA.C).nivel * A.AREA, 3000, 1e-6)) error('el agua no llega a 2.5 L o a 3 L');
  let minFondo = Infinity, minGancho = Infinity, minTubo = Infinity, maxNivel = 0, antes = Infinity, resid = 0;
  for (let t = 0; t <= A.FIN + 1; t += 0.01) {
    const e = arquimedes(t);
    const sumergido = clamp(e.nivel - e.yb, 0, A.LADO) * A.LADO * A.LADO;
    resid = Math.max(resid, Math.abs(sumergido - e.v), Math.abs(e.R - (A.PESO - empuje(sumergido))), Math.abs(e.nivel - (A.VW + sumergido) / A.AREA),
      Math.abs(e.resorte - (A.S0 + A.C * e.R)));
    if (e.yb > antes + 1e-9) error('el cubo sube en ' + t);
    antes = e.yb;
    minFondo = Math.min(minFondo, e.yb);
    minGancho = Math.min(minGancho, e.yb + A.LADO + A.HILO - A.ARO - e.nivel);   // lo más bajo del gancho
    minTubo = Math.min(minTubo, e.yT - A.TUBO - A.HV);
    maxNivel = Math.max(maxNivel, e.nivel);
    const aguja = e.yT - A.CAP - e.resorte;
    if (aguja < e.yT - A.TUBO + 0.3 || aguja - A.VARILLA > e.yT - A.TUBO - 0.3) error('la aguja o la varilla se salen del tubo');
    if (e.numeros > 0 && e.moviendo) error('números con el cubo en movimiento en ' + t);
  }
  if (resid > 1e-9) error('lo sumergido, la lectura o el nivel no cuadran: ' + resid);
  if (minFondo <= 0.5) error('el cubo toca el fondo');
  if (minGancho <= 0.5) error('el gancho entra al agua');
  if (minTubo <= 0.5) error('el dinamómetro baja al vaso');
  if (maxNivel >= A.HV - 1) error('el agua se derrama');
  if ((A.D - A.LADO) / 2 < 2 || Math.SQRT2 * A.LADO >= A.D) error('el cubo no cabe en el vaso');
  return {
    hidro: { fin: r2(H.FIN), paradas: [1, 2, 3, 4, 5].map(presion) },
    arq: { fin: A.FIN, ancla: Object.fromEntries(Object.entries(ANCLA).map(([k, v]) => [k, r2(v)])), h0: r2(A.H0), hLleno: r2(A.HLLENO),
      minFondo: r2(minFondo), minGancho: r2(minGancho), minTubo: r2(minTubo), maxNivel: r2(maxNivel), resid }
  };
})();

/* ================================================================
   La presión hidrostática
   ================================================================ */
function escenaHidrostatica(svg) {
  const { S, XT0, XT1, YG, YS, YF, XS, GX0, GY0, GPX, GPY, HMAX } = H;
  // El tanque, en corte: el agua, las paredes y el fondo, y el piso de los lados.
  make('rect', { class: 'dp-agua', x: XT0, y: YS, width: XT1 - XT0, height: YF - YS }, svg);
  make('path', { class: 'dp-agua__superficie', d: `M${XT0},${YS}H${XT1}` }, svg);
  make('path', { class: 'dp-concreto', d: `M${XT0 - 6},${YG}V${YF + 6}H${XT1 + 6}V${YG}H${XT1}V${YF}H${XT0}V${YG}Z` }, svg);
  make('path', { class: 'dp-suelo', d: `M0,${YG}H${XT0 - 6}M${XT1 + 6},${YG}H${XT1 + 22}` }, svg);
  texto({ class: 'dp-rotulo', x: XT0 + 8, y: YF - 10 }, svg, `agua, ρ = 1,000${NB}kg/m³`);
  // El pescante: un poste en la orilla, un brazo y una polea; el cable baja de la polea al sensor.
  const XP = XT1 + 14, YB = 12;
  make('path', { class: 'dp-soporte', d: `M${XP},${YG}V${YB}H${XS}` }, svg);
  make('circle', { class: 'dp-polea', cx: XS, cy: YB + 4, r: 3.5 }, svg);
  const cable = make('path', { class: 'dp-cable', d: 'M0,0' }, svg);
  // El sensor: un cilindro con su membrana abajo, que es lo que mide.
  const sensor = make('g', {}, svg);
  make('rect', { class: 'dp-sensor', x: -6, y: -18, width: 12, height: 18, rx: 2.5 }, sensor);
  make('path', { class: 'dp-sensor__membrana', d: 'M-5,0H5' }, sensor);
  // La cota h, de la superficie a la membrana.
  const XC = XS - 16;
  const cota = make('g', {}, svg);
  const cotaLinea = make('path', { class: 'dp-cota', d: 'M0,0' }, cota);
  const cotaArriba = make('path', { class: 'dp-cota__punta', d: 'M0,0' }, cota);
  const cotaAbajo = make('path', { class: 'dp-cota__punta', d: 'M0,0' }, cota);
  const cotaGuia = make('path', { class: 'dp-cota dp-cota--guia', d: 'M0,0' }, cota);
  const cotaH = texto({ class: 'dp-rotulo dp-rotulo--letra', x: XC - 6, y: 0, 'text-anchor': 'end' }, cota, 'h');
  // La gráfica: la reja, los ejes, sus números y sus nombres.
  const XMAX = GX0 + GPX * HMAX, YMAX = GY0 - GPY * 60;
  let reja = '';
  for (let k = 1; k <= HMAX; k++) reja += `M${GX0 + GPX * k},${GY0}V${YMAX}`;
  for (let k = 1; k <= 6; k++) reja += `M${GX0},${r2(GY0 - GPY * 10 * k)}H${XMAX}`;
  make('path', { class: 'dp-graf__reja', d: reja }, svg);
  make('path', { class: 'dp-graf__eje', d: `M${GX0},${YMAX - 6}V${GY0}H${XMAX + 6}` }, svg);
  for (let k = 0; k <= HMAX; k++) texto({ class: 'dp-graf__num', x: GX0 + GPX * k, y: GY0 + 15, 'text-anchor': 'middle' }, svg, String(k));
  for (let k = 1; k <= 6; k++) texto({ class: 'dp-graf__num', x: GX0 - 6, y: r2(GY0 - GPY * 10 * k + 4), 'text-anchor': 'end' }, svg, miles(10000 * k));
  texto({ class: 'dp-graf__nombre', x: XMAX + 10, y: GY0 + 4, 'text-anchor': 'start' }, svg, 'h');
  texto({ class: 'dp-graf__unidad', x: XMAX + 10, y: GY0 + 22, 'text-anchor': 'start' }, svg, 'm');
  conSub({ class: 'dp-graf__nombre', x: GX0 - 6, y: YMAX - 18, 'text-anchor': 'end' }, svg, 'P', 'h', `${NB}(Pa)`).resto.setAttribute('class', 'dp-graf__unidad');
  // La recta, los puntos y lo que se lee.
  const recta = make('path', { class: 'dp-recta', d: 'M0,0' }, svg);
  const puntos = [];
  for (let k = 0; k <= H.PARADAS; k++) {
    const p = enGrafica(k, presion(k));
    puntos.push(make('circle', { class: 'dp-punto', cx: p.x, cy: p.y, r: 4, opacity: 0 }, svg));
  }
  const rotRecta = make('g', { opacity: 0 }, svg);
  texto({ class: 'dp-rotulo', x: 476, y: 40, 'text-anchor': 'end' }, rotRecta, 'una recta por el origen');
  texto({ class: 'dp-rotulo', x: 476, y: 58, 'text-anchor': 'end' }, rotRecta, `pendiente ρg = 10,000${NB}Pa/m`);
  const leeH = texto({ class: 'dp-lectura', x: 14, y: 18 }, svg, '');
  const leeP = conSub({ class: 'dp-lectura', x: 14, y: 40 }, svg, 'P', 'h', '');

  return reloj(svg, H.FIN, t => {
    const e = hidro(t);
    set(sensor, { transform: `translate(${XS} ${r2(e.ym)})` });
    set(cable, { d: `M${XS},${YB + 7.5}V${r2(e.ym - 18)}` });
    const L = e.ym - YS;
    if (L >= 12) {
      set(cotaLinea, { d: `M${XC},${YS}V${r2(e.ym)}` });
      set(cotaArriba, { d: `M${XC},${YS}L${XC - 2.6},${YS + 5}L${XC + 2.6},${YS + 5}Z` });
      set(cotaAbajo, { d: `M${XC},${r2(e.ym)}L${XC - 2.6},${r2(e.ym - 5)}L${XC + 2.6},${r2(e.ym - 5)}Z` });
      set(cotaGuia, { d: `M${XC - 4},${r2(e.ym)}H${XS - 7}` });
      set(cotaH, { y: r2((YS + e.ym) / 2 + 4) });
      set(cota, { opacity: 1 });
    } else set(cota, { opacity: 0 });
    puntos.forEach((p, k) => set(p, { opacity: r2(e.puntos[k]) }));
    const fin = enGrafica(HMAX * e.recta, presion(HMAX * e.recta));
    set(recta, { d: e.recta > 0 ? `M${GX0},${GY0}L${r2(fin.x)},${r2(fin.y)}` : 'M0,0' });
    set(rotRecta, { opacity: r2(e.rotRecta) });
    leeH.textContent = `h = ${e.parada}${NB}m`;
    leeP.resto.textContent = ` = ${miles(presion(e.parada))}${NB}Pa`;
    set(leeH, { opacity: r2(e.lectura) });
    set(leeP.t, { opacity: r2(e.lectura) });
  });
}

/* ================================================================
   Arquímedes
   ================================================================ */
const yA = cm => A.YF - A.S * cm;                   // de cm sobre el fondo del vaso a px
// Un vaso de precipitados: x, el centro; ancho y alto por dentro (px); el fondo por dentro en yF.
function vaso(g, x, ancho, alto, yF) {
  const a = ancho / 2, yB = yF - alto;
  make('path', { class: 'dp-vaso', d: `M${r2(x - a - 4)},${r2(yB - 2)}Q${r2(x - a)},${r2(yB - 1)} ${r2(x - a)},${r2(yB + 4)}V${r2(yF + 2)}Q${r2(x - a)},${r2(yF + 3.5)} ${r2(x - a + 3)},${r2(yF + 3.5)}H${r2(x + a - 3)}Q${r2(x + a)},${r2(yF + 3.5)} ${r2(x + a)},${r2(yF + 2)}V${r2(yB)}` }, g);
}
function escenaArquimedes(svg) {
  const { S, XV, YF } = A;
  const anchoV = A.D * S, altoV = A.HV * S, a = A.LADO * S;
  const XI = XV - anchoV / 2, XD = XV + anchoV / 2;
  const MESA = YF + 4;
  make('path', { class: 'dp-mesa', d: `M4,${MESA}H${XD + 40}` }, svg);
  // El soporte universal: la base, la varilla y el brazo, que baja con su nuez.
  const XR = 30;
  make('rect', { class: 'dp-soporte-base', x: 8, y: MESA - 5, width: 48, height: 5, rx: 1.5 }, svg);
  make('path', { class: 'dp-soporte', d: `M${XR},${MESA - 5}V24` }, svg);
  const brazo = make('g', {}, svg);
  make('rect', { class: 'dp-nuez', x: XR - 6, y: -5, width: 12, height: 10, rx: 1.5 }, brazo);
  make('path', { class: 'dp-soporte', d: `M${XR + 6},0H${XV + 4}` }, brazo);
  make('path', { class: 'dp-gancho', d: `M${XV},0V3` }, brazo);
  // El agua de atrás, el cubo y el agua de adelante (más tenue, para que el cubo se vea dentro).
  const aguaAtras = make('rect', { class: 'dp-agua', x: XI, y: 0, width: anchoV, height: 0 }, svg);
  const hilo = make('path', { class: 'dp-hilo', d: 'M0,0' }, svg);
  const cubo = make('g', {}, svg);
  make('rect', { class: 'dp-metal', x: -a / 2, y: -a, width: a, height: a, rx: 1.2 }, cubo);
  make('path', { class: 'dp-metal__luz', d: `M${r2(-a / 2 + 1.5)},${r2(-1.5)}V${r2(-a + 1.5)}H${r2(a / 2 - 1.5)}` }, cubo);
  make('path', { class: 'dp-metal__sombra', d: `M${r2(a / 2 - 1.5)},${r2(-a + 3)}V${r2(-1.5)}H${r2(-a / 2 + 3)}` }, cubo);
  make('circle', { class: 'dp-argolla', cx: 0, cy: -a - 2.2, r: 2.2 }, cubo);
  const aguaFrente = make('rect', { class: 'dp-agua dp-agua--frente', x: XI, y: 0, width: anchoV, height: 0 }, svg);
  const superficie = make('path', { class: 'dp-agua__superficie', d: 'M0,0' }, svg);
  // El vaso, con sus marcas de litro en medio litro.
  const gv = make('g', {}, svg);
  vaso(gv, XV, anchoV, altoV, YF);
  let marcas = '';
  for (let l = 1; l <= 3.5; l += 0.5) {
    const y = r2(yA(l * 1000 / A.AREA));
    marcas += `M${XD},${y}h${Number.isInteger(l) ? -8 : -5}`;
    if (Number.isInteger(l)) texto({ class: 'dp-marca__texto', x: XD + 5, y: y + 4 }, gv, `${l}${NB}L`);
  }
  make('path', { class: 'dp-marca', d: marcas }, gv);
  // El dinamómetro: el tubo, su escala de 0 a 30 N, el resorte, la aguja, la varilla y el gancho.
  const dina = make('g', {}, svg);
  const tubo = make('rect', { class: 'dp-dinamo', x: XV - 5, y: 0, width: 10, height: A.TUBO * S, rx: 2.5 }, dina);
  const tapa = make('rect', { class: 'dp-dinamo__tapa', x: XV - 6, y: -1, width: 12, height: A.CAP * S + 1, rx: 1 }, dina);
  let escala = '';
  for (let n = 0; n <= 30; n += 5) {
    const y = r2((A.CAP + A.S0 + A.C * n) * S);
    escala += `M${XV - 5},${y}h${n % 10 === 0 ? -5 : -3}`;
  }
  const escalaP = make('path', { class: 'dp-dinamo__escala', d: escala }, dina);
  const resorte = make('path', { class: 'dp-resorte', d: 'M0,0' }, svg);
  const varilla = make('path', { class: 'dp-varilla', d: 'M0,0' }, svg);
  const aguja = make('path', { class: 'dp-aguja', d: 'M0,0' }, svg);
  const gancho = make('circle', { class: 'dp-gancho', cx: XV, cy: 0, r: A.ARO * S / 2 }, svg);
  // Las fuerzas sobre el cubo, a la derecha, con la misma escala para las tres.
  const FX = 300, FY0 = 130, FY1 = 166;
  texto({ class: 'dp-rotulo dp-rotulo--titulo', x: FX, y: 22, 'text-anchor': 'middle' }, svg, 'las fuerzas sobre el cubo');
  make('rect', { class: 'dp-metal', x: FX - 18, y: FY0, width: 36, height: FY1 - FY0, rx: 1 }, svg);
  const gF = make('g', {}, svg);
  const fPeso = flecha(gF, 'dp-flecha', 8), fEmpuje = flecha(gF, 'dp-flecha', 8), fDina = flecha(gF, 'dp-flecha', 8);
  const nombre = (x, y, ancla, t) => texto({ class: 'dp-rotulo', x, y, 'text-anchor': ancla }, svg, t);
  const valor = (x, y, ancla) => texto({ class: 'dp-valor', x, y, 'text-anchor': ancla }, svg, '');
  // Cada nombre lleva su valor 20 px abajo: no se enciman ni con la letra más grande del celular.
  nombre(FX - 16, 102, 'end', 'empuje');
  const vEmpuje = valor(FX - 16, 122, 'end');
  nombre(FX + 16, 88, 'start', 'dinamómetro');
  const vDina = valor(FX + 16, 108, 'start');
  nombre(FX + 10, 202, 'start', 'peso');
  const vPeso = valor(FX + 10, 222, 'start');
  nombre(380, 148, 'start', 'sumergido');
  const vSub = valor(380, 168, 'start');
  const noCambia = make('g', { opacity: 0 }, svg);
  texto({ class: 'dp-rotulo', x: 380, y: 196 }, noCambia, 'aunque baje,');
  texto({ class: 'dp-rotulo', x: 380, y: 215 }, noCambia, 'no cambia');
  nombre(FX, 266, 'middle', 'dinamómetro = peso − empuje');
  const vCuenta = valor(FX, 287, 'middle');

  return reloj(svg, A.FIN, t => {
    const e = arquimedes(t);
    const yTop = yA(e.yT);
    // El brazo y el dinamómetro.
    set(brazo, { transform: `translate(0 ${r2(yTop - 3)})` });
    set(dina, { transform: `translate(0 ${r2(yTop)})` });
    const ySpring0 = yTop + A.CAP * S, yAguja = yTop + (A.CAP + e.resorte) * S;
    let d = `M${XV},${r2(ySpring0)}`;
    const vueltas = 12, paso = (yAguja - ySpring0) / vueltas;
    for (let i = 0; i < vueltas; i++) d += `L${XV + (i % 2 ? -3 : 3)},${r2(ySpring0 + paso * (i + 0.5))}`;
    d += `L${XV},${r2(yAguja)}`;
    set(resorte, { d });
    set(aguja, { d: `M${XV - 8},${r2(yAguja)}H${XV + 6}` });
    const yGancho = yAguja + A.VARILLA * S;
    set(varilla, { d: `M${XV},${r2(yAguja)}V${r2(yGancho)}` });
    set(gancho, { cy: r2(yGancho + A.ARO * S / 2) });
    // El cubo, el hilo y el agua.
    const yBase = yA(e.yb), yNivel = yA(e.nivel);
    set(cubo, { transform: `translate(${XV} ${r2(yBase)})` });
    set(hilo, { d: `M${XV},${r2(yGancho + A.ARO * S)}V${r2(yBase - a - 4.4)}` });
    set(aguaAtras, { y: r2(yNivel), height: r2(YF - yNivel) });
    set(aguaFrente, { y: r2(yNivel), height: r2(YF - yNivel) });
    set(superficie, { d: `M${XI},${r2(yNivel)}H${XD}` });
    // Las fuerzas: el peso desde abajo; el empuje y el dinamómetro desde arriba.
    fPeso.pon(FX, FY1 + 2, FY1 + 2 + A.AS * A.PESO);
    fEmpuje.pon(FX - 8, FY0 - 2, FY0 - 2 - A.AS * e.E);
    fDina.pon(FX + 8, FY0 - 2, FY0 - 2 - A.AS * e.R);
    const n = r2(e.numeros);
    const N = v => `${miles(v)}${NB}N`;
    vPeso.textContent = N(A.PESO);
    vEmpuje.textContent = N(e.E);
    vDina.textContent = N(e.R);
    vSub.textContent = `${miles(e.v)}${NB}cm³`;
    vCuenta.textContent = `${N(e.R)} = ${N(A.PESO)} − ${N(e.E)}`;
    for (const v of [vPeso, vEmpuje, vDina, vSub, vCuenta]) set(v, { opacity: n });
    set(noCambia, { opacity: r2(e.noCambia) });
  });
}

/* ---------------- Reloj compartido ---------------- */
const factories = { hidrostatica: escenaHidrostatica, arquimedes: escenaArquimedes };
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
window.__dpEscenas = { H, A, ANCLA, PRUEBA, hidro, arquimedes, cuelga, presion, enGrafica, empuje, yA };
