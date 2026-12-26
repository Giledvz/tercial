/* repartidor.js — la persona de «Trabajo mecánico», como títere de papel: piezas sueltas que se unen y giran en sus
   articulaciones. cuerpo.js dice dónde va cada una, en metros; aquí sólo se colocan. Las ilustraciones son
   ./img/repartidor-*.webp, todas a PPM puntos por metro; las que terminan en «-lejos» son las del otro lado, en sombra. */
import { crea, pon } from '../assets/js/piezas.js?v=20261224-celular';
import { CU, RAD, gira } from './cuerpo.js?v=20261226';

/*PIEZAS*/
// De cada pieza: cuánto mide y dónde está su articulación de arriba (en el tronco, la cadera; en la cabeza, el cuello).
const PPM = 640, PZ = { cabeza: [166, 239, 62.3, 191.4], tronco: [186, 443, 87.2, 396.7], brazo: [102, 281, 50.4, 53.4], muslo: [164, 441, 80.8, 91.8], pierna: [116, 411, 60.0, 72.1], pie: [197, 108, 46.4, 47.1], ante: [75, 220, 40.8, 36.4], 'mano-suelta': [77, 141, 38.8, 22.4], 'mano-carga': [84, 144, 33.8, 21.8], 'mano-puno': [81, 114, 34.8, 22.3], 'mano-empuja': [146, 99, 28.8, 22.2] };
// El cuello, desde la cadera; y qué tan adelante de la muñeca queda la palma que empuja.
const CUELLO = [0.0328, 0.5354];
export const PALMA = 0.1152;
/*FIN PIEZAS*/
const r2 = v => Math.round(v * 100) / 100;

/* La persona, a S puntos por metro, con el piso en y = piso y el origen en x = x0. «capas»: { atras, cuerpo, adelante }, los
   grupos donde va lo de aquel lado, el cuerpo y el brazo de este lado; entre uno y otro se puede poner lo que carga. */
export function repartidor({ atras, cuerpo, adelante }, S, piso, x0 = 0) {
  const k = S / PPM, P = ([x, y]) => [x0 + x * S, piso - y * S];
  const pieza = (g, n) => { const [w, h, ax, ay] = PZ[n.replace('-lejos', '')], i = crea('image', { href: `./img/repartidor-${n}.webp`, width: w, height: h, 'data-parte': n }, g); return (p, a) => { const [x, y] = P(p); pon(i, { transform: `translate(${r2(x)} ${r2(y)}) rotate(${r2(a / RAD)}) scale(${k.toFixed(5)}) translate(${-ax} ${-ay})` }); }; };
  const cambia = (g, lejos) => { const M = {}; return (tipo, p, a) => { for (const [n, m] of Object.entries(M)) m.g.style.display = n === tipo ? '' : 'none'; const m = M[tipo] || (M[tipo] = (() => { const q = crea('g', {}, g); return { g: q, f: pieza(q, `mano-${tipo}${lejos}`) }; })()); m.f(p, a); }; };
  // De atrás hacia adelante: en el brazo, el antebrazo va atrás de la manga y la mano, atrás del antebrazo; en la pierna, el pie, la pierna y el muslo.
  const brazo = (g, l) => { const m = cambia(crea('g', {}, g), l), a = pieza(g, `ante${l}`), b = pieza(g, `brazo${l}`); return { m, a, b }; }, pierna = (g, l) => ({ p: pieza(g, `pie${l}`), b: pieza(g, `pierna${l}`), a: pieza(g, `muslo${l}`) });
  const B = [brazo(atras, '-lejos'), brazo(adelante, '')], L = [pierna(atras, '-lejos')], cabeza = pieza(cuerpo, 'cabeza'); L.push(pierna(cuerpo, '')); const tronco = pieza(cuerpo, 'tronco');
  // cuánto gira una pieza que cuelga derecha para ir de a a b
  const ang = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]);
  return q => {
    q.piernas.forEach((t, i) => { L[i].a(q.cadera, ang(q.cadera, t.medio)); L[i].b(t.medio, ang(t.medio, t.fin)); L[i].p(t.fin, q.pies[i][2] || 0); });
    q.brazos.forEach((t, i) => { B[i].b(q.hombro, ang(q.hombro, t.medio)); B[i].a(t.medio, ang(t.medio, t.fin)); B[i].m(q.manos[i].tipo, t.fin, q.manos[i].g); });
    tronco(q.cadera, q.inclina); const c = gira(CUELLO, q.inclina); cabeza([q.cadera[0] + c[0], q.cadera[1] + c[1]], q.cabeza);
  };
}
