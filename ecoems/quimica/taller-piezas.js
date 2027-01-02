/* taller-piezas.js — lo que se repite en las lecciones de Química que llevan cuentas: lo escrito, las flechas, las fracciones, la báscula, la
   balanza y los átomos. El motor es assets/js/piezas.js y los pasos, pasos-piezas.js. Salió de «Mol y masa molar» y lo estrena «Cálculos
   estequiométricos»; las siguientes parten de aquí.

     const { di, flecha, bascula } = taller('ce');   // «ce»: con qué empiezan las clases de esa lección, que las pinta en su CSS
*/
import { clamp, crea, escribe, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, lleva, linea, mezcla, r1, r2, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, entre, va } from './utiles-piezas.js?v=20261229-disuelve';
import { letra, tinte } from './pasos-piezas.js?v=20261231-isotopos';

export const elige = (D, modo) => D[modo] || D.tele, en = (p, x, y) => crea('g', { transform: `translate(${r1(x)} ${r1(y)})` }, p);
export const img = (p, n, x, y, width, height) => crea('image', { href: n.startsWith('.') ? `${n}.webp` : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(width), height: r2(height), preserveAspectRatio: 'none' }, p);
export const dicho = (L, k) => L.forEach(q => q(k));

/* ---------- Cómo se mueve ---------- */
export const CAE = .42, baja = (u, h = 60) => u < CAE ? -h * (1 - (clamp(u, 0, CAE) / CAE) ** 2) : 0;   // lo que cae, acelerando
export const suelta = (g, u, h) => { tinte(g, entre(u, 0, .1)); lleva(g, 0, baja(u, h)); };
// De un lugar a otro, sin brincos: se levanta, pasa y se asienta.
export const pasa = (g, a, b, u, sube) => { const k = va(u, 0, 1); lleva(g, mezcla(a[0], b[0], k), mezcla(a[1], b[1], va(u, .1, 1)) - sube * Math.sin(Math.PI * clamp(u, 0, 1)) ** .8); };

/* ---------- Los átomos ---------- */
// Distancias y radios en ångströms; los radios, 45 % de los de van der Waals. Un tono por clase: metal, no metal, oxígeno, hidrógeno.
export const CLASE = { H: 'H', O: 'O', C: 'no', Cl: 'no', N: 'no', S: 'no', Fe: 'metal', Na: 'metal', Ca: 'metal', Cu: 'metal' }, RA = { H: .5, O: .68, C: .66 }, ABRE = 52.25 / 180 * Math.PI;
export const AGUA = [['H', -.96 * Math.sin(ABRE), .96 * Math.cos(ABRE)], ['H', .96 * Math.sin(ABRE), .96 * Math.cos(ABRE)], ['O', 0, 0]], H2 = [['H', -.37, 0], ['H', .37, 0]], O2 = [['O', -.605, 0], ['O', .605, 0]];

/* La misma balanza de «Balanceo por tanteo»: de brazos iguales, con el centro de masa abajo de su apoyo, así que la tangente de su ángulo es
   proporcional a la diferencia, y se mece amortiguada hasta quedarse quieta. */
export const TOPE = 15 * Math.PI / 180, OMEGA = TAU / 1.75, Z = .3, OD = OMEGA * Math.sqrt(1 - Z * Z), inclina = d => -Math.sign(d) * Math.min(TOPE, Math.atan(.0105 * Math.abs(d)));   // d: gramos de más a la izquierda
export const mece = t => t <= 0 ? 0 : 1 - Math.exp(-Z * OMEGA * t) * (Math.cos(OD * t) + Z / Math.sqrt(1 - Z * Z) * Math.sin(OD * t));
export const corte = (p, n, [x, y, w, h], W, H, a, b, c, d) => { const s = crea('svg', { x: r2(a), y: r2(b), width: r2(c), height: r2(d), viewBox: `${x} ${y} ${w} ${h}`, preserveAspectRatio: 'none' }, p); img(s, n, 0, 0, W, H); return s; };
export const pie = (plato, W) => plato + 410 * W / 1494;   // la altura de la mesa

