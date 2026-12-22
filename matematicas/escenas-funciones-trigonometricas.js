/* Escena de «Funciones trigonométricas»: un punto gira en el círculo de radio 1, en contra de las manecillas, y
   a la derecha dibuja las gráficas del seno y del coseno. Mismo contrato que las de Matemáticas: la escena es
   { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con movimiento reducido, dibuja su
   cuadro final. Usa su propio atributo (data-escena-ftr).

   ---------------- El punto que gira ----------------
   A la izquierda, el círculo de radio 1 con sus ejes y sus cuadrantes; dentro, el triángulo del punto: la
   hipotenusa es el radio y los catetos miden |cos θ|, acostado, y |sen θ|, parado. A la derecha, la gráfica, con
   el eje horizontal en radianes (marcas en π/2, π, 3π/2 y 2π, y los grados debajo).
   1. Aparecen el círculo, la gráfica y el punto en 0°.
   2. Primera vuelta: el punto gira y se detiene en 90°, 180°, 270° y 360°. El cateto parado (el seno) va en el
      color del nivel; una línea punteada lleva la altura del punto a la gráfica, que dibuja y = sen x.
   3. La gráfica del seno se queda, tenue. Segunda vuelta: ahora va marcado el cateto acostado (el coseno), y la
      gráfica dibuja y = cos x, con las mismas paradas. Ése es el cuadro final, el que se ve con movimiento
      reducido.
   Cada cambio lleva su pausa: cada cuarto de vuelta arranca y frena suave, y nada se queda quieto a medio camino.
   Lo escrito vale lo que mide lo dibujado: el punto está a un radio del centro, el ángulo escrito es el del radio
   dibujado, la altura de la gráfica es la del punto (la escala vertical de la gráfica es el radio) y su x es el
   ángulo en radianes. «=» sólo si el número es exacto; si se redondeó, «≈».
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), el eje horizontal va a la misma escala
   que el radio: una vuelta mide 2π ≈ 6.28 radios. En una angosta (el celular), el eje horizontal se aprieta para
   que la letra se lea; sus marcas lo dicen. El acomodo se elige con el ancho del dibujo y cambia si cambia.
   Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__ftr la congela en cualquier instante y
   devuelve dónde quedó cada cosa. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const GRADO = Math.PI / 180;
const MIN = '−';
// Un valor con dos decimales a lo más, con el signo menos de verdad: 1, 0.71, −0.5.
const medida = v => { const x = Math.round(v * 100) / 100; return (x < 0 ? MIN : '') + String(Math.abs(x)); };
// «=» sólo si lo escrito vale exactamente eso; si se redondeó, «≈».
const exacta = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const igual = ok => ok ? '=' : '≈';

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
// Una fracción apilada: la raya en (x, y).
function fraccion(parent, x, y, num, den, cls) {
  const g = make('g', { class: cls }, parent);
  const w = Math.max(num.length, den.length) * 12 * 0.32 + 1.5;
  texto(g, { x, y: y - 2.8, 'text-anchor': 'middle' }, num);
  make('rect', { x: x - w, y: y - 0.45, width: 2 * w, height: 0.9 }, g);
  texto(g, { x, y: y + 12, 'text-anchor': 'middle' }, den);
  return g;
}

/* ---------- Los dos acomodos (unidades del viewBox) ---------- */
// R: el radio, que es también la escala vertical de la gráfica (la altura del punto y la de la curva son la
// misma). KX: px por radián en el eje horizontal; en el ancho, KX = R (a escala).
const ACOMODOS = {
  ancha: { W: 700, H: 270, O: { x: 100, y: 140 }, R: 72, G0x: 222, KX: 72, arco: 16, punto: 4.6, recto: 7,
    rotulos: ['CÍRCULO DE RADIO 1', 'GRÁFICA, EN RADIANES'], rotuloY: 18, lecturaY: 46, fracY: 232, gradosY: 262 },
  estrecha: { W: 400, H: 236, O: { x: 62, y: 128 }, R: 50, G0x: 148, KX: 34, arco: 12, punto: 4, recto: 6,
    rotulos: ['RADIO 1', 'GRÁFICA'], rotuloY: 16, lecturaY: 40, fracY: 198, gradosY: 226 }
};
const UMBRAL = 560;   // px de ancho del dibujo: por debajo, el acomodo angosto
const MARCAS = [[1, 2, '90°'], [1, 1, '180°'], [3, 2, '270°'], [2, 1, '360°']];   // n/d de π

