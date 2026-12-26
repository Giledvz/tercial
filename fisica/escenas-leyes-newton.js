/* Escenas de «Leyes de Newton» (Física, semana 11). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro final. Al llegar a su pantalla en la tele
   (tercial:diapositiva) o con «Repetir», vuelve a empezar. Este módulo atiende tres escenas:
   data-escena-fisica="inercia", "proporcion" y "reaccion".

   ---------------- El carrito de baleros ----------------
   El de las calles: una tabla sobre dos travesaños, con un balero en cada punta (de lado se ven dos).
   Mide 56 px de largo y 9.8 px de alto; sus baleros, 3.4 px de radio (en un carrito de 80 cm, baleros
   de unos 10 cm). El balero no toca la tabla. La tabla y los baleros están dibujados y el código los
   mueve. Ruedan sin patinar: el balero gira lo que avanzó el carrito entre su radio (ω = v/r). El doble de masa es otro
   carrito igual, amarrado encima: sus baleros van quietos sobre la tabla de abajo.
   Cada segundo, la orilla de atrás de cada carrito deja una marca en el piso. Las flechas de fuerza
   salen del carrito que recibe la fuerza, del lado hacia el que empuja, y su largo es proporcional a
   la fuerza; si la fuerza es casi 0, no se dibujan. Nada lleva regla en metros: las distancias se
   miden en u, una unidad de la pista. Las tres van en cámara lenta y lo dice un rótulo, como en
   Fluidos y Conversiones: inercia y proporción, a 0.6 s de física por segundo, parejo.

   ---------------- Inercia: sin fuerza y con fuerza ----------------
   Dos pistas. Arriba, un carrito que ya venía rodando a 2 u/s entra por la izquierda y nadie lo
   empuja: pasa por la marca 0 en t = 0 y deja una marca cada 2 u. Abajo, otro sale del reposo en
   t = 0 con una fuerza constante que le da 1 u/s²: sus marcas quedan en ½at² = 0, 0.5, 2, 4.5 y 8 u,
   así que entre una y otra hay 0.5, 1.5, 2.5 y 3.5 u: 1, 3, 5 y 7 tramos de 0.5 u (las del de arriba,
   4, 4, 4 y 4). Los dos llegan a la marca de 8 u en t = 4 s; el de abajo, al doble de rápido.

   ---------------- Proporción: el doble de fuerza y el doble de masa ----------------
   Tres pistas y tres carritos que salen del reposo en t = 0: F (a = 1 u/s²), 2F (2 u/s²) y F con el
   doble de masa (½ u/s²). Las flechas miden 22, 44 y 22 px. En t = 3 s quedan en 4.5, 9 y 2.25 u:
   en el mismo tiempo, el doble y la mitad. Al final aparecen a, 2a y ½a.

   ---------------- Reacción: dos carritos se empujan ----------------
   Uno solo (m) a la izquierda y otro con otro encima (2m) a la derecha; entre ellos, un resorte
   apretado, atado al de la izquierda, y un hilo que los sujeta. Al cortarse el hilo (t = 0), el
   resorte empuja a los dos con fuerzas iguales y opuestas, F = F₀ cos ωt, durante τ = 0.3 s, hasta
   que vuelve a su largo y deja de tocar al de la derecha. Como la fuerza es la misma y m_A = ½ m_B,
   a cada instante a_A = 2a_B: el centro de masa no se mueve (m_A x_A = m_B x_B) y salen a 2 u/s y
   1 u/s (m_A v_A = m_B v_B). Desde que se separan, una marca cada segundo: las del solo quedan al
   doble de distancia. Cada fase tiene su cámara lenta, pareja, y el rótulo dice cuál: el empujón,
   15 veces más despacio (0.3 s de física duran 4.5 s); cuando el resorte los suelta, la imagen se
   detiene un momento, el rótulo cambia y siguen 2 veces más despacio. Sin rampas entre una y otra:
   un ritmo que sube poco a poco haría parecer que los carritos aceleran después de soltarse.

   Las tres escenas se comprueban al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
const casi = (a, b, e = 1e-9) => Math.abs(a - b) < e;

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
   El carrito de baleros (en px; el origen es la orilla de atrás, sobre el piso)
   ================================================================ */
