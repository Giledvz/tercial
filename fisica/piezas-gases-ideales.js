/* piezas-gases-ideales.js — los dibujos de «Los gases ideales» (Física, semana 28). El motor es assets/js/piezas.js.

   Una sola idea manda: el gas es un rectángulo; de ancho, su volumen, y de alto, su presión. El cilindro va acostado debajo, a la misma
   escala: la orilla del rectángulo y la cara del émbolo están siempre en la misma línea. El área es PV = nRT: si la temperatura no cambia,
   el rectángulo cambia de forma pero no de área. El termómetro empieza en 0 K, así que el largo de su columna es la temperatura en
   kelvin. Las partículas van en línea recta, rebotan en las paredes y su rapidez crece como la raíz de los kelvin. Nada va a ojo:
     globo      las partículas rebotan en el hule, medido en la ilustración; energia y kelvin, la columna desde 0 K es la energía promedio;
     cambia     3 L, 300 K, 1 atm: con 2 L, 1.5 atm, y con 450 K, 1.5 atm; choques, un manómetro que tiembla alrededor de P;
     ideal      nueve partículas a unas diez veces su tamaño; sus choques se calculan exactos y la energía total no cambia;
     boyle      PV = 3: 1 × 3, 1.5 × 2 y 2 × 1.5; seis, seis cuadritos de 1 L × 1 atm; hiperbola, la recta que la toca, −P/V;
     gay        3 L fijos, de 300 a 600 K; aerosol, de 300 a 900 K, de 1 a 3 atm;
     charles    1 atm fija: 2 L a 300 K, 4 L a 600 K; recta, V contra T sale de 0 K; trampa, de 293 a 313 K, 7 % más;
     general    6 L a 1 atm y 300 K son 5 L a 1.6 atm y 400 K; estados, 30 y 40 cuadritos de 1 L × 0.2 atm;
     barometro  P = e^(−h/8,163 m): 760 mm en la playa y 578 a 2,240 m; papas, 0.76 L a 1 atm son 1 L a 0.76 atm;
     estado     V = 24.6 L y T = 300 K: cada mol, 1 atm; mol, 22.4 L son un cubo de 28.2 cm, junto a un garrafón de 49 cm;
     mil        24.6 L son un cubo de 29.1 cm; la jeringa, de 2.3 cm de ancho, lleva la milésima parte; jeringa, 40 mL a 1 atm;
     congelador 4 L son un globo de 19.7 cm; 3.4 L, de 18.7; tanque, 1,140 mmHg de 1,520. */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, acerca, circulo, cota, flecha, grupo, imagen, linea, lleva, mezcla, miles, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { barra, claro, con, der, entre, izq, seVe, sobre, va, vuelve } from './escena.js?v=20261228';
import { cocheLado } from './coche.js?v=20261226-crv';

// Las ilustraciones de esta lección y las que ya estaban en otras: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'gases-embolo': { de: [447, 278], cara: [4.2, 6.3], disco: [66.9, 271.2], cuello: [75.9, 138.6], platito: [431.4, 138.6], fin: [443.1, 138.6] },
  'gases-parrilla': { de: [520, 138], placa: [5.4, 5.0], placa1: [513.7, 22.3], perilla: [260.6, 84.2], r: 31.0 },
  'gases-jeringa-cuerpo': { de: [802, 318], h0: [123.2, 106.7], h1: [783.2, 214.5] },
  'gases-jeringa-embolo': { de: [784, 203], cara: [3.9, 46.8], hule: [86.9, 153.5], eje: [3.9, 100.1] },
  'gases-papas': { de: [353, 458] },
  'gases-papas-inflada': { de: [352, 458] },
  'gases-aerosol': { de: [236, 666] },
  'gases-boyle': { de: [429, 614] },
  'gases-charles': { de: [427, 583] },
  'gases-gay-lussac': { de: [428, 602] },
  'gases-congelador': { de: [868, 479], b0: [330.3, 67.2], b1: [828.0, 364.3], f0: [372.6, 105.8], f1: [788.4, 334.9] },
  'gases-costa': { de: [1330, 759], mar: 651.6, camino: [175.5, 21.6, [649.4, 648.8, 646.8, 643.6, 637.9, 630.9, 623.6, 614.6, 604.0, 592.7, 580.7, 567.9, 554.3, 540.2, 525.8, 511.5, 497.4, 483.5, 469.5, 455.8, 442.6, 430.2, 418.8, 408.7, 400.3, 394.1, 390.1, 388.2, 387.7, 387.8, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9, 387.9]] },
  'gases-manometro': { de: [470, 620], c: [234.6, 238.2], r: 192.2, pie: [238.0, 619.0] },
  'gases-cilindro': { de: [1095, 371], h0: [38.5, 38.5], h1: [1088.5, 332.5], a: 66.5, b: 1067.5 },
  'gases-recipiente': { de: [407, 570], tubo: [203.2, 8.8], piso: 564.8 },
  'gases-barometro': { de: [326, 976], h0: [137.3, 19.5], h1: [188.5, 905.9], plato: [162.9, 857.9] }
}, { 'coulomb-globo': { de: [419, 520] }, 'densidad-garrafon': { de: [576, 1000] }, 'calor-fogata': { de: [500, 481] } });

/* ---------- Lo que comparten ---------- */
const PI = Math.PI, TAU = 2 * PI, ACENTO = 'fg-t--acento', NUM = 'gi-num', TOMA = { r: 11 }, r5 = v => Math.round(v * 1e5) / 1e5;
const litros = v => `${num(v, 1)} L`, atms = (v, n = 2) => `${num(v, n)} atm`, kelvins = v => `${Math.round(v)} K`, grados = T => `${num(T - 273, 0)} °C`;
const redondea = (v, d) => r2(Math.round(v / d) * d);

/* ---------- El gas ----------
   Cada partícula va en línea recta y rebota en las paredes. Su lugar sale de dos cuentas, cuántos largos y cuántos altos de la caja lleva
   recorridos: así, si la caja cambia de tamaño, ninguna se sale. Hay lentas y rápidas, como en un gas de verdad; en promedio, su rapidez va
   con la raíz de los kelvin. La caja tiene fondo: las de atrás se ven más chicas y más claras, y por eso dos que se cruzan no chocan. */
const VEL = 120, prisa = T => VEL * Math.sqrt(T / 300);
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function nube(N, semilla) {
  const a = azar(semilla), eje = () => { const v = Array.from({ length: N }, () => Math.sqrt(-2 * Math.log(1 - a())) * Math.cos(TAU * a())), k = Math.sqrt(N / v.reduce((s, q) => s + q * q, 0)); return v.map(q => q * k); }, E = [eje(), eje(), eje()];
  return E[0].map((_, i) => ({ v: E.map(e => e[i]), p: [.8191725134, .6710436067, .5497004779].map(c => (i + .5) * c % 1 * 2) }));
}
const rebota = p => { const q = (p % 2 + 2) % 2; return q > 1 ? 2 - q : q; };
const anda = ([a, b], T, w, h, seg) => [r5(a + prisa(T) * seg / w), r5(b + prisa(T) * seg / h)];
// Lo que hace que una coordenada dejó la última pared, en largos de la caja, y cuál fue: 0, la del principio; 1, la otra.
const dejo = (p, v) => { const k = v > 0 ? Math.floor(p) : Math.ceil(p); return { camino: Math.abs(p - k), pared: Math.abs(k) % 2 }; };
function gas(p, N, { semilla = 3, r = 5, marca = .32, estela = 0 } = {}) {
  const P = nube(N, semilla), M = grupo(p), E = grupo(p), B = grupo(p), bolas = P.map(() => circulo(B, 0, 0, r, 'gi-bola')), golpes = P.map(() => marca ? [linea(M, 0, 0, 0, 0, 'gi-golpe'), linea(M, 0, 0, 0, 0, 'gi-golpe')] : []), colas = P.map(() => estela ? linea(E, 0, 0, 0, 0, 'gi-estela') : null);
  return Object.assign(({ x, y, w, h }, [a, b], T, n = N) => {
    const s = prisa(T);
    P.forEach((q, i) => {
      const si = i < n - .001; ver(bolas[i], si); if (colas[i]) ver(colas[i], si && s > 0); golpes[i].forEach(g => ver(g, false)); if (!si) return;
      const px = q.p[0] + q.v[0] * a, py = q.p[1] + q.v[1] * b, z = rebota(q.p[2] + q.v[2] * b), R = r * (.78 + .44 * z), W = w - 2 * R, H = h - 2 * R, X = x + R + rebota(px) * W, Y = y + R + rebota(py) * H, o = Math.min(1, n - i);
      pon(bolas[i], { cx: r2(X), cy: r2(Y), r: r2(R), opacity: r2((.5 + .5 * z) * o) });
      if (!s) return;
      const dx = dejo(px, q.v[0]), dy = dejo(py, q.v[1]), ux = Math.abs(q.v[0]) * s / w, uy = Math.abs(q.v[1]) * s / h, tx = dx.camino / ux, ty = dy.camino / uy;
      if (colas[i]) { const t = Math.min(estela, tx, ty), sx = dx.pared ? 1 : -1, sy = dy.pared ? 1 : -1; pon(colas[i], { x1: r2(X), y1: r2(Y), x2: r2(X + sx * ux * t * W), y2: r2(Y + sy * uy * t * H), opacity: r2((.18 + .3 * z) * o), 'stroke-width': r2(R * 1.3) }); }
      // La marca de cada choque: en la pared, donde pegó, y más grande si pegó más fuerte.
      const pega = (g, t, v, pie, X, Y) => { const u = t / marca, L = (3 + 4.5 * Math.min(2, Math.abs(v)) * Math.sqrt(T / 300)) * (.7 + .5 * u); ver(g, u < 1); if (u < 1) pon(g, { x1: r2(pie ? X : X - L), y1: r2(pie ? Y - L : Y), x2: r2(pie ? X : X + L), y2: r2(pie ? Y + L : Y), opacity: r2((1 - u) * (.45 + .55 * z)) }); };
      if (marca) { pega(golpes[i][0], tx, q.v[0], true, dx.pared ? x + w : x, y + R + rebota(py - Math.sign(q.v[1]) * uy * tx) * H); pega(golpes[i][1], ty, q.v[1], false, x + R + rebota(px - Math.sign(q.v[0]) * ux * ty) * W, dy.pared ? y + h : y); }
    });
  }, { P });
}

/* ---------- El cilindro ----------
   Acostado y cortado por la mitad, para ver adentro. Su fondo queda en x, que es donde empieza la escala del volumen. El émbolo va adentro,
   y su varilla se sale del dibujo por la derecha. */
