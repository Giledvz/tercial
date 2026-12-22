/* Escena de «Funciones exponenciales»: duplicar contra sumar, y reducirse a la mitad. Mismo contrato que las de
   Matemáticas: la escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Usa su propio atributo (data-escena-fex).

   ---------------- Duplicar contra sumar ----------------
   Dos gráficas con el mismo eje x, de 0 a 5, y una cuadrícula en los mismos renglones; cambia la escala de y.
   A la izquierda (de 0 a 32, cada renglón vale 8): la recta y = 2x + 2, que suma 2 en cada paso, contra la
   exponencial y = 2ˣ, que duplica. A la derecha (de 0 a 1, cada renglón vale ¼): y = (½)ˣ, que se reduce a la
   mitad en cada paso.
   1. Aparecen los ejes; luego, los dos puntos en x = 0: la recta en 2 y la exponencial en 1.
   2. Los dos puntos avanzan juntos, paso a paso, por su gráfica, y se detienen en cada x entera: ahí dejan su
      punto y se leen sus valores. La recta va adelante (2 contra 1, 4 contra 2, 6 contra 4); en x = 3 se
      alcanzan (8 = 8), y luego la exponencial se dispara (16 contra 10, 32 contra 12).
   3. A la derecha, un punto sale de (0, 1) y se reduce a la mitad en cada paso: ½, ¼, ⅛, 1/16, 1/32. Se acerca
      al eje x sin tocarlo. Ése es el cuadro final, el que se ve con movimiento reducido.
   Cada paso arranca y frena suave y lleva su pausa; nada se queda quieto a medio camino.
   Lo escrito vale lo que mide lo dibujado: cada punto está sobre su fórmula en cada cuadro, la escala de cada eje
   es pareja (un renglón vale 8 a la izquierda y ¼ a la derecha) y los valores sólo se escriben en las paradas,
   donde son exactos. La curva de (½)ˣ llega hasta x = 5, donde vale 1/32: 7 unidades del dibujo sobre el eje.
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), las dos gráficas van lado a lado; en
   una angosta (el celular), una arriba de la otra, con la misma escala. El acomodo se elige con el ancho del
   dibujo y cambia si cambia.
   Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__fex la congela en cualquier instante y
   devuelve dónde quedó cada cosa. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;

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
// «2ˣ»: la base y el exponente, más arriba y más chico.
function potencia(parent, attrs, base, exp) {
  const t = make('text', attrs, parent);
  t.appendChild(document.createTextNode(base));
  const s = make('tspan', { dy: -6, 'font-size': '72%' }, t);
  s.textContent = exp;
  return t;
}
// Una fracción apilada con la raya en (x, y): el número de arriba y el de abajo, centrados.
function fraccion(parent, x, y, num, den, cls, px = 11) {
  const g = make('g', { class: cls }, parent);
  const w = Math.max(String(num).length, String(den).length) * px * 0.32 + 1.5;
  texto(g, { x, y: y - 2.6, 'text-anchor': 'middle' }, num);
  make('rect', { x: x - w, y: y - 0.45, width: 2 * w, height: 0.9 }, g);
  texto(g, { x, y: y + px * 0.92 + 1, 'text-anchor': 'middle' }, den);
  return g;
}

/* ---------- Las dos gráficas y sus escalas ---------- */
// KX: unidades del dibujo por cada 1 de x; ALTO: lo que mide la cuadrícula. A la izquierda, ALTO son 32; a la
// derecha, 1. Los renglones de la cuadrícula caen en los mismos lugares: 8, 16, 24, 32 y ¼, ½, ¾, 1.
const KX = 50, XMAX = 5, ALTO = 224;
const ESCALA = { suma: ALTO / 32, mitad: ALTO / 1 };
const RENGLONES = { suma: ['8', '16', '24', '32'], mitad: ['¼', '½', '¾', '1'] };
const recta = x => 2 * x + 2;
const doble = x => Math.pow(2, x);
const mitad = x => Math.pow(0.5, x);
// O: el origen de cada gráfica (unidades del viewBox).
const ACOMODOS = {
  ancha: { W: 700, H: 300, suma: { x: 62, y: 262 }, mitad: { x: 412, y: 262 } },
  estrecha: { W: 380, H: 592, suma: { x: 62, y: 262 }, mitad: { x: 62, y: 554 } }
};
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto

