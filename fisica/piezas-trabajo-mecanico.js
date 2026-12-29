/* piezas-trabajo-mecanico.js — lo que se mueve en «Trabajo mecánico» (Física, semana 12). El motor es assets/js/piezas.js; la
   persona, repartidor.js y cuerpo.js; las cosas, ilustra.js.

   Una sola idea manda: la caja, su flecha y su barra de T. Todo va en metros y a escala dentro de cada dibujo, y nada va a ojo:
     empuja     50 N y 3 m: cada metro suma un bloque de 50 J abajo del piso;
     jala       50 N con cos θ = 4/5 y sen θ = 3/5: trabajan los 40 N de adelante, 40 J por metro;
     mochila    la fuerza va hacia arriba y el movimiento, hacia adelante: los bloques se quedan vacíos;
     estante    5 kg de 0.75 a 1.55 m: la barra sube junto a la caja, y al empujarla sobre la tabla ya no cambia;
     levanta    la barra de T sube a la altura de la caja: 1 m ↔ 50 J, con P = 50 N;
     pared      empuja y no se mueve; «lado» camina con la caja en brazos: las dos barras se quedan vacías;
     frena      la camioneta, 1,500 kg, de 8.9 m/s a 0 en 4.5 s y 20 m: x = 8.94t − t². La barra baja: T = −3,000d;
     neto       80 N y 30 N en contra, 5 m: 400 − 150 = 250 J, y la barra del neto es la primera menos la segunda;
     sostiene   una hora sin moverse: 0 J;
     inclinada  100 N y 5 m: la sombra de la flecha en el piso es F cos θ, y la barra de T mide lo que ella;
     cuerda     50 N, y una cuerda de 4 m que siempre mide 4: el trabajo sale de lo que avanzó la caja;
     camion     25 kg del piso a 1.2 m; la sube cuando se revela la respuesta. */
import { arranca, clamp, crea, escribe, imana, num, pon, rotulo, suave } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, cota, flecha, linea, mezcla, miles, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';
import { CU, RAD, brazadas, cuelga, gira, hombroDe, marcha, plantado, postura, recorrido } from './cuerpo.js?v=20261229';
import { PALMA, repartidor } from './repartidor.js?v=20261229';
import { IL, ilustra } from './ilustra.js?v=20261226-crv';
import { LARGO, cocheLado } from './coche.js?v=20261226-coche';

const der = { 'text-anchor': 'start' }, izq = { 'text-anchor': 'end' };
const uno = v => clamp(v, 0, 1), r3 = v => Math.round(v * 1000) / 1000, deci = v => +(+v).toFixed(1);   // el mismo redondeo que «num»: la cuenta sale del número que se lee
// El recorrido de quien camina: arranca y frena suave, y en medio va parejo.
const camina = (D, seg, pausa = 900) => ({ de: () => 0, lineal: true, pasos: [[0, 0, pausa], [seg, seg * 1000, 0]], pone: t => ({ d: r3(recorrido(t, D, seg, Math.min(1.4, seg * .3))) }) });
// los pies de «marcha», desde x
const enX = (m, x) => m.pies.map(([a, ...q]) => [x + a, ...q]);
const capas = p => ({ atras: crea('g', {}, p), cuerpo: crea('g', {}, p), carga: crea('g', {}, p), adelante: crea('g', {}, p) });
// Una flecha encima de una ilustración: con su orilla del color de la página, para que se lea.
const sobre = (p, c, h) => { const a = flecha(p, 'tm-borde', h), b = flecha(p, c, h); return (...q) => { a(...q); b(...q); }; };
// La caja: su esquina de abajo a la izquierda va en (0, 0).
const carton = (p, lado, S) => { const g = crea('g', {}, p); ilustra(g, 'trabajo-caja', 0, -lado * S, lado * S); return g; };
// La barra de T: de pie, desde su línea de cero; hacia arriba si T es positivo y hacia abajo si es negativo.
function barra(p, x, cero, w, U, c = '') { const b = recta(p, x, cero, w, 0, `tm-barra ${c}`), l = linea(p, x - 9, cero, x + w + 9, cero, 'fg-eje'); void l; return T => { const h = r2(Math.abs(T) * U); pon(b, { y: r2(T >= 0 ? cero - h : cero), height: h }); }; }
// Vacía: hay fuerza, pero no hay trabajo.
function vacia(p, x, cero, w, h) { recta(p, x, cero - h, w, h, 'tm-vacia', { rx: 2 }); linea(p, x - 9, cero, x + w + 9, cero, 'fg-eje'); rotulo(p, x + w / 2, cero - h - 11, 'T', 'tz-t'); rotulo(p, x + w / 2, cero - 9, '0 J', 'fg-t--acento'); }

/* ---------- Levantar: las posturas ----------
   La caja mide 0.40 m y sube derecha frente a la persona, con las manos en sus costados. Abajo dobla la cadera y las rodillas,
   con la espalda derecha y los brazos casi estirados; conforme la caja sube, primero estira las piernas y luego se endereza, y hasta el final dobla los codos. Cada renglón: la altura de
   la caja, dónde va la cadera (desde los pies), cuánto se inclina y cuánto baja la cara, que va siguiendo a la caja; entre uno y otro, una curva suave. */
