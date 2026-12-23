/* Escenas de «La Segunda Guerra Mundial» (Historia universal). Son de la familia de escenas-primera-guerra-mundial.js:

   ---------------- La pregunta de entrada (.sg-gancho) ----------------
   Al leer, tocar una opción marca la correcta y abre la respuesta (Hitler y Stalin). En la tele las opciones no se tocan: la
   respuesta es un data-revela de leccion.js y la trae la flecha.

   ---------------- Las imágenes ----------------
   Al entrar a la tele se piden todas, para que ninguna pantalla llegue con su retrato a medio cargar.

   ---------------- Los dos bandos ([data-escena-sg="bandos"]) ----------------
   Una línea del tiempo a escala, del 23 de agosto de 1939 al principio de 1946, con una línea por país: empieza cuando el país
   entra a la guerra y se acaba cuando sale. Arriba, los Aliados (terracota); abajo, el Eje (tinta). Un paso por año:
     1. 1939: el pacto (23 ago) pone a la URSS, punteada, del lado de Alemania; entran Alemania (1 sep), el Reino Unido y Francia (3 sep).
     2. 1940: gobierna Churchill (mayo); cae Francia y entra Italia (junio). La línea de Francia sigue punteada: está ocupada.
     3. 1941: Alemania invade a la URSS (22 jun), que cruza a los Aliados; entran Japón y Estados Unidos (7 dic).
     4. 1942: entra México (mayo).
     5. 1943: Italia se rinde (septiembre) y su línea se acaba.
     6. 1944: liberan París (agosto) y la línea de Francia vuelve a ser entera.
     7. 1945: gobierna Truman (abril); se rinden Alemania (8 may) y Japón (2 sep). Las líneas de los Aliados siguen, más claras.
   De los hechos que sólo traen el mes, la línea usa la mitad del mes.
   Cada bandera es la de esos años: la de Alemania es la de 1935 a 1945.
   Cada cara dice desde cuándo gobierna y va junto a su grupo: las de los Aliados, arriba; las del Eje, abajo.
   El avance se mide en pasos, P de 0 a 7:
   - Al leer, la escena está completa; la primera vez que se ve, se dibuja paso por paso, con una pausa entre ellos, y se
     queda completa. El botón «Repetir» la dibuja otra vez.
   - En la tele vuelve a empezar al llegar a su pantalla: se dibuja el primer paso, y cada → revela otro año de abajo
     (data-revela) y la escena avanza hasta él.
   Mismo contrato que las demás escenas: { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve, y con
   movimiento reducido brinca a su cuadro. Para las pruebas, svg.__sg.congela(p) la detiene en cualquier avance.
   Al leer, una unidad del dibujo es un px (se rearma si cambia el ancho); en la tele mide 1330 de ancho. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const tramo = (v, a, b) => clamp((v - a) / (b - a));
const r1 = v => Math.round(v * 10) / 10;
const enTele = () => document.documentElement.hasAttribute('data-proyeccion');

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v !== undefined && v !== null) node.setAttribute(k, typeof v === 'number' ? r1(v) : v);
  }
  if (parent) parent.appendChild(node);
  return node;
}
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}

/* ================= La pregunta de entrada ================= */
document.querySelectorAll('.sg-gancho').forEach(gancho => {
  const opciones = [...gancho.querySelectorAll('.sg-opcion')];
  gancho.setAttribute('data-lista', '');
  opciones.forEach(opcion => opcion.addEventListener('click', () => {
    if (enTele() || gancho.hasAttribute('data-respondida')) return;
    opcion.classList.add('es-elegida');
    gancho.setAttribute('data-respondida', '');
    opciones.forEach(o => { o.disabled = true; });
  }));
});

/* ================= Las imágenes, antes de proyectar =================
   Al leer se cargan conforme se acercan (loading="lazy"). En la tele, su pantalla está oculta hasta que le toca: se piden
   todas al entrar. */