const LARGO = 56;
const R_BALERO = 3.4;
const EJES = [7, 49];                          // dónde van los baleros
const TABLA = [7.2, 9.8];                      // la tabla, de 7.2 a 9.8 px sobre el piso
const ALTO = TABLA[1];
const Y_FUERZA = (TABLA[0] + TABLA[1]) / 2;    // las flechas salen a media tabla
const SEPARA = 1.5;                            // entre el carrito y el arranque de su flecha
const PUNTA = 6, MEDIA_PUNTA = 3.5, FLECHA_MIN = 9;
const R_MARCA = 2.2;
const grados = px => px / R_BALERO * 180 / Math.PI;   // lo que gira un balero al avanzar px (ω = v/r)

// Los dibujos, en pixeles de cada uno: dónde empieza la tabla en su lienzo y cuántas unidades mide un pixel; el centro y el radio
// del balero. Los travesaños vienen con la tabla y quedan a 7 y a 49, de 2.6 px sobre el piso hasta la tabla.
const IMG = n => new URL(`./img/${n}.webp`, import.meta.url).href;
const MADERA = { de: [620, 81], x: 0.86, y: 1.29, k: LARGO / 618.28 }, BALERO = { medio: 75, radio: 74.62 };

// Dibuja un carrito (y, si lleva, el de encima) en un <g> que se mueve con translate(x piso).
// Devuelve el grupo y los baleros que ruedan sobre el piso.
function carrito(parent, conOtro) {
  const g = make('g', { class: 'newton-carrito' }, parent);
  const baleros = [];
  const uno = (dy, rueda) => {
    const c = make('g', dy ? { transform: `translate(0 ${-dy})` } : {}, g);
    make('image', { href: IMG('carrito-tabla'), x: -MADERA.x * MADERA.k, y: -TABLA[1] - MADERA.y * MADERA.k, width: MADERA.de[0] * MADERA.k, height: MADERA.de[1] * MADERA.k }, c);
    for (const x of EJES) {
      const b = make('g', { transform: `translate(${x} ${-R_BALERO})` }, c), l = R_BALERO * BALERO.medio / BALERO.radio;
      make('circle', { r: 1.5, class: 'newton-eje' }, b);   // la punta del travesaño, que entra en el balero
      const m = make('image', { href: IMG('carrito-balero'), x: -l, y: -l, width: 2 * l, height: 2 * l }, b);
      if (rueda) baleros.push(m);
    }
  };
  uno(0, true);
  if (conOtro) {
    uno(ALTO, false);
    // El amarre: una cuerda que abraza las dos tablas por en medio, entre los travesaños.
    make('path', { d: `M${LARGO / 2},${r2(-2 * ALTO - 0.4)}V${r2(-TABLA[0] + 0.4)}`, class: 'newton-amarre' }, g);
  }
  return {
    g,
    // x: la orilla de atrás, en px del dibujo; avance: lo que ha rodado desde que empezó (px).
    pon(x, piso, avance) {
      set(g, { transform: `translate(${r2(x)} ${piso})` });
      const giro = r2(grados(avance));
      baleros.forEach(b => set(b, { transform: `rotate(${giro})` }));
    }
  };
}

