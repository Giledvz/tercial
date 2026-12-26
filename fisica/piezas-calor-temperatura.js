/* piezas-calor-temperatura.js — lo que se mueve en «Calor y temperatura» (Física, semana 14), además de sus dos escenas. El
   motor es assets/js/piezas.js.

   Una sola idea manda: el calor es un área, cuántas calorías por grado (el ancho) por cuántos grados (el alto). La
   temperatura siempre se lee de pie, en un termómetro o en su eje. Nada va a ojo:
     cambio    el mismo tramo en tres termómetros: ΔK = Δ°C y Δ°F = 1.8 Δ°C, esté donde esté;
     areas     el hierro de la escena (55 cal por °C, desde 100 °C) y su agua (550 cal por °C, desde 23 °C): con T_e = 30 °C
               los dos rectángulos miden 3,850 cal;
     mezcla    x litros a 80 °C y 1 − x a 10 °C quedan a 10 + 70x: nunca fuera de las dos;
     taza      en un cuarto a 20 °C: el grueso de la flecha es T − 20, y a 20 °C no hay flecha;
     ficha     la taza (200 g, 70 °C) y la alberca (1,000,000 g, 7 °C) con sus barras a la misma escala: 1 a 500;
     maneras   por la cuchara, el calor entra como en una barra que se calienta de una punta; en la olla, el agua da dos
               vueltas sin cruzarse; de la fogata sale en línea recta;
     cero      el termómetro marca lo mismo en el agua y en el hierro: al juntarse, no pasa calor.
   La taza, la cuchara, la alberca, la olla, la fogata, el vaso y el hierro son ilustraciones: ./img/calor-*.webp. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo, suave } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, grupo, linea, miles, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-objetos';

const der = { 'text-anchor': 'start' }, izq = { 'text-anchor': 'end' };
const uno = v => clamp(v, 0, 1);

/* ---------- Un cambio: el mismo tramo en los tres termómetros ---------- */
const CA = { Y0: 366, U: 6.2, TOPE: 50, X: [86, 214, 340], cada: [[10, v => v], [20, v => (v - 32) / 1.8], [10, v => v - 273]] };
const enF = c => c * 1.8 + 32, enK = c => c + 273;
const cambio = {
  inicio: { a: 20, b: 30 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { Y0, U, TOPE, X, cada } = CA, y = c => Y0 - U * c, D = [], banda = recta(capa, 24, 0, 376, 0, 'ct-banda');
    X.forEach((x, i) => {
      rotulo(capa, x, 24, ['Celsius', 'Fahrenheit', 'Kelvin'][i], 'tz-t');
      recta(capa, x - 8, y(TOPE) - 12, 16, U * TOPE + 24, 'ct-tubo', { rx: 8 }); circulo(capa, x, Y0 + 22, 15, 'ct-bulbo'); recta(capa, x - 4, Y0 - 2, 8, 22, 'ct-bulbo');
      const abajo = recta(capa, x - 4, 0, 8, 0, 'ct-columna'), tramo = recta(capa, x - 6, 0, 12, 0, 'ct-tramo'); let d = ''; const N = [], [q, inv] = cada[i], de = [0, 40, 280][i], a = [50, 120, 320][i];
      for (let v = de; v <= a; v += q) { const h = r1(y(inv(v))); d += `M${x - 9} ${h}h-7`; N.push([h, rotulo(capa, x - 20, h + 5.5, String(v), 'fg-t--num', izq)]); }
      traza(capa, d, 'ct-raya'); D.push({ abajo, tramo, N, ta: rotulo(capa, x - 14, 0, '', 'tz-t ct-lee', izq), tb: rotulo(capa, x - 14, 0, '', 'tz-t ct-lee', izq), td: rotulo(capa, x + 14, 0, '', 'fg-t--acento', der) });
    });
    const la = linea(capa, 24, 0, 400, 0, 'ct-marca'), lb = linea(capa, 24, 0, 400, 0, 'ct-marca');
    return {
      pinta: ({ a, b }) => {
        const ya = y(a), yb = y(b); pon(banda, { y: r1(yb), height: r1(ya - yb) }); pon(la, { y1: r1(ya), y2: r1(ya) }); pon(lb, { y1: r1(yb), y2: r1(yb) });
        const V = [[a, b, `${num(b - a)} °C`], [enF(a), enF(b), `${num((b - a) * 1.8)} °F`], [enK(a), enK(b), `${num(b - a)} K`]];
        D.forEach((q, i) => {
          pon(q.abajo, { y: r1(ya), height: r1(Y0 - ya + 2) }); pon(q.tramo, { y: r1(yb), height: r1(ya - yb) });
          escribe(q.ta, num(V[i][0])); escribe(q.tb, num(V[i][1])); escribe(q.td, V[i][2]); pon(q.ta, { y: r1(ya + 23) }); pon(q.tb, { y: r1(yb - 8) }); pon(q.td, { y: r1((ya + yb) / 2 + 7.5) });
          for (const [h, n] of q.N) ver(n, Math.abs(h - (ya + 16)) > 22 && Math.abs(h - (yb - 15)) > 22 && !(h > yb - 6 && h < ya + 6));
        });
      },
      asas: [
        { nombre: 'Hasta dónde sube', en: e => [14, y(e.b)], r: 10, dicho: e => `sube ${e.b - e.a} grados Celsius, ${e.b - e.a} kelvin, ${num((e.b - e.a) * 1.8)} grados Fahrenheit`, mueve: (e, x, py) => ({ b: Math.round(clamp((Y0 - py) / U, e.a + 5, TOPE)) }), pasa: (e, d) => ({ b: clamp(e.b + d, e.a + 5, TOPE) }) },
        { nombre: 'Desde dónde sube', en: e => [14, y(e.a)], r: 10, dicho: e => `desde ${e.a} grados Celsius`, mueve: (e, x, py) => ({ a: Math.round(clamp((Y0 - py) / U, 0, e.b - 5)) }), pasa: (e, d) => ({ a: clamp(e.a + d, 0, e.b - 5) }) }
      ]
    };
  },
  dice: ({ a, b }) => ({ sube: `sube ${b - a}&nbsp;°C`, sube2: `sube ${b - a}&nbsp;°C`, k: `${b - a}&nbsp;K`, f: `${num((b - a) * 1.8)}&nbsp;°F` }),
  todos: () => [{ a: 0, b: 48 }, { a: 20, b: 30 }],
  guion: { de: () => 0, pone: v => ({ a: Math.round(2 + 33 * v), b: Math.round(2 + 33 * v) + 10 }), pasos: [[1, 2600, 600], [.5455, 1700, 0]] }
};

