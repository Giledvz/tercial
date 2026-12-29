/* repartidor.js — la persona de «Trabajo mecánico», como títere de papel: piezas que se unen y giran en sus articulaciones.
   cuerpo.js dice dónde va cada una, en metros; aquí sólo se colocan. Las ilustraciones son ./img/repartidor-*.webp, todas a
   PPM puntos por metro; las que terminan en «-lejos» son las del otro lado, en sombra. */
import { crea, pon } from '../assets/js/piezas.js?v=20261224-celular';
import { CU, RAD, gira } from './cuerpo.js?v=20261229';

/*PIEZAS*/
// De cada pieza: cuánto mide y dónde está su articulación de arriba (en el tronco, la cadera; en la cabeza, el cuello).
const PPM = 640, PZ = { cabeza: [203, 292, 76.0, 233.5], tronco: [186, 443, 87.2, 396.7], 'mano-suelta': [77, 141, 33.6, 22.4], 'mano-carga': [84, 144, 28.6, 21.8], 'mano-puno': [81, 114, 29.8, 22.3], 'mano-empuja': [146, 99, 24.4, 22.2], bota: [197, 108, 46.4, 47.1], dedos: [95, 108, 18.0, 88.1], 'mano-balon': [38, 139, 17.2, 13.2] };
/* La pierna y el brazo: cuánto mide su ilustración; dónde va la cadera o el hombro (ax, ay); el largo de ahí a la rodilla o al codo; la zona, arriba y abajo de
   ella, que se dobla, y en cuántas tiras; de dónde a dónde lleva línea la orilla, y el contorno, en puntos: x desde el eje, y desde la articulación. */
