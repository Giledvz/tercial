/* piezas-gravitacion-universal.js — los dibujos de «La gravitación universal» (Física, semana 24). El motor es assets/js/piezas.js.

   Una sola idea manda: una flecha, siempre hacia el centro. Es la misma para la manzana, la Luna, la estación y los planetas; va en
   el color del nivel y a escala: al doble de distancia, la cuarta parte. La de la rapidez va en gris. Nada va a ojo:
     manzana   la que cae y la Luna que da vueltas: las dos flechas apuntan al centro de la Tierra;
     jala      dos bolas que se acercan y se alejan: F/d²; ley, con sus letras; filas, 2F, F/4 y F/9;
     cargas    las cargas se atraen o se repelen; las masas sólo se atraen;
     personas  50 y 60 kg a 1 m: 2 × 10⁻⁷ N, lo que pesa un granito de arena de 0.25 mm;
     peso      una persona alrededor de la Tierra: abajo es hacia el centro;
     lejos     g = 10/d² sobre la misma recta donde va el satélite;
     bascula   la misma astronauta en la Tierra y en la Luna; base, la misma persona dentro de una base en la Luna;
     planetas  tres planetas inventados junto a la Tierra: la masa son sus puntitos; mundos, cuatro de verdad;
     canon     el cañón de Newton: cada bala va en su cónica, con el centro de la Tierra en un foco;
     cae       la Luna en pasos de T/9: por dónde se iría derecho y cuánto cayó;
     estacion  400 km sobre un radio de 6,400, a escala: g = 10 × (6,400/6,800)² ≈ 8.9; caen, la nave y ella caen igual;
     orbita    la ecuación de Kepler, con e = 0.4: la fuerza, la rapidez y las áreas; foco, con la excentricidad que se quiera;
     conicas   la Tierra, el Halley y ‘Oumuamua a la misma escala; cometa, el del ejemplo;
     vueltas   T² = r³ con sus distancias: los planetas, la Tierra contra uno a 4 UA, y la estación contra el GPS;
     cubo      r³ cubitos acomodados en un cuadrado de lado T;
     iguales   la Tierra y la Luna con su distancia de verdad; barcos, los del ejemplo, vistos de frente. */
import { arranca, camino, clamp, crea, escribe, fraccion, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, cota, electron, flecha, fr, grupo, linea, lleva, mezcla, proton, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { YA, claro, con, cortinas, der, entre, escena, izq, seVe, sinMovimiento, sobre, va, vuelve } from './escena.js?v=20261228';

// Las ilustraciones de esta lección y las que ya estaban en otras: cuánto mide cada una y, en sus propios puntos, lo que hace
// falta ubicar. «c» y «r» son el centro y el radio de un astro.
Object.assign(IL, {
  'gravitacion-manzana': { de: [256, 293], rabo: [112.5, 24.6] },
  'gravitacion-marte': { de: [289, 291], c: [144.6, 144.4], r: 143.1 },
  'gravitacion-jupiter': { de: [293, 293], c: [146.2, 146.3], r: 145.3 },
  'gravitacion-saturno': { de: [391, 205], c: [195.2, 102.8], r: 101.7 },
  'gravitacion-astronauta': { de: [286, 628], pies: [143.2, 626.6], medio: [143.2, 312.1] },
  'gravitacion-bascula': { de: [590, 148], arriba: [294.8, 0.8], caratula: [293.9, 73.4], rc: 63.6 },
  'gravitacion-cima-canon': { de: [401, 369], boca: [278.4, 11.6], corte: [200.0, 367.6] },
  'gravitacion-estacion-espacial': { de: [530, 309], c: [264.6, 154.4] },
  'gravitacion-astronauta-flota': { de: [639, 320] },
  'gravitacion-cometa': { de: [339, 82], cabeza: [33.2, 41.6] },
  'gravitacion-satelite': { de: [405, 135], c: [202.4, 67.2] },
  'gravitacion-kepler': { de: [345, 487] },
  'gravitacion-mujer-perfil': { de: [146, 630], medio: [79.8, 290.2] },
  'gravitacion-hombre-perfil': { de: [115, 636], medio: [67.0, 291.1] },
  'gravitacion-granito-arena': { de: [362, 364] },
  'gravitacion-barco-proa': { de: [473, 610], raya: [235.8, 448.2], quilla: [235.8, 607.2] },
  'gravitacion-astronauta-base': { de: [205, 641], medio: [102.5, 291.5] },
  'gravitacion-suelo-luna': { de: [768, 182], orilla: [384.0, 8.5] },
  'gravitacion-suelo-pasto': { de: [768, 175], orilla: [384.0, 3.0] },
  'gravitacion-modulo': { de: [686, 686] },
  'gravitacion-tierra-desde-orbita': { de: [1106, 737] },
  'gravitacion-oumuamua': { de: [299, 48] },
  'gravitacion-sol': { de: [210, 207], c: [103.0, 104.2], r: 89.7 },
  'gravitacion-luna': { de: [210, 210], c: [104.6, 104.4], r: 103.6 },
  'gravitacion-newton': { de: [420, 594] },
  'gravitacion-rama': { de: [680, 78] }
}, { 'luz-tierra': { de: [697, 700], c: [348.6, 349.6], r: 345.9 }, 'luz-luna': { de: [520, 520], c: [259, 258.4], r: 256.5 }, 'densidad-bola-acero': { de: [280, 280], c: [140, 140], r: 139 } });

/* ---------- Lo que comparten ---------- */
const TAU = 2 * Math.PI, SOL = 'gravitacion-sol', TIERRA = 'luz-tierra', LUNA = 'gravitacion-luna';
// Un astro, por su centro y su radio; una bola de acero, igual. Con «giro», gira sobre sí mismo.
const astro = (p, n, x, y, R) => { const q = IL[n], k = R / q.r; return ilustra(p, n, x - q.c[0] * k, y - q.c[1] * k, q.de[0] * k).i; };
const bola = (p, R) => { const g = grupo(p), b = grupo(g); astro(b, 'densidad-bola-acero', 0, 0, R); return Object.assign((x, y, k = 1) => { lleva(g, x, y); pon(b, { transform: k === 1 ? null : `scale(${r2(k)})` }); }, { g }); };
// Lo que está de pie: el centro en x y los pies en y.
const parada = (p, n, x, y, alto) => { const [w, h] = IL[n].de, k = alto / h; ilustra(p, n, x - w * k / 2, y - alto, w * k); return k; };
// La flecha del jalón: sale de (x, y), apunta a (X, Y) y mide L. Encima de una ilustración lleva su orilla.
const jalon = (p, h = 14, c = '') => { const f = sobre(p, `tz-flecha ${c}`, h); return Object.assign((x, y, X, Y, L) => { const d = Math.hypot(X - x, Y - y) || 1; f(x, y, x + (X - x) / d * L, y + (Y - y) / d * L); }, { ver: f.ver }); };
const GRIS = 'tz-flecha--neutra';
// La lupa: sus dos guías salen del punto que mira y tocan el círculo sin cruzarlo.
function lupa(p, px, py, cx, cy, R, mira = 6) {
  const d = Math.hypot(px - cx, py - cy), b = Math.atan2(py - cy, px - cx), a = Math.acos(R / d), q = s => `${r1(cx + R * Math.cos(b + s * a))} ${r1(cy + R * Math.sin(b + s * a))}`, id = unico('gu-lupa');
  circulo(crea('clipPath', { id }, crea('defs', {}, p)), cx, cy, R); traza(p, `M${q(-1)}L${px} ${py}L${q(1)}`, 'gu-lupa__guia'); if (mira) circulo(p, px, py, mira, 'gu-lupa__mira'); circulo(p, cx, cy, R, 'gu-lupa');
  return { dentro: crea('g', { 'clip-path': `url(#${id})` }, p), orilla: () => circulo(p, cx, cy, R, 'gu-lupa__orilla') };
}
// La ecuación de Kepler: de la anomalía media M a la excéntrica E, con M = E − e sen E. Desde π, Newton no se pasa.
const kepler = (M, e) => { M = Math.atan2(Math.sin(M), Math.cos(M)); const s = M < 0 ? -1 : 1, m = Math.abs(M); let E = e > .5 ? Math.PI : m; for (let i = 0; i < 60; i++) { const d = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-11) break; } return s * E; };
// Un planeta cualquiera: el Sol le alumbra la mitad que le da la cara.
const planeta = (p, R, c = '') => { const g = grupo(p), q = grupo(g); circulo(q, 0, 0, R, `gu-planeta ${c}`); traza(q, `M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${r2(R * .55)} ${R} 0 0 0 0 ${-R}Z`, 'gu-planeta__noche'); circulo(q, 0, 0, R, 'gu-planeta__orilla'); return Object.assign((x, y, X, Y) => { lleva(g, x, y); pon(q, { transform: `rotate(${r2(Math.atan2(y - Y, x - X) * GR)})` }); }, { g }); };

/* ---------- La manzana y la Luna ----------
   En la lupa, una manzana cae en cámara lenta; afuera, la Luna da vueltas. Las dos flechas apuntan al centro de la Tierra: por eso el
   punto que mira la lupa está hasta arriba, donde «abajo» es hacia el centro. La Luna mide 0.27 de la Tierra y le da siempre la misma cara. */
const ML = { T: [344, 332], R: 97, L: 186, r: 26.4, LUPA: [110, 110, 106], PISO: 172, RAMA: [-14, 30, 196], MW: 34, CUELGA: 48.2, JALA: 56, DURA: 6.5, CAE: 1.3, TOCA: 3.1, VUELTA: 26 };
const manzana = con({ t: YA }, { t: 2.5 }, {
  caja: () => [0, 0, 560, 548],
  arma: capa => {
    const { T: [x, y], R, L, r, LUPA: [ux, uy, UR], PISO, RAMA, MW, CUELGA, JALA, DURA, CAE, TOCA, VUELTA } = ML, m = IL['gravitacion-manzana'], k = MW / m.de[0], alto = m.de[1] * k;
    circulo(capa, x, y, L, 'gu-orbita'); const { dentro, orilla } = lupa(capa, x, y - R, ux, uy, UR); astro(capa, TIERRA, x, y, R); circulo(capa, x, y, 4.5, 'gu-centro');
    const luna = grupo(capa); astro(luna, LUNA, 0, 0, r); const f = jalon(capa);
    ilustra(dentro, 'gravitacion-suelo-pasto', ux - 118, PISO - 1, 236); ilustra(dentro, 'gravitacion-rama', ...RAMA); const fruta = grupo(dentro); ilustra(fruta, 'gravitacion-manzana', -m.rabo[0] * k, 0, MW); const p = jalon(dentro, 13); orilla();
    return {
      pinta: ({ t }) => {
        const a = TAU * t / VUELTA + .3, X = x + L * Math.cos(a), Y = y - L * Math.sin(a), s = t % DURA, u = entre(s, CAE, TOCA), o = seVe(s, DURA), b = CUELGA + (PISO + 2 - alto - CUELGA) * u * u;
        lleva(luna, X, Y, -a * GR); f(X, Y, x, y, JALA); lleva(fruta, ux, b); claro(fruta, o); p(ux + 2, b + alto * .56, ux + 2, 1e4, 46); p.ver(o);
      },
      corre: vuelve(VUELTA)
    };
  }
});

