/* Escena de «La función cuadrática»: de la tabla a la parábola. Mismo contrato que las de
   Matemáticas: la escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se
   ve y, con movimiento reducido, dibuja su cuadro final. Usa su propio atributo (data-escena-cq).

   ---------------- La tabla, los puntos y la parábola; luego a y c ----------------
   1. La regla f(x) = x² − 2x − 3 llena una tabla para x = −2, −1, 0, 1, 2, 3 y 4. Las dos primeras
      cuentas se escriben completas, con sus paréntesis, como en Funciones: f(−2) = (−2)² − 2(−2) − 3
      = 4 + 4 − 3 = 5; las demás, sólo su resultado. La primera va despacio y las demás, cada vez
      más rápido. Cada pareja se vuelve un punto: sale del eje x, en su x, y sube (o baja) hasta f(x)
      con una línea punteada que mide su altura. Cada punto va por su propia vertical: nada se cruza.
   2. La parábola une los puntos, de izquierda a derecha.
   3. El eje de simetría, x = 1, baja como línea punteada. Los puntos de cada lado son pareja: (0, −3)
      y (2, −3), (−1, 0) y (3, 0), (−2, 5) y (4, 5) se marcan juntos, en el plano y en la tabla, de
      adentro hacia afuera. Luego se marca el vértice, (1, −4), el punto más bajo.
   4. La parábola se traslada, sin cambiar de forma, hasta y = x² (porque x² − 2x − 3 es (x − 1)² − 4),
      y queda una copia punteada de x² para comparar. Cambia a: con 2x² se cierra, con ½x² se abre y
      con −x² se voltea hacia abajo. A la izquierda se anota cada cambio.
   5. Vuelve a x² y cambia c: x² + 2 sube 2 y x² − 3 baja 3.
   6. Se traslada de regreso a x² − 2x − 3 (de (0, −3) a (1, −4): la misma forma) y vuelven la tabla,
      los puntos, el eje y el vértice. Ése es el cuadro final, el que se ve con movimiento reducido.
   El plano tiene la misma escala en los dos ejes (20 px por unidad). Cada parábola se dibuja como
   a(x − h)² + k, recortada en la orilla del plano. Cada cambio de paso lleva su pausa. La escena es
   una función del tiempo (dibuja(t)): para las pruebas, svg.__cq la congela en cualquier instante y
   devuelve dónde quedó cada cosa. Todo se comprueba al cargar. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MENOS = '−';
const num = n => (n < 0 ? MENOS + (-n) : String(n));
const mas = n => (n < 0 ? MENOS + ' ' + (-n) : '+ ' + n);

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

/* ---------- La regla, su tabla y sus parejas ---------- */
const COEF = [1, -2, -3];                       // f(x) = x² − 2x − 3
const f = x => COEF[0] * x * x + COEF[1] * x + COEF[2];
const F = { a: 1, h: 1, k: -4 };                // la misma, como a(x − h)² + k
const val = (p, x) => p.a * (x - p.h) * (x - p.h) + p.k;
const ENTRADAS = [-2, -1, 0, 1, 2, 3, 4];
const PARES = [[0, 2], [-1, 3], [-2, 4]];       // de adentro hacia afuera
const REGLA_F = 'f(x) = x² − 2x − 3';

/* ---------- Lo que cambia después: a y c, con la regla y su nota ---------- */
const X2 = { a: 1, h: 0, k: 0 };
const NOTA_X2 = 'a = 1: abre hacia arriba';
const CAMBIOS_A = [
  { a: 2, regla: 'f(x) = 2x²', nota: 'a = 2: más cerrada', dura: 1.7 },
  { a: 0.5, regla: 'f(x) = ½x²', nota: 'a = ½: más abierta', dura: 1.7 },
  { a: -1, regla: 'f(x) = −x²', nota: 'a = −1: abre hacia abajo', dura: 2.4 }
];
const CAMBIOS_C = [
  { k: 2, regla: 'f(x) = x² + 2', nota: 'c = 2: sube 2', dura: 1.5 },
  { k: -3, regla: 'f(x) = x² − 3', nota: 'c = −3: baja 3', dura: 2.0 }
];