const AL = { LADO: .40, LEJOS: .47 };
const SUBE = [[0, -.30, .60, 62, 32], [.2, -.30, .72, 54, 31], [.4, -.22, .84, 42, 29], [.6, -.14, .92, 25, 26], [.8, -.05, .955, 11, 21], [1.05, 0, .966, 1, 13], [1.6, .02, .966, -3, -7]];
function entre(T, h) {
  const i = Math.max(0, Math.min(T.length - 2, T.findIndex((r, j) => j && h <= r[0]) - 1)), a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(T.length - 1, i + 2)], w = c[0] - b[0], t = uno((h - b[0]) / w), t2 = t * t, t3 = t2 * t;
  return b.slice(1).map((_, k) => { const p = k + 1, m0 = i ? (c[p] - a[p]) / (c[0] - a[0]) * w : c[p] - b[p], m1 = i < T.length - 2 ? (d[p] - b[p]) / (d[0] - b[0]) * w : c[p] - b[p]; return (2 * t3 - 3 * t2 + 1) * b[p] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[p] + (t3 - t2) * m1; });
}
// La caja mide «lado»; «dentro» es cuánto la mete en el camión o en el estante, y «suelta», de 0 a 1, cómo la deja y baja los brazos.
function alza(x, h, dentro = 0, lado = AL.LADO, suelta = 0) {
  const [cx, cy, a, mira] = entre(SUBE, h), e = suave(uno(dentro / .45)) * (1 - suave(uno(suelta / .7))), cadera = [x + cx + (.06 + .5 * Math.max(0, dentro - .45)) * e, cy], inclina = (a + (21 + 60 * Math.max(0, dentro - .45)) * e) * RAD, p = [x + AL.LEJOS + dentro - lado / 2 + .07, h + lado / 2 + .05], g = -mezcla(.10, 1.75, uno((h - .25) / 1.1)); let m = { p, g, tipo: 'suelta' };
  if (suelta > 0) { const k = suave(uno(suelta / .4)), j = suave(uno((suelta - .3) / .7)), c = cuelga(hombroDe(cadera, inclina), .06, .22), q = [mezcla(p[0], x + .44, k), p[1]]; m = { p: [mezcla(q[0], c.p[0], j), mezcla(q[1], c.p[1], j)], g: mezcla(g, c.g, j), tipo: 'suelta' }; }
  return postura({ cadera, inclina, cabeza: mezcla(mira, 4, e) * RAD, pies: plantado(x, 1, [-.05, .05]).pies, manos: [suelta > 0 ? m : { ...m, p: [p[0] + .02, p[1] + .02] }, m] });
}
const LV = { S: 160, X0: 6, Y: 376, XP: .44, P: 50, K: .006, XB: 322, W: 30, MAX: 1.6 };
const levanta = {
  inicio: { h: 1.2 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { S, X0, Y, XP, P, K, XB, W, MAX } = LV, X = m => X0 + m * S, y = m => Y - m * S, U = S / P, xc = X(XP + AL.LEJOS);
    linea(capa, 0, Y, 400, Y, 'fg-eje'); const c = capas(capa), quien = repartidor(c, S, Y, X0), caja = carton(c.carga, AL.LADO, S), guia = linea(capa, xc, 0, XB, 0, 'tm-guia');
    // la escala de la barra, en J, a la altura de los metros
    let d = ''; for (let T = 0; T <= P * MAX; T += 20) { d += `M${XB + W + 6} ${r1(Y - T * U)}h7`; rotulo(capa, XB + W + 17, r1(Y - T * U) + 5.5, String(T), 'fg-t--num', der); } traza(capa, d, 'tm-raya');
    const T = barra(capa, XB, Y, W, U), ch = cota(capa, { letra: 'tz-t', lado: -1 }), lee = rotulo(capa, XB + W / 2, 0, '', 'fg-t--acento'), F = sobre(capa, 'tz-flecha'), Pe = sobre(capa, 'tz-flecha tz-flecha--neutra'), nF = rotulo(capa, xc - 13, 0, 'F', 'fg-t--acento', izq), nP = rotulo(capa, xc - 12, 0, 'P', 'tz-t tm-lee', izq);
    return {
      pinta: ({ h }) => {
        const m = Y - (h + AL.LADO / 2) * S, L = P * K * S; quien(alza(XP, h)); pon(caja, { transform: `translate(${r1(xc - AL.LADO * S / 2)} ${r2(y(h))})` });
        F(xc, m, xc, m - L); Pe(xc, m, xc, m + L); pon(nF, { y: r1(m - L + 11) }); pon(nP, { y: r1(m + L) }); T(P * h); escribe(lee, `${Math.round(P * deci(h))} J`); pon(lee, { y: r1(Math.min(y(h) - 12, Y - 12)) });
        pon(guia, { x1: r1(xc + AL.LADO * S / 2 + 6), x2: XB - 6, y1: r1(y(h)), y2: r1(y(h)) }); ver(guia, h > .02); ch(258, Y, 258, y(h), h > .16 ? `h = ${num(h)} m` : '');
      },
      asas: [{ nombre: 'La caja', en: ({ h }) => [xc + AL.LADO * S / 2 - 5, y(h + AL.LADO) + 5], r: 10, zona: { x: r1(-AL.LADO * S + 4), y: -4, width: r1(AL.LADO * S), height: r1(AL.LADO * S) }, dicho: ({ h }) => `a ${num(h)} metros, el trabajo es ${Math.round(P * deci(h))} joules`, mueve: (e, px, py) => ({ h: imana(r1(clamp((Y - py) / S - AL.LADO, 0, MAX)), [.8], .06) }), pasa: (e, k) => ({ h: r1(clamp(e.h + k * .1, 0, MAX)) }) }]
    };
  },
  guion: { de: () => 0, pone: h => ({ h: r2(h) }), pasos: [[0, 0, 900], [1.6, 4200, 900], [1.2, 1300, 0]] }
};

/* ---------- Observa: empujar, jalar, cargar y subir ----------
   En los tres recorridos, la persona avanza 3 m y abajo del piso cada metro deja su bloque: lo que ese metro sumó. */
const OB = { D: 3, SEG: 7, KF: .012, tele: { W: 900, S: 135, Y: 250, H: 356, an: 32 }, lee: { W: 640, S: 97, Y: 212, H: 314, an: 29 }, cel: { W: 400, S: 62, Y: 148, H: 248, an: 27 } };
const vista = modo => [0, 0, OB[modo].W, OB[modo].H];
// Los bloques de T y la cota de d, desde x0. Con J = 0, sólo su contorno.
function metros(capa, x0, modo, J) {
  const { S, Y, an } = OB[modo], y = Y + 10, B = [0, 1, 2].map(i => ({ b: recta(capa, r1((x0 + i) * S + (i ? 1.5 : 0)), y, 0, an, J ? 'tm-barra' : 'tm-vacia'), n: rotulo(capa, r1((x0 + i + .5) * S), y + an / 2 + 7, `${J} J`, J ? 'fg-t--sobre' : 'tz-t tm-lee') })), c = cota(capa, { letra: 'tz-t', dy: 26 });
  return d => { B.forEach(({ b, n }, i) => { pon(b, { width: r1(Math.max(0, uno(d - i) * S - (i ? 1.5 : 0))) }); ver(b, d > i + .02); ver(n, d - i > .995); }); c(x0 * S, y + an + 14, (x0 + d) * S, y + an + 14, d > .5 ? `d = ${num(d)} m` : ''); };
}
const cuenta = (capa, modo, x, a) => rotulo(capa, x, modo === 'tele' ? 32 : 24, '', `fg-t--acento${modo === 'tele' ? ' tm-cuenta' : ''}`, a);
// Lo que se toma con el dedo: lleva d de 0 a 3 m, y se imana en cada metro.
const lleva = (nombre, en, x0, S, J, zona) => [{ nombre, en, r: 10, zona, dicho: ({ d }) => `en ${num(d)} metros, el trabajo es ${Math.round(J * deci(d))} joules`, mueve: (e, px) => ({ d: imana(r1(clamp(px / S - x0, 0, OB.D)), [1, 2, 3], .07) }), pasa: (e, k) => ({ d: r1(clamp(e.d + k * .5, 0, OB.D)) }) }];

const EM = { X: .34, L: .5, N: 6, F: 50, ALTO: 1.6 };
const empuja = {
  inicio: { d: 3 },
  caja: vista,
  arma: (capa, e0, modo) => {
    const { W, S, Y } = OB[modo], { X, L, N, F, ALTO } = EM, [iw, ih] = IL['trabajo-mueble'].de, an = ALTO * iw / ih, x0 = X + EP.HUECO + an, mide = metros(capa, x0, modo, F), y = r1(Y - EP.MANOS * S), largo = F * OB.KF * S; linea(capa, 0, Y, W, Y, 'fg-eje');
    const c = capas(capa), quien = repartidor(c, S, Y), m = crea('g', {}, c.carga), f = flecha(capa), nF = rotulo(capa, 0, y - 14, '50 N', 'fg-t--acento'), T = cuenta(capa, modo, W - 4, izq); ilustra(m, 'trabajo-mueble', 0, -ALTO * S, an * S);
    return {
      pinta: ({ d }) => { quien(empujando(X, marcha(d, L, N, EP))); const x = (x0 + d) * S; pon(m, { transform: `translate(${r2(x - an * S)} ${Y})` }); f(x + 2, y, x + 2 + largo, y); pon(nF, { x: r1(x + 2 + largo / 2) }); mide(d); escribe(T, `T = 50 × ${num(d)} = ${Math.round(F * deci(d))} J`); },
      asas: lleva('El mueble', ({ d }) => [(x0 + d) * S - 12, Y - 14], x0 - 12 / S, S, F, { x: r1(12 - an * S), y: r1(14 - ALTO * S), width: r1(an * S), height: r1(ALTO * S) })
    };
  },
  guion: camina(OB.D, OB.SEG)
};