/* ---------- El calor es un área ---------- */
const AR = { Y0: 372, U: 3.3, XE: 52, H: 55, A: 550, TH: 100, TA: 23, W: .43, XH: 76, XA: 146 };
const areas = {
  inicio: { t: 30 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { Y0, U, XE, H, A, TH, TA, W, XH, XA } = AR, y = c => Y0 - U * c, xd = XA + A * W;
    linea(capa, XE, Y0, XE, y(104), 'fg-eje'); for (let c = 0; c <= 100; c += 20) { linea(capa, XE - 6, y(c), XE, y(c), 'fg-eje'); rotulo(capa, XE - 11, y(c) + 5.5, String(c), 'fg-t--num', izq); } rotulo(capa, 6, 14, 'T, en °C', 'fg-t--eje', der);
    linea(capa, XE, y(TA), xd, y(TA), 'ct-guia'); linea(capa, XE, y(TH), XH + H * W, y(TH), 'ct-guia');
    const rh = recta(capa, XH, y(TH), H * W, 0, 'ct-area'), ra = recta(capa, XA, 0, A * W, 0, 'ct-area'), l = linea(capa, XE, 0, 392, 0, 'ct-marca');
    const th = rotulo(capa, XH + H * W + 14, 0, '', 'fg-t--acento', der), nh = rotulo(capa, XH + H * W + 14, 0, 'hierro: 55 cal por °C', 'fg-t--chico', der), ta = rotulo(capa, XA, y(TA) + 29, '', 'fg-t--acento', der); rotulo(capa, XA, y(TA) + 52, 'agua: 550 cal por °C', 'fg-t--chico', der);
    const te = rotulo(capa, 374, 0, '', 'tz-t ct-lee', izq);
    return {
      pinta: ({ t }) => {
        const yt = y(t), qh = H * (TH - t), qa = A * (t - TA), igual = Math.abs(qh - qa) < 1; pon(rh, { height: r1(yt - y(TH)) }); pon(ra, { y: r1(yt), height: r1(y(TA) - yt) }); for (const n of [rh, ra]) n.classList.toggle('es-igual', igual);
        pon(l, { y1: r1(yt), y2: r1(yt) }); escribe(th, `cede ${miles(qh)} cal`); escribe(ta, `gana ${miles(qa)} cal`); const h = clamp((y(TH) + yt) / 2, 22, yt - 42); pon(th, { y: r1(h) }); pon(nh, { y: r1(h + 23) }); escribe(te, `T_e = ${num(t)} °C`); pon(te, { y: r1(yt - 11) });
      },
      asas: [{ nombre: 'La temperatura de equilibrio', en: e => [390, y(e.t)], r: 10, dicho: e => `con ${num(e.t)} grados, el hierro cede ${miles(H * (TH - e.t))} calorías y el agua gana ${miles(A * (e.t - TA))}`, mueve: (e, x, py) => ({ t: imana(Math.round(clamp((Y0 - py) / U, TA, TH)), [30], 1.6) }), pasa: (e, d) => ({ t: clamp(e.t + d, TA, TH) }) }]
    };
  },
  guion: { de: () => 62, pone: t => ({ t: r1(t) }), pasos: [[24, 3000, 500], [30, 1500, 0]] }
};