// Una flecha de fuerza: sale de x1 y mide «largo» hacia dir (+1 derecha, −1 izquierda).
function flecha(parent) {
  const g = make('g', { class: 'newton-flecha', opacity: 0 }, parent);
  const cuerpo = make('path', { class: 'newton-flecha__cuerpo', d: 'M0,0' }, g);
  const punta = make('path', { class: 'newton-flecha__punta', d: 'M0,0' }, g);
  return {
    g,
    pon(x1, largo, y, dir) {
      if (!(largo >= FLECHA_MIN)) { g.setAttribute('opacity', 0); return false; }
      const x2 = x1 + dir * largo;
      g.setAttribute('opacity', 1);
      set(cuerpo, { d: `M${r2(x1)},${r2(y)}H${r2(x2 - dir * (PUNTA - 1))}` });
      set(punta, { d: `M${r2(x2)},${r2(y)}L${r2(x2 - dir * PUNTA)},${r2(y - MEDIA_PUNTA)}L${r2(x2 - dir * PUNTA)},${r2(y + MEDIA_PUNTA)}Z` });
      return true;
    }
  };
}

function piso(parent, y) {
  make('path', { d: `M0,${y}H440`, class: 'newton-piso' }, parent);
}

/* ================================================================
   Inercia: sin fuerza y con fuerza (viewBox 440 × 142)
   ================================================================ */
const IN = { S: 41, X0: 22, PISOS: [62, 120], V: 2, A: 1, T: 4, PRE: 1, RITMO: 0.6, FLECHA: 26 };
const xLibre = t => IN.V * t;                                   // u, desde la marca 0
const xEmpujado = t => (t > 0 ? IN.A * t * t / 2 : 0);
const IN_FIN_MOV = (IN.PRE + IN.T) / IN.RITMO;
const IN_FIN = IN_FIN_MOV + 1;
const relojIn = t => (t + IN.PRE) / IN.RITMO;                   // en qué momento del reloj pasa el segundo t
const pxIn = u => IN.X0 + u * IN.S;
const TRAMO = 0.5;                                              // u: el primer tramo del de abajo

/* ================================================================
   Proporción: F, 2F y el doble de masa (viewBox 440 × 164)
   ================================================================ */
const PR = {
  S: 30, X0: 62, PISOS: [48, 96, 144], AS: [1, 2, 0.5], FLECHAS: [22, 44, 22], OTRO: [false, false, true],
  NOMBRES: ['F', '2F', 'F, 2m'], RESULTADOS: ['a', '2a', '½a'], T: 3, PAUSA: 1, RITMO: 0.6
};
const xPr = (i, t) => (t > 0 ? PR.AS[i] * t * t / 2 : 0);
const PR_FIN_MOV = PR.PAUSA + PR.T / PR.RITMO;
const PR_LETREROS = [PR_FIN_MOV + 0.6, PR_FIN_MOV + 1.3, PR_FIN_MOV + 2.0];
const PR_FIN = PR_FIN_MOV + 2.8;
const pxPr = u => PR.X0 + u * PR.S;

/* ================================================================
   Reacción: dos carritos se empujan (viewBox 440 × 132)
   ================================================================ */