// En el celular, la cuerda es más larga y los pasos más cortos: así el pie de atrás no llega a «40 N».
const JA = { X: { tele: 1.42, lee: 1.56, cel: 2.04 }, PASO: { tele: [.5, 6], lee: [.5, 6], cel: [3 / 7, 7] }, F: 50, COS: .8, SEN: .6, CAJA: .42, MANO: { tele: [-.25, .95], lee: [-.25, .95], cel: [-.33, 1.1] } };
const jala = {
  inicio: { d: 3 },
  caja: vista,
  arma: (capa, e0, modo) => {
    const { W, S, Y } = OB[modo], { F, COS, SEN, CAJA } = JA, X = JA.X[modo], [L, N] = JA.PASO[modo], MANO = JA.MANO[modo], CUERDA = (MANO[1] - CAJA) / SEN, x0 = X + MANO[0] - CUERDA * COS, mide = metros(capa, x0, modo, F * COS), ey = r1(Y - CAJA * S), kf = modo === 'cel' ? .0172 : OB.KF, lf = F * kf * S; linea(capa, 0, Y, W, Y, 'fg-eje');
    const c = capas(capa), so = linea(c.carga, 0, 0, 0, 0, 'tm-cuerda'), quien = repartidor(c, S, Y), caja = carton(capa, CAJA, S), gu = traza(capa, '', 'tm-guia'), arco = traza(capa, '', 'fg-arco'), fx = flecha(capa, 'tz-flecha tz-flecha--fina tm-componente', 11), fy = flecha(capa, 'tz-flecha tz-flecha--fina tm-componente', 11), f = flecha(capa, 'tz-flecha', 14), nF = rotulo(capa, 0, 0, '50 N', 'fg-t--acento', izq), nX = rotulo(capa, 0, 0, '40 N', 'fg-t--acento'), nY = rotulo(capa, 0, 0, '30 N', 'tz-t', izq), th = rotulo(capa, 0, 0, 'θ', 'tz-t tm-lee'), T = cuenta(capa, modo, W - 4, izq);
    return {
      pinta: ({ d }) => {
        quien(jalando(X, marcha(d, L, N, CR), MANO, 40)); const x = (x0 + d) * S, mx = x + CUERDA * COS * S, my = ey - CUERDA * SEN * S, lx = lf * COS, ly = lf * SEN; pon(caja, { transform: `translate(${r2(x - CAJA * S)} ${Y})` }); pon(so, { x1: r1(x), y1: ey, x2: r1(mx), y2: r1(my) });
        fx(x, ey, x + lx, ey); fy(x, ey, x, ey - ly); f(x, ey, x + lx, ey - ly); pon(gu, { d: `M${r1(x)} ${r1(ey - ly)}H${r1(x + lx)}V${ey}` }); const q = lf * .36, w = Math.atan2(SEN, COS); pon(arco, { d: `M${r1(x + q)} ${ey}A${r1(q)} ${r1(q)} 0 0 0 ${r1(x + q * COS)} ${r1(ey - q * SEN)}` }); pon(th, { x: r1(x + (q + 13) * Math.cos(w / 2)), y: r1(ey - (q + 13) * Math.sin(w / 2) + 6) });
        pon(nF, { x: r1(x + lx * .62), y: r1(ey - ly - 9) }); pon(nX, { x: r1(x + (modo === 'cel' ? 24.5 : lx * .62)), y: ey + 23 }); pon(nY, { x: r1(x - 7), y: r1(ey - ly * .45 + 4) }); mide(d); escribe(T, `T = 40 × ${num(d)} = ${Math.round(40 * deci(d))} J`);
      },
      asas: lleva('La caja', ({ d }) => [(x0 + d - CAJA) * S + 11, Y - 12], x0 - CAJA + 11 / S, S, F * COS, { x: -11, y: r1(12 - CAJA * S), width: r1(CAJA * S), height: r1(CAJA * S) })
    };
  },
  guion: camina(OB.D, OB.SEG)
};

const MO = { X: { tele: .95, lee: 1.02, cel: 1.45 }, L: .6, N: 5, F: 50, INCLINA: 5 * RAD, ALTO: .52, ABAJO: .10, ATRAS: .10, CENTRO: .16 };
const conMochila = (x, m) => { const cadera = [x + m.cadera[0], m.cadera[1]], inclina = MO.INCLINA + m.cabeceo; return postura({ cadera, inclina, giro: m.giro, cabeza: 1 * RAD, pies: enX(m, x), manos: brazadas(m, cadera, inclina) }); };
const mochila = {
  inicio: { d: 3 },
  caja: vista,
  arma: (capa, e0, modo) => {
    const { W, S, Y } = OB[modo], { L, N, F, ALTO, ABAJO, ATRAS, CENTRO } = MO, X = MO.X[modo], x0 = X - ATRAS - CENTRO, mide = metros(capa, x0, modo, 0), I = IL['trabajo-mochila'], k = ALTO * S / I.de[1]; linea(capa, 0, Y, W, Y, 'fg-eje');
    const c = capas(capa), quien = repartidor(c, S, Y), b = crea('g', {}, c.carga), f = sobre(capa, 'tz-flecha'), nF = rotulo(capa, 0, 0, '50 N', 'fg-t--acento', izq), T = cuenta(capa, modo, W - 4, izq); ilustra(b, 'trabajo-mochila', -ATRAS * S - I.espalda * k, -(ABAJO + ALTO) * S, I.de[0] * k);
    return {
      pinta: ({ d }) => { const q = conMochila(X, marcha(d, L, N)), cx = q.cadera[0] * S, cy = Y - q.cadera[1] * S, [ax, ay] = gira([-ATRAS - CENTRO, ABAJO + .16], q.inclina), x = cx + ax * S, y = cy - ay * S, largo = F * OB.KF * S; quien(q); pon(b, { transform: `translate(${r2(cx)} ${r2(cy)}) rotate(${r2(q.inclina / RAD)})` }); f(x, y, x, y - largo); pon(nF, { x: r1(x - .16 * S - 4), y: r1(y - largo * .7) }); mide(d); escribe(T, 'T = 0 J'); },
      asas: lleva('La mochila', ({ d }) => [(x0 + d) * S, Y - 1.02 * S], x0, S, 0, { x: r1(-.16 * S), y: r1(-.5 * S), width: r1(.32 * S), height: r1(.55 * S) })
    };
  },
  guion: camina(OB.D, 5.4)
};