/* ---------- Dos bolas que se jalan ----------
   Las dos flechas miden siempre lo mismo: F/d², con d en veces la distancia r. Abajo, la misma flecha más grande, bajo la de F: al
   doble de distancia caben cuatro; al triple, nueve. */
// Una flecha gruesa, acostada: mide L de la cola a la punta.
const gruesa = (x, y, L, h) => { const c = Math.min(h * .82, L * .56), w = h * .29; return `M${r2(x)} ${r2(y - w)}H${r2(x + L - c)}V${r2(y - h / 2)}L${r2(x + L)} ${r2(y)}L${r2(x + L - c)} ${r2(y + h / 2)}V${r2(y + w)}H${r2(x)}Z`; };
const JA = { X: 56, U: 156, Y: 58, R: 34, F: 68, BX: 40, BL: 484, BY: [262, 364], H: 68 };
const jala = {
  inicio: { d: 1 }, final: { d: 2 },
  caja: () => [0, 0, 560, 412],
  arma: (capa, e0) => {
    const { X, U, Y, R, F, BX, BL, BY, H } = JA; linea(capa, X, Y, X, Y + 62, 'gu-guia'); const g2 = linea(capa, 0, Y, 0, Y + 62, 'gu-guia'), b1 = bola(capa, R), b2 = bola(capa, R), f1 = jalon(capa), f2 = jalon(capa), c = cota(capa, { letra: 'fg-t--acento' }); b1(X, Y);
    traza(capa, gruesa(BX, BY[0], BL, H), 'gu-f gu-f--entera'); rotulo(capa, BX - 12, BY[0] + 8, 'F', 'fg-t--acento', izq); const L = Array.from({ length: 9 }, (_, i) => traza(capa, null, i ? 'gu-f gu-f--otra' : 'gu-f gu-f--esta'));
    return {
      pinta: ({ d }) => {
        const x = X + U * d, q = 1 / (d * d); b2(x, Y); pon(g2, { x1: r1(x), x2: r1(x) }); f1(X, Y, x, Y, F * q); f2(x, Y, X, Y, F * q); c(X, Y + 56, x, Y + 56, Math.abs(d - 1) < .005 ? 'r' : `${num(d, 1)}r`);
        const n = Math.round(d), caben = n > 1 ? 1 - entre(Math.abs(d - n), .02, .12) : 0; L.forEach((p, i) => { const si = !i || (i < n * n && caben > .01); ver(p, si); if (si) { pon(p, { d: gruesa(BX + i * BL * (i ? 1 / (n * n) : q), BY[1], BL * (i ? 1 / (n * n) : q), H) }); if (i) claro(p, caben); } });
      },
      asas: [{ nombre: 'La distancia', en: ({ d }) => [X + U * d, Y], r: 11, clase: 'gu-asa', dicho: ({ d }) => `${num(d, 1)} veces la distancia: la fuerza se divide entre ${num(d * d, 2)}`, mueve: (e, x) => ({ d: imana(clamp(Math.round((x - X) / U * 10) / 10, 1, 3), [1, 2, 3], .12) }), pasa: (e, q) => ({ d: clamp(Math.round((e.d + .1 * Math.sign(q)) * 10) / 10, 1, 3) }) }]
    };
  },
  dice: ({ d }) => ({ d: Math.abs(d - 1) < .005 ? 'r' : `${num(d, 1)}r`, f: Math.abs(d - 1) < .005 ? 'F' : fr('F', num(d * d, 2)) }),
  todos: () => [{ d: 1 }, { d: 2 }, { d: 2.9 }],
  guion: { de: e => e.d, pone: v => ({ d: v }), pasos: [[1, 10, 1000], [2, 1900, 2600], [3, 1900, 2600], [2, 1500, 10]] }
};

// La ley, con sus letras: r va de centro a centro. «d» es la distancia, en veces la del principio.
const LE = { tele: { W: 1080, X: 120, D: 740, R: [60, 34] }, lee: { W: 560, X: 76, D: 354, R: [42, 25] }, Y: 98, F: .235, DE: [.82, 1.2] };
const ley = {
  inicio: { d: 1 }, final: { d: 1 },
  caja: modo => [0, 0, LE[modo === 'tele' ? 'tele' : 'lee'].W, 204],
  arma: (capa, e0, modo) => {
    const { X, D, R: [RA, RB] } = LE[modo === 'tele' ? 'tele' : 'lee'], { Y, F, DE } = LE; linea(capa, X, Y, X, Y + 88, 'gu-guia'); const g = linea(capa, 0, Y, 0, Y + 88, 'gu-guia'), a = bola(capa, RA), b = bola(capa, RB), f1 = jalon(capa, 17), f2 = jalon(capa, 17), c = cota(capa, { letra: 'fg-t--acento' }), n = [0, 1].map(() => rotulo(capa, 0, Y - 17, 'F', 'fg-t--acento')); a(X, Y); circulo(capa, X, Y, 4, 'gu-centro'); const p = circulo(capa, 0, Y, 4, 'gu-centro'); rotulo(capa, X, Y - RA - 12, 'm_1'); const m = rotulo(capa, 0, Y - RB - 12, 'm_2');
    return {
      pinta: ({ d }) => { const x = X + D * d, L = F * D / (d * d); b(x, Y); pon(g, { x1: r1(x), x2: r1(x) }); pon(p, { cx: r1(x) }); pon(m, { x: r1(x) }); f1(X, Y, x, Y, L); f2(x, Y, X, Y, L); pon(n[0], { x: r1(X + (RA + L) / 2) }); pon(n[1], { x: r1(x - (RB + L) / 2) }); c(X, Y + 82, x, Y + 82, 'r'); },
      asas: [{ nombre: 'La distancia entre las dos masas', en: ({ d }) => [X + D * d, Y], r: 11, clase: 'gu-asa', mueve: (e, x) => ({ d: clamp(r2((x - X) / D), ...DE) }), pasa: (e, q) => ({ d: clamp(r2(e.d + .02 * Math.sign(q)), ...DE) }) }]
    };
  }
};

