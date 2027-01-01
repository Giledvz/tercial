/* piezas-mol.js — los dibujos de «Mol y masa molar» (Química, tema 2). El motor es assets/js/piezas.js y los pasos, pasos-piezas.js.

   Una sola idea manda: el mol va en medio. A la izquierda, cuántas partículas; en medio, cuántos moles; a la derecha, cuántos gramos marca la
   báscula. Hacia el mol se divide; desde el mol se multiplica. Lo terracota es el mol (y el «montón» de la primera pantalla, que hace su papel).
     clavos   diez pesan 56 g y el montón, 560: son cien, y nadie los contó;
     docena   una docena son 12; un mol, 602,200,000,000,000,000,000,000;
     arroz    un mol de granos taparía todo México;
     balanza  mismo número, distinta masa: primero por docenas y luego por moles;
     tabla    el número de la casilla: en uma, un átomo; en gramos, un mol;
     agua     2 × 1 + 1 × 16 = 18, lo que pesa un hielo;
     cal      Ca(OH)₂: el número de afuera multiplica todo lo de adentro;
     hielos   5 mol de agua suben a la báscula, de 18 en 18;
     gramos   168 g de clavos bajan de 56 en 56;
     vaso     162 g, 9 mol, 5.4198 × 10²⁴ moléculas: la misma cuenta que los clavos;
     cobre    0.09 mol: ahora el punto pasa a la derecha y el exponente baja;
     mapa     las dos idas y las dos vueltas;
     misma    misma masa, distinto número: cuatro barras de aluminio contra una de plata;
     pesa     para jugar: servir los gramos de lo que piden en moles.
   Nada va a ojo: cada muestra mide, a la escala de la báscula (17 cm de ancho), lo que da su masa entre su densidad. */
import { arranca, clamp, crea, escribe, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, lleva, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, boton, entre, pastilla, sinMovimiento, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { conPasos, corre, letra, pasos, reloj, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';

const elige = (D, modo) => D[modo] || D.tele, en = (p, x, y) => crea('g', { transform: `translate(${r1(x)} ${r1(y)})` }, p);
const img = (p, n, x, y, width, height) => crea('image', { href: n.startsWith('.') ? `${n}.webp` : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(width), height: r2(height), preserveAspectRatio: 'none' }, p);

/* ---------- Lo escrito ---------- */
// «10^{23}» sube y «H_{2}» baja, en proporción a su tamaño. Regresa cómo se enciende: f(k), todo junto; f.p[i](k), una de sus partes.
function di(p, x, y, L, s, c = '', ancla = 'middle') {
  const t = crea('text', { x: r1(x), y: r1(y), class: `fg-t mm-t ${c}`, 'text-anchor': ancla }, p); t.style.fontSize = `${r1(s)}px`; let abajo = 0;
  const P = (Array.isArray(L) ? L : [[L]]).map(([q, k]) => {
    const g = crea('tspan', { class: k || null }, t);
    String(q).replace(/-/g, '−').replace(/ /g, '\u00a0').split(/([_^]\{[^}]+\})/).filter(Boolean).forEach(w => { const m = /^([_^])\{(.+)\}$/.exec(w), d = m ? (m[1] === '_' ? .17 : -.36) * s : 0, a = crea('tspan', { dy: Math.abs(d - abajo) < .01 ? null : r1(d - abajo) }, g); if (m) a.style.fontSize = `${r1(.65 * s)}px`; a.textContent = m ? m[2] : w; abajo = d; });
    return o => { o = r2(clamp(o, 0, 1)); if (g.__o !== o) { g.__o = o; pon(g, { 'fill-opacity': o, visibility: o < .01 ? 'hidden' : null }); } };
  });
  return Object.assign(k => tinte(t, k), { t, p: P });
}
const dicho = (L, k) => L.forEach(q => q(k));
// a entre b, con su raya; x, y: el centro de la raya. W: lo que mide.
function fraccion(p, x, y, a, b, s, W, c = '') { const g = crea('g', {}, p); linea(g, r1(x - W / 2), r1(y), r1(x + W / 2), r1(y), 'mm-raya'); di(g, x, y - .3 * s, a, s, c); di(g, x, y + .98 * s, b, s, c); return k => tinte(g, k); }
// Una flecha que crece, con su letrero; k: segundos desde que empieza. [dx, dy]: dónde va el letrero, desde su centro.
function flecha(p, [x1, y1], [x2, y2], L, s, [dx, dy] = [0, -13], ancla = 'middle', c = '') {
  const g = crea('g', {}, p), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, l = traza(g, 'M0 0', 'mm-flecha'), h = traza(g, 'M-12 -8L0 0L-12 8', 'mm-flecha'), t = L ? di(g, (x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, L, s, `mm-fina ${c}`, ancla) : null, giro = Math.atan2(uy, ux) * 360 / TAU;
  return k => { tinte(g, k > 0 ? 1 : 0); if (k <= 0) return; const q = mezcla(13, d, va(k, 0, .6)), x = x1 + ux * q, y = y1 + uy * q; pon(l, { d: `M${r1(x1)} ${r1(y1)}L${r1(x - ux)} ${r1(y - uy)}` }); lleva(h, x, y, giro); if (t) t(va(k, .35, .8)); };
}

// Un número que se acomoda: bajo A, un arco lleva el punto de la letra «de» a donde empieza la letra «a»; luego, abajo, B. k: segundos desde que empieza.
function acomoda(p, x, y, A, B, s, de, a) {
  const R = [di(p, x, y, A, s), di(p, x - .5 * s, y + 1.5 * s, `= ${B}`, s)], g = crea('g', {}, p), l = traza(g, 'M0 0', 'mm-salto'), h = traza(g, 'M-7 9L0 0L9 7', 'mm-salto'), yb = y + .24 * s; let lugar;
  const mide = () => { try { const t = R[0].t, c = i => t.getStartPositionOfChar(i).x; return document.fonts.status === 'loaded' ? [(c(de) + c(de + 1)) / 2, c(a)] : null; } catch { return null; } };   // la letra llega después que el dibujo
  return (k, o) => { R[0](o); R[1](o * va(k, 1, 1.6)); tinte(g, k > 0 ? va(k, 0, .15) : 0); if (k <= 0) return; lugar = lugar || mide(); const [x1, x2] = lugar || [x - 2.3 * s, x - 2.3 * s + Math.sign(a - de) * .6 * s], q = mezcla(x1, x2, va(k, .1, .8)); pon(l, { d: `M${r1(x1)} ${r1(yb)}Q${r1((x1 + q) / 2)} ${r1(yb + Math.abs(q - x1) * .85)} ${r1(q)} ${r1(yb)}` }); lleva(h, q, yb, x2 > x1 ? 8 : -22); };
}

/* ---------- La báscula y lo que va encima ---------- */
/* Mide 17 cm de ancho: W / 17 es un centímetro. plato: la altura de su plato. Regresa lo que marca. */
function bascula(p, x, plato, W) { const k = W / 1494, s = .098 * W; img(p, 'disuelve-bascula', x - W / 2, plato, W, 410 * k); const n = letra(p, x, r1(plato + 232 * k + s * .35), '', 'mm-cifra'); n.style.fontSize = `${r1(s)}px`; return q => escribe(n, q); }
const pie = (plato, W) => plato + 410 * W / 1494;   // la altura de la mesa
// Cuánto mide de alto cada dibujo por cada punto de ancho.
const ALTO = { 'mol-clavos': .4579, 'mol-diez-clavos': .3419, 'metal-carbon': .465, 'metal-azufre': .5575, 'lab-sal': .2633, 'disuelve-monton': .4184, 'iso-hielo': 1.0333, 'mol-huevos': .4547, 'mol-volcan': .4697, 'mol-cal': 1.1143, 'mol-aluminio': .2652, 'propiedad-barra': .2664, 'estados-vaso': 1.4943, 'clasifica-alambre': .9109 };
const muestra = (p, n, x, piso, w) => img(p, n, x - w / 2, piso - w * ALTO[n], w, w * ALTO[n]);
/* Un mol de cada uno, en centímetros de ancho. Carbón, 1.5 g/cm³ y un tercio de aire entre los pedazos; azufre, 2.07 y otro tanto; sal, 1.2 a
   granel; azúcar, 0.85. Diez clavos de 4.8 cm; el hielo, un cubo de 19.6 cm³. Con más, cada montón crece con la raíz cúbica. */
const CM = { carbon: 4.7, azufre: 4.9, sal: 8.4, azucar: 13.9, diez: 8.5, cien: 12.6, hielo: 2.7, vaso: 6.3 };
const CAE = .42, baja = (u, h = 60) => u < CAE ? -h * (1 - (clamp(u, 0, CAE) / CAE) ** 2) : 0;   // lo que cae, acelerando
const suelta = (g, u, h) => { tinte(g, entre(u, 0, .1)); lleva(g, 0, baja(u, h)); };
const curva = (a, b, c, d, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); };
// De un lugar a otro, sin brincos: se levanta, pasa y se asienta.
const pasa = (g, a, b, u, sube) => { const k = va(u, 0, 1); lleva(g, mezcla(a[0], b[0], k), mezcla(a[1], b[1], va(u, .1, 1)) - sube * Math.sin(Math.PI * clamp(u, 0, 1)) ** .8); };

/* ---------- Los átomos ---------- */
const CLASE = { H: 'H', O: 'O', C: 'no', S: 'no', Cl: 'no', Ca: 'metal', Na: 'metal', Fe: 'metal', Cu: 'metal' }, RA = { H: .5, O: .68, C: .66 }, ABRE = 52.25 / 180 * Math.PI;   // el agua, a 104.5°; distancias en ångströms
const AGUA = [['H', -.96 * Math.sin(ABRE), .96 * Math.cos(ABRE)], ['H', .96 * Math.sin(ABRE), .96 * Math.cos(ABRE)], ['O', 0, 0]];
function atomo(p, q, r, s = r * (q.length > 1 ? .98 : q === 'H' ? 1.16 : 1.1)) { const g = crea('g', {}, p), c = CLASE[q]; circulo(g, 0, 0, r1(r), `mm-a mm-a--${c}`); const t = letra(g, 0, r1(s * .36), q, `mm-l mm-l--${c}`); t.style.fontSize = `${r1(s)}px`; return g; }
const pone = (p, q, r, x, y, muda) => { const g = atomo(p, q, r); if (muda) g.lastChild.remove(); lleva(g, x, y); return g; };
const orilla = (R, r, x, y) => Math.hypot(x, y) + .85 * r > R;   // el que corta la lente va sin su letra: no queda una a la mitad

/* ---------- La lente ---------- */
function lente(capa, R) {   // crece desde el aro hasta su lugar; lo de adentro se dibuja con el centro en [0, 0]
  const cono = traza(capa, 'M0 0', 'mm-cono'), aro = circulo(capa, 0, 0, 0, 'mm-aro'), g = crea('g', {}, capa), id = unico('lente'); circulo(crea('clipPath', { id }, g), 0, 0, R); circulo(g, 0, 0, R, 'mm-lente__fondo'); const dentro = crea('g', { 'clip-path': `url(#${id})` }, g), borde = circulo(g, 0, 0, R, 'mm-lente');
  return { g, dentro, pinta(u, [x0, y0, ra], [x1, y1]) { const si = u > 0, k = va(u, .25, 1.35), x = mezcla(x0, x1, k), y = mezcla(y0, y1, k), s = mezcla(ra / R, 1, k); [cono, aro, g].forEach(q => ver(q, si)); if (!si) return; pon(g, { transform: `translate(${r1(x)} ${r1(y)}) scale(${s.toFixed(3)})` }); borde.style.strokeWidth = r2(2.4 / s); pon(aro, { cx: r1(x0), cy: r1(y0), r: r1(ra * va(u, 0, .25)) }); pon(cono, { d: tangentes([x, y, R * s], [x0, y0, ra]) }); tinte(cono, va(u, .4, .9)); } };
}
// Carbono en panal, a 1.42 Å; agua líquida, con una molécula cada 3.1 Å. k: cuánto mide un ångström.
function panal(p, R, k) { const a = 1.42 * k, w = Math.sqrt(3) * a; for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) [0, 1].forEach(b => { const x = (i + (j & 1) / 2) * w, y = j * 1.5 * a + b * a - a / 2; if (Math.hypot(x, y) < R + .7 * k) pone(p, 'C', RA.C * k, x, y, orilla(R, RA.C * k, x, y)); }); }
const LAGO = [[0, 0, .3], [3.1, .5, 2.1], [-3.0, -.7, 4.4], [1.3, 2.9, 5.5], [-1.7, 2.7, 1.2], [1.6, -2.8, 3.6], [-1.5, -3.2, .9], [4.4, -2.2, 5.1], [4.2, 3.3, .2], [-4.4, 2.2, 3.2], [-4.5, -3.3, 2.5]];
const lago = (p, k, R) => LAGO.forEach(([x, y, f]) => { const g = crea('g', { transform: `translate(${r1(x * k)} ${r1(y * k)})` }, p), c = Math.cos(f), s = Math.sin(f); AGUA.forEach(([q, a, b]) => { const r = RA[q] * k, dx = (a * c - b * s) * k, dy = (a * s + b * c) * k; pone(g, q, r, dx, dy, orilla(R, r, x * k + dx, y * k + dy)); }); });

