/* Las piezas de «Mapas y coordenadas» que se tocan o avanzan paso a paso. La idea que las une: dos líneas que se cruzan
   dicen dónde. La horizontal es la latitud y sube o baja desde el ecuador; la vertical es la longitud y sale de Greenwich.
   Esa cruz es lo único en terracota.

   [data-pieza-mc="groenlandia"]  ¿Cuántas caben en África? Al contestar, Groenlandia viaja al ecuador. Cada punto de su costa se
                                  gira sobre la esfera (no se estira) y se vuelve a proyectar en Mercator: se achica sola.
   [data-pieza-mc="juego"]        ¿Qué ciudad está en…? Se toca el mapa; el error dice qué línea falló. En la tele son cuatro
                                  ciudades, una por cuadrante; al leer, salen al azar.
   [data-pieza-mc="escalas"]      El valle a 1:50 000 y México a 1:20 000 000: escala grande y escala pequeña.
   [data-pieza-mc="circulos"]     Cuatro círculos que en la Tierra miden lo mismo (1 500 km), en Mercator.
   [data-pieza-mc="valle"]        El mismo valle de la lámina, visto desde arriba: cada cosa pasa del paisaje al mapa y se vuelve
                                  símbolo; luego, las coordenadas, el norte, la escala, la proyección y el croquis.

   Cada dibujo depende sólo de su estado y de t: window.__mapas.<pieza>.pon(…) lo pone en cualquier instante para las pruebas. En la
   tele avanzan con __pasos y se copian con __espejo (leccion.js). Con movimiento reducido se ve el cuadro final. */

import { MUNDO } from './mapas-coordenadas-mundo.js?v=20261216';

const NS = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180;
const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const u = clamp(v); return u * u * u * (u * (u * 6 - 15) + 10); };
const tramo = (t, a, b) => clamp((t - a) / (b - a));
const mezcla = (a, b, u) => a + (b - a) * u;
const r1 = v => Math.round(v * 10) / 10;
function make(tag, attrs, padre, txt) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined && v !== null) n.setAttribute(k, typeof v === 'number' ? r1(v) : v);
  if (txt !== undefined) n.textContent = txt;
  if (padre) padre.appendChild(n);
  return n;
}
const enTele = s => document.documentElement.hasAttribute('data-proyeccion') && s.classList.contains('es-proyectada');
const avisa = s => s.dispatchEvent(new CustomEvent('tercial:cambia', { bubbles: true }));
const NB = '\u00a0';
const gLat = v => (Math.round(v) === 0 ? '0°' : Math.abs(Math.round(v)) + '°' + NB + (v > 0 ? 'N' : 'S'));
const gLon = v => (Math.round(v) === 0 ? '0°' : Math.abs(Math.round(v)) + '°' + NB + (v > 0 ? 'E' : 'O'));

// Un reloj por pieza: va de un instante a otro y dibuja; con movimiento reducido, llega de un salto.
function reloj(pinta) {
  let id = 0, t = 0, fin = 0, ant = 0;
  const paso = ahora => { t = Math.min(fin, t + Math.min(50, ahora - ant) / 1000); ant = ahora; pinta(t); id = t < fin ? requestAnimationFrame(paso) : 0; };
  return {
    va(de, a) { cancelAnimationFrame(id); id = 0; t = de; fin = a; if (quieto.matches || document.hidden) { t = a; pinta(t); return; } pinta(t); ant = performance.now(); id = requestAnimationFrame(paso); },
    pon(v) { cancelAnimationFrame(id); id = 0; t = fin = v; pinta(v); },
    get t() { return t; }, get fin() { return fin; }
  };
}
const __mapas = window.__mapas = {};

/* ================= La esfera y Mercator ================= */
const R = 360 / (2 * Math.PI), YT = R * Math.log(Math.tan(Math.PI / 4 + 85 * RAD / 2));
const mY = lat => YT - R * Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2));
const mLat = y => (2 * Math.atan(Math.exp((YT - y) / R)) - Math.PI / 2) / RAD;
// El marco de un lugar de la esfera: hacia el este, hacia el norte y hacia afuera.
function marco(lon, lat) {
  const a = lon * RAD, b = lat * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
  return [[-sa, ca, 0], [-sb * ca, -sb * sa, cb], [cb * ca, cb * sa, sb]];
}
const punto3 = (m, p) => [0, 1, 2].map(k => p[0] * m[0][k] + p[1] * m[1][k] + p[2] * m[2][k]);
const aGrados = v => [Math.atan2(v[1], v[0]) / RAD, Math.asin(clamp(v[2], -1, 1)) / RAD];
const camino = pts => 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'z';
// Los trazados del mundo vienen como «M x y l dx dy … z», en décimas de unidad.
function anillos(d) {
  return d.split('M').filter(Boolean).map(s => {
    const [a, b = ''] = s.replace('z', '').split('l'), [x0, y0] = a.match(/-?\d+/g).map(Number), n = (b.match(/-?\d+/g) || []).map(Number), pts = [[x0 / 10, y0 / 10]];
    let x = x0, y = y0;
    for (let i = 0; i + 1 < n.length; i += 2) { x += n[i]; y += n[i + 1]; pts.push([x / 10, y / 10]); }
    return pts;
  });
}
function fondoMercator(svg) {
  const H = MUNDO.mercatorAlto;
  svg.setAttribute('viewBox', `0 0 360 ${r1(H)}`);
  make('rect', { class: 'mc-mar', x: 0, y: 0, width: 360, height: H }, svg);
  const reja = make('g', { class: 'mc-reja' }, svg);
  for (let lon = -150; lon <= 150; lon += 30) make('line', { x1: lon + 180, y1: 0, x2: lon + 180, y2: H }, reja);
  Object.entries(MUNDO.mercatorParalelos).forEach(([lat, y]) => make('line', { class: +lat === 0 ? 'mc-reja__cero' : null, x1: 0, y1: y, x2: 360, y2: y }, reja));
  make('path', { class: 'mc-tierra', d: MUNDO.mercator, transform: 'scale(.1)' }, svg);
  return H;
}

