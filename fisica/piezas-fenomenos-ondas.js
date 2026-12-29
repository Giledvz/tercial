/* piezas-fenomenos-ondas.js — los dibujos de «Los fenómenos de las ondas» (Física, semana 30). El motor es assets/js/piezas.js.

   Una sola idea manda: cada raya es una cresta, y la fuente marca el compás. Todas las fuentes de la lección llevan el mismo, una cresta cada
   T segundos, y ningún obstáculo lo cambia. Lo que cambia es qué tan juntas van, y por eso λ, de raya a raya, es la regla con la que se mide
   lo demás: la abertura, los caminos y la puerta.
*/
import { arranca, camino, clamp, crea, escribe, fraccion, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, cota, flecha, grupo, lleva, linea, mezcla, miles, r1, r2, recta, tecla, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { barra, claro, cortinas, der, entre, escena, izq, seVe, sinMovimiento, sobre, va, vuelve } from './escena.js?v=20261228';

// Las ilustraciones de esta lección: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'fenomenos-mano-cuerda': { de: [747, 196], punta: [744.5, 91.2], grueso: 31.0, muneca: [439.5, 114.0] },
  'fenomenos-bocina-arriba': { de: [176, 283], frente: [87.9, 3.3] },
  'fenomenos-audifonos': { de: [343, 501], oreja: [154.2, 188.5] },
  'fenomenos-escucha': { de: [385, 502], oreja: [192.4, 171.2] },
  'fenomenos-persona-arriba': { de: [258, 108], cabeza: [128.8, 54.4] },
  'fenomenos-poste': { de: [173, 600], aro: [28.4, 300.2], r: 13.0, cara: [74.8, 300.0] },
  'fenomenos-varilla': { de: [230, 592], eje: [115.0, 265.6], arriba: [115.0, 16.0], abajo: [115.0, 555.2], grueso: 18.0 },
  'fenomenos-escollera': { de: [841, 150] },
  'fenomenos-lancha': { de: [119, 302] },
  'fenomenos-barda': { de: [84, 744] },
  'fenomenos-bocina-lado': { de: [153, 301] },
  'fenomenos-playa': { de: [1080, 720], orilla: 557.6 },
  'ondas-grita': { de: [460, 745], boca: [336.6, 213.4] },
  'ondas-corcho': { de: [260, 191] },
  'ondas-bocina': { de: [238, 420] },
  'luz-linterna': { de: [420, 157] },
  'densidad-buza': { de: [1000, 262] },
  'fenomenos-alberca': { de: [1050, 281], agua: [140.0, 38.5], agua1: [910.0, 245.0], piso: [74.2, 6.3] }
});

/* ---------- Lo que comparten ---------- */
const PI = Math.PI, TAU = 2 * PI, ACENTO = 'fg-t--acento', NUM = 'fo-num', NOMBRE = 'fo-nombre', LEE = 'fo-lee', r5 = v => Math.round(v * 1e5) / 1e5;
const T = 1.5;   // el compás de toda la lección: una cresta cada segundo y medio
const suaviza = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- La lámina ----------
   El agua o el aire, vistos desde arriba. No son dibujos de olas: cada punto se pinta con la altura que le toca según la cuenta de la onda.
   Va en un <canvas> debajo del <svg>, y lo demás se dibuja encima. Hay dos maneras de pintarla:
     fija     una onda que ya está en todos lados: en cada punto, A cos ωt + B sen ωt. «D» dice, en λ, qué tan lejos queda de la fuente: con eso,
              las crestas van llegando y no aparecen de golpe;
     trenes   unas cuantas crestas que viajan juntas: cada tren lleva, en cada punto, su camino U (en λ) y su fuerza P.
   «Z» (de 0 a 1) es qué tan baja es el agua: donde es baja se ve más clara. */
const TONOS = {
  agua: { claro: { v: [[61, 125, 163], [128, 184, 206]], r: [[123, 179, 208], [186, 220, 229]], c: [[246, 252, 254], [255, 255, 255]] },
    oscuro: { v: [[13, 43, 60], [38, 84, 104]], r: [[27, 74, 98], [62, 121, 143]], c: [[186, 224, 240], [218, 242, 250]] } }
};
const CAPAS = 8, VALORES = 256, TOPE = 1.35;
const color = (a, b, k) => a.map((q, i) => mezcla(q, b[i], k)), empaca = ([r, g, b], a = 255) => (a << 24 | Math.round(b) << 16 | Math.round(g) << 8 | Math.round(r)) >>> 0;
const oscuro = () => document.documentElement.dataset.theme === 'dark';
function acento(svg) { const s = getComputedStyle(svg).getPropertyValue('--color-accent').trim(), h = /^#(..)(..)(..)$/.exec(s); if (h) return h.slice(1).map(q => parseInt(q, 16)); const m = s.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [110, 52, 38]; }
// La paleta: de cada altura, de −TOPE a TOPE, su color. Las crestas van más angostas que los valles, como en el agua de verdad: así se cuentan.
function paleta(svg, tono) {
  const P = new Uint32Array(CAPAS * VALORES), C = TONOS[tono] && TONOS[tono][oscuro() ? 'oscuro' : 'claro'], a = C ? null : tono === 'espuma' ? [255, 255, 255] : acento(svg);
  for (let z = 0; z < CAPAS; z++) for (let i = 0; i < VALORES; i++) {
    const u = (i / (VALORES - 1) * 2 - 1) * TOPE, q = z / (CAPAS - 1);
    if (C) { const r = color(C.r[0], C.r[1], q); P[z * VALORES + i] = empaca(u > 0 ? color(r, color(C.c[0], C.c[1], q), Math.min(1, u) ** 1.7) : color(r, color(C.v[0], C.v[1], q), Math.min(1, -u) ** 1.1 * .8)); }
    else P[z * VALORES + i] = empaca(a, tono === 'espuma' ? Math.round(255 * Math.min(1, Math.max(0, u)) ** 5 * .92) : Math.round(255 * Math.min(1, Math.max(0, u)) ** 1.8 * (oscuro() ? .74 : .66)));
  }
  return P;
}
const laminas = new Set(); let imprimiendo = false;
new MutationObserver(() => laminas.forEach(l => l.tema())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-nivel'] });
// «fondo» es una ilustración que va debajo de la onda.
function lamina(svg, { x, y, w, h, paso = 2, tono = 'agua', r = 0, opaca = 1, fondo = null, piso = 0 }) {
  const marco = svg.parentNode, c = document.createElement('canvas'), nx = Math.max(2, Math.round(w / paso)), ny = Math.max(2, Math.round(h / paso)), N = nx * ny;
  c.className = `fo-lamina${piso ? ' fo-lamina--piso' : ''}`; c.width = nx; c.height = ny; c.setAttribute('aria-hidden', 'true'); svg.classList.add('fo-sobre'); svg.before(c); const E = [c];
  if (fondo) { const i = document.createElement('img'); Object.assign(i, { className: 'fo-lamina', alt: '', loading: 'lazy', decoding: 'async', src: `./img/${fondo}.webp` }); c.before(i); E.unshift(i); }
  const x2 = c.getContext('2d'), I = x2.createImageData(nx, ny), px = new Uint32Array(I.data.buffer); let P = null, campo = null, clave = null, pide = null, ultimo = null;
  // Dónde queda: lo mismo que ocupa su pedazo del <svg>, que se acomoda al centro de su lugar sin deformarse.
  function acomoda() {
    const s = svg.getBoundingClientRect(), m = marco.getBoundingClientRect(); if (!s.width || !m.width) return;
    const z = m.width / marco.offsetWidth || 1, v = svg.viewBox.baseVal, k = Math.min(s.width / v.width, s.height / v.height), ox = s.left + (s.width - k * v.width) / 2 - m.left, oy = s.top + (s.height - k * v.height) / 2 - m.top;
    for (const n of E) Object.assign(n.style, { left: `${(ox + (x - v.x) * k) / z}px`, top: `${(oy + (y - v.y) * k) / z}px`, width: `${w * k / z}px`, height: `${h * k / z}px`, borderRadius: r ? `${r * k / z}px` : '' });
  }
  const mira = new ResizeObserver(acomoda); mira.observe(svg); mira.observe(marco);
  const cerca = () => { if (imprimiendo) return true; const q = svg.getBoundingClientRect(); return q.width > 0 && q.bottom > -innerHeight && q.top < 2 * innerHeight; };
  // Las cuentas largas se hacen hasta que el dibujo está por verse: así la página no se tarda en abrir.
  function listo(forzada) {
    if (!pide) return false; if (clave === pide[0]) return true; if (!forzada && !cerca()) return false;
    campo = campo || {}; pide[1](campo, N, (f) => { for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++, i++) f(i, x + (k + .5) * w / nx, y + (j + .5) * h / ny); }); clave = pide[0]; return true;
  }
  function dibuja(forzada) {
    if (!ultimo || !listo(forzada)) return; P = P || paleta(svg, tono);
    const [cuanto, frente, o] = ultimo, { A, B, D, Z, trenes } = campo, K = (VALORES - 1) / 2 / TOPE, M = (VALORES - 1) / 2; c.style.opacity = o * opaca < .996 ? r2(o * opaca) : '';
    if (trenes) {
      for (let i = 0; i < N; i++) { let v = 0; for (let t = 0; t < trenes.length; t++) { const q = trenes[t], p = q.P[i]; if (p) { const u = cuanto - q.U[i]; if (u > 0 && u < q.n) v += p * Math.sin(TAU * u) * (q.plana ? Math.min(1, 6 * u, 6 * (q.n - u)) : Math.sin(PI * u / q.n) ** .5); } } let n = (v * K + M) | 0; n = n < 0 ? 0 : n > 255 ? 255 : n; px[i] = P[Z ? Z[i] * VALORES + n : n]; }
    } else {
      const a = Math.cos(TAU * cuanto), b = Math.sin(TAU * cuanto);
      for (let i = 0; i < N; i++) { let v = A[i] * a + B[i] * b; if (frente != null && D) { const u = frente - D[i]; v = u <= 0 ? 0 : u < 1 ? v * u * u * (3 - 2 * u) : v; } let n = (v * K + M) | 0; n = n < 0 ? 0 : n > 255 ? 255 : n; px[i] = P[Z ? Z[i] * VALORES + n : n]; }
    }
    x2.putImageData(I, 0, 0);
  }
  const yo = {
    c, nx, ny,
    // «clave» dice de qué depende el campo: sólo se vuelve a calcular si cambia. «lee»: cuánto vale la onda en un punto.
    campo(k, f) { pide = [String(k), f]; }, lee(X, Y) { if (!campo || !campo.A) return [0, 0]; const i = clamp((Y - y) / h * ny | 0, 0, ny - 1) * nx + clamp((X - x) / w * nx | 0, 0, nx - 1); return [campo.A[i], campo.B[i]]; }, pinta(cuanto, frente = null, o = 1) { ultimo = [cuanto, frente, o]; dibuja(); },
    tema() { P = null; dibuja(); }, imprime() { dibuja(true); const f = crea('foreignObject', { x, y, width: w, height: h }), d = c.getAttribute('style'); svg.prepend(f); for (const n of E) { f.appendChild(n); n.setAttribute('style', 'position:absolute;left:0;top:0;width:100%;height:100%'); } addEventListener('afterprint', () => { for (const n of E) { svg.before(n); n.setAttribute('style', d); } f.remove(); acomoda(); }, { once: true }); },
    quita() { mira.disconnect(); ojo.disconnect(); laminas.delete(yo); E.forEach(n => n.remove()); }
  };
  const ojo = new IntersectionObserver(([q]) => { if (q.isIntersecting) dibuja(); }, { rootMargin: '100% 0px' }); ojo.observe(svg);
  (svg.__laminas = svg.__laminas || []).push(yo); laminas.add(yo); acomoda(); return yo;
}
// Al volver a armar un dibujo (otro tamaño, otra pantalla) sus láminas anteriores se van.
const limpia = svg => { (svg.__laminas || []).forEach(l => l.quita()); svg.__laminas = []; };
addEventListener('beforeprint', () => { imprimiendo = true; laminas.forEach(l => l.imprime()); });
addEventListener('afterprint', () => { imprimiendo = false; });

/* ---------- Las cuentas de la onda ----------
   Una fuente en el agua: sus crestas son círculos y se debilitan con la raíz de la distancia, porque la misma energía se reparte en un círculo
   cada vez más grande. */
const fuerza = r => 1 / Math.sqrt(1 + 1.4 * r);   // r, en λ
// Lo que sale por una abertura: cada punto de ella es una fuente (Huygens), y todas se suman (Rayleigh y Sommerfeld, en dos dimensiones).
//   ψ(x, z) = (ik/2) ∫ ψ₀(x′) · (z/r) · H₁(kr) dx′
// La función de Hankel, tabulada una sola vez, en kr.
const j1 = x => { if (x < 8) { const y = x * x; return x * (72362614232 + y * (-7895059235 + y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 + y * -30.16036606))))) / (144725228442 + y * (2300535178 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y))))); } const z = 8 / x, y = z * z, q = x - 2.356194491; return Math.sqrt(.636619772 / x) * (Math.cos(q) * (1 + y * (.00183105 + y * -.00003516396496)) - z * Math.sin(q) * (.04687499995 + y * -.0002002690873)); };
const y1 = x => { if (x < 8) { const y = x * x; return x * (-4900604943000 + y * (1275274390000 + y * (-51534381390 + y * (734926455.1 + y * (-4237922.726 + y * 8511.937935))))) / (24995805700000 + y * (424441966400 + y * (3733650367 + y * (22459040.02 + y * (102042.605 + y * (354.9632885 + y)))))) + .636619772 * (j1(x) * Math.log(x) - 1 / x); } const z = 8 / x, y = z * z, q = x - 2.356194491; return Math.sqrt(.636619772 / x) * (Math.sin(q) * (1 + y * (.00183105 + y * -.00003516396496)) + z * Math.cos(q) * (.04687499995 + y * -.0002002690873)); };
const HK = { n: 24000, d: .02 }; let HJ = null, HY = null;
function hankel() { if (HJ) return; HJ = new Float32Array(HK.n); HY = new Float32Array(HK.n); for (let i = 0; i < HK.n; i++) { const x = Math.max(.02, i * HK.d); HJ[i] = j1(x); HY[i] = y1(x); } }
/* Lo que pasa por una abertura de x0 a x1 en una pared que queda en y0; la onda avanza hacia abajo. «llega» da, en cada punto de la abertura, cuánto
   vale la onda que llega: [fuerza, fase en λ]. */