/* ---------- La balanza ---------- */
/* La misma de «Balanceo por tanteo»: de brazos iguales, con el centro de masa abajo de su apoyo, así que la tangente de su ángulo es proporcional a
   la diferencia, y se mece amortiguada hasta quedarse quieta. [0, 0] es su apoyo. w: medio plato; a: medio brazo; c: del brazo al plato; h: del
   apoyo a la mesa. */
const TOPE = 15 * Math.PI / 180, OMEGA = TAU / 1.75, Z = .3, OD = OMEGA * Math.sqrt(1 - Z * Z), inclina = d => -Math.sign(d) * Math.min(TOPE, Math.atan(.0105 * Math.abs(d)));   // d: gramos de más a la izquierda
const mece = t => t <= 0 ? 0 : 1 - Math.exp(-Z * OMEGA * t) * (Math.cos(OD * t) + Z / Math.sqrt(1 - Z * Z) * Math.sin(OD * t));
const corte = (p, n, [x, y, w, h], W, H, a, b, c, d) => { const s = crea('svg', { x: r2(a), y: r2(b), width: r2(c), height: r2(d), viewBox: `${x} ${y} ${w} ${h}`, preserveAspectRatio: 'none' }, p); img(s, n, 0, 0, W, H); return s; };
function balanza(p, x, y, { w, a, c, h }) {
  const g = en(p, x, y), sp = h / 1354, sb = a / 665, sw = 2 * w / 632, ix = 13.5 * sb, iy = 103 * sb; img(g, 'tanteo-pie', -471 * sp, -56 * sp, 943 * sp, 1410 * sp);
  const lado = s => { const q = crea('g', {}, g), m = crea('g', { transform: `scale(${-s} 1)` }, q), x0 = s * ix - w; img(m, 'tanteo-gancho', -42 * sb, 25 * sb, 75 * sb, 100 * sb); corte(q, 'tanteo-cadenas', [0, 0, 632, 96], 632, 742, x0, iy - 16 * sw, 2 * w, 96 * sw); corte(q, 'tanteo-cadenas', [0, 95, 632, 647], 632, 742, x0, iy + 79 * sw - .3, 2 * w, c - iy - 77 * sw + .3); return q; };   // la argolla no se aplasta; las cadenas sí
  const atras = [-1, 1].map(lado), b = crea('g', {}, g); img(b, 'tanteo-brazo', -707 * sb, -60 * sb, 1420 * sb, 120 * sb); const sobre = [-1, 1].map(() => crea('g', {}, g)), frente = [-1, 1].map(s => { const q = crea('g', {}, g); img(q, 'tanteo-plato', s * ix - w, c - 3 * sw, 2 * w, 83 * sw); return q; }), fondo = c + .05 * w;
  return { sobre, sitio: s => [x + s * (a + ix), y + fondo], pone(f) { b.setAttribute('transform', `rotate(${(f * 360 / TAU).toFixed(2)})`); [-1, 1].forEach((s, i) => { const dx = s * a * Math.cos(f), dy = s * a * Math.sin(f), T = `translate(${r2(dx)} ${r2(dy)})`; atras[i].setAttribute('transform', T); frente[i].setAttribute('transform', T); lleva(sobre[i], dx + s * ix, dy + fondo); }); } };   // sobre[i]: lo que va en cada plato, con su piso en [0, 0]
}
// Doce bolitas que se tocan: 5, 4 y 3. En radios, desde el piso.
const DOCE = [5, 4, 3].flatMap((n, j) => Array.from({ length: n }, (_, i) => [2 * i - (n - 1), -1 - Math.sqrt(3) * j]));

