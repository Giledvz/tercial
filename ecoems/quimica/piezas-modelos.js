/* piezas-modelos.js — los dibujos de «Modelos atómicos» (Química, tema 2). El motor es assets/js/piezas.js.

   Una sola idea manda: la prueba corrige al modelo. A la izquierda va el átomo como se imaginaba, siempre del mismo tamaño, y
   la palabra que lo resume; a la derecha, lo que se vio. Cuando la prueba aparece, la palabra se tacha. El terracota es la
   carga positiva y los electrones son de tinta, como en escenas-atomo.js. Nada va a ojo:
     democrito,  de qué está hecho todo: de átomos, o de cuatro cosas que hoy tienen otro nombre;
     elementos
     rayo        entre las placas, una parábola; después, su tangente. Lo que ya pasó las placas sigue derecho, como un chorro;
     oro         cada camino se calcula paso a paso: una carga repartida en una esfera de radio a, dentro de un átomo neutro,
                 que es la cuenta que hizo Rutherford en 1911. El cuadro tiene 200 × 100 puntos: con la lámina de oro
                 rebotó cerca de 1 de cada 20,000 (Rutherford, 1911; el «1 de cada 8,000» de 1909 fue con platino grueso);
     colores     el electrón que cae: r³ baja parejo con el tiempo y su luz lleva la frecuencia de su vuelta, λ ∝ r^(3/2).
                 Las líneas de cada gas van en su longitud de onda medida;
     anillos     los radios de los anillos del oro, √3, √4, √8, √11…; cada electrón cae al azar, con esas probabilidades;
     repaso      los cinco retratos y sus modelos. */
