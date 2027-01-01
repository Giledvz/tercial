/* piezas-combustion.js — los dibujos de «Reacciones de combustión» (Química, tema 3). El motor es assets/js/piezas.js y los pasos,
   pasos-piezas.js.

   Una sola idea manda: ¿alcanza el oxígeno? El oxígeno va siempre en terracota. A cada carbono le tocan dos (dióxido), uno (monóxido) o
   ninguno (hollín), y de ahí sale todo: el color de la flama, cuánto calienta, por qué es peligroso y cómo se balancea.
     triangulo  hay gas y hay oxígeno, y no pasa nada: falta el calor. Después, la flama se lo da sola;
     lados      tres flamas; a cada una se le quita un lado y se apaga;
     olla       la olla se moja por fuera: el agua sale de la flama;
     reparto    el carbono toma 2 oxígenos y cada 2 hidrógenos, 1: un metano usa 2 O₂;
     alcanza    el mismo metano con 4, 3 y 2 oxígenos;
     mecheros   la entrada de aire, abierta y cerrada, y lo que deja cada flama; al final se gira con el dedo;
     calienta   el mismo gas quemado de tres maneras: 100, 73 y 62 °C;
     sangre     el monóxido ocupa los lugares del oxígeno;
     sobra      al monóxido le falta un oxígeno y el O₂ trae dos.
   Nada va a ojo: las distancias entre átomos son las de verdad (C–H 1.09, O–H 0.96 a 104.5°, O–O 1.21, C–O 1.16 y 1.13 Å) y sus radios,
   45 % de los de van der Waals; el aire lleva 1 oxígeno por cada 4 nitrógenos y choca de verdad; las temperaturas salen del calor de cada
   reacción. Ninguna flama de gas sale amarilla antes de «mecheros», que es donde se explica. */