/* ---------- La mezcla queda entre las dos ---------- */
const MZ = { TC: 80, TF: 10, Y0: 366, U: 3.1, XT: 330, JW: 62, JH: 150, YJ: 292, J: [40, 134, 228] };
const mezclada = x => MZ.TF + (MZ.TC - MZ.TF) * x;
const tinta = t => `color-mix(in srgb, var(--color-accent) ${Math.round(t * .86)}%, var(--ct-fria))`;
const mezcla = {
  inicio: { x: .5 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { TC, TF, Y0, U, XT, JW, JH, YJ, J } = MZ, y = c => Y0 - U * c, lleno = JH - 22;
    const V = J.map((x, i) => {
      const a = recta(capa, x - JW / 2 + 3, YJ, JW - 6, 0, 'ct-agua'); traza(capa, `M${x - JW / 2 - 5} ${YJ - JH}h5V${YJ - 7}q0 7 7 7h${JW - 14}q7 0 7 -7V${YJ - JH}h5`, 'ct-vaso');
      return { a, l: rotulo(capa, x, YJ + 30, '', 'tz-t'), t: rotulo(capa, x, YJ + 57, '', i === 2 ? 'fg-t--acento' : 'tz-t') };
    });
    rotulo(capa, (J[0] + J[1]) / 2, YJ - JH / 2 + 8, '+', 'ct-signo'); rotulo(capa, (J[1] + J[2]) / 2, YJ - JH / 2 + 8, '=', 'ct-signo');
    // el termómetro, con lo imposible tachado
    for (const [a, b] of [[100, TC], [TF, -3]]) { recta(capa, XT - 26, y(a), 52, y(b) - y(a), 'ct-imposible'); let d = ''; for (let k = y(a) + 12; k < y(b) + 50; k += 13) { const x1 = XT - 26 + Math.max(0, k - y(b)), x2 = XT - 26 + Math.min(52, k - y(a)); if (x2 > x1) d += `M${r1(x1)} ${r1(k - (x1 - XT + 26))}L${r1(x2)} ${r1(k - (x2 - XT + 26))}`; } traza(capa, d, 'ct-tachas'); }
    recta(capa, XT - 8, y(100) - 10, 16, U * 100 + 22, 'ct-tubo', { rx: 8 }); circulo(capa, XT, Y0 + 22, 15, 'ct-bulbo'); recta(capa, XT - 4, Y0 - 2, 8, 22, 'ct-bulbo'); const col = recta(capa, XT - 4, 0, 8, 0, 'ct-columna');
    for (const c of [TC, TF]) { linea(capa, XT - 30, y(c), XT + 30, y(c), 'ct-limite'); rotulo(capa, XT + 36, y(c) + 6, `${c}`, 'fg-t--num', der); }
    const m = linea(capa, XT - 14, 0, XT + 30, 0, 'ct-marca'), tt = rotulo(capa, XT + 34, 0, '', 'fg-t--acento', der);
    return {
      pinta: ({ x }) => {
        const t = mezclada(x), Q = [[x, TC], [1 - x, TF], [1, t]]; V.forEach((v, i) => { const [q, c] = Q[i], h = r1(q * lleno); pon(v.a, { y: r1(YJ - 3 - h), height: h, style: `fill:${tinta(c)}` }); escribe(v.l, `${num(q, 2)} L`); escribe(v.t, `${num(c)} °C`); });
        pon(col, { y: r1(y(t)), height: r1(Y0 - y(t) + 2) }); pon(m, { y1: r1(y(t)), y2: r1(y(t)) }); escribe(tt, `${num(t)}°`); pon(tt, { y: r1(y(t) + (t > TC - 7 ? 26 : t < TF + 7 ? -14 : 7)) });
      },
      asas: [{ nombre: 'Cuánta agua es caliente', en: e => [J[0], YJ - 3 - e.x * lleno], dicho: e => `${num(e.x, 2)} litros a 80 grados y ${num(1 - e.x, 2)} a 10: quedan a ${num(mezclada(e.x))} grados`, mueve: (e, px, py) => ({ x: r2(clamp(Math.round((YJ - 3 - py) / lleno * 20) / 20, 0, 1)) }), pasa: (e, d) => ({ x: r2(clamp(e.x + d * .05, 0, 1)) }) }]
    };
  },
  guion: { de: () => .5, pone: x => ({ x: r2(Math.round(x * 100) / 100) }), pasos: [[1, 1900, 500], [0, 3200, 500], [.5, 1700, 0]] }
};

