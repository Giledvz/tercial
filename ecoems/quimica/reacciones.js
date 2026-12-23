/* reacciones.js — dónde va cada átomo o ion en las cinco reacciones de «Tipos de reacción», según qué tan avanzada va cada
   una (a, de 0 a 1). Sólo números: los dibuja piezas-tipos.js y los revisa una prueba que mide que nada se encime.

   Moléculas: los radios de van der Waals guardan su proporción (H 1.10 Å, O 1.52 Å), más chicos que los reales para que se
   vean todos; las distancias y los ángulos de enlace también: H–H 0.74, O=O 1.21, O–O 1.47, O–H 0.96 Å; H–O–H, 104.5°.
   Iones y metales, con sus radios: a 23 unidades por Å, Zn 1.34, Zn²⁺ 0.74, Cu²⁺ 0.73, Cu 1.28 y SO₄²⁻ 2.3; a 30, Ag⁺ 1.15,
   Cl⁻ 1.81, Na⁺ 1.02 y NO₃⁻ 1.79. */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
const entre = (a, i, f) => suave((a - i) / (f - i));
const mezcla = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// Un camino con vuelta: de p a q, jalado hacia c (curva de Bézier).
const curva = (p, c, q, t) => { const u = 1 - t; return [u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]; };
const ANG = 52.25 * Math.PI / 180;

export const R = { H: 27, O: 40, Zn: 30.8, 'Zn^{2+}': 17, 'Cu^{2+}': 16.8, Cu: 29.4, 'SO_4^{2−}': 52.9, 'Ag^+': 34.5, 'Cl^−': 54.3, 'Na^+': 30.6, 'NO_3^−': 53.7 };
const HH = 36, OO = 58, OOL = 70, OH = 52;   // enlaces: H–H, O=O, O–O y O–H

/* Los mismos átomos: 2H₂ + O₂ → 2H₂O. Salen de la izquierda y llegan a la derecha; ninguno cruza a otro. */
export const CUENTA = { y: 300, h: 1 };
export function cuenta(a) {
  const k = CUENTA.h, y = CUENTA.y, hh = HH / 2 * k, oo = OO / 2 * k, dx = OH * Math.cos(ANG) * k, dy = OH * Math.sin(ANG) * k;
  const w1 = [628, y - 16], w2 = [844, y - 16], o1 = entre(a, .12, .52), o2 = entre(a, 0, .4), g2 = entre(a, .28, .76), g1 = entre(a, .56, 1), L = [];
  const at = (e, p, cual) => L.push({ e, x: p[0], y: p[1], k, m: cual });
  // cada H₂ viaja entera y se abre al llegar a su oxígeno, que ya la espera
  const h2 = (g, x0, w, alto) => { const c = curva([x0, y], [(x0 + w[0]) / 2, y + alto], [w[0], w[1] + dy], g), ab = entre(g, .72, 1), s = hh + (dy * 0 + OH * Math.sin(ANG) * k - hh) * ab; return [[c[0] - s, c[1] + (dx - dy) * ab], [c[0] + s, c[1] + (dx - dy) * ab]]; };
  const [a1, a2] = h2(g1, 106, w1, 70), [b1, b2] = h2(g2, 232, w2, 158);
  at('H', a1, 1); at('H', a2, 1); at('H', b1, 2); at('H', b2, 2);
  at('O', curva([388 - oo, y], [(388 - oo + w1[0]) / 2, y - 40], w1, o1), 1); at('O', curva([388 + oo, y], [(388 + oo + w2[0]) / 2, y - 60], w2, o2), 2);
  return L;
}
export const llega = a => ({ H: (a > .74 ? 2 : 0) + (a > .985 ? 2 : 0), O: (a > .385 ? 1 : 0) + (a > .5 ? 1 : 0) });

const agranda = (L, K, cy) => L.map(q => ({ ...q, k: K, x: 500 + (q.x - 500) * K, y: cy + (q.y - cy) * K }));

/* Síntesis: dos moléculas de hidrógeno se acercan por los lados y la de oxígeno se reparte. */
export function sintesis(a) {
  const y = 282, u = suave(a), L = [];
  for (const s of [-1, 1]) {
    const xh = 500 + s * (268 - 130 * u), xo = 500 + s * (OO / 2 + (106 - OO / 2) * entre(a, .3, 1)), sep = HH / 2 + (OH * Math.sin(ANG) - HH / 2) * entre(a, .35, 1);
    L.push({ e: 'O', x: xo, y, m: s }, { e: 'H', x: xh, y: y - sep, m: s }, { e: 'H', x: xh, y: y + sep, m: s });
  }
  return agranda(L, 1.32, 282);
}
export const manoSintesis = a => { const q = sintesis(a)[1]; return [q.x, q.y]; };

