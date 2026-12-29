/* Escenas de «Movimiento rectilíneo uniformemente acelerado» (Física, semana 10). Mismo contrato
   que las demás escenas de Tercial: cada escena es { update(dt), still() }; el reloj compartido sólo
   avanza las escenas visibles y, con movimiento reducido, cada una dibuja su cuadro final. Al llegar
   a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve a empezar.
   Este módulo atiende sus dos escenas: data-escena-fisica="carrito" y "pelota".

   ---------------- Un carrito que deja una marca cada segundo ----------------
   Una pista recta vista de lado, como en Gráficas II, y debajo sus dos gráficas con el mismo eje de
   tiempo: x–t y v–t. El auto es el de Gráficas II (la camioneta de ./coche.js: 4.6 m de largo, con las llantas
   en el piso). Arranca del reposo y acelera 2 m/s²: x = ½at² = t² (x es su defensa de atrás) y v = 2t.
   Cada segundo deja una marca en el piso, justo en su defensa de atrás: en 0, 1, 4, 9 y 16 m, así
   que entre marca y marca hay 1, 3, 5 y 7 m. Sus llantas giran sin patinar: el ángulo que giran es
   lo que avanzó entre el radio (ω = v/r). La v–t es una recta de pendiente 2 m/s²; la x–t, una
   parábola (una Bézier cuadrática exacta: el control está donde se cruzan sus tangentes).
   Va en cámara lenta (0.6 s de física por segundo), y lo dice un rótulo en el renglón del reloj,
   como en Conversiones; con una pausa al principio y otra antes de cada letrero. La imagen se congela al final, como una pausa: nadie frena.

   ---------------- Una pelota hacia arriba ----------------
   Una persona (1.75 m, la de Trabajo mecánico) lanza hacia arriba una pelota de 22 cm a 10 m/s y la vuelve a atrapar.
   h es la altura del centro de la pelota sobre donde salió de la mano: h = 10t − 5t² (g = 10 m/s²),
   v = 10 − 10t. Sube 1 s, se detiene 5 m arriba y vuelve a la mano a 10 m/s, hacia abajo, a los
   2 s. La regla de la izquierda y la gráfica h–t de la derecha tienen la misma escala (38 px por
   metro): la pelota y su punto de la gráfica van siempre a la misma altura, unidos por una guía.
   La h–t también es una Bézier exacta (control en t/2, 5t). Cámara lenta pareja, 0.4 s de física
   por segundo, de principio a fin, y lo dice un rótulo: la pelota frena y acelera siempre igual
   (a = −10 m/s²), así que arriba no se queda flotando; v = 0 dura sólo un instante, como dice la
   lección. La lectura avanza de décima en décima de segundo y h y v salen de ese mismo t: los tres
   números son de un mismo instante (t = 1.5 s, h = 3.75 m, v = −5.0 m/s). Al final aparece el
   vértice. La pelota nunca baja de la palma: termina justo sobre ella. */

import { LARGO, cocheLado } from './coche.js?v=20261226-crv';
import { CU, RAD, cuelga, curva, gira, hombroDe, postura } from './cuerpo.js?v=20261229';
import { repartidor } from './repartidor.js?v=20261229';

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
const MENOS = '−';
const uno = v => (v < -0.05 ? MENOS : '') + Math.abs(v).toFixed(1);
const conSigno = v => (v > 0.05 ? '+' : v < -0.05 ? MENOS : '') + Math.abs(v).toFixed(1);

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
   El carrito
   ================================================================ */
const A = 2;                                   // m/s², desde el reposo
const T = 4;                                   // s de movimiento
const xC = t => A * t * t / 2;                 // la defensa de atrás
const vC = t => A * t;

const TRASERA = -LARGO / 2;                    // la defensa de atrás, desde el centro del auto (./coche.js)

// El dibujo (viewBox de 440 × 330).
const PL = 46;                                 // x = 0 de la pista y t = 0 de las gráficas
const S = 17.5;                                // px por metro en la pista
const PISTA = { desde: -0.7, hasta: 20.7 };
const PISO = 66, Y_FLECHA = 29, Y_SALTO = 80, EJE = 92, POR_MS = 5;
const TS = 91;                                 // px por segundo en las gráficas
const XT = { arriba: 128, abajo: 216, max: 16, paso: 4 };
const VT = { arriba: 240, abajo: 304, max: 8, paso: 2 };
const Y_TIEMPOS = 321;
const xPista = x => PL + x * S;
const tX = t => PL + t * TS;
const yX = x => XT.abajo - x / XT.max * (XT.abajo - XT.arriba);
const yV = v => VT.abajo - v / VT.max * (VT.abajo - VT.arriba);
const RITMO_C = 0.6, PAUSA_C = 1.0;
const FIN_MOV_C = PAUSA_C + T / RITMO_C;
const LETREROS_C = [FIN_MOV_C + 0.8, FIN_MOV_C + 2.2]; // la recta de la v–t; luego, la parábola de la x–t
const FIN_C = LETREROS_C[1] + 0.8;
const alRelojC = t => PAUSA_C + t / RITMO_C;   // en qué momento del reloj pasa el segundo t
const LETRA_SALTO = 5.8;                       // px por carácter de los letreros «1 m» (mono de 9.5 px)