import { arranca, clamp, crea, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, lleva, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, bolitas, entre, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { conPasos, corre, letra, pasos, reloj, renglon, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';

const TRIPIE = '../../fisica/img/calor-tripie';
const TAM = { 'arde-hornilla': [900, 189], 'arde-tanque': [260, 799], 'arde-flama-azul': [210, 698], 'arde-flama-amarilla': [240, 744], 'arde-olla': [900, 467], 'arde-capsula': [760, 156], 'arde-hollin': [444, 115], 'arde-cuarto': [1100, 722], 'arde-collar-abierto': [1, 1], 'arde-collar-cerrado': [1, 1], 'bunsen-abierto': [388, 640], 'bunsen-cerrado': [388, 640], 'conc-vaso': [420, 501], [TRIPIE]: [450, 760] };
const img = (p, n, x, y, w, h = w * TAM[n][1] / TAM[n][0]) => crea('image', { href: n.includes('/') ? `${n}.webp` : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none' }, p);
// Un pedazo de una imagen: [x, y, ancho, alto] en sus puntos; W y H, lo que mide completa.
const corte = (p, n, [x, y, w, h], W, H, a, b, c, d) => { const s = crea('svg', { x: r2(a), y: r2(b), width: r2(c), height: r2(d), viewBox: `${r2(x)} ${r2(y)} ${r2(w)} ${r2(h)}`, preserveAspectRatio: 'none' }, p); img(s, n, 0, 0, W, H); return s; };
const elige = (D, modo) => D[modo] || D.tele, en = (p, x, y) => crea('g', { transform: `translate(${r1(x)} ${r1(y)})` }, p);
const uno = (p, x, y, s, c, ancla) => renglon(p, x, y, [[s]], c, ancla)[0], dicho = (L, k) => L.forEach(q => q(k));
// Un renglón que dice una cosa y luego, otra: k va de 0 a cuántas haya menos una.
const relevo = (p, x, y, V, c, ancla) => { const R = V.map(L => renglon(p, x, y, L, c, ancla)); return (k, o = 1) => R.forEach((r, i) => dicho(r, o * clamp(1 - 2 * Math.abs(k - i), 0, 1))); };

/* ---------- Los átomos ---------- */
const RA = { C: .77, H: .5, O: .68, N: .7 }, ABRE = 52.25 / 180 * Math.PI;   // en ångströms; el agua, a 104.5°
const FORMA = {   // cada átomo: [cuál, a qué distancia del centro, en qué dirección]; los de atrás van primero
  CH4: [...[0, 1, 2, 3].map(i => ['H', 1.09, TAU * (i + .5) / 4]), ['C', 0, 0]], O2: [['O', .605, Math.PI], ['O', .605, 0]], N2: [['N', .55, Math.PI], ['N', .55, 0]],
  CO2: [['O', 1.16, Math.PI], ['O', 1.16, 0], ['C', 0, 0]], CO: [['O', .565, 0], ['C', .565, Math.PI]], H2O: [['H', .96, TAU / 4 - ABRE], ['H', .96, TAU / 4 + ABRE], ['O', 0, 0]], C: [['C', 0, 0]]
};
function atomo(p, q, k) {   // con su letra
  const g = crea('g', {}, p), r = RA[q] * k; circulo(g, 0, 0, r1(r), `arde-a arde-a--${q}`);
  letra(g, 0, r1(r * .37), q, `arde-l arde-l--${q}`).style.fontSize = `${r1(r * (q === 'H' ? 1.16 : 1.02))}px`; return g;
}
const mol = (p, m, k, c = '') => { const g = crea('g', { class: c || null }, p); FORMA[m].forEach(([q, d, f]) => circulo(g, r1(d * k * Math.cos(f)), r1(d * k * Math.sin(f)), r1(RA[q] * k), `arde-a arde-a--${q}`)); return g; };   // chica, sin letras
const conLetras = (p, m, k) => { const g = crea('g', {}, p); FORMA[m].forEach(([q, d, f]) => lleva(atomo(g, q, k), d * k * Math.cos(f), d * k * Math.sin(f))); return g; };
// La lleva y la ladea; sus letras siguen derechas.
const ladea = (g, x, y, f) => { lleva(g, x, y, f); [...g.children].forEach(n => pon(n.lastChild, { transform: `rotate(${r1(-f)})` })); };
const agua = (x, y, k) => FORMA.H2O.map(([, d, f]) => [x + d * k * Math.cos(f), y + d * k * Math.sin(f)]);   // dónde quedan sus dos hidrógenos y su oxígeno
// Por dónde va un átomo: [hora, x, y, comba] de cada parada. Entre una y otra, arranca y frena suave; la comba es cuánto se aparta de la recta.
function ruta(K, t) {
  if (t <= K[0][0]) return [K[0][1], K[0][2]];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], u = va(t, a[0], b[0]), dx = b[1] - a[1], dy = b[2] - a[2], m = (b[3] || 0) * Math.sin(Math.PI * u) / (Math.hypot(dx, dy) || 1); return [a[1] + dx * u - dy * m, a[2] + dy * u + dx * m]; }
  const z = K[K.length - 1]; return [z[1], z[2]];
}
// Un grupo de átomos con su ruta: [cuál, paradas]. Los hidrógenos, atrás.
function baile(p, k, L) { const A = [...L].sort((a, b) => (b[0] === 'H') - (a[0] === 'H')).map(([q, K]) => ({ g: atomo(p, q, k), K })); return t => A.forEach(a => lleva(a.g, ...ruta(a.K, t))); }

/* ---------- Las flamas ---------- */
const LL = [[4, 27, 77, 223], [89, 47, 116, 203], [213, 62, 84, 188], [305, 45, 89, 205], [402, 18, 97, 232], [507, 68, 78, 182], [593, 0, 89, 250], [690, 26, 128, 224]];   // las ocho de la estufa, en su pliego de 822 × 250
function azul(p, i, alto) {   // su base, en [0, 0]; tiembla poco
  const L = LL[i % 8], k = alto / L[3], g = crea('g', {}, p); corte(g, 'arde-llamas', L, 822, 250, -L[2] * k / 2, -L[3] * k, L[2] * k, L[3] * k);
  return (x, y, s, t, f, giro = 0) => { ver(g, s > .03); if (s > .03) pon(g, { transform: `translate(${r1(x)} ${r1(y)}) rotate(${r1(giro)}) skewX(${r1(1.6 * Math.sin(5.1 * t + f) + 1.2 * Math.sin(8.3 * t + 2 * f))}) scale(${r2(Math.sqrt(s) * (1 + .03 * Math.sin(9 * t + 3 * f)))} ${r2(s * (1 + .06 * Math.sin(7.3 * t + f) + .04 * Math.sin(12.7 * t + 2 * f)))})` }); };
}
TAM['arde-llamas'] = [822, 250];
// Las del mechero: la base, en [0, 0], del ancho de la boca del tubo. La azul casi no se mueve; la amarilla se dobla.
function mecha(p, amarilla, boca, alto) {
  const w = boca / (amarilla ? .636 : .673), g = crea('g', {}, p); img(g, amarilla ? 'arde-flama-amarilla' : 'arde-flama-azul', -w * (amarilla ? .52 : .5), -alto, w, alto); const m = amarilla ? 1 : .16;
  return (x, y, s, t, o = 1) => { const si = s > .03 && o > .01; ver(g, si); if (!si) return; tinte(g, o); pon(g, { transform: `translate(${r1(x)} ${r1(y)}) skewX(${r2(m * (3.6 * Math.sin(4.7 * t) + 2.4 * Math.sin(7.9 * t + 1)))}) scale(${r2(Math.sqrt(s) * (1 + m * .05 * Math.sin(8.7 * t)))} ${r2(s * (1 + m * (.06 * Math.sin(6.1 * t) + .05 * Math.sin(11.3 * t + 2))))})` }); };
}
// El humo negro: bocanadas que crecen, suben y se deshacen, con partículas de carbono adentro. Si hay algo encima de la flama, le dan la vuelta
// por los lados. r: el radio de una bocanada al salir.
function humo(p, n, semilla, r) {
  const z = azar(semilla), id = unico('humo'), gr = crea('radialGradient', { id }, p); [[0, .6], [.5, .32], [1, 0]].forEach(([a, b]) => crea('stop', { offset: a, class: 'arde-tinta', 'stop-opacity': b }, gr));
  const N = Array.from({ length: n }, (_, i) => ({ f: (i + .5 * z()) / n, x: (i % 2 ? 1 : -1) * (.3 + .7 * z()), r: r * (.8 + .4 * z()), w: TAU * z(), g: circulo(p, 0, 0, 1, 'arde-bocanada', { fill: `url(#${id})` }), P: [0, 1].map(() => [z() * 1.1 - .55, z() * 1.1 - .55, .9 + .9 * z()]) })), c = traza(p, '', 'arde-humo');
  return (t, [x, y], s, alto, tapa, m = 1) => {   // tapa: [medio ancho, su altura]; m: cuánto le estorba ya
    ver(c, s > .02); const G = [];
    N.forEach(q => {
      const u = (t * .27 + q.f) % 1, o = s * entre(u, 0, .1) * (1 - entre(u, .45, 1)); tinte(q.g, o); if (o < .01) return; const mece = 6 * Math.sin(2.4 * t + q.w) * u; let a = x + q.x * (2 + 15 * u) + mece, b = y - alto * u, R = q.r * (.55 + 1.5 * u);
      if (tapa && m > 0) { const lado = q.x < 0 ? -1 : 1, v = entre(u, 0, .32), w = entre(u, .32, 1), ab = Math.abs(q.x); a = mezcla(a, x + lado * (tapa[0] + 7) * v + lado * (3 + 9 * ab * w) * v + mece * w, m); b = mezcla(b, mezcla(mezcla(y, tapa[1] + 5, Math.min(1, 2.2 * v)), y - alto, w), m); R *= mezcla(1, .8, m); }
      pon(q.g, { transform: `translate(${r1(a)} ${r1(b)}) scale(${r2(R)})` }); q.P.forEach(([i, j, k]) => G.push([a + i * R, b + j * R, k * o * (r / 9)]));
    }); pon(c, { d: bolitas(G) });
  };
}
// Un cerillo encendido. [0, 0] es el centro de la cabeza; K, cuánto mide un punto de su dibujo. La flama apunta hacia arriba aunque se incline.
function cerillo(p, K) {
  const g = crea('g', {}, p), f = crea('g', {}, p), i = (q, n, x, y, w, h) => crea('image', { href: `./img/${n}.webp`, x: r2(x * K), y: r2(y * K), width: r2(w * K), height: r2(h * K), preserveAspectRatio: 'none' }, q); i(g, 'cambia-cerillo-quemado', -90, -110, 180, 860); i(f, 'cambia-flama-cerillo', -121, -467, 235, 509);
  return (x, y, giro, o, t) => { [g, f].forEach(n => tinte(n, o)); if (o <= 0) return; lleva(g, x, y, giro); pon(f, { transform: `translate(${r1(x)} ${r1(y - 20 * K)}) skewX(${r1(1.6 * Math.sin(4.3 * t) + 1.1 * Math.sin(7.9 * t))}) scale(1 ${r2(1 + .05 * Math.sin(6.1 * t) + .03 * Math.sin(11.3 * t))})` }); };
}

/* ---------- El quemador, con su gas y su oxígeno ---------- */
/* w: el ancho de la cabeza; alto: el de sus flamas; k: cuánto mide un ångström de sus moléculas, que van atrás de las flamas. anclas: dónde
   flota cada oxígeno y por dónde entra a la flama, desde lo alto de la cabeza. Sin flama, el gas sube y se dispersa y el oxígeno flota; con
   flama, el gas se acaba adentro, abajo, y los oxígenos van llegando por fuera. */
function quemador(p, x, piso, w, alto, { k = 9, anclas = [], gases = 6, n = 6, parrilla = false, sube = 110, abre = 14 } = {}) {
  const K = w / 351, H = (parrilla ? 189 : 60.6) * K, tope = piso - H + (parrilla ? 98.6 : 3) * K, M = crea('g', {}, p), g = crea('g', {}, p);
  const G = Array.from({ length: gases }, (_, i) => ({ g: mol(M, 'CH4', k), f: i / gases, x: [-.5, .5, 0][i % 3] })), O = anclas.map(([a, b, c, d]) => ({ g: mol(M, 'O2', k), a, b, c, d }));
  const F = Array.from({ length: n }, (_, i) => { const s = n > 1 ? i / (n - 1) * 2 - 1 : 0; return { s, pon: azul(g, [3, 0, 7, 6, 4, 1, 2, 5][i % 8], alto * (1 - .2 * s * s)) }; });
  if (parrilla) img(g, 'arde-hornilla', x - 450 * K, piso - H, 900 * K); else corte(g, 'arde-hornilla', [270, 96, 360, 60.6], 900, 189, x - 180 * K, piso - H, 360 * K, H);
  return { tope, g, pinta(t, f, gas = 0, ox = 0, lleva0 = -1) {   // f(i): cuánta flama hay en cada lugar; lleva0: cuánto lleva encendida
    F.forEach((q, i) => q.pon(x + q.s * w * .43, tope + 4, f(i / Math.max(1, n - 1)), t, i * 1.9, q.s * abre)); const f0 = f(.5);
    G.forEach((q, i) => { const s = (t / 3.6 + q.f) % 1, o = gas * entre(s, 0, .12) * (1 - entre(sube * s, mezcla(.7 * sube, .16 * alto, f0), mezcla(sube, .34 * alto, f0))); tinte(q.g, o); if (o > 0) lleva(q.g, x + q.x * w / 2, tope + 4 - sube * s, 40 * t + 77 * i); });
    O.forEach((q, i) => {
      const h = lleva0 - .3 * i, s = h > 0 ? h / 3 % 1 : 0, v = va(s, .3, .9), a = x + q.a + 6 * Math.sin(.8 * t + 2.1 * i), b = tope + q.b + 5 * Math.cos(.95 * t + 1.7 * i);
      tinte(q.g, ox * (h > 3 ? va(s, 0, .2) : 1) * (1 - va(s, .84, .94))); lleva(q.g, mezcla(a, x + q.c, v), mezcla(b, tope + q.d, v), 34 * Math.sin(.5 * t + i) + 50 * i);
    });
  } };
}

/* ---------- La lente ---------- */
// Crece desde el aro hasta su lugar. Lo de adentro se dibuja con el centro en [0, 0].
function lente(capa, R, claro) {
  const cono = traza(capa, 'M0 0', 'arde-cono'), aro = circulo(capa, 0, 0, 0, 'arde-aro'), g = crea('g', {}, capa), id = unico('lente'); circulo(crea('clipPath', { id }, g), 0, 0, R); circulo(g, 0, 0, R, `arde-lente__fondo ${claro ? 'arde-lente__fondo--claro' : ''}`);
  const dentro = crea('g', { 'clip-path': `url(#${id})` }, g); circulo(g, 0, 0, R, 'arde-lente');
  return { g, dentro, pinta(u, [x0, y0, ra], [x1, y1]) { const si = u > 0, k = va(u, .25, 1.35), x = mezcla(x0, x1, k), y = mezcla(y0, y1, k), s = mezcla(ra / R, 1, k); [cono, aro, g].forEach(q => ver(q, si)); if (!si) return; pon(g, { transform: `translate(${r1(x)} ${r1(y)}) scale(${s.toFixed(3)})` }); pon(aro, { cx: r1(x0), cy: r1(y0), r: r1(ra * va(u, 0, .25)) }); pon(cono, { d: tangentes([x, y, R * s], [x0, y0, ra]) }); tinte(cono, va(u, .4, .9)); } };
}
const sola = (capa, x, y, R, claro) => { const L = lente(capa, R, claro); L.g.setAttribute('transform', `translate(${x} ${y})`); return L; };   // sin aro ni cono: [cono] y [aro] miden 0

/* El aire: 12 moléculas de nitrógeno y 3 de oxígeno en un cuadro que se repite. Vuelan derecho, giran y rebotan como a 300 K (el nitrógeno,
   a 298 m/s en cada eje, que aquí son 32 por segundo). 10.5 son 1 Å. Es el mismo de «Disoluciones». */
function aire(semilla, L = 290) {
  const z = azar(semilla), normal = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(TAU * z()), kT = 29200, TOCA = 19.5, DURO = 5e4, H = 1 / 300, da = d => d - L * Math.round(d / L), M = [];
  for (let i = 0; i < 16; i++) { if (i === 7) continue; const o = [2, 5, 12].includes(i), m = o ? 32 : 28, d = o ? 6.35 : 5.75, I = m * d * d; M.push({ o, m, d, I, x: (i % 4 + .5) * L / 4 - L / 2, y: (Math.floor(i / 4) + .5) * L / 4 - L / 2, a: TAU * z(), vx: normal() * Math.sqrt(kT / m), vy: normal() * Math.sqrt(kT / m), w: normal() * Math.sqrt(kT / I), fx: 0, fy: 0, q: 0 }); }
  const S = f => M.reduce((s, b) => s + f(b), 0), X = S(b => b.m * b.vx) / S(b => b.m), Y = S(b => b.m * b.vy) / S(b => b.m); M.forEach(b => { b.vx -= X; b.vy -= Y; });
  function choca() {
    for (const b of M) b.fx = b.fy = b.q = 0;
    for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) {
      const A = M[i], B = M[j], dx = da(A.x - B.x), dy = da(A.y - B.y); if (dx * dx + dy * dy > 1100) continue;
      for (const s of [1, -1]) for (const u of [1, -1]) {
        const ax = s * A.d * Math.cos(A.a), ay = s * A.d * Math.sin(A.a), bx = u * B.d * Math.cos(B.a), by = u * B.d * Math.sin(B.a), ex = dx + ax - bx, ey = dy + ay - by, l = Math.hypot(ex, ey) || 1; if (l >= TOCA) continue;
        const F = DURO * (TOCA - l) / l, fx = F * ex, fy = F * ey; A.fx += fx; A.fy += fy; A.q += ax * fy - ay * fx; B.fx -= fx; B.fy -= fy; B.q -= bx * fy - by * fx;
      }
    }
  }
  const medio = () => { for (const b of M) { b.vx += b.fx / b.m * H / 2; b.vy += b.fy / b.m * H / 2; b.w += b.q / b.I * H / 2; } };
  let debe = 0; const avanza = seg => { debe += seg; while (debe > H) { debe -= H; medio(); for (const b of M) { b.x = da(b.x + b.vx * H); b.y = da(b.y + b.vy * H); b.a += b.w * H; } choca(); medio(); } };
  choca(); avanza(4); return { avanza, M };
}

/* ---------- 2 · Le falta un lado ---------- */
// Los tres lados de un triángulo con la punta en [x, y] y L de lado, sin tocarse en las esquinas: [x1, y1, x2, y2].
function triang(x, y, L) {
  const h = L * Math.sqrt(3) / 2, A = [x, y], B = [x - L / 2, y + h], C = [x + L / 2, y + h], m = 13 / L, corta = (a, b) => [mezcla(a[0], b[0], m), mezcla(a[1], b[1], m), mezcla(b[0], a[0], m), mezcla(b[1], a[1], m)].map(r1);
  return { h, izq: corta(B, A), der: corta(A, C), base: corta(B, C) };
}
const ANCLAS = [[-88, -44, -56, -34], [88, -44, 56, -34], [-64, -92, -50, -66], [64, -92, 50, -66], [-40, -140, -25, -86], [42, -138, 25, -86], [0, -192, 0, -98]];
const TR = {
  tele: { caja: [0, 0, 988, 412], A: [494, 14], L: 352, pie: [362, 400], tanque: [150, 42, 90], aire: [838, 184, 122], lados: [150, 838, 362, 400], frase: [984, 36, 'end'] },
  cel: { caja: [0, 0, 560, 880], A: [280, 14], L: 440, pie: [440, 476], tanque: [140, 516, 74], aire: [400, 630, 112], lados: [140, 400, 784, 820], frase: [280, 868, 'middle'] }
};
const triangulo = pasos(2, {
  caja: modo => elige(TR, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(TR, modo), hora = reloj(modo, [2.6, 8.4]), alPaso = conPasos(svg, [2.6, 2.2]), [x, y] = o.A, q = o.L / 352, T = triang(x, y, o.L), piso = y + T.h - 15 * q, w = 102 * q;
    linea(capa, ...T.izq, 'arde-lado'); linea(capa, ...T.der, 'arde-lado arde-lado--o'); const base = linea(capa, ...T.base, 'arde-lado');
    const Q = quemador(capa, x, piso, w, 92 * q, { k: 9.6 * q, anclas: ANCLAS.map(a => a.map(v => v * q)), parrilla: true, sube: 108 * q }), C = cerillo(capa, .17 * q), punta = [x + w / 2 + 8 * q, Q.tope - 4 * q], lejos = [punta[0] + 150 * q, punta[1] + 190 * q];
    img(capa, 'arde-tanque', o.tanque[0] - o.tanque[2] / 2, o.tanque[1], o.tanque[2]); const L = sola(capa, ...o.aire), S = o.aire[2] / 130, Ai = aire(7), N = Ai.M.map(b => mol(L.dentro, b.o ? 'O2' : 'N2', 10.5 * S)); let antes = 0;
    const [xt, xa, y1, y2] = o.lados; letra(capa, xt, y1, 'combustible', 'arde-34'); letra(capa, xt, y2, 'gas', 'arde-28 arde-fina'); letra(capa, xa, y1, 'comburente', 'arde-34'); letra(capa, xa, y2, 'oxígeno del aire', 'arde-28 arde-ox');
    const calor = uno(capa, x, o.pie[0], 'calor', 'arde-34'), quien = relevo(capa, x, o.pie[1], [[['']], [['un cerillo']], [['la propia flama']]], 'arde-28 arde-fina'), frase = uno(capa, ...o.frase.slice(0, 2), 'Libera calor y luz: es exotérmica', 'arde-28', o.frase[2]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), entra = va(u, 0, .9), sale = va(v, .1, 1.1), cierra = va(u, 1.6, 2.4); Ai.avanza(clamp(e.t - antes, 0, .1)); antes = e.t; Ai.M.forEach((b, i) => lleva(N[i], b.x * S, b.y * S, b.a * 360 / TAU));
      Q.pinta(e.t, i => va(u, .95 + .35 * (1 - i), 1.35 + .35 * (1 - i)), 1, 1, u - 1.3); ver(base, cierra > .01); pon(base, { x2: r1(mezcla(T.base[0] + .1, T.base[2], cierra)) });
      const k = entra - sale; C(mezcla(lejos[0], punta[0], k), mezcla(lejos[1], punta[1], k), -38, u > 0 ? entre(k, 0, .3) : 0, e.t); calor(va(u, 1.9, 2.4)); quien(va(u, 1.9, 2.4) + va(v, .7, 1.2)); frase(va(v, 1.6, 2.2));
    }, corre };
  }
});