const ES = { Y0: .75, SUBE: .8, LADO: .30, DENTRO: .36, TABLA: .66, PARED: 1.28, GRUESO: .04, P: 50, KF: .005, tele: { W: 600, S: 158, Y: 338, H: 356, X: 1.82 }, lee: { W: 600, S: 158, Y: 338, H: 356, X: 1.82 }, cel: { W: 400, S: 140, Y: 324, H: 340, X: 1.02 } };
// p: de 0 a 1 la sube, de 1 a 2 la empuja sobre la tabla y de 2 a 3 la suelta.
const enEstante = (x, p) => { const h = ES.SUBE * uno(p), q = ES.DENTRO * uno(p - 1); return { h, x: x + AL.LEJOS + q, quien: alza(x, ES.Y0 + h, q, ES.LADO, uno(p - 2)) }; };
const estante = {
  inicio: { p: 3 },
  caja: modo => [0, 0, ES[modo].W, ES[modo].H],
  arma: (capa, e0, modo) => {
    const { Y0, SUBE, LADO, DENTRO, TABLA, PARED, GRUESO, P, KF } = ES, { W, S, Y, X } = ES[modo], y = m => Y - m * S, xt = r1((X + TABLA) * S), xp = r1((X + PARED) * S), an = Math.min(W - xp, .22 * S), yt = y(Y0 + SUBE), w = LADO * S, xb = (X + AL.LEJOS + DENTRO) * S - w / 2, xh = xb + w + 12;
    recta(capa, xp, 4, an, Y - 4, 'tm-pared'); { let d = ''; for (let i = 1, q = Y - 17; q > 8; i++, q -= 17) d += `M${xp} ${r1(q)}h${r1(an)}M${r1(xp + (i % 2 ? .6 : .2) * an)} ${r1(q)}v17`; traza(capa, d, 'tm-pared__tabique'); } linea(capa, xp, 4, xp, Y, 'tm-pared__orilla'); linea(capa, 0, Y, W, Y, 'fg-eje');
    // la barra de T crece debajo de donde va a quedar la caja: mide lo que la caja sube
    linea(capa, xb - 7, y(Y0), xh + 6, y(Y0), 'fg-eje'); const T = recta(capa, r1(xb), 0, r1(w), 0, 'tm-barra'), nT = rotulo(capa, r1(xb + w / 2), y(Y0) - 10, '', 'fg-t--sobre'), ch = cota(capa, { letra: 'tz-t', dx: 9 });
    recta(capa, xt, r1(yt), r1(xp - xt), r1(GRUESO * S), 'tm-tabla'); traza(capa, `M${xp} ${r1(yt + (GRUESO + .19) * S)}L${r1(xp - .16 * S)} ${r1(yt + GRUESO * S)}`, 'tm-mensula');
    const c = capas(capa), quien = repartidor(c, S, Y), caja = carton(c.carga, LADO, S), f = sobre(capa, 'tz-flecha', modo === 'cel' ? 12 : 15), nF = rotulo(capa, 0, 0, '50 N', 'fg-t--acento'), lee = cuenta(capa, modo, 4, der);
    return {
      pinta: ({ p }) => {
        const e = enEstante(X, p), b = y(Y0 + e.h), xc = e.x * S, m = b - w / 2, si = p <= 2.02; quien(e.quien); pon(caja, { transform: `translate(${r2(xc - w / 2)} ${r2(b)})` }); f(xc, m, xc, si ? m - P * KF * S : m); ver(nF, si); pon(nF, { x: r1(xc), y: r1(m - P * KF * S - 8) });
        const H = e.h * S; pon(T, { y: r2(b), height: r2(H) }); escribe(nT, `${Math.round(P * deci(e.h))} J`); ver(nT, H > 30); ch(xh, y(Y0), xh, b, H > 26 ? 'h' : ''); escribe(lee, `T = 50 × ${num(e.h)} = ${Math.round(P * deci(e.h))} J`);
      },
      asas: [{ nombre: 'La caja', en: ({ p }) => { const e = enEstante(X, p); return [(e.x + LADO / 2) * S - 9, y(Y0 + e.h + LADO) + 9]; }, r: 10, zona: { x: r1(9 - LADO * S), y: -9, width: r1(LADO * S), height: r1(LADO * S) }, toma: e => ({ p: Math.min(e.p, 2) }), dicho: ({ p }) => { const h = deci(ES.SUBE * uno(p)); return `subió ${num(h)} metros: ${Math.round(P * h)} joules${p > 1 ? '; de lado, ya no cambia' : ''}`; }, mueve: (e, px, py) => { const h = clamp((Y - py + 9) / S - LADO - Y0, 0, SUBE), q = uno(((px + 9) / S - LADO / 2 - X - AL.LEJOS) / DENTRO); return { p: h > SUBE - .02 || (e.p > 1 && q > .02) ? r3(1 + q) : r3(h / SUBE) }; }, pasa: (e, k) => ({ p: r3(clamp(Math.min(e.p, 2) + k * .125, 0, 2)) }) }]
    };
  },
  guion: { de: () => 0, pone: p => ({ p: r3(p) }), pasos: [[0, 0, 1000], [1, 4200, 700], [2, 2200, 500], [3, 1900, 0]] }
};