// Se comprueba al cargar: las marcas caen donde deben y nada se sale de su lugar.
{
  const casi = (a, b) => Math.abs(a - b) < 1e-9;
  if (!casi(xC(1), 1)) throw new Error('carrito: la primera marca no está a 1 m');
  for (let n = 1; n <= T; n++) {
    if (!casi(xC(n), A * n * n / 2)) throw new Error('carrito: una marca no está en ½at²');
    if (!casi(xC(n) - xC(n - 1), (2 * n - 1) * xC(1))) throw new Error('carrito: las marcas no se abren 1, 3, 5, 7');
    if (!casi(vC(n) - vC(n - 1), A)) throw new Error('carrito: no gana 2 m/s cada segundo');
  }
  if (xC(T) + LARGO > PISTA.hasta || xC(0) < PISTA.desde) throw new Error('carrito: el auto se sale de la pista');
  if (xC(T) > XT.max || vC(T) > VT.max) throw new Error('carrito: se sale de las gráficas');
  // Los letreros de los saltos («1 m», «3 m»…) no se enciman y cada uno cabe en su tramo.
  for (let n = 2; n <= T; n++) {
    const a = (xC(n - 2) + xC(n - 1)) / 2 * S, b = (xC(n - 1) + xC(n)) / 2 * S;
    if (b - a < 3 * LETRA_SALTO + 4) throw new Error('carrito: dos letreros de los saltos se enciman');
  }
}