import { arranca, camino, clamp, crea, piezas, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, grupo, linea, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';

const TAU = 2 * Math.PI, R = 96, CY = 172, YP = 312;   // R: el átomo de la izquierda mide lo mismo en todas las pantallas; YP: el renglón de las palabras
const entre = (t, a, b) => clamp((t - a) / (b - a), 0, 1), blando = u => u * u * (3 - 2 * u), va = (t, a, b) => blando(entre(t, a, b));
const claro = (n, o) => { ver(n, o > .004); pon(n, { opacity: o >= .996 ? null : r2(o) }); };
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
// Cada dibujo empieza desde el principio. Quieto (sin movimiento, impreso o en una copia fija), es el final.
const con = (principio, final, P) => ({ ...P, final, inicio: o => ({ ...principio, ...(o.fijo || sinMovimiento.matches ? final : {}) }) });
let van = 0;
const unico = s => `mo-${s}-${++van}`;
function azar(semilla) {   // siempre los mismos números, para que el dibujo salga igual cada vez
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const imagen = (p, href, x, y, width, height) => crea('image', { href, x: r2(x), y: r2(y), width: r2(width), height: r2(height), preserveAspectRatio: 'none' }, p);
const cruz = (x, y, l) => `M${r1(x - l)} ${r1(y)}h${r1(2 * l)}M${r1(x)} ${r1(y - l)}v${r1(2 * l)}`;
const izq = { 'text-anchor': 'start' };

// El color de una longitud de onda, como en La luz: las curvas CIE 1931, con el ajuste de Wyman, Sloan y Shirley (2013).
const lomo = (v, m, a, b) => Math.exp(-.5 * ((v - m) * (v < m ? a : b)) ** 2);
function tono(nm) {
  const l = clamp(nm, 412, 670);
  const X = 1.056 * lomo(l, 599.8, .0264, .0323) + .362 * lomo(l, 442, .0624, .0374) - .065 * lomo(l, 501.1, .049, .0382), Y = .821 * lomo(l, 568.8, .0213, .0247) + .286 * lomo(l, 530.9, .0613, .0322), Z = 1.217 * lomo(l, 437, .0845, .0278) + .681 * lomo(l, 459, .0385, .0725);
  const c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(v => Math.max(0, v)), hi = Math.max(...c);
  return `rgb(${c.map(v => { const u = v / hi; return Math.round(222 * (u <= .0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - .055)); }).join(',')})`;
}
// Las dos rectas que unen por fuera a dos círculos, [x, y, r]: el cono de una lente.
function tangentes([ax, ay, ar], [bx, by, br]) {
  const d = Math.hypot(bx - ax, by - ay); if (d <= Math.abs(ar - br) + 1) return 'M0 0';
  const f = Math.atan2(by - ay, bx - ax), q = Math.acos((ar - br) / d);
  return [-q, q].map(s => { const c = Math.cos(f + s), n = Math.sin(f + s); return `M${r1(ax + ar * c)} ${r1(ay + ar * n)}L${r1(bx + br * c)} ${r1(by + br * n)}`; }).join('');
}

/* ---------- Los dos lados: el modelo y la prueba ---------- */
// En la tele y al leer van lado a lado; en el celular, uno debajo del otro.
const CAJA = { tele: [0, 0, 880, 326], lee: [0, 0, 880, 326], cel: [0, 0, 560, 700] };
function lados(capa, modo, wi, wd, baja = 370) {
  const cel = modo === 'cel', i = cel ? [(560 - wi) / 2, 0] : [0, 0], d = cel ? [(560 - wd) / 2, baja] : [880 - wd, 0];
  return { i, d, I: grupo(capa, ...i), D: grupo(capa, ...d) };
}
const titulo = (p, x, s) => rotulo(p, x, 20, s, 'mo-titulo');
// La palabra que resume al modelo. La prueba la tacha con un solo trazo.
function palabra(p, x, y, s) {
  const g = grupo(p, x, y), t = rotulo(g, 0, 0, s, 'mo-palabra'), l = traza(g, 'M0 0', 'mo-tacha', { pathLength: 1 });
  let w = 0;
  return k => {
    ver(l, k > .004);
    if (k > .004) {
      const a = t.getComputedTextLength(), h = a / 2 + 10;
      if (a && a !== w) { w = a; pon(l, { d: `M${r1(-h)} -4C${r1(-h * .4)} -13 ${r1(h * .35)} -4 ${r1(h)} -12` }); }
      pon(l, { 'stroke-dasharray': `${r2(k)} 2` });
    }
    t.classList.toggle('es-tachada', k > .5);
  };
}

/* ---------- Las partes del átomo ---------- */
function electron(p, r = 9) {
  const g = crea('g', {}, p); circulo(g, 0, 0, r, 'mo-e');
  if (r >= 5) traza(g, `M${r1(-r * .48)} 0h${r1(r * .96)}`, 'mo-e__menos', { 'stroke-width': r1(r * .28) });
  return g;
}
function nucleo(p, r) { circulo(p, 0, 0, r, 'mo-carga'); traza(p, cruz(0, 0, r * .52), 'mo-carga__mas', { 'stroke-width': r1(r * .3) }); }
function macizo(p, r) {
  const id = unico('maciza'), g = crea('radialGradient', { id, cx: .36, cy: .3, r: .8 }, p);
  crea('stop', { offset: 0, class: 'mo-maciza--claro' }, g); crea('stop', { offset: 1, class: 'mo-maciza--oscuro' }, g);
  circulo(p, 0, 0, r, 'mo-maciza', { fill: `url(#${id})` });
}
// Dónde van las cargas del panqué: nueve positivas y nueve electrones, repartidos parejo (el ángulo de oro), en radios.
const SITIOS = Array.from({ length: 18 }, (_, k) => { const q = .2 * Math.sqrt(k + .6), a = k * 2.39996 + .4; return [Math.cos(a) * q, Math.sin(a) * q]; });

/* ---------- En Grecia: dos respuestas a la misma pregunta ---------- */
const LENTE = { x: 332, y: 118, r: 97, de: [192, 146], chico: 9 };
const democrito = con({ t: 0 }, { t: 3 }, {
  caja: () => [0, 0, 442, 246],
  arma(capa) {
    imagen(capa, './img/lab-piedra.webp', 8, 30, 292, 205.6);
    const L = LENTE, id = unico('lente'), g = crea('g', {}, capa), cono = traza(g, 'M0 0', 'mo-cono'), bola = crea('g', {}, g);
    circulo(crea('clipPath', { id }, bola), 0, 0, L.r); circulo(bola, 0, 0, L.r, 'mo-lente__fondo');
    const dentro = crea('g', { transform: 'scale(1.1)' }, crea('g', { 'clip-path': `url(#${id})` }, bola));
    // Átomos de distinto tamaño, apretados: así los imaginó Demócrito.
    for (const [x, y, d] of [[-52, -50, 56], [2, -58, 50], [52, -44, 54], [-80, -4, 48], [-29, -8, 52], [24, -10, 54], [75, 4, 48], [-55, 40, 52], [-3, 40, 50], [47, 44, 54], [-26, 84, 48], [24, 88, 50], [-82, 78, 40], [84, 72, 40], [-92, -44, 34], [94, -46, 36]]) imagen(dentro, './img/lab-piedra-atomo.webp', x - d / 2, y - d / 2, d, d);
    circulo(bola, 0, 0, L.r, 'mo-lente'); circulo(g, ...L.de, L.chico, 'mo-lente mo-lente--chica');
    return {
      pinta({ t }) {   // la lente crece desde el punto que amplía
        const k = va(t, .7, 2.1), r = mezcla(L.chico, L.r, k), x = mezcla(L.de[0], L.x, k), y = mezcla(L.de[1], L.y, k);
        claro(g, entre(t, .4, .7)); pon(bola, { transform: `translate(${r2(x)} ${r2(y)}) scale(${r2(r / L.r)})` }); pon(cono, { d: tangentes([x, y, r], [...L.de, L.chico]) });
      },
      corre: ({ t }, seg) => t < 3 ? { t: t + seg } : null
    };
  }
});
// La imagen, su nombre y lo que es hoy. Miden parejo y se apoyan en el mismo renglón.
const CUATRO = [['agua', 'compuesto', 420, 309], ['tierra', 'mezcla', 400, 344], ['aire', 'mezcla', 400, 393], ['fuego', 'combustión', 330, 423]];
const elementos = con({ t: 0 }, { t: 9 }, {
  caja: () => [0, 0, 442, 246],
  arma(capa) {
    const hoy = CUATRO.map(([n, que, W, H], i) => {
      const g = grupo(capa, (i % 2) * 230, Math.floor(i / 2) * 126), k = Math.min(98 / W, 104 / H);
      imagen(g, `./img/modelos-${n}.webp`, 49 - W * k / 2, 116 - H * k, W * k, H * k); rotulo(g, 104, 64, n, 'mo-nombre', izq); return rotulo(g, 104, 92, que, 'mo-hoy', izq);
    });
    return { pinta: ({ t }) => hoy.forEach((h, i) => claro(h, va(t, 2.6 + i * .7, 3.3 + i * .7))), corre: ({ t }, seg) => t < 6 ? { t: t + seg } : null };
  }
});

/* ---------- 1897 · El rayo que se va a la placa positiva ---------- */
// La imagen mide 1,384 × 569; su eje está en 287; el cátodo, en 174; las placas, de 530 a 861; la pantalla, en 1,297.
const RA = { K: 556 / 1384, X: 2, Y: 174, V: 150, P: .4, T0: 1.1, D: 11 };
const tx = u => RA.X + u * RA.K, ty = v => RA.Y + (v - 287) * RA.K;
const XC = tx(174), XA = tx(530), XB = tx(861), XS = tx(1297), XM = (XA + XB) / 2;
const sube = x => x <= XA ? 0 : x <= XB ? RA.D * ((x - XA) / (XB - XA)) ** 2 : RA.D + 2 * RA.D / (XB - XA) * (x - XB);
// Qué tan cargadas están las placas en el instante t: −1 a 1. h: [cuándo, desde qué valor, hasta cuál].
function carga(h, t) { let v = 0; for (const [t0, de, a] of h) if (t >= t0) v = mezcla(de, a, va(t, t0, t0 + .9)); return v; }
// Tocar una placa la vuelve positiva; volver a tocarla, o tocar la otra, las cambia. lado: 1, la de arriba; −1, la de abajo.
const voltea = (e, lado) => { const v = carga(e.h, e.t), ya = [...e.h].reverse().find(q => q[0] <= e.t); return { h: [[-9, 0, 0], [e.t, v, ya && ya[2] ? -ya[2] : lado]] }; };
const rayo = con({ t: 0, h: [[6.4, 0, 1], [11.4, 1, -1], [16.2, -1, 1]] }, { t: 30, h: [[0, 0, 1]] }, {
  caja: modo => modo === 'cel' ? [0, 0, 560, 580] : CAJA[modo],
  arma(capa, e0, modo) {
    // En el celular, el átomo va arriba del metal y sus palabras a un lado: así el cono no pasa sobre ellas.
    const cel = modo === 'cel', [AX, AY, TX, TY, PY] = cel ? [112, 116, 372, 104, 152] : [130, CY, 130, 20, YP];
    // Los electrones salen de atrás de la esfera y se pierden antes del vidrio: es el átomo visto de cerca, no algo que entre al tubo.
    const cono = traza(capa, 'M0 0', 'mo-cono'), salen = Array.from({ length: 5 }, () => electron(capa, 10)), VIDRIO = cel ? 252 : 184, { d, I, D } = lados(capa, modo, cel ? 560 : 260, 560, 250), S = [AX, AY], C = [d[0] + XC - 4, d[1] + RA.Y], largo = Math.hypot(C[0] - S[0], C[1] - S[1]), TC = largo / RA.V;
    rotulo(I, TX, TY, 'El átomo de Dalton', 'mo-titulo'); macizo(grupo(I, AX, AY), R); const tacha = palabra(I, TX, PY, 'indivisible');
    pon(cono, { d: tangentes([...S, R], [C[0] - 2, C[1], 72.5 * RA.K]) });
    titulo(D, 280, 'Lo que se vio'); imagen(D, './img/modelos-tubo.webp', tx(0), ty(0), 1384 * RA.K, 569 * RA.K); (cel ? ['tubo de', 'rayos catódicos'] : ['tubo de rayos catódicos']).forEach((l, k) => rotulo(D, 4, (cel ? 262 : 280) + 30 * k, l, 'mo-nota', izq));
    const signos = [-1, 1].map(l => [grupo(D), grupo(D)].map((g, m) => { for (let q = 0; q < 6; q++) { const x = XA + 13 + q * (XB - XA - 26) / 5, y = l < 0 ? ty(241) - 14 : ty(335) + 14; traza(g, m ? `M${r1(x - 4)} ${r1(y)}h8` : cruz(x, y, 4), m ? 'mo-signo mo-signo--menos' : 'mo-signo'); } return g; }));
    const haz = traza(D, 'M0 0', 'mo-haz'), id = unico('verde'), G = crea('radialGradient', { id }, D); for (const [o, a] of [[0, 1], [.35, .7], [1, 0]]) crea('stop', { offset: o, class: 'mo-verde', 'stop-opacity': a }, G);
    const punto = circulo(D, 0, 0, 19, 'mo-res', { fill: `url(#${id})` }), bolas = Array.from({ length: 10 }, () => electron(D, 3.6));
    // El botón de cada placa lleva su signo.
    const boton = [ty(0), ty(569)].map(y => { const g = grupo(D, tx(693), y); circulo(g, 0, 0, 14, 'mo-boton'); return [traza(g, cruz(0, 0, 6.5), 'mo-signo mo-signo--grande'), traza(g, 'M-6.5 0h13', 'mo-signo mo-signo--grande mo-signo--menos')]; });
    const T1 = RA.T0 + TC;
    return {
      pinta({ t, h }) {
        const v = carga(h, t), punta = Math.min(XS, XC + RA.V * Math.max(0, t - T1)), y = x => RA.Y - sube(x) * carga(h, t - Math.max(0, x - XM) / RA.V), P = [];
        for (let x = XC; x < punta; x += 5) P.push([x, y(x)]); if (punta > XC) P.push([punta, y(punta)]);
        pon(haz, { d: P.length > 1 ? camino(...P) : 'M0 0' });
        const u = (t - T1) / RA.P, n = Math.floor(u); bolas.forEach((b, j) => { const x = XC + RA.V * RA.P * (u - n + j), si = n - j >= 0 && x <= XS; ver(b, si); if (si) lleva(b, x, y(x)); });
        claro(punto, entre(t, T1 + (XS - XC) / RA.V, T1 + (XS - XC) / RA.V + .5)); lleva(punto, XS + 2, y(XS));
        // Uno de cada dos electrones del rayo se ve salir del átomo; el rayo nace en el metal cuando el primero ya llegaría.
        const w = (t - RA.T0) / (2 * RA.P), m = Math.floor(w); salen.forEach((b, j) => { const q = (w - m + j) * 2 * RA.P / TC, si = m - j >= 0 && q < 1, x = mezcla(S[0], C[0], q), a = Math.hypot(x - S[0], (C[1] - S[1]) * q); claro(b, si ? 1 - entre(a, VIDRIO - 30, VIDRIO) : 0); if (si) pon(b, { transform: `translate(${r2(x)} ${r2(mezcla(S[1], C[1], q))}) scale(${r2(mezcla(1, .36, q))})` }); });
        signos.forEach(([mas, menos], l) => { const q = l ? -v : v; claro(mas, Math.max(0, q)); claro(menos, Math.max(0, -q)); claro(boton[l][0], Math.max(0, q)); claro(boton[l][1], Math.max(0, -q)); });
        tacha(va(t, RA.T0 + .9, RA.T0 + 1.8));
      },
      corre: ({ t }, seg) => ({ t: t + seg }),
      asas: [['La placa de arriba', 0], ['La placa de abajo', 569]].map(([nombre, v], l) => ({ nombre, r: 14, clase: 'mo-asa-limpia', en: () => [d[0] + tx(693), d[1] + ty(v)], toma: e => voltea(e, l ? -1 : 1), mueve: () => null, pasa: e => voltea(e, l ? -1 : 1), dicho: e => { const q = carga(e.h, e.t) * (l ? -1 : 1); return q > .05 ? 'positiva: el rayo viene hacia ella' : q < -.05 ? 'negativa: el rayo se aleja de ella' : 'sin carga: el rayo va derecho'; } }))
    };
  }
});

/* ---------- 1911 · ¿Dónde está la carga positiva? ---------- */
// En radios del átomo. K: a esa distancia del centro, una partícula que va contra un núcleo se desvía 90 grados. B: a qué altura llega cada una.
const ORO = { N: 7 / R, K: .072, B: [-.906, -.646, -.385, -.042, .26, .52, .78], X: 200, ORDEN: [0, 2, 5, 1, 3, 6, 4], CADA: 7.4, V: 1.35, ASA: 24, AX: .9962, AY: .0875 };
// Las cargas van en los renglones entre un camino y otro. Los electrones, [x, y, su órbita cuando la carga se junta, su giro, el ángulo en que entra],
// en tres órbitas: así ninguno toca a una partícula alfa ni a otro en todo el recorrido (medido cuadro por cuadro).
const MAS = [[7, -74.5], [-42, -49.5], [36, -49.5], [-18, -20.5], [70, -20.5], [-27, 10.5], [47, 10.5], [30, 37.4], [-18, 62.4]];
const MENOS = [[4, 10.5, 56, 1, -1.04], [36, -20.5, 56, 1, .16], [12, -49.5, 56, 1, -1.6], [-58, -20.5, 70, -1, 0], [-50, 37.4, 70, -1, .8], [59, 37.4, 70, -1, -.4], [38, 62.4, 84, 1, .96], [-26, -74.5, 84, 1, .72], [86, 10.5, 84, 1, -1.12]];
const VUELTA = Math.PI * ORO.V / ORO.CADA;   // cada órbita da una vuelta mientras pasan dos tandas de partículas
// El camino de una partícula alfa que llega a la altura b, con la carga repartida en una esfera de radio a.
export function ruta(b, a) {
  let x = -Math.sqrt(1 - b * b), y = b, vx = 1, vy = 0, t = 0;
  const P = [[x, y, 0]], jala = () => { const q = x * x + y * y, r = Math.sqrt(q); return r >= 1 ? 0 : ORO.K * ((r < a ? 1 / (a * a * a) : 1 / (q * r)) - 1); };
  for (let i = 0; i < 4000; i++) {
    const dt = .012 * clamp(Math.hypot(x, y) * 4, .06, 1), f = jala(); vx += f * x * dt / 2; vy += f * y * dt / 2; x += vx * dt; y += vy * dt; const g = jala(); vx += g * x * dt / 2; vy += g * y * dt / 2; t += dt;
    if (!(i % 3)) P.push([x, y, t]);
    if (x * x + y * y >= 1 && x * vx + y * vy > 0) break;
  }
  P.push([x, y, t]); return { P, v: [vx, vy], giro: Math.acos(clamp(vx / Math.hypot(vx, vy), -1, 1)) * 180 / Math.PI };
}
const juntaDe = a => entre(a / R, 1, ORO.N), giraYa = a => va(juntaDe(a), .3, 1);
const oro = con({ a: R, t: 0, g: 0 }, { a: 7, t: 13, g: 4.43 }, {
  caja: modo => CAJA[modo],
  arma(capa, e0, modo) {
    const { i, I, D } = lados(capa, modo, 400, 420), { X, B, N, V, CADA } = ORO, g = grupo(I, X, CY), r = 5.5;
    titulo(I, X, 'El átomo de Thomson'); circulo(g, 0, 0, R, 'mo-atomo');
    const masa = circulo(g, 0, 0, R, 'mo-carga'), caminos = B.map(() => traza(g, 'M0 0', 'mo-camino')), mas = traza(g, 'M0 0', 'mo-signo mo-signo--panque');
    const E = MENOS.map(([x, y, orbita, giro, entra]) => ({ n: electron(g, r), r: Math.hypot(x, y), f: Math.atan2(y, x), orbita, giro, entra })), alfas = B.map(() => { const n = crea('g', {}, g); circulo(n, 0, 0, r, 'mo-carga mo-alfa'); traza(n, cruz(0, 0, 3), 'mo-carga__mas', { 'stroke-width': 1.7 }); return n; });
    const punto = traza(g, cruz(0, 0, 3.6), 'mo-carga__mas', { 'stroke-width': 2 }), brazo = traza(g, 'M0 0', 'mo-cono'), tacha = palabra(I, X, YP, 'carga positiva repartida'); let L = null, para = -1;
    // Desde la orilla izquierda del dibujo hasta donde se acaba: arriba, abajo o a los lados.
    const X0 = -196, X1 = 196, Y0 = -132, Y1 = 110;
    function calcula(a) {
      para = a; L = B.map(b => { const { P, v, giro } = ruta(b, a / R), Q = P.map(([x, y, t]) => [x * R, y * R, t]), [x, y, t] = Q[Q.length - 1], s = Math.min(v[0] > 1e-6 ? (X1 - x) / (v[0] * R) : v[0] < -1e-6 ? (X0 - x) / (v[0] * R) : 99, v[1] > 1e-6 ? (Y1 - y) / (v[1] * R) : v[1] < -1e-6 ? (Y0 - y) / (v[1] * R) : 99), T0 = (Q[0][0] - X0) / R; return { Q: [[X0, b * R, -T0], ...Q, [x + v[0] * R * s, y + v[1] * R * s, t + s]], giro }; });
      L.forEach(({ Q, giro }, k) => { pon(caminos[k], { d: camino(...Q) }); caminos[k].classList.toggle('mo-camino--rebota', giro > 90); });
    }
    // En dos renglones y arriba a la izquierda: por ahí no pasa ningún camino, ni el que rebota.
    ['partículas', 'alfa'].forEach((l, k) => rotulo(I, 4, (modo === 'cel' ? 48 : 50) + k * (modo === 'cel' ? 28 : 22), l, 'mo-nota', izq));
    titulo(D, 210, 'Lo que se vio');
    const q = 2.1, Y = 62, id = unico('puntos'), p = crea('pattern', { id, x: 0, y: Y, width: q, height: q, patternUnits: 'userSpaceOnUse' }, crea('defs', {}, D)); circulo(p, q / 2, q / 2, .66, 'mo-punto'); recta(D, 0, Y, 200 * q, 100 * q, 'mo-res', { fill: `url(#${id})` });
    const una = grupo(D, 127.5 * q, Y + 36.5 * q), pulso = circulo(una, 0, 0, 9, 'mo-pulso'); circulo(una, 0, 0, 6.5, 'mo-carga'); rotulo(D, 210, YP, 'de cada 20,000, una rebotó', 'mo-palabra');
    return {
      pinta({ a, t, g: anda }) {
        if (a !== para) calcula(a); const s = a / R, junta = juntaDe(a), ya = giraYa(a), hasta = a + ORO.ASA - 9;
        pon(masa, { r: r2(a), 'fill-opacity': r2(clamp(.17 * s ** -1.4, .17, 1)) }); claro(mas, 1 - va(junta, .55, .85)); claro(punto, va(junta, .92, 1)); pon(brazo, { d: `M${r1(a * ORO.AX)} ${r1(a * ORO.AY)}L${r1(hasta * ORO.AX)} ${r1(hasta * ORO.AY)}` }); pon(mas, { d: MAS.map(([x, y]) => cruz(x * s, y * s, 5.5 * Math.max(.45, s))).join('') });
        E.forEach((q, k) => { const f = q.f + q.entra * ya + q.giro * VUELTA * anda, d = mezcla(q.r, q.orbita, ya), m = .8 * (1 - ya) ** 3; lleva(q.n, d * Math.cos(f) + m * Math.sin(5 * t + k), d * Math.sin(f) + m * Math.cos(4.3 * t + 2 * k)); });
        ORO.ORDEN.forEach((k, j) => { const { Q } = L[k], de = Q[0][2], fin = Q[Q.length - 1][2], tarda = j * CADA / B.length, u = ((t * V - tarda) % CADA + CADA) % CADA + de, si = u <= fin && t * V >= tarda; ver(alfas[k], si); if (!si) return; let q = 1; while (Q[q][2] < u) q++; const [x0, y0, t0] = Q[q - 1], [x1, y1, t1] = Q[q], m = (u - t0) / (t1 - t0 || 1); lleva(alfas[k], mezcla(x0, x1, m), mezcla(y0, y1, m)); });
        claro(una, va(t, 1.6, 2.2)); const w = entre(t % 3.2, 0, 1.8); pon(pulso, { r: r1(8 + 15 * w), opacity: r2(.8 * (1 - w)) }); tacha(va(junta, .72, .97));
      },
      corre: ({ a, t, g: anda }, seg) => ({ t: t + seg, g: anda + seg * giraYa(a) }),
      asas: [{ nombre: 'Qué tan repartida está la carga positiva', r: 9, en: e => [i[0] + X + (e.a + ORO.ASA) * ORO.AX, i[1] + CY + (e.a + ORO.ASA) * ORO.AY], mueve: (e, x, y) => ({ a: clamp(Math.hypot(x - i[0] - X, y - i[1] - CY) - ORO.ASA, 7, R) }), pasa: (e, s) => ({ a: clamp(e.a + s * 6, 7, R) }), dicho: e => e.a > 88 ? 'Repartida en todo el átomo: ninguna rebota' : e.a < 9 ? 'Junta en un punto: una rebota' : 'Más junta' }]
    };
  },
  guion: { de: e => e.a, pone: a => ({ a }), pasos: [[R, 0, 6200], [7, 4200, 0]] }
});

/* ---------- 1913 · Todos los colores, o sólo unos ---------- */
const NM0 = 395, NM1 = 745, CAE = { T: 7.5, W: 4.3 * TAU, Y: 128, QUEDA: 2.4 };
const nmDe = s => NM1 * (1 - s) ** .5;                        // λ ∝ r^(3/2) y r³ ∝ 1 − s
const giraEn = s => CAE.W * (1 - Math.sqrt(1 - s));   // el ángulo que lleva: la vuelta se acelera como r^(−3/2)
const radioEn = s => R * Math.cbrt(1 - s);
const GAS = [['hidrógeno', [656.3, 486.1, 434, 410.2]], ['helio', [706.5, 667.8, 587.6, 501.6, 492.2, 471.3, 447.1]], ['sodio', [589, 589.6]]];
function arcoiris(p) { const id = unico('iris'), g = crea('linearGradient', { id }, crea('defs', {}, p)); for (let i = 0; i <= 28; i++) crea('stop', { offset: r2(i / 28), 'stop-color': tono(NM0 + (NM1 - NM0) * i / 28) }, g); return `url(#${id})`; }
const colores = con({ s: 0, f: -.6, queda: 0, lleno: 0, t: 0, mano: 0 }, { s: .32, f: -.6, queda: 0, lleno: 1, t: 20, mano: 0 }, {
  caja: modo => CAJA[modo],
  arma(capa, e0, modo) {
    const { i, I, D } = lados(capa, modo, 260, 560), g = grupo(I, 130, CAE.Y), donde = (s, f) => { const r = radioEn(s), a = f - giraEn(s); return [r * Math.cos(a), r * Math.sin(a)]; };
    titulo(I, 130, 'El átomo de Rutherford'); const via = traza(g, 'M0 0', 'mo-espiral'), rastro = traza(g, 'M0 0', 'mo-espiral mo-espiral--ya'); nucleo(g, 11);
    const id = unico('luz'), G = crea('radialGradient', { id }, g), S = [[0, .95], [.4, .5], [1, 0]].map(([o, a]) => crea('stop', { offset: o, 'stop-opacity': a }, G)), brillo = circulo(g, 0, 0, 27, 'mo-res', { fill: `url(#${id})` }), bola = electron(g, 9);
    const F = { x: 14, y: 244, w: 232, h: 30 }, px = l => F.x + (l - NM0) / (NM1 - NM0) * F.w; recta(I, F.x, F.y, F.w, F.h, 'mo-negro'); const tapa = recta(I, F.x, F.y, F.w, F.h, 'mo-res', { fill: arcoiris(I) }), marca = traza(I, 'M0 0', 'mo-aqui'), tacha = palabra(I, 130, YP, 'a cualquier distancia');
    titulo(D, 280, 'Lo que se vio'); imagen(D, './img/modelos-lampara.webp', 2, 34, 135.3, 250); rotulo(D, 0, YP, 'lámpara de hidrógeno', 'mo-nota', izq);
    GAS.forEach(([s, L], k) => { const x = 180, y = (modo === 'cel' ? 74 : 62) + k * (modo === 'cel' ? 86 : 82), w = 380, q = l => x + (l - NM0) / (NM1 - NM0) * w; rotulo(D, x, y - 8, s, 'mo-nota', izq); recta(D, x, y, w, 42, 'mo-negro'); for (const l of L) { recta(D, r1(q(l) - 5), y, 10, 42, 'mo-halo', { fill: tono(l) }); recta(D, r1(q(l) - 2), y, 4, 42, 'mo-res', { fill: tono(l) }); } });
    let fase = null;
    return {
      pinta({ s, f, queda, lleno, t }) {
        if (f !== fase) { fase = f; pon(via, { d: camino(...Array.from({ length: 361 }, (_, k) => donde(k / 360 * .995, f))) }); }
        const desde = Math.max(0, s - .16), l = nmDe(s), ya = 1 - va(queda, 0, .4), entra = s < .02 && t > 1 ? entre(s, 0, .02) : 1; pon(rastro, { d: s > .004 ? camino(...Array.from({ length: 61 }, (_, k) => donde(mezcla(desde, s, k / 60), f))) : 'M0 0' });
        lleva(bola, ...donde(Math.min(s, .996), f)); claro(bola, ya * entra); claro(rastro, ya);
        lleva(brillo, ...donde(s, f)); claro(brillo, l > NM0 ? ya * entra : ya * (1 - entre(NM0 - l, 0, 60))); S.forEach(n => pon(n, { 'stop-color': tono(l) }));
        const hasta = px(clamp(nmDe(lleno), NM0, NM1)); pon(tapa, { x: r1(hasta), width: r1(Math.max(0, F.x + F.w - hasta)) }); claro(marca, l >= NM0 && !queda ? 1 : 0); if (l >= NM0) pon(marca, { d: `M${r1(px(l))} ${F.y - 3}l-6 -9h12Z` });
        tacha(va(t, 7.2, 8.1));
      },
      corre(e, seg) {
        const t = e.t + seg; if (e.mano) return { t };
        if (e.s >= 1) return e.queda + seg > CAE.QUEDA ? { t, s: 0, queda: 0 } : { t, queda: e.queda + seg };
        const s = Math.min(1, e.s + (t < 1.2 ? 0 : seg / CAE.T)); return { t, s, lleno: Math.max(e.lleno, s) };
      },
      asas: [{ nombre: 'El electrón', r: 13, clase: 'mo-asa-limpia', en: e => { const [x, y] = donde(e.queda ? 0 : Math.min(e.s, .97), e.f); return e.queda && !e.mano ? null : [i[0] + 130 + x, i[1] + CAE.Y + y]; }, toma: () => ({ mano: 1, queda: 0 }), suelta: () => ({ mano: 0 }),
        mueve(e, x, y) { const u = x - i[0] - 130, v = y - i[1] - CAE.Y, s = clamp(1 - (Math.hypot(u, v) / R) ** 3, 0, .97); return { s, f: Math.atan2(v, u) + giraEn(s), lleno: Math.max(e.lleno, s) }; },
        pasa: (e, k) => { const s = clamp(e.s - k * .05, 0, .97); return { s, queda: 0, lleno: Math.max(e.lleno, s) }; }, dicho: e => nmDe(e.s) < NM0 ? 'Muy cerca del núcleo: luz que no se ve' : `Emite luz de ${Math.round(nmDe(e.s))} nanómetros` }]
    };
  }
});

/* ---------- Década de 1920 · Los anillos ---------- */
const AN = { N: 3000, X: 302, Y: 34, L: 258, U: 25.6, X0: 14, X1: 236, YR: 306 };
const ANILLOS = [[3, .30], [4, .14], [8, .10], [11, .115], [12, .035], [16, .02], [19, .045], [20, .035]];   // h² + k² + l² y su parte
const CAEN = (() => {
  const z = azar(1927), gauss = () => Math.sqrt(-2 * Math.log(z() + 1e-9)) * Math.cos(TAU * z()), P = [];
  while (P.length < AN.N) {
    let q = z(), r = null; for (const [n, p] of ANILLOS) { if (q < p) { r = Math.sqrt(n) * AN.U + gauss() * 1.2; break; } q -= p; }
    if (r === null) r = q < .09 ? Math.abs(gauss()) * 4 : 8 + 46 * -Math.log(z() + 1e-9);
    const f = TAU * z(), x = r * Math.cos(f), y = r * Math.sin(f); if (Math.abs(x) < 126 && Math.abs(y) < 126) P.push([r1(x), r1(y)]);
  }
  return P;
})();
const cuantos = u => u <= 0 ? 0 : Math.round(AN.N ** u), pasoDe = n => Math.log(Math.max(1, n)) / Math.log(AN.N);
const anillos = con({ u: 0, t: 0 }, { u: 1, t: 30 }, {
  caja: modo => CAJA[modo],
  arma(capa, e0, modo) {
    const { i, d, I, D } = lados(capa, modo, 260, 560), g = grupo(I, 130, CY); void i;
    titulo(I, 130, 'El átomo de Bohr'); for (const r of [34, 65]) circulo(g, 0, 0, r, 'mo-orbita'); const via = circulo(g, 0, 0, R, 'mo-orbita mo-orbita--esta'); nucleo(g, 11); const bola = electron(g, 9), tacha = palabra(I, 130, YP, 'un camino fijo');
    titulo(D, 280, 'Lo que se vio'); const CX = AN.X + AN.L / 2, CP = AN.Y + AN.L / 2, FX = 124, GX = 56;
    traza(D, `M${FX + 4} ${CP}L${AN.X} ${AN.Y}M${FX + 4} ${CP}L${AN.X} ${AN.Y + AN.L}`, 'mo-cono'); recta(D, AN.X, AN.Y, AN.L, AN.L, 'mo-placa');
    // El cañón de electrones y la lámina de metal, de canto.
    recta(D, 0, CP - 21, 44, 42, 'mo-metal', { rx: 5 }); recta(D, 40, CP - 9, 16, 18, 'mo-metal mo-metal--boca', { rx: 2 }); recta(D, FX - 2.5, CP - 58, 5, 116, 'mo-oro'); rotulo(D, FX, CP - 70, 'lámina de oro', 'mo-nota');
    const hojas = Array.from({ length: Math.ceil(AN.N / 100) }, () => traza(D, 'M0 0', 'mo-marca')), punto = ([x, y]) => `M${r1(CX + x)} ${r1(CP + y)}h.01`, dicho = Array.from(hojas, () => -1), vuelan = Array.from({ length: 4 }, () => electron(D, 5)); let gordo = 0;
    const cuenta = rotulo(D, 4, AN.YR - 26, '', 'mo-cuenta', izq); linea(D, AN.X0, AN.YR, AN.X1, AN.YR, 'mo-riel');
    return {
      pinta({ u, t }) {
        const n = cuantos(u); if (gordo !== (gordo = r1(mezcla(6, 2, va(u, .2, .72))))) hojas.forEach(h => pon(h, { 'stroke-width': gordo })); hojas.forEach((h, k) => { const m = clamp(n - k * 100, 0, 100); if (m === dicho[k]) return; dicho[k] = m; pon(h, { d: m ? CAEN.slice(k * 100, k * 100 + m).map(punto).join('') : 'M0 0' }); });
        const s = `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ${n === 1 ? 'electrón' : 'electrones'}`; if (cuenta.textContent !== s) cuenta.textContent = s;
        // Uno por uno: del cañón a la lámina y de ahí a su lugar en la placa. Nadie sabe en cuál caerá.
        const w = t / .55, m = Math.floor(w); vuelan.forEach((b, j) => { const q = (w - m + j) / 3, si = u < 1 && t > .4 && m - j >= 0 && q < 1; ver(b, si); if (!si) return; const [x, y] = CAEN[(Math.max(0, n - 1) + (m - j) * 7) % AN.N], k = .3; q < k ? pon(b, { transform: `translate(${r2(mezcla(GX, FX, q / k))} ${CP})` }) : pon(b, { transform: `translate(${r2(mezcla(FX, CX + x, (q - k) / (1 - k)))} ${r2(CP + y * (q - k) / (1 - k))}) scale(${r2(mezcla(1, .5, (q - k) / (1 - k)))})` }); });
        const f = -1.1 * t; lleva(bola, R * Math.cos(f), R * Math.sin(f)); const k = va(u, .74, .86); tacha(k); pon(via, { 'stroke-opacity': r2(1 - .55 * k) });
      },
      corre: ({ t }, seg) => ({ t: t + seg }),
      asas: [{ nombre: 'Cuántos electrones han llegado', en: e => [d[0] + mezcla(AN.X0, AN.X1, e.u), d[1] + AN.YR], mueve: (e, x) => ({ u: clamp((x - d[0] - AN.X0) / (AN.X1 - AN.X0), 0, 1) }), pasa: (e, s) => ({ u: clamp(e.u + s * .05, 0, 1) }), dicho: e => `${cuantos(e.u)} electrones` }]
    };
  },
  guion: { de: e => e.u, pone: u => ({ u }), lineal: true, pasos: [[0, 0, 1400], [1, 16000, 0]] }
});

/* ---------- El repaso: quién y cómo lo imaginó ---------- */
function panque(p, r) {
  circulo(p, 0, 0, r, 'mo-carga', { 'fill-opacity': .17 }); circulo(p, 0, 0, r, 'mo-atomo'); traza(p, SITIOS.filter((_, k) => !(k % 2)).map(([x, y]) => cruz(x * r, y * r, r * .07)).join(''), 'mo-signo mo-signo--panque');
  const L = SITIOS.filter((_, k) => k % 2).map(([x, y]) => [electron(p, r * .12), x * r, y * r]); return t => L.forEach(([n, x, y], k) => lleva(n, x + .7 * Math.sin(5 * t + k), y + .7 * Math.cos(4.3 * t + 2 * k)));
}
function sistema(p, r) {
  const O = [-15, 45, 105]; for (const a of O) crea('ellipse', { rx: r, ry: r1(r * .36), class: 'mo-orbita mo-orbita--lisa', transform: `rotate(${a})` }, p); circulo(p, 0, 0, r * .075, 'mo-carga'); const L = O.map(() => electron(p, r * .12));
  return t => L.forEach((n, k) => { const f = 1.3 * t + k * Math.PI / 3, a = O[k] * Math.PI / 180, x = r * Math.cos(f), y = r * .36 * Math.sin(f); lleva(n, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)); });
}
// En 6 segundos el electrón baja del nivel de afuera al de en medio, suelta su luz y vuelve a subir.
function niveles(p, r) {
  const O = [.36, .68, 1].map(k => k * r); for (const q of O) circulo(p, 0, 0, r1(q), 'mo-orbita mo-orbita--lisa'); circulo(p, 0, 0, r * .1, 'mo-carga'); const n = electron(p, r * .12);
  return t => { const u = t % 6, q = mezcla(O[2], O[1], u < 3 ? va(u, 2, 2.35) : 1 - va(u, 5, 5.35)), f = -.9 * t; lleva(n, q * Math.cos(f), q * Math.sin(f)); };
}
function nube(p, r) {   // la distancia al núcleo, con la distribución del orbital 1s
  const z = azar(1926), P = []; while (P.length < 520) { const q = -.128 * r * Math.log(z() * z() * z() + 1e-9), c = 2 * z() - 1, s = Math.sqrt(1 - c * c), f = TAU * z(), x = q * s * Math.cos(f), y = q * s * Math.sin(f); if (Math.hypot(x, y) < r) P.push(`M${r1(x)} ${r1(y)}h.01`); }
  traza(p, P.join(''), 'mo-nube'); circulo(p, 0, 0, r * .075, 'mo-carga'); return () => {};
}
const FOTO = (n, w, h) => [`../../fisica/img/atomo-${n}.webp`, w, h];
const CINCO = [['Dalton', '1803', 'esfera sólida', FOTO('dalton', 439, 613), (p, r) => { macizo(p, r); return () => {}; }], ['Thomson', '1904', 'panqué con pasas', FOTO('thomson', 438, 613), panque], ['Rutherford', '1911', 'núcleo diminuto', FOTO('rutherford', 437, 612), sistema], ['Bohr', '1913', 'niveles de energía', FOTO('bohr', 437, 619), niveles], ['Schrödinger', '1926', 'nube de electrones', ['./img/modelos-schrodinger.webp', 458, 617], nube]];
const RE = { tele: { n: 5, w: 176, foto: 164, r: 56, alto: 392 }, lee: { n: 5, w: 176, foto: 150, r: 56, alto: 380 }, cel: { n: 2, w: 280, foto: 190, r: 68, alto: 460 } };
const repaso = con({ t: 1.2 }, { t: 1.2 }, {
  caja: modo => { const m = RE[modo]; return [0, 0, m.n * m.w, m.alto * Math.ceil(5 / m.n) - (modo === 'cel' ? 24 : 0)]; },
  arma(capa, e0, modo) {
    const m = RE[modo], cel = modo === 'cel', L = CINCO.map(([quien, cuando, que, [href, W, H], modelo], k) => {
      const ultimo = cel && k === 4, g = grupo(capa, ultimo ? 280 : (k % m.n + .5) * m.w, Math.floor(k / m.n) * m.alto), f = m.foto / 613; imagen(g, href, -W * f / 2, m.foto - H * f + 2, W * f, H * f);
      const y = m.foto + (cel ? 34 : 28); rotulo(g, 0, y, quien, 'mo-quien'); rotulo(g, 0, y + (cel ? 30 : 24), cuando, 'mo-cuando'); const c = y + (cel ? 48 : 38) + m.r; rotulo(g, 0, c + m.r + (cel ? 36 : 28), que, 'mo-que'); return modelo(grupo(g, 0, c), m.r);
    });
    return { pinta: ({ t }) => L.forEach(f => f(t)), corre: ({ t }, seg) => ({ t: t + seg }) };
  }
});

const PIEZAS = { democrito, elementos, rayo, oro, colores, anillos, repaso };
arranca(PIEZAS);
// Impresa, la lección lleva cada dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P && P.final) p.va(P.final); }));