const DOBLA = {
  pierna: { w: 179, h: 635, ax: 90, ay: 79, largo: .44, zona: 0.1, tiras: 14, linea: [.03, .09, 8, 9], base: [99, 88, 85], puntos: [3.0,-351.4,18.4,-351.1,25.9,-350.6,34.3,-349.6,38.7,-348.8,41.1,-348.1,43.3,-346.9,47.1,-344.5,54.2,-339.0,59.7,-334.0,65.6,-327.1,70.3,-320.1,73.4,-314.3,74.2,-311.5,76.8,-299.8,78.4,-290.4,80.1,-273.5,80.1,-250.5,78.8,-233.1,74.3,-185.5,70.2,-150.8,67.2,-132.0,57.7,-79.9,56.2,-70.5,55.6,-66.2,55.1,-61.9,54.5,-57.6,54.1,-52.9,53.7,-48.2,53.3,-43.5,52.9,-38.8,52.3,-33.8,51.6,-28.9,50.9,-23.9,50.2,-19.0,49.6,-14.0,49.0,-9.1,48.5,-4.2,47.9,0.6,47.4,5.5,46.9,10.4,46.3,15.3,45.8,20.2,45.6,24.4,45.4,28.5,45.3,32.7,45.3,37.4,45.3,42.2,45.3,47.0,45.3,51.8,45.3,56.5,45.3,61.3,45.3,66.1,45.3,70.8,45.3,75.6,45.3,80.4,45.3,85.1,45.3,89.9,45.3,94.7,44.9,108.1,44.9,152.1,44.4,160.1,44.4,194.1,44.8,202.0,44.9,231.0,46.4,243.4,46.9,252.9,46.8,256.9,45.9,259.1,44.1,260.6,40.8,261.8,35.5,262.9,23.5,264.2,16.1,264.7,-6.9,265.5,-13.4,265.6,-26.3,265.0,-33.8,264.2,-38.2,263.3,-41.0,262.4,-42.6,261.3,-43.8,259.9,-44.4,257.5,-44.8,253.6,-44.9,246.1,-49.1,189.9,-54.3,137.7,-56.8,107.9,-57.7,93.0,-57.8,82.5,-58.1,77.0,-58.0,72.0,-57.8,67.0,-57.7,62.0,-57.5,58.3,-57.2,54.6,-56.8,50.0,-56.4,45.4,-56.0,40.8,-55.6,36.2,-54.8,31.3,-54.1,26.3,-53.4,21.4,-52.7,16.4,-51.9,12.2,-51.1,7.9,-50.3,3.7,-49.9,0.7,-49.5,-2.3,-49.5,-5.0,-49.5,-7.8,-50.0,-12.0,-50.4,-16.2,-49.7,-19.8,-49.1,-23.5,-48.8,-27.0,-49.1,-29.9,-49.8,-32.8,-50.6,-35.7,-50.9,-38.7,-50.4,-43.1,-49.9,-47.6,-49.9,-51.3,-49.9,-54.9,-49.9,-58.6,-50.2,-61.3,-50.5,-64.0,-51.1,-67.7,-51.7,-71.3,-52.3,-74.9,-57.4,-103.9,-60.5,-127.2,-61.8,-140.1,-63.1,-158.0,-63.9,-174.9,-64.8,-201.4,-65.5,-208.3,-66.7,-215.2,-68.1,-221.1,-69.2,-224.3,-72.4,-231.7,-74.7,-237.8,-77.0,-245.4,-78.2,-250.3,-79.8,-258.6,-81.3,-271.0,-81.4,-285.0,-80.5,-293.9,-78.9,-301.8,-76.1,-310.8,-73.1,-317.7,-70.2,-322.9,-66.0,-328.5,-62.0,-333.0,-56.2,-338.4,-51.6,-341.5,-46.2,-344.0,-38.6,-346.6,-32.8,-348.0,-26.9,-349.2,-18.5,-350.3,-8.0,-351.1] },
  brazo: { w: 123, h: 443, ax: 60, ay: 58, largo: .3, zona: 0.07, tiras: 14, linea: [-.045, .01, .515, .55], base: [235, 170, 129], puntos: [4.1,-240.6,9.1,-240.4,14.0,-239.5,19.2,-237.9,23.8,-235.8,27.6,-233.5,31.1,-230.7,35.0,-226.8,38.5,-222.5,41.7,-217.5,44.6,-212.2,47.4,-205.8,49.7,-199.2,51.6,-192.0,52.7,-186.6,53.5,-180.1,53.6,-173.6,53.4,-167.1,52.4,-159.7,51.2,-153.8,48.6,-144.2,46.2,-134.0,45.3,-126.5,43.6,-118.2,43.3,-101.8,42.9,-95.8,42.5,-94.5,41.7,-93.4,38.7,-91.9,37.7,-91.0,37.1,-89.7,36.8,-88.3,34.8,-63.9,34.3,-59.2,33.8,-54.6,33.3,-49.9,32.7,-45.2,32.2,-40.6,31.6,-36.1,30.9,-31.7,29.9,-26.8,28.9,-21.9,27.9,-17.0,27.5,-14.0,27.1,-11.0,27.0,-6.0,27.0,-1.0,27.3,3.1,27.7,7.2,28.0,11.3,28.4,15.4,28.6,19.0,28.8,22.7,29.0,26.3,29.2,31.1,29.4,35.8,29.3,40.3,29.3,44.8,28.9,49.4,28.6,53.9,28.3,58.5,27.9,63.0,27.6,67.6,27.2,72.1,26.9,76.7,23.2,107.9,21.8,124.4,20.3,146.8,20.3,160.3,20.5,166.8,20.4,169.3,19.5,172.1,17.8,175.1,15.6,177.8,13.0,180.1,10.0,182.0,6.8,183.4,3.4,184.2,0.5,184.5,-2.5,184.2,-5.9,183.3,-8.6,182.2,-11.6,180.3,-14.2,178.0,-16.2,175.7,-17.9,172.8,-18.7,170.4,-19.2,157.4,-20.4,142.5,-25.5,105.4,-28.9,84.6,-30.8,66.8,-30.8,62.7,-30.9,58.6,-31.0,54.5,-31.0,50.4,-31.1,46.3,-30.8,41.7,-30.6,37.2,-30.4,32.6,-30.1,28.0,-29.9,23.5,-29.6,18.9,-29.4,14.4,-29.7,9.4,-30.6,5.5,-31.5,1.6,-32.1,-2.9,-32.0,-5.8,-31.5,-9.6,-31.0,-13.3,-31.0,-16.0,-31.1,-18.8,-31.6,-23.5,-32.1,-28.3,-32.7,-33.1,-33.2,-37.8,-33.7,-42.6,-34.7,-47.5,-35.6,-52.4,-36.5,-57.3,-37.5,-62.2,-38.7,-70.1,-39.5,-78.1,-40.0,-89.6,-40.5,-91.4,-42.4,-94.1,-42.9,-96.0,-43.9,-112.4,-43.9,-116.3,-45.3,-124.2,-45.2,-131.1,-46.6,-136.9,-47.4,-142.9,-49.0,-151.2,-50.3,-161.1,-50.8,-169.1,-50.3,-176.0,-49.3,-183.0,-48.1,-188.8,-46.0,-196.0,-43.9,-201.6,-40.7,-208.4,-37.0,-215.0,-33.3,-220.3,-28.9,-225.7,-26.0,-228.5,-21.0,-232.6,-16.3,-235.5,-11.3,-237.8,-6.6,-239.4,-1.3,-240.3] }
};
// El cuello, desde la cadera; y qué tan adelante de la muñeca queda la palma que empuja.
const CUELLO = [0.0328, 0.5354];
export const PALMA = 0.1152;
/*FIN PIEZAS*/
const r2 = v => Math.round(v * 100) / 100, suave = v => { const p = Math.max(0, Math.min(1, v)); return p * p * (3 - 2 * p); };
let cuantos = 0;
/* La orilla de la pierna y del brazo: cada punto del contorno, con la dirección hacia afuera y cuánto grueso lleva ahí. La línea nace
   de nada junto a la cadera y al hombro, donde la pierna y la manga siguen con el tronco, y se acaba en la muñeca. */
