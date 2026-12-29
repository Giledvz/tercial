/* cuerpo.js — cómo se mueve una persona vista de lado, en metros: la y va hacia arriba, el piso es y = 0 y mira a la
   derecha. Aquí sólo hay cuentas; quien la dibuja es repartidor.js. Los ángulos van en radianes, positivos con el reloj
   (la punta del pie hacia abajo, el tronco hacia adelante).

   Camina como se camina: cada pie cae de talón, asienta la planta, levanta el talón con los dedos en el piso, se despega
   de punta y pasa por el aire con la rodilla doblada. Mientras el pie que pisa sostiene el cuerpo, esa pierna va casi
   derecha, y un momento están los dos en el piso. Todo depende de lo que avanzó la persona, y no del tiempo: aunque
   arranque y frene suave, el pie que pisa no se mueve. */
export const CU = { TOBILLO: .09, TALON: .065, PUNTA: .222, DEDOS: .115, SUELA: .026, MUSLO: .44, PIERNA: .44, TORSO: .52, CUELLO: .07, BRAZO: .30, ANTE: .25, MANO: .08 };
export const RAD = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const LARGA = CU.MUSLO + CU.PIERNA, mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], VUELTA = 2 * Math.PI;
// (x, y) girado «g» con el reloj
export const gira = ([x, y], g) => [x * Math.cos(g) + y * Math.sin(g), y * Math.cos(g) - x * Math.sin(g)];
// Una curva suave por los puntos de la tabla [x, y]; fuera de ella, el valor de la orilla.
export const curva = T => { const m = T.map((p, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); return x => { if (x <= T[0][0]) return T[0][1]; if (x >= T.at(-1)[0]) return T.at(-1)[1]; let i = 0; while (x > T[i + 1][0]) i++; const [a, p] = T[i], [b, q] = T[i + 1], w = b - a, t = (x - a) / w, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * m[i] * w + (3 * t2 - 2 * t3) * q + (t3 - t2) * m[i + 1] * w; }; };

// Dos tramos de a a b: dónde queda la rodilla (lado 1, hacia adelante) o el codo (lado −1, hacia atrás).
export function dosTramos(a, b, l1, l2, lado) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d0 = Math.hypot(dx, dy) || 1e-9, d = Math.min(d0, l1 + l2 - 1e-6), ux = dx / d0, uy = dy / d0;
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { medio: [a[0] + ux * x - uy * h * lado, a[1] + uy * x + ux * h * lado], fin: [a[0] + ux * d, a[1] + uy * d], alcanza: d0 <= l1 + l2 };
}

/* El pie, girado «g»: con el talón arriba (g > 0) se dobla donde nacen los dedos, que se quedan en el piso hasta que ya no dan más; ahí se
   levanta de punta. «dobla» es cuánto se dobla, y «alto», a qué altura va el tobillo para que apenas toque el piso. */
const DOBLEZ = 28 * RAD, dobla = g => g > 0 ? DOBLEZ * Math.tanh(g / DOBLEZ) : 0;
const nudillo = [CU.DEDOS, CU.SUELA - CU.TOBILLO], punta = [CU.PUNTA - CU.DEDOS, -CU.SUELA], dePunta = (g, b) => mas(gira(nudillo, g), gira(punta, g - b));
const alto = (g, b) => Math.max(-gira([-CU.TALON, -CU.TOBILLO], g)[1], -gira([CU.DEDOS, -CU.TOBILLO], g)[1], -dePunta(g, b)[1]);
// El pie que pisa con el tobillo en p cuando está plano: gira sobre su talón o sobre su punta, que no se mueven.
const pisa = (p, g) => { const b = dobla(g), c = g > 0 ? CU.PUNTA : -CU.TALON, q = g > 0 ? dePunta(g, b) : gira([c, -CU.TOBILLO], g); return [p + c - q[0], -q[1], g, b]; };

/* Un paso completo, de 0 a 100: a los 0 cae el talón; a los 50, cae el otro pie; a los 62 se despega. De ahí salen cuánto gira el pie (una
   parte al caer y otra al despegarse) y cuánto se dobla la rodilla del que pisa. Son las curvas de quien camina despacio. */