function carrito(svg) {
  const root = svg.closest('[data-carrito]');
  const repetir = root ? root.querySelector(':scope > .practice-actions [data-repetir]') : null;

  /* El fondo, de una vez. */
  const fondo = make('g', {}, svg);
  // La pista: el piso donde ruedan las llantas y, abajo, el eje x como regla (cada metro; un número cada 4).
  make('path', { d: `M${xPista(PISTA.desde)},${PISO}H${xPista(PISTA.hasta)}`, class: 'pista__piso' }, fondo);
  let regla = `M${xPista(0)},${EJE}H${r2(xPista(PISTA.hasta) + 6)}`;
  for (let n = 0; n <= 20; n++) {
    const larga = n % 4 === 0;
    regla += `M${r2(xPista(n))},${EJE - (larga ? 5 : 3)}V${EJE + (larga ? 5 : 3)}`;
  }
  make('path', { d: regla, class: 'pista__eje' }, fondo);
  const punta = xPista(PISTA.hasta) + 13;
  make('path', { d: `M${r2(punta)},${EJE}L${r2(punta - 7)},${EJE - 4}V${EJE + 4}Z`, class: 'pista__punta' }, fondo);
  for (let n = 0; n <= 20; n += 4) texto({ x: xPista(n), y: EJE + 15, class: 'pista__numero', 'text-anchor': 'middle' }, fondo, n);
  texto({ x: r2(punta), y: EJE - 8, class: 'pista__numero pista__numero--eje', 'text-anchor': 'end' }, fondo, 'x (m)');

  // Las dos gráficas: rejilla (cada segundo, cada 4 m y cada 2 m/s), ejes con punta, números y nombres.
  let rejilla = '';
  for (let t = 1; t <= T; t++) rejilla += `M${tX(t)},${XT.arriba}V${XT.abajo}M${tX(t)},${VT.arriba}V${VT.abajo}`;
  for (let x = XT.paso; x <= XT.max; x += XT.paso) rejilla += `M${PL},${r2(yX(x))}H${tX(T)}`;
  for (let v = VT.paso; v <= VT.max; v += VT.paso) rejilla += `M${PL},${r2(yV(v))}H${tX(T)}`;
  make('path', { d: rejilla, class: 'mrua-rejilla' }, fondo);
  make('path', { d: `M${PL},${XT.arriba - 8}V${XT.abajo}H${tX(T) + 10}M${PL},${VT.arriba - 8}V${VT.abajo}H${tX(T) + 10}`, class: 'mrua-eje' }, fondo);
  let puntas = '';
  for (const g of [XT, VT]) puntas += `M${PL},${g.arriba - 14}l-3.5 7h7zM${tX(T) + 16},${g.abajo}l-7 -3.5v7z`;
  make('path', { d: puntas, class: 'mrua-punta' }, fondo);
  for (let x = 0; x <= XT.max; x += XT.paso) texto({ x: PL - 6, y: r2(yX(x) + 3.5), class: 'mrua-num', 'text-anchor': 'end' }, fondo, x);
  for (let v = 0; v <= VT.max; v += VT.paso) texto({ x: PL - 6, y: r2(yV(v) + 3.5), class: 'mrua-num', 'text-anchor': 'end' }, fondo, v);
  for (let t = 0; t <= T; t++) texto({ x: tX(t), y: Y_TIEMPOS, class: 'mrua-num', 'text-anchor': 'middle' }, fondo, t + NB + 's');
  const titulo = (txt, y) => texto({ x: 13, y: r2(y), class: 'mrua-titulo', 'text-anchor': 'middle', transform: `rotate(-90 13 ${r2(y)})` }, fondo, txt);
  titulo('x (m)', (XT.arriba + XT.abajo) / 2);
  titulo('v (m/s)', (VT.arriba + VT.abajo) / 2);

  /* Lo que cambia. */
  const capaMarcas = make('g', {}, svg);
  const marcas = [], saltos = [], puntosX = [], puntosV = [];
  for (let n = 0; n <= T; n++) {
    marcas.push(make('circle', { cx: xPista(xC(n)), cy: PISO, r: 0, class: 'mrua-marca' }, capaMarcas));
    if (n > 0) {
      saltos.push(texto({ x: xPista((xC(n - 1) + xC(n)) / 2), y: Y_SALTO, class: 'mrua-salto', 'text-anchor': 'middle', opacity: 0 },
        capaMarcas, (xC(n) - xC(n - 1)) + NB + 'm'));
    }
  }
  const cursor = make('path', { class: 'mrua-cursor', d: 'M0,0' }, svg);
  const curvaX = make('path', { class: 'mrua-curva', d: 'M0,0' }, svg);
  const curvaV = make('path', { class: 'mrua-curva', d: 'M0,0' }, svg);
  for (let n = 0; n <= T; n++) {
    puntosX.push(make('circle', { cx: tX(n), cy: yX(xC(n)), r: 3, class: 'mrua-punto' }, svg));
    puntosV.push(make('circle', { cx: tX(n), cy: yV(vC(n)), r: 3, class: 'mrua-punto' }, svg));
  }
  const ahoraX = make('circle', { r: 4.2, class: 'mrua-punto mrua-punto--ahora' }, svg);
  const ahoraV = make('circle', { r: 4.2, class: 'mrua-punto mrua-punto--ahora' }, svg);
  // Los nombres, arriba a la izquierda de cada gráfica: ahí no pasa ninguna curva.
  const nombreV = texto({ x: PL + 8, y: VT.arriba + 12, class: 'mrua-nombre', opacity: 0 }, svg, 'recta: +2 m/s cada segundo');
  const nombreX = texto({ x: PL + 8, y: XT.arriba + 12, class: 'mrua-nombre', opacity: 0 }, svg, 'parábola');
  const lectura = make('text', { x: 14, y: 20, class: 'mrua-lectura' }, svg);
  const lecturaT = make('tspan', {}, lectura);
  const lecturaX = make('tspan', { dx: 16 }, lectura);
  const lecturaV = make('tspan', { dx: 16 }, lectura);
  texto({ x: 426, y: 20, class: 'mrua-nota', 'text-anchor': 'end' }, svg, 'cámara lenta');
  const flecha = make('g', { class: 'mrua-flecha' }, svg);
  const flechaCuerpo = make('path', { class: 'pista__flecha', d: 'M0,0' }, flecha);
  const flechaPunta = make('path', { class: 'pista__flecha-punta', d: 'M0,0' }, flecha);

  // x es la defensa de atrás; el centro del auto va medio auto adelante. Rueda sin patinar.
  const auto = cocheLado(svg, S), ponAuto = x => auto.pon(xPista(x - TRASERA), PISO, x - xC(0));

  let t = 0;

  function draw(reloj) {
    const tv = clamp((reloj - PAUSA_C) * RITMO_C, 0, T);       // el tiempo de la física
    const x = xC(tv), v = vC(tv);
    ponAuto(x);
    for (let n = 0; n <= T; n++) {
      // La marca del segundo n aparece justo cuando la defensa pasa por ahí, y «cae» en 0.25 s.
      const ya = n === 0 || tv >= n - 1e-9;
      const crece = n === 0 ? 1 : suave((reloj - alRelojC(n)) / 0.25);
      set(marcas[n], { r: ya ? 2.6 * crece : 0 });
      puntosX[n].style.display = ya ? '' : 'none';
      puntosV[n].style.display = ya ? '' : 'none';
      if (n > 0) set(saltos[n - 1], { opacity: ya ? suave((reloj - alRelojC(n)) / 0.5) : 0 });
    }
    // x–t: la parábola x = t², como Bézier cuadrática exacta (control en t/2 sobre el eje); v–t: la recta.
    set(curvaX, { d: tv > 0 ? `M${PL},${yX(0)}Q${r2(tX(tv / 2))},${yX(0)},${r2(tX(tv))},${r2(yX(x))}` : 'M0,0' });
    set(curvaV, { d: `M${PL},${yV(0)}L${r2(tX(tv))},${r2(yV(v))}` });
    set(ahoraX, { cx: tX(tv), cy: yX(x) });
    set(ahoraV, { cx: tX(tv), cy: yV(v) });
    set(cursor, { d: tv > 0 && tv < T ? `M${r2(tX(tv))},${XT.arriba - 2}V${VT.abajo + 2}` : 'M0,0' });
    set(nombreV, { opacity: suave((reloj - LETREROS_C[0]) / 0.6) });
    set(nombreX, { opacity: suave((reloj - LETREROS_C[1]) / 0.6) });
    // t, de décima en décima; x y v, de ese mismo t.
    const tl = decimaP(tv);
    lecturaT.textContent = 't = ' + tl.toFixed(1) + NB + 's';
    lecturaX.textContent = 'x = ' + uno(xC(tl)) + NB + 'm';
    lecturaV.textContent = 'v = ' + uno(vC(tl)) + NB + 'm/s';
    // La flecha de la velocidad, sobre el auto: crece 5 px por cada m/s. Si es más corta que su punta
    // (6 px), no se dibuja: una punta sola apuntaría bien pero su línea saldría hacia atrás.
    if (v * POR_MS < 8) {
      flecha.setAttribute('opacity', 0);
    } else {
      const x1 = xPista(x - TRASERA), x2 = x1 + v * POR_MS;
      flecha.setAttribute('opacity', 1);
      set(flechaCuerpo, { d: `M${r2(x1)},${Y_FLECHA}H${r2(x2 - 5)}` });
      set(flechaPunta, { d: `M${r2(x2)},${Y_FLECHA}L${r2(x2 - 6)},${Y_FLECHA - 3.5}L${r2(x2 - 6)},${Y_FLECHA + 3.5}Z` });
    }
  }

  function empieza(animar) {
    t = animar && !reducedMotion.matches ? 0 : FIN_C;
    draw(t);
  }

  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < FIN_C) { t += dt; draw(Math.min(t, FIN_C)); } },
    still() { t = FIN_C; draw(t); }
  };
}

