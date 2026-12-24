/* piezas.js — lo que se explica moviéndolo, cuando además tiene su propio movimiento (Física y Química).

   Es hermano de matematicas/moviles.js y usa sus mismas herramientas (matematicas/figuras.js): las asas, los
   letreros, lo que se escribe en los [data-dice="…"] de la pantalla y el espejo de la tele. Lo que agrega es un
   reloj (un columpio que se suelta, unas partículas que chocan), un recorrido que la pieza hace sola al llegar y
   tres tamaños: la tele, la lectura y el celular.

     <svg data-pieza="lente" data-o='{"d":30}' role="group" aria-label="…"></svg>

   Cada pieza es { inicio, caja, arma, … }:
     inicio  su estado al empezar (data-o lo cambia). Es un objeto de datos: es lo que viaja al espejo;
     caja    (modo, estado) → [x, y, ancho, alto], el viewBox en 'tele', 'lee' y 'cel'. En la tele, 10 miden 1 u;
     arma    (capa, estado, modo, svg) → { pinta(estado), corre?(estado, segundos), asas? }. Dibuja una vez;
             pinta acomoda; corre avanza lo que se mueve solo y regresa lo que cambió (null: ya está quieto);
     asas    { nombre, en(e) → [x, y], mueve(e, x, y), pasa(e, d, tecla), toma?(e), suelta?(e), dicho?(e), zona?, r?, clase? };
     dice    (estado) → lo que se escribe en la pantalla; todos(estado) → los estados con los que se mide la letra;
     guion   { de(e), pone(v, e), pasos: [[valor, ms de camino, ms de pausa], …] }: se recorre una vez al llegar,
             hasta que alguien toma la pieza. Con «lineal», sin arranque ni frenado: lo que cae ya trae los suyos. Con
             movimiento reducido no se recorre.
   Con "fijo": true es el mismo dibujo, quieto y sin asas: acompaña a una cuenta. */
import { asa, avisa, clamp, crea as nace, dice, fraccion, largos, menos, pon, refleja, rotulo } from '../../matematicas/figuras.js?v=20261222-tele';

export { avisa, clamp, fraccion, menos, pon, rotulo };
export const suave = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const num = (v, n = 1) => menos(String(+(+v).toFixed(n)));
export const imana = (v, lista, d) => { for (const q of lista) if (Math.abs(v - q) < d) return q; return v; };
// Cambia lo que dice un letrero: «d_o» baja el índice y «x^2» sube el exponente.
export function escribe(t, s) {
  s = menos(s);
  if (t.__s === s) return t;
  t.__s = s; t.textContent = '';
  let baja = 0;
  s.split(/([_^]\{[^}]+\}|[_^].)/).filter(Boolean).forEach(p => {
    const m = /^([_^])\{?([^}]+)\}?$/.exec(p), d = m ? (m[1] === '_' ? 5 : -8) : 0;
    crea('tspan', { dy: d - baja, class: m ? 'fg-indice' : null }, t).textContent = m ? m[2] : p;
    baja = d;
  });
  return t;
}
export const camino = (...ps) => 'M' + ps.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L');

const raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const angosto = matchMedia('(max-width: 40rem)');
const modoDe = () => raiz.hasAttribute('data-proyeccion') ? 'tele' : angosto.matches ? 'cel' : 'lee';

