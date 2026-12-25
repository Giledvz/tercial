/* piezas-calor-temperatura.js — lo que se mueve en «Calor y temperatura» (Física, semana 14), además de sus dos escenas. El
   motor es assets/js/piezas.js.

   Una sola idea manda: el calor es un área, cuántas calorías por grado (el ancho) por cuántos grados (el alto). La
   temperatura siempre se lee de pie, en un termómetro o en su eje. Nada va a ojo:
     cambio    el mismo tramo en tres termómetros: ΔK = Δ°C y Δ°F = 1.8 Δ°C, esté donde esté;
     areas     el hierro de la escena (55 cal por °C, desde 100 °C) y su agua (550 cal por °C, desde 23 °C): con T_e = 30 °C
               los dos rectángulos miden 3,850 cal;
     mezcla    x litros a 80 °C y 1 − x a 10 °C quedan a 10 + 70x: nunca fuera de las dos. */
import { arranca, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, linea, miles, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';

const der = { 'text-anchor': 'start' }, izq = { 'text-anchor': 'end' };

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

/* ---------- Se comprueba al cargar ---------- */
(() => {
  const falla = m => { throw new Error('piezas de calor: ' + m); };
  if (AR.H * (AR.TH - 30) !== 3850 || AR.A * (30 - AR.TA) !== 3850) falla('las dos áreas no miden 3,850 cal en 30 °C');
  for (let t = AR.TA; t <= AR.TH; t++) if (t !== 30 && Math.abs(AR.H * (AR.TH - t) - AR.A * (t - AR.TA)) < 1) falla('hay otro equilibrio');
  for (let a = 0; a < 50; a++) if (Math.abs(enF(a + 1) - enF(a) - 1.8) > 1e-9 || enK(a + 1) - enK(a) !== 1) falla('el cambio no es parejo');
  for (let x = 0; x <= 1; x += .05) { const t = mezclada(x); if (t < MZ.TF - 1e-9 || t > MZ.TC + 1e-9 || Math.abs(x * (MZ.TC - t) - (1 - x) * (t - MZ.TF)) > 1e-9) falla('la mezcla no cuadra'); }
})();

arranca({ cambio, areas, mezcla });