/* ================================================================
   La pelota
   ================================================================ */
const V0 = 10, G = 10;
const T_ARRIBA = V0 / G, T_AIRE = 2 * V0 / G;  // 1 s subiendo y 2 s en el aire
const hP = t => V0 * t - G * t * t / 2;
const vP = t => V0 - G * t;
const H_MAX = V0 * V0 / (2 * G);

// El dibujo (viewBox de 440 × 322).
const K = 38;                                  // px por metro: en la regla y en la gráfica
const Y0 = 236;                                // h = 0: el centro de la pelota cuando está en la mano
const yH = h => Y0 - h * K;
const XB = 84;                                 // la pelota sube y baja por aquí
const R_PELOTA = 0.11;                         // m: un balón de voleibol
const PALMA = 1.53;                            // m: la palma, sobre el piso, al soltarla
const LUGAR = -0.6;                            // m: dónde está parada, desde la columna de la pelota
const SUELO = -(PALMA + R_PELOTA);             // h del piso
const REGLA = 40;                              // x de la regla
const AXP = 168, TSP = 116;                    // la gráfica: t = 0 en AXP, 116 px por segundo
const H_GRAF = 5.5;                            // m: hasta dónde llega el eje h de la gráfica
const tP = t => AXP + t * TSP;
// Cámara lenta pareja: 0.4 s de física por cada segundo de la escena, todo el vuelo (el mismo factor
// arriba que abajo: un ritmo que cambia haría parecer que la pelota flota arriba).
const RITMO_P = 0.4, PAUSA_P = 1.0, POR_MS_P = 3;
const SUBE_FIN = PAUSA_P + T_ARRIBA / RITMO_P;
const BAJA_INICIO = SUBE_FIN;
const BAJA_FIN = PAUSA_P + T_AIRE / RITMO_P;
const LETRERO_VERTICE = BAJA_FIN + 0.7;
const FIN_P = LETRERO_VERTICE + 0.8;
// Del reloj de la escena al tiempo de la física.
const fisicaP = reloj => clamp((reloj - PAUSA_P) * RITMO_P, 0, T_AIRE);
// La lectura, de décima en décima de segundo (el 1e-9, para que 0.3 / 0.1 no quede en 2.999…).
const decimaP = tv => Math.floor(tv * 10 + 1e-9) / 10;