export function taller(c) {
  // «10^{23}» sube y «H_{2}» baja, en proporción a su tamaño. Regresa cómo se enciende: f(k), todo junto; f.p[i](k), una de sus partes.
  function di(p, x, y, L, s, clase = '', ancla = 'middle') {
    const t = crea('text', { x: r1(x), y: r1(y), class: `fg-t ${c}-t ${clase}`, 'text-anchor': ancla }, p); t.style.fontSize = `${r1(s)}px`; let abajo = 0;
    const P = (Array.isArray(L) ? L : [[L]]).map(([q, k]) => {
      const g = crea('tspan', { class: k || null }, t);
      String(q).replace(/-/g, '−').replace(/ /g, '\u00a0').split(/([_^]\{[^}]+\})/).filter(Boolean).forEach(w => { const m = /^([_^])\{(.+)\}$/.exec(w), d = m ? (m[1] === '_' ? .17 : -.36) * s : 0, a = crea('tspan', { dy: Math.abs(d - abajo) < .01 ? null : r1(d - abajo) }, g); if (m) a.style.fontSize = `${r1(.65 * s)}px`; a.textContent = m ? m[2] : w; abajo = d; });
      return o => { o = r2(clamp(o, 0, 1)); if (g.__o !== o) { g.__o = o; pon(g, { 'fill-opacity': o, visibility: o < .01 ? 'hidden' : null }); } };
    });
    return Object.assign(k => tinte(t, k), { t, p: P });
  }
  // a entre b, con su raya; x, y: el centro de la raya. W: lo que mide. ca, cb: la clase de cada número.
  function fraccion(p, x, y, a, b, s, W, ca = '', cb = ca) { const g = crea('g', {}, p); linea(g, r1(x - W / 2), r1(y), r1(x + W / 2), r1(y), `${c}-raya`); const A = di(g, x, y - .3 * s, a, s, ca), B = di(g, x, y + .98 * s, b, s, cb); return Object.assign(k => tinte(g, k), { g, a: A, b: B }); }
  // Una flecha que crece, con su letrero; k: segundos desde que empieza. [dx, dy]: dónde va el letrero, desde su centro.
  function flecha(p, [x1, y1], [x2, y2], L, s, [dx, dy] = [0, -13], ancla = 'middle', clase = '') {
    const g = crea('g', {}, p), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, l = traza(g, 'M0 0', `${c}-flecha ${clase}`), h = traza(g, 'M-12 -8L0 0L-12 8', `${c}-flecha ${clase}`), t = L ? di(g, (x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, L, s, `${c}-fina`, ancla) : null, giro = Math.atan2(uy, ux) * 360 / TAU;
    return k => { tinte(g, k > 0 ? 1 : 0); if (k <= 0) return; const q = mezcla(13, d, va(k, 0, .6)), x = x1 + ux * q, y = y1 + uy * q; pon(l, { d: `M${r1(x1)} ${r1(y1)}L${r1(x - ux)} ${r1(y - uy)}` }); lleva(h, x, y, giro); if (t) t(va(k, .35, .8)); };
  }
  // Mide 17 cm de ancho: W / 17 es un centímetro. plato: la altura de su plato. Regresa lo que marca.
  function bascula(p, x, plato, W) { const k = W / 1494, s = .098 * W; img(p, 'disuelve-bascula', x - W / 2, plato, W, 410 * k); const n = letra(p, x, r1(plato + 232 * k + s * .35), '', `${c}-cifra`); n.style.fontSize = `${r1(s)}px`; return q => escribe(n, q); }

  function atomo(p, q, r, s = r * (q.length > 1 ? .98 : q === 'H' ? 1.16 : 1.1)) { const g = crea('g', {}, p), k = CLASE[q]; circulo(g, 0, 0, r1(r), `${c}-a ${c}-a--${k}`); const t = letra(g, 0, r1(s * .36), q, `${c}-l ${c}-l--${k}`); t.style.fontSize = `${r1(s)}px`; return g; }
  const pone = (p, q, r, x, y) => { const g = atomo(p, q, r); lleva(g, x, y); return g; };
  // Una molécula con su centro en [0, 0]; M: sus átomos, [símbolo, x, y] en ångströms; k: cuánto mide uno.
  const molecula = (p, M, k) => { const g = crea('g', {}, p); M.forEach(([q, x, y]) => pone(g, q, RA[q] * k, x * k, y * k)); return g; };

  // [0, 0] es su apoyo. w: medio plato; a: medio brazo; cae: del brazo al plato; h: del apoyo a la mesa.
  function balanza(p, x, y, { w, a, c: cae, h }) {
    const g = en(p, x, y), sp = h / 1354, sb = a / 665, sw = 2 * w / 632, ix = 13.5 * sb, iy = 103 * sb; img(g, 'tanteo-pie', -471 * sp, -56 * sp, 943 * sp, 1410 * sp);
    const lado = s => { const q = crea('g', {}, g), m = crea('g', { transform: `scale(${-s} 1)` }, q), x0 = s * ix - w; img(m, 'tanteo-gancho', -42 * sb, 25 * sb, 75 * sb, 100 * sb); corte(q, 'tanteo-cadenas', [0, 0, 632, 96], 632, 742, x0, iy - 16 * sw, 2 * w, 96 * sw); corte(q, 'tanteo-cadenas', [0, 95, 632, 647], 632, 742, x0, iy + 79 * sw - .3, 2 * w, cae - iy - 77 * sw + .3); return q; };   // la argolla no se aplasta; las cadenas sí
    const atras = [-1, 1].map(lado), b = crea('g', {}, g); img(b, 'tanteo-brazo', -707 * sb, -60 * sb, 1420 * sb, 120 * sb); const sobre = [-1, 1].map(() => crea('g', {}, g)), frente = [-1, 1].map(s => { const q = crea('g', {}, g); img(q, 'tanteo-plato', s * ix - w, cae - 3 * sw, 2 * w, 83 * sw); return q; }), fondo = cae + .05 * w;
    return { sobre, sitio: s => [x + s * (a + ix), y + fondo], pone(f) { b.setAttribute('transform', `rotate(${(f * 360 / TAU).toFixed(2)})`); [-1, 1].forEach((s, i) => { const dx = s * a * Math.cos(f), dy = s * a * Math.sin(f), T = `translate(${r2(dx)} ${r2(dy)})`; atras[i].setAttribute('transform', T); frente[i].setAttribute('transform', T); lleva(sobre[i], dx + s * ix, dy + fondo); }); } };   // sobre[i]: lo que va en cada plato, con su piso en [0, 0]
  }
  return { di, fraccion, flecha, bascula, atomo, pone, molecula, balanza };
}
export { ver };