/* ---------- Las imágenes ---------- */
// Al leer, una imagen se pide cuando su dibujo está por verse: las que sólo salen en la tele no le cuestan datos a nadie
// en su celular. Al proyectar se piden todas de una vez, para que ninguna llegue tarde a su pantalla; y en una compu, al
// terminar de cargar, para que la lección se imprima completa.
let todas = false;
const esperan = new Map();
const cerca = new IntersectionObserver(xs => { for (const x of xs) if (x.isIntersecting) pide(x.target); }, { rootMargin: '150% 0px' });
function pide(svg) {
  cerca.unobserve(svg);
  for (const n of esperan.get(svg) || []) { pon(n, { href: n.dataset.href }); n.removeAttribute('data-href'); }
  esperan.delete(svg);
}
export function crea(tag, attrs, padre) {
  const svg = tag === 'image' && padre && padre.closest('svg[data-pieza]');
  if (!svg || (todas = todas || raiz.hasAttribute('data-proyeccion'))) return nace(tag, attrs, padre);
  const { href, ...otros } = attrs, n = nace(tag, { ...otros, 'data-href': href }, padre);
  if (!esperan.has(svg)) esperan.set(svg, []);
  esperan.get(svg).push(n); cerca.observe(svg);
  return n;
}
const pideTodas = () => { todas = true; [...esperan.keys()].forEach(pide); };
addEventListener('beforeprint', pideTodas);
if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('load', () => setTimeout(pideTodas, 1200));

/* ---------- Un solo reloj para todas ---------- */
const vivas = new Set();
let cuadro = 0, antes = 0;
function tic(t) {
  cuadro = 0;
  const seg = antes ? Math.min((t - antes) / 1000, .05) : 0;
  antes = t;
  // el primer cuadro mide 0 segundos: nadie avanza, y eso no quiere decir que ya esté quieto
  if (seg) for (const v of [...vivas]) if (v(seg) === false) vivas.delete(v);
  sigue();
}
function sigue() {
  if (cuadro || window.__relojAMano) return;
  if (!vivas.size || document.hidden) { antes = 0; return; }
  cuadro = requestAnimationFrame(tic);
}
document.addEventListener('visibilitychange', sigue);

// El recorrido que hace sola: por cada paso, el camino y la pausa. Una vez, y termina.
function recorre({ pasos, lineal }, desde) {
  let i = 0, t = 0, de = desde;
  return seg => {
    if (i >= pasos.length) return null;
    t += seg * 1000;
    const [v, va, queda] = pasos[i];
    if (t < va) return de + (v - de) * (lineal ? t / va : suave(t / va));
    if (t >= va + queda) { t = 0; de = v; i++; }
    return v;
  };
}

// El espejo de la tele lleva un estado por pantalla. Si la pantalla ya tenía el suyo (las respuestas que salen con →,
// u otra pieza), viajan los dos.
function espeja(svg, estado, aplica) {
  const d = svg.closest('[data-diapositiva]'), otro = d && d.__espejo;
  if (!otro) return refleja(svg, estado, aplica);
  d.__espejo = {
    estado: () => ({ otro: otro.estado(), pieza: estado() }),
    aplica: v => { if (!v || !v.pieza) return; otro.aplica(v.otro); if (JSON.stringify(v.pieza) !== JSON.stringify(estado())) aplica(v.pieza); }
  };
}