function abertura(x0, x1, y0, lam, llega = () => [1, 0]) {
  hankel(); const k = TAU / lam, n = Math.max(6, Math.ceil((x1 - x0) / Math.min(2, lam / 7))), d = (x1 - x0) / n, S = Array.from({ length: n }, (_, i) => { const x = x0 + (i + .5) * d, [a, f] = llega(x); return [x, a * Math.cos(TAU * f), a * Math.sin(TAU * f)]; });
  return (x, y) => {
    const z = Math.max(1, y - y0); let R = 0, I = 0;
    for (const [q, a, b] of S) { const dx = x - q, r = Math.sqrt(dx * dx + z * z), i = Math.min(HK.n - 1, k * r / HK.d | 0), g = z / r, h = HJ[i] * g, w = HY[i] * g; R += h * a - w * b; I += h * b + w * a; }
    return [-I * k * d / 2, R * k * d / 2];   // por ik/2
  };
}

/* ---------- Las cuerdas ----------
   Cada punto de la cuerda sólo sube y baja: las vueltas del torcido se quedan en su lugar, y lo que avanza es la forma. «g» es lo gruesa. */
function soga(p, { x0, x1, y, g = 9 }) {
  const G = grupo(p), A = traza(G, null, 'fo-soga fo-soga--orilla'), B = traza(G, null, 'fo-soga'), V = traza(G, null, 'fo-vueltas'), n = Math.max(2, Math.ceil((x1 - x0) / 4)), m = Math.max(1, Math.round((x1 - x0) / (g * 1.02)));
  pon(A, { 'stroke-width': r1(g + 2.6) }); pon(B, { 'stroke-width': g }); pon(V, { 'stroke-width': r1(clamp(g * .17, .9, 3)) });
  return Object.assign(f => {
    const d = camino(...Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, y - f(x)]; })); pon(A, { d }); pon(B, { d }); let v = '';
    for (let i = 0; i < m; i++) { const x = x0 + (i + .5) * (x1 - x0) / m, q = Math.atan((f(x + 1) - f(x - 1)) / 2), c = Math.cos(q) * g, s = Math.sin(q) * g, Y = y - f(x), a = .3 * c - .42 * s, b = -.3 * s - .42 * c; v += `M${r1(x - a)} ${r1(Y - b)}L${r1(x + a)} ${r1(Y + b)}`; }
    pon(V, { d: v });
  }, { G });
}
// La mano que la sacude: la cuerda sale del puño en (x, y) y toma ahí mismo la forma de la onda. Se dibuja nada más el puño, sin el pedazo de
// cuerda que trae la ilustración; la cuerda se mete en él por debajo. «g» es lo gruesa que va la cuerda de la ilustración.
function mano(p, g) {
  const n = 'fenomenos-mano-cuerda', I = IL[n], k = g / I.grueso, G = grupo(p), [px, py] = I.punta, id = unico('fo-puno'), q = v => r1(v * k); traza(crea('clipPath', { id }, crea('defs', {}, G)), `M${q(-609)} ${q(-py)}H${q(36)}v${q(70)}h${q(-36)}v${q(44)}h${q(36)}V${q(I.de[1] - py)}H${q(-609)}Z`);
  ilustra(crea('g', { 'clip-path': `url(#${id})` }, G), n, -609 * k, -py * k, I.de[0] * k); return (x, y) => lleva(G, x, y);
}
// El amarre de dos cuerdas.
function nudo(p, g) { const G = grupo(p); crea('ellipse', { cx: 0, cy: 0, rx: r1(g * .85), ry: r1(g * .78), class: 'fo-nudo' }, G); traza(G, `M${r1(-g * .45)} ${r1(g * .62)}C${r1(-g * .1)} ${r1(g * .1)} ${r1(g * .1)} ${r1(-g * .1)} ${r1(g * .45)} ${r1(-g * .62)}M${r1(-g * .62)} ${r1(-g * .1)}L${r1(g * .1)} ${r1(-g * .66)}M${r1(-g * .1)} ${r1(g * .66)}L${r1(g * .62)} ${r1(g * .1)}`, 'fo-vueltas', { 'stroke-width': r1(g * .13) }); return (x, y) => lleva(G, x, y); }
// Un pulso: la cuerda sube y baja una sola vez.
const loma = u => (u > 0 && u < 1 ? Math.sin(PI * u) ** 2 : 0);
/* Dos cuerdas amarradas en xn, con la misma tensión; la segunda pesa «m» veces más por metro. El pulso sale de xm, mide «w» de largo y va a
   «v». Rebota r = (1 − √m)/(1 + √m) de la altura y pasa 1 + r: así las dos cuerdas suben lo mismo en el nudo. */
function amarradas({ xm, xn, w, v, A, m }) {
  const z = Math.sqrt(m), r = (1 - z) / (1 + z), D = w / v, L = xn - xm, h = t => A * loma(t / D), cruza = D / 2 + L / v;
  return { r, z, D, cruza, y: (x, t) => (x <= xn ? h(t - (x - xm) / v) + r * h(t - (2 * L - (x - xm)) / v) : (1 + r) * h(t - L / v - (x - xn) * z / v)), va: t => xm + v * (t - D / 2), vuelve: t => xn - v * (t - cruza), pasa: t => xn + v / z * (t - cruza) };
}
/* ---------- La energía, en cuadritos ---------- */
function ficha(p, s, a = 'a') { const g = grupo(p); recta(g, -s / 2 + 1.5, -s / 2 + 1.5, s - 3, s - 3, `fo-c fo-c--${a}`, { rx: 2 }); return (x, y, o = 1) => { claro(g, o); if (o > .004) lleva(g, x, y); }; }
/* Nueve cuadritos viajan con el pulso, tres por tres. En el nudo, uno regresa con el que rebota, y los otros ocho siguen sin moverse de su
   lugar: 9 − 1 = 8, y ninguno pasa encima de otro. «X»: el centro de los nueve; «Y»: el que regresa, que nunca va a menos de un cuadrito. */
const NUEVE = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]);
function reparte9(p, s, y) { const F = NUEVE.map(() => ficha(p, s)); return (X, Y, luz = () => 1) => NUEVE.forEach(([c, r], i) => { const x = c === 0 && r === 1 ? Y : X + (c - 1) * s; F[i](x, y + (r - 1) * s, luz(x)); }); }
// De a (con rapidez u) a b (con rapidez v), sin brincos: «t» va de 0 a 1 y dura «d» segundos.
const curva = (t, a, u, b, v, d = 1) => { const q = clamp(t / d, 0, 1), q2 = q * q, q3 = q2 * q; return a * (2 * q3 - 3 * q2 + 1) + u * d * (q3 - 2 * q2 + q) + b * (3 * q2 - 2 * q3) + v * d * (q3 - q2); };
// Los dos caminos: los ocho siguen al pulso que pasa; el que regresa se aparta de ellos y alcanza al que rebota.
function separa(o, s, v, z) {
  const X = t => { const q = t - o.cruza; return mezcla(o.va(t), o.pasa(t), va(q, -.3, .3)); }, w = v + v / z;
  return t => { const q = t - o.cruza, x = X(t); return [x, x - (q <= 0 ? s : q >= 1 ? w * q : curva(q, s, 0, w, w))]; };
}

/* ---------- El pulso llega al nudo ----------
   La escena de siempre, con sus números: por la delgada, a 10 m/s; por la gruesa, que pesa 4 veces más por metro, a 5 m/s. El pulso mide 1 m
   y tarda 0.1 s en pasar. Aquí, 150 unidades son 1 m, y va diez veces más lento. */
const CU = { W: 880, H: 288, xm: 132, xn: 506, y: 116, g: 9, s: 28, yq: 216, D: 8.4 }, CUC = { ...CU, W: 640, xm: 118, xn: 400, D: 7 };   // en un celular, las cuerdas van más cortas
const cuerda = {
  inicio: { t: 0 },
  final: { t: 3.95 },
  caja: modo => [0, 0, modo === 'cel' ? CUC.W : CU.W, CU.H],
  arma: (capa, e, modo) => {
    const { W, H, xm, xn, y, g, s, yq, D } = modo === 'cel' ? CUC : CU, o = amarradas({ xm, xn, w: 150, v: 150, A: 54, m: 4 }), G = escena(capa, W, 0, H), a = soga(G, { x0: xm - 2, x1: xn, y, g }), b = soga(G, { x0: xn, x1: W + 10, y, g: 2 * g }), N = nudo(G, 1.5 * g), M = mano(G, g), Q = [0, 1].map(() => reparte9(G, s, yq)), donde = separa(o, s, 150, 2);
    cortinas(G, W, 0, H, 46); const T = [0, 1].map(() => ({ i: veloz(capa), r: veloz(capa), p: veloz(capa), e: rotulo(capa, 0, 0, 'energía', NOMBRE), n: [[1, 9], [8, 9]].map(([n, d]) => { const q = grupo(capa); fraccion(q, 0, 0, String(n), String(d), LEE); return q; }) }));
    const orilla = X => entre(X, 0, 60) * (1 - entre(X, W - 90, W - 24)), tiempo = X => (X < xn ? (X - xm) / 150 + o.D / 2 : o.cruza + (X - xn) / 75);
    return {
      pinta: ({ t }) => {
        const k = Math.floor(t / D), S = [t - k * D, k ? t - (k - 1) * D : 99], f = x => S.reduce((v, u) => v + o.y(x, u), 0); a(f); b(f); N(xn, y - f(xn)); M(xm, y - f(xm));
        S.forEach((u, i) => {
          const z = T[i], antes = va(u, .3, .7) * (1 - va(u, o.cruza - .75, o.cruza - .5)), luego = va(u, o.cruza + .55, o.cruza + .9), I = o.va(u), R = o.vuelve(u), P = o.pasa(u); Q[i](...donde(u), X => (u > 40 ? 0 : orilla(X) * entre(u, .1, .5)));
          z.i(I, 38, 68, '10 m/s', antes); z.r(R, 38, -68, '10 m/s', luego * orilla(R - 40)); z.p(P, 38, 34, '5 m/s', luego * orilla(P + 20)); pon(z.e, { x: r1(I), y: yq + 1.5 * s + 24 }); claro(z.e, antes); z.n.forEach((q, j) => { const X = j ? P + 1.5 * s + 26 : R + s / 2 + 24; lleva(q, X, yq + 1); claro(q, luego * orilla(j ? X : R)); });
        });
      },
      corre: ({ t, q }, seg) => (q ? null : { t: r5(t + seg) }),
      asas: [{ nombre: 'El pulso', en: ({ t }) => { const u = t % D, X = u < o.cruza ? o.va(u) : o.pasa(u); return u > .3 && X < W - 90 ? [X, y - o.y(X, u)] : null; }, r: 11, zona: { x: -50, y: -50, width: 100, height: 100 }, toma: () => ({ q: 1 }), suelta: () => ({ q: 0 }), dicho: ({ t }) => (t % D < o.cruza ? 'antes del nudo' : 'después del nudo: 1/9 de la energía regresa y 8/9 pasan'), mueve: ({ t }, X) => ({ t: r5(Math.floor(t / D) * D + tiempo(clamp(X, xm + 50, W - 100))) }), pasa: ({ t }, d) => ({ q: 1, t: r5(Math.floor(t / D) * D + clamp(t % D + d * .1, .4, D - .8)) }) }]
    };
  }
};
// La flecha de una velocidad, con su número arriba: sale del centro del pulso.
function veloz(p) { const f = flecha(p, 'tz-flecha', 14), n = rotulo(p, 0, 0, '', ACENTO); return (x, y, L, s, o) => { claro(f.g, o); claro(n, o); if (o < .004) return; f(x - L / 2, y, x + L / 2, y); claro(f.g, o); escribe(n, s); pon(n, { x: r1(x), y: r1(y - 13) }); }; }

/* ---------- Extremo fijo, extremo libre ----------
   Las dos manos hacen lo mismo. «H» es lo que hicieron en los últimos segundos: con eso se sabe dónde está cada punto de la cuerda, porque lo
   que hace la mano llega a la distancia x con x/v de retraso y, después de rebotar, con (2L − x)/v. */