/* ================= ¿Cuántas Groenlandias caben en África? ================= */
function groenlandia(raiz) {
  const svg = raiz.querySelector('svg'), opciones = raiz.querySelector('.mc-opciones'), nota = raiz.querySelector('.mc-gancho__respuesta');
  const H = fondoMercator(svg);
  make('path', { class: 'mc-tierra mc-tierra--otra', d: MUNDO.mercatorAfrica, transform: 'scale(.1)' }, svg);
  const huella = make('path', { class: 'mc-huella', d: MUNDO.mercatorGroenlandia, transform: 'scale(.1)' }, svg);
  const viaja = make('path', { class: 'mc-tierra--marca' }, svg);
  const g = make('g', { class: 'mc-rotulo-mapa', 'font-size': 10.5 }, svg);
  const letrero = make('text', { x: 137, y: 115, 'text-anchor': 'middle' }, g, 'Groenlandia');
  make('text', { x: 187, y: 208, 'text-anchor': 'end' }, g, 'África');
  make('rect', { class: 'mc-marco', x: 0, y: 0, width: 360, height: H }, svg);

  // La costa, vista desde su centro: [este, norte, afuera]. Girarla no la deforma; el tamaño lo cambia el mapa.
  const C0 = [-41.5, 72], C1 = [20, 4], m0 = marco(...C0);
  const costa = anillos(MUNDO.mercatorGroenlandia).map(a => a.map(([x, y]) => { const v = marco(x - 180, mLat(y))[2]; return m0.map(e => e[0] * v[0] + e[1] * v[1] + e[2] * v[2]); }));
  const A = [C0[0] + 180, mY(C0[1])], B = [C1[0] + 180, mY(C1[1])];
  function pinta(u) {
    const s = suave(u), c = [mezcla(A[0], B[0], s) - 180, mLat(mezcla(A[1], B[1], s))], m = marco(...c);
    viaja.setAttribute('d', costa.map(a => camino(a.map(p => { const [lon, lat] = aGrados(punto3(m, p)); return [lon + 180, mY(Math.min(84.9, lat))]; }))).join(''));
    huella.style.opacity = u > 0 ? 1 : 0;
    letrero.style.opacity = 1 - tramo(u, .04, .14) + tramo(u, .66, .8);  // mientras pasa por ahí, su nombre se quita
  }
  const R1 = reloj(t => pinta(t / 3)), botones = [...opciones.querySelectorAll('button')], buena = botones.find(b => b.hasAttribute('data-ok'));
  let hecha = null;                                                     // la opción tocada; −1 si se avanzó sin tocar
  function ve(k, salta) {
    hecha = k;
    opciones.toggleAttribute('data-respondida', k !== null);
    botones.forEach((b, i) => {
      b.classList.toggle('es-ok', k !== null && b === buena); b.classList.toggle('es-err', k === i && b !== buena);
      b.querySelector('.marca')?.remove();
      if (k !== null && (b === buena || k === i)) b.insertAdjacentHTML('beforeend', `<span class="marca">${b === buena ? '✓' : '✗'}</span>`);
      b.setAttribute('aria-disabled', String(k !== null));
    });
    nota.hidden = k === null;
    if (k === null) R1.pon(0); else if (salta) R1.pon(3); else R1.va(0, 3);
  }
  botones.forEach((b, i) => b.addEventListener('click', () => { if (hecha === null) { ve(i); avisa(raiz); } }));
  raiz.addEventListener('tercial:diapositiva', e => ve(e.detail && e.detail.direccion < 0 ? (hecha ?? -1) : null, true));
  raiz.__pasos = { siguiente() { if (hecha !== null) return false; ve(-1); return true; }, anterior() { if (hecha === null) return false; ve(null); return true; } };
  raiz.__espejo = { estado: () => hecha, aplica(v) { if (v !== hecha) ve(v === undefined ? null : v); } };
  ve(null);
  __mapas.groenlandia = { pon: u => { nota.hidden = u <= 0; R1.pon(u * 3); }, area: () => viaja.getAttribute('d') };
}

/* ================= Los círculos que miden lo mismo ================= */
function circulos(raiz) {
  const svg = raiz.querySelector('svg'), H = fondoMercator(svg), RADIO = 750 / 6371, LON = -30, LATS = [0, 30, 55, 72];
  const g = make('g', { class: 'mc-circulos' }, svg), sello = LATS.map(() => make('path', {}, g)), viaja = make('path', { class: 'mc-circulos__viaja' }, g);
  const letras = make('g', { class: 'mc-rotulo-mapa', 'font-size': 10.5 }, svg), rotulo = LATS.map(() => make('text', {}, letras, '1' + NB + '500' + NB + 'km'));
  make('rect', { class: 'mc-marco', x: 0, y: 0, width: 360, height: H }, svg);
  const aro = lat => { const m = marco(LON, lat), pts = []; for (let k = 0; k < 72; k++) { const a = k * 5 * RAD, [x, y] = aGrados(punto3(m, [Math.sin(RADIO) * Math.cos(a), Math.sin(RADIO) * Math.sin(a), Math.cos(RADIO)])); pts.push([x + 180, mY(y)]); } return pts; };
  LATS.forEach((lat, k) => { const a = aro(lat), der = Math.max(...a.map(p => p[0])); sello[k].setAttribute('d', camino(a)); rotulo[k].setAttribute('x', r1(der + 4)); rotulo[k].setAttribute('y', r1(mY(lat) - 3)); });
  const DUR = 6;
  function pinta(t) {
    const v = clamp(t / DUR) * 3, k = Math.min(2, Math.floor(v)), y = mezcla(mY(LATS[k]), mY(LATS[k + 1]), suave((v - k) / .8));
    viaja.setAttribute('d', camino(aro(mLat(y)))); viaja.style.opacity = t >= DUR ? 0 : 1;
    LATS.forEach((_, i) => { const a = clamp((v - i + (i ? .2 : 1)) * 6); sello[i].style.opacity = a; rotulo[i].style.opacity = a; });
  }
  const R1 = reloj(pinta);
  raiz.addEventListener('tercial:diapositiva', e => (e.detail && e.detail.direccion < 0 ? R1.pon(DUR) : R1.va(0, DUR)));
  alVerse(svg, () => { if (!enTele(raiz)) R1.va(0, DUR); }, () => R1.pon(DUR));
  __mapas.circulos = { pon: t => R1.pon(t), DUR, anchos: () => sello.map(p => p.getBBox().width) };
}
// Al leer, la animación empieza la primera vez que la figura se ve; mientras, queda como al final.
function alVerse(nodo, empieza, antes) {
  antes();
  if (!('IntersectionObserver' in window) || quieto.matches) return;
  const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); empieza(); } }, { threshold: .55 });
  o.observe(nodo);
}