/* ---------- 2 · Contar pesando ---------- */
const CL = {
  tele: { caja: [0, 0, 988, 412], W: 284, plato: 324, X: [520, 846], y: 72, s: 40, diez: 262, izq: [138, 72], red: [14, 104, 11.9, 57], sep: 12, duda: [138, 284], f: [[[782, 59], [664, 59]], [[374, 59], [258, 59]]], f2: [0, -13] },
  cel: { caja: [0, 0, 560, 850], W: 262, plato: 250, X: [140, 420], y: 62, s: 36, diez: 190, izq: [392, 486], red: [30, 524, 24.3, 62], sep: 14, duda: [392, 640], f: [[[364, 50], [258, 50]], [[140, 346], [140, 500]]], f2: [18, 9] }
};
const clavos = pasos(2, {
  caja: modo => elige(CL, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CL, modo), cel = modo === 'cel', hora = reloj(modo, [2, 5.4]), alPaso = conPasos(svg, [1.6, 5]), cm = o.W / 17, [xa, xb] = o.X, A = crea('g', {}, capa), marca = bascula(A, xa, o.plato, o.W), diez = crea('g', {}, A); muestra(diez, 'mol-diez-clavos', xa, o.plato + 2, CM.diez * cm);
    bascula(capa, xb, o.plato, o.W)('560 g'); muestra(capa, 'mol-clavos', xb, o.plato + 2, CM.cien * cm); const son = di(capa, xa, o.diez, '10 clavos', 30, 'mm-fina');
    // los cien: diez montones de diez, en dos columnas
    const [gx, gy, gw, gh] = o.red, al = gh - 10, an = al * 133 / 560, M = Array.from({ length: 10 }, (_, j) => { const g = crea('g', {}, capa), x = gx + (j % 2) * (10 * gw + o.sep), y = gy + Math.floor(j / 2) * gh; for (let i = 0; i < 10; i++) img(g, '../../fisica/img/corriente-clavo', x + (i + .5) * gw - an / 2, y, an, al); return g; });
    const duda = letra(capa, ...o.duda, '?', 'mm-duda'), medio = di(capa, xa, o.y, [['10 montones', 'mm-mol']], o.s), der = di(capa, xb, o.y, '560 g', o.s), total = di(capa, ...o.izq, '100 clavos', o.s), f1 = flecha(capa, ...o.f[0], '÷ 56 g', 26), f2 = flecha(capa, ...o.f[1], '× 10', 26, o.f2, cel ? 'start' : 'middle'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), w = u - .5; tinte(A, va(u, 0, .4)); suelta(diez, w); marca(w > CAE + .12 ? '56 g' : '0 g'); son(va(u, .9, 1.3)); der(va(v, 0, .4)); f1(v - .3); medio(va(v, 1, 1.5)); f2(v - 1.8); tinte(duda, 1 - va(v, 2.3, 2.6)); M.forEach((g, j) => tinte(g, va(v, 2.7 + .15 * j, 2.9 + .15 * j))); total(va(v, 4.3, 4.8));
    }, corre };
  }
});

/* ---------- 3 · Una docena gigante ---------- */
/* El cartón mide 30 cm y el montón de carbón, 4.7: van a la misma escala. */
const DO = {
  tele: { caja: [0, 0, 988, 412], A: 246, B: 742, piso: 172, w: 330, lente: [838, 88, 84], x: 628, n: [[224, 42], [274, 40]], largo: [[494, 356, 46]], pie: [494, 400], k: 21 },
  cel: { caja: [0, 0, 560, 810], A: 280, B: 280, piso: 150, dos: 292, w: 320, lente: [400, 368, 82], x: 150, n: [[200, 40], [246, 38]], n2: [[508, 40], [556, 38]], largo: [[280, 652, 44], [280, 710, 44]], pie: [280, 768], k: 20.5 }
};
const docena = pasos(2, {
  caja: modo => elige(DO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(DO, modo), hora = reloj(modo, [1.6, 5]), alPaso = conPasos(svg, [2.2, 3.2]), cm = o.w / 30, piso2 = o.dos ? o.dos + 128 : o.piso, n2 = o.n2 || o.n; muestra(capa, 'mol-huevos', o.A, o.piso, o.w); di(capa, o.A, ...o.n[0].slice(0, 1), '1 docena', o.n[0][1]); di(capa, o.A, o.n[1][0], '12 huevos', o.n[1][1], 'mm-fina');
    const B = crea('g', {}, capa), wc = CM.carbon * cm; muestra(B, 'metal-carbon', o.x, piso2, wc); const L = lente(capa, o.lente[2]); panal(L.dentro, o.lente[2], o.k); const uno = di(capa, o.B, n2[0][0], [['1 mol', 'mm-mol']], n2[0][1]), num = di(capa, o.B, n2[1][0], '6.022 × 10^{23} átomos', n2[1][1], 'mm-fina');
    const G = ['602', '200', '000', '000', '000', '000', '000', '000'], R = o.largo.length, cada = G.length / R, T = o.largo.map(([x, y, s], j) => di(capa, x, y, G.slice(j * cada, (j + 1) * cada).map((g, i) => [g + (j * cada + i < G.length - 1 ? ',' : ''), null]), s)), nombre = di(capa, ...o.pie, 'el número de Avogadro', 30, 'mm-fina'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); tinte(B, va(u, 0, .5)); L.pinta(u - .5, [o.x, piso2 - wc * .2, 7], o.lente); uno(va(u, 1.5, 2)); num(va(u, 1.7, 2.2)); T.forEach((t, j) => t.p.forEach((q, i) => q(va(v - .24 * (j * cada + i), 0, .3)))); nombre(va(v, 2.3, 2.8)); }, corre };
  }
});

/* ---------- 4 · Un mol de arroz ---------- */
/* Un grano, 20 mg; a granel, 0.8 g/cm³. Un mol de granos son 1.5 × 10⁷ km³: entre los 1,964,375 km² de México, 7.7 km de alto. El Popocatépetl sube
   3.1 km sobre su valle: en el dibujo, del pie al cráter hay 520 de los 663 puntos de alto. */