const RE = { PISO: 112, MASAS: [1, 2], VREL: 3, TAU: 0.3, T: 3, LC: 12, F_MAX: 30, PAUSA: 1.2, LENTO: 15, DESPUES: 2, CAMBIO: 0.9, S: 31.5 };
const W_RE = Math.PI / (2 * RE.TAU);                            // ω del resorte (rad/s)
const S_MAX = RE.VREL / W_RE;                                   // u que se abre el resorte hasta soltarse
const FRAC_A = RE.MASAS[1] / (RE.MASAS[0] + RE.MASAS[1]);       // 2/3: lo que le toca al de menos masa
const FRAC_B = RE.MASAS[0] / (RE.MASAS[0] + RE.MASAS[1]);       // 1/3
// s: cuánto se ha abierto la separación entre los dos (u). Con el resorte, s = S_MAX (1 − cos ωt);
// suelto, crece parejo a VREL.
const sRel = t => (t <= 0 ? 0 : t < RE.TAU ? S_MAX * (1 - Math.cos(W_RE * t)) : S_MAX + RE.VREL * (t - RE.TAU));
const vRel = t => (t <= 0 ? 0 : t < RE.TAU ? S_MAX * W_RE * Math.sin(W_RE * t) : RE.VREL);
const fuerzaRe = t => (t > 0 && t < RE.TAU ? Math.cos(W_RE * t) : 0);       // F ÷ F₀
const RE_TOTAL = S_MAX + RE.VREL * RE.T;                        // u que se separan hasta el final
const L0 = RE.LC + S_MAX * RE.S;                                // px: el resorte suelto
const RE_IZQ = (440 - (RE_TOTAL * RE.S + RE.LC + 2 * LARGO)) / 2;
const XA0 = RE_IZQ + LARGO + FRAC_A * RE_TOTAL * RE.S;          // orilla de adelante del solo (la derecha)
const XB0 = XA0 + RE.LC;                                        // orilla de atrás del doble (la izquierda)
const xA = t => XA0 - FRAC_A * sRel(t) * RE.S;                  // px
const xB = t => XB0 + FRAC_B * sRel(t) * RE.S;
const RE_FIN_T = RE.TAU + RE.T;
// Dos fases, cada una con su cámara lenta pareja: el empujón, RE.LENTO veces más despacio; al
// soltarse (t = τ), la imagen se detiene RE.CAMBIO s y sigue RE.DESPUES veces más despacio.
const RE_EMPUJON = RE.TAU * RE.LENTO;                           // s de reloj que dura el empujón (4.5)
const RE_SIGUE = RE.PAUSA + RE_EMPUJON + RE.CAMBIO;             // cuando vuelve a moverse
const RE_FIN_MOV = RE_SIGUE + RE.T * RE.DESPUES;
const RE_FIN = RE_FIN_MOV + 1;
function fisicaRe(reloj) {
  const r = reloj - RE.PAUSA;
  if (r <= 0) return 0;
  if (r <= RE_EMPUJON) return r / RE.LENTO;
  if (reloj <= RE_SIGUE) return RE.TAU;
  return Math.min(RE.TAU + (reloj - RE_SIGUE) / RE.DESPUES, RE_FIN_T);
}
// En qué momento del reloj pasa el segundo t (en t = τ, cuando la imagen se detiene).
const relojRe = t => (t <= RE.TAU ? RE.PAUSA + Math.max(t, 0) * RE.LENTO : RE_SIGUE + (Math.min(t, RE_FIN_T) - RE.TAU) * RE.DESPUES);
// El rótulo de cada fase; a la mitad de la pausa, cambia (se apaga y se vuelve a encender).
const veces = n => 'cámara lenta: ' + n + ' veces más despacio';
function rotuloRe(reloj) {
  const u = (reloj - (RE.PAUSA + RE_EMPUJON)) / RE.CAMBIO;
  return { txt: veces(u < 0.5 ? RE.LENTO : RE.DESPUES), op: u <= 0 || u >= 1 ? 1 : Math.abs(Math.cos(Math.PI * u)) };
}