const EX = { xm: 122, L: 330, v: 150, y: [118, 342], g: 8, dt: 1 / 30, A: 46, CADA: 6.2, DURA: .8 };
const sacude = t => EX.A * loma((t % EX.CADA - .3) / EX.DURA);
const extremos = {
  inicio: { t: 0, h: 0, H: [], r: 0 },
  final: () => ({ h: 0, r: 0, H: Array.from({ length: 150 }, (_, i) => r1(EX.A * loma((i * EX.dt - 1.5 * EX.L / EX.v) / EX.DURA + .5))) }),
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { xm, L, v, y, g, dt } = EX, xf = xm + L, P = IL['fenomenos-poste'], V = IL['fenomenos-varilla'];
    const antes = ({ h, H, r }, d) => { if (d <= 0) return h; const q = (d - r) / dt; if (q < 0) return mezcla(h, H[0] || 0, d / (r || 1)); const i = Math.floor(q); return mezcla(H[i] || 0, H[i + 1] || 0, q - i); };
    const alto = (e, s) => x => antes(e, (x - xm) / v) + s * antes(e, (2 * L - (x - xm)) / v);
    // El poste, con su armella; y la varilla, con el aro que sube y baja por ella.
    const k = .5, h = 206; trozo(capa, 'fenomenos-poste', [0, P.aro[1] - h / 2 / k, P.de[0], h / k, ...P.de], xf - P.aro[0] * k, y[0] - h / 2, P.de[0] * k, h);
    const q = 8 / V.grueso, atras = grupo(capa); trozo(capa, 'fenomenos-varilla', [0, 0, ...V.de, ...V.de], xf - V.eje[0] * q, y[1] + 112 - V.abajo[1] * q, V.de[0] * q, V.de[1] * q);
    const M = escena(capa, 600, 0, 463), S = y.map((Y, i) => ({ s: soga(M, { x0: xm - 2, x1: xf - (i ? 9 : 0), y: Y, g }), m: mano(M, g) })); cortinas(M, 600, 0, 463, 44);
    traza(capa, `M${xf - 12} ${y[0] - 1}C${xf - 12} ${y[0] - 9} ${xf + 1} ${y[0] - 9} ${xf + 1} ${y[0]}C${xf + 1} ${y[0] + 8} ${xf - 10} ${y[0] + 8} ${xf - 11} ${y[0] + 1}`, 'fo-lazo');
    const aro = [atras, grupo(capa)].map((p, i) => { const G = grupo(p); traza(G, i ? 'M-10 0A10 4.6 0 0 0 10 0' : 'M-10 0A10 4.6 0 0 1 10 0', 'fo-aro'); return G; });
    rotulo(capa, xm + 6, y[0] - 82, 'fijo', LEE, der); rotulo(capa, xm + 6, y[1] - 82, 'libre', LEE, der);
    const asa = i => ({ nombre: i ? 'La mano de abajo' : 'La mano de arriba', en: e => [xm - 20, y[i] - alto(e, i ? 1 : -1)(xm)], r: 11, zona: { x: -58, y: -46, width: 100, height: 92 }, toma: () => ({ q: 1 }), suelta: () => ({ q: 0, t: r5(EX.CADA - 4.6) }), dicho: () => 'sacude la cuerda', mueve: (e, X, Y) => ({ h: r1(clamp(y[i] - Y, -EX.A, EX.A)) }), pasa: () => ({ t: 0, q: 0 }) });
    return {
      pinta: e => { S.forEach((o, i) => { const f = alto(e, i ? 1 : -1); o.s(f); o.m(xm, y[i] - f(xm)); }); const Y = y[1] - alto(e, 1)(xf); aro.forEach(G => lleva(G, xf, Y)); },
      corre: ({ t, h, H, r, q }, seg) => { t += seg; const n = q ? h : r2(sacude(t)); r += seg; const N = H.slice(0, 146); while (r >= dt) { r -= dt; N.unshift(r1(n)); } return { t: r5(t), h: n, H: N, r: r5(r) }; },
      asas: [asa(0), asa(1)]
    };
  }
};

/* ---------- Las letras ----------
   La misma mano, al mismo compás, sacude una cuerda delgada y otra gruesa. Y dos caminos, uno más largo que el otro. */
const letras = {
  inicio: { t: 0 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const xm = 99, A = 30, X = 466, G = escena(capa, X, 0, 306), F = [{ y: 96, l: 152, g: 8, v: 'v_1', n: 'λ_1' }, { y: 246, l: 76, g: 16, v: 'v_2', n: 'λ_2' }].map((q, i) => ({ ...q, s: soga(G, { x0: xm - 2, x1: X + 5, y: q.y, g: q.g }), m: mano(G, 8) }));
    cortinas(G, X, 0, 306, 24);
    F.forEach(({ y, l, v, n }, i) => { const x = i ? 222 : 196; for (const q of [x, x + l]) linea(capa, q, y - A - 12, q, y + A + 4, 'fo-guia'); cota(capa, { letra: ACENTO, dy: -10 })(x, y - A - 14, x + l, y - A - 14, n); flecha(capa, 'tz-flecha', 13)(i ? 334 : 370, y - A - 16, i ? 370 : 442, y - A - 16); rotulo(capa, i ? 352 : 406, y - A - 29, v, ACENTO); });
    rotulo(capa, 90, 34, 'f', ACENTO); rotulo(capa, 90, 162, 'f', ACENTO); for (const y of [96, 66]) linea(capa, 440, y, 494, y, 'fo-guia'); cota(capa, { lado: 1, dx: 10, letra: ACENTO })(484, 66, 484, 96, 'A');
    // Los dos caminos: el que sobra es Δd.
    const P = [300, 336], F1 = [92, 336], F2 = [92, 442], L1 = P[0] - F1[0], L2 = Math.hypot(P[0] - F2[0], P[1] - F2[1]), u = (L2 - L1) / L2, C = [mezcla(P[0], F2[0], 1 - u), mezcla(P[1], F2[1], 1 - u)];
    linea(capa, ...F1, ...P, 'fo-camino'); linea(capa, ...C, ...P, 'fo-camino'); linea(capa, ...F2, ...C, 'fo-camino fo-camino--sobra'); circulo(capa, ...P, 7, 'fo-punto'); for (const f of [F1, F2]) ilustra(capa, 'ondas-bocina', f[0] - 32, f[1] - 26, 29.5);
    rotulo(capa, mezcla(F2[0], C[0], .5) + 12, mezcla(F2[1], C[1], .5) + 24, 'Δd', ACENTO, der); rotulo(capa, P[0] + 16, P[1] + 8, 'P', LEE, der);
    return { pinta: ({ t }) => F.forEach(({ y, l, s, m }) => { const f = x => A * Math.cos(TAU * (t / T - (Math.max(x, xm) - xm) / l)); s(f); m(xm, y - f(xm)); }), corre: vuelve(T * 40) };
  }
};

/* ---------- La energía se reparte ----------
   «r» es qué parte de la altura rebota: 1, sin segunda cuerda; 0, con otra igual; −1, contra un poste. La segunda pesa ((1 − r)/(1 + r))² veces
   lo que la primera. Rebota r² de la energía. */
const RE = { xn: 250, y: 104, g: 7, w: 120, v: 120, A: 44, D: 5.6, x0: 40, x1: 479, yb: 214, h: 46, ys: 414, tope: .6 };
const pesos = r => ((1 - r) / (1 + r)) ** 2, cien = v => `${Math.round(v * 100)} %`;
const reparte = {
  inicio: { t: 0, r: -1 / 3 },
  final: { t: 3.6 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { xn, y, g, w, v, A, D, x0, x1, yb, h, ys } = RE, G = escena(capa, 519, 0, 200), a = soga(G, { x0: -10, x1: xn, y, g }), hueco = grupo(G); let b = null, gb = 0; const N = nudo(G, 1.25 * g); cortinas(G, 519, 0, 200, 30);
    const W = x1 - x0, arriba = barra(capa, 1, h, 23), abajo = barra(capa, 2, h, 23); rotulo(capa, x0, yb - 12, 'E_i', LEE, der); const li = rotulo(capa, x0, yb + 2 * h + 44, 'E_r', LEE, der); rotulo(capa, x1, yb + 2 * h + 44, 'E_t', LEE, izq);
    linea(capa, x0, ys, x1, ys, 'fo-riel'); rotulo(capa, x0, ys + 43, 'más ligera', NOMBRE, der); rotulo(capa, (x0 + x1) / 2, ys + 43, 'igual', NOMBRE); rotulo(capa, x1, ys + 43, 'más pesada', NOMBRE, izq); linea(capa, (x0 + x1) / 2, ys - 8, (x0 + x1) / 2, ys + 8, 'fo-riel');
    const K = W / 2 / RE.tope, X = r => (x0 + x1) / 2 - r * K, pone = r => ({ r: r5(imana(clamp(r, -RE.tope, RE.tope), [0, -1 / 3, 1 / 3], .03)) });
    return {
      pinta: ({ t, r }) => {
        const m = pesos(r), o = amarradas({ xm: -w, xn, w, v, A, m }), u = (t + 1) % D, f = x => o.y(x, u) + o.y(x, u + D), G2 = r1(clamp(g * Math.sqrt(m), 1.6, 120)); if (Math.abs(G2 - gb) > .25) { gb = G2; hueco.replaceChildren(); b = soga(hueco, { x0: xn, x1: 530, y, g: G2 }); }
        a(f); b(f); N(xn, y - f(xn)); const R = r * r; arriba(x0, yb, [[W, 'a', '100 %']]); abajo(x0, yb + h + 6, [[W * R, 'a', cien(R)], [W * (1 - R), 'b', cien(1 - R)]]); claro(li, entre(R, .004, .02));
      },
      corre: ({ t }, seg) => ({ t: r5(t + seg) }),
      asas: [{ nombre: 'La segunda cuerda', en: ({ r }) => [X(r), ys], r: 12, dicho: ({ r }) => `pesa ${num(pesos(r), 2)} veces lo que la primera: rebota ${cien(r * r)} de la energía y pasa ${cien(1 - r * r)}`, mueve: (e, x) => pone(((x0 + x1) / 2 - x) / K), pasa: ({ r }, d) => pone(r - d * .05) }]
    };
  },
  dice: ({ r }) => ({ cuenta: `100 % = ${cien(r * r)} + ${cien(1 - r * r)}` }),
  todos: e => [{ ...e, r: -.6 }],
  guion: { de: () => 0, pone: r => ({ r: r5(r) }), pasos: [[0, 0, 2400], [-1 / 3, 2400, 5200], [-.5, 2400, 4600], [-1 / 3, 2000, 200]] }
};

/* ---------- Nueve joules ---------- */
const NU = { xm: -60, xn: 262, y: 108, g: 8, s: 46, yq: 292, D: 7.6 };
const nueve = {
  inicio: { t: 0 },
  final: { t: 4.15 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { xm, xn, y, g, s, yq, D } = NU, v = 118, o = amarradas({ xm, xn, w: 130, v, A: 54, m: 4 }), G = escena(capa, 519, 0, 400), a = soga(G, { x0: -10, x1: xn, y, g }), b = soga(G, { x0: xn, x1: 530, y, g: 2 * g }), N = nudo(G, 1.5 * g); linea(capa, xn, y + 34, xn, 400, 'fo-guia'); const Q = reparte9(grupo(capa), s, yq); cortinas(G, 519, 0, 200, 30);
    // Ya separados, los cuadritos esperan a que se lean; las cuerdas siguen.
    const para = o.cruza + .98, lr = rotulo(capa, 0, 440, 'E_r = 1 J', LEE + ' ' + ACENTO), lt = rotulo(capa, 0, 440, 'E_t = 8 J', LEE + ' ' + ACENTO), li = rotulo(capa, 0, 440, '9 J', LEE + ' ' + ACENTO), X1 = xn + 1.5 * s + 30, Y1 = xn - s / 2 - 44, donde = t => { const q = t - o.cruza; return q <= 0 ? [o.va(t), o.va(t) - s] : [curva(q, xn, v, X1, 0), curva(q, xn - s, v, Y1, 0)]; };
    return {
      pinta: ({ t }) => {
        const f = x => o.y(x, t) + o.y(x, t + D), z = Math.min(entre(t, 0, .5), 1 - entre(t, D - .5, D)); a(f); b(f); N(xn, y - f(xn)); Q(...donde(t), x => z * entre(x, s / 2, s));   // los que todavía no entran al dibujo no se ven
        const I = o.va(t), l = va(t, para - .2, para + .2) * z; pon(li, { x: r1(I), y: yq + 1.5 * s + 32 }); claro(li, va(t, 1, 1.4) * (1 - va(t, o.cruza - .7, o.cruza - .4)) * z); pon(lr, { x: r1(Y1), y: yq + s / 2 + 34 }); pon(lt, { x: r1(X1), y: yq + 1.5 * s + 32 }); claro(lr, l); claro(lt, l);
      },
      corre: ({ t }, seg) => ({ t: r5((t + seg) % D) })
    };
  }
};

/* ---------- El cuadrado de la amplitud ----------
   El lado del cuadrado es la amplitud: 44 unidades cada una. */
const cuadrado = {
  inicio: { t: 0, a: 1 },
  final: { a: 3 },
  caja: () => [0, 0, 519, 372],
  arma: capa => {
    const u = 48, xm = 56, y = 188, l = 132, x0 = 336, G = escena(capa, 300, 0, 372), s = soga(G, { x0: xm - 2, x1: 310, y, g: 7 }), m = mano(G, 7); cortinas(G, 300, 0, 372, 22);
    const id = unico('fo-trama'); traza(crea('pattern', { id, width: u, height: u, patternUnits: 'userSpaceOnUse' }, crea('defs', {}, capa)), `M0 0H${u}M0 0V${u}`, 'fo-reja'); const O = grupo(capa, x0, y), q = recta(O, 0, 0, 0, 0, 'fo-c fo-c--a'), t = recta(O, 0, 0, 0, 0, 'ba-nada', { fill: `url(#${id})` }), techo = linea(capa, 0, 0, x0 - 6, 0, 'fo-guia'), n = rotulo(capa, 0, y + 36, '', LEE + ' ' + ACENTO), c = cota(capa, { lado: -1, dx: 12, letra: ACENTO });
    linea(capa, xm, y, x0 - 6, y, 'fo-guia'); const pone = v => ({ a: r2(imana(clamp(v, .5, 3), [1, 2, 3], .14)) }), cu = a => (Math.abs(a - Math.round(a)) < .005 ? num(Math.round(a) ** 2) : num(a * a, 1));
    return {
      pinta: ({ t: z, a }) => { const A = a * u, f = x => A * Math.cos(TAU * (z / T - (x - xm) / l)); s(f); m(xm, y - f(xm)); for (const R of [q, t]) pon(R, { x: 0, y: r2(-A), width: r2(A), height: r2(A) }); pon(techo, { x1: xm, y1: r1(y - A), y2: r1(y - A) }); c(x0 - 14, y - A, x0 - 14, y, ''); pon(n, { x: r1(x0 + A / 2) }); escribe(n, a === 1 ? '1' : `${cu(a)} veces`); },
      corre: vuelve(T * 40),
      asas: [{ nombre: 'La amplitud', en: ({ a }) => [x0 + a * u, y - a * u], r: 11, dicho: ({ a }) => `${num(a, 1)} veces la amplitud, ${cu(a)} veces la energía`, mueve: (e, X, Y) => pone(Math.max((X - x0) / u, (y - Y) / u)), pasa: ({ a }, d) => pone(a + d * .5) }]
    };
  },
  guion: { de: () => 1, pone: a => ({ a: r2(a) }), pasos: [[1, 0, 2000], [2, 1800, 2600], [3, 1800, 300]] }
};