const ASIENTA = curva([[0, 1], [3, .66], [6, .26], [9, .04], [11, 0], [12, 0]]), PREPARA = curva([[82, 0], [84, .03], [88, .3], [92, .72], [96, 1.02], [100, 1]]), CAE = c => c < 12 ? ASIENTA(c) : c > 82 ? PREPARA(c) : 0;
const SUELTA = curva([[30, 0], [36, .04], [40, .09], [45, .18], [50, .32], [54, .52], [58, .78], [62, 1], [66, 1.06], [70, .95], [74, .73], [78, .49], [82, .26], [86, .09], [90, .01], [93, 0]]);
const RODILLA = curva([[0, 6], [5, 10], [10, 14], [15, 15.5], [20, 14.5], [25, 12], [30, 9.5], [35, 8], [40, 8], [45, 10], [50, 15]]);
const LIBRA = curva([[0, 0], [.15, .016], [.3, .028], [.5, .022], [.65, .02], [.8, .019], [.92, .008], [1, 0]]);
const DESPEGA = 62, gCae = L => -28 * L * RAD, gSuelta = L => (28 + 45 * L) * RAD;

// La altura de la cadera en cada paso: la que pide la rodilla del que pisa, suavizada (una vuelta por paso).
const alturas = {};
function altura(L, A) {
  const q = `${L} ${A}`; if (alturas[q]) return alturas[q];
  const N = 60, U = [...Array(N).keys()].map(i => i / N), rec = (u, k) => { const [x, y] = pisa(0, gCae(L) * CAE(50 * u) + gSuelta(L) * SUELTA(50 * u)), r = LARGA * Math.cos(k * RAD / 2), dx = L * (u - .5 + A) + vaiven(L) * Math.sin(VUELTA * (u - .1)) - x - gira1(L) * Math.cos(Math.PI * u); return y + Math.sqrt(r * r - dx * dx); };
  const h = U.map(u => rec(u, RODILLA(50 * u))), a0 = h.reduce((a, b) => a + b) / N, C = [1, 2].map(n => [Math.cos, Math.sin].map(f => 2 / N * h.reduce((a, v, i) => a + v * f(VUELTA * n * U[i]), 0)));
  const va = u => a0 + C.reduce((a, [c, s], i) => a + c * Math.cos(VUELTA * (i + 1) * u) + s * Math.sin(VUELTA * (i + 1) * u), 0), pasa = Math.max(0, ...U.map(u => va(u) - rec(u, 4.5)));
  return alturas[q] = u => va(u) - pasa;
}
// La menor de dos, sin esquina donde se cruzan.
const menor = (a, b, k = .008) => { const h = clamp(.5 + (b - a) / (2 * k)); return b + (a - b) * h - k * h * (1 - h); };
// Cuánto se adelanta y se atrasa la cadera en cada paso.
const vaiven = L => .019 * L, gira1 = L => .014 * L;

/* Lo que avanzó la persona, s, en n pasos de largo L. Empieza y acaba de pie, con los pies juntos, o («abierta») con un pie adelante, como
   quien empuja. Da la cadera; los dos pies, [x, y, giro, doblez] de cada tobillo; «paso», cuánto va de cada paso, y «brio», de 0 a 1, cuánto
   va caminando. El primero de cada par es el del otro lado. */