const PARED = 9;
function tubo(p, x, y, h, largo) {
  const g = grupo(p), n = 'gases-cilindro', I = IL[n];
  if (!I) { for (const Y of [y - PARED, y + h]) recta(g, x - 12, Y, largo + 24, PARED, 'gi-vidrio'); recta(g, x - 12, y - PARED, 12, h + 2 * PARED, 'gi-vidrio'); return { g, abajo: y + h + PARED, arriba: y - PARED }; }
  const [W, H] = I.de, k = h / (I.h1[1] - I.h0[1]), Y = y - I.h0[1] * k, a = I.a, b = I.b, x0 = x - I.h0[0] * k, x1 = x + largo - (I.h1[0] - b) * k, xa = x0 + a * k;
  trozo(g, n, [0, 0, a, H, W, H], x0, Y, a * k, H * k); trozo(g, n, [a, 0, b - a, H, W, H], xa - .2, Y, x1 - xa + .4, H * k); trozo(g, n, [b, 0, W - b, H, W, H], x1, Y, (W - b) * k, H * k);
  return { g, abajo: Y + H * k, arriba: Y };
}
function embolo(p, h, hasta) {
  const g = grupo(p), n = 'gases-embolo', I = IL[n], [W, H] = I.de, k = h / (I.disco[1] - I.cara[1]), x = I.cara[0], c = (I.cuello[0] - x) * k, yc = (I.cara[1] + I.disco[1]) / 2;
  const v = trozo(g, n, [I.cuello[0], 0, I.platito[0] - I.cuello[0], H, W, H], c, -yc * k, 10, H * k); trozo(g, n, [x, I.cara[1], I.cuello[0] - x, I.disco[1] - I.cara[1], W, H], 0, -h / 2, c, h);
  return { g, disco: (I.disco[0] - x) * k, cuello: c, en: (X, Y) => { lleva(g, X, Y); pon(v, { width: r2(Math.max(1, hasta - X - c)) }); } };
}
// La parrilla, con la placa arriba. Más caliente, más roja, y su perilla gira.
function parrilla(p, cx, y, w) {
  const g = grupo(p), n = 'gases-parrilla', I = IL[n], k = w / I.de[0], x = cx - w / 2, y0 = y - I.placa[1] * k, [px, py] = I.perilla; ilustra(g, n, x, y0, w);
  const luz = recta(g, x + I.placa[0] * k, y0 + I.placa[1] * k, (I.placa1[0] - I.placa[0]) * k, (I.placa1[1] - I.placa[1]) * k, 'gi-lumbre', { rx: 3 }), m = grupo(g); linea(m, 0, -I.r * k * .3, 0, -I.r * k * .82, 'gi-perilla');
  return Object.assign(u => { claro(luz, clamp(u, 0, 1) * .8); lleva(m, x + px * k, y0 + py * k, mezcla(-135, 135, clamp(u, 0, 1))); }, { abajo: y0 + I.de[1] * k });
}
/* El aparato completo: el cilindro con su gas, su émbolo y, si se calienta, su parrilla. «V» va en litros; «W», hasta dónde llega el dibujo. */
function aparato(p, { x, y, h, kV, largo, W = 519, N = 30, semilla, lumbre = 0, pernos, r, marca, estela, T0 = 300, T1 = 600 }) {
  const id = unico('gi-marco'); recta(crea('clipPath', { id }, crea('defs', {}, p)), 0, 0, W, 2000);
  const g = crea('g', { 'clip-path': `url(#${id})` }, p), L = grupo(g), G = gas(g, N, { semilla, r, marca, estela }), E = embolo(g, h, W + 6), t = tubo(g, x, y, h, largo * kV), q = lumbre ? parrilla(L, x + lumbre / 2 + 14, t.abajo - 2, lumbre) : null, yc = y + h / 2;
  if (pernos) for (const [a, b] of [[t.arriba - 9, y + 12], [t.abajo + 9, y + h - 12]]) linea(g, x + pernos * kV + E.disco + 7, a, x + pernos * kV + E.disco + 7, b, 'gi-perno');
  // La varilla se pierde en la orilla del dibujo.
  const luz = unico('gi-orilla'), d = crea('linearGradient', { id: luz }, crea('defs', {}, g)); for (const [o, a] of [[0, 0], [1, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, d); recta(g, W - 40, y, 40, h, 'ba-nada', { fill: `url(#${luz})` });
  return { g, G, E, yc, abajo: q ? q.abajo : t.abajo, arriba: t.arriba, cara: V => x + V * kV, mango: V => [x + V * kV + E.cuello + 15, yc], pinta(V, T, f, n) { G({ x, y, w: V * kV, h }, f, T, n); E.en(x + V * kV, yc); if (q) q((T - T0) / (T1 - T0)); }, anda: (f, V, T, seg) => anda(f, T, V * kV, h, seg) };
}

/* ---------- El rectángulo ----------
   De ancho, el volumen, y de alto, la presión, sobre cuadritos de 1 L por 1 atm. Cada lado lleva su valor en el eje, y el número que le estorba se
   quita. «antes» es el del principio, punteado. */
function plano(p, { x, y, kV, kP, VV, PP, V: Vm, P: Pm, celda = [1, 1], nV = 'V (L)', nP = 'P (atm)', dV = litros, dP = v => num(v, 2), antes }) {
  const g = grupo(p), O = grupo(g, x, y), id = unico('gi-trama'), w = celda[0] * kV, h = celda[1] * kP, alto = Pm * kP, largo = Vm * kV;
  traza(crea('pattern', { id, width: r2(w), height: r2(h), patternUnits: 'userSpaceOnUse' }, crea('defs', {}, g)), `M0 0H${r2(w)}M0 0V${r2(h)}`, 'gi-reja');
  const C = ['gi-area', 'ba-nada', 'gi-orilla'].map((c, i) => recta(O, 0, 0, 0, 0, c, i === 1 ? { fill: `url(#${id})` } : {})), A = antes ? recta(O, 0, -antes[1] * kP, antes[0] * kV, antes[1] * kP, 'gi-antes') : null;
  linea(O, 0, 0, largo + 14, 0, 'gi-eje'); linea(O, 0, 0, 0, -alto - 12, 'gi-eje');
  const nv = VV.map(v => { linea(O, v * kV, 0, v * kV, 6, 'gi-eje'); return [v, rotulo(O, v * kV, 24, num(v), NUM), num(v).length * 5.5]; }), np = PP.map(v => { linea(O, 0, -v * kP, -6, -v * kP, 'gi-eje'); return [v, rotulo(O, -11, -v * kP + 6, num(v, 2), NUM, izq)]; });
  if (nV) rotulo(O, largo + 20, 6, nV, 'gi-nombre', der); if (nP) rotulo(O, -4, -alto - 22, nP, 'gi-nombre', der);
  const lv = rotulo(O, 0, 25, '', ACENTO, der), lp = rotulo(O, -10, 0, '', ACENTO, izq), dentro = rotulo(O, 0, 0, '', ACENTO);
  return Object.assign((V, P, dice, { v = 1, p: q = 1 } = {}) => {
    const X = V * kV, Y = P * kP; for (const c of C) pon(c, { y: r2(-Y), width: r2(Math.max(.1, X)), height: r2(Math.max(.1, Y)) });
    escribe(lv, dV(V)); pon(lv, { x: r1(X + 7) }); claro(lv, v); escribe(lp, dP(P)); pon(lp, { y: r1(-Y + 7) }); claro(lp, q);
    const a = String(dV(V)).length * 11.5; for (const [n, t, m] of nv) claro(t, 1 - v * (1 - entre(Math.max(X - n * kV - m, n * kV - X - a - 22), 2, 12))); for (const [n, t] of np) claro(t, 1 - q * (1 - entre(Math.abs(P - n) * kP, 17, 27)));
    escribe(dentro, dice || ''); pon(dentro, { x: r1(X / 2), y: r1(-Y / 2 + 7) });
  }, { g: O, A, esquina: (V, P) => [x + V * kV, y - P * kP] });
}

/* ---------- El termómetro ----------
   Empieza en 0 K: el largo de su columna es la temperatura en kelvin. Acostado o de pie; (x, y) es su cero. */
function termometro(p, { x, y, k, max, marcas, pie, r = 7, lado = 1, dice = String, nombre }) {
  const g = grupo(p, x, y), L = max * k + 9, s = lado; circulo(g, pie ? 0 : -11, pie ? 11 : 0, 13, 'gi-termo'); recta(g, pie ? -r : -8, pie ? -L : -r, pie ? 2 * r : L + 8, pie ? L + 8 : 2 * r, 'gi-termo', { rx: r }); circulo(g, pie ? 0 : -11, pie ? 11 : 0, 9, 'gi-columna');
  const c = recta(g, pie ? -3.4 : -11, pie ? 0 : -3.4, pie ? 6.8 : 0, pie ? 0 : 6.8, 'gi-columna', { rx: 2 });
  const N = marcas.map(m => { const u = m * k; linea(g, pie ? s * r : u, pie ? -u : r, pie ? s * (r + 6) : u, pie ? -u : r + 6, 'gi-eje'); return [m, rotulo(g, pie ? s * (r + 11) : u, pie ? -u + 6 : r + 24, dice(m), NUM, pie ? s > 0 ? der : izq : {})]; });
  if (nombre) rotulo(g, pie ? 0 : L + 12, pie ? -L - 14 : 6, nombre, 'gi-nombre', pie ? {} : der);
  return Object.assign(T => { const u = Math.max(0, T) * k; pon(c, pie ? { y: r2(-u), height: r2(u + 9) } : { width: r2(u + 11) }); }, { g, N, punta: T => pie ? [x, y - T * k] : [x + T * k, y] });
}

/* ---------- Las tres leyes en el cilindro ----------
   Boyle: el émbolo se mueve y la temperatura no cambia; el rectángulo cambia de forma y sigue midiendo 3. Gay-Lussac: dos pernos sujetan el
   émbolo; el termómetro va de pie, junto al rectángulo, porque los dos altos crecen parejo. Charles: el émbolo está libre y la presión es la de
   afuera; el termómetro va acostado, porque los dos anchos crecen parejo: la columna acaba siempre debajo del émbolo. */
const BO = { x: 64, y: 226, kV: 112, kP: 76, c: 3, V0: 3, PARA: [1.5, 2, 3], MIN: 1.2 };
const boyle = {
  inicio: { V: 3, f: [0, 0] },
  final: { V: 1.5 },
  caja: () => [0, 0, 519, 384],
  arma: capa => {
    const { x, y, kV, kP, c, V0, PARA, MIN } = BO, R = plano(capa, { x, y, kV, kP, VV: [1, 2, 3], PP: [1, 2], V: 3, P: 2.5, antes: [3, 1] }), A = aparato(capa, { x, y: y + 45, h: 76, kV, largo: 3.16 }), hilo = traza(capa, null, 'gi-hilo');
    rotulo(capa, x + kV * 1.5, 380, 'T = 300 K, siempre', 'gi-lee');
    const pone = V => ({ V: imana(clamp(r2(V), MIN, V0), PARA, .035) });
    return {
      pinta: ({ V, f }) => { R(V, c / V, 'PV = 3'); A.pinta(V, 300, f); pon(hilo, { d: `M${r1(x + V * kV)} ${y}V${A.arriba}` }); },
      corre: ({ V, f }, seg) => ({ f: A.anda(f, V, 300, seg) }),
      asas: [{ nombre: 'El émbolo', en: ({ V }) => A.mango(V), ...TOMA, zona: { x: -34, y: -44, width: 150, height: 88 }, dicho: ({ V }) => `${litros(V)} y ${atms(c / V)}`, mueve: (e, X) => pone((X - x - A.E.cuello - 15) / kV), pasa: ({ V }, d) => pone(V + d * .1) }]
    };
  },
  guion: { de: () => 3, pone: V => ({ V: r2(V) }), pasos: [[3, 300, 1500], [2, 2200, 2000], [1.5, 1700, 500]] }
};

const GA = { x: 156, y: 206, kV: 92, kP: 82, V: 3, xt: 66 };
const gay = {
  inicio: { T: 300, f: [0, 0] },
  final: { T: 600 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { x, y, kV, kP, V, xt } = GA, k = kP / 300, R = plano(capa, { x, y, kV, kP, VV: [1, 2, 3], PP: [1, 2], V, P: 2, antes: [3, 1], dP: v => num(v, 1) }), A = aparato(capa, { x, y: y + 47, h: 88, kV, largo: 3.16, lumbre: 236, pernos: V }), t = termometro(capa, { x: xt, y, k, max: 640, marcas: [0, 300, 600], pie: true, lado: -1 }), hilo = traza(capa, null, 'gi-hilo'), lt = rotulo(capa, xt - 18, 0, '', ACENTO, izq);
    rotulo(capa, xt - 12, y - 2 * kP - 22, 'T (K)', 'gi-nombre', izq); const lee = rotulo(capa, 508, 418, '', 'gi-lee', izq), gc = rotulo(capa, 508, 446, '', 'gi-nombre', izq);
    const pone = T => ({ T: imana(clamp(Math.round(T), 300, 600), [300, 450, 600], 7) });
    return {
      pinta: ({ T, f }) => { R(V, T / 300, '', { v: 0 }); A.pinta(V, T, f); t(T); const h = y - T * k; pon(hilo, { d: `M${xt + 14} ${r1(h)}H${x - 46}` }); escribe(lt, String(T)); pon(lt, { y: r1(h + 7) }); for (const [n, q] of t.N) claro(q, entre(Math.abs(T - n) * k, 17, 27)); escribe(lee, `T = ${kelvins(T)}`); escribe(gc, grados(T)); },
      corre: ({ T, f }, seg) => ({ f: A.anda(f, V, T, seg) }),
      asas: [{ nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ T }) => `${kelvins(T)} y ${atms(T / 300)}`, mueve: (e, X, Y) => pone((y - Y) / k), pasa: ({ T }, d) => pone(T + d * 15) }]
    };
  },
  guion: { de: () => 300, pone: T => ({ T: Math.round(T) }), pasos: [[300, 300, 1300], [450, 2200, 1700], [600, 2200, 500]] }
};

const CH = { x: 56, y: 146, kV: 92, kP: 104, P: 1 };
const charles = {
  inicio: { T: 300, f: [0, 0] },
  final: { T: 600 },
  caja: () => [0, 0, 519, 448],
  arma: capa => {
    const { x, y, kV, kP, P } = CH, k = kV / 150, R = plano(capa, { x, y, kV, kP, VV: [1, 2, 3, 4], PP: [1], V: 4, P: 1, antes: [2, 1] }), A = aparato(capa, { x, y: y + 47, h: 92, kV, largo: 4.14, lumbre: 240 }), yt = 392, t = termometro(capa, { x, y: yt, k, max: 640, marcas: [0, 150, 300, 450, 600], nombre: 'T (K)' }), hilo = traza(capa, null, 'gi-hilo'), hilo2 = traza(capa, null, 'gi-hilo'), lt = rotulo(capa, 0, yt - 16, '', ACENTO, der);
    const pone = T => ({ T: imana(clamp(Math.round(T), 225, 600), [300, 450, 600], 7) });
    return {
      pinta: ({ T, f }) => { const V = T / 150, X = x + V * kV; R(V, P, '', { p: 0 }); A.pinta(V, T, f); t(T); pon(hilo, { d: `M${r1(X)} ${y}V${A.arriba}` }); pon(hilo2, { d: `M${r1(X)} ${r1(A.E.g.__y || y + 148)}V${yt - 7}` }); escribe(lt, kelvins(T)); pon(lt, { x: r1(X + 8) }); },
      corre: ({ T, f }, seg) => ({ f: A.anda(f, T / 150, T, seg) }),
      asas: [{ nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ T }) => `${kelvins(T)} y ${litros(T / 150)}`, mueve: (e, X) => pone((X - x) / k), pasa: ({ T }, d) => pone(T + d * 15) }]
    };
  },
  guion: { de: () => 300, pone: T => ({ T: Math.round(T) }), pasos: [[300, 300, 1200], [450, 2200, 1500], [600, 2200, 500]] }
};

/* ---------- La ley general ----------
   Se cambian el volumen y la temperatura, y la presión sale sola. Con 300 K son 6 cuadritos y con 400 K, 8: cada 50 K, uno más. */
