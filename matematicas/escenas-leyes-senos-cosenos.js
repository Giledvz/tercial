/* Escena de «Leyes de senos y cosenos»: un triángulo con dos lados fijos y el ángulo entre ellos, que se
   abre de 30° a 150°. Mismo contrato que las de Matemáticas: la escena es { update(dt), still() }; el reloj
   compartido sólo la avanza cuando se ve y, con movimiento reducido, dibuja su cuadro final. Usa su propio
   atributo (data-escena-lsc).

   ---------------- El triángulo y la ley de cosenos ----------------
   El vértice C está abajo; el lado b = CA va acostado hacia la derecha y mide 8; el lado a = CB mide 5 y gira
   alrededor de C, así que B recorre un arco de radio 5 (punteado). c = AB es el lado de enfrente de C.
   1. Aparece el triángulo con C = 30°, cada lado con su nombre y su medida. A la derecha, en vivo:
      a² + b² = 89, el término −2ab cos C, la raya de la suma, c² y c.
   2. C se abre y se detiene en 60° (c = 7: el término resta 40), en 90° (cos 90° = 0: el término vale 0,
      c² = a² + b² y el arco se vuelve el cuadrito del ángulo recto: es Pitágoras), en 120° (el término suma
      40: c² = 129) y en 150°. Ése es el cuadro final, el que se ve con movimiento reducido.
   Cada cambio lleva su pausa y nada se queda quieto a medio camino. Lo escrito vale lo que mide lo dibujado:
   c sale de los mismos vértices que se dibujan, y el ángulo escrito es el del lado que gira. «=» sólo si el
   número es exacto; si se redondeó, «≈». Las escenas no miden su texto: todo va anclado a una orilla o al
   centro, con aire; el número del ángulo se acomoda dentro del triángulo con un ancho estimado.
   El vértice B lleva un asa: al tocarla, la animación se detiene y el triángulo se abre con el dedo (o con las
   flechas del teclado), de 30° a 150°. Se detiene un poco en los ángulos notables y en 90°. «Repetir la
   animación» la devuelve al principio.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__lsc la congela en cualquier
   instante y devuelve dónde quedó cada cosa. Todo se comprueba al cargar. */

import { asa, avisa, refleja } from './figuras.js?v=20261222-tele';

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const GRADO = Math.PI / 180;
const MIN = '−';
// Una medida con dos decimales a lo más, con el signo menos de verdad: 7, 9.43, −40.
const medida = v => { const x = Math.round(v * 100) / 100; return (x < 0 ? MIN : '') + String(Math.abs(x)); };
// «=» sólo si lo escrito vale exactamente eso; si se redondeó, «≈».
const exacta = v => Math.abs(v - Math.round(v * 100) / 100) < 1e-9;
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

/* ---------- El triángulo (unidades del viewBox, 480 × 236) ---------- */
const U = 21;                                  // px por unidad de longitud
const LA = 5, LB = 8;                          // a = CB (gira) y b = CA (acostado)
const C = { x: 120, y: 196 };                  // el vértice del ángulo que se abre
const A = { x: C.x + LB * U, y: C.y };
const DE = 30, PARADAS = [60, 90, 120, 150];
const SUMA = LA * LA + LB * LB;                // a² + b² = 89

/* ---------- La columna de la ley de cosenos, a la derecha ---------- */
const PX = 336;                                // orilla izquierda de la columna
const IZQ = 412, IGUAL_X = 420, VAL_X = 428;   // las filas se alinean en el «=»
const FILA_Y = [88, 114, 148, 174];
const RAYA_Y = 128;
const NOTA_Y = [208, 225];
// Ancho estimado de un texto de 12–14 px en la letra del texto (Plex Sans): para acomodar el ángulo.
const anchoDe = (s, px) => s.length * px * 0.58;

// Comprobaciones al cargar: todo cabe y nada toca la columna.
(function () {
  const izq = C.x - LA * U * Math.cos(30 * GRADO) - 18;
  const der = A.x + 16;
  if (izq < 4) throw new Error('leyes: el triángulo no cabe a la izquierda');
  if (der > PX - 12) throw new Error('leyes: el triángulo choca con la columna');
  if (C.y - LA * U - 22 < 34) throw new Error('leyes: el triángulo no cabe arriba');
  const c60 = Math.sqrt(SUMA - 2 * LA * LB * Math.cos(60 * GRADO));
  if (Math.abs(c60 - 7) > 1e-12) throw new Error('leyes: con 60° el lado c debe medir 7');
})();

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = {};
  let t = 0.4;
  L.triangulo = t; t += 0.8;                   // aparece el triángulo con C = 30°
  L.lados = t; t += 0.8;                       // los nombres y las medidas de sus lados
  L.filas = [t, t + 0.5, t + 1.0, t + 1.5]; t += 2.0;   // a² + b², el término, c² y c, uno por uno
  L.nota0 = t; t += 2.6;                       // se lee
  L.arco = t; t += 0.8;                        // el arco que recorre B: a no cambia
  let de = DE;
  L.gira = PARADAS.map((a, i) => {
    const s = { de, a, inicio: t, dura: 2.6 };
    t = s.inicio + s.dura;
    s.fin = t;
    t += a === 90 ? 3.6 : i === PARADAS.length - 1 ? 3.4 : 3.0;   // la pausa en cada parada
    de = a;
    return s;
  });
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();

