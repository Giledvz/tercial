/* trazos.js — lo que comparten los dibujos de Física de las semanas 16 a 19: líneas, flechas a escala, cotas y potencias.
   El motor es assets/js/piezas.js. */
import { crea, escribe, menos, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';

export const GR = 180 / Math.PI, r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
export const linea = (p, x1, y1, x2, y2, c) => crea('line', { x1, y1, x2, y2, class: c }, p);
export const traza = (p, d, c, a = {}) => crea('path', { d, class: c, ...a }, p);
export const recta = (p, x, y, width, height, c, a = {}) => crea('rect', { x, y, width, height, class: c, ...a }, p);
export const circulo = (p, cx, cy, r, c, a = {}) => crea('circle', { cx, cy, r, class: c, ...a }, p);
export const grupo = (p, x = 0, y = 0, c = null) => crea('g', { transform: x || y ? `translate(${r1(x)} ${r1(y)})` : null, class: c }, p);
export const lleva = (g, x, y, giro) => pon(g, { transform: `translate(${r2(x)} ${r2(y)})${giro ? ` rotate(${r2(giro)})` : ''}` });
export const ver = (n, si) => pon(n, { display: si ? null : 'none' });
export const mezcla = (a, b, k) => a + (b - a) * k;
export const acerca = (v, meta, seg, prisa = 9) => meta + (v - meta) * Math.exp(-prisa * seg);
export const tecla = k => (k === 'ArrowUp' || k === 'ArrowDown' ? 'y' : 'x');

// El electrón, que se mueve, y el protón, que se queda.
export function electron(p, r = 10) { const g = crea('g', {}, p); circulo(g, 0, 0, r, 'tz-e__bola'); traza(g, `M${r1(-r * .5)} 0H${r1(r * .5)}`, 'tz-e__menos'); return g; }
export function proton(p, x, y, r = 10) { const g = grupo(p, x, y); circulo(g, 0, 0, r, 'tz-p__bola'); traza(g, `M${r1(-r * .5)} 0H${r1(r * .5)}M0 ${r1(-r * .5)}V${r1(r * .5)}`, 'tz-p__mas'); return g; }

// Fracciones, raíces y potencias para lo que se escribe junto al dibujo.
export const fr = (a, b) => `<span class="fr"><span class="fr__n">${a}</span><span class="fr__d">${b}</span></span>`;
export const raiz = a => `<span class="fg-raiz">√<span>${a}</span></span>`;
export const alto10 = n => `10<sup>${menos(n)}</sup>`;
// 0.0000032 → «3.2 × 10⁻⁶»; con «desde», los exponentes chicos se quedan en su número.
export function potencia(v, cifras = 2, entero = false) {
  if (!v) return '0';
  let n = Math.floor(Math.log10(Math.abs(v)) + 1e-9), m = +(v / 10 ** n).toFixed(cifras);
  if (Math.abs(m) >= 10) { m /= 10; n++; }
  return entero && n === 0 ? num(m, cifras) : `${num(m, cifras)} × ${alto10(n)}`;
}
export const miles = v => menos(String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','));

/* Una flecha que mide exactamente lo que vale: de la cola a la punta. Si es corta, la cabeza se achica con ella. */
export function flecha(p, c = 'tz-flecha', cabeza = 15) {
  const g = crea('g', { class: c }, p), l = crea('line', {}, g), t = crea('path', {}, g);
  return Object.assign((x1, y1, x2, y2) => {
    const L = Math.hypot(x2 - x1, y2 - y1), si = L > 1.2;
    ver(g, si); if (!si) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = Math.min(cabeza, L * .72), w = h * .56, bx = x2 - ux * h, by = y2 - uy * h;
    pon(l, { x1: r2(x1), y1: r2(y1), x2: r2(bx + ux * h * .25), y2: r2(by + uy * h * .25) });
    pon(t, { d: `M${r2(x2)} ${r2(y2)}L${r2(bx - uy * w)} ${r2(by + ux * w)}L${r2(bx + uy * w)} ${r2(by - ux * w)}Z` });
  }, { g });
}