/* ---------- El plano (unidades del viewBox, 440 × 272) ---------- */
const P = { XMIN: -4, XMAX: 5, YMIN: -5, YMAX: 6, U: 20, X0: 244, Y0: 30 };
const xP = x => P.X0 + (x - P.XMIN) * P.U;
const yP = y => P.Y0 + (P.YMAX - y) * P.U;
const X1 = xP(P.XMAX), Y1 = yP(P.YMIN);

/* ---------- La izquierda: la regla, la tabla, las notas y la lista de cambios ---------- */
const IZQ = 12;
const REGLA_Y = 42;
const TABLA = { rotulo: 72, filaX: 96, filaF: 120, linea: 104.5, div: 46, cab: 29, col0: 62, paso: 26, arriba: 80, abajo: 128, fin: 228 };
const col = i => TABLA.col0 + TABLA.paso * i;
const NOTAS = [164, 186];
const LISTA = [96, 118, 140, 162, 192, 214];

// La forma de vértice es la misma función; cada punto, el vértice y las parábolas de a y c caben;
// las parejas están a la misma altura y a la misma distancia del eje.
ENTRADAS.forEach(x => {
  if (Math.abs(val(F, x) - f(x)) > 1e-12) throw new Error('función cuadrática: (x − 1)² − 4 no es x² − 2x − 3');
  if (f(x) < P.YMIN || f(x) > P.YMAX || x < P.XMIN || x > P.XMAX) throw new Error('función cuadrática: f(' + x + ') no cabe');
});
PARES.forEach(([i, j]) => { if (f(i) !== f(j) || (i + j) / 2 !== F.h) throw new Error('función cuadrática: la pareja ' + i + ', ' + j + ' no es simétrica'); });
[F, X2, ...CAMBIOS_A.map(c => ({ a: c.a, h: 0, k: 0 })), ...CAMBIOS_C.map(c => ({ a: 1, h: 0, k: c.k }))].forEach(p => {
  if (p.k < P.YMIN || p.k > P.YMAX || p.h < P.XMIN || p.h > P.XMAX) throw new Error('función cuadrática: un vértice no cabe');
});
if (col(ENTRADAS.length - 1) + 10 > P.X0 - 16) throw new Error('función cuadrática: la tabla choca con los números del plano');

