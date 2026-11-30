/* Escena de «Funciones»: la máquina. Mismo contrato que las de Matemáticas: la escena es
   { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con movimiento
   reducido, dibuja su cuadro final. Usa su propio atributo (data-escena-fn).

   ---------------- La máquina, la tabla y la gráfica ----------------
   Las tres maneras de ver f(x) = 2x + 1, una junto a la otra:
   - la regla es una máquina: la ficha con x entra por la ranura de la izquierda (por detrás
     del frente de la máquina, nunca a través de él), en la cara aparece la cuenta con su
     paréntesis, 2(−2) + 1 = −3, y por la ranura de la derecha sale la ficha con f(x);
   - cada pareja se anota en la tabla;
   - y se vuelve un punto: sale del eje x, en su x, y sube (o baja) hasta su altura f(x) con
     una línea punteada que la mide. Cada punto va por su propia vertical: nada se cruza.
   Las entradas son −2, −1, 0, 1 y 2. La primera va despacio y las demás, cada vez más rápido.
   Luego la recta une los puntos: es la gráfica. Una recta vertical la recorre y se detiene en
   x = 1: la toca una sola vez, en (1, 3). Después la gráfica se aparta, se dibuja la
   circunferencia x² + y² = 5 y la vertical, que ahora llega desde la derecha (así no pasa por
   el nombre de la circunferencia), la toca dos veces en x = 1, en y = 2 y en y = −2: no es
   función. Al final vuelve la gráfica de f con la vertical en x = 1.
   El plano tiene la misma escala en los dos ejes (21 px por unidad): la circunferencia es
   redonda y la recta tiene su inclinación verdadera. Todo se comprueba al cargar.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__fn la congela en
   cualquier instante y devuelve dónde quedó cada cosa. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MENOS = '−';
const num = n => (n < 0 ? MENOS + (-n) : String(n));

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}

/* ---------- La regla, sus entradas y la circunferencia ---------- */
const f = x => 2 * x + 1;
const ENTRADAS = [-2, -1, 0, 1, 2];
const R2 = 5;                                   // x² + y² = 5
const RC = Math.sqrt(R2);
const PRUEBA = 1;                               // la vertical se detiene en x = 1
const P = { XMIN: -3, XMAX: 3, YMIN: -5, YMAX: 7, U: 21, X0: 284, Y0: 22 };
const xP = x => P.X0 + (x - P.XMIN) * P.U;
const yP = y => P.Y0 + (P.YMAX - y) * P.U;
const X1 = xP(P.XMAX), Y1 = yP(P.YMIN);

// La recta va de esquina a esquina del plano, cada punto cabe, la circunferencia cabe con aire
// y la vertical la toca en dos números enteros.
if (f(P.XMIN) !== P.YMIN || f(P.XMAX) !== P.YMAX) throw new Error('funciones: la recta no cruza el plano de esquina a esquina');
ENTRADAS.forEach(a => { if (f(a) < P.YMIN || f(a) > P.YMAX) throw new Error('funciones: f(' + a + ') no cabe'); });
if (RC > P.XMAX - 0.5 || RC > P.YMAX - 0.5) throw new Error('funciones: la circunferencia no cabe');
const YC = Math.sqrt(R2 - PRUEBA * PRUEBA);
if (!Number.isInteger(YC) || !Number.isInteger(f(PRUEBA))) throw new Error('funciones: la vertical debe tocar en enteros');

/* ---------- La máquina, la tabla y la prueba (unidades del viewBox, 440 × 300) ---------- */
const MAQ = { x: 62, y: 26, w: 140, h: 56 };
const MAQ_CX = MAQ.x + MAQ.w / 2;
const RANURA = { y: 41, h: 26 };
const FICHA = { w: 34, h: 20, cy: 54 };
const ENTRA = [31, 90];                         // centro de la ficha: afuera → ya detrás del frente
const SALE = [182, 231];                        // centro de la ficha: detrás del frente → afuera
const TABLA = { x1: 78, x2: 194, colX: 106, colY: 166, div: 136, cab: 121, linea: 128, fila0: 146, paso: 18 };
const PRUEBA_Y = { rotulo: 248, filas: [268, 288] };