const GE = { x: 56, y: 218, kV: 56, kP: 44, c: .02 };
const general = {
  inicio: { V: 6, T: 300, f: [0, 0] },
  final: { V: 5, T: 400 },
  caja: () => [0, 0, 519, 460],
  arma: capa => {
    const { x, y, kV, kP, c } = GE, k = .56, R = plano(capa, { x, y, kV, kP, VV: [1, 2, 3, 4, 5, 6], PP: [1, 2, 3, 4], V: 6, P: 4, antes: [6, 1] }), A = aparato(capa, { x, y: y + 46, h: 76, kV, largo: 6.24, lumbre: 206 }), yt = 418, t = termometro(capa, { x, y: yt, k, max: 640, marcas: [0, 150, 300, 450, 600], nombre: 'T (K)' }), hilo = traza(capa, null, 'gi-hilo'), lt = rotulo(capa, 0, yt - 15, '', ACENTO, der);
    const cv = V => ({ V: imana(clamp(r2(V), 3, 6), [3, 4, 5, 6], .06) }), ct = T => ({ T: imana(clamp(Math.round(T), 300, 600), [300, 400, 450, 500, 600], 8) });
    return {
      pinta: ({ V, T, f }) => { const P = c * T / V; R(V, P, num(P * V, 1)); A.pinta(V, T, f); t(T); pon(hilo, { d: `M${r1(x + V * kV)} ${y}V${A.arriba}` }); escribe(lt, kelvins(T)); pon(lt, { x: r1(x + T * k + 14) }); },
      corre: ({ V, T, f }, seg) => ({ f: A.anda(f, V, T, seg) }),
      asas: [
        { nombre: 'El émbolo', en: ({ V }) => A.mango(V), ...TOMA, zona: { x: -30, y: -38, width: 130, height: 76 }, dicho: ({ V, T }) => `${litros(V)}, ${kelvins(T)} y ${atms(c * T / V)}`, mueve: (e, X) => cv((X - x - A.E.cuello - 15) / kV), pasa: ({ V }, d) => cv(V + d * .25) },
        { nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ V, T }) => `${kelvins(T)}, ${litros(V)} y ${atms(c * T / V)}`, mueve: (e, X) => ct((X - x) / k), pasa: ({ T }, d) => ct(T + d * 10) }
      ]
    };
  },
  dice: ({ V, T }) => { const P = c4(.02 * T / V); return { p2: num(P, 2), v2: num(V, 1), t2: String(T), pv: num(.02 * T, 1) }; },
  todos: e => [{ ...e, V: 6, T: 300 }, { ...e, V: 3.7, T: 599 }],
  guion: { de: () => 0, pone: u => ({ V: r2(mezcla(6, 5, clamp(u, 0, 1))), T: Math.round(mezcla(300, 400, clamp(u - 1, 0, 1))) }), pasos: [[0, 300, 1100], [1, 1600, 1100], [2, 2000, 500]] }
};
const c4 = v => Math.round(v * 1e4) / 1e4;

/* ---------- El globo ----------
   Las partículas de adentro van en línea recta hasta el hule y rebotan con el mismo ángulo. Cada choque empuja el hule hacia afuera: ésa es la
   presión. «HULE»: a cuánto queda del centro, cada diez grados, medido en la ilustración. */
const HULE = [201.5, 201.1, 200, 198.5, 196.3, 194.4, 192.2, 190.5, 189.6, 190.3, 191.5, 193.3, 195.2, 196.9, 198.4, 199.8, 201.4, 201.8, 201.7, 201.1, 200.3, 200.3, 201.5, 204.5, 208.1, 211.2, 217, 220.8, 217, 211.6, 211.8, 209.1, 205.6, 203.4, 202.4, 201.9], GL = { cx: 209.5, cy: 322, k: .8, N: 36, v: 105, r: 5.2, DURA: 240, MARCA: .42 };
const hule = a => { const u = ((a / TAU * 36) % 36 + 36) % 36, i = Math.floor(u); return mezcla(HULE[i], HULE[(i + 1) % 36], u - i); };
const globo = {
  inicio: { t: 6 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { cx, cy, k, N, v, r, DURA, MARCA } = GL, X = 519 / 2, Y = 6 + cy * k, a = azar(11), g = grupo(capa, X, Y, 'gi-papel'); ilustra(capa, 'coulomb-globo', X - cx * k, 6, 419 * k); capa.append(g);
    // Un rebote tras otro, conforme hacen falta: [cuándo, x, y, vx, vy], con el centro del globo en (0, 0).
    const fuera = (x, y) => Math.hypot(x, y) - hule(Math.atan2(y, x)) * k + r, B = Array.from({ length: N }, (_, i) => { const q = TAU * a(), d = 165 * k * Math.sqrt((i + .5) / N), b = TAU * i * .618034, w = v * [.55, .8, .95, 1.1, 1.3, 1.6][i % 6]; return [[0, d * Math.cos(b), d * Math.sin(b), w * Math.cos(q), w * Math.sin(q)]]; });
    const rebote = ([t, x, y, p, q]) => {
      const s = Math.hypot(p, q), paso = 3 / s; let u = paso; while (fuera(x + p * u, y + q * u) < 0) u += paso; let l = u - paso; for (let j = 0; j < 18; j++) { const m = (l + u) / 2; if (fuera(x + p * m, y + q * m) < 0) l = m; else u = m; }
      const X = x + p * l, Y = y + q * l, e = .5; let nx = fuera(X + e, Y) - fuera(X - e, Y), ny = fuera(X, Y + e) - fuera(X, Y - e); const n = Math.hypot(nx, ny); nx /= n; ny /= n; const c = 2 * (p * nx + q * ny); return [t + l, X, Y, p - c * nx, q - c * ny, nx, ny, Math.abs(c) / 2];
    };
    const flechas = B.map(() => flecha(g, 'tz-flecha gi-empuja', 11)), bolas = B.map((_, i) => circulo(g, 0, 0, r * [.85, 1, 1.12][i % 3], 'gi-bola', { opacity: [.62, .82, 1][i % 3] })), va_ = B.map(() => 0);
    return {
      pinta: ({ t }) => {
        claro(g, seVe(t, DURA, .5) || (t < 7 ? 1 : 0));
        B.forEach((L, i) => {
          let j = va_[i]; if (L[j][0] > t) j = 0; while (true) { if (!L[j + 1]) L.push(rebote(L[j])); if (L[j + 1][0] > t) break; j++; } va_[i] = j;
          const [t0, x, y, p, q, nx, ny, f] = L[j], u = t - t0; pon(bolas[i], { cx: r2(x + p * u), cy: r2(y + q * u) });
          const w = u / MARCA, si = nx != null && w < 1, d = r + 5 + 7 * Math.min(1, w * 3), l = 8 + f * .13; ver(flechas[i].g, si); if (si) { flechas[i](x + nx * d, y + ny * d, x + nx * (d + l), y + ny * (d + l)); pon(flechas[i].g, { opacity: r2(1 - w * w) }); }
        });
      },
      corre: vuelve(DURA)
    };
  }
};

/* ---------- Cambiar el volumen o la temperatura ----------
   El manómetro se dibuja con código sobre su carátula lisa: de 0 a «max», en tres cuartos de vuelta. */
function manometro(p, cx, cy, R, { max, cada, sub, dice = v => num(v), uno = 'atm', salta = 1, letra = '' }) {
  const n = 'gases-manometro', I = IL[n], g = grupo(p, 0, 0, 'gi-mano'), k = I ? R / I.r : 1; if (I) ilustra(g, n, cx - I.c[0] * k, cy - I.c[1] * k, I.de[0] * k); else { recta(g, cx - 8, cy + R, 16, R * .5, 'gi-vidrio'); circulo(g, cx, cy, R + 6, 'gi-termo'); }
  const a = v => (v / max * 270 - 135) / GR, rayo = (v, r) => [cx + r * R * Math.sin(a(v)), cy - r * R * Math.cos(a(v))];
  for (let i = 0; i <= Math.round(max / sub); i++) { const v = i * sub, m = Math.abs(v / cada - Math.round(v / cada)) < 1e-6, [x0, y0] = rayo(v, m ? .8 : .86), [x1, y1] = rayo(v, .95); linea(g, r2(x0), r2(y0), r2(x1), r2(y1), m ? 'gi-raya gi-raya--m' : 'gi-raya'); }
  if (uno) rotulo(g, cx, r1(cy + R * (letra ? .84 : .8)), uno, 'gi-caratula ' + letra); const A = traza(g, null, 'gi-aguja'); circulo(g, cx, cy, R * .085, 'gi-aguja'); for (let v = 0; v <= max; v += cada * salta) { const [x, y] = rayo(v, .6); rotulo(g, r1(x), r1(y + (letra ? 5 : 7)), dice(v), 'gi-caratula ' + letra); }
  return Object.assign(v => { const q = a(clamp(v, 0, max * 1.02)), s = Math.sin(q), c = Math.cos(q), w = R * .045; pon(A, { d: `M${r2(cx + s * R * .8)} ${r2(cy - c * R * .8)}L${r2(cx + c * w - s * R * .2)} ${r2(cy + s * w + c * R * .2)}L${r2(cx - c * w - s * R * .2)} ${r2(cy - s * w + c * R * .2)}Z` }); }, { g, pie: I ? cy + (I.pie[1] - I.c[1]) * k : cy + R * 1.5 });
}
const CA = { x: 56, kV: 104, R: 68, cx: 142, cy: 87 };
const cambia = {
  inicio: { V: 3, T: 300, f: [0, 0] },
  final: { V: 2, T: 450 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { x, kV, R, cx, cy } = CA, M = manometro(capa, cx, cy, R, { max: 4, cada: 1, sub: .25 }), y = M.pie + PARED - 2, A = aparato(capa, { x, y, h: 88, kV, largo: 3.16, lumbre: 226 }), yt = A.abajo + 17, k = .52, t = termometro(capa, { x, y: yt, k, max: 640, marcas: [0, 150, 300, 450, 600], nombre: 'T (K)' }); capa.prepend(M.g); capa.append(M.g);
    const L = [54, 100, 140].map((q, i) => rotulo(capa, 300, q, '', i ? 'gi-lee' : 'gi-presion', der)), cv = V => ({ V: imana(clamp(r2(V), 1.5, 3), [1.5, 2, 3], .05) }), ct = T => ({ T: imana(clamp(Math.round(T), 300, 600), [300, 450, 600], 9) });
    return {
      pinta: ({ V, T, f }) => { const P = T / 100 / V; A.pinta(V, T, f); M(P); t(T); escribe(L[0], `P = ${atms(P, 1)}`); escribe(L[1], `V = ${litros(V)}`); escribe(L[2], `T = ${kelvins(T)}`); },
      corre: ({ V, T, f }, seg) => ({ f: A.anda(f, V, T, seg) }),
      asas: [
        { nombre: 'El émbolo', en: ({ V }) => A.mango(V), ...TOMA, zona: { x: -34, y: -44, width: 150, height: 88 }, dicho: ({ V, T }) => `${litros(V)}: ${atms(T / 100 / V, 1)}`, mueve: (e, X) => cv((X - x - A.E.cuello - 15) / kV), pasa: ({ V }, d) => cv(V + d * .1) },
        { nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ V, T }) => `${kelvins(T)}: ${atms(T / 100 / V, 1)}`, mueve: (e, X) => ct((X - x) / k), pasa: ({ T }, d) => ct(T + d * 15) }
      ]
    };
  },
  guion: { de: () => 0, pone: u => ({ V: r2(u < 1 ? mezcla(3, 2, u) : u < 2 ? mezcla(2, 3, u - 1) : 3), T: Math.round(mezcla(300, 450, clamp(u - 2, 0, 1))) }), pasos: [[0, 200, 900], [1, 1900, 1500], [2, 1500, 700], [3, 2200, 500]] }
};

/* ---------- Las letras, cada una en su lugar ---------- */
const letras = {
  inicio: { f: [0, 0] },
  caja: () => [0, 0, 519, 452],
  arma: capa => {
    const x = 84, y = 152, kV = 112, kP = 112, V = 3, G = grupo(capa), R = plano(G, { x, y, kV, kP, VV: [], PP: [], V: 3, P: 1, nV: '', nP: '' }), A = aparato(capa, { x, y: y + 58, h: 100, kV, largo: 3.16, lumbre: 240 }), yt = A.abajo + 20, t = termometro(capa, { x, y: yt, k: .56, max: 640, marcas: [] });
    R(V, 1, '', { v: 0, p: 0 }); t(300); const c = cota(capa, { dx: 14, lado: -1, letra: 'gi-letra' }); c(x - 18, y - kP, x - 18, y, 'P'); const d = cota(capa, { letra: 'gi-letra' }); d(x, y + 24, x + V * kV, y + 24, ''); const v = rotulo(capa, x + V * kV / 2, y + 36, 'V', 'gi-letra gi-letra--raya'), n = rotulo(capa, x + V * kV / 2, y + 120, 'n', 'gi-letra gi-letra--raya'), T = rotulo(capa, x + 640 * .56 + 22, yt + 13, 'T', 'gi-letra', der); void v; void n; void T;
    return { pinta: ({ f }) => { A.pinta(V, 300, f); t(300); }, corre: ({ f }, seg) => ({ f: A.anda(f, V, 300, seg) }) };
  }
};

/* ---------- La temperatura es la energía ----------
   Cada partícula lleva su estela: es más larga si va más rápido. La barra es el promedio de la energía cinética de todas, y mide siempre lo que la
   columna del termómetro. */