// Un termómetro de pie en x: de «cero» (0 °C) hacia arriba, a U puntos por grado; con «suelto», sin bulbo.
function termometro(p, x, cero, U, { tope = 100, cada = 20, suelto = false, numeros = true } = {}) {
  recta(p, x - 8, cero - U * tope - 12, 16, U * tope + 24, 'ct-tubo', { rx: 8 }); if (!suelto) { circulo(p, x, cero + 20, 14, 'ct-bulbo'); recta(p, x - 4, cero - 2, 8, 20, 'ct-bulbo'); }
  const c = recta(p, x - 4, 0, 8, 0, 'ct-columna'); let d = ''; for (let v = 0; v <= tope; v += cada) { d += `M${x - 9} ${r1(cero - U * v)}h-7`; if (numeros) rotulo(p, x - 20, r1(cero - U * v) + 5.5, String(v), 'fg-t--num', izq); } traza(p, d, 'ct-raya');
  return v => pon(c, { y: r1(cero - U * v), height: r1(U * v + (suelto ? 12 : 3)) });
}

/* ---------- La taza en un cuarto a 20 °C ---------- */
const TZ = { X: 84, Y: 206, W: 232, C0: 204, U: 1.72, CUARTO: 20, GRUESO: .52 };
// Una flecha gorda, de «g» de grueso, de x0 a x1 a la altura y; sin grueso, no hay flecha.
const gorda = (x0, x1, y, g) => { const s = Math.sign(x1 - x0), c = 15 + g * .34, h = g / 2, b = x1 - s * c; return g < .8 ? null : `M${r1(x0)} ${r1(y - h)}H${r1(b)}V${r1(y - h - 6 - g * .16)}L${r1(x1)} ${y}L${r1(b)} ${r1(y + h + 6 + g * .16)}V${r1(y + h)}H${r1(x0)}Z`; };
const taza = {
  inicio: { t: 90 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, W, C0, U, CUARTO, GRUESO } = TZ, y = c => C0 - U * c, T = ilustra(capa, 'calor-taza', X, Y, W), [xt, yc] = T.en(IL['calor-taza'].cafe), ya = r1(Y + T.h * .56), id = unico('ct-cafe');
    // el cuarto, en la misma escala
    linea(capa, xt + 12, y(CUARTO), 396, y(CUARTO), 'ct-guia'); rotulo(capa, 396, y(CUARTO) + 23, 'el cuarto: 20 °C', 'tz-t', izq);
    const tubo = crea('g', { 'clip-path': `url(#${id})` }, capa), corta = crea('clipPath', { id }, capa); recta(corta, 0, -20, 400, r1(yc) + 20, null); crea('ellipse', { cx: r1(xt), cy: r1(yc), rx: 8, ry: 2 }, corta);
    const sube = termometro(tubo, r1(xt), C0, U, { suelto: true }), fl = [traza(capa, '', 'ct-calor'), traza(capa, '', 'ct-calor')], q = rotulo(capa, 364, 0, 'Q', 'fg-t--acento'), lee = rotulo(capa, r1(xt) + 18, 0, '', 'fg-t--acento', der), dice = rotulo(capa, r1(X + W * .37), 406, '', 'tz-t ct-lee');
    return {
      pinta: ({ t }) => {
        const d = t - CUARTO, g = Math.abs(d) * GRUESO, sale = d > 0, a = X - 6, b = X + W + 6; sube(t);
        pon(fl[0], { d: sale ? gorda(a, 4, ya, g) : gorda(4, a, ya, g) }); pon(fl[1], { d: sale ? gorda(b, 396, ya, g) : gorda(396, b, ya, g) });
        ver(q, g >= .8); pon(q, { y: r1(ya - g / 2 - g * .16 - 15) }); escribe(lee, `T = ${t} °C`); pon(lee, { y: r1(Math.min(y(t) + 7, y(CUARTO) - 9)) });
        escribe(dice, d ? sale ? 'el calor sale' : 'el calor entra' : 'no pasa calor');
      },
      asas: [{ nombre: 'La temperatura de la taza', en: e => [r1(xt), y(e.t)], r: 10, dicho: e => `${e.t} grados: ${e.t === CUARTO ? 'no pasa calor' : e.t > CUARTO ? 'el calor sale de la taza' : 'el calor entra a la taza'}`, mueve: (e, x, py) => ({ t: imana(Math.round(clamp((C0 - py) / U, 5, 95)), [CUARTO], 2.2) }), pasa: (e, d) => ({ t: clamp(e.t + d, 5, 95) }) }]
    };
  },
  guion: { de: () => 90, pone: t => ({ t: Math.round(t) }), pasos: [[20, 3600, 1100], [5, 1300, 1100], [90, 2600, 0]] }
};