/* ---------- La gruesa pesa más ----------
   A la misma escala: en la delgada, el pulso mide 3 de alto; en la gruesa, 2, y la mitad de largo. Ahí, cada cuadrito vale el doble. Va un
   solo pulso a la vez en cada cuerda, para que las cuentas sean las de ése, y los dos pasan por en medio al mismo tiempo. */
const pesa = {
  inicio: { t: 1.2 },
  final: { t: 2.6 },
  caja: () => [0, 0, 519, 440],
  arma: capa => {
    const u = 34, W = 300, D = 10, F = [{ y: 148, g: 8, v: 150, w: 150, h: 3, d: 1 }, { y: 366, g: 16, v: 75, w: 75, h: 2, d: 0 }].map(q => { const G = escena(capa, W, q.y - 130, q.y + 40), s = soga(G, { x0: -10, x1: W + 10, y: q.y, g: q.g }); cortinas(G, W, q.y - 130, q.y + 40, 30); linea(capa, 30, q.y - q.h * u, 330, q.y - q.h * u, 'fo-guia'); return { ...q, s }; });
    const x0 = 340, B = [0, 1].map(() => Array.from({ length: 4 }, () => ficha(capa, u))); for (let i = 0; i < 9; i++) ficha(capa, u)(x0 + (i % 3 + .5) * u, F[0].y - (Math.floor(i / 3) + .5) * u);
    rotulo(capa, x0 + 1.5 * u, F[0].y + 34, '3 × 3 = 9', LEE); const n8 = rotulo(capa, x0 + 2 * u, F[1].y + 34, '', LEE + ' ' + ACENTO);
    return {
      pinta: ({ t }) => {
        F.forEach(({ s, v, w, h, d }) => { const P = v * D / 2; s(x => { const z = (((t - d) * v - x) % P + P) % P; return h * u * loma(z / w); }); });
        const k = va(t, 1.6, 2.5) * (1 - va(t, D - .6, D)); B[0].forEach((f, i) => f(x0 + (i % 2 + .5) * u, F[1].y - ((i >> 1) + .5) * u)); B[1].forEach((f, i) => f(x0 + (i % 2 + 2.5) * u, F[1].y - ((i >> 1) + .5) * u, k)); escribe(n8, k > .5 ? '2 × 2 × 2 = 8' : '2 × 2'); pon(n8, { x: r1(x0 + (1 + k) * u) });
      },
      corre: vuelve(D)
    };
  }
};

/* ---------- Un estanque, visto desde arriba ----------
   Los cuatro fenómenos, cada uno en su pedazo de agua y todos con el mismo compás. «en» dice cuánto sube el agua en un punto, para ponerle
   un corcho. */
const plana = (x, y, dx, dy, l) => (x * dx + y * dy) / l;
function tanque(p, svg, ver, { x, y, w, h, l = 26, paso = 2, r = 8 }) {
  const L = lamina(svg, { x, y, w, h, paso, r }), cx = x + w / 2, deco = grupo(p); let F;
  if (ver === 'rebota') {
    // Un haz que llega a una pared, abajo, y sale con el mismo ángulo.
    const yp = y + h - 7, b = w * .19, q = Math.SQRT1_2; recta(deco, x, yp, w, 7, 'fo-muro');
    const haz = (X, Y, s) => { const d = Math.abs((X - cx) * q - s * (Y - yp) * q); return 1 - suaviza(d, b * .62, b * 1.18); };
    F = (X, Y) => { const a = haz(X, Y, 1), c = haz(X, Y, -1), u = plana(X - cx, Y - yp, q, q, l), v = plana(X - cx, Y - yp, q, -q, l); return [a * Math.cos(TAU * u) + c * Math.cos(TAU * v), a * Math.sin(TAU * u) + c * Math.sin(TAU * v)]; };
  } else if (ver === 'desvia') {
    // Abajo, el agua es más baja y la onda va a la mitad: λ se hace la mitad y la cresta gira.
    const ym = y + h / 2, a = PI / 4, s2 = Math.sin(a) / 2, c2 = Math.sqrt(1 - s2 * s2);
    F = (X, Y) => { const u = Y < ym ? plana(X - cx, Y - ym, Math.sin(a), Math.cos(a), l) : plana(X - cx, Y - ym, s2, c2, l / 2); return [Math.cos(TAU * u), Math.sin(TAU * u), suaviza(Y, ym - 3, ym + 3)]; };
  } else if (ver === 'rodea') {
    const yp = y + h * .34, a = l * .5; for (const [u, v] of [[x, cx - a], [cx + a, x + w]]) recta(deco, u, yp - 3.5, v - u, 7, 'fo-muro');
    F = (() => { let f; return (X, Y) => { f = f || abertura(cx - a, cx + a, yp, l); if (Y < yp) { const u = (Y - yp) / l; return [Math.cos(TAU * u), Math.sin(TAU * u)]; } const [A, B] = f(X, Y); return [A, B]; }; })();
  } else {
    const s = l * 1.5, F1 = [cx - s, y + h * .2], F2 = [cx + s, y + h * .2]; F = (X, Y) => { let A = 0, B = 0; for (const [a, b] of [F1, F2]) { const d = Math.hypot(X - a, Y - b) / l, k = fuerza(d) * .95; A += k * Math.cos(TAU * d); B += k * Math.sin(TAU * d); } return [A, B]; };
    for (const f of [F1, F2]) circulo(deco, ...f, w > 150 ? 5 : 3, 'fo-fuente');
  }
  L.campo(ver, (c, N, cada) => { c.A = new Float32Array(N); c.B = new Float32Array(N); c.Z = ver === 'desvia' ? new Uint8Array(N) : null; cada((i, X, Y) => { const [a, b, z] = F(X, Y); c.A[i] = a; c.B[i] = b; if (c.Z) c.Z[i] = Math.round((z || 0) * (CAPAS - 1)); }); });
  return { L, F, pinta: (t, o = 1) => L.pinta(t / T, null, o), sube: (X, Y) => { const [a, b] = F(X, Y); return { a, b, A: Math.hypot(a, b), en: t => a * Math.cos(TAU * t / T) + b * Math.sin(TAU * t / T) }; } };
}
const cuatro = {
  inicio: { t: 0 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const w = 246, h = 188, Q = [['rebota', 'rebota'], ['desvia', 'se desvía'], ['rodea', 'rodea'], ['suma', 'se suma']].map(([v, n], i) => { const x = (i % 2) * (w + 27), y = (i >> 1) * (h + 47); rotulo(capa, x + w / 2, y + h + 28, n, LEE); return tanque(capa, svg, v, { x, y, w, h, l: v === 'suma' ? 25 : 30 }); });
    return { pinta: ({ t }) => Q.forEach(q => q.pinta(t)), corre: vuelve(T * 40) };
  }
};
// El dibujo de cada renglón de la tabla.
const icono = { inicio: { t: 0, ver: 'rebota' }, caja: () => [0, 0, 120, 84], arma: (capa, { ver: v }, modo, svg) => { limpia(svg); const q = tanque(capa, svg, v, { x: 0, y: 0, w: 120, h: 84, l: v === 'desvia' ? 20 : 15, paso: 1, r: 5 }); return { pinta: ({ t }) => q.pinta(t), corre: vuelve(T * 40) }; } };

/* ---------- El canal ----------
   Arriba, el agua vista desde arriba; abajo, la misma agua cortada de lado: cada raya de arriba es una cresta de abajo. Donde el agua es más
   baja, la onda va más lento, con la raíz de lo hondo. */
const CN = { x0: 0, W: 519, yt: 0, ht: 168, ys: 268, h1: 150, l: 124, xa: 226, xb: 300, A: 13, x2: 433.4 };   // «x2»: donde el agua es baja, el corcho que sube junto con el primero
const tierra = (p, d) => traza(p, d, 'fo-tierra');
const canal = {
  inicio: { t: 0, k: .5 },
  final: { t: .6 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { W, yt, ht, ys, h1, l, xa, xb, A } = CN, L = lamina(svg, { x: 0, y: yt, w: W, h: ht, r: 8 }), agua = traza(capa, null, 'fo-agua'), linea1 = traza(capa, null, 'fo-superficie'), suelo = tierra(capa, null), N = 260, dx = (W + 40) / N, X = i => -20 + i * dx; let A1, B1, H, hecho = null;
    // La onda completa, resuelta sobre este fondo: (c² η′)′ + ω² η = 0. Se empieza a la derecha, donde sólo hay una onda que se aleja, y se avanza hacia la izquierda.
    const resuelve = k => {
      if (hecho === k) return; hecho = k; const w = TAU, c = x => l * mezcla(1, k, suaviza(x, xa, xb)), n = 4; H = Array.from({ length: N + 1 }, (_, i) => h1 * (c(X(i)) / l) ** 2); A1 = new Float32Array(N + 1); B1 = new Float32Array(N + 1);
      let xq = X(N), kq = w / c(xq), a = [1, 0], q = [0, kq * c(xq) ** 2]; const der2 = (x, [ar, ai], [qr, qi]) => { const C = c(x) ** 2; return [[qr / C, qi / C], [-w * w * ar, -w * w * ai]]; };
      A1[N] = 1; B1[N] = 0; for (let i = N - 1; i >= 0; i--) { for (let j = 0; j < n; j++) { const s = -dx / n, [k1, m1] = der2(xq, a, q), [k2, m2] = der2(xq + s / 2, a.map((v, z) => v + k1[z] * s / 2), q.map((v, z) => v + m1[z] * s / 2)), [k3, m3] = der2(xq + s / 2, a.map((v, z) => v + k2[z] * s / 2), q.map((v, z) => v + m2[z] * s / 2)), [k4, m4] = der2(xq + s, a.map((v, z) => v + k3[z] * s), q.map((v, z) => v + m3[z] * s)); a = a.map((v, z) => v + s / 6 * (k1[z] + 2 * k2[z] + 2 * k3[z] + k4[z])); q = q.map((v, z) => v + s / 6 * (m1[z] + 2 * m2[z] + 2 * m3[z] + m4[z])); xq += s; } A1[i] = a[0]; B1[i] = a[1]; }
      // Lo que llega por la izquierda mide 1 y su cresta está en x = 100 al empezar: así, con este fondo, los dos corchos suben juntos.
      const K = w / l, i0 = Math.round((40 + 20) / dx), x = X(i0), d = [(A1[i0 + 1] - A1[i0 - 1]) / 2 / dx, (B1[i0 + 1] - B1[i0 - 1]) / 2 / dx], ir = (A1[i0] + d[1] / K) / 2, ii = (B1[i0] - d[0] / K) / 2, M = Math.hypot(ir, ii), f = K * (x - 100), ur = Math.cos(f), ui = Math.sin(f), gr = (ur * ir + ui * ii) / (M * M), gi = (ui * ir - ur * ii) / (M * M);
      for (let i = 0; i <= N; i++) { const p = A1[i], z = B1[i]; A1[i] = p * gr - z * gi; B1[i] = p * gi + z * gr; }
    };
    const da = (V, x) => { const u = clamp((x + 20) / dx, 0, N - 1e-6), i = Math.floor(u); return mezcla(V[i], V[i + 1], u - i); }, eta = (x, t) => da(A1, x) * Math.cos(TAU * t / T) + da(B1, x) * Math.sin(TAU * t / T);
    const C = [100, CN.x2].map(x => ({ x, a: grupo(capa), b: grupo(capa) })); rotulo(capa, 42, ys + h1 - 14, 'hondo', NOMBRE, der); C.forEach(({ a, b }) => { ilustra(a, 'ondas-corcho', -14, -10, 28); ilustra(b, 'ondas-corcho', -14, -10, 28); });
    const c1 = cota(capa, { letra: ACENTO, dy: 25 }), c2 = cota(capa, { letra: ACENTO, dy: 25 }), n2 = rotulo(capa, 0, 0, 'bajo', NOMBRE), pone = k => ({ k: r2(imana(clamp(k, .34, 1), [.5, 1], .025)) });
    return {
      pinta: ({ t, k }) => {
        resuelve(k); L.campo(k, (q, n, cada) => { q.A = new Float32Array(n); q.B = new Float32Array(n); q.Z = new Uint8Array(n); cada((i, x) => { q.A[i] = da(A1, x) * .92; q.B[i] = da(B1, x) * .92; q.Z[i] = Math.round(Math.min(1, suaviza(x, xa - 10, xb + 10) * (1 - k) * 1.45) * (CAPAS - 1)); }); }); L.pinta(t / T);
        const S = [], B = []; for (let x = 0; x <= W; x += 4) { S.push([x, ys - A * eta(x, t)]); B.push([x, ys + da(H, x)]); } S.push([W, ys - A * eta(W, t)]); B.push([W, ys + da(H, W)]);
        pon(linea1, { d: camino(...S) }); pon(agua, { d: `${camino(...S)}L${W} ${r1(B[B.length - 1][1])}${B.slice().reverse().map(([a, b]) => `L${r1(a)} ${r1(b)}`).join('')}Z` }); pon(suelo, { d: `${camino(...B)}L${W} 463L0 463Z` });
        C.forEach(({ x, a, b }) => { lleva(a, x, yt + ht / 2); const z = (eta(x + 6, t) - eta(x - 6, t)) / 12 * A; lleva(b, x, ys - A * eta(x, t) + 1, -Math.atan(z) * GR * .42); });
        c1(100 - 62, yt + ht + 12, 100 + 62, yt + ht + 12, 'λ_1'); c2(CN.x2 - l * k / 2, yt + ht + 12, CN.x2 + l * k / 2, yt + ht + 12, 'λ_2'); pon(n2, { x: 470, y: r1(ys + h1 * k * k + 30) });
      },
      corre: ({ t }, seg) => ({ t: r5((t + seg) % (T * 40)) }),
      asas: [{ nombre: 'El fondo', en: ({ k }) => [352, ys + h1 * k * k + 1], r: 11, dicho: ({ k }) => `la onda va a ${num(k * 100, 0)} de cada 100, y λ mide ${num(k * 100, 0)} de cada 100`, mueve: (e, x, y) => pone(Math.sqrt(clamp((y - ys) / h1, .1, 1))), pasa: ({ k }, d) => pone(k + d * .05) }]
    };
  }
};