/* ---------- 3 · Sin un lado, se apaga ---------- */
const LA = {
  tele: { caja: [0, 0, 988, 412], T: [[164, 12], [494, 12], [824, 12]], L: 276, y: [330, 374], ancla: 'middle', dx: 0 },
  cel: { caja: [0, 0, 560, 690], T: [[128, 12], [128, 242], [128, 472]], L: 212, y: [88, 126], ancla: 'start', dx: 128 }
};
const lados = pasos(3, {
  caja: modo => elige(LA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(LA, modo), hora = reloj(modo, [1.8, 5, 8.2]), alPaso = conPasos(svg, [1.8, 1.8, 1.8]), q = o.L / 276, cel = modo === 'cel', D = [['izq', -.866, -.5], ['der', .866, -.5], ['base', 0, 1]], DICE = [[[['combustible']], 'sin combustible', 'no queda nada que arda'], [[['oxígeno', 'arde-ox']], 'sin oxígeno', 'el gas sale, pero no arde'], [[['calor']], 'sin calor', 'la reacción se detiene']];
    const Q = o.T.map(([x, y], i) => {
      const T = triang(x, y, o.L), [cual, dx, dy] = D[i]; linea(capa, ...T[cual], 'arde-hueco'); let va1 = null; for (const s of ['izq', 'der', 'base']) { const n = linea(capa, ...T[s], `arde-lado ${s === 'der' ? 'arde-lado--o' : ''}`); if (s === cual) va1 = n; }
      const F = quemador(capa, x, y + T.h - 14 * q, 96 * q, 82 * q, { k: 8.6 * q, anclas: [[-66, -42, -52, -30], [66, -42, 52, -30], [-44, -88, -40, -58], [44, -88, 40, -58], [0, -132, 0, -82]].map(a => a.map(v => v * q)), gases: 3, n: 5, sube: 62 * q }), tx = x + o.dx, ty = cel ? y : 0;
      return { F, n: va1, dx: dx * 30 * q, dy: dy * 26 * q, a: relevo(capa, tx, ty + o.y[0], [DICE[i][0], [[DICE[i][1]]]], 'arde-34', o.ancla), b: uno(capa, tx, ty + o.y[1], DICE[i][2], 'arde-28 arde-fina', o.ancla) };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      Q.forEach((c, i) => { const u = hora(e, i), s = va(u, 0, .8), f = 1 - va(u, .5, 1.2), arde = u < 1.2; pon(c.n, { transform: `translate(${r1(c.dx * s)} ${r1(c.dy * s)})` }); tinte(c.n, 1 - .999 * va(u, .35, 1)); c.F.pinta(e.t + 3 * i, () => f, i ? 1 : 1 - va(u, .2, .9), i === 1 ? 1 - va(u, .2, .9) : arde ? 1 - va(u, .5, 1.15) : va(u, 1.2, 1.9), arde ? e.t + 6 : -1); c.a(va(u, .5, 1.1)); c.b(va(u, 1.2, 1.7)); });
    }, corre };
  }
});