const JUNTOS = .03, caminos = {};
function camino(L, n, A, abierta) {
  const k = `${L} ${n} ${A} ${abierta}`; if (caminos[k]) return caminos[k];
  const D = L * n, c = gCae(L), d = gSuelta(L), P = [[], []];
  if (abierta) {
    for (let i = -1; i <= n; i++) P[(i + 2) % 2 ? 0 : 1].push({ p: (i + .5) * L, llega: i < 1 ? (i + A) * L : i === n ? D - .04 * L : (i + A) * L, sale: i === n ? 1e9 : (i + 1.24 + A) * L, c: i < 1 || i === n ? 0 : c, d: i < 0 || i === n - 1 ? .8 * d : d });
  } else {
    const J = JUNTOS, cierra = Math.max(D - .34 * L, (n - .44 + A) * L + J);
    P[1].push({ p: -J, llega: -9, sale: .12 * L, c: 0, d: .62 * d, de: 34 }); P[0].push({ p: J, llega: (A - .5) * L + J, sale: n === 1 ? cierra : (.74 + A) * L + J, c: 0, d });
    for (let i = 1; i <= n; i++) P[i % 2 ? 1 : 0].push({ p: i * L + J, llega: (i - .5 + A) * L + J, sale: i === n ? 1e9 : i === n - 1 ? cierra : (i + .74 + A) * L + J, c, d: i === n - 1 ? .8 * d : d });
    P[n % 2 ? 0 : 1].push({ p: D - J, llega: D - .02 * L, sale: 1e9, c: 0, d: 0 });
  }
  return caminos[k] = P;
}
// En qué parte del paso va el pie que pisa: de 0, cuando llega, a 62, cuando se despega.
const parte = (q, s) => { const n = (s - q.llega) / (q.sale - q.llega) * DESPEGA; return q.de != null ? q.de + (DESPEGA - q.de) * clamp(s / q.sale) : q.sale > 1e8 ? Math.min(25, (s - q.llega) * 50 / q.L) : n; };
export function marcha(s, L, n, { baja = 0, abierta = false, adelanta = .04 } = {}) {
  const A = adelanta;
  const D = L * n, P = camino(L, n, A, abierta), z = s / L - A - (abierta ? 0 : .5 + JUNTOS / L), u = (z % 1 + 1) % 1, W = suave(s / (.5 * L)) * suave((D - s) / (.5 * L)), W2 = suave(s / (.22 * L)) * suave((D - s) / (.22 * L));
  const pisada = (q, s) => { const c = parte({ ...q, L }, s); return q.c * CAE(c) + q.d * SUELTA(c); };
  const pies = P.map(Q => {
    let i = Q.length - 1; while (i > 0 && s < Q[i].llega) i--;
    const q = Q[i]; if (s <= q.sale) return pisa(q.p, pisada(q, s));
    const o = Q[i + 1], w = o.llega - q.sale, v = (s - q.sale) / w, c = DESPEGA + (100 - DESPEGA) * v, g = o.c * CAE(c) + q.d * SUELTA(c), a = pisa(q.p, pisada(q, q.sale)), a2 = pisa(q.p, pisada(q, q.sale - .002 * L)), b = pisa(o.p, o.c), m0 = (a[0] - a2[0]) / (.002 * L) * w, m1 = .12 * w, dx = b[0] - a[0];
    const v2 = v * v, v3 = v2 * v, x = a[0] + (3 * v2 - 2 * v3) * dx + (v3 - 2 * v2 + v) * m0 + (v3 - v2) * m1, k = dobla(g) * (1 - suave(v / .4));
    return [x, alto(g, k) + LIBRA(v) * Math.min(1, dx / L), g, k];
  });
  const de = CU.TOBILLO + LARGA * Math.cos(4.5 * RAD), h = altura(L, A)(u) - baja, ciclo = Math.PI * z, x = s + vaiven(L) * Math.sin(VUELTA * (u - .1)) * W, giro = gira1(L) * Math.cos(ciclo) * W;
  // y nunca más arriba de lo que alcanza cada pierna, casi estirada
  const y = pies.reduce((a, p, i) => menor(a, p[1] + Math.sqrt((LARGA * Math.cos(2.8 * RAD)) ** 2 - (p[0] - x - (i ? giro : -giro)) ** 2)), abierta ? h : de - baja + (h - de + baja) * W2);
  return { avance: s, cadera: [x, y], pies, brio: W, ciclo, giro, cabeceo: 1.2 * RAD * Math.cos(VUELTA * (u - .12)) * W };
}

// Lo que avanzó en el tiempo t de [0, T]: arranca y frena suave (en R) y en medio va parejo.
export function recorrido(t, D, T, R) {
  const V = D / (T - R), rampa = r => V * (r / 2 - R / (2 * Math.PI) * Math.sin(Math.PI * r / R));
  return t <= 0 ? 0 : t >= T ? D : t < R ? rampa(t) : t <= T - R ? V * (R / 2 + t - R) : D - rampa(T - t);
}

