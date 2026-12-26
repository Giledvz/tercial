/* campo-magnetico.js — el campo de los imanes de barra, calculado en vivo, y la brújula que lo enseña.

   Cada imán es una barra con sus dos caras cargadas: +1 repartido en la del norte y −1 en la del sur (así es, por fuera,
   el campo de un imán uniforme). Cada cara son 5 renglones del ancho del imán; el campo de un renglón de medio ancho w,
   a una distancia ρ, vale 2w/(ρ√(ρ² + w²)) y apunta desde él. Si dos caras contrarias se tocan, se cancelan solas: por
   eso un imán entero y el mismo imán apenas partido tienen el mismo campo.
   Un imán: { x, y, g, L, H }, con su centro, su giro (el norte queda hacia g), su largo y su alto. */
import { crea, pon } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, r1, r2, traza } from './trazos.js?v=20261224-celular';

export function caras(M) {
  const Q = [];
  for (const { x, y, g = 0, L, H } of M) { const c = Math.cos(g), s = Math.sin(g); for (const q of [1, -1]) for (let i = 0; i < 5; i++) { const v = (i - 2) / 5 * H; Q.push([x + q * L / 2 * c - v * s, y + q * L / 2 * s + v * c, q / 5, H / 2]); } }
  return Q;
}
export function campo(Q, x, y) {
  let bx = 0, by = 0;
  for (const [a, b, q, w] of Q) { const dx = x - a, dy = y - b, d2 = dx * dx + dy * dy + 1e-3, k = 2 * w * q / (d2 * Math.sqrt(d2 + w * w)); bx += dx * k; by += dy * k; }
  return [bx, by];
}
const dentro = (M, x, y, m = 0) => M.some(({ x: a, y: b, g = 0, L, H }) => { const c = Math.cos(g), s = Math.sin(g), u = (x - a) * c + (y - b) * s, v = (y - b) * c - (x - a) * s; return Math.abs(u) < L / 2 + m && Math.abs(v) < H / 2 + m; });
/* Las líneas: salen de cada cara norte, parejas, y se siguen paso a paso; de cada cara sur se siguen hacia atrás las que
   llegan de fuera. Regresa { d, puntas }: el trazo y sus puntas de flecha, dentro de la caja. */
