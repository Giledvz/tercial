/* cuerpo.js — cómo se mueve una persona vista de lado, en metros: la y va hacia arriba, el piso es y = 0 y mira a la
   derecha. Aquí sólo hay cuentas; quien la dibuja es repartidor.js. Los ángulos van en radianes, positivos con el reloj
   (la punta del pie hacia abajo, el tronco hacia adelante).

   Camina sin patinar: cada pie cae de talón, asienta la planta, se levanta de punta y vuela al siguiente lugar, apenas
   arriba del piso. Todo depende de lo que avanzó la cadera y no del tiempo: aunque arranque y frene suave, el pie que pisa
   no se mueve. La cadera va más baja con los dos pies en el piso y más alta sobre el que pisa. */
export const CU = { TOBILLO: .09, TALON: .075, PUNTA: .17, MUSLO: .44, PIERNA: .44, TORSO: .52, CUELLO: .07, BRAZO: .30, ANTE: .25, MANO: .08 };
export const RAD = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const LARGA = CU.MUSLO + CU.PIERNA, mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
// (x, y) girado «g» con el reloj
export const gira = ([x, y], g) => [x * Math.cos(g) + y * Math.sin(g), y * Math.cos(g) - x * Math.sin(g)];

// Dos tramos de a a b: dónde queda la rodilla (lado 1, hacia adelante) o el codo (lado −1, hacia atrás).
export function dosTramos(a, b, l1, l2, lado) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d0 = Math.hypot(dx, dy) || 1e-9, d = Math.min(d0, l1 + l2 - 1e-6), ux = dx / d0, uy = dy / d0;
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { medio: [a[0] + ux * x - uy * h * lado, a[1] + uy * x + ux * h * lado], fin: [a[0] + ux * d, a[1] + uy * d], alcanza: d0 <= l1 + l2 };
}

// La altura del tobillo con el pie girado «g» y apoyado de punta (g > 0) o de talón (g < 0).
const alto = g => CU.TOBILLO * Math.cos(g) + Math.max(CU.PUNTA * Math.sin(g), -CU.TALON * Math.sin(g));
// El tobillo del pie que pisa en p: gira sobre su punta o sobre su talón, que no se mueven.
const pisa = (p, g) => { const c = g > 0 ? CU.PUNTA : -CU.TALON, q = gira([c, -CU.TOBILLO], g); return [p + c - q[0], -q[1], g]; };
const CAE = -15 * RAD, DESPEGA = 24 * RAD, VUELA = 20 * RAD;

/* Lo que avanzó la cadera, s, en n pasos de largo L: la cadera y los dos pies, [x, y, giro] de cada tobillo. En s = 0 y en
   s = nL está de pie, con un pie adelante y las dos plantas en el piso. */
export function marcha(s, L, n, baja = 0) {
  const D = L * n, j = Math.min(Math.floor(s / L + 1e-9), n - 1), u = clamp(s / L - j), p = k => -L / 2 + k * L, brio = q => suave(q / (.7 * L)) * suave((D - q) / (.7 * L));
  const b0 = brio(j * L), b1 = brio((j + 1) * L), pies = [];
  pies[(j + 1) % 2] = pisa(p(j + 1), CAE * b0 * (1 - suave(u / .2)) + DESPEGA * b1 * suave((u - .55) / .45));
  const g0 = DESPEGA * b0, g1 = CAE * b1, g = g0 * (1 - suave(u / .6)) + g1 * suave((u - .4) / .5) + VUELA * Math.sin(Math.PI * clamp(u / .6)) ** 2, a = pisa(p(j), g0), b = pisa(p(j + 2), g1);
  pies[j % 2] = [a[0] + (b[0] - a[0]) * (1 - Math.cos(Math.PI * u)) / 2, alto(g) + .022 * Math.sin(Math.PI * u), g];
  const abajo = CU.TOBILLO + Math.sqrt((.985 * LARGA) ** 2 - (L / 2 + .02) ** 2), arriba = CU.TOBILLO + .978 * LARGA;
  return { cadera: [s, abajo + (arriba - abajo) * (1 - Math.cos(2 * Math.PI * u)) / 2 - baja], pies, fase: Math.PI * s / L };
}