// Las fichas nunca se asoman por el frente: entran y salen a la altura de las ranuras.
if (FICHA.cy - FICHA.h / 2 < RANURA.y || FICHA.cy + FICHA.h / 2 > RANURA.y + RANURA.h) throw new Error('funciones: la ficha no cabe en la ranura');
if (ENTRA[1] - FICHA.w / 2 < MAQ.x || SALE[0] + FICHA.w / 2 > MAQ.x + MAQ.w) throw new Error('funciones: la ficha se asoma');

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const RITMO = [1, 0.65, 0.45, 0.4, 0.4];      // la primera, despacio; luego cada vez más rápido
  let t = 0.8;
  const entradas = ENTRADAS.map((a, i) => {
    const k = RITMO[i], e = { a, y: f(a), k };
    e.aparece = t; t += 0.45 * k;
    e.entra = t; t += 0.9 * k;
    t += 0.25 * k;
    e.cuenta = t; t += 1.1 * k;                 // «2(−2) + 1»
    e.resultado = t; t += 0.9 * k;              // «= −3»
    e.sale = t; t += 0.9 * k;
    e.fila = t; t += 0.5 * k;
    e.punto = t; t += 1.1 * k;
    e.limpia = t; t += 0.45 * k;
    t += 0.5 * k;
    return e;
  });
  const L = { entradas };
  t += 0.6; L.recta = t; t += 1.8;
  t += 0.9; L.v1 = { aparece: t }; t += 0.45; L.v1.barre = t; t += 2.8; L.v1.llega = t; t += 2.2; L.v1.va = t; t += 0.5;
  t += 0.4; L.c = { inicio: t }; t += 0.9; L.c.dibuja = t; t += 2.0; t += 0.6;
  L.c.aparece = t; t += 0.45; L.c.barre = t; t += 2.8; L.c.llega = t; t += 2.6; L.c.va = t; t += 0.5;
  t += 0.3; L.r = { inicio: t }; t += 0.6; L.r.vuelve = t; t += 0.9; L.r.vertical = t; t += 0.7;
  L.fin = t + 0.3;
  return L;
}
const L = lineaDeTiempo();