/* ---------- 4 · De la flama sale agua ---------- */
/* De 16 g de metano salen 36 g de agua. El humo lleva cerca de 19 % de vapor y se condensa en lo que esté a menos de unos 59 °C: la olla
   fría. */
const OL = {
  tele: { caja: [0, 0, 988, 412], x: 228, centro: 494, piso: 348, W: 430, de: [308, 290, 12], L: [744, 168, 166], k: 41, y: [[494, 400, 0, 5]] },
  cel: { caja: [0, 0, 560, 800], x: 280, piso: 330, W: 420, de: [352, 272, 12], L: [280, 534, 172], k: 42, y: [[280, 744, 0, 3], [280, 784, 3, 5]] }
};
// Una gota que cuelga en una pared: las chicas son redondas; las grandes, más angostas arriba.
const gota = ([x, y, r]) => { const a = r > 3.4 ? 1.55 : 1, q = r1(r), d = (u, v) => `${r1(x + u * r)} ${r1(y + v * r)}`; return a === 1 ? `M${r1(x - r)} ${r1(y)}a${q} ${q} 0 1 0 ${r1(2 * r)} 0a${q} ${q} 0 1 0 ${r1(-2 * r)} 0` : `M${d(0, -a)}C${d(.42, -.95)} ${d(1, -.5)} ${d(1, .1)}A${q} ${q} 0 0 1 ${d(-1, .1)}C${d(-1, -.5)} ${d(-.42, -.95)} ${d(0, -a)}Z`; };
const olla = pasos(2, {
  caja: modo => elige(OL, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(OL, modo), hora = reloj(modo, [7.2, 11]), alPaso = conPasos(svg, [2.4, 2.8]), corrida = o.centro ? o.centro - o.x : 0, cosa = crea('g', {}, capa), { x, piso, W } = o, K = W / 900, z = azar(31), Q = quemador(cosa, x, piso, 351 * K, 66 * W / 430, { parrilla: true, gases: 0, n: 8, abre: 26 }), fondo = piso - 187.7 * K, y0 = fondo - 467 * K; img(cosa, 'arde-olla', x - W / 2, y0, W);
    // la pared de enfrente, por fuera: primero se empaña, luego se juntan las gotas y las más grandes escurren y dejan su camino
    const P = [x - W / 2 + .1165 * W + 4, y0 + .27 * 467 * K, x - W / 2 + .8835 * W - 4, fondo - 4], id = unico('vaho'), gr = crea('linearGradient', { id, x1: 0, x2: 0, y1: 0, y2: 1 }, cosa); [[0, 0], [.35, .55], [1, .85]].forEach(([a, b]) => crea('stop', { offset: a, 'stop-color': '#f4fafc', 'stop-opacity': b }, gr));
    const vaho = recta(cosa, P[0], P[1], P[2] - P[0], P[3] - P[1], 'arde-vaho', { fill: `url(#${id})` }), caminos = traza(cosa, '', 'arde-camino'), G = [], R0 = W / 430; for (let i = 0; i < 1600 && G.length < 84; i++) { const r = (1.9 + 6.2 * z() ** 2.4) * R0, g = [mezcla(P[0] + r, P[2] - r, z()), mezcla(P[1] + 18, P[3] - 1.2 * r, z() ** .6), r]; if (G.every(b => Math.hypot(g[0] - b[0], g[1] - b[1]) > g[2] + b[2] + 3)) G.push([...g, z()]); }
    const baja = new Map(G.map((g, i) => [g[2], i, g]).filter(q => q[2][1] < mezcla(P[1], P[3], .62)).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, i], j) => [i, 4.2 + 1.35 * j])), gotas = traza(cosa, '', 'arde-gota'), luz = traza(cosa, '', 'arde-gota__luz'), brillo = traza(cosa, '', 'arde-gota__brillo');
    const L = lente(capa, o.L[2]), k = o.k, B = [1.76 * k, 1.5 * k], alta = -1.88 * k, [h1, h2] = agua(-B[0], B[1], k), [h3, h4] = agua(B[0], B[1], k), d = .77 * k, X = 2.9 * k, R = baile(L.dentro, k, [
      ['C', [[.2, 0, 0], [1.4, 0, alta]]], ['H', [[.1, -d, -d], [1.3, ...h2]]], ['H', [[.1, -d, d], [1.3, ...h1]]], ['H', [[.1, d, -d], [1.3, ...h3]]], ['H', [[.1, d, d], [1.3, ...h4]]],
      ['O', [[.3, -X, -.605 * k], [1.6, -1.16 * k, alta]]], ['O', [[.3, X, -.605 * k], [1.6, 1.16 * k, alta]]], ['O', [[.8, -X, .605 * k], [1.9, -B[0], B[1]]]], ['O', [[.8, X, .605 * k], [1.9, B[0], B[1]]]]
    ]), PARTES = [['gas', 0], [' + ', 0], ['oxígeno', 0, 'arde-ox'], [modo === 'cel' ? '→ dióxido de carbono' : ' → dióxido de carbono', 1], [' + agua', 2]], dice = o.y.flatMap(([a, b, i, j]) => renglon(capa, a, b, PARTES.slice(i, j).map(s => [s[0], s[2]]), 'arde-34')); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = e.t - .5, v = hora(e, 0), w = hora(e, 1), va1 = corrida ? 1 : 0; pon(cosa, { transform: corrida && v < 1 ? `translate(${r1(corrida * (1 - va(v, 0, 1)))} 0)` : null }); Q.pinta(e.t, i => va(u, .1 + .3 * i, .5 + .3 * i)); tinte(vaho, va(u, .9, 3.2));
      const D = [], C = []; if (u > 1.2) G.forEach(([a, b, r, s], i) => { const t = 1.3 + 2.8 * s, n = r * va(u, t, t + 1.5), f = baja.has(i) ? Math.max(0, u - baja.get(i)) : 0, y = Math.min(P[3] - r, b + 30 * f * Math.min(1, f)); if (n > .3) D.push([a, y, n]); if (y > b + 2) C.push(`M${r1(a)} ${r1(b - r)}V${r1(y)}`); });
      pon(caminos, { d: C.join('') }); pon(gotas, { d: D.map(gota).join('') }); const grandes = D.filter(q => q[2] > 2.6); pon(luz, { d: grandes.map(([a, b, r]) => `M${r1(a + .62 * r)} ${r1(b - .1 * r)}A${r1(.68 * r)} ${r1(.68 * r)} 0 0 1 ${r1(a - .1 * r)} ${r1(b + .72 * r)}`).join('') }); pon(brillo, { d: bolitas(grandes.map(([a, b, r]) => [a - .34 * r, b - .3 * r, .22 * r])) });
      L.pinta(v - .75 * va1, o.de, o.L); R(w); PARTES.forEach((s, i) => dice[i](s[1] ? va(w, s[1] > 1 ? 2.2 : 1.5, s[1] > 1 ? 2.7 : 2) : va(v, 1.6, 2.1)));
    }, corre };
  }
});