/* ================= ¿Qué ciudad está en…? ================= */
// Comprobadas contra el mapa (scratch/mapas-coordenadas/mc-ciudades.json), en grados enteros. Las cuatro primeras, para la tele.
const CIUDADES = [['El Cairo', 30, 31, 'Egipto'], ['Río de Janeiro', -23, -43, 'Brasil'], ['Sídney', -34, 151, 'Australia'], ['Nueva York', 41, -74, 'Estados Unidos'],
  ['Lima', -12, -77, 'Perú'], ['Tokio', 36, 140, 'Japón'], ['Ciudad del Cabo', -34, 18, 'Sudáfrica'], ['Moscú', 56, 38, 'Rusia'], ['Los Ángeles', 34, -118, 'Estados Unidos'],
  ['Nueva Delhi', 29, 77, 'India'], ['Buenos Aires', -35, -58, 'Argentina'], ['Madrid', 40, -4, 'España'], ['Yakarta', -6, 107, 'Indonesia'], ['Bogotá', 5, -74, 'Colombia'],
  ['Dakar', 15, -17, 'Senegal'], ['Reikiavik', 64, -22, 'Islandia'], ['Perth', -32, 116, 'Australia'], ['Oslo', 60, 11, 'Noruega'], ['Manila', 15, 121, 'Filipinas'],
  ['Kinshasa', -4, 15, 'República Democrática del Congo'], ['La Habana', 23, -82, 'Cuba'], ['Pekín', 40, 116, 'China']];