const EN = { x: 48, k: .6, V: 3, kV: 120, y: 24, h: 170 };
const energia = {
  inicio: { T: 300, f: [0, 0] },
  final: { T: 600 },
  caja: () => [0, 0, 519, 436],
  arma: capa => {
    const { x, k, V, kV, y, h } = EN, A = aparato(capa, { x, y, h, kV, largo: 3.12, lumbre: 260, pernos: V, estela: .13, marca: 0, r: 6, T0: 150 }), yt = A.abajo + 42, t = termometro(capa, { x, y: yt, k, max: 640, marcas: [0, 150, 300, 450, 600], nombre: 'T (K)' }), yb = yt + 42, b = recta(capa, x, yb, 0, 24, 'gi-barra'), hilo = traza(capa, null, 'gi-hilo'), lt = rotulo(capa, 0, yt - 17, '', ACENTO, der); rotulo(capa, x, yb + 50, 'energía cinética promedio', 'gi-lee', der);
    const pone = T => ({ T: imana(clamp(Math.round(T), 75, 600), [150, 300, 450, 600], 7) });
    return {
      pinta: ({ T, f }) => { A.pinta(V, T, f); t(T); pon(b, { width: r2(T * k) }); pon(hilo, { d: `M${r1(x + T * k)} ${yt + 8}V${yb}` }); escribe(lt, kelvins(T)); pon(lt, { x: r1(x + T * k + 14) }); for (const [n, q] of t.N) claro(q, entre(Math.abs(T - n) * k, 14, 30)); },
      corre: ({ T, f }, seg) => ({ f: A.anda(f, V, T, seg) }),
      asas: [{ nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ T }) => kelvins(T), mueve: (e, X) => pone((X - x) / k), pasa: ({ T }, d) => pone(T + d * 15) }]
    };
  },
  guion: { de: () => 300, pone: T => ({ T: Math.round(T) }), pasos: [[300, 300, 1500], [600, 2600, 2200], [150, 2800, 500]] }
};

/* ---------- El gas ideal ----------
   Nueve partículas en una ventana, separadas unas diez veces su tamaño. Van en línea recta porque no se atraen, y cuando chocan de frente se
   pasan su velocidad: la barra de abajo reparte la energía de cada una y su largo no cambia. Cada choque se calcula exacto. */
const ID = { W: 519, H: 236, N: 9, r: 6, DURA: 60, SEM: 5 };
const ideal = {
  inicio: { t: .8 },
  caja: () => [0, 0, 519, 382],
  arma: capa => {
    const { W, H, N, r, DURA, SEM } = ID, m = 3, a = azar(SEM), x0 = m + r, x1 = W - m - r, y0 = m + r, y1 = H - m - r; recta(capa, m, m, W - 2 * m, H - 2 * m, 'gi-ventana', { rx: 6 });
    let S = []; for (let i = 0; i < N; i++) { const g = TAU * a(), v = 55 + 85 * a(); S.push([x0 + (x1 - x0) * ((i % 3) + .25 + .5 * a()) / 3, y0 + (y1 - y0) * (Math.floor(i / 3) + .25 + .5 * a()) / 3, v * Math.cos(g), v * Math.sin(g)]); }
    const EV = [{ t: 0, S, par: null }]; let t = 0;
    while (t < DURA) {
      let q = 1e9, c = null;
      S.forEach(([x, y, p, w], i) => { for (const [pos, vel, l0, l1, eje] of [[x, p, x0, x1, 2], [y, w, y0, y1, 3]]) if (vel) { const u = ((vel > 0 ? l1 : l0) - pos) / vel; if (u < q) { q = Math.max(u, 0); c = [i, eje]; } } for (let j = 0; j < i; j++) { const dx = x - S[j][0], dy = y - S[j][1], dp = p - S[j][2], dw = w - S[j][3], b = dx * dp + dy * dw; if (b >= 0) continue; const v2 = dp * dp + dw * dw, d = b * b - v2 * (dx * dx + dy * dy - 4 * r * r); if (d < 0) continue; const u = (-b - Math.sqrt(d)) / v2; if (u > 1e-9 && u < q) { q = u; c = [i, j, true]; } } });
      t += q; S = S.map(([x, y, p, w]) => [x + p * q, y + w * q, p, w]); let par = null;
      if (c[2]) { const [i, j] = c, A = S[i], B = S[j], nx = (A[0] - B[0]) / (2 * r), ny = (A[1] - B[1]) / (2 * r), k = (A[2] - B[2]) * nx + (A[3] - B[3]) * ny; A[2] -= k * nx; A[3] -= k * ny; B[2] += k * nx; B[3] += k * ny; par = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; } else S[c[0]][c[1]] *= -1;
      EV.push({ t, S, par });
    }
    const C = EV.filter(e => e.par), anillo = circulo(capa, 0, 0, 0, 'gi-anillo'), F = S.map(() => flecha(capa, 'tz-flecha tz-flecha--neutra tz-flecha--fina', 11)), bolas = S.map(() => circulo(capa, 0, 0, r, 'gi-bola')), en = e => { const q = e.S.map(([, , p, w]) => p * p + w * w), s = q.reduce((a, b) => a + b, 0); return q.map(v => v / s); };
    // Abajo: diez veces su tamaño, y la energía de todas.
    const yd = H + 28, D = 2 * r; for (let i = 0; i <= 10; i++) circulo(capa, r + 4 + i * D, yd, i % 10 ? r - .8 : r, i % 10 ? 'gi-hueca' : 'gi-bola'); rotulo(capa, r + 4 + 10 * D + 20, yd + 7, '≈ 10 veces su tamaño', '', der);
    const B = barra(capa, N, 26), yb = yd + 32; rotulo(capa, 3, yb + 54, 'la energía de las nueve: el total no cambia', '', der);
    let j = 0;
    return {
      pinta: ({ t }) => {
        if (EV[j].t > t) j = 0; while (EV[j + 1] && EV[j + 1].t <= t) j++; const e = EV[j], u = t - e.t, o = seVe(t, DURA, .5); e.S.forEach(([x, y, p, w], i) => { const X = x + p * u, Y = y + w * u; pon(bolas[i], { cx: r2(X), cy: r2(Y), opacity: r2(o) }); F[i](X, Y, X + p * .38, Y + w * .38); claro(F[i].g, o); });
        let c = null; for (const q of C) if (q.t <= t) c = q; const w = c ? (t - c.t) / .5 : 2; ver(anillo, w < 1); if (w < 1) pon(anillo, { cx: r2(c.par[0]), cy: r2(c.par[1]), r: r2(9 + 20 * w), opacity: r2(1 - w) });
        let i = c ? C.indexOf(c) : -1; const ya = en(c || EV[0]), era = en(i > 0 ? C[i - 1] : EV[0]), z = c ? va(t, c.t, c.t + .35) : 1; B(3, yb, ya.map((v, n) => [mezcla(era[n], v, z) * (W - 6), n % 2 ? 'b' : 'a']));
      },
      corre: vuelve(DURA)
    };
  }
};

/* ---------- Los golpes, uno por uno ----------
   La tira guarda los últimos segundos de un manómetro conectado al émbolo: cada golpe la sube de un jalón, más si pegó más fuerte, y luego baja
   poco a poco. Por eso tiembla alrededor de la raya, que es la presión. Abajo, una marca por cada golpe. */
const GO = { x: 56, y: 22, h: 80, kV: 116, N: 48, SEG: 4.6, TAU: 1, X1: 500, Y: 392, kP: 46 };
const NUBE = nube(GO.N, 3), golpea = (a, b, T) => { const L = []; for (const q of NUBE) { const p0 = q.p[0] + q.v[0] * a, p1 = q.p[0] + q.v[0] * b, lo = Math.min(p0, p1), hi = Math.max(p0, p1); for (let n = Math.ceil((lo - 1) / 2) * 2 + 1; n <= hi; n += 2) if (n > lo) L.push([0, r2(Math.abs(q.v[0]) * Math.sqrt(T / 300))]); } return L; };
const avanzaGolpes = ({ V, T, f, h }, seg) => { const n = anda(f, T, V * GO.kV, GO.h, seg), tope = GO.SEG + 3.5 * GO.TAU; return { f: n, h: [...h.map(([t, s]) => [Math.round((t + seg) * 1e3) / 1e3, s]).filter(q => q[0] < tope), ...golpea(f[0], n[0], T)] }; };
const choques = {
  inicio: () => { let e = { V: 3, T: 300, f: [0, 0], h: [] }; for (let i = 0; i < 330; i++) e = { ...e, ...avanzaGolpes(e, .025) }; return e; },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { x, y, h, kV, N, SEG, TAU: D, X1, Y, kP } = GO, A = aparato(capa, { x, y, h, kV, largo: 3.14, N, r: 4.6 }), yt = A.abajo + 26, k = .58, t = termometro(capa, { x, y: yt, k, max: 640, marcas: [0, 150, 300, 450, 600], nombre: 'T (K)' });
    recta(capa, x, Y - 4.2 * kP, X1 - x, 4.2 * kP, 'gi-tira'); const m = linea(capa, x, 0, X1, 0, 'gi-media'), G = traza(capa, null, 'gi-traza'), M = traza(capa, null, 'gi-golpes'), lp = rotulo(capa, X1 - 6, 0, '', 'gi-lee gi-lee--acento', izq), uno = N * VEL * D / (6 * kV), px = s => X1 - s / SEG * (X1 - x);
    linea(capa, x, Y, X1 + 12, Y, 'gi-eje'); linea(capa, x, Y, x, Y - 4.2 * kP - 6, 'gi-eje'); for (const v of [1, 2, 3, 4]) { linea(capa, x - 6, Y - v * kP, x, Y - v * kP, 'gi-eje'); rotulo(capa, x - 11, Y - v * kP + 6, String(v), NUM, izq); }
    rotulo(capa, x, Y + 52, 'cada golpe contra el émbolo', '', der); rotulo(capa, X1 + 14, Y + 52, 'tiempo', 'gi-nombre', izq);
    const cv = V => ({ V: imana(clamp(r2(V), 1.5, 3), [1.5, 2, 3], .05) }), ct = T => ({ T: imana(clamp(Math.round(T), 150, 600), [150, 300, 450, 600], 9) });
    return {
      pinta: ({ V, T, f, h: L }) => {
        const P = T / 100 / V, S = [...L].sort((a, b) => b[0] - a[0]), Q = []; let v = 0, u = SEG + 3.5 * D;
        for (const [s, w] of [...S, [0, 0]]) { for (let z = Math.min(u, SEG) - .04; z > s; z -= .04) Q.push([px(z), v * Math.exp((z - u) / D)]); v *= Math.exp((s - u) / D); u = s; if (s <= SEG) { Q.push([px(s), v]); if (w) Q.push([px(s), v + w]); } v += w; }
        A.pinta(V, T, f); t(T); pon(G, { d: Q.length ? 'M' + Q.map(([a, b]) => `${r1(a)} ${r1(Y - Math.min(4.2, b / uno) * kP)}`).join('L') : null }); pon(M, { d: S.filter(q => q[0] <= SEG).map(([s, w]) => `M${r1(px(s))} ${Y + 5}v${r1(4 + Math.min(20, w * 8))}`).join('') || null });
        pon(m, { y1: r2(Y - P * kP), y2: r2(Y - P * kP) }); escribe(lp, `P = ${atms(P, 1)}`); pon(lp, { y: r1(Y - P * kP - (P > 3.4 ? -28 : 44)) });
      },
      corre: (e, seg) => avanzaGolpes(e, seg),
      asas: [
        { nombre: 'El émbolo', en: ({ V }) => A.mango(V), ...TOMA, zona: { x: -34, y: -42, width: 150, height: 84 }, dicho: ({ V, T }) => `${litros(V)}: ${atms(T / 100 / V, 1)}`, mueve: (e, X) => cv((X - x - A.E.cuello - 15) / kV), pasa: ({ V }, d) => cv(V + d * .1) },
        { nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ V, T }) => `${kelvins(T)}: ${atms(T / 100 / V, 1)}`, mueve: (e, X) => ct((X - x) / k), pasa: ({ T }, d) => ct(T + d * 15) }
      ]
    };
  },
  guion: { de: () => 0, pone: u => ({ V: r2(u < 1 ? mezcla(3, 1.5, u) : u < 2 ? mezcla(1.5, 3, u - 1) : 3), T: Math.round(mezcla(300, 600, clamp(u - 2, 0, 1))) }), pasos: [[0, 200, 2400], [1, 1800, 4600], [2, 1500, 3000], [3, 2200, 500]] }
};

/* ---------- Las dos escalas ----------
   Un termómetro con los grados Celsius de un lado y los kelvin del otro, y junto un gas a esa temperatura. En 0 K, que son −273 °C, las partículas
   ya no se mueven. */