const pideImagenes = () => { if (enTele()) document.querySelectorAll('main img[loading="lazy"]').forEach(img => { img.loading = 'eager'; }); };
new MutationObserver(pideImagenes).observe(document.documentElement, { attributes: true, attributeFilter: ['data-proyeccion'] });
pideImagenes();

/* ================= Los dos bandos ================= */
// Un día, en años con decimales.
const dia = (a, m, d) => a + (Date.UTC(a, m - 1, d) - Date.UTC(a, 0, 1)) / (Date.UTC(a + 1, 0, 1) - Date.UTC(a, 0, 1));
const DESDE = dia(1939, 8, 23), HASTA = 1946.1;
const CHURCHILL = dia(1940, 5, 15), CAE_FRANCIA = dia(1940, 6, 15), ITALIA = dia(1940, 6, 15), URSS = dia(1941, 6, 22), PEARL = dia(1941, 12, 7),
  MEXICO = dia(1942, 5, 15), SALE_ITALIA = dia(1943, 9, 15), PARIS = dia(1944, 8, 15), TRUMAN = dia(1945, 4, 15),
  SALE_ALEMANIA = dia(1945, 5, 8), FIN = dia(1945, 9, 2);
// fila: 0 a 4, los Aliados; 5 a 8, abajo. La 5 es el lugar de la URSS mientras dura su pacto con Alemania.
const PAISES = [
  { n: 'México', b: 'mexico-1934', fila: 0, i: MEXICO },
  { n: 'Estados Unidos', b: 'estados-unidos-1912', fila: 1, i: PEARL },
  { n: 'Reino Unido', b: 'reino-unido', fila: 2, i: dia(1939, 9, 3) },
  { n: 'Francia', b: 'francia', fila: 3, i: dia(1939, 9, 3), ocupada: [CAE_FRANCIA, PARIS] },
  { n: '', fila: 4, i: URSS },
  { n: 'Alemania', b: 'alemania-1935', fila: 6, i: dia(1939, 9, 1), f: SALE_ALEMANIA, fecha: '8 may 1945' },
  { n: 'Italia', b: 'italia-1914', fila: 7, i: ITALIA, f: SALE_ITALIA, fecha: 'sep 1943' },
  { n: 'Japón', b: 'japon', fila: 8, i: PEARL, f: FIN, fecha: '2 sep 1945' }
];
// Las caras, en el orden en que llegan, y cuándo aparece cada una.
const ALIADOS = [
  { img: 'retrato-churchill-1940.webp', n: 'Churchill', pais: 'Reino Unido', desde: 'desde 1940', i: CHURCHILL },
  { img: 'retrato-stalin-1943.webp', n: 'Stalin', pais: 'URSS', desde: 'desde 1924', i: URSS },
  { img: 'retrato-roosevelt-1941.webp', n: 'Roosevelt', pais: 'Estados Unidos', corto: 'EE. UU.', desde: 'desde 1933', i: PEARL },
  { img: 'retrato-truman-1945.webp', n: 'Truman', pais: 'Estados Unidos', corto: 'EE. UU.', desde: 'desde abr 1945', i: TRUMAN }
];
const EJE = [
  { img: 'retrato-hitler-1939.webp', n: 'Hitler', pais: 'Alemania', desde: 'desde 1933', i: DESDE },
  { img: 'retrato-mussolini-uniforme.webp', n: 'Mussolini', pais: 'Italia', desde: 'desde 1922', i: ITALIA },
  { img: 'retrato-hirohito-1941.webp', n: 'Hirohito', pais: 'Japón', desde: 'desde 1926', i: PEARL }
];
// Hasta qué fecha llega el dibujo al terminar cada paso.
const PARADAS = [DESDE, 1940.12, 1941, 1942.1, 1943, 1944, 1945, HASTA];
// Lo que dura cada paso, en segundos, y el descanso entre uno y otro.
const DURA = [1.4, 1.9, 2.1, 1.3, 1.3, 1.3, 2], PAUSA = .9, N = DURA.length;
const IMG = new URL('./img/', import.meta.url).href;