const LADO = { N: 'La N va arriba del ecuador.', S: 'La S va abajo del ecuador.', E: 'La E va a la derecha de Greenwich.', O: 'La O va a la izquierda de Greenwich.' };
// Qué línea falló: P es lo que se tocó; T, lo que se pedía.
function diagnostica(P, T, tol) {
  const cerca = (a, b) => Math.abs(a - b) <= tol, la = cerca(P.lat, T.lat), lo = cerca(P.lon, T.lon), nLat = T.lat > 0 ? 'N' : 'S', nLon = T.lon > 0 ? 'E' : 'O';
  if (la && lo) return { ok: true };
  const espLat = cerca(P.lat, -T.lat), espLon = cerca(P.lon, -T.lon), dice = (v, meta, txt) => (Math.sign(v) !== Math.sign(meta) ? null : Math.abs(v) > Math.abs(meta) ? `Te pasaste de ${txt}.` : `Te faltó llegar a ${txt}.`);
  if (la && espLon) return { b: `Tocaste ${gLon(P.lon)}.`, t: LADO[nLon] };
  if (lo && espLat) return { b: `Tocaste ${gLat(P.lat)}.`, t: LADO[nLat] };
  if (espLat && espLon) return { b: `Tocaste ${gLat(P.lat)}, ${gLon(P.lon)}.`, t: 'Las dos letras quedaron al revés.' };
  if (cerca(P.lat, T.lon) && cerca(P.lon, T.lat)) return { b: 'Volteaste los números.', t: 'Primero va la latitud: arriba o abajo del ecuador.' };
  if (la) return { b: `La latitud está bien. Tocaste ${gLon(P.lon)}.`, t: dice(P.lon, T.lon, gLon(T.lon)) || LADO[nLon] };
  if (lo) return { b: `La longitud está bien. Tocaste ${gLat(P.lat)}.`, t: dice(P.lat, T.lat, gLat(T.lat)) || LADO[nLat] };
  return { b: `Tocaste ${gLat(P.lat)}, ${gLon(P.lon)}.`, t: `Busca primero la latitud, ${gLat(T.lat)}.` };
}
const NORTE = 80, SUR = -58;                                             // la parte del mundo que se ve
const JUEGO = {
  ancha: { x0: 58, f: 13, fn: 12, cada: 30, r: 6, nombre: 19 },
  estrecha: { x0: 96, f: 27, fn: 0, cada: 60, r: 11, nombre: 33 },
  tele: { x0: 62, f: 16, fn: 14.5, cada: 30, r: 7, nombre: 24 }
};
let clips = 0;
function juego(raiz) {
  const svg = raiz.querySelector('svg'), pregunta = raiz.querySelector('.mc-juego__pregunta'), mensaje = raiz.querySelector('.mc-juego__mensaje');
  const bVer = raiz.querySelector('[data-juego="ver"]'), bOtra = raiz.querySelector('[data-juego="otra"]'), cuenta = raiz.querySelector('.mc-juego__cuenta');
  let marcas = [], A = null, nom = '', el = null, c = 0, fase = 'pregunta', toque = null, recientes = [0], cursor = null;
  const y0 = 8, X = lon => A.x0 + (lon + 180) * 2, Y = lat => y0 + (NORTE - lat) * 2, T = () => ({ n: CIUDADES[c][0], lat: CIUDADES[c][1], lon: CIUDADES[c][2], pais: CIUDADES[c][3] });

  function arma(nombre) {
    nom = nombre; A = JUEGO[nombre]; svg.replaceChildren();
    const x0 = A.x0, x1 = X(180), y1 = Y(SUR), W = x1 + 12, H = y1 + A.f + 14, id = 'mc-clip-' + (++clips);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.setProperty('--forma', (W / H).toFixed(4));
    make('rect', { x: x0, y: y0, width: 720, height: y1 - y0 }, make('clipPath', { id }, make('defs', {}, svg)));
    make('rect', { class: 'mc-mar', x: x0, y: y0, width: 720, height: y1 - y0 }, svg);
    make('path', { class: 'mc-tierra', d: MUNDO.equi, transform: `translate(${x0} ${Y(90)}) scale(.1)` }, make('g', { 'clip-path': `url(#${id})` }, svg));
    const reja = make('g', { class: 'mc-reja' }, svg), lats = [60, 30, -30];
    for (let lon = -150; lon <= 150; lon += 30) if (lon) make('line', { x1: X(lon), y1: y0, x2: X(lon), y2: y1 }, reja);
    lats.forEach(lat => make('line', { x1: x0, y1: Y(lat), x2: x1, y2: Y(lat) }, reja));
    make('line', { class: 'mc-linea-cero', x1: x0, y1: Y(0), x2: x1, y2: Y(0) }, svg);
    make('line', { class: 'mc-linea-cero', x1: X(0), y1: y0, x2: X(0), y2: y1 }, svg);
    make('rect', { class: 'mc-marco', x: x0, y: y0, width: 720, height: y1 - y0 }, svg);
    if (A.fn) {
      const g = make('g', { class: 'mc-nombre-linea', 'font-size': A.fn }, svg);
      make('text', { x: X(-150) + 6, y: Y(0) - 5 }, g, 'Ecuador'); make('text', { x: X(0) - 6, y: y1 - 8, 'text-anchor': 'end' }, g, 'Greenwich');
    }
    const gl = make('g', { class: 'mc-grado', 'font-size': A.f }, svg);
    marcas = [...lats, 0].map(lat => ({ lat, n: make('text', { x: x0 - 8, y: Y(lat) + A.f * .36, 'text-anchor': 'end' }, gl, gLat(lat)) }));
    for (let lon = -180 + A.cada; lon < 180; lon += A.cada) marcas.push({ lon, n: make('text', { x: X(lon), y: y1 + A.f + 5, 'text-anchor': 'middle' }, gl, gLon(lon)) });
    // lo que se toca (tinta) y la respuesta (la cruz terracota)
    const gt = make('g', { class: 'mc-toque' }, svg), gr = make('g', { class: 'mc-cruz' }, svg), e = {};
    e.gt = gt; e.tv = make('line', { y1, y2: 0 }, gt); e.th = make('line', { x1: x0 }, gt);
    e.tm = make('g', {}, gt); make('circle', { r: A.r + 2 }, e.tm); make('path', { d: `M${-A.r * .5} ${-A.r * .5}L${A.r * .5} ${A.r * .5}M${A.r * .5} ${-A.r * .5}L${-A.r * .5} ${A.r * .5}` }, e.tm);
    e.gr = gr; e.rh = make('line', { x1: x0, x2: x1 }, gr); e.rv = make('line', { y1: y0, y2: y1 }, gr);
    const ficha = (clase, padre) => { const g = make('g', { class: clase }, padre); return { g, r: make('rect', {}, g), t: make('text', { 'font-size': A.f }, g) }; };
    e.fLat = ficha('mc-ficha', gr); e.fLon = ficha('mc-ficha', gr); e.tLat = ficha('mc-ficha', gt); e.tLon = ficha('mc-ficha', gt);
    e.dot = make('circle', { class: 'mc-punto', r: A.r }, gr); e.nom = make('text', { class: 'mc-juego__ciudad', 'font-size': A.nombre }, gr);
    el = e;
  }
  // El valor sobre el eje; los números de la cuadrícula que quedarían debajo se quitan mientras.
  function eje(f, txt, lat, lon) {
    const ancho = txt.length * A.f * .62, alto = A.f * 1.25;
    f.t.textContent = txt;
    if (lat !== null) { f.t.setAttribute('x', A.x0 - 8); f.t.setAttribute('y', r1(Y(lat) + A.f * .36)); f.t.setAttribute('text-anchor', 'end'); f.r.setAttribute('x', r1(A.x0 - 6 - ancho)); f.r.setAttribute('y', r1(Y(lat) - alto / 2)); }
    else { const x = clamp(X(lon), A.x0 + ancho / 2 - 20, X(180) - ancho / 2 + 10); f.t.setAttribute('x', r1(x)); f.t.setAttribute('y', r1(Y(SUR) + A.f + 5)); f.t.setAttribute('text-anchor', 'middle'); f.r.setAttribute('x', r1(x - ancho / 2)); f.r.setAttribute('y', r1(Y(SUR) + 4)); }
    f.r.setAttribute('width', r1(ancho)); f.r.setAttribute('height', r1(alto));
    marcas.forEach(m => { if (lat !== null ? m.lat !== undefined && Math.abs(Y(m.lat) - Y(lat)) < alto : m.lon !== undefined && Math.abs(X(m.lon) - X(lon)) < ancho + 2) m.n.style.opacity = 0; });
  }
  const DUR = 2.6;
  function pinta(t) {
    const q = T(), abierta = fase === 'bien' || fase === 'respuesta', marca = cursor || (fase === 'mal' ? toque : null);
    el.gt.style.display = marca ? '' : 'none'; el.gr.style.display = abierta ? '' : 'none'; marcas.forEach(m => { m.n.style.opacity = 1; });
    if (marca) {
      const x = X(marca.lon), y = Y(marca.lat);
      el.tm.setAttribute('transform', `translate(${r1(x)} ${r1(y)})`); el.tm.classList.toggle('es-cursor', !!cursor);
      el.th.setAttribute('y1', r1(y)); el.th.setAttribute('y2', r1(y)); el.th.setAttribute('x2', r1(x)); el.tv.setAttribute('x1', r1(x)); el.tv.setAttribute('x2', r1(x)); el.tv.setAttribute('y2', r1(y));
      if (!cursor) { eje(el.tLat, gLat(marca.lat), marca.lat, null); eje(el.tLon, gLon(marca.lon), null, marca.lon); }
      el.tLat.g.style.display = el.tLon.g.style.display = cursor ? 'none' : '';
    }
    if (!abierta) return;
    const de = fase === 'bien' && toque ? toque : { lat: 0, lon: 0 }, ini = fase === 'bien' ? 0 : .15;
    const uLat = suave(tramo(t, ini, ini + 1)), uLon = suave(tramo(t, ini + 1.05, ini + 2.05)), lat = mezcla(de.lat, q.lat, uLat), lon = mezcla(de.lon, q.lon, uLon), fin = tramo(t, ini + 2.05, DUR);
    el.rh.setAttribute('y1', r1(Y(lat))); el.rh.setAttribute('y2', r1(Y(lat))); el.rv.setAttribute('x1', r1(X(lon))); el.rv.setAttribute('x2', r1(X(lon)));
    el.rv.style.opacity = fase === 'bien' ? 1 : tramo(t, ini + 1, ini + 1.15);
    eje(el.fLat, gLat(lat), lat, null); eje(el.fLon, gLon(lon), null, lon); el.fLon.g.style.opacity = el.rv.style.opacity;
    el.dot.setAttribute('cx', r1(X(q.lon))); el.dot.setAttribute('cy', r1(Y(q.lat))); el.dot.setAttribute('r', r1(A.r * suave(fin)));
    const izq = q.lon > 95; el.nom.textContent = q.n; el.nom.setAttribute('text-anchor', izq ? 'end' : 'start');
    el.nom.setAttribute('x', r1(X(q.lon) + (izq ? -1 : 1) * (A.r + 6))); el.nom.setAttribute('y', r1(Y(q.lat) - A.r - 5)); el.nom.style.opacity = fin;
  }
  const R1 = reloj(pinta);
  const donde = q => `<b>${q.n}</b>: ${Math.abs(q.lat)}° ${q.lat > 0 ? 'arriba' : 'abajo'} del ecuador, ${Math.abs(q.lon)}° a la ${q.lon > 0 ? 'derecha' : 'izquierda'} de Greenwich.`;
  function ve(n, f, p, salta) {
    c = n; fase = f; toque = p || null; cursor = null;
    const q = T(), abierta = f === 'bien' || f === 'respuesta';
    pregunta.innerHTML = `¿Qué ciudad está en <span class="mc-nw">${gLat(q.lat)}, ${gLon(q.lon)}</span>?`;
    if (cuenta) cuenta.textContent = c < 4 ? `${c + 1} de 4` : '';
    const d = f === 'mal' ? diagnostica(toque, q, tolerancia()) : null;
    mensaje.innerHTML = abierta ? donde(q) : d ? `<b>${d.b}</b> ${d.t}` : '';
    mensaje.classList.toggle('es-mal', f === 'mal');
    if (bVer) { bVer.hidden = abierta; bOtra.hidden = !abierta; }
    raiz.toggleAttribute('data-abierta', abierta);
    if (!abierta || salta) R1.pon(abierta ? DUR : 0); else R1.va(0, DUR);
  }
  const tolerancia = () => (nom === 'estrecha' ? 10 : 7);
  function lee(e) {                                                      // del toque a grados
    const r = svg.getBoundingClientRect(), W = svg.viewBox.baseVal.width, k = W / r.width, lon = ((e.clientX - r.left) * k - A.x0) / 2 - 180, lat = NORTE - ((e.clientY - r.top) * k - y0) / 2;
    return lon < -184 || lon > 184 || lat > NORTE + 3 || lat < SUR - 3 ? null : { lat: r1(clamp(lat, SUR, NORTE)), lon: r1(clamp(lon, -180, 180)) };
  }
  function prueba(p) {
    if (!p || fase === 'bien' || fase === 'respuesta') return;
    ve(c, diagnostica(p, T(), tolerancia()).ok ? 'bien' : 'mal', p); avisa(raiz);
  }
  svg.addEventListener('click', e => prueba(lee(e)));
  // Con el mouse, dos líneas siguen al cursor sin decir los grados: hay que leerlos en las orillas.
  svg.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || fase === 'bien' || fase === 'respuesta') return; cursor = lee(e); pinta(R1.t); });
  svg.addEventListener('pointerleave', () => { if (cursor) { cursor = null; pinta(R1.t); } });
  // Con el teclado (sólo al leer): las flechas mueven la cruz y Enter la fija.
  svg.addEventListener('keydown', e => {
    if (enTele(raiz)) return;
    const d = { ArrowUp: [5, 0], ArrowDown: [-5, 0], ArrowLeft: [0, -5], ArrowRight: [0, 5] }[e.key], abierta = fase === 'bien' || fase === 'respuesta';
    if (d && !abierta) { e.preventDefault(); const p = cursor || { lat: 0, lon: 0 }; cursor = { lat: clamp(p.lat + d[0], SUR, NORTE), lon: clamp(p.lon + d[1], -180, 180) }; pinta(R1.t); svg.setAttribute('aria-valuetext', gLat(cursor.lat) + ', ' + gLon(cursor.lon)); }
    if ((e.key === 'Enter' || e.key === ' ') && cursor) { e.preventDefault(); prueba(cursor); }
  });
  function otra() {
    let n; do { n = Math.floor(Math.random() * CIUDADES.length); } while (recientes.includes(n));
    recientes.push(n); if (recientes.length > 9) recientes.shift();
    ve(n, 'pregunta');
  }
  if (bVer) bVer.addEventListener('click', () => ve(c, 'respuesta'));
  if (bOtra) bOtra.addEventListener('click', () => { otra(); svg.focus({ preventScroll: true }); });
  const acomoda = () => { const w = svg.getBoundingClientRect().width, n = enTele(raiz) ? 'tele' : w && w < 540 ? 'estrecha' : 'ancha'; if (n !== nom) { arma(n); pinta(R1.t); } };
  raiz.__pasos = {
    siguiente() { if (fase === 'pregunta' || fase === 'mal') { ve(c, 'respuesta'); return true; } if (c < 3) { ve(c + 1, 'pregunta'); return true; } return false; },
    anterior() { if (fase !== 'pregunta') { ve(c, 'pregunta'); return true; } if (c > 0 && c < 4) { ve(c - 1, 'respuesta', null, true); return true; } return false; }
  };
  raiz.__espejo = { estado: () => ({ c, fase, toque }), aplica(v) { if (!v || (v.c === c && v.fase === fase && JSON.stringify(v.toque) === JSON.stringify(toque))) return; ve(v.c, v.fase, v.toque); } };
  raiz.addEventListener('tercial:diapositiva', e => { acomoda(); if (e.detail && e.detail.direccion < 0) ve(3, 'respuesta', null, true); else ve(0, 'pregunta'); });
  raiz.addEventListener('tercial:sale', () => setTimeout(() => { acomoda(); ve(c, 'pregunta'); }, 60));
  if ('ResizeObserver' in window) new ResizeObserver(acomoda).observe(svg);
  arma('ancha'); ve(0, 'pregunta'); acomoda();
  __mapas.juego = { pon: (n, f, p, t) => { ve(n, f, p, true); if (t !== undefined) R1.pon(t); }, diagnostica, CIUDADES, DUR, toca: (lat, lon) => { const r = svg.getBoundingClientRect(), k = r.width / svg.viewBox.baseVal.width; return [r.left + X(lon) * k, r.top + Y(lat) * k]; }, estado: () => ({ c, fase, toque, nom }) };
}