/* ---------- Una parte rebota y otra pasa ----------
   El mismo canal con un escalón: dos crestas llegan a donde el agua es cuatro veces más baja y la onda va a la mitad. Rebota 1/3 de la altura;
   pasa 4/3, más juntas. */
const PA = { x: 262, l: 88, D: 15, ys: 268, h1: 150, A: 15, x0: -20 };
const parte = {
  inicio: { t: 1.6 },
  final: { t: 9.3 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { x: xs, l, D, ys, h1, A, x0 } = PA, ht = 168, W = 519, L = lamina(svg, { x: 0, y: 0, w: W, h: ht, r: 8 }), agua = traza(capa, null, 'fo-agua'), S = traza(capa, null, 'fo-superficie'), F = d => [[(d - x0) / l, 1], [(2 * xs - d - x0) / l, 1 / 3], [(xs - x0) / l + (d - xs) / (l / 2), 4 / 3]], y2 = ys + h1 / 4;
    tierra(capa, `M0 ${ys + h1}H${xs}V${y2}H${W}V463H0Z`); const tren = u => (u > 0 && u < 2 ? Math.sin(TAU * u) * Math.sin(PI * u / 2) ** .5 : 0), sube = (x, t) => { const q = F(x), c = t / T; return x < xs ? tren(c - q[0][0]) + tren(c - q[1][0]) / 3 : tren(c - q[2][0]) * 4 / 3; };
    L.campo(1, (q, n, cada) => { const a = [0, 1, 2].map(() => ({ U: new Float32Array(n), P: new Float32Array(n), n: 2 })); q.Z = new Uint8Array(n); q.trenes = a; cada((i, x) => { F(x).forEach(([u, p], j) => { a[j].U[i] = u; a[j].P[i] = (x < xs) === (j < 2) ? p : 0; }); q.Z[i] = x < xs ? 0 : CAPAS - 1; }); });
    const f1 = sobre(capa, 'tz-flecha', 14), f2 = sobre(capa, 'tz-flecha', 14), n1 = rotulo(capa, 0, ht + 33, 'reflexión', LEE + ' ' + ACENTO), n2 = rotulo(capa, 0, ht + 33, 'refracción', LEE + ' ' + ACENTO), llega = (xs - x0) / l * T + T;
    return {
      pinta: ({ t }) => {
        L.pinta(t / T); const Q = []; for (let x = 0; x <= W; x += 3) Q.push([x, ys - A * sube(Math.min(x, W), t)]); pon(S, { d: camino(...Q) }); pon(agua, { d: `${camino(...Q)}V${y2}H${xs}V${ys + h1}H0Z` });
        const o = va(t, llega + 1.2, llega + 2) * (1 - va(t, D - .9, D - .2)), v = l / T, a = xs - (t - llega) * v, b = xs + (t - llega) * v / 2; f1(clamp(a, 60, 210) + 26, ht / 2, clamp(a, 60, 210) - 26, ht / 2); f1.ver(o); f2(clamp(b, 300, 480) - 13, ht / 2, clamp(b, 300, 480) + 13, ht / 2); f2.ver(o); pon(n1, { x: r1(clamp(a, 60, 210)) }); pon(n2, { x: r1(clamp(b, 330, 460)) }); claro(n1, o); claro(n2, o);
      },
      corre: vuelve(D)
    };
  }
};

/* ---------- Lo que cabe en un segundo ----------
   La fuente da 4 crestas en 1 s. Donde la onda va a 40 cm/s, ocupan 40 cm; donde va a 20 cm/s, 20 cm. Aquí 11 unidades son 1 cm, y 1 s dura 6. */
const SG = { x0: 34, k: 11, y: [66, 288], h: 92, D: 10.2 };
const segundo = {
  inicio: { t: 0, v: 20 },
  final: { t: 7 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { x0, k, y, h, D } = SG, W = 519 - x0, F = y.map((Y, i) => { const L = lamina(svg, { x: x0, y: Y, w: W, h, r: 6, paso: 1.5 }); return { L, Y, g: grupo(capa), c: cota(capa, { letra: ACENTO, dy: 26 }), d: cota(capa, { letra: LEE, dy: -10 }), n: Array.from({ length: 4 }, (_, j) => rotulo(capa, 0, Y + h / 2 + 8, String(j + 1), 'fo-cuenta')), i }; });
    for (const Y of y) circulo(capa, x0, Y + h / 2, 7, 'fo-fuente'); const reloj = grupo(capa, 500, 20); circulo(reloj, 0, 0, 17, 'fo-reloj'); const sector = traza(reloj, null, 'fo-reloj__va'); rotulo(capa, 474, 28, '1 s', LEE, izq);
    const pone = v => ({ v: Math.round(imana(clamp(v, 8, 40), [10, 20, 40], 1.3)) });
    return {
      pinta: ({ t, v }) => {
        const u = clamp(t / (4 * T), 0, 1), z = Math.min(entre(t, 0, .3), 1 - entre(t, D - .5, D)), a = u * TAU; pon(sector, { d: u > .999 ? 'M0 -14A14 14 0 1 1 -.01 -14Z' : u > .002 ? `M0 0V-14A14 14 0 ${u > .5 ? 1 : 0} 1 ${r2(14 * Math.sin(a))} ${r2(-14 * Math.cos(a))}Z` : null });
        F.forEach(({ L, Y, c, d, n, i }) => {
          const w = i ? v : 40, l = w / 4 * k; L.campo(w, (q, N, cada) => { const U = new Float32Array(N), P = new Float32Array(N).fill(1); q.trenes = [{ U, P, n: 4, plana: 1 }]; q.Z = new Uint8Array(N).fill(Math.round(Math.min(1, (1 - w / 40) * 1.4) * (CAPAS - 1))); cada((j, x) => { U[j] = (x - x0) / l; }); }); L.pinta(u * 4);
          const X = x0 + u * 4 * l, o = va(t, 4 * T + .2, 4 * T + .8) * z; d(x0, Y - 12, X, Y - 12, u > .06 ? `${num(w * u, 0)} cm` : ''); c(x0 + 1.75 * l, Y + h + 12, x0 + 2.75 * l, Y + h + 12, i ? 'λ_2' : 'λ_1'); claro(c.g, o); n.forEach((q, j) => { pon(q, { x: r1(x0 + (3.75 - j) * l) }); claro(q, o); });
        });
      },
      corre: ({ t, q }, seg) => (q ? null : { t: r5((t + seg) % D) }),
      asas: [{ nombre: 'La segunda rapidez', en: ({ v }) => [x0 + v * k, y[1] - 12], r: 11, toma: () => ({ q: 1, t: 4 * T + 1 }), suelta: () => ({ q: 0 }), dicho: ({ v }) => `a ${v} cm/s, λ mide ${num(v / 4, 2)} cm`, mueve: (e, x) => pone((x - x0) / k), pasa: ({ v }, d) => ({ ...pone(v + d * 2), t: 4 * T + 1 }) }]
    };
  },
  dice: ({ v }) => ({ v: String(v), l: num(v / 4, 2) }),
  todos: e => [{ ...e, v: 22 }]
};

/* ---------- Las olas llegan casi derechas ----------
   La playa sube parejo: cerca de la orilla el agua es más baja y la ola va más lento, con la raíz de lo hondo. A lo largo de la playa, las
   crestas siguen igual de separadas; hacia la orilla, cada vez más juntas: por eso giran. */
const PL = { W: 519, H: 440, l: 78 };
const playa = {
  inicio: { t: 0, a: 48 },
  final: {},
  caja: () => [0, 0, 519, 440],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { W, H, l } = PL, I = IL['fenomenos-playa'], yo = I.orilla * H / I.de[1], L = lamina(svg, { x: 0, y: 0, w: W, h: H, paso: 1.5, tono: 'espuma', r: 8, fondo: 'fenomenos-playa' }), M = Math.round(yo), lam = d => l * Math.sqrt(clamp(d / yo, .004, 1)); let fase = null, corre_ = null, hecho = null;
    // Desde la orilla (d = 0) hacia adentro: cuánto cambia la fase y cuánto se corre un rayo.
    const cuentas = a => { if (hecho === a) return; hecho = a; const s0 = Math.sin(a / GR) / l; fase = new Float32Array(M + 2); corre_ = new Float32Array(M + 2); for (let d = 1; d <= M + 1; d++) { const q = lam(d - .5), kx = Math.min(s0 * q, .999), c = Math.sqrt(1 - kx * kx); fase[d] = fase[d - 1] + c / q; corre_[d] = corre_[d - 1] + kx / c; } };
    const rayo = traza(capa, null, 'fo-rayo'), X0 = 262, pone = a => ({ a: Math.round(clamp(a, -58, 58)) });
    return {
      pinta: ({ t, a }) => {
        cuentas(a); L.campo(a, (q, n, cada) => { q.A = new Float32Array(n); q.B = new Float32Array(n); const kx = Math.sin(a / GR) / l; cada((i, x, y) => { const d = clamp(yo - y, 0, M), j = Math.floor(d), f = mezcla(fase[j], fase[Math.min(j + 1, M + 1)], d - j), u = kx * (x - X0) - f, F = suaviza(d, 3, 22) * (1 + .22 * (1 - d / yo)); q.A[i] = F * Math.cos(TAU * u); q.B[i] = F * Math.sin(TAU * u); }); }); L.pinta(t / T);
        const P = []; for (let y = 34; y <= yo - 16; y += 6) { const d = Math.round(yo - y); P.push([X0 - corre_[d], y]); } pon(rayo, { d: camino(...P) });
      },
      corre: vuelve(T * 40),
      asas: [{ nombre: 'De dónde vienen las olas', en: ({ a }) => { cuentas(a); return [X0 - corre_[Math.round(yo - 34)], 34]; }, r: 12, dicho: ({ a }) => `en lo hondo llegan inclinadas ${Math.abs(a)} grados`, mueve: (e, x) => { let m = -58, b = 1e9; for (let a = -58; a <= 58; a++) { cuentas(a); const d = Math.abs(X0 - corre_[Math.round(yo - 34)] - x); if (d < b) { b = d; m = a; } } return pone(m); }, pasa: ({ a }, d) => pone(a - d * 4) }]
    };
  }
};

/* ---------- Una pared con una abertura ----------
   La onda llega derecha, desde arriba. Cada pedacito de la abertura suma la suya: si la abertura cambia, sólo se agregan o se quitan los de la
   orilla. */
function rendija(svg, { yp, cx, l, ...q }) {
  const L = lamina(svg, q), k = TAU / l, d = Math.min(2, l / 6);
  return Object.assign(L, { abre: a => L.campo(a, (c, N, cada) => {
    hankel(); const n = Math.round(a / 2 / d), K = k * d / 2;
    if (!c.R) { for (const z of ['R', 'I', 'A', 'B', 'X', 'Y']) c[z] = new Float32Array(N); c.n = 0; cada((i, x, y) => { c.X[i] = x - cx; c.Y[i] = y - yp; }); }
    for (let j = Math.min(c.n, n); j < Math.max(c.n, n); j++) { const s = n > c.n ? 1 : -1, p = (j + .5) * d; for (let i = 0; i < N; i++) { if (c.Y[i] < 0) continue; const z = Math.max(1, c.Y[i]); for (let e = -1; e < 2; e += 2) { const u = c.X[i] + e * p, r = Math.sqrt(u * u + z * z), m = Math.min(HK.n - 1, k * r / HK.d | 0), g = s * z / r; c.R[i] += HJ[m] * g; c.I[i] += HY[m] * g; } } }
    c.n = n; for (let i = 0; i < N; i++) { const u = k * c.Y[i]; c.A[i] = u < 0 ? Math.cos(u) : -c.I[i] * K; c.B[i] = u < 0 ? Math.sin(u) : c.R[i] * K; }
  }) });
}
const pared = (p, x0, x1, a, cx, y, g = 9) => { const P = [recta(p, x0, y - g / 2, 1, g, 'fo-muro'), recta(p, 0, y - g / 2, 1, g, 'fo-muro')]; const abre = a => { pon(P[0], { width: r1(cx - a / 2 - x0) }); pon(P[1], { x: r1(cx + a / 2), width: r1(x1 - cx - a / 2) }); }; abre(a); return abre; };

/* ---------- La entrada del puerto ---------- */
const RO = { W: 519, H: 463, l: 56, yp: 172, a: 92, cx: 262, g: 54 };
const rompeolas = {
  inicio: { t: 0, x: 104, y: 330 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { W, H, l, yp, a, cx, g } = RO, L = rendija(svg, { x: 0, y: 0, w: W, h: H, yp, cx, l, paso: 2.5, r: 8 }), n = 'fenomenos-escollera', I = IL[n].de, w = I[0] * g / I[1];
    const id = unico('fo-mar'); recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, 0, W, H); const E = crea('g', { 'clip-path': `url(#${id})` }, capa); ilustra(E, n, cx - a / 2 - w, yp - g / 2, w); const D = crea('g', { transform: `translate(${r1(cx + a / 2 + w)} 0) scale(-1 1)` }, E); ilustra(D, n, 0, yp - g / 2, w);
    const m = 'fenomenos-lancha', B = IL[m].de, h = 92, b = grupo(capa), z = crea('g', {}, b); ilustra(z, m, -h * B[0] / B[1] / 2, -h / 2, h * B[0] / B[1]);
    const pone = (x, y) => ({ x: Math.round(clamp(x, 40, W - 40)), y: Math.round(clamp(y, yp + g / 2 + 50, H - 50)) });
    return {
      pinta: ({ t, x, y }) => { L.abre(a); L.pinta(t / T); const f = (X, Y) => { const [A, B2] = L.lee(X, Y); return A * Math.cos(TAU * t / T) + B2 * Math.sin(TAU * t / T); }; lleva(b, x, y, 14 + 5 * (f(x + 12, y) - f(x - 12, y))); pon(z, { transform: `scale(${r5(1 + .055 * f(x, y))})` }); },
      corre: ({ t }, seg) => ({ t: r5((t + seg) % (T * 40)) }),
      asas: [{ nombre: 'La lancha', en: ({ x, y }) => [x - 16, y + 60], r: 11, zona: { x: -22, y: -112, width: 80, height: 132 }, dicho: () => 'la lancha sube y baja con las olas que rodean la escollera', mueve: (e, x, y) => pone(x + 16, y - 60), pasa: ({ x, y }, d, k) => (tecla(k) === 'y' ? pone(x, y - d * 14) : pone(x + d * 14, y)) }]
    };
  }
};