// El ángulo C (en grados) en el instante t.
function anguloEn(t) {
  let g = DE;
  for (const s of L.gira) if (t >= s.inicio) g = s.de + (s.a - s.de) * suave((t - s.inicio) / s.dura);
  return g;
}

// Las notas de abajo a la derecha: cambian con un fundido corto, centrado en su instante.
const NOTAS = [
  { t: 0, lineas: ['', ''] },
  { t: L.nota0, lineas: ['El término resta:', 'c² < a² + b²'] },
  { t: L.gira[1].fin, lineas: ['cos 90° = 0:', 'c² = a² + b²'] },
  { t: L.gira[2].inicio, lineas: ['El término suma:', 'c² > a² + b²'] }
];
function notaEn(t) {
  let i = 0;
  while (i + 1 < NOTAS.length && t >= NOTAS[i + 1].t - 0.3) i++;
  const u = (t - (NOTAS[i].t - 0.3)) / 0.6;
  if (i === 0 || u >= 1) return { lineas: NOTAS[i].lineas, op: 1 };
  return u < 0.5 ? { lineas: NOTAS[i - 1].lineas, op: 1 - 2 * u } : { lineas: NOTAS[i].lineas, op: 2 * u - 1 };
}

// El número del ángulo, dentro del triángulo y fuera de su arco: se busca en la bisectriz el punto más
// cercano a C donde su caja (ancho estimado) queda dentro del triángulo con aire y fuera del cuadrito de 90°. Devuelve la caja y el
// arco más grande que no la toca.
function lugarDelAngulo(B, g, rotulo) {
  const w = anchoDe(rotulo, 12.5) + 2, h = 10;
  const mitad = g / 2 * GRADO, ux = Math.cos(mitad), uy = -Math.sin(mitad);
  // Los tres lados, con la normal hacia adentro: distancia con signo de un punto.
  const lados = [[C, A], [A, B], [B, C]].map(([p, q]) => {
    const dx = q.x - p.x, dy = q.y - p.y, n = Math.hypot(dx, dy);
    let nx = -dy / n, ny = dx / n;
    const o = { x: (C.x + A.x + B.x) / 3, y: (C.y + A.y + B.y) / 3 };
    if ((o.x - p.x) * nx + (o.y - p.y) * ny < 0) { nx = -nx; ny = -ny; }
    return P => (P.x - p.x) * nx + (P.y - p.y) * ny;
  });
  let mejor = null;
  for (let r = 14; r <= 90; r += 0.5) {
    const cx = C.x + r * ux, cy = C.y + r * uy;
    const esquinas = [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx - w / 2, cy + h / 2], [cx + w / 2, cy + h / 2]].map(([x, y]) => ({ x, y }));
    const aire = Math.min(...esquinas.map(P => Math.min(...lados.map(f => f(P)))));
    const cerca = Math.min(...esquinas.map(P => Math.hypot(P.x - C.x, P.y - C.y)));
    const cand = { cx, cy, w, h, aire, cerca };
    if (aire >= 3 && cerca >= 17) { mejor = cand; break; }   // 17: fuera del cuadrito del ángulo recto
    if (!mejor || aire > mejor.aire) mejor = cand;
  }
  mejor.ra = clamp(Math.min(22, mejor.cerca - 4), 9, 22);
  return mejor;
}