const AR = {
  tele: { caja: [0, 0, 988, 412], x: [70, 600], piso: 372, km: 42, xv: 335, g: [808, 74, 72], t: [[808, 188], [808, 226]], c: [808, 320], cm: 21, t2: [[808, 360], [808, 398]], s: 31 },
  cel: { caja: [0, 0, 560, 830], x: [70, 552], piso: 386, km: 43, xv: 294, g: [112, 528, 78], t: [[210, 512], [210, 552]], c: [112, 744], cm: 23, t2: [[210, 714], [210, 756]], s: 29, ancla: 'start' }
};
const arroz = pasos(2, {
  caja: modo => elige(AR, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AR, modo), hora = reloj(modo, [1.6, 8.6]), alPaso = conPasos(svg, [6.4, 1.2]), [x0, x1] = o.x, { piso, km, s } = o, al = 3.1 * km * 663 / 520, w = al / ALTO['mol-volcan'], a = o.ancla || 'middle';
    muestra(capa, 'mol-volcan', o.xv, piso, w); const gr = unico('grano'), pt = crea('pattern', { id: gr, patternUnits: 'userSpaceOnUse', x: x0, y: piso, width: 78, height: 58 }, capa); img(pt, 'mol-arroz', 0, 0, 78, 58); const A = recta(capa, x0, piso, x1 - x0, 0, 'mm-arroz'), A2 = recta(capa, x0, piso, x1 - x0, 0, 'mm-grano'), N = traza(capa, 'M0 0', 'mm-arroz__cara'), alt = letra(capa, x1, 0, '', 'mm-t', 'end'); alt.style.fontSize = '32px'; A2.style.fill = `url(#${gr})`; linea(capa, x0, piso, x1, piso, 'mm-eje'); linea(capa, x0, piso, x0, piso - 8.4 * km, 'mm-eje'); [2, 4, 6, 8].forEach(n => { linea(capa, x0 - 8, piso - n * km, x0, piso - n * km, 'mm-eje'); di(capa, x0 - 14, piso - n * km + 8, n === 8 ? '8 km' : String(n), 23, 'mm-fina', 'end'); });
    const [gx, gy, R] = o.g, id = unico('granos'); circulo(crea('clipPath', { id }, capa), gx, gy, R); circulo(capa, gx, gy, R, 'mm-lente__fondo'); img(crea('g', { 'clip-path': `url(#${id})` }, capa), 'mol-arroz', gx - 1.36 * R, gy - 1.02 * R, 2.74 * R, 2.04 * R); circulo(capa, gx, gy, R, 'mm-lente');
    di(capa, ...o.t[0], [['1 mol', 'mm-mol'], [' de granos']], s, '', a); const cubre = di(capa, ...o.t[1], 'más de 7 km, en todo México', s - 3, 'mm-fina', a), C = crea('g', {}, capa); muestra(C, 'metal-carbon', o.c[0], o.c[1], CM.carbon * o.cm); di(C, ...o.t2[0], [['1 mol', 'mm-mol'], [' de átomos']], s, '', a); di(C, ...o.t2[1], '12 g de carbono', s - 3, 'mm-fina', a); di(capa, o.xv, piso + 30, 'Popocatépetl', 25, 'mm-fina'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1), h = 7.5 * va(u, .2, 5.4), y = piso - h * km; [A, A2].forEach(q => pon(q, { y: r1(y), height: r1(Math.max(0, piso - y)) })); ver(N, h > .02); pon(N, { d: `M${x0} ${r1(y)}H${x1}` }); const n = Math.floor(h + .001); escribe(alt, n ? `${n} km` : ''); pon(alt, { y: r1(y - 12) }); cubre(va(u, 5.4, 6)); tinte(C, va(v, 0, .6)); }, corre };
  }
});

/* ---------- 5 · Mismo número, distinta masa ---------- */
/* Un chícharo, 0.35 g y 8.5 mm; una canica, 5.4 g y 16 mm. En las lentes, seis partículas de cada lado, a la misma escala: un anillo de carbono y
   seis parejas del cristal de sal, a 2.82 Å. */
const BA = {
  tele: { caja: [0, 0, 988, 412], x: 494, y: 30, m: { w: 100, a: 156, c: 176, h: 352 }, cm: 17, L: [[132, 118], [856, 118]], R: 106, k: 15.2, T: [126, 862], y0: [286, 322, 364], s: 27 },
  cel: { caja: [0, 0, 560, 800], x: 280, y: 30, m: { w: 96, a: 140, c: 168, h: 336 }, cm: 16.4, L: [[140, 512], [420, 512]], R: 112, k: 16, T: [140, 420], y0: [668, 706, 756], s: 25 }
};
const enBalanza = pasos(2, {
  caja: modo => elige(BA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(BA, modo), hora = reloj(modo, [3, 8.4]), alPaso = conPasos(svg, [4.6, 2]), { cm, k, s } = o, B = balanza(capa, o.x, o.y, o.m), D = [['mol-chicharo', .85], ['mol-canica', 1.6]].map(([n, d], i) => { const g = crea('g', {}, B.sobre[i]), r = d * cm / 2; DOCE.forEach(([x, y]) => img(g, n, (x - 1) * r, (y - 1) * r, 2 * r, 2 * r)); return g; });
    const M = [['metal-carbon', CM.carbon], ['lab-sal', CM.sal]].map(([n, w], i) => { const g = crea('g', {}, B.sobre[i]); muestra(g, n, 0, 1, w * cm); return g; }), L = [0, 1].map(() => lente(capa, o.R)); for (let i = 0; i < 6; i++) pone(L[0].dentro, 'C', RA.C * k, 1.42 * k * Math.cos(TAU * i / 6), 1.42 * k * Math.sin(TAU * i / 6));
    const d = 2.82 * k; [0, 1, 2].forEach(j => [0, 1, 2, 3].forEach(i => { const q = (i + j) % 2 ? 'Cl' : 'Na'; pone(L[1].dentro, q, (q === 'Cl' ? 1.8 : 1.01) * k, (i - 1.5) * d, (j - 1) * d); }));
    const T = [[['1 docena'], ['de chícharos']], [['1 docena'], ['de canicas']]].map(([a, b], i) => [di(capa, o.T[i], o.y0[0], a[0], s + 5), di(capa, o.T[i], o.y0[1], b[0], s, 'mm-fina')]), Q = [['de carbono', '12 g', 'átomos'], ['de sal', '58.5 g', 'parejas Na^{+} Cl^{-}']].map(([a, b, c], i) => [di(capa, o.T[i], o.y0[0], [['1 mol', 'mm-mol'], [` ${a}`]], s + 1), di(capa, o.T[i], o.y0[1], b, s + 3, 'mm-fina'), di(capa, o.T[i], o.y0[2], '6.022 × 10^{23}', s + 1), di(capa, o.T[i], o.y0[2] + 34, c, s - 2, 'mm-fina')]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), d0 = inclina(12 * .35 - 12 * 5.4), d1 = inclina(12), d2 = inclina(12 - 58.5), ta = 1.7, tb = 3; B.pone(clamp(d0 * (1 - mece(u - .25)) + d1 * mece(u - ta - CAE) + (d2 - d1) * mece(u - tb - CAE), -TOPE - .012, TOPE + .012));
      D.forEach(g => { tinte(g, 1 - va(u, 0, .4)); lleva(g, 0, -40 * va(u, 0, .5)); }); M.forEach((g, i) => suelta(g, u - (i ? tb : ta), 46)); T.forEach(t => dicho(t, 1 - va(u, 0, .4))); Q.forEach((t, i) => { const w = u - (i ? tb : ta); t[0](va(w, .1, .6)); t[1](va(w, .3, .8)); [2, 3].forEach(j => t[j](va(v, 1.2, 1.7))); });
      const f = clamp(d2, -TOPE, TOPE); L.forEach((l, i) => { const m = i ? 1 : -1, [x, y] = B.sitio(m), al = (i ? CM.sal * ALTO['lab-sal'] : CM.carbon * ALTO['metal-carbon']) * cm; l.pinta(v, [x + m * o.m.a * (Math.cos(f) - 1), y + m * o.m.a * Math.sin(f) - al * .4, 6], o.L[i]); });
    }, corre };
  }
});

