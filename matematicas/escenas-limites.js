/* Escenas de «Los límites»: dos, cada una en su propio <svg> (data-escena-lim). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__lim la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- El hoyo (data-escena-lim="hoyo") ----------------
   f(x) = (x² − 9)/(x − 3). Para x distinta de 3 vale x + 3, así que su gráfica es la recta y = x + 3 con un hoyo en
   (3, 6): en x = 3 sale 0/0 y la función no existe. Una cuadrícula con la misma escala en los dos ejes (K unidades
   del dibujo por cada 1, igual en x y en y), con el hoyo en el centro del marco y los números en las orillas.
   1. Aparecen el marco, la cuadrícula, el hoyo (un círculo abierto justo en (3, 6)) y la recta, que se dibuja de
      abajo hacia arriba sin pisar el hoyo.
   2. Dos puntos se acercan a x = 3 sobre la recta, uno por la izquierda y otro por la derecha, y se detienen en x = 2
      y x = 4: en la tabla, 2 → 5 y 4 → 7.
   3. La cámara se acerca diez veces, despacio, con el hoyo fijo: la cuadrícula se vuelve diez veces más fina y los
      puntos salen del marco. Luego vuelven a entrar, andando, y se detienen en 2.9 y 3.1: 5.9 y 6.1.
   4. Otras dos veces: 2.99 y 3.01 (5.99 y 6.01), y 2.999 y 3.001 (5.999 y 6.001). En cada acercamiento la gráfica se
      ve igual: una recta a 45°, con su hoyo, porque la escala es la misma en los dos ejes.
   5. Los puntos se desvanecen, la cámara regresa a la vista de antes y aparece el límite: lím f(x) = 6.
   Ése es el cuadro final, el que se ve con movimiento reducido.
   En cada cuadro, los puntos están sobre la recta (su y es su x más 3) y a más de su radio y el del hoyo del centro
   del hoyo: ninguno lo pisa. Los números de las orillas son los de las rayas de la cuadrícula en que están; cada
   parada cae justo en una raya, y la tabla dice x y f(x), calculada con la fórmula.

   ---------------- Al infinito (data-escena-lim="infinito") ----------------
   f(x) = (2x + 3)/(x + 1) = 2 + 1/(x + 1), con x de 0 a 20 y y de 1.6 a 3.4. Aquí las escalas NO son iguales: cada
   unidad de y mide casi diez veces lo que una de x (si fueran iguales, la distancia a la recta y = 2 en x = 9, una
   décima, mediría menos que el punto). La recta y = 2 va punteada.
   1. Aparecen el marco, la cuadrícula, la recta y = 2 y la función.
   2. Un punto entra por la orilla sobre la curva y se detiene en x = 1 (2.5, a 0.5 de la recta), luego en x = 9 (2.1,
      a 0.1), y se va por la orilla de la derecha sin detenerse. Deja la curva dibujada.
   3. La tabla sigue con 99 → 2.01 y 999 → 2.001, y aparece el límite: lím f(x) = 2, cuando x tiende a infinito. La
      recta y = 2 es su asíntota.
   La curva está siempre arriba de la recta (1/(x + 1) es positivo): se acerca y nunca la toca.
   Dos acomodos en cada escena: en una pantalla ancha (la lectura en la compu y la tele), la tabla va a la derecha
   de la gráfica; en una angosta (el celular), abajo. Las escenas no miden su texto: todo va anclado a una orilla o
   al centro, con aire. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
let serie = 0;        // para que cada recorte (clipPath) tenga su propio id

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
// «lím f(x) = 6» con «x → 3» abajo del «lím», más chico: tres textos anclados.
function limite(parent, x, y, abajo, resto, clase) {
  const g = make('g', { class: 'lim-limite', opacity: 0 }, parent);
  texto(g, { x, y, class: 'lim-fila ' + (clase || '') }, 'lím');
  texto(g, { x: x + 10, y: y + 16, class: 'lim-fila lim-fila--chica ' + (clase || ''), 'text-anchor': 'middle' }, abajo);
  texto(g, { x: x + 25, y, class: 'lim-fila ' + (clase || '') }, resto);
  return g;
}
// Un recorte rectangular para el marco de la gráfica.
function recorte(svg, m) {
  const id = 'lim-marco-' + (++serie);
  const defs = make('defs', {}, svg);
  const cp = make('clipPath', { id }, defs);
  make('rect', { x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, cp);
  return { id, defs };
}
// «entra»: llega andando y frena; «sale»: arranca desde quieto y se va andando.
const AVANCE = {
  suave,
  entra: p => { const q = 1 - clamp(p); return 1 - q * q * (2 - q); },
  sale: p => { const q = clamp(p); return q * q * (2 - q); }
};
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);

/* ================================ El hoyo ================================ */
const HOYO = { a: 3, L: 6 };
// f(x) = (x² − 9)/(x − 3): sólo para x distinta de 3.
const fHoyo = x => (x * x - 9) / (x - 3);
// Las paradas: a un paso de la cuadrícula del hoyo, por cada lado, en cada acercamiento. Las x, en milésimas, para
// escribirlas sin errores de redondeo: 2000, 2900, 2990 y 2999 por la izquierda; 4000, 3100, 3010 y 3001 por la derecha.
const PASOS = [1, 0.1, 0.01, 0.001];
const DECIMALES = [0, 1, 2, 3];
const milesimas = (mil, d) => (mil < 0 ? MIN : '') + (Math.abs(mil) / 1000).toFixed(d);
const PARADAS_HOYO = PASOS.map((p, n) => {
  const dm = Math.round(p * 1000);
  const izq = 3000 - dm, der = 3000 + dm;
  return {
    n, p, izq: { x: milesimas(izq, n), f: milesimas(izq + 3000, n), xn: izq / 1000 },
    der: { x: milesimas(der, n), f: milesimas(der + 3000, n), xn: der / 1000 }
  };
});
// Lo que dice la tabla es lo que da la fórmula (no x + 3): se comprueba al cargar.
for (const p of PARADAS_HOYO) {
  for (const lado of [p.izq, p.der]) {
    if (Math.abs(fHoyo(lado.xn) - Number(lado.f.replace(MIN, '-'))) > 1e-9) throw new Error('los límites: la tabla del hoyo no dice lo que da la función');
  }
}
const ACOMODOS_HOYO = {
  ancha: {
    W: 640, H: 340, m: { x0: 46, x1: 386, y0: 14, y1: 302 }, G: 40,
    panel: { x: 404, funcion: 30, hoyo: 76, lados: 110, cab: 132, filas: [156, 180, 204, 228], limite: 262, lim: 288 },
    cols: [404, 452, 522, 570]
  },
  estrecha: {
    W: 360, H: 572, m: { x0: 44, x1: 346, y0: 12, y1: 262 }, G: 36,
    panel: { x: 20, funcion: 300, hoyo: 344, lados: 376, cab: 398, filas: [420, 444, 468, 492], limite: 526, lim: 552 },
    cols: [20, 74, 190, 244]
  }
};
const R_HOYO = 5.5, R_PUNTO = 4.6;
for (const [nombre, Ac] of Object.entries(ACOMODOS_HOYO)) {
  // Cada parada queda a √2 · G del centro del hoyo: lejos de tocarlo.
  if (Math.SQRT2 * Ac.G < R_HOYO + R_PUNTO + 12) throw new Error('los límites: las paradas pisan el hoyo (' + nombre + ')');
  if ((Ac.m.y1 - Ac.m.y0) / 2 < 1.5 * Ac.G) throw new Error('los límites: las paradas no caben en el marco (' + nombre + ')');
}