function coseno(svg) {
  const root = svg.closest('[data-coseno]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;

  texto(svg, { x: 16, y: 22, class: 'lsc-rotulo' }, 'TRIÁNGULO');
  texto(svg, { x: PX, y: 22, class: 'lsc-rotulo' }, 'LEY DE COSENOS');

  /* Lo de atrás: el arco que recorre B; encima, el triángulo, el ángulo C y las medidas (con borde del
     color del fondo: las líneas pasan por detrás). */
  const recorrido = make('path', { class: 'lsc-recorrido' }, svg);
  const lados = make('path', { class: 'lsc-lado' }, svg);
  const arco = make('path', { class: 'lsc-arco' }, svg);
  const recto = make('path', { class: 'lsc-recto' }, svg);
  const angulo = texto(svg, { class: 'lsc-angulo lsc-cifra', 'text-anchor': 'middle' }, '');
  const vA = texto(svg, { class: 'lsc-vertice', 'text-anchor': 'middle' }, 'A');
  const vB = texto(svg, { class: 'lsc-vertice', 'text-anchor': 'middle' }, 'B');
  const vC = texto(svg, { class: 'lsc-vertice', 'text-anchor': 'middle' }, 'C');
  const etA = texto(svg, { class: 'lsc-medida lsc-cifra', 'text-anchor': 'middle' }, 'a = ' + LA);
  const etB = texto(svg, { class: 'lsc-medida lsc-cifra', 'text-anchor': 'middle' }, 'b = ' + LB);
  const etC = texto(svg, { class: 'lsc-medida lsc-medida--c lsc-cifra', 'text-anchor': 'middle' }, '');

  /* La columna: el ángulo, las cuatro filas alineadas en el «=» y la raya de la suma. */
  const estado = texto(svg, { x: PX, y: 52, class: 'lsc-estado lsc-cifra' }, '');
  const NOMBRES = ['a² + b²', MIN + '2ab cos C', 'c²', 'c'];
  const filas = NOMBRES.map((nombre, i) => {
    const y = FILA_Y[i];
    const g = make('g', { opacity: 0 }, svg);
    texto(g, { x: IZQ, y, class: 'lsc-nombre lsc-cifra', 'text-anchor': 'end' }, nombre);
    const ig = texto(g, { x: IGUAL_X, y, class: 'lsc-igual', 'text-anchor': 'middle' }, '=');
    const val = texto(g, { x: VAL_X, y, class: 'lsc-valor lsc-cifra' + (i === 1 ? ' lsc-valor--termino' : '') }, '');
    return { g, ig, val };
  });
  const raya = make('path', { d: `M${PX + 4} ${RAYA_Y}H${472}`, class: 'lsc-raya', opacity: 0 }, svg);
  const notas = NOTA_Y.map(y => texto(svg, { x: PX, y, class: 'lsc-nota lsc-cifra' }, ''));

  /* ---------- Dibujar el instante t ---------- */
  let t = 0, congelada = false, foto = null;
  let aMano = null;                            // el ángulo que puso el dedo; null mientras corre la animación
  const aparece = (tiempo, desde, dura) => suave((tiempo - desde) / dura);
  const mano = asa(svg, 'El vértice B, que abre el ángulo C', {
    r: 6.5,
    mueve(x, y) {
      const libre = clamp(Math.atan2(C.y - y, x - C.x) / GRADO, 30, 150);
      const iman = [30, 45, 60, 90, 120, 135, 150].find(a => Math.abs(a - libre) < 2.6);
      abre(iman || Math.round(libre));
    },
    pasa(d) { abre(clamp(Math.round(aMano == null ? anguloEn(t) : aMano) + d, 30, 150)); }
  });
  function abre(g) { if (g === aMano) return; aMano = g; dibuja(L.fin); avisa(svg); }

  // Un rótulo junto a un lado, por fuera: el punto medio, corrido por la normal que se aleja del vértice
  // de enfrente, más medio ancho o medio alto según hacia dónde apunte.
  function junto(p, q, frente, s) {
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y, n = Math.hypot(dx, dy);
    let nx = -dy / n, ny = dx / n;
    if ((frente.x - mx) * nx + (frente.y - my) * ny > 0) { nx = -nx; ny = -ny; }
    const w = anchoDe(s, 13), d = 6 + Math.abs(nx) * w / 2 + Math.abs(ny) * 6;
    return { x: mx + nx * d, y: my + ny * d + 4.5 };
  }
  // Una letra de vértice, por fuera, en la bisectriz exterior.
  function fuera(P, Q, R, d) {
    const u = (X) => { const dx = X.x - P.x, dy = X.y - P.y, n = Math.hypot(dx, dy); return { x: dx / n, y: dy / n }; };
    const a = u(Q), b = u(R);
    let bx = -(a.x + b.x), by = -(a.y + b.y);
    const n = Math.hypot(bx, by) || 1;
    return { x: P.x + bx / n * d, y: P.y + by / n * d + 4 };
  }

  function dibuja(tiempo) {
    const g = aMano == null ? anguloEn(tiempo) : aMano, th = g * GRADO;
    const B = { x: r2(C.x + LA * U * Math.cos(th)), y: r2(C.y - LA * U * Math.sin(th)) };
    const op = aparece(tiempo, L.triangulo, 0.8);
    set(lados, { d: `M${C.x} ${C.y}H${A.x}L${B.x} ${B.y}Z`, opacity: op });

    // Lo que dice la ley de cosenos, con el ángulo dibujado.
    const termino = -2 * LA * LB * Math.cos(th), c2 = SUMA + termino, c = Math.sqrt(c2);
    const enParada = Math.abs(g - Math.round(g)) < 1e-9;
    const gTxt = Math.round(g) + '°';

    // El ángulo: su arco (o el cuadrito, justo en 90°) y su número.
    const lugar = lugarDelAngulo(B, g, gTxt);
    const ra = lugar.ra;
    const es90 = Math.abs(g - 90) < 1e-9;
    set(arco, { d: `M${C.x + ra} ${C.y}A${ra} ${ra} 0 0 0 ${r2(C.x + ra * Math.cos(th))} ${r2(C.y - ra * Math.sin(th))}`, opacity: es90 ? 0 : op });
    set(recto, { d: `M${C.x + 11} ${C.y}V${C.y - 11}H${C.x}`, opacity: es90 ? op : 0 });
    angulo.textContent = gTxt;
    set(angulo, { x: lugar.cx, y: lugar.cy + 4.5, opacity: op });
    mano.en(B.x, B.y, gTxt);
    set(mano.g, { opacity: aparece(tiempo, L.arco, 0.8) });

    // Las letras de los vértices y las medidas de los lados.
    const opL = aparece(tiempo, L.lados, 0.6);
    const pa = fuera(A, C, B, 11), pb = fuera(B, C, A, 17), pc = fuera(C, A, B, 11);
    set(vA, { x: pa.x, y: pa.y, opacity: opL });
    set(vB, { x: pb.x, y: pb.y, opacity: opL });
    set(vC, { x: pc.x, y: pc.y, opacity: opL });
    const sA = 'a = ' + LA, sB = 'b = ' + LB, sC = 'c ' + igual(exacta(c)) + ' ' + medida(c);
    const qa = junto(C, B, A, sA), qb = { x: (C.x + A.x) / 2, y: C.y + 19 }, qc = junto(A, B, C, sC);
    etC.textContent = sC;
    set(etA, { x: qa.x, y: qa.y, opacity: opL });
    set(etB, { x: qb.x, y: qb.y, opacity: opL });
    set(etC, { x: qc.x, y: qc.y, opacity: opL });

    // El arco que recorre B: a no cambia.
    const opArco = aparece(tiempo, L.arco, 0.8), R = LA * U;
    set(recorrido, {
      d: opArco > 0 ? `M${r2(C.x + R * Math.cos(DE * GRADO))} ${r2(C.y - R * Math.sin(DE * GRADO))}A${R} ${R} 0 0 0 ${r2(C.x + R * Math.cos(150 * GRADO))} ${r2(C.y - R * Math.sin(150 * GRADO))}` : 'M0 0',
      opacity: opArco
    });

    // La columna: el ángulo arriba y las cuatro filas.
    estado.textContent = 'C ' + igual(enParada) + ' ' + gTxt;
    set(estado, { opacity: opL });
    const vals = [SUMA, termino, c2, c];
    const textos = vals.map((v, i) => {
      if (Math.abs(v) < 0.005) return '0';
      return (i === 1 && v > 0 ? '+' : '') + medida(v);
    });
    filas.forEach((fila, i) => {
      fila.val.textContent = textos[i];
      fila.ig.textContent = igual(exacta(vals[i]) || Math.abs(vals[i]) < 1e-9);
      set(fila.g, { opacity: aparece(tiempo, L.filas[i], 0.5) });
    });
    set(raya, { opacity: aparece(tiempo, L.filas[2], 0.5) });

    const n = aMano == null ? notaEn(tiempo) : { lineas: NOTAS[g < 90 ? 1 : g > 90 ? 3 : 2].lineas, op: 1 };
    notas.forEach((nota, i) => { nota.textContent = n.lineas[i]; set(nota, { opacity: n.op }); });

    foto = {
      t: tiempo, g, A: { ...A }, B, C: { ...C }, U, c, c2, termino,
      escritos: { angulo: angulo.textContent, estado: estado.textContent, c: etC.textContent, filas: filas.map(f => f.ig.textContent + ' ' + f.val.textContent) },
      lugar, es90, op, opL, opArco, notas: n.lineas.slice(), opNota: n.op
    };
  }

  function empieza() {
    congelada = false;
    aMano = null;
    t = reducedMotion.matches ? L.fin : 0;
    dibuja(t);
  }
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  refleja(svg, () => aMano, g => { aMano = g; dibuja(L.fin); });

  // Para las pruebas: la línea de tiempo y dónde queda todo en un instante.
  svg.__lsc = {
    L, U, A, C, LA, LB, PARADAS, anguloEn,
    t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };

  return {
    update(dt) { if (!congelada && aMano == null && t < L.fin) { t = Math.min(L.fin, t + dt); dibuja(t); } },
    still() { t = L.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { coseno };
const scenes = [...document.querySelectorAll('[data-escena-lsc]')]
  .filter(svg => factories[svg.dataset.escenaLsc])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaLsc](svg) }));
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
