/* piezas-metales.js — los dibujos de «Metales, no metales y metaloides» (Química, tema 2). El motor es assets/js/piezas.js.

   Una sola idea manda: la escalera de la tabla parte cada pantalla. A la izquierda, siempre los metales; a la derecha, siempre los
   no metales; pegado a ella, el metaloide. Cada cosa lleva su casilla, con el color de su clase.
     tabla       los 118 elementos: se llenan los metales, los no metales y los metaloides. Al tocar una casilla dice qué es;
     hidrogeno   un electrón de valencia, como el litio y el sodio; pero es un gas;
     barras      cobre y azufre, al jalarlos y en agua caliente: hilo o pedazos, buen o mal conductor del calor;
     estados     qué es gas, líquido o sólido a temperatura ambiente, de cada lado;
     lados       cuatro que engañan se van a su lado, y el silicio se queda pegado a la escalera;
     silicio     brilla como el cobre, es quebradizo como el azufre y conduce sólo un poco;
     electrones  del sodio al cloro cruza uno; del magnesio al oxígeno, dos;
     oxidos      el magnesio y el carbón arden, y su óxido, con agua, da una base o un ácido;
     acido       el zinc suelta hidrógeno en el ácido e infla el globo; el carbón, no;
     zonas       representativos, de transición y de transición interna;
     familias    las columnas B se pliegan y quedan las ocho familias A, con su nombre.
   Nada va a ojo: el globo crece con el hidrógeno que da ese zinc (1 litro, 12.4 cm de ancho), el matraz y el globo van a la misma
   escala, y cada átomo lleva sus electrones, capa por capa. */