/* ================= El valle, visto desde arriba ================= */
// 440 × 364 unidades; 40 son 1 km (11 km por 9.1 km). A 19° N, un minuto de latitud mide 1.845 km y uno de longitud, 1.755.
const V = { W: 440, H: 364, km: 40, x: m => 440 - (m - 37) * 70.2, y: m => (5.2 - m) * 73.8 };
const TEMPLO = [V.x(39), V.y(3)];                                       // 19° 03′ N, 98° 39′ O
const RIO_V = 'M112 126C92 146 108 172 92 200S50 238 60 268S120 326 186 322S330 272 448 288';
const CAMINO_V = 'M-8 262C40 252 74 262 112 254S196 246 226 224S262 170 276 128S310 48 330 -8';
const PARCELAS_V = ['M120 192L206 178L213 228L128 242Z', 'M122 270L214 254L221 296L134 305Z'];
const ARBOLES = [[22, 158], [42, 150], [62, 160], [32, 176], [53, 180], [74, 176], [20, 196], [41, 202], [63, 200], [30, 220]];
const CASAS = [[206, 100], [226, 92], [246, 102], [214, 122], [236, 124], [224, 146], [250, 146]];
const VOLCAN = [42, 38];
const curva = (r, k) => {                                               // una curva de nivel: una vuelta irregular alrededor de la cima
  const q = [], n = 28; let d = '';
  for (let a = 0; a < n; a++) { const t = a / n * 2 * Math.PI, rr = r * (1 + .06 * Math.sin(2 * t + k * .5) + .04 * Math.sin(3 * t + 1.3 * k)); q.push([VOLCAN[0] + rr * 1.05 * Math.cos(t), VOLCAN[1] + rr * .93 * Math.sin(t)]); }
  for (let a = 0; a < n; a++) { const p0 = q[(a + n - 1) % n], p1 = q[a], p2 = q[(a + 1) % n], p3 = q[(a + 2) % n]; d += `${a ? '' : `M${r1(p1[0])} ${r1(p1[1])}`}C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`; }
  return d + 'Z';
};
// Los símbolos, dibujados alrededor de (0, 0).
const SIMBOLO = {
  volcan: g => make('path', { class: 'v-tinta', d: 'M0 -12L13 10H-13Z' }, g),
  bosque: g => make('path', { class: 'v-verde', d: 'M0 -12L7.5 3H-7.5ZM-1.5 3H1.5V9H-1.5Z' }, g),
  rio: g => make('path', { class: 'v-rio', d: 'M-15 3Q-7.5 -7 0 1T15 0' }, g),
  parcelas: g => { make('path', { class: 'v-parcela', d: 'M-14 -8.5H14V8.5H-14Z' }, g); make('path', { class: 'v-surco', d: 'M-7 -8.5V8.5M0 -8.5V8.5M7 -8.5V8.5' }, g); },
  carretera: g => { make('path', { class: 'v-camino', d: 'M-16 0H16' }, g); make('path', { class: 'v-camino v-camino--centro', d: 'M-16 0H16' }, g); },
  fabrica: g => make('path', { class: 'v-tinta', d: 'M-17 10V-10L-6 -2V-10L5 -2V-10L17 -2V10Z' }, g),
  casas: g => make('path', { class: 'v-casa', d: 'M-7 -7H7V7H-7Z' }, g),
  templo: g => make('path', { class: 'v-tinta', d: 'M-10 11V-2L0 -10L10 -2V11ZM-1.4 -21H1.4V-17.6H5V-15H1.4V-9H-1.4V-15H-5V-17.6H-1.4Z' }, g),
  palacio: g => make('path', { class: 'v-tinta', d: 'M-9 13V-15H-6.4V13ZM-6.4 -15H12V-3H-6.4Z' }, g)
};
// De cada cosa: su nombre, dónde está en la lámina (píxeles de la imagen) y dónde en el mapa.
const COSAS = [['volcan', 'volcán', [268, 345], VOLCAN], ['bosque', 'bosque', [150, 560], ARBOLES[4]], ['rio', 'río', [255, 866], [186, 322]], ['parcelas', 'parcelas', [370, 830], [166, 210]],
  ['fabrica', 'fábrica', [535, 575], [156, 104]], ['carretera', 'carretera', [385, 727], [226, 224]], ['casas', 'casas', [800, 590], CASAS[4]], ['templo', 'templo', [1085, 520], TEMPLO], ['palacio', 'palacio', [1410, 610], [376, 176]]];
