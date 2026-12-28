/* piezas-fluidos-movimiento.js — los dibujos de «Fluidos en movimiento» (Física, semana 23). El motor es assets/js/piezas.js.

   Una sola idea manda: la misma rebanada de agua. En cada instante pasa el mismo volumen por todo el tubo: en lo ancho, la rebanada es
   corta y gorda; en lo angosto, larga y delgada, y por eso va más rápido. Y su energía es una barra que no cambia de largo: lo que
   gana la rapidez lo pierde la presión. Nada va a ojo:
     manguera     2 cm² a 1.5 m/s; con el pulgar, la mitad de la salida y el doble de rapidez. El chorro cae como en MRUA;
     hojas        el aire corre entre dos hojas colgadas y la presión de fuera las junta;
     tubo         300 cm² a 1 m/s y un tramo de A₂: v₂ = 300/A₂ y P₂ = 6,000 − 500(v₂² − 1). El agua sube P/10,000 metros en cada tubito;
     gasto        lo que cruza una marca en un segundo es un cilindro de base A y largo v;
     cubeta       2 L cada segundo: cada capa tiene el mismo volumen, y arriba es más delgada porque la cubeta se abre;
     diametro     a la mitad del diámetro caben cuatro: el área va al cuadrado;
     energia      18,000 J por metro cúbico, repartidos entre presión, rapidez y altura;
     torricelli   v² = 20h: el chorro sale con la rapidez de una gota que cae desde la superficie;
     bote         tres agujeros: v = √(20h), t = √(y/5) y d = vt; el de en medio llega más lejos;
     aire         el atomizador, la cortina de la regadera y el techo de lámina;
     canicas      una canica de 16 mm en agua, en miel caliente y en miel fría: v = 2Δρgr²/9μ;
     piel         la superficie se hunde bajo las patas del zapatero y regresa en unos 2.7 mm, y por qué se porta como una piel;
     capilar      en tubos de 2, 1 y 0.5 mm el agua sube 1.5, 3 y 6 cm; el mercurio baja;
     clip         el clip se sostiene hasta que cae la gota de jabón. */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, cota, flecha, fr, grupo, linea, lleva, mezcla, miles, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { YA, barra, blando, claro, con, cortinas, der, entre, escena, izq, lejosDeLaOrilla, seVe, sinMovimiento, sobre, va, veces, veloz, vuelve } from './escena.js?v=20261228';

// Las ilustraciones de esta lección: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'fluidos-manguera': { de: [637, 519], arriba: [624.6, 92.4], abajo: [624.6, 163.7] },
  'fluidos-manguera-pulgar': { de: [629, 516], arriba: [616.9, 125.2], abajo: [608.2, 161.2] },
  'fluidos-atomizador': { de: [692, 501], boquilla: [163.0, 119.0], tubo: [172.0, 135.5], fondo: [173.0, 459.0], liquido: [173.0, 344.0], pera: [433.0, 96.0] },
  'fluidos-regadera': { de: [500, 296], izquierda: [194.5, 293.5], derecha: [498.0, 293.5], pared: [1.0, 126.5] },
  'fluidos-casa-sin-techo': { de: [585, 348], izquierda: [2.5, 0.8], derecha: [581.7, 0.8] },
  'fluidos-techo-lamina': { de: [618, 24], izquierda: [1.7, 21.8], derecha: [615.7, 21.8] },
  'fluidos-zapatero': { de: [892, 82], agua: [446.4, 78.1] },
  'fluidos-cubeta': { de: [479, 384], a: [25.5, 1.0], b: [455.0, 1.0], c: [104.0, 351.5], d: [371.0, 351.5] },
  'fluidos-vaso-agua': { de: [396, 502], centro: [194.8, 66.7], orilla: [386.6, 93.7], fondo: [194.8, 442.5] },
  'fluidos-clip': { de: [368, 85] },
  'fluidos-gotero': { de: [96, 537], punta: [47.9, 535.3] },
  'fluidos-llave': { de: [407, 316], boca: [365.6, 313.7], tubo: [0.0, 188.8] },
  'fluidos-bote': { de: [409, 730], a: [52.5, 1.0], b: [356.0, 1.0], c: [52.5, 684.5], d: [403.0, 728.5] },
  'fluidos-boquilla': { de: [584, 166], boca: [573, 82.5], anillo: [346, 82.5], verde: [122, 17.7] },
  'fluidos-canica': { de: [115, 116], centro: [57.6, 57.7] }
});

/* ---------- El agua que corre, en rebanadas ----------
   Todas tienen el mismo volumen. «volumen» da, para cada volumen que ya entró, hasta dónde llega: donde el tubo se angosta, la
   rebanada se alarga. */
function volumen(x0, x1, area, n = 160) {
  const h = (x1 - x0) / n, V = [0]; for (let i = 1; i <= n; i++) { const a = x0 + (i - 1) * h; V.push(V[i - 1] + h * (area(a) + 4 * area(a + h / 2) + area(a + h)) / 6); }
  return {
    total: V[n],
    x: v => { if (v <= 0) return x0 + v / area(x0); if (v >= V[n]) return x1 + (v - V[n]) / area(x1); let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (V[m] <= v) a = m; else b = m; } return x0 + h * (a + (v - V[a]) / (V[b] - V[a])); },
    v: x => { if (x <= x0) return (x - x0) * area(x0); if (x >= x1) return V[n] + (x - x1) * area(x1); const q = (x - x0) / h, i = Math.min(n - 1, Math.floor(q)); return V[i] + (q - i) * (V[i + 1] - V[i]); }
  };
}
// Un pedazo de cilindro visto de lado: sus dos tapas se asoman un poco. «M»: dónde se quiebra la pared.
const PANZA = .24;
const pedazo = (a, b, r, y, M = []) => { const ra = r(a), rb = r(b), q = M.filter(x => x > a && x < b), va1 = q.map(x => `L${r2(x)} ${r2(y - r(x))}`).join(''), viene = q.reverse().map(x => `L${r2(x)} ${r2(y + r(x))}`).join(''); return `M${r2(a)} ${r2(y - ra)}${va1}L${r2(b)} ${r2(y - rb)}A${r2(PANZA * rb)} ${r2(rb)} 0 0 1 ${r2(b)} ${r2(y + rb)}${viene}L${r2(a)} ${r2(y + ra)}A${r2(PANZA * ra)} ${r2(ra)} 0 0 0 ${r2(a)} ${r2(y - ra)}Z`; };
// Las rebanadas que hay en el tubo cuando ya entró «fase». La que lleva un número non va más clara: el color viaja con el agua.
function rebanadas(p, n) {
  const P = Array.from({ length: n }, () => traza(p, null, 'fm-a'));
  return (vol, r, y, V0, fase, M = []) => {
    const k0 = -Math.ceil(fase / V0), L = [];
    P.forEach((q, i) => { const k = k0 + i, si = fase + k * V0 < vol.total; ver(q, si); if (!si) return; const a = vol.x(fase + k * V0), b = vol.x(fase + (k + 1) * V0); pon(q, { d: pedazo(a, b, r, y, M), class: k & 1 ? 'fm-b' : 'fm-a' }); L.push({ k, a, b }); });
    return L;
  };
}
// Un tubo recto que se angosta entre XA y XB; al mover su tramo angosto, se vuelve a medir.
function angosta(W, XA, XB, R1) { let de = null, T = null; const r = R2 => x => x <= XA ? R1 : x >= XB ? R2 : mezcla(R1, R2, (x - XA) / (XB - XA)); return R2 => { if (de !== R2) { de = R2; const f = r(R2); T = { r: f, vol: volumen(-20, W + 20, x => f(x) ** 2) }; } return T; }; }
// Las paredes del tubo, con un hueco donde sube cada tubito.
function paredes(p) { const t = traza(p, null, 'fm-pared'); return (W, XA, XB, R1, R2, y, H = []) => { let d = `M-10 ${r2(y - R1)}`; for (const x of H) { const R = x < XA ? R1 : R2; if (x > XA && !d.includes('L')) d += `H${XA}L${XB} ${r2(y - R2)}`; d += `H${x - 9}M${x + 9} ${r2(y - R)}`; } if (!d.includes('L')) d += `H${XA}L${XB} ${r2(y - R2)}`; pon(t, { d: `${d}H${W + 10}M-10 ${r2(y + R1)}H${XA}L${XB} ${r2(y + R2)}H${W + 10}` }); }; }

/* ---------- El chorro ----------
   El agua sale horizontal y cae como en MRUA: cada rebanada avanza lo mismo y baja 5t². De lado, el chorro mide siempre lo mismo de
   alto. «S»: puntos por metro; «cada»: segundos de agua por rebanada. */
