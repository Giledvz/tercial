/* piezas-torca-hooke.js — los dibujos de «La torca y la ley de Hooke» (Física, semana 25). El motor es assets/js/piezas.js.

   Una sola idea manda: la torca es un rectángulo que se cuenta en cuadritos. Un lado es la flecha de la fuerza y el otro, su distancia
   al eje: su área es τ = Fd. Si las torcas se igualan, hay los mismos cuadritos de los dos lados. Con el resorte, el rectángulo de lados x
   y kx se parte a la mitad: ese triángulo es la energía. En el color del nivel, lo que hace girar contra las manecillas (τ > 0); en gris,
   lo que hace girar con ellas. Nada va a ojo:
     libro      empujado despacio, con fricción: por el centro se desliza; por una esquina, además, gira; par, dos empujes contrarios;
     estira     el resorte y su flecha, a la misma escala: la punta llega siempre a donde el resorte descansa; regresa, también comprimido;
     romana     30 N a 0.2 m contra 10 N a 0.2, 0.4 y 0.6 m: el giro se resuelve con sus inercias, y la guarda la detiene a 5°;
     cuelga     40 N/m y tres pesas de 2 N: el vaivén de verdad, 3 veces más lento, y el punto que corre por su recta;
     torca      la llave: cada cuadrito es de 0.05 m × 20 N = 1 N·m; trampa, empujada a 10 cm de la punta;
     puerta     18 N·m a cualquier distancia: F = 18/d, vista desde arriba; bisagras, jalada hacia ellas;
     llaves     30 N·m con 0.2 y con 0.4 m: los mismos 24 cuadritos, acomodados de otra forma;
     sentido    el reloj y dos llaves que giran; inclina, F sen θ; compara, la torca y el trabajo;
     equilibrio quieta, avanzando siempre igual y girando siempre igual;
     balancin   el sube y baja, con su giro resuelto; volante, el par; tablon, el peso repartido y su centro; caballetes, los dos apoyos;
     jalados    dos resortes: blandos, con la misma fuerza; renglones, 0.05 y 0.1 m; grafica, cada resorte a la altura de su fuerza;
     pesa       mg = kx, y el dinamómetro con su resorte a la vista; limite, lo que se queda deformado;
     energia    el triángulo bajo la recta; mitad, la del rectángulo; cuatro, al doble de estirón;
     canica     200 N/m comprimido 5 cm: 0.25 J que cambian de forma, hasta 1.25 m; integral, el área en tiritas;
     regla, fruta y ejemplo, los de las trampas y el segundo ejemplo. */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, cota, ejes, flecha, fr, grupo, linea, lleva, mezcla, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { YA, barra, claro, con, cortinas, der, entre, escena, izq, seVe, sobre, va, vuelve } from './escena.js?v=20261228';
import { cocheLado } from './coche.js?v=20261226-crv';

// Las ilustraciones de esta lección y las que ya estaban en otras: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'torca-romana-barra': { de: [989, 154], eje: [218.5, 20.3], gancho: [38.1, 131.3], arriba: [218.5, 6.9], abajo: [218.5, 41.2], punta: [986.7, 24.4] },
  'torca-romana-argolla': { de: [100, 144], eje: [50.2, 124.5], cuelga: [50.2, 18.5] },
  'torca-naranjas': { de: [236, 385], cuelga: [117.6, 18.8] },
  'torca-romana-pilon': { de: [120, 231], cuelga: [58.4, 19.0] },
  'torca-pesa': { de: [186, 347], cuelga: [89.8, 24.5], base: [92.5, 345.6] },
  'torca-llave-tuerca': { de: [929, 259], tuerca: [76.9, 134.4], punta: [926.9, 131.8], mango: [546.2, 133.0] },
  'torca-puerta': { de: [569, 973], bisagras: [4.0, 487.0], manija: [465.6, 487.0], orilla: [566.9, 487.0] },
  'torca-ana': { de: [255, 450], asiento: [108.1, 317.5] },
  'torca-luis': { de: [280, 539], asiento: [173.1, 371.3] },
  'torca-tabla': { de: [1199, 110], izq: [1.6, 54.4], der: [1196.0, 54.4], arriba: [599.2, 1.6], abajo: [599.2, 107.2] },
  'torca-apoyo': { de: [397, 404], eje: [197.0, 36.2], suelo: [197.0, 402.6] },
  'torca-volante': { de: [673, 673], c: [336.4, 335.8], r: 333.8 },
  'torca-mano-argolla': { de: [431, 218], c: [108.3, 109.4], r: 107.2 },
  'torca-reloj': { de: [477, 483], c: [239.2, 241.8], r: 236.7 },
  'torca-libro': { de: [242, 340] },
  'torca-caballete': { de: [355, 395], tope: [177.4, 0.8], suelo: [177.4, 393.5] },
  'torca-garrafon': { de: [260, 451] },
  'torca-rueda': { de: [340, 340], c: [170.0, 170.0], r: 168.6 }
}, { 'gravitacion-manzana': { de: [256, 293], rabo: [112.5, 24.6] }, 'fluidos-canica': { de: [115, 116], centro: [57.6, 57.7] }, 'energia-dinamometro': { de: [210, 700] } });

/* ---------- Lo que comparten ---------- */
const TAU = 2 * Math.PI, PI = Math.PI, GRIS = 'tz-flecha--neutra', ACENTO = 'fg-t--acento';
// Una flecha gruesa, acostada: mide L de la cola a la punta, y va a la izquierda si L es negativa.
const gruesa = (x, y, L, h) => { const c = Math.sign(L) * Math.min(h * .82, Math.abs(L) * .56), w = h * .29; return `M${r2(x)} ${r2(y - w)}H${r2(x + L - c)}V${r2(y - h / 2)}L${r2(x + L)} ${r2(y)}L${r2(x + L - c)} ${r2(y + h / 2)}V${r2(y + w)}H${r2(x)}Z`; };
/* Los cuadritos de una torca: un rectángulo con la distancia al eje de un lado y la fuerza del otro. (x, y) es la esquina que queda en el
   eje; cx y cy, lo que mide cada cuadrito. */
function cuadritos(p, cx, cy, c = '') {
  const g = grupo(p, 0, 0, `th-area ${c}`), a = traza(g, null, 'th-area__fondo'), b = traza(g, null, 'th-area__raya');
  return Object.assign((x, y, w, h, o = 1) => {
    const W = Math.abs(w), H = Math.abs(h), u = Math.sign(w), v = Math.sign(h); claro(g, W > .8 && H > .8 ? o : 0); let d = '';
    for (let q = cx; q < W - .6; q += cx) d += `M${r2(x + u * q)} ${r2(y)}v${r2(h)}`; for (let q = cy; q < H - .6; q += cy) d += `M${r2(x)} ${r2(y + v * q)}h${r2(w)}`;
    pon(a, { d: `M${r2(x)} ${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z` }); pon(b, { d: d || null });
  }, { g });
}
/* El resorte: un alambre enrollado en N vueltas que no cambia de largo. Al estirarse, sus vueltas se abren y se adelgazan, como de verdad.
   R es su radio cuando mide «largo»; «e», los pedacitos derechos de sus puntas. Cada media vuelta es una curva: primero las de atrás. */
function resorte(p, N, R, largo, { g = 4.4, e = 10 } = {}) {
  const G = grupo(p), hace = (c, w) => traza(G, null, `th-alambre th-alambre--${c}`, { style: `stroke-width:${w}px` }), A = [hace('orilla', g + 1.8), hace('sombra', g)], F = [hace('orilla', g + 1.8), hace('metal', g), hace('luz', g * .3)], w2 = (TAU * R) ** 2 + ((largo - 2 * e) / N) ** 2;
  return Object.assign((x1, y1, x2, y2, o = 1) => {
    const L = Math.hypot(x2 - x1, y2 - y1), q = (L - 2 * e) / N, r = Math.sqrt(Math.max(w2 - q * q, 9)) / TAU, b = r * .26, X = f => e + q * (f + PI / 2) / TAU + b * (Math.sin(f) + 1), Y = f => r * Math.cos(f), dx = f => q / TAU + b * Math.cos(f), dy = f => -r * Math.sin(f);
    const sale = f => `M${r2(X(f))} ${r2(Y(f))}`, media = (a, z) => { const k = (z - a) / 3; return `C${r2(X(a) + k * dx(a))} ${r2(Y(a) + k * dy(a))} ${r2(X(z) - k * dx(z))} ${r2(Y(z) - k * dy(z))} ${r2(X(z))} ${r2(Y(z))}`; };
    let a = sale(-PI / 2) + media(-PI / 2, 0), f = `M0 0H${r2(e)}M${r2(L - e)} 0H${r2(L)}`; for (let i = 0; i < N; i++) { f += sale(2 * i * PI) + media(2 * i * PI, (2 * i + 1) * PI); a += sale((2 * i + 1) * PI) + media((2 * i + 1) * PI, i < N - 1 ? (2 * i + 2) * PI : (2 * i + 1.5) * PI); }
    A.forEach(n => pon(n, { d: a })); F.forEach(n => pon(n, { d: f })); lleva(G, x1, y1, Math.atan2(y2 - y1, x2 - x1) * GR); claro(G, o);
  }, { g: G });
}
// La mano que jala de una argolla: el alambre de la argolla, por la izquierda, queda en (0, 0).
const mano = (p, k) => { const g = grupo(p); ilustra(g, 'torca-mano-argolla', -11.3 * k, -109.4 * k, 431 * k); return g; };
const muro = (p, x, y, h, w = 14) => { recta(p, x - w, y, w, h, 'th-muro'); linea(p, x, y, x, y + h, 'th-muro__orilla'); };
const viga = (p, x, y, w, h = 14) => recta(p, x, y, w, h, 'th-madera', { rx: 2 });
const TOMA = { r: 11, clase: 'th-asa' };
// El mismo dibujo sin su recorrido: acompaña a una cuenta con números fijos.
const quieto = ({ guion, final, ...P }) => P;

/* ---------- El libro ----------
   Empujado despacio, con un dedo que no se atora: la fuerza va siempre perpendicular a la orilla. La fricción de un cuerpo que se desliza y
   gira deja una fuerza F y un giro M con F² + (M/c)² fijo, donde c es la distancia media al centro: 6.9 cm en un libro de 15 × 21. El dedo
   avanza lo mismo, 16 cm, en los dos: por el centro, el libro avanza 16; a 8.5 cm del centro, avanza 5.7 y gira 55°. */
const LI = { A: .15, B: .21, C: .06945, S: .16, U: 1000, X: [138, 424], Y: 268, E: [0, .085], F: 78, W: [560, 460], DURA: 8, SALE: 1.3, LLEGA: 4.7 };
const empuja = e0 => {
  const { A, B, C, S } = LI, N = 800, h = S / N, P = []; let x = 0, y = 0, f = 0;
  for (let i = 0; i <= N; i++) { const xf = -A / 2 + i * h, n = -(xf - x) * Math.sin(f) + (e0 - y) * Math.cos(f), V = Math.cos(f) / (1 + (n / C) ** 2); if (i % 8 === 0) P.push({ x, y, f, xf, yf: e0, F: 1 / Math.hypot(1, n / C), n }); x += h * V * Math.cos(f); y += h * V * Math.sin(f); f -= h * n * V / C / C; }
  return P;
};
const enLista = (P, u) => { const i = Math.min(P.length - 2, Math.floor(u * (P.length - 1))), k = u * (P.length - 1) - i, a = P[i], b = P[i + 1], q = {}; for (const z in a) q[z] = mezcla(a[z], b[z], k); return q; };
const RECORRE = LI.E.map(empuja);
const unLibro = p => { const g = grupo(p), { A, B, U } = LI; ilustra(g, 'torca-libro', -A * U / 2, -B * U / 2, A * U, B * U); return g; };
const libro = con({ t: YA }, { t: LI.LLEGA }, {
  caja: () => [0, 0, ...LI.W],
  arma: capa => {
    const { A, B, U, X, Y, F, W, DURA, SALE, LLEGA } = LI, L = X.map((x, i) => { const G = grupo(capa), w = A * U, h = B * U; lleva(G, x, Y, -90); recta(G, -w / 2, -h / 2, w, h, 'th-antes', { rx: 4 }); const g = unLibro(G), f = sobre(G, 'tz-flecha', 18); rotulo(capa, x, W[1] - 10, i ? 'por una esquina' : 'por el centro', 'tz-t'); return { g, f, P: RECORRE[i] }; });
    return {
      pinta: ({ t }) => { const o = seVe(t, DURA), u = entre(t, SALE, LLEGA), s = u * u * (3 - 2 * u); L.forEach(({ g, f, P }) => { const q = enLista(P, s), c = Math.cos(q.f), n = Math.sin(q.f), x1 = q.xf * U, y1 = q.yf * U, l = F * q.F; lleva(g, q.x * U, q.y * U, q.f * GR); claro(g, o); f(x1 - c * l, y1 - n * l, x1, y1); f.ver(o * va(t, .5, 1.1) * (1 - va(t, LLEGA + .1, LLEGA + .7))); }); },
      corre: vuelve(DURA)
    };
  }
});
// Dos empujes iguales y contrarios, en orillas opuestas: el libro gira en su lugar.
const PA = { U: 1150, D: .075, F: 96, DURA: 7, GIRA: 150 };
const par = con({ t: YA }, { t: 3.1 }, {
  caja: () => [0, 0, 560, 420],
  arma: capa => {
    const { U, D, F, DURA, GIRA } = PA, { A, B } = LI, G = grupo(capa, 280, 210), g = grupo(G); ilustra(g, 'torca-libro', -A * U / 2, -B * U / 2, A * U, B * U); const f = [1, -1].map(s => { const q = sobre(g, 'tz-flecha', 18); q(-s * (A * U / 2 + F), s * D * U, -s * A * U / 2, s * D * U); return q; }), n = [1, -1].map(s => rotulo(g, 0, 0, 'F', ACENTO));
    return { pinta: ({ t }) => { const a = -GIRA * va(t, 1, 5.4), o = seVe(t, DURA); pon(g, { transform: `rotate(${r2(a)})` }); claro(g, o); [1, -1].forEach((s, i) => { const x = -s * (A * U / 2 + F + 16), y = s * D * U; pon(n[i], { transform: `translate(${r2(x)} ${r2(y)}) rotate(${r2(-a)})`, y: 7 }); }); f.forEach(q => q.ver(1)); }, corre: vuelve(DURA) };
  }
});