function dosEscalas(p, { x, y, k, max, marcas }) {
  const t = termometro(p, { x, y, k, max, marcas, pie: true }), C = marcas.map(m => { linea(p, x - 13, y - m * k, x - 7, y - m * k, 'gi-eje'); return rotulo(p, x - 18, y - m * k + 6, String(m - 273), NUM, izq); }), a = rotulo(p, x - 18, 0, '', ACENTO, izq), b = rotulo(p, x + 18, 0, '', ACENTO, der), T0 = y - max * k - 26;
  rotulo(p, x - 18, T0, '°C', 'gi-lee', izq); rotulo(p, x + 18, T0, 'K', 'gi-lee', der);
  return Object.assign(T => { const h = y - T * k + 7; t(T); escribe(a, grados(T)); escribe(b, kelvins(T)); pon(a, { y: r1(h) }); pon(b, { y: r1(h) }); marcas.forEach((m, i) => { const o = entre(Math.abs(T - m) * k, 17, 25); claro(C[i], o); claro(t.N[i][1], o); }); }, { punta: t.punta, k });
}
const DE = { doble: { k: .58, max: 640, T: 300, lim: [0, 600], para: [0, 273, 300, 600] }, cero: { k: .93, max: 398, T: 300, lim: [0, 373], para: [0, 273, 300, 373] } };
const kelvin = {
  inicio: ({ ver: v = 'doble' }) => ({ ver: v, T: 300, f: [0, 0] }),
  final: ({ ver: v }) => ({ T: v === 'cero' ? 0 : 600 }),
  caja: () => [0, 0, 519, 463],
  arma: (capa, e0) => {
    const { k, max, lim, para } = DE[e0.ver], x = 122, y = 428, Q = { x: 266, y: 150, w: 244, h: 278 }, t = dosEscalas(capa, { x, y, k, max, marcas: [0, 273, 373] }); recta(capa, Q.x - 3, Q.y - 3, Q.w + 6, Q.h + 6, 'gi-ventana', { rx: 6 });
    const G = gas(capa, 26, { semilla: 4, r: 6, marca: 0, estela: .14 }), antes = traza(capa, `M${x - 40} ${r1(y - 300 * k)}H${x + 40}`, 'gi-hilo'); capa.prepend(antes); if (e0.ver === 'cero') ver(antes, false);
    const pone = T => ({ T: imana(clamp(Math.round(T), ...lim), para, 5 / k) });
    return {
      pinta: ({ T, f }) => { t(T); G(Q, f, T); },
      corre: ({ T, f }, seg) => T > 0 ? { f: anda(f, T, Q.w, Q.h, seg) } : null,
      asas: [{ nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ T }) => `${grados(T)}, ${kelvins(T)}`, mueve: (e, X, Y) => pone((y - Y) / k), pasa: ({ T }, d) => pone(T + d * 10) }]
    };
  },
  dice: ({ T }) => ({ k: `${num(T - 273, 0)} + 273 = ${kelvins(T)}` }),
  todos: e => [{ ...e, T: 163 }, { ...e, T: 600 }],
  guion: { de: () => 0, pone: (u, { ver: v }) => ({ T: Math.round(v === 'cero' ? mezcla(300, 0, u) : mezcla(300, 600, u)) }), pasos: [[0, 300, 1400], [1, 3000, 500]] }
};
// Dos gases quietos en su temperatura: a 0 °C las partículas se siguen moviendo; en 0 K, no.
const ceros = {
  inicio: { f: [0, 0] },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const x = 122, y = 392, k = 1.02, t = dosEscalas(capa, { x, y, k, max: 300, marcas: [] }), C = [[273, 48], [0, 326]].map(([T, q]) => { const Q = { x: 268, y: q, w: 240, h: 130 }; recta(capa, Q.x - 3, Q.y - 3, Q.w + 6, Q.h + 6, 'gi-ventana', { rx: 6 }); const h = y - T * k; traza(capa, `M${x + 84} ${r1(h)}H${Q.x - 8}`, 'gi-hilo'); return [T, Q, gas(capa, 16, { semilla: 4, r: 6, marca: 0, estela: .14 })]; });
    t(273); linea(capa, x - 13, y, x - 7, y, 'gi-eje'); linea(capa, x + 7, y, x + 13, y, 'gi-eje'); rotulo(capa, x - 18, y + 7, '−273 °C', ACENTO, izq); rotulo(capa, x + 18, y + 7, '0 K', ACENTO, der);
    return { pinta: ({ f }) => C.forEach(([T, Q, G]) => G(Q, T ? f : [0, 0], T)), corre: ({ f }, seg) => ({ f: anda(f, 273, 240, 130, seg) }) };
  }
};
/* De 27 °C a 54 °C: las columnas empiezan en 0 K, así que su alto es la energía. La tercera sí es el doble. */
const columnas = {
  inicio: { T: 300 },
  final: { T: 327 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const y = 404, k = .59, w = 92, X = [66, 226, 402]; linea(capa, 6, y, 513, y, 'gi-eje');
    const c = X.map((x, i) => recta(capa, x - w / 2, 0, w, 0, i === 2 ? 'gi-antes' : 'gi-barra')), mas = recta(capa, X[1] - w / 2, 0, w, 0, 'gi-mas'), a = X.map((x, i) => rotulo(capa, x, 0, '', i === 2 ? '' : 'gi-lee gi-lee--acento')), b = X.map((x, i) => rotulo(capa, x, y + 32, i === 2 ? '327 °C' : '27 °C', 'gi-lee')); rotulo(capa, X[2], y - 180, 'el doble', '');
    traza(capa, `M${X[0] + w / 2} ${r1(y - 300 * k)}H${X[1] + w / 2}`, 'gi-hilo');
    return { pinta: ({ T }) => { [300, T, 600].forEach((q, i) => { pon(c[i], { y: r2(y - q * k), height: r2(q * k) }); escribe(a[i], kelvins(q)); pon(a[i], { y: r1(y - q * k - 13) }); }); pon(mas, { y: r2(y - T * k), height: r2((T - 300) * k) }); escribe(b[1], grados(T)); } };
  },
  guion: { de: () => 300, pone: T => ({ T: Math.round(T) }), pasos: [[300, 400, 900], [327, 1500, 300]] }
};

/* ---------- Seis cuadritos ----------
   Cada cuadrito es 1 L por 1 atm. Con la misma temperatura siempre son seis: en una fila, en dos, en tres o en seis. «LUGAR»: en qué columna y en qué
   fila va cada uno en cada acomodo. Se suben y luego se recorren, así ninguno pasa encima de otro. */
const SE = { x: 60, y: 350, k: 52, VS: [6, 3, 2, 1] };
const LUGAR = [
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]],
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [1, 2], [0, 1], [1, 1], [0, 2]],
  [[0, 0], [0, 5], [0, 3], [0, 1], [0, 4], [0, 2]]
];
// Cuándo sube y cuándo se recorre cada uno, de un acomodo al otro: primero los de arriba.
const TURNO = [{ 3: [0, .45, .35, 1], 4: [0, .45, .35, 1], 5: [0, .45, .35, 1] }, { 5: [0, .3, .25, .6], 2: [.35, .7, .65, 1] }, { 2: [0, .2, .15, .4], 4: [.25, .5, .45, .72], 1: [.55, .85, .8, 1] }];
const seis = {
  inicio: { k: 0, a: 0, f: [0, 0] },
  final: { k: 2, a: 2 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const { x, y, k: K, VS } = SE, O = grupo(capa, x, y), L = 6 * K, A = aparato(capa, { x, y: y + 45, h: 58, kV: K, largo: 6.24, r: 4.4 }), hilo = traza(capa, null, 'gi-hilo');
    linea(O, 0, 0, L + 14, 0, 'gi-eje'); linea(O, 0, 0, 0, -L - 12, 'gi-eje'); rotulo(O, L + 20, 6, 'V (L)', 'gi-nombre', der); rotulo(O, 14, -L - 4, 'P (atm)', 'gi-nombre', der); for (let i = 1; i <= 6; i++) { linea(O, i * K, 0, i * K, 6, 'gi-eje'); linea(O, 0, -i * K, -6, -i * K, 'gi-eje'); }
    const T = LUGAR[0].map(() => { const g = grupo(O); recta(g, 1.4, 1.4 - K, K - 2.8, K - 2.8, 'gi-ficha'); return g; }), nv = VS.map(v => rotulo(O, v * K + 8, 25, String(v), ACENTO, der)), np = VS.map(v => rotulo(O, -12, -6 / v * K + 7, String(6 / v), ACENTO, izq));
    const V = k => { const i = Math.min(2, Math.floor(k)), u = k - i; return mezcla(VS[i], VS[i + 1], blandito(u)); }, cual = v => VS.reduce((a, q, i) => Math.abs(q - v) < Math.abs(VS[a] - v) ? i : a, 0);
    return {
      pinta: ({ k, f }) => {
        const i = Math.min(2, Math.floor(k)), u = k - i, v = V(k); A.pinta(v, 300, f); pon(hilo, { d: `M${r1(x + v * K)} ${y}V${A.arriba}` });
        T.forEach((g, j) => { const [a, b] = LUGAR[i][j], [c, d] = LUGAR[i + 1][j], [s0, s1, h0, h1] = TURNO[i][j] || [0, 1, 0, 1], s = tramo(u, s0, s1), h = tramo(u, h0, h1); lleva(g, mezcla(a, c, h) * K, -mezcla(b, d, s) * K); });
        VS.forEach((_, n) => { const o = clamp(1 - Math.abs(k - n) * 4, 0, 1); claro(nv[n], o); claro(np[n], o); });
      },
      corre: ({ k, a, f }, seg) => ({ f: A.anda(f, V(k), 300, seg), ...(k !== a ? { k: r5(a > k ? Math.min(a, k + seg * .46) : Math.max(a, k - seg * .46)) } : {}) }),
      asas: [{ nombre: 'El émbolo', en: ({ k }) => A.mango(V(k)), ...TOMA, zona: { x: -30, y: -30, width: 130, height: 60 }, dicho: ({ a }) => `${VS[a]} L y ${6 / VS[a]} atm`, mueve: (e, X) => ({ a: cual((X - x - A.E.cuello - 15) / K) }), pasa: ({ a }, d) => ({ a: clamp(a - Math.sign(d), 0, 3) }) }]
    };
  },
  guion: { de: () => 0, pone: a => ({ a: Math.round(a) }), pasos: [[0, 0, 1300], [1, 10, 3000], [2, 10, 3000], [3, 10, 2600]] }
};
const blandito = u => u * u * (3 - 2 * u), tramo = (t, a, b) => blandito(clamp((t - a) / (b - a), 0, 1));

/* ---------- La hipérbola ----------
   La esquina del rectángulo de 3 atm·L corre sobre PV = 3. La raya que la toca tiene la pendiente que da la derivación implícita: −P/V. */
const HI = { x: 58, y: 404, kV: 64, kP: 86, c: 3 };
const hiperbola = {
  inicio: { V: 1.5 },
  final: { V: 2 },
  caja: () => [0, 0, 519, 440],
  arma: capa => {
    const { x, y, kV, kP, c } = HI, R = plano(capa, { x, y, kV, kP, VV: [1, 2, 3, 4, 5, 6], PP: [1, 2, 3, 4], V: 6.1, P: 4.1 }), P = []; for (let v = .75; v <= 6.12; v += .05) P.push([x + v * kV, y - c / v * kP]); traza(capa, camino(...P), 'gi-curva'); const t = traza(capa, null, 'gi-tangente'), l = rotulo(capa, 0, 0, '', '', der), n = rotulo(capa, x + 6 * kV, y - .5 * kP - 18, 'PV = 3', ACENTO), TOPE = 519 - 136;
    const pone = V => ({ V: imana(clamp(r2(V), .75, 6), [.75, 1, 1.5, 2, 3, 6], .035) });
    return {
      pinta: ({ V }) => { const Q = c / V, [X, Y] = R.esquina(V, Q), s = c / (V * V) * kP / kV, w = 92 / Math.hypot(1, s), z = Math.min(w, (Y - 62) / s); R(V, Q); pon(t, { d: `M${r1(X - z)} ${r1(Y - s * z)}L${r1(X + w)} ${r1(Y + s * w)}` }); escribe(l, `−P/V = ${num(-Q / V, 2)}`); const pasa = Math.max(0, X + 24 - TOPE); pon(l, { x: r1(X + 24 - pasa), y: r1(Y - 12 - Math.min(15, pasa * .7)) }); claro(n, 1 - entre(V, 2.9, 3.4)); },
      asas: [{ nombre: 'La esquina', en: ({ V }) => R.esquina(V, c / V), ...TOMA, dicho: ({ V }) => `${num(V, 2)} L y ${atms(c / V)}`, mueve: (e, X, Y) => { const a = (X - x) / kV, b = (y - Y) / kP; let m = 1e9, z = e.V; for (let v = .75; v <= 6; v += .01) { const d = Math.hypot((v - a) * kV, (c / v - b) * kP); if (d < m) { m = d; z = v; } } return pone(z); }, pasa: ({ V }, d) => pone(V + d * .1) }]
    };
  },
  guion: { de: () => 1.5, pone: V => ({ V: r2(V) }), pasos: [[1.5, 300, 900], [.9, 1600, 900], [5, 4200, 900], [2, 2200, 400]] }
};

/* ---------- Siempre en kelvin ----------
   El volumen contra la temperatura es una recta que sale de 0 K: por eso al doble de kelvin, el doble de volumen. En 0 °C no vale cero. Cerca de
   0 K va punteada: ahí un gas de verdad ya es líquido. */
