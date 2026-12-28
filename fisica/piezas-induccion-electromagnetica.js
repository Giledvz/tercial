/* piezas-induccion-electromagnetica.js — los dibujos de «La inducción electromagnética» (Física, semana 26). El motor es
   assets/js/piezas.js.

   Una sola idea manda: el flujo se cuenta. Son las líneas del campo que cruzan la espira, en el color del nivel; en gris, las que pasan de
   largo. El voltaje es qué tan rápido cambia esa cuenta, y cada vuelta pone el suyo. Nada va a ojo:
     prende     la linterna que se agita: el imán cae y rebota, y sólo prende al pasar por la bobina; se inclina con la mano;
     presa      del agua al foco; la turbina, el rotor y su eje dan la misma vuelta; con la compuerta cerrada se acaba todo;
     bobina     el imán que entra y sale: diez líneas cuando está adentro, y la aguja sigue a la cuenta; quieto, el muy fuerte;
     gira       la espira vista de canto, su flujo y su voltaje, que es la pendiente; pendiente, el triángulo sobre esa curva;
     flujo      B A = 0.5 T × 0.24 m²: cada línea vale 0.01 Wb; inclina, B A cos θ; metro, los cm² que caben en 1 m²;
     cambia     el campo, el área o el ángulo; parada, la espira acostada y la de frente;
     faraday    ΔΦ/Δt con el rectángulo de las vueltas encima; capas, 6 V que se vuelven 12 y 24;
     lenz       la bobina que cuelga: la fuerza sale del cambio del flujo, y se frena con su propia corriente; al alejarse, se jalan;
     cuesta     con el circuito abierto no hay fuerza; cerrado, la mano hace el trabajo;
     maquina    el generador en perspectiva, 60 vueltas en 1 segundo;
     trafo      el mismo flujo en los dos lados: letras, 1,200 y 50 vueltas, 1,500 y 150, mil, y la pila, que sólo da un piquete;
     potencia   los mismos cuadritos acomodados de otra forma: V_p I_p = V_s I_s; diez, el que sube 10 veces;
     alta       la corriente al cuadrado: 20 × 20 = 400 cuadritos contra 1;
     campos     Faraday y Maxwell; onda, los dos campos en fase y perpendiculares;
     coche      la batería se gasta al acelerar y recupera 65 de cada 100 partes al frenar;
     electroiman y debil, los de los ejemplos y las trampas. */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, acerca, circulo, cota, flecha, grupo, linea, lleva, mezcla, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { claro, con, cortinas, der, entre, escena, izq, seVe, sobre, va, vuelve } from './escena.js?v=20261228';

// Las ilustraciones de esta lección y las que ya estaban en otras: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'induccion-iman': { de: [423, 114] },
  'induccion-galvanometro': { de: [494, 413], pivote: [246.2, 272.9], a: [144.0, 354.5], b: [349.0, 354.2], c1: [25.5, 42.5], c2: [467.0, 298.5] },
  'induccion-hidroelectrica': { de: [1215, 671], generador: [788.8, 352.4], turbina: [790.8, 560.4], izq: [144.8, 78.4], der: [1112.8, 540.0] },
  'induccion-torre-alta-tension': { de: [424, 763], si: [50.5, 210.5], sd: [372.5, 210.5], mi: [31.5, 338.0], md: [391.5, 338.0], ii: [15.0, 467.5], id: [407.8, 467.5] },
  'induccion-transformador-poste': { de: [276, 764], p1: [31.0, 10.5], p2: [137.0, 5.5], p3: [246.0, 10.5], b1: [190.5, 111.5], b2: [226.5, 111.5], s1: [200.0, 173.0], s2: [225.0, 173.0] },
  'induccion-faraday': { de: [426, 593] },
  'induccion-maxwell': { de: [428, 585] },
  'induccion-lenz': { de: [427, 612] },
  'induccion-linterna-agitar': { de: [888, 222], t0: [138.0, 112.2], t1: [648.0, 112.2], b0: [330.0, 36.6], b1: [465.0, 189.6], led: [845.4, 109.8] },
  'induccion-mano-iman': { de: [694, 186], norte: [693.0, 100.0], medio: [443.8, 100.0], sur: [195.0, 100.0] },
  'induccion-nucleo': { de: [578, 574], v0: [134.5, 138.5], v1: [443.5, 431.0] },
  'induccion-contacto': { de: [239, 365], a: [93.8, 166.3], b: [145.3, 166.0] },
  'induccion-celular': { de: [240, 454], p0: [10.2, 8.7], p1: [229.8, 446.1] },
  'induccion-lampara-halogeno': { de: [341, 519], foco: [287.6, 127.2], boca0: [234.0, 116.0], boca1: [335.6, 116.0] },
  'induccion-transformador-planta': { de: [451, 304], a1: [130.0, 54.3], a2: [163.7, 54.3], a3: [197.5, 54.3], b1: [246.9, 24.6], b2: [289.3, 24.6], b3: [330.3, 24.6] },
  'induccion-crv': { de: [887, 270], atras: [182.4, 253.4], adelante: [722.2, 253.4], r: 80.0, b0: [288.8, 226.1], b1: [553.6, 256.7], motor: [600.0, 218.4], rm: 35.2, trasero: [58.8, 94.8] },
  'induccion-crv-rueda': { de: [296, 298] }
}, { 'corriente-foco': { de: [602, 1000] }, 'corriente-pila': { de: [420, 175] }, 'luz-sol': { de: [700, 689] }, 'luz-espectro-visible': { de: [560, 506] } });