// El tramo de x en que la parábola está dentro del plano (para dibujarla sin salirse).
function tramo(p) {
  let lo = P.XMIN, hi = P.XMAX;
  if (Math.abs(p.a) > 1e-9) {
    const tope = p.a > 0 ? P.YMAX : P.YMIN;
    const r = (tope - p.k) / p.a;
    if (r < 0) return null;
    const s = Math.sqrt(r);
    lo = Math.max(lo, p.h - s);
    hi = Math.min(hi, p.h + s);
  }
  return lo < hi ? [lo, hi] : null;
}
function camino(p, xa, xb) {
  const n = Math.max(2, Math.ceil(Math.abs(xb - xa) * 14));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = xa + (xb - xa) * i / n;
    d += (i ? 'L' : 'M') + r2(xP(x)) + ' ' + r2(yP(val(p, x)));
  }
  return d;
}

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const RITMO = [1, 0.8, 0.6, 0.5, 0.45, 0.45, 0.45];   // la primera, despacio; luego cada vez más rápido
  let t = 0.8;
  const entradas = ENTRADAS.map((x, i) => {
    const k = RITMO[i], larga = i < 2, e = { x, y: f(x), k, larga };
    e.marca = t;                                   // la columna de x se ilumina
    e.cuenta = t; t += (larga ? 1.6 : 1.0) * k;    // «f(−2) = (−2)² − 2(−2) − 3» o «f(0) = −3»
    if (larga) { e.resultado = t; t += 1.4 * k; }  // «= 4 + 4 − 3 = 5»
    e.celda = t; t += 0.55 * k;                    // el valor entra a la tabla
    e.punto = t; t += 1.25 * k;                    // el punto sube (o baja) hasta f(x)
    e.limpia = t; t += 0.5 * k;
    t += 0.35 * k;
    return e;
  });
  const L = { entradas };
  t += 0.5; L.curva = t; t += 2.4; t += 0.9;
  L.eje = t; t += 1.3; L.ejeNota = t; t += 0.5; t += 1.5;
  L.pares = PARES.map(par => { const p = { par, inicio: t }; t += 0.6 + 2.0; p.fin = t; t += 0.5 + 0.35; return p; });
  L.vertice = t; t += 0.6; t += 3.0;
  // a: la parábola se traslada a x² y cambia su abertura
  L.a = { inicio: t }; t += 0.8;
  L.a.traslada = t; t += 1.8;
  L.a.fantasma = t; t += 0.6; t += 2.0;
  L.a.cambios = CAMBIOS_A.map(c => { const s = { ...c, inicio: t }; t += 0.6 + c.dura; t += 2.0; return s; });
  // c: vuelve a x² y sube o baja
  L.c = { inicio: t, dura: 2.2 }; t += 0.6 + 2.2; t += 1.0;
  L.c.cambios = CAMBIOS_C.map(c => { const s = { ...c, inicio: t }; t += 0.6 + c.dura; t += 2.0; return s; });
  // de regreso a la parábola de la tabla
  L.r = { inicio: t }; t += 0.7;
  L.r.traslada = t; t += 1.8;
  L.r.vuelve = t; t += 0.9;
  L.fin = t + 0.4;
  return L;
}
const L = lineaDeTiempo();

// La parábola en el instante t, como a(x − h)² + k.
function curvaEn(t) {
  if (t < L.a.traslada) return { ...F };
  const ua = suave((t - L.a.traslada) / 1.8);
  if (ua < 1) return { a: 1, h: F.h * (1 - ua), k: F.k * (1 - ua) };
  let p = { ...X2 };
  for (const s of L.a.cambios) {
    if (t < s.inicio + 0.6) return p;
    const u = suave((t - s.inicio - 0.6) / s.dura);
    if (u < 1) return { a: p.a + (s.a - p.a) * u, h: 0, k: 0 };
    p = { a: s.a, h: 0, k: 0 };
  }
  if (t < L.c.inicio + 0.6) return p;
  const uc = suave((t - L.c.inicio - 0.6) / L.c.dura);
  if (uc < 1) return { a: p.a + (1 - p.a) * uc, h: 0, k: 0 };
  p = { ...X2 };
  for (const s of L.c.cambios) {
    if (t < s.inicio + 0.6) return p;
    const u = suave((t - s.inicio - 0.6) / s.dura);
    if (u < 1) return { a: 1, h: 0, k: p.k + (s.k - p.k) * u };
    p = { a: 1, h: 0, k: s.k };
  }
  if (t < L.r.traslada) return p;
  const ur = suave((t - L.r.traslada) / 1.8);
  return { a: 1, h: p.h + (F.h - p.h) * ur, k: p.k + (F.k - p.k) * ur };
}

// La regla escrita: cambia con un fundido corto (sale la anterior, entra la nueva).
const REGLAS = [{ t: 0, texto: REGLA_F }, { t: L.a.traslada, texto: 'f(x) = x²' },
  ...L.a.cambios.map(s => ({ t: s.inicio, texto: s.regla })), { t: L.c.inicio, texto: 'f(x) = x²' },
  ...L.c.cambios.map(s => ({ t: s.inicio, texto: s.regla })), { t: L.r.traslada, texto: REGLA_F }];