/* ---------- Sin trabajo: no se mueve, o la fuerza va de lado ---------- */
// Empujar: el tronco inclinado, los codos doblados y el antebrazo derecho; las palmas, planas contra lo que empuja, en x.
const EP = { INCLINA: 21 * RAD, HUECO: .61, MANOS: 1.09, PASO: .5, baja: .03, abierta: true, adelanta: .1 };
export function empujando(x, m, dx = 0) {
  const cadera = [x + m.cadera[0], m.cadera[1]], p = [x + m.avance + EP.HUECO - (PALMA - CU.MANO), EP.MANOS];   // las palmas no se despegan de lo que empuja: el cuerpo se mece y los codos lo reciben
  return postura({ cadera, inclina: EP.INCLINA + m.cabeceo, giro: m.giro, cabeza: 4 * RAD, pies: enX(m, x), manos: [{ p: [p[0], p[1] + .05], g: -90 * RAD, tipo: 'empuja' }, { p, g: -90 * RAD, tipo: 'empuja' }], dx });
}
const PA = { S: 112, Y: 208, X: .54, F: 62 };
const pared = {
  inicio: { t: 1 },
  caja: () => [0, 0, 420, 226],
  arma: capa => {
    const { S, Y, X, F } = PA, xm = r1((X + EP.HUECO) * S); recta(capa, xm, 4, 104, Y - 4, 'tm-pared'); { let d = ''; for (let i = 1, y = Y - 17; y > 8; i++, y -= 17) { d += `M${xm} ${y}h104`; for (let x = xm + (i % 2 ? 40 : 18); x < xm + 104; x += 44) d += `M${x} ${y}v17`; } traza(capa, d, 'tm-pared__tabique'); } linea(capa, xm, 4, xm, Y, 'tm-pared__orilla'); linea(capa, 0, Y, 420, Y, 'fg-eje');
    const quien = repartidor(capas(capa), S, Y); const y = Y - EP.MANOS * S, m = marcha(0, EP.PASO, 4, EP); sobre(capa, 'tz-flecha')(xm + 2, y, xm + 2 + F, y); rotulo(capa, xm + F / 2, y - 13, 'F', 'fg-t--acento'); vacia(capa, 340, Y, 34, 96);
    // Empuja dos veces con todo el cuerpo: ni los pies ni las palmas se mueven.
    return { pinta: ({ t }) => { const e = Math.sin(2 * Math.PI * t) ** 2; quien(empujando(X, { ...m, cadera: [m.cadera[0] + .05 * e, m.cadera[1] - .012 * e], cabeceo: 4 * RAD * e })); } };
  },
  guion: { de: () => 0, pone: t => ({ t }), lineal: true, pasos: [[0, 0, 700], [1, 5200, 0]] }
};
// Con la caja en brazos: la lleva pegada al cuerpo, a la altura de la cintura, y no sube ni baja.
const LL = { ALTO: .98, LEJOS: .37, LADO: .34, MANO: [-.05, .11] };
export function cargando(x, m, inclina = -2 * RAD) {
  const cadera = [x + m.cadera[0], m.cadera[1]], p = [x + m.avance + LL.LEJOS + LL.MANO[0], LL.ALTO + LL.MANO[1]];
  return postura({ cadera, inclina: inclina + m.cabeceo, giro: m.giro * .5, cabeza: 0, pies: enX(m, x), manos: [{ p: [p[0], p[1] + .02], g: -78 * RAD, tipo: 'suelta' }, { p, g: -78 * RAD, tipo: 'suelta' }] });
}
const LA = { S: 104, Y: 208, X: .42, L: .5, N: 4, F: 50 };
const lado = {
  inicio: { s: 2 },
  caja: () => [0, 0, 420, 226],
  arma: capa => {
    const { S, Y, X, L, N, F } = LA; linea(capa, 0, Y, 420, Y, 'fg-eje'); const c = capas(capa), quien = repartidor(c, S, Y), caja = carton(c.carga, LL.LADO, S), yb = Y - LL.ALTO * S, f = sobre(capa, 'tz-flecha'), d = sobre(capa, 'tz-flecha tz-flecha--neutra'), q = traza(capa, '', 'tm-recto'), nF = rotulo(capa, 0, 0, 'F', 'fg-t--acento', der), nd = rotulo(capa, 0, 0, 'd', 'tz-t'); vacia(capa, 372, Y, 34, 96);
    return { pinta: ({ s }) => {
      quien(cargando(X, marcha(s, L, N))); const x = (X + s + LL.LEJOS) * S, m = yb - LL.LADO * S / 2; pon(caja, { transform: `translate(${r2(x - LL.LADO * S / 2)} ${r1(yb)})` });
      f(x, m, x, m - F - 14); d(x, m, x + 58, m); pon(q, { d: `M${r1(x + 11)} ${r1(m)}v-11h-11` }); pon(nF, { x: r1(x + 10), y: r1(m - F + 4) }); pon(nd, { x: r1(x + 46), y: r1(m + 25) });
    } };
  },
  guion: { ...camina(2, 4.6, 700), pone: t => ({ s: r3(recorrido(t, 2, 4.6, 1.2)) }) }
};

/* ---------- Una fuerza en contra: la camioneta frena ---------- */
const FR = { ARO: 10, F: 3000, D: 20, V: Math.sqrt(80), A: 2, LARGO, tele: { W: 880, S: 27, x0: 84, xb: 806, Y: 150, H: 226, cero: 38 }, lee: { W: 640, S: 18.6, x0: 84, xb: 580, Y: 150, H: 226, cero: 38 }, cel: { W: 400, S: 11.1, x0: 48, xb: 352, Y: 140, H: 214, cero: 34 } };
const frena = {
  inicio: { d: 20 },
  caja: modo => [0, 0, FR[modo].W, FR[modo].H],
  arma: (capa, e0, modo) => {
    const { F, D } = FR, { S, x0, xb, Y, cero } = FR[modo], xf = x0 + (D + LARGO) * S, larga = Math.min(70, x0 - 12), U = (Y - cero + (modo === 'cel' ? 34 : 14)) / (F * D);   // en el celular, el letrero de la barra baja de la cota
    recta(capa, 0, Y, xf + 18, 9, 'tm-calle'); linea(capa, 0, Y, xf + 18, Y, 'tm-suelo');
    const auto = cocheLado(capa, S), { R } = auto, mitad = LARGO * S / 2;
    const f = sobre(capa, 'tz-flecha'), nf = rotulo(capa, 0, 0, '3,000 N', 'fg-t--acento', izq), cd = cota(capa, { dy: 27, letra: 'tz-t' }), T = barra(capa, xb, cero, modo === 'cel' ? 22 : 34, U, 'tm-barra--menos'), lee = rotulo(capa, xb + (modo === 'cel' ? 11 : 17), 0, '', 'tm-menos'); rotulo(capa, xb + (modo === 'cel' ? 11 : 17), cero - 13, 'T', 'tz-t');
    return {
      pinta: ({ d }) => {
        const x = x0 + d * S, cabecea = 1.3 * uno((D - d) / 1.5) * uno(d / 1); auto.pon(x + mitad, Y, d); pon(auto.cuerpo, { transform: `rotate(${r2(cabecea)})` });
        const xt = x + mitad + auto.ejes[0]; f(xt - R * .3, Y - 6, xt - R * .3 - larga, Y - 6); pon(nf, { x: r1(Math.min(xt - R - 10, x - 4)), y: Y - 24 }); ver(nf, modo !== 'cel' || d > 3); cd(x0 + LARGO * S, Y + 24, x + LARGO * S, Y + 24, d > 1.4 ? `d = ${num(d)} m` : ''); T(-F * d); escribe(lee, `${miles(-F * deci(d))} J`); pon(lee, { y: r1(cero + F * d * U + 24), 'text-anchor': modo === 'cel' ? 'end' : 'middle', x: modo === 'cel' ? xb + 40 : xb + 17 });
      },
      asas: [{ nombre: 'La camioneta', en: ({ d }) => [x0 + (d + LARGO) * S + FR.ARO, Y - 13], r: 10, zona: { x: r1(-LARGO * S - FR.ARO), y: r1(13 - LARGO * S * .36), width: r1(LARGO * S), height: r1(LARGO * S * .36) }, dicho: ({ d }) => `en ${num(d)} metros, el trabajo es menos ${miles(F * deci(d))} joules`, mueve: (e, px) => ({ d: imana(r1(clamp((px - FR.ARO - x0) / S - LARGO, 0, D)), [10, 20], .35) }), pasa: (e, k) => ({ d: r1(clamp(e.d + k, 0, D)) }) }]
    };
  },
  dice: ({ d }) => ({ frenos: `T = −3,000 × ${num(d)} = ${miles(-3000 * deci(d))}&nbsp;J` }),
  todos: () => [{ d: 20 }, { d: 19.9 }],
  guion: { de: () => 0, pone: t => ({ d: r2(FR.V * t - FR.A * t * t / 2) }), lineal: true, pasos: [[0, 0, 900], [FR.V / FR.A, 1000 * FR.V / FR.A, 0]] }
};