// La persona, de lado y mirando a la derecha, en metros: x desde la columna de la pelota, y desde el piso. La lanza como un balón de
// voleibol: el antebrazo hacia adelante, la palma hacia arriba y la muñeca casi derecha. «z» son los segundos de la escena desde
// que la suelta: antes dobla las rodillas, baja la mano y la sube en arco con todo el cuerpo; la sigue con la mirada, vuelve a
// subir la mano y, al recibirla, cede y la baja a donde empezó.
const VUELO = T_AIRE / RITMO_P, RAPIDEZ = V0 * RITMO_P;       // en segundos de la escena
const HONDO = 0.5, IMPULSO = 2 * HONDO / RAPIDEZ;             // la acelera pareja medio metro: llega a h = 0 con la rapidez de salida
const CEDE = 0.2, FRENADA = 2 * CEDE / RAPIDEZ;               // y al recibirla la detiene en 20 cm
const SIGUE = 0.05, TOPE = RAPIDEZ * SIGUE / 2;               // al soltarla, la mano todavía sube un poco
const REPOSA = [-0.2, -0.3];                                  // donde la sostiene antes y después: x y h del centro de la pelota
const arco = h => -0.17 * (h / HONDO) ** 2;                   // la x mientras la sube: en h = 0 ya va derecho hacia arriba
const camino = T => { const x = curva(T.map(p => [p[0], p[1]])), h = curva(T.map(p => [p[0], p[2]])); return z => [x(z), h(z)]; };
const ANTES = camino([[-1.1, ...REPOSA], [-0.8, ...REPOSA], [-IMPULSO - 0.1, arco(HONDO), -HONDO], [-IMPULSO, arco(HONDO), -HONDO]]);
const LIBRE = camino([[SIGUE, arco(TOPE), TOPE], [0.16, -0.02, TOPE - 0.03], [0.8, -0.16, -0.24], [1.4, ...REPOSA], [VUELO - 1.4, ...REPOSA], [VUELO - 0.45, -0.015, 0.01], [VUELO - 0.16, 0, 0.035], [VUELO, 0, 0]]);
const LUEGO = camino([[0, arco(CEDE), -CEDE], [0.12, arco(CEDE) - 0.01, -CEDE - 0.015], [0.8, ...REPOSA], [1.2, ...REPOSA]]);
// Dónde va el centro de la pelota mientras está en la mano; y, mientras vuela, dónde la esperaría la mano.
function mano(z) {
  const enArco = h => [arco(h), h];
  if (z <= -IMPULSO) return ANTES(z);
  if (z <= 0) return enArco(-HONDO + RAPIDEZ * (z + IMPULSO) ** 2 / (2 * IMPULSO));
  if (z <= VUELO) return z < SIGUE ? enArco(RAPIDEZ * z * (1 - z / (2 * SIGUE))) : LIBRE(z);
  const q = z - VUELO; return q < FRENADA ? enArco(-RAPIDEZ * q + RAPIDEZ * q * q / (2 * FRENADA)) : LUEGO(q - FRENADA);
}
// Cuánto bajan las yemas, en grados: la mano sigue al antebrazo, con la palma casi plana mientras la pelota va en ella.
const YEMAS = curva([[-1.1, 4], [-0.8, 4], [-IMPULSO, 14], [-0.08, 0], [0, -8], [SIGUE, -17], [0.2, -24], [0.9, -5], [VUELO - 1.4, -5], [VUELO - 0.4, -11], [VUELO, -9], [VUELO + 0.14, -2], [VUELO + 0.9, 4]]);
const BAJA = curva([[-0.85, 0.012], [-0.32, 0.1], [-0.22, 0.095], [0, -0.012], [0.25, 0.012], [VUELO - 0.3, 0.012], [VUELO, 0], [VUELO + 0.18, 0.045], [VUELO + 0.9, 0.012]]);
const LADEA = curva([[-0.3, 0], [0, 4.5], [0.15, 4.5], [0.8, 0], [VUELO - 0.7, 0], [VUELO - 0.15, 3.5], [VUELO, 3], [VUELO + 0.6, 0]]);
const TALONES = curva([[-0.2, 0], [0, 12], [0.12, 13], [0.45, 0], [VUELO - 0.4, 0], [VUELO, 5], [VUELO + 0.12, 0]]);
const MIRADA = curva([[-0.9, 10], [-0.25, 12], [0, -2], [0.25, -16], [0.7, -27], [1.6, -32], [VUELO - 1.2, -30], [VUELO - 0.25, -14], [VUELO, -2], [VUELO + 0.3, 9], [VUELO + 0.9, 10]]);
const APOYO = [0.0115, 0.095];                                // en la mano: qué tan arriba del eje de la muñeca y a qué distancia de ella se apoya la pelota
function lanza(z) {
  const g = TALONES(z) * RAD, cadera = [LUGAR - 0.5 * Math.max(0, BAJA(z)), CU.TOBILLO + 0.8785 - BAJA(z)], inclina = (30 * Math.max(0, BAJA(z)) + LADEA(z) - 1) * RAD, y = CU.TOBILLO * Math.cos(g) + CU.DEDOS * Math.sin(g);
  const pies = [-0.08, 0.07].map(d => [LUGAR + d + CU.DEDOS * (1 - Math.cos(g)) + (CU.TOBILLO - CU.SUELA) * Math.sin(g), y - CU.SUELA * (Math.cos(g) - 1), g, g]), libre = cuelga(hombroDe(cadera, inclina), -0.04 - 3 * BAJA(z), 0.2 + 3 * Math.max(0, BAJA(z)));
  const [x, h] = mano(z), t = YEMAS(z) * RAD, gira1 = t - Math.PI / 2, q = gira([APOYO[0], CU.MANO - APOYO[1]], gira1);
  return postura({ cadera, inclina, cabeza: MIRADA(z) * RAD, pies, manos: [libre, { p: [x - R_PELOTA * Math.sin(t) - q[0], PALMA + R_PELOTA + h - R_PELOTA * Math.cos(t) - q[1]], g: gira1, tipo: 'balon' }] });
}