function reglaEn(t) {
  let i = 0;
  while (i + 1 < REGLAS.length && t >= REGLAS[i + 1].t) i++;
  const u = (t - REGLAS[i].t) / 0.6;
  if (i === 0 || u >= 1) return { texto: REGLAS[i].texto, op: 1 };
  return u < 0.5 ? { texto: REGLAS[i - 1].texto, op: 1 - 2 * u } : { texto: REGLAS[i].texto, op: 2 * u - 1 };
}

function parabola(svg) {
  const root = svg.closest('[data-parabola]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;

  /* El plano: cuadrícula por unidad, ejes con su punta y su nombre, números en los bordes. */
  const fondo = make('g', {}, svg);
  for (let x = P.XMIN; x <= P.XMAX; x++) {
    make('path', { d: `M${xP(x)} ${P.Y0}V${Y1}`, class: 'cq-rejilla' }, fondo);
    texto(fondo, { x: xP(x), y: Y1 + 14, class: 'cq-numero', 'text-anchor': 'middle' }, num(x));
  }
  for (let y = P.YMIN; y <= P.YMAX; y++) {
    make('path', { d: `M${P.X0} ${yP(y)}H${X1}`, class: 'cq-rejilla' }, fondo);
    if (y % 2 === 0) texto(fondo, { x: P.X0 - 5, y: yP(y) + 3.4, class: 'cq-numero', 'text-anchor': 'end' }, num(y));
  }
  make('path', { d: `M${P.X0} ${yP(0)}H${X1 + 1}`, class: 'cq-eje' }, fondo);
  make('path', { d: `M${X1 + 7} ${yP(0)}l-7 -3.5v7z`, class: 'cq-punta-eje' }, fondo);
  make('path', { d: `M${xP(0)} ${Y1}V${P.Y0 - 1}`, class: 'cq-eje' }, fondo);
  make('path', { d: `M${xP(0)} ${P.Y0 - 7}l-3.5 7h7z`, class: 'cq-punta-eje' }, fondo);
  texto(fondo, { x: X1 + 4, y: yP(0) + 14, class: 'cq-nombre-eje' }, 'x');
  texto(fondo, { x: xP(0) + 7, y: P.Y0 - 1, class: 'cq-nombre-eje' }, 'y');
  texto(svg, { x: P.X0, y: 15, class: 'cq-rotulo' }, 'GRÁFICA');

  /* Lo que se dibuja encima: el eje de simetría, la copia de x², la parábola, las parejas, los
     puntos, el vértice y sus nombres (con borde del color del fondo: las líneas pasan por detrás). */
  const ejeSim = make('path', { class: 'cq-eje-sim' }, svg);
  const fantasma = make('path', { class: 'cq-fantasma' }, svg);
  const curva = make('path', { class: 'cq-curva' }, svg);
  const pareja = make('path', { class: 'cq-pareja' }, svg);
  const alturas = ENTRADAS.map(() => make('path', { class: 'cq-altura' }, svg));
  const gPuntos = make('g', {}, svg);
  const puntos = ENTRADAS.map(() => make('circle', { r: 4.5, class: 'cq-punto' }, gPuntos));
  const anillos = [0, 1].map(() => make('circle', { r: 8.5, class: 'cq-anillo' }, svg));
  const vertice = make('circle', { r: 5.5, class: 'cq-vertice' }, svg);
  const ejeNombre = texto(svg, { x: xP(F.h) + 6, y: P.Y0 + 13, class: 'cq-valor cq-cifra' }, 'x = ' + num(F.h));
  const vertNombre = texto(svg, { x: xP(F.h) + 9, y: yP(F.k) + 15, class: 'cq-valor' }, 'vértice');

  /* La regla. */
  texto(svg, { x: IZQ, y: 15, class: 'cq-rotulo' }, 'REGLA');
  const regla = texto(svg, { x: IZQ, y: REGLA_Y, class: 'cq-regla cq-cifra' }, REGLA_F);

  /* La tabla: la fila de x está desde el principio; la de f(x) se llena. */
  const gTabla = make('g', {}, svg);
  texto(gTabla, { x: IZQ, y: TABLA.rotulo, class: 'cq-rotulo' }, 'TABLA');
  make('path', { d: `M${IZQ} ${TABLA.linea}H${TABLA.fin}M${TABLA.div} ${TABLA.arriba}V${TABLA.abajo}`, class: 'cq-tabla__linea' }, gTabla);
  texto(gTabla, { x: TABLA.cab, y: TABLA.filaX, class: 'cq-tabla__cabeza', 'text-anchor': 'middle' }, 'x');
  texto(gTabla, { x: TABLA.cab, y: TABLA.filaF, class: 'cq-tabla__cabeza', 'text-anchor': 'middle' }, 'f(x)');
  const celdasX = ENTRADAS.map((x, i) => texto(gTabla, { x: col(i), y: TABLA.filaX, class: 'cq-tabla__dato cq-cifra', 'text-anchor': 'middle' }, num(x)));
  const celdasF = ENTRADAS.map((x, i) => texto(gTabla, { x: col(i), y: TABLA.filaF, class: 'cq-tabla__dato cq-cifra', 'text-anchor': 'middle', opacity: 0 }, num(f(x))));

  /* Las notas de la tabla: la cuenta de cada x, el eje, la pareja y el vértice. */
  const cuenta = NOTAS.map(y => texto(svg, { x: IZQ, y, class: 'cq-nota cq-cifra', opacity: 0 }, ''));
  const notaEje = texto(svg, { x: IZQ, y: NOTAS[0], class: 'cq-nota cq-cifra', opacity: 0 }, 'eje de simetría: x = ' + num(F.h));
  const notaPar = texto(svg, { x: IZQ, y: NOTAS[1], class: 'cq-nota cq-nota--acento cq-cifra', opacity: 0 }, '');
  const notaVert = texto(svg, { x: IZQ, y: NOTAS[1], class: 'cq-nota cq-nota--acento cq-cifra', opacity: 0 }, 'vértice: (' + num(F.h) + ', ' + num(F.k) + ')');

  /* La lista de cambios (a y c), que ocupa el lugar de la tabla. */
  const gLista = make('g', { opacity: 0 }, svg);
  texto(gLista, { x: IZQ, y: TABLA.rotulo, class: 'cq-rotulo' }, 'QUÉ CAMBIA');
  const notasA = [NOTA_X2, ...CAMBIOS_A.map(c => c.nota)].map((nota, i) => texto(gLista, { x: IZQ, y: LISTA[i], class: 'cq-lista cq-cifra', opacity: 0 }, nota));
  const notasC = CAMBIOS_C.map((c, i) => texto(gLista, { x: IZQ, y: LISTA[4 + i], class: 'cq-lista cq-cifra', opacity: 0 }, c.nota));

  /* ---------- Dibujar el instante t ---------- */
  let t = 0, congelada = false, estado = null;
  const aparece = (tiempo, desde, dura) => suave((tiempo - desde) / dura);

  function dibuja(tiempo) {
    const E = { puntos: [], celdasX: [], celdasF: [], notas: [] };
    // Lo de la tabla se aparta mientras cambian a y c, y vuelve al final.
    const fuera = tiempo < L.a.inicio ? 0 : tiempo < L.r.vuelve ? aparece(tiempo, L.a.inicio, 0.8) : 1 - aparece(tiempo, L.r.vuelve, 0.9);
    const ve = 1 - fuera;
    set(gTabla, { opacity: ve });
    set(gPuntos, { opacity: ve });

    // La x que se está evaluando (una a la vez).
    let e = null;
    for (const cand of L.entradas) if (tiempo >= cand.marca) e = cand;
    const viva = e && tiempo < e.limpia + 0.5 * e.k ? e : null;
    if (viva) {
      const k = viva.k, borra = 1 - aparece(tiempo, viva.limpia, 0.5 * k);
      cuenta[0].textContent = viva.larga
        ? `f(${num(viva.x)}) = (${num(viva.x)})² − 2(${num(viva.x)}) − 3`
        : `f(${num(viva.x)}) = ${num(viva.y)}`;
      set(cuenta[0], { opacity: aparece(tiempo, viva.cuenta, 0.45 * k) * borra });
      if (viva.larga) {
        cuenta[1].textContent = `= ${viva.x * viva.x} ${mas(-2 * viva.x)} − 3 = ${num(viva.y)}`;
        set(cuenta[1], { opacity: aparece(tiempo, viva.resultado, 0.45 * k) * borra });
      } else set(cuenta[1], { opacity: 0 });
    } else {
      set(cuenta[0], { opacity: 0 });
      set(cuenta[1], { opacity: 0 });
    }

    // Los puntos, su altura y los valores de la tabla.
    L.entradas.forEach((en, i) => {
      const op = aparece(tiempo, en.punto, 0.25 * en.k);
      const y = en.y * suave((tiempo - en.punto - 0.15 * en.k) / (1.0 * en.k));
      set(puntos[i], { cx: xP(en.x), cy: yP(y), opacity: op });
      set(alturas[i], { d: `M${r2(xP(en.x))} ${r2(yP(0))}V${r2(yP(y))}`, opacity: op * ve * (1 - aparece(tiempo, en.limpia, 0.5 * en.k)) * (Math.abs(y) > 0.05 ? 1 : 0) });
      set(celdasF[i], { opacity: aparece(tiempo, en.celda, 0.5 * en.k) });
      E.puntos.push({ x: en.x, y, cx: xP(en.x), cy: yP(y), visible: op * ve > 0.05 });
    });

    // La pareja que se está marcando.
    let pa = null;
    for (const p of L.pares) if (tiempo >= p.inicio && tiempo < p.fin + 0.5) pa = p;
    const enVertice = tiempo >= L.vertice;
    // Las celdas iluminadas: la x que se evalúa, la pareja y la columna del vértice.
    ENTRADAS.forEach((x, i) => {
      const deX = (viva && viva.x === x) || (enVertice && x === F.h);
      const deF = (viva && viva.x === x && tiempo >= viva.celda) || (pa && pa.par.includes(x)) || (enVertice && x === F.h);
      celdasX[i].classList.toggle('es-activa', !!deX);
      celdasF[i].classList.toggle('es-activa', !!deF);
      if (deX && ve > 0.05) E.celdasX.push(x);
      if (deF && ve > 0.05) E.celdasF.push(x);
    });
    if (pa) {
      const [i, j] = pa.par, y = f(i);
      const op = aparece(tiempo, pa.inicio, 0.6) * (1 - aparece(tiempo, pa.fin, 0.5));
      const u = suave((tiempo - pa.inicio - 0.2) / 1.0);
      set(pareja, { d: u > 0 ? `M${xP(i)} ${yP(y)}H${r2(xP(i) + (xP(j) - xP(i)) * u)}` : 'M0 0', opacity: u > 0 ? op : 0 });
      set(anillos[0], { cx: xP(i), cy: yP(y), opacity: op });
      set(anillos[1], { cx: xP(j), cy: yP(y), opacity: op * aparece(tiempo, pa.inicio + 0.9, 0.4) });
      notaPar.textContent = `f(${num(i)}) = f(${num(j)}) = ${num(y)}`;
      set(notaPar, { opacity: op });
      E.pareja = { i, j, y, op, hasta: i + (j - i) * u };
      E.anillos = [{ x: i, y, op }, { x: j, y, op: op * aparece(tiempo, pa.inicio + 0.9, 0.4) }];
    } else {
      set(pareja, { d: 'M0 0', opacity: 0 });
      anillos.forEach(a => set(a, { opacity: 0 }));
      set(notaPar, { opacity: 0 });
    }

    // La parábola: primero se dibuja de izquierda a derecha; después se mueve entera.
    const cur = curvaEn(tiempo);
    let dibujada = null;
    if (tiempo < L.a.inicio) {
      const u = suave((tiempo - L.curva) / 2.4);
      if (u > 0) { const [xa, xb] = tramo(F); dibujada = [xa, xa + (xb - xa) * u]; }
    } else dibujada = tramo(cur);
    set(curva, { d: dibujada ? camino(cur, dibujada[0], dibujada[1]) : 'M0 0', opacity: dibujada ? 1 : 0 });
    E.curva = { ...cur, desde: dibujada && dibujada[0], hasta: dibujada && dibujada[1] };

    // La copia punteada de x², para comparar mientras cambian a y c.
    const opF = aparece(tiempo, L.a.fantasma, 0.6) * (1 - aparece(tiempo, L.r.inicio, 0.7));
    const tf = tramo(X2);
    set(fantasma, { d: opF > 0 ? camino(X2, tf[0], tf[1]) : 'M0 0', opacity: opF });
    E.fantasma = opF;

    // El eje de simetría: baja de arriba hacia abajo y se queda; se aparta con la tabla.
    const uEje = suave((tiempo - L.eje) / 1.3);
    set(ejeSim, { d: uEje > 0 ? `M${xP(F.h)} ${P.Y0}V${r2(P.Y0 + (Y1 - P.Y0) * uEje)}` : 'M0 0', opacity: uEje > 0 ? ve : 0 });
    const opEjeNota = aparece(tiempo, L.ejeNota, 0.5) * ve;
    set(ejeNombre, { opacity: opEjeNota });
    set(notaEje, { opacity: opEjeNota });
    E.eje = { x: F.h, op: uEje > 0 ? ve : 0, hasta: P.YMAX - (P.YMAX - P.YMIN) * uEje };

    // El vértice: sobre la parábola, siempre en (h, k).
    const opV = aparece(tiempo, L.vertice, 0.6);
    set(vertice, { cx: xP(cur.h), cy: yP(cur.k), opacity: opV });
    const opVN = aparece(tiempo, L.vertice + 0.3, 0.5) * ve;
    set(vertNombre, { opacity: opVN });
    set(notaVert, { opacity: opVN });
    E.vertice = { x: cur.h, y: cur.k, cx: xP(cur.h), cy: yP(cur.k), op: opV };

    // La regla y la lista de cambios.
    const r = reglaEn(tiempo);
    regla.textContent = r.texto;
    set(regla, { opacity: r.op });
    E.regla = r;
    set(gLista, { opacity: aparece(tiempo, L.a.fantasma, 0.6) * (1 - aparece(tiempo, L.r.inicio, 0.7)) });
    const inicios = [L.a.fantasma, ...L.a.cambios.map(s => s.inicio + 0.6)];
    notasA.forEach((n, i) => {
      set(n, { opacity: aparece(tiempo, inicios[i], 0.5) });
      const hasta = i + 1 < inicios.length ? inicios[i + 1] : L.c.inicio;
      n.classList.toggle('es-actual', tiempo >= inicios[i] && tiempo < hasta);
    });
    const iniciosC = L.c.cambios.map(s => s.inicio + 0.6);
    notasC.forEach((n, i) => {
      set(n, { opacity: aparece(tiempo, iniciosC[i], 0.5) });
      const hasta = i + 1 < iniciosC.length ? iniciosC[i + 1] : L.r.inicio;
      n.classList.toggle('es-actual', tiempo >= iniciosC[i] && tiempo < hasta);
    });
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
  svg.__cq = {
    L, P, F, f, val, xP, yP, tramo, ENTRADAS, PARES,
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
const factories = { parabola };
const scenes = [...document.querySelectorAll('[data-escena-cq]')]
  .filter(svg => factories[svg.dataset.escenaCq])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaCq](svg) }));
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