/* ---------- El trabajo neto ---------- */
const NE = { S: 55, Y: 142, X: .32, D: 5, L: .5, N: 10, F: 80, R: 30, CAJA: 1.2, K: .0115, cero: 344, U: .31, XB: [34, 164, 294], W: 72 };
const neto = {
  inicio: { d: 5 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { S, Y, X, D, L, N, F, R, CAJA, K, cero, U, XB, W } = NE; linea(capa, 0, Y, 400, Y, 'fg-eje'); const c = capas(capa), quien = repartidor(c, S, Y), caja = carton(c.carga, CAJA, S), f = sobre(capa, 'tz-flecha', 13), g = sobre(capa, 'tz-flecha tz-flecha--neutra', 11), nf = rotulo(capa, 0, 0, '80 N', 'fg-t--acento'), ng = rotulo(capa, 0, 0, '30 N', 'tz-t', izq);
    const T = [barra(capa, XB[0], cero, W, U), barra(capa, XB[1], cero, W, U, 'tm-barra--menos'), barra(capa, XB[2], cero, W, U)], resta = recta(capa, XB[2], 0, W, 0, 'tm-resta'), n = XB.map((x, i) => rotulo(capa, x + W / 2, 0, '', i === 1 ? 'tm-menos' : 'fg-t--acento'));
    ['tú', 'fricción', 'neto'].forEach((s, i) => rotulo(capa, XB[i] + W / 2, i === 1 ? cero - 12 : cero + 27, s, 'tz-t')); void D;
    return {
      pinta: ({ d }) => {
        quien(empujando(X, marcha(d, L, N, EP))); const x = (X + d + EP.HUECO) * S; pon(caja, { transform: `translate(${r2(x)} ${Y})` }); const ym = Y - EP.MANOS * S + 3, xg = x + CAJA * S / 2; f(x + 3, ym, x + 3 + F * K * S, ym); pon(nf, { x: r1(xg), y: r1(Y - CAJA * S - 9) }); g(xg, Y + 11, xg - R * K * S, Y + 11); pon(ng, { x: r1(xg - R * K * S - 8), y: Y + 18 });
        const V = [F * d, -R * d, (F - R) * d], k = deci(d), VE = [F * k, -R * k, (F - R) * k]; T.forEach((t, i) => t(V[i])); VE.forEach((v, i) => { escribe(n[i], `${Math.round(v)} J`); pon(n[i], { y: r1(i === 1 ? cero - v * U + 25 : cero - (i ? F * d : v) * U - 10) }); }); pon(resta, { y: r2(cero - F * d * U), height: r2(R * d * U) }); ver(resta, d > .1);
      },
      asas: [{ nombre: 'La caja', en: ({ d }) => [(X + d + EP.HUECO + CAJA) * S - 11, Y - 12], r: 9, zona: { x: r1(-CAJA * S + 11), y: r1(12 - CAJA * S), width: r1(CAJA * S), height: r1(CAJA * S) }, dicho: ({ d }) => `en ${num(d)} metros: tú, ${Math.round(F * d)} joules; la fricción, menos ${Math.round(R * d)}; el neto, ${Math.round((F - R) * d)}`, mueve: (e, px) => ({ d: imana(r1(clamp(px / S - X - EP.HUECO - CAJA, 0, 5)), [1, 2, 3, 4, 5], .07) }), pasa: (e, k) => ({ d: r1(clamp(e.d + k * .5, 0, 5)) }) }]
    };
  },
  dice: ({ d: q }) => { const d = deci(q); return { tu: `T = 80 × ${num(d)} = ${Math.round(80 * d)}&nbsp;J`, fr: `T = −30 × ${num(d)} = ${num(-30 * d)}&nbsp;J`, neto: `${Math.round(80 * d)} − ${Math.round(30 * d)} = ${Math.round(50 * d)}&nbsp;J` }; },
  todos: () => [{ d: 5 }, { d: 4.5 }],
  guion: camina(5, 8.5)
};

/* ---------- Cansarse no es trabajar ----------
   Respira y se acomoda, como cualquiera que espera; la caja no se mueve. */
const SO = { S: 176, Y: 380, X: .52 };
const sostiene = {
  inicio: { t: 1 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { S, Y, X } = SO; linea(capa, 0, Y, 400, Y, 'fg-eje'); const c = capas(capa), quien = repartidor(c, S, Y), q = plantado(X, CU.TOBILLO + .868, [-.09, .07]), x = (X + LL.LEJOS) * S, yb = Y - LL.ALTO * S, m = yb - LL.LADO * S / 2, caja = carton(c.carga, LL.LADO, S); pon(caja, { transform: `translate(${r1(x - LL.LADO * S / 2)} ${r1(yb)})` });
    sobre(capa, 'tz-flecha')(x, m, x, m - 74); rotulo(capa, x + 13, m - 56, 'F', 'fg-t--acento', der); vacia(capa, 316, Y, 40, 118);
    const cx = 318, cy = 70, R = 44, arco = traza(capa, '', 'tm-reloj__va'); circulo(capa, cx, cy, R, 'tm-reloj'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, u = i % 3 ? 5 : 9; linea(capa, r1(cx + (R - u) * Math.sin(a)), r1(cy - (R - u) * Math.cos(a)), r1(cx + (R - 1) * Math.sin(a)), r1(cy - (R - 1) * Math.cos(a)), 'tm-raya'); } const ag = linea(capa, cx, cy, cx, cy - R + 12, 'tm-reloj__aguja'), lee = rotulo(capa, cx, cy + R + 30, '', 'tz-t tm-lee'), gota = traza(capa, 'M0 -9C5 -2 6 1 6 4a6 6 0 1 1 -12 0C-6 1 -5 -2 0 -9Z', 'tm-gota');
    return {
      pinta: ({ t }) => {
        const r = Math.sin(6 * Math.PI * t), m = { avance: 0, giro: 0, cabeceo: .8 * RAD * r, cadera: [.009 * Math.sin(4 * Math.PI * t), q.cadera[1] - .005 * r * r], pies: q.pies.map(p => [p[0] - X, p[1], 0, 0]) }, g = t > .8 ? [uno((t - .84) / .1), 0] : [uno((t - .5) / .1), uno((t - .62) / .1)], P = cargando(X, m); P.cabeza = 9 * RAD * suave(t); quien(P); const a = 2 * Math.PI * t; pon(ag, { x2: r1(cx + (R - 12) * Math.sin(a)), y2: r1(cy - (R - 12) * Math.cos(a)) });
        pon(arco, { d: t <= .003 ? null : t >= .999 ? `M${cx} ${cy - R}a${R} ${R} 0 1 1 -.01 0Z` : `M${cx} ${cy}V${cy - R}A${R} ${R} 0 ${t > .5 ? 1 : 0} 1 ${r1(cx + R * Math.sin(a))} ${r1(cy - R * Math.cos(a))}Z` }); escribe(lee, t >= .999 ? '1 h' : `${Math.round(t * 60)} min`);
        ver(gota, g[0] > 0 && g[1] < 1); pon(gota, { transform: `translate(${r1((X + .085) * S)} ${r1(Y - 1.615 * S + 80 * g[1] ** 2)}) scale(${r2(g[0] * .8)})` });
      }
    };
  },
  guion: { de: () => 0, pone: t => ({ t }), lineal: true, pasos: [[0, 0, 600], [1, 8000, 0]] }
};