/* ---------- Más temperatura no es más calor: dos fichas a la misma escala ---------- */
const FI = { taza: { m: 200, t: 90, x: 96, y: 8, w: 170 }, alberca: { m: 1e6, t: 27, x: 14, y: 26, w: 296 }, FRIO: 20, LARGO: 400, MAX: 7e6 };
const ficha = {
  inicio: { cual: 'taza', p: 1 },
  caja: () => [0, 0, 420, 212],
  arma: (capa, { cual }) => {
    const f = FI[cual], y = c => 142 - 1.24 * c; ilustra(capa, `calor-${cual}`, f.x, f.y, f.w);
    const sube = termometro(capa, 368, 142, 1.24, { cada: 50 }), lee = rotulo(capa, 382, 0, '', 'fg-t--acento', der), era = rotulo(capa, 382, r1(Math.min(y(f.t), y(FI.FRIO) - 21) + 7), `${f.t}°`, 'tz-t', der);
    linea(capa, 10, 176, 10, 206, 'fg-eje'); const b = recta(capa, 10, 180, 0, 22, 'ct-tramo'), k = FI.LARGO / FI.MAX, q = rotulo(capa, 0, 198, 'Q', cual === 'taza' ? 'fg-t--acento' : 'fg-t--sobre', der);
    return { pinta: ({ p }) => { const t = f.t + (FI.FRIO - f.t) * p; sube(t); escribe(lee, `${Math.round(t)}°`); pon(lee, { y: r1(y(t) + 7) }); ver(era, p > .3); const w = f.m * (f.t - t) * k; pon(b, { width: r2(w) }); ver(q, p > .12); pon(q, { x: cual === 'taza' ? 20 : r1(w - 12) }); } };
  },
  guion: { de: () => 0, pone: p => ({ p }), pasos: [[0, 0, 900], [1, 4200, 0]] }
};