/* ---------- Lo que comparten ---------- */
const PI = Math.PI, TAU = 2 * PI, GRIS = 'tz-flecha--neutra', ACENTO = 'fg-t--acento', TOMA = { r: 11, clase: 'ie-asa' };
const suave = u => (1 - Math.cos(PI * clamp(u, 0, 1))) / 2, tramo = (t, a, b) => suave((t - a) / (b - a));
const luzEn = (p, x, y, r, color, medio = .5) => { const id = unico('ie-luz'), g = crea('radialGradient', { id }, crea('defs', {}, p)); for (const [o, a] of [[0, 1], [medio, .6], [1, 0]]) crea('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g); return circulo(p, x, y, r, 'ba-nada', { fill: `url(#${id})` }); };
// Lo que se sale por arriba o por abajo se pierde en el color de la página.
function sePierde(p, x, y, w, h, abajo) { const id = unico('ie-pierde'), g = crea('linearGradient', { id, x1: 0, x2: 0, y1: abajo ? 0 : 1, y2: abajo ? 1 : 0 }, crea('defs', {}, p)); for (const [o, a] of [[0, 0], [1, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, g); recta(p, x, y, w, h, 'ba-nada', { fill: `url(#${id})` }); }

/* El imán. Sus líneas están calculadas como las de una barra pareja, cuatro veces más larga que alta: cada una lleva la misma cantidad de
   flujo, así que contar las que cruzan una vuelta es medir su flujo. LINEAS va en medios altos del imán, de su centro hacia el norte; NIVEL es
   la parte del flujo del imán que queda por dentro de cada línea, y FLUJO, la que cruza una vuelta de radio 2.6 que comparte su eje, cada
   cuarto de medio alto de distancia entre sus centros. */
const LINEAS = [
  [[0, .29], [3.06, .31], [3.66, .35], [4.13, .43], [4.64, .62], [5.32, 1], [6.15, 1.54], [7.12, 2.24], [8.29, 3.18], [9.52, 4.28], [10.68, 5.45], [11.78, 6.68], [12.73, 7.85], [13.69, 9.18], [14.59, 10.56], [15.42, 11.99], [16.1, 13.33], [16.72, 14.69], [17.28, 16.09], [17.72, 17.36], [18.15, 18.8], [18.47, 20.11], [18.77, 21.58], [18.97, 22.92], [19.12, 24.41], [19.2, 25.76], [19.21, 27.26], [19.16, 28.6], [19.02, 30.1], [18.83, 31.43], [18.57, 32.76], [18.24, 34.07]],
  [[0, .5], [2.4, .51], [3.42, .56], [3.77, .62], [4, .7], [4.21, .82], [4.38, .99], [4.57, 1.22], [4.8, 1.57], [5.27, 2.41], [5.7, 3.33], [6.05, 4.29], [6.34, 5.3], [6.52, 6.18], [6.63, 7.07], [6.67, 7.97], [6.63, 8.87], [6.54, 9.62], [6.4, 10.35], [6.2, 11.07], [5.94, 11.78], [5.61, 12.45], [5.23, 13.1], [4.79, 13.7], [4.29, 14.26], [3.73, 14.76], [3.11, 15.19], [2.59, 15.49], [1.9, 15.78], [1.33, 15.94], [.59, 16.07], [-.01, 16.1]],
  [[0, .64], [1.98, .65], [3, .68], [3.36, .71], [3.65, .76], [3.83, .81], [3.99, .89], [4.07, .98], [4.14, 1.14], [4.28, 1.79], [4.38, 2.62], [4.41, 3.46], [4.39, 4], [4.33, 4.6], [4.22, 5.19], [4.1, 5.62], [3.91, 6.19], [3.72, 6.6], [3.43, 7.12], [3.17, 7.49], [2.77, 7.94], [2.44, 8.24], [2.08, 8.51], [1.69, 8.74], [1.28, 8.92], [.85, 9.05], [.4, 9.12], [-.04, 9.15]],
  [[0, .76], [1.92, .77], [2.94, .8], [3.54, .86], [3.77, .92], [3.93, .99], [3.86, 1.22], [3.56, 2.32], [3.28, 3.11], [3.1, 3.49], [2.9, 3.86], [2.72, 4.14], [2.44, 4.49], [2.13, 4.82], [1.91, 5.01], [1.54, 5.27], [1.27, 5.41], [.85, 5.57], [.56, 5.65], [.27, 5.69], [-.03, 5.7]],
  [[0, .86], [2.58, .89], [3.24, .93], [3.65, .99], [2.94, 1.96], [2.64, 2.33], [2.27, 2.72], [1.86, 3.07], [1.4, 3.37], [.91, 3.59], [.45, 3.7], [-.03, 3.74]],
  [[0, .96], [1.92, .97], [2.88, 1], [2, 1.51], [1.34, 1.81], [1, 1.92], [.65, 2], [.29, 2.05], [-.01, 2.06]]
], FLUJO = [.8715, .8705, .8674, .8622, .8548, .8449, .8323, .8166, .7975, .7746, .7475, .7157, .6792, .6378, .5921, .5431, .4921, .441, .3916, .3453, .3031, .2654, .2322, .2034, .1784, .1569, .1383, .1224, .1086, .0968, .0865, .0776, .0698, .063, .0571, .0518, .0472, .0431, .0395, .0362, .0333, .0307, .0284, .0263, .0244, .0227, .0211, .0197, .0184, .0172, .0161, .0151, .0142, .0134, .0126, .0119, .0112, .0106, .01, .0095, .009, .0086, .0081, .0077, .0074, .007, .0067, .0064, .0061, .0058, .0056, .0053, .0051, .0049, .0047, .0045, .0043, .0041, .004, .0038, .0037], NIVEL = LINEAS.map((_, k) => (k + .5) / LINEAS.length), RADIO = 2.6;
const flujoA = d => { const u = Math.abs(d) * 4, i = Math.floor(u); return i >= FLUJO.length - 1 ? FLUJO.at(-1) * ((FLUJO.length - 1) / u) ** 3 : mezcla(FLUJO[i], FLUJO[i + 1], u - i); };
// El imán con su centro en (0, 0) y el norte a la derecha; con s = −1, a la izquierda. H es su alto.
function iman(p, H, s = 1) {
  const g = grupo(p), L = 4 * H, k = H / 104, { de: [W, A] } = IL['induccion-iman']; const m = grupo(g); ilustra(m, 'induccion-iman', -W * k / 2, -A * k / 2, W * k); if (s < 0) pon(m, { transform: 'scale(-1 1)' });
  for (const [x, q] of [[-s * L * .25, 'S'], [s * L * .25, 'N']]) rotulo(g, x, H * .29, q, 'ie-letra', { style: `font-size:${r1(H * .78)}px` });
  return g;
}
/* Las líneas de ese imán: lleva(x, y, n) las pone con él; las n primeras de cada lado, las que cruzan la vuelta, en el color del nivel.
   «cuales»: un imán con la tercera parte del campo tiene la tercera parte de las líneas. */
function campoDe(p, H, s = 1, cuales = null) {
  const g = grupo(p), b = H / 2, L = (cuales || LINEAS.map((_, k) => k)).map(k => [1, -1].map(v => {
    const P = LINEAS[k].map(([x, y]) => [s * x * b, -v * y * b]), Q = P.map(([x, y]) => [-x, y]), abierta = k === 0, l = traza(g, abierta ? camino(...Q.slice().reverse(), ...P.slice(1)) : camino(...P, ...Q.reverse().slice(1)) + 'Z', 'ie-linea');
    let punta = null; if (!abierta) { const y = P.at(-1)[1], q = 5.4; punta = traza(g, `M${r1(-s * q)} ${r1(y)}L${r1(s * q)} ${r1(y - q)}V${r1(y + q)}Z`, 'ie-punta'); }
    return [l, punta];
  }));
  return Object.assign((x, y, n = 0) => { lleva(g, x, y); L.forEach((par, i) => par.forEach(q => q.forEach(z => z && z.classList.toggle('es-cruza', i < n)))); }, { g });
}
/* Una bobina de alambre de cobre, con su eje acostado: n vueltas de verdad, una hélice. La mitad de atrás va detrás del imán y la de adelante,
   enfrente. Las dos puntas del alambre salen por arriba. */
function rollo(x, y, a, { n = 5, paso = 10, g = 5.4 } = {}) {
  const rx = a * .27, x0 = x - n * paso / 2, F = [], T = []; for (let i = 0; i < n; i++) { const u = x0 + i * paso; F.push(`M${r2(u)} ${r2(y - a)}A${r2(rx)} ${a} 0 0 0 ${r2(u + paso / 2)} ${r2(y + a)}`); T.push(`M${r2(u + paso / 2)} ${r2(y + a)}A${r2(rx)} ${a} 0 0 0 ${r2(u + paso)} ${r2(y - a)}`); }
  const pinta = (p, D, cs) => { const G = grupo(p); D.forEach(d => cs.forEach(([c, w]) => traza(G, d, `ie-cobre ie-cobre--${c}`, { style: `stroke-width:${r2(w)}px` }))); return G; };
  return { atras: p => pinta(p, T, [['orilla', g + 2], ['sombra', g]]), frente: p => pinta(p, F, [['orilla', g + 2], ['metal', g], ['luz', g * .3]]), izq: [x0, y - a], der: [x0 + n * paso, y - a], rx, x0, x1: x0 + n * paso };
}
// El medidor, con el cero en medio: su carátula, su aguja y dónde quedan sus bornes. «q» va de −1 a 1, y la aguja, de −50° a 50°.
function medidor(p, x, y, w) {
  const g = grupo(p, x, y), m = IL['induccion-galvanometro'], k = w / m.de[0], [px, py] = m.pivote.map(v => v * k), R = 178 * k; ilustra(g, 'induccion-galvanometro', 0, 0, w);
  for (let i = -5; i <= 5; i++) { const a = i * 10 / GR, l = (i % 5 ? 13 : 24) * k; linea(g, r2(px + (R - l) * Math.sin(a)), r2(py - (R - l) * Math.cos(a)), r2(px + R * Math.sin(a)), r2(py - R * Math.cos(a)), 'ie-tinta', { }).setAttribute('style', `stroke-width:${r2((i % 5 ? 2.6 : 4) * k)}px`); }
  rotulo(g, px - 1, py - R - 9 * k, '0', 'ie-t--tinta', { style: `font-size:${r1(34 * k)}px` }); for (const s of [-1, 1]) rotulo(g, px + s * 160 * k, py - 124 * k, s < 0 ? '−' : '+', 'ie-t--tinta', { style: `font-size:${r1(36 * k)}px` }); rotulo(g, px + 176 * k, py + 8 * k, 'V', 'ie-t--tinta', { style: `font-size:${r1(32 * k)}px` });
  const ag = traza(g, `M${r2(-4.4 * k)} 0L${r2(-1.2 * k)} ${r2(-165 * k)}H${r2(1.2 * k)}L${r2(4.4 * k)} 0Z`, 'ie-aguja'); circulo(g, px, py, 10 * k, 'ie-perno');
  return Object.assign(q => lleva(ag, px, py, clamp(q, -1.12, 1.12) * 50), { a: [x + m.a[0] * k, y + m.a[1] * k], b: [x + m.b[0] * k, y + m.b[1] * k], alto: m.de[1] * k, g });
}
// La aguja tiene inercia: sigue al voltaje, se pasa tantito y se asienta.
const sigue = ({ q, w }, meta, seg) => { const n = Math.max(1, Math.round(seg * 120)), h = seg / n, f = clamp(meta, -1.05, 1.05); for (let i = 0; i < n; i++) { w += ((f - q) * 210 - 21 * w) * h; q += w * h; } return Math.abs(q) < .002 && Math.abs(w) < .01 && !f ? { q: 0, w: 0 } : { q: Math.round(q * 1e4) / 1e4, w: Math.round(w * 1e4) / 1e4 }; };
/* La cámara: x va a la derecha, como el campo; y, hacia arriba, y z, hacia quien mira. Gira «a» grados, así que lo que va a la derecha también
   se acerca, y ve desde «b» grados arriba. S: cuánto mide un metro. */
const camara = (a, b, S, X, Y) => { const ca = Math.cos(a / GR), sa = Math.sin(a / GR), cb = Math.cos(b / GR), sb = Math.sin(b / GR); return (x, y, z) => [X + S * (x * ca - z * sa), Y - S * (y * cb - (x * sa + z * ca) * sb)]; };
const poli = (P, q = 'Z') => 'M' + P.map(p => `${r2(p[0])} ${r2(p[1])}`).join('L') + q;
const cobre = (p, w = 6) => { const g = grupo(p), L = [['orilla', w + 2.2], ['metal', w], ['luz', w * .3]].map(([c, a]) => traza(g, null, `ie-cobre ie-cobre--${c}`, { style: `stroke-width:${r2(a)}px` })); return Object.assign(d => L.forEach(l => pon(l, { d })), { g }); };

/* ---------- El imán y la bobina ----------
   Cinco vueltas y un medidor. El imán llega hasta tener su mitad adentro: ahí cruzan 10 de sus 12 líneas. El voltaje es N ΔΦ/Δt, con el flujo de la
   tabla; al doble de rapidez, la aguja llega al doble. Entra y sale solo, despacio y luego al doble; después queda en el dedo. */
const BO = { X: 402, Y: 286, A: 52, H: 40, X0: 96, W: [560, 400], K: .45, LENTO: 3.6, VA: [[1, 0, 1], [6.8, 1, 0], [12.6, 0, 1, .5], [16.2, 1, 0, .5]], FIN: 19 };
const viaje = t => { let u = 0; for (const [a, de, al, r = 1] of BO.VA) if (t >= a) u = mezcla(de, al, tramo(t, a, a + BO.LENTO * r)); return u; };
const cruzan = (d, niveles = NIVEL) => niveles.filter(v => v < flujoA(d)).length;
const armaBobina = M => (capa, e0) => {
    const { X, Y, A, H, X0, W, K } = M, b = H / 2, G = escena(capa, W[0], 0, W[1]), l = campoDe(G, H), c = rollo(X, Y, A); cortinas(G, W[0], 0, W[1], 34); sePierde(capa, 0, -1, W[0], 36, false); sePierde(capa, 0, W[1] - 35, W[0], 36, true);
    const m = medidor(capa, X - 58, 4, 200); traza(capa, `M${r1(c.izq[0])} ${r1(c.izq[1])}V${r1(m.a[1] + 34)}H${r1(m.a[0])}V${r1(m.a[1])}M${r1(c.der[0])} ${r1(c.der[1])}V${r1(m.b[1] + 34)}H${r1(m.b[0])}V${r1(m.b[1])}`, 'ie-cable');
    c.atras(capa); const i = iman(capa, H); c.frente(capa); const P = [c.x0 - 26, c.x1 + 26].map(x => rotulo(capa, x, Y - A + 14, '', 'ie-polo')), n = rotulo(capa, X, Y + A + 36, '', `${ACENTO} ie-t--ancho`);
    return {
      pinta: ({ x, q }) => { const d = (x - X) / b, k = cruzan(d); lleva(i, x, Y); l(x, Y, k); m(q); escribe(n, k ? `cruzan ${2 * k} líneas` : 'no cruza ninguna'); const o = clamp((Math.abs(q) - .05) / .2, 0, 1); P.forEach((t, j) => { const norte = (q > 0) === !j; escribe(t, norte ? 'N' : 'S'); t.classList.toggle('es-norte', norte); claro(t, o); }); },
      corre: (e, seg) => { const v = K * (flujoA((e.x - X) / b) - flujoA((e.p - X) / b)) / seg, n = sigue(e, v, seg); return n.q === 0 && n.w === 0 && e.x === e.p && !e.q ? null : { ...n, p: e.x }; },
      asas: [{ nombre: 'El imán', en: ({ x }) => [x, Y], ...TOMA, zona: { x: -86, y: -34, width: 172, height: 68 }, dicho: ({ x, q }) => `${2 * cruzan((x - X) / b)} líneas cruzan la bobina; ${Math.abs(q) > .05 ? 'la aguja se mueve' : 'la aguja marca 0'}`, mueve: (e, x) => ({ x: r1(clamp(x, X0 - 10, X)) }), pasa: (e, z) => ({ x: clamp(e.x + 24 * z, X0 - 10, X) }) }]
    };
};
const bobina = con({ x: BO.X0, p: BO.X0, q: 0, w: 0 }, { x: 330, p: 330, q: .46 }, {
  caja: () => [0, 0, ...BO.W],
  arma: armaBobina(BO),
  guion: { de: () => 0, lineal: true, pasos: [[BO.FIN, BO.FIN * 1000, 10]], pone: t => ({ x: r2(mezcla(BO.X0, BO.X, viaje(t))) }) }
});

/* ---------- El generador, desde la punta de su eje ----------
   La espira gira en contra de las manecillas. Sus lados largos vienen hacia quien mira. Diez líneas entre los polos: cruzan las que quedan dentro de
   lo que la espira tapa, R |cos g|. Φ = BA cos g, y el voltaje, lo rápido que cambia, va como sen g. */
const GI = { X: 176, Y: 208, R: 94, FO: 17, XN: 46, XS: 306, ALTO: 262, W: [640, 440], GX: 420, GW: 200, GY: [112, 300], GA: 64, VUELTA: 12 };
const ALTURAS = Array.from({ length: 14 }, (_, k) => (k - 6.75) / 10);   // de −.675 a .625: a un cuarto del centro, para que al girar crucen justo 10 cos θ
const gira = con({ g: 0, d: false }, { g: 60 / GR }, {
  caja: () => [0, 0, ...GI.W],
  arma: capa => {
    const { X, Y, R, FO, XN, XS, ALTO, GX, GW, GY, GA } = GI, Q = ALTURAS.filter(v => Math.abs(v) < .6).map(v => ({ v, y: Y - 2 * R * v, a: linea(capa, XN, 0, 0, 0, 'ie-linea'), b: null, p: null }));
    const lejos = cobre(capa, 5), film = traza(capa, null, 'ie-pelicula'); Q.forEach(q => { q.b = linea(capa, 0, 0, XS - 10, 0, 'ie-linea'); q.p = traza(capa, `M${XS - 3} ${r1(q.y)}l-11 -5.6v11.2Z`, 'ie-punta'); }); const D = Q.map(() => circulo(capa, 0, 0, 5, 'ie-cruce')), cerca = cobre(capa, 6);
    [[0, 'N'], [XS, 'S']].forEach(([x, s]) => { recta(capa, x, Y - ALTO / 2, XN, ALTO, s === 'N' ? 'ie-norte' : 'ie-sur', { rx: 3 }); rotulo(capa, x + XN / 2, Y + 9, s, 'ie-letra', { style: 'font-size:27px' }); });
    const C = [1, -1].map(() => { const g = grupo(capa); circulo(g, 0, 0, 14, 'ie-nudo'); return { g, p: circulo(g, 0, 0, 0, 'ie-sale'), c: traza(g, null, 'ie-entra') }; });
    const px = g => GX + g / TAU * GW, onda = (f, y, g1) => { const P = []; for (let i = 0; i <= 96 * g1 / TAU; i++) P.push([px(i / 96 * TAU), y - GA * f(i / 96 * TAU)]); P.push([px(g1), y - GA * f(g1)]); return camino(...P); };
    const T = [[Math.cos, 'flujo'], [Math.sin, 'voltaje']].map(([f, s], i) => { const y = GY[i]; linea(capa, GX, y, GX + GW + 8, y, 'fg-eje'); linea(capa, GX, y - GA - 8, GX, y + GA + 8, 'fg-eje'); rotulo(capa, GX + 8, y - GA - 16, s, i ? ACENTO : 'fg-t', der); traza(capa, onda(f, y, TAU), 'ie-curva ie-curva--antes'); return { f, y, c: traza(capa, null, `ie-curva ${i ? 'ie-curva--v' : ''}`), p: circulo(capa, 0, 0, 7, i ? 'ie-cruce' : 'ie-cruce ie-cruce--gris') }; });
    const guia = linea(capa, 0, GY[0] - GA, 0, GY[1] + GA + 8, 'ie-guia'); capa.insertBefore(guia, capa.firstChild); for (let i = 0; i <= 4; i++) { const g = grupo(capa, px(i * PI / 2), GY[1] + GA + 38), a = i * PI / 2; linea(g, r1(-13 * Math.sin(a)), r1(-13 * Math.cos(a)), r1(13 * Math.sin(a)), r1(13 * Math.cos(a)), 'ie-icono'); }
    return {
      pinta: ({ g }) => {
        const c = Math.cos(g), s = Math.sin(g), U = [-R * s, -R * c], punta = (k, z) => [X + k * U[0] - z * FO, Y + k * U[1]]; pon(film, { d: Math.abs(c) > .02 ? poli([punta(1, 1), punta(1, -1), punta(-1, -1), punta(-1, 1)]) : null }); lejos(poli([punta(1, 1), punta(1, -1), punta(-1, -1), punta(-1, 1)], '')); cerca(poli([punta(1, 1), punta(-1, 1)], ''));
        Q.forEach((q, i) => { const si = Math.abs(2 * R * q.v) < R * Math.abs(c), z = i % 2 ? .5 : -.5, x = si ? X + 2 * R * q.v * -s / c - z * FO : X; for (const n of [q.a, q.b, q.p]) n.classList.toggle('es-cruza', si); pon(q.a, { y1: r1(q.y), x2: r1(x), y2: r1(q.y) }); pon(q.b, { x1: r1(x), y1: r1(q.y), y2: r1(q.y) }); ver(D[i], si); pon(D[i], { cx: r1(x), cy: r1(q.y) }); });
        C.forEach(({ g: n, p, c: x }, i) => { const j = (i ? -1 : 1) * s, [a, b] = punta(i ? -1 : 1, 1), z = 6 * Math.max(0, -j); lleva(n, a, b); pon(p, { r: r1(5.4 * Math.max(0, j)) }); pon(x, { d: j < -.06 ? `M${r1(-z)} ${r1(-z)}L${r1(z)} ${r1(z)}M${r1(z)} ${r1(-z)}L${r1(-z)} ${r1(z)}` : null }); });
        const h = ((g % TAU) + TAU) % TAU; T.forEach(({ f, y, c: l, p }) => { pon(l, { d: h > .01 ? onda(f, y, h) : null }); pon(p, { cx: r1(px(h)), cy: r1(y - GA * f(h)) }); }); pon(guia, { x1: r1(px(h)), x2: r1(px(h)) });
      },
      corre: ({ g, d }, seg) => d ? null : { g: (g + TAU / GI.VUELTA * seg) % TAU },
      asas: [{ nombre: 'La espira', en: ({ g }) => [X - R * Math.sin(g) - FO, Y - R * Math.cos(g)], r: 14, clase: 'ie-asa', zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ g }) => `girada ${Math.round(g * GR)} grados: flujo ${num(Math.cos(g), 1)}, voltaje ${num(Math.sin(g), 1)} de su máximo`, toma: () => ({ d: true }), mueve: (e, x, y) => { const a = Math.atan2(-(x + FO - X), -(y - Y)); return { g: r2((((a % TAU) + TAU) % TAU) * 100) / 100, d: true }; }, pasa: (e, z) => ({ g: (((e.g + z * PI / 12) % TAU) + TAU) % TAU, d: true }) }]
    };
  }
});

/* ---------- La espira en perspectiva ----------
   Las líneas van a la derecha, derechas y parejas; la espira se para enfrente. Cada línea se parte donde cruza su plano: lo de antes va detrás de
   la espira y lo de después, por delante. Un punto marca cada cruce. */
function enCampo(p, cam, n, L, { grueso = 6, punto = 5.4, acostada = false } = {}) {
  const A = grupo(p), T = Array.from({ length: n }, () => linea(A, 0, 0, 0, 0, 'ie-linea')), film = traza(p, null, 'ie-pelicula'), aro = cobre(p, grueso), F = grupo(p), D = T.map(() => ({ g: grupo(F), a: 0 })).map(q => ({ ...q, l: linea(q.g, 0, 0, 0, 0, 'ie-linea'), p: traza(q.g, 'M0 0l-12 -5.6v11.2Z', 'ie-punta'), c: circulo(q.g, 0, 0, punto, 'ie-cruce') }));
  const giro = (() => { const [a, b] = cam(-1, 0, 0), [c, d] = cam(1, 0, 0); return Math.atan2(d - b, c - a); })();
  return (Q, P, th, cruza) => {
    const tn = Math.tan(th); pon(film, { d: poli(P) }); aro(poli(P)); let k = 0;
    T.forEach((a, i) => {
      const q = Q[i], o = q ? q[2] ?? 1 : 0; claro(a, o); claro(D[i].g, o); if (o < .01) return;
      const [y, z] = q, si = cruza(y, z), x = clamp(-(acostada ? y : z) * tn, -L, L), [x0, y0] = cam(-L, y, z), [xm, ym] = cam(x, y, z), [x1, y1] = cam(L, y, z), d = D[i]; if (si) k++;
      pon(a, { x1: r1(x0), y1: r1(y0), x2: r1(xm), y2: r1(ym) }); pon(d.l, { x1: r1(xm), y1: r1(ym), x2: r1(x1 - 9 * Math.cos(giro)), y2: r1(y1 - 9 * Math.sin(giro)) }); lleva(d.p, x1, y1, giro * GR); ver(d.c, si); pon(d.c, { cx: r1(xm), cy: r1(ym) });
      for (const m of [a, d.l, d.p]) m.classList.toggle('es-cruza', si);
    });
    return k;
  };
}

/* El flujo: cada línea lleva 0.01 Wb. La espira mide 0.4 m de alto y crece de 0.1 en 0.1 m; el campo, de 0.25 en 0.25 T, junta sus líneas. Con
   0.25·r teslas hay r renglones, y con 0.04·c metros cuadrados, c columnas: cruzan r × c líneas, que son BA entre 0.01. */
const FJ = { S: 520, X: 284, Y: 190, H: .4, Z0: -.27, L: .28, W: [520, 432], RX: 24, RY: [326, 116] }, CAM = [36, 15];
const flujo = con({ r: 2, c: 5, R: 2, C: 5, ver: 'letras' }, {}, {
  caja: (modo, { ver: v }) => v === 'letras' ? [0, 0, ...FJ.W] : [40, 22, 470, 392],
  arma: (capa, e0) => {
    const { S, X, Y, H, Z0, L, RX, RY: [ya, yb] } = FJ, cam = camara(...CAM, S, X, Y), dibuja = enCampo(capa, cam, 48, L), libre = e0.ver === 'letras', yB = r => mezcla(ya, yb, (r - 1) / 3), orilla = C => cam(0, 0, Z0 + .1 * C);
    const nA = rotulo(capa, 0, 0, '', ACENTO, izq), nF = rotulo(capa, X, FJ.W[1] - (libre ? 14 : 44), '', ACENTO), nB = rotulo(capa, RX - 12, yb - 30, '', 'fg-t', der);
    if (libre) { linea(capa, RX, ya, RX, yb, 'ie-riel'); for (let r = 1; r <= 4; r++) linea(capa, RX - 6, yB(r), RX + 6, yB(r), 'ie-riel'); }
    return {
      pinta: ({ r, c, R, C }) => {
        const Q = [], sy = H / R, dentro = z => z > Z0 && z < Z0 + .1 * C; for (let i = -1; i < 5; i++) for (let j = -1; j < 7; j++) { const y = -H / 2 + (i + .5) * sy, z = Z0 + (j + .5) * .1; if (Math.abs(y) < H / 2 + .1 && (Math.abs(y) < H / 2 || R < 2.4)) Q.push([y, z, Math.abs(y) < H / 2 ? 1 : clamp((H / 2 + .1 - Math.abs(y)) / .02, 0, 1) * clamp((2.4 - R) / .3, 0, 1)]); }
        const z1 = Z0 + .1 * C, P = [[H / 2, Z0], [H / 2, z1], [-H / 2, z1], [-H / 2, Z0]].map(([y, z]) => cam(0, y, z)); dibuja(Q, P, 0, (y, z) => Math.abs(y) < H / 2 && dentro(z));
        const B = r2(.25 * r), A = r2(.04 * c); escribe(nA, `A = ${num(A, 2)} m²`); pon(nA, { x: r1(P[2][0] + 34), y: r1(P[2][1] + 32) }); escribe(nB, `B = ${num(B, 2)} T`); if (!libre) pon(nB, { x: 48, y: 78 }); escribe(nF, libre ? `${r * c} líneas: ${num(B, 2)} × ${num(A, 2)} = ${num(r * c / 100, 2)} Wb` : `${r * c} líneas de 0.01 Wb`);
      },
      corre: ({ r, c, R, C }, seg) => { const a = Math.abs(R - r) < .004 ? r : acerca(R, r, seg, 7), b = Math.abs(C - c) < .004 ? c : acerca(C, c, seg, 7); return a === R && b === C ? null : { R: a, C: b }; },
      asas: libre ? [{ nombre: 'El campo', en: ({ r }) => [RX, yB(r)], r: 12, zona: { x: -30, y: -34, width: 60, height: 68 }, dicho: ({ r }) => `${num(.25 * r, 2)} teslas`, mueve: (e, x, y) => ({ r: Math.round(clamp(1 + 3 * (y - ya) / (yb - ya), 1, 4)) }), pasa: (e, z) => ({ r: clamp(e.r + Math.sign(z), 1, 4) }) },
        { nombre: 'El área de la espira', en: ({ C }) => orilla(C), r: 12, zona: { x: -26, y: -90, width: 52, height: 180 }, dicho: ({ c }) => `${num(.04 * c, 2)} metros cuadrados`, mueve: (e, x) => ({ c: Math.round(clamp(((X - x) / (S * Math.sin(CAM[0] / GR)) - Z0) * 10, 2, 7)) }), pasa: (e, z) => ({ c: clamp(e.c - Math.sign(z), 2, 7) }) }] : []
    };
  },
  dice: ({ r, c }) => ({ B: `${num(.25 * r, 2)} T`, A: `${num(.04 * c, 2)} m²`, F: `${num(r * c / 100, 2)} Wb` }),
  todos: () => [{ r: 4, c: 7 }, { r: 3, c: 7 }],
  guion: { de: () => 0, lineal: true, pasos: [[8.6, 8600, 10]], pone: t => ({ c: t < 1.4 ? 5 : t < 2 ? 6 : t < 4.2 ? 7 : 5, r: t > 5.6 && t < 7.8 ? 4 : 2 }) }
});

/* ---------- La espira inclinada ----------
   Vista de lado: la espira queda casi como una raya. Diez líneas, a un cuarto de su espacio del centro: al girar θ cruzan 10 cos θ. */
const NC = { X: 240, Y: 226, R: 122, FO: 20, X0: 6, X1: 474, W: [519, 463], AR: 74 };
const inclina = con({ g: 0 }, { g: 60 }, {
  caja: () => [0, 0, ...NC.W],
  arma: capa => {
    const { X, Y, R, FO, X0, X1, AR } = NC, Q = ALTURAS.map(v => ({ v, y: Y - 2 * R * v, a: linea(capa, X0, 0, 0, 0, 'ie-linea') })), lejos = cobre(capa, 5), film = traza(capa, null, 'ie-pelicula');
    Q.forEach(q => { q.b = linea(capa, 0, 0, X1 - 9, 0, 'ie-linea'); q.p = traza(capa, `M${X1} ${r1(q.y)}l-12 -5.8v11.6Z`, 'ie-punta'); }); const D = Q.map(() => circulo(capa, 0, 0, 5.6, 'ie-cruce')), cerca = cobre(capa, 6.6);
    const no = linea(capa, X, Y, 0, 0, 'ie-normal'), ar = traza(capa, null, 'ie-arco'), nt = rotulo(capa, 0, 0, '', 'fg-t ie-t--ancho'), n = rotulo(capa, X, NC.W[1] - 12, '', `${ACENTO} ie-t--ancho`);
    return {
      pinta: ({ g }) => {
        const a = g / GR, c = Math.cos(a), s = Math.sin(a), U = [-R * s, -R * c], punta = (k, z) => [X + k * U[0] - z * FO, Y + k * U[1]], M = [punta(1, 1), punta(1, -1), punta(-1, -1), punta(-1, 1)]; pon(film, { d: c > .02 ? poli(M) : null }); lejos(poli(M, '')); cerca(poli([M[0], M[3]], '')); let k = 0;
        Q.forEach((q, i) => { const si = Math.abs(2 * R * q.v) < R * c, x = si ? X + 2 * R * q.v * -s / c - (i % 2 ? .5 : -.5) * FO : X; if (si) k++; for (const m of [q.a, q.b, q.p]) m.classList.toggle('es-cruza', si); pon(q.a, { y1: r1(q.y), x2: r1(x), y2: r1(q.y) }); pon(q.b, { x1: r1(x), y1: r1(q.y), y2: r1(q.y) }); ver(D[i], si); pon(D[i], { cx: r1(x), cy: r1(q.y) }); });
        const l = AR + 46; pon(no, { x2: r1(X + l * c), y2: r1(Y - l * s) }); claro(no, clamp(g / 8, 0, 1)); claro(ar, clamp(g / 8, 0, 1)); pon(ar, { d: g > 1 ? `M${X + AR} ${Y}A${AR} ${AR} 0 0 0 ${r1(X + AR * c)} ${r1(Y - AR * s)}` : null }); escribe(nt, `θ = ${Math.round(g)}°`); const m = Math.min(a / 2, .5); pon(nt, { x: r1(X + (AR + 62) * Math.cos(m) + 4), y: r1(Y - (AR + 62) * Math.sin(m) + 8) }); escribe(n, k > 1 ? `cruzan ${k} líneas: ${num(.1 * c, 3)} Wb` : k ? `cruza 1 línea: ${num(.1 * c, 3)} Wb` : 'no cruza ninguna: 0');
      },
      asas: [{ nombre: 'La inclinación de la espira', en: ({ g }) => [X - R * Math.sin(g / GR) - FO, Y - R * Math.cos(g / GR)], r: 12, zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ g }) => `${Math.round(g)} grados: ${num(.1 * Math.cos(g / GR), 3)} webers`, mueve: (e, x, y) => ({ g: imana(Math.round(clamp(Math.atan2(-(x + FO - X), -(y - Y)) * GR, 0, 90)), [0, 30, 45, 60, 90], 3) }), pasa: (e, z) => ({ g: clamp(e.g + 5 * Math.sign(z), 0, 90) }) }]
    };
  },
  guion: { de: () => 0, pone: g => ({ g: r2(g) }), pasos: [[0, 10, 1300], [60, 2400, 2600], [90, 1600, 2200], [60, 1600, 10]] }
});