// Se comprueba al cargar: la física de la pelota y que nada atraviese nada.
{
  const casi = (a, b) => Math.abs(a - b) < 1e-9;
  if (!casi(hP(T_ARRIBA), H_MAX) || !casi(H_MAX, 5) || !casi(vP(T_ARRIBA), 0)) throw new Error('pelota: arriba no está en 5 m con v = 0');
  if (!casi(hP(T_AIRE), 0) || !casi(vP(T_AIRE), -V0)) throw new Error('pelota: no vuelve a la mano con la rapidez con que salió');
  for (let t = 0; t <= T_AIRE + 1e-9; t += 0.001) {
    if (hP(t) < -1e-9) throw new Error('pelota: se mete en la mano');
    if (hP(t) > H_MAX + 1e-9) throw new Error('pelota: sube de más');
  }
  // La Bézier de la gráfica es la parábola (control en t/2, 5t), en varios cortes.
  for (const tf of [0.3, 1, 1.7, 2]) {
    for (let s = 0; s <= 1 + 1e-9; s += 0.1) {
      const tt = s * tf, hh = 2 * s * (1 - s) * (V0 * tf / 2) + s * s * hP(tf);
      if (Math.abs(hh - hP(tt)) > 1e-9) throw new Error('pelota: la gráfica no es su parábola');
    }
  }
  // La persona: brazos y piernas alcanzan, la muñeca no se quiebra, y la pelota en la mano no toca ni la cara ni el pecho.
  for (let z = -1; z <= VUELO + 1.5; z += 0.02) {
    const q = lanza(z), falla = m => { throw new Error(`pelota: ${m} (${z.toFixed(2)} s)`); }, [, b] = q.brazos, ante = Math.atan2(b.medio[0] - b.fin[0], b.medio[1] - b.fin[1]), dobla = q.manos[1].g - ante;
    if (![...q.brazos, ...q.piernas].every(b => b.alcanza)) falla('la persona no alcanza');
    if (Math.cos(dobla) < Math.cos(40 * RAD)) falla('la muñeca se quiebra');
    if (z > 0 && z < VUELO) continue;
    const [x, h] = mano(z), alta = PALMA + R_PELOTA + h, cara = gira([0.02, CU.TORSO + 0.2], q.inclina);
    if (x - R_PELOTA - q.cadera[0] - (alta - q.cadera[1]) * Math.tan(q.inclina) < 0.16) falla('la pelota toca el pecho');
    if (Math.hypot(x - q.cadera[0] - cara[0], alta - q.cadera[1] - cara[1]) < R_PELOTA + 0.16) falla('la pelota toca la cara');
  }
  if (yH(H_GRAF) < 24) throw new Error('pelota: la gráfica se come la lectura');
}