/* ---------------- Se comprueba al cargar ---------------- */
{
  // Inercia: las marcas en v·t y en ½at², con tramos 4, 4, 4, 4 y 1, 3, 5, 7; llegan juntos.
  for (let n = 1; n <= IN.T; n++) {
    if (!casi(xEmpujado(n), IN.A * n * n / 2)) throw new Error('inercia: una marca no está en ½at²');
    if (!casi((xEmpujado(n) - xEmpujado(n - 1)) / TRAMO, 2 * n - 1)) throw new Error('inercia: los tramos no son 1, 3, 5, 7');
    if (!casi((xLibre(n) - xLibre(n - 1)) / TRAMO, 4)) throw new Error('inercia: el de arriba no avanza parejo');
  }
  if (!casi(xLibre(IN.T), xEmpujado(IN.T))) throw new Error('inercia: no llegan juntos');
  if (pxIn(xEmpujado(IN.T)) + LARGO + SEPARA + IN.FLECHA > 438) throw new Error('inercia: la flecha se sale');
  if (pxIn(xLibre(-IN.PRE)) + LARGO > 0) throw new Error('inercia: el de arriba no entra desde afuera');
  if (TRAMO * IN.S < 2 * R_MARCA + 4) throw new Error('inercia: dos marcas se enciman');
  // Proporción: a = F/m (F, 2F y F con 2m), las flechas en proporción y nada se sale.
  const fuerzas = [1, 2, 1], masas = [1, 1, 2];
  for (let i = 0; i < 3; i++) {
    if (!casi(PR.AS[i], fuerzas[i] / masas[i])) throw new Error('proporción: a no es F/m');
    if (!casi(PR.FLECHAS[i] / PR.FLECHAS[0], fuerzas[i])) throw new Error('proporción: una flecha no mide su fuerza');
    if (pxPr(xPr(i, PR.T)) + LARGO + SEPARA + PR.FLECHAS[i] > 438) throw new Error('proporción: algo se sale');
    if (xPr(i, 1) * PR.S < 2 * R_MARCA + 2) throw new Error('proporción: dos marcas se enciman');
  }
  // Reacción: el centro de masa quieto, las fuerzas iguales, las rapideces en razón inversa, el
  // resorte nunca más largo que suelto y nada fuera del dibujo.
  for (let k = 0; k <= 400; k++) {
    const t = k / 400 * RE_FIN_T;
    const dA = XA0 - xA(t), dB = xB(t) - XB0;
    if (!casi(RE.MASAS[0] * dA, RE.MASAS[1] * dB, 1e-6)) throw new Error('reacción: el centro de masa se mueve');
    const hueco = xB(t) - xA(t);
    if (t < RE.TAU && !casi(hueco, RE.LC + sRel(t) * RE.S, 1e-6)) throw new Error('reacción: el resorte no toca a los dos');
    if (t < RE.TAU && hueco > L0 + 1e-6) throw new Error('reacción: el resorte se estira de más');
    if (t > RE.TAU && hueco < L0) throw new Error('reacción: el resorte atraviesa al de la derecha');
  }
  const vA = FRAC_A * RE.VREL, vB = FRAC_B * RE.VREL;
  if (!casi(RE.MASAS[0] * vA, RE.MASAS[1] * vB) || !casi(vA, 2) || !casi(vB, 1)) throw new Error('reacción: no salen a 2 y 1 u/s');
  if (xA(RE_FIN_T) - LARGO < 4 || xB(RE_FIN_T) + LARGO > 436) throw new Error('reacción: un carrito se sale');
  if (XA0 - LARGO - SEPARA - RE.F_MAX < 2 || XB0 + LARGO + SEPARA + RE.F_MAX > 438) throw new Error('reacción: una flecha se sale');
  for (const r of [1.5, 3, 5, RE_SIGUE + 0.5, RE_SIGUE + 3, RE_FIN_MOV - 0.1]) if (!casi(relojRe(fisicaRe(r)), r, 1e-9)) throw new Error('reacción: el reloj no se invierte');
  // Cada fase, pareja: la física avanza lo mismo en cada décima de segundo de reloj de la fase.
  for (const [a, b, k] of [[RE.PAUSA, RE.PAUSA + RE_EMPUJON, RE.LENTO], [RE_SIGUE, RE_FIN_MOV, RE.DESPUES]])
    for (let r = a; r + 0.1 <= b + 1e-9; r += 0.1) if (!casi((fisicaRe(r + 0.1) - fisicaRe(r)) * k, 0.1, 1e-9)) throw new Error('reacción: una fase no es pareja');
}

/* ================================================================
   Escena: inercia
   ================================================================ */