/* ---------- Angosta y ancha ---------- */
const aberturas = {
  inicio: { t: 0 },
  caja: () => [0, 0, 960, 344],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const l = 40, w = 466, h = 300, yp = 92, P = [1, 6].map((n, i) => { const x = i * (w + 28), cx = x + w / 2, a = n * l, L = rendija(svg, { x, y: 0, w, h, yp, cx, l, paso: 2.5, r: 8 }); pared(capa, x, x + w, a, cx, yp); rotulo(capa, cx, h + 34, n > 1 ? 'abertura: 6λ' : 'abertura: λ', LEE + ' fo-ancho'); return { L, a }; });
    return { pinta: ({ t }) => P.forEach(({ L, a }) => { L.abre(a); L.pinta(t / T); }), corre: vuelve(T * 40) };
  }
};
// La misma, y la abertura se mueve con el dedo.
const AB = { l: 40, yp: 116, cx: 259.5, W: 519, H: 463 };
const abertura_ = {
  inicio: { t: 0, n: 8 },
  final: { n: 1 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { l, yp, cx, W, H } = AB, L = rendija(svg, { x: 0, y: 0, w: W, h: H, yp, cx, l, paso: 3, r: 8 }), P = pared(capa, 0, W, l, cx, yp, 11), n_ = rotulo(capa, cx, yp + 6, '', LEE + ' fo-sobre-agua'), pone = n => ({ n: r2(imana(clamp(n, .5, 11), [1, 2, 3, 4, 6, 8], .12)) });
    return {
      pinta: ({ t, n }) => { const a = n * l; L.abre(r1(a)); L.pinta(t / T); P(a); escribe(n_, `${num(n, 1) === '1' ? '' : num(n, 1)}λ`); pon(n_, { y: a > 74 ? yp + 7 : yp - 18 }); },
      corre: ({ t }, seg) => ({ t: r5((t + seg) % (T * 40)) }),
      asas: [{ nombre: 'La abertura', en: ({ n }) => [cx + n * l / 2, yp], r: 11, dicho: ({ n }) => `la abertura mide ${num(n, 1)} veces λ`, mueve: (e, x) => pone(Math.abs(x - cx) * 2 / l), pasa: ({ n }, d) => pone(n + d * .5) }]
    };
  },
  guion: { de: () => 8, pone: n => ({ n: r5(n) }), pasos: [[8, 0, 2200], [1, 7000, 300]] }
};

/* ---------- Detrás de una puerta ----------
   El cuarto visto desde arriba, a escala: 100 unidades son 1 m, y la puerta mide 0.85 m. La luz no se dibuja en ondas: a esta escala, sus
   crestas irían a menos de una diezmilésima de unidad. */
const PU = { a: 85, yp: 92, cx: 112, W: 300, H: 300 };
const puerta = {
  inicio: { t: 0, ver: 'grave' },
  caja: () => [0, 0, 300, 300],
  arma: (capa, { ver: v }, modo, svg) => {
    limpia(svg); const { a, yp, cx, W, H } = PU, g = grupo(capa); let L = null;
    if (v === 'luz') { recta(g, 0, 0, W, H, 'fo-piso', { rx: 6 }); traza(g, `M0 0H${W}V${yp}H${cx + a / 2}V${H}H${cx - a / 2}V${yp}H0Z`, 'fo-luz'); } else L = rendija(svg, { x: 0, y: 0, w: W, h: H, yp, cx, l: v === 'grave' ? 100 : 10, paso: v === 'grave' ? 3 : 1, tono: 'sonido', r: 6, piso: 1 });
    pared(capa, 0, W, a, cx, yp, 10); persona(capa)(244, 214, -42);
    return { pinta: ({ t }) => { if (L) { L.abre(a); L.pinta(t / T); } }, corre: L ? vuelve(T * 40) : null };
  }
};

/* ---------- Lo que oímos es un intervalo ----------
   Abajo, la recta: de 20 a 20,000 Hz, y cada marca es diez veces la anterior. Arriba, la misma puerta: el sonido la rodea bien hasta 400 Hz. */
const IN = { x0: 34, x1: 485, y: 386, a: 85, yp: 62, cx: 200, W: 519, H: 268 };
const intervalo = {
  inicio: { t: 0, f: 340 },
  final: { f: 400 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { x0, x1, y, a, yp, cx, W, H } = IN, D = (x1 - x0) / 3, X = f => x0 + Math.log10(f / 20) * D;
    const haz = traza(capa, `M0 0H${W}V${yp}H${cx + a / 2}L${cx + a / 2 + 6} ${H}H${cx - a / 2 - 6}L${cx - a / 2} ${yp}H0Z`, 'fo-haz'), L = lamina(svg, { x: 0, y: 0, w: W, h: H, paso: 2.5, tono: 'sonido', r: 8, piso: 1 }); pared(capa, 0, W, a, cx, yp, 10);
    const n = 'fenomenos-escucha', I = IL[n], R = 62, C = [420, 176], id = unico('fo-ojo'), k = .37; circulo(crea('clipPath', { id }, crea('defs', {}, capa)), ...C, R); circulo(capa, ...C, R, 'fo-ojo__fondo'); ilustra(crea('g', { 'clip-path': `url(#${id})` }, capa), n, C[0] - I.oreja[0] * k + 2, C[1] - I.oreja[1] * k + 4, I.de[0] * k); circulo(capa, ...C, R, 'fo-ojo');
    linea(capa, x0, y, x1, y, 'fo-recta'); linea(capa, X(20), y, X(400), y, 'fo-recta fo-recta--bien'); for (const f of [20, 200, 2000, 20000]) { linea(capa, X(f), y - 9, X(f), y + 9, 'fo-marca'); rotulo(capa, X(f), y + 34, f === 20000 ? '20,000 Hz' : miles(f), NUM, f === 20 ? { 'text-anchor': 'start', x: x0 - 8 } : f === 20000 ? { 'text-anchor': 'end', x: x1 + 14 } : {}); }
    linea(capa, X(400), y - 15, X(400), y + 15, 'fo-marca fo-marca--bien'); rotulo(capa, X(400), y + 60, '400', LEE + ' ' + ACENTO); const nf = rotulo(capa, 0, y - 32, '', LEE + ' ' + ACENTO), nl = rotulo(capa, 14, H - 16, '', LEE, der);
    const pone = f => { const q = imana(clamp(Math.log10(f / 20), 0, 3), [Math.log10(20), 1, 2, 3], .03), v = 20 * 10 ** q; return { f: v < 100 ? Math.round(v) : +v.toPrecision(3) }; };
    return {
      pinta: ({ t, f }) => {
        const l = 34000 / f, fino = l < 7; claro(haz, fino ? .85 : 0);
        L.campo(f, (c, N, cada) => { c.A = c.A || new Float32Array(N); c.B = c.B || new Float32Array(N); if (fino) { c.A.fill(0); c.B.fill(0); return; } const F = abertura(cx - a / 2, cx + a / 2, yp, l); cada((i, x, Y) => { if (Y < yp) { const u = (Y - yp) / l; c.A[i] = Math.cos(TAU * u); c.B[i] = Math.sin(TAU * u); } else [c.A[i], c.B[i]] = F(x, Y); }); });
        L.pinta(t / T); escribe(nf, `${miles(f)} Hz`); pon(nf, { x: r1(clamp(X(f), 62, 440)) }); escribe(nl, `λ = ${l >= 1000 ? num(l / 100, 0) : l >= 10 ? num(l / 100, 2) : num(l / 100, 3)} m`);
      },
      corre: ({ t }, seg) => ({ t: r5((t + seg) % (T * 40)) }),
      asas: [{ nombre: 'La frecuencia', en: ({ f }) => [X(f), y], r: 12, dicho: ({ f }) => `${miles(f)} hertz: ${f <= 400 ? 'rodea bien la puerta' : 'casi no la rodea'}`, mueve: (e, x) => pone(20 * 10 ** ((x - x0) / D)), pasa: ({ f }, d) => pone(f * 10 ** (d * .05)) }]
    };
  },
  guion: { de: () => Math.log10(20), pone: v => ({ f: +(20 * 10 ** v).toPrecision(3) }), pasos: [[Math.log10(20), 0, 2800], [2, 3600, 2600], [Math.log10(20), 3000, 1600], [Math.log10(5), 1600, 2000], [Math.log10(20), 1600, 300]] }
};

/* ---------- Del aire al agua ----------
   Crestas que bajan: cada una que llega al agua sigue adelante, más rápido. Los dos puntos se prenden cuando pasa una cresta: siempre a la
   vez. Lo escrito va a la izquierda de las crestas, para que ninguna lo cruce. */
const AG = { ya: 190, l1: 38, W: 519, H: 463, x: 206 };
const alagua = {
  inicio: { t: 0 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { ya, l1, W, H, x } = AG, l2 = l1 * 1500 / 340, G = escena(capa, W, 0, H); recta(G, 0, ya, W, H - ya, 'fo-alberca'); const A = Array.from({ length: 6 }, () => linea(G, x, 0, W, 0, 'fo-cresta')), B = Array.from({ length: 3 }, () => linea(G, x, 0, W, 0, 'fo-cresta')); linea(G, 0, ya, W, ya, 'fo-superficie');
    const pt = [[362, 2.5 * l1], [362, ya + l2 / 2]].map(([x, y]) => ({ o: circulo(capa, x, y, 13, 'fo-late'), c: circulo(capa, x, y, 9, 'fo-oye') }));
    rotulo(capa, 14, 32, 'aire', LEE, der); rotulo(capa, 14, ya + 36, 'agua', LEE, der); const f = [flecha(capa, 'tz-flecha', 14), flecha(capa, 'tz-flecha', 14)]; f[0](24, 54, 24, 54 + 36); f[1](24, ya + 60, 24, ya + 60 + 36 * 1500 / 340); rotulo(capa, 40, 80, '340 m/s', ACENTO, der); rotulo(capa, 40, ya + 108, '≈ 1,500 m/s', ACENTO, der);
    const c = cota(capa, { letra: ACENTO, lado: -1, dx: 12 }); c(x - 14, 3 * l1, x - 14, 4 * l1, 'λ_1'); const d = cota(capa, { letra: ACENTO, lado: -1, dx: 12 }); d(x - 14, ya + l2 * .4, x - 14, ya + l2 * 1.4, 'λ_2');
    return {
      pinta: ({ t }) => {
        const u = t / T % 1; A.forEach((q, i) => { const y = (i + u) * l1; ver(q, y < ya); pon(q, { y1: r2(y), y2: r2(y) }); }); B.forEach((q, i) => { const y = ya + (i + u) * l2; pon(q, { y1: r2(y), y2: r2(y) }); });
        const z = ((u - .5) % 1 + 1) % 1; pt.forEach(({ o, c: k }) => { pon(o, { r: r2(9 + 20 * z), opacity: r2(Math.max(0, .9 - 1.5 * z)) }); k.classList.toggle('es-cresta', z < .16); });
      },
      corre: vuelve(T * 40)
    };
  }
};

/* ---------- El eco ---------- */
const EC = { b: [149, 228], xb: 472, l: 74, T: .883, D: 9.2, h: 330 };
const eco = {
  inicio: { t: .2 },
  final: { t: 5.9 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { b: [bx, by], xb, l, T: T1, D, h } = EC, L = lamina(svg, { x: 120, y: 20, w: xb - 120, h: 430, tono: 'sonido' }), I = IL['ondas-grita'], k = h / I.de[1], q = 'fenomenos-barda', J = IL[q].de;
    L.campo(1, (c, N, cada) => { const a = [0, 1].map(() => ({ U: new Float32Array(N), P: new Float32Array(N), n: .5 })); c.trenes = a; cada((i, x, y) => { [[x - bx, 1], [2 * xb - x - bx, .96]].forEach(([dx, p], j) => { const r = Math.hypot(dx, y - by), g = Math.abs(Math.atan2(y - by, dx)); a[j].U[i] = r / l; a[j].P[i] = p * 1.7 * fuerza(r / l * .22) * (1 - suaviza(g, .2, .46)) * suaviza(r, 12, 40); }); }); });
    ilustra(capa, 'ondas-grita', bx - I.boca[0] * k, by - I.boca[1] * k, I.de[0] * k); ilustra(capa, q, xb, by - I.boca[1] * k, h * J[0] / J[1]);
    return { pinta: ({ t }) => L.pinta(t / T1, null, Math.min(1, entre(t, D, D - .6))), corre: vuelve(D) };
  }
};

/* ---------- Casi todo rebota, casi todo pasa ----------
   Cada punto es una parte igual de la energía: arriba son mil y pasa uno; abajo, cien, y regresan cuatro. */