/* ---------- La fuerza inclinada: su sombra es la que trabaja ---------- */
const IN = { X: 148, Y: 262, L: 172, F: 100, D: 5, ANG: [0, 30, 45, 60, 90] };
const COS = { 0: 1, 30: Math.sqrt(3) / 2, 45: Math.SQRT1_2, 60: .5, 90: 0 }, coseno = g => COS[g] ?? Math.cos(g * RAD);
const inclinada = {
  inicio: { g: 60 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, L, F, D } = IN, w = 146, I = IL['trabajo-baul'], h = w * I.de[1] / I.de[0], O = ilustra(capa, 'trabajo-baul', 2, Y - h, w), [xa, ya] = O.en(I.argolla); linea(capa, 0, Y, 400, Y, 'fg-eje');
    const cuerda = linea(capa, xa, ya, xa, ya, 'tm-cuerda'), arco = traza(capa, '', 'fg-arco'), g = linea(capa, 0, 0, 0, 0, 'tm-guia'), nt = rotulo(capa, 0, 0, '', 'tz-t tm-lee', der), so = linea(capa, xa, Y, xa, Y, 'tm-sombra'), f = flecha(capa), nF = rotulo(capa, 0, 0, 'F', 'fg-t--acento'), ns = rotulo(capa, xa, Y + 30, 'F cos θ', 'fg-t--acento', der);
    // las dos barras de T, acostadas y a la misma escala que la flecha: 100 N ↔ 500 J
    const yb = Y + 66; recta(capa, xa, yb, L, 24, 'tm-barra tm-barra--no'); const T = recta(capa, xa, yb + 46, 0, 24, 'tm-barra'); rotulo(capa, xa - 10, yb + 19, 'Fd = 500 J', 'tz-t', izq); linea(capa, 14, yb + 12, xa - 8, yb + 12, 'tm-tacha'); const nT = rotulo(capa, xa - 10, yb + 65, '', 'fg-t--acento', izq); linea(capa, xa, yb - 4, xa, yb + 76, 'fg-eje');
    return {
      pinta: ({ g: a }) => {
        const c = coseno(a), s = Math.sin(a * RAD), x = xa + L * c, y = ya - L * s; f(xa, ya, x, y); pon(cuerda, { x2: r1(xa + (L + 26) * c), y2: r1(ya - (L + 26) * s) }); pon(so, { x2: r2(x) }); ver(so, c > .004); pon(g, { x1: r1(x), x2: r1(x), y1: r1(y + 6), y2: yb + 70 }); pon(T, { width: r2(L * c) }); escribe(nT, `${Math.round(F * D * c)} J`);
        const r = 40; pon(arco, { d: a > 4 ? `M${r1(xa + r)} ${r1(ya)}A${r} ${r} 0 0 0 ${r1(xa + r * c)} ${r1(ya - r * s)}` : null }); escribe(nt, `${a}°`); const m = a * RAD / 2; pon(nt, { x: r1(xa + (r + 9) * Math.cos(m)), y: r1(ya - (r + 9) * Math.sin(m) + 7) }); ver(nt, a > 12); pon(nF, { x: r1(xa + L * .62 * c - 17 * s), y: r1(ya - L * .62 * s - 13 * c) });
      },
      asas: [{ nombre: 'La cuerda', en: ({ g }) => [xa + (L + 26) * coseno(g), ya - (L + 26) * Math.sin(g * RAD)], dicho: ({ g }) => `con ${g} grados, el trabajo es ${Math.round(F * D * coseno(g))} joules`, mueve: (e, px, py) => ({ g: imana(Math.round(clamp(Math.atan2(ya - py, px - xa) / RAD, 0, 90)), IN.ANG, 2.6) }), pasa: (e, k, t) => ({ g: clamp(e.g + (t === 'ArrowLeft' || t === 'ArrowRight' ? -k : k) * 5, 0, 90) }) }]
    };
  },
  guion: { de: () => 0, pone: g => ({ g: Math.round(g) }), pasos: [[0, 0, 900], [90, 4600, 1000], [60, 1700, 0]] }
};

/* ---------- La distancia es la que se mueve el cuerpo ---------- */
const CR = { F: 50, CUERDA: 4, D: 3, LADO: 1, ATA: .92, L: .5, N: 6, baja: .04, abierta: true, adelanta: .06, MANO: [-.22, .92], tele: { W: 880, S: 100, Y: 200, H: 252 }, lee: { W: 640, S: 72.6, Y: 158, H: 208 }, cel: { W: 400, S: 45.2, Y: 122, H: 172 } };
function jalando(x, m, [mx, my] = CR.MANO, g = 62) {
  const cadera = [x + m.cadera[0], m.cadera[1]], inclina = 12 * RAD + m.cabeceo;   // una mano lleva la cuerda; el otro brazo va libre
  return postura({ cadera, inclina, giro: m.giro * .4, cabeza: 2 * RAD, pies: enX(m, x), manos: [brazadas(m, cadera, inclina, .3)[0], { p: [x + m.avance + mx, my], g: g * RAD, tipo: 'puno' }] });
}
const cuerda = {
  inicio: { d: 1.5 },
  caja: modo => [0, 0, CR[modo].W, CR[modo].H],
  arma: (capa, e0, modo) => {
    const { F, CUERDA, D, LADO, ATA, L, N } = CR, { W, S, Y } = CR[modo], cel = modo === 'cel', x0 = LADO + .04, XP = x0 + CUERDA - CR.MANO[0]; linea(capa, 0, Y, W, Y, 'fg-eje');
    const c = capas(capa), so = linea(c.carga, 0, 0, 0, 0, 'tm-cuerda'), quien = repartidor(c, S, Y), caja = carton(capa, LADO, S), nudo = circulo(capa, 0, Y - ATA * S, cel ? 3 : 5, 'tm-nudo'), c4 = cota(capa, { letra: 'tz-t', dy: -11 }), cd = cota(capa, { letra: 'fg-t--acento', dy: cel ? 27 : 30 }), T = cuenta(capa, modo, 4, der); cd.g.firstChild.classList.add('tm-cota--acento'); void D;
    return {
      pinta: ({ d }) => {
        const x = (x0 + d) * S, m = (x0 + d + CUERDA) * S, y = Y - ATA * S; quien(jalando(XP, marcha(d, L, N, CR))); pon(caja, { transform: `translate(${r2(x - LADO * S)} ${Y})` }); pon(nudo, { cx: r1(x) }); pon(so, { x1: r1(x), x2: r1(m), y1: r1(y), y2: r1(y) });
        c4(x, y - 22, m - (cel ? 8 : 18), y - 22, 'cuerda: 4 m'); cd(x0 * S, Y + (cel ? 14 : 18), x, Y + (cel ? 14 : 18), d > .25 ? `d = ${num(d)} m` : ''); escribe(T, `T = ${F} × ${num(d)} = ${Math.round(F * deci(d))} J`);
      },
      asas: [{ nombre: 'La caja', en: ({ d }) => [(x0 + d) * S - 9, Y - LADO * S + 9], r: 10, zona: { x: r1(-LADO * S + 9), y: -9, width: r1(LADO * S), height: r1(LADO * S) }, dicho: ({ d }) => `la caja avanza ${num(d)} metros y la cuerda sigue midiendo 4: ${Math.round(F * d)} joules`, mueve: (e, px) => ({ d: imana(r1(clamp((px + 9) / S - x0, 0, 3)), [1, 1.5, 2, 3], .06) }), pasa: (e, k) => ({ d: r1(clamp(e.d + k * .5, 0, 3)) }) }]
    };
  },
  guion: camina(1.5, 4)
};