export const piezas = [];
export function pieza(svg, P, o = {}) {
  const inicio = { ...(typeof P.inicio === 'function' ? P.inicio(o) : P.inicio), ...o };
  const pantalla = svg.closest('[data-diapositiva]'), fijo = !!inicio.fijo;
  let e = inicio, modo = null, D = null, manos = [], guion = null, enVista = false, enMano = false;
  svg.classList.add('fg');

  function arma() {
    modo = modoDe();
    svg.replaceChildren(); esperan.delete(svg);
    const caja = P.caja(modo, e);
    pon(svg, { viewBox: caja.join(' ') });
    svg.dataset.modo = modo;
    svg.toggleAttribute('data-letra-grande', modo === 'cel' && caja[2] > 480);   // un dibujo ancho, en un celular
    const capa = crea('g', {}, svg);
    D = P.arma(capa, e, modo, svg);
    manos = (fijo ? [] : D.asas || []).map(a => {
      const m = asa(svg, a.nombre, {
        r: a.r,
        mueve: (x, y) => { toma(a); cambia(a.mueve(e, x, y)); },
        pasa: (d, k) => { guion = null; if (a.pasa) cambia(a.pasa(e, d, k)); }
      });
      if (a.clase) m.g.classList.add(...a.clase.split(' '));
      // toda la figura se puede tomar, no sólo su círculo
      if (a.zona) m.g.insertBefore(crea('rect', { ...a.zona, class: 'fg-asa__zona' }), m.g.firstChild);
      for (const fin of ['pointerup', 'pointercancel']) m.g.addEventListener(fin, () => { if (!enMano) return; enMano = false; if (a.suelta) cambia(a.suelta(e)); });
      return m;
    });
    pinta();
  }
  function toma(a) {
    guion = null;
    if (enMano) return;
    enMano = true;
    if (a.toma) cambia(a.toma(e));
  }
  function cambia(n) {
    if (!n) return;
    const v = { ...e, ...n };
    if (JSON.stringify(v) === JSON.stringify(e)) return;
    e = v; pinta(); avisa(svg); despierta();
  }
  function pinta() {
    D.pinta(e);
    manos.forEach((m, i) => { const a = D.asas[i], q = a.en(e); m.g.style.display = q ? '' : 'none'; if (q) m.en(q[0], q[1], a.dicho && a.dicho(e)); });
    if (P.dice && !fijo) dice(svg, P.dice(e));
  }
  function avanza(seg) {
    let algo = false;
    if (guion) {
      const v = guion(seg);
      if (v == null) guion = null; else { const n = { ...e, ...P.guion.pone(v, e) }; algo = true; e = n; }
    }
    // corre regresa lo que cambió; «true» si se movió algo que no es de su estado (una flama); null si ya está quieto
    let solo = false;
    if (D.corre) { const n = D.corre(e, seg); if (n === true) solo = true; else if (n) { e = { ...e, ...n }; algo = true; } }
    if (algo) pinta();
    return algo || solo || !!guion;
  }
  const late = seg => { if (!enVista) return false; return avanza(seg); };
  function despierta() { if (enVista && !quieto.matches && !fijo) { vivas.add(late); sigue(); } }
  function empieza() {
    e = inicio; enMano = false;
    guion = P.guion && !fijo && !quieto.matches ? recorre(P.guion, P.guion.de(e)) : null;
    if (D.empieza) D.empieza();
    pinta(); despierta();
  }

  // En la tele, cada vez que llega su pantalla; al leer, la primera vez que se ve.
  if (pantalla) {
    pantalla.addEventListener('tercial:diapositiva', () => { if (modoDe() !== modo) arma(); enVista = true; empieza(); });
    pantalla.addEventListener('tercial:sale', () => { enVista = false; });
  }
  let vista = false;
  new IntersectionObserver(([x]) => {
    if (raiz.hasAttribute('data-proyeccion')) return;
    enVista = x.isIntersecting;
    if (!enVista) return;
    if (!vista) { vista = true; empieza(); } else despierta();
  }, { threshold: .35 }).observe(svg);

  arma();
  if (!fijo) {
    espeja(svg, () => e, v => { guion = null; e = v; pinta(); despierta(); });
    if (P.dice) largos(svg, () => (P.todos ? P.todos(e) : [e]).map(P.dice));
  }
  const yo = { svg, estado: () => e, modo: () => modo, arma: () => { if (modoDe() !== modo) arma(); }, va: v => { guion = null; e = { ...e, ...v }; pinta(); despierta(); }, avanza, empieza, D: () => D };
  svg.__pieza = yo; piezas.push(yo);
  return yo;
}

// Al entrar o salir de la proyección, o al girar el celular, cada pieza se vuelve a dibujar a su tamaño.
new MutationObserver(() => piezas.forEach(p => p.arma())).observe(raiz, { attributes: true, attributeFilter: ['data-proyeccion'] });
angosto.addEventListener('change', () => piezas.forEach(p => p.arma()));
quieto.addEventListener('change', () => piezas.forEach(p => p.empieza()));

export function arranca(PIEZAS) {
  document.querySelectorAll('svg[data-pieza]').forEach(svg => {
    const P = PIEZAS[svg.dataset.pieza];
    if (!P) return;
    try { pieza(svg, P, JSON.parse(svg.dataset.o || '{}')); }
    catch (x) { console.error('piezas: ' + svg.dataset.pieza, svg.dataset.o, x); }
  });
}