/* ---------- Qué cambia el flujo ----------
   El campo, el área o el ángulo. Cada uno sube y baja, con un descanso en medio, y su medidor sólo se mueve mientras cambia el número de líneas. La
   que gira se acuesta hasta quedar casi de canto. */
const CB = { W: [310, 312], S: 372, X: 155, Y: 94, H: .4, L: .3, DURA: 9, M: [90, 204, 130] };
const REPARTO = Array.from({ length: 22 }, (_, k) => [((k + 1) * .7549 % 1 - .5) * .54, ((k + 1) * .5698 % 1 - .5) * .7]);
const FILAS = [-.15, -.05, .05, .15].flatMap(y => [-3, -2, -1, 0, 1, 2].map(j => [y, (j + .5) * .1])), COLUMNAS = [-1, 1].flatMap(s => [-3, -2, -1, 0, 1, 2, 3].map(j => [s * .1, j * .1]));
const esquinas = (H, z0, z1, th) => [[H / 2, z0], [H / 2, z1], [-H / 2, z1], [-H / 2, z0]].map(([y, z]) => [-y * Math.sin(th), y * Math.cos(th), z]);
const sube = t => tramo(t, .9, 3.4) - tramo(t, 5, 7.5);
const cambia = con({ t: 0, q: 0, w: 0, que: 'campo' }, { t: 2.2, q: .6 }, {
  caja: () => [0, 0, ...CB.W],
  arma: (capa, e0) => {
    const { S, X, Y, H, L, M, DURA } = CB, cam = camara(...CAM, S, X, Y), rieles = e0.que === 'area' ? cobre(capa, 4) : null, Q = e0.que === 'area' ? COLUMNAS : FILAS, dibuja = enCampo(capa, cam, 24, L, { grueso: 5.4, punto: 5, acostada: true }), m = medidor(capa, ...M);
    const fl = u => e0.que === 'angulo' ? Math.cos(mezcla(0, 84, u) / GR) : e0.que === 'area' ? mezcla(.28, 1, u) : mezcla(.3, 1, u); if (rieles) rieles(poli([cam(0, H / 2, .33), cam(0, H / 2, -.25), cam(0, -H / 2, -.25), cam(0, -H / 2, .33)], ''));
    return {
      pinta: ({ t, q }) => {
        const u = sube(t), th = e0.que === 'angulo' ? 84 * u / GR : 0, z1 = e0.que === 'area' ? mezcla(-.11, .25, u) : .25, alto = H / 2 * Math.cos(th);
        dibuja(e0.que === 'campo' ? REPARTO.map(([y, z], k) => [y, z, clamp(mezcla(7, 22, u) - k, 0, 1)]) : Q, esquinas(H, -.25, z1, th).map(p => cam(...p)), th, (y, z) => Math.abs(y) < alto && z > -.25 && z < z1); m(q);
      },
      corre: ({ t, q, w }, seg) => { const a = (t + seg) % DURA; return { t: a, ...sigue({ q, w }, a < t ? 0 : (fl(sube(a)) - fl(sube(t))) / seg * 1.05, seg) }; }
    };
  }
});
// La misma espira, de frente al campo o acostada a lo largo de él.
const parada = con({ th: 0 }, {}, {
  caja: () => [-54, 30, 428, 234],
  arma: (capa, { th }) => { const H = .4, cam = camara(...CAM, 440, 160, 146), a = th / GR; enCampo(capa, cam, 14, .34, { grueso: 5.4, punto: 5.4, acostada: true })(COLUMNAS, esquinas(H, -.25, .25, a).map(p => cam(...p)), a, (y, z) => Math.abs(y) < H / 2 * Math.cos(a) - .001 && Math.abs(z) < .25); return { pinta() {} }; }
});

/* ---------- Los cm², a m² ----------
   Un metro cuadrado partido en 100 cuadros de 10 cm: cada uno es de 100 cm². «grande»: 4 m² de verdad, a la misma escala que la espira de 400. */
const ME = { X: 46, Y: 34, L: 400, W: [500, 463] };
const metro = con({ n: 2, u: 0, grande: false }, { u: 1 }, {
  caja: () => [0, 0, ...ME.W],
  arma: (capa, { n, grande }) => {
    const { X, Y, L } = ME, m = grande ? 2 : 1, q = L / (10 * m), g = grupo(capa), c = cota(capa, { dy: -9, letra: 'fg-t' }), [a, b] = n === 4 ? [2, 2] : [n, 1], x0 = X + q * (grande ? 0 : 4), y0 = Y + L - q * (b + (grande ? 0 : 4));
    recta(g, X, Y, L, L, 'ie-metro'); for (let i = 1; i < 10 * m; i++) { const f = i % 10 === 0; linea(g, X + i * q, Y, X + i * q, Y + L, f ? 'ie-reja ie-reja--metro' : 'ie-reja'); linea(g, X, Y + i * q, X + L, Y + i * q, f ? 'ie-reja ie-reja--metro' : 'ie-reja'); }
    c(X, Y - 12, X + L / m, Y - 12, '1 m'); cota(capa, { dx: -10, lado: -1, letra: 'fg-t' })(X - 12, Y, X - 12, Y + L / m, '');
    if (grande) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) rotulo(capa, X + (i + .5) * L / 2, Y + (j + .5) * L / 2 + 8, '1 m²', 'ie-t--grande ie-t--otra');
    const C = Array.from({ length: a * b }, (_, k) => recta(capa, x0 + (k % a) * q + 1, y0 + Math.floor(k / a) * q + 1, q - 2, q - 2, 'ie-cuadro')), aro = cobre(capa, grande ? 4 : 5), t1 = rotulo(capa, x0 + a * q / 2, y0 - 16, `${n * 100} cm²`, `${ACENTO} ie-t--ancho`), t2 = rotulo(capa, X + L / 2, Y + L + 26, '', grande ? 'ie-t--otra' : ACENTO);
    if (grande) pon(t1, { x: x0 + a * q + 14, y: y0 + b * q - 12, 'text-anchor': 'start' });
    return { pinta: ({ u }) => { const k = u * n; C.forEach((r, i) => claro(r, clamp(k - i, 0, 1))); aro(poli([[x0, y0], [x0 + a * q, y0], [x0 + a * q, y0 + b * q], [x0, y0 + b * q]])); claro(aro.g, clamp((u - .8) / .2, 0, 1)); claro(t1, clamp((u - .7) / .3, 0, 1)); escribe(t2, grande ? '4 m²: una cama king size' : `${n} de 100 cuadros: ${num(n / 100, 2)} m²`); if (!grande) claro(t2, clamp((u - .8) / .2, 0, 1)); } };
  },
  guion: { de: () => 0, lineal: true, pone: u => ({ u: r2(u) }), pasos: [[0, 10, 900], [1, 1800, 10]] }
});

/* ---------- La ley de Faraday ----------
   Arriba, la espira de frente y su flujo; abajo, el medidor y el voltaje. Las dos gráficas llevan el mismo tiempo. El voltaje es un rectángulo hecho
   de capas: cada vuelta (o cada grupo de vueltas) pone ΔΦ/Δt. Más rápido, más angosto y más alto: la capa siempre tiene la misma área, ΔΦ. */