/* ---------- 5 · Cuántos oxígenos usa un metano ---------- */
const RE = {
  tele: { caja: [0, 0, 988, 412], k: 50, C: [494, 160], sube: 66, a: [104, 210], ox: 172, mas: [[104, 66, 14], [122, 262, -18], [906, 58, -16], [874, 262, 20]], dos: [640, 80], uno: [684, 232], suma: [494, 328], ec: [494, 398, 'arde-48'] },
  cel: { caja: [0, 0, 560, 530], k: 42, C: [280, 176], sube: 84, a: [90, 244], ox: 150, mas: [[92, 384, 14], [280, 408, -8], [468, 384, -16]], dos: [380, 96], uno: [436, 262], suma: [280, 424], ec: [280, 506, 'arde-42'] }
};
const reparto = pasos(3, {
  caja: modo => elige(RE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(RE, modo), hora = reloj(modo, [1.8, 5.4, 9]), alPaso = conPasos(svg, [2, 2, 2]), { k } = o, [x, y] = o.C, d = .77 * k, h = .605 * k, [dx, ya] = o.a, W = [x - dx, x + dx], HI = agua(W[0], ya, k), HD = agua(W[1], ya, k);
    const sobran = o.mas.map(([a, b, g]) => { const q = conLetras(capa, 'O2', k); return { q, a, b, g }; });
    // cada átomo lleva dos relojes: el del carbono (paso 1) y el de los hidrógenos (paso 2)
    const A = [['H', [-d, -d], HI[1]], ['H', [-d, d], HI[0]], ['H', [d, -d], HD[0]], ['H', [d, d], HD[1]]].map(([q, a, b]) => ({ g: atomo(capa, q, k), K: [[.1, x + a[0], y + a[1]], [1.3, ...b]] })), C = atomo(capa, 'C', k), KC = [[.2, x, y], [1.4, x, o.sube]];
    const O1 = [-1, 1].map(s => ({ g: atomo(capa, 'O', k), K: [[.5, x + s * o.ox, y - h], [1.7, x + s * 1.16 * k, o.sube]] })), O2 = [-1, 1].map((s, i) => ({ g: atomo(capa, 'O', k), K: [[.2, x + s * o.ox, y + h], [1.5, W[i], ya, .3 * s * k]] }));
    const dos = uno(capa, ...o.dos, '2 oxígenos', 'arde-34 arde-ox', 'start'), unos = uno(capa, ...o.uno, '1 + 1', 'arde-34 arde-ox', 'start'), suma = uno(capa, ...o.suma, '2 + 1 + 1 = 4 oxígenos: son 2O_2', 'arde-34 arde-ox'), ec = renglon(capa, o.ec[0], o.ec[1], [['CH_4 + '], ['2O_2', 'arde-ox'], [' → CO_2 + 2H_2O']], o.ec[2]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), w = hora(e, 2); A.forEach(a => lleva(a.g, ...ruta(a.K, u))); lleva(C, ...ruta(KC, u)); O1.forEach(a => lleva(a.g, ...ruta(a.K, u))); O2.forEach(a => lleva(a.g, ...ruta(a.K, v)));
      const van = va(w, 0, 1.2); sobran.forEach(({ q, a, b, g }, i) => { const s = a < x - 20 ? -1 : a > x + 20 ? 1 : 0; tinte(q, 1 - va(w, .1, .9)); ladea(q, a + 5 * Math.sin(.7 * e.t + 2 * i) + s * 34 * van, b + 5 * Math.cos(.8 * e.t + 1.4 * i) + (s ? 0 : 50 * van), g + 8 * Math.sin(.5 * e.t + i)); });
      dos(va(u, 1.5, 2)); unos(va(v, 1.3, 1.8)); suma(va(w, .8, 1.3)); dicho(ec, va(w, 1.4, 1.9));
    }, corre };
  }
});