export const hombroDe = (cadera, inclina) => mas(cadera, gira([0, CU.TORSO], inclina));
// Al caminar, los hombros giran al revés que la cadera: si la de este lado va adelante, el hombro de este lado va atrás.
const hombrosDe = (cadera, inclina, giro) => { const h = hombroDe(cadera, inclina); return [1, -1].map(k => [h[0] + 2 * k * giro, h[1]]); };
// Un brazo que cuelga: «a», hacia adelante, desde la vertical. Da la mano, con su giro.
export const cuelga = (hombro, a, dobla = .28) => { const c = mas(hombro, gira([0, -CU.BRAZO], -a)); return { p: mas(c, gira([0, -(CU.ANTE + CU.MANO)], -a - dobla)), g: -a - dobla, tipo: 'suelta' }; };
// Los dos brazos de quien camina, m: cada uno va al contrario de la pierna de su lado; atrás casi se estira y adelante se dobla, un poco después.
export const brazadas = (m, cadera, inclina, amplio = .24) => hombrosDe(cadera, inclina, m.giro).map((h, i) => { const f = m.ciclo + (i ? 0 : Math.PI); return cuelga(h, inclina * .4 - .05 - amplio * Math.cos(f) * m.brio, .30 - .15 * Math.cos(f - .6) * m.brio); });

/* La postura completa. Cada mano es { p, g, tipo }: dónde toca la palma, cuánto gira la mano (0: colgando, con los dedos
   hacia abajo; −90°: hacia adelante) y cuál es. El primero de cada par es el del otro lado. */
export function postura({ cadera, inclina = 0, pies, manos, cabeza = inclina * .35, giro = 0 }) {
  const caderas = [-1, 1].map(k => [cadera[0] + k * giro, cadera[1]]), hombros = hombrosDe(cadera, inclina, giro);
  return {
    cadera, inclina, hombro: hombroDe(cadera, inclina), caderas, hombros, cabeza, pies, manos,
    piernas: pies.map((p, i) => dosTramos(caderas[i], p, CU.MUSLO, CU.PIERNA, 1)),
    brazos: manos.map((m, i) => dosTramos(hombros[i], mas(m.p, gira([0, -CU.MANO], m.g), -1), CU.BRAZO, CU.ANTE, -1))
  };
}
// De pie, con los dos tobillos separados de la cadera lo que diga «pies»; si la cadera baja, dobla las rodillas.
export const plantado = (x, alto, pies = [-.07, .09]) => ({ cadera: [x, alto], pies: pies.map(d => [x + d, CU.TOBILLO, 0, 0]) });

/* Se comprueba al cargar, con los pasos de las lecciones: lo que toca el piso no patina, ningún pie baja del piso ni va hacia atrás, y las piernas alcanzan. */
for (const [L, n, o] of [[.6, 5, {}], [.5, 4, {}], [.5, 10, { baja: .03, abierta: true, adelanta: .1 }], [.5, 6, { baja: .04, abierta: true, adelanta: .06 }], [3 / 7, 7, { baja: .04, abierta: true, adelanta: .06 }], [.34, 1, { baja: .015 }], [.62, 2, { baja: .015 }], [.75, 4, { baja: .015 }]]) {
  const falla = m => { throw new Error(`cuerpo: ${m} (paso de ${L.toFixed(2)})`); }; let antes = null;
  for (let k = 0; k <= 160; k++) {
    const m = marcha(k / 160 * L * n, L, n, o), P = m.pies.map(([x, y, g, b]) => { const c = mas([x, y], gira(nudillo, g)); return [mas([x, y], gira([-CU.TALON, -CU.TOBILLO], g)), mas([x, y], gira([CU.DEDOS, -CU.TOBILLO], g)), mas(c, gira(punta, g - b))]; });
    m.pies.forEach((q, i) => {
      if (Math.min(...P[i].map(p => p[1])) < -1e-6) falla('un pie atraviesa el piso');
      if (Math.hypot(q[0] - m.cadera[0] - (i ? 1 : -1) * m.giro, q[1] - m.cadera[1]) > LARGA) falla('una pierna no alcanza');
      if (antes) { P[i].forEach((p, j) => { const a = antes.P[i][j]; if (p[1] < 1e-7 && a[1] < 1e-7 && Math.abs(p[0] - a[0]) > 2e-4) falla('un pie patina'); }); if (q[0] < antes.x[i] - 1e-3) falla('un pie va hacia atrás'); }
    });
    if (!P.some(p => p.some(c => c[1] < 1e-6))) falla('los dos pies van en el aire');
    antes = { P, x: m.pies.map(q => q[0]) };
  }
}