const CS = { D: 8 };
const casi = {
  inicio: { t: 0 },
  final: { t: 6 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { D } = CS, ya = 148, s = 6.3, x0 = 196, W = 519; recta(capa, 0, ya, W, 84, 'fo-alberca', { rx: 4 }); linea(capa, 0, ya, W, ya, 'fo-superficie');
    let d = ''; for (let j = 0; j < 20; j++) for (let i = 0; i < 50; i++) if (j * 50 + i !== 960) d += `M${r1(x0 + i * s)} ${r1(8 + j * s)}h0`; const mil = grupo(capa); traza(mil, d, 'fo-puntos'); const I = IL['ondas-grita'].de; ilustra(capa, 'ondas-grita', 60, ya - 140, 140 * I[0] / I[1]);
    const z = [x0 + 10 * s, 8 + 19 * s], J = IL['densidad-buza'].de; ilustra(capa, 'densidad-buza', 6, ya + 14, 56 * J[0] / J[1]); const uno = circulo(capa, ...z, 3, 'fo-pasa'); rotulo(capa, 506, ya + 52, 'pasa 1 de 1,000', LEE + ' ' + ACENTO, izq);
    // La luz y el vidrio.
    const yv = 262, h = 150, xv = 306, q = 14.4, K = IL['luz-linterna'].de; ilustra(capa, 'luz-linterna', 0, yv + h / 2 - 22, 44 * K[0] / K[1]); const R = [[0, 1], [0, 4], [0, 6], [0, 8]], R_ = R.map(([i, j]) => `${i},${j}`), G = escena(capa, W, yv - 10, yv + h + 10); let c = ''; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (!R_.includes(`${i},${j}`)) c += `M${r1(i * q)} ${r1(j * q)}h0`;
    const cien_ = grupo(G); traza(cien_, c, 'fo-puntos fo-puntos--luz'); const cuatro_ = R.map(() => circulo(G, 0, 0, 5, 'fo-pasa')); recta(capa, xv, yv - 8, 12, h + 12, 'fo-vidrio', { rx: 2 }); rotulo(capa, 506, yv + h + 40, 'rebotan 4 de 100', LEE + ' ' + ACENTO, izq);
    const yj = yv + (h - 9 * q) / 2;
    return {
      pinta: ({ t }) => {
        const o = seVe(t, D, .5), u = va(t, .6, 3.6); pon(uno, { cx: r1(mezcla(z[0], 272, u)), cy: r1(mezcla(z[1], ya + 45, u)), r: r1(mezcla(3, 7, u)) }); claro(uno, o);
        const X = 140 + entre(t, .5, 5.7) * 242, y = j => yj + j * q; lleva(cien_, X, yj); claro(cien_, o); cuatro_.forEach((n, i) => { const x = X + R[i][0] * q; pon(n, { cx: r1(x < xv - 5 ? x : 2 * (xv - 5) - x), cy: r1(y(R[i][1])) }); claro(n, o); });
      },
      corre: vuelve(D)
    };
  }
};

/* ---------- El mismo compás ----------
   Un corcho en cada estanque y, junto, lo que ha subido y bajado: las crestas quedan igual de separadas en los cuatro. */
const compas = {
  inicio: { t: 0 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const w = 132, h = 96, X0 = 158, W = 519, v = 64, F = [['rebota', .3, .3], ['desvia', .5, .74], ['rodea', .5, .72], ['suma', .5, .66]].map(([n, a, b], i) => {
      const y = i * 119 + 4, q = tanque(capa, svg, n, { x: 0, y, w, h, l: n === 'desvia' ? 25 : 18, paso: 1, r: 5 }); let m = null, z = -9; for (let X = a * w - 14; X <= a * w + 14; X++) for (let Y = y + b * h - 14; Y <= y + b * h + 14; Y++) { const s = q.sube(X, Y), c = s.a - 3 * Math.abs(s.b); if (c > z) { z = c; m = { X, Y, a: s.a }; } }
      const G = escena(capa, W, y - 6, y + h + 6), c = traza(G, null, 'fo-traza'), k = grupo(capa); ilustra(k, 'ondas-corcho', -9, -6.6, 18); return { q, m, y: y + h / 2, c, k };
    }), M = Array.from({ length: 6 }, () => linea(capa, 0, 0, 0, 463, 'fo-guia')); F.forEach(({ c }) => c.parentNode.parentNode.append(c.parentNode)); F.forEach(({ k }) => capa.append(k));
    return {
      pinta: ({ t }) => {
        F.forEach(({ q, m, y, c, k }) => { q.pinta(t); const P = []; for (let x = X0; x <= W; x += 3) P.push([x, y - 34 * m.a * Math.cos(TAU * (t - (x - X0) / v) / T)]); pon(c, { d: camino(...P) }); lleva(k, m.X, m.Y); pon(k.firstChild, { transform: `scale(${r2(1 + .16 * m.a * Math.cos(TAU * t / T))})` }); });
        M.forEach((n, i) => { const x = X0 + (i + t / T % 1) * v * T; ver(n, x < W - 2); pon(n, { x1: r1(x), x2: r1(x) }); });
      },
      corre: vuelve(T * 40)
    };
  }
};

/* ---------- Dos fuentes ----------
   Una persona y una bocina, vistas desde arriba y a su tamaño. «k»: cuántas unidades mide 1 m. */
const persona = (p, k = 100) => { const n = 'fenomenos-persona-arriba', I = IL[n], q = k * .52 / I.de[0], g = grupo(p); ilustra(g, n, -I.cabeza[0] * q, -I.cabeza[1] * q, I.de[0] * q); return (x, y, giro) => lleva(g, x, y, giro); };
const bafle = (p, x, y, giro, w) => { const n = 'fenomenos-bocina-arriba', I = IL[n], q = w / I.de[0], g = grupo(p); ilustra(g, n, -I.frente[0] * q, -I.frente[1] * q, w); lleva(g, x, y, giro); return g; };
// El campo de dos fuentes que golpean a la vez.
const dos = (F1, F2, l, m = .95) => (c, N, cada) => { c.A = new Float32Array(N); c.B = new Float32Array(N); cada((i, x, y) => { for (const [a, b] of [F1, F2]) { const d = Math.hypot(x - a, y - b) / l, k = fuerza(d) * m; c.A[i] += k * Math.cos(TAU * d); c.B[i] += k * Math.sin(TAU * d); } }); };
const lejos = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
/* Las dos golpean el agua 4 veces por segundo, a 20 cm una de otra; λ = 10 cm. Aquí 8.6 unidades son 1 cm. */
const FU = { k: 8.6, x: 238, y: 66, W: 519, H: 463 };
const fuentes = {
  inicio: { t: 0, x: 8.125, y: 29.94 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { k, x: x0, y: y0, W, H } = FU, l = 10 * k, L = lamina(svg, { x: 0, y: 0, w: W, h: H, paso: 2.5, r: 8 }), F = [-10, 10].map(a => [x0 + a * k, y0]), en = (x, y) => [x0 + x * k, y0 + y * k]; L.campo(1, dos(...F, l));
    // Las líneas quietas: en cada una, la diferencia de los caminos no cambia. Son hipérbolas.
    const id = unico('fo-estanque'); recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, 0, W, H, null, { rx: 8 }); const G = crea('g', { 'clip-path': `url(#${id})` }, capa); for (const D of [5, 15]) for (const s of [-1, 1]) { const a = D / 2, b = Math.sqrt(100 - a * a), P = []; for (let u = -1.6; u <= 3.4; u += .08) P.push(en(s * a * Math.cosh(u), b * Math.sinh(u))); traza(G, camino(...P), 'fo-quieta'); }
    const R = F.map(() => linea(capa, 0, 0, 0, 0, 'fo-camino fo-camino--agua')), sobra = linea(capa, 0, 0, 0, 0, 'fo-camino fo-camino--sobra'), n = F.map(() => rotulo(capa, 0, 0, '', LEE + ' fo-sobre-agua')), S = F.map(f => circulo(capa, ...f, 6, 'fo-fuente')), o = circulo(capa, 0, 0, 13, 'fo-late'), p = circulo(capa, 0, 0, 8, 'fo-punto');
    const pone = (x, y) => { let d = [lejos([x, y], [-10, 0]), lejos([x, y], [10, 0])].map(v => imana(v, [15, 20, 25, 30, 35, 40, 45], .5)), X = (d[0] ** 2 - d[1] ** 2) / 40, Y = Math.sqrt(Math.max(0, d[0] ** 2 - (X + 10) ** 2)); if (!Number.isFinite(Y) || Y < 6) [X, Y] = [x, y]; return { x: r5(clamp(X, -25, 30)), y: r5(clamp(Y, 6, 43)) }; };
    return {
      pinta: ({ t, x, y }) => {
        L.pinta(t / T); const P = en(x, y), d = F.map(f => lejos(P, f)), i = d[0] > d[1] ? 0 : 1, D = Math.abs(d[0] - d[1]), u = D / d[i], C = [mezcla(P[0], F[i][0], u), mezcla(P[1], F[i][1], u)];
        F.forEach((f, j) => { const h = j === i ? C : P; pon(R[j], { x1: r1(f[0]), y1: r1(f[1]), x2: r1(h[0]), y2: r1(h[1]) }); const m = .46, q = [mezcla(f[0], P[0], m), mezcla(f[1], P[1], m)]; escribe(n[j], `${num(d[j] / k, 1)} cm`); pon(n[j], { x: r1(q[0] + (j ? 14 : -14)), y: r1(q[1] + 8), ...(j ? der : izq) }); });
        pon(sobra, { x1: r1(C[0]), y1: r1(C[1]), x2: r1(P[0]), y2: r1(P[1]) }); const [A, B] = L.lee(...P), z = A * Math.cos(TAU * t / T) + B * Math.sin(TAU * t / T); pon(p, { cx: r1(P[0]), cy: r1(P[1]), r: r2(8 + 4 * z) }); pon(o, { cx: r1(P[0]), cy: r1(P[1]), r: r2(15 + 5 * z) }); const b = Math.max(0, Math.cos(TAU * t / T)) ** 6; S.forEach(q => pon(q, { r: r2(6 + 3 * b) }));
      },
      corre: ({ t }, seg) => ({ t: r5((t + seg) % (T * 40)) }),
      asas: [{ nombre: 'El punto P', en: ({ x, y }) => en(x, y), r: 11, dicho: ({ x, y }) => { const d = Math.abs(lejos([x, y], [-10, 0]) - lejos([x, y], [10, 0])) / 10; return `la diferencia de caminos es ${num(d, 1)} λ`; }, mueve: (e, X, Y) => pone((X - x0) / k, (Y - y0) / k), pasa: ({ x, y }, d, q) => ({ ...(tecla(q) === 'y' ? { x, y: r5(clamp(y - d, 6, 43)) } : { x: r5(clamp(x + d, -25, 30)), y }) }) }]
    };
  },
  dice: ({ x, y }) => { const d = [lejos([x, y], [-10, 0]), lejos([x, y], [10, 0])].sort((a, b) => b - a), D = d[0] - d[1]; return { cuenta: `${num(d[0], 1)} − ${num(d[1], 1)} = ${num(+num(d[0], 1) - +num(d[1], 1), 1)} cm`, veces: `${num(D / 10, 1)}λ` }; },
  todos: e => [{ ...e, x: 8.3, y: 28.3 }]
};

/* ---------- Dos ondas en línea y su suma ----------
   La segunda bocina se recorre: lo que se atrasa es Δd. La suma se ve a la derecha de las dos. */
const SU = { l: 136, A: 34, x: 208, y: [84, 206, 372] };
const suma = {
  inicio: { t: 0, d: 0 },
  final: { d: .5 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { l, A, x: x0, y } = SU, W = 519, G = escena(capa, W, 0, 463), C = [0, 1, 2].map(i => traza(G, null, `fo-curva${i > 1 ? ' fo-curva--suma' : ''}`)), B = IL['ondas-bocina'].de, h = 74, w = h * B[0] / B[1], bo = [0, 1].map(() => { const g = grupo(capa); ilustra(g, 'ondas-bocina', -w, -h / 2, w); return g; });
    linea(capa, x0, y[2], W, y[2], 'fo-guia'); const c = cota(capa, { letra: ACENTO, dy: 27 }), g1 = linea(capa, 0, y[0] + h / 2 + 4, 0, y[1] + 58, 'fo-guia'), g2 = linea(capa, 0, y[1] + h / 2 + 4, 0, y[1] + 58, 'fo-guia'), q = Array.from({ length: 3 }, () => linea(G, 0, y[0] - A - 8, 0, y[2] + 2 * A + 6, 'fo-guia')); rotulo(capa, x0 - 18, y[2] + 8, 'suma', LEE, izq);
    const pone = d => ({ d: r2(imana(clamp(d, 0, 1.25), [0, .5, 1], .05)) });
    return {
      pinta: ({ t, d }) => {
        const s = [x0, x0 - d * l], f = (x, i) => (x < s[i] ? 0 : A * Math.cos(TAU * (t / T - (x - s[i]) / l))); bo.forEach((g, i) => lleva(g, s[i] + 3 * Math.cos(TAU * t / T), y[i])); [0, 1].forEach(i => { const P = []; for (let x = s[i] + 3; x <= W; x += 3) P.push([x, y[i] - f(x, i)]); pon(C[i], { d: camino(...P) }); }); const P = []; for (let x = x0 + 3; x <= W; x += 3) P.push([x, y[2] - f(x, 0) - f(x, 1)]); pon(C[2], { d: camino(...P) });
        pon(g1, { x1: x0, x2: x0 }); pon(g2, { x1: r1(s[1]), x2: r1(s[1]) }); const v = va(d, .06, .14); c(s[1], y[1] + 58, x0, y[1] + 58, v ? 'Δd' : ''); claro(c.g, v); claro(g1, v); claro(g2, v); q.forEach((n, i) => { const x = x0 + (i + (t / T) % 1) * l; ver(n, x < W - 4); pon(n, { x1: r1(x), x2: r1(x) }); });
      },
      corre: vuelve(T * 40),
      asas: [{ nombre: 'La segunda bocina', en: ({ d }) => [x0 - d * l - w - 16, y[1]], r: 11, zona: { x: -14, y: -44, width: 76, height: 88 }, dicho: ({ d }) => `la diferencia de caminos es ${num(d, 2)} λ`, mueve: (e, x) => pone((x0 - w - 16 - x) / l), pasa: ({ d }, k) => pone(d - k * .1) }]
    };
  },
  dice: ({ d }) => ({ d: num(d, 2), que: d === 0 || d === 1 ? 'se refuerzan' : d === .5 ? 'se cancelan' : '' }),
  guion: { de: () => 0, pone: d => ({ d: r5(d) }), pasos: [[0, 0, 2600], [.5, 3200, 3400], [1, 3200, 3000], [.5, 3000, 300]] }
};

/* ---------- Los audífonos ----------
   El ruido entra por la derecha; el audífono manda la misma onda, volteada, y al oído llega la suma: casi nada. */