const FA = { W: [519, 463], GX: 200, GW: 286, Y1: 172, Y2: 420, T0: .16, S: 300, K: 12.6, F: [26, 84], DURA: 1.16, LENTO: 5.4 };
const PUNTOS = [[-.02, -.05], [.42, .3], [-.44, .34], [.4, -.42], [-.46, -.36], [-.02, .6], [0, -.66], [.02, .27]];
const faraday = con({ N: 3, dt: .5, t: 0, q: 0, w: 0, ver: 'letras' }, { t: .42, q: .5 }, {
  caja: () => [0, 0, ...FA.W],
  arma: (capa, e0, modo) => {
    const { GX, GW, Y1, Y2, T0, S, K, F: [f0, df], DURA, LENTO, W } = FA, letras = e0.ver === 'letras', [l0, dl] = letras ? [2, 6] : [1, 3], x = t => GX + S * t, sube = (t, dt) => clamp((t - T0) / dt, 0, 1), yF = u => Y1 - f0 - df * u;
    const aro = cobre(capa, 7), C = [78, 92, 62]; circulo(capa, ...C, 'ie-pelicula'); capa.insertBefore(aro.g, null); aro(`M${C[0] - C[2]} ${C[1]}a${C[2]} ${C[2]} 0 1 1 ${2 * C[2]} 0a${C[2]} ${C[2]} 0 1 1 ${-2 * C[2]} 0`);
    const ah = linea(capa, 0, Y1 - 118, 0, Y2, 'ie-ahora'), D = PUNTOS.map(([a, b]) => circulo(capa, C[0] + a * C[2], C[1] + b * C[2], 6.4, 'ie-cruce')), nl = rotulo(capa, C[0], 190, '', 'fg-t'), m = medidor(capa, 2, 268, 152);
    for (const [y, h, s] of [[Y1, 126, 'flujo'], [Y2, 170, 'voltaje']]) { linea(capa, GX, y, GX + GW + 14, y, 'fg-eje'); linea(capa, GX, y, GX, y - h, 'fg-eje'); rotulo(capa, GX, y - h - 9, s, s === 'flujo' ? 'fg-t' : ACENTO); }
    const G = [0, 1].map(() => linea(capa, 0, Y1, 0, Y2, 'ie-guia')), base = linea(capa, 0, 0, 0, 0, 'ie-guia'), ramp = traza(capa, null, 'ie-curva'), R = Array.from({ length: 5 }, () => recta(capa, 0, 0, 0, 0, 'ie-capa')), ya = linea(capa, 0, 0, 0, 0, 'ie-guia');
    const cf = cota(capa, { letra: 'fg-t' }), ct = cota(capa, { dy: 25, letra: 'fg-t' }), cn = cota(capa, { letra: ACENTO }), ne = rotulo(capa, GX - 10, 0, letras ? 'ε' : '6 V', ACENTO, izq), una = rotulo(capa, 0, 0, 'una vuelta', 'fg-t ie-t--capa'), P = [circulo(capa, 0, 0, 7, 'ie-cruce ie-cruce--gris'), circulo(capa, 0, 0, 7, 'ie-cruce')];
    return {
      pinta: ({ N, dt, t, q }) => {
        const xa = x(T0), xb = x(T0 + dt), h = K / dt, H = N * h, u = sube(t, dt), v = t > T0 && t < T0 + dt, fl = l0 + dl * u, xt = x(Math.min(t, 1)); m(q);
        D.forEach((d, i) => claro(d, clamp(fl - i, 0, 1))); escribe(nl, `${Math.round(fl)} ${Math.round(fl) === 1 ? 'línea' : 'líneas'}`);
        pon(ramp, { d: camino([GX, yF(0)], [xa, yF(0)], [xb, yF(1)], [GX + GW, yF(1)]) }); G.forEach((g, i) => pon(g, { x1: r1(i ? xb : xa), x2: r1(i ? xb : xa) })); pon(base, { x1: r1(xa), x2: r1(xb + 26), y1: yF(0), y2: yF(0) });
        R.forEach((r, i) => { ver(r, i < N); if (i < N) pon(r, { x: r1(xa), y: r1(Y2 - (i + 1) * h), width: r1(xb - xa), height: r1(h) }); }); pon(ya, { x1: GX, x2: r1(xa), y1: r1(Y2 - H), y2: r1(Y2 - H) }); pon(ne, { y: r1(Y2 - H + 7) });
        cf(xb + 26, yF(1), xb + 26, yF(0), letras ? 'ΔΦ' : '0.03 Wb'); ct(xa, Y1 + 22, xb, Y1 + 22, letras ? 'Δt' : '0.5 s'); cn(xb + 16, Y2 - H, xb + 16, Y2, letras ? `N = ${N}` : '100 vueltas');
        ver(una, letras && h > 19 && xb - xa > (modo === 'cel' ? 140 : 104)); pon(una, { x: r1((xa + xb) / 2), y: r1(Y2 - h / 2 + 6) });
        pon(ah, { x1: r1(xt), x2: r1(xt), y2: r1(v ? Y2 - H : Y2) }); claro(ah, 1 - clamp((t - 1) / .08, 0, 1)); pon(P[0], { cx: r1(xt), cy: r1(yF(u)) }); pon(P[1], { cx: r1(xt), cy: r1(v ? Y2 - H : Y2) }); P.forEach(p => claro(p, 1 - clamp((t - 1) / .08, 0, 1)));
      },
      corre: ({ N, dt, t, q, w }, seg) => { const a = (t + seg / LENTO) % DURA, v = a > T0 && a < T0 + dt; return { t: a, ...sigue({ q, w }, v ? N * K / dt / 165 * .95 : 0, seg) }; },
      asas: letras ? [{ nombre: 'Cuánto tarda el cambio', en: ({ dt }) => [x(T0 + dt), yF(1)], r: 12, zona: { x: -30, y: -34, width: 60, height: 68 }, dicho: ({ dt }) => `${Math.round(dt * 100)} centésimas de segundo`, mueve: (e, a) => ({ dt: Math.round(clamp((a - x(T0)) / S, .3, .7) * 20) / 20 }), pasa: (e, z) => ({ dt: r2(clamp(e.dt + .05 * Math.sign(z), .3, .7)) }) },
        { nombre: 'Las vueltas de la bobina', en: ({ N, dt }) => [x(T0 + dt / 2), Y2 - N * K / dt], r: 12, zona: { x: -46, y: -30, width: 92, height: 60 }, dicho: ({ N }) => `${N} ${N === 1 ? 'vuelta' : 'vueltas'}`, mueve: (e, a, b) => ({ N: Math.round(clamp((Y2 - b) / (K / e.dt), 1, 4)) }), pasa: (e, z) => ({ N: clamp(e.N + Math.sign(z), 1, 4) }) }] : []
    };
  }
});

/* ---------- Más vueltas o menos tiempo ----------
   El mismo rectángulo: 100 vueltas en cinco capas, 0.5 s y 6 V. Con más vueltas se ponen más capas; en menos tiempo, cada una se hace más angosta y
   más alta. Con rayas, el de antes. */