/* Descomposición: de cada molécula de agua oxigenada se va un oxígeno; su hidrógeno pasa al otro. */
export function descomposicion(a) {
  const y = 312, L = [], u = suave(a), g = entre(a, .1, .8);
  for (const s of [-1, 1]) {
    const oa = [500 + s * (246 + 6 * u), y], ob = curva([500 + s * (246 - OOL), y], [500 + s * 90, y - 20], [500 + s * OO / 2, y - 84], u);
    const ha = [oa[0] + s * OH * .36, y - OH * .933], fin = [oa[0] - s * OH * .991, y - OH * .13], ini = [500 + s * (246 - OOL) - s * OH * .36, y + OH * .933];
    L.push({ e: 'O', x: oa[0], y: oa[1], m: s }, { e: 'O', x: ob[0], y: ob[1], m: 0 }, { e: 'H', x: ha[0], y: ha[1], m: s }, { e: 'H', ...(p => ({ x: p[0], y: p[1] }))(curva(ini, [oa[0] - s * OH * 1.15, y + OH * 1.02], fin, g)), m: s });
  }
  return agranda(L, 1.22, 288);
}
export const manoDescomposicion = a => { const q = descomposicion(a)[1]; return [q.x, q.y]; };

/* Sustitución simple: Zn + CuSO₄. Cada Cu²⁺ llega a la lámina, recibe dos electrones y toma el lugar de un zinc. */
export const VISTA = { x: 300, y: 150, w: 640, h: 254 };
const PASO = 62, X2 = 382, X1 = X2 - PASO * Math.sqrt(3) / 2;   // la lámina, por dentro: sus átomos se tocan
export const LAMINA = [153, 215, 277, 339, 401].map(y => [X2, y]).concat([122, 184, 246, 308, 370, 432].map(y => [X1, y]));
export const SITIOS = [[X2, 215], [X2, 339]];
const CU0 = [[604, 206], [660, 328]], ZN1 = [[500, 246], [528, 374]];
export const SULFATOS = [[806, 214], [858, 336]];
const TOCA = 40 * Math.PI / 180, JUNTO = R.Zn + R['Cu^{2+}'], pega = s => [s[0] + JUNTO * Math.cos(TOCA), s[1] - JUNTO * Math.sin(TOCA)];
export function simple(k, a) {   // el k-ésimo cobre y su zinc
  const s = SITIOS[k], K = pega(s), c = entre(a, .6, .74), va = entre(a, .84, 1), sale = entre(a, .74, .98);
  const cu = a < .6 ? mezcla(CU0[k], K, a / .6) : mezcla(K, s, va), zn = curva(s, [s[0] + 66, s[1] + 22], ZN1[k], sale);
  // crece hasta donde lo dejan sus vecinos: sólo cabe completo cuando ya ocupa el lugar
  const cabe = Math.min(...[-PASO, PASO].map(d => Math.hypot(cu[0] - s[0], cu[1] - s[1] - d))) - R.Zn;
  return { cu: { x: cu[0], y: cu[1], r: a < .6 ? R['Cu^{2+}'] : clamp(cabe, R['Cu^{2+}'], R.Cu) }, zn: { x: zn[0], y: zn[1], r: R.Zn + (R['Zn^{2+}'] - R.Zn) * c }, e: a > .58 && a < .76 ? entre(a, .59, .74) : null, metal: a >= .67 };
}
export const planoSimple = { de: CU0, a: SITIOS.map(pega) };

/* Sustitución doble: AgNO₃ + NaCl. El Ag⁺ se queda con el Cl⁻ y los dos caen como sólido; Na⁺ y NO₃⁻ siguen disueltos. */
const FONDO = VISTA.y + VISTA.h, dAC = R['Ag^+'] + R['Cl^−'], bAC = Math.sqrt(dAC * dAC - (R['Cl^−'] - R['Ag^+']) ** 2);
const AG0 = [462, 214], CL0 = [706, 222], AG1 = [CL0[0] - dAC, CL0[1]], PISO = [[586, FONDO - R['Ag^+']], [586 + bAC, FONDO - R['Cl^−']]];
export const ESPECTADORES = [['NO_3^−', 376, 306], ['Na^+', 838, 292]];
export function doble(a) {
  if (a < .6) return { ag: mezcla(AG0, AG1, a / .6), cl: CL0 };
  const g = entre(a, .64, 1); return { ag: mezcla(AG1, PISO[0], g), cl: mezcla(CL0, PISO[1], g) };
}
export const planoDoble = { de: AG0, a: AG1 };