/* ---------- 6 · La casilla de la tabla ---------- */
const ELEMENTOS = [['C', 6, 'Carbono', 12, 'metal-carbon', CM.carbon], ['S', 16, 'Azufre', 32, 'metal-azufre', CM.azufre], ['Fe', 26, 'Hierro', 56, 'mol-diez-clavos', CM.diez]];
function casilla(p, x, y, w, [q, n, nombre, m]) { const k = w / 196, g = crea('g', {}, p); recta(g, x, y, w, r1(250 * k), 'mm-casilla'); di(g, x + 16 * k, y + 38 * k, String(n), 28 * k, 'mm-fina', 'start'); di(g, x + w / 2, y + 125 * k, q, 84 * k); di(g, x + w / 2, y + 161 * k, nombre, 25 * k, 'mm-fina'); di(g, x + w / 2, y + 226 * k, String(m), 44 * k); return g; }
const TB = {
  tele: { caja: [0, 0, 988, 412], a: [140, 150, 72], ta: [[140, 282], [140, 326]], c: [396, 60, 196], W: 300, x: 832, plato: 216, tm: [832, 366] },
  cel: { caja: [0, 0, 560, 650], a: [136, 420, 70], ta: [[136, 548], [136, 592]], c: [190, 20, 180], W: 262, x: 412, plato: 470, tm: [412, 612] }
};
const tabla = pasos(3, {
  caja: modo => elige(TB, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(TB, modo), hora = reloj(modo, [1.6, 5.4, 9.2]), alPaso = conPasos(svg, [2.2, 2.6, 2.6]), cm = o.W / 17, [cx, cy, cw] = o.c, [ax, ay, ar] = o.a, mx = cx + cw / 2, my = cy + 226 * cw / 196, marca = bascula(capa, o.x, o.plato, o.W), yc = o.plato + 232 * o.W / 1494;
    di(capa, ...o.ta[0], '1 átomo', 32, 'mm-fina'); di(capa, ...o.tm, [['1 mol', 'mm-mol']], 40);
    const E = ELEMENTOS.map(([q, n, nombre, m, dibujo, w]) => { const g = casilla(capa, cx, cy, cw, [q, n, nombre, m]), a = crea('g', {}, capa), h = crea('g', {}, capa); pone(a, q, ar, ax, ay); muestra(h, dibujo, o.x, o.plato + 2, w * cm); const van = [0, 1].map(() => di(capa, 0, 0, String(m), 44, '', 'start')); return { g, a, h, m, van, uma: di(capa, o.ta[1][0] - 67, o.ta[1][1], [[m], [' uma']], 40, '', 'start') }; }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const H = [0, 1, 2].map(i => hora(e, i)); let dice = '0 g';
      E.forEach((q, i) => {   // cada elemento entra en su paso y se va en el que sigue
        const u = H[i] - (i ? .5 : 0), z = i < 2 ? H[i + 1] : -1, hay = i ? va(H[i], .2, .6) : 1, queda = 1 - va(z, 0, .35), w = u - .9; tinte(q.g, hay * queda); tinte(q.a, hay * queda); tinte(q.h, entre(w, 0, .1) * queda); lleva(q.h, 0, baja(w, 50)); tinte(q.uma.t, u < .96 ? 0 : queda); q.uma.p[1](va(u, .96, 1.25));
        q.van.forEach((t, j) => {   // j: a la izquierda, hacia el átomo; a la derecha, hacia la báscula, donde se apaga al entrar
          const k = va(u, .05, .95), cel = modo === 'cel', de = [mx - 26.4 * cw / 196, my], a = j ? [o.x - 26, yc] : [o.ta[1][0] - 67, o.ta[1][1]], z = mezcla(cw / 196, j ? 1 : 40 / 44, k);
          const [x, y] = cel && !j ? curva(de, [190, 520], [260, 700], a, k) : [mezcla(de[0], a[0], k), mezcla(de[1], a[1], k) + (cel ? 0 : j ? -34 : 34) * Math.sin(Math.PI * k)];
          t(u <= .05 ? 0 : j ? 1 - entre(u, cel ? .58 : .46, cel ? .7 : .56) : u < .96 ? 1 : 0); pon(t.t, { transform: `translate(${r1(x)} ${r1(y)}) scale(${z.toFixed(3)})` });
        });
        if (w > CAE + .1 && queda > .5) dice = `${q.m} g`;
      }); marca(dice);
    }, corre };
  }
});

/* ---------- 7 y 8 · La masa molar, sumando ---------- */
/* Los átomos de la fórmula, los mismos, se forman en renglones, uno por elemento; cada renglón se multiplica y al final se suma. F: los
   renglones, [símbolo, cuántos, masa]. x: donde empieza la cuenta; los resultados se alinean por la derecha y la unidad los sigue. */
function renglones(capa, F, { x, y, alto, r, s, total }) {
  const x1 = x + 2.95 * s, x2 = x1 + 2.35 * s, yr = y + (F.length - .42) * alto, L = F.map(([, n, m], i) => { const g = crea('g', {}, capa), b = y + i * alto + .35 * s; di(g, x1, b, `${n} × ${m}`, s, '', 'end'); di(g, x1 + .6 * s, b, '=', s); di(g, x2, b, String(n * m), s, '', 'end'); return g; }), raya = linea(capa, r1(x), r1(yr), r1(x2 + .1 * s), r1(yr), 'mm-raya'), suma = crea('g', {}, capa); di(suma, x2, yr + 1.2 * total, String(F.reduce((a, [, n, m]) => a + n * m, 0)), total, '', 'end'); di(suma, x2, yr + 1.2 * total, ' g/mol', total, '', 'start');
  // A: los átomos, [símbolo, x, y, radio, renglón, lugar]. Todos salen y llegan juntos: así ninguno pasa encima de otro.
  return A => { const M = A.map(([q, a, b, ra, i, j]) => ({ g: pone(capa, q, ra, a, b), de: [a, b], a: [x - 1.75 * r - (F[i][1] - 1 - j) * 2.15 * r, y + i * alto], s: ({ H: .84, O: 1, Ca: 1.1 })[q] * r / ra })); return u => { const c = va(u, .1, 1.4); M.forEach(q => pon(q.g, { transform: `translate(${r1(mezcla(q.de[0], q.a[0], c))} ${r1(mezcla(q.de[1], q.a[1], c))}) scale(${mezcla(1, q.s, c).toFixed(3)})` })); L.forEach((g, i) => tinte(g, va(u, 1.4 + .35 * i, 1.8 + .35 * i))); const z = 1.6 + .35 * F.length; tinte(raya, va(u, z, z + .4)); tinte(suma, va(u, z + .3, z + .8)); }; };
}
const AG = {
  tele: { caja: [0, 0, 988, 412], f: [186, 84, 78], W: 340, x: 186, plato: 316, m: [690, 160, 112], r: { x: 580, y: 84, alto: 100, r: 32, s: 46, total: 54 } },
  cel: { caja: [0, 0, 560, 580], f: [112, 148, 66], W: 300, x: 392, plato: 158, m: [280, 420, 96], r: { x: 174, y: 334, alto: 96, r: 30, s: 46, total: 47 } }
};
const agua = pasos(2, {
  caja: modo => elige(AG, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AG, modo), hora = reloj(modo, [2, 6.4]), alPaso = conPasos(svg, [3.2, .8]), [x, y, k] = o.m, w = CM.hielo * o.W / 17; di(capa, ...o.f.slice(0, 2), 'H_{2}O', o.f[2]); const marca = bascula(capa, o.x, o.plato, o.W); muestra(capa, 'iso-hielo', o.x, o.plato + 2, w); di(capa, o.x, o.plato - w * ALTO['iso-hielo'] - 16, [['1 mol', 'mm-mol']], 42);
    const pinta = renglones(capa, [['H', 2, 1], ['O', 1, 16]], o.r)(AGUA.map(([q, a, b], i) => [q, x + a * k, y - b * k, RA[q] * k, q === 'H' ? 0 : 1, q === 'H' ? i : 0])); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { pinta(hora(e, 0)); marca(hora(e, 1) > .15 ? '18 g' : '? g'); }, corre };
  }
});
const CA = {
  tele: { caja: [0, 0, 988, 412], f: [176, 88, 74], cal: [176, 402, 228], ca: [690, 72, 50], oh: [[548, 262], [790, 262]], ro: 46, r: { x: 586, y: 54, alto: 92, r: 30, s: 45, total: 54 } },
  cel: { caja: [0, 0, 560, 690], f: [134, 150, 64], cal: [436, 262, 206], ca: [280, 356, 40], oh: [[130, 504], [380, 504]], ro: 42, r: { x: 174, y: 352, alto: 92, r: 30, s: 46, total: 47 } }
};
const cal = pasos(2, {
  caja: modo => elige(CA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CA, modo), hora = reloj(modo, [2, 5]), alPaso = conPasos(svg, [1.2, 3.6]), rh = o.ro * .5 / .68, d = o.ro * .96 / .68, [cx, cy, cw] = o.cal; muestra(capa, 'mol-cal', cx, cy, cw); di(capa, cx - .018 * cw, cy - .395 * cw, 'CAL', .14 * cw, 'mm-etiqueta'); di(capa, ...o.f.slice(0, 2), 'Ca(OH)_{2}', o.f[2]);
    const S = crea('g', {}, capa), dos = o.oh.map(([x, y]) => { const a = x - o.ro - 12, W = d + o.ro + rh + 24; recta(S, r1(a), r1(y - o.ro - 12), r1(W), 2 * o.ro + 24, 'mm-grupo', { rx: 18 }); return [x, y]; });
    const pinta = renglones(capa, [['Ca', 1, 40], ['O', 2, 16], ['H', 2, 1]], o.r)([['Ca', ...o.ca, 0, 0], ...dos.flatMap(([x, y], j) => [['H', x + d, y, rh, 2, j], ['O', x, y, o.ro, 1, j]])]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); tinte(S, va(u, 0, .7) * (1 - va(v, 0, .3))); pinta(v); }, corre };
  }
});