/* ---------- 6 · Si no alcanza ---------- */
/* Los hidrógenos toman el suyo primero; al carbono le toca lo que quede. Los oxígenos llegan de dos en dos: aquí se cuentan sueltos. */
const AL = {
  tele: { caja: [0, 0, 988, 412], k: 42, X: [164, 494, 824], y: [0, 0, 0], yc: 106, yo: 234, yp: 112, dx: [104, 78], cuantos: [0, 30], pie: [[0, 336], [0, 382]], ancla: 'middle', total: 412 },
  cel: { caja: [0, 0, 560, 840], k: 34, X: [132, 132, 132], y: [0, 284, 568], yc: 62, yo: 186, yp: 74, dx: [84, 63], cuantos: [148, 56], pie: [[148, 104], [148, 146]], ancla: 'start' }
};
const alcanza = pasos(3, {
  caja: modo => elige(AL, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AL, modo), hora = reloj(modo, [1.8, 5.2, 8.6]), alPaso = conPasos(svg, [2.4, 2.4, 2.4]), { k } = o, d = .77 * k, FILA = { 4: [-2.38, -.68, .68, 2.38], 3: [-1.85, 0, 1.85], 2: [-.92, .92] }, encima = (a, b) => agua(a, b, k).map(([p, q]) => [p, 2 * b - q]), FINES = [['dióxido de carbono', 'completa'], ['monóxido de carbono', 'incompleta'], ['hollín: carbono solo', 'incompleta']];
    const Q = [4, 3, 2].map((n, i) => {
      const x = o.X[i], y = o.y[i], yw = y + o.yo + 4, [lejos, cerca] = n === 4 ? o.dx : [o.dx[1], o.dx[1]], c = n - 2, xc = c === 1 ? x - .565 * k : x, yp = y + o.yp, yc = y + o.yc, OX = FILA[n].map(a => x + a * k);
      const suben = c === 2 ? [[1, x - 1.16 * k], [2, x + 1.16 * k]] : c === 1 ? [[1, x + .565 * k]] : [], L = [['C', [[.6, x, yc], [1.8, xc, yp]]]], baja = (q, de, a) => L.push([q, [[.1, ...de], [1.3, ...a(lejos)], [1.9, ...a(lejos)], [2.7, ...a(cerca)]]]);   // con cuatro, las aguas le dejan pasar a los dos del carbono y luego se juntan
      for (const s of [-1, 1]) { baja('H', [x + s * d, yc - d], q => encima(x + s * q, yw)[s < 0 ? 1 : 0]); baja('H', [x + s * d, yc + d], q => encima(x + s * q, yw)[s < 0 ? 0 : 1]); }
      OX.forEach((a, j) => { const s = suben.find(q => q[0] === j), b = y + o.yo; if (s) L.push(['O', [[1, a, b], [2.1, s[1], yp]]]); else baja('O', [a, b], q => [x + (j ? q : -q), yw]); });
      const R = baile(capa, k, L), T = (q, s, cl) => uno(capa, x + q[0], y + q[1], s, cl, o.ancla); T(o.cuantos, `${n} oxígenos`, 'arde-34 arde-ox')(1); return { R, a: T(o.pie[0], FINES[i][0], 'arde-28 arde-fina'), b: T(o.pie[1], FINES[i][1], 'arde-34') };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { Q.forEach((c, i) => { const u = hora(e, i); c.R(u); c.a(va(u, 1.9, 2.4)); c.b(va(u, 2.3, 2.8)); }); }, corre };
  }
});

/* ---------- 7 · El mismo gas, dos flamas ---------- */
const ME = {
  tele: { caja: [0, 0, 988, 412], X: [246, 742], boca: 206, E: .3, azul: [18.5, 104], amar: [20.5, 132], L: [[402, 306], [586, 306]], R: 74, nombre: 216, aire: [494, 172], dice: [[112, 186], [874, 186]], toca: [[336, 88, 'start'], [640, 88, 'end']] },
  cel: { caja: [0, 0, 560, 772], X: [140, 420], boca: 296, E: .3, azul: [18.5, 104], amar: [20.5, 132], L: [[140, 642], [420, 642]], R: 82, nombre: 546, aire: [280, 510], dice: [[140, 30], [420, 30]], toca: [[66, 250, 'middle'], [494, 250, 'middle']], humo: 96 }
};
const mecheros = pasos(2, {
  caja: modo => elige(ME, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(ME, modo), hora = reloj(modo, [1.8, 6]), alPaso = conPasos(svg, [1.6, 4.6]), { E, boca, R } = o, cel = modo === 'cel', Yd = boca - o.azul[1] + 4, kc = 134 / 865, wc = 1476 * kc, hc = 303 * kc;
    const Q = o.X.map((x, i) => {
      const s = i ? 1 : -1, azulada = mecha(capa, false, ...o.azul), amar = i ? mecha(capa, true, ...o.amar) : null, hum = i ? humo(capa, 18, 5, 11) : null; img(capa, i ? 'bunsen-cerrado' : 'bunsen-abierto', x - 266.5 * E, boca - 3 * E, 388 * E); const abierto = i ? img(capa, 'bunsen-abierto', x - 266.5 * E, boca - 3 * E, 388 * E) : null;
      // la cápsula llega de la orilla, sostenida con las pinzas; la de la izquierda, en espejo
      const g = crea('g', {}, capa), m = crea('g', { transform: `scale(${s} 1)` }, g); img(m, 'arde-capsula', -.2764 * wc, -hc, wc); let tizne = null; if (i) { const id = unico('tizne'), c = circulo(crea('clipPath', { id }, m), 0, 0, 1); img(crea('g', { 'clip-path': `url(#${id})` }, m), 'arde-hollin', -.2771 * wc, -hc * .7393, .586 * wc, .7426 * hc); tizne = c; }
      // la entrada de aire, de cerca
      const [lx, ly] = o.L[i], F = lente(capa, R, true), lado = 1.84 * R; img(F.dentro, i ? 'arde-collar-cerrado' : 'arde-collar-abierto', -lado / 2, -lado / 2, lado); let tapa = null; if (i) { const id = unico('abre'), r = recta(crea('clipPath', { id }, F.dentro), -lado / 2, -lado / 2, 0, lado); img(crea('g', { 'clip-path': `url(#${id})` }, F.dentro), 'arde-collar-abierto', -lado / 2, -lado / 2, lado); tapa = r; }
      const z = azar(9 + i), OX = Array.from({ length: 6 }, (_, j) => ({ g: mol(F.dentro, 'O2', .135 * R), l: j % 2 ? 1 : -1, y: [-.52, .02, .54][j >> 1] + .08 * z(), f: (j + .5 * z()) / 6, j })); F.pinta(99, [x, boca + 452 * E, 15], [lx, ly]);
      const [dx, dy] = o.dice[i]; const el = uno(capa, dx, dy, 'el oxígeno', 'arde-28 arde-ox'), dice = i ? relevo(capa, dx, dy + 42, [[['no alcanza']], [['alcanza']]], 'arde-42') : uno(capa, dx, dy + 42, 'alcanza', 'arde-42'), nom = i ? relevo(capa, lx, o.nombre, [[['cerrada']], [['a la mitad']], [['abierta']]], 'arde-28') : uno(capa, lx, o.nombre, 'abierta', 'arde-28');
      return { x, s, azulada, amar, hum, abierto, g, tizne, tapa, lado, OX, lx, ly, el, dice, nom, queda: uno(capa, ...o.toca[i].slice(0, 2), i ? 'hollín' : 'limpia', 'arde-28 arde-fina', o.toca[i][2]) };
    }); letra(capa, ...o.aire, 'entrada de aire', `${cel ? 'arde-26' : 'arde-28'} arde-fina`); repite(capa, svg, o.caja, modo === 'tele');
    const libre = e => hora(e, 1) >= 4.4, abre = e => libre(e) && e.de === e.h[1] && e.a ? e.a : 0, pone = (e, a) => ({ a: clamp(r2(a), 0, 1), de: e.h[1] }), pista = [o.L[1][0] - R * .62, R * 1.24], ya = o.L[1][1] + R + 11, riel = linea(capa, pista[0], ya, pista[0] + pista[1], ya, 'arde-riel');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), a = abre(e), t = e.t; tinte(riel, va(v, 4.2, 4.6));
      Q.forEach((q, i) => {
        const f = va(u, .1 + .2 * i, .6 + .2 * i), az = i ? va(a, .2, .8) : 1, pone1 = va(v, .1, 1.3), fuera = q.s * (1 - pone1) * 330, sube = pone1 > .9 ? 1 : 0; q.azulada(q.x, boca + 1, f * mezcla(1, .98, sube), t + i, az); if (i) { q.amar(q.x, boca + 1, f * mezcla(1, .76, pone1), t, 1 - az); { const y = boca - mezcla(o.amar[1] - 12, 88, pone1); q.hum(t, [q.x, y], f * (1 - va(a, .1, .6)), Math.min(o.humo || 1e3, y - 2), [66, Yd], va(v, .8, 1.4)); } tinte(q.abierto, entre(a, .45, .55)); }
        ver(q.g, v > 0); lleva(q.g, q.x + fuera, Yd); if (i) { pon(q.tizne, { r: r1(70 * va(v, 1.3, 4.2)) }); pon(q.tapa, { width: r1(q.lado * (.5 - .29 + .58 * a) * (a > 0 ? 1 : 0)) }); }
        // los oxígenos llegan a la ventana: entran por lo que esté abierto; los demás rebotan
        const ab = i ? a : 1; q.OX.forEach(p => { const s = (t / 3.6 + p.f) % 1, pasa = p.j / 6 < ab - .01, y0 = p.y * .9 * R, r = pasa ? mezcla(1.25, .3, va(s, 0, .75)) : mezcla(1.25, .74, Math.sin(Math.PI * s)); tinte(p.g, pasa ? 1 - va(s, .5, .7) : 1); lleva(p.g, p.l * r * R, mezcla(y0, pasa ? 0 : y0, va(s, 0, .6)), 60 * p.j + 70 * s); });
        q.el(va(u, .7, 1.2)); if (i) { q.dice(az, va(u, .9, 1.4)); q.nom(2 * a); } else { q.dice(va(u, .7, 1.2)); q.nom(1); } q.queda(va(v, i ? 2.2 : 1.4, i ? 2.8 : 2));
      });
    }, corre, asas: [{ nombre: 'Entrada de aire del mechero', en: e => libre(e) ? [pista[0] + pista[1] * abre(e), ya] : null, mueve: (e, x) => pone(e, (x - pista[0]) / pista[1]), pasa: (e, d) => pone(e, abre(e) + .1 * d), dicho: e => { const a = abre(e); return a < .25 ? 'cerrada, flama amarilla' : a > .75 ? 'abierta, flama azul' : 'a la mitad'; } }] };
  }
});