// El contenido del mapa: cada cosa en su grupo, para que aparezca cuando llega su símbolo.
function dibujaValle(g) {
  const id = 'mc-clip-' + (++clips), G = {};
  make('rect', { width: V.W, height: V.H }, make('clipPath', { id }, g));
  make('rect', { class: 'v-papel', width: V.W, height: V.H }, g);
  const reja = make('g', { class: 'v-reja' }, g), dentro = make('g', { 'clip-path': `url(#${id})` }, g), grupo = n => (G[n] = make('g', {}, dentro));
  [42, 40, 38].forEach(m => make('line', { x1: V.x(m), y1: 0, x2: V.x(m), y2: V.H }, reja)); [4, 2].forEach(m => make('line', { x1: 0, y1: V.y(m), x2: V.W, y2: V.y(m) }, reja));
  const v = grupo('volcan'); [26, 50, 76, 102].forEach((r, k) => make('path', { class: 'v-curva', d: curva(r, k) }, v));
  const p = grupo('parcelas'); PARCELAS_V.forEach(d => make('path', { class: 'v-parcela', d }, p));
  make('path', { class: 'v-surco', d: 'M137 189L145 239M154 186L162 236M171 184L179 234M188 181L196 231M140 267L152 303M159 264L170 302M178 260L188 300M197 257L206 297' }, p);
  G.rio = make('path', { class: 'v-rio', d: RIO_V, pathLength: 1 }, dentro);
  G.carretera = make('g', {}, dentro); G.c1 = make('path', { class: 'v-camino', d: CAMINO_V, pathLength: 1 }, G.carretera); G.c2 = make('path', { class: 'v-camino v-camino--centro', d: CAMINO_V, pathLength: 1 }, G.carretera);
  const b = grupo('bosque'); ARBOLES.forEach((a, k) => { if (k !== 4) SIMBOLO.bosque(make('g', { transform: `translate(${a[0]} ${a[1]})` }, b)); });
  const c = grupo('casas'); CASAS.forEach((a, k) => { if (k !== 4) SIMBOLO.casas(make('g', { transform: `translate(${a[0]} ${a[1]})` }, c)); });
  make('rect', { class: 'v-marco', width: V.W, height: V.H }, g);
  return { G, reja, dentro };
}
const FIJOS = ['volcan', 'bosque', 'fabrica', 'casas', 'templo', 'palacio'];  // los que se quedan como símbolo; el río, la carretera y las parcelas se vuelven dibujo