/* ---------- 10 · De moles a gramos ---------- */
const HI = {
  tele: { caja: [0, 0, 988, 412], W: 420, x: 772, plato: 292, de: i => 64 + 96 * i, llave: [30, 482, 308], t: [256, 286], cuenta: [[258, 190, 56], [258, 264, 56]], arriba: [772, 128] },
  cel: { caja: [0, 0, 560, 700], W: 400, x: 280, plato: 408, de: i => 96 + 92 * i, piso: 196, llave: [62, 498, 112], t: [280, 92], cuenta: [[280, 596, 46], [280, 660, 46]], arriba: [280, 260] }
};
const hielos = pasos(2, {
  caja: modo => elige(HI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(HI, modo), hora = reloj(modo, [1.6, 8]), alPaso = conPasos(svg, [5.6, 1]), cm = o.W / 17, w = CM.hielo * cm, h = w * ALTO['iso-hielo'], mesa = o.piso || pie(o.plato, o.W), marca = bascula(capa, o.x, o.plato, o.W), CADA = .95, VA = 1, piso = o.plato + 2;
    const LUGAR = [[1, 0], [0, 0], [-1, 0], [.5, 1], [-.5, 1]], C = LUGAR.map(([i, j], n) => { const g = crea('g', {}, capa); muestra(g, 'iso-hielo', 0, 0, w); return { g, de: [o.de(4 - n), mesa], a: [o.x + i * (w + 1.5), piso - j * (h - 2)], t: .2 + n * CADA }; });
    const [x0, x1, yl] = o.llave, K = traza(capa, `M${x0} ${yl + 12}v-12H${x1}v12`, 'mm-llave'), T = di(capa, ...o.t, [['5 mol', 'mm-mol']], 42), ya = di(capa, ...o.arriba, [['5 mol', 'mm-mol']], 42), cuenta = [[['5 mol', 'mm-mol'], [' × 18 g/mol']], '= 90 g'].map((q, i) => di(capa, ...o.cuenta[i].slice(0, 2), q, o.cuenta[i][2])); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); let n = 0; C.forEach(q => { const k = (u - q.t) / VA; if (o.piso) lleva(q.g, ...curva(q.de, [q.de[0], q.de[1] + 160], [q.a[0], q.a[1] - 220], q.a, va(k, 0, 1))); else pasa(q.g, q.de, q.a, k, 150); if (k > 1) n++; }); marca(`${18 * n} g`); tinte(K, 1 - va(u, 0, .3)); T(1 - va(u, 0, .3)); ya(va(u, 5.1, 5.6)); cuenta.forEach((q, i) => q(va(v, .5 * i, .5 * i + .5))); }, corre };
  }
});

/* ---------- 11 · De gramos a moles ---------- */
const GM = {
  tele: { caja: [0, 0, 988, 412], W: 360, x: 788, plato: 306, de: [96, 285, 474], alza: 110, c: [24, 20, 128], q: [310, 100, 46, 190], r: [426, 116] },
  cel: { caja: [0, 0, 560, 760], W: 290, x: 150, plato: 168, de: [93, 280, 467], piso: 470, orden: [[0, 1], [1, 0], [-1, 0]], rodea: [[540, -180], [[520, 530], [520, 530], [480, 530]]], c: [16, 540, 122], q: [262, 622, 46, 190], r: [374, 638] }
};
const gramos = pasos(2, {
  caja: modo => elige(GM, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(GM, modo), hora = reloj(modo, [1.6, 7]), alPaso = conPasos(svg, [4.6, 1]), cm = o.W / 17, w = CM.diez * cm, h = w * ALTO['mol-diez-clavos'], mesa = o.piso || pie(o.plato, o.W), marca = bascula(capa, o.x, o.plato, o.W), piso = o.plato + 2;
    const M = (o.orden || [[0, 1], [-1, 0], [1, 0]]).map(([i, j], n) => { const g = crea('g', {}, capa); muestra(g, 'mol-diez-clavos', 0, 0, w); return { g, de: [o.x + i * w * .44, piso - j * h * .74], a: [o.de[n], mesa], t: .2 + 1.4 * n, di: di(capa, o.de[n], mesa - h - 18, [['1 mol', 'mm-mol']], 36) }; }); capa.append(M[0].g);   // el de arriba va enfrente
    casilla(capa, ...o.c, ELEMENTOS[2]); const F = fraccion(capa, o.q[0], o.q[1], '168 g', '56 g/mol', o.q[2], o.q[3]), fin = di(capa, ...o.r, [['= '], ['3 mol', 'mm-mol']], o.q[2], '', 'start'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); let n = 3; M.forEach((q, i) => { const k = (u - q.t) / 1.25; if (o.rodea) lleva(q.g, ...curva(q.de, [o.rodea[0][0], q.de[1] + o.rodea[0][1]], o.rodea[1][i], q.a, va(k, 0, 1))); else pasa(q.g, q.de, q.a, k, o.alza); if (k > .12) n--; q.di(va(u - q.t, 1.2, 1.6)); }); marca(`${56 * n} g`); F(va(v, 0, .5)); fin(va(v, .5, 1)); }, corre };
  }
});