// Medidas de cada acomodo: f, la letra; fp, la de los apoyos; alto, el grueso de una línea; paso, de una fila a otra; filas,
// el centro de la primera; hueco, lo que separa a los dos grupos; x0 y der, dónde empiezan las líneas y lo que se reserva a
// la derecha; w, el ancho de una cara; celda, de una cara a otra; eje, la orilla de arriba de las caras del Eje; total, el alto.
const ACOMODOS = {
  ancha: { f: 14, fp: 12, alto: 11, paso: 19, filas: 113, hueco: 18, x0: 122, der: 48, w: 62, eje: 325, total: 419 },
  estrecha: { f: 12, fp: 11, alto: 9, paso: 17, filas: 124, hueco: 16, x0: 104, der: 2, w: 46, eje: 348, total: 420 },
  tele: { f: 20, fp: 17, alto: 14, paso: 22, filas: 125, hueco: 19, x0: 162, der: 54, w: 75, eje: 376, total: 490 }
};

function escenaBandos(svg) {
  const pantalla = svg.closest('[data-diapositiva]');
  const figura = svg.closest('figure');
  const pasos = [...figura.querySelectorAll('[data-revela]')];
  const titulo = svg.querySelector('title');
  let partes = null, medida = '';
  let P = N;                    // cuánto va dibujado, en pasos
  let guion = null;             // al leer: { t } mientras se dibuja sola
  let asoma = false;            // ya se ve casi entera
  let vista = false;            // ya se dibujó la primera vez
  let fija = false;

  const reveladas = () => 1 + pasos.filter(e => e.classList.contains('es-revelado')).length;

  function arma() {
    const tele = enTele() && pantalla.classList.contains('es-proyectada');
    const caja = svg.getBoundingClientRect();
    if (!caja.width) return;
    const W = tele ? 1330 : Math.round(caja.width);
    const estrecha = !tele && W < 560;
    const A = tele ? ACOMODOS.tele : estrecha ? ACOMODOS.estrecha : ACOMODOS.ancha;
    medida = (tele ? 'tele' : 'lectura') + W;
    const fin = W - A.der, x = t => A.x0 + (t - DESDE) / (HASTA - DESDE) * (fin - A.x0), h = A.alto;
    const y = fila => A.filas + fila * A.paso + (fila > 4 ? A.hueco : 0);
    const f = A.f, fp = A.fp;
    svg.setAttribute('viewBox', `0 0 ${W} ${A.total}`);
    svg.setAttribute('font-size', f);
    svg.replaceChildren(titulo);

    // Todo lo que va con el tiempo se descubre de izquierda a derecha con un solo recorte.
    const recorte = make('rect', { x: A.x0 - 2, y: 0, width: 0, height: A.total }, make('clipPath', { id: 'sgAvance' }, make('defs', {}, svg)));
    const tiempo = make('g', { 'clip-path': 'url(#sgAvance)' }, svg);
    const yB = y(8) + h / 2;

    // Los años, en su 1 de enero. 1939 empieza en agosto: su rótulo va al principio, sin tocar el de 1940.
    const yR = yB + f * .6, fa = Math.max(12, fp), yA = yR + f * .5 + fp * 1.15;
    for (let a = 1940; a <= 1946; a++) {
      const xa = x(a);
      make('path', { class: 'sg-marca', d: `M${r1(xa + .5)} ${r1(yR)}v${r1(f * .5)}` }, svg);
      if (!estrecha || a < 1946) texto(svg, { class: 'sg-texto--meta', 'font-size': fa, x: xa, y: yA, 'text-anchor': 'middle' }, a);
    }
    const junto = x(1940) - A.x0 < fa * 2.9;
    texto(svg, { class: 'sg-texto--meta', 'font-size': fa, x: junto ? x(1940) - fa * 1.75 : A.x0, y: yA, 'text-anchor': junto ? 'end' : 'middle' }, '1939');

    // La URSS: del pacto con Alemania a los Aliados.
    const xc = x(URSS), g = h * .28, xs = xc - (xc - A.x0) * .5, raya = `${r1(g * 2.2)} ${r1(g * 1.5)}`;
    make('path', { class: 'sg-raya--eje', 'stroke-width': g, 'stroke-dasharray': raya,
      d: `M${A.x0} ${y(5)}H${r1(xs)}C${r1((xs + xc) / 2)} ${y(5)} ${r1((xs + xc) / 2)} ${y(4)} ${r1(xc)} ${y(4)}` }, tiempo);

    // El nombre de un país con su bandera, que acaba donde empieza su línea.
    const bh = A.paso * .94, bw = bh * 408 / 294;
    const pais = (nombre, bandera, xf, yf) => {
      const grupo = make('g', {}, svg), ancho = bandera ? bw + f * .35 : 0;
      if (bandera) make('image', { href: IMG + 'banderas/' + bandera + '.webp', x: xf - f * .4 - bw, y: yf - bh / 2, width: bw, height: bh }, grupo);
      texto(grupo, { x: xf - f * .4 - ancho, y: yf + f * .35, 'text-anchor': 'end' }, nombre);
      return grupo;
    };
    // Una línea por país. Al terminar la guerra, las de los Aliados siguen más claras.
    const xa = x(FIN);
    const rotulos = [];
    PAISES.forEach(p => {
      const arriba = p.fila < 5, hasta = p.f ? x(p.f) : xa, clase = arriba ? 'sg-linea--aliados' : 'sg-linea--eje';
      const barra = (a, b, claro) => make('rect', { class: clase, opacity: claro, x: a, y: y(p.fila) - h / 2, width: b - a, height: h }, tiempo);
      if (p.ocupada) {
        // Francia, ocupada: punteada, con su rótulo a la mitad.
        const [a, b] = p.ocupada.map(x), m = (a + b) / 2, medio = fp * 2.5;
        barra(x(p.i), a);
        barra(b, hasta);
        for (const [u, v] of [[a + g, m - medio], [m + medio, b - g]]) make('path', { class: 'sg-raya--aliados', 'stroke-width': g, 'stroke-dasharray': raya, d: `M${r1(u)} ${y(p.fila)}H${r1(v)}` }, tiempo);
        texto(tiempo, { 'font-size': fp, x: m, y: y(p.fila) + fp * .33, 'text-anchor': 'middle' }, 'ocupada');
      } else barra(x(p.i), hasta);
      if (arriba) barra(xa, fin, '.3');
      if (p.n) rotulos.push({ i: p.i, n: pais(p.n, p.b, x(p.i), y(p.fila)) });
      // Cuándo sale cada país del Eje. En el acomodo estrecho, las de 1945 van abajo de los años.
      if (p.f && !(estrecha && p.f > 1945)) rotulos.push({ i: p.f, n: texto(svg, { 'font-size': fp, x: (p.f > 1945 ? xa : hasta) + f * .5, y: y(p.fila) + fp * .35 }, p.fecha) });
    });
    rotulos.push({ i: DESDE, n: pais('URSS', 'urss-1923', A.x0, y(5)) });
    // «pacto de 1939» va sobre su línea; si ahí toca la curva, en la columna de los países.
    const largo = xs - A.x0 > fp * 6;
    rotulos.push({ i: DESDE, n: texto(svg, { class: 'sg-texto--meta', 'font-size': fp, x: largo ? A.x0 + 2 : A.x0 - f * .75 - bw, y: y(5) - f * (largo ? .5 : .78), 'text-anchor': largo ? 'start' : 'end' }, 'pacto de 1939') });

    // Los nombres de los dos grupos, junto a sus líneas. «Aliados» sube una fila si no cabe junto a «Estados Unidos».
    const cabe = x(PEARL) - f * 8 - bw > A.x0 + f * 5.5;
    const grupos = [texto(svg, { class: 'sg-texto--aliados', x: estrecha ? A.x0 - f * .4 : A.x0, y: y(cabe ? 1 : 0) + f * .35, 'text-anchor': estrecha ? 'end' : 'start' }, 'Aliados'),
      texto(svg, { class: 'sg-texto--fuerte', x: xc + f * .9, y: y(5) + f * .35 }, 'El Eje')];

    // El final: el corte.
    const corte = make('g', {}, svg);
    make('path', { class: 'sg-corte', 'stroke-width': Math.max(1.5, h * .16), d: `M${r1(xa)} ${r1(y(0) - h * .9)}V${r1(yB + h * .4)}` }, corte);
    if (estrecha) {
      texto(corte, { 'font-size': fp, x: W, y: yA + fp * 1.7, 'text-anchor': 'end' }, 'Se rinden Alemania, el 8 may 1945,');
      texto(corte, { 'font-size': fp, x: W, y: yA + fp * 3, 'text-anchor': 'end' }, 'y Japón, el 2 sep 1945');
    }

    // Las caras, cada una con su nombre, su país y desde cuándo gobierna: al lado; si no cabe, abajo.
    const cara = (c, cx, cy, w, lado) => {
      const grupo = make('g', {}, svg), alto = w * 1.5;
      make('image', { href: IMG + c.img, x: cx, y: cy, width: w, height: alto }, grupo);
      const tx = lado ? cx + w + f * .5 : cx + w / 2, ty = lado ? cy + alto / 2 - fp * .75 : cy + alto + f * 1.05, ancla = lado ? 'start' : 'middle';
      texto(grupo, { class: 'sg-texto--fuerte', x: tx, y: ty, 'text-anchor': ancla }, c.n);
      texto(grupo, { 'font-size': fp, x: tx, y: ty + fp * 1.3, 'text-anchor': ancla }, W < 640 ? c.corto || c.pais : c.pais);
      texto(grupo, { 'font-size': fp, x: tx, y: ty + fp * 2.6, 'text-anchor': ancla }, c.desde);
      rotulos.push({ i: c.i, n: grupo, cara: true });
    };
    if (estrecha) {
      const celda = W / 4;
      ALIADOS.forEach((c, k) => cara(c, celda * k + (celda - A.w) / 2, 0, A.w, false));
      EJE.forEach((c, k) => cara(c, W / 3 * k, A.eje, Math.min(A.w, W / 3 - fp * 6), true));
    } else {
      const desde = tele ? A.x0 : 0, celda = (W - desde) / 4, w = Math.min(A.w, celda - fp * 8);
      ALIADOS.forEach((c, k) => cara(c, desde + celda * k, (A.w - w) * 1.5, w, true));
      EJE.forEach((c, k) => cara(c, desde + celda * k, A.eje, w, true));
    }
    partes = { x, x0: A.x0, recorte, rotulos, grupos, corte };
    pinta();
  }

  // El cuadro en el avance P.
  function pinta() {
    if (!partes) return;
    const { x, x0, recorte, rotulos, grupos, corte } = partes;
    let ahora = DESDE;
    for (let k = 0; k < N; k++) { const s = clamp(P - k); if (s > 0) ahora = PARADAS[k] + (PARADAS[k + 1] - PARADAS[k]) * suave(s); }
    const ver = (n, v) => n.setAttribute('opacity', v.toFixed(2));
    recorte.setAttribute('width', r1(x(ahora) - x0 + 2));
    const inicio = suave(tramo(clamp(P), 0, .25));
    rotulos.forEach(r => ver(r.n, r.i < 1939.8 ? inicio : suave(tramo(ahora, r.i - (r.cara ? 0 : .04), r.i + (r.cara ? .15 : .1)))));
    ver(grupos[0], inicio);
    ver(grupos[1], inicio);
    ver(corte, suave(tramo(ahora, FIN - .02, FIN + .1)));
  }

  // Al leer: dibuja un paso y descansa antes del que sigue.
  function enGuion(t) {
    let k = 0;
    while (k < N && t >= DURA[k] + (k < N - 1 ? PAUSA : 0)) { t -= DURA[k] + (k < N - 1 ? PAUSA : 0); k++; }
    return k >= N ? N : k + clamp(t / DURA[k]);
  }
  function repite() {
    fija = false;
    if (reducedMotion.matches) { P = N; guion = null; } else { guion = { t: 0 }; P = 0; }
    pinta();
  }

  // En la tele: al llegar, desde cero; al volver desde la pantalla que sigue, tal como se quedó.
  pantalla.addEventListener('tercial:diapositiva', evento => {
    fija = false;
    guion = null;
    const atras = evento.detail && evento.detail.direccion < 0;
    P = atras || reducedMotion.matches ? reveladas() : 0;
    arma();
  });
  pantalla.addEventListener('tercial:sale', () => { guion = null; P = N; vista = true; setTimeout(arma, 60); });
  if (window.ResizeObserver) {
    // Rearmar cambia el alto de la figura: va en el cuadro que sigue, para no disparar otra vez al observador en éste.
    let pendiente = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() => {
        const tele = enTele() && pantalla.classList.contains('es-proyectada');
        const ancho = svg.getBoundingClientRect().width;
        if (ancho && medida !== (tele ? 'tele1330' : 'lectura' + Math.round(ancho))) arma();
      });
    }).observe(figura);
  }
  const boton = pantalla.querySelector('[data-repetir-sg]');
  if (boton) boton.addEventListener('click', repite);

  const api = {
    update(dt) {
      if (fija) return;
      if (enTele()) {
        const hasta = reveladas();
        if (P === hasta) return;
        const k = Math.min(N - 1, Math.floor(P));
        // Si la flecha va más rápido que el dibujo, la escena se apura para alcanzarla.
        P = P > hasta ? hasta : Math.min(hasta, P + dt / DURA[k] * (hasta - P > 1 ? 3 : 1));
        pinta();
      } else {
        if (!vista && asoma && dt > 0) { vista = true; guion = { t: 0 }; }
        if (!guion) return;
        guion.t += dt;
        P = enGuion(guion.t);
        if (P >= N) guion = null;
        pinta();
      }
    },
    asoma() { asoma = true; },
    still() { guion = null; P = enTele() ? reveladas() : N; pinta(); }
  };
  // Con movimiento reducido el reloj no corre: en la tele, cada → cambia el cuadro.
  const mira = new MutationObserver(() => { if (reducedMotion.matches) api.still(); });
  pasos.forEach(paso => mira.observe(paso, { attributes: true, attributeFilter: ['class'] }));
  svg.__sg = { congela(p) { fija = true; guion = null; P = clamp(p, 0, N); pinta(); return P; }, suelta() { fija = false; }, avance: () => P, arma };
  arma();
  return api;
}

/* ---------------- Reloj compartido ---------------- */
const scenes = [...document.querySelectorAll('[data-escena-sg="bandos"]')]
  .map(svg => ({ svg, visible: false, ...escenaBandos(svg) }));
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
  // El reloj corre con una décima a la vista; la primera vez espera a que se vea casi entera.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.find(candidate => candidate.svg === entry.target);
      if (!scene) continue;
      scene.visible = entry.isIntersecting;
      if (entry.intersectionRatio >= .8) scene.asoma();
    }
    if (!scenes.some(scene => scene.visible)) stop();
    schedule();
  }, { threshold: [.1, .8] });
  scenes.forEach(scene => observer.observe(scene.svg));
} else {
  scenes.forEach(scene => { scene.visible = true; scene.asoma(); });
}
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreference);
else reducedMotion.addListener(applyPreference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else schedule(); });
window.addEventListener('pagehide', stop);
window.addEventListener('pageshow', schedule);
applyPreference();