function maquina(svg) {
  const root = svg.closest('[data-maquina]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;

  /* El plano: cuadrícula por unidad, ejes con su punta y su nombre, números en los bordes. */
  const fondo = make('g', {}, svg);
  for (let x = P.XMIN; x <= P.XMAX; x++) {
    make('path', { d: `M${xP(x)} ${P.Y0}V${Y1}`, class: 'fn-rejilla' }, fondo);
    texto(fondo, { x: xP(x), y: Y1 + 14, class: 'fn-numero', 'text-anchor': 'middle' }, num(x));
  }
  for (let y = P.YMIN; y <= P.YMAX; y++) {
    make('path', { d: `M${P.X0} ${yP(y)}H${X1}`, class: 'fn-rejilla' }, fondo);
    if (y % 2 === 0) texto(fondo, { x: P.X0 - 5, y: yP(y) + 3.4, class: 'fn-numero', 'text-anchor': 'end' }, num(y));
  }
  make('path', { d: `M${P.X0} ${yP(0)}H${X1 + 1}`, class: 'fn-eje' }, fondo);
  make('path', { d: `M${X1 + 7} ${yP(0)}l-7 -3.5v7z`, class: 'fn-punta-eje' }, fondo);
  make('path', { d: `M${xP(0)} ${Y1}V${P.Y0 - 1}`, class: 'fn-eje' }, fondo);
  make('path', { d: `M${xP(0)} ${P.Y0 - 7}l-3.5 7h7z`, class: 'fn-punta-eje' }, fondo);
  texto(fondo, { x: X1 + 4, y: yP(0) + 14, class: 'fn-nombre-eje' }, 'x');
  texto(fondo, { x: xP(0) + 7, y: P.Y0 - 1, class: 'fn-nombre-eje' }, 'y');

  /* La gráfica de f: la recta, los puntos y la línea punteada que mide cada altura. */
  const grafica = make('g', {}, svg);
  const recta = make('path', { class: 'fn-grafica' }, grafica);
  const alturas = ENTRADAS.map(() => make('path', { class: 'fn-altura' }, grafica));
  const puntos = ENTRADAS.map(() => make('circle', { r: 4.5, class: 'fn-punto' }, grafica));

  /* La circunferencia x² + y² = 5 y su nombre (con borde del color del fondo: la vertical pasa por detrás). */
  const circulo = make('g', {}, svg);
  const circ = make('path', { class: 'fn-circulo' }, circulo);
  const circNombre = texto(circulo, { x: P.X0 + 6, y: yP(6) + 4, class: 'fn-circulo-nombre fn-cifra' }, 'x² + y² = ' + R2);

  /* La recta vertical, dónde toca y lo que vale ahí. */
  const prueba = make('g', {}, svg);
  const vertical = make('path', { class: 'fn-vertical' }, prueba);
  const toques = [0, 1, 2].map(() => make('circle', { r: 5, class: 'fn-toque' }, prueba));
  const valores = [0, 1, 2].map(() => texto(prueba, { class: 'fn-valor fn-cifra' }, ''));

  /* La máquina: primero las fichas, luego el frente, que las tapa cuando entran o salen. */
  const fichas = make('g', {}, svg);
  const ficha = (cls) => {
    const g = make('g', { opacity: 0 }, fichas);
    make('rect', { x: -FICHA.w / 2, y: -FICHA.h / 2, width: FICHA.w, height: FICHA.h, rx: 4, class: 'fn-ficha ' + cls }, g);
    return { g, t: texto(g, { x: 0, y: 4.5, class: 'fn-ficha__texto fn-cifra', 'text-anchor': 'middle' }, '') };
  };
  const entrada = ficha('fn-ficha--entra'), salida = ficha('fn-ficha--sale');
  const maq = make('g', {}, svg);
  make('rect', { x: MAQ.x, y: MAQ.y, width: MAQ.w, height: MAQ.h, rx: 8, class: 'fn-maquina' }, maq);
  make('rect', { x: MAQ.x - 1.5, y: RANURA.y, width: 3, height: RANURA.h, rx: 1, class: 'fn-ranura' }, maq);
  make('rect', { x: MAQ.x + MAQ.w - 1.5, y: RANURA.y, width: 3, height: RANURA.h, rx: 1, class: 'fn-ranura' }, maq);
  texto(maq, { x: MAQ_CX, y: MAQ.y + 21, class: 'fn-regla fn-cifra', 'text-anchor': 'middle' }, 'f(x) = 2x + 1');
  const cuenta = texto(maq, { x: MAQ_CX + 16, y: MAQ.y + 45, class: 'fn-cuenta fn-cifra', 'text-anchor': 'end', opacity: 0 }, '');
  const resultado = texto(maq, { x: MAQ_CX + 20, y: MAQ.y + 45, class: 'fn-cuenta fn-cifra', opacity: 0 }, '');
  texto(svg, { x: ENTRA[0], y: FICHA.cy - FICHA.h / 2 - 6, class: 'fn-boca', 'text-anchor': 'middle' }, 'x');
  texto(svg, { x: SALE[1], y: FICHA.cy - FICHA.h / 2 - 6, class: 'fn-boca', 'text-anchor': 'middle' }, 'f(x)');

  /* La tabla. */
  const tabla = make('g', {}, svg);
  make('path', { d: `M${TABLA.x1} ${TABLA.linea}H${TABLA.x2}M${TABLA.div} ${TABLA.cab - 13}V${TABLA.fila0 + TABLA.paso * 4 + 6}`, class: 'fn-tabla__linea' }, tabla);
  texto(tabla, { x: TABLA.colX, y: TABLA.cab, class: 'fn-tabla__cabeza', 'text-anchor': 'middle' }, 'x');
  texto(tabla, { x: TABLA.colY, y: TABLA.cab, class: 'fn-tabla__cabeza', 'text-anchor': 'middle' }, 'f(x)');
  const filas = ENTRADAS.map((a, i) => {
    const g = make('g', { opacity: 0 }, tabla);
    const y = TABLA.fila0 + TABLA.paso * i;
    texto(g, { x: TABLA.colX, y, class: 'fn-tabla__dato fn-cifra', 'text-anchor': 'middle' }, num(a));
    texto(g, { x: TABLA.colY, y, class: 'fn-tabla__dato fn-cifra', 'text-anchor': 'middle' }, num(f(a)));
    return g;
  });

  /* Los rótulos de las tres maneras, y la prueba de la vertical con sus dos renglones. */
  texto(svg, { x: 12, y: 15, class: 'fn-rotulo' }, 'REGLA');
  texto(svg, { x: 12, y: 104, class: 'fn-rotulo' }, 'TABLA');
  texto(svg, { x: P.X0, y: 11, class: 'fn-rotulo' }, 'GRÁFICA');
  texto(svg, { x: 12, y: PRUEBA_Y.rotulo, class: 'fn-rotulo' }, 'LA RECTA VERTICAL');
  const veredictos = PRUEBA_Y.filas.map((y, i) => {
    const g = make('g', { opacity: 0 }, svg);
    if (i === 0) make('path', { d: `M13 ${y + 1}l14 -11`, class: 'fn-icono' }, g);
    else make('circle', { cx: 20, cy: y - 4, r: 6.5, class: 'fn-icono' }, g);
    const t = make('text', { x: 34, y, class: 'fn-veredicto fn-cifra' }, g);
    const veces = make('tspan', {}, t);
    veces.textContent = i === 0 ? 'la toca 1 vez' : 'la toca 2 veces';
    const flecha = make('tspan', { class: 'fn-veredicto__flecha' }, t);
    flecha.textContent = ' → ';
    const dice = make('tspan', { class: i === 0 ? 'fn-veredicto__si' : 'fn-veredicto__no' }, t);
    dice.textContent = i === 0 ? 'es función' : 'no es función';
    return g;
  });

  /* ---------- Dibujar el instante t ---------- */
  let t = 0, congelada = false, estado = null;
  const aparece = (tiempo, desde, dura) => suave((tiempo - desde) / dura);

  function dibuja(tiempo) {
    const E = { fichas: [], puntos: [], toques: [] };
    // La parte de f se aparta mientras se prueba la circunferencia y luego vuelve.
    const fuera = tiempo < L.c.inicio ? 0 : tiempo < L.r.vuelve ? aparece(tiempo, L.c.inicio, 0.9) : 1 - aparece(tiempo, L.r.vuelve, 0.9);
    set(grafica, { opacity: 1 - fuera });
    set(maq, { opacity: 1 - 0.72 * fuera });
    set(tabla, { opacity: 1 - 0.72 * fuera });

    // La entrada que se está calculando (una a la vez).
    let e = null;
    for (const cand of L.entradas) if (tiempo >= cand.aparece) e = cand;
    if (e && tiempo < e.limpia + 0.45 * e.k) {
      const k = e.k;
      const dentro = tiempo >= e.entra + 0.9 * k;
      const xe = ENTRA[0] + (ENTRA[1] - ENTRA[0]) * suave((tiempo - e.entra) / (0.9 * k));
      entrada.t.textContent = num(e.a);
      set(entrada.g, { transform: `translate(${r2(xe)} ${FICHA.cy})`, opacity: dentro ? 0 : aparece(tiempo, e.aparece, 0.45 * k) });
      E.fichas.push({ cual: 'entra', cx: xe, visible: !dentro });
      const borra = 1 - aparece(tiempo, e.fila, 0.5 * k);
      cuenta.textContent = '2(' + num(e.a) + ') + 1';
      resultado.textContent = '= ' + num(e.y);
      set(cuenta, { opacity: aparece(tiempo, e.cuenta, 0.45 * k) * borra });
      set(resultado, { opacity: aparece(tiempo, e.resultado, 0.45 * k) * borra });
      const xs = SALE[0] + (SALE[1] - SALE[0]) * suave((tiempo - e.sale) / (0.9 * k));
      salida.t.textContent = num(e.y);
      const ves = tiempo >= e.sale ? 1 - aparece(tiempo, e.limpia, 0.45 * k) : 0;
      set(salida.g, { transform: `translate(${r2(xs)} ${FICHA.cy})`, opacity: ves });
      E.fichas.push({ cual: 'sale', cx: xs, visible: ves > 0 });
    } else {
      set(entrada.g, { opacity: 0 });
      set(salida.g, { opacity: 0 });
      set(cuenta, { opacity: 0 });
      set(resultado, { opacity: 0 });
    }

    // Las filas de la tabla, los puntos y su altura.
    L.entradas.forEach((en, i) => {
      set(filas[i], { opacity: aparece(tiempo, en.fila, 0.5 * en.k) });
      const op = aparece(tiempo, en.punto, 0.25 * en.k);
      const y = en.y * suave((tiempo - en.punto - 0.15 * en.k) / (0.95 * en.k));
      set(puntos[i], { cx: xP(en.a), cy: yP(y), opacity: op });
      set(alturas[i], { d: `M${r2(xP(en.a))} ${r2(yP(0))}V${r2(yP(y))}`, opacity: op * (1 - aparece(tiempo, en.limpia, 0.45 * en.k)) * (Math.abs(y) > 0.05 ? 1 : 0) });
      E.puntos.push({ a: en.a, x: en.a, y, cx: xP(en.a), cy: yP(y), visible: op > 0 });
    });

    // La recta que une los puntos, de izquierda a derecha.
    const u = suave((tiempo - L.recta) / 1.8);
    const xe = P.XMIN + (P.XMAX - P.XMIN) * u;
    set(recta, { d: u > 0 ? `M${xP(P.XMIN)} ${yP(f(P.XMIN))}L${r2(xP(xe))} ${r2(yP(f(xe)))}` : 'M0 0', opacity: u > 0 ? 1 : 0 });
    E.recta = { hasta: xe };

    // La circunferencia, que se dibuja alrededor desde su punto de la derecha.
    const sale = tiempo < L.r.inicio ? 1 : 1 - aparece(tiempo, L.r.inicio, 0.6);
    const uc = suave((tiempo - L.c.dibuja) / 2.0);
    let d = 'M0 0';
    if (uc > 0) {
      const n = Math.max(2, Math.ceil(120 * uc));
      d = '';
      for (let j = 0; j <= n; j++) {
        const th = 2 * Math.PI * uc * j / n;
        d += (j ? 'L' : 'M') + r2(xP(RC * Math.cos(th))) + ' ' + r2(yP(RC * Math.sin(th)));
      }
    }
    set(circ, { d, opacity: uc > 0 ? sale : 0 });
    set(circNombre, { opacity: aparece(tiempo, L.c.dibuja + 1.2, 0.6) * sale });

    // La vertical: primero sobre la recta, luego sobre la circunferencia y al final, quieta en x = 1.
    let xv = null, ov = 0, sobre = null;
    const v1 = aparece(tiempo, L.v1.aparece, 0.45) * (1 - aparece(tiempo, L.v1.va, 0.5));
    const v2 = aparece(tiempo, L.c.aparece, 0.45) * (1 - aparece(tiempo, L.c.va, 0.5));
    const v3 = aparece(tiempo, L.r.vertical, 0.7);
    if (v1 > 0) { xv = P.XMIN + (PRUEBA - P.XMIN) * suave((tiempo - L.v1.barre) / 2.8); ov = v1; sobre = 'recta'; }
    else if (v2 > 0) { xv = P.XMAX + (PRUEBA - P.XMAX) * suave((tiempo - L.c.barre) / 2.8); ov = v2; sobre = 'circulo'; }
    else if (v3 > 0) { xv = PRUEBA; ov = v3; sobre = 'recta'; }
    set(vertical, { d: xv === null ? 'M0 0' : `M${r2(xP(xv))} ${P.Y0}V${Y1}`, opacity: ov });
    const etiqueta = sobre === 'recta' ? (v3 > 0 ? v3 : aparece(tiempo, L.v1.llega, 0.45) * (1 - aparece(tiempo, L.v1.va, 0.5)))
      : aparece(tiempo, L.c.llega, 0.45) * (1 - aparece(tiempo, L.c.va, 0.5));
    const ys = sobre === 'recta' ? [f(xv)] : sobre === 'circulo' && Math.abs(xv) <= RC ? [Math.sqrt(R2 - xv * xv), -Math.sqrt(R2 - xv * xv)] : [];
    toques.forEach((c, j) => {
      const y = ys[j];
      if (y === undefined) { set(c, { opacity: 0 }); set(valores[j], { opacity: 0 }); return; }
      set(c, { cx: xP(xv), cy: yP(y), opacity: ov });
      valores[j].textContent = 'y = ' + num(Math.round(y));
      // El valor a la derecha del punto: arriba si es el de arriba, abajo si es el de abajo.
      set(valores[j], { x: xP(xv) + 9, y: yP(y) + (j === 1 ? 15 : sobre === 'circulo' ? -6 : 4.5), opacity: etiqueta });
      E.toques.push({ x: xv, y, cx: xP(xv), cy: yP(y) });
    });
    E.vertical = xv === null ? null : { x: xv, opacidad: ov, sobre };

    set(veredictos[0], { opacity: aparece(tiempo, L.v1.llega + 0.3, 0.5) });
    set(veredictos[1], { opacity: aparece(tiempo, L.c.llega + 0.3, 0.5) });
    estado = E;
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? L.fin : 0;
    dibuja(t);
  }
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();

  // Para las pruebas: la línea de tiempo y dónde queda todo en un instante.
  svg.__fn = {
    L, P, f, R2, xP, yP,
    t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return estado; },
    suelta() { congelada = false; }
  };

  return {
    update(dt) { if (!congelada && t < L.fin) { t = Math.min(L.fin, t + dt); dibuja(t); } },
    still() { t = L.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { maquina };
const scenes = [...document.querySelectorAll('[data-escena-fn]')]
  .filter(svg => factories[svg.dataset.escenaFn])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaFn](svg) }));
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