function inercia(svg) {
  const root = svg.closest('[data-inercia]');
  const repetir = root ? root.querySelector(':scope > .practice-actions [data-repetir]') : null;
  const fondo = make('g', {}, svg);
  IN.PISOS.forEach(y => piso(fondo, y));
  texto({ x: 16, y: IN.PISOS[0] - 22, class: 'newton-carril' }, fondo, 'Sin fuerza');
  texto({ x: 16, y: IN.PISOS[1] - 22, class: 'newton-carril' }, fondo, 'Con una fuerza constante');
  // La lectura del tiempo, a la derecha del nombre de la pista de arriba: el carrito pasa por debajo.
  const lectura = texto({ x: 424, y: IN.PISOS[0] - 22, class: 'newton-lectura', 'text-anchor': 'end', opacity: 0 }, svg, '');
  texto({ x: 356, y: IN.PISOS[0] - 22, class: 'newton-nota', 'text-anchor': 'end' }, svg, 'cámara lenta');

  const capa = make('g', {}, svg);
  const marcas = [[], []], tramos = [[], []];
  const posiciones = [xLibre, xEmpujado];
  for (let k = 0; k < 2; k++) {
    for (let n = 0; n <= IN.T; n++) {
      marcas[k].push(make('circle', { cx: pxIn(posiciones[k](n)), cy: IN.PISOS[k], r: 0, class: 'newton-marca' }, capa));
      if (n > 0) {
        const medio = (pxIn(posiciones[k](n - 1)) + pxIn(posiciones[k](n))) / 2;
        const cuantos = Math.round((posiciones[k](n) - posiciones[k](n - 1)) / TRAMO);
        tramos[k].push(texto({ x: medio, y: IN.PISOS[k] + 14, class: 'newton-tramo', 'text-anchor': 'middle', opacity: 0 }, capa, String(cuantos)));
      }
    }
  }
  const libre = carrito(svg, false), empujado = carrito(svg, false);
  const fuerza = flecha(svg);

  let t = 0;
  function draw(reloj) {
    const tv = Math.min(-IN.PRE + reloj * IN.RITMO, IN.T);      // el tiempo de la física
    const xl = xLibre(tv), xe = xEmpujado(tv);
    libre.pon(pxIn(xl), IN.PISOS[0], (xl - xLibre(-IN.PRE)) * IN.S);
    empujado.pon(pxIn(xe), IN.PISOS[1], xe * IN.S);
    // La fuerza actúa desde t = 0: su flecha sale del frente del carrito de abajo.
    if (tv >= 0) fuerza.pon(pxIn(xe) + LARGO + SEPARA, IN.FLECHA, IN.PISOS[1] - Y_FUERZA, 1);
    else fuerza.pon(0, 0, 0, 1);
    for (let k = 0; k < 2; k++) {
      for (let n = 0; n <= IN.T; n++) {
        // La marca del segundo n cae justo cuando la orilla de atrás pasa por ahí, en 0.25 s.
        const ya = tv >= n - 1e-9;
        set(marcas[k][n], { r: ya ? R_MARCA * suave((reloj - relojIn(n)) / 0.25) : 0 });
        if (n > 0) set(tramos[k][n - 1], { opacity: ya ? suave((reloj - relojIn(n)) / 0.5) : 0 });
      }
    }
    lectura.textContent = 't = ' + Math.max(tv, 0).toFixed(1) + NB + 's';
    set(lectura, { opacity: tv >= 0 ? 1 : 0 });
  }

  function empieza(animar) {
    t = animar && !reducedMotion.matches ? 0 : IN_FIN;
    draw(t);
  }
  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < IN_FIN) { t += dt; draw(Math.min(t, IN_FIN)); } },
    still() { t = IN_FIN; draw(t); }
  };
}

/* ================================================================
   Escena: proporción
   ================================================================ */