/* Una medida entre dos puntos, acostada o de pie: raya, topes y letrero. */
export function cota(p, { t = 0, dy = -9, dx = 12, lado = 1, letra = 'tz-t' } = {}) {
  const g = crea('g', {}, p), l = crea('path', { class: 'tz-cota' }, g), n = rotulo(g, 0, 0, '', letra); void t;
  return Object.assign((x1, y1, x2, y2, s) => {
    const pie = Math.abs(x2 - x1) < Math.abs(y2 - y1), si = Math.hypot(x2 - x1, y2 - y1) > 2;
    pon(l, { d: si ? pie ? `M${r1(x1 - 6)} ${r1(y1)}h12M${r1(x1)} ${r1(y1)}V${r1(y2)}M${r1(x1 - 6)} ${r1(y2)}h12` : `M${r1(x1)} ${r1(y1 - 6)}v12M${r1(x1)} ${r1(y1)}H${r1(x2)}M${r1(x2)} ${r1(y1 - 6)}v12` : null });
    escribe(n, s);
    pon(n, pie ? { x: r1(x1 + lado * dx), y: r1((y1 + y2) / 2 + 7), 'text-anchor': lado > 0 ? 'start' : 'end' } : { x: r1((x1 + x2) / 2), y: r1(y1 + dy), 'text-anchor': 'middle' });
  }, { g });
}

/* Los ejes de una gráfica: marcas cada tanto, con su número, y el nombre de cada eje. */
export function ejes(p, { x, y, w, h, X, Y, mx, my, nx, ny, fx = num, fy = num, reja = true }) {
  const g = crea('g', {}, p), px = v => x + v / X * w, py = v => y - v / Y * h;
  for (const v of mx) { if (reja) linea(g, px(v), y, px(v), y - h, 'fg-reja'); linea(g, px(v), y, px(v), y + 6, 'fg-eje'); rotulo(g, px(v), y + 25, fx(v), 'fg-t--num'); }
  for (const v of my) { if (reja) linea(g, x, py(v), x + w, py(v), 'fg-reja'); linea(g, x, py(v), x - 6, py(v), 'fg-eje'); rotulo(g, x - 11, py(v) + 6, fy(v), 'fg-t--num', { 'text-anchor': 'end' }); }
  linea(g, x, y, x + w + 8, y, 'fg-eje'); linea(g, x, y, x, y - h - 8, 'fg-eje');
  if (nx) rotulo(g, x + w + 6, y + 48, nx, 'fg-t--eje', { 'text-anchor': 'end' });
  if (ny) rotulo(g, x - 6, y - h - 18, ny, 'fg-t--eje', { 'text-anchor': 'start' });
  return { g, px, py };
}

/* Un pedazo de una imagen: [x, y, ancho, alto] de sus propios puntos, y cuánto mide completa. Se estira a la medida que
   se le pida. */
export const trozo = (p, img, [vx, vy, vw, vh, W, H], x, y, w, h) => { const s = crea('svg', { x: r2(x), y: r2(y), width: r2(w), height: r2(h), viewBox: `${vx} ${vy} ${vw} ${vh}`, preserveAspectRatio: 'none' }, p); crea('image', { href: `./img/${img}.webp`, width: W, height: H }, s); return s; };

/* Un dibujo quieto de ./img, con sus letreros, sus flechas y sus medidas encima. notas: [texto, x, y, clase, ancla];
   flechas: [x1, y1, x2, y2, clase, cabeza]; cotas: [x1, y1, x2, y2, texto, lado]. */
export const imagen = {
  inicio: { img: '', x: 0, y: 0, w: 400, h: 412, notas: [], flechas: [], cotas: [] },
  caja: (modo, e) => e.caja || [0, 0, 400, 412],
  arma: (capa, e) => {
    for (const [img, x, y, w, h, de] of e.varias || [[e.img, e.x, e.y, e.w, e.h]]) if (de) trozo(capa, img, de, x, y, w, h); else crea('image', { href: `./img/${img}.webp`, x, y, width: w, height: h }, capa);
    for (const [a, b, c, d, k = '', q = 15] of e.flechas) flecha(capa, `tz-flecha ${k}`, q)(a, b, c, d);
    for (const [a, b, c, d, s, lado = 1] of e.cotas) cota(capa, { lado, letra: 'fg-t--acento' })(a, b, c, d, s);
    for (const [s, x, y, k = '', ancla = 'middle'] of e.notas) rotulo(capa, x, y, s, k, { 'text-anchor': ancla });
    return { pinta() {} };
  }
};