const RE = { x: 66, y: 344, kT: .68, kV: 74 };
const recorre_ = {
  inicio: { T: 300 },
  final: { T: 600 },
  caja: () => [0, 0, 519, 424],
  arma: capa => {
    const { x, y, kT, kV } = RE, en = T => [x + T * kT, y - T / 150 * kV]; const NV = [1, 2, 3, 4].map(v => { linea(capa, x, y - v * kV, x + 430, y - v * kV, 'gi-pauta'); return [v, rotulo(capa, x - 11, y - v * kV + 6, String(v), NUM, izq)]; });
    linea(capa, x, y, x + 436, y, 'gi-eje'); linea(capa, x, y, x, y - 4 * kV - 14, 'gi-eje'); rotulo(capa, x - 4, y - 4 * kV - 22, 'V (L)', 'gi-nombre', der);
    const N = [0, 273, 600].map(T => { linea(capa, x + T * kT, y, x + T * kT, y + 6, 'gi-eje'); return [T, rotulo(capa, x + T * kT, y + 28, String(T), NUM), rotulo(capa, x + T * kT, y + 62, String(T - 273), NUM)]; }), OE = [rotulo(capa, 28, y + 28, 'K', 'gi-lee', izq), rotulo(capa, 28, y + 62, '°C', 'gi-lee', izq)]; void OE;
    const [a, b] = en(90), [p, q] = en(625); traza(capa, `M${x} ${y}L${r1(a)} ${r1(b)}`, 'gi-curva gi-curva--falta'); traza(capa, `M${r1(a)} ${r1(b)}L${r1(p)} ${r1(q)}`, 'gi-curva'); const [u, w] = en(273); traza(capa, `M${r1(u)} ${y}V${r1(w)}`, 'gi-hilo'); circulo(capa, u, w, 6, 'gi-hueco'); const [c, d] = en(300); traza(capa, `M${r1(c)} ${y}V${r1(d)}H${x}`, 'gi-antes');
    const g = traza(capa, null, 'gi-guia'), lk = rotulo(capa, 0, y + 28, '', ACENTO), lc = rotulo(capa, 0, y + 62, '', ACENTO), lv = rotulo(capa, x - 11, 0, '', ACENTO, izq), pone = T => ({ T: imana(clamp(Math.round(T), 150, 600), [150, 273, 300, 450, 600], 6) });
    return {
      pinta: ({ T }) => { const [X, Y] = en(T); pon(g, { d: `M${r1(X)} ${y}V${r1(Y)}H${x}` }); escribe(lk, String(T)); escribe(lc, String(T - 273)); pon(lk, { x: r1(X) }); pon(lc, { x: r1(X) }); escribe(lv, num(T / 150, 1)); pon(lv, { y: r1(Y + 7) }); for (const [n, k, z] of N) { const o = entre(Math.abs(T - n) * kT, 30, 44); claro(k, o); claro(z, o); } for (const [v, q] of NV) claro(q, entre(Math.abs(T / 150 - v) * kV, 17, 27)); },
      asas: [{ nombre: 'La temperatura', en: ({ T }) => en(T), ...TOMA, dicho: ({ T }) => `${kelvins(T)}, ${grados(T)}: ${litros(T / 150)}`, mueve: (e, X) => pone((X - x) / kT), pasa: ({ T }, d) => pone(T + d * 10) }]
    };
  },
  guion: { de: () => 300, pone: T => ({ T: Math.round(T) }), pasos: [[300, 300, 1500], [600, 2800, 400]] }
};

/* ---------- Los dos estados del ejemplo ----------
   Los datos: dos cilindros a la misma escala. La cuenta: los dos rectángulos, con cuadritos de 1 L por 0.2 atm. Son 30 con 300 K y 40 con 400 K. */
const estados = {
  inicio: ({ ver: v = 'datos' }) => ({ ver: v, u: v === 'datos' ? 1 : 0, f: [0, 0], g: [0, 0] }),
  final: { u: 1 },
  caja: (modo, { ver: v }) => [0, 0, 519, v === 'datos' ? 440 : 400],
  arma: (capa, { ver: v }) => {
    const kV = 62, x = 40;
    if (v === 'datos') {
      const A = [[6, 300, 56, '6 L · 1 atm · 27 °C'], [5, 400, 276, '5 L · P_2 = ? · 127 °C']].map(([V, T, y, s], i) => { const a = aparato(capa, { x, y, h: 82, kV, largo: 6.24, ...(i ? { lumbre: 190, T0: 300, T1: 500 } : {}) }); escribe(rotulo(capa, x - 6, y - 24, '', 'gi-lee', der), s); return [a, V, T]; });
      return { pinta: ({ f, g }) => A.forEach(([a, V, T], i) => a.pinta(V, T, i ? g : f)), corre: ({ f, g }, seg) => ({ f: A[0][0].anda(f, 6, 300, seg), g: A[1][0].anda(g, 5, 400, seg) }) };
    }
    const y = 330, kP = 158, x0 = 62, R = plano(capa, { x: x0, y, kV, kP, VV: [1, 2, 3, 4, 5, 6], PP: [1], V: 6, P: 1.6, celda: [1, .2], antes: [6, 1] });
    return { pinta: ({ u }) => { const V = mezcla(6, 5, va(u, 0, .45)), T = mezcla(300, 400, va(u, .5, 1)), P = .02 * T / V; R(V, P, `${kelvins(T)}: ${Math.round(T / 10)} cuadritos`, { v: 1, p: 1 }); }, corre: null };
  },
  guion: { de: ({ u }) => u, pone: (u, { ver: v }) => v === 'datos' ? {} : { u: r2(u) }, pasos: [[0, 300, 900], [1, 3400, 300]] }
};

/* ---------- La ecuación de estado ----------
   Con 24.6 L y 300 K, cada mol pone 1 atm: otra capa igual en el rectángulo y otras veinte partículas en el cilindro. */
const ES = { x: 58, y: 248, kV: 13.2, kP: 68, V: 24.6 };
const estado = {
  inicio: { n: 1, f: [0, 0] },
  final: { n: 2 },
  caja: () => [0, 0, 519, 380],
  arma: capa => {
    const { x, y, kV, kP, V } = ES, R = plano(capa, { x, y, kV, kP, VV: [], PP: [1, 2, 3], V: 27, P: 3, celda: [100, 100] }), O = grupo(capa, x, y), C = [0, 1, 2].map(i => recta(O, 0, 0, V * kV, 0, i % 2 ? 'gi-capa gi-capa--dos' : 'gi-capa')), t = [0, 1, 2].map(i => rotulo(O, V * kV / 2, -(i + .5) * kP + 7, '1 mol', ACENTO)), A = aparato(capa, { x, y: y + 45, h: 74, kV, largo: 26.4, N: 60, r: 4.6, pernos: V });
    const pone = n => ({ n: imana(clamp(r2(n), .5, 3), [.5, 1, 1.5, 2, 2.5, 3], .1) });
    return {
      pinta: ({ n, f }) => { R(V, n); A.pinta(V, 300, f, n * 20); C.forEach((c, i) => { const h = clamp(n - i, 0, 1) * kP; pon(c, { y: r2(-i * kP - h), height: r2(h) }); claro(t[i], entre(h, 26, 34)); }); },
      corre: ({ f }, seg) => ({ f: A.anda(f, V, 300, seg) }),
      asas: [{ nombre: 'Los moles', en: ({ n }) => [x + V * kV * .84, y - n * kP], ...TOMA, dicho: ({ n }) => `${num(n, 1)} mol: ${atms(n, 1)}`, mueve: (e, X, Y) => pone((y - Y) / kP), pasa: ({ n }, d) => pone(n + d * .5) }]
    };
  },
  dice: ({ n }) => ({ n: num(n, 1), pv: `${num(n, 1)} × 24.6 = ${num(n, 1)} × 0.082 × 300` }),
  todos: e => [{ ...e, n: 2.5 }],
  guion: { de: () => 1, pone: n => ({ n: r2(n) }), pasos: [[1, 300, 1400], [2, 1500, 1500], [3, 1500, 400]] }
};

/* ---------- Un mol de gas ----------
   22.4 L son un cubo de 28.2 cm de lado; junto, a la misma escala, un garrafón de 20 L, de 49 cm de alto. Con cualquier gas es el mismo cubo: cambian
   lo que pesa y la rapidez, que a la misma temperatura es menor si la partícula pesa más. */
const GASES = [['hidrógeno, H_2', 2, 'h'], ['oxígeno, O_2', 32, 'o'], ['dióxido de carbono, CO_2', 44, 'c']], ML = { k: 6.6, L: 28.2 };
const mol = {
  inicio: { q: 1, f: [0, 0], t: 0 },
  caja: () => [0, 0, 519, 452],
  arma: capa => {
    const { k, L } = ML, l = L * k, x = 8, y = 376, d = l * .34, h = 49 * k, yc = y - l; ilustra(capa, 'densidad-garrafon', 330, y - h, h * 576 / 1000);
    const cubo = traza(capa, `M${x + d} ${r1(yc - d)}V${r1(y - d)}H${r1(x + d + l)}M${x + d} ${r1(y - d)}L${x} ${y}`, 'gi-cubo gi-cubo--atras'); void cubo; const G = grupo(capa), P = nube(30, 6), M = GASES.map(([, , c]) => { const g = grupo(G); return P.map(() => { const m = grupo(g); if (c === 'h') { circulo(m, -2.6, 0, 3.2, 'gi-atomo'); circulo(m, 2.6, 0, 3.2, 'gi-atomo'); } else if (c === 'o') { circulo(m, -3.6, 0, 4.8, 'gi-atomo gi-atomo--o'); circulo(m, 3.6, 0, 4.8, 'gi-atomo gi-atomo--o'); } else { circulo(m, -6, 0, 4.6, 'gi-atomo gi-atomo--o'); circulo(m, 6, 0, 4.6, 'gi-atomo gi-atomo--o'); circulo(m, 0, 0, 4.8, 'gi-atomo gi-atomo--c'); } return m; }); });
    traza(capa, `M${x} ${r1(yc)}H${r1(x + l)}V${y}H${x}ZM${x} ${r1(yc)}L${r1(x + d)} ${r1(yc - d)}H${r1(x + d + l)}L${r1(x + l)} ${r1(yc)}M${r1(x + d + l)} ${r1(yc - d)}V${r1(y - d)}L${r1(x + l)} ${y}`, 'gi-cubo');
    cota(capa, { dy: 26, letra: '' })(x, y + 14, x + l, y + 14, '28.2 cm'); const n = rotulo(capa, x, 34, '', 'gi-lee', der), m = rotulo(capa, x, 66, '', '', der); rotulo(capa, 330 + h * .288, y + 40, 'garrafón: 20 L', ''); rotulo(capa, x + l / 2, y + 70, '≈ 22.4 L', 'gi-lee gi-lee--acento');
    return {
      pinta: ({ q, f }) => { const [s, g] = GASES[q]; escribe(n, s); escribe(m, `1 mol: ${g} g`); M.forEach((L, i) => ver(L[0].parentNode, i === q)); P.forEach((p, i) => { const z = rebota(p.p[2] + p.v[2] * f[1]), X = x + 10 + rebota(p.p[0] + p.v[0] * f[0]) * (l - 20) + z * d, Y = yc + 10 + rebota(p.p[1] + p.v[1] * f[1]) * (l - 20) - z * d; lleva(M[q][i], X, Y, i * 47 + (f[0] + f[1]) * 60 * (i % 2 ? 1 : -1)); }); },
      corre: ({ q, f, t, m }, seg) => { const s = VEL * Math.sqrt(273 / 300 * 32 / GASES[q][1]) * .62 * seg, u = t + seg; return { f: [r5(f[0] + s / l), r5(f[1] + s / l)], ...(m ? {} : u > 5 ? { t: 0, q: (q + 1) % 3 } : { t: r5(u) }) }; },
      asas: [{ nombre: 'El gas', en: () => [x + l / 2 + d / 2, y - l / 2 - d / 2], r: 11, clase: 'gi-toca', zona: { x: -l / 2 - d / 2, y: -l / 2 - d / 2, width: l + d, height: l + d }, dicho: ({ q }) => GASES[q][0].replace(/_/g, ''), toma: ({ q }) => ({ q: (q + 1) % 3, m: true }), mueve: () => null, pasa: ({ q }, d) => ({ q: (q + 3 + Math.sign(d)) % 3, m: true }) }]
    };
  }
};

/* ---------- Rectángulos chicos ----------
   Para comparar: el de antes, punteado, y el de después. Y para despejar: el lado o la parte que se busca va marcado. */
const MI = { boyle: [[2, 1], [1, 2]], charles: [[1, 1], [2, 1]], gay: [[1, 1], [1, 2]] };
const mini = {
  inicio: ({ ver: v }) => ({ ver: v, t: v in MI ? 1.6 : 0 }),
  caja: (modo, { ver: v, icono }) => v in MI ? icono ? [-4, -4, 128, 128] : [0, 0, 232, 236] : [0, 0, 220, 176],
  arma: (capa, { ver: v, icono }) => {
    if (v in MI) {
      const [a, b] = MI[v], k = icono ? 58 : 88, x = icono ? 2 : 34, y = icono ? 118 : 194, r = recta(capa, 0, 0, 0, 0, 'gi-area'), o = recta(capa, 0, 0, 0, 0, 'gi-orilla'); if (icono) for (const q of [r, o]) pon(q, { x, y: y - b[1] * k, width: b[0] * k, height: b[1] * k }); recta(capa, x, y - a[1] * k, a[0] * k, a[1] * k, 'gi-antes');
      linea(capa, x, y, x + 2 * k + (icono ? 4 : 14), y, 'gi-eje'); linea(capa, x, y, x, y - 2 * k - (icono ? 4 : 14), 'gi-eje'); if (icono) return { pinta() {} }; rotulo(capa, x - 12, y - 2 * k + 8, 'P', 'gi-lee', izq); rotulo(capa, x + 2 * k + 4, y + 30, 'V', 'gi-lee');
      return { pinta: ({ t }) => { const u = (1 - Math.cos(t * TAU / 6.4)) / 2, V = v === 'boyle' ? mezcla(a[0], b[0], u) : mezcla(a[0], b[0], u), P = v === 'boyle' ? 2 / V : mezcla(a[1], b[1], u); for (const q of [r, o]) pon(q, { x, y: r2(y - P * k), width: r2(V * k), height: r2(P * k) }); }, corre: vuelve(6.4) };
    }
    // Los despejes: P y V son un lado; n y T, cuántas franjas iguales caben.
    const x = 44, y = 132, w = 160, h = 104; recta(capa, x, y - h, w, h, 'gi-area'); if (v === 'n' || v === 'T') for (let i = 1; i < 4; i++) linea(capa, x, y - h * i / 4, x + w, y - h * i / 4, 'gi-franja'); recta(capa, x, y - h, w, h, 'gi-orilla');
    if (v === 'P') linea(capa, x, y, x, y - h, 'gi-lado'); if (v === 'V') linea(capa, x, y, x + w, y, 'gi-lado'); if (v === 'n' || v === 'T') { recta(capa, x, y - h / 4, w, h / 4, 'gi-una'); rotulo(capa, x + w / 2, y - h / 8 + 7, v === 'n' ? 'RT' : 'nR', 'gi-en-una'); }
    rotulo(capa, x - 14, y - h / 2 + 8, 'P', v === 'P' ? 'gi-letra' : 'gi-lee', izq); rotulo(capa, x + w / 2, y + (v === 'V' ? 36 : 30), 'V', v === 'V' ? 'gi-letra' : 'gi-lee'); if (v === 'P' || v === 'V') rotulo(capa, x + w / 2, y - h / 2 + 7, 'nRT', ACENTO); else rotulo(capa, x + w / 2, y - h * .58, 'PV', ACENTO); return { pinta() {} };
  }
};