/* ---------- Las tres maneras ---------- */
// La cuchara: una barra con una punta en el café. A cada altura, la temperatura de una barra que se calienta de un lado:
// erfc(s / 2√(αt)), con s de 0 en el café a 1 en la punta del mango.
const erfc = x => { const t = 1 / (1 + .3275911 * x); return ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); };
const CO = { X: 40, Y: 112, W: 172, LARGO: 196, GIRA: 13, HONDO: 90, N: 10, DURA: 9 };
const conduccion = {
  inicio: { t: 9 },
  caja: () => [0, 0, 290, 250],
  arma: capa => {
    const { X, Y, W, LARGO, GIRA, HONDO, N } = CO, T = ilustra(capa, 'calor-taza', X, Y, W), [xc, yc] = T.en(IL['calor-taza'].cafe), M = IL['calor-cuchara'], k = LARGO / M.de[1], cos = Math.cos(GIRA * Math.PI / 180), id = unico('ct-fuera'), cal = unico('ct-calienta'), gr = unico('ct-metal');
    // se ve lo que sale del café; lo de adentro, no
    const xe = xc - 8 + HONDO * Math.tan(GIRA * Math.PI / 180), corte = crea('clipPath', { id }, capa); recta(corte, 0, -10, 290, r1(yc) + 10); crea('ellipse', { cx: r1(xe), cy: r1(yc), rx: 7, ry: 1.8 }, corte);
    const fuera = crea('g', { 'clip-path': `url(#${id})` }, capa), g = crea('g', { transform: `translate(${r1(xc - 8)} ${r1(yc + HONDO)}) rotate(${GIRA})` }, fuera), x0 = -M.cuenco[0] * k; ilustra(g, 'calor-cuchara', x0, -LARGO, M.de[0] * k);
    // el calor entra por donde toca el café y sube: la temperatura de cada altura decide qué tanto se ve la cuchara caliente
    const y0 = -HONDO / cos, y1 = -LARGO, G = crea('linearGradient', { id: gr, gradientUnits: 'userSpaceOnUse', x1: 0, y1: r1(y0), x2: 0, y2: r1(y1) }, capa), P = Array.from({ length: N + 1 }, (_, i) => crea('stop', { offset: r2(i / N), 'stop-color': '#fff', 'stop-opacity': 0 }, G));
    const m = crea('mask', { id: cal, maskUnits: 'userSpaceOnUse', x: -60, y: -LARGO - 10, width: 120, height: LARGO + 20 }, capa); recta(m, -60, -LARGO - 10, 120, LARGO + 20, null, { fill: `url(#${gr})` }); ilustra(crea('g', { mask: `url(#${cal})` }, g), 'calor-cuchara-caliente', x0, -LARGO, M.de[0] * k);
    return { pinta: ({ t }) => P.forEach((s, i) => pon(s, { 'stop-opacity': r2(t <= 0 ? 0 : uno(erfc(i / N / (2 * Math.sqrt(.12 * t))))) })) };
  },
  guion: { de: () => 0, pone: t => ({ t: r2(t) }), lineal: true, pasos: [[0, 0, 600], [CO.DURA, 8400, 0]] }
};
// La olla: dos vueltas, una en cada mitad. Cada gota sigue su línea de corriente, sen(πx) · sen(πy) = c: sube por en medio, va
// a la orilla por arriba, baja junto a la pared y regresa por abajo. La que acaba de pasar sobre la flama va caliente.
const VU = { CAPAS: [[.18, 9], [.45, 8], [.75, 5]], T: 9 };
function vuelta(c, n = 240) {   // una línea de corriente en [0, 1]², con el tiempo que tarda en llegar a cada punto
  const P = [], a = Math.asin(c) / Math.PI; let q = [a + 1e-4, .5], t = 0; const h = .004;
  const v = ([x, y]) => [Math.sin(Math.PI * x) * Math.cos(Math.PI * y), -Math.cos(Math.PI * x) * Math.sin(Math.PI * y)];   // en x chica (en medio de la olla), sube
  for (let i = 0; i < 4000; i++) { P.push([q[0], q[1], t]); const k1 = v(q), k2 = v([q[0] + k1[0] * h / 2, q[1] + k1[1] * h / 2]); q = [q[0] + k2[0] * h, q[1] + k2[1] * h]; t += h; if (i > 20 && Math.abs(P[0][0] - q[0]) < .003 && Math.abs(P[0][1] - q[1]) < .003) break; }
  const T = t, R = []; for (let i = 0, j = 0; i < n; i++) { while (j < P.length - 1 && P[j][2] < T * i / n) j++; R.push(P[j]); } return { R, T };
}
const VUELTAS = VU.CAPAS.map(([c, n]) => ({ ...vuelta(c), n })), LENTA = VUELTAS[0].T;
const conveccion = {
  inicio: { t: 0 },
  caja: () => [0, 0, 290, 250],
  arma: capa => {
    const O = ilustra(capa, 'calor-olla', 10, 18, 270), [ax, ay, aw, ah] = IL['calor-olla'].agua, [x0, y0] = O.en([ax, ay]), w = aw * O.k / 2, h = ah * O.k, xm = x0 + w, G = [];
    for (const lado of [-1, 1]) VUELTAS.forEach((v, i) => { for (let j = 0; j < v.n; j++) G.push({ lado, v, f: (j + i * .37 + (lado > 0 ? .5 : 0)) / v.n, n: circulo(capa, 0, 0, 3.6, 'ct-gota') }); });
    return {
      pinta: ({ t }) => { for (const g of G) { const q = g.v.R[Math.floor(((g.f + t / VU.T * LENTA / g.v.T) % 1) * g.v.R.length)], y = 1 - q[1], calor = uno(q[0] < .5 ? 1.1 - y * .5 : 0.6 - y * .55 - (q[0] - .5) * .6); pon(g.n, { cx: r1(xm + g.lado * (4 + q[0] * (w - 9))), cy: r1(y0 + 5 + q[1] * (h - 10)), style: `fill:${tibia(calor)}` }); } },
      corre: (e, seg) => ({ t: (e.t + seg) % (VU.T * 40) })
    };
  }
};
const tibia = k => `color-mix(in srgb, var(--color-accent) ${Math.round(uno(k) * 100)}%, var(--ct-honda))`;
// La fogata: el calor sale en línea recta hacia todos lados, como la luz. Cada rayo es un tramo de onda que avanza y se
// apaga al alejarse.
const RA = { AN: [-172, -146, -118, -90, -62, -34, -8], R0: 62, R1: 132, LAM: 15, A: 3.6, V: 26 };
const radiacion = {
  inicio: { t: 0 },
  caja: () => [0, 0, 290, 250],
  arma: capa => {
    const O = ilustra(capa, 'calor-fogata', 86, 128, 118), fx = 145, fy = 128 + O.h * .5, { AN, R0, R1, LAM, A, V } = RA;
    const R = AN.map(a => traza(capa, '', 'ct-rayo', { transform: `translate(${r1(fx)} ${r1(fy)}) rotate(${a})` }));
    return {
      pinta: ({ t }) => { const P = []; for (let r = R0; r <= R1; r += 1.5) { const e = Math.min(1, (r - R0) / 10, (R1 - r) / 22); P.push([r, A * e * Math.sin(2 * Math.PI * (r - V * t) / LAM)]); } const d = camino(...P); R.forEach(n => pon(n, { d })); },
      corre: (e, seg) => ({ t: (e.t + seg) % (RA.LAM / RA.V * 60) })
    };
  }
};