export function lineas(M, [cx, cy, cw, ch], { K = 9, paso = 8, aire = 420, punta = 7 } = {}) {
  const Q = caras(M), D = [], P = [], en = (x, y) => x > cx - 12 && x < cx + cw + 12 && y > cy - 12 && y < cy + ch + 12;
  for (const { x, y, g = 0, L, H } of M) for (const q of [1, -1]) for (let k = 0; k < K; k++) {
    const c = Math.cos(g), s = Math.sin(g), v = ((k + .5) / K - .5) * H * .96; let px = x + q * (L / 2 + 1.5) * c - v * s, py = y + q * (L / 2 + 1.5) * s + v * c; if (dentro(M, px, py)) continue;
    const T = [[px, py]]; let choca = false;
    for (let n = 0; n < 420; n++) {
      const [ax, ay] = campo(Q, px, py), a = q * paso / (Math.hypot(ax, ay) || 1), mx = px + ax * a / 2, my = py + ay * a / 2;
      // al llegar a una cara, el último tramo va derecho hasta tocarla
      const llega = (ux, uy) => { let f = 0; for (let s = 1; s <= 8; s++) { if (dentro(M, px + ux * s / 8, py + uy * s / 8)) break; f = s / 8; } if (f) T.push([px + ux * f, py + uy * f]); choca = true; };
      if (dentro(M, mx, my)) { llega(ax * a, ay * a); break; }
      const [bx, by] = campo(Q, mx, my), b = q * paso / (Math.hypot(bx, by) || 1);
      if (dentro(M, px + bx * b, py + by * b)) { llega(bx * b, by * b); break; }
      px += bx * b; py += by * b;
      T.push([px, py]); if (px < cx - aire || px > cx + cw + aire || py < cy - aire || py > cy + ch + aire) break;
    }
    if (q < 0 && choca) continue;
    let va = false; const S = []; T.forEach(([a, b]) => { const e = en(a, b); if (e) { S.push(`${va ? 'L' : 'M'}${r1(a)} ${r1(b)}`); } va = e; }); D.push(S.join(''));
    const F = T.filter(([a, b]) => a > cx + 9 && a < cx + cw - 9 && b > cy + 9 && b < cy + ch - 9), i = Math.min(F.length - 2, Math.max(3, Math.round(Math.min(F.length * .5, 110 / paso)))); if (i > 1) { const [a, b] = F[i], [e, f] = F[i - 1], h = Math.hypot(a - e, b - f) || 1, ux = q * (a - e) / h, uy = q * (b - f) / h; if (h < paso * 1.5) P.push(`M${r1(a + ux * punta)} ${r1(b + uy * punta)}L${r1(a - ux * punta - uy * punta * .7)} ${r1(b - uy * punta + ux * punta * .7)}L${r1(a - ux * punta + uy * punta * .7)} ${r1(b - uy * punta - ux * punta * .7)}Z`); }
  }
  return { d: D.join('') || null, puntas: P.join('') || null, Q };
}
// El dibujo de las líneas, recortado a su caja.
let cuantas = 0;
export function dibujaLineas(p, caja, o) {
  const id = `cm-${++cuantas}`, c = crea('clipPath', { id }, p); crea('rect', { x: caja[0], y: caja[1], width: caja[2], height: caja[3] }, c); const g = crea('g', { 'clip-path': `url(#${id})` }, p), l = traza(g, '', 'cm-linea'), t = traza(g, '', 'cm-punta');
  return M => { const r = lineas(M, caja, o); pon(l, { d: r.d }); pon(t, { d: r.puntas }); return r.Q; };
}
// El imán de barra, ./img/corriente-iman.webp: el norte en rojo, como en las brújulas, y el sur en gris.
export function dibujaIman(p, L, H, letras = true) {
  const g = crea('g', {}, p); crea('image', { href: './img/corriente-iman.webp', x: -L / 2 - 1, y: -H / 2 - 1.5, width: L + 2, height: H + 3, preserveAspectRatio: 'none' }, g);
  if (letras) { const T = ['S', 'N'].map((s, i) => { const t = crea('text', { x: (i ? 1 : -1) * L / 4, y: 7, 'text-anchor': 'middle', class: 'cm-letra' }, g); t.textContent = s; return t; }); return { g, derechas: giro => T.forEach((t, i) => pon(t, { transform: `rotate(${r1(-giro)} ${(i ? 1 : -1) * L / 4} 0)` })) }; }
  return { g, derechas: () => {} };
}
// La brújula, ./img/corriente-brujula.webp, y su aguja, ./img/corriente-aguja.webp, que gira en su perno: el norte, en rojo.
// Con «mia», la que se lleva con el dedo: un aro la distingue.
export function brujula(p, r = 24, mia = false) {
  const g = crea('g', {}, p), k = r / 149.5, q = r * .84 / 149.4; if (mia) circulo(g, 0, 0, r2(r + 3), 'cm-caja--mia');
  crea('image', { href: './img/corriente-brujula.webp', x: r2(-149.84 * k), y: r2(-149.84 * k), width: r2(300 * k), height: r2(300 * k) }, g); const a = crea('g', {}, g);
  crea('image', { href: './img/corriente-aguja.webp', x: r2(-33.57 * q), y: r2(-149.69 * q), width: r2(67 * q), height: r2(300 * q), transform: 'rotate(90)' }, a);
  return { g, en: (x, y, giro) => { pon(g, { transform: `translate(${r1(x)} ${r1(y)})` }); pon(a, { transform: `rotate(${r1(giro * 180 / Math.PI)})` }); } };
}
// La aguja no salta: el campo la jala hacia su dirección, con inercia y un poco de freno.
export function gira(g, w, bx, by, seg, jalon = 85, freno = 7) {
  const n = 3, h = seg / n, meta = Math.atan2(by, bx); for (let i = 0; i < n; i++) { w += (jalon * Math.sin(meta - g) + (Math.cos(meta - g) < -.999 ? .8 : 0) - freno * w) * h; g += w * h; }
  return [g, w, Math.abs(w) > .004 || Math.abs(Math.sin(meta - g)) > .003 || Math.cos(meta - g) < 0];
}