/* ---------- 8 · Cuál calienta más ---------- */
/* 1.6 g de metano y 250 mL de agua a 15 °C. A dióxido salen 890 kJ por mol; a monóxido, 607; a hollín, 497. Si todo llega al
   agua: 15 + 88.8 / 1.046 = 100 °C, 73 °C y 62 °C. */
const TF = [-890.57, -607.59, -497.06].map(q => Math.min(100, 15 - q * 1.6 / 16.043 / (.25 * 4.184)));
const CA = {
  tele: { caja: [0, 0, 988, 412], A: [[86, 0], [416, 0], [746, 0]], piso: 326, num: [88, 90], mol: [148, 200, 27], pie: [[62, 363], [62, 401]], ancla: 'middle' },
  cel: { caja: [0, 0, 560, 1036], A: [[110, 0], [110, 352], [110, 704]], piso: 328, num: [112, 88], mol: [190, 172, 27], pie: [[104, 252], [104, 294]], ancla: 'start' }
};
const VASO = { izq: 24.2, der: 370.9, piso: 490.3, borde: 3.6, W: 420 };
const calienta = pasos(2, {
  caja: modo => elige(CA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CA, modo), hora = reloj(modo, [1.6, 10.4]), alPaso = conPasos(svg, [7.4, 1]), { piso } = o, E = .2, top = piso - 200, w = 44, kv = 2 * w / (VASO.der - VASO.izq), ym = piso - 640 * E, PR = [['CO2', 'dióxido de carbono', '2 oxígenos'], ['CO', 'monóxido de carbono', '1 oxígeno'], ['C', 'hollín: carbono solo', 'sin oxígeno']], nivel = top - 62, yT = T => top - 16 - T * .92;
    const Q = o.A.map(([x, y], i) => {
      const g = en(capa, 0, y), F = mecha(g, i > 0, 14, i ? 76 : 70), H = i > 1 ? humo(g, 22, 5, 9) : null; img(g, i ? 'bunsen-cerrado' : 'bunsen-abierto', x - 266.5 * E, ym - 3 * E, 388 * E); img(g, TRIPIE, x - 200 * 450 / 760 / 2, top, 200 * 450 / 760, 200);
      recta(g, x - w, nivel, 2 * w, top - 3 - nivel, 'arde-agua', { rx: 5 }); linea(g, x - w, nivel, x + w, nivel, 'arde-nivel'); const bur = traza(g, '', 'arde-burbuja'); img(g, 'conc-vaso', x - (VASO.izq + VASO.der) / 2 * kv, top - VASO.piso * kv, VASO.W * kv);
      recta(g, x + 12, top - 124, 10, 112, 'arde-tubo', { rx: 5 }); circulo(g, x + 17, top - 12, 7.5, 'arde-bulbo'); const col = recta(g, x + 15, 0, 4, 10, 'arde-columna'), T = letra(g, x + o.num[0], o.num[1], '', 'arde-48', 'start'); conLetras(en(g, x + o.mol[0], o.mol[1]), PR[i][0], o.mol[2]); letra(g, x + o.pie[0][0], o.pie[0][1], PR[i][1], 'arde-28 arde-fina', o.ancla);
      return { x, F, H, bur, col, T, b: uno(g, x + o.pie[1][0], o.pie[1][1], PR[i][2], 'arde-34 arde-ox', o.ancla), dicho: '' };
    }); const z = azar(8), BU = Array.from({ length: 16 }, () => [z() * 2 - 1, z(), 1.4 + 2 * z()]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), k = entre(u, .5, 6.5), f = va(u, .1, .6) * (1 - va(u, 6.5, 6.9));
      Q.forEach((q, i) => {
        const T = mezcla(15, TF[i], k), s = `${Math.round(T)} °C`; q.F(q.x, ym + 1, f, e.t + i); if (q.H) q.H(e.t, [q.x, ym - 52], f, 176, [54, top + 9]); if (q.dicho !== s) { q.dicho = s; q.T.textContent = s; } pon(q.col, { y: r1(yT(T)), height: r1(top - 14 - yT(T)) });
        const h = i ? 0 : va(u, 5.6, 6.4) * (1 - va(u, 7.2, 9)); ver(q.bur, h > .02); if (h > .02) pon(q.bur, { d: bolitas(BU.map(([a, b, r]) => { const c = (b + e.t * .9) % 1; return [q.x + a * (w - 8), mezcla(top - 8, nivel + 3, c), r * h * (.5 + .5 * c)]; })) });
        q.b(va(v, .3 * i, .5 + .3 * i));
      });
    }, corre };
  }
});