import { arranca, avisa, clamp, crea, escribe, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, bolitas, boton, claro, con, entre, sinMovimiento, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { ELEMENTOS } from './elementos.js';

const TAM = { mercurio: [460, 226], bromo: [220, 622], cloro: [340, 462], diamante: [400, 266], zinc: [420, 199], azufre: [400, 223], 'azufre-pedazos': [520, 91], carbon: [400, 186], magnesio: [520, 552], leche: [360, 481], 'agua-gas': [220, 647], silicio: [460, 243], 'silicio-pedazos': [520, 105], oblea: [460, 448], 'carbon-arde': [440, 212], globo: [260, 502], 'clasifica-oxigeno': [300, 595], 'clasifica-alambre': [460, 419], 'clasifica-sodio': [460, 319], 'clasifica-grafito': [340, 183], 'lab-barra-cobre': [420, 126], 'lab-martillo': [264, 560] };
const archivo = n => n.includes('/') ? `${n}.webp` : `./img/${/^(clasifica|lab|separa)-/.test(n) ? n : `metal-${n}`}.webp`;
const img = (p, n, x, y, w, h, a = {}) => crea('image', { href: archivo(n), x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);
const alto = (n, w) => w * TAM[n][1] / TAM[n][0], pone = (p, n, x, piso, w) => img(p, n, x - w / 2, piso - alto(n, w), w, alto(n, w));   // de ancho w, centrado en x y apoyado en piso
const letra = (p, x, y, s, c, ancla = 'middle') => escribe(rotulo(p, x, y, '', c, { 'text-anchor': ancla }), s);
const tinte = (n, o) => { o = r2(clamp(o, 0, 1)); if (n.__o !== o) { n.__o = o; claro(n, o); } };
const YA = () => sinMovimiento.matches ? 99 : 0;
// En la tele, cada → revela una marca de la pantalla y el dibujo la sigue: h[k] es la hora en que empezó el paso k.
// dura[k]: lo que tarda el paso k; si se pica → antes, ese paso se termina.
function conPasos(svg, dura = []) {
  const marcas = [...svg.parentNode.querySelectorAll('[data-revela]')], alPaso = () => {
    const P = svg.__pieza; if (!P || P.modo() !== 'tele') return; const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, van = e.h.filter(v => v !== null).length; if (n === van) return;
    P.va({ h: e.h.map((v, i) => i >= n ? null : i === n - 1 ? v ?? e.t - (n - van > 1 ? 99 : YA()) : Math.min(v ?? e.t - 99, n > van ? e.t - (dura[i] || 0) : 1e9)) });
  };
  if (marcas.length && !svg.__pasa) { svg.__pasa = new MutationObserver(alPaso); marcas.forEach(q => svg.__pasa.observe(q, { attributes: true, attributeFilter: ['class'] })); }
  return () => queueMicrotask(alPaso);
}
// La hora de cada paso: en la tele, cuando se picó →; al leer, sola. u es cuánto lleva (−1 si no empieza).
const reloj = (modo, SOLAS) => (e, i) => { const h = modo === 'tele' ? e.h[i] : e.t > 90 ? 0 : SOLAS[i]; return h === null ? -1 : e.t - h; };
// Volver a ver el último paso: en la tele, el que va; al leer, desde el principio.
const otra = (tele, t0) => e => { if (sinMovimiento.matches) return {}; if (!tele) return { t: t0 }; const n = e.h.filter(v => v !== null).length; return n ? { h: e.h.map((v, i) => i === n - 1 ? e.t : v) } : {}; };
const vacios = n => Array.from({ length: n }, () => null), ceros = n => Array.from({ length: n }, () => 0);

/* ---------- La tabla y sus casillas ---------- */
const METAL = new Set(['metal-alcalino', 'alcalinoterreo', 'metal-transicion', 'metal-postransicion', 'lantanido', 'actinido']);
const DE = Object.fromEntries(ELEMENTOS.map(q => [q.simbolo, q])), CLASE = Object.fromEntries(ELEMENTOS.map(q => [q.simbolo, q.familia === 'metaloide' ? 'metaloide' : METAL.has(q.familia) ? 'metal' : 'no-metal'])), DICE = { metal: 'metal', metaloide: 'metaloide', 'no-metal': 'no metal' };
const simbolo = (p, x, y, s, px) => { const n = letra(p, r1(x), r1(y), s, 'mt-simbolo'); n.setAttribute('style', `font-size:${r1(px)}px`); return n; };
function casilla(p, s, x, y, L = 36) { const g = crea('g', { transform: `translate(${r1(x)} ${r1(y)})` }, p); recta(g, r1(-L / 2), r1(-L / 2), L, L, `mt-c mt-c--${CLASE[s]}`, { rx: r1(L * .12) }); simbolo(g, 0, L * .19, s, L * .54); return g; }
// La casilla y el nombre, en un renglón. ancho: lo que mide el nombre, para centrarlos juntos.
function nombre(p, s, n, x, y, { centro = true, L = 34, px = 15.4 } = {}) { const g = crea('g', {}, p), w = n.length * px, a = centro ? x - (L + 9 + w) / 2 : x; casilla(g, s, a + L / 2, y - L * .3, L); letra(g, r1(a + L + 9), y, n, 'mt-nombre', 'start'); return g; }
const ROMANOS = [[0, 'IA'], [1, 'IIA'], [12, 'IIIA'], [13, 'IVA'], [14, 'VA'], [15, 'VIA'], [16, 'VIIA'], [17, 'VIIIA']];
const interna = q => /lantanido|actinido/.test(q.familia), sitio = q => interna(q) ? [2 + q.numero - (q.familia === 'lantanido' ? 57 : 89), q.familia === 'lantanido' ? 7 : 8] : [q.grupo - 1, q.periodo - 1];   // columna y renglón, desde 0
// Muchas casillas en un solo trazo, [x, y, ancho, alto], …: la tabla entera son unas treinta piezas y no trescientas.
const cuadros = (L, r) => L.map(([x, y, w, h]) => `M${r1(x + r)} ${r1(y)}h${r1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${r1(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${r1(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${r1(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`).join('');
function casillas({ x, y, P, hueco }) { const L = r1(P * .92), en = (c, f) => [x + c * P, y + f * P + (f > 6 ? hueco : 0)]; return { L, rx: r1(P * .09), en, C: ELEMENTOS.map(q => { const [c, f] = sitio(q), [a, b] = en(c, f); return { s: q.simbolo, k: CLASE[q.simbolo], c, f, x: a, y: b }; }) }; }
const llena = (p, C, L, rx, k) => traza(p, cuadros(C.map(c => [c.x, c.y, L, L]), rx), `mt-c mt-c--${k}`), escritas = (p, C, L, P) => C.forEach(c => simbolo(p, c.x + L / 2, c.y + L * .67, c.s, P * .47));
const huecos = (p, { en, L, rx }) => [5, 6].forEach(f => recta(p, ...en(2, f).map(r1), L, L, 'mt-hueco', { rx }));   // ahí van los lantánidos y los actínidos
function porGrupo(C, de) { const G = {}; for (const c of C) (G[de(c)] ||= []).push(c); return Object.values(G); }
function ejes(p, { x, y, P }) {   // en un celular saldrían ilegibles: ahí no van
  ROMANOS.forEach(([c, s]) => letra(p, r1(x + (c + .46) * P), r1(y - P * .2), s, 'mt-eje')); for (let f = 0; f < 7; f++) letra(p, r1(x - P * .3), r1(y + (f + .62) * P), String(f + 1), 'mt-eje'); }
// Va del boro al astato, por la orilla izquierda de los metaloides y los no metales.
const escalera = ({ x, y, P }) => { const X = g => r1(x + (g - 1) * P - P * .04), Y = k => r1(y + k * P - P * .04); return `M${X(13)} ${Y(1)}V${Y(2)}H${X(14)}V${Y(4)}H${X(15)}V${Y(5)}H${X(17)}V${Y(7)}`; };
// La misma escalera, grande, para partir una pantalla: [x, hasta qué y baja], …
const corte = (p, y0, ...L) => traza(p, `M${L[0][0]} ${y0}${L.map(([x, y], i) => `${i ? `H${x}` : ''}V${y}`).join('')}`, 'mt-escalera mt-escalera--grande');

/* ---------- 2 · El lugar en la tabla dice qué es ---------- */
const TB = {
  tele: { caja: [0, 0, 988, 412], x: 30, y: 28, P: 40.6, hueco: 10, ley: [[800, 104], [800, 210], [800, 316]], cuad: 30, ficha: [128, 40, 94] },
  cel: { caja: [0, 0, 560, 402], x: 22, y: 24, P: 29.7, hueco: 8, ley: [[4, 352], [202, 352], [400, 352]], cuad: 24, ficha: [92, 34, 66] }
};
TB.lee = TB.tele;
const SORTEO = ['Fe', 'S', 'Ge', 'Hg', 'Br', 'U', 'As', 'Ca', 'I', 'W', 'P', 'Te', 'Mg', 'Kr', 'Au', 'B', 'N', 'Gd', 'F', 'Sb'];   // con el teclado, una tras otra
const ORDEN6 = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'];
const tabla = con({ t: 0, h: vacios(3), toca: null }, { t: 99, h: ceros(3), toca: null }, {
  caja: modo => TB[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = TB[modo], hora = reloj(modo, [2.6, 5.4, 8]), K = casillas(o), { C, L, rx } = K, largo = r1(10 * o.P + 2); if (modo !== 'cel') ejes(capa, o); huecos(capa, K); llena(capa, C, L, rx, 'vacia');
    for (const c of C) c.de = c.k === 'metal' ? [0, 1.7 * c.c / 17] : c.k === 'no-metal' ? [1, c.s === 'H' ? 1.5 : .95 * (17 - c.c) / 4] : [2, .1 + .3 * ORDEN6.indexOf(c.s)];
    const M = porGrupo(C, c => c.de.join(' ')).map(G => ({ de: G[0].de, n: llena(capa, G, L, rx, G[0].k) })), una = recta(capa, 0, 0, L, L, 'mt-c', { rx }); escritas(capa, C, L, o.P); const linea = traza(capa, escalera(o), 'mt-escalera', { 'stroke-dasharray': `${largo} ${largo}` });
    const ley = [['metal', 'metales', 'más de 90'], ['no-metal', 'no metales', 'unos 20'], ['metaloide', 'metaloides', 'seis']].map(([k, a, b], i) => { const g = crea('g', {}, capa), [x, y] = o.ley[i], q = o.cuad; recta(g, x, y - q * .84, q, q, `mt-c mt-c--${k}`, { rx: 4 }); letra(g, x + q + 9, y, a, 'mt-nombre mt-fuerte', 'start'); letra(g, x + q + 9, y + (modo === 'cel' ? 30 : 35), b, 'mt-chico mt-tenue', 'start'); return g; });
    const F = crea('g', {}, capa), [fx, fy, fL] = o.ficha, caja = recta(F, fx, fy, fL, fL, 'mt-c', { rx: 9 }), sim = simbolo(F, fx + fL / 2, fy + fL * .68, '', fL * .52), nom = letra(F, fx + fL + 18, r1(fy + fL * .42), '', 'mt-nombre', 'start'), cl = letra(F, fx + fL + 18, r1(fy + fL * .88), '', 'mt-dice', 'start'), aro = recta(capa, 0, 0, r1(o.P * .92 + 6), r1(o.P * .92 + 6), 'mt-aro', { rx: 6 });
    const T = recta(capa, o.x, o.y, 18 * o.P, 9 * o.P + o.hueco, 'q-toca q-boton', { role: 'button', tabindex: 0, 'aria-label': 'Escoger una casilla' }), escoge = s => { const P = svg.__pieza; if (!P) return; P.va({ toca: P.estado().toca === s ? null : s }); avisa(svg); };
    T.addEventListener('click', ev => { const m = svg.getScreenCTM(); if (!m) return; ev.preventDefault(); const X = (ev.clientX - m.e) / m.a - o.P * .46, Y = (ev.clientY - m.f) / m.d - o.P * .46; let s = null, d = o.P * .75; for (const c of C) { const q = Math.hypot(c.x - X, c.y - Y); if (q < d) { d = q; s = c.s; } } escoge(s); });
    T.addEventListener('keydown', ev => { if (ev.key !== 'Enter' && ev.key !== ' ') return; ev.preventDefault(); escoge(SORTEO[(SORTEO.indexOf(svg.__pieza.estado().toca) + 1) % SORTEO.length]); });
    const alPaso = conPasos(svg, [2.2, 2, 2.2]);
    return {
      empieza: alPaso,
      pinta(e) {
        const U = [0, 1, 2].map(i => hora(e, i)); const va0 = U[0] > 50 ? 1 : va(e.t, .4, 2.2); pon(linea, { 'stroke-dashoffset': r1(largo * (1 - va0)) }); ver(linea, va0 > 0);
        M.forEach(({ de, n }) => tinte(n, va(U[de[0]], de[1], de[1] + .35))); ley.forEach((g, i) => tinte(g, va(U[i], .1, .6)));
        const s = e.toca, q = s && DE[s]; ver(F, !!q); ver(aro, !!q); ver(una, !!q); if (q) { const c = C.find(v => v.s === s); una.setAttribute('class', `mt-c mt-c--${CLASE[s]}`); pon(una, { x: r1(c.x), y: r1(c.y) }); caja.setAttribute('class', `mt-c mt-c--${CLASE[s]}`); escribe(sim, s); escribe(nom, q.nombre.toLowerCase()); escribe(cl, DICE[CLASE[s]]); pon(aro, { x: r1(c.x - 3), y: r1(c.y - 3) }); }
      },
      corre: (e, seg) => e.t < 90 ? { t: e.t + seg } : null
    };
  }
});

/* ---------- El átomo, capa por capa ---------- */
const CAPAS = { H: [1], Li: [2, 1], Na: [2, 8, 1], Mg: [2, 8, 2], O: [2, 6], Cl: [2, 8, 7] };
// R: el radio de cada capa. fuera: los ángulos de los electrones de la última; las de adentro giran despacio.
function atomo(p, s, R, fuera, { n = 9, e = 5.6, gira = 1 } = {}) {
  const N = CAPAS[s], u = N.length - 1, aros = N.map((_, i) => circulo(p, 0, 0, R[i], 'mt-capa')), nucleo = crea('g', {}, p), bolas = N.map((k, i) => Array.from({ length: k }, () => circulo(p, 0, 0, e, 'mt-e'))); circulo(nucleo, 0, 0, n, `mt-nucleo mt-c--${CLASE[s]}`); if (n > 14) simbolo(nucleo, 0, n * .36, s, n * 1.05);
  return { aros, bolas, valencia: bolas[u], en: (i, t, j) => { const a = i === u && fuera ? fuera[j] : TAU * j / N[i] + gira * t * [.8, -.5, .34][i] + i; return [R[i] * Math.cos(a), R[i] * Math.sin(a)]; }, pinta(t) { bolas.forEach((L, i) => L.forEach((b, j) => { const [x, y] = this.en(i, t, j); pon(b, { cx: r1(x), cy: r1(y) }); })); } };
}

/* ---------- 3 · ¿Y el hidrógeno? ---------- */
const HI = {
  tele: { caja: [0, 0, 988, 412], x: 44, F: [72, 206, 340], L: 74, ax: 206, R: [20, 39, 58], ll: 288, tx: 318, ty: [198, 238], g: [672, 172, 170], gt: [806, [70, 112]], na: [672, 386, 214], nt: [806, [272, 314]], l2: [534, 184, 392] },
  cel: { caja: [0, 0, 560, 664], x: 40, F: [62, 192, 322], L: 64, ax: 172, R: [19, 36, 54], ll: 248, tx: 276, ty: [184, 220], g: [96, 566, 170], gt: [96, [604, 640], 'middle'], na: [404, 552, 200], nt: [404, [604, 640], 'middle'] }
};
HI.lee = HI.tele;
const hidrogeno = con({ t: 0, h: vacios(2) }, { t: 99, h: ceros(2) }, {
  caja: modo => HI[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = HI[modo], tele = modo === 'tele', hora = reloj(modo, [1.6, 4.4]), L = o.L, ancla = o.gt[2] || 'start';
    const A = ['H', 'Li', 'Na'].map((s, i) => {
      const y = o.F[i], g = crea('g', { transform: `translate(${o.x} ${y})` }, capa); recta(g, -L / 2, -L / 2, L, L, 'mt-c mt-c--vacia', { rx: 8 }); const color = recta(g, -L / 2, -L / 2, L, L, `mt-c mt-c--${CLASE[s]}`, { rx: 8 }); simbolo(g, 0, L * .19, s, L * .52);
      const a = crea('g', { transform: `translate(${o.ax} ${y})` }, capa), at = atomo(a, s, o.R), v = circulo(a, 0, 0, 9, 'mt-e mt-e--viva'); return { s, color, at, v, u: CAPAS[s].length - 1 };
    });
    letra(capa, o.x, o.F[0] - L / 2 - 9, 'IA', 'mt-eje mt-eje--suelto'); const llave = crea('g', {}, capa); traza(llave, `M${o.ll} ${o.F[0] - 34}h12V${o.F[2] + 58}h-12`, 'mt-llave'); ['1 electrón', 'de valencia'].forEach((s, i) => letra(llave, o.tx, o.ty[i], s, 'mt-dice mt-vivo', 'start'));
    const gas = crea('g', {}, capa), globo = crea('g', {}, gas), [gx, gp, ga] = o.g, gw = ga * TAM.globo[0] / TAM.globo[1]; img(globo, 'globo', gx - gw / 2, gp - ga, gw, ga); const dice = crea('g', {}, capa); [['es un gas:', 'mt-nombre'], ['no metal', 'mt-dice']].forEach(([s, c], i) => letra(dice, o.gt[0], o.gt[1][i], s, c, ancla));
    const met = crea('g', {}, capa); if (o.l2) traza(met, `M${o.l2[0]} ${o.l2[1]}h12V${o.l2[2]}h-12`, 'mt-llave'); pone(met, 'clasifica-sodio', ...o.na); [['son sólidos:', 'mt-nombre'], ['metales', 'mt-dice']].forEach(([s, c], i) => letra(met, o.nt[0], o.nt[1][i], s, c, ancla));
    const alPaso = conPasos(svg); boton(recta(capa, 0, 0, o.caja[2], o.caja[3], 'q-toca'), svg, 'Verlo otra vez', otra(tele, 1.6));
    return {
      empieza: alPaso,
      pinta(e) {
        const u = hora(e, 0), w = hora(e, 1); A.forEach(({ s, color, at, v, u: k }, i) => { at.pinta(e.t); const [x, y] = at.en(k, e.t, 0), q = va(u, .15 * i, .15 * i + .5); pon(v, { cx: r1(x), cy: r1(y), r: r2(mezcla(5.6, 9.4, q)) }); tinte(v, q); tinte(color, va(w, s === 'H' ? 0 : 2, s === 'H' ? .5 : 2.5)); });
        tinte(llave, va(u, .5, 1)); tinte(gas, va(w, .1, .6)); tinte(dice, va(w, 1.1, 1.6)); tinte(met, va(w, 2, 2.5)); const sube = va(w, 0, 1.6); pon(globo, { transform: `translate(${r1(2.5 * Math.sin(.9 * e.t))} ${r1(46 * (1 - sube) + 4 * Math.sin(1.25 * e.t) * sube)})` });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 6 · ¿Se estira? ¿Pasa el calor? ---------- */
// Las dos barras del circuito. Al jalarlas, el cobre pasa por una hilera y sale en hilo, con la dieciseisava parte de su grueso: por
// cada 16 de hilo entra 1 de barra. Después, en agua a 80 °C y con un chocolate a 4.5 cm del agua: el chocolate se ablanda a 34 °C,
// y para llegar ahí el calor tarda 4.5 segundos en el cobre y más de una hora en el azufre.
const BA = {
  tele: { caja: [0, 0, 988, 412], corte: [0, [452, 137], [494, 274], [536, 412]], k: 1, X: [216, 748], nom: 28, y: 99, dice: [188], V: [[104, 406], [632, 406]], U: 12.6, choco: [186, 284], calor: [186, 726], yc: [342, 342], yd: 40 },
  cel: { caja: [0, 0, 560, 440], corte: [0, [270, 200], [290, 440]], k: .6, X: [130, 426], nom: 26, y: 76, dice: [138, 170], V: [[52, 424], [346, 424]], U: 11, choco: [102, 314], calor: [102, 396], yc: [352, 352], yd: 32 }
};
BA.lee = BA.tele;
const VASO = { izq: 27.75, der: 641.83, piso: 806.13 }, ENTRA = .9, ABLANDA = ENTRA + 4.5;
function vaso(p, x, piso, U, cm) {   // 7 cm de ancho por dentro y 9.2 de alto; cm: hasta dónde llega el agua
  const k = 7 * U / (VASO.der - VASO.izq), w = 3.5 * U, y = piso - cm * U, d = `M${r1(x - w)} ${r1(y)}V${r1(piso - .5 * U)}Q${r1(x - w)} ${r1(piso)} ${r1(x - w + .4 * U)} ${r1(piso)}H${r1(x + w - .4 * U)}Q${r1(x + w)} ${r1(piso)} ${r1(x + w)} ${r1(piso - .5 * U)}V${r1(y)}Z`;
  traza(p, d, 'mt-agua'); crea('ellipse', { cx: x, cy: r1(y), rx: r1(w), ry: r1(w * .07), class: 'mt-agua mt-cara' }, p); const dentro = crea('g', {}, p); traza(p, d, 'mt-agua mt-velo'); img(p, '../../fisica/img/calor-vaso', x - (VASO.izq + VASO.der) / 2 * k, piso - VASO.piso * k, 726 * k, 820 * k); return dentro;
}
const mordaza = (p, g) => traza(p, `M-12 ${-g - 13}H30V${g + 13}H-12V${g}H12V${-g}H-12Z`, 'mt-acero');   // agarra algo de medio grueso g
const barras = con({ t: 0, h: vacios(4) }, { t: 99, h: ceros(4) }, {
  caja: modo => BA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = BA[modo], cel = modo === 'cel', tele = modo === 'tele', hora = reloj(modo, [1, 6.8, 9.6, 17]), en = i => crea('g', { transform: `translate(${o.X[i]} ${o.y}) scale(${o.k})` }, capa), chico = cel ? { L: 28, px: 12.6 } : {}; corte(capa, ...o.corte); nombre(capa, 'Cu', 'cobre', o.X[0], o.nom, chico); nombre(capa, 'S', 'azufre', o.X[1], o.nom, chico);
    const A = en(0), barra = crea('g', {}, A), id = unico('hilo'), tono = crea('linearGradient', { id, x1: 0, x2: 0, y1: 0, y2: 1 }, A); for (const [k, c] of [[0, '#e8a07a'], [.45, '#c96b3e'], [1, '#94431d']]) crea('stop', { offset: k, 'stop-color': c }, tono);
    img(barra, 'lab-barra-cobre', -199, -20, 133, 40); traza(A, 'M-67 -20L-34 -5H-18V5H-34L-67 20Z', 'mt-cobre'); const hilo = recta(A, -20, -5, 30, 10, 'mt-cobre', { style: `fill:url(#${id})` }), jala = crea('g', {}, A); mordaza(jala, 5); for (const s of [1, -1]) traza(A, `M-66 ${-44 * s}H-18V${-5 * s}H-34L-66 ${-20 * s}Z`, 'mt-acero');
    const S = en(1), quiebra = 'L4 -21L-3 -12L9 -4L0 5L10 12L3 21', mitades = [`M-70 -24H4${quiebra}V24H-70Z`, `M70 -24H4${quiebra}V24H70Z`].map(d => { const c = unico('mitad'); traza(crea('clipPath', { id: c }, S), d); const g = crea('g', {}, S), q = crea('g', { 'clip-path': `url(#${c})` }, g); img(q, 'lab-barra-azufre', -66.5, -20, 133, 40); return { g, orilla: traza(g, `M4 -20${quiebra.replace('L4 -21', '').replace('L3 21', 'L4 20')}`, 'mt-quiebre') }; }), izq = crea('g', { transform: 'translate(-60 0) scale(-1 1)' }, S), der = crea('g', {}, S); mordaza(izq, 20); mordaza(der, 20);
    const dos = (x, L) => { const g = crea('g', {}, capa); L.forEach((s, i) => letra(g, x, o.dice[i], s, 'mt-dice')); return g; }, D = [dos(o.X[0], cel ? ['dúctil:', 'se hace hilo'] : ['dúctil: se hace hilo']), dos(o.X[1], cel ? ['quebradizo:', 'se rompe'] : ['quebradizo: se rompe'])];
    const B = ['cobre', 'azufre'].map((n, i) => {
      const g = crea('g', {}, capa), [x, piso] = o.V[i], { U } = o, humo = crea('g', {}, g), pasa = crea('g', {}, vaso(g, x, piso, U, 6)), y = piso - .35 * U, L = 13 * U, w = 3.05 * U; img(crea('g', { transform: `translate(${x} ${r1(y)}) rotate(-90)` }, pasa), `lab-barra-${n}`, 0, -w / 2, L, w);
      const rastro = recta(pasa, r1(x - .95 * U), 0, r1(1.9 * U), 1, 'mt-choco mt-choco--rastro', { rx: 3 }), choco = crea('g', {}, pasa), cy = y - 10.5 * U; recta(choco, r1(-1.1 * U), r1(-.9 * U), r1(2.2 * U), r1(1.8 * U), 'mt-choco', { rx: r1(.3 * U) }); recta(choco, r1(-.75 * U), r1(-.55 * U), r1(1.5 * U), r1(1.1 * U), 'mt-choco mt-choco--cara', { rx: r1(.2 * U) });
      const nubes = [['a', -2.4, 0], ['b', 2.5, .45], ['a', 2.1, .8]].map(([v, dx, f]) => { const q = crea('g', {}, humo); img(q, `separa-vapor-${v}`, -1.6 * U, -5.2 * U, 3.2 * U, 5.2 * U); return [q, x + dx * U, f]; });
      letra(g, o.choco[0] + (i ? o.calor[1] - o.calor[0] : 0), o.choco[1], 'chocolate', 'mt-chico mt-tenue', 'start'); const d = crea('g', {}, capa), R = [i ? 'mal' : 'buen', 'conductor', i ? 'más de 1 h' : '5 s']; (cel ? R : [`${R[0]} ${R[1]}`, `tarda ${R[2]}`]).forEach((s, k, q) => letra(d, o.calor[i], o.yc[i] + k * o.yd, s, k === q.length - 1 ? 'mt-chico mt-tenue' : 'mt-dice', 'start'));
      return { g, d, pinta(u, t) {
        tinte(g, va(u, 0, .5)); pon(pasa, { transform: `translate(0 ${r1(-26 * (1 - va(u, 0, ENTRA)))})` }); const baja = i || u < ABLANDA ? 0 : 3 * U * (1 - Math.exp(-(u - ABLANDA) / 1.9)); pon(choco, { transform: `translate(${x} ${r1(cy + baja)}) scale(${r2(1 + .05 * baja / U)} ${r2(1 - .06 * baja / U)})` }); ver(rastro, baja > 1); if (baja > 1) pon(rastro, { y: r1(cy - .5 * U), height: r1(baja + .5 * U) });
        nubes.forEach(([q, X, f]) => { const v = (t * .16 + f) % 1; pon(q, { transform: `translate(${r1(X)} ${r1(piso - 6.2 * U - 3.4 * U * v)})` }); claro(q, .9 * Math.sin(Math.PI * v)); }); tinte(d, va(u, ABLANDA + 1, ABLANDA + 1.5));
      } };
    }), alPaso = conPasos(svg, [0, 0, 0, 0]); boton(recta(capa, 0, 0, o.caja[2], o.caja[3], 'q-toca'), svg, 'Verlo otra vez', otra(tele, 1));
    return {
      empieza: alPaso,
      pinta(e) {
        const u = hora(e, 0), v = hora(e, 1), largo = 34 + 158 * va(u, .3, 5.3); pon(hilo, { width: r1(largo) }); pon(jala, { transform: `translate(${r1(-20 + largo)} 0)` }); pon(barra, { transform: `translate(${r1((largo - 34) / 16)} 0)` }); tinte(D[0], va(u, 3.6, 4.2));
        const abre = v < 1 ? 0 : 24 * (1 - Math.exp(-(v - 1) / .07)); pon(mitades[1].g, { transform: `translate(${r1(abre)} 0)` }); pon(der, { transform: `translate(${r1(60 + abre)} 0)` }); mitades.forEach(m => ver(m.orilla, abre > 0)); tinte(D[1], va(v, 1.3, 1.8)); B.forEach((b, i) => b.pinta(hora(e, 2 + i), e.t));
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 7 · ¿Gas, líquido o sólido? ---------- */
const GASES = ['H', 'N', 'O', 'F', 'Cl', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'];   // los once que son gases a 25 °C
const ES = {
  tele: {
    caja: [0, 0, 988, 412], corte: [0, [412, 158], [512, 286], [612, 412]], lado: [[150, 28], [540, 28]], brilla: [[290, 28], [738, 28]], fila: [[0, 106], [0, 232], [0, 352]], nada: [150, 106],
    M: { Cl: [460, 154, 78, 508, 88, 508, 128], O: [621, 154, 52, 654, 88, 654, 128], Hg: [246, 278, 194, 364, 208, 364, 248], Br: [592, 280, 40, 640, 208, 640, 248], Cu: [204, 366, 80], Zn: [364, 366, 140], S: [712, 366, 128], C: [884, 366, 144] },
    unico: [[364, 278], [640, 278]], demas: [[460, 344], [460, 378]], once: [800, 118], red: [851, 64, 37, 4, 33]
  },
  cel: {
    caja: [0, 0, 560, 756], corte: [0, [216, 338], [250, 548], [290, 752]], lado: [[0, 26], [330, 26]], brilla: [[0, 58], [330, 58]], fila: [[0, 108], [0, 378], [0, 588]], nada: [0, 156],
    M: { Cl: [316, 178, 70], O: [474, 178, 50], Hg: [104, 474, 172], Br: [330, 496, 36, 368, 428, 368, 456], Cu: [62, 676, 82], Zn: [206, 676, 114], S: [364, 676, 96], C: [494, 676, 108] },
    unico: [[56, 536], [368, 486]], demas: [[0, 744]], once: [256, 296], red: [304, 262, 42, 6, 37]
  }
};
ES.lee = ES.tele;
const COMO = { Cl: ['cloro', 'cloro'], O: ['oxígeno', 'clasifica-oxigeno'], Hg: ['mercurio', 'mercurio'], Br: ['bromo', 'bromo'], Cu: ['cobre', 'clasifica-alambre'], Zn: ['zinc', 'zinc'], S: ['azufre', 'azufre'], C: ['carbono', 'carbon'] };
const estrella = (p, x, y, r) => { const g = crea('g', {}, p), q = r * .16; traza(g, `M0 ${-r}Q${q} ${-q} ${r} 0Q${q} ${q} 0 ${r}Q${-q} ${q} ${-r} 0Q${-q} ${-q} 0 ${-r}Z`, 'mt-destello'); return k => { ver(g, k > .02); pon(g, { transform: `translate(${r1(x)} ${r1(y)}) scale(${r2(k)}) rotate(${r1(30 * k)})` }); }; };
const estados = con({ t: 0, h: vacios(4) }, { t: 99, h: ceros(4) }, {
  caja: modo => ES[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = ES[modo], cel = modo === 'cel', tele = modo === 'tele', hora = reloj(modo, [1, 3.4, 5.8, 8.4]); corte(capa, ...o.corte);
    ['metales', 'no metales'].forEach((s, i) => letra(capa, ...o.lado[i], s, 'mt-dice', 'start')); ['gases', 'líquidos', 'sólidos'].forEach((s, i) => letra(capa, ...o.fila[i], s, 'mt-nombre mt-tenue', 'start')); const luce = ['brillan', 'sin brillo'].map((s, i) => letra(capa, ...o.brilla[i], s, 'mt-chico', 'start'));
    const G = [0, 1, 2, 3, 4, 5].map(() => crea('g', {}, capa)), de = { Cl: 1, O: 1, Hg: 2, Br: 3, Cu: 4, Zn: 4, S: 5, C: 5 };   // dos grupos por renglón: el lado de los metales y el otro
    for (const [s, [x, piso, w, cx, cy, tx, ty]] of Object.entries(o.M)) { const g = G[de[s]], [n, im] = COMO[s]; pone(g, im, x, piso, w); if (cx) { casilla(g, s, cx + 18, cy - 14); letra(g, tx, ty, n, 'mt-nombre', 'start'); } else nombre(g, s, n, x, piso + (cel ? 32 : 38), cel ? { L: 28, px: 12.6 } : {}); }
    letra(G[0], ...o.nada, 'ninguno', 'mt-dice', 'start'); letra(G[2], ...o.unico[0], 'el único', 'mt-chico mt-tenue', 'start'); letra(G[3], ...o.unico[1], 'el único', 'mt-chico mt-tenue', 'start'); (cel ? ['y todos los demás'] : ['y todos', 'los demás']).forEach((s, i) => letra(G[4], ...o.demas[i], s, 'mt-chico mt-tenue', 'start'));
    letra(G[1], ...o.once, '11', 'mt-dato'); const [rx, ry, rp, rc, rl] = o.red; GASES.forEach((s, i) => casilla(G[1], s, rx + rp * (i % rc), ry + rp * Math.floor(i / rc), rl));
    const M = o.M, luz = [[M.Cu[0] - M.Cu[2] * .3, M.Cu[1] - alto('clasifica-alambre', M.Cu[2]) * .84, 13], [M.Zn[0] + M.Zn[2] * .03, M.Zn[1] - alto('zinc', M.Zn[2]) * .82, 14], [M.Hg[0] - M.Hg[2] * .16, M.Hg[1] - alto('mercurio', M.Hg[2]) * .74, 15], [M.Cu[0] + M.Cu[2] * .3, M.Cu[1] - 14, 9], [M.Zn[0] - M.Zn[2] * .3, M.Zn[1] - 22, 9], [M.Hg[0] + M.Hg[2] * .29, M.Hg[1] - alto('mercurio', M.Hg[2]) * .45, 8]].map(q => estrella(capa, ...q)), alPaso = conPasos(svg); boton(recta(capa, 0, 0, o.caja[2], o.caja[3], 'q-toca'), svg, 'Verlo otra vez', otra(tele, 1));
    return {
      empieza: alPaso,
      pinta(e) {
        [0, 1, 2].forEach(i => { const u = hora(e, i); tinte(G[2 * i], va(u, 0, .5)); tinte(G[2 * i + 1], va(u, .9, 1.4)); }); const w = hora(e, 3); luce.forEach((n, i) => tinte(n, va(w, .1 + .5 * i, .6 + .5 * i)));
        luz.forEach((f, i) => { const v = w < 0 ? -1 : (w - .22 * i) % 3.6; f(w > 90 ? .8 : v < 0 ? 0 : Math.sin(Math.PI * entre(v, 0, 1.1)) ** 1.5); });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 8 · ¿De qué lado va? ---------- */
// Cada una espera sobre la escalera, con su pista, y se va a su lado. El silicio se queda: pegado a ella, por la derecha.
const VAN = [
  { s: 'Hg', n: 'mercurio', im: 'mercurio', w: 210, pista: 'es líquido', aunque: ['aunque es', 'líquido'] },
  { s: 'Na', n: 'sodio', im: 'clasifica-sodio', w: 200, pista: 'se corta con cuchillo', aunque: ['aunque es', 'blando'] },
  { s: 'C', n: 'grafito', im: 'clasifica-grafito', w: 210, pista: 'conduce la corriente', aunque: ['aunque', 'conduce'] },
  { s: 'C', n: 'diamante', im: 'diamante', w: 190, pista: 'es durísimo', aunque: ['aunque es', 'durísimo'] },
  { s: 'Si', n: 'silicio', im: 'silicio', w: 200, pista: 'brilla, pero se quiebra' }
];
const LA = {
  tele: { caja: [0, 0, 988, 412], corte: [52, [408, 172], [452, 292], [496, 412]], centro: [494, 268], pista: [494, 34], lado: [[188, 34], [846, 34], [602, 180]], fin: [[188, 142, .76], [226, 332, .76], [846, 142, .76], [846, 332, .76], [602, 292, .86]] },
  cel: { caja: [0, 0, 560, 486], corte: [92, [178, 226], [190, 356], [202, 482]], centro: [282, 286], pista: [280, 28], lado: [[84, 82], [476, 82], [290, 208]], fin: [[84, 176, .66], [90, 384, .7], [474, 176, .66], [474, 384, .7], [290, 312, .74]] }
};
LA.lee = LA.tele;
const SE_VA = 1.3;
const lados = con({ t: 0, h: vacios(5) }, { t: 99, h: ceros(5) }, {
  caja: modo => LA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = LA[modo], cel = modo === 'cel', hora = reloj(modo, VAN.map((_, i) => 2.4 + 3.6 * i)); corte(capa, ...o.corte); ['metal', 'no metal'].forEach((s, i) => letra(capa, ...o.lado[i], s, 'mt-dice')); const medio = letra(capa, ...o.lado[2], 'metaloide', 'mt-dice');
    const V = VAN.map((q, i) => { const g = crea('g', {}, capa); pone(g, q.im, 0, 0, q.w); const [x, y] = o.fin[i], pie = crea('g', {}, capa); nombre(pie, q.s, q.n, x, y + (cel ? 34 : 38), cel ? { L: 28, px: 12.6 } : {}); if (q.aunque) (cel ? q.aunque : [q.aunque.join(' ')]).forEach((s, k) => letra(pie, x, y + (cel ? 61 + 27 * k : 70), s, 'mt-chico mt-tenue')); return { q, g, pie, pista: letra(capa, ...o.pista, q.pista, 'mt-nombre mt-fuerte') }; }), alPaso = conPasos(svg, VAN.map(() => SE_VA + .9));
    return {
      empieza: alPaso,
      pinta(e) {
        V.forEach(({ g, pie, pista }, i) => {
          const u = hora(e, i), sale = i ? hora(e, i - 1) - SE_VA + .2 : e.t, llega = u >= 0 ? 1 : va(sale, 0, .5), k = va(u, 0, SE_VA), baja = i === 1 || i === 3, b = baja ? va(u, 0, .6 * SE_VA) : k, [x, y, s] = o.fin[i], X = mezcla(o.centro[0], x, k), Y = mezcla(o.centro[1], y, b) - (cel || baja ? 0 : 26) * Math.sin(Math.PI * k), z = mezcla(1, s, b) * (.9 + .1 * llega);   // las de abajo primero bajan: no pasan sobre el letrero de la de arriba
          tinte(g, llega); pon(g, { transform: `translate(${r1(X)} ${r1(Y)}) scale(${r2(z)})` }); tinte(pista, u >= 0 ? 1 - va(u, 0, .35) : va(sale, .15, .6)); tinte(pie, va(u, SE_VA - .15, SE_VA + .35));
        });
        tinte(medio, va(hora(e, 4), SE_VA - .15, SE_VA + .35));
      },
      corre: (e, seg) => e.t < 90 ? { t: e.t + seg } : null
    };
  }
});

/* ---------- 9 · Un poco de los dos ---------- */
// Tres cosas pasan por las mismas pruebas: la luz, el martillo y la corriente. El silicio se parece a uno en una y al otro en otra.
const SI = {
  tele: { caja: [0, 0, 988, 412], X: [158, 494, 830], piso: 146, nom: 184, y: [234, 282, 330], tira: [346, 172, 15], fin: [494, 404], barra: [96, 58, 190], entero: [141, 126], pedazos: 296, mart: .26, corte: [0, [326, 194], [340, 366]], obl: 142, L: 16.4 },
  cel: { caja: [0, 0, 560, 440], X: [92, 280, 468], piso: 106, nom: 144, y: [198, 246, 294], tira: [312, 132, 14], fin: [280, 384], barra: [66, 40, 130], entero: [84, 75], pedazos: 174, mart: .2, corte: [0, [184, 154], [188, 340]], obl: 100, L: 12 }
};
SI.lee = SI.tele;
const TRES = [['Cu', 'cobre', ['brilla', 'maleable', 'conductor']], ['Si', 'silicio', ['brilla', 'quebradizo', 'semiconductor']], ['S', 'azufre', ['sin brillo', 'quebradizo', 'aislante']]], PEGA = [.55, 1.85, 3.15];
function martillo(p, k) {   // su punta de golpear, en [0, 0] cuando pega; se levanta girando alrededor de la mano
  const [W, H] = TAM['lab-martillo'], px = 130, py = 546, g = crea('g', {}, p), dentro = crea('g', { transform: `scale(${k}) translate(${-px} ${-py})` }, g); img(dentro, 'lab-martillo', 0, 0, W, H); const R = (py - 44) * k, b = px * k;
  return (x, y, u) => { const si = u > -.55 && u < .75; ver(g, si); if (!si) return; const sube = u < 0 ? 1 - entre(u, -.32, 0) ** 2 : .34 * Math.sin(Math.PI * entre(u, 0, .5)) + .8 * va(u, .35, .75), a = -90 + 25 * sube; pon(g, { transform: `translate(${r1(x + R)} ${r1(y - b)}) rotate(${r1(a)})` }); claro(g, va(u, -.55, -.4) * (1 - va(u, .5, .75))); };
}
const silicio = con({ t: 0, h: vacios(4) }, { t: 99, h: ceros(4) }, {
  caja: modo => SI[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = SI[modo], cel = modo === 'cel', tele = modo === 'tele', hora = reloj(modo, [1.4, 4, 9.2, 12.6]), { X, piso } = o; corte(capa, ...o.corte);
    const barra = crea('g', {}, capa); pone(barra, 'lab-barra-cobre', 0, 0, 100); const B = [100, alto('lab-barra-cobre', 100)], [an, al, an2] = o.barra, al2 = an * al / an2;   // al aplanarse, su área no cambia; la de los pedazos es la del trozo
    const trozo = pone(capa, 'silicio', X[1], piso, o.entero[0]), rotoS = pone(capa, 'silicio-pedazos', X[1], piso, o.pedazos), oblea = pone(capa, 'oblea', X[1], piso + 2, o.obl), azufre = pone(capa, 'azufre', X[2], piso, o.entero[1]), rotoA = pone(capa, 'azufre-pedazos', X[2], piso, o.pedazos);
    const M = [0, 1, 2].map(() => martillo(capa, o.mart)), techo = [al, alto('silicio', o.entero[0]), alto('azufre', o.entero[1])]; TRES.forEach(([s, n], i) => nombre(capa, s, n, X[i], o.nom, cel ? { L: 28, px: 12.6 } : {}));
    // las palabras, y la raya que une a las que se repiten
    const P = TRES.map(([, , L], i) => L.map((s, j) => letra(capa, X[i], o.y[j], s, 'mt-palabra')));
    const mide = s => s.length * o.L / 2 + (cel ? 6 : 14), une = (a, b, j, k) => traza(capa, `M${r1(X[a] + mide(TRES[a][2][j]))} ${o.y[j] - (cel ? 8 : 10)}H${r1(X[b] - mide(TRES[b][2][j]))}`, `mt-une mt-une--${k}`), U1 = une(0, 1, 0, 'metal'), U2 = une(1, 2, 1, 'no-metal');
    // la corriente: muchos electrones, unos cuantos o ninguno
    const [ty, tw, th] = o.tira, tiras = X.map((x, i) => { const g = crea('g', {}, capa), id = unico('tira'); recta(g, x - tw / 2, ty, tw, th, `mt-tira mt-tira--${['cobre', 'silicio', 'azufre'][i]}`, { rx: 3 }); recta(crea('clipPath', { id }, g), x - tw / 2, ty, tw, th, null, { rx: 3 }); const c = crea('g', { 'clip-path': `url(#${id})` }, g), n = [11, 2, 0][i]; return { g, x, E: Array.from({ length: n }, (_, k) => ({ b: circulo(c, 0, 0, th * .29, 'mt-e mt-e--tira'), f: k / n, y: ty + th * (.5 + .16 * (k % 2 ? 1 : -1)) })) }; });
    const semi = letra(capa, ...o.fin, 'con él se hacen los chips', 'mt-dice'), brillos = [[X[0] - an * .3, piso - al * .8, 14], [X[1] - o.entero[0] * .12, piso - techo[1] * .8, 16]].map(q => estrella(capa, ...q)), alPaso = conPasos(svg, [0, PEGA[2] + .9, 0, 0]); boton(recta(capa, 0, 0, o.caja[2], o.nom + 8, 'q-toca'), svg, 'Verlo otra vez', otra(tele, 1.4));
    return {
      empieza: alPaso,
      pinta(e) {
        const u = hora(e, 0), v = hora(e, 1), w = hora(e, 2), z = hora(e, 3), ya = v > 90, plano = ya ? 1 : v < PEGA[0] ? 0 : va(v, PEGA[0], PEGA[0] + .14), W = mezcla(an, an2, plano), H = mezcla(al, al2, plano); pon(barra, { transform: `translate(${X[0]} ${piso}) scale(${r2(W / B[0])} ${r2(H / B[1])})` });
        const r = v >= PEGA[1], a = v >= PEGA[2], ch = va(z, 0, .6); ver(trozo, !r); tinte(rotoS, r ? 1 - ch : 0); tinte(oblea, ch); ver(azufre, !a); ver(rotoA, a); M.forEach((f, i) => f(X[i], piso - (i || v < PEGA[0] ? techo[i] : H), ya || v < 0 ? 9 : v - PEGA[i]));
        brillos.forEach((f, i) => f(u < 0 || v >= 0 ? 0 : Math.sin(Math.PI * entre(u % 2.6, .15 * i, 1.2 + .15 * i)) ** 1.5)); P.forEach((L, i) => { tinte(L[0], va(u, .3 + .3 * i, .8 + .3 * i)); tinte(L[1], ya ? 1 : va(v, PEGA[i] + .25, PEGA[i] + .7)); tinte(L[2], va(w, .4 * i, .4 * i + .5)); tinte(tiras[i].g, va(w, .4 * i, .4 * i + .5)); });
        tinte(U1, va(u, 1.6, 2.1)); tinte(U2, ya ? 1 : va(v, PEGA[2] + .8, PEGA[2] + 1.3)); tiras.forEach(({ x, E }) => E.forEach(({ b, f, y }) => pon(b, { cx: r1(x - tw / 2 - 6 + (tw + 12) * ((f + .2 * e.t) % 1)), cy: r1(y) }))); tinte(semi, ch);
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 10 · ¿Quién da electrones? ---------- */
// Los electrones de afuera esperan de frente al otro átomo; al irse los últimos, esa capa ya no está y el ion queda más chico.
const PARES = [
  { a: 'Na', b: 'Cl', fa: [0], fb: [1, 2, 3, 5, 6, 7, 8].map(k => k * TAU / 8), va: [Math.PI], n: 1, A: ['sodio', 11, 'Na^+'], B: ['cloro', 17, 'Cl^−'] },
  { a: 'Mg', b: 'O', fa: [-.36, .36], fb: [0, 1, 2, 6, 7, 5].map(k => k * TAU / 8), va: [Math.PI, 3 * TAU / 8], n: 2, A: ['magnesio', 12, 'Mg^{2+}'], B: ['oxígeno', 8, 'O^{2−}'] }
];
PARES[0].fb = [0, 1, 2, 3, 5, 6, 7].map(k => k * TAU / 8);
const EL = {
  tele: { caja: [0, 0, 988, 412], c: [[216, 170], [772, 170]], R: [40, 70, 100], n: 27, e: 7, nom: 32, cuenta: [314], ion: 360, dice: 402, corte: [46, [440, 160], [494, 274], [548, 412]], arco: 60 },
  cel: { caja: [0, 0, 560, 444], c: [[126, 146], [434, 146]], R: [32, 56, 80], n: 23, e: 6, nom: 30, cuenta: [272, 302], ion: 356, dice: 398, corte: [40, [254, 160], [280, 280], [306, 440]], arco: 44 }
};
EL.lee = EL.tele;
const electrones = con({ t: 0, h: vacios(4) }, { t: 99, h: ceros(4) }, {
  caja: modo => EL[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = EL[modo], tele = modo === 'tele', hora = reloj(modo, [1.8, 4.2, 8.2, 10.2]); corte(capa, ...o.corte);
    const J = PARES.map(q => {
      const g = crea('g', {}, capa), [ca, cb] = o.c, ga = crea('g', { transform: `translate(${ca.join(' ')})` }, g), gb = crea('g', { transform: `translate(${cb.join(' ')})` }, g), a = atomo(ga, q.a, o.R, q.fa, { n: o.n, e: o.e, gira: .5 }), b = atomo(gb, q.b, o.R, q.fb, { n: o.n, e: o.e, gira: .5 }), viajan = q.fa.map(() => circulo(g, 0, 0, o.e * 1.35, 'mt-e mt-e--viva'));
      const lado = ([n, z, ion], [x], k) => { letra(g, x, o.nom, `${n}, ${k ? 'no metal' : 'metal'}`, 'mt-nombre'); const c = letra(g, x, o.cuenta[0], '', 'mt-chico'), c2 = o.cuenta[1] && letra(g, x, o.cuenta[1], '', 'mt-chico'), f = crea('g', {}, g); letra(f, x, o.ion, `${ion} ${k ? 'anión' : 'catión'}`, 'mt-dice'); letra(f, x, o.dice, tele || modo === 'lee' ? `${k ? 'ganó' : 'perdió'} ${q.n}: se ${k ? 'redujo' : 'oxidó'}` : `se ${k ? 'redujo' : 'oxidó'}`, 'mt-nombre'); return { f, cuenta: m => { const P = `${z} protones`, E = `${m} electrones`; if (c2) { escribe(c, P); escribe(c2, E); } else escribe(c, `${P}, ${E}`); }, z }; };
      return { q, g, a, b, viajan, A: lado(q.A, ca, 0), B: lado(q.B, cb, 1), Ra: o.R[CAPAS[q.a].length - 1], Rb: o.R[CAPAS[q.b].length - 1] };
    }), alPaso = conPasos(svg, [1.9, 0, 0, 2.4]); boton(recta(capa, 0, 0, o.caja[2], o.nom + 2 * o.R[2] + 40, 'q-toca'), svg, 'Verlo otra vez', otra(tele, 1.8));
    return {
      empieza: alPaso,
      pinta(e) {
        const w2 = hora(e, 2), sale = 1 - va(w2, 0, .35), entra = va(w2, .35, .8), [ca, cb] = o.c; J.forEach((j, m) => {
          const { q } = j, u = hora(e, m ? 3 : 0), w = m ? u - 1.9 : hora(e, 1); const vista = m ? entra : sale; tinte(j.g, vista); if (vista < .01) return; j.a.pinta(e.t); j.b.pinta(e.t); let pasaron = 0;
          j.viajan.forEach((v, i) => { const k = u > 90 ? 1 : va(u, .45 * i, 1.4 + .45 * i), A = [ca[0] + j.Ra * Math.cos(q.fa[i]), ca[1] + j.Ra * Math.sin(q.fa[i])], B = [cb[0] + j.Rb * Math.cos(q.va[i]), cb[1] + j.Rb * Math.sin(q.va[i])], c = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - o.arco * (i ? -1.4 : 2)], l = 1 - k; pon(v, { cx: r1(l * l * A[0] + 2 * l * k * c[0] + k * k * B[0]), cy: r1(l * l * A[1] + 2 * l * k * c[1] + k * k * B[1]) }); ver(j.a.valencia[i], false); if (k > .5) pasaron++; });
          tinte(j.a.aros[CAPAS[q.a].length - 1], u > 90 ? 0 : 1 - va(u, 1 + .45 * (q.n - 1), 1.7 + .45 * (q.n - 1))); j.A.cuenta(j.A.z - pasaron); j.B.cuenta(j.B.z + pasaron); tinte(j.A.f, va(w, 0, .5)); tinte(j.B.f, va(w, .5, 1));
        });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 11 · ¿Base o ácido? ---------- */
const OX = {
  tele: { caja: [0, 0, 988, 412], corte: [0, [478, 137], [512, 274], [546, 412]], B: [[0, 0], [0, 212], [546, 0], [546, 212]], im: [78, 188], tx: 166, y: [42, 92, 136, 170] },
  cel: { caja: [0, 0, 560, 860], corte: null, B: [[0, 0], [0, 206], [0, 446], [0, 652]], im: [78, 184], tx: 176, y: [44, 94, 138, 170] }
};
OX.lee = OX.tele;
const PRUEBAS = [
  { im: 'magnesio', w: 154, s: 'Mg', n: 'magnesio', f: '2Mg + O_2 → 2MgO', d: 'óxido básico' },
  { im: 'leche', w: 132, n: 'leche de magnesia', f: 'MgO + H_2O → Mg(OH)_2', d: 'una base' },
  { im: 'carbon-arde', w: 146, s: 'C', n: 'carbono', f: 'C + O_2 → CO_2', d: 'óxido ácido', d2: 'o anhídrido' },
  { im: 'agua-gas', w: 60, n: 'agua con gas', f: 'CO_2 + H_2O → H_2CO_3', d: 'un ácido' }
];
const oxidos = con({ t: 0, h: vacios(4) }, { t: 99, h: ceros(4) }, {
  caja: modo => OX[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = OX[modo], tele = modo === 'tele', hora = reloj(modo, [1, 4.4, 7.8, 11.2]), z = azar(17); if (o.corte) corte(capa, ...o.corte); else traza(capa, 'M0 402H186V424H374V446H560', 'mt-escalera mt-escalera--grande');
    const luz = (p, id, L) => { const g = crea('radialGradient', { id }, p); for (const [k, c, a] of L) crea('stop', { offset: k, 'stop-color': c, 'stop-opacity': a }, g); return `fill:url(#${id})`; };
    const Q = PRUEBAS.map((q, i) => {
      const g = crea('g', { transform: `translate(${o.B[i].join(' ')})` }, capa), cabeza = crea('g', {}, g), cuerpo = crea('g', {}, g), pie = crea('g', {}, g), [x, piso] = o.im, h = alto(q.im, q.w), k = q.w / TAM[q.im][0]; const id = unico('luz'); let vivo = null;
      if (i === 0) { const cx = x - q.w / 2 + 79 * k, cy = piso - h + 396 * k, L = circulo(cuerpo, r1(cx), r1(cy), 44, 'mt-luz', { style: luz(cuerpo, id, [[0, '#ffffff', 1], [.3, '#fdfeff', .85], [.62, '#e6f1ff', .34], [1, '#e6f1ff', 0]]) }); pone(cuerpo, q.im, x, piso, q.w); const N = circulo(cuerpo, r1(cx), r1(cy), 17, 'mt-luz', { style: luz(cuerpo, unico('luz'), [[0, '#ffffff', 1], [.55, '#ffffff', .9], [1, '#ffffff', 0]]) }), ceniza = traza(cuerpo, 'M0 0', 'mt-ceniza'), C = Array.from({ length: 5 }, (_, j) => [z() * 2 - 1, j / 5, 1 + .8 * z()]); vivo = t => { const f = 1 + .1 * Math.sin(23 * t) + .07 * Math.sin(37 * t + 1); pon(L, { r: r1(44 * f) }); pon(N, { r: r1(16 * f) }); pon(ceniza, { d: bolitas(C.map(([a, f0, r]) => { const v = (t / 1.7 + f0) % 1; return [cx - 6 + 5 * a, Math.min(piso, cy + 22 + 46 * v * v), r * (1 - .3 * v)]; })) }); }; }
      else if (i === 2) { pone(cuerpo, q.im, x, piso, q.w); const L = [[-.22, .3, 30], [.1, .34, 36], [.3, .24, 24]].map(([a, b, r]) => circulo(cuerpo, r1(x + a * q.w), r1(piso - b * h), r, 'mt-luz', { style: luz(cuerpo, unico('luz'), [[0, '#ff9a3c', .75], [.5, '#ff7a22', .28], [1, '#ff7a22', 0]]) })); vivo = t => L.forEach((n, j) => pon(n, { opacity: r2(.55 + .28 * Math.sin((2.1 + .6 * j) * t + 2 * j) + .12 * Math.sin(7.3 * t + j)) })); }
      else { pone(cuerpo, q.im, x, piso, q.w); if (i === 3) { const n = traza(cuerpo, 'M0 0', 'mt-burbuja'), W = Array.from({ length: 16 }, () => [z() * 2 - 1, z(), 1 + 1.6 * z(), .8 + .5 * z()]); vivo = t => pon(n, { d: bolitas(W.map(([a, f0, r, v]) => { const s = (t * .24 * v + f0) % 1; return [x + a * q.w * .34 + 1.5 * Math.sin(5 * t + 9 * f0), piso - 9 - (h * .6) * s, r * (.6 + .5 * s)]; })) }); } }
      if (q.s) nombre(cabeza, q.s, q.n, o.tx, o.y[0], { centro: false }); else letra(cuerpo, o.tx, o.y[0], q.n, 'mt-nombre', 'start'); letra(cuerpo, o.tx, o.y[1], q.f, 'mt-formula', 'start'); letra(pie, o.tx, o.y[2], q.d, 'mt-dice', 'start'); if (q.d2) letra(pie, o.tx, o.y[3], q.d2, 'mt-chico mt-tenue', 'start'); return { cabeza, cuerpo, pie, vivo };
    }), alPaso = conPasos(svg); boton(recta(capa, 0, 0, o.caja[2], o.caja[3], 'q-toca'), svg, 'Verlo otra vez', otra(tele, 1));
    return { empieza: alPaso, pinta(e) { Q.forEach((q, i) => { const u = hora(e, i); tinte(q.cuerpo, va(u, 0, .6)); tinte(q.pie, va(u, .9, 1.4)); if (u >= 0 && q.vivo) q.vivo(e.t); }); }, corre: (e, seg) => ({ t: e.t + seg }) };
  }
});

/* ---------- 12 · ¿Quién burbujea? ---------- */
// El matraz por dentro, en los puntos de su dibujo: [y, izquierda, derecha]. 81.5 son 1 cm. Lleva 200 mL de ácido.
const MZ = { x: 28, y: 262, W: 967, H: 1172, eje: 512, cm: 81.5, P: [[299, 408, 616], [491, 400, 622], [587, 379, 640], [683, 336, 682], [875, 252, 767], [1067, 169, 850], [1163, 129, 891], [1259, 92, 930], [1355, 66, 954], [1402, 84, 936]] };
const anchoMZ = v => { const P = MZ.P; let i = 1; while (i < P.length - 1 && P[i][0] < v) i++; const [a, b] = [P[i - 1], P[i]], k = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [mezcla(a[1], b[1], k), mezcla(a[2], b[2], k)]; };
const NIVEL = (() => { let v = 1402, ml = 0; while (ml < 200) { const [a, b] = anchoMZ(v); ml += Math.PI * ((b - a) / 2 / MZ.cm) ** 2 * 2 / MZ.cm; v -= 2; } return v; })();
const LITRO = 1, CAIDO = Math.PI * .84;   // el hidrógeno que cabe en el globo lleno, y cuánto cuelga vacío
// Un globo con su boca en [x, y]. V: litros que trae; dobla: cuánto cuelga, en radianes. Vacío mide 7.6 cm de largo; lleno es una esfera.
function globoVivo(p, x, y, U) {
  const id = unico('latex'), g = crea('radialGradient', { id, cx: .36, cy: .3, r: .78 }, p); for (const [k, c] of [[0, '#fffdf6'], [.45, '#f3e8cf'], [1, '#d3bf95']]) crea('stop', { offset: k, 'stop-color': c }, g);
  const cuerpo = traza(p, 'M0 0', 'mt-latex', { style: `fill:url(#${id})` }), boca = traza(p, `M${r1(x - 1.72 * U)} ${r1(y + 1.15 * U)}V${r1(y - .1 * U)}Q${r1(x - 1.6 * U)} ${r1(y - .55 * U)} ${r1(x - 1.2 * U)} ${r1(y - .6 * U)}H${r1(x + 1.2 * U)}Q${r1(x + 1.6 * U)} ${r1(y - .55 * U)} ${r1(x + 1.72 * U)} ${r1(y - .1 * U)}V${r1(y + 1.15 * U)}Q${r1(x)} ${r1(y + 1.5 * U)} ${r1(x - 1.72 * U)} ${r1(y + 1.15 * U)}Z`, 'mt-latex mt-latex--boca'), N = 40; let S = [];
  return {
    pinta(V, dobla, bulto = 0) {
      const R = Math.cbrt(3 * Math.max(V, .001) * 1000 / (4 * Math.PI)), k = va(V, .02, .24), W = mezcla(1.24, R, k), L = mezcla(7.6, 2 * R + 1.1, k), c = L - W; S = []; let X = x, Y = y - .4 * U;
      for (let i = 0; i <= N; i++) { const s = L * (1 - (1 - i / N) ** 2), ds = L * (1 - (1 - (i + 1) / N) ** 2) - s, a = dobla * entre(s, .1, 4.7), q = clamp((s - c) / W, -1, 1), C = W * Math.sqrt(Math.max(0, 1 - q * q)), cuello = s < c ? mezcla(1.2, W, k * .25 * entre(s, 0, c) ** 2) : 0, h = ((cuello ** 5 + C ** 5) ** .2) * (1 - .12 * (1 - k) * Math.sin(Math.PI * entre(s, 1, 6))) + .34 * bulto * Math.exp(-((s - L + 1.5) ** 2) / 1.1); S.push([X, Y, a, h * U, s]); X += Math.sin(a) * ds * U; Y -= Math.cos(a) * ds * U; }
      const I = S.map(([X, Y, a, h]) => [X - Math.cos(a) * h, Y - Math.sin(a) * h]), D = S.map(([X, Y, a, h]) => [X + Math.cos(a) * h, Y + Math.sin(a) * h]).reverse(), Z = [...I, ...D]; let d = ''; Z.forEach((q, i) => { const s = Z[(i + 1) % Z.length], m = [(q[0] + s[0]) / 2, (q[1] + s[1]) / 2]; d += i ? `Q${r1(q[0])} ${r1(q[1])} ${r1(m[0])} ${r1(m[1])}` : `M${r1(m[0])} ${r1(m[1])}`; }); pon(cuerpo, { d: `${d}Q${r1(Z[0][0])} ${r1(Z[0][1])} ${r1((Z[0][0] + Z[1][0]) / 2)} ${r1((Z[0][1] + Z[1][1]) / 2)}Z` });
    },
    en(s, lado) { let i = 0; while (i < N - 1 && S[i + 1][4] < s) i++; const [a, b, c, , s0] = S[i], [d, e, , , s1] = S[i + 1], f = entre(s, s0, s1); return [mezcla(a, d, f) + Math.cos(c) * lado * U, mezcla(b, e, f) + Math.sin(c) * lado * U]; }
  };
}
const ALZA = 1.15, SUELTA = .7, CAE = 1.55, EMPIEZA = 2.25, TAU_H = 4.4;
function matraz(p, x, piso, U, metal) {
  const k = U / MZ.cm, X = v => x + (v - MZ.eje) * k, Y = v => piso - (MZ.y + MZ.H - v) * k, z = azar(metal ? 7 : 8), [a, b] = anchoMZ(NIVEL), abajo = MZ.P.filter(q => q[0] > NIVEL), d = `M${r1(X(a))} ${r1(Y(NIVEL))}L${abajo.map(q => `${r1(X(q[1]))} ${r1(Y(q[0]))}`).join('L')}L${[...abajo].reverse().map(q => `${r1(X(q[2]))} ${r1(Y(q[0]))}`).join('L')}L${r1(X(b))} ${r1(Y(NIVEL))}Z`;
  traza(p, d, 'mt-agua'); crea('ellipse', { cx: r1((X(a) + X(b)) / 2), cy: r1(Y(NIVEL)), rx: r1((X(b) - X(a)) / 2), ry: r1((X(b) - X(a)) * .035), class: 'mt-agua mt-cara' }, p); const bur = traza(p, 'M0 0', 'mt-burbuja'), gr = crea('g', {}, p), boca = Y(MZ.y + 10), suelo = Y(1396), J = globoVivo(p, x, boca, U), encima = crea('g', {}, p);
  img(crea('g', {}, p), 'clasifica-matraz', X(MZ.x), Y(MZ.y), MZ.W * k, MZ.H * k); p.appendChild(encima); const vidrio = p.lastChild.previousSibling; p.insertBefore(vidrio, gr);   // el vidrio, detrás del globo; los granos se ven a través del látex
  const G = Array.from({ length: 7 }, (_, i) => { const forma = Array.from({ length: 6 }, (_, j) => { const f = TAU * j / 6 + .3 * z(), r = .27 * U * (.86 + .3 * z()); return `${r1(r * Math.cos(f))} ${r1(r * Math.sin(f) * .86)}`; }).join('L'); return { n: traza(encima, `M${forma}Z`, `mt-grano mt-grano--${metal ? 'zinc' : 'carbon'}`), lx: x + ((i - 3) * .74 + .3 * (z() - .5)) * U, ls: 1.2 + .5 * (i % 3), la: ((i % 3) - 1) * .44, r: 360 * z() }; });
  const B = metal ? Array.from({ length: 70 }, (_, i) => ({ g: i % 7, f: z(), v: .75 + .5 * z(), dx: z() - .5, r: 1.1 + 1.5 * z() })) : [];
  return {
    alto: boca, pinta(u, t) {
      const ya = u > 90, V = !metal ? 0 : ya ? LITRO : LITRO * (1 - Math.exp(-Math.max(0, u - EMPIEZA) / TAU_H)), alza = va(u, 0, ALZA), cuelga = CAIDO * (1 - alza) + (metal ? 0 : CAIDO * (ya ? 1 : va(u, 3.1, 4.3))) + .035 * Math.sin(1.3 * t) * (metal ? 1 - .7 * alza : 1), dentro = u < SUELTA + .1; J.pinta(V, cuelga, dentro ? 1 : 1 - va(u, SUELTA, SUELTA + .3));
      G.forEach((q, i) => { const s = Math.max(0, u - SUELTA - .05 * i), L = 7.6 - q.ls, baja = L - 11 * s * s * 1.6, chico = metal ? Math.cbrt(1 - .65 * V / LITRO) : 1; let P, giro = q.r; if (!ya && baja > 0) { P = J.en(u < 0 ? L : baja, q.la); } else { const c = s - Math.sqrt(L / 17.6), y0 = boca - .4 * U, y = ya ? suelo : Math.min(suelo, y0 + 2300 * c * c / 2), f = entre(y, y0, suelo); P = [mezcla(x + q.la * U * .6, q.lx, f), y - .22 * U * chico * f]; giro += 200 * f; } lleva(q.n, P[0], P[1], giro); q.n.setAttribute('opacity', baja > 0 && !ya ? .5 : 1); if (metal && u > CAE) pon(q.n, { transform: `${q.n.getAttribute('transform')} scale(${r2(chico)})` }); });
      if (metal) { const ritmo = ya ? .3 : va(u, CAE + .3, EMPIEZA + .3) * (.3 + .7 * Math.exp(-Math.max(0, u - EMPIEZA) / TAU_H)), L = []; if (ritmo > 0) B.forEach((q, i) => { if (i / B.length > ritmo) return; const f = (t * .62 * q.v + q.f) % 1, y = mezcla(suelo - .4 * U, Y(NIVEL) + 2, f); L.push([G[q.g].lx + (q.dx * .5 + .22 * Math.sin(9 * f + i) * f) * U, y, q.r * (.6 + .6 * f)]); }); pon(bur, { d: bolitas(L) || 'M0 0' }); }
    }
  };
}
const AC = {
  tele: { caja: [0, 0, 988, 412], corte: [0, [470, 137], [512, 274], [554, 412]], M: [[98, 408], [668, 408]], U: 13.8, t: [204, 766], y: [246, 296, 340, 392], h2: [98, 118] },
  cel: { caja: [0, 0, 560, 856], corte: null, M: [[118, 420], [118, 850]], U: 13.8, t: [262, 262], y: [250, 302, 344, 396], h2: [118, 130], salto: 430 }
};
AC.lee = AC.tele;
const acido = con({ t: 0, h: vacios(3) }, { t: 99, h: ceros(3) }, {
  caja: modo => AC[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = AC[modo], tele = modo === 'tele', hora = reloj(modo, [1.4, 9, 15]); if (o.corte) corte(capa, ...o.corte); else traza(capa, 'M0 432H186V450H374V468H560', 'mt-escalera mt-escalera--grande');
    const A = crea('g', {}, capa), B = crea('g', {}, capa), Z = matraz(A, ...o.M[0], o.U, true), C = matraz(B, ...o.M[1], o.U, false), dy = o.salto || 0; nombre(A, 'Zn', 'zinc', o.t[0], o.y[0], { centro: false }); nombre(B, 'C', 'carbón', o.t[1], o.y[0] + dy, { centro: false });
    const f = crea('g', {}, A); letra(f, o.t[0], o.y[1], 'Zn + 2HCl →', 'mt-formula', 'start'); letra(f, o.t[0], o.y[2], 'ZnCl_2 + H_2', 'mt-formula', 'start'); letra(f, o.t[0], o.y[3], 'suelta hidrógeno', 'mt-nombre mt-fuerte', 'start'); const nada = letra(B, o.t[1], o.y[1] + dy, 'no reacciona', 'mt-nombre mt-fuerte', 'start'), h2 = letra(A, ...o.h2, 'H_2', 'mt-dato mt-tinta');
    const alPaso = conPasos(svg, [8, 4.6, 0]); boton(recta(capa, 0, 0, o.caja[2], o.caja[3], 'q-toca'), svg, 'Verlo otra vez', otra(tele, 1.4));
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1), w = hora(e, 2); Z.pinta(u, e.t); C.pinta(v, e.t); tinte(h2, va(u, 6, 6.8)); tinte(f, va(w, 0, .6)); tinte(nada, va(w, .8, 1.4)); }, corre: (e, seg) => ({ t: e.t + seg }) };
  }
});

/* ---------- 13 · Tres zonas ---------- */
const ZO = {
  tele: { caja: [0, 0, 988, 412], x: 76, y: 32, P: 39, hueco: 16, abre: 12, n: [[0, 36], [0, 82], [796, 372]] },
  cel: { caja: [0, 0, 560, 352], x: 20, y: 24, P: 28.6, hueco: 14, abre: 8, n: [[0, 28], [0, 63], [280, 340]] }
};
ZO.lee = ZO.tele;
const zonas = con({ t: 0, h: vacios(3) }, { t: 99, h: ceros(3) }, {
  caja: modo => ZO[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = ZO[modo], cel = modo === 'cel', { x, y, P } = o, hora = reloj(modo, [1.2, 3.8, 6.4]), K = casillas(o), { C, L, rx } = K, H = crea('g', {}, capa);
    huecos(H, K); for (const c of C) { c.zona = c.f > 6 ? 2 : c.c > 1 && c.c < 12 ? 1 : 0; c.lado = c.zona ? 0 : c.c < 2 ? -1 : 1; }
    const B = porGrupo(C, c => `${c.zona} ${c.lado}`).map(G => { const g = crea('g', {}, capa); porGrupo(G, c => c.k).forEach(q => llena(g, q, L, rx, q[0].k)); escritas(g, G, L, P); return { g, zona: G[0].zona, lado: G[0].lado }; }), linea = traza(capa, escalera(o), 'mt-escalera'), medio = x + 7 * P, R = crea('g', {}, capa); if (!cel) ROMANOS.forEach(([c, s]) => { const n = letra(R, r1(x + (c + .46) * P), r1(y - P * .22), s, 'mt-eje'); n.__c = c; });
    const lado = c => c < 2 ? -1 : 1;
    const N = ['A: representativos', 'B: de transición', 'de transición interna'].map((a, i) => { const g = crea('g', {}, capa), [nx, ny] = o.n[i], X = i < 2 ? medio : nx, Y = y + ny, an = i === 2 && !cel ? 'start' : 'middle'; if (i === 2 && !cel) { letra(g, nx, ny - 38, 'de transición', 'mt-zona', an); letra(g, nx, ny, 'interna', 'mt-zona', an); } else if (i === 2) letra(g, nx, ny, a, 'mt-zona', an); else letra(g, X, Y, a, 'mt-zona', an); if (i === 0) { const w = cel ? 116 : 160; traza(g, `M${r1(X - w)} ${Y - 11}H${r1(x + 2 * P + 8)}M${r1(X + w)} ${Y - 11}H${r1(x + 12 * P - 8)}`, 'mt-guia'); traza(g, `M${r1(x + 2 * P + 17)} ${Y - 19}l-9 8l9 8M${r1(x + 12 * P - 17)} ${Y - 19}l9 8l-9 8`, 'mt-guia'); } if (i === 1) { if (!cel) [[2, 'IIIB'], [3, 'IVB'], [4, 'VB'], [5, 'VIB'], [6, 'VIIB'], [8, 'VIIIB'], [10, 'IB'], [11, 'IIB']].forEach(([c, s]) => letra(g, r1(x + (c + .46) * P), r1(y + 3 * P - P * .15), s, 'mt-eje')); const [y0, y1] = cel ? [5, 12] : [20, 28]; traza(g, `M${r1(x + 2 * P)} ${r1(y + 3 * P - y0)}V${r1(y + 3 * P - y1)}H${r1(x + 12 * P - P * .08)}V${r1(y + 3 * P - y0)}`, 'mt-guia'); } return g; });
    const filas = crea('g', {}, capa); if (!cel) ['lantánidos', 'actínidos'].forEach((q, i) => letra(filas, r1(x + 2 * P - 12), r1(y + (7.62 + i) * P + o.hueco), q, 'mt-eje mt-eje--suelto', 'end')); const alPaso = conPasos(svg);
    return {
      empieza: alPaso,
      pinta(e) {
        const U = [0, 1, 2].map(i => hora(e, i)), van = U.filter(u => u >= 0).length, activo = van - 1, todo = va(U[2], 3, 3.8), sep = o.abre * va(U[0], 0, .8), cae = o.hueco * .5 * va(U[2], 0, .8), luz = z => van === 0 ? 1 : z === activo ? 1 : Math.max(todo, z < activo ? 1 - .62 * va(U[activo], 0, .6) : mezcla(1, .38, va(U[0], 0, .6))), O = [0, 1, 2].map(luz); if (van > 1) for (let z = van; z < 3; z++) O[z] = .38; if (van) O[activo] = Math.max(.38, van === 1 ? 1 : mezcla(.38, 1, va(U[activo], 0, .6)));
        for (const b of B) { tinte(b.g, O[b.zona]); pon(b.g, { transform: `translate(${r1(sep * b.lado)} ${r1(b.zona > 1 ? cae : 0)})` }); } [...R.children].forEach(n => pon(n, { transform: `translate(${r1(sep * lado(n.__c))} 0)`, opacity: r2(O[0]) })); pon(linea, { transform: `translate(${r1(sep)} 0)` }); tinte(linea, O[0]);
        N.forEach((n, i) => tinte(n, va(U[i], .3, .8))); tinte(filas, va(U[2], .5, 1)); pon(filas, { transform: `translate(0 ${r1(cae)})` }); tinte(H, Math.max(O[1], O[2]));
      },
      corre: (e, seg) => e.t < 90 ? { t: e.t + seg } : null
    };
  }
});

/* ---------- 14 · Las familias A tienen nombre ---------- */
// Empieza donde quedó la tabla de la pantalla anterior; las B se pliegan y las ocho A se abren.
const FM = {
  tele: { caja: [0, 0, 988, 412], X: [60, 226, 372, 472, 588, 722, 838, 945], w: 84, y: 134, P: 39.6, h: 36.4, num: 124, nom: 68, sobre: 24, s: 22, eje: [15, 23] },
  cel: { caja: [0, 0, 560, 596], X: [32, 100, 176, 246, 316, 386, 456, 526], w: 62, y: 34, P: 32, h: 29, num: 24, lista: [300, 37], s: 17, eje: [12, 19] }
};
FM.lee = FM.tele;
const FAM = [['IA', 'metales alcalinos', ['alcalinos']], ['IIA', 'metales alcalinotérreos', ['alcalinotérreos']], ['IIIA', 'familia del boro', ['boro']], ['IVA', 'familia del carbono', ['carbono']], ['VA', 'familia del nitrógeno', ['nitrógeno']], ['VIA', 'del oxígeno, o calcógenos', ['oxígeno', 'o calcógenos']], ['VIIA', 'halógenos', ['halógenos']], ['VIIIA', 'gases nobles', ['gases', 'nobles']]], PASO8 = [0, 1, 2, 2, 2, 2, 3, 4], DESPUES = [0, 0, 0, .8, 1.6, 2.4, 0, 0];
const familias = con({ t: 0, h: vacios(5) }, { t: 99, h: ceros(5) }, {
  caja: modo => FM[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = FM[modo], cel = modo === 'cel', z0 = ZO[modo], hora = reloj(modo, [3, 4.8, 6.6, 10.6, 12.4]), K = casillas(z0), { C, L, rx } = K, seVan = crea('g', {}, capa), F = C.filter(c => c.f > 6 || (c.c > 1 && c.c < 12)), A = C.filter(c => !F.includes(c)), col = c => c < 2 ? c : c - 10, sep = z0.abre;
    huecos(seVan, K); llena(seVan, F, L, rx, 'metal'); escritas(seVan, F, L, z0.P); const G = porGrupo(A, c => c.s === 'H' ? 'H' : c.k).map(q => { const g = crea('g', {}, capa); return { q, g, n: traza(g, 'M0 0', `mt-c mt-c--${q[0].k}`), T: q.map(c => simbolo(g, 0, 0, c.s, 10)), solo: q[0].s === 'H' }; }), linea = traza(capa, 'M0 0', 'mt-escalera'), hecho = {};
    const NUM = FAM.map(([s]) => letra(capa, 0, 0, s, 'mt-eje')), N = FAM.map(([s, todo, corto], i) => { const g = crea('g', {}, capa); if (cel) { const [y0, dy] = o.lista; letra(g, 66, y0 + dy * i, s, 'mt-nombre mt-fuerte', 'end'); letra(g, 84, y0 + dy * i, todo, 'mt-nombre', 'start'); } else corto.forEach((q, k) => letra(g, o.X[i], (corto.length === 2 && i === 7 ? o.nom - 2 : o.nom) + k * (i === 7 ? 28 : 27), q, i === 5 && k ? 'mt-pie mt-tenue' : 'mt-familia')); return g; });
    const S = cel ? [] : [['metales', 0, 1], ['familia del', 2, 5]].map(([s, a, b]) => { const g = crea('g', {}, capa), x0 = o.X[a] - 44, x1 = o.X[b] + 44, m = (x0 + x1) / 2, w = s.length * 8 + 12; letra(g, m, o.sobre, s, 'mt-nombre mt-tenue'); traza(g, `M${x0} ${o.sobre + 8}V${o.sobre - 9}H${r1(m - w)}M${r1(m + w)} ${o.sobre - 9}H${x1}V${o.sobre + 8}`, 'mt-guia'); return g; });
    const marcos = FAM.map((_, i) => recta(capa, o.X[i] - o.w / 2 - 4, 0, o.w + 8, 10, 'mt-aro', { rx: 7 })), alPaso = conPasos(svg, [0, 0, 3.4, 0, 0]);
    return {
      empieza: alPaso,
      pinta(e) {
        const u0 = hora(e, 0), k = Math.max(va(e.t, .7, 2.5), va(u0, 0, .9)), fuera = 1 - Math.max(va(e.t, .5, 1.3), va(u0, 0, .4)), w = mezcla(L, o.w, k), h = mezcla(L, o.h, k), X = i => mezcla(z0.x + (i < 2 ? i : i + 10) * z0.P + (i < 2 ? -sep : sep), o.X[i] - o.w / 2, k), Y = f => mezcla(z0.y + f * z0.P, o.y + f * o.P, k);
        tinte(seVan, fuera); if (hecho.k !== k) { hecho.k = k; const px = mezcla(z0.P * .47, o.s, k); for (const { q, g, n, T, solo } of G) { const en = q.map(c => [X(col(c.c)), Y(c.f), w, h]); pon(n, { d: cuadros(en, rx) }); T.forEach((t, i) => { pon(t, { x: r1(en[i][0] + w / 2), y: r1(en[i][1] + h * .69) }); t.setAttribute('style', `font-size:${r1(px)}px`); }); if (solo) tinte(g, 1 - .55 * k); } NUM.forEach((n, i) => pon(n, { opacity: cel ? r2(k) : null, x: r1(X(i) + w / 2), y: r1(mezcla(z0.y - z0.P * .22, o.num, k)), style: `font-size:${r1(mezcla(...o.eje, k))}px` }));
          const g = 3, xi = i => X(i) - mezcla(z0.P * .04, i > 2 ? (X(i) - X(i - 1) - w) / 2 : g + 2, k), yf = f => Y(f) - mezcla(z0.P * .04, (o.P - o.h) / 2, k); pon(linea, { d: `M${r1(xi(2))} ${r1(yf(1))}V${r1(yf(2))}H${r1(xi(3))}V${r1(yf(4))}H${r1(xi(4))}V${r1(yf(5))}H${r1(xi(6))}V${r1(yf(7))}` }); }
        const U = FAM.map((_, i) => { const u = hora(e, PASO8[i]); return u < 0 ? -1 : u - DESPUES[i]; }); N.forEach((n, i) => tinte(n, va(U[i], i ? 0 : .5, i ? .5 : 1))); S.forEach((n, i) => tinte(n, va(U[i ? 2 : 0], i ? 0 : .5, i ? .5 : 1)));
        marcos.forEach((n, i) => { const f0 = i === 0 ? 1 : i === 7 ? 0 : 1; pon(n, { y: r1(o.y + f0 * o.P - 4), height: r1((7 - f0) * o.P - (o.P - o.h) + 8) }); tinte(n, k < 1 ? 0 : va(U[i], 0, .3) * (1 - va(U[i], 1.5, 2.1))); });
      },
      corre: (e, seg) => e.t < 90 ? { t: e.t + seg } : null
    };
  }
});

const PIEZAS = { tabla, hidrogeno, barras, estados, lados, silicio, electrones, oxidos, acido, zonas, familias };
arranca(PIEZAS);
alImprimir(PIEZAS);
