/* nucleos.js — los protones y los neutrones, y los núcleos que forman. El protón, claro y con «+»; el neutrón, gris y sin
   signo; el electrón, lleno y con «−» (trazos.js). Son los mismos en toda la lección: lo que dice una ecuación se cuenta en
   el dibujo.

     bolitas(capa)              define los dos una vez y da una función que los pone: bola(grupo, 'p' | 'n', x, y, r);
     junta(n)                   dónde va cada uno de n nucleones apretados, todos a la vista, con radio 1;
     reparte(Z, N)              cuáles son protones y cuáles neutrones, bien revueltos;
     nucleo(bola, g, Z, N, r)   un núcleo chico, para contarlo;
     pesado(bola, g, Z, A, R)   uno grande: sólo se ven los de enfrente, y el radio crece con la raíz cúbica de A. */
import { crea, pon } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, r2, traza } from './trazos.js?v=20261224-celular';
import { unico } from './ilustra.js?v=20261226-crv';

// Un azar que siempre sale igual.
export const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;

export function bolitas(capa) {
  const defs = crea('defs', {}, capa), id = {};
  for (const q of ['p', 'n']) {
    const luz = unico('nu-luz'), g = crea('radialGradient', { id: luz, cx: .36, cy: .3, r: .8 }, defs);
    crea('stop', { offset: 0, class: `nu-claro nu-claro--${q}` }, g); crea('stop', { offset: 1, class: `nu-oscuro nu-oscuro--${q}` }, g);
    const b = crea('g', { id: id[q] = unico('nu-bola') }, defs); circulo(b, 0, 0, 10, `nu-bola nu-bola--${q}`, { fill: `url(#${luz})` });
    if (q === 'p') traza(b, 'M-4.4 0H4.4M0 -4.4V4.4', 'nu-mas');
  }
  return (g, q, x, y, r) => crea('use', { href: '#' + id[q], transform: lugar(x, y, r) }, g);
}
export const lugar = (x, y, r) => `translate(${r2(x)} ${r2(y)}) scale(${r2(r / 10)})`;
export const mueve = (b, x, y, r) => pon(b, { transform: lugar(x, y, r) });

// Cada uno jala hacia el centro y ninguno se mete en otro: así quedan apretados. D es la distancia entre dos que se tocan;
// menos de 2, para que se traslapen un poco, como un montón visto de frente.
const D = 1.8, listos = {};
export function junta(n) {
  if (listos[n]) return listos[n];
  const P = Array.from({ length: n }, (_, i) => { const a = 2.39996 * i + .5, q = Math.sqrt(i + .3); return [q * Math.cos(a), q * Math.sin(a)]; });
  for (let k = 0; k < 500; k++) {
    for (const p of P) { p[0] *= .99; p[1] *= .99; }
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
      const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy) || 1e-6;
      if (d < D) { const f = (D - d) / 2 / d; P[i][0] += dx * f; P[i][1] += dy * f; P[j][0] -= dx * f; P[j][1] -= dy * f; }
    }
  }
  const c = P.reduce(([a, b], [x, y]) => [a + x / n, b + y / n], [0, 0]);
  return listos[n] = P.map(([x, y]) => [x - c[0], y - c[1]]);
}
export const reparte = (Z, N) => Array.from({ length: Z + N }, (_, i) => Math.floor((i + 1) * Z / (Z + N) + 1e-9) > Math.floor(i * Z / (Z + N) + 1e-9) ? 'p' : 'n');

export function nucleo(bola, g, Z, N, r) {
  const T = reparte(Z, N);
  return junta(Z + N).map(([x, y], i) => ({ b: bola(g, T[i], x * r, y * r, r), x: x * r, y: y * r, r, q: T[i] }));
}

export function pesado(bola, g, Z, A, R, semilla = 5) {
  const r = R / (A / .66) ** (1 / 3), q = R - r, n = Math.round(4 * Math.PI * q * q / (2.95 * r * r)), z = azar(semilla), B = [];
  circulo(g, 0, 0, r2(R - r * .7), 'nu-fondo');
  for (let i = 0; i < n; i++) {
    // repartidos parejo en una esfera, con su eje de lado para que no se vea la espiral
    const c = 1 - (2 * i + 1) / n, s = Math.sqrt(1 - c * c), a = 2.39996 * i, x = s * Math.cos(a), y = s * Math.sin(a), j = () => (z() - .5) * .26 * r / q;
    const u = c * .8 + x * .6 + j(), v = y + j(), w = x * .8 - c * .6;
    if (w > -.2) B.push([u * q, v * q, w]);
  }
  B.sort((a, b) => a[2] - b[2]);
  let cuota = z();
  return B.map(([x, y, w]) => { cuota += Z / A + (z() - .5) * .3; const p = cuota >= 1; if (p) cuota -= 1; return { b: bola(g, p ? 'p' : 'n', x, y, r), x, y, z: w, r, q: p ? 'p' : 'n' }; });
}