/* ---------- La línea de tiempo del hoyo (segundos) ---------- */
function lineaHoyo() {
  const L = { tramos: [], zooms: [], paradas: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.funcion = t; t += 0.8;
  L.hoyo = t; L.hoyoDato = t + 0.4; t += 1.2;
  L.recta = { inicio: t, dura: 2.0 }; t += 2.3;
  L.lados = t; t += 0.8;
  for (let n = 0; n < PASOS.length; n++) {
    if (n) { L.zooms.push({ de: n - 1, a: n, inicio: t, dura: 3.0 }); t += 3.4; }
    // De fuera del marco a la parada: si viene de lejos, primero cruza rápido lo que no se ve y luego entra
    // andando por la orilla y frena en la raya.
    L.tramos.push({ n, inicio: t, ciego: n ? 0.5 : 0, dura: n ? 3.1 : 2.8 });
    t += n ? 3.1 : 2.8;
    L.paradas.push({ n, llega: t, fila: t + 0.3 });
    t += 2.6;
  }
  L.limite = t; L.limiteDato = t + 0.5; t += 1.6;
  L.apaga = { inicio: t, dura: 0.6 }; t += 0.8;
  L.regreso = { inicio: t, dura: 4.0 }; t += 4.4;
  L.fin = t;
  return L;
}
const LH = lineaHoyo();

// El acercamiento en el instante t: log₁₀ de lo que se acerca la cámara (0, 1, 2 o 3, y en medio, suave).
function zoomEn(tiempo) {
  if (tiempo >= LH.regreso.inicio) return 3 * (1 - suave((tiempo - LH.regreso.inicio) / LH.regreso.dura));
  let z = 0;
  for (const zm of LH.zooms) if (tiempo >= zm.inicio) z = zm.de + suave((tiempo - zm.inicio) / zm.dura);
  return z;
}

function escenaHoyo(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="hoyo"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', clip = null;
  let t = 0, congelada = false, foto = null;
  const C = () => ({ x: (Ac.m.x0 + Ac.m.x1) / 2, y: (Ac.m.y0 + Ac.m.y1) / 2 });

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_HOYO[nombre];
    if (capa) capa.remove();
    if (clip) clip.defs.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    clip = recorte(svg, Ac.m);
    capa = make('g', {}, svg);
    el = {};
    const m = Ac.m, P = Ac.panel, c = C();

    // El marco, la cuadrícula (dos capas: la de siempre y la fina que aparece al acercarse) y sus números.
    el.marcoG = make('g', { opacity: 0 }, capa);
    const dentro = make('g', { 'clip-path': `url(#${clip.id})` }, el.marcoG);
    el.rejFina = make('path', { class: 'lim-rejilla' }, dentro);
    el.rej = make('path', { class: 'lim-rejilla' }, dentro);
    make('rect', { class: 'lim-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, el.marcoG);
    texto(el.marcoG, { x: c.x, y: m.y1 + 16, class: 'lim-marca', 'text-anchor': 'middle' }, '3');
    texto(el.marcoG, { x: m.x0 - 6, y: c.y + 4, class: 'lim-marca', 'text-anchor': 'end' }, '6');
    texto(el.marcoG, { x: m.x1, y: m.y1 + 16, class: 'lim-marca lim-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.marcoG, { x: m.x0 - 6, y: m.y0 + 10, class: 'lim-marca lim-marca--letra', 'text-anchor': 'end' }, 'y');
    // Los números de las rayas a un paso del hoyo, en cada acercamiento: 2 y 4, 2.9 y 3.1…; 5 y 7, 5.9 y 6.1…
    el.numeros = PARADAS_HOYO.map(p => ({
      p: p.p,
      xIzq: texto(el.marcoG, { y: m.y1 + 16, class: 'lim-marca', 'text-anchor': 'middle', opacity: 0 }, p.izq.x),
      xDer: texto(el.marcoG, { y: m.y1 + 16, class: 'lim-marca', 'text-anchor': 'middle', opacity: 0 }, p.der.x),
      yAba: texto(el.marcoG, { x: m.x0 - 6, class: 'lim-marca', 'text-anchor': 'end', opacity: 0 }, p.izq.f),
      yArr: texto(el.marcoG, { x: m.x0 - 6, class: 'lim-marca', 'text-anchor': 'end', opacity: 0 }, p.der.f)
    }));
    // Cuánto se acercó la cámara, arriba a la izquierda, sobre un fondo liso.
    el.zoom = [10, 100, 1000].map(z => {
      const g = make('g', { opacity: 0 }, capa);
      const s = 'ACERCAMIENTO ×' + (z === 1000 ? '1,000' : z);
      make('rect', { class: 'lim-fondo', x: m.x0 + 4, y: m.y0 + 4, width: 7 * s.length + 8, height: 17 }, g);
      texto(g, { x: m.x0 + 9, y: m.y0 + 16, class: 'lim-rotulo' }, s);
      return g;
    });

    // La recta y = x + 3, a 45°, que no cambia con el acercamiento (pasa por el centro del hoyo), y el hoyo.
    const graf = make('g', { 'clip-path': `url(#${clip.id})` }, capa);
    el.recta = make('path', { class: 'lim-traza' }, graf);
    el.izq = make('circle', { class: 'lim-punto', r: R_PUNTO, opacity: 0 }, graf);
    el.der = make('circle', { class: 'lim-punto', r: R_PUNTO, opacity: 0 }, graf);
    el.hoyo = make('circle', { class: 'lim-hoyo', cx: c.x, cy: c.y, r: R_HOYO, opacity: 0 }, capa);

    // La tabla.
    const rot = (x, y, s, clase) => texto(capa, { x, y, class: 'lim-rotulo' + (clase ? ' ' + clase : ''), opacity: 0 }, s);
    const fila = (x, y, s, clase) => texto(capa, { x, y, class: 'lim-fila' + (clase ? ' ' + clase : ''), opacity: 0 }, s);
    el.rotFuncion = rot(P.x, P.funcion, 'LA FUNCIÓN');
    el.funcion = fila(P.x, P.funcion + 24, 'f(x) = (x² − 9)/(x − 3)');
    el.hoyoDato = fila(P.x, P.hoyo, 'en x = 3 da 0/0: el hoyo', 'lim-fila--meta');
    const [c1, c2, c3, c4] = Ac.cols;
    // En la tele, con la letra más grande, los dos rótulos completos no caben juntos: van cortos.
    el.lados = [rot(c1, P.lados, 'POR LA IZQUIERDA', 'lim-rotulo--largo'), rot(c3, P.lados, 'POR LA DERECHA', 'lim-rotulo--largo'),
      rot(c1, P.lados, 'IZQUIERDA', 'lim-rotulo--corto'), rot(c3, P.lados, 'DERECHA', 'lim-rotulo--corto'),
      fila(c1, P.cab, 'x', 'lim-fila--meta'), fila(c2, P.cab, 'f(x)', 'lim-fila--meta'),
      fila(c3, P.cab, 'x', 'lim-fila--meta'), fila(c4, P.cab, 'f(x)', 'lim-fila--meta')];
    el.filas = PARADAS_HOYO.map((p, i) => {
      const y = P.filas[i];
      return [fila(c1, y, p.izq.x), fila(c2, y, p.izq.f), fila(c3, y, p.der.x), fila(c4, y, p.der.f)];
    });
    el.rotLimite = rot(P.x, P.limite, 'EL LÍMITE');
    el.limite = limite(capa, P.x, P.lim, 'x → 3', 'f(x) = 6', 'lim-fila--acento');
  }

  // Dónde está cada punto: su distancia al hoyo, en unidades de x (la misma en y, porque va sobre la recta).
  function puntosEn(tiempo, K) {
    let dx = null, n = -1;
    for (const tr of LH.tramos) if (tiempo >= tr.inicio) n = tr.n;
    if (n < 0) return { dx: null, op: 0 };
    const tr = LH.tramos[n], de = n ? PASOS[n - 1] : null, a = PASOS[n];
    // La orilla: donde el punto, que va en diagonal, queda fuera del marco por completo.
    const m = Ac.m, orilla = Math.min(m.x1 - m.x0, m.y1 - m.y0) / 2 + R_PUNTO + 2;
    const desdeOrilla = orilla / K;
    const p = tiempo - tr.inicio;
    if (p >= tr.dura) dx = a;
    else if (tr.ciego && p < tr.ciego) dx = de + (desdeOrilla - de) * (p / tr.ciego);   // fuera del marco: no se ve
    else {
      const q = (p - tr.ciego) / (tr.dura - tr.ciego);
      dx = desdeOrilla + (a - desdeOrilla) * AVANCE.entra(q);
    }
    const op = tiempo < LH.apaga.inicio ? 1 : 1 - suave((tiempo - LH.apaga.inicio) / LH.apaga.dura);
    return { dx, op, n };
  }

  function dibuja(tiempo) {
    const m = Ac.m, c = C(), G = Ac.G;
    const z = zoomEn(tiempo), K = G * Math.pow(10, z);
    set(el.marcoG, { opacity: aparece(tiempo, LH.marco, 1.0) });

    // La cuadrícula: rayas a cada paso que mida al menos G en el dibujo; las de un paso diez veces menor
    // aparecen conforme crecen.
    const g = G / K, pMain = Math.pow(10, Math.ceil(Math.log10(g) - 1e-9)), pSec = pMain / 10;
    const rayas = paso => {
      let d = '';
      const px = paso * K;
      for (let j = -Math.floor((c.x - m.x0) / px); j <= Math.floor((m.x1 - c.x) / px); j++) if (j) d += `M${r2(c.x + j * px)} ${m.y0}V${m.y1}`;
      for (let j = -Math.floor((c.y - m.y0) / px); j <= Math.floor((m.y1 - c.y) / px); j++) if (j) d += `M${m.x0} ${r2(c.y + j * px)}H${m.x1}`;
      d += `M${r2(c.x)} ${m.y0}V${m.y1}M${m.x0} ${r2(c.y)}H${m.x1}`;
      return d;
    };
    set(el.rej, { d: rayas(pMain) });
    const secPx = pSec * K, opSec = suave(Math.log10(secPx * 10 / G));
    set(el.rejFina, { d: opSec > 0.01 ? rayas(pSec) : 'M0 0', opacity: opSec });

    // Los números de las rayas a un paso del hoyo: se ven mientras su raya está a entre 0.95 y 1.6 veces G.
    const opNumero = d => suave((d - 0.55 * G) / (0.4 * G)) * (1 - suave((d - 1.6 * G) / (0.9 * G)));
    const numerosVisibles = [];
    for (const nu of el.numeros) {
      const d = nu.p * K, op = opNumero(d);
      const enX = c.x + d <= m.x1 - 4, enY = c.y - d >= m.y0 + 4;
      set(nu.xIzq, { x: c.x - d, opacity: enX ? op : 0 });
      set(nu.xDer, { x: c.x + d, opacity: enX ? op : 0 });
      set(nu.yAba, { y: c.y + d + 4, opacity: enY ? op : 0 });
      set(nu.yArr, { y: c.y - d + 4, opacity: enY ? op : 0 });
      if (op > 0.05 && enX) numerosVisibles.push(nu.p);
    }
    el.zoom.forEach((gz, i) => set(gz, { opacity: 1 - suave((Math.abs(z - (i + 1)) - 0.12) / 0.3) }));

    // La recta, de abajo a la izquierda hacia arriba a la derecha (al dibujarse, avanza a lo largo).
    const largo = Math.hypot(m.x1 - m.x0, m.y1 - m.y0) / 2 + 20;
    const pr = suave((tiempo - LH.recta.inicio) / LH.recta.dura);
    const ini = { x: c.x - largo / Math.SQRT2, y: c.y + largo / Math.SQRT2 };
    const fin = { x: ini.x + 2 * largo * pr / Math.SQRT2, y: ini.y - 2 * largo * pr / Math.SQRT2 };
    set(el.recta, { d: pr > 0 ? `M${r2(ini.x)} ${r2(ini.y)}L${r2(fin.x)} ${r2(fin.y)}` : 'M0 0', opacity: pr > 0 ? 1 : 0 });
    set(el.hoyo, { opacity: aparece(tiempo, LH.hoyo, 0.6) });

    // Los puntos.
    const q = puntosEn(tiempo, K);
    let PI = null, PD = null;
    if (q.dx !== null) {
      PI = { x: c.x - q.dx * K, y: c.y + q.dx * K };
      PD = { x: c.x + q.dx * K, y: c.y - q.dx * K };
      set(el.izq, { cx: PI.x, cy: PI.y, opacity: q.op });
      set(el.der, { cx: PD.x, cy: PD.y, opacity: q.op });
    } else {
      set(el.izq, { opacity: 0 });
      set(el.der, { opacity: 0 });
    }

    // La tabla.
    const op = (nodo, desde, dura) => set(nodo, { opacity: aparece(tiempo, desde, dura) });
    op(el.rotFuncion, LH.funcion);
    op(el.funcion, LH.funcion + 0.2);
    op(el.hoyoDato, LH.hoyoDato);
    el.lados.forEach((nodo, i) => op(nodo, LH.lados + (i < 4 ? 0 : 0.3)));
    el.filas.forEach((f, i) => f.forEach((nodo, j) => op(nodo, LH.paradas[i].fila + (j % 2 ? 0.35 : 0))));
    op(el.rotLimite, LH.limite);
    op(el.limite, LH.limiteDato);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, centro: c, K, z, G, marco: m, pMain, opSec,
      izq: PI && { ...PI, op: q.op }, der: PD && { ...PD, op: q.op }, dx: q.dx, tramo: q.n,
      hoyo: { x: +el.hoyo.getAttribute('cx'), y: +el.hoyo.getAttribute('cy'), r: R_HOYO, op: +el.hoyo.getAttribute('opacity') },
      rPunto: R_PUNTO, recta: el.recta.getAttribute('d'), numerosVisibles
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LH.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__lim = {
    L: LH, ACOMODOS: ACOMODOS_HOYO, PARADAS: PARADAS_HOYO, PASOS, HOYO, fHoyo, R_HOYO, R_PUNTO,
    acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LH.fin) { t = Math.min(LH.fin, t + dt); dibuja(t); } },
    still() { t = LH.fin; dibuja(t); }
  };
}

/* =============================== Al infinito =============================== */
const fInf = x => (2 * x + 3) / (x + 1);
const VENTANA = { x0: 0, x1: 20, y0: 1.6, y1: 3.4 };
const ASINTOTA = 2;
const X_INICIO = -0.35, X_FIN = 21;
// Las paradas y la tabla: f(1) = 5/2, f(9) = 21/10, f(99) = 201/100 y f(999) = 2001/1000.
const PARADAS_INF = [{ x: 1, f: '2.5', falta: '0.5' }, { x: 9, f: '2.1', falta: '0.1' }];
const FILAS_INF = [{ x: '1', f: '2.5' }, { x: '9', f: '2.1' }, { x: '99', f: '2.01' }, { x: '999', f: '2.001' }];
for (const p of PARADAS_INF) {
  if (Math.abs(fInf(p.x) - Number(p.f)) > 1e-12 || Math.abs(fInf(p.x) - ASINTOTA - Number(p.falta)) > 1e-12) throw new Error('los límites: una parada del infinito no dice lo que da la función');
}
for (const f of FILAS_INF) if (Math.abs(fInf(Number(f.x)) - Number(f.f)) > 1e-12) throw new Error('los límites: la tabla del infinito no dice lo que da la función');
const ACOMODOS_INF = {
  ancha: {
    W: 640, H: 340, m: { x0: 46, x1: 386, y0: 14, y1: 302 },
    panel: { x: 404, funcion: 30, rotTabla: 92, cab: 114, filas: [138, 162, 186, 210], limite: 248, lim: 274, asintota: 314 },
    cols: [404, 470]
  },
  estrecha: {
    W: 360, H: 540, m: { x0: 40, x1: 346, y0: 12, y1: 232 },
    panel: { x: 20, funcion: 270, rotTabla: 318, cab: 340, filas: [362, 386, 410, 434], limite: 468, lim: 494, asintota: 532 },
    cols: [20, 86]
  }
};
// El 20 no lleva número: en la orilla de la derecha va la «x».
const MARCAS_X_INF = [0, 5, 10, 15], MARCAS_Y_INF = [2, 2.5, 3];

function lineaInf() {
  const L = { paradas: [] };
  let t = 0.3;
  L.marco = t; t += 1.0;
  L.funcion = t; t += 0.8;
  L.asintota = { inicio: t, dura: 1.4 }; L.asintotaDato = t + 1.2; t += 2.0;
  L.tabla = t; t += 0.8;
  L.tramos = [
    { de: X_INICIO, a: 1, inicio: t, dura: 3.0, tipo: 'entra' }
  ];
  t += 3.0;
  L.paradas.push({ i: 0, llega: t, fila: t + 0.3, falta: t + 0.5 }); t += 3.0;
  L.tramos.push({ de: 1, a: 9, inicio: t + 0.4, dura: 3.6, tipo: 'suave' }); t += 4.0;
  L.paradas.push({ i: 1, llega: t, fila: t + 0.3, falta: t + 0.5 }); t += 3.0;
  L.tramos.push({ de: 9, a: X_FIN, inicio: t + 0.4, dura: 3.0, tipo: 'sale' }); t += 3.4;
  L.filas = [L.paradas[0].fila, L.paradas[1].fila, t + 0.2, t + 1.2]; t += 2.4;
  L.limite = t; L.limiteDato = t + 0.5; L.asintotaFin = t + 1.4; t += 3.0;
  L.fin = t;
  return L;
}
const LI = lineaInf();

function escenaInfinito(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="infinito"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '', clip = null, tabla = null;
  let t = 0, congelada = false, foto = null;
  let Kx = 0, Ky = 0;
  const X = x => Ac.m.x0 + Kx * (x - VENTANA.x0), Y = y => Ac.m.y1 - Ky * (y - VENTANA.y0);

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }
  // Lo largo de la curva en el dibujo, desde X_INICIO: para que el punto ande a velocidad suave.
  function armaTabla() {
    const N = 6000, xs = [], s = [];
    let acum = 0, prev = null;
    for (let i = 0; i <= N; i++) {
      const x = X_INICIO + (X_FIN - X_INICIO) * i / N, q = { x: X(x), y: Y(fInf(x)) };
      if (prev) acum += Math.hypot(q.x - prev.x, q.y - prev.y);
      xs.push(x); s.push(acum); prev = q;
    }
    return { xs, s, N };
  }
  const arcoDe = x => {
    const i = clamp((x - X_INICIO) / (X_FIN - X_INICIO)) * tabla.N, j = Math.floor(i), f = i - j;
    return j >= tabla.N ? tabla.s[tabla.N] : tabla.s[j] + (tabla.s[j + 1] - tabla.s[j]) * f;
  };
  const xDeArco = s => {
    let lo = 0, hi = tabla.N;
    while (hi - lo > 1) { const md = (lo + hi) >> 1; if (tabla.s[md] < s) lo = md; else hi = md; }
    const f = (s - tabla.s[lo]) / ((tabla.s[hi] - tabla.s[lo]) || 1);
    return tabla.xs[lo] + (tabla.xs[hi] - tabla.xs[lo]) * clamp(f);
  };

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_INF[nombre];
    Kx = (Ac.m.x1 - Ac.m.x0) / (VENTANA.x1 - VENTANA.x0);
    Ky = (Ac.m.y1 - Ac.m.y0) / (VENTANA.y1 - VENTANA.y0);
    tabla = armaTabla();
    if (capa) capa.remove();
    if (clip) clip.defs.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    clip = recorte(svg, Ac.m);
    capa = make('g', {}, svg);
    el = {};
    const m = Ac.m, P = Ac.panel;

    el.marcoG = make('g', { opacity: 0 }, capa);
    let rej = '';
    for (let x = VENTANA.x0 + 1; x < VENTANA.x1; x++) rej += `M${r2(X(x))} ${m.y0}V${m.y1}`;
    for (let k = 1; k < 18; k++) rej += `M${m.x0} ${r2(Y(VENTANA.y0 + k / 10))}H${m.x1}`;
    make('path', { class: 'lim-rejilla', d: rej }, el.marcoG);
    make('rect', { class: 'lim-marco', x: m.x0, y: m.y0, width: m.x1 - m.x0, height: m.y1 - m.y0 }, el.marcoG);
    for (const x of MARCAS_X_INF) texto(el.marcoG, { x: X(x), y: m.y1 + 16, class: 'lim-marca', 'text-anchor': x === 0 ? 'start' : 'middle' }, String(x));
    for (const y of MARCAS_Y_INF) texto(el.marcoG, { x: m.x0 - 6, y: Y(y) + 4, class: 'lim-marca', 'text-anchor': 'end' }, String(y));
    texto(el.marcoG, { x: m.x1, y: m.y1 + 16, class: 'lim-marca lim-marca--letra', 'text-anchor': 'end' }, 'x');
    texto(el.marcoG, { x: m.x0 - 6, y: m.y0 + 10, class: 'lim-marca lim-marca--letra', 'text-anchor': 'end' }, 'y');

    const graf = make('g', { 'clip-path': `url(#${clip.id})` }, capa);
    el.asintota = make('path', { class: 'lim-asintota' }, graf);
    el.asintotaDato = texto(capa, { x: X(19.6), y: Y(ASINTOTA) + 18, class: 'lim-medida', 'text-anchor': 'end', opacity: 0 }, 'y = 2');
    el.traza = make('path', { class: 'lim-traza' }, graf);
    // Lo que le falta a f(x) para llegar a 2, en cada parada: un segmento de la curva a la recta.
    el.faltas = PARADAS_INF.map(p => {
      const g = make('g', { opacity: 0 }, capa);
      make('path', { class: 'lim-falta', d: `M${r2(X(p.x))} ${r2(Y(fInf(p.x)))}V${r2(Y(ASINTOTA))}` }, g);
      texto(g, { x: X(p.x) + 6, y: Y(ASINTOTA) + 18, class: 'lim-medida', 'text-anchor': 'start' }, `a ${p.falta} de la recta`);
      return g;
    });
    el.punto = make('circle', { class: 'lim-punto', r: R_PUNTO, opacity: 0 }, graf);

    const rot = (x, y, s) => texto(capa, { x, y, class: 'lim-rotulo', opacity: 0 }, s);
    const fila = (x, y, s, clase) => texto(capa, { x, y, class: 'lim-fila' + (clase ? ' ' + clase : ''), opacity: 0 }, s);
    el.rotFuncion = rot(P.x, P.funcion, 'LA FUNCIÓN');
    el.funcion = fila(P.x, P.funcion + 24, 'f(x) = (2x + 3)/(x + 1)');
    el.rotTabla = rot(P.x, P.rotTabla, 'CADA VEZ MÁS LEJOS');
    el.cab = [fila(Ac.cols[0], P.cab, 'x', 'lim-fila--meta'), fila(Ac.cols[1], P.cab, 'f(x)', 'lim-fila--meta')];
    el.filas = FILAS_INF.map((f, i) => [fila(Ac.cols[0], P.filas[i], f.x), fila(Ac.cols[1], P.filas[i], f.f)]);
    el.rotLimite = rot(P.x, P.limite, 'EL LÍMITE');
    el.limite = limite(capa, P.x, P.lim, 'x → ∞', 'f(x) = 2', 'lim-fila--acento');
    el.asintotaFin = fila(P.x, P.asintota, 'su asíntota: la recta y = 2', 'lim-fila--meta');
  }

  function xEn(tiempo) {
    const T = LI.tramos;
    if (tiempo < T[0].inicio) return { x: X_INICIO, tramo: -1 };
    let j = 0;
    for (let i = 0; i < T.length; i++) if (tiempo >= T[i].inicio) j = i;
    const tr = T[j], p = clamp((tiempo - tr.inicio) / tr.dura);
    const sa = arcoDe(tr.de), sb = arcoDe(tr.a);
    return { x: xDeArco(sa + (sb - sa) * AVANCE[tr.tipo](p)), tramo: j };
  }
  function traza(x1) {
    if (x1 <= X_INICIO + 1e-6) return '';
    let d = '';
    const pasos = 600;
    for (let i = 0; i <= pasos; i++) {
      const x = X_INICIO + (x1 - X_INICIO) * i / pasos;
      d += (i ? 'L' : 'M') + r2(X(x)) + ' ' + r2(Y(fInf(x)));
    }
    return d;
  }

  function dibuja(tiempo) {
    set(el.marcoG, { opacity: aparece(tiempo, LI.marco, 1.0) });
    const pa = suave((tiempo - LI.asintota.inicio) / LI.asintota.dura);
    set(el.asintota, { d: pa > 0 ? `M${Ac.m.x0} ${r2(Y(ASINTOTA))}H${r2(Ac.m.x0 + (Ac.m.x1 - Ac.m.x0) * pa)}` : 'M0 0', opacity: pa > 0 ? 1 : 0 });
    set(el.asintotaDato, { opacity: aparece(tiempo, LI.asintotaDato) });
    const q = xEn(tiempo);
    const visibleP = q.tramo >= 0 && tiempo < LI.tramos[2].inicio + LI.tramos[2].dura;
    const P = { x: X(q.x), y: Y(fInf(q.x)) };
    set(el.punto, { cx: P.x, cy: P.y, opacity: visibleP ? 1 : 0 });
    const dTraza = q.tramo >= 0 ? traza(q.x) : '';
    set(el.traza, { d: dTraza || 'M0 0', opacity: dTraza ? 1 : 0 });
    // Lo que falta: sólo mientras el punto está en su parada.
    el.faltas.forEach((g, i) => {
      const p = LI.paradas[i], sig = LI.tramos[i + 1];
      set(g, { opacity: Math.min(aparece(tiempo, p.falta, 0.5), 1 - aparece(tiempo, sig.inicio - 0.1, 0.4)) });
    });
    const op = (nodo, desde, dura) => set(nodo, { opacity: aparece(tiempo, desde, dura) });
    op(el.rotFuncion, LI.funcion);
    op(el.funcion, LI.funcion + 0.2);
    op(el.rotTabla, LI.tabla);
    el.cab.forEach(nodo => op(nodo, LI.tabla + 0.3));
    el.filas.forEach((f, i) => f.forEach((nodo, j) => op(nodo, LI.filas[i] + (j ? 0.35 : 0))));
    op(el.rotLimite, LI.limite);
    op(el.limite, LI.limiteDato);
    op(el.asintotaFin, LI.asintotaFin);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, Kx, Ky, marco: Ac.m, x: q.x, tramo: q.tramo,
      P: { ...P, op: +el.punto.getAttribute('opacity') }, traza: el.traza.getAttribute('d'),
      asintota: el.asintota.getAttribute('d'), rPunto: R_PUNTO
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LI.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__lim = {
    L: LI, ACOMODOS: ACOMODOS_INF, VENTANA, ASINTOTA, PARADAS: PARADAS_INF, FILAS: FILAS_INF, fInf, X_INICIO, X_FIN, R_PUNTO,
    acomodo: () => nombreAcomodo, t: () => t, X: x => X(x), Y: y => Y(y),
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LI.fin) { t = Math.min(LI.fin, t + dt); dibuja(t); } },
    still() { t = LI.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { hoyo: escenaHoyo, infinito: escenaInfinito };
const scenes = [...document.querySelectorAll('[data-escena-lim]')]
  .filter(svg => factories[svg.dataset.escenaLim])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaLim](svg) }));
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