/* ---------- El resorte que se estira ----------
   La flecha de su fuerza y lo que se estira van a la misma escala: por eso su punta llega siempre a donde el resorte descansa. */
const ES = { M: 26, X: 200, U: 60, Y: 166, K: .47, FY: 50, CY: 268, N: 11, R: 25 };
const estira = con({ n: 1 }, { n: 2 }, {
  caja: () => [0, 0, 560, 312],
  arma: capa => {
    const { M, X, U, Y, K, FY, CY, N, R } = ES; muro(capa, M, Y - 74, 148); linea(capa, X, 20, X, CY + 10, 'th-guia'); const g = linea(capa, 0, FY, 0, CY + 10, 'th-guia'), h = mano(capa, K), s = resorte(capa, N, R, X - M), f = traza(capa, null, 'th-f'), q = traza(capa, null, 'th-f__raya'), n1 = rotulo(capa, 0, FY - 28, '', ACENTO), c = cota(capa, { dy: 31, letra: 'fg-t' });
    return {
      pinta: ({ n }) => { const x = X + U * n, L = U * n; lleva(h, x, Y); s(M, Y, x + 5, Y); pon(g, { x1: r1(x), x2: r1(x) }); pon(f, { d: gruesa(x, FY, -L, 42) }); let d = ''; for (let i = 1; i < n - .02; i++) d += `M${r2(x - U * i)} ${FY - 12}v24`; pon(q, { d: d || null }); escribe(n1, Math.abs(n - 1) < .01 ? 'F' : `${num(n, 1)}F`); pon(n1, { x: r1(x - L / 2) }); c(X, CY, x, CY, Math.abs(n - 1) < .01 ? 'x' : `${num(n, 1)}x`); },
      asas: [{ nombre: 'Lo que se estira el resorte', en: ({ n }) => [X + U * n, Y], ...TOMA, zona: { x: -12, y: -56, width: 176, height: 112 }, dicho: ({ n }) => `${num(n, 1)} veces el estirón: ${num(n, 1)} veces la fuerza`, mueve: (e, x) => ({ n: imana(clamp(Math.round((x - X) / U * 10) / 10, .4, 3), [1, 2, 3], .11) }), pasa: (e, d) => ({ n: clamp(Math.round((e.n + .1 * Math.sign(d)) * 10) / 10, .4, 3) }) }]
    };
  },
  dice: ({ n }) => ({ x: Math.abs(n - 1) < .01 ? 'x' : `${num(n, 1)}x`, f: Math.abs(n - 1) < .01 ? 'F' : `${num(n, 1)}F` }),
  todos: () => [{ n: 1 }, { n: 2 }, { n: 2.9 }],
  guion: { de: e => e.n, pone: v => ({ n: v }), pasos: [[1, 10, 1000], [2, 1900, 2400], [3, 1900, 2400], [2, 1500, 10]] }
});

/* ---------- La romana ----------
   Las naranjas, de 3 kg, cuelgan a 0.2 m del eje: 30 × 0.2 = 6 N·m. El pilón, de 1 kg, se corre por el brazo largo: 10 × d. La barra sola queda
   derecha. El giro es el de verdad: I θ″ = 30(0.2 cos θ − 0.123 sen θ) − 10 d cos θ − 0.5 sen θ − 2.2 θ′, con θ positivo cuando bajan las
   naranjas; su gancho queda 12.3 cm abajo del eje, y eso la endereza. La guarda la detiene a 5°: se despega cuando el pilón pasa de 0.56 m, y se
   nivela en 0.6. */
const RO = { S: 490, AX: 160, AY: 104, K: .5432, TOPE: 5 / GR, CX: 49, CY: 36, Y0: 318, W: [640, 462], KN: .36, KP: .37, U1: -98, V1: 60.3, U2: 410 };
const giraRomana = (d, th, w) => (30 * (.2 * Math.cos(th) - .123 * Math.sin(th)) - 10 * d * Math.cos(th) - .5 * Math.sin(th) - 2.2 * w) / (.285 + d * d);
const romana = con({ d: .2, th: RO.TOPE, w: 0 }, { d: .6, th: 0, w: 0 }, {
  caja: () => [0, 0, ...RO.W],
  arma: capa => {
    const { S, AX, AY, K, TOPE, CX, CY, Y0, KN, KP, U1, V1, U2 } = RO, en = (u, v, a) => [AX + u * Math.cos(a) - v * Math.sin(a), AY + u * Math.sin(a) + v * Math.cos(a)], B = IL['torca-romana-barra'], n = IL['torca-naranjas'], q = IL['torca-romana-pilon'];
    linea(capa, AX, AY + 14, AX, Y0 + 3 * CY, 'th-guia'); const g1 = linea(capa, 0, 0, AX + U1, Y0, 'th-guia'), g2 = linea(capa, 0, 0, 0, Y0, 'th-guia'), A = cuadritos(capa, CX, CY), C = cuadritos(capa, CX, CY, 'th-area--otra'); A(AX, Y0, U1, 3 * CY);
    flecha(capa, 'tz-flecha', 16)(AX + U1, Y0, AX + U1, Y0 + 3 * CY); rotulo(capa, AX + U1 - 10, Y0 + 61, '30 N', '', izq); rotulo(capa, AX + U1 / 2, Y0 + 3 * CY + 28, '6 N·m', ACENTO); const f2 = flecha(capa, `tz-flecha ${GRIS}`, 15), n2 = rotulo(capa, 0, Y0 + 25, '10 N', '', der), t2 = rotulo(capa, 0, Y0 + CY + 28, '', 'th-t--otra');
    // la viga, su gancho, visto de canto (la argolla le pasa por dentro), y la guarda: sus topes quedan justo donde llega la barra a 5°
    viga(capa, 92, 6, 536); linea(capa, AX, 20, AX, 50, 'th-gancho'); const alto = en(U2, (B.arriba[1] - B.eje[1]) * K, -TOPE)[1], bajo = en(U2, (B.abajo[1] - B.eje[1]) * K, TOPE)[1]; traza(capa, `M552 ${r1(alto - 2)}H606M552 ${r1(bajo + 2)}H606M606 20V${r1(bajo + 4)}`, 'th-guarda');
    const b = grupo(capa); ilustra(b, 'torca-romana-barra', -B.eje[0] * K, -B.eje[1] * K, B.de[0] * K); const a0 = IL['torca-romana-argolla']; ilustra(capa, 'torca-romana-argolla', AX - a0.eje[0] * K, AY - a0.eje[1] * K, a0.de[0] * K); linea(capa, AX, 36, AX, 50, 'th-gancho');
    const N = grupo(capa); ilustra(N, 'torca-naranjas', -n.cuelga[0] * KN, -n.cuelga[1] * KN, n.de[0] * KN); const P = grupo(capa); linea(P, 0, -1, 0, 33, 'th-gaza'); circulo(P, 0, 37, 4.6, 'th-gaza'); ilustra(P, 'torca-romana-pilon', -q.cuelga[0] * KP, 41 - q.cuelga[1] * KP, q.de[0] * KP);
    return {
      pinta: ({ d, th }) => {
        const a = -th, [x1, y1] = en(U1, V1, a), [x2, y2] = en(d * S, (B.arriba[1] - B.eje[1]) * K, a), X = AX + d * S; lleva(b, AX, AY, a * GR); lleva(N, x1, y1); lleva(P, x2, y2); pon(g1, { x1: r1(x1), y1: r1(y1 + (n.de[1] - n.cuelga[1]) * KN) }); pon(g2, { x1: r1(x2), y1: r1(y2 + 41 + (q.de[1] - q.cuelga[1]) * KP), x2: r1(X) });
        C(AX, Y0, d * S, CY); f2(X, Y0, X, Y0 + CY); pon(n2, { x: r1(X + 12) }); escribe(t2, `${num(10 * d, 1)} N·m`); pon(t2, { x: r1(AX + d * S / 2) });
      },
      corre: ({ d, th, w }, seg) => {
        const n = Math.max(1, Math.round(seg * 240)), h = seg / n, a0 = th, w0 = w; for (let i = 0; i < n; i++) { w += h * giraRomana(d, th, w); th += h * w; if (th > TOPE) { th = TOPE; w = 0; } if (th < -TOPE) { th = -TOPE; w = 0; } }
        return Math.abs(th - a0) < 1e-6 && Math.abs(w) < 1e-4 && Math.abs(w0) < 1e-4 ? null : { th, w };
      },
      asas: [{ nombre: 'El pilón', en: ({ d, th }) => { const [x, y] = en(d * S, 0, -th); return [x, y + 78]; }, ...TOMA, zona: { x: -30, y: -84, width: 60, height: 126 }, dicho: ({ d }) => `el pilón a ${num(d, 2)} metros del eje: ${num(10 * d, 1)} newton metro, contra 6`, mueve: (e, x) => ({ d: imana(clamp(r2((x - AX) / S), .1, .76), [.2, .4, .6], .016) }), pasa: (e, q) => ({ d: clamp(r2(e.d + .02 * Math.sign(q)), .1, .76) }) }]
    };
  },
  guion: { de: e => e.d, pone: v => ({ d: v }), pasos: [[.2, 10, 1600], [.4, 1900, 1800], [.6, 2400, 10]] }
});

/* ---------- El resorte que cuelga ----------
   40 N/m, con tres pesas de 200 g (2 N cada una). m x″ = mg − kx − 2.2 x′, 3 veces más despacio; cada pesa llega quieta, y al engancharse se
   conserva la cantidad de movimiento. Quieto queda en x = mg/k: 5, 10 y 15 cm. La fuerza del resorte es kx también mientras se mueve: por eso
   el punto corre por la recta. Cada cuadrito de la gráfica vale 0.05 m × 2 N = 0.1 J, y bajo la recta caben cuatro y medio. */