function chorro(p, n, clase = '') {
  const P = Array.from({ length: n }, () => traza(p, null, 'fm-a')), L = [traza(p, null, 'fm-orilla')];
  // de: cuánto lleva cayendo el agua en la salida (0); hasta: la que va al frente, o la que ya llegó al piso
  return (x, y, H, v, S, cada, fase, hasta) => {
    const k0 = -Math.ceil(fase / cada), X = q => r2(x + v * S * q), Y = q => r2(y + 5 * q * q * S), curva = (a, b, d) => `${r2((X(a) + X(b)) / 2)} ${r2(y + d + 5 * a * b * S)} ${X(b)} ${r2(Y(b) + d)}`;
    P.forEach((q, i) => { const k = k0 + i, a = Math.max(0, fase + k * cada), b = Math.min(hasta, fase + (k + 1) * cada), si = b > a + 1e-5; ver(q, si); if (si) pon(q, { d: `M${X(a)} ${Y(a)}Q${curva(a, b, 0)}V${r2(Y(b) + H)}Q${r2((X(a) + X(b)) / 2)} ${r2(y + H + 5 * a * b * S)} ${X(a)} ${r2(Y(a) + H)}Z`, class: `${k & 1 ? 'fm-b' : 'fm-a'}${clase}` }); });
    ver(L[0], hasta > 1e-4); if (hasta > 1e-4) pon(L[0], { d: `M${X(0)} ${Y(0)}Q${curva(0, hasta, 0)}M${X(0)} ${r2(Y(0) + H)}Q${curva(0, hasta, H)}` });
  };
}
// Dos números repartidos parejo y sin relación entre ellos: dónde va cada hilo de aire y en qué momento sale.
const azar = i => [(.5 + i * .75488) % 1, (.5 + i * .56984) % 1];
// Lo que sigue más allá del dibujo se pierde hacia abajo, en el color de la página.
function pierde(p, x, y, w, h) { const id = unico('fm-pierde'), g = crea('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, crea('defs', {}, p)); crea('stop', { offset: 0, class: 'ba-pagina', 'stop-opacity': 0 }, g); crea('stop', { offset: .9, class: 'ba-pagina' }, g); recta(p, x, y, w, h, 'ba-nada', { fill: `url(#${id})` }); }
// La flecha de una rapidez con su número arriba, desde donde sale el agua.
function rapida(p, K) { const f = flecha(p, 'tz-flecha', 14), n = rotulo(p, 0, 0, '', 'fg-t--acento', der); return (x, y, v, s) => { f(x, y, x + K * v, y); escribe(n, s); pon(n, { x: r1(x - 2), y: r1(y - 11) }); }; }
// Una gota: redonda, con su brillo.
const gota = (p, r = 7) => { const g = grupo(p); circulo(g, 0, 0, r, 'fm-gota'); traza(g, `M${r1(-r * .42)} ${r1(-r * .1)}A${r1(r * .45)} ${r1(r * .45)} 0 0 1 ${r1(-r * .05)} ${r1(-r * .46)}`, 'fm-gota__brillo'); return g; };

/* ---------- La manguera, sin apretar y con el pulgar ---------- */
const MA = { W: 236, X: 0, Y: [22, 222], S: 1640, V: [1.5, 3], CADA: .02, LENTO: 50, ANCHO: 560 };
const manguera = con({ t: YA }, { t: 6 }, {
  caja: () => [0, 0, 560, 414],
  arma: capa => {
    const { W, Y, S, V, CADA, LENTO, ANCHO } = MA, k = W / IL['fluidos-manguera'].de[0], esc = escena(capa, ANCHO, 0, 414);
    const F = ['fluidos-manguera', 'fluidos-manguera-pulgar'].map((n, i) => {
      const q = IL[n], x = q.arriba[0] * k, y = Y[i] + q.arriba[1] * k, H = (q.abajo[1] - q.arriba[1]) * k, w = q.de[0] * k; ilustra(esc, n, 0, Y[i], w); pierde(esc, -1, Y[i] + q.de[1] * k - 30, W * .56, 32);
      const c = chorro(esc, 14), f = veloz(capa, 26, 'tz-flecha', 15); f(x + 34, y - 14, V[i], `${V[i]} m/s`); return t => c(x - (i ? 4 : 0), y, H, V[i], S, CADA, t / LENTO, 1);
    });
    cortinas(esc, ANCHO, 0, 414, 1); const id = unico('fm-sale'), g = crea('linearGradient', { id }, crea('defs', {}, capa)); crea('stop', { offset: 0, class: 'ba-pagina', 'stop-opacity': 0 }, g); crea('stop', { offset: 1, class: 'ba-pagina' }, g); recta(esc, ANCHO - 56, 0, 57, 414, 'ba-nada', { fill: `url(#${id})` });
    return { pinta: ({ t }) => F.forEach(f => f(t)), corre: ({ t }, seg) => ({ t: (t + seg) % 40 }) };
  }
});

/* ---------- Dos hojas y el aire que corre en medio ---------- */
const HO = { X: [118, 256], Y: 55, L: 296, D: [30, -16], N: 26, EMPIEZA: 1.5, ACABA: 6.2, DURA: 8.4 };
const hojas = con({ t: YA }, { t: 4 }, {
  caja: (modo, e) => e.solas ? [-58, 15, 520, 411] : [0, 0, 404, 412],
  arma: (capa, e0) => {
    const { X, Y, L, D, N, EMPIEZA, ACABA, DURA } = HO, h = L / N;
    // cada hoja cuelga de arriba y no se estira: su inclinación, de arriba abajo, da la curva
    const curva = (x0, s, q, t) => { let x = x0, y = Y; const P = [[x, y]]; for (let i = 0; i < N; i++) { const u = (i + .5) / N, a = s * q * (.25 * Math.cos(Math.PI * u / 2) + .05 * Math.sin(2 * Math.PI * (1.3 * u - 1.3 * t)) * u) + s * .006 * Math.sin(1.7 * t + 3 * u) * u; x += h * Math.sin(a); y += h * Math.cos(a); P.push([x, y]); } return P; };
    const dibuja = p => { const g = grupo(p), c = traza(g, null, 'fm-hoja'), f = traza(g, null, 'fm-hoja__filo'); return P => { const A = P.map(([x, y]) => [x + D[0], y + D[1]]); pon(c, { d: `${camino(...P)}L${camino(...A.reverse()).slice(1)}Z` }); pon(f, { d: camino(...P) }); }; };
    const h1 = dibuja(capa), aire = grupo(capa), A = Array.from({ length: 12 }, (_, i) => ({ l: traza(aire, null, 'fm-aire'), u: azar(i)[0] * 1.5 - .75, f: azar(i)[1] })), h2 = dibuja(capa);
    for (const x of X) linea(capa, x - 3, Y, x + D[0] + 4, Y + D[1] - 1, 'fm-palito');
    const F = [.24, .5, .76].map(u => ({ u, a: flecha(capa, 'tz-flecha tz-flecha--neutra', 13), b: flecha(capa, 'tz-flecha tz-flecha--neutra', 13), c: sobre(capa, 'tz-flecha tz-flecha--neutra', 13), d: sobre(capa, 'tz-flecha tz-flecha--neutra', 13) }));
    const M = e0.solas ? [] : [['más', 48, 344], ['presión', 48, 368], ['más', 352, 344], ['presión', 352, 368]].map(([s, x, y]) => rotulo(capa, x, y, s, 'fg-t--acento')), m = e0.solas ? null : rotulo(capa, 0, 24, 'aire rápido', 'tz-t');
    return {
      pinta: ({ t }) => {
        const q = va(t, EMPIEZA, EMPIEZA + 1.2) * (1 - va(t, ACABA, ACABA + 1.3)), P1 = curva(X[0], 1, q, t), P2 = curva(X[1], -1, q, t + .7), en = (P, u) => { const i = clamp(u, 0, .999) * N, a = Math.floor(i), b = i - a; return [mezcla(P[a][0], P[a + 1][0], b), mezcla(P[a][1], P[a + 1][1], b)]; }; h1(P1); h2(P2);
        A.forEach(({ l, u, f }) => { const w = (f + t * (.75 + .1 * u)) % 1, o = q * entre(w, 0, .12) * (1 - entre(w, .86, 1)); claro(l, o * .85); if (o < .01) return; const R = [0, .05, .1].map(d => { const s = clamp(w * 1.12 - .06 + d, -.06, 1.1), a = en(P1, s), b = en(P2, s); return [(a[0] + D[0] + b[0]) / 2 + u * (b[0] - a[0] - D[0]) / 2 * .8, mezcla(a[1], b[1], .5) + D[1] / 2 + (s < 0 ? s * L : s > 1 ? (s - 1) * L : 0)]; }); pon(l, { d: camino(...R) }); });
        F.forEach(({ u, a, b, c, d }) => { const [x1, y1] = en(P1, u), [x2, y2] = en(P2, u), I = 40 * (1 - .68 * q); a(x1 - 6 - 40, y1, x1 - 6, y1); b(x2 + D[0] + 46, y2 + D[1], x2 + D[0] + 6, y2 + D[1]); c(x1 + D[0] / 2 + 6 + I, y1 + D[1] / 2, x1 + D[0] / 2 + 6, y1 + D[1] / 2); d(x2 - 6 - I, y2, x2 - 6, y2); });
        M.forEach(n => claro(n, entre(q, .5, 1))); if (m) { pon(m, { x: (X[0] + X[1] + D[0]) / 2 }); claro(m, entre(q, .5, 1)); }
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- El tubo que se angosta ----------
   300 cm² a 1 m/s. Cada rebanada tiene 3 L: en lo ancho mide 10 cm; en lo angosto, 10 cm por v₂. Pasa una por segundo, en cámara
   lenta: 10 veces más despacio. */
const AREAS = [300, 250, 200, 150, 120, 100], v2 = A => 300 / A, p2 = A => 6000 - 500 * (v2(A) ** 2 - 1), dec = (v, n = 1) => num(v, n);
const TU = {
  presion: { U: 4, Y: 262, XA: 200, XB: 262, alto: 404, YD: 378, P1: 132, P2: 442, K: 27 },
  quieto: { U: 4, Y: 262, XA: 200, XB: 262, alto: 336, P1: 132, P2: 442, K: 27 },
  litros: { U: 6.1, Y: 124, XA: 196, XB: 262, alto: 330, YD: 292, K: 27 },
  barras: { U: 4, Y: 72, XA: 200, XB: 262, alto: 366, YD: 342, K: 27, B: 192, H: 42 }
}, DE = { x: 296, L: 236 }, enA = A => DE.x + DE.L * (300 - A) / 200;
const tubo = {
  final: { t: 0 },
  inicio: o => ({ A: 100, t: 0, ver: 'presion', ...o }),
  caja: (modo, e) => [0, 0, 560, TU[e.ver].alto],
  arma: (capa, e0) => {
    const T = TU[e0.ver], { U, Y, XA, XB, YD, P1, P2, K } = T, W = 560, R = A => Math.sqrt(A / Math.PI) * U, R1 = R(300), mide = angosta(W, XA, XB, R1), V0 = R1 * R1 * 10 * U, esc = escena(capa, W, 0, T.alto);
    const tubitos = P1 ? [P1, P2].map(x => { const a = recta(esc, x - 8, 0, 16, 0, 'fm-agua'), n = linea(esc, x - 8, 0, x + 8, 0, 'fm-agua__linea'); return { x, a, n }; }) : [];
    const agua = rebanadas(esc, 14), pared = paredes(esc), vidrio = P1 ? traza(esc, null, 'fm-vidrio') : null; cortinas(esc, W, Y - R1 - 3, Y + R1 + 3, 34);
    const f1 = sobre(capa, 'tz-flecha', 15), f2 = sobre(capa, 'tz-flecha', 15), litros = e0.ver === 'litros', X1 = litros ? 40 : 26, X2 = litros ? 330 : 296;
    const n1 = rotulo(capa, X1 + K / 2 + (litros ? 26 : 6), 0, '1 m/s', 'fg-t--acento'), n2 = rotulo(capa, 0, 0, '', 'fg-t--acento'); rotulo(capa, litros ? 98 : P1 ? P1 : 98, Y + R1 + 29, '300 cm²', 'tz-t'); const a2 = rotulo(capa, 410, 0, '', 'tz-t');
    const L3 = litros ? Array.from({ length: 8 }, () => rotulo(capa, 0, Y + 8, '3 L', 'fg-t')) : [];
    let P = null; if (P1) { const guia = linea(capa, P1 + 14, 22, P2 + 26, 22, 'fg-linea fg-linea--punteada'), n = [rotulo(capa, P1 - 17, 29, '6,000 Pa', 'fg-t', izq), rotulo(capa, P2 + 17, 0, '', 'fg-t', der)], b = flecha(capa, 'tz-flecha', 13), nb = rotulo(capa, P2 - 34, 0, '', 'fg-t--acento', izq); void guia; P = { n, b, nb }; }
    let B = null; if (T.B) { const { B: y, H } = T; rotulo(capa, 90, y + 28, 'ancho', 'tz-t', izq); rotulo(capa, 90, y + H + 40, 'angosto', 'tz-t', izq); rotulo(capa, 101, y - 12, 'presión', 'tz-t', der); rotulo(capa, 550, y - 12, 'rapidez, 500v²', 'tz-t', izq); B = [barra(capa, 2, H - 2, 21), barra(capa, 2, H - 2, 21)]; }
    if (YD) { linea(capa, DE.x, YD, DE.x + DE.L, YD, 'fm-guia'); for (const A of AREAS) linea(capa, enA(A), YD - 7, enA(A), YD + 7, 'fm-guia fm-guia--fina'); rotulo(capa, DE.x - 24, YD + 7, 'A_2', 'fg-t--eje', izq); }
    return {
      pinta: ({ A, t }) => {
        const R2 = R(A), v = v2(A), p = p2(A), { r, vol } = mide(R2), S = agua(vol, r, Y, V0, V0 * (t + .35), [XA, XB]); pared(W, XA, XB, R1, R2, Y, P1 ? [P1, P2] : []);
        const yf = litros ? null : Y; if (yf !== null) { f1(X1, yf, X1 + K, yf); f2(X2, yf, X2 + K * v, yf); } else { f1(X1, Y - R1 - 14, X1 + K, Y - R1 - 14); f2(X2, Y - R2 - 14, X2 + K * v, Y - R2 - 14); }
        const al = litros ? 26 : 11; pon(n1, { y: r1(Y - R1 - al) }); escribe(n2, `${dec(v)} m/s`); pon(n2, { x: r1(X2 + Math.max(K * v, 40) / 2), y: r1(Y - R2 - al) }); escribe(a2, `${A} cm²`); pon(a2, { y: r1(Y + R2 + 29) });
        if (P) { const Y1 = Y - 240, Y2 = Y - p / 25; tubitos.forEach(({ x, a, n }, i) => { const y = i ? Y2 : Y1, w = Y - (i ? R2 : R1); pon(a, { y: r2(y), height: r2(w - y + 1) }); pon(n, { y1: r2(y), y2: r2(y) }); }); pon(vidrio, { d: `M${P1 - 9} 2V${r2(Y - R1)}M${P1 + 9} 2V${r2(Y - R1)}M${P2 - 9} 2V${r2(Y - R2)}M${P2 + 9} 2V${r2(Y - R2)}` }); const baja = 6000 - p, si = Y2 - Y1 > 14; escribe(P.n[1], `${miles(p)} Pa`); pon(P.n[1], { y: r1(Math.max(Y2, Y1 + (si ? 26 : 0)) + 7) }); P.b(P2 - 24, Y1, P2 - 24, si ? Y2 : Y1); ver(P.nb, si); if (si) { escribe(P.nb, `baja ${miles(baja)} Pa`); pon(P.nb, { y: r1((Y1 + Y2) / 2 + 7) }); } }
        L3.forEach((n, i) => { const s = S.filter(q => !(q.k & 1))[i]; const c = s && (s.a + s.b) / 2 + PANZA * r((s.a + s.b) / 2) / 2, o = s ? lejosDeLaOrilla(c - 18, c + 18, W, 8, 44) : 0; claro(n, o); if (o > .01) pon(n, { x: r1(c) }); });
        if (B) { const Q = 448 / 6500, d = (P0, e) => [[P0 * Q, 'a', miles(P0)], [e * Q, 'e', miles(e)]]; B[0](101, T.B, d(6000, 500)); B[1](101, T.B + T.H + 12, d(p, 6500 - p)); }
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % 1000 }),
      asas: YD ? [{ nombre: 'El área del tramo angosto', en: ({ A }) => [enA(A), YD], r: 11, dicho: ({ A }) => `${A} centímetros cuadrados: ${dec(v2(A))} metros por segundo`, mueve: (e, x) => ({ A: AREAS.reduce((a, b) => Math.abs(enA(b) - x) < Math.abs(enA(a) - x) ? b : a) }), pasa: (e, d) => ({ A: AREAS[clamp(AREAS.indexOf(e.A) + Math.sign(d), 0, AREAS.length - 1)] }) }] : []
    };
  },
  dice: ({ A }) => ({ cont: `300 × 1 = ${A} × ${dec(v2(A))}`, v: `1 → ${dec(v2(A))}&nbsp;m/s`, p: `6,000 → ${miles(p2(A))}&nbsp;Pa`, baja: `500 × (${dec(v2(A))}² − 1²) = ${miles(6000 - p2(A))}&nbsp;Pa` }),
  todos: () => [{ A: 250 }, { A: 120 }, { A: 200 }]
};

/* ---------- El gasto: lo que cruza una marca en un segundo ---------- */
const GS = { tele: { S: 560, X: 118, Y: 116, W: 880, alto: 238 }, lee: { S: 330, X: 92, Y: 92, W: 560, alto: 196 }, EMPIEZA: .7, VA: 2.6, DURA: 6.2 };
const gasto = con({ v: 1, t: YA }, { t: 4 }, {
  caja: modo => { const T = GS[modo === 'tele' ? 'tele' : 'lee']; return [0, 0, T.W, T.alto]; },
  arma: (capa, e0, modo) => {
    const { EMPIEZA, VA, DURA } = GS, { S, X, Y, W, alto } = GS[modo === 'tele' ? 'tele' : 'lee'], R = Math.sqrt(300 / Math.PI) * S / 100, r = () => R, esc = escena(capa, W, 0, alto); recta(esc, -10, Y - R, W + 20, 2 * R, 'fm-agua'); const c = traza(esc, null, 'fm-a'), d = traza(esc, null, 'fm-raya'); traza(esc, `M-10 ${r2(Y - R)}H${W + 10}M-10 ${r2(Y + R)}H${W + 10}`, 'fm-pared'); cortinas(esc, W, Y - R - 3, Y + R + 3, 34);
    crea('ellipse', { cx: X, cy: Y, rx: r2(PANZA * R), ry: r2(R + 10), class: 'fm-marca' }, capa); rotulo(capa, X, Y - R - 22, 'A = 0.03 m²', 'fg-t--acento');
    const mide = cota(capa, { dy: 28, letra: 'fg-t' }), lit = rotulo(capa, 0, Y - R - 22, '', 'fg-t--acento');
    return {
      pinta: ({ v, t }) => {
        const q = entre(t, EMPIEZA, EMPIEZA + VA), o = 1 - entre(t, DURA - .5, DURA), L = v * S * q, si = L > 1; ver(c, si); ver(d, si); claro(mide.g, si ? o : 0);
        if (si) { pon(c, { d: pedazo(X, X + L, r, Y), opacity: o < 1 ? r2(o) : null }); let l = ''; for (let x = X + L - S / 30; x > X; x -= S / 30) l += `M${r2(x)} ${r2(Y - R)}A${r2(PANZA * R)} ${r2(R)} 0 0 1 ${r2(x)} ${r2(Y + R)}`; pon(d, { d: l || null, opacity: o < 1 ? r2(o) : null }); mide(X, Y + R + 20, X + L, Y + R + 20, `${dec(v * q)} m en ${dec(q)} s`); }
        escribe(lit, `${Math.round(30 * v * q + 1e-6)} L`); pon(lit, { x: r1(Math.max(X + 130, X + L / 2)) }); claro(lit, q > .2 ? o : 0);
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % DURA }),
      asas: [{ nombre: 'Lo que avanza el agua en un segundo', en: ({ v }) => [X + v * S, Y], r: 11, dicho: ({ v }) => `${dec(v)} metros por segundo: ${Math.round(30 * v)} litros por segundo`, mueve: (e, x) => ({ v: clamp(Math.round((x - X) / S * 10) / 10, .3, 1.3), t: EMPIEZA + VA }), pasa: (e, d1) => ({ v: clamp(Math.round(e.v * 10 + d1) / 10, .3, 1.3), t: EMPIEZA + VA }), suelta: () => ({ t: EMPIEZA + VA }) }]
    };
  },
  dice: ({ v }) => ({ g: `0.03 × ${dec(v)} = ${num(.03 * v, 3)}&nbsp;m³/s`, l: `${Math.round(30 * v)}&nbsp;L/s` }),
  todos: () => [{ v: 1.1 }]
});

/* ---------- La cubeta: el mismo volumen cada segundo ----------
   Un cono cortado: con el radio de abajo a y el de arriba b, el volumen hasta un radio r va con r³ − a³. */
const CU = { W: 250, X: 74, Y: 206, CHX: 199, LLAVE: 76 };
const cubeta = {
  final: { t: 11.4 },
  inicio: o => ({ t: o.fijo || sinMovimiento.matches ? 11.4 : YA, ...o }),
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { W, X, Y, CHX, LLAVE } = CU, q = IL['fluidos-cubeta'], k = W / q.de[0], P = n => [X + q[n][0] * k, Y + q[n][1] * k], a = P('a'), b = P('b'), c = P('c'), d = P('d'), cx = (a[0] + b[0]) / 2, ra = (d[0] - c[0]) / 2, rb = (b[0] - a[0]) / 2, alto = c[1] - a[1], TOPE = .93, rt = mezcla(ra, rb, TOPE);
    const nivel = f => { const r = Math.cbrt(ra ** 3 + f * (rt ** 3 - ra ** 3)); return { r, y: c[1] - alto * (r - ra) / (rb - ra) }; };
    linea(capa, 20, Y + q.de[1] * k, 380, Y + q.de[1] * k, 'fg-eje'); const cae = recta(capa, CHX - 5, LLAVE - 2, 10, 0, 'fm-chorro'), capas = Array.from({ length: 10 }, (_, i) => traza(capa, null, i & 1 ? 'fm-b' : 'fm-a')), haz = linea(capa, 0, 0, 0, 0, 'fm-agua__linea'); ilustra(capa, 'fluidos-cubeta', X, Y, W); llave(capa, CHX, LLAVE, .233);
    const N = Array.from({ length: 10 }, (_, i) => { const s = i + 1, { r, y } = nivel(s / 10), g = grupo(capa), w = W / 2 + 16, lejos = s % 5 === 0; linea(g, cx - w - (lejos ? 12 : 6), y, cx - w, y, 'tz-cota'); linea(g, cx + w, y, cx + w + (lejos ? 12 : 6), y, 'tz-cota'); if (lejos) { rotulo(g, cx - w - 18, y + 7, `${s} s`, 'tz-t', izq); rotulo(g, cx + w + 18, y + 7, `${2 * s} L`, 'fg-t', der); } void r; return g; });
    return {
      pinta: ({ t }) => {
        const s = clamp(t - .8, 0, 10), o = 1 - entre(t, 12.8, 13.3), corre = t > .5 && t < 11.05, top = nivel(s / 10); claro(haz, s > .02 ? o : 0); pon(haz, { x1: r2(cx - top.r), x2: r2(cx + top.r), y1: r2(top.y), y2: r2(top.y) });
        capas.forEach((n, i) => { const f0 = i / 10, f1 = Math.min((i + 1) / 10, s / 10), si = f1 > f0 + 1e-4; claro(n, si ? o : 0); if (!si) return; const A = nivel(f0), B = nivel(f1); pon(n, { d: `M${r2(cx - A.r)} ${r2(A.y)}L${r2(cx - B.r)} ${r2(B.y)}H${r2(cx + B.r)}L${r2(cx + A.r)} ${r2(A.y)}Z` }); });
        const y1 = mezcla(LLAVE, top.y, entre(t, .5, .8)), y0 = mezcla(LLAVE, top.y, entre(t, 10.8, 11.05)); ver(cae, corre); if (corre) pon(cae, { y: r2(y0), height: r2(Math.max(0, y1 - y0)) }); N.forEach((g, i) => claro(g, s >= i + 1 - 1e-6 ? o : 0));
      },
      corre: vuelve(13.4)
    };
  }
};
// La llave: su boca queda en (x, y); el tubo de donde viene se pierde a la izquierda.
function llave(p, x, y, k) {
  const { de: [w, h], boca, tubo } = IL['fluidos-llave'], x0 = x - boca[0] * k, y0 = y - boca[1] * k, id = unico('fm-tubo'), g = crea('linearGradient', { id }, crea('defs', {}, p)); for (const [o, a] of [[.14, 1], [1, 0]]) crea('stop', { offset: o, class: 'ba-pagina', 'stop-opacity': a }, g);
  ilustra(p, 'fluidos-llave', x0, y0, w * k, h * k); recta(p, x0 - 2, y0 + (tubo[1] - 46) * k, 84 * k + 2, 92 * k, 'ba-nada', { fill: `url(#${id})` });
}

/* ---------- El diámetro: a la mitad caben cuatro ---------- */
const DI = { D: 124, X: [30, 330], Y: 24, YT: 268, XA: 236, XB: 300, W: 560, L: 15, K: 18 };
const diametro = {
  final: { t: 0 },
  inicio: o => ({ n: 2, t: 0, ...o }),
  caja: () => [0, 0, 560, 372],
  arma: (capa, e0) => {
    const { D, X, Y, YT, XA, XB, W, L, K } = DI, R1 = D / 2, mide = angosta(W, XA, XB, R1), V0 = R1 * R1 * L, esc = escena(capa, W, YT - R1 - 6, YT + R1 + 6), agua = rebanadas(esc, 24), pared = paredes(esc); cortinas(esc, W, YT - R1 - 3, YT + R1 + 3, 34);
    recta(capa, X[0], Y, D, D, 'fm-cuadro'); circulo(capa, X[0] + R1, Y + R1, R1, 'fm-a'); linea(capa, X[0], Y + R1, X[0] + D, Y + R1, 'tz-cota'); rotulo(capa, X[0] + R1, Y + R1 - 10, 'd', 'fg-t'); recta(capa, X[1], Y, D, D, 'fm-cuadro');
    const reja = traza(capa, null, 'fm-cuadro'), C = Array.from({ length: 9 }, () => circulo(capa, 0, 0, 1, 'fm-b')), dn = rotulo(capa, X[1] + D + 16, 0, '', 'fg-t', der), cuantos = rotulo(capa, X[1] + D + 16, Y + D - 4, '', 'tz-t', der);
    const f1 = sobre(capa, 'tz-flecha', 15), f2 = sobre(capa, 'tz-flecha', 15), nv = [rotulo(capa, 118, YT + R1 + 32, e0.v ? `${e0.v} m/s` : 'v', 'fg-t--acento'), rotulo(capa, 430, YT + R1 + 32, '', 'fg-t--acento')], sube = traza(capa, null, 'fg-linea fg-linea--punteada');
    return {
      pinta: ({ n, t }) => {
        const c = D / n, R2 = R1 / n, { r, vol } = mide(R2); agua(vol, r, YT, V0, V0 * (t / .7 + .4), [XA, XB]); pared(W, XA, XB, R1, R2, YT);
        let d = ''; for (let i = 1; i < n; i++) d += `M${r2(X[1] + i * c)} ${Y}v${D}M${X[1]} ${r2(Y + i * c)}h${D}`; pon(reja, { d: d || null });
        C.forEach((q, i) => { const si = i < n * n; ver(q, si); if (si) pon(q, { cx: r2(X[1] + (i % n + .5) * c), cy: r2(Y + (Math.floor(i / n) + .5) * c), r: r2(R2), class: i ? 'fm-b' : 'fm-a' }); });
        escribe(dn, n > 1 ? `d/${n}` : 'd'); pon(dn, { y: r1(Y + c / 2 + 7) }); escribe(cuantos, n > 1 ? `caben ${n * n}` : 'cabe 1'); f1(118 - K / 2, YT, 118 + K / 2, YT); f2(430 - K * n * n / 2, YT, 430 + K * n * n / 2, YT); escribe(nv[1], e0.v ? `${e0.v * n * n} m/s` : n > 1 ? `${n * n}v` : 'v'); void sube;
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % 1400 }),
      asas: e0.v ? [] : [{ nombre: 'En cuántas partes se divide el diámetro', en: ({ n }) => [X[1] + D / n, Y + D / n], r: 11, dicho: ({ n }) => n > 1 ? `el diámetro entre ${n}: ${n * n} veces la rapidez` : 'el mismo diámetro', mueve: (e, x, y) => { const c = ((x - X[1]) + (y - Y)) / 2; return { n: [1, 2, 3].reduce((a, b) => Math.abs(D / b - c) < Math.abs(D / a - c) ? b : a) }; }, pasa: (e, d) => ({ n: clamp(e.n - Math.sign(d), 1, 3) }) }]
    };
  },
  dice: ({ n }) => ({ d: n > 1 ? fr('d', n) : 'd', a: n > 1 ? fr('A', n * n) : 'A', v: n > 1 ? `${n * n}v` : 'v' }),
  todos: () => [{ n: 3 }]
};

/* ---------- La barra de Bernoulli: presión, rapidez y altura ----------
   Un tubo que sube 0.6 m y se angosta a la mitad del área: 2 m/s abajo y 4 arriba. Cada metro cúbico lleva 18,000 J en todo el tubo. */
const EN = { tele: { W: 880, alto: 214, Y: [116, 46], R: 24, S: [270, 470], B: 172, X0: 20, L: 840 }, lee: { W: 560, alto: 372, Y: [212, 74], R: 34, S: [150, 330], B: 306, X0: 14, L: 532 } };
const energia = {
  final: { f: .62 },
  inicio: o => ({ f: o.fijo || sinMovimiento.matches ? .62 : .1, ...o }),
  caja: modo => { const T = EN[modo === 'tele' ? 'tele' : 'lee']; return [0, 0, T.W, T.alto]; },
  arma: (capa, e0, modo) => {
    const { W, alto, Y, R, S, B, X0, L } = EN[modo === 'tele' ? 'tele' : 'lee'], u = x => blando(entre(x, S[0], S[1])), y = x => mezcla(Y[0], Y[1], u(x)), dy = x => { const q = entre(x, S[0], S[1]); return (Y[1] - Y[0]) * 6 * q * (1 - q) / (S[1] - S[0]); }, r = x => R * Math.sqrt(mezcla(1, .5, u(x)));
    // el eje del tubo, con su normal: la rebanada se corta siempre de través
    const N = 220, h = (W + 60) / N, X = Array.from({ length: N + 1 }, (_, i) => -30 + i * h), Q = [0]; for (let i = 1; i <= N; i++) { const x = X[i - 1] + h / 2; Q.push(Q[i - 1] + h * Math.hypot(1, dy(x)) * r(x) ** 2); }
    const total = Q[N], enQ = q => { if (q <= 0) return -30; if (q >= total) return W + 30; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (Q[m] <= q) a = m; else b = m; } return X[a] + h * (q - Q[a]) / (Q[b] - Q[a]); }, orilla = (x, s) => { const n = Math.hypot(1, dy(x)), q = s * r(x) / n; return [x + dy(x) * q, y(x) - q]; };
    const V0 = 46 * R * R, n = Math.ceil(total / V0) + 2, cada = Math.round(total / V0), Vr = total / cada, esc = escena(capa, W, 0, B - 26), P = Array.from({ length: n }, () => traza(esc, null, 'fm-a')), muros = [1, -1].map(s => camino(...X.filter((_, i) => i % 3 === 0).map(x => orilla(x, s)))).join(''); traza(esc, muros, 'fm-pared'); cortinas(esc, W, 0, B - 30, 36);
    linea(capa, 0, Y[0], W, Y[0], 'fg-linea fg-linea--punteada'); const mide = cota(capa, { lado: -1, dx: 10 }), nh = rotulo(capa, 0, 0, '', 'tz-t'), nv = rotulo(capa, 0, 0, '', 'fg-t--acento'); mide(W - 60, Y[1], W - 60, Y[0], '0.6 m');
    const b = barra(capa, 3, 40, 21), T = ['presión', 'rapidez', 'altura'].map((s, i) => rotulo(capa, 0, B - 11, s, 'tz-t', i === 0 ? der : {})), U = L / 18000; rotulo(capa, X0, B + 62, '', 'tz-t');
    return {
      pinta: ({ f }) => {
        const F = f * total;
        P.forEach((q, i) => { const k = i - Math.ceil(F / Vr), a = F + (k - .5) * Vr, si = a < total && a + Vr > 0; ver(q, si); if (!si) return; const xa = enQ(a), xb = enQ(a + Vr), m = 5, s = Array.from({ length: m + 1 }, (_, j) => mezcla(xa, xb, j / m)); pon(q, { d: `${camino(...s.map(x => orilla(x, 1)))}L${camino(...s.reverse().map(x => orilla(x, -1))).slice(1)}Z`, class: ((k % cada) + cada) % cada === 0 ? 'fm-esta' : k & 1 ? 'fm-b' : 'fm-a' }); });
        const x = enQ(F), w = u(x), v = 2 / mezcla(1, .5, w), alt = .6 * (Y[0] - y(x)) / (Y[0] - Y[1]), E = 500 * v * v, G = 10000 * alt, p = 18000 - E - G; b(X0, B, [[p * U, 'a', miles(Math.round(p / 100) * 100)], [E * U, 'e', E * U > 52 ? miles(Math.round(E / 100) * 100) : ''], [G * U, 'b', G > 900 ? miles(Math.round(G / 100) * 100) : '']]);
        const xe = X0 + p * U + E * U / 2, xg = X0 + (p + E) * U + G * U / 2; pon(T[0], { x: X0 }); pon(T[1], { x: r1(Math.max(xe, X0 + 130)) }); pon(T[2], { x: r1(Math.max(xg, xe + 84)) }); claro(T[2], entre(G, 900, 1800));
        const o = lejosDeLaOrilla(x - 30, x + 30, W, 6, 50), m = Math.hypot(1, dy(x)), nx = dy(x) / m; escribe(nv, `${dec(v)} m/s`); pon(nv, { x: r1(clamp(x + nx * (r(x) + 50), 40, W - 40)), y: r1(y(x) - (r(x) + 12) / m) }); claro(nv, o); escribe(nh, alt > .04 ? `h = ${alt.toFixed(1)} m` : ''); ver(nh, false);
      },
      corre: ({ f }, seg) => { const g = f + seg * .8 * Vr / total; return { f: g > 1.02 ? g - 1.04 : g }; },
      asas: [{ nombre: 'La rebanada de agua', en: ({ f }) => { const x = enQ(f * total); return x > 24 && x < W - 24 ? [x, y(x)] : null; }, r: 10, dicho: ({ f }) => { const x = enQ(f * total); return `a ${dec(.6 * (Y[0] - y(x)) / (Y[0] - Y[1]))} metros de altura`; }, mueve: (e, x) => { const q = clamp(x, 26, W - 26); let i = clamp((q + 30) / h, 0, N - .001), a = Math.floor(i); return { f: mezcla(Q[a], Q[a + 1], i - a) / total, mano: true }; }, pasa: (e, d) => ({ f: clamp(e.f + .03 * d, .04, .96) }), suelta: () => ({ mano: false }) }]
    };
  }
};

/* ---------- El tanque, sus agujeros y la llave ----------
   El hueco del tanque mide lo mismo en todos los dibujos: el doble de alto que de ancho. «alTanque»: de su boca a donde se apoya. */
const HUECO = { w: 138, h: 276 }, alTanque = () => { const { a, c, d } = IL['fluidos-bote']; return HUECO.h * (d[1] - a[1]) / (c[1] - a[1]); };
function tanque(p, x, y, nivel) {
  const { w, h } = HUECO, { a, b, c, d, de } = IL['fluidos-bote'], kx = w / (b[0] - a[0]), ky = h / (c[1] - a[1]); recta(p, x - 1, nivel, w + 2, y + h - nivel + 1, 'fm-agua'); linea(p, x, nivel, x + w, nivel, 'fm-agua__linea');
  ilustra(p, 'fluidos-bote', x - a[0] * kx, y - a[1] * ky, de[0] * kx, de[1] * ky); return { fuera: x + (d[0] - a[0]) * kx, abajo: y + alTanque() };
}
// El agujero: el agua atraviesa la pared.
const agujero = (p, x0, x1, H) => { const r = recta(p, x0 - 2, 0, x1 - x0 + 3, H, 'fm-a'); return y => pon(r, { y: r2(y - H / 2) }); };
// Con h en metros, v² = 20h. Si la raíz no es exacta, va con «≈».
const raizDe = q => { const v = Math.sqrt(q), exacta = Math.abs(v - Math.round(v * 10) / 10) < 1e-9; return { v, exacta, s: `${exacta ? '' : '≈ '}${dec(v)}` }; };

/* ---------- Torricelli: la gota que cae y el chorro que sale ----------
   La gota cae desde la superficie y, al llegar a la altura del agujero, lleva la misma rapidez que el agua que sale. Los dos van en
   la misma cámara lenta. */
const TO = { S: 190, X: 87, Y: 72, NIVEL: 86, PISO: 383, GX: 35, K: 11.5, H: 9, LENTO: 5, EMPIEZA: .8, QUEDA: 2.2, W: 560, IMAN: [.2, .45, .8, 1.25] };
const torricelli = con({ h: .45, t: YA }, { t: 3 }, {
  caja: () => [0, 0, 560, 412],
  arma: (capa, e0) => {
    const { S, X, Y, NIVEL, PISO, GX, K, H, LENTO, EMPIEZA, QUEDA, W, IMAN } = TO, dos = e0.dos, yh = h => NIVEL + S * h, T = h => Math.sqrt(h / 5);
    const mira = linea(capa, GX - 22, 0, X + HUECO.w, 0, 'fg-linea fg-linea--punteada'); if (!dos) linea(capa, GX - 22, NIVEL, X - 6, NIVEL, 'fg-linea fg-linea--punteada'); ver(mira, !dos);
    const { fuera, abajo } = tanque(capa, X, Y, NIVEL); if (PISO - abajo > 2) recta(capa, X - 14, abajo, HUECO.w + 28, PISO - abajo, 'fm-banco'); if (!dos) linea(capa, X, 0, X + HUECO.w, 0, 'fm-nada'); const dentro = linea(capa, X, 0, X + HUECO.w, 0, 'fg-linea fg-linea--punteada'); ver(dentro, !dos);
    const J = (dos || [0]).map((_, i) => ({ c: chorro(capa, 16), a: agujero(capa, X + HUECO.w, fuera, H), f: rapida(capa, K), m: cota(capa, { letra: 'fg-t--acento', dx: 9, lado: dos ? -1 : 1 }), charco: crea('ellipse', { rx: 17, ry: 3.6, class: 'fm-charco' }, capa), i }));
    recta(capa, 0, PISO, W, 6, 'fm-suelo'); J.forEach(j => capa.append(j.charco));
    const g = dos ? null : gota(capa, 7.5), fg = dos ? null : flecha(capa, 'tz-flecha', 14), ng = dos ? null : rotulo(capa, GX, 0, '', 'fg-t--acento');
    return {
      pinta: ({ h, t }) => {
        (dos || [h]).forEach((q, i) => { const { c, a, f, m, charco } = J[i], y = yh(q), v = Math.sqrt(20 * q), caida = (PISO - y) / S, tf = Math.sqrt(caida / 5); a(y); c(fuera, y - H / 2, H, v, S, .05, t / LENTO, tf); f(fuera + 6, y - H / 2 - 11, v, `${dec(v)} m/s`); const x = dos ? X + 76 + i * 34 : X + 40; m(x, NIVEL, x, y, `${num(q, 2)} m`); pon(charco, { cx: r1(fuera + v * tf * S), cy: PISO + .6 }); });
        if (dos) return; const y = yh(h); pon(mira, { y1: r2(y), y2: r2(y) }); pon(dentro, { y1: r2(y), y2: r2(y) });
        const D = T(h) * LENTO, ta = clamp((t % (EMPIEZA + D + QUEDA)) - EMPIEZA, 0, D) / LENTO, s = t % (EMPIEZA + D + QUEDA), o = Math.min(entre(s, 0, .35), 1 - entre(s, EMPIEZA + D + QUEDA - .35, EMPIEZA + D + QUEDA)), yg = NIVEL + 5 * ta * ta * S, v = 10 * ta, llego = s >= EMPIEZA + D - 1e-6;
        lleva(g, GX, yg); claro(g, o); fg(GX, yg, GX, yg + K * v); if (v * K > 1.2) pon(fg.g, { opacity: o < .996 ? r2(o) : null }); escribe(ng, `${dec(Math.sqrt(20 * h))} m/s`); pon(ng, { y: r1(yg - 16) }); claro(ng, llego ? o * entre(s, EMPIEZA + D, EMPIEZA + D + .25) : 0);
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % 1e4 }),
      asas: dos ? [] : [{ nombre: 'La profundidad del agujero', en: ({ h }) => [X + 40, yh(h)], r: 11, dicho: ({ h }) => `${num(h, 2)} metros bajo la superficie: ${dec(Math.sqrt(20 * h))} metros por segundo`, mueve: (e, x, y) => ({ h: imana(clamp(Math.round((y - NIVEL) / S * 20) / 20, .1, 1.25), IMAN, .04) }), pasa: (e, d) => ({ h: clamp(Math.round((e.h + .05 * Math.sign(d)) * 20) / 20, .1, 1.25) }) }]
    };
  },
  dice: ({ h }) => { const q = 20 * h, r = raizDe(q); return { v2: `v² = 20 × ${num(h, 2)} = ${dec(q, 2)}`, v: `v ${r.exacta ? '=' : '≈'} ${dec(r.v)}&nbsp;m/s` }; },
  todos: () => [{ h: 1.25 }, { h: .65 }]
});

/* ---------- El bote con agujeros ----------
   El agua llega a 1 m y no baja: una llave lo sigue llenando. Va 8 veces más despacio. */
const BO = { S: 250, X: 62, PISO: 366, H: 9, K: 14, LENTO: 8, ABRE: .8, W: 560, AG: [.8, .5, .2], alto: { chorros: 412, salida: 392, cae: 392, llega: 470, maximo: 424, trampa: 392 } };
const sale = y => Math.sqrt(20 * (1 - y)), enElAire = y => Math.sqrt(y / 5), llegaA = y => sale(y) * enElAire(y);
const bote = con({ ver: 'chorros', y: .5, t: YA }, { t: 4.4 }, {
  caja: (modo, e) => [0, 0, 560, BO.alto[e.ver]],
  arma: (capa, e0) => {
    const { S, X, PISO, H, K, LENTO, ABRE, W } = BO, V = e0.ver, NIVEL = PISO - S, Y = PISO - alTanque(), LL = 64, yh = q => PISO - S * q, solo = V === 'maximo' || V === 'trampa', AG = V === 'trampa' ? [.2] : V === 'maximo' ? [null] : BO.AG;
    const cae = recta(capa, X + 42, 0, 9, 0, 'fm-chorro'); pon(cae, { y: LL - 2, height: NIVEL - LL + 3 }); const { fuera } = tanque(capa, X, Y, NIVEL); llave(capa, X + 46.5, LL, .19);
    // el de arriba pasa detrás del de en medio: sus agujeros están uno junto al otro
    const J = AG.map(() => ({ c: chorro(capa, 14), a: agujero(capa, X + HUECO.w, fuera, H) })), G = V === 'cae' ? AG.map(() => ({ va: traza(capa, null, 'fm-curva'), l: linea(capa, 0, 0, 0, 0, 'fg-linea fg-linea--punteada'), s: circulo(capa, 0, 0, 6, 'fm-sombra'), g: gota(capa, 6.5) })) : [];
    const suelo = recta(capa, 0, PISO, W, 6, 'fm-suelo'), Q = AG.map(() => crea('ellipse', { rx: 17, ry: 3.6, class: 'fm-charco' }, capa)); void suelo;
    const F = ['chorros', 'salida', 'trampa'].includes(V) ? AG.map(() => rapida(capa, K)) : [];
    const C = V === 'chorros' ? [cota(capa), cota(capa), rotulo(capa, fuera + .8 * S, PISO + 43, '0.8 m', 'fg-t'), rotulo(capa, fuera + S - 15, PISO + 43, '1 m', 'fg-t--acento', der)] : [];
    const D = V === 'salida' ? AG.map((q, i) => { const n = rotulo(capa, X + 57 + i * 28, [NIVEL + 32, NIVEL + 96, NIVEL + 172][i], `${dec(1 - q)} m`, 'fg-t', izq), c = cota(capa); void n; return c; }) : V === 'trampa' ? [cota(capa, { letra: 'fg-t--acento', dx: 11 }), cota(capa, { letra: 'fg-t', dx: 11 })] : []; if (V === 'trampa') linea(capa, X + 74, yh(.2), X + HUECO.w - 4, yh(.2), 'fg-linea fg-linea--punteada');
    const T = V === 'cae' ? AG.map(q => rotulo(capa, X + HUECO.w - 14, yh(q) + 7, `${dec(enElAire(q), 2)} s`, 'fg-t--acento', izq)) : [], reloj = V === 'cae' ? rotulo(capa, 480, 60, '', 'tz-t') : null;
    const B = V === 'llega' ? AG.map((q, i) => { const y = PISO + 20 + i * 29; rotulo(capa, fuera - 14, y + 17, ['arriba', 'en medio', 'abajo'][i], 'tz-t', izq); return { y, r: Array.from({ length: 4 }, (_, j) => recta(capa, 0, y, 0, 22, j & 1 ? 'fm-b' : 'fm-a')), o: recta(capa, fuera, y, 0, 22, 'fm-orilla'), n: rotulo(capa, fuera + llegaA(q) * S + 12, y + 18, `${dec(llegaA(q))} m`, 'fg-t--acento', der) }; }) : [];
    let M = null; if (V === 'maximo') { const P = Array.from({ length: 61 }, (_, i) => { const a = Math.PI * i / 60; return [fuera + S * Math.sin(a), PISO - S * (1 - Math.cos(a)) / 2]; }); traza(capa, camino(...P), 'fm-curva'); M = { baja: linea(capa, 0, 0, 0, 0, 'fg-linea fg-linea--punteada'), va: linea(capa, 0, 0, 0, 0, 'fg-linea fg-linea--punteada'), p: circulo(capa, 0, 0, 6, 'fm-punto'), m: cota(capa, { dy: 24, letra: 'fg-t--acento' }), h: cota(capa, { letra: 'fg-t', dx: 11 }) }; }
    const DURA = V === 'llega' ? 6.6 : 5.6;
    return {
      pinta: ({ y: alt, t }) => {
        const s = V === 'cae' || V === 'llega' ? t % DURA : t, corrio = Math.max(0, s - ABRE) / LENTO, o = V === 'cae' || V === 'llega' ? 1 - entre(s, DURA - .5, DURA) : 1;
        AG.forEach((q0, i) => {
          const q = q0 === null ? alt : q0, y = yh(q), v = sale(q), tf = enElAire(q), { c, a } = J[i]; a(y);
          if (V === 'cae') { const ta = Math.min(corrio, tf), yg = y + 5 * ta * ta * S, x = fuera + v * ta * S, { l, s: som, g, va: va1 } = G[i], si = corrio < tf ? 1 : 1 - entre(corrio, tf, tf + .03); pon(va1, { d: ta > .004 ? `M${r2(fuera)} ${r2(y)}Q${r2(fuera + v * ta * S / 2)} ${r2(y)} ${r2(fuera + v * ta * S)} ${r2(yg)}` : null }); claro(va1, o); lleva(g, x, yg); pon(som, { cx: r1(fuera + 14), cy: r2(yg) }); claro(g, si); claro(som, si); pon(l, { x1: r1(fuera + 20), x2: r2(x), y1: r2(yg), y2: r2(yg) }); claro(l, x - fuera > 26 ? si : 0); claro(T[i], corrio >= tf ? o * entre(corrio, tf, tf + .03) : 0); c(fuera, y - H / 2, H, v, S, .05, 0, 0); }
          else c(fuera, y - H / 2, H, v, S, V === 'llega' ? .1 : .05, V === 'llega' ? 0 : s / LENTO, V === 'maximo' || V === 'trampa' || V === 'salida' ? tf : Math.min(corrio, tf));
          const llego = V === 'maximo' || V === 'trampa' || V === 'salida' || corrio >= tf; pon(Q[i], { cx: r1(fuera + v * tf * S), cy: PISO + .6 }); claro(Q[i], llego ? (V === 'cae' ? o * entre(corrio, tf, tf + .03) : 1) : 0);
          if (F[i]) F[i](fuera + 6, y - H / 2 - 10, v, `${dec(v)} m/s`);
          if (B[i]) { const L = v * Math.min(corrio, tf) * S, h = v * .1 * S, { r, o: orla, n } = B[i]; r.forEach((n1, j) => { const w = clamp(L - j * h, 0, h); ver(n1, w > .3); if (w > .3) pon(n1, { x: r2(fuera + j * h), width: r2(w) }); }); ver(orla, L > 1); pon(orla, { width: r2(Math.max(0, L)) }); claro(n, corrio >= tf ? o : 0); }
        });
        if (V === 'cae') { escribe(reloj, `${Math.min(corrio, .4).toFixed(2)} s`); claro(reloj, corrio > 0 ? o : 0); }
        if (V === 'salida') AG.forEach((q, i) => { const x = X + 65 + i * 28; D[i](x, NIVEL, x, yh(q), ''); });
        if (V === 'trampa') { D[0](X + 74, NIVEL, X + 74, yh(.2), '0.8 m'); D[1](X + 74, yh(.2), X + 74, PISO, '0.2 m'); }
        if (V === 'chorros') { C[0](fuera, PISO + 18, fuera + .8 * S, PISO + 18, ''); C[1](fuera + .8 * S, PISO + 18, fuera + S, PISO + 18, ''); }
        if (M) { const y = yh(alt), d = llegaA(alt) * S, x = fuera + d; M.va && pon(M.va, { x1: r1(fuera + 4), x2: r2(x), y1: r2(y), y2: r2(y) }); pon(M.baja, { x1: r2(x), x2: r2(x), y1: r2(y), y2: PISO }); pon(M.p, { cx: r2(x), cy: r2(y) }); M.m(fuera, PISO + 18, x, PISO + 18, `${dec(d / S, 2)} m`); M.h(X + 46, PISO - 8, X + 46, y, ''); }
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % (V === 'cae' || V === 'llega' ? DURA : 1e4) }),
      asas: V === 'maximo' ? [{ nombre: 'La altura del agujero', en: ({ y }) => [X + 46, yh(y)], r: 11, dicho: ({ y }) => `a ${num(y, 2)} metros del piso, el agua llega a ${dec(llegaA(y), 2)} metros`, mueve: (e, x, y) => ({ y: imana(clamp(Math.round((PISO - y) / S * 20) / 20, .1, .9), [.5], .04) }), pasa: (e, d) => ({ y: clamp(Math.round((e.y - .05 * Math.sign(d)) * 20) / 20, .1, .9) }) }] : []
    };
  },
  dice: ({ y }) => ({ alto: `${num(y, 2)}&nbsp;m`, llega: `${Math.abs(llegaA(y) * 100 - Math.round(llegaA(y) * 100)) < 1e-6 ? '' : '≈ '}${dec(llegaA(y), 2)}&nbsp;m` }),
  todos: () => [{ y: .35 }]
});