/* ---------- La misma medida en dos unidades ----------
   Una probeta de un litro, con los mL de un lado y los litros del otro, y una columna de mercurio, con los mmHg y las atmósferas. */
const escalas = {
  inicio: { a: 1000, b: 760 },
  final: { a: 500, b: 380 },
  caja: () => [0, 0, 519, 452],
  arma: capa => {
    const y = 420, H = 344, T = [{ x: 126, w: 92, max: 1000, cada: 250, uA: 'mL', uB: 'L', de: 1000, clase: 'gi-agua', paso: 10 }, { x: 396, w: 26, max: 760, cada: 190, uA: 'mmHg', uB: 'atm', de: 760, clase: 'gi-mercurio', paso: 10 }].map(t => {
      const { x, w, max, cada, uA, uB, de } = t, k = H / max; recta(capa, x - w / 2 - 4, y - H - 20, w + 8, H + 24, 'gi-vaso', { rx: 7 }); const c = recta(capa, x - w / 2, 0, w, 0, t.clase, { rx: 3 }), N = [];
      for (let v = 0; v <= max; v += cada) { const Y = y - v * k; linea(capa, x - w / 2 - 14, Y, x - w / 2 - 4, Y, 'gi-eje'); linea(capa, x + w / 2 + 4, Y, x + w / 2 + 14, Y, 'gi-eje'); N.push([v, rotulo(capa, x - w / 2 - 20, Y + 6, miles(v), NUM, izq), rotulo(capa, x + w / 2 + 20, Y + 6, num(v / de, 2), NUM, der)]); }
      rotulo(capa, x - w / 2 - 20, y - H - 32, uA, 'gi-lee', izq); rotulo(capa, x + w / 2 + 20, y - H - 32, uB, 'gi-lee', der); const a = rotulo(capa, x - w / 2 - 20, 0, '', ACENTO, izq), b = rotulo(capa, x + w / 2 + 20, 0, '', ACENTO, der);
      return { ...t, k, pinta: v => { const Y = y - v * k; pon(c, { y: r2(Y), height: r2(v * k) }); escribe(a, miles(v)); escribe(b, num(v / de, 3)); pon(a, { y: r1(Y + 7) }); pon(b, { y: r1(Y + 7) }); for (const [n, p, q] of N) { const o = entre(Math.abs(v - n) * k, 14, 22); claro(p, o); claro(q, o); } } };
    });
    const pone = (i, v) => { const t = T[i], q = imana(clamp(Math.round(v / t.paso) * t.paso, 0, t.max), [t.max / 4, t.max / 2, t.max * .75, t.max], t.max * .02); return i ? { b: q } : { a: q }; };
    return { pinta: ({ a, b }) => { T[0].pinta(a); T[1].pinta(b); }, asas: T.map((t, i) => ({ nombre: i ? 'La presión' : 'El volumen', en: e => [t.x, y - (i ? e.b : e.a) * t.k], ...TOMA, zona: { x: -50, y: -30, width: 100, height: 60 }, dicho: e => i ? `${e.b} mmHg son ${num(e.b / 760, 2)} atm` : `${e.a} mL son ${num(e.a / 1000, 2)} L`, mueve: (e, X, Y) => pone(i, (y - Y) / t.k), pasa: (e, d) => pone(i, (i ? e.b : e.a) + d * t.paso) })) };
  },
  guion: { de: () => 1, pone: u => ({ a: Math.round(500 + 500 * u), b: Math.round(380 + 380 * u) }), pasos: [[1, 300, 800], [0, 2400, 300]] }
};

/* ---------- De 20 °C a 40 °C ----------
   El émbolo libre: el largo del gas va con los kelvin, igual que la columna. De 293 a 313 K crece 7 %; el doble está hasta 586 K, que son 313 °C. */
const TP = { x: 50, y: 78, h: 116, k: .66, A: 293, B: 313 };
const trampa = {
  inicio: { T: 293, f: [0, 0] },
  final: { T: 313 },
  caja: () => [0, 0, 519, 416],
  arma: capa => {
    const { x, y, h, k, A: a, B: b } = TP, kV = a * k, A = aparato(capa, { x, y, h, kV, largo: 2.2, lumbre: 236, T0: a, T1: 760 }), yt = A.abajo + 34, t = termometro(capa, { x, y: yt, k, max: 632, marcas: [0, a, 2 * a], dice: v => `${v} K` }), X = v => x + v * k, lee = rotulo(capa, x, 34, '', 'gi-lee gi-lee--acento', der);
    traza(capa, `M${r1(X(2 * a))} ${y - 34}V${yt - 8}`, 'gi-antes'); rotulo(capa, X(2 * a), y - 44, 'el doble', ''); traza(capa, `M${r1(X(a))} ${y - 22}V${yt - 8}`, 'gi-antes'); const hilo = traza(capa, null, 'gi-guia');
    const pone = T => ({ T: imana(clamp(Math.round(T), a, 2 * a), [a, b, 2 * a], 5) });
    return {
      pinta: ({ T, f }) => { A.pinta(T / a, T, f); t(T); pon(hilo, { d: `M${r1(X(T))} ${y - 22}V${yt - 8}` }); escribe(lee, `${grados(T)} = ${kelvins(T)}`); },
      corre: ({ T, f }, seg) => ({ f: A.anda(f, T / a, T, seg) }),
      asas: [{ nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ T }) => `${grados(T)}, ${kelvins(T)}: ${Math.round((T / a - 1) * 100)} % más de volumen`, mueve: (e, Q) => pone((Q - x) / k), pasa: ({ T }, d) => pone(T + d * 10) }]
    };
  },
  guion: { de: () => 293, pone: T => ({ T: Math.round(T) }), pasos: [[293, 400, 1300], [313, 2200, 300]] }
};

/* ---------- La jeringa tapada ----------
   40 mL a 1 atm. Al apretarla hasta 2 atm quedan 20 mL: el rectángulo es el mismo, de otra forma. */