const PARTES = [
  { id: 'simbologia', tele: '<b>Simbología:</b> qué quiere decir cada dibujo y cada color.' },
  { id: 'coordenadas', tele: '<b>Coordenadas:</b> el templo está en 19°' + NB + '03′' + NB + 'N, 98°' + NB + '39′' + NB + 'O.' },
  { id: 'orientacion', tele: '<b>Orientación:</b> hacia dónde queda el norte.' },
  { id: 'escala', tele: '<b>Escala:</b> cada tramo de la barra es 1' + NB + 'km de verdad.' },
  { id: 'proyeccion', tele: '<b>Proyección:</b> cómo se aplanó la Tierra para dibujarla.' },
  { id: 'croquis', tele: 'Sin escala ni coordenadas, es un <b>croquis</b>.' }
];
const VALLE = {
  ancha: { W: 1240, H: 440, foto: [1, 44, 469, 312.7], hoja: [496, 1, 743, 438], mapa: [540, 44], leyenda: [1006, 66], filas: 9, paso: 29.5, col: 0, barra: [1006, 383], proy: [1006, 419], f: 21, ft: 24, fe: 19 },
  estrecha: { W: 500, H: 1000, foto: [1, 1, 498, 332], hoja: [1, 352, 498, 646], mapa: [46, 392], leyenda: [30, 824], filas: 3, paso: 32, col: 160, barra: [32, 968], proy: [486, 978], f: 21, ft: 23, fe: 18 }
};
function valle(raiz) {
  const svg = raiz.querySelector('svg'), linea = raiz.querySelector('.mc-valle__linea'), panel = raiz.querySelector('[data-panel-valle]'), botones = [...raiz.querySelectorAll('[data-parte]')];
  const FOTO = raiz.dataset.foto;
  let A = null, nom = '', el = null, k = 6, lectura = 'simbologia';       // k: hasta qué parte se ve (en la tele); lectura: la parte marcada al leer
  const D = .32, VUELO = .3 + (COSAS.length - 1) * D + 2;

  function arma(nombre) {
    nom = nombre; A = VALLE[nombre]; svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${A.W} ${A.H}`); svg.style.setProperty('--forma', (A.W / A.H).toFixed(4));
    const e = {}, defs = make('defs', {}, svg), [fx, fy, fw, fh] = A.foto, [mx, my] = A.mapa, id = 'mc-clip-' + (++clips), mano = 'mc-mano-' + clips;
    make('rect', { x: fx, y: fy, width: fw, height: fh, rx: 8 }, make('clipPath', { id }, defs));
    const fil = make('filter', { id: mano, x: '-5%', y: '-5%', width: '110%', height: '110%' }, defs);
    make('feTurbulence', { type: 'fractalNoise', baseFrequency: '.017', numOctaves: '2', seed: '8', result: 'r' }, fil); make('feDisplacementMap', { in: 'SourceGraphic', in2: 'r', scale: 11, xChannelSelector: 'R', yChannelSelector: 'G' }, fil);
    // la hoja del mapa
    const [hx, hy, hw, hh] = A.hoja; make('rect', { class: 'v-hoja', x: hx, y: hy, width: hw, height: hh, rx: 6 }, svg);
    make('text', { class: 'v-titulo', x: mx + V.W / 2, y: my - 16, 'text-anchor': 'middle', 'font-size': A.ft }, svg, 'Un valle de México');
    const gm = make('g', { transform: `translate(${mx} ${my})` }, svg); Object.assign(e, dibujaValle(gm));
    // coordenadas: la cuadrícula ya está; aquí, sus números y la cruz del templo
    e.ejes = make('g', { class: 'v-eje', 'font-size': A.fe }, gm);
    [42, 40, 38].forEach(m => make('text', { x: V.x(m), y: V.H + A.fe + 5, 'text-anchor': 'middle' }, e.ejes, `98° ${m}′`));
    [4, 2].forEach(m => make('text', { transform: `translate(-9 ${r1(V.y(m))}) rotate(-90)`, 'text-anchor': 'middle' }, e.ejes, `19° 0${m}′`));
    e.cruz = make('g', { class: 'v-cruz', 'font-size': A.fe }, gm); make('path', { d: `M0 ${r1(TEMPLO[1])}H${V.W}M${r1(TEMPLO[0])} 0V${V.H}` }, e.cruz);
    make('text', { x: r1(TEMPLO[0] + 8), y: V.H - 11 }, e.cruz, '98° 39′ O'); make('text', { x: V.W - 7, y: r1(TEMPLO[1] - 8), 'text-anchor': 'end' }, e.cruz, '19° 03′ N');
    e.norte = make('g', { class: 'v-norte', transform: `translate(${V.W - 30} 16)` }, gm); make('path', { d: 'M0 0L12 38L0 29L-12 38Z' }, e.norte); make('text', { y: 59, 'text-anchor': 'middle', 'font-size': 21 }, e.norte, 'N');
    // simbología
    const [lx, ly] = A.leyenda; e.ley = make('g', { class: 'v-leyenda' }, svg); e.leyT = make('text', { class: 'v-rotulo', x: lx, y: ly, 'font-size': A.ft }, e.ley, 'Simbología');
    e.filas = COSAS.map(([n, t], i) => { const g = make('g', { transform: `translate(${lx + 16 + Math.floor(i / A.filas) * A.col} ${r1(ly + 30 + (i % A.filas) * A.paso)})` }, e.ley), ic = make('g', { transform: n === 'templo' || n === 'palacio' ? 'translate(0 2) scale(.8)' : n === 'volcan' ? 'scale(.9)' : 'scale(1)' }, g); SIMBOLO[n](ic); make('text', { x: 30, y: 7, 'font-size': A.f }, g, t); return g; });
    // escala y proyección
    const [bx, by] = A.barra; e.escala = make('g', { class: 'v-escala', 'font-size': A.fe + 1 }, svg);
    [0, 1, 2].forEach(i => make('rect', { class: i % 2 ? 'hueco' : null, x: bx + i * V.km, y: by, width: V.km, height: 9 }, e.escala)); [0, 1, 2, 3].forEach(i => make('text', { x: bx + i * V.km, y: by - 7, 'text-anchor': i ? 'middle' : 'start' }, e.escala, i === 3 ? '3 km' : String(i)));
    e.proy = make('text', { class: 'v-proy', x: A.proy[0], y: A.proy[1], 'font-size': A.f - 2 }, svg, 'Proyección cónica');
    if (nombre === 'estrecha') e.proy.setAttribute('text-anchor', 'end');
    // el paisaje y, en su lugar, el croquis
    e.foto = make('g', { 'clip-path': `url(#${id})` }, svg); make('image', { href: FOTO, x: fx, y: fy, width: fw, height: fh }, e.foto); make('rect', { class: 'v-filo', x: fx, y: fy, width: fw, height: fh, rx: 8 }, svg);
    e.croquis = make('g', { class: 'v-croquis' }, svg); make('rect', { class: 'v-hoja', x: fx, y: fy, width: fw, height: fh, rx: 8 }, e.croquis);
    croquis(make('g', { transform: `translate(${fx} ${fy}) scale(${(fw / 470).toFixed(4)})` }, e.croquis), `url(#${mano})`);
    // los símbolos que viajan del paisaje al mapa
    e.vuela = COSAS.map(([n, , a, b]) => { const g = make('g', {}, svg), h = make('circle', { class: 'v-halo', r: 23 }, g); SIMBOLO[n](make('g', {}, g)); return { n, g, h, de: [fx + a[0] * fw / 1536, fy + a[1] * fh / 1024], a: [mx + b[0], my + b[1]] }; });
    el = e;
  }
  function pinta(t) {
    // t: el vuelo de los símbolos; lo demás aparece y desaparece con una transición (CSS)
    const llego = i => tramo(t, .3 + i * D + 1.35, .3 + i * D + 2);
    el.vuela.forEach((v, i) => {
      const s = .3 + i * D, sale = tramo(t, s, s + .3), u = suave(tramo(t, s + .5, s + 1.45)), fijo = FIJOS.includes(v.n), queda = llego(i);
      const x = mezcla(v.de[0], v.a[0], u), y = mezcla(v.de[1], v.a[1], u) - Math.sin(u * Math.PI) * 34;
      v.g.setAttribute('transform', `translate(${r1(x)} ${r1(y)}) scale(${(sale * mezcla(1.15, 1, u) || .001).toFixed(3)})`);
      v.g.style.opacity = sale * (fijo ? 1 : 1 - queda); v.h.style.opacity = 1 - tramo(t, s + 1.2, s + 1.5);
      el.filas[i].style.opacity = queda;
      if (v.n === 'rio') { el.G.rio.style.strokeDasharray = '1 1'; el.G.rio.style.strokeDashoffset = String(1 - queda); el.G.rio.style.opacity = queda > 0 ? 1 : 0; }
      else if (v.n === 'carretera') { [el.G.c1, el.G.c2].forEach(p => { p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = String(1 - queda); }); el.G.carretera.style.opacity = queda > 0 ? 1 : 0; }
      else if (el.G[v.n]) el.G[v.n].style.opacity = queda;
    });
    el.leyT.style.opacity = tramo(t, 1.2, 1.6);
  }
  const R1 = reloj(pinta);
  // Qué se ve y qué va en terracota.
  function muestra() {
    const tele = enTele(raiz), hasta = tele ? k : 6, marcada = tele ? (k ? PARTES[k - 1].id : null) : lectura, ve = (n, si, id) => { n.style.opacity = si ? 1 : 0; n.classList.toggle('es-actual', marcada === id); };
    ve(el.ejes, hasta >= 2, 'coordenadas'); el.reja.style.opacity = hasta >= 2 ? 1 : 0; ve(el.cruz, marcada === 'coordenadas', 'coordenadas');
    ve(el.norte, hasta >= 3, 'orientacion'); ve(el.escala, hasta >= 4, 'escala'); ve(el.proy, hasta >= 5, 'proyeccion'); el.leyT.classList.toggle('es-actual', marcada === 'simbologia');
    el.vuela[7].g.classList.toggle('es-actual', marcada === 'coordenadas');
    el.croquis.style.opacity = marcada === 'croquis' ? 1 : 0;
    if (linea) linea.innerHTML = tele && k ? PARTES[k - 1].tele : '';
    botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.parte === lectura)));
    if (panel) panel.innerHTML = lectura ? raiz.querySelector(`template[data-de="${lectura}"]`).innerHTML : '';
  }
  function ve(n, salta) { const antes = k; k = n; if (n === 0) R1.pon(0); else if (n === 1 && antes < 1 && !salta) R1.va(0, VUELO); else R1.pon(VUELO); muestra(); }
  botones.forEach(b => b.addEventListener('click', () => { lectura = lectura === b.dataset.parte ? null : b.dataset.parte; if (lectura === 'simbologia') R1.va(0, VUELO); else R1.pon(VUELO); muestra(); }));
  const acomoda = () => { const w = svg.getBoundingClientRect().width, n = !enTele(raiz) && w && w < 640 ? 'estrecha' : 'ancha'; if (n !== nom) { arma(n); pinta(R1.t); muestra(); } };
  raiz.__pasos = { siguiente() { if (k >= 6) return false; ve(k + 1); return true; }, anterior() { if (k <= 0) return false; ve(k - 1, true); return true; } };
  raiz.__espejo = { estado: () => k, aplica(v) { if (v >= 0 && v !== k) ve(v); } };
  raiz.addEventListener('tercial:diapositiva', e => { acomoda(); ve(e.detail && e.detail.direccion < 0 ? 6 : 0, true); });
  raiz.addEventListener('tercial:sale', () => setTimeout(() => { acomoda(); R1.pon(VUELO); muestra(); }, 60));
  if ('ResizeObserver' in window) new ResizeObserver(acomoda).observe(svg);
  arma('ancha'); R1.pon(VUELO); acomoda(); muestra();
  alVerse(svg, () => { if (!enTele(raiz)) R1.va(0, VUELO); }, () => R1.pon(VUELO));
  __mapas.valle = { pon: (n, t) => { ve(n, true); if (t !== undefined) R1.pon(t); }, marca: p => { lectura = p; muestra(); }, VUELO };
}
// El croquis: el mismo valle, como se dibuja a mano para explicar cómo llegar. Nada está a escala.
function croquis(g, filtro) {
  const d = make('g', { class: 'v-trazo', filter: filtro }, g), p = (t, c) => make('path', { d: t, class: c }, d);
  p('M22 118L78 40L96 58L112 44L168 122'); p('M66 58L78 68L88 60L98 70L104 54');
  [[36, 158], [62, 150], [88, 160]].forEach(([x, y]) => p(`M${x} ${y - 20}L${x + 11} ${y}H${x - 11}ZM${x} ${y}V${y + 9}`));
  p('M14 214C70 196 92 262 168 268S330 246 458 270'); p('M14 230C66 212 88 278 166 284S330 262 458 286');
  p('M22 196C110 190 160 206 236 190S330 176 456 188', 'v-trazo--via');
  const casa = (x, y, a, h) => p(`M${x} ${y}V${y - h}H${x + a}V${y}ZM${x - 5} ${y - h}L${x + a / 2} ${y - h - 17}L${x + a + 5} ${y - h}`);
  casa(178, 168, 32, 22); casa(222, 160, 32, 22);
  p('M288 164V104L316 80L344 104V164ZM316 80V58M308 66H324M307 164V140A9 9 0 0 1 325 140V164'); p('M384 166V120H446V166ZM400 166V134M416 166V134M431 166V134M415 120V84M415 84H440V98H415');
  const l = make('g', { class: 'v-letra', 'font-size': 20 }, g);
  [['casas', 214, 118], ['templo', 316, 46], ['palacio', 420, 72], ['río', 300, 240], ['volcán', 124, 32]].forEach(([t, x, y]) => make('text', { x, y, 'text-anchor': 'middle' }, l, t));
}