function pelota(svg) {
  const root = svg.closest('[data-pelota]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  const X = x => XB + x * K, Y = y => yH(SUELO + y);
  const pt = ([x, y]) => `${r2(X(x))},${r2(Y(y))}`;
  const linea = puntos => 'M' + puntos.map(pt).join('L');

  /* El fondo, de una vez. */
  const fondo = make('g', {}, svg);
  // La regla, de 0 a 5 m sobre la mano (rayitas cada medio metro), y la rejilla de cada metro, que es
  // la misma para la columna de la pelota y para la gráfica.
  let regla = `M${REGLA},${Y0}V${r2(yH(H_GRAF))}`, rejilla = '';
  for (let k = 0; k <= 2 * H_MAX; k++) regla += `M${REGLA},${r2(yH(k / 2))}h${k % 2 ? 3 : 5}`;
  for (let h = 1; h <= H_MAX; h++) rejilla += `M${REGLA},${r2(yH(h))}H${r2(tP(T_AIRE))}`;
  for (let k = 1; k <= 2 * T_AIRE; k++) rejilla += `M${r2(tP(k / 2))},${Y0}V${r2(yH(H_MAX))}`;
  make('path', { d: rejilla, class: 'mrua-rejilla' }, fondo);
  make('path', { d: regla, class: 'mrua-eje' }, fondo);
  for (let h = 0; h <= H_MAX; h++) texto({ x: REGLA - 6, y: r2(yH(h) + 3.5), class: 'mrua-num', 'text-anchor': 'end' }, fondo, h);
  const medio = r2(yH(2.5));
  texto({ x: 11, y: medio, class: 'mrua-titulo', 'text-anchor': 'middle', transform: `rotate(-90 11 ${medio})` }, fondo, 'h (m)');
  // La gráfica: sus ejes con punta, los tiempos y el nombre del eje.
  make('path', { d: `M${AXP},${r2(yH(H_GRAF))}V${Y0}H${r2(tP(T_AIRE) + 12)}`, class: 'mrua-eje' }, fondo);
  make('path', { d: `M${AXP},${r2(yH(H_GRAF) - 6)}l-3.5 7h7zM${r2(tP(T_AIRE) + 18)},${Y0}l-7 -3.5v7z`, class: 'mrua-punta' }, fondo);
  for (let k = 0; k <= 2 * T_AIRE; k++) texto({ x: tP(k / 2), y: Y0 + 15, class: 'mrua-num', 'text-anchor': 'middle' }, fondo, String(k / 2));
  texto({ x: 438, y: Y0 + 30, class: 'mrua-titulo', 'text-anchor': 'end' }, fondo, 't (s)');
  // El piso y la persona (lo de atrás primero).
  make('path', { d: `M${r2(X(LUGAR - 0.36))},${r2(Y(0))}H${r2(X(0.2))}`, class: 'pista__piso' }, fondo);
  const persona = make('g', {}, fondo), capa = () => make('g', {}, persona);
  const quien = repartidor({ atras: capa(), cuerpo: capa(), adelante: capa() }, K, Y(0), XB);

  /* Lo que cambia. */
  const guia = make('path', { class: 'mrua-guia', d: 'M0,0' }, svg);
  const curva = make('path', { class: 'mrua-curva', d: 'M0,0' }, svg);
  const MEDIOS = [0, 0.5, 1, 1.5, 2];
  const puntos = MEDIOS.map(tt => make('circle', { cx: tP(tt), cy: yH(hP(tt)), r: 3, class: 'mrua-punto' }, svg));
  const ahora = make('circle', { r: 4.2, class: 'mrua-punto mrua-punto--ahora' }, svg);
  const vertice = make('g', { opacity: 0 }, svg);
  make('circle', { cx: tP(T_ARRIBA), cy: yH(H_MAX), r: 4.6, class: 'mrua-vertice' }, vertice);
  texto({ x: tP(T_ARRIBA), y: r2(yH(H_MAX) - 10), class: 'mrua-nombre', 'text-anchor': 'middle' }, vertice, 'vértice (1' + NB + 's, 5' + NB + 'm)');
  // Arriba se queda una copia tenue de la pelota, con su «v = 0».
  const fantasma = make('circle', { cx: XB, cy: yH(H_MAX), r: R_PELOTA * K, class: 'mrua-pelota mrua-pelota--fantasma', opacity: 0 }, svg);
  // Y otra donde regresa a la mano: ahí se quedan la guía y la flecha de los 10 m/s, mientras la persona la baja.
  const regresa = make('circle', { cx: XB, cy: Y0, r: R_PELOTA * K, class: 'mrua-pelota mrua-pelota--fantasma', opacity: 0 }, svg);
  const arriba = texto({ x: XB, y: r2(yH(H_MAX) - 10), class: 'mrua-nombre', 'text-anchor': 'middle', opacity: 0 }, svg, 'v = 0');
  const bola = make('circle', { cx: XB, cy: Y0, r: R_PELOTA * K, class: 'mrua-pelota' }, svg);
  const flecha = make('g', { class: 'mrua-flecha' }, svg);
  const flechaCuerpo = make('path', { class: 'pista__flecha', d: 'M0,0' }, flecha);
  const flechaPunta = make('path', { class: 'pista__flecha-punta', d: 'M0,0' }, flecha);
  const lectura = make('text', { x: 438, y: 20, class: 'mrua-lectura', 'text-anchor': 'end' }, svg);
  const lecturaT = make('tspan', {}, lectura);
  const lecturaH = make('tspan', { dx: 16 }, lectura);
  const lecturaV = make('tspan', { dx: 16 }, lectura);
  texto({ x: 438, y: 38, class: 'mrua-nota', 'text-anchor': 'end' }, svg, 'cámara lenta');

  let t = 0;

  function draw(reloj) {
    const tv = fisicaP(reloj), z = reloj - PAUSA_P;
    const h = hP(tv), v = vP(tv), y = yH(h);
    quien(lanza(z));
    const [xb, hb] = z < 0 || z > VUELO ? mano(z) : [0, h]; set(bola, { cx: r2(X(xb)), cy: r2(yH(hb)) });
    // Los datos empiezan cuando la pelota sale de la mano.
    const va = suave(z / 0.15 + 1); set(lectura, { opacity: va });
    // La parábola h = 10t − 5t², como Bézier cuadrática exacta (control en t/2, 5t).
    set(curva, { d: tv > 0 ? `M${AXP},${Y0}Q${r2(tP(tv / 2))},${r2(yH(V0 * tv / 2))},${r2(tP(tv))},${r2(y)}` : 'M0,0' });
    set(ahora, { cx: tP(tv), cy: y });
    MEDIOS.forEach((tt, i) => { puntos[i].style.display = tv >= tt - 1e-9 ? '' : 'none'; });
    // La guía une la pelota con su punto: van a la misma altura.
    set(guia, { d: `M${XB + 20},${r2(y)}H${r2(tP(tv) - 6)}`, opacity: va });
    // La flecha de la velocidad, a la derecha de la pelota: 3 px por cada m/s, hacia donde va. Cerca de
    // lo más alto es más corta que su punta (6 px): ahí no se dibuja.
    if (Math.abs(v) * POR_MS_P < 8 || z < 0) {
      flecha.setAttribute('opacity', 0);
    } else {
      const x = XB + 13, sentido = Math.sign(v), y2 = y - v * POR_MS_P;
      flecha.setAttribute('opacity', 1);
      set(flechaCuerpo, { d: `M${x},${r2(y)}V${r2(y2 + sentido * 5)}` });
      set(flechaPunta, { d: `M${x},${r2(y2)}L${x - 3.5},${r2(y2 + sentido * 6)}L${x + 3.5},${r2(y2 + sentido * 6)}Z` });
    }
    const enArriba = suave((reloj - SUBE_FIN) / 0.5);
    set(arriba, { opacity: enArriba });
    set(fantasma, { opacity: reloj > BAJA_INICIO ? suave((reloj - BAJA_INICIO) / 0.4) * 0.3 : 0 });
    set(regresa, { opacity: suave((z - VUELO) / 0.25) * 0.3 });
    set(vertice, { opacity: suave((reloj - LETRERO_VERTICE) / 0.6) });
    // t, de décima en décima; h y v, de ese mismo t: h sale exacta con dos decimales y v con uno.
    const tl = decimaP(tv);
    lecturaT.textContent = 't = ' + tl.toFixed(1) + NB + 's';
    lecturaH.textContent = 'h = ' + hP(tl).toFixed(2) + NB + 'm';
    lecturaV.textContent = 'v = ' + conSigno(vP(tl)) + NB + 'm/s';
  }

  function empieza(animar) {
    t = animar && !reducedMotion.matches ? 0 : FIN_P;
    draw(t);
  }

  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < FIN_P) { t += dt; draw(Math.min(t, FIN_P)); } },
    still() { t = FIN_P; draw(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { carrito, pelota };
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