// Las proporciones, a escala: el doble de masa, el doble de distancia y el triple. La bola de 2m es del mismo acero: su radio es ∛2 más grande.
const FI = { X: 50, U: 154, Y: [40, 142, 244, 346], R: 23, F: 62, DURA: 13, D: [1, 1, 2, 3], M: [1, 2, 1, 1], E: [0, 1.2, 3, 5.2] };
const filas = con({ t: YA }, { t: 9 }, {
  caja: modo => modo === 'tele' ? [0, -46, 560, 448] : [0, 0, 560, 402],
  arma: capa => {
    const { X, U, Y, R, F, DURA, D, M, E } = FI, L = Y.map((y, i) => { const g = linea(capa, 0, y, 0, y + 46, 'gu-guia'); linea(capa, X, y, X, y + 46, 'gu-guia'); const a = bola(capa, R), b = bola(capa, R), antes = i > 1 ? jalon(capa, 14, 'gu-antes') : null, f = jalon(capa), c = cota(capa, { letra: i > 1 ? 'fg-t--acento' : 'tz-t' }), m = i === 1 ? rotulo(capa, X + 38, y - 20, '2m', 'fg-t--acento') : null; return { y, g, a, b, f, c, m, antes, d: D[i], n: M[i], e: E[i] }; });
    return {
      pinta: ({ t }) => {
        const vuelve1 = va(t, DURA - 1.6, DURA - .4);
        L.forEach(({ y, g, a, b, f, c, m, antes, d, n, e }) => {
          const u = va(t, e, e + (d > 1 ? .9 * d : 1.1)) * (1 - vuelve1), D1 = mezcla(1, d, u), M1 = mezcla(1, n, u), x = X + U * D1; a(X, y, Math.cbrt(M1)); b(x, y); pon(g, { x1: r1(x), x2: r1(x) }); f(x, y, X, y, F * M1 / (D1 * D1)); if (antes) { antes(x, y, X, y, F); antes.ver(entre(u, 0, .1)); }
          c(X, y + 40, x, y + 40, d === 1 || u < .02 ? 'r' : u > .98 ? `${d}r` : `${num(D1, 1)}r`); if (m) claro(m, entre(u, .8, 1));
        });
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- Las cargas y las masas ----------
   Cada par sale del reposo y se mueve como dice 1/d²: los que se atraen caen uno hacia el otro, y los que se repelen se van frenando
   su empuje. d = d₀cos²β y t ∝ β + sen β cos β; al repelerse, con cosh y senh. */
const CG = { R: 25, D0: 168, TOCAN: 52, D1: 62, DURA: 5.4, SALE: 1.1, LLEGA: 3.2 };
const halla = (f, y, a, b) => { for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) < y) a = m; else b = m; } return (a + b) / 2; };
const seJuntan = u => { const { D0, TOCAN } = CG, B = Math.acos(Math.sqrt(TOCAN / D0)), f = b => b + Math.sin(2 * b) / 2; return D0 * Math.cos(halla(f, u * f(B), 0, B)) ** 2; };
const seVan = u => { const { D1 } = CG, B = Math.acosh(Math.sqrt(3.6)), f = b => b + Math.sinh(2 * b) / 2; return D1 * Math.cosh(halla(f, u * f(B), 0, B)) ** 2; };
const cargas = con({ t: YA }, { t: .8 }, {
  caja: () => [0, 0, 400, 214],
  arma: (capa, e0) => {
    const { R, DURA, SALE, LLEGA } = CG, masas = e0.son === 'masas', par = (y, tipo) => { const a = tipo === 'masas' ? bola(capa, R) : proton(capa, 0, 0, R), b = tipo === 'masas' ? bola(capa, R) : tipo === 'iguales' ? proton(capa, 0, 0, R) : electron(capa, R), f = jalon(capa), g = jalon(capa), s = tipo === 'iguales' ? -1 : 1, L = tipo === 'iguales' ? 62 : 58, nodo = q => q.g || q; return { y, a: nodo(a), b: nodo(b), f, g, s, L, d: tipo === 'iguales' ? seVan : seJuntan }; };
    const P = masas ? [par(107, 'masas')] : [par(52, 'otras'), par(162, 'iguales')];
    return {
      pinta: ({ t }) => { const o = seVe(t, DURA), u = entre(t, SALE, LLEGA); P.forEach(({ y, a, b, f, g, s, L, d }) => { const q = d(u) / 2; lleva(a, 200 - q, y); lleva(b, 200 + q, y); claro(a, o); claro(b, o); f(200 - q, y, 200 - q + s, y, L); g(200 + q, y, 200 + q - s, y, L); const v = o * (1 - entre(t, SALE, SALE + .5)); f.ver(v); g.ver(v); }); },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- Dos personas a un metro ----------
   A la misma escala: 1.60 y 1.70 m, con sus centros a 1 m. La fuerza, 2 × 10⁻⁷ N, es lo que pesa un granito de arena de cuarzo de
   0.25 mm: su volumen por 2,650 kg/m³ son 2.2 × 10⁻⁸ kg. */
const PE = { S: 226, X: [72, 298], PISO: 420, H: [1.6, 1.7], ARENA: [410, 418], LUPA: [460, 226, 92], F: 80 };
const personas = con({ t: YA }, { t: 3 }, {
  caja: () => [0, 0, 560, 474],
  arma: capa => {
    const { S, X, PISO, H, ARENA: [ax, ay], LUPA: [ux, uy, UR], F } = PE; linea(capa, 14, PISO + 1, 548, PISO + 1, 'fg-eje'); ['gravitacion-mujer-perfil', 'gravitacion-hombre-perfil'].forEach((n, i) => parada(capa, n, X[i], PISO + 1, H[i] * S));
    const f = [0, 1].map(() => jalon(capa, 15)), y = PISO - .62 * H[0] * S; X.forEach((x, i) => rotulo(capa, x + (i ? -1 : 1) * F * .7, y - 16, 'F', 'fg-t--acento')); cota(capa, { dy: 27, letra: 'fg-t' })(X[0], PISO + 20, X[1], PISO + 20, '1 m');
    const G = grupo(capa); circulo(capa, ax, ay, 1.6, 'gu-arena'); const { dentro, orilla } = lupa(G, ax, ay, ux, uy, UR, 7); const q = IL['gravitacion-granito-arena'].de, w = 122; ilustra(dentro, 'gravitacion-granito-arena', ux - w / 2, uy - w * q[1] / q[0] / 2, w); orilla(); rotulo(G, ux, uy - UR - 46, 'un granito de arena', 'tz-t'); rotulo(G, ux, uy - UR - 16, '2 × 10^{−7} N', 'fg-t--acento');
    return { pinta: ({ t }) => { claro(G, va(t, 1, 1.9)); const u = va(t, 0, .9); f.forEach((n, i) => { n(X[i], y, X[1 - i], y, F * u); }); }, corre: ({ t }, seg) => t >= 3 ? null : { t: Math.min(3, t + seg) } };
  }
});

/* ---------- El peso ----------
   Una persona parada en la Tierra, muy exagerada para que se vea. Se puede llevar alrededor: su peso apunta siempre al centro. */
const PS = { T: [280, 238], R: 102, H: 132, JALA: 70 };
const peso = {
  inicio: { a: 0 }, final: { a: 34 },
  caja: () => [0, 0, 560, 476],
  arma: capa => {
    const { T: [x, y], R, H, JALA } = PS; astro(capa, TIERRA, x, y, R); const l = linea(capa, x, y, x, y, 'gu-radio'), g = grupo(capa), q = IL['gravitacion-mujer-perfil'], k = H / q.de[1]; ilustra(g, 'gravitacion-mujer-perfil', -q.medio[0] * k, -R - H + 1, q.de[0] * k);
    circulo(capa, x, y, 5, 'gu-centro'); const f = jalon(capa, 15), M = rotulo(capa, 0, 0, 'M', 'gu-t--sobre'), Q = rotulo(capa, 0, 0, 'R', 'gu-t--sobre'), P = rotulo(capa, 0, 0, 'P', 'fg-t--acento');
    return {
      pinta: ({ a }) => { const s = Math.sin(a / GR), c = Math.cos(a / GR), en = (d, w = 0) => [x + d * s + w * c, y - d * c + w * s], B = en(R + .56 * H); lleva(g, x, y, a); f(...B, x, y, JALA); const F = en(R); pon(l, { x2: r1(F[0]), y2: r1(F[1]) }); [[M, en(-34)], [Q, en(R * .44, 20)], [P, en(R + .36 * H, 32)]].forEach(([n, [u, v]]) => pon(n, { x: r1(u), y: r1(v + 8) })); },
      asas: [{ nombre: 'La persona, alrededor de la Tierra', en: ({ a }) => [x + (R + H * .56) * Math.sin(a / GR), y - (R + H * .56) * Math.cos(a / GR)], r: 14, clase: 'gu-asa', mueve: (e, u, v) => ({ a: Math.round(Math.atan2(u - x, y - v) * GR) }), pasa: (e, d) => ({ a: (e.a + 10 * Math.sign(d)) % 360 }) }]
    };
  },
  guion: { de: e => e.a, pone: v => ({ a: v }), pasos: [[0, 10, 1000], [120, 3000, 900], [240, 3000, 900], [360, 3000, 10]] }
};

/* ---------- Lejos, g baja ----------
   El satélite va sobre una recta que sale del centro de la Tierra; arriba, sobre las mismas distancias, g = 10/d². Su flecha mide
   12 puntos por cada m/s². Con «trampa», sin gráfica: la altura y la distancia al centro. */
const LJ = { X: 134, U: 125, Y: 318, BASE: 196, G: 17, JALA: 12, ALTO: 78, HASTA: 3.16 };
const lejos = {
  inicio: { d: 1 }, final: { d: 2 },
  caja: (modo, e) => e.trampa ? [0, 186, 424, 292] : [0, 0, 560, 450],
  arma: (capa, e0) => {
    const { X, U, Y, BASE, G, JALA, ALTO, HASTA } = LJ, T = e0.trampa, x = d => X + U * d, g = d => 10 / (d * d), yg = d => BASE - G * g(d);
    linea(capa, X, Y, x(T ? 2 : HASTA), Y, 'gu-guia'); astro(capa, TIERRA, X, Y, U); linea(capa, X, Y, x(1), Y, 'gu-radio'); circulo(capa, X, Y, 5, 'gu-centro');
    let sube = null, punto = null, n = null, toca = null;
    if (T) { linea(capa, X, Y, X, Y + U, 'gu-radio'); linea(capa, X, Y + U, X, Y + 148, 'gu-guia'); linea(capa, x(2), Y, x(2), Y + 148, 'gu-guia'); cota(capa, { letra: 'fg-t' })(x(1), Y - 74, x(2), Y - 74, 'R'); cota(capa, { letra: 'fg-t--acento' })(X, Y + 142, x(2), Y + 142, '2R'); }
    else {
      const P = []; for (let d = 1; d <= HASTA; d += .04) P.push([x(d), yg(d)]); linea(capa, x(1), BASE, x(HASTA) + 6, BASE, 'fg-eje'); traza(capa, `${camino(...P)}L${x(HASTA)} ${BASE}H${x(1)}Z`, 'gu-bajo'); traza(capa, camino(...P), 'fg-linea fg-linea--acento');
      [1, 2, 3].forEach(d => { linea(capa, x(d), BASE - 5, x(d), BASE + 6, 'fg-eje'); rotulo(capa, x(d), BASE + 28, d > 1 ? `${d}R` : 'R', 'tz-t'); }); sube = linea(capa, 0, Y - ALTO / 2 - 4, 0, BASE + 38, 'gu-guia'); toca = linea(capa, 0, BASE, 0, 0, 'gu-guia'); punto = circulo(capa, 0, 0, 6.5, 'gu-punto'); n = rotulo(capa, 0, 0, '', 'fg-t--acento', der);
    }
    const q = IL['gravitacion-satelite'], s = grupo(capa), k = ALTO / q.de[0]; const i = grupo(s); ilustra(i, 'gravitacion-satelite', -q.c[0] * k, -q.c[1] * k, ALTO); pon(i, { transform: 'rotate(90)' }); const f = jalon(capa, 15);
    return {
      pinta: ({ d }) => { lleva(s, x(d), Y); f(x(d), Y, X, Y, JALA * g(d)); if (T) return; pon(sube, { x1: r1(x(d)), x2: r1(x(d)) }); pon(toca, { x1: r1(x(d)), x2: r1(x(d)), y2: r1(yg(d)) }); pon(punto, { cx: r1(x(d)), cy: r1(yg(d)) }); escribe(n, `${num(g(d), 1)} m/s²`); pon(n, { x: r1(Math.min(x(d) + 14, 470)), y: r1(yg(d) - mezcla(6, 17, entre(d, 2.2, 2.7))) }); },
      asas: T ? [] : [{ nombre: 'La distancia al centro de la Tierra', en: ({ d }) => [x(d), Y], r: 13, clase: 'gu-asa', dicho: ({ d }) => `a ${num(d, 1)} radios del centro, g es ${num(g(d), 1)} metros por segundo al cuadrado`, mueve: (e, u) => ({ d: imana(clamp(Math.round((u - X) / U * 20) / 20, 1, 3), [1, 2, 3], .1) }), pasa: (e, w) => ({ d: clamp(Math.round((e.d + .1 * Math.sign(w)) * 10) / 10, 1, 3) }) }]
    };
  },
  dice: ({ d }) => ({ d: Math.abs(d - 1) < .005 ? 'R' : `${num(d, 2)}R`, g: Math.abs(d - 1) < .005 ? 'g = 10&nbsp;m/s²' : `g ${Math.abs(10 / (d * d) * 10 - Math.round(100 / (d * d))) < 1e-6 ? '=' : '≈'} ${num(10 / (d * d), 1)}&nbsp;m/s²` }),
  todos: () => [{ d: 1 }, { d: 2.95 }],
  guion: { de: e => e.d, pone: v => ({ d: v }), pasos: [[1, 10, 1200], [2, 2200, 2600], [3, 2200, 2600], [2, 1600, 10]] }
};

/* ---------- La báscula ----------
   La misma astronauta con su traje: 70 + 80 = 150 kg. En la Tierra pesa 1,500 N y en la Luna, 240. Las flechas van a escala, 1 punto por
   cada 8.4 N, y la carátula da la vuelta en 2,000 N. */
const BA = { X: [134, 416], PISO: 404, W: 152, H: 284, SUELO: 256, M: 150, G: [10, 1.6], N: 8.4 };
// La báscula, apoyada en el piso, con su aguja. Da dónde queda su plataforma.
function pesa(p, x, piso, w, tope) {
  const q = IL['gravitacion-bascula'], k = w / q.de[0], alto = q.de[1] * k, y = piso - alto; ilustra(p, 'gravitacion-bascula', x - w / 2, y, w); const cx = x - w / 2 + q.caratula[0] * k, cy = y + q.caratula[1] * k, r = q.rc * k, a = v => (-135 + 270 * v / tope) / GR;
  for (let i = 0; i <= 8; i++) { const b = (-135 + 270 * i / 8) / GR; linea(p, cx + r * .74 * Math.sin(b), cy - r * .74 * Math.cos(b), cx + r * .94 * Math.sin(b), cy - r * .94 * Math.cos(b), 'gu-marca'); }
  const n = linea(p, cx, cy, cx, cy, 'gu-aguja'); circulo(p, cx, cy, r * .13, 'gu-eje'); return { y: y + 1.5, aguja: v => pon(n, { x2: r2(cx + r * .8 * Math.sin(a(v))), y2: r2(cy - r * .8 * Math.cos(a(v))) }) };
}
// Una franja de suelo: su orilla de arriba en «y»; se corta a «alto».
const suelo = (p, n, x, y, w, alto) => { const { de: [W, H], orilla: [, o] } = IL[n], k = w / W; trozo(p, n, [0, 0, W, alto / k, W, H], x, y - o * k, w, alto); };
const vibra = t => 1 - Math.exp(-2.1 * t) * Math.cos(8.5 * t);
const bascula = con({ t: YA }, { t: 5 }, {
  caja: () => [0, 0, 560, 478],
  arma: capa => {
    const { X, PISO, W, H, SUELO, M, G, N } = BA, L = X.map((x, i) => {
      suelo(capa, i ? 'gravitacion-suelo-luna' : 'gravitacion-suelo-pasto', x - SUELO / 2, PISO, SUELO, 42); const b = pesa(capa, x, PISO + 1, W, 2000); parada(capa, 'gravitacion-astronauta', x, b.y, H); const y = b.y - H * .66, P = M * G[i], f = jalon(capa, 16);
      f(x, y, x, 1e4, P / N); rotulo(capa, x, b.y - H - 14, `${M} kg`); rotulo(capa, x + 72, y + 9, i ? '240 N' : '1,500 N', 'fg-t--acento', der); rotulo(capa, x, PISO + 68, i ? 'en la Luna' : 'en la Tierra', 'tz-t'); return { b, P };
    });
    return { pinta: ({ t }) => L.forEach(({ b, P }) => b.aguja(P * vibra(t))), corre: ({ t }, seg) => t >= 5 ? null : { t: Math.min(5, t + seg) } };
  }
});
// En una base en la Luna, sin traje: la misma persona de 60 kg pesa 96 N. La carátula da la vuelta en 800 N.
const BS = { X: 280, PISO: 352, R: 262, W: 132, H: 208 };
const base = con({ t: YA }, { t: 5 }, {
  caja: () => [0, 0, 560, 408],
  arma: capa => {
    const { X, PISO, R, W, H } = BS, y0 = PISO - 2; astro(capa, TIERRA, 52, 46, 27); traza(capa, `M${X - R} ${y0}A${R} ${R} 0 0 1 ${X + R} ${y0}Z`, 'gu-domo'); [.38, .74].forEach(u => traza(capa, `M${r1(X - R * u)} ${y0}A${r1(R * u)} ${R} 0 0 1 ${r1(X + R * u)} ${y0}`, 'gu-domo__varilla')); [.34, .68].forEach(u => { const w = R * Math.sqrt(1 - u * u); linea(capa, X - w, y0 - R * u, X + w, y0 - R * u, 'gu-domo__varilla'); });
    suelo(capa, 'gravitacion-suelo-luna', 0, PISO, 560, 50); recta(capa, X - R - 5, PISO - 5, 2 * R + 10, 8, 'gu-piso', { rx: 3 }); const b = pesa(capa, X, PISO - 4, W, 800); parada(capa, 'gravitacion-astronauta-base', X, b.y, H); const y = b.y - H * .54; jalon(capa, 15)(X, y, X, 1e4, 48); rotulo(capa, X + 52, y + 30, '96 N', 'fg-t--acento', der);
    return { pinta: ({ t }) => b.aguja(96 * vibra(t)), corre: ({ t }, seg) => t >= 5 ? null : { t: Math.min(5, t + seg) } };
  }
});

/* ---------- Otros planetas ----------
   La masa son los puntitos: 48 por cada M, repartidos parejo. En los cuatro se suelta una manzana desde la misma altura, y cada una cae
   con la g de su planeta: M/R². */
const PL = { R: 42, N: 48, CAE: 94, T: 1.5, SUELTA: 1.2, DURA: 7.2, JALA: 36, MW: 27, tele: { W: 880, alto: 344, en: [[92, 134], [300, 134], [536, 134], [772, 134]] }, cel: { W: 440, alto: 612, en: [[106, 134], [330, 134], [110, 402], [330, 402]] }, Q: [[1, 1, 'M, R', 'g'], [2, 1, '2M, R', '2g'], [1, 2, 'M, 2R', 'g/4'], [4, 2, '4M, 2R', 'g']] };
const planetas = con({ t: YA }, { t: 1.2 }, {
  caja: modo => { const T = PL[modo === 'cel' ? 'cel' : 'tele']; return [0, 0, T.W, T.alto]; },
  arma: (capa, e0, modo) => {
    const { R, N, CAE, T, SUELTA, DURA, JALA, MW, Q } = PL, m = IL['gravitacion-manzana'], k = MW / m.de[0], alto = m.de[1] * k;
    const L = PL[modo === 'cel' ? 'cel' : 'tele'].en.map(([x, y], i) => {
      const [M1, R1, s, sg] = Q[i], r = R * R1, g = M1 / (R1 * R1); circulo(capa, x, y + r, r, 'gu-mundo'); for (let j = 0; j < N * M1; j++) { const d = (r - 6) * Math.sqrt((j + .5) / (N * M1)), a = j * 2.39996; circulo(capa, r1(x + d * Math.cos(a)), r1(y + r + d * Math.sin(a)), 2.3, 'gu-masa'); }
      circulo(capa, x, y + r, 3.6, 'gu-centro'); const q = grupo(capa); ilustra(q, 'gravitacion-manzana', -m.rabo[0] * k, -alto, MW); const f = flecha(capa, 'tz-flecha', 14), yf = y - CAE - alto * .5; f(x + 31, yf, x + 31, yf + JALA * g); if (sg === 'g/4') fraccion(capa, x + 54, yf + 2, 'g', '4', 'fg-t--acento'); else rotulo(capa, x + 46, yf + 12, sg, 'fg-t--acento', der); rotulo(capa, x, y + 2 * r + 30, s); return { x, y, g, q };
    });
    return { pinta: ({ t }) => { const o = seVe(t, DURA); L.forEach(({ x, y, g, q }) => { lleva(q, x, y + 1 - CAE * Math.max(0, 1 - g * Math.max(0, (t - SUELTA) / T) ** 2)); claro(q, o); }); }, corre: vuelve(DURA) };
  }
});
// Cuatro mundos de verdad, del mismo tamaño para compararlos. Las manzanas caen 5 m y tardan lo que tardarían: en la Tierra, 1 s.
const MU = { X: [70, 210, 350, 490], R: 60, Y: 310, G: [1.6, 3.7, 10, 25], S: 7.6, MW: 38, SUELTA: 1.6, DURA: 7, Q: ['luz-luna', 'gravitacion-marte', TIERRA, 'gravitacion-jupiter'], N: ['Luna', 'Marte', 'Tierra', 'Júpiter'] };
const mundos = con({ t: YA }, { t: 1 }, {
  caja: () => [0, 0, 560, 436],
  arma: capa => {
    const { X, R, Y, G, S, MW, SUELTA, DURA, Q, N } = MU, m = IL['gravitacion-manzana'], k = MW / m.de[0], alto = m.de[1] * k, y0 = 24 + alto, y1 = Y - R + 1, L = X.map((x, i) => { const q = grupo(capa); ilustra(q, 'gravitacion-manzana', -m.rabo[0] * k, -alto, MW); astro(capa, Q[i], x, Y, R); flecha(capa, 'tz-flecha', 15)(x + 38, y0 - alto / 2, x + 38, y0 - alto / 2 + S * G[i]); rotulo(capa, x, Y + R + 30, N[i]); rotulo(capa, x, Y + R + 56, `${G[i]} m/s²`, 'fg-t--acento'); return { x, q, g: G[i], gas: i === 3 }; });
    return { pinta: ({ t }) => { const o = seVe(t, DURA); L.forEach(({ x, q, g, gas }) => { const s = Math.max(0, t - SUELTA), u = Math.min(1, g * s * s / 10); lleva(q, x, mezcla(y0, y1, u)); claro(q, gas ? o * (1 - entre(u, .86, 1)) : o); }); }, corre: vuelve(DURA) };
  }
});

/* ---------- El cañón de Newton ----------
   La cima está a medio radio de altura, exagerada como en su dibujo. Cada bala sale de lado con «f» veces la rapidez de la órbita
   circular y va en su cónica, con el centro de la Tierra en un foco y su punto más lejano en la boca del cañón: e = 1 − f²,
   a = r₀/(2 − f²) y t ∝ E + e sen E. */
const CN = { T: [332, 238], R: 149, R0: 224, K: .256, F: [.45, .66, .8, .88, 1], SALE: [.9, 2.8, 5, 7.6, 11], VUELTA: 9, DURA: 30, V: 70, NEWTON: [0, 296, 122] };
const tiro = f => {
  const { R, R0, VUELTA } = CN, e = 1 - f * f, a = R0 / (1 + e), b = a * Math.sqrt(1 - e * e), w = TAU / VUELTA * (R0 / a) ** 1.5, q = (1 - R / a) / (e || 1), E1 = e > 1e-6 && -q <= 1 && a * (1 - e) < R ? Math.acos(-q) : TAU, en = E => [a * (Math.cos(E) + e), b * Math.sin(E)];
  return { choca: E1 < TAU, tarda: (E1 + e * Math.sin(E1)) / w, E1, en, E: t => { const M = w * t; let E = M; for (let i = 0; i < 30; i++) E -= (E + e * Math.sin(E) - M) / (1 + e * Math.cos(E)); return E; } };
};
const canon = {
  inicio: { f: null, t: YA }, final: { f: null, t: 16 },
  caja: () => [0, 0, 560, 470],
  arma: capa => {
    const { T: [x, y], R, R0, K, F, SALE, DURA, V, NEWTON } = CN, c = IL['gravitacion-cima-canon'], xy = ([u, d]) => [x + d, y - u], hilo = (E0, E1, en) => { const n = Math.max(2, Math.ceil((E1 - E0) * 14)); return camino(...Array.from({ length: n + 1 }, (_, i) => xy(en(E0 + (E1 - E0) * i / n)))); };
    const D = F.map(f => { const q = tiro(f); return { ...q, n: traza(capa, null, q.choca ? 'gu-tiro' : 'gu-tiro gu-tiro--orbita') }; }), libre = traza(capa, null, 'gu-tiro gu-tiro--orbita'), B = [...F, 1].map(() => circulo(capa, 0, 0, 6, 'gu-bala'));
    ilustra(capa, 'gravitacion-cima-canon', x - c.boca[0] * K, y - R0 - c.boca[1] * K, c.de[0] * K); astro(capa, TIERRA, x, y, R); circulo(capa, x, y, 4.5, 'gu-centro'); const H = [...F, 1].map(() => circulo(capa, 0, 0, 5, 'gu-bala')), v = flecha(capa, `tz-flecha ${GRIS}`, 14); ilustra(capa, 'gravitacion-newton', ...NEWTON);
    // una bala: por dónde ha pasado y dónde va; al llegar al suelo, ahí se queda
    const bala = (q, n, b, h, t, o) => { const si = t > 0, llego = q.choca && t >= q.tarda, E = si ? (llego ? q.E1 : q.E(t)) : 0; ver(n, si); claro(b, si && !llego ? o : 0); claro(h, llego ? o : 0); if (!si) return; const [u, w] = xy(q.en(E)); pon(n, { d: hilo(0, Math.min(E, TAU), q.en), opacity: o < 1 ? r2(o) : null }); pon(b, { cx: r1(u), cy: r1(w) }); pon(h, { cx: r1(u), cy: r1(w) }); };
    let mano = null, de = null;
    return {
      pinta: ({ f, t }) => {
        const solo = f != null; if (solo && de !== f) { de = f; mano = tiro(f); }
        const o = solo ? 1 : seVe(t, DURA), i = Math.max(0, SALE.findLastIndex(s => t > s - .5)); D.forEach((q, j) => bala(q, q.n, B[j], H[j], solo ? 0 : t - SALE[j], o)); const n = F.length; if (solo) bala(mano, libre, B[n], H[n], t, 1); else { ver(libre, false); claro(B[n], 0); claro(H[n], 0); }
        const L = V * (solo ? f : i ? mezcla(F[i - 1], F[i], va(t, SALE[i] - .5, SALE[i])) : F[0]); v(x, y - R0, x + L, y - R0);
      },
      corre: ({ f, t }, seg) => { if (f == null) return { t: (t + seg) % DURA }; const d = tiro(f); return { t: d.choca ? (t + seg) % (d.tarda + 1.2) : t + seg }; },
      asas: [{ nombre: 'La rapidez con que sale la bala', en: ({ f, t }) => { const i = Math.max(0, SALE.findLastIndex(s => t > s)); return [x + V * (f == null ? F[i] : f) + 16, y - R0]; }, r: 10, mueve: (e, u) => { const f = imana(clamp(Math.round((u - 16 - x) / V * 50) / 50, .3, 1), [1], .03); return { f, t: f === e.f ? e.t : .01 }; }, pasa: (e, d) => ({ f: clamp(r2((e.f == null ? .8 : e.f) + .04 * Math.sign(d)), .3, 1), t: .01 }) }]
    };
  }
};

/* ---------- La Luna cae ----------
   Cada paso es la novena parte de la vuelta, unos 3 días. En gris, por dónde se iría derecho; en el color del nivel, cuánto cayó en ese
   tiempo: la diferencia entre los dos lugares. Los pasos van a escala con la órbita; la Tierra y la Luna, más grandes. */
const LC = { C: [256, 268], L: 200, N: 9, PASO: 2, DURA: 22.5, RT: 38, RL: 17, DIAS: 27.3 };
const cae = con({ t: YA }, { t: 18.5 }, {
  caja: () => [0, 0, 560, 536],
  arma: capa => {
    const { C: [x, y], L, N, PASO, DURA, RT, RL, DIAS } = LC, A = TAU / N, en = a => [x + L * Math.cos(a), y - L * Math.sin(a)], recto = (a, d) => [x + L * (Math.cos(a) - d * Math.sin(a)), y - L * (Math.sin(a) + d * Math.cos(a))]; circulo(capa, x, y, L, 'gu-orbita'); astro(capa, TIERRA, x, y, RT);
    const P = Array.from({ length: N }, () => ({ v: flecha(capa, `tz-flecha tz-flecha--fina ${GRIS}`, 11), f: flecha(capa, 'tz-flecha', 14) })), rotulos = [rotulo(capa, x + L + 14, y - 82, 'seguiría', 'tz-t', der), rotulo(capa, x + L + 14, y - 58, 'derecho', 'tz-t', der), rotulo(capa, x + 192, y - 152, 'cae', 'fg-t--acento')], sola = grupo(capa), luna = grupo(capa); astro(sola, LUNA, 0, 0, RL); astro(luna, LUNA, 0, 0, RL); const n = rotulo(capa, x, y + RT + 32, '', 'fg-t');
    return {
      pinta: ({ t }) => {
        const o = seVe(t, DURA), w = Math.min(t / PASO, N), i = Math.min(N - 1, Math.floor(w)); P.forEach(({ v, f }, j) => { const d = clamp(w - j, 0, 1) * A, si = d > .004; ver(v.g, si); ver(f.g, si); if (!si) return; const a = j * A, p = en(a), q = recto(a, d), r = en(a + d); v(...p, ...q); f(...q, ...r); pon(v.g, { opacity: o < 1 ? r2(o) : null }); pon(f.g, { opacity: o < 1 ? r2(o) : null }); });
        const a = w * A, d = (w - i) * A, q = recto(i * A, d); lleva(luna, ...en(a), -a * GR); lleva(sola, ...q, -a * GR); claro(luna, o); claro(sola, w < N ? .42 * o * entre(d, .1, .3) : 0); rotulos.forEach((r, j) => claro(r, o * entre(w, j < 2 ? .35 : .75, j < 2 ? .6 : 1))); escribe(n, w >= N ? `${DIAS} días` : `día ${Math.max(1, Math.ceil(w / N * DIAS))}`); claro(n, o);
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- La estación espacial ----------
   A escala: el radio de la Tierra, 6,400 km, son 800 puntos, y los 400 km de altura, 50. Las flechas miden 12 puntos por cada m/s²: a
   6,800 km del centro, g = 10 × (6,400/6,800)² ≈ 8.9. La estación va mucho más grande. */
const ES = { S: [150, 216], RT: 800, H: 50, W: 142, JALA: 12, SUELO: 56, LUPA: [410, 150, 146], GIRA: .42, DURA: 40 };
// Una ventana a la escena: lo que se sale no se ve ni ocupa lugar.
const ventana = (p, W, H) => crea('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, p);
// El suelo que pasa debajo: la imagen, de «w» de ancho y con esa parte a la izquierda, gira alrededor del centro de la Tierra,
// recortada con su curva. Con esas medidas tapa todo lo que se ve, en todos los giros.
function mundo(p, x, y, R, w, parte, W, H) {
  const id = unico('gu-mundo'), D = crea('defs', {}, p); circulo(crea('clipPath', { id }, D), x, y, R); const c = crea('g', { 'clip-path': `url(#${id})` }, p); recta(c, 0, 0, W, H, 'gu-mar'); const g = grupo(c); ilustra(g, 'gravitacion-tierra-desde-orbita', x - w * parte, y - R - 6, w); circulo(p, x, y, R + 4, 'gu-aire');
  return a => pon(g, { transform: `rotate(${r2(a)} ${x} ${y})` });
}
// Abajo la Tierra no se corta: se pierde en el color de la página. Como las cortinas, va encima de la escena y se sale un poco.
function hastaAbajo(p, W, y, h) { const G = grupo(p.parentNode), id = unico('gu-fondo'), g = crea('linearGradient', { id, x2: 0, y2: 1 }, crea('defs', {}, G)); p.after(G); for (const [o, a] of [[0, 0], [.92, 1], [1, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, g); recta(G, -3, y, W + 6, h + 3, 'ba-nada', { fill: `url(#${id})` }); }
// La que flota: va y viene muy despacio, sin tocar nada.
const flota = (p, w) => { const g = grupo(p), [a, b] = IL['gravitacion-astronauta-flota'].de; ilustra(g, 'gravitacion-astronauta-flota', -w * .47, -w * b / a * .55, w); return (x, y, t) => lleva(g, x + w * .035 * Math.sin(.62 * t), y + w * .03 * Math.sin(.47 * t + 1), 5 * Math.sin(.33 * t)); };
const estacion = con({ t: YA }, { t: 4 }, {
  caja: () => [0, 0, 560, 490],
  arma: capa => {
    const { S: [x, y], RT, H, W, JALA, SUELO, LUPA: [ux, uy, UR], GIRA } = ES, cy = y + H + RT, esc = ventana(capa, 560, 490), gira = mundo(esc, x, cy, RT, 840, .36, 560, 490), q = IL['gravitacion-estacion-espacial'], k = W / q.de[0], g = 10 * (RT / (RT + H)) ** 2, { dentro, orilla } = (hastaAbajo(esc, 560, 412, 78), cortinas(esc, 560, 200, 490, 24), lupa(capa, x, y, ux, uy, UR, 0));
    ilustra(capa, 'gravitacion-estacion-espacial', x - q.c[0] * k, y - q.c[1] * k, W); const f1 = jalon(capa, 15), f2 = jalon(capa, 15), sy = cy - Math.sqrt(RT * RT - (x - SUELO) ** 2); f1(x, y, x, cy, JALA * g); f2(SUELO, sy, x, cy, JALA * 10); circulo(capa, SUELO, sy, 5, 'gu-punto'); rotulo(capa, x + 16, y + JALA * g - 2, 'casi 9 m/s²', 'gu-t--sobre', der); rotulo(capa, SUELO + 34, sy + 104, '10 m/s²', 'gu-t--sobre', der);
    const [mw, mh] = IL['gravitacion-modulo'].de, w = 2 * UR + 24; ilustra(dentro, 'gravitacion-modulo', ux - w / 2, uy - w / 2 - 4, w, w * mh / mw); const ella = flota(dentro, 232); orilla();
    return { pinta: ({ t }) => { gira(8 - GIRA * t); ella(ux + 2, uy + 14, t); }, corre: vuelve(ES.DURA) };
  }
});
// La nave y ella, con la misma flecha: caen igual, y por eso, vista desde adentro, ella no cae.
const NV = { C: [240, 742], RT: 398, L: 562, CAJA: 158, JALA: 88, DE: 14, DURA: 14 };
const caen = con({ t: YA }, { t: 7 }, {
  caja: () => [0, 0, 480, 412],
  arma: capa => {
    const { C: [x, y], RT, L, CAJA, JALA, DE, DURA } = NV, esc = ventana(capa, 480, 412), gira = mundo(esc, x, y, RT, 660, .56, 480, 412); hastaAbajo(esc, 480, 372, 40); cortinas(esc, 480, 300, 412, 26); traza(esc, `M${r1(x - L * Math.sin(.8))} ${r1(y - L * Math.cos(.8))}A${L} ${L} 0 0 1 ${r1(x + L * Math.sin(.8))} ${r1(y - L * Math.cos(.8))}`, 'gu-orbita');
    const g = grupo(esc), id = unico('gu-nave'), m = CAJA / 2; recta(crea('clipPath', { id }, crea('defs', {}, g)), -m, -m, CAJA, CAJA, null, { rx: 20 }); const q = crea('g', { 'clip-path': `url(#${id})` }, g); ilustra(q, 'gravitacion-modulo', -m, -m, CAJA); const ella = flota(q, 130); recta(g, -m, -m, CAJA, CAJA, 'gu-nave', { rx: 20 }); const f1 = jalon(g, 15), f2 = jalon(g, 15); f1(-m + 22, m, -m + 22, 1e4, JALA); f2(4, 6, 4, 1e4, JALA);
    return { pinta: ({ t }) => { const a = -DE + 2 * DE * t / DURA; lleva(g, x + L * Math.sin(a / GR), y - L * Math.cos(a / GR), a); claro(g, seVe(t, DURA)); gira(-a * .4); ella(4, 0, t); }, corre: vuelve(DURA) };
  }
});

/* ---------- Un planeta alrededor del Sol ----------
   La elipse, con e = 0.4; T va con la anomalía media, así que el planeta va más rápido cerca del Sol, como debe. La fuerza va a escala,
   (a/d)², y la rapidez, √(2a/d − 1). «areas»: doce pedazos que se barren en el mismo tiempo, y el que va barriendo. «foco»: el Sol se
   puede llevar del centro hacia la orilla; el largo de la elipse no cambia. */
const OR = { C: [260, 234], A: 232, E: .4, T: 22, F: 39, V: 71, SOL: 24, P: 13, EMAX: .8 };
const orbita = {
  inicio: o => ({ ver: 'fuerza', e: o.ver === 'foco' ? .6 : OR.E, m: .06, mano: false }), final: { m: .1 },
  caja: () => [0, 0, 560, 468],
  arma: (capa, e0) => {
    const { C: [x, y], A, T, F, V, SOL: RS, P, EMAX } = OR, ver1 = e0.ver, areas = ver1 === 'areas', foco = ver1 === 'foco';
    // el planeta en la vuelta «m»: dónde está, a qué distancia del Sol y hacia dónde va
    const en = (m, e) => { const E = kepler(TAU * m, e), b = A * Math.sqrt(1 - e * e), s = Math.sin(E), c = Math.cos(E), d = A * (1 - e * c), n = Math.hypot(A * s, b * c); return { p: [x + A * c, y - b * s], d, u: [-A * s / n, -b * c / n], v: Math.sqrt(2 * A / d - 1) }; };
    const pedazo = (m0, m1, e) => { const b = A * Math.sqrt(1 - e * e), [a0, b0] = en(m0, e).p, [a1, b1] = en(m1, e).p; return `M${r1(x + A * e)} ${y}L${r2(a0)} ${r2(b0)}A${A} ${r2(b)} 0 0 0 ${r2(a1)} ${r2(b1)}Z`; };
    if (areas) for (let i = 0; i < 12; i++) traza(capa, pedazo(i / 12, (i + 1) / 12, OR.E), i & 1 ? 'gu-area gu-area--b' : 'gu-area');
    const barre = areas ? traza(capa, null, 'gu-area gu-area--esta') : null, el = crea('ellipse', { cx: x, cy: y, rx: A, class: 'gu-orbita gu-orbita--llena' }, capa), cruz = `M${x - 7} ${y}h14M${x} ${y - 7}v14`; if (foco) linea(capa, x - A, y, x + A, y, 'gu-guia'); if (!areas) traza(capa, cruz, 'gu-cruz');
    const nc = areas ? null : rotulo(capa, x, y + (foco ? RS + 27 : 32), 'centro', 'tz-t'), otro = foco ? circulo(capa, 0, y, 5, 'gu-foco') : null, sol = grupo(capa), nf = foco ? rotulo(capa, 0, y + RS + 27, 'foco', 'fg-t--acento') : null; astro(sol, SOL, 0, 0, RS);
    const pl = planeta(capa, P), f = foco || areas ? null : jalon(capa, 14), v = foco ? null : sobre(capa, `tz-flecha ${GRIS}`, 13), nF = f ? rotulo(capa, 0, 0, 'F', 'fg-t--acento') : null, nV = v ? rotulo(capa, 0, 0, 'v') : null;
    const deDonde = (u, w, e) => { const nu = Math.atan2(y - w, u - x - A * e), E = 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2)); return ((E - e * Math.sin(E)) / TAU + 1) % 1; };
    return {
      pinta: ({ m, e }) => {
        const s = [x + A * e, y], q = en(m, e), [a, b] = q.p; pon(el, { ry: r2(A * Math.sqrt(1 - e * e)) }); lleva(sol, ...s); pl(a, b, ...s); if (barre) pon(barre, { d: pedazo(m - 1 / 12, m, e) });
        if (foco) { pon(otro, { cx: r1(x - A * e) }); pon(nf, { x: r1(s[0]) }); claro(nf, entre(e, .1, .2)); claro(otro, entre(e, .04, .1)); claro(nc, e < .1 ? 1 : entre(e, .2, .32)); }
        if (f) { const L = F * (A / q.d) ** 2, w = [(s[0] - a) / q.d, (s[1] - b) / q.d]; f(a, b, ...s, L); const k = entre(L, 34, 56), z = mezcla(Math.max(L, 24) + 17, L * .5 + 8, k), l = 19 * k; pon(nF, { x: r1(a + w[0] * z - w[1] * l), y: r1(b + w[1] * z + w[0] * l + 7) }); }
        if (v) { const L = V * q.v, h = [a + q.u[0] * L, b + q.u[1] * L]; v(a, b, ...h); pon(nV, { x: r1(h[0] + q.u[0] * 15), y: r1(h[1] + q.u[1] * 15 + 7) }); }
      },
      corre: ({ m, mano }, seg) => mano ? null : { m: (m + seg / T) % 1 },
      asas: foco ? [{ nombre: 'El Sol, del centro hacia la orilla', en: ({ e }) => [x + A * e, y], r: 13, clase: 'gu-asa', dicho: ({ e }) => `excentricidad ${num(e, 2)}`, mueve: (q, u) => ({ e: imana(clamp(r2((u - x) / A), 0, EMAX), [0], .04) }), pasa: (q, d) => ({ e: clamp(r2(q.e + .05 * Math.sign(d)), 0, EMAX) }) }]
        : [{ nombre: 'El planeta, en su órbita', en: ({ m, e }) => en(m, e).p, r: 15, clase: 'gu-asa', toma: () => ({ mano: true }), suelta: () => ({ mano: false }), mueve: ({ e }, u, w) => ({ m: r2(deDonde(u, w, e) * 100) / 100 }), pasa: ({ m }, d) => ({ m: (m + Math.sign(d) / 48 + 1) % 1 }) }]
    };
  }
};

/* ---------- Tres órbitas a la misma escala ----------
   La Tierra (e = 0.017), el Halley (a = 17.8 UA y e = 0.967) y ‘Oumuamua (e = 1.2, a 0.26 UA en lo más cerca). El Halley va con su ecuación
   de Kepler, 76 años en 40 s; ‘Oumuamua, con la suya, más despacio. La cola del cometa apunta siempre lejos del Sol. */
const CO = { ancha: { W: 880, S: 14.4, SOL: [696, 150], alto: 296 }, cel: { W: 560, S: 13, SOL: [486, 150], alto: 296 }, H: { a: 17.83, e: .967, T: 40, pasa: 12 }, O: { q: .2559, e: 1.2, pasa: 5, n: 1.6 }, DURA: 40 };
// El cometa: su cabeza en (x, y) y la cola del lado contrario al Sol, más larga entre más cerca.
const cola = (p, w0) => { const q = IL['gravitacion-cometa'], g = grupo(p), h = grupo(g), k = w0 / q.de[0]; ilustra(h, 'gravitacion-cometa', -q.cabeza[0] * k, -q.cabeza[1] * k, w0); return (x, y, X, Y, d) => { lleva(g, x, y, Math.atan2(y - Y, x - X) * GR); pon(h, { transform: `scale(${r2(mezcla(1, .44, entre(d, 1, 14)))})` }); }; };
const conicas = con({ t: YA }, { t: 13.2 }, {
  caja: modo => { const T = CO[modo === 'cel' ? 'cel' : 'ancha']; return [0, 0, T.W, T.alto]; },
  arma: (capa, e0, modo) => {
    const T = CO[modo === 'cel' ? 'cel' : 'ancha'], { W, S, SOL: [x, y], alto } = T, { H, O, DURA } = CO, b = Math.sqrt(1 - H.e * H.e), esc = escena(capa, W, 0, alto); if (W > 600) { ilustra(capa, 'gravitacion-kepler', 0, 24, 164); rotulo(capa, 82, 24 + 164 * 487 / 345 + 28, 'Johannes Kepler', 'tz-t'); }
    crea('ellipse', { cx: r1(x - H.a * H.e * S), cy: y, rx: r1(H.a * S), ry: r1(H.a * b * S), class: 'gu-orbita gu-orbita--llena' }, esc); circulo(esc, x - .017 * S, y, S, 'gu-orbita gu-orbita--esta');
    const ah = O.q / (O.e - 1), bh = ah * Math.sqrt(O.e * O.e - 1), hip = F => [x + S * ah * (Math.cosh(F) - O.e), y + S * bh * Math.sinh(F)], L = []; for (let F = -4; F <= 4.01; F += .1) L.push(hip(F)); traza(esc, camino(...L), 'gu-orbita gu-orbita--llena');
    const c = cola(esc, 112), o = grupo(esc), q = IL['gravitacion-oumuamua'].de; ilustra(o, 'gravitacion-oumuamua', -15, -15 * q[1] / q[0], 30); astro(esc, SOL, x, y, 6.5);
    linea(capa, x, 40, x, y - S - 5, 'gu-guia'); if (W > 600) rotulo(capa, x, 32, 'Tierra: casi un círculo', 'fg-t--acento'); else rotulo(capa, x + 12, 32, 'Tierra: casi un círculo', 'fg-t--acento', izq); rotulo(capa, x - H.a * H.e * S, y + 7, 'cometa Halley: muy alargada'); if (W > 600) { rotulo(capa, W - 4, y - 2, '‘Oumuamua:', '', izq); rotulo(capa, W - 4, y + 24, 'hipérbola', '', izq); } else rotulo(capa, W - 4, y + 114, '‘Oumuamua: hipérbola', '', izq); cortinas(esc, W, 0, alto, 1);
    return {
      pinta: ({ t }) => {
        const E = kepler(TAU * (t - H.pasa) / H.T, H.e), X = x + S * H.a * (Math.cos(E) - H.e), Y = y - S * H.a * b * Math.sin(E); c(X, Y, x, y, Math.hypot(X - x, Y - y) / S);
        const M = O.n * (t - O.pasa); let F = Math.asinh(M / O.e); for (let i = 0; i < 30; i++) F -= (O.e * Math.sinh(F) - F - M) / (O.e * Math.cosh(F) - 1); const [u, v] = hip(-F); lleva(o, u, v, 40 * t); ver(o, u < W + 20 && v > -20 && v < alto + 20);
      },
      corre: vuelve(DURA)
    };
  }
});
// El cometa del ejemplo: 2 UA en lo más cerca; lo más lejos es lo que se busca.
const CM = { X: 300, Y: 128, S: 15, a: 16, e: .875, T: 26 };
const cometa = con({ t: 9 }, { t: 9 }, {
  caja: () => [0, 0, 560, 306],
  arma: capa => {
    const { X, Y, S, a, e, T } = CM, A = a * S, b = A * Math.sqrt(1 - e * e), sx = X + A * e; crea('ellipse', { cx: X, cy: Y, rx: r1(A), ry: r1(b), class: 'gu-orbita gu-orbita--llena' }, capa); for (const x of [X - A, sx, X + A]) linea(capa, x, Y, x, Y + b + 36, 'gu-guia'); linea(capa, X - A, Y, X + A, Y, 'gu-guia'); astro(capa, SOL, sx, Y, 13);
    cota(capa, { dy: 28, letra: 'fg-t--acento' })(X - A, Y + b + 30, sx, Y + b + 30, '?'); cota(capa, { dy: 28 , letra: 'fg-t' })(sx, Y + b + 30, X + A, Y + b + 30, '2 UA'); const c = cola(capa, 124);
    return { pinta: ({ t }) => { const E = kepler(TAU * t / T, e), x = X + A * Math.cos(E), y = Y - b * Math.sin(E); c(x, y, sx, Y, Math.hypot(x - sx, y - Y) / S * .8); }, corre: vuelve(T) };
  }
});

/* ---------- Las vueltas ----------
   Cada uno con su distancia y su periodo, T = r^{3/2}. Los que dan la vuelta van dejando su camino hasta que la completan. */
const quetrae = (p, n, R) => { const g = grupo(p); if (n) astro(g, n, 0, 0, R); return Object.assign((x, y) => lleva(g, x, y), { g }); };
const arco = (x, y, R, u) => u <= .0005 ? null : u >= .9995 ? `M${r2(x + R)} ${y}A${r2(R)} ${r2(R)} 0 1 0 ${r2(x - R)} ${y}A${r2(R)} ${r2(R)} 0 1 0 ${r2(x + R)} ${y}` : `M${r2(x + R)} ${y}A${r2(R)} ${r2(R)} 0 ${u > .5 ? 1 : 0} 0 ${r2(x + R * Math.cos(TAU * u))} ${r2(y - R * Math.sin(TAU * u))}`;
const VU = {
  // cuatro planetas de verdad; 1 año dura 1.2 s
  planetas: { C: [214, 216], S: 20.4, caja: [0, -10, 432, 440], ANO: 1.2, DURA: 41, final: 38, Q: [['luz-tierra', 6.5, 1, 1], ['gravitacion-marte', 5, 1.52, 1.88], ['gravitacion-jupiter', 14, 5.2, 11.86], ['gravitacion-saturno', 10.5, 9.54, 29.46]], N: [['Tierra: 1 año', 0, 62], ['Marte: 1.9 años', 0, -45], ['Júpiter: 11.9 años', 0, -118], ['Saturno: 29.5 años', 0, -203]] },
  // la Tierra y un planeta a 4 UA: 8 vueltas contra 1
  cuatro: { C: [216, 216], S: 47, caja: [0, 0, 432, 432], ANO: 2.2, DURA: 21.5, final: 17.6, Q: [['luz-tierra', 9, 1, 1], [null, 13, 4, 8]], M: 8 },
  // la estación y el GPS: 4 veces más lejos del centro, 8 veces más tiempo. La Tierra, a la misma escala que sus distancias
  gps: { C: [216, 216], S: 46.7, caja: [0, 0, 432, 432], ANO: 2.2, DURA: 21.5, final: 17.6, Q: [['estacion', 15, 1, 1], ['satelite', 24, 4, 8]], M: 8 }
};
const vueltas = {
  inicio: o => ({ ver: 'planetas', t: o.fijo || sinMovimiento.matches ? VU[o.ver || 'planetas'].final : YA }),
  caja: (modo, e) => VU[e.ver].caja,
  arma: (capa, e0) => {
    const V = e0.ver, { C: [x, y], S, ANO, DURA, Q, N, M } = VU[V], g0 = V === 'gps', T = Q.map(([, , r]) => { circulo(capa, x, y, r * S, 'gu-orbita'); return traza(capa, null, 'gu-camino'); }); if (g0) { astro(capa, TIERRA, x, y, S * 6371 / 6780); } else astro(capa, SOL, x, y, V === 'cuatro' ? 17 : 10);
    const K = M ? Array.from({ length: M }, (_, i) => { const a = TAU * (i + 1) / M, R = Q[1][2] * S; linea(capa, x + (R - 8) * Math.cos(a), y - (R - 8) * Math.sin(a), x + (R + 8) * Math.cos(a), y - (R + 8) * Math.sin(a), 'gu-tope'); return rotulo(capa, x + (R - 27) * Math.cos(a), y - (R - 27) * Math.sin(a) + 7, `${i + 1}`, 'fg-t--acento'); }) : [];
    const P = Q.map(([n, R]) => { if (n === 'estacion' || n === 'satelite') { const g = grupo(capa), q = IL[n === 'estacion' ? 'gravitacion-estacion-espacial' : 'gravitacion-satelite'], k = 2 * R / q.de[0]; ilustra(g, n === 'estacion' ? 'gravitacion-estacion-espacial' : 'gravitacion-satelite', -q.c[0] * k, -q.c[1] * k, 2 * R); return (a, b, ang) => lleva(g, a, b, 90 - ang); } if (!n) { const p = planeta(capa, R); return (a, b) => p(a, b, x, y); } return quetrae(capa, n, R); });
    const L = (N || []).map(([s, dx, dy]) => rotulo(capa, x + dx, y + dy, s, s.startsWith('Tierra') ? 'fg-t--acento' : '')); if (g0) { rotulo(capa, x, y + S + 34, 'estación: 1.5 h', 'fg-t'); rotulo(capa, x, y - S - 44, 'GPS: 12 h', 'fg-t'); } if (V === 'cuatro') { rotulo(capa, x, y + S + 34, 'Tierra', 'tz-t'); rotulo(capa, x, y - S - 26, 'a 4 UA', 'tz-t'); }
    return {
      pinta: ({ t }) => {
        const o = seVe(t, DURA), s = Math.max(0, t - YA); Q.forEach(([, , r, p], i) => { const u = s / (ANO * p), a = TAU * u, R = r * S; P[i](x + R * Math.cos(a), y - R * Math.sin(a), a * GR); pon(T[i], { d: arco(x, y, R, Math.min(1, u)) }); claro(T[i], o); });
        L.forEach((n, i) => claro(n, o * entre(s / (ANO * Q[i][3]), 1, 1.02))); K.forEach((n, i) => claro(n, o * entre(s / ANO, i + 1, i + 1.12)));
      },
      corre: vuelve(DURA)
    };
  }
};

/* ---------- r³ cubitos en un cuadrado de lado T ----------
   r capas de r × r cubitos, acomodadas en √r × √r: el cuadrado mide r√r de lado. Con 4, 8; con 9, 27. Las capas salen de arriba, y la
   primera se va al lugar más cercano: así ninguna atraviesa a otra. */
const CB = { X: 280, Y0: 12, V: [{ r: 4, q: 2, u: 36, SALE: 1.6, CADA: 1, TARDA: 1.3, DURA: 8.2, T: 8 }, { r: 9, q: 3, u: 11.5, SALE: 1.6, CADA: .5, TARDA: 1.1, DURA: 9.4, T: 27 }] };
const cubo = con({ t: YA }, { t: 6.5 }, {
  caja: () => [0, 0, 560, 476],
  arma: capa => {
    const { X, Y0, V } = CB, G = V.map(({ r, q, u, T }) => {
      const g = grupo(capa), Y = Y0 + r * u, en = (i, j, z) => [X + (i - j) * u * .866, Y + (i + j) * u * .5 - z * u], c = (...P) => `${camino(...P.map(p => en(...p)))}Z`, raya = (a, b) => camino(en(...a), en(...b));
      // una capa de r × r × 1: su cara de arriba y sus dos costados, con las rayas de los cubitos
      const capas = Array.from({ length: r }, () => { const h = grupo(g); traza(h, c([0, 0, 1], [r, 0, 1], [r, r, 1], [0, r, 1]), 'gu-cubo'); traza(h, c([0, r, 1], [r, r, 1], [r, r, 0], [0, r, 0]), 'gu-cubo gu-cubo--izq'); traza(h, c([r, 0, 1], [r, r, 1], [r, r, 0], [r, 0, 0]), 'gu-cubo gu-cubo--der'); let d = ''; for (let i = 0; i <= r; i++) d += raya([i, 0, 1], [i, r, 1]) + raya([0, i, 1], [r, i, 1]) + raya([i, r, 1], [i, r, 0]) + raya([r, i, 1], [r, i, 0]); d += raya([0, r, 0], [r, r, 0]) + raya([r, 0, 0], [r, r, 0]); traza(h, d, 'gu-cubo__raya', { 'stroke-width': u > 20 ? 1.8 : 1 }); return h; });
      // a dónde va cada capa: la de abajo se queda; la de arriba, al lugar más cercano
      const L = []; for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) L.push([a, b]); L.sort((m, n) => m[0] + m[1] - n[0] - n[1] || n[0] - m[0]); const lado = r * q;
      const n1 = [en(r, r / 2, -.4), en(r / 2, r, -.4), en(0, r, r / 2)].map(([a, b], i) => rotulo(g, a + [20, -20, -18][i], b + [14, 14, 7][i], `${r}`, 'fg-t--acento', [der, izq, izq][i])), n2 = [en(lado, lado / 2, 0), en(lado / 2, lado, 0)].map(([a, b], i) => rotulo(g, a + [12, -12][i], b + 24, `${T}`, 'fg-t--acento', [der, izq][i]));
      return { g, capas, L, n1, n2, u, r };
    });
    const total = V.map(v => v.DURA);
    return {
      pinta: ({ t }) => {
        const c = t < total[0] ? 0 : 1; G.forEach(({ g, capas, L, n1, n2, u, r }, i) => {
          ver(g, i === c); if (i !== c) return; const { SALE, CADA, TARDA, DURA } = V[i], s = t - (i ? total[0] : 0), o = seVe(s, DURA), fin = SALE + CADA * (r - 2) + TARDA; claro(g, o);
          capas.forEach((h, z) => { const k = r - 1 - z, w = z ? entre(s, SALE + CADA * k, SALE + CADA * k + TARDA) : 0, [a, b] = L[z], m = va(w, 0, .7), y = z * (1 - va(w, .7, 1)), I = a * r * m, J = b * r * m; lleva(h, (I - J) * u * .866, (I + J) * u * .5 - y * u); });
          n1.forEach(n => claro(n, 1 - entre(s, SALE - .4, SALE - .1))); n2.forEach(n => claro(n, entre(s, fin, fin + .4)));
        });
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % (total[0] + total[1]) })
    };
  }
});

/* ---------- La Tierra y la Luna, con su distancia de verdad ----------
   384,400 km son 60.3 radios de la Tierra. Las dos flechas miden lo mismo. */
const IG = { ancha: [880, 62, 818], cel: [560, 50, 510], Y: 58, KM: 384400, R: [6371, 1737], L: .19 };
const iguales = con({ t: YA }, { t: 1.6 }, {
  caja: modo => [0, 0, IG[modo === 'cel' ? 'cel' : 'ancha'][0], 116],
  arma: (capa, e0, modo) => {
    const [, a, b] = IG[modo === 'cel' ? 'cel' : 'ancha'], { Y, KM, R, L } = IG, k = (b - a) / KM; linea(capa, a, Y, b, Y, 'gu-guia'); astro(capa, TIERRA, a, Y, R[0] * k); astro(capa, LUNA, b, Y, R[1] * k); const f = [0, 1].map(() => flecha(capa, 'tz-flecha', 17)), w = (b - a) * L, a1 = a + R[0] * k + 4, b1 = b - R[1] * k - 4; rotulo(capa, a, Y + 46, 'Tierra'); rotulo(capa, b, Y + 46, 'Luna'); rotulo(capa, (a + b) / 2, Y - 14, '384,000 km', 'tz-t'); const n = [a1 + w / 2, b1 - w / 2].map(x => rotulo(capa, x, Y - 18, 'F', 'fg-t--acento'));
    return { pinta: ({ t }) => { const u = va(t, .2, 1.5); f[0](a1, Y, a1 + w * u, Y); f[1](b1, Y, b1 - w * u, Y); n.forEach(q => claro(q, entre(u, .5, .9))); }, corre: ({ t }, seg) => t >= 1.6 ? null : { t: Math.min(1.6, t + seg) } };
  }
});

/* ---------- Los dos barcos del ejemplo ----------
   Vistos por la proa y a escala: 25 y 32 m de ancho, 100 m entre sus centros. Con esas medidas desplazan unas 20,000 y 50,000 toneladas. */
const BR = { S: 4.2, X: [62, 482], ANCHO: [25, 32], AGUA: 206, FONDO: 268, N: ['2 × 10^7 kg', '5 × 10^7 kg'], L: 92 };
const barcos = con({ t: 0 }, { t: 0 }, {
  caja: () => [0, 0, 560, 336],
  arma: capa => {
    const { S, X, ANCHO, AGUA, FONDO, N, L } = BR, q = IL['gravitacion-barco-proa'], B = X.map((x, i) => { const g = grupo(capa), k = ANCHO[i] * S / q.de[0]; ilustra(g, 'gravitacion-barco-proa', -q.raya[0] * k, -q.raya[1] * k, q.de[0] * k); return { g, x, f: 1.3 + i * .37, k, alto: q.raya[1] * k }; }), tono = (n, c) => { const id = unico('gu-agua'), g = crea('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 560 }, crea('defs', {}, capa)); for (const [o, a] of [[0, 0], [.08, 1], [.92, 1], [1, 0]]) crea('stop', { offset: o, class: c, 'stop-opacity': a }, g); return { [n]: `url(#${id})` }; }, agua = traza(capa, null, 'gu-agua', tono('fill', 'gu-agua__tono')), orilla = traza(capa, null, 'gu-agua__linea', tono('stroke', 'gu-agua__orilla'));
    const f = [0, 1].map(() => jalon(capa, 17)), y = AGUA - 14; f[0](X[0], y, X[1], y, L); f[1](X[1], y, X[0], y, L); [X[0] + 78, X[1] - 86].forEach(x => rotulo(capa, x, y - 16, 'F', 'fg-t--acento')); B.forEach(({ x, alto }, i) => rotulo(capa, x, AGUA - alto - 14, N[i])); X.forEach(x => linea(capa, x, y, x, FONDO + 32, 'gu-guia')); cota(capa, { dy: 28, letra: 'fg-t' })(X[0], FONDO + 24, X[1], FONDO + 24, '100 m');
    const ola = (u, t) => AGUA + 1.6 * Math.sin(u / 23 + 1.4 * t) + 1.1 * Math.sin(u / 11 - 1.9 * t);
    return { pinta: ({ t }) => { B.forEach(({ g, x, f: w }) => lleva(g, x, AGUA + 1.4 * Math.sin(w * t), .5 * Math.sin(.8 * w * t + 1))); const P = []; for (let u = 0; u <= 560; u += 8) P.push([u, ola(u, t)]); const d = camino(...P); pon(orilla, { d }); pon(agua, { d: `${d}V${FONDO}H0Z` }); }, corre: ({ t }, seg) => ({ t: (t + seg) % 1e3 }) };
  }
});

/* ---------- Las cuentas ----------
   Lo que se dibuja se comprueba al cargar: si un número no cuadra, se avisa en la consola. */
(() => {
  const casi = (a, b, e = 1e-6) => Math.abs(a - b) <= e, falla = s => console.error('gravitación: ' + s), G = 6.67e-11;
  if (!casi(G * 50 * 60 / 1, 2e-7, 2e-9) || !casi(2650 * Math.PI / 6 * .00025 ** 3 * 9.8, 2.1e-7, .1e-7)) falla('las dos personas y el granito');
  if (!casi(G * 6e24 / 6.4e6 ** 2, 9.8, .06) || !casi(10 * (6400 / 6800) ** 2, 8.9, .05) || 150 * 10 !== 1500 || 150 * 1.6 !== 240 || 60 * 1.6 !== 96) falla('el peso');
  for (const [a, T] of [[1, 1], [1.52, 1.88], [5.2, 11.86], [9.54, 29.46], [4, 8], [9, 27], [16, 64], [17.83, 75.3]]) if (!casi(a ** 1.5 / T, 1, .006)) falla(`la tercera ley a ${a} UA`);
  if (!casi((4 * 1.5) ** 1.5 / 1.5 ** 1.5, 8) || !casi((26600 / 6780) ** 1.5 * 1.5, 12, .4)) falla('el GPS');
  for (const e of [.2, .4, .875, .967]) for (const M of [-3, -.4, .01, .2, 1, 3.1]) { const E = kepler(M, e); if (!casi(E - e * Math.sin(E), M, 1e-8)) falla(`Kepler con e = ${e}`); }
  const d = [1 - OR.E, 1 + OR.E]; if (!casi((d[1] / d[0]) ** 2, 49 / 9, 1e-6) || !casi(Math.sqrt(2 / d[0] - 1) / Math.sqrt(2 / d[1] - 1), 7 / 3, 1e-6)) falla('la fuerza y la rapidez en la elipse');
  for (const f of CN.F.slice(0, 4)) { const q = tiro(f), [u, w] = q.en(q.E1); if (!q.choca || !casi(Math.hypot(u, w), CN.R, .01) || !casi(q.E(q.tarda), q.E1, 1e-6)) falla(`la bala con ${f}`); } if (tiro(1).choca || !casi(tiro(1).tarda, CN.VUELTA, 1e-6)) falla('la bala que da la vuelta');
  if (!casi(CM.a * (1 - CM.e), 2) || !casi(CM.a * (1 + CM.e), 30) || !casi(G * 2e7 * 5e7 / 1e4, 6.67, .001)) falla('un ejemplo');
})();

const PIEZAS = { manzana, jala, ley, filas, cargas, personas, peso, lejos, bascula, base, planetas, mundos, canon, cae, estacion, caen, orbita, conicas, cometa, vueltas, cubo, iguales, barcos };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const e = p.estado(), P = PIEZAS[p.svg.dataset.pieza]; if (P === vueltas) p.va({ t: VU[e.ver].final }); else if (P.final) p.va(P.final); }));