function proporcion(svg) {
  const root = svg.closest('[data-proporcion]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  const fondo = make('g', {}, svg);
  PR.PISOS.forEach(y => piso(fondo, y));
  PR.NOMBRES.forEach((nombre, i) => texto({ x: 14, y: PR.PISOS[i] - 4, class: 'newton-carril newton-carril--simbolo' }, fondo, nombre));
  // Lo que sale, en la columna de los nombres, debajo de cada uno.
  const resultados = PR.RESULTADOS.map((r, i) => texto({ x: 14, y: PR.PISOS[i] + 14, class: 'newton-resultado', opacity: 0 }, svg, r));
  const lectura = texto({ x: 14, y: 22, class: 'newton-lectura' }, svg, '');
  texto({ x: 426, y: 22, class: 'newton-nota', 'text-anchor': 'end' }, svg, 'cámara lenta');

  const capa = make('g', {}, svg);
  const marcas = PR.AS.map((_, i) => {
    const lista = [];
    for (let n = 0; n <= PR.T; n++) lista.push(make('circle', { cx: pxPr(xPr(i, n)), cy: PR.PISOS[i], r: 0, class: 'newton-marca' }, capa));
    return lista;
  });
  const carros = PR.AS.map((_, i) => carrito(svg, PR.OTRO[i]));
  const flechas = PR.AS.map(() => flecha(svg));
  const relojPr = tf => PR.PAUSA + tf / PR.RITMO;

  let t = 0;
  function draw(reloj) {
    const tv = clamp((reloj - PR.PAUSA) * PR.RITMO, 0, PR.T);
    const empujan = reloj >= PR.PAUSA;
    PR.AS.forEach((_, i) => {
      const x = xPr(i, tv);
      carros[i].pon(pxPr(x), PR.PISOS[i], x * PR.S);
      if (empujan) flechas[i].pon(pxPr(x) + LARGO + SEPARA, PR.FLECHAS[i], PR.PISOS[i] - Y_FUERZA, 1);
      else flechas[i].pon(0, 0, 0, 1);
      for (let n = 0; n <= PR.T; n++) {
        const ya = n === 0 ? empujan : tv >= n - 1e-9;
        set(marcas[i][n], { r: ya ? R_MARCA * suave((reloj - relojPr(n)) / 0.25) : 0 });
      }
      set(resultados[i], { opacity: suave((reloj - PR_LETREROS[i]) / 0.5) });
    });
    lectura.textContent = 't = ' + tv.toFixed(1) + NB + 's';
  }

  function empieza(animar) {
    t = animar && !reducedMotion.matches ? 0 : PR_FIN;
    draw(t);
  }
  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < PR_FIN) { t += dt; draw(Math.min(t, PR_FIN)); } },
    still() { t = PR_FIN; draw(t); }
  };
}

/* ================================================================
   Escena: reacción
   ================================================================ */