const GRUESO = [1.05, 3], PAPEL = ['246,222,186', '181,164,139'], TINTA = ['66,44,34', '48,33,26'], PIEL = ['232,168,127', '170,126,97'], ORILLA = {};
// Media muñeca, en puntos de la ilustración. Con la palma hacia arriba se ve de canto y es más delgada: el antebrazo se afina hacia ella.
const ANCHA = 19.8, MUNECA = { balon: 12.2 };
for (const [n, { puntos: q, largo, linea: [a, b, c, d] }] of Object.entries(DOBLA)) {
  const N = q.length / 2, p = i => { const j = (i % N + N) % N; return [q[2 * j], q[2 * j + 1]]; };
  const T = Array.from({ length: N }, (_, i) => { const u = p(i - 1), v = p(i + 1), [x, y] = p(i), m = Math.hypot(v[0] - u[0], v[1] - u[1]), s = y / PPM + largo; return [x, y, (v[1] - u[1]) / m, (u[0] - v[0]) / m, suave((s - a) / (b - a)) * (1 - suave((s - c) / (d - c)))]; });
  // en dos mitades, la de arriba y la de abajo de la articulación, que se enciman un poco: al doblarse, cada una tapa a la otra sin cruzarse
  const i = T.findIndex(q => q[1] >= 0), j = N - [...T].reverse().findIndex(q => q[1] >= 0), corte = (q, r, y) => { const f = q[1] / (q[1] - r[1]); return [q[0] + (r[0] - q[0]) * f, y, Math.sign(q[0]), 0, 1]; }, C = y => [corte(T[i - 1], T[i], y), corte(T[j - 1], T[j % N], y)], [b0, b1] = C(1.5), [a0, a1] = C(-1.5);
  ORILLA[n] = [[...T.slice(j), ...T.slice(0, i), b0, b1], [a0, ...T.slice(i, j), a1]];
}

/* La persona, a S puntos por metro, con el piso en y = piso y el origen en x = x0. «capas»: { atras, cuerpo, adelante }, los
   grupos donde va lo de aquel lado, el cuerpo y el brazo de este lado; entre uno y otro se puede poner lo que carga. */