// Comprobaciones al cargar: todo cabe y la escala es pareja.
for (const [nombre, A] of Object.entries(ACOMODOS)) {
  for (const g of ['suma', 'mitad']) {
    const O = A[g];
    if (O.x - 40 < 0 || O.x + KX * XMAX + 24 > A.W) throw new Error('funciones exponenciales: no cabe de ancho (' + nombre + ')');
    if (O.y - ALTO - 30 < 0 || O.y + 24 > A.H) throw new Error('funciones exponenciales: no cabe de alto (' + nombre + ')');
  }
}
if (ESCALA.suma * 32 !== ALTO || ESCALA.mitad !== ALTO) throw new Error('funciones exponenciales: las escalas no son parejas');
if (recta(3) !== doble(3)) throw new Error('funciones exponenciales: la recta y la exponencial no se cruzan en x = 3');

/* ---------- La línea de tiempo (segundos) ---------- */
// Cada gráfica: aparece su punto en x = 0 y luego cinco pasos, de x = k a x = k + 1, con su pausa en cada parada.
function lineaDeTiempo() {
  const L = {};
  let t = 0.3;
  L.ejes = t; t += 1.0;
  const pasos = (pausas) => {
    const G = { aparece: t };
    t += 0.8 + 1.4;
    G.pasos = [];
    for (let k = 0; k < XMAX; k++) {
      const s = { de: k, a: k + 1, inicio: t, dura: 2.0 };
      t += s.dura;
      s.fin = t;
      t += pausas[k];
      G.pasos.push(s);
    }
    G.fin = t;
    return G;
  };
  L.suma = pasos([1.8, 1.8, 3.0, 1.8, 2.6]);   // en x = 3 se alcanzan: la pausa más larga
  t += 0.6;
  L.mitad = pasos([1.8, 1.8, 1.8, 1.8, 2.8]);
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();

// En el instante t: la x del punto de una gráfica, si está en una parada y qué tan visible es lo que se lee.
function estadoEn(G, t) {
  let x = 0, parada = true, lectura = 1;
  for (const s of G.pasos) {
    if (t >= s.inicio) {
      const p = (t - s.inicio) / s.dura;
      x = s.de + (s.a - s.de) * suave(p);
      parada = p >= 1;
      // Lo que se lee se apaga al arrancar y se prende al llegar.
      lectura = p < 1 ? 1 - suave((t - s.inicio) / 0.3) : suave((t - s.fin) / 0.4);
    }
  }
  return { x: parada ? Math.round(x) : x, parada, lectura };
}

function escenaExponencial(svg) {
  const root = svg.closest('[data-exponencial]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  let A = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  /* ---------- Armar los elementos del acomodo ---------- */
  function arma(nombre) {
    nombreAcomodo = nombre;
    A = ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${A.W} ${A.H}`);
    capa = make('g', {}, svg);
    el = {};

    for (const g of ['suma', 'mitad']) {
      const O = A[g], K = ESCALA[g];
      const X = x => O.x + KX * x, Y = y => O.y - K * y;
      const e = el[g] = { O, K, X, Y };
      // El rótulo de la gráfica.
      texto(capa, { x: O.x + 12, y: O.y - ALTO - 14, class: 'fex-rotulo' }, g === 'suma' ? 'SUMAR O DUPLICAR' : 'REDUCIR A LA MITAD');
      // Los ejes, la cuadrícula y las marcas.
      e.ejes = make('g', { opacity: 0 }, capa);
      let rej = '';
      for (let r = 1; r <= 4; r++) rej += `M${O.x} ${r2(O.y - ALTO * r / 4)}H${X(XMAX)}`;
      for (let x = 1; x <= XMAX; x++) rej += `M${X(x)} ${O.y}V${O.y - ALTO}`;
      make('path', { class: 'fex-rejilla', d: rej }, e.ejes);
      make('path', { class: 'fex-eje', d: `M${O.x - 4} ${O.y}H${X(XMAX) + 14}M${O.x} ${O.y + 4}V${O.y - ALTO - 10}` }, e.ejes);
      for (let x = 0; x <= XMAX; x++) texto(e.ejes, { x: X(x), y: O.y + 18, class: 'fex-marca', 'text-anchor': 'middle' }, String(x));
      texto(e.ejes, { x: X(XMAX) + 18, y: O.y + 4, class: 'fex-marca fex-marca--letra' }, 'x');
      RENGLONES[g].forEach((s, i) => texto(e.ejes, { x: O.x - 8, y: O.y - ALTO * (i + 1) / 4 + 4, class: 'fex-marca fex-fondo', 'text-anchor': 'end' }, s));
      texto(e.ejes, { x: O.x - 8, y: O.y - ALTO - 14, class: 'fex-marca fex-marca--letra', 'text-anchor': 'end' }, 'y');
    }

    // Izquierda: la recta (neutra) y la exponencial (en el color del nivel), con sus puntos fijos y móviles.
    const S = el.suma, H = el.mitad;
    S.curvaR = make('path', { class: 'fex-recta' }, capa);
    S.curvaE = make('path', { class: 'fex-curva' }, capa);
    S.puntosR = make('g', {}, capa);
    S.puntosE = make('g', {}, capa);
    S.alcanzan = texto(capa, { x: S.X(3) - 10, y: S.Y(8) - 10, class: 'fex-nota fex-fondo', 'text-anchor': 'end', opacity: 0 }, 'se alcanzan');
    S.marcaR = make('circle', { class: 'fex-anillo', r: 5 }, capa);
    S.marcaE = make('circle', { class: 'fex-punto', r: 4.4 }, capa);
    // Los nombres de las curvas, junto a su final (aparecen cuando la curva llega).
    S.nomR = texto(capa, { x: S.X(XMAX), y: S.Y(recta(XMAX)) + 34, class: 'fex-nombre fex-nombre--recta fex-fondo', 'text-anchor': 'end', opacity: 0 }, 'y = 2x + 2');
    S.nomE = potencia(capa, { x: S.X(XMAX) - 14, y: S.Y(32) + 6, class: 'fex-nombre fex-fondo', 'text-anchor': 'end', opacity: 0 }, 'y = 2', 'x');
    // Lo que se lee, arriba a la izquierda: los nombres alineados a la derecha en NX y los valores a su derecha.
    const NX = S.O.x + 74, f1 = S.O.y - ALTO + 20;
    S.lx = texto(capa, { x: NX, y: f1, class: 'fex-lectura fex-fondo', 'text-anchor': 'end' }, 'x');
    S.vx = texto(capa, { x: NX + 6, y: f1, class: 'fex-lectura fex-fondo' }, '');
    S.lR = texto(capa, { x: NX, y: f1 + 22, class: 'fex-lectura fex-lectura--recta fex-fondo', 'text-anchor': 'end' }, '2x + 2');
    S.vR = texto(capa, { x: NX + 6, y: f1 + 22, class: 'fex-lectura fex-lectura--recta fex-fondo' }, '');
    S.lE = potencia(capa, { x: NX, y: f1 + 44, class: 'fex-lectura fex-lectura--curva fex-fondo', 'text-anchor': 'end' }, '2', 'x');
    S.vE = texto(capa, { x: NX + 6, y: f1 + 44, class: 'fex-lectura fex-lectura--curva fex-fondo' }, '');

    // Derecha: (½)ˣ.
    H.curva = make('path', { class: 'fex-curva' }, capa);
    H.puntos = make('g', {}, capa);
    H.marca = make('circle', { class: 'fex-punto', r: 4.4 }, capa);
    H.nom = potencia(capa, { x: H.X(1) + 16, y: H.Y(0.5) - 30, class: 'fex-nombre fex-fondo', opacity: 0 }, 'y = (½)', 'x');
    H.nunca = texto(capa, { x: H.X(XMAX), y: H.O.y - 70, class: 'fex-nota fex-fondo', 'text-anchor': 'end', opacity: 0 }, 'nunca llega a 0');
    const HX = H.X(XMAX) - 64, h1 = H.O.y - ALTO + 20;
    H.lx = texto(capa, { x: HX, y: h1, class: 'fex-lectura fex-fondo', 'text-anchor': 'end' }, 'x');
    H.vx = texto(capa, { x: HX + 6, y: h1, class: 'fex-lectura fex-fondo' }, '');
    H.lE = potencia(capa, { x: HX, y: h1 + 26, class: 'fex-lectura fex-lectura--curva fex-fondo', 'text-anchor': 'end' }, '(½)', 'x');
    H.vE = make('g', { class: 'fex-lectura fex-lectura--curva' }, capa);
    H.valX = HX + 6;
    H.valY = h1 + 26;
  }

  // Una curva y = f(x) de 0 a x1, con un punto cada 0.05 y el último justo en x1.
  function trazo(G, f, x1) {
    if (x1 <= 0) return 'M0 0';
    let d = `M${r2(G.X(0))} ${r2(G.Y(f(0)))}`;
    for (let x = 0.05; x < x1 - 1e-9; x += 0.05) d += `L${r2(G.X(x))} ${r2(G.Y(f(x)))}`;
    return d + `L${r2(G.X(x1))} ${r2(G.Y(f(x1)))}`;
  }
  // Los puntos fijos de las paradas ya alcanzadas.
  function puntosFijos(g, G, f, hasta, cls, r) {
    while (g.firstChild) g.firstChild.remove();
    for (let k = 0; k <= hasta; k++) make('circle', { class: cls, cx: G.X(k), cy: G.Y(f(k)), r }, g);
  }
  // El valor de (½)ˣ en una parada: «= 1» o «=» con la fracción apilada.
  function valorMitad(k) {
    const g = el.mitad.vE;
    while (g.firstChild) g.firstChild.remove();
    texto(g, { x: el.mitad.valX, y: el.mitad.valY, class: 'fex-fondo' }, '=');
    if (k === 0) texto(g, { x: el.mitad.valX + 14, y: el.mitad.valY, class: 'fex-fondo' }, '1');
    else fraccion(g, el.mitad.valX + 14 + (k >= 4 ? 8 : 5), el.mitad.valY - 4.5, '1', String(Math.pow(2, k)), 'fex-fr');
  }

  /* ---------- Dibujar el instante t ---------- */
  const aparece = (tiempo, desde, dura) => suave((tiempo - desde) / dura);

  function dibuja(tiempo) {
    const S = el.suma, H = el.mitad;
    const opEjes = aparece(tiempo, L.ejes, 1.0);
    set(S.ejes, { opacity: opEjes });
    set(H.ejes, { opacity: opEjes });

    // Izquierda.
    const opS = aparece(tiempo, L.suma.aparece, 0.8);
    const es = estadoEn(L.suma, tiempo), xs = es.x;
    const PR = { x: S.X(xs), y: S.Y(recta(xs)) }, PE = { x: S.X(xs), y: S.Y(doble(xs)) };
    set(S.curvaR, { d: trazo(S, recta, xs), opacity: opS });
    set(S.curvaE, { d: trazo(S, doble, xs), opacity: opS });
    const hastaS = Math.floor(xs + 1e-9);
    puntosFijos(S.puntosR, S, recta, hastaS, 'fex-anillo fex-anillo--fijo', 3.4);
    puntosFijos(S.puntosE, S, doble, hastaS, 'fex-punto fex-punto--fijo', 3.2);
    set(S.puntosR, { opacity: opS });
    set(S.puntosE, { opacity: opS });
    set(S.marcaR, { cx: PR.x, cy: PR.y, opacity: opS });
    set(S.marcaE, { cx: PE.x, cy: PE.y, opacity: opS });
    const lecS = opS * es.lectura;
    S.vx.textContent = es.parada ? '= ' + xs : '';
    S.vR.textContent = es.parada ? '= ' + recta(xs) : '';
    S.vE.textContent = es.parada ? '= ' + doble(xs) : '';
    for (const n of [S.vx, S.vR, S.vE]) set(n, { opacity: lecS });
    for (const n of [S.lx, S.lR, S.lE]) set(n, { opacity: opS });
    const llegoTres = L.suma.pasos[2].fin;
    set(S.alcanzan, { opacity: aparece(tiempo, llegoTres + 0.2, 0.6) });
    const llegoS = L.suma.pasos[XMAX - 1].fin;
    set(S.nomR, { opacity: aparece(tiempo, llegoS + 0.2, 0.6) });
    set(S.nomE, { opacity: aparece(tiempo, llegoS + 0.2, 0.6) });

    // Derecha.
    const opH = aparece(tiempo, L.mitad.aparece, 0.8);
    const eh = estadoEn(L.mitad, tiempo), xh = eh.x;
    const PH = { x: H.X(xh), y: H.Y(mitad(xh)) };
    set(H.curva, { d: trazo(H, mitad, xh), opacity: opH });
    puntosFijos(H.puntos, H, mitad, Math.floor(xh + 1e-9), 'fex-punto fex-punto--fijo', 3.2);
    set(H.puntos, { opacity: opH });
    set(H.marca, { cx: PH.x, cy: PH.y, opacity: opH });
    H.vx.textContent = eh.parada ? '= ' + xh : '';
    if (eh.parada) valorMitad(xh);
    else while (H.vE.firstChild) H.vE.firstChild.remove();
    const lecH = opH * eh.lectura;
    set(H.vx, { opacity: lecH });
    set(H.vE, { opacity: lecH });
    set(H.lx, { opacity: opH });
    set(H.lE, { opacity: opH });
    set(H.nom, { opacity: aparece(tiempo, L.mitad.pasos[0].fin + 0.2, 0.6) });
    set(H.nunca, { opacity: aparece(tiempo, L.mitad.pasos[XMAX - 1].fin + 0.2, 0.8) });

    foto = {
      t: tiempo, acomodo: nombreAcomodo,
      suma: { x: xs, parada: es.parada, PR, PE, O: S.O, K: S.K, lectura: lecS, op: opS,
        escritos: { x: S.vx.textContent, recta: S.vR.textContent, doble: S.vE.textContent },
        curvaR: S.curvaR.getAttribute('d'), curvaE: S.curvaE.getAttribute('d'),
        fijosR: [...S.puntosR.children].map(c => ({ x: +c.getAttribute('cx'), y: +c.getAttribute('cy') })),
        fijosE: [...S.puntosE.children].map(c => ({ x: +c.getAttribute('cx'), y: +c.getAttribute('cy') })) },
      mitad: { x: xh, parada: eh.parada, P: PH, O: H.O, K: H.K, lectura: lecH, op: opH,
        escritos: { x: H.vx.textContent, valor: [...H.vE.querySelectorAll('text')].map(n => n.textContent).join(' ') },
        curva: H.curva.getAttribute('d'),
        fijos: [...H.puntos.children].map(c => ({ x: +c.getAttribute('cx'), y: +c.getAttribute('cy') })) }
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? L.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  // Si el dibujo cambia de ancho (la tele, girar el celular), se vuelve a armar con el acomodo que toca.
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  // Para las pruebas: la línea de tiempo y dónde queda todo en un instante.
  svg.__fex = {
    L, ACOMODOS, ESCALA, KX, ALTO, estadoEn,
    acomodo: () => nombreAcomodo,
    t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };

  return {
    update(dt) { if (!congelada && t < L.fin) { t = Math.min(L.fin, t + dt); dibuja(t); } },
    still() { t = L.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { exponencial: escenaExponencial };
const scenes = [...document.querySelectorAll('[data-escena-fex]')]
  .filter(svg => factories[svg.dataset.escenaFex])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaFex](svg) }));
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