const JE = { x: 66, y: 262, kV: 8, kP: 98, yc: 372 };
const jeringa = {
  inicio: { V: 40, f: [0, 0] },
  final: { V: 20 },
  caja: () => [0, 0, 519, 452],
  arma: capa => {
    const { x, y, kV, kP, yc } = JE, C = IL['gases-jeringa-cuerpo'], E = IL['gases-jeringa-embolo'], k = 43 * kV / (C.h1[0] - C.h0[0]), h = (C.h1[1] - C.h0[1]) * k, R = plano(capa, { x, y, kV, kP, VV: [10, 20, 30, 40], PP: [1, 2], V: 41, P: 2.1, celda: [10, 1], antes: [40, 1], nV: 'V (mL)', dV: v => `${num(v, 0)} mL` });
    const id = unico('gi-marco'); recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, 0, 519, 463); const g = crea('g', { 'clip-path': `url(#${id})` }, capa), e = grupo(g); ilustra(e, 'gases-jeringa-embolo', -E.cara[0] * k, -E.eje[1] * k, E.de[0] * k); const G = gas(g, 22, { semilla: 3, r: 4.4 }); ilustra(g, 'gases-jeringa-cuerpo', x - C.h0[0] * k, yc - h / 2 - C.h0[1] * k, C.de[0] * k);
    const luz = unico('gi-orilla'), d = crea('linearGradient', { id: luz }, crea('defs', {}, g)); for (const [o, a] of [[0, 0], [1, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, d); recta(g, 483, yc - 60, 36, 120, 'ba-nada', { fill: `url(#${luz})` });
    const hilo = traza(capa, null, 'gi-hilo'), pone = V => ({ V: imana(clamp(r1(V), 19, 40), [20, 30, 40], .5) }), hu = (E.hule[0] - E.cara[0]) * k;
    return {
      pinta: ({ V, f }) => { R(V, 40 / V, ''); lleva(e, x + V * kV, yc); G({ x, y: yc - h / 2, w: V * kV, h }, f, 300); pon(hilo, { d: `M${r1(x + V * kV)} ${y}V${r1(yc - h / 2 - 8)}` }); },
      corre: ({ V, f }, seg) => ({ f: anda(f, 300, V * kV, h, seg) }),
      asas: [{ nombre: 'El émbolo', en: ({ V }) => [x + V * kV + hu + 22, yc], ...TOMA, zona: { x: -40, y: -40, width: 170, height: 80 }, dicho: ({ V }) => `${num(V, 0)} mL y ${atms(40 / V)}`, mueve: (q, X) => pone((X - x - hu - 22) / kV), pasa: ({ V }, d) => pone(V + d) }]
    };
  },
  guion: { de: () => 40, pone: V => ({ V: r1(V) }), pasos: [[40, 400, 1200], [20, 2600, 300]] }
};

/* ---------- Mil jeringas ----------
   A 1 atm y 300 K, un mol ocupa 24.6 L: un cubo de 29.1 cm de lado. La jeringa, a la misma escala, lleva uno de sus mil cubitos. */
const mil = {
  inicio: {},
  caja: () => [0, 0, 519, 440],
  arma: capa => {
    const l = 270, d = 62, x = 8, y = 338, c = l / 10, yc = y - l, k = l / 29.08, B = []; for (let i = 1; i < 10; i++) B.push(`M${x + i * c} ${y}V${yc}l${d} ${-d}M${x} ${y - i * c}H${x + l}l${d} ${-d}M${r1(x + d * i / 10)} ${r1(yc - d * i / 10)}h${l}v${l}`);
    recta(capa, x, yc, l, l, 'gi-area'); traza(capa, `M${x} ${yc}l${d} ${-d}h${l}l${-d} ${d}ZM${x + l} ${yc}l${d} ${-d}v${l}l${-d} ${d}Z`, 'gi-area gi-area--lado'); traza(capa, B.join(''), 'gi-reja'); traza(capa, `M${x} ${yc}H${x + l}V${y}H${x}ZM${x} ${yc}l${d} ${-d}h${l}l${-d} ${d}M${x + l + d} ${yc - d}v${l}l${-d} ${d}`, 'gi-orilla'); recta(capa, x, y - c, c, c, 'gi-mas');
    const C = IL['gases-jeringa-cuerpo'], E = IL['gases-jeringa-embolo'], q = 2.3 * k / (C.h1[1] - C.h0[1]), h = 2.3 * k, V = 24.6 / (PI * 1.15 ** 2) * k, x0 = x + C.h0[0] * q, ys = 402; recta(capa, x0, ys - h / 2, V, h, 'gi-mas'); ilustra(capa, 'gases-jeringa-embolo', x0 + V - E.cara[0] * q, ys - E.eje[1] * q, E.de[0] * q); ilustra(capa, 'gases-jeringa-cuerpo', x, ys - h / 2 - C.h0[1] * q, C.de[0] * q);
    traza(capa, `M${r1(x + c / 2)} ${y + 5}V${r1(ys - h / 2 - 7)}`, 'gi-hilo'); for (const [s, a, b, z = ''] of [['1 mol', 360, 176, 'gi-lee gi-lee--acento'], ['24.6 L', 360, 208], ['24.6 mL', 262, 396, 'gi-lee gi-lee--acento'], ['un cubito de mil', 262, 426]]) rotulo(capa, a, b, s, z, der); return { pinta() {} };
  }
};

/* ---------- El globo en el congelador ----------
   De 4 L a 3.4 L el globo se encoge parejo: su ancho baja sólo 5 %, de 19.7 a 18.7 cm. */
const congelador = {
  inicio: { T: 300 },
  final: { T: 255 },
  caja: () => [0, 0, 519, 440],
  arma: capa => {
    const I = IL['gases-congelador'], [vx, vy, vw, vh] = [300, 36, 568, 402], k = 519 / vw, X = v => (v - vx) * k, Y = v => (v - vy) * k; trozo(capa, 'gases-congelador', [vx, vy, vw, vh, ...I.de], 0, 0, 519, vh * k); const pie = unico('gi-pie'), D = crea('linearGradient', { id: pie, x1: 0, x2: 0, y1: 0, y2: 1 }, crea('defs', {}, capa)); for (const [o, q] of [[0, 0], [.92, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': q }, D); recta(capa, -2, vh * k - 26, 523, 28, 'ba-nada', { fill: `url(#${pie})` }); const frio = recta(capa, X(I.b0[0]), Y(I.b0[1]), (I.b1[0] - I.b0[0]) * k, (I.b1[1] - I.b0[1]) * k, 'gi-frio', { rx: 5 });
    const cx = X((I.b0[0] + I.b1[0]) / 2), piso = Y((I.f1[1] + I.b1[1]) / 2), w = 19.7 * (I.b1[0] - I.b0[0]) * k / 50, h = w * 520 / 419, g = grupo(capa, cx, piso); ilustra(g, 'coulomb-globo', -w / 2, -h, w);
    const orilla = traza(capa, 'M' + HULE.map((r, i) => { const a = i * TAU / 36, q = (r + 6) * w / 419; return `${r1(cx + (209.5 - 209.5) * w / 419 + q * Math.cos(a))} ${r1(piso - h + 322 * w / 419 + q * Math.sin(a))}`; }).join('L') + 'Z', 'gi-antes'), lee = rotulo(capa, cx, vh * k + 48, '', 'gi-lee gi-grado');
    return { pinta: ({ T }) => { const s = Math.cbrt(T / 300); pon(g, { transform: `translate(${r2(cx)} ${r2(piso)}) scale(${r5(s)})` }); claro(orilla, entre(300 - T, 2, 14)); pon(frio, { opacity: r2((300 - T) / 45 * .3) }); escribe(lee, grados(T)); } };
  },
  guion: { de: () => 300, pone: T => ({ T: Math.round(T) }), pasos: [[300, 500, 1100], [255, 3600, 300]] }
};

/* ---------- De la playa a la Ciudad de México ----------
   El camino está medido en la ilustración: la franja de pasto, del nivel del mar a 2,240 m. La camioneta apoya sus dos llantas en él y ruedan sin
   patinar. El aire pesa menos conforme subes: P = e^(−h/8,163 m), 1 atm en la playa y 0.76 atm arriba. */
const ALTURA = 2240, aire = h => Math.exp(-h / 8163), metrosDe = h => `${miles(Math.round(h / 10) * 10)} m`;
function sierra(p, y1, { c0 = 110, c1 = 308, S = 16, W = 519 } = {}) {
  const I = IL['gases-costa'], k = W / I.de[0], y0 = y1 - I.de[1] * k, [a, d, C] = I.camino, piso = X => { const u = clamp((X / k - a) / d, 0, C.length - 1.001), i = Math.floor(u); return y0 + mezcla(C[i], C[i + 1], u - i) * k; };
  ilustra(p, 'gases-costa', 0, y0, W); const L = [0]; for (let i = 1; i <= 200; i++) { const x = mezcla(c0, c1, i / 200); L.push(L[i - 1] + Math.hypot((c1 - c0) / 200, piso(x) - piso(x - (c1 - c0) / 200))); }
  const g = grupo(p), coche = cocheLado(g, S), [ea, eb] = coche.ejes, medio = X => mezcla(piso(X + ea), piso(X + eb), -ea / (eb - ea)), hi = medio(c0), hf = medio(c1);
  const h = u => ALTURA * clamp((hi - medio(mezcla(c0, c1, u))) / (hi - hf), 0, 1), en = u => { const X = mezcla(c0, c1, u); return [X, medio(X)]; };
  return { h, en, mar: y0 + I.mar * k, y0, u: X => clamp((X - c0) / (c1 - c0), 0, 1), pon: u => { const [X, Y] = en(u), n = u * 200, i = Math.min(199, Math.floor(n)); lleva(g, X, Y, Math.atan2(piso(X + eb) - piso(X + ea), eb - ea) * GR); coche.pon(0, 0, mezcla(L[i], L[i + 1], n - i) / S); } };
}
const SUBE = { de: () => 0, pone: u => ({ u: r5(u) }), pasos: [[0, 300, 1500], [1, 5200, 400]] }, enU = u => ({ u: imana(clamp(r5(u), 0, 1), [0, 1], .02) });
const tomaCoche = (en, ruta, dicho) => ({ nombre: 'La camioneta', en: ({ u }) => { const [X, Y] = en(u); return [X, Y - 17]; }, r: 8.5, zona: { x: -42, y: -30, width: 84, height: 60 }, dicho, mueve: (e, X) => enU(ruta.u(X)), pasa: ({ u }, d) => enU(u + d * .05) });

/* El barómetro de Torricelli: el aire empuja el mercurio del plato y sostiene la columna del tubo. */
function barometro_(p, x, y, k, tope) {
  const n = 'gases-barometro', I = IL[n], g = grupo(p), R = 8, H = tope * k + 34, hg = unico('gi-hg'), D = crea('linearGradient', { id: hg }, crea('defs', {}, g)); for (const [o, q] of [[0, '#666d76'], [.2, '#99a0a8'], [.42, '#dfe3e7'], [.6, '#a8aeb5'], [1, '#70777f']]) crea('stop', { offset: o, 'stop-color': q }, D); const c = recta(g, x - R, 0, 2 * R, 0, 'ba-nada', { fill: `url(#${hg})` });
  if (I) { const q = 2 * R / (I.h1[0] - I.h0[0]); ilustra(g, n, x - I.h0[0] * q - R, y - I.plato[1] * q, I.de[0] * q); }
  else { traza(g, `M${x - 46} ${y - 8}V${y + 26}Q${x - 46} ${y + 32} ${x - 40} ${y + 32}H${x + 40}Q${x + 46} ${y + 32} ${x + 46} ${y + 26}V${y - 8}`, 'gi-vaso'); recta(g, x - 44, y, 88, 30, 'gi-mercurio', { rx: 4 }); traza(g, `M${x - R - 2} ${y + 14}V${y - H}A${R + 2} ${R + 2} 0 0 1 ${x + R + 2} ${y - H}V${y + 14}`, 'gi-vaso'); }
  return v => pon(c, { y: r2(y - v * k), height: r2(v * k + 14) });
}
const barometro = {
  inicio: { u: 0 },
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const S = sierra(capa, 463), k = .3, x = 56, y = 273, B = (recta(capa, 2, 2, 208, 312, 'gi-recuadro', { rx: 8 }), barometro_(capa, x, y, k, 760)), n = linea(capa, 6, S.mar, 519, S.mar, 'gi-nivel'), f = sobre(capa, 'tz-flecha', 11), l = rotulo(capa, 0, 0, '', 'gi-lee', der), a = rotulo(capa, x + 25, 0, '', 'gi-lee', der), b = rotulo(capa, x + 25, 0, '', 'gi-lee gi-lee--acento', der); void n; traza(capa, `M${x - 14} ${y - 760 * k}H${x + 22}`, 'gi-antes');
    return {
      pinta: ({ u }) => { const h = S.h(u), P = aire(h), [X, Y] = S.en(u), t = y - 760 * k * P; S.pon(u); B(760 * P); escribe(a, `${Math.round(760 * P)} mmHg`); escribe(b, atms(P)); pon(a, { y: r1(t + 8) }); pon(b, { y: r1(t + 34) }); f(X, S.mar, X, Y + 5); f.ver(va(S.mar - Y, 20, 34)); escribe(l, metrosDe(h)); pon(l, { x: r1(X + 12), y: r1(mezcla(S.mar + 28, (S.mar + Y) / 2 + 10, va(h, 300, 1100))) }); },
      asas: [tomaCoche(S.en, S, ({ u }) => `${metrosDe(S.h(u))} de altura: ${Math.round(760 * aire(S.h(u)))} mmHg, ${atms(aire(S.h(u)))}`)]
    };
  },
  guion: SUBE
};

/* ---------- La bolsa de papas ----------
   Va en la camioneta. Afuera, el aire aprieta menos, y el de adentro se expande hasta igualarlo: 0.76 L a 1 atm son 1 L a 0.76 atm. El rectángulo
   se acuesta y mide lo mismo. */
const papas = {
  inicio: { u: 0 },
  final: { u: 1 },
  caja: () => [0, 0, 519, 463],
  arma: capa => {
    const S = sierra(capa, 463), w = 192, h = w * 458 / 353; ilustra(capa, 'gases-papas', 6, 12, w, h); const { i } = ilustra(capa, 'gases-papas-inflada', 6, 12, w, h), R = plano(capa, { x: 306, y: 132, kV: 104, kP: 104, VV: [], PP: [], V: 1.02, P: 1, nV: '', dV: v => `${num(v, 2)} L`, dP: v => atms(v), nP: '', antes: [.76, 1] });
    return {
      pinta: ({ u }) => { const P = aire(S.h(u)), V = .76 / P; S.pon(u); claro(i, clamp((V - .76) / .24, 0, 1)); R(V, P); claro(R.A, entre(u, .03, .2)); },
      asas: [tomaCoche(S.en, S, ({ u }) => { const P = aire(S.h(u)); return `${metrosDe(S.h(u))} de altura: ${atms(P)}, ${num(.76 / P, 2)} L`; })]
    };
  },
  guion: SUBE
};

/* ---------- El aerosol ----------
   Una lata vacía todavía tiene gas: 1 atm a 300 K. Junto a la fogata, a 900 K, son 3 atm: la columna del termómetro y el alto del rectángulo suben
   igual. La lata va cortada, para ver adentro. */
const AE = { y: 408, k: .4, xt: 62, xr: 164, w: 88 };
const aerosol = {
  inicio: { T: 300, f: [0, 0], t: 0 },
  final: { T: 900 },
  caja: () => [0, 0, 519, 452],
  arma: capa => {
    const { y, k, xt, xr, w } = AE, kP = 300 * k, t = termometro(capa, { x: xt, y, k, max: 940, marcas: [0, 300, 600, 900], pie: true, lado: -1, nombre: 'T (K)' }), hilo = traza(capa, null, 'gi-hilo'), R = plano(capa, { x: xr, y, kV: w, kP, VV: [], PP: [1, 2, 3], V: 1, P: 3, nV: '', dV: () => 'V' }); void R;
    const h = 322, a = h * 236 / 666, x = 296, q = h / 666; ilustra(capa, 'gases-aerosol', x, y - h, a); const Q = { x: x + 26 * q, y: y - h + 196 * q, w: 184 * q, h: 430 * q }; recta(capa, Q.x - 2, Q.y - 2, Q.w + 4, Q.h + 4, 'gi-recuadro gi-corte', { rx: 8 }); const G = gas(capa, 18, { semilla: 6, r: 4.6 });
    // La fogata: los leños quietos y las llamas, que crecen y tiemblan.
    const F = IL['calor-fogata'].de, z = 126 / F[0], X = 416, corte = 322, l = grupo(capa, X + F[0] * z / 2, y - (F[1] - corte) * z + 6 * z); trozo(l, 'calor-fogata', [0, 0, F[0], corte, ...F], -F[0] * z / 2, -corte * z, F[0] * z, corte * z); trozo(capa, 'calor-fogata', [0, corte - 30, F[0], F[1] - corte + 30, ...F], X, y - (F[1] - corte + 30) * z, F[0] * z, (F[1] - corte + 30) * z);
    const pone = T => ({ T: imana(clamp(Math.round(T), 300, 900), [300, 600, 900], 12) });
    return {
      pinta: ({ T, f, t: s }) => { const P = T / 300, Y = y - T * k; t(T); R(1, P, '', { v: 0 }); G(Q, f, T); pon(hilo, { d: `M${xt + 13} ${r1(Y)}H${xr - 30}` }); const g = mezcla(.5, 1, (T - 300) / 600); lleva(l, X + F[0] * z / 2, y - (F[1] - corte) * z + 6 * z); pon(l, { transform: `${l.getAttribute('transform')} skewX(${r2(1.6 * Math.sin(s * 2.3))}) scale(${r2(g * (1 + .015 * Math.sin(s * 3.1)))} ${r2(g * (1 + .035 * Math.sin(s * 4.3 + 1)))})` }); },
      corre: ({ T, f, t: s }, seg) => ({ f: anda(f, T, Q.w, Q.h, seg), t: r5((s + seg) % 600) }),
      asas: [{ nombre: 'La temperatura', en: ({ T }) => t.punta(T), ...TOMA, dicho: ({ T }) => `${kelvins(T)}: ${atms(T / 300, 1)}`, mueve: (e, X_, Y) => pone((y - Y) / k), pasa: ({ T }, d) => pone(T + d * 20) }]
    };
  },
  guion: { de: () => 300, pone: T => ({ T: Math.round(T) }), pasos: [[300, 300, 1500], [900, 4200, 400]] }
};

/* ---------- El recipiente rígido ----------
   8.2 L de oxígeno a 27 °C. El manómetro va en milímetros de mercurio, de 0 a 1,520, que son 2 atm. */
const tanque = {
  inicio: { P: 1140 },
  caja: () => [0, 0, 519, 452],
  arma: (capa, e, modo) => {
    const n = 'gases-recipiente', I = IL[n], y = 446, cx = 190, R = 68, cy = 87, G = grupo(capa), M = manometro(G, cx, cy, R, { max: 1520, cada: 380, sub: 95, salta: 2, dice: miles, uno: modo === 'cel' ? '' : 'mmHg', letra: 'gi-caratula--chica' }), pie = M.pie - 3, T = grupo(capa);
    if (I) { const k = (y - pie) / (I.piso - I.tubo[1]); ilustra(T, n, cx - I.tubo[0] * k, pie - I.tubo[1] * k, I.de[0] * k); } else recta(T, cx - 90, pie, 180, y - pie, 'gi-termo', { rx: 20 }); capa.append(G);
    [['1,140 mmHg', cy + 8, 'gi-lee gi-lee--acento'], ['8.2 L', 320, 'gi-lee'], ['27 °C', 356, 'gi-lee']].forEach(([s, Y, c]) => rotulo(capa, cx + R * 1.24 + 18, Y, s, c, der));
    return { pinta: ({ P }) => M(P) };
  }
};

const PIEZAS = { globo, energia, cambia, letras, boyle, gay, ideal, choques, charles, general, kelvin, ceros, columnas, seis, hiperbola, recta: recorre_, retrato: imagen, escalas, trampa, jeringa, estado, mol, mini, mil, congelador, tanque, estados, barometro, papas, aerosol };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const { final: f } = PIEZAS[p.svg.dataset.pieza]; if (f) p.va(typeof f === 'function' ? f(p.estado()) : f); }));