const ruido = u => .62 * Math.sin(TAU * u) + .34 * Math.sin(TAU * u * 1.73 + 1.1) + .26 * Math.sin(TAU * u * 2.61 + 2.3);
const audifonos = {
  inicio: { t: 0 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const n = 'fenomenos-audifonos', I = IL[n], k = .72, x0 = 0, y0 = 463 - I.de[1] * k, X0 = 262, W = 519, A = 40, G = escena(capa, W, 0, 463), Y = [70, 214, 366], C = Y.map((_, i) => traza(G, null, `fo-curva${i === 1 ? ' fo-curva--acento' : ''}`)); cortinas(G, W, 0, 463, 26); ilustra(capa, n, x0, y0, I.de[0] * k);
    ['ruido', 'audífono', 'lo que oye'].forEach((s, i) => rotulo(capa, X0 + 2, Y[i] + [70, 70, 48][i], s, LEE + (i === 1 ? ' ' + ACENTO : ''), der));
    return { pinta: ({ t }) => { const f = x => ruido((x - X0) / 104 + t / T * .8), S = [1, -.93, .07]; C.forEach((c, i) => { const P = []; for (let x = X0; x <= W; x += 2.5) P.push([x, Y[i] - A * S[i] * f(x)]); pon(c, { d: camino(...P) }); }); }, corre: ({ t }, seg) => ({ t: r5(t + seg) }) };
  }
};

/* ---------- La energía se acomoda ----------
   Cada fuente sola daría un cuadrito en cada lugar: dos en total. Juntas, lo que falta donde el agua se queda quieta está donde sube más. */
const AC = { l: 62, y1: 236, s: 40, D: 9 };
const acomoda = {
  inicio: { t: 0 },
  final: { t: 5.6 },
  caja: () => [0, 0, 519, 463],
  arma: (capa, e, modo, svg) => {
    limpia(svg); const { l, y1, s, D } = AC, W = 519, F = [[205, 26], [314, 26]], L = lamina(svg, { x: 0, y: 0, w: W, h: y1 + 22, paso: 2.5, r: 8 }); L.campo(1, dos(...F, l)); for (const f of F) circulo(capa, ...f, 5.5, 'fo-fuente');
    // Los cuatro lugares: donde la diferencia de los caminos es media λ, cero, media λ y una λ.
    const donde = q => { let a = 0, b = 260; const g = x => lejos([259.5 + x, y1], F[0]) - lejos([259.5 + x, y1], F[1]) - Math.abs(q) * l; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (g(m) < 0) a = m; else b = m; } return 259.5 + Math.sign(q) * a; }, X = [-.5, 0, .5, 1].map(donde), base = 452, K = X.map(x => { const g = grupo(capa); ilustra(g, 'ondas-corcho', -12, -8.8, 24); linea(capa, x, y1 + 30, x, base - 4 * s - 6, 'fo-guia'); linea(capa, x - s / 2 - 8, base, x + s / 2 + 8, base, 'fo-riel'); return g; });
    const Q = X.flatMap((x, i) => [1, 0].map(j => ({ f: ficha(capa, s - 3), i, j, a: i % 2 ? i : i + 1 })));
    return {
      pinta: ({ t }) => {
        const c = t % (T * 40); L.pinta(c / T); K.forEach((g, i) => { const [A, B] = L.lee(X[i], y1), z = A * Math.cos(TAU * c / T) + B * Math.sin(TAU * c / T); lleva(g, X[i], y1); pon(g.firstChild, { transform: `scale(${r2(1 + .17 * z)})` }); });
        // Cada cuadrito sube, pasa por arriba y se asienta: primero el de encima y luego el otro, sin toparse con nadie.
        const q = t % D, o = seVe(q, D); Q.forEach(({ f, i, j, a }) => { if (a === i) return f(X[i], base - (j + .5) * s, o); const u = entre(q, 1.8 + (1 - j) * 1.1, 3.5 + (1 - j) * 1.1), h = 3 - j, alto = mezcla(mezcla(j, h + .35, va(u, 0, .5)), h, va(u, .8, 1)); f(mezcla(X[i], X[a], va(u, .38, .85)), base - (alto + .5) * s, o); });
      },
      corre: ({ t }, seg) => ({ t: r5(t + seg) })
    };
  }
};

/* ---------- Dos bocinas ----------
   Desde arriba, con las distancias a escala. Lo que cuenta es cuánto más largo es un camino que el otro, no lo que hay entre las bocinas. */
const BO = { k: 62, F: [[118, 96], [242, 96]], x0: 20, y: [402, 438] };
const bocinas = {
  inicio: { x: 2.75, y: 4.684 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { k, F, x0, y } = BO, O = [180, 96], en = (a, b) => [O[0] + a * k, O[1] + b * k], P_ = F.map(() => linea(capa, 0, 0, 0, 0, 'fo-camino')), sobra = linea(capa, 0, 0, 0, 0, 'fo-camino fo-camino--sobra'); for (const f of F) { bafle(capa, f[0], f[1], 180, 32); for (const r of [16, 25]) traza(capa, `M${r1(f[0] - r * .76)} ${r1(f[1] + r * .65)}A${r} ${r} 0 0 0 ${r1(f[0] + r * .76)} ${r1(f[1] + r * .65)}`, 'fo-suena'); } const c = cota(capa, { letra: LEE, dy: -10 }); c(F[0][0], 32, F[1][0], 32, '2 m');
    const per = persona(capa, 100), n = F.map(() => rotulo(capa, 0, 0, '', LEE)), q = 34, T1 = y.map((Y, i) => ({ a: recta(capa, x0, Y - 9, 0, 18, 'fo-cinta', { rx: 2 }), t: rotulo(capa, 0, Y + 8, '', LEE, der), i })), T2 = recta(capa, 0, y[0] - 9, 0, 18, 'fo-cinta fo-cinta--sobra', { rx: 2 }), ns = rotulo(capa, 0, y[0] - 20, '', LEE + ' ' + ACENTO);
    const pone = (x, y) => { let d = [lejos([x, y], [-1, 0]), lejos([x, y], [1, 0])].map(v => imana(v, [2, 3, 4, 5, 6], .09)), X = (d[0] ** 2 - d[1] ** 2) / 4, Y = Math.sqrt(Math.max(0, d[0] ** 2 - (X + 1) ** 2)); if (!Number.isFinite(Y) || Y < 1) [X, Y] = [x, y]; return { x: r5(clamp(X, -2.3, 4.6)), y: r5(clamp(Y, 1.7, X > 1.6 ? 5.4 : 4.2)) }; };
    return {
      pinta: ({ x, y: yy }) => {
        const P = en(x, yy), d = F.map(f => lejos(P, f) / k), i = d[0] > d[1] ? 0 : 1, j = 1 - i, u = (d[i] - d[j]) / d[i], C = [mezcla(P[0], F[i][0], u), mezcla(P[1], F[i][1], u)];
        F.forEach((f, z) => { const h = z === i ? C : P; pon(P_[z], { x1: f[0], y1: f[1], x2: r1(h[0]), y2: r1(h[1]) }); const m = .52, w = [mezcla(f[0], P[0], m), mezcla(f[1], P[1], m)]; escribe(n[z], `${num(d[z], 1)} m`); pon(n[z], { x: r1(w[0] + (z ? 14 : -14)), y: r1(w[1] + 8), ...(z ? der : izq) }); }); pon(sobra, { x1: r1(C[0]), y1: r1(C[1]), x2: r1(P[0]), y2: r1(P[1]) }); per(...P, -Math.atan2(P[0] - O[0], P[1] - O[1]) * GR);
        const l = [Math.max(...d), Math.min(...d)]; T1.forEach(({ a, t, i: z }) => { pon(a, { width: r1(l[1] * q) }); escribe(t, `${num(l[z], 1)} m`); pon(t, { x: r1(x0 + l[z] * q + 12) }); }); pon(T2, { x: r1(x0 + l[1] * q), width: r1((l[0] - l[1]) * q) }); escribe(ns, 'Δd'); pon(ns, { x: r1(x0 + (l[0] + l[1]) / 2 * q) }); claro(ns, entre(l[0] - l[1], .2, .5));
      },
      asas: [{ nombre: 'Tú', en: ({ x, y }) => en(x, y), r: 11, zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ x, y }) => `la diferencia de caminos es ${num(Math.abs(lejos([x, y], [-1, 0]) - lejos([x, y], [1, 0])), 1)} metros`, mueve: (e, X, Y) => pone((X - O[0]) / k, (Y - O[1]) / k), pasa: ({ x, y }, d, z) => (tecla(z) === 'y' ? pone(x, y - d * .2) : pone(x + d * .2, y)) }]
    };
  }
};

/* ---------- La bocina junto a la alberca ----------
   A escala: 35.5 unidades son 1 m. En el aire, una cresta cada 1.36 m; en el agua, una cada 6 m. Salen a la vez. */
const AL = { k: 35.5, y: 196 };
const alberca = {
  inicio: { t: 0, m: 0 },
  caja: () => [0, 2, 519, 374],
  arma: capa => {
    const { k, y } = AL, n = 'fenomenos-alberca', I = IL[n], q = 519 / I.de[0], x0 = I.agua[0] * q, x1 = I.agua1[0] * q, Y = y - I.agua[1] * q, y1 = Y + I.agua1[1] * q, piso = Y + I.piso[1] * q, l = [1.36 * k, 6 * k]; ilustra(capa, n, 0, Y, 519);
    const G = escena(capa, 519, 0, y), A = Array.from({ length: 12 }, () => linea(G, 0, 40, 0, y - 3, 'fo-cresta')), id = unico('fo-agua'); recta(crea('clipPath', { id }, crea('defs', {}, capa)), x0, y, x1 - x0, y1 - y); const H = crea('g', { 'clip-path': `url(#${id})` }, capa), B = Array.from({ length: 4 }, () => linea(H, 0, y, 0, y1, 'fo-cresta fo-cresta--agua')); cortinas(G, 519, 0, y, 30);
    const b = 'fenomenos-bocina-lado', J = IL[b].de, h = 1.15 * k; ilustra(capa, b, x0 - h * J[0] / J[1] - 2, piso - h, h * J[0] / J[1]); const xs = x0, c = cota(capa, { letra: ACENTO + ' fo-grande', dy: -10 }), d = cota(capa, { letra: ACENTO + ' fo-grande', dy: 30 });
    return {
      pinta: ({ t, m }) => {
        const u = t / T; A.forEach((a, i) => { const x = xs + (i + u % 1) * l[0]; ver(a, x < 519); pon(a, { x1: r1(x), x2: r1(x) }); }); B.forEach((a, i) => { const x = xs + (i + u % 1) * l[1]; pon(a, { x1: r1(x), x2: r1(x) }); });
        c(xs + 2 * l[0], 30, xs + 3 * l[0], 30, m ? 'λ_1 = 1.36 m' : 'λ_1'); d(xs + l[1] * .25, y1 + 42, xs + l[1] * 1.25, y1 + 42, m ? 'λ_2 ≈ 6 m' : 'λ_2');
      },
      corre: vuelve(T * 40)
    };
  }
};

/* ---------- En el patio ----------
   A escala: 75 unidades son 1 m; λ = 0.8 m, 60 unidades. Cada camino es una cinta: oscura, cresta; clara, valle. Las dos salen a la vez, y al
   llegar a ti una trae cresta cuando la otra trae valle. */
const PT = { P: [424, 384], F: [[424, 84], [64, 234]], l: 60 };
const patio = {
  inicio: { t: 0, m: 0 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { P, F, l } = PT, w = 17, S = F.map(f => { const L = lejos(f, P), a = Math.atan2(P[1] - f[1], P[0] - f[0]) * GR, g = grupo(capa); pon(g, { transform: `translate(${f[0]} ${f[1]}) rotate(${r2(a)})` }); recta(g, 0, -w / 2, L, w, 'fo-cinta--valle'); const id = unico('fo-camino'); recta(crea('clipPath', { id }, crea('defs', {}, g)), 0, -w / 2, L, w); const G = crea('g', { 'clip-path': `url(#${id})` }, g), b = Array.from({ length: 8 }, () => recta(G, 0, -w / 2, l / 2, w, 'fo-cinta--cresta')); recta(g, 0, -w / 2, L, w, 'fo-cinta--orilla'); return { L, a, b }; });
    F.forEach((f, i) => bafle(capa, ...f, S[i].a + 90, 46)); persona(capa, 108)(...P, -52); const n = [rotulo(capa, 446, 214, '', LEE, der), rotulo(capa, 226, 372, '', LEE, izq)];
    return { pinta: ({ t, m }) => { S.forEach(({ b }) => b.forEach((q, i) => pon(q, { x: r1((i - 1 + t / T % 1) * l - l / 4) }))); escribe(n[0], m ? '5λ' : '4 m'); escribe(n[1], m ? '6.5λ' : '5.2 m'); }, corre: vuelve(T * 40) };
  }
};

// Con «menos movimiento», o impresa, cada pieza va quieta en el momento en que se entiende sola.
const quieta = (P, o, e) => typeof P.final === 'function' ? P.final({ ...o, ...e }) : P.final || {};
const PIEZAS = Object.fromEntries(Object.entries({ cuatro, icono, canal, letras, cuerda, fuentes, parte, extremos, segundo, playa, rompeolas, aberturas, abertura: abertura_, puerta, suma, audifonos, intervalo, reparte, nueve, cuadrado, casi, compas, alagua, acomoda, eco, bocinas, pesa, alberca, patio }).map(([n, P]) => [n, { ...P, inicio: o => { const e = typeof P.inicio === 'function' ? P.inicio(o) : P.inicio; return { ...e, ...(o.fijo || sinMovimiento.matches ? quieta(P, o, e) : {}) }; } }]));
arranca(PIEZAS);
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P.final) p.va(quieta(P, {}, p.estado())); }));
// Un ejemplo no enseña su resultado antes de tiempo: su dibujo lo cuenta cuando la respuesta se revela con la flecha.
for (const p of piezas) {
  const r = p.svg.closest('.ejemplo')?.querySelector('.tele-respuesta[data-revela]'); if (!r) continue;
  new MutationObserver(() => { const m = +r.classList.contains('es-revelado'); if (p.estado().m !== m) p.va({ m }); }).observe(r, { attributes: true, attributeFilter: ['class'] });
}