function reaccion(svg) {
  const root = svg.closest('[data-reaccion]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  const fondo = make('g', {}, svg);
  piso(fondo, RE.PISO);

  const capa = make('g', {}, svg);
  const marcasA = [], marcasB = [];
  for (let k = 0; k <= RE.T; k++) {
    marcasA.push(make('circle', { cx: xA(RE.TAU + k), cy: RE.PISO, r: 0, class: 'newton-marca' }, capa));
    marcasB.push(make('circle', { cx: xB(RE.TAU + k), cy: RE.PISO, r: 0, class: 'newton-marca' }, capa));
  }
  const resorte = make('path', { class: 'newton-resorte', d: 'M0,0' }, svg);
  const tope = make('path', { class: 'newton-resorte newton-resorte--tope', d: 'M0,0' }, svg);
  const hilo = make('path', { class: 'newton-hilo', d: 'M0,0' }, svg);
  const solo = carrito(svg, false), doble = carrito(svg, true);
  const flechaA = flecha(svg), flechaB = flecha(svg);
  const nombreA = texto({ class: 'newton-masa', 'text-anchor': 'middle' }, svg, 'm');
  const nombreB = texto({ class: 'newton-masa', 'text-anchor': 'middle' }, svg, '2m');
  const fA = texto({ class: 'newton-fuerza', 'text-anchor': 'middle', opacity: 0 }, svg, 'F');
  const fB = texto({ class: 'newton-fuerza', 'text-anchor': 'middle', opacity: 0 }, svg, 'F');
  const Y_RES = RE.PISO - Y_FUERZA, VUELTAS = 6, AMPLITUD = 1.3;
  const rotulo = texto({ x: 430, y: 18, class: 'newton-nota', 'text-anchor': 'end' }, svg, '');

  let t = 0;
  function draw(reloj) {
    const tv = fisicaRe(reloj);
    const ro = rotuloRe(reloj);
    if (rotulo.textContent !== ro.txt) rotulo.textContent = ro.txt;
    set(rotulo, { opacity: r2(ro.op) });
    const a = xA(tv), b = xB(tv);
    // El solo va hacia la izquierda: su orilla de atrás (la derecha) está en a.
    solo.pon(a - LARGO, RE.PISO, a - XA0);
    doble.pon(b, RE.PISO, b - XB0);
    // El resorte, atado al solo: apretado entre los dos mientras empuja; luego, suelto.
    const largo = tv < RE.TAU ? b - a : L0;
    let d = `M${r2(a)},${r2(Y_RES)}`;
    for (let k = 1; k < 2 * VUELTAS; k++) d += `L${r2(a + largo * k / (2 * VUELTAS))},${r2(Y_RES + (k % 2 ? -AMPLITUD : AMPLITUD))}`;
    d += `L${r2(a + largo)},${r2(Y_RES)}`;
    set(resorte, { d });
    set(tope, { d: `M${r2(a + largo)},${r2(Y_RES - 2.2)}V${r2(Y_RES + 2.2)}` });
    // El hilo los sujeta hasta t = 0.
    set(hilo, { d: tv > 0 ? 'M0,0' : `M${r2(a - 3)},${r2(RE.PISO - TABLA[1])}L${r2(a - 1)},${r2(RE.PISO - TABLA[1] - 1.8)}H${r2(b + 1)}L${r2(b + 3)},${r2(RE.PISO - TABLA[1])}` });
    // Las dos fuerzas: iguales y opuestas, cada una sale del carrito que la recibe.
    const largoF = RE.F_MAX * fuerzaRe(tv);
    const vista = flechaA.pon(a - LARGO - SEPARA, largoF, Y_RES, -1);
    flechaB.pon(b + LARGO + SEPARA, largoF, Y_RES, 1);
    set(fA, { x: a - LARGO - SEPARA - largoF / 2, y: Y_RES - 6, opacity: vista ? 1 : 0 });
    set(fB, { x: b + LARGO + SEPARA + largoF / 2, y: Y_RES - 6, opacity: vista ? 1 : 0 });
    set(nombreA, { x: a - LARGO / 2, y: RE.PISO - ALTO - 7 });
    set(nombreB, { x: b + LARGO / 2, y: RE.PISO - 2 * ALTO - 7 });
    for (let k = 0; k <= RE.T; k++) {
      const ya = tv >= RE.TAU + k - 1e-9;
      const r = ya ? R_MARCA * suave((reloj - relojRe(RE.TAU + k)) / 0.25) : 0;
      set(marcasA[k], { r });
      set(marcasB[k], { r });
    }
  }

  function empieza(animar) {
    t = animar && !reducedMotion.matches ? 0 : RE_FIN;
    draw(t);
  }
  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < RE_FIN) { t += dt; draw(Math.min(t, RE_FIN)); } },
    still() { t = RE_FIN; draw(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { inercia, proporcion, reaccion };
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

// Para las pruebas: las cuentas de las tres escenas.
window.__newtonEscenas = {
  IN, PR, RE, LARGO, R_BALERO, ALTO, Y_FUERZA, SEPARA, TRAMO, S_MAX, L0, XA0, XB0, FRAC_A, FRAC_B,
  xLibre, xEmpujado, xPr, sRel, xA, xB, fuerzaRe, relojIn, relojRe, fisicaRe
};