/* ---------- 13 · Un vaso de agua ---------- */
/* 162 g de agua: el vaso mide 9.4 cm, y los nueve hielos van a su misma escala. En la lente, agua líquida: una molécula cada 3.1 Å. */
const VA = {
  tele: { caja: [0, 0, 988, 412], W: 306, x: 834, plato: 320, y: 66, s: 40, izq: 178, med: 544, L: [170, 268, 104], k: 26, pie: [170, 406], f: [[[770, 53], [616, 53]], [[474, 53], [326, 53]]] },
  cel: { caja: [0, 0, 560, 980], W: 262, x: 412, plato: 268, y: 62, s: 38, izq: 280, med: 122, L: [280, 656, 124], k: 29, pie: [280, 966], yn: 848, f: [[[350, 49], [190, 49]], [[122, 362], [122, 500]]], f2: [18, 9] }
};
const vaso = pasos(3, {
  caja: modo => elige(VA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(VA, modo), cel = modo === 'cel', hora = reloj(modo, [1.8, 4.6, 8]), alPaso = conPasos(svg, [2.4, 2.6, 2.2]), cm = o.W / 17, yn = o.yn || o.y, mesa = pie(o.plato, o.W), [lx, ly, R] = o.L; bascula(capa, o.x, o.plato, o.W)('162 g'); muestra(capa, 'estados-vaso', o.x, o.plato + 2, CM.vaso * cm);
    const w = CM.hielo * cm, H = Array.from({ length: 9 }, (_, i) => { const g = crea('g', {}, capa); muestra(g, 'iso-hielo', o.med + (i % 3 - 1) * (w + 1.5), mesa - Math.floor(i / 3) * (w * ALTO['iso-hielo'] - 1), w); return g; }), L = crea('g', {}, capa), id = unico('agua'); circulo(crea('clipPath', { id }, L), 0, 0, R); circulo(L, 0, 0, R, 'mm-lente__fondo'); lago(crea('g', { 'clip-path': `url(#${id})` }, L), o.k, R); circulo(L, 0, 0, R, 'mm-lente');
    const nueve = di(capa, o.med, o.y, [['9 mol', 'mm-mol']], o.s + 2), der = di(capa, o.x, o.y, '162 g', o.s), f1 = flecha(capa, ...o.f[0], '÷ 18 g/mol', 25), f2 = flecha(capa, ...o.f[1], '× 6.022 × 10^{23}', 24, o.f2, cel ? 'start' : 'middle'), N = acomoda(capa, o.izq, yn, '54.198 × 10^{23}', '5.4198 × 10^{24}', o.s + 2, 2, 1), pieT = di(capa, ...o.pie, 'moléculas', 30, 'mm-fina'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1), q = hora(e, 2), k = va(v, .5, 1.2); der(va(u, 0, .4)); f1(u - .2); nueve(va(u, .9, 1.4)); H.forEach((g, i) => tinte(g, va(u, 1 + .12 * i, 1.3 + .12 * i))); f2(v - .1); tinte(L, k); pon(L, { transform: `translate(${lx} ${ly}) scale(${mezcla(.7, 1, k).toFixed(3)})` }); N(q, va(v, 1.6, 2.1)); pieT(va(v, 1.8, 2.3)); }, corre };
  }
});

/* ---------- 14 · De moles a partículas ---------- */
/* 0.09 mol de cobre son 5.7 g: un rollito de 3.7 cm. En la lente, una capa de átomos: radio 1.28 Å, uno junto a otro. */
const CO = {
  tele: { caja: [0, 0, 988, 412], s: 46, n: [212, 68], L: [212, 270, 106], k: 23, pie: [212, 408], mol: [776, 68], w: 300, piso: 386, f: [[670, 53], [396, 53]], f2: [0, -14] },
  cel: { caja: [0, 0, 560, 900], s: 44, n: [280, 764], L: [280, 556, 130], k: 27, pie: [280, 882], mol: [280, 48], w: 250, piso: 300, f: [[92, 300], [92, 430]], f2: [18, 9] }
};
const cobre = pasos(2, {
  caja: modo => elige(CO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CO, modo), cel = modo === 'cel', hora = reloj(modo, [1.8, 5.2]), alPaso = conPasos(svg, [2.4, 2.2]), [lx, ly, R] = o.L, a = 2.56 * o.k; muestra(capa, 'clasifica-alambre', o.mol[0] + (cel ? 0 : 8), o.piso, o.w); di(capa, ...o.mol, [['0.09 mol', 'mm-mol']], o.s);
    const L = crea('g', {}, capa), id = unico('cobre'); circulo(crea('clipPath', { id }, L), 0, 0, R); circulo(L, 0, 0, R, 'mm-lente__fondo'); const D = crea('g', { 'clip-path': `url(#${id})` }, L); for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const x = (i + (j & 1) / 2) * a, y = j * a * Math.sqrt(3) / 2; if (Math.hypot(x, y) < R + a / 2) pone(D, 'Cu', a / 2 - .6, x, y, orilla(R, a / 2, x, y)); } circulo(L, 0, 0, R, 'mm-lente');
    const f = flecha(capa, ...o.f, '× 6.022 × 10^{23}', 28, o.f2, cel ? 'start' : 'middle'), N = acomoda(capa, ...o.n, '0.54198 × 10^{23}', '5.4198 × 10^{22}', o.s, 1, 3), t = di(capa, ...o.pie, 'átomos', 30, 'mm-fina'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1), k = va(u, .5, 1.2); f(u - .1); tinte(L, k); pon(L, { transform: `translate(${lx} ${ly}) scale(${mezcla(.7, 1, k).toFixed(3)})` }); N(v, va(u, 1.5, 2)); t(va(u, 1.7, 2.2)); }, corre };
  }
});

/* ---------- 15 · El mol va en medio ---------- */
const MP = {
  tele: { caja: [0, 0, 988, 412], L: [124, 196, 96], k: 23, c: [494, 196, 84], W: 216, x: 872, plato: 176, t: [[124, 348], [494, 348], [872, 348]], f: [[[238, 236], [394, 236]], [[750, 236], [594, 236]], [[394, 156], [238, 156]], [[594, 156], [750, 156]]], d: [[0, 34], [0, 34], [0, -14], [0, -14]], lema: [[494, 400], [494, 44]], s: 26 },
  cel: { caja: [0, 0, 560, 1040], L: [280, 116, 100], k: 24, c: [280, 478, 84], W: 230, x: 280, plato: 830, t: [[400, 126], [400, 490], [408, 876]], an: 'start', f: [[[236, 236], [236, 376]], [[236, 800], [236, 580]], [[324, 376], [324, 236]], [[324, 580], [324, 800]]], d: [[-16, 8], [-16, 8], [16, 8], [16, 8]], lado: ['end', 'end', 'start', 'start'], lema: [[280, 974], [280, 1020]], s: 24 }
};
const mapa = pasos(2, {
  caja: modo => elige(MP, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MP, modo), hora = reloj(modo, [1.4, 4]), alPaso = conPasos(svg, [1.4, 1.4]), [lx, ly, R] = o.L, id = unico('mapa'), an = o.an || 'middle'; circulo(crea('clipPath', { id }, capa), 0, 0, R); const G = en(capa, lx, ly); circulo(G, 0, 0, R, 'mm-lente__fondo'); lago(crea('g', { 'clip-path': `url(#${id})` }, G), o.k, R); circulo(G, 0, 0, R, 'mm-lente');
    const [cx, cy, rc] = o.c; circulo(capa, cx, cy, rc, 'mm-centro'); muestra(capa, 'iso-hielo', cx, cy + 46, 88); bascula(capa, o.x, o.plato, o.W)('18 g'); muestra(capa, 'iso-hielo', o.x, o.plato + 2, CM.hielo * o.W / 17); ['partículas', 'moles', 'gramos'].forEach((s, i) => di(capa, ...o.t[i], i === 1 ? [[s, 'mm-mol']] : s, 34, '', an));
    const T = ['÷ 6.022 × 10^{23}', '÷ masa molar', '× 6.022 × 10^{23}', '× masa molar'], F = o.f.map(([a, b], i) => flecha(capa, a, b, T[i], o.s, o.d[i], o.lado ? o.lado[i] : 'middle', 'mm-fuerte')), lema = [['Hacia el mol, divide', 0], ['Desde el mol, multiplica', 1]].map(([s, i]) => di(capa, ...o.lema[i], s, 32)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); F.forEach((f, i) => f((i < 2 ? u : v) - .05)); lema[0](va(u, .6, 1.1)); lema[1](va(v, .6, 1.1)); }, corre };
  }
});

