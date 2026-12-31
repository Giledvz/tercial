/* utiles-placas.js — lo que comparten los dibujos de «Placas, volcanes, sismos y relieve»: imágenes, telas que se repiten,
   placas que se doblan, temblores y los pasos de la tele. El motor es assets/js/piezas.js. */
import { crea, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { claro, con, sinMovimiento, unico } from '../quimica/utiles-piezas.js?v=20261229-disuelve';

export const img = (p, n, x, y, w, h, a = {}) => crea('image', { href: `./img/placas-${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);
// Un pedazo de una imagen: [x, y, ancho, alto] en sus puntos; W y H, lo que mide completa.
export const corte = (p, n, [x, y, w, h], W, H, a, b, c, d) => { const s = crea('svg', { x: r2(a), y: r2(b), width: r2(c), height: r2(d), viewBox: `${r2(x)} ${r2(y)} ${r2(w)} ${r2(h)}`, preserveAspectRatio: 'none' }, p); img(s, n, 0, 0, W, H); return s; };
export const letra = (p, x, y, s, c = '', ancla = 'middle') => rotulo(p, x, y, s, `pl-t ${c}`, { 'text-anchor': ancla });
export const linea2 = L => 'M' + L.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L');
export const YA = () => sinMovimiento.matches ? 99 : 0;

// En la tele, cada → revela una marca de la pantalla y el dibujo la sigue: h[k] es la hora en que empezó el paso k.
export function conPasos(svg, hace) {
  const marcas = [...(svg.closest('[data-diapositiva]') || svg.parentNode).querySelectorAll('[data-revela]')], alPaso = () => {
    const P = svg.__pieza; if (!P || P.modo() !== 'tele') return; const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, van = e.h.filter(v => v !== null).length; if (n === van) return;
    const m = n > van && hace ? hace(e, n) : {}, t = m.t ?? e.t; P.va({ ...m, h: e.h.map((v, i) => i >= n ? null : v ?? t - (n - van > 1 ? 99 : YA())) });
  };
  if (marcas.length && !svg.__pasa) { svg.__pasa = new MutationObserver(alPaso); marcas.forEach(q => svg.__pasa.observe(q, { attributes: true, attributeFilter: ['class'] })); }
  return () => queueMicrotask(alPaso);
}

export const rango = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Un dibujo con sus pasos: en la tele los da la flecha →; al leer se van dando solos, a sus horas.
export const dibujo = (CAJA, pasos, horas, arma, mas = {}) => con({ t: 0, h: Array(pasos).fill(null) }, { t: 60, h: Array(pasos).fill(0) }, {
  caja: modo => (CAJA[modo] || CAJA.tele).caja,
  arma(capa, e0, modo, svg) {
    const pinta = arma(capa, CAJA[modo] || CAJA.tele, modo), alPaso = conPasos(svg), tele = modo === 'tele';
    return { empieza: alPaso, pinta: e => pinta(e.t, tele ? e.h : horas), corre: (e, seg) => ({ t: e.t + seg }) };
  },
  ...(mas.dice ? { dice: mas.dice, todos: mas.todos || (() => [{ h: Array(pasos).fill(null) }, { h: Array(pasos).fill(0) }]) } : {})
});
export const ya = (t, h) => h === null || h === undefined ? -1 : t - h;

/* Una tela: un dibujo de Codex que se repite sin costura. Al moverla, se mueve la roca de todo lo que la lleva puesta. */
export function tela(p, n, w, h, a = {}, sobra = .5) {
  const id = unico('tela'), q = crea('pattern', { id, patternUnits: 'userSpaceOnUse', width: r2(w), height: r2(h), ...a }, p); img(q, n, 0, 0, w + sobra, h);
  return { url: `fill:url(#${id})`, mueve: (dx, dy = 0) => pon(q, { patternTransform: `translate(${r2(dx)} ${r2(dy)})` }) };
}
// Una sola roca de la placa continental: sus renglones a, b de la imagen, repetidos hacia todos lados.
export function estrato(p, n, a, b, k = .2456) {
  const id = unico('roca'), q = crea('pattern', { id, patternUnits: 'userSpaceOnUse', width: r2(1222 * k), height: r2((b - a) * k) }, p); img(q, n, 0, -a * k, 1222 * k + .5, 342 * k);
  return { url: `fill:url(#${id})`, mueve: (dx, dy = 0) => pon(q, { patternTransform: `translate(${r2(dx)} ${r2(dy)})` }) };
}
export const recorte = (p, d) => { const id = unico('rec'), n = traza(crea('clipPath', { id }, p), d); return { a: { 'clip-path': `url(#${id})` }, pon: d2 => pon(n, { d: d2 }) }; };

/* Una placa vista de lado, que se dobla sin estirarse. ruta: [[largo, giro en grados], …] a lo largo de su cara de arriba.
   Va en ventanas quietas y lo que avanza es la tela: así la roca entra por un lado, se dobla y sale por el otro. */
export function cinta(p, T, alto, [x0, y0], ruta) {
  const g = crea('g', {}, p), eje = []; let s = 0, x = x0, y = y0, a = 0;
  for (const [L, giro = 0] of ruta) {
    const n = giro ? Math.ceil(Math.abs(giro) / 2) : 1, da = giro / n / GR, l = L / n, e = .4 + (da < 0 ? -alto * da / 2 : 0);
    for (let i = 0; i < n; i++) {
      const m = a + da / 2; recta(g, r2(s - e), 0, r2(l + 2 * e), alto, 'pl-tela', { style: T.url, transform: `translate(${r2(x)} ${r2(y)}) rotate(${(m * GR).toFixed(3)}) translate(${r2(-s)} 0)` });
      eje.push([x, y, a]); x += l * Math.cos(m); y += l * Math.sin(m); s += l; a += da;
    }
  }
  eje.push([x, y, a]);
  const orilla = n => eje.map(([x, y, a]) => [x - n * Math.sin(a), y + n * Math.cos(a)]);
  // El punto de la cara de arriba que queda en la vertical de x
  const baja = q => { let i = 1; while (i < eje.length - 1 && eje[i][0] < q) i++; const [ax, ay] = eje[i - 1], [bx, by] = eje[i]; return ay + (by - ay) * (q - ax) / (bx - ax); };
  traza(g, linea2(orilla(0)) + linea2(orilla(alto)), 'pl-tinta');
  return { g, eje, orilla, baja };
}

/* El límite entre dos placas: lo único en terracota. */
export function limite(p, d) { const g = crea('g', {}, p), a = traza(g, d, 'pl-limite pl-limite--fondo'), b = traza(g, d, 'pl-limite'); return { g, pon: d2 => { pon(a, { d: d2 }); pon(b, { d: d2 }); } }; }

/* Hacia dónde va una placa: una flecha ancha, de papel. [x, y] es su centro. */
export function rumbo(p, x, y, L, giro = 0, W = 13) {
  const g = crea('g', { transform: `translate(${r1(x)} ${r1(y)})${giro ? ` rotate(${giro})` : ''}` }, p), c = W * 1.55, a = L / 2;
  traza(g, `M${-a} ${-W / 2}H${a - c}V${-W * 1.08}L${a} 0L${a - c} ${W * 1.08}V${W / 2}H${-a}Z`, 'pl-rumbo'); return g;
}

/* Sismos: cada uno es [segundo, x, y, tamaño]. Del punto salen tres ondas y el punto se queda. */
export function temblores(p, L, R = 46) {
  const g = crea('g', {}, p), N = L.map(() => [0, 1, 2].map(() => circulo(g, 0, 0, 0, 'pl-onda'))), P = L.map(([, x, y, s = 1]) => circulo(g, x, y, r1(3.1 * Math.sqrt(s) + .6), 'pl-foco'));
  return t => L.forEach(([t0, x, y, s = 1], i) => {
    const u = t - t0; ver(P[i], u > 0); N[i].forEach((n, k) => { const v = (u - .22 * k) / 1.5, si = v > 0 && v < 1; ver(n, si); if (si) pon(n, { cx: r1(x), cy: r1(y), r: r1(3 + (R * s - 3) * v), opacity: r2((1 - v) ** 1.3) }); });
  });
}

/* Gotas de magma que suben por un camino [[x, y], …] y llegan siempre a la misma cámara. */
export function gotas(p, camino, { n = 9, r = 6, dura = 3.4 } = {}) {
  const L = [0]; for (let i = 1; i < camino.length; i++) L.push(L[i - 1] + Math.hypot(camino[i][0] - camino[i - 1][0], camino[i][1] - camino[i - 1][1]));
  const total = L.at(-1), en = u => { const s = u * total; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const q = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), [ax, ay] = camino[i - 1], [bx, by] = camino[i]; return [ax + (bx - ax) * q, ay + (by - ay) * q]; };
  const N = Array.from({ length: n }, () => traza(p, 'M0 0', 'pl-magma'));
  return (t, q = 1) => N.forEach((g, i) => {
    const u = ((t / dura + i / n) % 1 + 1) % 1, [x, y] = en(u), s = r * Math.min(1, 5 * u, 6 * (1 - u)) * (.75 + .25 * Math.sin(i * 2.4)) * q, si = t - i * dura / n > 0 && s > .6; ver(g, si); if (!si) return;
    const X = x + 2.2 * Math.sin(2.1 * t + i * 1.9), w = s * .8; pon(g, { d: `M${r1(X)} ${r1(y - s * 1.7)}C${r1(X + w * .5)} ${r1(y - s * .8)} ${r1(X + w)} ${r1(y - s * .3)} ${r1(X + w)} ${r1(y + s * .25)}A${r1(w)} ${r1(w)} 0 0 1 ${r1(X - w)} ${r1(y + s * .25)}C${r1(X - w)} ${r1(y - s * .3)} ${r1(X - w * .5)} ${r1(y - s * .8)} ${r1(X)} ${r1(y - s * 1.7)}Z` });
  });
}

/* El humo del volcán: sale de [x, y] y respira despacio. alto, en unidades del dibujo. */
export function humo(p, x, y, alto) { const g = crea('g', {}, p), k = alto / 786; img(g, 'ceniza', -249.2 * k, -785.5 * k, 520 * k, 786 * k); return Object.assign((s0, t) => { const s = Math.max(.01, s0); claro(g, Math.min(1, 1.6 * s0)); if (s0 > 0) pon(g, { transform: `translate(${r1(x)} ${r1(y)}) scale(${r2(s * (1 + .02 * Math.sin(1.3 * t)))} ${r2(s * (1 + .03 * Math.sin(.9 * t + 1)))})` }); }, { g }); }
export const texto = (g, s) => { if (g.textContent !== s) g.textContent = s; };