/* ---------- 9 · En la sangre ---------- */
/* Cada hemoglobina tiene 4 lugares. El monóxido entra por el carbono y se pega más de 200 veces más fuerte que el oxígeno. */
const SA = {
  tele: { caja: [0, 0, 988, 412], C: [2, 4, 464], L: [802, 158], R: 152, k: 27, pie: [[802, 348], [234, 348]], ojo: [[510, 400]], aviso: [74, 391] },
  cel: { caja: [0, 0, 560, 920], C: [0, 0, 560], L: [280, 556], R: 168, k: 29.8, pie: [[280, 764], [280, 808]], ojo: [[296, 862], [296, 898]], aviso: [60, 853] }
};
const sangre = pasos(2, {
  caja: modo => elige(SA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(SA, modo), hora = reloj(modo, [2.4, 8.6]), alPaso = conPasos(svg, [5.2, 1.4]), [cx, cy, W] = o.C, H = W * 722 / 1100, { k, R } = o, s = R / 152, cel = modo === 'cel', P = (a, b) => [cx + a * W, cy + b * H]; img(capa, 'arde-cuarto', cx, cy, W);
    const id = unico('brasa'), gr = crea('radialGradient', { id }, capa); [[0, .5], [1, 0]].forEach(([a, b]) => crea('stop', { offset: a, 'stop-color': '#ff9a3c', 'stop-opacity': b }, gr)); const [bx, by] = P(.814, .735), brasa = circulo(capa, r1(bx), r1(by), r1(W * .105), 'arde-brasa', { fill: `url(#${id})` });
    // el monóxido sale del carbón y se reparte por todo el cuarto; en este orden, ninguno alcanza a otro
    const N = Array.from({ length: 13 }, (_, i) => ({ g: mol(capa, 'CO', 8.4 * W / 464, 'arde-claro'), a: [.7, .1, .14, .92, .2, .29, .4, .9, .5, .34, .61, .74, .8][i], b: [.16, .2, .46, .24, .4, .13, .44, .5, .2, .3, .42, .3, .4][i], f: [.41, .66, .79, .16, .97, .41, .91, .15, .16, .98, .74, .34, .38][i], i }));
    const L = lente(capa, R), de = [...P(.215, .665), 11], h = L.dentro, a = 38 * s, r = 46 * s, c = 63 * s, D = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; D.forEach(([p, q]) => circulo(h, p * a, q * a, r, 'arde-hb')); D.forEach(([p, q]) => circulo(h, p * a, q * a, r - 1.6, 'arde-hb__dentro')); D.forEach(([p, q]) => circulo(h, p * (c + 2), q * (c + 2), .92 * k, 'arde-lugar'));
    const M = D.map(([p, q], i) => { const giro = Math.atan2(q, p) * 360 / TAU, m = k * .7071, ox = conLetras(h, 'O2', k), co = conLetras(h, 'CO', k); return { p, q, i, giro, ox, co, sit: [p * (c + .605 * m), q * (c + .605 * m)], sco: [p * (c + .565 * m), q * (c + .565 * m)], va: [[0, -1], [1, 0], [0, 1], [-1, 0]][i] }; });
    const pie = relevo(capa, ...o.pie[0], [[['hemoglobina: 4 lugares']], [['sin lugar para el '], ['oxígeno', 'arde-ox']]], 'arde-28'), fuerte = renglon(capa, ...o.pie[1], [['se pega 200 veces más que el '], ['oxígeno', 'arde-ox']], 'arde-26'), OJO = cel ? ['No se ve ni se huele: no prendas', 'un anafre en un cuarto cerrado.'] : ['No se ve ni se huele: no prendas un anafre en un cuarto cerrado.'], ojo = OJO.map((t, i) => uno(capa, ...o.ojo[i], t, 'arde-28 arde-fina')), aviso = en(capa, ...o.aviso); traza(aviso, 'M0 -12L13.5 11.5H-13.5Z', 'arde-aviso'); traza(aviso, 'M0 -3.5V3.5M0 7.6v.01', 'arde-aviso arde-aviso--signo'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), t = e.t; tinte(brasa, .75 + .2 * Math.sin(2.1 * t) * Math.sin(1.3 * t)); L.pinta(99, de, o.L);
      N.forEach(q => { const n = va(u, .258 * q.i, 1.93 + .258 * q.i), [x, y] = P(mezcla(.814, q.a, n) + .012 * Math.sin(.6 * t + 9 * q.f), mezcla(.7, q.b, Math.sqrt(n)) + .018 * Math.cos(.7 * t + 7 * q.f)); tinte(q.g, entre(n, .02, .2)); lleva(q.g, x, y, 60 * q.i + 26 * t * (q.f - .5)); });
      M.forEach(m => {
        const f = 1.5 + .85 * m.i, s1 = va(u, f, f + .9), s2 = va(u, f + .45, f + 1.35), tb = 1.2 * Math.sin(2.3 * t + m.i), far = 128 * s, [x, y] = [mezcla(m.sit[0], m.va[0] * far, s1), mezcla(m.sit[1], m.va[1] * far, s1)], fin = Math.abs(m.va[0]) ? 90 : 0, g0 = m.giro, g1 = g0 + ((fin - g0) % 180 + 270) % 180 - 90;
        ladea(m.ox, x + tb * (1 + 1.6 * s1), y + tb * (1 + 1.2 * s1), mezcla(g0, g1, s1)); const lejos = mezcla(2.1, 1, s2); ver(m.co, s2 > .001); if (s2 > .001) ladea(m.co, m.sco[0] * lejos + .5 * tb, m.sco[1] * lejos + .5 * tb, g0); [...m.co.children].forEach(n => tinte(n.lastChild, va(s2, .62, .95)));   // la letra, ya adentro de la lente
       
      });
      pie(va(u, 4.9, 5.5)); dicho(fuerte, va(v, 0, .5)); dicho(ojo, va(v, .7, 1.3)); tinte(aviso, va(v, .7, 1.3));
    }, corre };
  }
});

/* ---------- 11 · Sobra uno ---------- */
const SO = {
  tele: { caja: [0, 0, 988, 412], k: 62, y: 124, x: [250, 738], fin: [250, 738], de: 868, pie: 226, ec: [494, 350, 'arde-60'] },
  cel: { caja: [0, 0, 560, 330], k: 43, y: 92, x: [138, 420], fin: [138, 420], de: 474, pie: 176, ec: [280, 292, 'arde-42'] }
};
const sobra = pasos(2, {
  caja: modo => elige(SO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(SO, modo), hora = reloj(modo, [2, 6]), alPaso = conPasos(svg, [1.9, 2.1]), { k, y } = o, m = .565 * k, h = .605 * k, j = 1.16 * k, [x1, x2] = o.x, [f1, f2] = o.fin, L = atomo(capa, 'O', k), C1 = atomo(capa, 'C', k), Oa = atomo(capa, 'O', k), Ob = atomo(capa, 'O', k), C2 = atomo(capa, 'C', k), Oc = atomo(capa, 'O', k);
    const n1 = relevo(capa, x1, o.pie, [[['monóxido de carbono']], [['']]], 'arde-28 arde-fina'), n2 = uno(capa, x2, o.pie, 'oxígeno', 'arde-28 arde-ox'), d1 = uno(capa, f1, o.pie, 'dióxido de carbono', 'arde-28 arde-fina'), solo = uno(capa, f2 - j, o.pie, 'sobra uno', 'arde-34 arde-ox'), d2 = uno(capa, f2, o.pie, 'dióxido de carbono', 'arde-28 arde-fina'), ec = relevo(capa, ...o.ec.slice(0, 2), [[['CO + O_2 → CO_2']], [['CO + '], ['½O_2', 'arde-ox'], [' → CO_2']], [['2CO + '], ['O_2', 'arde-ox'], [' → 2CO_2']]], o.ec[2]); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), f = n => 2.4 * Math.sin(1.1 * e.t + n), s = va(u, .1, 1.3), w = va(v, .2, 1.6), a = f(0), b = f(2);
      lleva(L, mezcla(x1 - m, f1 - j, s), y + a); lleva(C1, mezcla(x1 + m, f1, s), y + a); lleva(Oa, mezcla(x2 - h, f1 + j, s), y + mezcla(b, a, s)); lleva(Ob, mezcla(x2 + h, f2 - j, s), y + b); lleva(C2, mezcla(o.de, f2, w), y + b); lleva(Oc, mezcla(o.de + 2 * m, f2 + j, w), y + b); [C2, Oc].forEach(n => tinte(n, va(v, .1, .6)));
      n1(va(u, 0, .5)); n2(1 - va(u, 0, .4)); d1(va(u, 1.2, 1.7)); solo(va(u, 1.3, 1.8) * (1 - va(v, 0, .4))); d2(va(v, 1.5, 2)); ec(va(u, 1.3, 1.9) + va(v, 1.5, 2.1));
    }, corre };
  }
});

const PIEZAS = { triangulo, lados, olla, reparto, alcanza, mecheros, calienta, sangre, sobra };
arranca(PIEZAS); alImprimir(PIEZAS);