// Comprobaciones al cargar: todo cabe y la gráfica no choca con el círculo.
for (const [nombre, A] of Object.entries(ACOMODOS)) {
  const fin = A.G0x + 2 * Math.PI * A.KX;
  if (A.O.x - A.R < 12 || A.O.x + A.R + 24 > A.G0x) throw new Error('funciones trigonométricas: el círculo choca (' + nombre + ')');
  if (fin + 14 > A.W) throw new Error('funciones trigonométricas: la gráfica no cabe (' + nombre + ')');
  if (A.O.y - A.R - 14 < A.lecturaY || A.O.y + A.R + 8 > A.fracY - 12 || A.gradosY + 4 > A.H) throw new Error('funciones trigonométricas: no cabe de alto (' + nombre + ')');
}
if (ACOMODOS.ancha.KX !== ACOMODOS.ancha.R) throw new Error('funciones trigonométricas: el acomodo ancho va a escala');

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = {};
  let t = 0.3;
  L.circulo = t; t += 0.7;                     // el círculo y sus ejes
  L.grafica = t; t += 0.8;                     // la gráfica vacía, con sus marcas
  L.punto = t; t += 1.2;                       // el punto en 0°, su triángulo y lo que se lee
  L.vueltas = [0, 1].map(v => {
    const tramos = [];
    for (let q = 0; q < 4; q++) {
      const s = { de: 90 * q, a: 90 * (q + 1), inicio: t, dura: 3.0 };
      t += s.dura;
      s.fin = t;
      t += q < 3 ? 2.2 : v === 0 ? 2.4 : 1.4;   // la pausa en cada parada
      tramos.push(s);
    }
    if (v === 0) { L.cambio = t; t += 1.0 + 1.2; }   // el seno se queda tenue; empieza la vuelta del coseno
    return tramos;
  });
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();

// La vuelta (0: seno, 1: coseno) y el ángulo (en grados) en el instante t. La vuelta cambia a la mitad del cambio.
function estadoEn(t) {
  const vuelta = t < L.cambio + 0.5 ? 0 : 1;
  let g = 0;
  for (const s of L.vueltas[vuelta]) if (t >= s.inicio) g = s.de + (s.a - s.de) * suave((t - s.inicio) / s.dura);
  return { vuelta, g };
}

