/* utiles-piezas.js — lo que comparten los dibujos de las lecciones de Química: tiempos, azar fijo, puntos y botones dentro
   de un dibujo. El motor es assets/js/piezas.js. Lo estrena «Disoluciones»; las siguientes parten de aquí. */
import { avisa, clamp, crea, piezas, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { mezcla, r1, r2, recta, ver } from '../../fisica/trazos.js?v=20261224-celular';

export const TAU = 2 * Math.PI;
export const entre = (t, a, b) => clamp((t - a) / (b - a), 0, 1), blando = u => u * u * (3 - 2 * u), va = (t, a, b) => blando(entre(t, a, b));
export const claro = (n, o) => { ver(n, o > .004); pon(n, { opacity: o >= .996 ? null : r2(o) }); };
export const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
// Cada dibujo empieza desde el principio. Quieto (sin movimiento, impreso o en una copia fija), es el final.
export const con = (principio, final, P) => ({ ...P, final, inicio: o => ({ ...principio, ...(o.fijo || sinMovimiento.matches ? final : {}) }) });
// Impresa, la lección lleva cada dibujo ya terminado.
export const alImprimir = PIEZAS => addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P && P.final && Object.keys(P.final).length) p.va(P.final); }));
let van = 0;
export const unico = s => `q-${s}-${++van}`;
export function azar(semilla) {   // siempre los mismos números, para que el dibujo salga igual cada vez
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// El valor de una lista [[x, y], …] en x, en línea recta entre sus puntos.
export function sigue(L, x, k = 1) { let i = 1; while (i < L.length - 1 && L[i][0] < x) i++; const a = L[i - 1], b = L[i]; return mezcla(a[k], b[k], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); }
export const bolitas = L => L.map(([x, y, r]) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`).join('') ;
export const puntos = L => L.map(([x, y]) => `M${r1(x)} ${r1(y)}h.01`).join('') ;
// Las dos rectas que unen por fuera a dos círculos, [x, y, r]: el cono de una lente.
export function tangentes([ax, ay, ar], [bx, by, br]) {
  const d = Math.hypot(bx - ax, by - ay); if (d <= Math.abs(ar - br) + 1) return 'M0 0';
  const f = Math.atan2(by - ay, bx - ax), q = Math.acos((ar - br) / d);
  return [-q, q].map(s => { const c = Math.cos(f + s), n = Math.sin(f + s); return `M${r1(ax + ar * c)} ${r1(ay + ar * n)}L${r1(bx + br * c)} ${r1(by + br * n)}`; }).join('');
}
// Un botón dentro del dibujo: se toca o se elige con el teclado, y también viaja al espejo de la tele.
export function boton(g, svg, dice, hace) {
  pon(g, { role: 'button', tabindex: 0, 'aria-label': dice, class: `${g.getAttribute('class') || ''} q-boton` });
  const toca = ev => { const P = svg.__pieza; if (!P) return; ev.preventDefault(); P.va(hace(P.estado())); avisa(svg); };
  g.addEventListener('click', toca); g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') toca(ev); });
  return g;
}
// Una pastilla que se escoge: [x, y] es el centro de su letrero. activa(si) la enciende.
export function pastilla(p, svg, x, y, W, H, s, dice, hace) {
  const g = crea('g', { transform: `translate(${r1(x)} ${r1(y)})`, class: 'q-pastilla' }, p);
  recta(g, -W / 2 - 7, -H / 2 - 13, W + 14, H + 26, 'q-toca'); recta(g, -W / 2, -H / 2, W, H, 'q-pastilla__caja', { rx: H / 2 }); rotulo(g, 0, r1(H * .2), s, 'q-pastilla__t'); boton(g, svg, dice, hace);
  return si => { g.classList.toggle('es-activa', si); pon(g, { 'aria-pressed': si }); };
}