/* ================= Escala grande y escala pequeña ================= */
function escalas(raiz) {
  const [a, b] = raiz.querySelectorAll('svg'), M = MUNDO.mexico;
  a.setAttribute('viewBox', `-2 -2 ${V.W + 4} ${V.H + 4}`); const { reja } = dibujaValle(a); reja.remove();
  COSAS.forEach(([n, , , p]) => { if (FIJOS.includes(n)) SIMBOLO[n](make('g', { transform: `translate(${r1(p[0])} ${r1(p[1])})` }, a)); });
  b.setAttribute('viewBox', `-2 -2 ${M.ancho + 4} ${r1(M.alto + 4)}`);
  [['v-papel', M.marco], ['v-vecino', M.vecinos], ['v-pais', M.pais], ['v-limites', M.estados], ['v-marco', M.marco]].forEach(([c, d]) => make('path', { class: c, d, transform: 'scale(.1)' }, b));
  make('circle', { class: 'v-aqui', cx: 235.4, cy: 185.1, r: 4.6 }, b);
  make('text', { class: 'v-aqui__texto', x: 244, y: 178, 'font-size': 15 }, b, 'el valle');
}

const PIEZAS = { groenlandia, circulos, juego, valle, escalas };
document.querySelectorAll('[data-pieza-mc]').forEach(s => PIEZAS[s.dataset.piezaMc](s));