const CA = { W: [250, 236], X: 62, Y: 206, S: 260, V: 7.1, DURA: 8 };
const capas = con({ t: 0, que: 'vueltas' }, { t: 5 }, {
  caja: () => [0, 0, ...CA.W],
  arma: (capa, e0) => {
    const { X, Y, S, V, DURA } = CA, vu = e0.que !== 'tiempo', ti = e0.que !== 'vueltas', G = grupo(capa), va1 = ti ? 1.3 : 0, vn = ti && vu ? 3 : 1.3, fin = vu ? vn + 1.5 : 2.9;
    linea(capa, X, Y, X + 172, Y, 'fg-eje'); linea(capa, X, Y, X, Y - 196, 'fg-eje'); const R = Array.from({ length: vu ? 10 : 5 }, () => recta(G, 0, 0, 0, 0, 'ie-capa')); recta(G, X, Y - 6 * V, .5 * S, 6 * V, 'ie-antes');
    rotulo(capa, X - 8, Y - 6 * V + 7, '6 V', 'fg-t', izq); const s = rotulo(capa, 0, Y + 25, '', 'fg-t'), b = rotulo(capa, X - 8, 0, `${vu && ti ? 24 : 12} V`, ACENTO, izq);
    return {
      pinta: ({ t }) => {
        const o = seVe(t, DURA), k = ti ? va(t, va1, va1 + 1.6) : 0, dt = mezcla(.5, .25, k), h = 6 * V / 5 * .5 / dt, w = dt * S; claro(G, o);
        R.forEach((r, i) => { const z = i < 5 ? 1 : va(t, vn + (i - 5) * .24, vn + (i - 5) * .24 + .5); claro(r, z); pon(r, { x: X, y: r2(Y - (i + 1) * h - 16 * (1 - z)), width: r2(w), height: r2(h) }); });
        escribe(s, k > .5 ? '0.25 s' : '0.5 s'); pon(s, { x: r1(X + w / 2) }); claro(s, o * Math.min(1, Math.abs(k - .5) * 6)); s.classList.toggle('fg-t--acento', k > .5); pon(b, { y: r1(Y - (vu ? 10 : 5) * h + 7) }); claro(b, o * va(t, fin, fin + .4));
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- La ley de Lenz ----------
   Una bobina ligera y cerrada, colgada de dos hilos. La fuerza sale de las cuentas: la corriente va con (dΦ/dx)(v del imán − v de la bobina), y la
   fuerza, con esa corriente por dΦ/dx otra vez. Se empujan cuando el imán llega y se jalan cuando se va: la bobina siempre se mueve hacia donde el
   cambio es menor. */
const LZ = { W: [519, 384], X: 292, Y: 226, A: 52, H: 40, ALTO: 34, X0: 78, X1: 214, C: 210, W2: 6, FR: 1.2 };
const pendienteDe = d => (flujoA(d + .02) - flujoA(d - .02)) / .04;
const lenz = con({ x: LZ.X0, p: LZ.X0, r: 0, v: 0, f: 0, t: 0, d: false, ver: 'todo' }, { x: 170, p: 170, r: 30, f: 190 }, {
  caja: (modo, { ver: v }) => v === 'todo' ? [0, 0, ...LZ.W] : [0, 0, 400, 340],
  arma: (capa, e0) => {
    const { W, X, Y, A, H, ALTO, X0, X1, C, W2, FR } = LZ, b = H / 2, todo = e0.ver === 'todo', an = 384, al = todo ? W[1] : 340, T = todo ? 9.8 : 7, lejos = t => todo ? 1 - tramo(t, .7, 2.5) + tramo(t, 5.3, 7.1) : tramo(t, 1.1, 2.9), T0 = grupo(capa), G = escena(T0, an, 0, al), l = campoDe(G, H); cortinas(G, an, 0, al, 34); sePierde(T0, 0, -1, an, 34, false); sePierde(T0, 0, al - 33, an, 34, true);
    recta(T0, X - 66, ALTO - 12, 132, 12, 'ie-techo', { rx: 3 }); const hilos = [-1, 1].map(() => linea(T0, 0, ALTO, 0, 0, 'ie-hilo')), B = grupo(T0), c = rollo(0, 0, A, { n: 5, paso: 10 }); c.atras(B); const i = iman(T0, H), F = grupo(T0); c.frente(F); const puente = `M${c.izq[0]} ${c.izq[1]}v-13h${c.der[0] - c.izq[0]}v13`; for (const q of [['orilla', 7.4], ['metal', 5.4], ['luz', 1.6]]) traza(F, puente, `ie-cobre ie-cobre--${q[0]}`, { style: `stroke-width:${q[1]}px` });
    const P = [0, 1].map(() => rotulo(T0, 0, 0, '', 'ie-polo')), fb = sobre(T0, 'tz-flecha', 16), fi = sobre(T0, 'tz-flecha', 16), nf = rotulo(T0, 0, 0, '', `${ACENTO} ie-t--ancho`);
    if (todo) { ilustra(T0, 'induccion-lenz', 394, 40, 122); rotulo(T0, 455, 242, 'Heinrich Lenz', 'fg-t'); rotulo(T0, 455, 267, '1834', 'fg-t ie-t--otra'); }
    return {
      pinta: ({ x, r, f, t, d }) => {
        const xr = X + r, L = Y - A - 13 - ALTO, y = Y - (L - Math.sqrt(L * L - r * r)); lleva(B, xr, y); lleva(F, xr, y); hilos.forEach((h, j) => pon(h, { x1: X + (j ? 17 : -17), x2: r1(xr + (j ? 17 : -17)), y2: r1(y - A - 13) })); lleva(i, x, Y); l(x, Y, cruzan((x - xr) / b)); claro(T0, todo || d ? 1 : seVe(t, T, .6));
        const o = clamp((Math.abs(f) - 12) / 30, 0, 1), k = Math.sign(f) * clamp(Math.abs(f) * .34, 0, 70); P.forEach((q, j) => { const norte = (f > 0) === !j; escribe(q, norte ? 'N' : 'S'); q.classList.toggle('es-norte', norte); pon(q, { x: r1(xr + (j ? 52 : -52)), y: r1(y - A + 8) }); claro(q, o); });
        fb(xr, y + A + 22, xr + k, y + A + 22); fi(x + 36, Y + 40, x + 36 - k, Y + 40); fb.ver(o); fi.ver(o); escribe(nf, f > 0 ? 'se empujan' : 'se jalan'); pon(nf, { x: r1(X - 34), y: r1(Y + A + 62) }); claro(nf, o);
      },
      corre: ({ x, p, r, v, f, t, d }, seg) => {
        let n = x, a = t; if (!d) { a = (t + seg) % T; n = mezcla(X1, X0, lejos(a)); if (!todo && a < t) return { x: n, p: n, r: 0, v: 0, f: 0, t: a }; }
        const vm = clamp((n - p) / seg, -420, 420), k = Math.max(1, Math.round(seg * 240)), h = seg / k; let g = 0; for (let j = 0; j < k; j++) { const q = pendienteDe((p + (n - p) * (j + 1) / k - X - r) / b); g = C * q * q * (vm - v); v += (g - W2 * r - FR * v) * h; r += v * h; }
        if (d && n === p && Math.abs(r) < .05 && Math.abs(v) < .05) return null; return { x: n, p: n, r: r2(clamp(r, -80, 80)), v: r2(v), f: r2(f + (g - f) * Math.min(1, seg * 14)), t: a };
      },
      asas: [{ nombre: 'El imán', en: ({ x }) => [x, Y], ...TOMA, zona: { x: -86, y: -34, width: 172, height: 68 }, dicho: ({ f }) => Math.abs(f) < 12 ? 'sin corriente' : f > 0 ? 'se empujan' : 'se jalan', toma: () => ({ d: true }), mueve: (e, x) => ({ x: r1(clamp(x, X0 - 6, X1 + 4)), d: true }), pasa: (e, z) => ({ x: clamp(e.x + 24 * z, X0 - 6, X1 + 4), d: true }) }]
    };
  }
});

/* ---------- El flujo y el voltaje del generador ----------
   El triángulo sigue la recta que toca la curva del flujo: su base es el mismo ratito siempre, y su altura, lo que cambiaría el flujo en él. Esa
   altura, abajo, es el voltaje. Con esta base, un periodo entre 2π, las dos miden exactamente lo mismo. */
const PE = { W: [519, 463], X: 62, L: 372, A: 64, Y: [116, 346], VUELTA: 15 };
const pendiente = con({ g: .55, d: false }, { g: 1.1 }, {
  caja: () => [0, 0, ...PE.W],
  arma: capa => {
    const { X, L, A, Y, VUELTA } = PE, B = L / TAU, px = g => X + g * B, onda = (f, y) => camino(...Array.from({ length: 121 }, (_, i) => [px(i / 120 * TAU), y - A * f(i / 120 * TAU)]));
    const guia = linea(capa, 0, 0, 0, 0, 'ie-guia'); [['flujo', 'fg-t'], ['voltaje', ACENTO]].forEach(([s, c], i) => { linea(capa, X, Y[i], X + L + 74, Y[i], 'fg-eje'); linea(capa, X, Y[i] - A - 12, X, Y[i] + A + 12, 'fg-eje'); rotulo(capa, X + 10, Y[i] - A - 20, s, c, der); });
    traza(capa, onda(Math.cos, Y[0]), 'ie-curva'); traza(capa, onda(Math.sin, Y[1]), 'ie-curva ie-curva--v ie-curva--fina');
    const tan = linea(capa, 0, 0, 0, 0, 'ie-tangente'), t = traza(capa, null, 'ie-triangulo'), pie = linea(capa, 0, 0, 0, 0, 'ie-pierna'), barra = linea(capa, 0, Y[1], 0, 0, 'ie-pierna'), nt = rotulo(capa, 0, 0, 'Δt', 'fg-t ie-t--ancho'), nf = rotulo(capa, 0, 0, 'ΔΦ', `${ACENTO} ie-t--ancho`, der), p = circulo(capa, 0, 0, 8, 'ie-cruce ie-cruce--gris'), q = circulo(capa, 0, 0, 8, 'ie-cruce');
    return {
      pinta: ({ g }) => {
        const x = px(g), y = Y[0] - A * Math.cos(g), s = A * Math.sin(g), v = Y[1] - s, o = clamp((Math.abs(s) - 6) / 10, 0, 1); pon(tan, { x1: r1(x - B * .8), y1: r1(y - s * .8), x2: r1(x + B * 1.35), y2: r1(y + s * 1.35) }); pon(t, { d: `M${r1(x)} ${r1(y)}H${r1(x + B)}V${r1(y + s)}Z` }); pon(pie, { x1: r1(x + B), x2: r1(x + B), y1: r1(y), y2: r1(y + s) }); pon(barra, { x1: r1(x), x2: r1(x), y2: r1(v) });
        pon(guia, { x1: r1(x), x2: r1(x), y1: r1(y), y2: r1(v) }); pon(p, { cx: r1(x), cy: r1(y) }); pon(q, { cx: r1(x), cy: r1(v) }); pon(nt, { x: r1(Math.max(X + 90, x + B / 2)), y: r1(s >= 0 ? y - 10 : y + 26) }); pon(nf, { x: r1(x + B + 10), y: r1(y + s / 2 + 7) }); claro(nf, o); claro(t, o); claro(nt, o);
      },
      corre: ({ g, d }, seg) => d ? null : { g: (g + TAU / VUELTA * seg) % TAU },
      asas: [{ nombre: 'El instante', en: ({ g }) => [px(g), Y[0] - A * Math.cos(g)], r: 13, zona: { x: -34, y: -40, width: 68, height: 80 }, dicho: ({ g }) => `flujo ${num(Math.cos(g), 1)}, voltaje ${num(Math.sin(g), 1)} de su máximo`, toma: () => ({ d: true }), mueve: (e, x) => ({ g: r2(clamp((x - X) / B, 0, TAU)), d: true }), pasa: (e, z) => ({ g: clamp(e.g + z * TAU / 24, 0, TAU), d: true }) }]
    };
  }
});

/* ---------- Un imán débil y uno fuerte ----------
   El débil tiene la tercera parte del campo: la tercera parte de las líneas. Entra seis veces más rápido, así que su flujo cambia al doble de rapidez. */
const DE = { W: [330, 300], X: 236, Y: 226, A: 47, H: 36, X0: 62, K: .26 };
const debil = con({ t: 0, q: 0, w: 0, fuerte: false }, { t: .62, q: .8 }, {
  caja: () => [0, 0, ...DE.W],
  arma: (capa, { fuerte }) => {
    const { W, X, Y, A, H, X0, K } = DE, b = H / 2, cuales = fuerte ? LINEAS.map((_, k) => k) : [1, 4], niveles = cuales.map(k => NIVEL[k]), T = fuerte ? 3.6 : .6, pausa = fuerte ? 1 : .55, dura = 2 * (T + pausa), G = escena(capa, W[0], 0, W[1]), l = campoDe(G, H, 1, cuales), c = rollo(X, Y, A, { n: 5, paso: 9, g: 5 }); cortinas(G, W[0], 0, W[1], 26); sePierde(capa, 0, W[1] - 29, W[0], 30, true); sePierde(capa, 0, -1, W[0], 90, false);
    const m = medidor(capa, 158, 0, 152); traza(capa, `M${r1(c.izq[0])} ${r1(c.izq[1])}V${r1(m.a[1] + 26)}H${r1(m.a[0])}V${r1(m.a[1])}M${r1(c.der[0])} ${r1(c.der[1])}V${r1(m.b[1] + 26)}H${r1(m.b[0])}V${r1(m.b[1])}`, 'ie-cable'); c.atras(capa); const i = iman(capa, H); c.frente(capa); const x = t => mezcla(X0, X, tramo(t, pausa, pausa + T) - tramo(t, 2 * pausa + T, dura));
    return {
      pinta: ({ t, q }) => { const u = x(t); lleva(i, u, Y); l(u, Y, cruzan((u - X) / b, niveles)); m(q); },
      corre: ({ t, q, w }, seg) => { const a = (t + seg) % dura, f = z => flujoA((x(z) - X) / b); return { t: a, ...sigue({ q, w }, a < t ? 0 : K * (fuerte ? 1 : 1 / 3) * (f(a) - f(t)) / seg, seg) }; }
    };
  }
});
// Un imán fuerte, quieto adentro: la aguja en 0. Sólo se mueve si alguien lo mueve.
const QU = { ...BO, X: 258, X0: 72, W: [420, 400] }, quieto = { inicio: { x: QU.X, p: QU.X, q: 0, w: 0 }, caja: () => [0, 0, ...QU.W], arma: armaBobina(QU) };

/* ---------- El transformador ----------
   El núcleo lleva el mismo flujo a las dos bobinas y cada vuelta recibe el mismo voltaje, así que el alto de cada bobina es su voltaje. Con muchas
   vueltas, cada raya es un grupo de ellas. */
const TR = { W: [519, 420], X: 110, Y: 30, C: 300, B: 252, IZQ: [110, 180], DER: [340, 410], T: 8.4 };
const TRES = {
  letras: { np: 12, h: 12.3, vp: 'V_p', vs: 'V_s', carga: 'foco', a: n => `N_p = ${n}`, b: n => `N_s = ${n}` },
  cargador: { np: 24, ns: 1, h: 6.2, vp: '120 V', vs: '5 V', carga: 'celular', a: () => '1,200 vueltas', b: () => '50 vueltas' },
  mil: { np: 20, ns: 1, h: 7.4, vp: '120 V', vs: '6 V', carga: 'foco', a: () => '1,000 vueltas', b: () => '50 vueltas' },
  pila: { np: 12, ns: 12, h: 12.3, carga: 'medidor' },
  lampara: { np: 10, ns: 1, h: 14.8, vp: '120 V', vs: '12 V', carga: 'lampara', a: () => '1,500 vueltas', b: () => 'N_s = ?' }
};
const trafo = con({ ver: 'letras', ns: 6, t: 0, on: false, p: 0, I: 0, q: 0, w: 0, d: false }, { t: 0, on: true, p: 1, I: 1 }, {
  caja: (modo, { ver: v }) => v === 'pila' ? [-4, 0, 560, 420] : v === 'lampara' ? [0, 0, 545, 400] : [0, 0, ...TR.W],
  arma: (capa, e0) => {
    const { X, Y, C, B, IZQ, DER, T } = TR, V = TRES[e0.ver], h = V.h, libre = e0.ver === 'letras', pila = e0.ver === 'pila', y = n => B - n * h, CX = [(IZQ[0] + IZQ[1]) / 2, (DER[0] + DER[1]) / 2];
    // Lo que entra: el contacto de la pared, o una pila con su interruptor.
    const yp = y(V.np) + 2; let palanca = null, carga = null;
    if (pila) { traza(capa, `M${IZQ[0]} ${B - 2}H96V312H86M16 312H5V${r1(yp)}H22M66 ${r1(yp)}H${IZQ[0]}`, 'ie-cable'); ilustra(capa, 'corriente-pila', 14, 296, 76); palanca = grupo(capa, 22, yp); linea(palanca, 0, 0, 46, 0, 'ie-palanca'); for (const x of [22, 66]) circulo(capa, x, yp, 5, 'ie-borne'); }
    else { const w = 60, x0 = 6, y0 = 158, k = w / IL['induccion-contacto'].de[0], [a, b] = ['a', 'b'].map(q => IL['induccion-contacto'][q].map(v => v * k)); ilustra(capa, 'induccion-contacto', x0, y0, w); traza(capa, `M${IZQ[0]} ${r1(yp)}H${r1(x0 + a[0])}V${r1(y0 + a[1])}M${IZQ[0]} ${B - 2}H${r1(x0 + b[0])}V${r1(y0 + b[1])}`, 'ie-cable'); for (const q of [a, b]) circulo(capa, x0 + q[0], y0 + q[1], 4.4, 'ie-borne'); }
    ilustra(capa, 'induccion-nucleo', X, Y, C);
    // El flujo, por el hierro: la misma cuenta en los dos lados.
    const FL = grupo(capa), L = [-11, 0, 11].map(d => { const a = 35 + d, q = 18 - d; return { d: traza(FL, `M${X + a + q} ${Y + a}H${X + C - a - q}a${q} ${q} 0 0 1 ${q} ${q}V${Y + 298 - a - q}a${q} ${q} 0 0 1 ${-q} ${q}H${X + a + q}a${q} ${q} 0 0 1 ${-q} ${-q}V${Y + a + q}a${q} ${q} 0 0 1 ${q} ${-q}Z`, 'ie-flujo'), a }; }), F = L.flatMap(({ a }) => [[X + C / 2, Y + a, 1], [X + C / 2, Y + 298 - a, -1]].map(([x, z, s]) => ({ g: traza(FL, null, 'ie-flujo-punta'), x, z, s })));
    const sale = traza(capa, null, 'ie-cable'), vuelta = (p, [a, b]) => { const c = cobre(p, h - (h > 9 ? 2.4 : 1.5)); return Object.assign(i => { const u = y(i + .5), s = h > 9 ? 4 : 1.6; c(`M${a - 6} ${r2(u - s * .4)}Q${(a + b) / 2} ${r2(u + s)} ${b + 6} ${r2(u - s * .4)}`); }, { g: c.g }); };
    for (let i = 0; i < V.np; i++) vuelta(capa, IZQ)(i); const S = Array.from({ length: V.ns || 12 }, (_, i) => { const v = vuelta(capa, DER); v(i); return v.g; });
    // Lo que sale.
    const D = V.carga, XD = [470, 486]; let yd = 224, luz = null, ag = null, bat = null;
    if (D === 'medidor') { ag = medidor(capa, 448, 112, 104); XD[0] = ag.a[0]; XD[1] = ag.b[0]; yd = ag.a[1]; capa.append(sale); }
    else if (D === 'celular' && IL['induccion-celular']) { const w = 62, x = 450, z = ilustra(capa, 'induccion-celular', x, 84, w), [p0, p1] = ['p0', 'p1'].map(q => z.en(IL['induccion-celular'][q])); yd = 84 + z.h - 2; const bw = 22, bh = 42, bx = (p0[0] + p1[0]) / 2, by = (p0[1] + p1[1]) / 2 - bh / 2; recta(capa, bx - bw / 2, by, bw, bh, 'ie-bateria', { rx: 3 }); recta(capa, bx - 4, by - 5, 8, 4, 'ie-bateria--tapa'); bat = { r: recta(capa, bx - bw / 2 + 3, 0, bw - 6, 0, 'ie-carga'), by, bh }; }
    else if (D === 'lampara' && IL['induccion-lampara-halogeno']) { const z = ilustra(capa, 'induccion-lampara-halogeno', 438, 88, 100), li = IL['induccion-lampara-halogeno'], [fx, fy] = z.en(li.foco), [b0, b1] = [z.en(li.boca0), z.en(li.boca1)], id = unico('ie-haz'), g = crea('linearGradient', { id, x1: 0, x2: 0, y1: 0, y2: 1 }, crea('defs', {}, capa)); for (const [o, a] of [[0, .7], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#ffdf94', 'stop-opacity': a }, g); luz = grupo(capa); traza(luz, `M${r1(b0[0])} ${r1(b0[1])}H${r1(b1[0])}L${r1(b1[0] + 26)} 250H${r1(b0[0] - 26)}Z`, 'ba-nada', { fill: `url(#${id})` }); luzEn(luz, fx, fy, 24, '#fff0b8', .4); capa.insertBefore(luz, z.i); yd = 88 + z.h - 3; rotulo(capa, 478, yd + 62, '4 A', ACENTO); rotulo(capa, (30 + IZQ[0]) / 2, yp - 11, 'I_p = ?', 'fg-t'); }
    else { ilustra(capa, 'corriente-foco', 448, 122, 60); luz = luzEn(capa, 478, 152, 58, '#ffcf70', .45); capa.insertBefore(luz, capa.lastChild); }
    const vp = V.vp && cota(capa, { dx: 11, letra: 'fg-t' }), vs = V.vs && cota(capa, { dx: 11, lado: -1, letra: ACENTO }), na = V.a && rotulo(capa, CX[0], 358, '', 'fg-t'), nb = V.b && rotulo(capa, CX[1], 358, '', ACENTO);
    if (libre) { rotulo(capa, CX[0], 389, 'primario', 'fg-t ie-t--otra'); rotulo(capa, CX[1], 389, 'secundario', 'fg-t ie-t--otra'); }
    if (vp) vp(200, y(V.np), 200, B, V.vp); if (na) escribe(na, V.a(V.np));
    return {
      pinta: ({ ns, t, p, I, q }) => {
        const n = V.ns || ns, f = pila ? I : Math.cos(t / 3 * TAU), o = Math.abs(f); S.forEach((s, i) => ver(s, i < n)); const ys = y(n) + 2;
        pon(sale, { d: `M${DER[1]} ${r1(ys)}H432V${r1(yd + 22)}H${r1(XD[0])}V${r1(yd)}M${DER[1]} ${B - 2}h8V${Math.max(B + 14, yd + 38)}H${r1(XD[1])}V${r1(yd)}` });
        L.forEach(({ d }) => pon(d, { opacity: r2(.12 + .88 * o) })); F.forEach(({ g, x, z, s }) => { const k = 10 * f * s; pon(g, { d: o > .05 ? `M${r1(x + k)} ${z}L${r1(x - k * .7)} ${r1(z - 5.4 * Math.sqrt(o))}V${r1(z + 5.4 * Math.sqrt(o))}Z` : null }); });
        if (vs) vs(320, y(n), 320, B, V.vs); if (nb) escribe(nb, V.b(n)); if (luz) claro(luz, pila ? 0 : .1 + .9 * (n * h / (V.np * h)) ** 1.4 * (e0.ver === 'letras' ? 1 : 0) + (e0.ver === 'letras' ? 0 : .5)); if (ag) ag(q); if (palanca) pon(palanca, { transform: `translate(22 ${r1(yp)}) rotate(${r1(-28 * (1 - p))})` });
        if (bat) { const u = clamp((t % 9) / 7.5, .04, 1), H = (bat.bh - 6) * u; pon(bat.r, { y: r1(bat.by + 3 + (bat.bh - 6) - H), height: r1(H) }); }
      },
      corre: (e, seg) => {
        const t = e.t + seg; if (!pila) return { t: t % 63 }; let on = e.on, a = t; if (!e.d) { a = t % T; on = a > 1.4 && a < 5.2; } const p = clamp(e.p + (on ? seg : -seg) / .16, 0, 1), m = p === 1 ? 1 : 0, I = acerca(m, e.I, seg, 4.2); return { t: a, on, p, I: Math.abs(I - m) < .002 ? m : I, ...sigue(e, (I - e.I) / seg / 4.2 * .95, seg) };
      },
      asas: libre ? [{ nombre: 'Las vueltas del secundario', en: ({ ns }) => [CX[1], y(ns)], r: 12, zona: { x: -46, y: -30, width: 92, height: 60 }, dicho: ({ ns }) => `${ns} vueltas: ${ns < 12 ? 'el voltaje baja' : 'el mismo voltaje'}`, mueve: (e, a, b) => ({ ns: Math.round(clamp((B - b) / h, 2, 12)) }), pasa: (e, z) => ({ ns: clamp(e.ns + Math.sign(z), 2, 12) }) }]
        : pila ? [{ nombre: 'El interruptor', en: () => [44, yp], ...TOMA, zona: { x: -34, y: -36, width: 68, height: 60 }, dicho: ({ on }) => on ? 'conectada' : 'desconectada', toma: e => ({ on: !e.on, d: true }), mueve: () => null, pasa: e => ({ on: !e.on, d: true }) }] : []
    };
  }
});

/* ---------- La potencia ----------
   Cada cuadrito es una parte igual de la potencia: el alto del rectángulo es el voltaje, y el ancho, la corriente. Los que entran son los que salen,
   acomodados de otra manera. */
const POT = {
  letras: { n: 24, cel: 19, a: [12, 2], xa: 78, xb: 250, y: 286, W: [519, 392], ta: ['V_p', 'I_p'], tb: ['V_s', 'I_s'], pie: ['entra', 'sale'] },
  numeros: { n: 12, celdas: [[10, 20], [20, 10]], a: [12, 1], b: 1, xa: 96, xb: 246, y: 300, W: [519, 420], ta: ['120 V', '0.1 A'], tb: ['5 V', '2.4 A'], pie: ['entran 12 W', 'salen 12 W'] },
  diez: { n: 10, cel: 22, a: [1, 10], b: 10, xa: 50, xb: 410, y: 262, W: [519, 380], ta: ['V', 'I'], tb: ['10 × V', 'I ÷ 10'], pie: ['entra', 'sale'] }
};
const REPARTOS = [2, 3, 4, 6, 8, 12];
const potencia = con({ ver: 'letras', t: 0, vs: 3, pv: 3, z: 1 }, { t: 9 }, {
  caja: (modo, { ver: v }) => [0, 0, ...POT[v].W],
  arma: (capa, e0) => {
    const P = POT[e0.ver], { n, xa, xb, y, a, ta, tb, pie } = P, libre = e0.ver === 'letras', [A, Z] = P.celdas || [[P.cel, P.cel], [P.cel, P.cel]], FIN = 3.6, donde = (i, filas, x, [w, h]) => { const c = n / filas; return [x + i % c * w, y - (Math.floor(i / c) + 1) * h, w, h]; };
    const curva = libre ? traza(capa, camino(...Array.from({ length: 41 }, (_, i) => { const v = 1.8 * (13.4 / 1.8) ** (i / 40); return [xb + n / v * Z[0], y - v * Z[1]]; })), 'ie-guia') : null, cuadro = (x, y0, w, h, c) => recta(capa, x + .8, y0 + .8, w - 1.6, h - 1.6, c);
    const cuadros = q => Array.from({ length: n }, (_, i) => cuadro(...donde(i, a[0], xa, A), q)); cuadros('ie-vatio'); const V = cuadros('ie-vatio ie-vatio--sale');
    const med = (k, l) => [cota(capa, { dx: 11, lado: -1, letra: l }), cota(capa, { dy: 27, letra: l })], [av, ai] = med(0, 'fg-t'), [bv, bi] = med(1, ACENTO), wa = n / a[0] * A[0], ha = a[0] * A[1]; av(xa - 14, y - ha, xa - 14, y, ta[0]); ai(xa, y + 13, xa + wa, y + 13, ta[1]);
    rotulo(capa, xa + wa / 2, y + 78, pie[0], 'fg-t ie-t--otra'); const sal = rotulo(capa, 0, y + 78, pie[1], 'fg-t ie-t--otra');
    return {
      pinta: ({ t, vs, pv, z }) => {
        const F = libre ? vs : P.b, G = libre ? pv : F, k = suave(z), wb = mezcla(n / G, n / F, k) * Z[0], hb = mezcla(G, F, k) * Z[1], fin = va(t, FIN - .6, FIN);
        V.forEach((r, i) => { const p = donde(i, a[0], xa, A), q0 = donde(i, G, xb, Z), q1 = donde(i, F, xb, Z), u = va(t, .9 + i * 1.5 / n, 1.9 + i * 1.5 / n), q = q0.map((v, j) => mezcla(v, q1[j], k)), s = p.map((v, j) => mezcla(v, q[j], u)); pon(r, { x: r1(s[0] + .8), y: r1(s[1] + .8 - 46 * Math.sin(PI * u)), width: r1(s[2] - 1.6), height: r1(s[3] - 1.6) }); ver(r, u > .001); });
        bv(xb - 14, y - hb, xb - 14, y, tb[0]); bi(xb, y + 13, xb + wb, y + 13, tb[1]); pon(sal, { x: r1(xb + wb / 2) }); for (const g of [bv.g, bi.g, sal]) claro(g, fin); if (curva) claro(curva, fin);
      },
      corre: ({ t, z }, seg) => t < FIN || z < 1 ? { t: Math.min(FIN, t + seg), z: Math.min(1, z + seg / .55) } : null,
      asas: libre ? [{ nombre: 'El voltaje que sale', en: ({ t, vs }) => t < FIN ? null : [xb + n / vs * Z[0], y - vs * Z[1]], r: 12, zona: { x: -34, y: -34, width: 68, height: 68 }, dicho: ({ vs }) => `${vs} de alto y ${n / vs} de ancho: ${n} cuadritos`, mueve: (e, x, b) => { const q = REPARTOS.map(v => [Math.hypot(xb + n / v * Z[0] - x, y - v * Z[1] - b), v]).sort((m, k) => m[0] - k[0])[0][1]; return q === e.vs ? null : { pv: e.vs, vs: q, z: 0 }; }, pasa: (e, z) => { const q = REPARTOS[clamp(REPARTOS.indexOf(e.vs) + Math.sign(z), 0, 5)]; return q === e.vs ? null : { pv: e.vs, vs: q, z: 0 }; } }] : []
    };
  }
});

/* ---------- Los campos que se crean uno al otro ----------
   El campo de en medio crece y baja; alrededor, el otro da vueltas con la rapidez de ese cambio. Con uno magnético que crece hacia arriba, el eléctrico
   gira, visto desde arriba, como las manecillas; con uno eléctrico que crece, el magnético gira al revés. Cuando no cambia, no hay nada alrededor. */
const CM = { W: [430, 262], X: 306, Y: 222, RX: 92, RY: 23, T: 8 };
const campos = con({ t: 0, de: 'faraday' }, { t: .6 }, {
  caja: () => [0, 0, ...CM.W],
  arma: (capa, { de }) => {
    const { X, Y, RX, RY, T } = CM, far = de === 'faraday', s = far ? 1 : -1, NIV = [Y - 26, Y - 66, Y - 106], c1 = far ? 'ie-b' : 'ie-e', c2 = far ? 'ie-e' : 'ie-b'; ilustra(capa, `induccion-${de}`, 0, 18, 164);
    const atras = grupo(capa), M = [-24, 0, 24].map(x => ({ x, f: flecha(capa, `ie-campo ${c1}`, 15) })), frente = grupo(capa); NIV.forEach(y => { traza(atras, `M${X - RX} ${y}A${RX} ${RY} 0 0 1 ${X + RX} ${y}`, `ie-aro ${c2}`); traza(frente, `M${X - RX} ${y}A${RX} ${RY} 0 0 0 ${X + RX} ${y}`, `ie-aro ${c2}`); });
    const H = NIV.flatMap(y => [0, 1, 2, 3, 4].map(k => ({ y, k, a: traza(atras, null, `ie-punto ${c2}`), b: traza(frente, null, `ie-punto ${c2}`) }))); rotulo(capa, X, 30, far ? 'magnético' : 'eléctrico', far ? 'fg-t ie-t--otra' : ACENTO); const n2 = rotulo(capa, X, 258, far ? 'eléctrico' : 'magnético', far ? ACENTO : 'fg-t ie-t--otra');
    return {
      pinta: ({ t }) => {
        const w = TAU * t / T, r = Math.cos(w), o = clamp(Math.abs(r) * 1.6 - .16, 0, 1), alto = 96 + 66 * Math.sin(w); M.forEach(({ x, f }) => f(X + x, Y, X + x, Y - alto)); claro(atras, o); claro(frente, o); claro(n2, o);
        H.forEach(({ y, k, a, b }) => { const f = TAU * k / 5 + s * (1.5 * Math.sin(w)) + y * .013, g = Math.sign(r) * s, tx = -RX * Math.sin(f) * g, ty = RY * Math.cos(f) * g, l = Math.hypot(tx, ty) || 1, [ux, uy] = [tx / l, ty / l], px = X + RX * Math.cos(f), py = y + RY * Math.sin(f), q = Math.sin(f) > 0 ? b : a, otro = q === a ? b : a, z = 9; pon(otro, { d: null }); pon(q, { d: `M${r1(px + ux * z)} ${r1(py + uy * z)}L${r1(px - ux * z * .7 - uy * 6)} ${r1(py - uy * z * .7 + ux * 6)}L${r1(px - ux * z * .7 + uy * 6)} ${r1(py - uy * z * .7 - ux * 6)}Z` }); });
      },
      corre: vuelve(T)
    };
  }
});

/* ---------- La onda electromagnética ----------
   Del Sol al ojo. El campo eléctrico va de arriba abajo; el magnético, de adelante hacia atrás; los dos crecen y bajan a la vez, y la onda avanza hacia
   donde apunta E × B. */
const ON = { W: [880, 300], Y: 150, A: 78, PASO: 13, V: 58 };
const onda = con({ t: 0 }, { t: 1 }, {
  caja: modo => modo === 'cel' ? [0, 20, 520, 270] : [0, 0, ...ON.W],
  arma: (capa, e0, modo) => {
    const { Y, A, PASO, V } = ON, cel = modo === 'cel', [X0, X1, L] = cel ? [92, 420, 132] : [182, 722, 156], n = Math.round((X1 - X0) / PASO); ilustra(capa, 'luz-sol', cel ? -34 : 0, cel ? 94 : 60, cel ? 116 : 182); linea(capa, X0, Y, X1, Y, 'fg-eje');
    const [Bl, Bp, Bc, El, Ep, Ec] = ['ie-onda ie-b', 'ie-punto ie-b', 'ie-cresta ie-b', 'ie-onda ie-e', 'ie-punto ie-e', 'ie-cresta ie-e'].map(c => traza(capa, null, c)); ilustra(capa, 'luz-espectro-visible', X1 + 4, cel ? 107 : 82, cel ? 96 : 152);
    rotulo(capa, X0 + 4, Y - A - 24, 'campo eléctrico', ACENTO, der); rotulo(capa, X0 + 4, Y + A + 40, 'campo magnético', 'fg-t ie-t--otra', der); const f = flecha(capa, 'tz-flecha', 15); f(X1 - (cel ? 96 : 130), Y - A - 30, X1 - 20, Y - A - 30); if (!cel) rotulo(capa, X1 - 75, Y - A - 42, 'c', ACENTO);
    return {
      pinta: ({ t }) => {
        const e = [], b = [], ec = [], bc = [], ep = [], bp = [], s = x => Math.sin(TAU * (x - X0 - V * t) / L) * clamp((x - X0) / 26, 0, 1) * clamp((X1 - x) / 20, 0, 1), punta = (x, y, X, Y0) => { const l = Math.hypot(X - x, Y0 - y); if (l < 15) return ''; const ux = (X - x) / l, uy = (Y0 - y) / l; return `M${r1(X)} ${r1(Y0)}L${r1(X - ux * 9 - uy * 4)} ${r1(Y0 - uy * 9 + ux * 4)}L${r1(X - ux * 9 + uy * 4)} ${r1(Y0 - uy * 9 - ux * 4)}Z`; };
        for (let i = 0; i <= n; i++) { const x = X0 + i * PASO, v = s(x) * A; if (Math.abs(v) < 2) continue; e.push(`M${x} ${Y}V${r1(Y - v)}`); ep.push(punta(x, Y, x, Y - v)); b.push(`M${x} ${Y}L${r1(x - .52 * v)} ${r1(Y + .4 * v)}`); bp.push(punta(x, Y, x - .52 * v, Y + .4 * v)); }
        for (let x = X0; x <= X1; x += 4) { const v = s(x) * A; ec.push([x, Y - v]); bc.push([x - .52 * v, Y + .4 * v]); } pon(El, { d: e.join('') }); pon(Ep, { d: ep.join('') }); pon(Bl, { d: b.join('') }); pon(Bp, { d: bp.join('') }); pon(Ec, { d: camino(...ec) }); pon(Bc, { d: camino(...bc) });
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % (L / V * 40) })
    };
  }
});

/* ---------- El generador de corriente alterna ----------
   La espira gira entre un norte y un sur. Cada lado largo va a su anillo, y de los anillos sale la corriente al foco. El sentido en cada lado sale de
   v × B y va como sen g, igual que el voltaje: por eso las cargas del cable no avanzan, van y vienen, como −cos g. */
const MA = { W: [519, 388], X: 212, Y: 126, S: 1.36, R: 62, C: 76, XP: 84, AP: 56, HP: 30, ZP: 66, VUELTA: 6.5 };
const ruta = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return Object.assign(s => { let i = 1; while (i < P.length - 1 && L[i] < s) i++; const k = clamp((s - L[i - 1]) / (L[i] - L[i - 1]), 0, 1); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; }, { L: L.at(-1), d: 'M' + P.map(p => p.map(r1).join(' ')).join('L') }); };
const maquina = con({ g: .5, d: false }, { g: 1.25 }, {
  caja: () => [0, 0, ...MA.W],
  arma: capa => {
    const { W, X, Y, S, R, C, XP, AP, HP, ZP, VUELTA } = MA, cam = camara(24, 30, S, X, Y), cara = (P, c) => traza(capa, poli(P.map(p => cam(...p))), c);
    const polo = (x0, x1, c, s) => { cara([[x0, HP, -ZP], [x1, HP, -ZP], [x1, HP, ZP], [x0, HP, ZP]], `ie-${c} ie-${c}--arriba`); cara([[x1, HP, -ZP], [x1, HP, ZP], [x1, -HP, ZP], [x1, -HP, -ZP]], `ie-${c} ie-${c}--lado`); cara([[x0, HP, ZP], [x1, HP, ZP], [x1, -HP, ZP], [x0, -HP, ZP]], `ie-${c}`); const [a, b] = cam((x0 + x1) / 2, 0, ZP); rotulo(capa, a, b + 11, s, 'ie-letra', { style: 'font-size:32px' }); };
    const eje = (z0, z1) => { const [a, b] = cam(0, 0, z0), [c, d] = cam(0, 0, z1); for (const q of ['ie-eje', 'ie-eje ie-eje--luz']) linea(capa, r1(a), r1(b), r1(c), r1(d), q); };
    polo(-XP - AP, -XP, 'norte', 'N'); eje(-C - 30, C); const film = traza(capa, null, 'ie-pelicula'), aro = cobre(capa, 6.4), F = [1, -1].map(() => ({ o: traza(capa, null, 'ie-paso-c ie-paso-c--orilla'), f: traza(capa, null, 'ie-paso-c') })); polo(XP, XP + AP, 'sur', 'S'); eje(C, C + 60);
    const Z = [C + 22, C + 46], an = Z.map(z => { const c = cobre(capa, 5), P = Array.from({ length: 30 }, (_, i) => cam(13 * Math.cos(i / 30 * TAU), 13 * Math.sin(i / 30 * TAU), z)); c(poli(P)); const [a, b] = cam(0, -13, z); recta(capa, r1(a - 6), r1(b + 2), 12, 15, 'ie-escobilla', { rx: 2 }); return [a, b + 17]; });
    const yb = 238, L = [[262, 475], [281, 489]].map(([y, x], i) => ruta([an[i], [an[i][0], y], [x, y], [x, yb]])); for (const l of L) traza(capa, l.d, 'ie-cable'); const E = L.map(l => Array.from({ length: Math.floor((l.L - 8) / 27) }, () => circulo(capa, 0, 0, 4.2, 'ie-cuenta'))), luz = luzEn(capa, 482, 168, 60, '#ffcf70', .45); ilustra(capa, 'corriente-foco', 452, 140, 60);
    // Un segundo de esa corriente en México, con sus 60 ciclos.
    const y0 = 326, xa = 6, xb = 512; traza(capa, camino(...Array.from({ length: 961 }, (_, i) => [xa + (xb - xa) * i / 960, y0 - 17 * Math.sin(i / 16 * TAU)])), 'ie-curva ie-curva--v ie-curva--60'); cota(capa, { dy: 24, letra: 'fg-t' })(xa, y0 + 30, xb, y0 + 30, '1 segundo');
    const u = (() => { const [a, b] = cam(0, 0, 0), [c, d] = cam(0, 0, 1), l = Math.hypot(c - a, d - b); return [(c - a) / l, (d - b) / l]; })();
    return {
      pinta: ({ g }) => {
        const s = Math.sin(g), Q = (k, z) => cam(-k * R * s, k * R * Math.cos(g), z), P = [Q(1, C), Q(1, -C), Q(-1, -C), Q(-1, C)]; pon(film, { d: poli(P) }); aro(poli(P)); claro(luz, s * s);
        F.forEach(({ o, f }, i) => { const k = i ? -1 : 1, [x, y] = Q(k, 0), j = k * s, z = 15 * j, w = 9 * Math.sqrt(Math.abs(j)), d = Math.abs(j) > .08 ? `M${r1(x + u[0] * z)} ${r1(y + u[1] * z)}L${r1(x - u[0] * z * .7 - u[1] * w)} ${r1(y - u[1] * z * .7 + u[0] * w)}L${r1(x - u[0] * z * .7 + u[1] * w)} ${r1(y - u[1] * z * .7 - u[0] * w)}Z` : null; pon(o, { d }); pon(f, { d }); });
        E.forEach((D, i) => D.forEach((c, k) => { const [x, y] = L[i](18 + 27 * k - (i ? -1 : 1) * 11 * Math.cos(g)); pon(c, { cx: r1(x), cy: r1(y) }); }));
      },
      corre: ({ g, d }, seg) => d ? null : { g: (g + TAU / VUELTA * seg) % TAU },
      asas: [{ nombre: 'La espira', en: ({ g }) => cam(-R * Math.sin(g), R * Math.cos(g), C), r: 12, zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ g }) => `corriente ${num(Math.sin(g), 1)} de su máximo`, toma: () => ({ d: true }), mueve: (e, x, y) => { let m = 1e9, v = e.g; for (let i = 0; i < 180; i++) { const g = i / 180 * TAU, [a, b] = cam(-R * Math.sin(g), R * Math.cos(g), C), q = Math.hypot(a - x, b - y) + 12 * Math.abs(Math.sin((g - e.g) / 2)); if (q < m) { m = q; v = g; } } return { g: r2(v), d: true }; }, pasa: (e, z) => ({ g: ((e.g + z * PI / 12) % TAU + TAU) % TAU, d: true }) }]
    };
  }
});

/* ---------- Por qué cuesta mover el imán ----------
   Con el circuito abierto hay voltaje, pero no corriente: ninguna fuerza y el foco apagado. Con el circuito cerrado, la corriente prende el foco y la
   bobina se opone: la fuerza va con la misma corriente. La mano da la energía. */
const CU = { W: [880, 286], X: 548, Y: 184, A: 56, H: 40, X0: 330, X1: 636, T: 13.8, CIERRA: 6.1, ABRE: 12.8 };
const cuesta = con({ t: 0, x: CU.X0, a: CU.X0, on: false, p: 0, i: 0, f: 0, d: false }, { t: 8, x: 540, a: 540, on: true, p: 1, i: .9, f: -.9 }, {
  caja: modo => modo === 'cel' ? [180, 0, 520, 286] : [0, 0, ...CU.W],
  arma: (capa, e0, modo) => {
    const { X, Y, A, H, X0, X1, T, CIERRA, ABRE } = CU, cel = modo === 'cel', XF = cel ? 654 : 790, b = H / 2, c = rollo(X, Y, A, { n: 6, paso: 11 }), k = H * 1.0 / (157 * .5), yi = 46, xi = cel ? 560 : 640, yf = 62, luz = luzEn(capa, XF, yf + 32, 78, '#ffcf70', .45);
    traza(capa, `M${r1(c.izq[0])} ${c.izq[1]}V${yi}H${xi}M${xi + 50} ${yi}H${XF + 48}V${yf + 168}H${XF + 9}V${yf + 128}M${r1(c.der[0])} ${c.der[1]}V96H${XF - (cel ? 50 : 62)}V${yf + 150}H${XF - 9}V${yf + 128}`, 'ie-cable'); const pal = grupo(capa, xi, yi); linea(pal, 0, 0, 52, 0, 'ie-palanca'); for (const x of [xi, xi + 50]) circulo(capa, x, yi, 5.4, 'ie-borne'); ilustra(capa, 'corriente-foco', XF - 38, yf, 76);
    c.atras(capa); const m = IL['induccion-mano-iman'], g = grupo(capa); ilustra(g, 'induccion-mano-iman', -m.norte[0] * k, -m.norte[1] * k, m.de[0] * k); rotulo(g, -.24 * (m.norte[0] - m.sur[0]) * k, H * .29, 'N', 'ie-letra', { style: `font-size:${r1(H * .78)}px` }); c.frente(capa);
    const fu = sobre(capa, 'tz-flecha', 17), nf = rotulo(capa, 0, 0, '', `${ACENTO} ie-t--ancho`), donde = t => mezcla(X0, X1, tramo(t, .5, 2.9) - tramo(t, 3.3, 5.7) + tramo(t, 6.7, 9.2) - tramo(t, 9.7, 12.2)), d = x => (x - 4 * b - X) / b;
    return {
      pinta: ({ x, p, i, f }) => { lleva(g, x, Y); pon(pal, { transform: `translate(${xi} ${yi}) rotate(${r1(-30 * (1 - p))})` }); claro(luz, clamp(Math.abs(i) * 1.15, 0, 1) ** 1.3); const o = clamp((Math.abs(f) - .1) / .18, 0, 1), l = clamp(f, -1, 1) * 86; fu(x - 30, Y + 62, x - 30 + l, Y + 62); fu.ver(o); escribe(nf, f < 0 ? 'la bobina lo empuja' : 'la bobina lo jala'); pon(nf, { x: r1(x - 44), y: Y + 94 }); claro(nf, o); },
      corre: (e, seg) => {
        let { x, on } = e, t = e.t; if (!e.d) { t = (t + seg) % T; x = donde(t); on = t > CIERRA && t < ABRE; } const p = clamp(e.p + (on ? seg : -seg) / .16, 0, 1), v = p === 1 && t >= e.t ? 1.15 * (flujoA(d(x)) - flujoA(d(e.a))) / seg : 0, i = acerca(clamp(v, -1.1, 1.1), e.i, seg, 13), u = acerca(-clamp(v, -1.1, 1.1) * Math.sign(pendienteDe(d(x)) || 1) * Math.min(1, Math.abs(pendienteDe(d(x))) / .16), e.f, seg, 13);
        return e.d && x === e.a && p === e.p && Math.abs(i) < .003 && Math.abs(u) < .003 ? null : { t, x, a: x, on, p, i: r2(i * 100) / 100, f: r2(u * 100) / 100 };
      },
      asas: [{ nombre: 'El imán', en: ({ x }) => [x - 40, Y], ...TOMA, zona: { x: -190, y: -50, width: 236, height: 100 }, dicho: ({ on, f }) => !on ? 'circuito abierto: ninguna fuerza' : Math.abs(f) < .1 ? 'circuito cerrado' : f < 0 ? 'la bobina lo empuja' : 'la bobina lo jala', toma: () => ({ d: true }), mueve: (e, x) => ({ x: r1(clamp(x + 40, X0 - 10, X1 + 10)), d: true }), pasa: (e, z) => ({ x: clamp(e.x + 30 * z, X0 - 10, X1 + 10), d: true }) },
        { nombre: 'El interruptor', en: () => [xi + 25, yi], ...TOMA, zona: { x: -40, y: -40, width: 80, height: 64 }, dicho: ({ on }) => on ? 'cerrado' : 'abierto', toma: e => ({ on: !e.on, d: true }), mueve: () => null, pasa: e => ({ on: !e.on, d: true }) }]
    };
  }
});

/* ---------- El ejemplo del electroimán ----------
   Cada línea lleva 0.0005 Wb por vuelta: con 0.1 T cruza una, y con 0.5 T, cinco. La subida dura 0.2 s; aquí va doce veces más despacio. */
const EL = { W: [880, 236], X: 446, Y: 112, A: 44, T: 6.4 };
const electroiman = con({ t: 0 }, { t: 4.6 }, {
  caja: modo => modo === 'lee' ? [0, 0, ...EL.W] : [96, 0, 440, 430],
  arma: (capa, e0, modo) => {
    const { X, Y, A, T } = EL, alto = modo !== 'lee', c = rollo(X, Y, A, { n: 9, paso: 6, g: 4.4 }), n = rollo(214, Y, 40, { n: 14, paso: 13, g: 7 }), B = t => mezcla(.1, .5, clamp((t - 1) / 2.4, 0, 1)), G = grupo(capa);
    traza(G, `M${r1(n.izq[0])} ${n.izq[1]}V18H96M${r1(n.der[0])} ${n.der[1]}V18H340`, 'ie-cable'); n.atras(G); recta(G, 104, Y - 29, 222, 58, 'ie-hierro', { rx: 4 }); recta(G, 108, Y - 25, 214, 12, 'ie-hierro--luz', { rx: 3 }); n.frente(G);
    c.atras(capa); const fin = alto ? 520 : 560, L = [0, -1, 1, -2, 2].map(k => { const y = Y + k * 11.5, q = k * (alto ? 3.4 : 5), a = traza(capa, `M326 ${r1(y)}C390 ${r1(y)} ${X} ${r1(y + k * 1.4)} ${fin} ${r1(y + q)}`, 'ie-linea es-cruza'), h = traza(capa, `M${fin + 8} ${r1(y + q * 1.08)}l-13 -5.8v11.6Z`, 'ie-punta es-cruza'); return [a, h]; }); c.frente(capa); rotulo(capa, X, Y + A + 32, '200 vueltas', 'fg-t'); rotulo(capa, X, Y + A + 57, '50 cm²', 'fg-t'); rotulo(capa, 214, Y + A + 32, 'electroimán', 'fg-t ie-t--otra');
    const [x0, y0] = alto ? [190, 390] : [664, 172], w = alto ? 260 : 176, py = v => y0 - v * 260, px = t => x0 + t / .3 * w; linea(capa, x0, y0, x0 + w + 8, y0, 'fg-eje'); linea(capa, x0, y0, x0, y0 - 158, 'fg-eje'); rotulo(capa, x0 + 12, y0 - 148, 'campo', 'fg-t', der); traza(capa, camino([x0, py(.1)], [px(.05), py(.1)], [px(.25), py(.5)], [px(.3), py(.5)]), 'ie-curva');
    for (const v of [.1, .5]) { rotulo(capa, x0 - 10, py(v) + 7, `${v} T`, 'fg-t', izq); linea(capa, x0, py(v), px(v > .3 ? .25 : .05), py(v), 'ie-guia'); } cota(capa, { dy: 26, letra: 'fg-t' })(px(.05), y0 + 14, px(.25), y0 + 14, '0.2 s'); for (const t of [.05, .25]) linea(capa, px(t), py(t < .1 ? .1 : .5), px(t), y0, 'ie-guia'); const p = circulo(capa, 0, 0, 7, 'ie-cruce ie-cruce--gris');
    return { pinta: ({ t }) => { const b = B(t), o = seVe(t, T); L.forEach((q, i) => q.forEach(z => claro(z, o * clamp(b * 10 - i, 0, 1)))); pon(p, { cx: r1(px(.05 + (b - .1) / 2)), cy: r1(py(b)) }); claro(p, o); }, corre: vuelve(T) };
  }
});

/* ---------- Las líneas de alto voltaje ----------
   La misma potencia, dos veces: a 20,000 V con la corriente I, y a 400,000 V con la vigésima parte. El calor del cable va con el cuadrado de la
   corriente: es el área de un cuadrado que mide de lado lo que mide la corriente. 20 por 20 son 400 cuadritos contra 1. */
const AT = { W: [452, 262], X: 34, Y: 8, ALTO: 246, Q: 9 };
const alta = con({ t: 0, alto: false }, { t: 1 }, {
  caja: () => [0, 0, ...AT.W],
  arma: (capa, { alto }) => {
    const { X, Y, ALTO, Q } = AT, n = 'induccion-torre-alta-tension', w = ALTO * IL[n].de[0] / IL[n].de[1], G = escena(capa, 214, 0, 262), C = []; cortinas(G, 214, 0, 262, 26); const luz = grupo(G), z = ilustra(G, n, X, Y, w);
    for (const q of ['si', 'mi', 'ii', 'sd', 'md', 'id']) { const [x, y] = z.en(IL[n][q]), s = q[1] === 'i' ? -1 : 1, d = `M${r1(x)} ${r1(y)}Q${r1(x + s * 60)} ${r1(y + 25)} ${r1(x + s * 130)} ${r1(y + 30)}M${r1(x)} ${r1(y)}Q${r1(x - s * 90)} ${r1(y + 30)} ${r1(x - s * 210)} ${r1(y + 34)}`; if (!alto) { traza(luz, d, 'ie-rojo ie-rojo--halo'); traza(luz, d, 'ie-rojo'); } C.push(traza(luz, d, `ie-alambre${alto ? '' : ' es-caliente'}`)); }
    const xq = 236, yq = 214, l = alto ? Q : 20 * Q, H = alto ? [] : [0, 1, 2, 3, 4, 5].map(k => ({ k, x: [14, 52, 96, 150, 184, 122][k], y: [70, 112, 88, 74, 116, 128][k], p: traza(capa, 'M0 0q5 -6 0 -12t0 -12t0 -12', 'ie-vaho') }));
    recta(capa, xq, yq - l, l, l, 'ie-calor'); if (alto) rotulo(capa, xq + l + 12, yq + 1, 'I ÷ 20', 'fg-t', der); else cota(capa, { dx: 11, letra: 'fg-t' })(xq + l + 14, yq - l, xq + l + 14, yq, 'I'); traza(capa, Array.from({ length: alto ? 0 : 19 }, (_, i) => `M${xq + (i + 1) * Q} ${yq - l}V${yq}M${xq} ${yq - (i + 1) * Q}H${xq + l}`).join('') || null, 'ie-calor--reja'); recta(capa, xq, yq - l, l, l, 'ie-calor--orilla'); rotulo(capa, xq + (alto ? 0 : l / 2), yq + 29, alto ? 'calor: 1' : 'calor: 400', ACENTO, alto ? der : {});
    return { pinta: ({ t }) => H.forEach(({ k, x, y, p }) => { const u = (t / 2.6 + k * .37) % 1; lleva(p, x, y - 26 * u); claro(p, .75 * Math.sin(PI * u)); }), corre: alto ? undefined : ({ t }, seg) => ({ t: t + seg }) };
  }
});

/* ---------- La linterna que se agita ----------
   Al inclinarla, el imán resbala por el tubo y cruza la bobina; el foquito prende con qué tan rápido cambia su flujo y se apaga poco a poco, porque la
   linterna guarda un poco de carga. */
const LI = { W: [519, 430], K: .52, X: 236, Y: 206, PASO: 3.3, G: 5200 };
const prende = con({ t: 0, g: 0, u: -1, v: 0, l: 0, d: false }, { u: .02, l: .85, g: -9 }, {
  caja: modo => modo === 'tele' ? [0, 0, ...LI.W] : [0, 66, LI.W[0], 280],
  arma: capa => {
    const { K, X, Y, PASO, G } = LI, n = 'induccion-linterna-agitar', m = IL[n], [W, A] = m.de, R = grupo(capa), luzId = unico('ie-haz'), gr = crea('linearGradient', { id: luzId, x1: 0, x2: 1, y1: 0, y2: 0 }, crea('defs', {}, capa)); for (const [o, a] of [[0, .85], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#ffdf94', 'stop-opacity': a }, gr);
    const cx = (m.t0[0] + m.t1[0]) / 2, cy = m.t0[1], largo = 138, alto = 92, tope = (m.t1[0] - m.t0[0] - largo) / 2 - 2, haz = traza(R, `M${W - 24} ${cy - 88}L${W + 330} ${cy - 210}V${cy + 210}L${W - 24} ${cy + 88}Z`, 'ba-nada', { fill: `url(#${luzId})` }); ilustra(R, n, 0, 0, W);
    const I = grupo(R), [iw, ih] = IL['induccion-iman'].de, q = largo / 2 / alto * ih; trozo(I, 'induccion-iman', [0, 0, q, ih, iw, ih], -largo / 2, -alto / 2, largo / 2, alto); trozo(I, 'induccion-iman', [iw - q, 0, q, ih, iw, ih], 0, -alto / 2, largo / 2, alto); for (const [x, s] of [[-largo / 4, 'S'], [largo / 4, 'N']]) rotulo(I, x, 19, s, 'ie-letra', { style: 'font-size:54px' });
    const [bx, by] = m.b0, bw = m.b1[0] - bx, bh = m.b1[1] - by; trozo(R, n, [bx, by, bw, bh, W, A], bx, by, bw, bh); const led = luzEn(R, m.led[0], m.led[1], 74, '#fff0b8', .4), fl = u => (1 + (u * tope / 88) ** 2) ** -1.5;
    return {
      pinta: ({ g, u, l }) => { pon(R, { transform: `translate(${X} ${Y}) rotate(${r2(g)}) scale(${K}) translate(${r1(-W * .5)} ${r1(-cy)})` }); lleva(I, cx + u * tope, cy); claro(haz, l * .9); claro(led, l); },
      corre: ({ t, g, u, v, l, d }, seg) => {
        let a = t, h = g; if (!d) { a = t + seg; const w = a % (4 * PASO + 2.6), k = Math.floor(w / PASO); h = acerca(a < .5 || k > 3 ? 0 : 19 * (k % 2 ? -1 : 1), g, seg, 4.2); }
        let x = u * tope, y = v, e = 0; for (let i = 0; i < 6; i++) { const s = seg / 6, ac = G * Math.sin(h / GR), roce = Math.abs(ac) < 260 && Math.abs(y) < 8; y = roce ? 0 : y + (ac - Math.sign(y) * 240) * s; const x0 = x; x += y * s; if (Math.abs(x) > tope) { x = Math.sign(x) * tope; y = Math.abs(y) > 90 ? -.3 * y : 0; } e += Math.abs(fl(x / tope) - fl(x0 / tope)); }
        const b = clamp(e / seg * .34, 0, 1), n = b > l ? acerca(b, l, seg, 22) : l * Math.exp(-seg * .75); if (d && !y && Math.abs(x / tope - u) < 1e-5 && n < .004) return null; return { t: a, g: r2(h * 10) / 10, u: Math.round(x / tope * 1e4) / 1e4, v: r1(y), l: Math.round(n * 1e3) / 1e3 };
      },
      asas: [{ nombre: 'La linterna', en: ({ g }) => [X + 178 * Math.cos(g / GR), Y + 178 * Math.sin(g / GR)], ...TOMA, zona: { x: -60, y: -60, width: 130, height: 120 }, dicho: ({ l }) => l > .15 ? 'prendida' : 'apagada', toma: () => ({ d: true }), mueve: (e, x, y) => ({ g: r1(clamp(Math.atan2(y - Y, x - X) * GR, -28, 28)), d: true }), pasa: (e, z) => ({ g: clamp(e.g - 8 * z, -28, 28), d: true }) }]
    };
  }
});

/* ---------- El coche que frena con su motor ----------
   La camioneta blanca de coche.js, abierta para ver su batería y su motor. Al acelerar, la batería mueve el motor; al frenar, las ruedas mueven al motor, que se vuelve generador y la recarga. No regresa todo: de cada 100
   partes que gastó, unas 65. */
const CO = { W: [880, 300], K: .475, X: 230, PISO: 254, T: 12.6, V: 250, DT: 3.4 };
const marcha = t => { const { V, DT } = CO, a = clamp(t - 1, 0, DT), b = clamp(t - 1 - DT, 0, 1.6), c = clamp(t - 2.6 - DT, 0, DT); return { x: V * (a * a / 2 / DT + b + c - c * c / 2 / DT), v: V * (a / DT - c / DT), carga: .82 - .3 * (a / DT) ** 2 + .3 * .65 * (1 - (1 - c / DT) ** 2), modo: a > 0 && a < DT ? 1 : c > 0 && c < DT ? -1 : 0 }; };
const coche = con({ t: 0 }, { t: 7.4 }, {
  caja: modo => modo === 'cel' ? [206, 14, 470, 282] : [0, 0, ...CO.W],
  arma: capa => {
    const { W, K, X, PISO, T } = CO, n = 'induccion-crv', m = IL[n], w = m.de[0] * K, r = m.r * K * 1.01, y0 = PISO - r - m.atras[1] * K, G = escena(capa, W[0], 0, PISO + 14), P = [0, 1, 2].map(() => { const g = grupo(G), h = 214, [a, b] = IL['induccion-transformador-poste'].de; ilustra(g, 'induccion-transformador-poste', -h * a / b / 2, PISO - h, h * a / b); return g; });
    const D = Array.from({ length: 14 }, () => linea(G, 0, PISO + 9, 40, PISO + 9, 'ie-raya')); cortinas(G, W[0], 0, PISO + 14, 60); linea(capa, 0, PISO, W[0], PISO, 'fg-eje');
    const z = ilustra(capa, n, X, y0, w), R = [m.atras, m.adelante].map(([a, b]) => { const g = grupo(capa); ilustra(g, 'induccion-crv-rueda', -r, -r, 2 * r, 2 * r); return { g, x: X + a * K, y: y0 + b * K }; });
    const [bx, by] = z.en(m.b0), [bX, bY] = z.en(m.b1), ba = recta(capa, bx, by, 0, bY - by, 'ie-carga'), foco = luzEn(capa, ...z.en(m.trasero), 26, '#ff4a2e', .4), [mx, my] = z.en(m.motor), giro = grupo(capa); for (let k = 0; k < 3; k++) linea(giro, 0, 0, r1(m.rm * K * .8 * Math.cos(k * TAU / 3)), r1(m.rm * K * .8 * Math.sin(k * TAU / 3)), 'ie-aspa');
    const f = sobre(capa, 'tz-flecha', 17), xa = bx + 40, xb = mx - 16, yf = by - 20, nm = rotulo(capa, mx + 14, PISO + 36, '', ACENTO); rotulo(capa, (bx + bX) / 2 - 16, PISO + 36, 'batería', 'fg-t');
    return {
      pinta: ({ t }) => {
        const { x, carga, modo } = marcha(t), o = seVe(t, T, .6); claro(capa, o); R.forEach(q => lleva(q.g, q.x, q.y, x / r * GR % 360)); lleva(giro, mx, my, x / r * GR * 2.4 % 360); pon(ba, { width: r1((bX - bx) * carga) }); P.forEach((g, k) => lleva(g, ((k * 420 + 130 - x) % 1260 + 1260) % 1260 - 120, 0)); D.forEach((l, k) => { const u = ((k * 72 - x) % 1008 + 1008) % 1008 - 60; pon(l, { x1: r1(u), x2: r1(u + 40) }); });
        if (modo > 0) f(xa, yf, xb, yf); else f(xb, yf, xa, yf); f.ver(modo ? 1 : 0); escribe(nm, modo < 0 ? 'generador' : 'motor'); claro(nm, modo ? 1 : .35); claro(foco, modo < 0 ? 1 : 0);
      },
      corre: vuelve(T)
    };
  }
});

/* ---------- De la presa al foco ----------
   El agua baja por el tubo y mueve la turbina; la turbina, al rotor del generador, que se ve por las ranuras. Un transformador sube el voltaje para el
   viaje y otro, en el poste, lo baja. Si la compuerta se cierra, se acaba todo lo demás. */
const PR = { W: [880, 286], K: .36, Y: 44, PISO: 286 };
const TUBO = 'M224.2 252H271.2V264.6H362.8Q371 265 378 271L655.1 506.9Q664 516 672 517.8H703.3L727 530V566L703.3 564.2H658Q650 563 643 556.9L368.8 317.1Q360 308.5 350.8 308H271.2V318.9H224.2Z';
const RANURAS = [[696, 6], [706, 5], [714, 6], [725, 6], [736, 7], [755, 8.5], [770, 8.5], [784, 9], [798, 8.5], [812.5, 8], [832, 8], [845, 6.5], [855.5, 5], [864, 5], [872, 4], [878, 2.5]];
const presa = con({ c: 0, d: false, t: 0, s0: 0, s1: 0, v: 0, g: 0 }, { c: 1, s1: 1, v: 1, t: 9, g: 1 }, {
  caja: modo => modo === 'cel' ? [0, 36, 446, 596] : [0, 36, ...PR.W],
  arma: (capa, e0, modo) => {
    const { K, Y, PISO } = PR, cel = modo === 'cel', D = grupo(capa, 0, Y); ilustra(D, 'induccion-hidroelectrica', 0, 0, IL['induccion-hidroelectrica'].de[0] * K); const q = grupo(D); pon(q, { transform: `scale(${K})` });
    const recorta = d => { const id = unico('ie-cor'); traza(crea('clipPath', { id }, crea('defs', {}, q)), d, null); const g = grupo(q); pon(g, { 'clip-path': `url(#${id})` }); return g; };
    const tubo = recorta(TUBO), via = 'M212 286H362L649 531.6Q668 541 694 541H735', A = traza(tubo, via, 'ie-agua', { pathLength: 1 }), F = traza(q, 'M236 286H362L649 531.6Q668 541 694 541H718', 'ie-agua--corre'); traza(q, 'M868 541H984V570H868ZM732 590.5Q790 601 849 590.5V614.5H732Z', 'ie-agua--quieta'); for (const y of [541, 570]) for (const [a, b] of [[868, 880], [964, 984]]) linea(q, a, y, b, y, 'ie-corte'); const S = traza(q, 'M886 556H1204', 'ie-agua--corre');
    traza(q, 'M728 533.5H853L846 550L855 566.5H726L735 550Z', 'ie-hueco'); const aspas = Array.from({ length: 9 }, () => traza(q, null, 'ie-alabe')), rotor = recorta(RANURAS.map(([x, w]) => `M${x} 341h${w}v31h${-w}Z`).join('')), polos = Array.from({ length: 8 }, () => linea(rotor, 0, 340, 0, 373, 'ie-rotor')), eje = [0, 1, 2].map(() => linea(q, 0, 403, 0, 479, 'ie-marca')), vara = linea(q, 219.5, 92, 219.5, 252, 'ie-vara'), comp = recta(q, 212, 252, 15, 68, 'ie-compuerta', { rx: 2 });
    const alabe = a => { const P = [533.5, 541, 550, 559, 566.5].map((y, i) => { const u = (y - 550) / 16.5, R = 55 + 8 * u * u, s = a - .34 * u; return [[790.5 + R * Math.sin(s), y], [790.5 + R * Math.sin(Math.min(s + .46, PI / 2)), y], Math.cos(s + .2)]; }); return poli([...P.map(p => p[0]), ...P.map(p => p[1]).reverse()]); };
    const dx = cel ? -436 : 0, dy = cel ? 312 : 0, V = grupo(capa, dx, dy), en = (n, x0, y0, alto) => { const [a, b] = IL[n].de; return ilustra(V, n, x0, y0, alto * a / b); }, tr = IL['induccion-transformador-planta'], it = IL['induccion-torre-alta-tension'], ip = IL['induccion-transformador-poste'], kp = .2, yp = 168;
    linea(V, 438, PISO, 874, PISO, 'fg-eje'); const T = en('induccion-transformador-planta', 442, PISO - 70, 70), to = en('induccion-torre-alta-tension', 578, 40, 246), P = ([x, y]) => [733 + x * kp, yp + y * kp], ca = en('ondas-casa', 794, PISO - 62, 62); trozo(V, 'induccion-transformador-poste', [0, 0, ip.de[0], (PISO - yp) / kp, ...ip.de], 733, yp, ip.de[0] * kp, PISO - yp); const Z = grupo(V);
    const cab = ([a, b], [c, d], s) => `M${r1(a)} ${r1(b)}Q${r1((a + c) / 2)} ${r1((b + d) / 2 + 2 * s)} ${r1(c)} ${r1(d)}`, wy = [322, 350, 378].map(y => Y + y * K), L = []; const alambre = (g, d) => { traza(g, d, 'ie-alambre'); L.push(traza(g, d, 'ie-vivo')); };
    wy.forEach((y, i) => { const a = T.en(tr['a' + (3 - i)]); alambre(capa, `M${r1(881 * K)} ${r1(y)}H${r1(960 * K)}` + (cel ? 'H446' : '')); if (cel) alambre(Z, cab([436, 206 + i * 7], a, 4)); else alambre(Z, cab([960 * K, y], a, 5)); circulo(capa, 960 * K, y, 2.6, 'ie-boquilla'); });
    for (const [b, i, d, p] of [['b1', 'si', 'sd', 'p3'], ['b2', 'mi', 'md', 'p2'], ['b3', 'ii', 'id', 'p1']]) { alambre(Z, cab(T.en(tr[b]), to.en(it[i]), 1)); alambre(Z, cab(to.en(it[d]), P(ip[p]), p === 'p3' ? 1 : 2)); }
    alambre(Z, cab(P(ip.p2), P(ip.b1), 0)); alambre(Z, cab(P(ip.p3), P(ip.b2), 0)); alambre(Z, cab(P(ip.s2), ca.en([14, 44]), 5));
    const [v0, v1] = [ca.en([219, 78]), ca.en([368, 196])], noche = recta(V, v0[0], v0[1], v1[0] - v0[0], v1[1] - v0[1], 'ie-noche'), luz = luzEn(V, (v0[0] + v1[0]) / 2, (v0[1] + v1[1]) / 2, 34, '#ffd27a', .3);
    rotulo(capa, 789 * K, 112, 'generador', 'fg-t'); rotulo(capa, 789 * K, PISO + 28, 'turbina', 'fg-t'); rotulo(V, cel ? 511 : 494, PISO + 28, 'sube el voltaje', 'fg-t'); rotulo(V, 760, PISO + 28, 'baja el voltaje', 'fg-t');
    return {
      pinta: ({ c, s0, s1, v, g, t }) => {
        pon(comp, { y: r1(252 - 58 * c) }); pon(vara, { y1: r1(92 - 58 * c), y2: r1(253 - 58 * c) }); pon(A, { 'stroke-dasharray': `${Math.round((s1 - s0) * 1e4) / 1e4} 2`, 'stroke-dashoffset': Math.round(-s0 * 1e4) / 1e4 }); ver(A, s1 - s0 > .004); claro(F, s0 < .01 && s1 > .99 ? 1 : 0); pon(F, { 'stroke-dashoffset': r1(-t * 130 % 400) }); claro(S, v * .9); pon(S, { 'stroke-dashoffset': r1(-t * 90 % 400) });
        const gira = (E, n, xc, R, w) => E.forEach((l, k) => { const a = k / n * TAU + g, h = Math.cos(a), x = r1(xc + R * Math.sin(a)); ver(l, h > .06); if (h > .06) { pon(l, { x1: x, x2: x }); l.style.strokeWidth = r1(w * h) + 'px'; } }); gira(polos, 8, 788.5, 92, 24); gira(eje, 3, 789, 11, 3);
        aspas.forEach((l, k) => { const a = ((k / 9 * TAU + g) % TAU + TAU + PI) % TAU - PI, si = a > -1.75 && a < 1.45; ver(l, si); if (si) { pon(l, { d: alabe(a) }); claro(l, .45 + .55 * Math.max(0, Math.cos(a + .2))); } }); L.forEach(b => claro(b, v)); claro(luz, v * .55); claro(noche, .74 * (1 - v));
      },
      corre: (e, seg) => {
        const t = e.t + seg, abre = !e.d && t > 1, c = abre ? clamp(e.c + seg / 1.1, 0, 1) : e.c; let { s0, s1 } = e; if (c > .3) { if (s0 > 0) { s0 = 0; s1 = 0; } s1 = Math.min(1, s1 + seg / 1.3); } else if (s1 > 0) { s0 = Math.min(1, s0 + seg / 1.2); if (s0 >= 1) s0 = s1 = 0; }
        const meta = s1 > .98 && s0 < .3 ? clamp(c * 1.3, 0, 1) : 0, v = Math.abs(meta - e.v) < .004 ? meta : acerca(meta, e.v, seg, 1.7); return { t: Math.round(t * 1e3) / 1e3, c, s0, s1, v, g: (e.g + v * seg * 3.4) % TAU };
      },
      asas: [{ nombre: 'La compuerta', en: ({ c }) => [219.5 * K, Y + (92 - 58 * c) * K], r: 10, zona: { x: -34, y: -26, width: 60, height: 110 }, dicho: ({ c }) => c > .3 ? 'abierta' : 'cerrada', toma: () => ({ d: true }), mueve: (e, x, y) => ({ c: r2(clamp((92 - (y - Y) / K) / 58, 0, 1)), d: true }), pasa: (e, s) => ({ c: clamp(e.c + s * .25, 0, 1), d: true }) }]
    };
  }
});

const PIEZAS = { bobina, gira, flujo, inclina, cambia, parada, metro, faraday, capas, lenz, pendiente, debil, quieto, trafo, potencia, campos, onda, maquina, cuesta, electroiman, alta, prende, coche, presa };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P.final) p.va(P.final); }));