function giro(svg) {
  const root = svg.closest('[data-giro]');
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
    const { O, R, G0x, KX } = A;
    const X = x => G0x + KX * x, Y = v => O.y - R * v;
    const fin = X(2 * Math.PI);
    el = { X, Y };

    texto(capa, { x: O.x - R - (nombre === 'ancha' ? 12 : 4), y: A.rotuloY, class: 'ftr-rotulo' }, A.rotulos[0]);
    texto(capa, { x: G0x, y: A.rotuloY, class: 'ftr-rotulo' }, A.rotulos[1]);

    // El círculo: ejes, contorno y los números de los cuadrantes, por fuera.
    el.circulo = make('g', { opacity: 0 }, capa);
    make('path', { class: 'ftr-eje', d: `M${O.x - R - 12} ${O.y}H${O.x + R + 12}M${O.x} ${O.y - R - 12}V${O.y + R + 12}` }, el.circulo);
    make('circle', { class: 'ftr-circulo', cx: O.x, cy: O.y, r: R }, el.circulo);

    // La gráfica: la rejilla en ±1 y en cada cuarto de vuelta, los ejes y las marcas.
    el.grafica = make('g', { opacity: 0 }, capa);
    let rej = `M${G0x} ${Y(1)}H${fin}M${G0x} ${Y(-1)}H${fin}`;
    MARCAS.forEach(([n, d]) => { rej += `M${r2(X(n * Math.PI / d))} ${Y(1)}V${Y(-1)}`; });
    make('path', { class: 'ftr-rejilla', d: rej }, el.grafica);
    make('path', { class: 'ftr-eje', d: `M${G0x - 4} ${O.y}H${fin + 12}M${G0x} ${Y(1) - 10}V${Y(-1) + 10}` }, el.grafica);
    MARCAS.forEach(([n, d, grados]) => {
      const x = X(n * Math.PI / d), arriba = (n === 1 ? '' : n) + 'π';
      if (d === 1) texto(el.grafica, { x, y: A.fracY + 5, class: 'ftr-marca', 'text-anchor': 'middle' }, arriba);
      else fraccion(el.grafica, x, A.fracY, arriba, String(d), 'ftr-marca');
      texto(el.grafica, { x, y: A.gradosY, class: 'ftr-grados', 'text-anchor': 'middle' }, grados);
    });

    // Las curvas: la del seno (marcada y, después, tenue) y la del coseno.
    el.senTenue = make('path', { class: 'ftr-curva ftr-curva--tenue', opacity: 0 }, capa);
    el.senActiva = make('path', { class: 'ftr-curva' }, capa);
    el.cos = make('path', { class: 'ftr-curva' }, capa);

    // El triángulo del punto, el arco del ángulo, la guía y la barra de la gráfica.
    el.arco = make('path', { class: 'ftr-arco' }, capa);
    el.catAcostado = make('path', { class: 'ftr-cateto' }, capa);
    el.catParado = make('path', { class: 'ftr-cateto' }, capa);
    el.recto = make('path', { class: 'ftr-recto' }, capa);
    el.radio = make('path', { class: 'ftr-radio' }, capa);
    el.guia = make('path', { class: 'ftr-guia' }, capa);
    el.barra = make('path', { class: 'ftr-barra' }, capa);
    el.centro = make('circle', { class: 'ftr-centro', cx: O.x, cy: O.y, r: 2.2, opacity: 0 }, capa);
    el.punto = make('circle', { class: 'ftr-punto', r: A.punto }, capa);
    el.marca = make('circle', { class: 'ftr-punto', r: A.punto - 0.6 }, capa);

    // Encima de la guía, con un borde del color del fondo: los números de los cuadrantes y el 1 y el −1 de la gráfica.
    el.encimaC = make('g', { opacity: 0 }, capa);
    [['I', 45], ['II', 135], ['III', 225], ['IV', 315]].forEach(([n, a]) => {
      const d = R * 1.22;
      texto(el.encimaC, { x: O.x + d * Math.cos(a * GRADO), y: O.y - d * Math.sin(a * GRADO) + 4, class: 'ftr-cuadrante ftr-fondo', 'text-anchor': 'middle' }, n);
    });
    el.encimaG = make('g', { opacity: 0 }, capa);
    texto(el.encimaG, { x: G0x - 6, y: Y(1) + 4, class: 'ftr-marca ftr-fondo', 'text-anchor': 'end' }, '1');
    texto(el.encimaG, { x: G0x - 6, y: Y(-1) + 4, class: 'ftr-marca ftr-fondo', 'text-anchor': 'end' }, MIN + '1');

    // Lo que se lee: el ángulo, sobre el círculo; el valor y el nombre de la curva, sobre la gráfica.
    el.angulo = texto(capa, { x: O.x, y: A.lecturaY, class: 'ftr-lectura ftr-lectura--angulo', 'text-anchor': 'middle' }, '');
    el.valor = texto(capa, { x: G0x, y: A.lecturaY, class: 'ftr-lectura' }, '');
    el.nombre = texto(capa, { x: fin, y: A.lecturaY, class: 'ftr-nombre', 'text-anchor': 'end' }, '');
  }

  // Una curva y = f(x) de 0 a x1 (radianes), con un punto cada 2° y el último justo en x1.
  function trazo(f, x1) {
    if (x1 <= 0) return 'M0 0';
    const { X, Y } = el;
    let d = `M${r2(X(0))} ${r2(Y(f(0)))}`;
    const paso = 2 * GRADO;
    for (let x = paso; x < x1; x += paso) d += `L${r2(X(x))} ${r2(Y(f(x)))}`;
    return d + `L${r2(X(x1))} ${r2(Y(f(x1)))}`;
  }

  /* ---------- Dibujar el instante t ---------- */
  const aparece = (tiempo, desde, dura) => suave((tiempo - desde) / dura);

  function dibuja(tiempo) {
    const { O, R } = A, { X, Y } = el;
    const { vuelta, g } = estadoEn(tiempo);
    const th = g * GRADO, c = Math.cos(th), s = Math.sin(th);
    const enParada = Math.abs(g / 90 - Math.round(g / 90)) < 1e-9;
    // Sobre los ejes, el seno y el coseno valen 0, 1 o −1 exactos (Math.sin(π) no da 0 justo).
    const cx = enParada ? Math.round(c) : c, sy = enParada ? Math.round(s) : s;
    const P = { x: O.x + R * cx, y: O.y - R * sy }, F = { x: P.x, y: O.y };

    const opC = aparece(tiempo, L.circulo, 0.7), opG = aparece(tiempo, L.grafica, 0.8);
    set(el.circulo, { opacity: opC });
    set(el.encimaC, { opacity: opC });
    set(el.grafica, { opacity: opG });
    set(el.encimaG, { opacity: opG });
    const op = aparece(tiempo, L.punto, 0.8);
    // El cambio de vuelta: lo que depende de la vuelta se apaga y vuelve a prender.
    const dc = tiempo - L.cambio;
    const k = dc < 0 || dc > 1 ? 1 : dc < 0.5 ? 1 - suave(dc / 0.5) : suave((dc - 0.5) / 0.5);
    const opV = op * k;

    // El triángulo: el radio (hipotenusa 1) y los dos catetos; el de la vuelta, en el color del nivel.
    set(el.radio, { d: `M${O.x} ${O.y}L${r2(P.x)} ${r2(P.y)}`, opacity: op });
    set(el.catAcostado, { d: `M${O.x} ${O.y}H${r2(F.x)}`, opacity: op, class: vuelta === 1 ? 'ftr-cateto ftr-cateto--activo' : 'ftr-cateto' });
    set(el.catParado, { d: `M${r2(F.x)} ${O.y}V${r2(P.y)}`, opacity: op, class: vuelta === 0 ? 'ftr-cateto ftr-cateto--activo' : 'ftr-cateto' });
    const q = A.recto, hayRecto = Math.abs(R * cx) > q + 4 && Math.abs(R * sy) > q + 4;
    const sx = Math.sign(cx), sv = Math.sign(sy);
    set(el.recto, { d: hayRecto ? `M${r2(F.x - sx * q)} ${O.y}V${r2(O.y - sv * q)}H${r2(F.x)}` : 'M0 0', opacity: hayRecto ? op : 0 });

    // El arco del ángulo, de 0° a θ; con una vuelta completa, el círculo entero.
    const ra = A.arco;
    let dArco = 'M0 0';
    if (g >= 360 - 1e-9) dArco = `M${O.x + ra} ${O.y}A${ra} ${ra} 0 1 0 ${O.x - ra} ${O.y}A${ra} ${ra} 0 1 0 ${O.x + ra} ${O.y}`;
    else if (g > 0.5) dArco = `M${O.x + ra} ${O.y}A${ra} ${ra} 0 ${g > 180 ? 1 : 0} 0 ${r2(O.x + ra * cx)} ${r2(O.y - ra * sy)}`;
    set(el.arco, { d: dArco, opacity: op });

    set(el.centro, { opacity: op });
    set(el.punto, { cx: P.x, cy: P.y, opacity: op });

    // La gráfica: en la primera vuelta, el seno; en la segunda, el coseno, con el seno tenue detrás.
    const v = vuelta === 0 ? sy : cx;
    const G = { x: X(th), y: Y(v) };
    const opSen = dc < 0 ? 1 : 1 - suave(dc / 0.8);
    set(el.senActiva, { d: vuelta === 0 ? trazo(Math.sin, th) : trazo(Math.sin, 2 * Math.PI), opacity: op * opSen });
    set(el.senTenue, { d: trazo(Math.sin, 2 * Math.PI), opacity: dc < 0 ? 0 : suave(dc / 0.8) });
    set(el.cos, { d: vuelta === 1 ? trazo(Math.cos, th) : 'M0 0', opacity: vuelta === 1 ? opV : 0 });
    set(el.marca, { cx: G.x, cy: G.y, opacity: opV });
    // La barra de la gráfica: el cateto de la vuelta, del eje a la curva. Sin largo, no se dibuja.
    set(el.barra, { d: `M${r2(G.x)} ${O.y}V${r2(G.y)}`, opacity: Math.abs(v) * R > 1 ? opV : 0 });
    // La guía: lleva la altura del punto a la gráfica (sólo en la vuelta del seno, donde las alturas son iguales).
    set(el.guia, { d: `M${r2(P.x)} ${r2(P.y)}H${r2(G.x)}`, opacity: vuelta === 0 ? opV * 0.9 : 0 });

    // Lo que se lee.
    const f = vuelta === 0 ? 'sen' : 'cos';
    el.angulo.textContent = 'θ ' + igual(enParada) + ' ' + (enParada ? g : Math.round(g)) + '°';
    el.valor.textContent = f + ' θ ' + igual(enParada || exacta(v)) + ' ' + (Math.abs(v) < 0.005 ? '0' : medida(v));
    el.nombre.textContent = 'y = ' + f + ' x';
    set(el.angulo, { opacity: opV });
    set(el.valor, { opacity: opV });
    set(el.nombre, { opacity: opV });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, A, vuelta, g, P, F, G, v, enParada, hayRecto, op, opV,
      escritos: { angulo: el.angulo.textContent, valor: el.valor.textContent, nombre: el.nombre.textContent },
      arco: dArco, barra: el.barra.getAttribute('d'), guia: el.guia.getAttribute('d'),
      activo: vuelta === 0 ? 'parado' : 'acostado',
      curva: (vuelta === 0 ? el.senActiva : el.cos).getAttribute('d')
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
  svg.__ftr = {
    L, ACOMODOS, estadoEn,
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
const factories = { giro };
const scenes = [...document.querySelectorAll('[data-escena-ftr]')]
  .filter(svg => factories[svg.dataset.escenaFtr])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaFtr](svg) }));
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
