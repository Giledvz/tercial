/* pasos-piezas.js — cómo avanzan y cómo escriben los dibujos de Química que llevan pasos. En la tele, cada → revela una cosa; al
   leer, avanzan solos; tocar el dibujo repite la última. El motor es assets/js/piezas.js; los tiempos, el azar fijo y los botones,
   utiles-piezas.js. Lo estrena «Isótopos»; las siguientes lecciones parten de aquí.

     const mia = pasos(2, { caja, arma(capa, e0, modo, svg) {
       const hora = reloj(modo, [1, 5]), alPaso = conPasos(svg, [3, 3]);   // al leer, a qué hora sale cada paso; y cuánto tarda
       …dibujar…; repite(capa, svg, caja, modo === 'tele');
       return { empieza: alPaso, pinta(e) { const u = hora(e, 0); … }, corre };   // u: cuánto lleva el paso; −1 si no empieza
     } });
   En la página, junto al <svg data-pieza="mia">, un <span data-revela data-solo-proyeccion> vacío por cada paso. */
import { clamp, crea, escribe, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { r2, recta } from '../../fisica/trazos.js?v=20261224-celular';
import { boton, claro, con, sinMovimiento } from './utiles-piezas.js?v=20261229-disuelve';

/* ---------- Los pasos ---------- */
const YA = () => sinMovimiento.matches ? 99 : 0;
// El estado lleva t, la hora del dibujo, y h[k], la hora en que empezó el paso k (null si no ha salido).
// dura[k]: lo que tarda el paso k; si se pica → antes, ese paso se termina.
export function conPasos(svg, dura = []) {
  const marcas = [...svg.parentNode.querySelectorAll('[data-revela]')], alPaso = () => {
    const P = svg.__pieza; if (!P || P.modo() !== 'tele') return;
    const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, van = e.h.filter(v => v !== null).length; if (n === van) return;
    P.va({ h: e.h.map((v, i) => i >= n ? null : i === n - 1 ? v ?? e.t - (n - van > 1 ? 99 : YA()) : Math.min(v ?? e.t - 99, n > van ? e.t - (dura[i] || 0) : 1e9)) });
  };
  if (marcas.length && !svg.__pasa) { svg.__pasa = new MutationObserver(alPaso); marcas.forEach(q => svg.__pasa.observe(q, { attributes: true, attributeFilter: ['class'] })); }
  return () => queueMicrotask(alPaso);
}
// Cuánto lleva cada paso. En la tele, desde que se picó →; al leer, desde su hora en SOLAS.
export const reloj = (modo, SOLAS) => (e, i) => { const h = modo === 'tele' ? e.h[i] : e.fin ? 0 : SOLAS[i]; return h === null ? -1 : e.t - h; };
const vacios = n => Array.from({ length: n }, () => null), ceros = n => Array.from({ length: n }, () => 0);
export const pasos = (n, P) => con({ t: 0, h: vacios(n), fin: false }, { t: 99, h: ceros(n), fin: true }, P);
// Volver a ver el último paso: en la tele, el que va; al leer, desde el principio.
const otra = tele => e => { if (sinMovimiento.matches) return {}; if (!tele) return { t: 0, fin: false }; const n = e.h.filter(v => v !== null).length; return n ? { h: e.h.map((v, i) => i === n - 1 ? e.t : v) } : {}; };
export const repite = (capa, svg, caja, tele) => boton(recta(capa, 0, 0, caja[2], caja[3], 'q-toca'), svg, 'Verlo otra vez', otra(tele));
export const corre = (e, seg) => e.fin || e.t > 600 ? null : { t: e.t + seg };

/* ---------- Lo escrito y lo que cambia ---------- */
export const letra = (p, x, y, s, c, ancla = 'middle') => escribe(rotulo(p, x, y, '', c, { 'text-anchor': ancla }), s);
// Cambian sólo cuando hace falta: lo que ya está igual no se vuelve a escribir.
export const tinte = (n, o) => { o = r2(clamp(o, 0, 1)); if (n.__o !== o) { n.__o = o; claro(n, o); } };
export const color = (n, de, a, k) => { k = Math.round(clamp(k, 0, 1) * 50) * 2; if (n.__k !== k) { n.__k = k; n.style.fill = `color-mix(in srgb, var(${a}) ${k}%, var(${de}))`; } };
// Un renglón por partes, [texto, clase]: cada una se enciende aparte; con todas apagadas, el renglón no existe. «H^+» sube el signo y
// «H_2» baja el número.
export function renglon(p, x, y, L, c, ancla = 'middle') {
  const t = rotulo(p, x, y, '', c, { 'text-anchor': ancla }); t.textContent = ''; let baja = 0; const van = L.map(() => 1);
  return L.map(([s, k], i) => {
    const g = crea('tspan', { class: k || null }, t); s.replace(/-/g, '−').replace(/ /g, '\u00a0').split(/([_^].)/).filter(Boolean).forEach(q => { const m = /^([_^])(.)$/.exec(q), d = m ? (m[1] === '_' ? 7 : -12) : 0; crea('tspan', { dy: d - baja || null, class: m ? 'fg-indice' : null }, g).textContent = m ? m[2] : q; baja = d; });
    return o => { o = r2(clamp(o, 0, 1)); if (g.__o !== o) { g.__o = o; pon(g, { 'fill-opacity': o, 'stroke-opacity': o, visibility: o < .01 ? 'hidden' : null }); van[i] = o; pon(t, { visibility: van.some(v => v >= .01) ? null : 'hidden' }); } };
  });
}