/* ---------- Del piso al camión: el primer ejemplo ----------
   La caja espera en el piso. Al revelar la respuesta, la sube 1.2 m, a la altura del piso del camión, y la mete. */
const CM = { H: 1.2, W: 400, H0: 252, Y: 214, X: .92, XT: 1.62, DENTRO: .54 };
const camion = {
  inicio: { v: 0 },
  caja: () => [0, 0, CM.W, CM.H0],
  arma: (capa, e0, modo, svg) => {
    const { H, W, Y, X, XT, DENTRO } = CM, I = IL['trabajo-camion'], m = (I.suelo - I.piso) / H, S = (W - 2) / (XT + I.de[0] / m), w = I.de[0] / m * S; linea(capa, 0, Y, W, Y, 'fg-eje');
    ilustra(capa, 'trabajo-camion', XT * S, Y - I.suelo / m * S, w); const c = capas(capa), quien = repartidor(c, S, Y), caja = carton(c.carga, AL.LADO, S), xo = X + AL.LEJOS, n = rotulo(capa, xo * S, Y + 27, '25 kg', 'tz-t');
    linea(capa, 18, Y - H * S, (XT + .02) * S, Y - H * S, 'tm-guia'); cota(capa)(9, Y, 9, Y - H * S, ''); rotulo(capa, 2, Y - H * S - 9, '1.2 m', 'tz-t', der);
    let meta = null; const resp = svg.closest('[data-diapositiva]')?.querySelector('.tele-respuesta[data-revela]'), ve = () => resp && modo === 'tele' ? +resp.classList.contains('es-revelado') : 1;
    if (resp) new MutationObserver(() => { const q = ve(); if (q !== meta) { meta = q; if (q) svg.__pieza?.va({ v: 0 }); } }).observe(resp, { attributes: true, attributeFilter: ['class'] });
    return {
      pinta: ({ v }) => { const h = H * suave(uno(v / .6)), q = DENTRO * suave(uno((v - .66) / .34)); quien(alza(X, h, q)); pon(caja, { transform: `translate(${r2((xo + q - AL.LADO / 2) * S)} ${r2(Y - h * S)})` }); pon(n, { opacity: v < .02 ? 1 : 0 }); },
      corre: ({ v }, seg) => { if (meta == null) meta = ve(); return v === meta ? null : meta ? { v: Math.min(1, v + seg / 5.2) } : { v: 0 }; },
      empieza() { meta = ve(); }
    };
  }
};

/* ---------- Se comprueba al cargar ---------- */
(() => {
  const falla = m => { throw new Error('piezas de trabajo: ' + m); }, alcanza = (q, s) => q.brazos.forEach(b => { if (!b.alcanza) falla(`${s}: los brazos no alcanzan`); }), piernas = (q, s) => q.piernas.forEach(p => { if (!p.alcanza) falla(`${s}: las piernas no alcanzan`); });
  for (let h = 0; h <= 1.6; h += .02) { const q = alza(1, h); alcanza(q, `levanta a ${h.toFixed(2)} m`); piernas(q, 'levanta'); const x = 1 + AL.LEJOS - AL.LADO / 2; for (const p of q.piernas) if (p.medio[1] < h + AL.LADO && p.medio[1] > h && p.medio[0] + .075 > x) falla(`levanta: la rodilla toca la caja a ${h.toFixed(2)} m`); }
  for (let q = 0; q <= CM.DENTRO; q += .02) alcanza(alza(1, 1.2, q), 'camión');
  if (CM.X + AL.LEJOS + AL.LADO / 2 > CM.XT || CM.X + AL.LEJOS - AL.LADO / 2 + CM.DENTRO < CM.XT) falla('la caja topa con el camión o no cabe en él');
  for (let s = 0; s <= 5; s += .01) { const m = marcha(Math.min(s, 5), .5, 10, EP), q = empujando(0, m); alcanza(q, 'empuja'); piernas(q, 'empuja'); for (const p of q.pies) if (p[0] + CU.PUNTA + .01 > m.avance + EP.HUECO) falla('empuja: un pie se mete en la caja'); alcanza(cargando(0, m), 'carga'); }
  if (JA.COS ** 2 + JA.SEN ** 2 !== 1 || JA.F * JA.SEN >= 100) falla('la cuerda levanta la caja');
  for (let s = 0; s <= 3; s += .01) {
    for (const [modo, M] of Object.entries(JA.MANO)) {
      const cu = (M[1] - JA.CAJA) / JA.SEN, m = marcha(s, ...JA.PASO[modo], CR), q = jalando(1, m, M, 40), cx = q.manos[1].p[0] - cu * JA.COS; alcanza(q, 'jala con la cuerda inclinada'); piernas(q, 'jala'); if (cu < JA.F * OB.KF) falla('la cuerda es más corta que su flecha'); if (Math.abs(cx - (1 + M[0] - cu * JA.COS + s)) > 1e-9) falla('la caja no avanza con la persona');
      for (const p of q.pies) if (p[0] - .11 < cx + (modo === 'cel' ? 49 / OB.cel.S : JA.F * OB.KF * JA.COS) && (modo === 'cel' || p[1] > JA.CAJA)) falla(`un pie toca la componente (${modo}, ${s.toFixed(2)} m, ${((p[0] - .11 - cx) * OB[modo].S).toFixed(1)})`);
    }
    const c = conMochila(1, marcha(s, MO.L, MO.N)); alcanza(c, 'mochila'); piernas(c, 'mochila');
  }
  for (let p = 0; p <= 3; p += .01) { const e = enEstante(0, p), b = e.x + ES.LADO / 2, m = e.quien.brazos[1].fin; alcanza(e.quien, `estante en ${p.toFixed(2)}`); if (b > ES.TABLA && e.h < ES.SUBE - 1e-9) falla('la caja atraviesa la tabla'); if (b > ES.PARED) falla('la caja atraviesa la pared'); if (p < 1 && b > AL.LEJOS + ES.DENTRO - ES.LADO / 2) falla('la caja se encima con la barra'); if (p > 2.4 && m[0] + .1 > ES.TABLA && m[1] < ES.Y0 + ES.SUBE + .03) falla('la mano atraviesa la tabla'); }
  if (AL.LEJOS + ES.DENTRO - ES.LADO / 2 < ES.TABLA) falla('la caja no queda sobre la tabla');
  for (let s = 0; s <= 3; s += .01) { const q = jalando(0, marcha(s, .5, 6, CR)); alcanza(q, 'jala'); piernas(q, 'jala'); }
  if (Math.abs(FR.V ** 2 / (2 * FR.A) - FR.D) > 1e-9 || 1500 * FR.A !== FR.F) falla('la camioneta no para en 20 m');
  if (Math.round(500 * coseno(30)) !== 433 || Math.round(500 * coseno(45)) !== 354 || 500 * coseno(60) !== 250 || coseno(90) !== 0) falla('los cosenos');
})();

arranca({ empuja, jala, mochila, estante, levanta, pared, lado, frena, neto, sostiene, inclinada, cuerda, camion });
