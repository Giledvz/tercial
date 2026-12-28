/* escena.js — lo que comparten los dibujos que se repiten solos (Física, semanas 22 en adelante): el tiempo, lo que aparece y se va,
   la barra que se reparte y las flechas de velocidad. Su hoja es escena.css; el motor, assets/js/piezas.js. */
import { clamp, crea, escribe, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { flecha, grupo, r1, r2, recta, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';

export const der = { 'text-anchor': 'start' }, izq = { 'text-anchor': 'end' };

/* ---------- El tiempo ---------- */
export const entre = (t, a, b) => clamp((t - a) / (b - a), 0, 1), blando = u => u * u * (3 - 2 * u), va = (t, a, b) => blando(entre(t, a, b));
export const claro = (n, o) => { ver(n, o > .004); pon(n, { opacity: o >= .996 ? null : r2(o) }); };
export const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
// Cada dibujo empieza desde el principio, con sus objetos ya a la vista («YA»): al leer, ninguno arranca vacío. Quieto (sin
// movimiento, impreso o en una copia fija), es el final.
export const YA = .4;
export const con = (principio, final, P) => ({ ...P, final, inicio: o => ({ ...principio, ...(o.fijo || sinMovimiento.matches ? final : {}) }) });
// Lo que se repite: avanza y, al acabar, se desvanece y vuelve a empezar.
export const vuelve = dura => ({ t }, seg) => ({ t: (t + seg) % dura });
export const seVe = (t, dura, sale = .5) => Math.min(entre(t, 0, YA), 1 - entre(t, dura - sale, dura));
export const ancho = (s, px = 21) => String(s).replace(/[_^{}]/g, '').length * px * .54;

/* ---------- La barra ----------
   Pedazos uno tras otro: [cuánto mide, tono, lo que dice]. Si mide menos que cero, va hacia la izquierda. Tonos: a, llena;
   b, clara y con su orilla; e, la oscura; q, la que se fue; h, el hueco. Lo que dice se escribe sólo si cabe, y al desvanecerse la
   barra se va primero: nunca queda un número pálido sobre una barra pálida. */
export const tintaDe = o => clamp((o - .7) / .3, 0, 1), veces = (n, s) => Array.from({ length: n }, () => s);
export function barra(p, n, h, px = 21) {
  const g = grupo(p), P = Array.from({ length: n }, () => { const q = grupo(g); return { q, r: recta(q, 0, 0, 0, h, ''), t: rotulo(q, 0, 0, '', '') }; });
  return Object.assign((x, y, L, o = 1) => {
    let u = x; const tinta = tintaDe(o); claro(g, o);
    P.forEach(({ q, r, t }, i) => {
      const s = L[i], w = s ? s[0] : 0, W = Math.abs(w), x0 = Math.min(u, u + w), si = W > 1.2; u += w; ver(q, si); if (!si) return;
      const o = s[1] === 'b' || s[1] === 'h' ? 2 : 1;
      pon(r, { x: r2(x0 + o), y: r2(y + o - 1), width: r2(Math.max(.2, W - 2 * o)), height: r2(h - 2 * o + 2), class: `ba-${s[1]}` });
      const d = s[2], cabe = d && tinta > .02 && ancho(d, px) + 6 < W; ver(t, !!cabe); if (cabe) { escribe(t, d); pon(t, { x: r1(x0 + W / 2), y: r1(y + h / 2 + px * .36), opacity: tinta < 1 ? r2(tinta) : null, class: `fg-t ba-en-${s[1]}`, style: `font-size:${px}px` }); }
    });
    return u;
  }, { g });
}

/* ---------- La orilla ----------
   El borde del dibujo no corta en seco lo que entra y lo que sale: se pierde en el color de la página. */
export function escena(capa, W, y0, y1) { const id = unico('ba-marco'); recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, y0, W, y1 - y0); return crea('g', { 'clip-path': `url(#${id})` }, capa); }
// Va encima de la escena y se sale tres unidades: dentro de su recorte, en la orilla quedaba una rayita de lo que tapa.
export function cortinas(p, W, y0, y1, w = 38) {
  const G = grupo(p.parentNode); p.after(G); const id = unico('ba-cortina'), g = crea('linearGradient', { id }, crea('defs', {}, G)); for (const [o, a] of [[0, 1], [r2((3 + .2 * w) / (3 + w)), 1], [1, 0]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, g);
  for (const lado of ['', `translate(${W} 0) scale(-1 1)`]) recta(G, -3, y0, w + 3, y1 - y0, 'ba-nada', { fill: `url(#${id})`, ...(lado ? { transform: lado } : {}) });
}
// Lo que se escribe junto a algo que entra y sale se desvanece completo antes de la orilla: nunca queda medio letrero.
export const lejosDeLaOrilla = (x0, x1, W, a = 6, b = 42) => entre(Math.min(x0, x1), a, b) * (1 - entre(Math.max(x0, x1), W - b, W - a));

/* ---------- Las flechas y las ilustraciones ---------- */
// Una flecha encima de una ilustración: con su orilla del color de la página, para que se lea.
export const sobre = (p, c, h) => { const a = flecha(p, 'ba-orilla', h), b = flecha(p, c, h); return Object.assign((...q) => { a(...q); b(...q); }, { ver: o => { claro(a.g, o); claro(b.g, o); } }); };
// La flecha de una velocidad, con su número arriba. «K»: cuánto mide cada m/s; «en»: en qué parte de su largo va el número.
export function veloz(p, K, c = 'tz-flecha', cabeza = 14, en = .5) { const f = flecha(p, c, cabeza), n = rotulo(p, 0, 0, '', 'fg-t--acento'); return (x, y, v, s, o = 1) => { const L = v * K, si = Math.abs(L) > 6 && o > 0; f(x, y, si ? x + L : x, y); if (si) pon(f.g, { opacity: o < .996 ? r2(o) : null }); claro(n, si && s ? o : 0); if (s) { escribe(n, s); pon(n, { x: r1(x + L * en), y: r1(y - 12) }); } }; }
// Una ilustración colgada de un punto suyo: ese punto queda en (0, 0).
export function cuelgaDe(p, n, w, punto) { const g = grupo(p), k = w / IL[n].de[0], [a, b] = IL[n][punto]; ilustra(g, n, -a * k, -b * k, w); return { g, k, abajo: (IL[n].de[1] - b) * k }; }