const CU = { X: 158, Y0: 138, CM: 10, K: .18, LLEGA: [1.4, 6.4, 11.4], MARCA: 3.8, TRI: [16, 17.2], DURA: 24, G: { x: 340, y: 404, w: 276, h: 330 } };   // los ejes llegan a 0.18 m y 7.2 N: ahí cabe lo que se pasa al soltar la tercera
CU.H = 1 / 60; CU.L = (() => { const L = []; let x = 0, v = 0, n = 0; for (let i = 0; i <= CU.DURA * 60; i++) { const t = i * CU.H; L.push(x); if (n < 3 && t >= CU.LLEGA[n]) { v *= n / (n + 1); n++; } if (n) for (let j = 0; j < 8; j++) { const h = CU.H / 3 / 8, m = .2 * n; v += h * (10 - (40 * x + 2.2 * v) / m); x += h * v; } } return L; })();
const cuelga = con({ t: YA }, { t: 19 }, {
  caja: () => [0, 0, 640, 486],
  arma: capa => {
    const { X, Y0, CM, K, LLEGA, MARCA, TRI, DURA, H, L, G } = CU, q = IL['torca-pesa'], paso = (q.de[1] - q.cuelga[1]) * K + 5;
    viga(capa, 34, 6, 200); recta(capa, 52, Y0 - 16, 44, 17 * CM + 26, 'th-regla', { rx: 2 }); for (let i = 0; i <= 17; i++) linea(capa, 96, Y0 + i * CM, i % 5 ? 87 : 80, Y0 + i * CM, 'th-regla__marca'); for (let i = 0; i <= 15; i += 5) rotulo(capa, 76, Y0 + i * CM + 6, i, 'fg-t--num th-t--regla', izq); rotulo(capa, 74, Y0 + 17 * CM + 34, 'cm', 'fg-t--num');
    const { px, py } = ejes(capa, { ...G, X: .18, Y: 7.2, mx: [.05, .1, .15], my: [2, 4, 6], fx: v => num(v, 2), fy: v => v, nx: 'x (m)', ny: 'F (N)' }), T = traza(capa, `M${G.x} ${G.y}L${px(.15)} ${py(6)}V${G.y}Z`, 'th-tri'), R = linea(capa, G.x, G.y, G.x, G.y, 'th-recta'), gx = linea(capa, 0, 0, 0, G.y, 'th-guia'), gy = linea(capa, G.x, 0, 0, 0, 'th-guia'), M = LLEGA.map((_, i) => circulo(capa, px(.05 * (i + 1)), py(2 * (i + 1)), 6, 'th-punto')), D = circulo(capa, 0, 0, 7.5, 'th-punto'), J = rotulo(capa, px(.105), py(1.5), '0.45 J', ACENTO);
    const s = resorte(capa, 12, 15, Y0 - 20, { g: 3.2, e: 9 }), ag = linea(capa, 97, 0, X - 12, 0, 'th-aguja'), P = LLEGA.map(() => { const g = grupo(capa); circulo(g, 0, 2, 4.6, 'th-laton'); ilustra(g, 'torca-pesa', -q.cuelga[0] * K, 5 - q.cuelga[1] * K, q.de[0] * K); return g; });
    return {
      pinta: ({ t }) => {
        const se = 1 - va(t, DURA - 1.5, DURA - 1.1), u = t / H, i = Math.min(L.length - 2, Math.floor(u)), x = mezcla(L[i], L[i + 1], u - i) * (1 - va(t, DURA - 1.1, DURA - .3)), y = Y0 + x * 100 * CM, lejos = Math.min(Math.max(...L.slice(0, i + 1)), .19), hasta = t > LLEGA[0] ? lejos : 0, f = 40 * x, o = va(t, LLEGA[0], LLEGA[0] + .3) * se;
        s(X, 20, X, y - 4); pon(ag, { y1: r1(y), y2: r1(y) }); P.forEach((g, i) => { lleva(g, X, y - 4 + i * paso); claro(g, va(t, LLEGA[i] - .9, LLEGA[i] - .3) * se); });
        pon(R, { x2: r1(px(hasta)), y2: r1(py(40 * hasta)) }); claro(R, se); pon(D, { cx: r1(px(x)), cy: r1(py(f)) }); pon(gx, { x1: r1(px(x)), x2: r1(px(x)), y1: r1(py(f)) }); pon(gy, { y1: r1(py(f)), y2: r1(py(f)), x2: r1(px(x)) }); claro(gx, o); claro(gy, o); M.forEach((m, i) => claro(m, va(t, LLEGA[i] + MARCA, LLEGA[i] + MARCA + .4) * se)); const k = va(t, ...TRI) * se; claro(T, k); claro(J, k);
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- La llave ----------
   El centro de la tuerca es el eje. En su imagen, del centro a la punta hay 850 puntos; la cabeza no cambia de tamaño: lo que se alarga o
   se acorta es el mango. */
const LL = { n: 'torca-llave-tuerca', c: [76.9, 134.4], largo: 850, corte: [310, 880] };
function llave(p, x, y, L, k = L / LL.largo) {
  const g = grupo(p, x, y), { de: [W, H] } = IL[LL.n], [a, b] = LL.corte, [cx, cy] = LL.c, X = u => (u - cx) * k, y0 = -cy * k, h = H * k, medio = L - (LL.largo - (b - a)) * k;
  if (Math.abs(L - LL.largo * k) < .5) ilustra(g, LL.n, X(0), y0, W * k);
  else { trozo(g, LL.n, [a, 0, b - a, H, W, H], X(a) - .5, y0, medio + 1, h); trozo(g, LL.n, [0, 0, a, H, W, H], X(0), y0, a * k, h); trozo(g, LL.n, [b, 0, W - b, H, W, H], X(a) + medio, y0, (W - b) * k, h); }
  return g;
}

/* La torca: la fuerza, perpendicular, y su distancia al eje. Cada cuadrito mide 0.05 m × 20 N = 1 N·m. */
const TO = { X: 74, Y: 262, L: 420, N: 2.8, W: [560, 380] };
const torca = con({ L: .3, F: 60, d: .3, ver: 'letras' }, {}, {
  caja: (modo, { ver: v }) => v === 'trampa' ? [0, 40, 560, 372] : [0, 34, TO.W[0], TO.W[1] - 26],
  arma: (capa, e0) => {
    const { X, Y, L, N } = TO, S = L / e0.L, q = e0.ver, A = cuadritos(capa, .05 * S, 20 * N), gx = linea(capa, X, Y, X, Y + 104, 'th-guia'), gd = linea(capa, 0, Y, 0, Y + 104, 'th-guia'); llave(capa, X, Y, L); circulo(capa, X, Y, 4.5, 'th-eje'); void gx;
    const f = sobre(capa, 'tz-flecha', 18), nf = rotulo(capa, 0, 0, q === 'numeros' ? `${e0.F} N` : 'F', ACENTO, der), t = q === 'trampa' ? null : rotulo(capa, 0, 0, q === 'letras' ? 'τ' : '', q === 'letras' ? 'th-tau' : `${ACENTO} th-t--dentro`), c = cota(capa, { dy: 29, letra: ACENTO });
    if (q === 'trampa') { linea(capa, X + L, Y, X + L, Y + 148, 'th-guia'); linea(capa, X, Y + 104, X, Y + 148, 'th-guia'); cota(capa, { dy: 29, letra: 'fg-t' })(X + e0.d * S, Y + 90, X + L, Y + 90, '10 cm'); }
    return {
      pinta: ({ d, F }) => { const x = X + d * S, h = F * N; A(X, Y, d * S, -h); f(x, Y, x, Y - h); pon(nf, { x: r1(x + 12), y: r1(Y - h + 22) }); pon(gd, { x1: r1(x), x2: r1(x) }); if (t) { if (q === 'numeros') escribe(t, `${num(d * F, 1)} N·m`); pon(t, { x: r1(X + d * S / 2), y: r1(Y - h / 2 + (q === 'letras' ? -8 : -14)) }); } c(X, Y + 90, x, Y + 90, q === 'letras' ? 'd' : q === 'trampa' ? 'd = 20 cm' : `${num(d * 100, 0)} cm`); },
      asas: q === 'letras' ? [{ nombre: 'Dónde empujas', en: ({ d }) => [X + d * S, Y], r: 11, dicho: ({ d, F }) => `a ${num(d, 2)} metros del eje: ${num(d * F, 1)} newton metro`, mueve: (e, x) => ({ d: imana(clamp(r2((x - X) / S), .05, .3), [.05, .1, .15, .2, .25, .3], .012) }), pasa: (e, z) => ({ d: clamp(r2(e.d + .05 * Math.sign(z)), .05, .3) }) }] : []
    };
  },
  dice: ({ d, F }) => ({ d: `${num(d, 2)} m`, t: `${num(d * F, 1)} N·m` }),
  guion: { de: e => e.d, pone: v => ({ d: v }), pasos: [[.3, 10, 1500], [.15, 2000, 1600], [.3, 2000, 10]] }
});

/* ---------- Las dos llaves ----------
   30 N·m con 150 N a 0.2 m y con 75 N a 0.4 m. Cada cuadrito mide 0.05 m × 25 N: son 24 en las dos. La mitad de arriba del rectángulo alto se
   acomoda junto a la de abajo. */
const DL = { X: 68, CX: 54, CY: 31, Y: [224, 400], K: .5, DURA: 10 };
const llaves = con({ t: YA }, { t: 6 }, {
  caja: () => [0, 0, 560, 498],
  arma: capa => {
    const { X, CX, CY, Y: [y1, y2], K, DURA } = DL, w = 4 * CX, h = 3 * CY, A = cuadritos(capa, CX, CY), B = [0, 1].map(() => cuadritos(capa, CX, CY)); A(X, y1, w, -2 * h);
    llave(capa, X, y1, w, K); const larga = grupo(capa); for (const y of [y1, y2]) circulo(capa, X, y, 4.5, 'th-eje');
    sobre(capa, 'tz-flecha', 18)(X + w, y1, X + w, y1 - 2 * h); rotulo(capa, X + w + 12, y1 - 2 * h + 22, '150 N', ACENTO, der); cota(capa, { dy: -8, letra: 'fg-t' })(X, y1 - 2 * h - 13, X + w, y1 - 2 * h - 13, '0.2 m');
    llave(larga, X, y2, 2 * w, K); const f = sobre(capa, 'tz-flecha', 18), n = rotulo(capa, X + 2 * w + 10, y2 - h + 22, '75 N', ACENTO, der); for (const x of [X, X + 2 * w]) linea(capa, x, y2, x, y2 + 80, 'th-guia'); cota(capa, { dy: 25, letra: 'fg-t' })(X, y2 + 71, X + 2 * w, y2 + 71, '0.4 m'); const T = [y1, y2].map((y, i) => rotulo(capa, X + (i ? w : w / 2), y - (i ? h / 2 : h) - 8, '30 N·m', `${ACENTO} th-t--dentro`));
    return { pinta: ({ t }) => { const o = 1 - entre(t, DURA - .6, DURA), u = va(t, 1.4, 3.4), v = va(t, 3, 4.6), k = va(t, 4.6, 5.4) * o, si = va(t, 1, 1.4) * o, y = mezcla(y1, y2, u); B[0](X, y, w, -h, si); B[1](X + w * v, y - h * (1 - v), w, -h, si); f(X + 2 * w, y2, X + 2 * w, y2 - h * k); f.ver(k); claro(n, k); claro(T[1], k); }, corre: vuelve(DURA) };
  }
});

/* ---------- La puerta ----------
   Arriba, de frente; abajo, vista desde arriba, a la misma escala: 0.9 m de las bisagras a la orilla. Se le ven las bisagras: abre hacia quien la
   mira, y por eso se jala. La torca es siempre 18 N·m: F = 18/d. Cada cuadrito, 0.1 m × 10 N = 1 N·m. */
const PU = { X: 72, S: 480, B: [28, 206], Y: 288, G: 7, CY: 24, W: [580, 526], LISTA: [.2, .3, .45, .6, .9] };
// Lo que se sale por arriba o por abajo se pierde en el color de la página.
function sePierde(p, x, y, w, h, abajo) { const id = unico('th-pierde'), g = crea('linearGradient', { id, x1: 0, x2: 0, y1: abajo ? 0 : 1, y2: abajo ? 1 : 0 }, crea('defs', {}, p)); for (const [o, a] of [[0, 0], [1, 1]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, g); recta(p, x, y, w, h, 'ba-nada', { fill: `url(#${id})` }); }
const puerta = con({ d: .9 }, { d: .3 }, {
  caja: () => [0, 0, ...PU.W],
  arma: capa => {
    const { X, S, B: [b0, bh], Y, G, CY, LISTA } = PU, q = IL['torca-puerta'], k = .9 * S / (q.orilla[0] - q.bisagras[0]), alto = bh / k, v0 = q.manija[1] - alto / 2;
    trozo(capa, 'torca-puerta', [0, v0, q.de[0], alto, q.de[0], q.de[1]], X - q.bisagras[0] * k, b0, q.de[0] * k, bh); sePierde(capa, X - 14, b0 - 1, .9 * S + 28, 46, false); sePierde(capa, X - 14, b0 + bh - 45, .9 * S + 28, 46, true); rotulo(capa, X - 2, 19, 'de frente', 'tz-t', der); ['desde', 'arriba'].forEach((q, i) => rotulo(capa, X + .9 * S + 9, 243 + 21 * i, q, 'tz-t', der));
    const g = linea(capa, 0, b0 + bh / 2, 0, Y - G, 'th-guia'), m = circulo(capa, 0, b0 + bh / 2, 9, 'th-marca'), A = cuadritos(capa, .1 * S, CY);
    for (const [a, w] of [[4, 58], [X + .9 * S + 8, 48]]) recta(capa, a, Y - 14, w, 28, 'th-pared'); recta(capa, X, Y - G, .9 * S, 2 * G, 'th-hoja', { rx: 2 }); circulo(capa, X, Y, 7, 'th-bisagra');
    const f = flecha(capa, 'tz-flecha', 17), n = rotulo(capa, 0, 0, '', ACENTO, der), c = cota(capa, { dy: -8, letra: 'fg-t' });
    return {
      pinta: ({ d }) => { const x = X + d * S, F = 18 / d, h = F / 10 * CY; pon(g, { x1: r1(x), x2: r1(x) }); pon(m, { cx: r1(x) }); A(X, Y + G, d * S, h); f(x, Y + G, x, Y + G + h); escribe(n, `${num(18 / r2(d), 0)} N`); pon(n, { x: r1(x + 21), y: r1(Y + G + h) }); c(X, Y - 19, x, Y - 19, `${num(d, 2)} m`); },
      asas: [{ nombre: 'Dónde jalas la puerta', en: ({ d }) => [X + d * S, Y + G + 90 / d * CY / 100 + 6], ...TOMA, zona: { x: -26, y: -48, width: 52, height: 96 }, dicho: ({ d }) => `a ${num(d, 2)} metros de las bisagras: ${num(18 / d, 0)} newtons`, mueve: (e, x) => ({ d: imana(clamp(r2((x - X) / S), .2, .9), LISTA, .016) }), pasa: (e, z) => ({ d: clamp(r2(e.d + .05 * Math.sign(z)), .2, .9) }) }]
    };
  },
  dice: ({ d }) => ({ d: `${num(d, 2)} m`, f: `${num(18 / d, 0)} N` }),
  todos: () => [{ d: .9 }, { d: .22 }],
  guion: { de: e => e.d, pone: v => ({ d: v }), pasos: [[.9, 10, 1600], [.45, 2200, 1400], [.3, 1500, 10]] }
});
// Jalada hacia sus bisagras: la línea de la fuerza pasa por el eje, así que no la hace girar por más grande que sea.
const bisagras = con({ t: YA }, { t: 4 }, {
  caja: () => [0, 0, 430, 520],
  arma: capa => {
    const q = IL['torca-puerta'], k = 500 / q.de[1], x = 74, X = x + q.manija[0] * k - 16, Y = 10 + q.manija[1] * k; linea(capa, x + 2, 0, x + 2, 520, 'th-guia th-guia--fuerte'); ilustra(capa, 'torca-puerta', x, 10, q.de[0] * k); linea(capa, 14, Y, X, Y, 'th-linea'); const m = grupo(capa, 0, 0, 'th-madera'), f = sobre(m, 'tz-flecha', 20), n = rotulo(m, 0, Y - 20, 'F', `${ACENTO} th-t--papel`);
    return { pinta: ({ t }) => { const L = mezcla(54, 196, va(t, 1, 3.4)) * (1 - va(t, 5.6, 6.3)) + 54 * va(t, 5.6, 6.3); f(X, Y, X - L, Y); pon(n, { x: r1(X - L / 2 + 8) }); }, corre: vuelve(6.6) };
  }
});

/* ---------- El sentido ----------
   La llave de la izquierda gira contra las manecillas; la de la derecha, con ellas y a su mismo paso. */
const SE = { X: [156, 470, 784], Y: 160, YR: 160, L: 122, F: 72, R: 138, VUELTA: 16 }, SC = { ...SE, X: [150, 300, 450], Y: 440, YR: 144 };   // en un celular, el reloj va arriba
const sentido = con({ t: 0 }, { t: 1.4 }, {
  caja: modo => modo === 'cel' ? [0, 0, 600, 664] : [0, 0, 940, 362],
  arma: (capa, e0, modo) => {
    const cel = modo === 'cel', { X, Y, YR, L, F, R, VUELTA } = cel ? SC : SE, q = IL['torca-reloj'], k = R / q.r; ilustra(capa, 'torca-reloj', X[1] - q.c[0] * k, YR - q.c[1] * k, q.de[0] * k); const H = [[60, 5.5], [92, 4]].map(([l, w]) => traza(capa, `M${-w} 14L${-w * .7} ${-l}L0 ${-l - 9}L${w * .7} ${-l}L${w} 14Z`, 'th-manecilla')); circulo(capa, X[1], YR, 7, 'th-manecilla');
    const G = [0, 2].map((i, j) => { circulo(capa, X[i], Y, Math.hypot(L, F) + 2, 'th-vuelta'); const g = grupo(capa); llave(g, 0, 0, L, .24); circulo(g, 0, 0, 4, 'th-eje'); flecha(g, `tz-flecha ${j ? GRIS : ''}`, 17)(L - 6, 0, L - 6, j ? F : -F); const n = [j ? 'con las manecillas' : 'contra las manecillas', j ? 'τ < 0' : 'τ > 0']; (cel ? n : [n.join(': ')]).forEach((x, l) => rotulo(capa, X[i], cel ? 620 + 32 * l : 344, x, j ? 'th-t--otra' : ACENTO)); return { g, x: X[i], s: j ? 1 : -1 }; });
    return { pinta: ({ t }) => { const a = 360 * t / VUELTA; G.forEach(({ g, x, s }) => lleva(g, x, Y, s * a)); lleva(H[1], X[1], YR, 90 + a); lleva(H[0], X[1], YR, 97.5 + a / 12); }, corre: ({ t }, seg) => ({ t: (t + seg) % (12 * VUELTA) }) };
  }
});

/* ---------- La fuerza inclinada ----------
   80 N en la punta de una llave de 0.3 m. Sólo hace girar su parte perpendicular, F sen θ: es lo que miden de alto los cuadritos. A 90° son
   24 de 1 N·m; a 30°, 12; hacia el eje, ninguno. */
const INC = { X: 72, Y: 262, L: 384, N: 2.5 };
const inclina = con({ a: 90, F: 80 }, {}, {
  caja: (modo, { ver: v }) => v === 'caso' ? [18, 8, 492, 322] : [0, 26, 560, 312],
  arma: (capa, e0) => {
    const { X, Y, L, N } = INC, P = X + L, caso = e0.ver === 'caso', A = cuadritos(capa, L / 6, 20 * N); llave(capa, X, Y, L); circulo(capa, X, Y, 4.5, 'th-eje');
    const arco = traza(capa, null, 'th-arco'), na = rotulo(capa, 0, 0, 'θ', caso ? 'th-t--caso' : 'fg-t'), raya = traza(capa, null, 'th-linea'), f = sobre(capa, `tz-flecha ${GRIS}`, 18), g = sobre(capa, 'tz-flecha', 18), nf = rotulo(capa, 0, 0, caso ? '80 N' : 'F', caso ? 'th-t--caso' : 'fg-t'), ng = caso ? null : rotulo(capa, P + 12, 0, 'F sen θ', ACENTO, der);
    return {
      pinta: ({ a, F }) => {
        const r = a / GR, l = F * N, x = P - l * Math.cos(r), y = Y - l * Math.sin(r), h = l * Math.sin(r); A(X, Y, L, -h); f(P, Y, x, y); g(P, Y, P, y); pon(raya, { d: a < 89 && a > 1 ? `M${r1(x)} ${r1(y)}H${P}` : null });
        pon(nf, { x: r1(x), y: r1(Math.min(y - (caso ? 16 : 14), Y - 40)) }); if (ng) { pon(ng, { y: r1(Y - h / 2 + 7) }); claro(ng, entre(h, 34, 60)); }
        const R = caso ? 74 : 54, si = a > 6 && (a < 88 || caso); ver(arco, si && a < 88); ver(na, si && a > (caso ? 14 : 24)); if (si) { pon(arco, { d: `M${P - R} ${Y}A${R} ${R} 0 0 1 ${r1(P - R * Math.cos(r))} ${r1(Y - R * Math.sin(r))}` }); escribe(na, caso ? `${a}°` : 'θ'); const m = caso ? a < 60 ? 156 : 112 : a < 45 ? 116 : 80, z = a > 88 ? 45 / GR : caso ? 13.5 / GR : (r + Math.asin(27 / m)) / 2; pon(na, { x: r1(P - m * Math.cos(z)), y: r1(Y - m * Math.sin(z) + (caso ? 0 : 5)) }); }
      },
      asas: caso ? [] : [{ nombre: 'Hacia dónde empujas', en: ({ a, F }) => [P - F * N * Math.cos(a / GR), Y - F * N * Math.sin(a / GR)], ...TOMA, zona: { x: -26, y: -26, width: 52, height: 52 }, dicho: ({ a }) => `a ${num(a, 0)} grados de la barra: ${num(24 * Math.sin(a / GR), 1)} newton metro`, mueve: (e, x, y) => ({ a: imana(clamp(Math.round(Math.atan2(Y - y, P - x) * GR), 0, 90), [0, 30, 45, 60, 90], 3) }), pasa: (e, z) => ({ a: clamp(e.a + 5 * Math.sign(z), 0, 90) }) }]
    };
  },
  dice: ({ a }) => ({ s: `sen ${num(a, 0)}° = ${num(Math.sin(a / GR), 2)}` }),
  todos: () => [{ a: 88 }, { a: 90 }],
  guion: { de: e => e.a, pone: v => ({ a: Math.round(v) }), pasos: [[90, 10, 1500], [30, 2800, 2600], [0, 1700, 1700], [60, 2200, 10]] }
});

/* ---------- La torca y el trabajo ----------
   En la torca, la fuerza va atravesada a d; en el trabajo, a lo largo de d. */
const compara = con({ t: YA, de: 'torca' }, { t: 3 }, {
  caja: modo => [0, 0, 330, modo === 'cel' ? 176 : 158],
  arma: (capa, e0, modo) => {
    const letra = modo === 'cel' ? 'fg-t th-t--cel' : 'fg-t', dy = modo === 'cel' ? 40 : 24, AC = modo === 'cel' ? `${ACENTO} th-t--cel` : ACENTO;
    if (e0.de === 'torca') { const X = 52, Y = 92, L = 236; llave(capa, X, Y, L); circulo(capa, X, Y, 3.6, 'th-eje'); sobre(capa, 'tz-flecha', 16)(X + L, Y, X + L, Y - 82); rotulo(capa, X + L + 11, Y - 56, 'F', AC, der); cota(capa, { dy, letra })(X, Y + 38, X + L, Y + 38, 'd'); return { pinta() {} }; }
    const X = 30, D = 168, W = 74, P = 106; linea(capa, 0, P, 330, P, 'fg-eje'); recta(capa, X, P - W, W, W, 'th-antes', { rx: 3 }); cota(capa, { dy, letra })(X, P + 24, X + D, P + 24, 'd'); const g = grupo(capa); ilustra(g, 'trabajo-caja', 0, 0, W); const f = sobre(capa, 'tz-flecha', 16), n = rotulo(capa, 0, P - W / 2 - 14, 'F', AC);
    return { pinta: ({ t }) => { const o = seVe(t, 6), x = X + D * va(t, 1, 3.6); lleva(g, x, P - W); claro(g, o); f(x + W / 2, P - W / 2, x + W / 2 + 82, P - W / 2); f.ver(o); claro(n, o); pon(n, { x: r1(x + W + 26) }); }, corre: vuelve(6) };
  }
});

/* ---------- El equilibrio ----------
   Quieta, avanzando siempre igual de rápido o girando siempre al mismo ritmo: en los tres casos no hay aceleración. */
const equilibrio = con({ t: 0, de: 'maceta' }, { t: .2 }, {
  caja: () => [0, 0, 320, 268],
  arma: (capa, e0) => {
    if (e0.de === 'maceta') { const q = IL['energia-maceta'], k = .46, X = 160, y0 = 34; viga(capa, 70, 4, 180); traza(capa, `M${X} 18V24C${X + 9} 24 ${X + 9} ${y0 + 3} ${X} ${y0 + 3}C${X - 6} ${y0 + 3} ${X - 7} ${y0} ${X - 7} ${y0 - 4}`, 'th-gancho'); ilustra(capa, 'energia-maceta', X - q.argolla[0] * k, y0 - (q.argolla[1] - 14) * k, q.de[0] * k); const y = y0 + (q.barro - 12) * k + 60; sobre(capa, 'tz-flecha', 16)(X, y, X, y - 76); sobre(capa, `tz-flecha ${GRIS}`, 16)(X, y, X, y + 76); circulo(capa, X, y, 5, 'th-eje'); return { pinta() {} }; }
    if (e0.de === 'rueda') { const q = IL['torca-rueda'], R = 104, k = R / q.r; linea(capa, 60, 258, 260, 258, 'fg-eje'); traza(capa, 'M160 112L112 256M160 112L208 256', 'th-pata'); const g = grupo(capa); ilustra(g, 'torca-rueda', -q.c[0] * k, -q.c[1] * k, q.de[0] * k); circulo(capa, 160, 112, 5, 'th-bisagra'); return { pinta: ({ t }) => lleva(g, 160, 112, -72 * t), corre: ({ t }, seg) => ({ t: (t + seg) % 60 }) }; }
    const S = 44, W = 320, P = 204, V = 74, LARGO = W + 230, G = escena(capa, W, 40, 250); linea(G, 0, P, W, P, 'fg-eje'); for (let x = 20; x < W; x += 56) recta(G, x, P + 14, 28, 5, 'th-raya'); const c = cocheLado(G, S), f = flecha(G, `tz-flecha ${GRIS}`, 15), n = rotulo(G, 0, P - 104, 'v', 'th-t--otra'); cortinas(G, W, 40, 250, 30);
    return { pinta: ({ t }) => { const x = -115 + (260 + V * t) % LARGO; c.pon(x, P, V * t / S); f(x - 34, P - 90, x + 34, P - 90); pon(n, { x: r1(x) }); const o = entre(x, 44, 70) * (1 - entre(x, 250, 276)); claro(n, o); claro(f.g, o); }, corre: ({ t }, seg) => ({ t: (t + seg) % (LARGO / V * 40) }) };
  }
});

/* ---------- El sube y baja ----------
   A escala: 178 unidades por metro. La tabla gira con su torca de verdad: I θ″ = 10(m₂d₂ − m₁d₁) cos θ − 400 θ − c θ′, con θ positivo cuando baja
   Luis. Los 400 N·m por radián son del resorte que traen los sube y baja de los parques: por eso, cuando las torcas se igualan, se nivela sola.
   La detienen los pies de quien baja, al llegar al piso. Abajo, cada cuadrito es de 0.5 m × 100 N = 50 N·m: a 2 m con 300 N son 12, y a 1.5 m
   con 400 N, otros 12. */
const BA = { S: 178, AX: 440, AY: 166, ALTO: 89, K: .364, G: 8, CX: 89, CY: 19, CUELGA: [48.2, 61], Y1: 264, RES: 400, W: 880 };
// En un celular, la misma tabla con el metro más corto: así las letras no se achican.
const BC = { ...BA, S: 104, AX: 300, CX: 52, W: 600 }; let BM = matchMedia('(max-width: 40rem)').matches && !document.documentElement.hasAttribute('data-proyeccion') ? BC : BA;
const topes = (d1, d2) => [-Math.asin((BA.ALTO - BA.G - BA.CUELGA[0]) / (d1 * BM.S)), Math.asin((BA.ALTO - BA.G - BA.CUELGA[1] + 14) / (d2 * BM.S))];
const balancin = {
  ...con({ m1: 30, d1: 2, m2: 40, d: 2.1, a: .11, w: 0, ver: 'letras', L: 4.7 }, { a: 0, w: 0 }, {
  caja: (modo, { ver: v }) => [0, 0, (modo === 'cel' ? BC : BA).W, v === 'apoyo' ? 262 : v === 'ejemplo' ? 318 : 386],
  arma: (capa, e0, modo) => {
    BM = modo === 'cel' ? BC : BA; const { S, AX, AY, ALTO, K, G, CX, CY, Y1, W } = BM, P = AY + ALTO, q = e0.ver, letras = q === 'letras', celdas = letras || q === 'numeros', w = e0.L * S, ap = IL['torca-apoyo'], ka = ALTO / (ap.suelo[1] - ap.eje[1]);
    linea(capa, 8, P, W - 8, P, 'fg-eje'); const X1 = AX - e0.d1 * S, P1 = 10 * e0.m1, P2 = 10 * e0.m2; let A, C, f2, n2, t2, c2, g2;
    if (celdas) {
      linea(capa, AX, P, AX, Y1 + 94, 'th-guia'); linea(capa, X1, P - 40, X1, Y1 + 94, 'th-guia'); g2 = linea(capa, 0, P - 40, 0, Y1 + 94, 'th-guia'); A = cuadritos(capa, CX, CY); C = cuadritos(capa, CX, CY, 'th-area--otra'); A(AX, Y1, X1 - AX, P1 / 100 * CY);
      flecha(capa, 'tz-flecha', 16)(X1, Y1, X1, Y1 + P1 / 100 * CY); rotulo(capa, X1 - 10, Y1 + 36, letras ? 'P_1' : `${P1} N`, ACENTO, izq); rotulo(capa, (X1 + AX) / 2, Y1 + P1 / 200 * CY + 7, letras ? 'P_1d_1' : `${num(P1 * e0.d1, 0)} N·m`, `${ACENTO} th-t--dentro`); cota(capa, { dy: 25, letra: 'fg-t' })(X1, Y1 + 88, AX, Y1 + 88, letras ? 'd_1' : `${num(e0.d1, 2)} m`);
      f2 = flecha(capa, `tz-flecha ${GRIS}`, 16); n2 = rotulo(capa, 0, Y1 + 36, letras ? 'P_2' : `${P2} N`, 'th-t--otra', der); t2 = rotulo(capa, 0, Y1 + P2 / 200 * CY + 7, letras ? 'P_2d_2' : '', 'th-t--otra th-t--dentro'); c2 = cota(capa, { dy: 25, letra: 'fg-t' });
    }
    const T = grupo(capa); ilustra(T, 'torca-tabla', -w / 2, -G, w, 2 * G); const ninos = [['torca-ana', -e0.d1], ['torca-luis', 0]].map(([n, d]) => { const i = IL[n], g = grupo(T, d * S, -G); ilustra(g, n, -i.asiento[0] * K, -i.asiento[1] * K, i.de[0] * K); return g; }); ilustra(capa, 'torca-apoyo', AX - ap.eje[0] * ka, AY - ap.eje[1] * ka, ap.de[0] * ka);
    if (q === 'apoyo') { const e = .2, x2 = AX + e0.d * S; sobre(capa, `tz-flecha ${GRIS}`, 17)(X1, AY + G, X1, AY + G + P1 * e); sobre(capa, `tz-flecha ${GRIS}`, 17)(x2, AY + G, x2, AY + G + P2 * e); rotulo(capa, X1 - 12, AY + 52, `${P1} N`, 'fg-t', izq); rotulo(capa, x2 + 12, AY + 62, `${P2} N`, 'fg-t', der); const y = AY - G - 2; sobre(capa, 'tz-flecha', 21)(AX, y, AX, y - (P1 + P2) * e); rotulo(capa, AX + 16, y - 78, `N = ${P1 + P2} N`, `${ACENTO} th-t--grande`, der); }
    if (q === 'ejemplo') { const x2 = AX + e0.d * S; for (const x of [X1, AX, x2]) linea(capa, x, P - 30, x, P + 32, 'th-guia'); cota(capa, { dy: 28, letra: ACENTO })(X1, P + 24, AX, P + 24, '2 m'); cota(capa, { dy: 28, letra: ACENTO })(AX, P + 24, x2, P + 24, '¿?'); rotulo(capa, X1 + 56, 60, `Ana, ${e0.m1} kg`, 'fg-t', der); if (modo === 'cel') rotulo(capa, x2 + 46, 40, `Luis, ${e0.m2} kg`, 'fg-t', der); else rotulo(capa, x2 - 74, 40, `Luis, ${e0.m2} kg`, 'fg-t', izq); rotulo(capa, W - 12, AY + 32, 'tabla, 20 kg', 'fg-t', izq); }
    return {
      pinta: ({ d, a }) => { lleva(T, AX, AY, a * GR); lleva(ninos[1], d * S, -G); if (!celdas) return; const x = AX + d * S; C(AX, Y1, d * S, P2 / 100 * CY); f2(x, Y1, x, Y1 + P2 / 100 * CY); pon(n2, { x: r1(x + 11) }); pon(g2, { x1: r1(x), x2: r1(x) }); if (!letras) escribe(t2, `${num(P2 * d, 0)} N·m`); pon(t2, { x: r1((x + AX) / 2) }); c2(AX, Y1 + 88, x, Y1 + 88, letras ? 'd_2' : `${num(d, 2)} m`); },
      ...(celdas ? {
        corre: ({ m1, d1, m2, d, a, w, L }, seg) => { const n = Math.max(1, Math.round(seg * 240)), h = seg / n, I = m1 * d1 * d1 + m2 * d * d + 20 * L * L / 12, c = 1.5 * Math.sqrt(BA.RES * I), [lo, hi] = topes(d1, d), a0 = a, w0 = w; for (let i = 0; i < n; i++) { w += h * (10 * (m2 * d - m1 * d1) * Math.cos(a) - BA.RES * a - c * w) / I; a += h * w; if (a > hi) { a = hi; w = 0; } if (a < lo) { a = lo; w = 0; } } return Math.abs(a - a0) < 1e-6 && Math.abs(w) < 1e-4 && Math.abs(w0) < 1e-4 ? null : { a, w }; },
        asas: [{ nombre: 'Dónde se sienta Luis', en: ({ d, a }) => [AX + d * S * Math.cos(a), AY + d * S * Math.sin(a) - 60], ...TOMA, zona: { x: -66, y: -90, width: 116, height: 200 }, dicho: ({ d, m2, m1, d1 }) => `Luis a ${num(d, 2)} metros del apoyo: ${num(10 * m2 * d, 0)} newton metro, contra ${num(10 * m1 * d1, 0)}`, mueve: (e, x) => ({ d: imana(clamp(r2((x - AX) / S), .8, 2.2), [e.m1 * e.d1 / e.m2], .035) }), pasa: (e, z) => ({ d: clamp(r2(e.d + .05 * Math.sign(z)), .8, 2.2) }) }]
      } : {})
    };
  } }),
  inicio: o => ({ m1: 30, d1: 2, m2: 40, ver: 'letras', L: 4.7, ...(o.fijo || o.ver && o.ver !== 'letras' || matchMedia('(prefers-reduced-motion: reduce)').matches ? { d: 1.5, a: 0, w: 0 } : { d: 2.1, a: topes(2, 2.1)[1], w: 0 }) }),
  guion: { de: e => e.d, pone: v => ({ d: v }), pasos: [[2.1, 10, 1300], [1.5, 2600, 10]] }
};

/* ---------- El volante ----------
   Dos fuerzas iguales y contrarias, cada una en su orilla: la neta es 0, pero sus dos torcas van hacia el mismo lado. Acompañan al volante. */
const VO = { X: 280, Y: 232, R: 168, F: 108, GIRA: 130, DURA: 10.5 };
const volante = con({ t: YA }, { t: .9 }, {
  caja: () => [0, 0, 560, 464],
  arma: capa => {
    const { X, Y, R, F, GIRA, DURA } = VO, q = IL['torca-volante'], k = R / q.r, L = R - 10, G = grupo(capa), A = [1, -1].map(s => { const c = cuadritos(G, L / 4, F / 3); c(0, 0, s * L, -s * F); return c; }), v = grupo(G); ilustra(v, 'torca-volante', -q.c[0] * k, -q.c[1] * k, q.de[0] * k); const f = [1, -1].map(s => { const n = sobre(G, 'tz-flecha', 20); n(s * L, 0, s * L, -s * F); return n; }), n = [0, 1].map(() => rotulo(capa, 0, 0, 'F', ACENTO)); circulo(capa, X, Y, 5, 'th-eje');
    return {
      pinta: ({ t }) => { const a = -GIRA * (va(t, 1.2, 5) - va(t, 6.4, 9.4)), r = a / GR, o = (1 - va(t, 5.4, 6)) + va(t, 9.7, 10.3); lleva(G, X, Y, a); [1, -1].forEach((s, i) => { f[i].ver(o); claro(A[i].g, o); const u = s * (L + 22), w = -s * F * .62; pon(n[i], { x: r1(X + u * Math.cos(r) - w * Math.sin(r)), y: r1(Y + u * Math.sin(r) + w * Math.cos(r) + 7) }); claro(n[i], o); }); },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- La barra pareja ----------
   Ocho pedazos iguales, con su peso cada uno: juntos, uno tras otro, miden lo que el peso de toda la tabla, y quedan en su centro. */
const TB = { X: 280, Y: 122, W: 488, G: 11, N: 8, F: 25, DURA: 10 };
const tablon = con({ t: YA, L: 4 }, { t: 6 }, {
  caja: () => [0, 0, 560, 346],
  arma: (capa, { L }) => {
    const { X, Y, W, G, N, F, DURA } = TB; viga(capa, X - 90, 4, 180); linea(capa, X, 18, X, Y - G, 'th-cuerda'); ilustra(capa, 'torca-tabla', X - W / 2, Y - G, W, 2 * G); for (const [a, b] of [[X - W / 2, X], [X, X + W / 2]]) cota(capa, { dy: -11, letra: 'fg-t' })(a, Y - 34, b, Y - 34, `${num(L / 2, 1)} m`);
    const P = Array.from({ length: N }, () => flecha(capa, 'tz-flecha th-peso', 14)), f = flecha(capa, 'tz-flecha', 20), n = rotulo(capa, X + 16, Y + G + N * F * .62, 'P', `${ACENTO} th-t--grande`, der);
    return { pinta: ({ t }) => { const u = va(t, 1.6, 4.2), k = va(t, 4.2, 4.8), o = seVe(t, DURA); P.forEach((p, i) => { const x = mezcla(X + W * ((i + .5) / N - .5), X, u), y = Y + G + 2 + mezcla(0, i * F, u); p(x, y, x, y + F); claro(p.g, o * (1 - k)); }); f(X, Y + G + 2, X, Y + G + 2 + N * F); claro(f.g, k * o); claro(n, k * o); }, corre: vuelve(DURA) };
  }
});

/* ---------- Los dos apoyos ----------
   Una tabla de 3 m y 200 N, con una caja de 600 N a d del apoyo izquierdo: con las torcas desde ahí, N_der × 3 = 600 d + 200 × 1.5. Las cuatro
   flechas van a la misma escala; las dos de arriba siempre suman 800 N. */
const CA = { S: 226, X: 101, Y: 136, G: 8, F: .165, W: 82, KC: .4, A: 880 }, CC = { ...CA, S: 140, X: 90, A: 600 };
// Los letreros van de 5 en 5 cm: así 600 × d + 200 × 1.5 da siempre el triple exacto de lo que carga la derecha.
const cada5 = d => Math.round(d * 20) / 20;
const caballetes = con({ d: 2 }, { d: 1 }, {
  caja: modo => [0, 0, (modo === 'cel' ? CC : CA).A, 350],
  arma: (capa, e0, modo) => {
    const { S, X, Y, G, F, W, KC, A } = modo === 'cel' ? CC : CA, q = IL['torca-caballete'], X2 = X + 3 * S, XC = X + 1.5 * S, P = Y + G + (q.suelo[1] - q.tope[1]) * KC; linea(capa, 8, P, A - 8, P, 'fg-eje'); for (const x of [X, X2]) ilustra(capa, 'torca-caballete', x - q.tope[0] * KC, Y + G - q.tope[1] * KC, q.de[0] * KC); ilustra(capa, 'torca-tabla', X - 34, Y - G, 3 * S + 68, 2 * G);
    const c = grupo(capa); ilustra(c, 'trabajo-caja', -W / 2, -W, W); const p = sobre(capa, `tz-flecha ${GRIS}`, 17), np = rotulo(capa, 0, 0, '600 N', 'fg-t'); sobre(capa, `tz-flecha ${GRIS}`, 14)(XC, Y + G, XC, Y + G + 200 * F); const nt = rotulo(capa, 0, Y + G + 200 * F + 2, '200 N', 'fg-t'); const f = [X, X2].map(() => sobre(capa, 'tz-flecha', 18)), n = [[X - 12, izq], [X2 + 12, der]].map(([x, a]) => rotulo(capa, x, Y - G - 30, '', ACENTO, a)); for (const x of [X, X2]) linea(capa, x, P, x, P + 26, 'th-guia'); const g = linea(capa, 0, Y + G + 600 * F - W / 2, 0, P + 26, 'th-guia'), k = cota(capa, { dy: 27, letra: 'fg-t' });
    return {
      pinta: ({ d }) => { const x = X + d * S, N2 = 200 * d + 100, N1 = 800 - N2; lleva(c, x, Y - G); p(x, Y - G - W / 2, x, Y - G - W / 2 + 600 * F); const s = d < 1.5 ? -1 : 1; pon(np, { x: r1(x + 12 * s), y: r1(Y - G - W / 2 + 600 * F + 8), 'text-anchor': s < 0 ? 'end' : 'start' }); pon(nt, { x: r1(XC - 12 * s), 'text-anchor': s < 0 ? 'start' : 'end' }); [N1, N2].forEach((N, i) => { const u = i ? X2 : X; f[i](u, Y - G, u, Y - G - N * F); escribe(n[i], `${num(i ? 200 * cada5(d) + 100 : 700 - 200 * cada5(d), 0)} N`); }); pon(g, { x1: r1(x), x2: r1(x) }); k(X, P + 18, x, P + 18, `${num(cada5(d), 2)} m`); },
      asas: [{ nombre: 'La caja', en: ({ d }) => [X + d * S, Y - G - W / 2], ...TOMA, zona: { x: -W / 2 - 4, y: -W / 2 - 4, width: W + 8, height: W + 8 }, dicho: ({ d }) => `la caja a ${num(cada5(d), 2)} metros: ${num(700 - 200 * cada5(d), 0)} newtons a la izquierda y ${num(200 * cada5(d) + 100, 0)} a la derecha`, mueve: (e, x) => ({ d: imana(clamp(r2((x - X) / S), .3, 2.7), [.5, 1, 1.5, 2, 2.5], .03) }), pasa: (e, z) => ({ d: clamp(r2(e.d + .1 * Math.sign(z)), .3, 2.7) }) }]
    };
  },
  dice: ({ d }) => ({ x: `${num(cada5(d), 2)} m`, n: num(cada5(d), 2), i: `${num(700 - 200 * cada5(d), 0)} N`, d: `${num(200 * cada5(d) + 100, 0)} N` }),
  todos: () => [{ d: 1 }, { d: 1.55 }],
  guion: { de: e => e.d, pone: v => ({ d: v }), pasos: [[2, 10, 1300], [1, 2600, 10]] }
});

/* ---------- Dos resortes jalados ----------
   blandos: la misma fuerza en un resorte de k chica y en otro con k 8 veces más grande: se estira la octava parte. renglones: uno de 200 N/m,
   0.05 y 0.1 m, con 10 y 20 N. En los dos, el estirón crece junto con la fuerza: x = F/k. */
const DO = {
  blandos: { X: 190, K: .42, R: [{ y: 112, N: 13, r: 27, g: 3.2, x: 144, F: 84, nx: 'x', nf: 'F', s: 'blando: k chica' }, { y: 316, N: 7, r: 23, g: 8, x: 18, F: 84, nx: 'x', nf: 'F', s: 'duro: k grande' }], H: 402, A: [.9, 3.1, .9, 3.1], DURA: 8 },
  renglones: { X: 190, K: .42, R: [{ y: 112, N: 11, r: 25, g: 4.4, x: 80, F: 52, nx: '0.05 m', nf: '10 N', s: '' }, { y: 316, N: 11, r: 25, g: 4.4, x: 160, F: 104, nx: '0.1 m', nf: '20 N', s: '' }], H: 402, A: [.9, 2.3, 2.8, 5], DURA: 11 }
};
const jalados = con({ t: YA, de: 'blandos' }, { t: 6 }, {
  caja: (modo, { de }) => [0, 0, 560, DO[de].H],
  arma: (capa, e0) => {
    const { X, K, R, H, A, DURA } = DO[e0.de], M = 26; linea(capa, X, 14, X, H - 10, 'th-guia');
    const L = R.map(q => { muro(capa, M, q.y - 66, 132); if (q.s) rotulo(capa, M + 10, q.y - 66, q.s, 'tz-t', der); return { ...q, h: mano(capa, K), d: resorte(capa, q.N, q.r, X - M, { g: q.g }), f: flecha(capa, 'tz-flecha', 18), n: rotulo(capa, 0, 0, q.nf, ACENTO), c: cota(capa, { dy: 28, letra: 'fg-t' }) }; });
    return { pinta: ({ t }) => { const fin = va(t, DURA - 1.4, DURA - .3); L.forEach((q, i) => { const u = va(t, A[2 * i], A[2 * i + 1]) * (1 - fin), x = X + q.x * u, y = q.y - 58; lleva(q.h, x, q.y); q.d(M, q.y, x + 5, q.y); q.f(x, y, x + q.F * u, y); pon(q.n, { x: r1(x + q.F * u / 2), y: y - 15 }); claro(q.n, entre(u, .5, .9)); claro(q.c.g, entre(u, .3, .7)); q.c(X, q.y + 58, x, q.y + 58, q.nx); }); }, corre: vuelve(DURA) };
  }
});

/* ---------- La gráfica hecha de resortes ----------
   Cada resorte va a la altura de la fuerza que lo jala: sus puntas quedan en una recta que sale del origen. 200 N/m: 10 N por cada 0.05 m. */
const GF = { M: 74, X: 214, U: 2000, Y: 372, V: 10.2 };
const grafica = con({ F: 0 }, { F: 30 }, {
  caja: () => [0, 0, 560, 430],
  arma: capa => {
    const { M, X, U, Y, V } = GF, x = F => X + F / 200 * U, y = F => Y - V * F; recta(capa, M - 12, y(30) - 34, 12, Y - y(30) + 60, 'th-muro'); linea(capa, M, y(30) - 34, M, Y + 26, 'th-muro__orilla');
    linea(capa, X, Y, x(33), Y, 'fg-eje'); linea(capa, X, Y + 6, X, y(34), 'fg-eje'); for (const F of [10, 20, 30]) { linea(capa, x(F), Y, x(F), Y + 6, 'fg-eje'); rotulo(capa, x(F), Y + 27, num(F / 200, 2), 'fg-t--num'); linea(capa, X, y(F), x(F), y(F), 'fg-reja'); } rotulo(capa, X, Y + 27, '0', 'fg-t--num'); rotulo(capa, x(33), Y + 50, 'x (m)', 'fg-t--eje', izq); rotulo(capa, X + 2, y(34) - 8, 'F', 'fg-t--eje');
    const S = [10, 20, 30].map(F => { const s = resorte(capa, 10, 13, X - M, { g: 3, e: 8 }), n = rotulo(capa, M - 20, y(F) + 7, `${F} N`, 'fg-t', izq); s(M, y(F), x(F), y(F)); return { F, s, n }; }), pend = grupo(capa); traza(pend, `M${x(10)} ${y(10)}H${x(20)}V${y(20)}`, 'th-linea'); rotulo(pend, x(15), y(10) + 26, '0.05 m', 'fg-t'); rotulo(pend, x(20) + 11, y(15) + 7, '10 N', 'fg-t', der);
    const r = linea(capa, X, Y, X, Y, 'th-recta'), s = resorte(capa, 10, 13, X - M, { g: 3, e: 8 }), P = S.map(({ F }) => circulo(capa, x(F), y(F), 6, 'th-punto'));
    return {
      pinta: ({ F }) => { s(M, y(F), x(F), y(F)); pon(r, { x2: r1(x(F)), y2: r1(y(F)) }); S.forEach((q, i) => { const o = entre(F, q.F - .4, q.F); claro(q.s.g, .55 * o); claro(q.n, o); claro(P[i], o); }); claro(pend, entre(F, 20, 21.5)); },
      asas: [{ nombre: 'La fuerza que jala el resorte', en: ({ F }) => [x(F), y(F)], r: 11, dicho: ({ F }) => `${num(F, 1)} newtons: se estira ${num(F / 200, 3)} metros`, mueve: (e, u, v) => ({ F: imana(clamp(Math.round((Y - v) / V * 2) / 2, 0, 31), [0, 10, 20, 30], .8) }), pasa: (e, z) => ({ F: clamp(e.F + Math.sign(z), 0, 31) }) }]
    };
  },
  dice: ({ F }) => ({ x: `${num(F / 200, 3)} m`, f: `${num(F, 1)} N` }),
  todos: () => [{ F: 20 }, { F: 27.5 }],
  guion: { de: e => e.F, pone: v => ({ F: v }), pasos: [[0, 10, 700], [10, 1500, 900], [20, 1500, 1500], [30, 1500, 10]] }
});

/* ---------- El resorte jala de regreso ----------
   Estirado, jala hacia la izquierda; comprimido, empuja hacia la derecha: la flecha llega siempre a donde descansa. */
const RG = { M: 26, X: 240, U: 78, Y: 168, K: .47, FY: 52 };
const regresa = con({ n: 1.7 }, { n: 1.7 }, {
  caja: () => [0, 0, 560, 306],
  arma: capa => {
    const { M, X, U, Y, K, FY } = RG; muro(capa, M, Y - 74, 148); linea(capa, X, 18, X, 262, 'th-guia'); rotulo(capa, X, 290, 'x = 0', 'fg-t'); const g = linea(capa, 0, FY, 0, 262, 'th-guia'), h = mano(capa, K), s = resorte(capa, 11, 25, X - M), f = traza(capa, null, 'th-f'), n1 = rotulo(capa, 0, FY - 27, 'F', ACENTO), n2 = rotulo(capa, 0, 290, '', 'fg-t');
    return {
      pinta: ({ n }) => { const x = X + U * n, L = U * n, o = entre(Math.abs(n), .12, .3); lleva(h, x, Y); s(M, Y, x + 5, Y); pon(g, { x1: r1(x), x2: r1(x) }); claro(g, o); pon(f, { d: Math.abs(L) > 3 ? gruesa(x, FY, -L, 42) : null }); pon(n1, { x: r1(x - L / 2) }); claro(n1, o); escribe(n2, n > 0 ? 'x > 0' : 'x < 0'); pon(n2, { x: r1(x) }); claro(n2, entre(Math.abs(n), .8, 1)); },
      asas: [{ nombre: 'La punta del resorte', en: ({ n }) => [X + U * n, Y], ...TOMA, zona: { x: -12, y: -56, width: 176, height: 112 }, dicho: ({ n }) => n > .05 ? 'estirado: jala hacia la izquierda' : n < -.05 ? 'comprimido: empuja hacia la derecha' : 'en su largo natural: no jala', mueve: (e, x) => ({ n: imana(clamp(r2((x - X) / U), -1.15, 1.9), [0], .08) }), pasa: (e, z) => ({ n: clamp(r2(e.n + .1 * Math.sign(z)), -1.15, 1.9) }) }]
    };
  },
  dice: ({ n }) => ({ x: n > .05 ? 'x > 0' : n < -.05 ? 'x < 0' : 'x = 0', f: n > .05 ? 'F < 0' : n < -.05 ? 'F > 0' : 'F = 0' }),
  todos: () => [{ n: 1 }],
  guion: { de: e => e.n, pone: v => ({ n: v }), pasos: [[1.7, 10, 1700], [-1.1, 2800, 2000], [1.7, 2800, 10]] }
});

/* ---------- La pesa que cuelga ----------
   Se cuelga una pesa de 400 g en un resorte de 40 N/m: baja, sube y se calma en x = 0.1 m, donde kx = mg = 4 N. Va 3 veces más despacio. A un
   lado, el dinamómetro con su resorte a la vista: 2 kg, 20 N. */
const vaiven = (m, k, c, dura) => { const L = []; let x = 0, v = 0; for (let i = 0; i <= dura * 60; i++) { L.push(x); for (let j = 0; j < 8; j++) { const h = 1 / 60 / 3 / 8; v += h * (10 - (k * x + c * v) / m); x += h * v; } } return L; };
const PE = { X: 140, Y0: 112, CM: 9.4, K: .43, F: 84, DURA: 9, VA: vaiven(.4, 40, 2.2, 9) };
function dinamometro(p, x, y, alto, n, masa) {
  const K = alto / 1534, g = crea('g', { transform: `translate(${r2(x - 228 * K)} ${r2(y)}) scale(${K.toFixed(5)})` }, p), en = v => 352 + v * 17.6, a = en(n), V = 16; crea('image', { href: './img/energia-dinamometro.webp', width: 460, height: 1534 }, g);
  traza(g, 'M168 324V336' + Array.from({ length: V }, (_, i) => `L${i % 2 ? 157 : 179} ${r2(336 + (a - 350) * (i + .5) / V)}`).join('') + `L168 ${a - 14}V831`, 'th-dina__resorte');
  for (let i = 0; i <= 25; i++) linea(g, i % 5 ? 213 : 203, en(i), 230, en(i), i % 5 ? 'th-dina__raya' : 'th-dina__raya th-dina__raya--cinco'); for (let i = 0; i <= 25; i += 5) crea('text', { x: 270, y: en(i) + 17, class: 'th-dina__numero', 'text-anchor': 'middle' }, g).textContent = i;
  traza(g, `M150 ${a - 9}H181L201 ${a}L181 ${a + 9}H150Z`, 'th-dina__aguja'); crea('text', { x: 229, y: 1414, class: 'th-dina__masa', 'text-anchor': 'middle' }, g).textContent = masa; return { aguja: y + a * K, derecha: x + 232 * K };
}
const pesa = con({ t: 0 }, { t: PE.DURA }, {
  caja: () => [0, 0, 560, 486],
  arma: capa => {
    const { X, Y0, CM, K, F, VA } = PE, q = IL['torca-pesa'], y1 = Y0 + 10 * CM, c = (q.base[1] * .62 - q.cuelga[1]) * K; viga(capa, 54, 4, 172); viga(capa, 350, 4, 172); linea(capa, 40, Y0, X + 60, Y0, 'th-guia'); linea(capa, 40, y1, X + 60, y1, 'th-guia'); cota(capa, { lado: -1, letra: 'fg-t' })(66, Y0, 66, y1, 'x');
    const d = dinamometro(capa, 436, 14, 462, 20, '2 kg'); rotulo(capa, d.derecha + 8, d.aguja + 7, '20 N', ACENTO, { 'text-anchor': 'start' }); const s = resorte(capa, 12, 17, Y0 - 18, { g: 3.6 }), g = grupo(capa); ilustra(g, 'torca-pesa', -q.cuelga[0] * K, -q.cuelga[1] * K, q.de[0] * K); const f1 = sobre(capa, 'tz-flecha', 18), f2 = sobre(capa, `tz-flecha ${GRIS}`, 18), n1 = rotulo(capa, X + 29, 0, 'kx', ACENTO, der), n2 = rotulo(capa, X + 17, 0, 'mg', 'fg-t', der);
    return { pinta: ({ t }) => { const u = t * 60, i = Math.min(VA.length - 2, Math.floor(u)), x = mezcla(VA[i], VA[i + 1], Math.min(1, u - i)), y = Y0 + x * 100 * CM, m = y + c, l = F * x / .1; s(X, 18, X, y + 4); lleva(g, X, y); f1(X, m, X, m - l); f2(X, m, X, m + F); pon(n1, { y: r1(m - Math.max(l, 40) + 24) }); claro(n1, entre(l, 30, 46)); pon(n2, { y: r1(m + F - 8) }); }, corre: ({ t }, seg) => t >= PE.DURA ? null : { t: Math.min(PE.DURA, t + seg) } };
  }
});

/* ---------- El límite elástico ----------
   Hasta el límite, la recta de siempre: va y regresa por el mismo camino. Si se pasa, el alambre cede: la gráfica se dobla y, al soltar, regresa
   paralela a la recta, pero ya no al origen: el resorte se quedó más largo. */
const LM = { M: 26, X: 176, U: 54, Y: 252, S: 354, K: .4, XL: 2.4, XM: 4.2, DURA: 13 };
LM.F = x => x < LM.XL ? x : LM.XL + .62 * (1 - Math.exp(-(x - LM.XL) / .62)); LM.XP = LM.XM - LM.F(LM.XM);
const limite = con({ t: YA, ver: 'grafica' }, { t: 10.6 }, {
  caja: (modo, { ver: v }) => v === 'antes' ? [0, 0, 560, 288] : [0, 46, 560, 366],
  arma: (capa, e0) => {
    const { M, X, U, Y, S, K, XL, XM, XP, F, DURA } = LM, x = u => X + U * u, y = f => Y - U * f, xp = x(XP);
    if (e0.ver === 'antes') { linea(capa, X, 8, X, 262, 'th-guia'); linea(capa, xp, 150, xp, 262, 'th-guia'); [[70, X, 'nuevo'], [198, xp, 'estirado de más']].forEach(([v, u, s]) => { muro(capa, M, v - 48, 96); resorte(capa, 11, 25, X - M)(M, v, u, v); circulo(capa, u + 7, v, 7, 'th-gaza'); rotulo(capa, u + 26, v + 7, s, 'fg-t', der); }); cota(capa, { dy: 27, letra: ACENTO })(X, 254, xp, 254, ''); return { pinta() {} }; }
    linea(capa, X, Y, 470, Y, 'fg-eje'); linea(capa, X, Y + 6, X, 62, 'fg-eje'); rotulo(capa, 470, Y + 28, 'x', 'fg-t--eje', izq); rotulo(capa, X - 14, 74, 'F', 'fg-t--eje'); const g = linea(capa, 0, 0, 0, S, 'th-guia'), r = traza(capa, null, 'th-recta'), v = traza(capa, null, 'th-vuelve'), m = grupo(capa); circulo(m, x(XL), y(XL), 5.5, 'th-marca'); rotulo(m, x(XL) - 14, y(XL) - 26, 'límite', 'fg-t', izq); rotulo(m, x(XL) - 14, y(XL) - 2, 'elástico', 'fg-t', izq);
    muro(capa, M, S - 56, 112); linea(capa, X, Y, X, S + 50, 'th-guia'); const q = cota(capa, { dy: -9, letra: ACENTO }), ql = rotulo(capa, xp + 12, S - 50, 'más largo', ACENTO, der), h = mano(capa, K), s = resorte(capa, 11, 25, X - M), D = circulo(capa, 0, 0, 8, 'th-punto');
    const en = t => t < 3.8 ? 1.9 * (va(t, 1, 2.3) - va(t, 2.6, 3.8)) : t < 7.6 ? XM * va(t, 4.4, 7.2) : t < DURA - 1.1 ? mezcla(XM, XP, va(t, 7.6, 9)) : XP * (1 - va(t, DURA - 1.1, DURA - .2)), curva = (a, b) => { const P = []; for (let i = 0; i <= 40; i++) { const u = mezcla(a, b, i / 40); P.push([x(u), y(F(u))]); } return camino(...P); };
    return { pinta: ({ t }) => { const u = en(t), regresa = t > 7.6, se = 1 - va(t, DURA - 1.6, DURA - 1.1), f = t > DURA - 1.1 ? 0 : regresa ? F(XM) - (XM - u) : F(u), max = t < 4.4 ? Math.max(u, t > 2.3 ? 1.9 : 0) : regresa ? XM : Math.max(u, 1.9); lleva(h, x(u), S); s(M, S, x(u) + 5, S); pon(D, { cx: r1(x(u)), cy: r1(y(f)) }); pon(g, { x1: r1(x(u)), x2: r1(x(u)), y1: r1(y(f)) }); pon(r, { d: max > .02 ? curva(0, max) : null }); claro(r, se); pon(v, { d: regresa ? `M${r1(x(XM))} ${r1(y(F(XM)))}L${r1(x(Math.max(u, XP)))} ${r1(y(Math.max(f, 0)))}` : null }); claro(v, se); claro(m, va(t, 5.6, 6.2) * se); const k = va(t, 9, 9.6) * se; claro(q.g, k); claro(ql, k); q(X, S - 56, xp, S - 56, ''); }, corre: vuelve(DURA) };
  }
});

/* ---------- La energía ----------
   El triángulo bajo la recta: de base, x, y de alto, kx. La punta del resorte queda abajo de su punto. */
const EN = { M: 26, X: 206, U: 104, V: 112, Y: 268, S: 366, K: .42 };
function triangulo(capa, conResorte) {
  const { M, X, U, V, Y, S, K } = EN, x = n => X + U * n, y = n => Y - V * n; linea(capa, X, Y, x(2.4), Y, 'fg-eje'); linea(capa, X, Y + 6, X, y(2.33), 'fg-eje'); rotulo(capa, X - 14, y(2.33) + 13, 'F', 'fg-t--eje'); const T = traza(capa, null, 'th-tri'), g = linea(capa, 0, 0, 0, 0, 'th-guia'), r = linea(capa, X, Y, X, Y, 'th-recta'); let h, s; if (conResorte) { muro(capa, M, S - 56, 112); linea(capa, X, Y, X, S + 46, 'th-guia'); h = mano(capa, K); s = resorte(capa, 11, 25, X - M); }
  return { x, y, T, pinta: n => { pon(T, { d: n > .02 ? `M${X} ${Y}L${r2(x(n))} ${r2(y(n))}V${Y}Z` : null }); pon(r, { x2: r2(x(n)), y2: r2(y(n)) }); pon(g, { x1: r1(x(n)), x2: r1(x(n)), y1: r1(y(n)), y2: conResorte ? S : Y }); if (conResorte) { lleva(h, x(n), S); s(M, S, x(n) + 5, S); } } };
}
const energia = con({ n: .5 }, { n: 1.6 }, {
  caja: () => [0, 0, 560, 424],
  arma: capa => {
    const { U, V, Y, S } = EN, q = triangulo(capa, true), D = circulo(capa, 0, 0, 7.5, 'th-punto'), e = rotulo(capa, 0, 0, 'E_{pe}', `${ACENTO} th-t--grande`), c = cota(capa, { dy: 25, letra: 'fg-t' }), v = rotulo(capa, 0, 0, 'kx', 'fg-t', der);
    return {
      pinta: ({ n }) => { q.pinta(n); pon(D, { cx: r1(q.x(n)), cy: r1(q.y(n)) }); pon(e, { x: r1(q.x(n * .66)), y: r1(Y - V * n * .2 + 4) }); claro(e, entre(n, .8, 1.05)); c(q.x(0), Y + 20, q.x(n), Y + 20, 'x'); pon(v, { x: r1(q.x(n) + 13), y: r1(Y - V * n / 2 + 7) }); },
      asas: [{ nombre: 'Lo que se estira el resorte', en: ({ n }) => [q.x(n), S], ...TOMA, zona: { x: -12, y: -52, width: 156, height: 104 }, dicho: ({ n }) => `estirado ${num(n, 1)} veces: guarda ${num(n * n, 2)} veces la energía`, mueve: (e, x) => ({ n: clamp(r2((x - EN.X) / U), .1, 2) }), pasa: (e, z) => ({ n: clamp(r2(e.n + .1 * Math.sign(z)), .1, 2) }) }]
    };
  },
  guion: { de: e => e.n, pone: v => ({ n: v }), pasos: [[.5, 10, 900], [2, 2600, 1500], [1.6, 1200, 10]] }
});
// La mitad del rectángulo: el mismo triángulo, volteado media vuelta, lo completa.
const mitad = con({ t: YA }, { t: 4 }, {
  caja: (modo, e) => e.fijo ? [120, 0, 420, 316] : [100, 0, 440, 316],
  arma: (capa, e0) => {
    const { X, U, V, Y } = EN, n = 2, q = triangulo(capa, false); q.pinta(n); const G = grupo(capa), H = traza(G, `M${X} ${Y}L${q.x(n)} ${q.y(n)}V${Y}Z`, 'th-tri th-tri--otra'); void H; circulo(capa, q.x(n), q.y(n), 7, 'th-punto'); cota(capa, { dy: 25, letra: 'fg-t' })(X, Y + 20, q.x(n), Y + 20, 'x'); rotulo(capa, q.x(n) + 13, Y - V + 7, 'kx', 'fg-t', der); rotulo(capa, X + U * 1.38, Y - V * .42, '½kx^2', `${ACENTO} th-t--grande`); if (!e0.fijo) void 0;
    return { pinta: ({ t }) => { const o = va(t, .9, 1.5) * (1 - entre(t, 8.4, 9)), a = 180 * va(t, 1.4, 3.6); pon(G, { transform: `rotate(${r2(a)} ${r2(X + U)} ${r2(Y - V)})` }); claro(G, o); }, corre: vuelve(9) };
  }
});
// Al doble de estirón, la mitad del doble por el doble: en el triángulo grande caben cuatro de los chicos.
const cuatro = con({ t: YA }, { t: 9 }, {
  caja: (modo, e) => e.fijo ? [108, 0, 440, 316] : [0, 0, 560, 424],
  arma: (capa, e0) => {
    const { X, U, V, Y } = EN, q = triangulo(capa, !e0.fijo), { x, y } = q, T = [[[0, 0], [1, 1], [1, 0]], [[1, 0], [2, 1], [2, 0]], [[1, 1], [2, 1], [1, 0]], [[1, 1], [2, 2], [2, 1]]].map((P, i) => { const g = grupo(capa); traza(g, 'M' + P.map(([a, b]) => `${x(a)} ${y(b)}`).join('L') + 'Z', `th-cuarto${i ? '' : ' th-cuarto--uno'}`); const cx = P.reduce((s, p) => s + p[0], 0) / 3, cy = P.reduce((s, p) => s + p[1], 0) / 3; rotulo(g, x(cx) + (i === 2 ? -2 : 3), y(cy) + 8, i + 1, `${ACENTO} th-t--dentro`); return g; });
    for (const n of [1, 2]) { linea(capa, X, y(n), x(n), y(n), 'th-guia'); rotulo(capa, X - 9, y(n) + 7, n === 1 ? '10 N' : '20 N', 'fg-t', izq); } const N = [1, 2].map(n => rotulo(capa, x(n), Y + 28, n === 1 ? '0.05 m' : '0.1 m', 'fg-t')), D = circulo(capa, 0, 0, 7.5, 'th-punto'); void N;
    return { pinta: ({ t }) => { const fin = va(t, 12, 13), n = (va(t, .8, 2.4) + va(t, 4, 6)) * (1 - fin), o = 1 - entre(t, 11.6, 12); q.pinta(n); pon(D, { cx: r1(x(n)), cy: r1(y(n)) }); T.forEach((g, i) => claro(g, va(t, i ? 6.1 + .7 * (i - 1) : 2.5, i ? 6.6 + .7 * (i - 1) : 3) * o)); }, corre: vuelve(13.4) };
  }
});

/* ---------- La canica ----------
   200 N/m comprimido 5 cm: ½ × 200 × 0.05² = 0.25 J, para una canica de 20 g. Mientras la empuja, y = 0.049(1 − cos 100t); sale a 4.9 m/s y sube
   hasta 1.25 m de donde salió. Sin pérdidas, regresa y lo vuelve a comprimir igual. Va 3.4 veces más despacio; la canica va más grande. */
const CN = { X: 150, S: 340, P: 514, R: 8, LUPA: [404, 356, 126], Z: 1700, QUIETA: 2, LENTO: 3.4, k: 200, m: .02, x: .05 };
CN.A = CN.x - CN.m * 10 / CN.k; CN.w = Math.sqrt(CN.k / CN.m); CN.TC = Math.acos(1 - CN.x / CN.A) / CN.w; CN.v0 = CN.A * CN.w * Math.sin(CN.w * CN.TC); CN.TV = CN.v0 / 10; CN.DURA = CN.QUIETA + 2 * (CN.TC + CN.TV) * CN.LENTO;
const vuela = t => { let s = Math.max(0, (t - CN.QUIETA) / CN.LENTO); const M = CN.TC + CN.TV; if (s > M) s = Math.max(0, 2 * M - s); if (s <= CN.TC) return [CN.A * (1 - Math.cos(CN.w * s)), CN.A * CN.w * Math.sin(CN.w * s)]; const u = s - CN.TC; return [CN.x + CN.v0 * u - 5 * u * u, CN.v0 - 10 * u]; };
const canica = con({ t: 0 }, { t: CN.QUIETA + (CN.TC + CN.TV) * CN.LENTO }, {
  caja: () => [0, 0, 560, 532],
  arma: capa => {
    const { X, S, P, R, LUPA: [ux, uy, UR], Z, k, m, x: C } = CN, q = IL['fluidos-canica'], L0 = .1, yc = P - 6 - (L0 - C) * S - R, y1 = yc - 1.25 * S;
    linea(capa, 14, P, 250, P, 'fg-eje'); for (const y of [yc, y1]) linea(capa, X - 66, y, X + 26, y, 'th-guia'); cota(capa, { lado: -1, letra: ACENTO })(X - 48, y1, X - 48, yc, '1.25 m');
    const tubo = (p, x, y, w, h, g) => { traza(p, `M${x - w} ${y - h}V${y}H${x + w}V${y - h}`, 'th-tubo', { style: `stroke-width:${g}px` }); }, bola = (p, r) => { const g = grupo(p); ilustra(g, 'fluidos-canica', -q.centro[0] * r / 57, -q.centro[1] * r / 57, q.de[0] * r / 57); return g; };
    tubo(capa, X, P - 3, R + 4, .15 * S, 3); const s1 = resorte(capa, 7, 5.6, L0 * S, { g: 1.7, e: 2 }), b1 = bola(capa, R);
    // la lupa, con sus dos guías por fuera del círculo
    const my = P - 30, d = Math.hypot(X - ux, my - uy), b = Math.atan2(my - uy, X - ux), a = Math.acos(UR / d), en = z => `${r1(ux + UR * Math.cos(b + z * a))} ${r1(uy + UR * Math.sin(b + z * a))}`, id = unico('th-lupa'); circulo(crea('clipPath', { id }, crea('defs', {}, capa)), ux, uy, UR); traza(capa, `M${en(-1)}L${X + 13} ${my}L${en(1)}`, 'th-lupa__guia'); circulo(capa, ux, uy, UR, 'th-lupa'); const G = crea('g', { 'clip-path': `url(#${id})` }, capa), base = uy + 104, r = .0125 * Z;
    tubo(G, ux - 16, base + 8, r + 8, .13 * Z, 7); for (const y of [base - L0 * Z, base - (L0 - C) * Z]) linea(G, ux - 16, y, ux + 60, y, 'th-guia'); cota(G, { letra: ACENTO, dx: 10 })(ux + 46, base - L0 * Z, ux + 46, base - (L0 - C) * Z, '5 cm'); const s2 = resorte(G, 7, r + 1, L0 * Z, { g: 6, e: 5 }), b2 = bola(G, r); circulo(capa, ux, uy, UR, 'th-lupa__orilla');
    rotulo(capa, 234, 60, '0.25 J, siempre', 'fg-t', der); const B = barra(capa, 3, 46, 20), v = flecha(capa, `tz-flecha ${GRIS}`, 14);
    return {
      pinta: ({ t }) => { const [h, u] = vuela(t), c = Math.max(0, C - h), y = yc - h * S, w = 310 / .25, y2 = base - (L0 - c) * Z; lleva(b1, X, y); s1(X, P - 5, X, P - 6 - (L0 - c) * S); lleva(b2, ux - 16, base - (L0 - C) * Z - r - h * Z); s2(ux - 16, base + 5, ux - 16, y2); B(234, 76, [[.5 * k * c * c * w, 'a', 'elástica'], [.5 * m * u * u * w, 'b', 'cinética'], [m * 10 * h * w, 'e', 'potencial']]); const l = u * 13 * (t > CN.QUIETA + (CN.TC + CN.TV) * CN.LENTO ? -1 : 1); v(X + 24, y, X + 24, h > .06 && Math.abs(l) > 20 ? y - l : y); },
      corre: vuelve(CN.DURA)
    };
  }
});

/* ---------- La integral ----------
   El área bajo una curva, en tiritas cada vez más delgadas: cada una mide de alto lo que la curva en su centro. */
const IN = { X: 62, Y: 356, W: 460, H: 300, N: [5, 10, 20, 40], f: u => .32 * u + .68 * u ** 2.6, DURA: 13 };
const integral = con({ t: YA }, { t: 10.6 }, {
  caja: () => [0, 0, 560, 412],
  arma: capa => {
    const { X, Y, W, H, N, f, DURA } = IN, P = Array.from({ length: 81 }, (_, i) => [X + W * i / 80, Y - H * f(i / 80)]), G = N.map(n => { const g = grupo(capa); for (let i = 0; i < n; i++) { const h = H * f((i + .5) / n); recta(g, r2(X + W * i / n), r2(Y - h), r2(W / n), r2(h), 'th-tira', { style: `stroke-width:${n > 20 ? 1 : 1.8}px` }); } return g; }), T = traza(capa, `${camino(...P)}V${Y}Z`, 'th-tri'); linea(capa, X, Y, X + W + 14, Y, 'fg-eje'); linea(capa, X, Y + 6, X, Y - H - 26, 'fg-eje'); traza(capa, camino(...P), 'th-recta'); rotulo(capa, X + W + 14, Y + 30, 'x', 'fg-t--eje', izq); rotulo(capa, X - 16, Y - H - 12, 'F', 'fg-t--eje'); const n = rotulo(capa, X + 24, Y - H + 22, '', 'fg-t', der);
    return { pinta: ({ t }) => { const o = 1 - entre(t, DURA - .5, DURA), i = Math.min(4, Math.floor(Math.max(0, t - .4) / 2.1)), u = t < .4 ? 1 : entre(t - .4 - 2.1 * i, 0, .5); G.forEach((g, j) => claro(g, (j === i ? (i ? u : 1) : j === i - 1 ? 1 - u : 0) * o)); claro(T, (i === 4 ? u : 0) * o); escribe(n, i < 4 ? `${N[i]} tiritas` : 'la integral'); claro(n, o); }, corre: vuelve(DURA) };
  }
});

/* ---------- Las trampas y el ejemplo ----------
   regla: de 12 a 15 cm, x = 3 cm. fruta: 50 N/m estirado 4 cm jala con 2 N, lo que pesa una manzana de 200 g; 200 N es lo que pesa un garrafón de
   20 litros, y los dos van a la misma escala. ejemplo: 5 N estiran 4 cm; 15 N, 12 cm. */
const regla = {
  ...con({}, {}, {
  caja: () => [0, 0, 560, 312],
  arma: capa => {
    const M = 48, C = 30, a = M + 12 * C, b = M + 15 * C; for (const x of [a, b]) linea(capa, x, 20, x, 236, 'th-guia'); [[62, a], [150, b]].forEach(([y, x]) => { muro(capa, M, y - 40, 80); resorte(capa, 15, 21, 12 * C, { g: 4 })(M, y, x, y); circulo(capa, x + 7, y, 7, 'th-gaza'); }); cota(capa, { dy: -10, letra: ACENTO })(a, 214, b, 214, '3 cm');
    recta(capa, M - 14, 236, 17 * C + 10, 46, 'th-regla', { rx: 2 }); for (let i = 0; i <= 16; i++) { linea(capa, M + i * C, 236, M + i * C, i % 5 ? 247 : 254, 'th-regla__marca'); if (i % 5 === 0 || i === 12) rotulo(capa, M + i * C, 274, i, 'fg-t--num th-t--regla'); } rotulo(capa, M + 16.35 * C, 306, 'cm', 'fg-t--num');
    return { pinta() {} };
  } })
};
const fruta = con({}, {}, {
  caja: () => [0, 0, 560, 486],
  arma: capa => {
    const E = 7.6, X = 150, Y0 = 18 + 12 * E, Y1 = Y0 + 4 * E, P = 440, m = IL['gravitacion-manzana'], k = 7.6 * E / m.de[0], g = IL['torca-garrafon'], h = 50 * E; viga(capa, 70, 4, 160); resorte(capa, 10, 14, Y0 - 18, { g: 3 })(X, 18, X, Y1); linea(capa, X, Y1, X, Y1 + 16 + m.rabo[1] * k * .4, 'th-cuerda'); ilustra(capa, 'gravitacion-manzana', X - m.rabo[0] * k, Y1 + 14, m.de[0] * k); for (const y of [Y0, Y1]) linea(capa, X - 62, y, X + 24, y, 'th-guia'); cota(capa, { lado: -1, letra: 'fg-t' })(X - 48, Y0, X - 48, Y1, '4 cm');
    rotulo(capa, X, Y1 + 14 + m.de[1] * k + 40, '2 N', `${ACENTO} th-t--grande`); linea(capa, 270, P, 548, P, 'fg-eje'); const w = h * g.de[0] / g.de[1]; ilustra(capa, 'torca-garrafon', 409 - w / 2, P - h, w); rotulo(capa, 409, P + 36, '200 N', 'th-t--otra th-t--grande'); return { pinta() {} };
  }
});
const ejemplo = con({}, {}, {
  caja: () => [0, 0, 560, 404],
  arma: capa => {
    const E = 9.6, Y0 = 136, q = IL['torca-pesa']; viga(capa, 20, 4, 520); linea(capa, 40, Y0, 540, Y0, 'th-guia'); [[92, 0, 0], [262, 4, .22, '500 g', '4 cm'], [440, 12, .22 * Math.cbrt(3), '1.5 kg', '¿?']].forEach(([x, c, K, s, n]) => { const y = Y0 + c * E; resorte(capa, 12, 16, Y0 - 18, { g: 3.4 })(x, 18, x, y); if (!c) { circulo(capa, x, y + 6, 6, 'th-gaza'); return; } ilustra(capa, 'torca-pesa', x - q.cuelga[0] * K, y - 3 - q.cuelga[1] * K, q.de[0] * K); linea(capa, x - 58, y, x + 20, y, 'th-guia'); cota(capa, { lado: -1, letra: ACENTO })(x - 42, Y0, x - 42, y, n); rotulo(capa, x, y + q.base[1] * K + 26, s, 'fg-t'); }); return { pinta() {} };
  }
});

/* ---------- Las cuentas ----------
   Lo que se dibuja se comprueba al cargar: si un número no cuadra, se avisa en la consola. */
(() => {
  const casi = (a, b, e = 1e-6) => Math.abs(a - b) <= e, falla = s => console.error('torca: ' + s), uno = (P, v) => casi(P[P.length - 1].x, v, .002);
  if (!uno(RECORRE[0], .16) || !uno(RECORRE[1], .055) || !casi(RECORRE[1][100].f * GR, -54.6, 1) || RECORRE[1].some(q => Math.abs(q.n) > LI.B / 2)) falla('el libro');
  if (!casi(30 * .2, 10 * .6) || !casi(giraRomana(.6, 0, 0), 0) || giraRomana(.5, RO.TOPE, 0) < 0 || giraRomana(.57, RO.TOPE, 0) > 0) falla('la romana');
  for (const [t, x] of [[CU.LLEGA[1] - .1, .05], [CU.LLEGA[2] - .1, .1], [18, .15]]) if (!casi(CU.L[Math.round(t * 60)], x, .0008)) falla(`el resorte con ${x} m`);
  for (const [F, d, T] of [[20, .9, 18], [60, .3, 18], [150, .2, 30], [75, .4, 30], [80, .25, 20], [80, .3, 24], [60, .3, 18], [300, 2, 600], [400, 1.5, 600], [250, 2, 500], [400, 1.25, 500]]) if (!casi(F * d, T)) falla(`${F} N a ${d} m`);
  if (!casi((600 * 1 + 200 * 1.5) / 3, 300) || !casi(.5 * 40 * .15 ** 2, .45) || !casi(.5 * 200 * .05 ** 2, .25) || !casi(.5 * 200 * .1 ** 2, 1) || !casi(5 / .04, 125) || !casi(15 / 125, .12) || !casi(.5 * 125 * .12 ** 2, .9) || !casi(50 * .04, 2)) falla('un número de la lección');
  const [h, v] = vuela(CN.QUIETA + (CN.TC + CN.TV) * CN.LENTO); if (!casi(h, 1.25, 1e-6) || !casi(v, 0, 1e-6)) falla('la canica'); for (const t of [0, 2.01, 2.04, 2.6, 3.9, 5]) { const [y, u] = vuela(t), c = Math.max(0, .05 - y); if (!casi(100 * c * c + .01 * u * u + .2 * y, .25, 1e-6)) falla(`la energía de la canica en ${t} s`); }
  if (!casi(PE.VA[PE.VA.length - 1], .1, .0006)) falla('la pesa');
})();

const PIEZAS = { libro, par, estira, romana, cuelga, torca, brazo: quieto(torca), puerta, bisagras, llaves, sentido, inclina, angulo: quieto(inclina), compara, equilibrio, balancin, nivelado: quieto(balancin), volante, tablon, caballetes, jalados, grafica, regresa, pesa, limite, energia, mitad, cuatro, canica, integral, regla, fruta, ejemplo };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const e = p.estado(), P = PIEZAS[p.svg.dataset.pieza]; if (P === balancin) { if (e.ver === 'letras' || e.ver === 'numeros') p.va({ d: e.m1 * e.d1 / e.m2, a: 0, w: 0 }); } else if (P.final) p.va(P.final); }));