/* ---------- La ley cero ----------
   El termómetro, B, sale del agua, pasa por encima del borde del vaso y baja al agujero del hierro: marca lo mismo en los dos.
   Luego el hierro se junta con el vaso y no pasa calor. */
const CE = { T: 30, MESA: 338, XA: 88, XC: 312, JUNTO: 196, SUBE: 112, U: 1.6 };
const cero = {
  inicio: { v: 1, j: 1 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { T, MESA, XA, XC, JUNTO, SUBE, U } = CE; linea(capa, 4, MESA, 396, MESA, 'fg-eje');
    const A = grupo(capa), C = grupo(capa), B = grupo(capa), vaso = grupo(capa), pie = (g, s) => { rotulo(g, 0, MESA + 36, s, 'ct-letra'); return rotulo(g, 0, MESA + 64, `${T} °C`, 'fg-t--acento'); };
    recta(A, -58, MESA - 96, 116, 94, 'ct-agua ct-agua--fresca'); ilustra(C, 'calor-cubo', -46.2, MESA - 92.2, 92.4); traza(C, `M-11 ${MESA - 92}V${MESA - 38}a11 11 0 0 0 22 0V${MESA - 92}Z`, 'ct-hoyo');
    recta(B, -8, -160, 16, 154, 'ct-tubo', { rx: 8 }); circulo(B, 0, -2, 9.5, 'ct-bulbo'); recta(B, -4, r1(-36 - U * T), 8, r1(36 + U * T), 'ct-columna'); let d = ''; for (let c = 0; c <= 60; c += 10) d += `M9 ${r1(-36 - c * U)}h${c % 20 ? 6 : 10}`; traza(B, d, 'ct-raya'); rotulo(B, 0, -172, 'B', 'ct-letra'); rotulo(B, 26, -140, `${T} °C`, 'fg-t--acento', der);
    const V = IL['calor-vaso'], kx = 116 / (V.paredes[1] - V.paredes[0]), ky = 130 / (V.fondo - V.orilla); ilustra(crea('g', { transform: 'scale(-1 1)' }, vaso), 'calor-vaso', -58 - V.paredes[0] * kx, MESA - 2 - V.fondo * ky, V.de[0] * kx, V.de[1] * ky); // el pico, a la izquierda
    const nA = pie(A, 'A'), nC = pie(C, 'C'), fin = rotulo(capa, JUNTO - 62, MESA - 156, 'no pasa calor', 'tz-t ct-lee');
    const donde = ({ v, j }) => { const xa = XA + (JUNTO - 59.4 - XA) * j, xc = XC + (JUNTO + 46 - XC) * j; return { xa, xc, x: xa + (xc - xa) * suave(uno((v - .22) / .56)), y: MESA - 40 - SUBE * suave(uno(v < .5 ? v / .34 : (1 - v) / .34)) }; };
    return {
      pinta: e => { const { xa, xc, x, y } = donde(e); for (const [g, q] of [[A, xa], [vaso, xa], [C, xc]]) pon(g, { transform: `translate(${r1(q)} 0)` }); pon(B, { transform: `translate(${r1(x)} ${r1(y)})` }); ver(nA, true); ver(nC, e.v > .97); ver(fin, e.j > .98); },
      asas: [
        { nombre: 'El termómetro', en: e => { const { x, y } = donde(e); return [x, y - 152]; }, r: 10, dicho: ({ v }) => v < .1 ? 'en A marca 30 grados' : v > .9 ? 'en C marca 30 grados' : 'de A a C', mueve: (e, x) => { const { xa, xc } = donde(e); return { v: imana(r2(uno((x - xa) / (xc - xa))), [0, 1], .1) }; }, pasa: (e, d) => ({ v: r2(uno(e.v + d * .1)) }) },
        { nombre: 'El hierro', en: e => [donde(e).xc + 32, MESA - 20], r: 9, zona: { x: -78, y: -72, width: 92, height: 92 }, dicho: ({ j }) => j > .98 ? 'junto al agua, no pasa calor' : 'lejos del agua', mueve: (e, x) => ({ j: imana(r2(uno((XC - (x - 32)) / (XC - JUNTO - 46))), [0, 1], .08) }), pasa: (e, d) => ({ j: r2(uno(e.j - d * .1)) }) }
      ]
    };
  },
  guion: { de: () => 0, pone: s => ({ v: r2(Math.min(s, 1)), j: r2(Math.max(0, s - 1)) }), pasos: [[0, 0, 1300], [1, 3400, 1200], [2, 2000, 0]] }
};

/* ---------- Se comprueba al cargar ---------- */
(() => {
  const falla = m => { throw new Error('piezas de calor: ' + m); };
  if (AR.H * (AR.TH - 30) !== 3850 || AR.A * (30 - AR.TA) !== 3850) falla('las dos áreas no miden 3,850 cal en 30 °C');
  for (let t = AR.TA; t <= AR.TH; t++) if (t !== 30 && Math.abs(AR.H * (AR.TH - t) - AR.A * (t - AR.TA)) < 1) falla('hay otro equilibrio');
  for (let a = 0; a < 50; a++) if (Math.abs(enF(a + 1) - enF(a) - 1.8) > 1e-9 || enK(a + 1) - enK(a) !== 1) falla('el cambio no es parejo');
  for (let x = 0; x <= 1; x += .05) { const t = mezclada(x); if (t < MZ.TF - 1e-9 || t > MZ.TC + 1e-9 || Math.abs(x * (MZ.TC - t) - (1 - x) * (t - MZ.TF)) > 1e-9) falla('la mezcla no cuadra'); }
})();

arranca({ cambio, areas, mezcla, taza, ficha, conduccion, conveccion, radiacion, cero });