export function repartidor({ atras, cuerpo, adelante }, S, piso, x0 = 0) {
  const k = S / PPM, P = ([x, y]) => [x0 + x * S, piso - y * S], id = `rp${++cuantos}`, defs = crea('defs', {}, atras);
  const coloca = (i, p, a, ax, ay) => { const [x, y] = P(p); pon(i, { transform: `translate(${r2(x)} ${r2(y)}) rotate(${r2(a / RAD)}) scale(${k.toFixed(5)}) translate(${-ax} ${-ay})` }); };
  const pieza = (g, n) => { const [w, h, ax, ay] = PZ[n.replace('-lejos', '')], i = crea('image', { href: `./img/repartidor-${n}.webp`, width: w, height: h, 'data-parte': n }, g); return (p, a) => coloca(i, p, a, ax, ay); };
  const cambia = (g, lejos) => { const M = {}; return (tipo, p, a) => { for (const [n, m] of Object.entries(M)) m.g.style.display = n === tipo ? '' : 'none'; const m = M[tipo] || (M[tipo] = (() => { const q = crea('g', {}, g); return { g: q, f: pieza(q, `mano-${tipo}${lejos}`) }; })()); m.f(p, a); }; };
  /* La pierna y el brazo son de una sola pieza: en la ilustración van derechos, y aquí se doblan poco a poco alrededor de la rodilla o del
     codo, como la tela. La orilla (el papel y la línea de tinta) es un trazo que se dobla con ellos; adentro va la ilustración, en tiras: cada
     una gira un poco más que la anterior y se inclina lo que haga falta para que sus costuras sigan de una a otra. */
  const TIRAS = {};
  for (const [n, { h, ay, largo, zona, tiras: N }] of Object.entries(DOBLA)) {
    const K = ay + largo * PPM, z = zona * PPM, T = [{ a: -K, b: -z }]; for (let i = 0; i < N; i++) T.push({ a: -z + 2 * z * i / N, b: -z + 2 * z * (i + 1) / N }); T.push({ a: z, b: h - K });
    T.forEach(q => { q.t = [q.a, q.b, (q.a + q.b) / 2].map(y => suave((y + z) / (2 * z))); });
    // de en medio hacia las puntas: en el pliegue, el muslo y la pierna tapan lo de en medio
    TIRAS[n] = T.map((q, i) => i).sort((a, b) => Math.abs(T[a].t[2] - .5) - Math.abs(T[b].t[2] - .5) || b - a).map(i => T[i]);
  }
  const doblada = (g, n, l, bajo = g) => {
    const D = DOBLA[n], K = D.ay + D.largo * PPM, z = D.zona * PPM, idc = `${id}-${n}${l}`, sombra = l ? 1 : 0, tope = l && n === 'brazo' ? -D.largo * PPM : -K, hoja = c => crea('path', { style: `fill:rgb(${c});stroke:none` }, bajo), papel = hoja(PAPEL[sombra]), tinta = hoja(TINTA[sombra]);
    const corte = crea('path', {}, crea('clipPath', { id: idc }, defs)), q = crea('g', { 'clip-path': `url(#${idc})` }, g), fondo = crea('circle', { r: r2(k * z), style: `fill:rgb(${D.base.map(v => Math.round(l ? v * .74 : v))});stroke:none` }, q);
    const I = TIRAS[n].map((t, i) => { const c = crea('path', {}, crea('clipPath', { id: `${idc}-${i}` }, defs)); return { t, c, g: crea('image', { href: `./img/repartidor-${n}-tela${l}.webp`, width: D.w, height: D.h }, crea('g', { 'clip-path': `url(#${idc}-${i})` }, q)) }; });
    // la manga de aquel lado casi empieza en el hombro: lo de más arriba lo tapa la espalda, y al girar el cuerpo se asomaría
    return (medio, a, b, punta = 1) => {
      const [X, Y] = P(medio), eje = (y, t) => { const g = a + (b - a) * t; return [-y * Math.sin(g), y * Math.cos(g)]; };
      const linea = ['', '', ''];
      const sigue = 1 - suave((Math.abs(b - a) / RAD - 70) / 25);   // muy doblado, por dentro cada mitad se sigue derecha y se mete en la otra, como un pliegue
      ORILLA[n].forEach((mitad, abajo) => mitad.forEach(([ancho, alto, nx, ny, o], j) => {
        const y = alto < tope ? tope + (alto - tope) * .35 : alto, x = ancho * (1 - (1 - punta) * suave(y / (CU.ANTE * PPM))), t = suave((y + z) / (2 * z)), dentro = x * (b - a) < 0 ? sigue : 1, g = abajo ? b - (b - a) * (1 - t) * dentro : a + (b - a) * t * dentro, c = Math.cos(g), s = Math.sin(g);
        [0, GRUESO[0] * o, GRUESO[1] * o].forEach((e, i) => { const u = x + e * nx, v = y + e * ny; linea[i] += `${j ? 'L' : 'M'}${r2(X + k * (u * c - v * s))} ${r2(Y + k * (u * s + v * c))}${j === mitad.length - 1 ? 'Z' : ''}`; });
      }));
      const [d0, d1, d2] = linea; pon(corte, { d: d0 }); pon(fondo, { cx: r2(X), cy: r2(Y) }); pon(tinta, { d: d1 }); pon(papel, { d: d2 });
      I.forEach(({ t: { a: y0, b: y1, t: [t0, t1, tm] }, c: corta, g }) => {
        const p = eje(y0, t0), q = eje(y1, t1), c = a + (b - a) * tm, ux = Math.cos(c), uy = Math.sin(c), vx = (q[0] - p[0]) / (y1 - y0), vy = (q[1] - p[1]) / (y1 - y0);
        pon(g, { transform: `matrix(${[k * ux, k * uy, k * vx, k * vy].map(v => v.toFixed(5)).join(' ')} ${r2(X + k * (p[0] - D.ax * ux - (K + y0) * vx))} ${r2(Y + k * (p[1] - D.ax * uy - (K + y0) * vy))})` });
        // la tira va entre sus dos cortes; por dentro del doblez, hasta donde se juntan
        const g0 = a + (b - a) * t0, g1 = a + (b - a) * t1, u0 = [Math.cos(g0), Math.sin(g0)], u1 = [Math.cos(g1), Math.sin(g1)], abre = -(u1[0] - u0[0]) * uy + (u1[1] - u0[1]) * ux, junta = Math.abs(abre) > 1e-4 ? (-(q[0] - p[0]) * uy + (q[1] - p[1]) * ux) / -abre : 1e9;
        const xs = [-D.ax, D.w - D.ax].map(x => junta < 0 ? Math.max(x, junta) : Math.min(x, junta)), en = (o, u, x, e) => `${r2(X + k * (o[0] + x * u[0] - e * u[1]))} ${r2(Y + k * (o[1] + x * u[1] + e * u[0]))}`;
        pon(corta, { d: `M${en(p, u0, xs[0], -.7)}L${en(p, u0, xs[1], -.7)}L${en(q, u1, xs[1], .7)}L${en(q, u1, xs[0], .7)}Z` });
      });
    };
  };
  // De atrás hacia adelante: en el brazo, la muñeca (un disco, que se ve cuando la mano se dobla), la mano y encima el brazo; en la pierna, los dedos del pie, la bota y encima el pantalón.
  const munecas = (g, l) => { const C = [PAPEL, TINTA, PIEL].map(c => crea('circle', { style: `fill:rgb(${c[l ? 1 : 0]});stroke:none` }, g)); return (p, r) => { const [x, y] = P(p); C.forEach((c, i) => pon(c, { cx: r2(x), cy: r2(y), r: r2(k * (r + [GRUESO[1], GRUESO[0], 0][i])) })); }; };
  const brazo = (g, l) => { const bajo = crea('g', {}, g), u = munecas(g, l), m = cambia(crea('g', {}, g), l); return { u, m, b: doblada(g, 'brazo', l, bajo) }; }, pierna = (g, l) => ({ d: pieza(g, `dedos${l}`), p: pieza(g, `bota${l}`), b: doblada(g, 'pierna', l) });
  const B = [brazo(atras, '-lejos'), brazo(adelante, '')], L = [pierna(atras, '-lejos')], cabeza = pieza(cuerpo, 'cabeza'); L.push(pierna(cuerpo, '')); const tronco = pieza(cuerpo, 'tronco');
  // cuánto gira una pieza que cuelga derecha para ir de a a b; el doblez, siempre por el lado corto
  const ang = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]), junto = (a, b) => b + 2 * Math.PI * Math.round((a - b) / (2 * Math.PI));
  return q => {
    q.piernas.forEach((t, i) => { const [, , g = 0, b = 0] = q.pies[i], d = gira([CU.DEDOS, CU.SUELA - CU.TOBILLO], g), a = ang(q.caderas[i], t.medio); L[i].b(t.medio, a, junto(a, ang(t.medio, t.fin))); L[i].p(t.fin, g); L[i].d([t.fin[0] + d[0], t.fin[1] + d[1]], g - b); });
    q.brazos.forEach((t, i) => { const a = ang(q.hombros[i], t.medio), { tipo, g } = q.manos[i], r = MUNECA[tipo] || ANCHA; B[i].b(t.medio, a, junto(a, ang(t.medio, t.fin)), r / ANCHA); B[i].m(tipo, t.fin, g); B[i].u(t.fin, r); });
    tronco(q.cadera, q.inclina); const c = gira(CUELLO, q.inclina); cabeza([q.cadera[0] + c[0], q.cadera[1] + c[1]], q.cabeza);
  };
}