// Lo que avanzó en el tiempo t de [0, T]: arranca y frena suave (en R) y en medio va parejo.
export function recorrido(t, D, T, R) {
  const V = D / (T - R), rampa = r => V * (r / 2 - R / (2 * Math.PI) * Math.sin(Math.PI * r / R));
  return t <= 0 ? 0 : t >= T ? D : t < R ? rampa(t) : t <= T - R ? V * (R / 2 + t - R) : D - rampa(T - t);
}

export const hombroDe = (cadera, inclina) => mas(cadera, gira([0, CU.TORSO], inclina));
// Un brazo que cuelga y se balancea: «a», hacia adelante, desde la vertical. Da la mano, con su giro.
export const cuelga = (hombro, a, dobla = .28) => { const c = mas(hombro, gira([0, -CU.BRAZO], -a)); return { p: mas(c, gira([0, -(CU.ANTE + CU.MANO)], -a - dobla)), g: -a - dobla, tipo: 'suelta' }; };

/* La postura completa. Cada mano es { p, g, tipo }: dónde toca la palma, cuánto gira la mano (0: colgando, con los dedos
   hacia abajo; −90°: hacia adelante) y cuál es. El primero de cada par es el del otro lado. */
export function postura({ cadera, inclina = 0, pies, manos, cabeza = inclina * .35 }) {
  const hombro = hombroDe(cadera, inclina);
  return {
    cadera, inclina, hombro, cabeza, pies, manos,
    piernas: pies.map(p => dosTramos(cadera, p, CU.MUSLO, CU.PIERNA, 1)),
    brazos: manos.map(m => dosTramos(hombro, mas(m.p, gira([0, -CU.MANO], m.g), -1), CU.BRAZO, CU.ANTE, -1))
  };
}
// De pie, con los dos tobillos separados de la cadera lo que diga «pies»; si la cadera baja, dobla las rodillas.
export const plantado = (x, alto, pies = [-.07, .09]) => ({ cadera: [x, alto], pies: pies.map(d => [x + d, CU.TOBILLO, 0]) });

/* Se comprueba al cargar: el pie que pisa no se mueve, ninguno baja del piso ni va hacia atrás, y las piernas alcanzan. */
for (const [L, n] of [[.5, 6], [.6, 5], [.5, 10], [.55, 12]]) {
  const falla = m => { throw new Error(`cuerpo: ${m} (paso de ${L})`); }, punto = (q, c) => mas(q, gira([c, -CU.TOBILLO], q[2]));
  let antes = null;
  for (let k = 0; k <= 1500; k++) {
    const s = k / 1500 * L * n, m = marcha(s, L, n), j = Math.min(Math.floor(s / L + 1e-9), n - 1);
    m.pies.forEach((q, i) => {
      const punta = punto(q, CU.PUNTA), talon = punto(q, -CU.TALON);
      if (Math.min(punta[1], talon[1]) < -1e-6) falla('un pie atraviesa el piso');
      if (Math.hypot(q[0] - m.cadera[0], q[1] - m.cadera[1]) > LARGA) falla('una pierna no alcanza');
      if (antes && antes.j === j) {
        if (i === (j + 1) % 2 && Math.min(Math.hypot(punta[0] - antes.P[i][0], punta[1] - antes.P[i][1]), Math.hypot(talon[0] - antes.T[i][0], talon[1] - antes.T[i][1])) > 1e-6) falla('un pie patina');
        if (q[0] < antes.x[i] - 1e-3) falla('un pie va hacia atrás');
      }
    });
    antes = { j, x: m.pies.map(q => q[0]), P: m.pies.map(q => punto(q, CU.PUNTA)), T: m.pies.map(q => punto(q, -CU.TALON)) };
  }
}