/* ---------- El aire rápido: el atomizador, la regadera y el techo ---------- */
// El atomizador: la pera se aprieta, el aire pasa sobre el tubito, el líquido sube y sale en gotitas.
const AT = { W: 372, X: 14, Y: 34, DURA: 4.4, N: 30 };
const atomizador = con({ t: YA }, { t: 1.5 }, {
  caja: () => [0, 0, 400, 316],
  arma: capa => {
    const { W, X, Y, DURA, N } = AT, q = IL['fluidos-atomizador'], [A, B] = q.de, k = W / A, en = ([x, y]) => [X + x * k, Y + y * k], P = 437, BY = 192, [bx, by] = en(q.boquilla), [tx, ty] = en(q.tubo), yl = en(q.liquido)[1];
    trozo(capa, 'fluidos-atomizador', [0, 0, P, B, A, B], X, Y, P * k, B * k); trozo(capa, 'fluidos-atomizador', [P, BY, A - P, B - BY, A, B], X + P * k, Y + BY * k, (A - P) * k, (B - BY) * k); const pera = trozo(capa, 'fluidos-atomizador', [P, 0, A - P, BY, A, B], X + P * k, Y, (A - P) * k, BY * k);
    const sube = recta(capa, tx - 2.7, 0, 5.4, 0, 'fm-perfume'), aire = Array.from({ length: 4 }, () => linea(capa, 0, by, 0, by, 'fm-aire')), G = Array.from({ length: N }, (_, i) => ({ c: circulo(capa, 0, 0, 1.5 + (i * 7 % 5) * .32, 'fm-perfume'), a: (azar(i)[0] - .5) * .62, n: .95 + azar(i)[1] * .75, l: 62 + (i * 13 % 7) * 6 }));
    const F = [92, 372].map(x => { const f = sobre(capa, 'tz-flecha tz-flecha--neutra', 13), u = X + x * k; f(u, yl - 44, u, yl - 4); return f; }); void F;
    return {
      pinta: ({ t }) => {
        const ap = va(t, .5, .95) * (1 - va(t, 1.6, 2.7)), H = BY * k * (1 - .26 * ap), L = (A - P) * k * (1 - .05 * ap); pon(pera, { y: r2(Y + 96 * k - H / 2), height: r2(H), width: r2(L) });
        const s = va(t, .6, .95) * (1 - va(t, 1.85, 2.6)), y = mezcla(yl, ty + 1, s); ver(sube, s > .01); if (s > .01) pon(sube, { y: r2(y), height: r2(yl - y + 1) });
        aire.forEach((l, i) => { const u = entre(t, .5 + i * .22, .95 + i * .22), x = mezcla(X + 408 * k, bx + 6, u), o = u > 0 && u < 1 ? 1 : 0; claro(l, o * .9); if (o) pon(l, { x1: r1(x), x2: r1(Math.min(X + 408 * k, x + 26)) }); });
        G.forEach(({ c, a, n, l }) => { const e = t - n, si = e > 0 && e < 1.25; ver(c, si); if (!si) return; const d = l * (1 - Math.exp(-3.4 * e)) * 1.18; pon(c, { cx: r1(bx - 3 - d * Math.cos(a)), cy: r1(by + d * Math.sin(a) + 12 * e * e), opacity: r2(Math.min(1, (1.25 - e) * 2.2)) }); });
      },
      corre: vuelve(DURA)
    };
  }
});
// La regadera: el agua jala aire, la presión de adentro baja y la de afuera mete la cortina.
const RE = { X: 34, Y: 12, W: 186, CX: 322, CY: 20, L: 276, D: [30, -13], N: 22, PISO: 306, EMPIEZA: .7, ACABA: 5.6, DURA: 8.2 };
const regadera = con({ t: YA }, { t: 4 }, {
  caja: () => [0, 0, 400, 316],
  arma: capa => {
    const { X, Y, W, CX, CY, L, D, N, PISO, EMPIEZA, ACABA, DURA } = RE, q = IL['fluidos-regadera'], k = W / q.de[0], x0 = X + q.izquierda[0] * k + 5, x1 = X + q.derecha[0] * k - 5, y0 = Y + q.izquierda[1] * k, h = L / N;
    recta(capa, X - 9, 0, 9, PISO, 'fm-muro'); const R = Array.from({ length: 11 }, (_, i) => { const u = i / 10, a = mezcla(x0, x1, u); return { l: linea(capa, a, y0, a + (u - .5) * 16, PISO, 'fm-hilo'), f: (i * .618) % 1 }; }), id = unico('fm-riega'), cl = recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, y0, 400, 0); R.forEach(({ l }) => pon(l, { 'clip-path': `url(#${id})` }));
    ilustra(capa, 'fluidos-regadera', X, Y, W); recta(capa, 0, PISO, 400, 6, 'fm-suelo');
    const tela = traza(capa, null, 'fm-cortina'), dobleces = [.25, .5, .75].map(u => ({ u, n: traza(capa, null, 'fm-cortina__doblez') })), filo = traza(capa, null, 'fm-cortina__filo'); linea(capa, CX - 12, CY + 5, CX + D[0] + 14, CY + D[1] - 5.5, 'fm-palito'); const F = [.42, .72].map(u => ({ u, f: flecha(capa, 'tz-flecha tz-flecha--neutra', 13) }));
    return {
      pinta: ({ t }) => {
        const agua = entre(t, EMPIEZA, EMPIEZA + .5), fin = entre(t, ACABA, ACABA + .5), m = va(t, EMPIEZA + .5, EMPIEZA + 2.1) * (1 - va(t, ACABA + .3, ACABA + 1.9));
        pon(cl, { y: r1(mezcla(y0, PISO, fin)), height: r1(Math.max(0, mezcla(y0, PISO, agua) - mezcla(y0, PISO, fin))) }); R.forEach(({ l, f }) => pon(l, { 'stroke-dashoffset': r1(-(t * 230 + f * 60) % 1000) }));
        let x = CX, y = CY; const P = [[x, y]]; for (let i = 0; i < N; i++) { const u = (i + .5) / N, a = -m * .205 * Math.min(1, u * 3) - m * .06 * u * Math.sin(2.1 * t + 3.4 * u); x += h * Math.sin(a); y += h * Math.cos(a); P.push([x, y]); }
        const corre = u => P.map(([a, b]) => [a + D[0] * u, b + D[1] * u]); pon(tela, { d: `${camino(...P)}L${camino(...corre(1).reverse()).slice(1)}Z` }); pon(filo, { d: camino(...P) }); dobleces.forEach(({ u, n }) => pon(n, { d: camino(...corre(u)) }));
        F.forEach(({ u, f }) => { const [a, b] = P[Math.round(u * N)], o = a + D[0] + 6, v = b + D[1]; f(o + 30, v, o, v); claro(f.g, entre(m, .1, .5)); });
      },
      corre: vuelve(DURA)
    };
  }
});
// El techo de lámina: arriba el viento va rápido; adentro el aire está quieto y empuja hacia arriba.
const TE = { X: 62, Y: 150, W: 268, PISO: 306, DURA: 7.4, N: 12 };
const techo = con({ t: YA }, { t: 3.5 }, {
  caja: () => [0, 0, 400, 316],
  arma: capa => {
    const { X, Y, W, PISO, DURA, N } = TE, c = IL['fluidos-casa-sin-techo'], l = IL['fluidos-techo-lamina'], k = W / c.de[0], alto = c.de[1] * k, y = PISO - alto; void Y; const esc = escena(capa, 400, 0, PISO + 6);
    const V = Array.from({ length: N }, (_, i) => ({ n: linea(esc, 0, 0, 0, 0, 'fm-aire'), y: 18 + azar(i)[0] * (y - 46), f: azar(i)[1], L: 34 + (i * 5 % 4) * 12, v: .5 + (i * 3 % 5) * .05 })); ilustra(esc, 'fluidos-casa-sin-techo', X, y, W); recta(esc, 0, PISO, 400, 6, 'fm-suelo');
    const F = [.3, .72].map(u => { const f = sobre(esc, 'tz-flecha tz-flecha--neutra', 13); return { f, x: X + W * u }; }), g = grupo(esc), kl = W * 1.055 / l.de[0], wl = l.de[0] * kl; ilustra(g, 'fluidos-techo-lamina', -wl, -l.izquierda[1] * kl, wl); cortinas(esc, 400, 0, y - 6, 34);
    return {
      pinta: ({ t }) => {
        const viento = va(t, .4, 1.3) * (1 - entre(t, DURA - 1.1, DURA - .4)); const tiembla = va(t, 1.4, 1.9) * (1 - entre(t, 3.4, 3.7)), alza = va(t, 2.4, 3.7), vuela = entre(t, 3.7, 6.1), giro = 1.1 * tiembla * (1 + Math.sin(9 * t)) + 11 * alza + 5 * vuela, o = Math.min(1, 1 - entre(t, 5.3, 6.1) + entre(t, DURA - .5, DURA)), vuelto = t > 6.2, gx = X + W * 1.0275 + (vuelto ? 0 : 150 * vuela * vuela), gy = y - (vuelto ? 0 : 74 * blando(vuela)); lleva(g, gx, gy, vuelto ? 0 : giro); claro(g, vuelto ? entre(t, DURA - .5, DURA) : o);
        // el viento pasa por arriba del techo: ningún hilo lo atraviesa
        const tan = Math.tan((vuelto ? 0 : giro) / GR), libra = (x, a) => x < gx - wl - 8 || x > gx + 8 ? 1 : entre(gy - (gx - x) * tan - a, 8, 22); V.forEach(({ n, y: a, f, L, v }) => { const u = (f + t * v) % 1, x = -L + u * (400 + L); claro(n, viento * .9 * Math.min(libra(x, a), libra(x + L / 2, a), libra(x + L, a))); pon(n, { x1: r1(x), x2: r1(x + L), y1: r1(a), y2: r1(a) }); });
        F.forEach(({ f, x }) => { f(x, y + 54, x, y + 14); f.ver(entre(t, 1, 1.5) * (1 - entre(t, 4.2, 4.7))); });
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- La viscosidad: una canica en tres líquidos ----------
   Una canica de vidrio de 16 mm cae 15 cm, a su tiempo de verdad. En la miel llega enseguida a su rapidez de siempre,
   v = 2(ρv − ρm)gr²/9μ, con μ = 1.6 Pa·s caliente y 10 Pa·s fría; en el agua acelera, y la frena la resistencia. */
const CA = { S: 17, R: 13.6, Y: 76, W: 112, X: [38, 224, 410], PISO: 364, EMPIEZA: .9, QUEDA: 2.3, T: [.29, 1.5, 9.6], N: ['agua', 'miel caliente', 'miel fría'], C: ['fm-agua', 'fm-miel fm-miel--tibia', 'fm-miel'] };
const cayo = [t => .141 * Math.log(Math.cosh(5.95 * t)) / .15, t => t / 1.5, t => t / 9.6];
const canicas = con({ t: YA }, { t: 11.2 }, {
  caja: () => [0, 0, 560, 412],
  arma: capa => {
    const { S, R, Y, W, X, PISO, EMPIEZA, QUEDA, T, N, C } = CA, y0 = Y + R, y1 = PISO - 6 - R, DURA = EMPIEZA + T[2] + QUEDA; if (Math.abs((y1 - y0) / S - 15) > .1) console.error('canicas: no caen 15 cm');
    linea(capa, 10, PISO + 1, 550, PISO + 1, 'fg-eje');
    const V = X.map((x, i) => { recta(capa, x, Y, W, PISO - 6 - Y, C[i]); const c = grupo(capa); ilustra(c, 'fluidos-canica', -R, -R, 2 * R); linea(capa, x, Y, x + W, Y, i ? 'fm-miel__linea' : 'fm-agua__linea'); traza(capa, `M${x - 3} 46V${PISO - 8}Q${x - 3} ${PISO - 1} ${x + 4} ${PISO - 1}H${x + W - 4}Q${x + W + 3} ${PISO - 1} ${x + W + 3} ${PISO - 8}V46`, 'fm-vidrio'); rotulo(capa, x + W / 2, PISO + 30, N[i], 'tz-t'); return { c, x: x + W / 2, n: rotulo(capa, x + W / 2, 28, '', 'fg-t') }; });
    return {
      pinta: ({ t }) => { const o = seVe(t, DURA); V.forEach(({ c, x, n }, i) => { const s = Math.max(0, t - EMPIEZA), u = s >= T[i] ? 1 : clamp(cayo[i](s), 0, 1); lleva(c, x, mezcla(y0, y1, u)); claro(c, o); escribe(n, `${Math.min(s, T[i]).toFixed(1).replace('0.0', '0')} s`); n.classList.toggle('fg-t--acento', s >= T[i]); claro(n, s > 0 ? o : 0); }); },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- La tensión superficial: el zapatero y lo que jala cada molécula ----------
   La superficie se hunde un milímetro bajo cada pata y regresa a su nivel en unos 2.7 mm. En la lupa, las moléculas: la de
   adentro tiene vecinas alrededor; la de la superficie, no arriba. */
const PI = { W: 560, X: 22, Y: 34, ANCHO: 516, HONDO: 12.6, CAP: 34, PATAS: [[3, 46], [86, 125], [293, 307.5], [321, 335], [710.5, 777.5], [829.6, 889]], LUPA: [388, 268, 128], PASO: 52 };
const piel = con({ t: 0 }, { t: 0 }, {
  caja: () => [0, 0, 560, 404],
  arma: capa => {
    const { W, X, Y, ANCHO, HONDO, CAP, PATAS, LUPA: [cx, cy, R], PASO } = PI, q = IL['fluidos-zapatero'], k = ANCHO / q.de[0], pie = Y + q.agua[1] * k, nivel = pie - HONDO, P = PATAS.map(([a, b]) => [X + a * k, X + b * k]);
    // cada pata hunde la superficie, y dos patas juntas comparten su hueco
    const hunde = x => { let s = 0; for (const [a, b] of P) { const d = x < a ? a - x : x > b ? x - b : 0; s = Math.max(s, Math.exp(-d / CAP)) + .35 * Math.min(s, Math.exp(-d / CAP)) * (1 - Math.max(s, Math.exp(-d / CAP))); } return nivel + HONDO * Math.min(1, s); };
    const L = []; for (let x = -4; x <= W + 4; x += 3) L.push([x, hunde(x)]); const esc = escena(capa, W, 0, 404), FONDO = 398;
    traza(esc, `${camino(...L)}V${FONDO}H-4Z`, 'fm-agua'); ilustra(esc, 'fluidos-zapatero', X, Y, ANCHO); traza(esc, camino(...L), 'fm-agua__linea fm-agua__linea--gruesa'); cortinas(esc, W, nivel - 6, FONDO, 40);
    const id = unico('fm-lupa'), px = 330, py = hunde(px); circulo(crea('clipPath', { id }, crea('defs', {}, capa)), cx, cy, R); traza(capa, `M${px - 7} ${r1(py + 6)}L${cx - R * .8} ${cy - R * .6}M${px + 7} ${r1(py + 6)}L${cx + R * .8} ${cy - R * .6}`, 'fm-lupa__guia'); circulo(capa, px, py, 7, 'fm-lupa__mira'); circulo(capa, cx, cy, R, 'fm-lupa'); const g = crea('g', { 'clip-path': `url(#${id})` }, capa), sy = cy - 42; recta(g, cx - R, sy - 14, 2 * R, R * 2, 'fm-agua');
    const M = []; for (let f = 0; f < 5; f++) for (let c = -4; c <= 4; c++) M.push({ x: cx + (c + (f & 1 ? .5 : 0)) * PASO, y: sy + f * PASO * .866, a: (f * 9 + c) * 2.399, n: circulo(g, 0, 0, 17, 'fm-molecula'), f, c });
    const A = [], jala = (m, clase, L1) => L1.forEach(a => A.push({ m, a, f: flecha(capa, clase, 13) })), sup = M.find(m => m.f === 0 && m.c === -1), dentro = M.find(m => m.f === 2 && m.c === 1); for (const m of [sup, dentro]) m.n.classList.add('fm-molecula--esta');
    jala(sup, 'tz-flecha', [0, 60, 120, 180]); jala(dentro, 'tz-flecha tz-flecha--neutra', [0, 60, 120, 180, 240, 300]); circulo(capa, cx, cy, R, 'fm-lupa__orilla');
    return {
      pinta: ({ t }) => { M.forEach(m => { m.u = m.x + 1.5 * Math.sin(2.3 * t + m.a); m.v = m.y + 1.5 * Math.cos(1.9 * t + 1.7 * m.a); pon(m.n, { cx: r2(m.u), cy: r2(m.v) }); }); A.forEach(({ m, a, f }) => { const c = Math.cos(a / GR), s = Math.sin(a / GR), l = 42 + 2 * Math.sin(2.6 * t); f(m.u + 8 * c, m.v + 8 * s, m.u + l * c, m.v + l * s); }); },
      corre: ({ t }, seg) => ({ t: (t + seg) % 1e3 })
    };
  }
});


/* ---------- La capilaridad ----------
   En tubos de 2, 1 y 0.5 mm por dentro, el agua sube 1.5, 3 y 6 cm, y el mercurio baja 0.55, 1.1 y 2.2 cm. A lo alto, 40 puntos por
   centímetro; a lo ancho los tubos van más gruesos, en la misma proporción entre ellos. */
const CP = { S: 40, A: [26, 13, 6.5], D: ['2 mm', '1 mm', '0.5 mm'], agua: { x0: 20, x1: 302, X: [66, 161, 256], n: 318, sube: [1.5, 3, 6], tope: 66, pie: 368 }, mercurio: { x0: 322, x1: 550, X: [358, 436, 514], n: 250, sube: [-.55, -1.1, -2.2], tope: 152, pie: 370 }, FONDO: 386, EMPIEZA: .6, ENTRA: .9, DURA: 9 };
const capilar = con({ t: YA }, { t: 6 }, {
  caja: () => [0, 0, 560, 446],
  arma: capa => {
    const { S, A, D, FONDO, EMPIEZA, ENTRA, DURA } = CP;
    const lado = (q, c, linea1, nombre) => {
      const { x0, x1, X, n, sube, tope, pie } = q, agua = c === 'fm-agua', baja = pie - n, G = grupo(capa); recta(G, x0, n, x1 - x0, FONDO - n, c); linea(G, x0, n, x1, n, linea1);
      const T = X.map((x, i) => { const w = A[i], g = grupo(capa); recta(g, x - w / 2 - 3, tope, w + 6, pie - tope, 'fm-tubito'); const hueco = agua ? null : recta(g, x - w / 2, n, w, 0, 'fm-tubito__hueco'), col = traza(g, null, c === 'fm-agua' ? 'fm-agua' : c); traza(g, `M${x - w / 2 - 1.5} ${tope}V${pie}M${x + w / 2 + 1.5} ${tope}V${pie}`, 'fm-tubito__pared'); const m = traza(g, null, linea1); rotulo(capa, x, FONDO + 25, D[i], 'tz-t'); return { g, x, w, col, m, hueco, n: agua ? rotulo(capa, x, tope - 13, `${sube[i]} cm`, 'fg-t--acento') : null }; });
      traza(capa, `M${x0 - 2} ${n - 26}V${FONDO + 1}H${x1 + 2}V${n - 26}`, 'fm-vidrio'); rotulo(capa, (x0 + x1) / 2, FONDO + 52, nombre, 'fg-t');
      return t => T.forEach(({ g, x, w, col, m, hueco, n: num1 }, i) => {
        const e = va(t, EMPIEZA, EMPIEZA + ENTRA), dy = -(1 - e) * baja, sale1 = entre(t, DURA - .5, DURA - .1), s = 1 - Math.exp(-Math.max(0, t - EMPIEZA - ENTRA * .6) / .55), h = sube[i] * S * s * e, y = n - h, dentro = dy + pie > n + 1, c1 = Math.min(w / 2, 7) * (agua ? 1 : -1) * s; void sale1;
        lleva(g, 0, dy); const yy = y - dy; ver(col, dentro); ver(m, dentro); if (hueco) { ver(hueco, dentro); pon(hueco, { y: r2(n - dy), height: r2(Math.max(0, yy - (n - dy))) }); } if (!dentro) { if (num1) claro(num1, 0); return; }
        const a = x - w / 2, b = x + w / 2, tapa = `M${a} ${r2(yy)}Q${x} ${r2(yy + 2 * c1)} ${b} ${r2(yy)}`; pon(col, { d: `${tapa}V${pie}H${a}Z` }); pon(m, { d: tapa }); if (num1) claro(num1, entre(s, .93, .99));
      });
    };
    const f1 = lado(CP.agua, 'fm-agua', 'fm-agua__linea', 'agua'), f2 = lado(CP.mercurio, 'fm-mercurio', 'fm-mercurio__linea', 'mercurio');
    return { pinta: ({ t }) => { const u = t > DURA - 1.1 ? EMPIEZA + ENTRA * (1 - entre(t, DURA - 1.1, DURA)) : t; f1(u); f2(u); }, corre: vuelve(DURA) };
  }
});

/* ---------- El clip y la gota de jabón ----------
   El vaso y el clip van a la misma escala: 75 y 29 mm. Se ven un poco desde arriba, así que lo acostado se aplasta. La onda del
   jabón se abre desde donde cae la gota hasta la orilla del agua.
   En la lupa, el alambre, de 0.9 mm: la superficie se hunde otro tanto y regresa a su nivel en unos 2.7 mm. Jala a los dos lados
   a lo largo de sí misma, y lo que jala hacia arriba es justo el peso. El jabón baja la tensión a menos de la mitad. */
const CL = { X: 6, Y: 148, W: 200, LARGO: 74, PLANO: .6, GX: 56, GOTERO: 138, LUPA: [378, 272, 98], R: 25, HUNDE: 48, CAP: 150, JALA: 62, DURA: 7.8, CAE: 1.4, TOCA: 1.8, SUELTA: 2.6, FONDO: 4.9 };
const clip = con({ t: YA }, { t: 1.3 }, {
  caja: () => [0, 0, 480, 412],
  arma: capa => {
    const { X, Y, W, LARGO, PLANO, GX, GOTERO, LUPA: [ux, uy, UR], R, HUNDE, CAP, JALA, DURA, CAE, TOCA, SUELTA, FONDO } = CL, v = IL['fluidos-vaso-agua'], c = IL['fluidos-clip'], go = IL['fluidos-gotero'], k = W / v.de[0], en = ([a, b]) => [X + a * k, Y + b * k], [cx, cy] = en(v.centro), [ox, oy] = en(v.orilla), RX = ox - cx, RY = oy - cy, fy = en(v.fondo)[1], jx = cx + GX, jy = cy + 2, x0 = cx - 24, y0 = cy + 2;
    ilustra(capa, 'fluidos-vaso-agua', X, Y, W); const ondas = [0, 1].map(() => crea('ellipse', { class: 'fm-onda' }, capa)), hoyo = crea('ellipse', { cx: x0, cy: y0 + 1.5, rx: LARGO * .55, ry: LARGO * .115, class: 'fm-hoyo' }, capa);
    const g = grupo(capa), plano = grupo(g), h = LARGO * c.de[1] / c.de[0]; ilustra(plano, 'fluidos-clip', -LARGO / 2, -h / 2, LARGO); const kg = GOTERO / go.de[1], punta = 4 + go.punta[1] * kg; ilustra(capa, 'fluidos-gotero', jx - go.punta[0] * kg, 4, go.de[0] * kg); const gotita = circulo(capa, jx, 0, 0, 'fm-jabon');
    const id = unico('fm-lupa'), mx = x0 + LARGO * .3, my = y0 + 1, sy = uy - 28, y1 = sy + HUNDE - 4; circulo(crea('clipPath', { id }, crea('defs', {}, capa)), ux, uy, UR); traza(capa, `M${r1(mx + 6)} ${r1(my - 4)}L${r1(ux - UR * .72)} ${r1(uy - UR * .69)}M${r1(mx + 4)} ${r1(my + 6)}L${r1(ux - UR * .86)} ${r1(uy + UR * .51)}`, 'fm-lupa__guia'); circulo(capa, mx, my, 7, 'fm-lupa__mira'); circulo(capa, ux, uy, UR, 'fm-lupa');
    const q = crea('g', { 'clip-path': `url(#${id})` }, capa), agua = traza(q, null, 'fm-agua'), piel1 = traza(q, null, 'fm-agua__linea fm-agua__linea--gruesa'), alambre = grupo(q); circulo(alambre, 0, 0, R, 'fm-acero'); traza(alambre, `M${-R * .56} ${-R * .34}A${R * .66} ${R * .66} 0 0 1 ${R * .1} ${-R * .65}`, 'fm-gota__brillo');
    const F = [-1, 1].map(() => flecha(capa, 'tz-flecha', 14)), P = sobre(capa, 'tz-flecha tz-flecha--neutra', 13); circulo(capa, ux, uy, UR, 'fm-lupa__orilla'); const n1 = rotulo(capa, ux, uy - UR - 14, 'tensión', 'fg-t--acento'), n2 = rotulo(capa, ux, uy + UR + 27, 'peso', 'tz-t');
    const alto = (x, D) => sy + D * Math.exp(-(Math.hypot(x, 22) - 22) / CAP), sube = D => (alto(R, D) - alto(R + 8, D)) / 8, parte = m => m / Math.hypot(1, m), PESO = 2 * JALA * parte(sube(HUNDE));
    return {
      pinta: ({ t }) => {
        const o = seVe(t, DURA), crece = entre(t, .8, CAE - .1), cae = entre(t, CAE, TOCA); claro(gotita, crece > 0 && t < TOCA ? o : 0); pon(gotita, { r: r2(4.6 * crece), cy: r2(mezcla(punta + 3.4 * crece, jy, cae * cae)) });
        ondas.forEach((n, i) => { const u = entre(t, TOCA + i * .3, TOCA + 1.1 + i * .3); claro(n, u > 0 && u < 1 ? Math.min(1, (1 - u) * 1.6) : 0); pon(n, { cx: r1(mezcla(jx, cx, u)), cy: r1(mezcla(jy, cy, u)), rx: r1(mezcla(5, RX - 3, u)), ry: r1(mezcla(1, RY - 1, u)) }); });
        const s = entre(t, SUELTA, FONDO), baja = s < .14 ? s * s / .28 : (s - .07) / .93, vaiven = Math.sin(3 * Math.PI * s) * (1 - s); lleva(g, mezcla(x0, cx - 6, s) + 13 * vaiven, mezcla(y0, fy - 2, baja), 16 * vaiven); pon(plano, { transform: `scale(1 ${r2(mezcla(PLANO, 1, Math.sin(Math.PI * s)))})` }); pon(g, { opacity: r2(o * mezcla(1, .84, entre(s, 0, .2))) }); claro(hoyo, o * (1 - entre(t, SUELTA - .15, SUELTA + .25)));
        // la lupa: con el jabón, la superficie jala menos, el alambre se va y ella regresa a su nivel
        const afloja = va(t, SUELTA - .7, SUELTA), e = Math.max(0, t - SUELTA), D = e > 0 ? (HUNDE + 9) * Math.exp(-3.6 * e) * Math.cos(7 * e) : HUNDE + 9 * afloja, ya = y1 + 9 * afloja + 40 * e + 110 * e * e, dentro = ya < uy + UR + R + 4, cabe = dentro && ya < uy + UR - 34 ? o : 0, L = []; for (let x = -UR - 4; x <= UR + 4; x += 6) L.push([ux + x, alto(x, D)]);
        const d = camino(...L); pon(piel1, { d }); pon(agua, { d: `${d}V${uy + UR + 4}H${ux - UR - 4}Z` }); claro(alambre, dentro ? o : 0); lleva(alambre, ux, ya); const jala = JALA * (1 - .6 * afloja), m = sube(D), si = e > 0 ? 0 : o;
        F.forEach((f, i) => { const z = i ? 1 : -1, a = ux + z * R, b = alto(R, D); f(a, b, a + z * jala / Math.hypot(1, m), b - jala * parte(m)); claro(f.g, si); }); P(ux, ya, ux, ya + PESO); P.ver(cabe); claro(n1, si); claro(n2, cabe);
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- Un tubo de los ejemplos: sus datos y lo que se busca ----------
   Las rebanadas van a escala: a la cuarta parte del área, cuatro veces más largas. Con «boquilla», el tubo es una manguera cortada
   a lo largo: por dentro mide el doble que la salida. */
const TR = { W: 560, Y: 116, R: 58, XA: 236, XB: 306, L: 26, K: 13, X: [122, 426] }, BQ = { S: .64, XB: 322, R: 29, X: [100, 440] };
const tramo = {
  final: { t: 0 },
  inicio: o => ({ v: 2, n: 2, a: [], b: [], t: 0, ...o }),
  caja: (modo, e) => e.boquilla ? [0, 24, 560, 184] : [0, 0, 560, 232],
  arma: (capa, e0) => {
    const { W, Y, L, K } = TR, q = e0.boquilla ? IL['fluidos-boquilla'] : null, S = BQ.S, izq0 = q ? BQ.XB - q.boca[0] * S : 0, XB = q ? BQ.XB : TR.XB, XA = q ? izq0 + q.anillo[0] * S : TR.XA, R = q ? BQ.R : TR.R, [xa, xb] = (q ? BQ : TR).X, R2 = R / e0.n, alto = q ? 44 : R;
    const mide = angosta(W, XA, XB, R)(R2), V0 = R * R * L * e0.v / 2, esc = escena(capa, W, Y - alto - 10, Y + alto + 10); if (q) ilustra(esc, 'fluidos-boquilla', izq0, Y - q.boca[1] * S, q.de[0] * S); const agua = rebanadas(esc, 44); if (q) traza(esc, [-1, 1].map(s => `M-10 ${Y + s * R}H${r1(XA)}L${XB} ${Y + s * R2}H${W + 10}`).join(''), 'fm-orilla'); else paredes(esc)(W, XA, XB, R, R2, Y); cortinas(esc, W, Y - alto - 10, Y + alto + 10, 34);
    const f = [xa, xb].map(() => sobre(capa, 'tz-flecha', 17)), u = e0.v * K, w = u * e0.n * e0.n; f[0](xa - u / 2, Y, xa + u / 2, Y); f[1](xb - w / 2, Y, xb + w / 2, Y);
    [[xa, e0.a], [xb, e0.b]].forEach(([x, T]) => T.forEach((s, i) => { if (s) rotulo(capa, x, i ? Y + alto + 34 : Y - alto - 18, s, /\?/.test(s) ? 'fg-t--acento' : 'fg-t'); }));
    return { pinta: ({ t }) => { agua(mide.vol, mide.r, Y, V0, V0 * (t * 1.1 + .4), [XA, XB]); }, corre: ({ t }, seg) => ({ t: (t + seg) % 1e3 }) };
  }
};

/* ---------- Las cuentas ----------
   Lo que se dibuja se comprueba al cargar: si un número no cuadra, se avisa en la consola. */
(() => {
  const casi = (a, b, e = 1e-6) => Math.abs(a - b) <= e, falla = s => console.error('fluidos: ' + s);
  for (const A of AREAS) if (!casi(A * v2(A), 300) || !casi(p2(A) + 500 * v2(A) ** 2, 6500)) falla(`el tubo con A₂ = ${A}`);
  const R1 = 40, V0 = R1 * R1 * 40; for (const n of [1, 1.5, 3]) { const { vol } = angosta(560, 200, 262, R1)(R1 / Math.sqrt(n)), largo = x => vol.x(vol.v(x) + V0) - x; if (!casi(largo(20), 40, .05) || !casi(largo(300), 40 * n, .2)) falla(`la rebanada no conserva su volumen: ${largo(20).toFixed(2)} y ${largo(300).toFixed(2)}`); }
  for (const [y, v, t, d] of [[.8, 2, .4, .8], [.5, Math.sqrt(10), Math.sqrt(.1), 1], [.2, 4, .2, .8]]) if (!casi(sale(y), v) || !casi(enElAire(y), t) || !casi(llegaA(y), d)) falla(`el chorro a ${y} m`);
  for (const [h, v] of [[.2, 2], [.45, 3], [.8, 4], [1.25, 5]]) if (!casi(Math.sqrt(20 * h), v)) falla(`Torricelli a ${h} m`);
  for (const [i, t] of CA.T.entries()) if (!casi(cayo[i](t), 1, .02)) falla(`la canica ${i + 1}`);
  for (const [d, h, g, r, c] of [[2, 1.5, .073, 1000, 1], [1, 3, .073, 1000, 1], [.5, 6, .073, 1000, 1], [2, -.55, .485, 13600, -.766], [1, -1.1, .485, 13600, -.766], [.5, -2.2, .485, 13600, -.766]]) if (!casi(200 * g * c / (r * 10 * d / 2000), h, .17)) falla(`el tubo de ${d} mm`);
  if (!casi(16000 + 500 * 4, 18000) || !casi(4000 + 500 * 16 + 10000 * .6, 18000) || !casi(50000 + 500 * 4, 20000 + 500 * 64)) falla('Bernoulli');
  if (!casi(2 * 1.5, .5 * 6) || !casi(.0002 * 1.5 * 50 * 1000, 15) || !casi(1.2 / 300, .004)) falla('una cuenta');
})();

const PIEZAS = { manguera, hojas, tubo, gasto, cubeta, diametro, energia, torricelli, bote, atomizador, regadera, techo, canicas, piel, capilar, clip, tramo };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P.final) p.va(P.final); }));