/* ---------- 16 · Misma masa, distinto número ---------- */
/* 27 g de aluminio son 10.0 cm³ y 108 g de plata, 10.3: las cinco barras se ven del mismo tamaño, 5.2 cm de largo. */
const MS = {
  tele: { caja: [0, 0, 988, 412], x: 494, y: 28, m: { w: 122, a: 196, c: 150, h: 332 }, w: 116, t: [[166, 262], [822, 262]], q: [[104, 318], [760, 318]], r: 98, s: 36, W: 172, fin: [166, 406] },
  cel: { caja: [0, 0, 560, 690], x: 280, y: 28, m: { w: 104, a: 148, c: 150, h: 330 }, w: 98, t: [[132, 404], [428, 404]], q: [[132, 470], [428, 470]], r: null, s: 38, W: 184, n: [[132, 578], [428, 578]], fin: [132, 636] }
};
const misma = pasos(2, {
  caja: modo => elige(MS, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MS, modo), hora = reloj(modo, [2, 5]), alPaso = conPasos(svg, [1.6, 1.2]), B = balanza(capa, o.x, o.y, o.m), h = o.w * ALTO['mol-aluminio'], barra = (p, n, x, j, t) => { const y = -.2 * h - j * (h + .6); muestra(p, n, x, y, o.w); const a = letra(p, x, r1(y - .22 * h), t, 'mm-grabado'); a.style.fontSize = `${r1(.8 * h)}px`; }; B.pone(0);   // el borde del plato tapa su orilla de abajo
    [[-.5, 0], [.5, 0], [-.5, 1], [.5, 1]].forEach(([i, j]) => barra(B.sobre[0], 'mol-aluminio', i * (o.w + 1), j, 'Al')); barra(B.sobre[1], 'propiedad-barra', 0, 0, 'Ag'); ['108 g de aluminio', '108 g de plata'].forEach((s, i) => di(capa, ...o.t[i], s, modo === 'cel' ? 27 : 30));
    const C = [['27 g/mol', '4 mol'], ['108 g/mol', '1 mol']].map(([m, n], i) => [fraccion(capa, ...o.q[i], '108 g', m, o.s, o.W), o.r ? di(capa, o.q[i][0] + o.r, o.q[i][1] + .34 * o.s, [['= '], [n, 'mm-mol']], o.s + 4, '', 'start') : di(capa, o.q[i][0], o.n[i][1], [['= '], [n, 'mm-mol']], o.s + 4)]), fin = di(capa, ...o.fin, '4 veces más átomos', modo === 'cel' ? 27 : 32); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); C.forEach(([f, n], i) => { f(va(u, .5 * i, .5 * i + .5)); n(va(u, .5 * i + .5, .5 * i + 1)); }); fin(va(v, 0, .6)); }, corre };
  }
});

/* ---------- 17 · Pésalo tú ---------- */
/* Piden moles y la báscula marca gramos. Se sirve con el dedo, o de gramo en gramo con + y −. */
const PIDEN = [['Carbono', '2', 'de carbono', 12, 'metal-carbon', CM.carbon, 'C'], ['Azufre', '0.5', 'de azufre', 32, 'metal-azufre', CM.azufre, 'S'], ['Sal', '2', 'de sal', 58.5, 'lab-sal', CM.sal, 'NaCl'], ['Azúcar', '0.5', 'de azúcar', 342, 'disuelve-monton', CM.azucar, 'C_{12}H_{22}O_{11}']], MAX = 200;
const PE = {
  tele: { caja: [0, 0, 988, 412], W: 420, x: 718, plato: 292, via: [548, 888, 58], mas: [940, 58], menos: [496, 58], a: 30, T: [[30, 60], [30, 138], [30, 186]], R: [[30, 256], [30, 308]], pista: [84, 262], da: [156, 272], past: [[70, 384, 124], [201, 384, 108], [307, 384, 74], [417, 384, 116]] },
  cel: { caja: [0, 0, 560, 840], W: 420, x: 280, plato: 590, via: [110, 450, 334], mas: [512, 334], menos: [48, 334], a: 30, T: [[40, 96], [40, 176], [40, 226]], R: [[40, 758], [40, 806]], pista: [94, 778], da: [166, 788], past: [[78, 34, 124], [216, 34, 108], [328, 34, 74], [442, 34, 116]] }
};
const pesa = {
  inicio: { t: 0, q: 0, g: 0, h: -9, pista: false },
  caja: modo => elige(PE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PE, modo), cm = o.W / 17, [x0, x1, yv] = o.via, marca = bascula(capa, o.x, o.plato, o.W), X = g => mezcla(x0, x1, g / MAX), sirve = (e, g) => { g = clamp(Math.round(g), 0, MAX); return g === e.g ? null : { g, h: e.t - (sinMovimiento.matches ? 9 : 0) }; };
    const M = PIDEN.map(q => img(capa, q[4], 0, 0, 1, 1)), P = PIDEN.map(([n], i) => pastilla(capa, svg, ...o.past[i], 40, n, `Pesar ${n.toLowerCase()}`, () => ({ q: i, g: 0, h: -9, pista: false })));
    di(capa, ...o.T[0], 'Sirve', 30, 'mm-fina', 'start'); const pide = PIDEN.map(q => { const g = crea('g', {}, capa); di(g, ...o.T[1], [[`${q[1]} mol`, 'mm-mol']], 72, '', 'start'); di(g, ...o.T[2], q[2], 36, '', 'start'); return g; }), ayuda = crea('g', {}, capa), da = PIDEN.map(q => di(ayuda, ...o.da, [[q[6]], [`: ${q[3]} g/mol`]], 29, '', 'start')), bien = PIDEN.map(q => { const g = crea('g', {}, capa); di(g, ...o.R[0], [[`${q[1]} mol`, 'mm-mol'], [` × ${q[3]} g/mol`]], 34, '', 'start'); di(g, ...o.R[1], `= ${q[1] * q[3]} g ✓`, 40, '', 'start'); return g; }); const pista = pastilla(ayuda, svg, ...o.pista, 104, 42, 'Pista', 'Pista', e => ({ pista: !e.pista }));
    linea(capa, x0, yv, x1, yv, 'mm-via'); const lleno = linea(capa, x0, yv, x0, yv, 'mm-via mm-via--llena'); [[o.mas, 1, 'Un gramo más'], [o.menos, -1, 'Un gramo menos']].forEach(([[x, y], d, dice]) => { const g = crea('g', { transform: `translate(${x} ${y})`, class: 'mm-mas' }, capa); recta(g, -34, -34, 68, 68, 'q-toca'); traza(g, d > 0 ? 'M-12 0H12M0 -12V12' : 'M-12 0H12', 'mm-mas__t'); boton(g, svg, dice, e => sirve(e, e.g + d) || {}); });
    return { pinta(e) {
      const q = PIDEN[e.q], u = e.t - e.h, listo = Math.abs(e.g - q[1] * q[3]) < .01; P.forEach((p, i) => p(i === e.q)); pide.forEach((g, i) => ver(g, i === e.q)); marca(`${e.g} g`); pon(lleno, { x2: r1(X(e.g)) });
      M.forEach((m, i) => { const w = i === e.q && e.g ? PIDEN[i][5] * Math.cbrt(e.g / PIDEN[i][3]) * cm : 0; ver(m, w > 0); if (w) pon(m, { x: r1(o.x - w / 2), y: r1(o.plato + 2 - w * ALTO[PIDEN[i][4]]), width: r1(w), height: r1(w * ALTO[PIDEN[i][4]]) }); });
      bien.forEach((g, i) => tinte(g, i === e.q && listo ? va(u, .35, .8) : 0)); da.forEach((f, i) => f(i === e.q && e.pista ? 1 : 0)); pista(e.pista); ver(ayuda, !listo);
    }, corre: (e, seg) => e.h < 0 || e.t - e.h > 2 ? null : { t: e.t + seg }, asas: [{ nombre: 'Cuánto se sirve', en: e => [X(e.g), yv], mueve: (e, x) => sirve(e, (x - x0) / (x1 - x0) * MAX), pasa: (e, d) => sirve(e, e.g + d), dicho: e => `${e.g} gramos` }] };
  }
};

const PIEZAS = { clavos, docena, arroz, balanza: enBalanza, tabla, agua, cal, hielos, gramos, vaso, cobre, mapa, misma, pesa };
arranca(PIEZAS); alImprimir(PIEZAS);
