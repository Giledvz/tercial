/* piezas-ondas-sonido.js — lo que se mueve en «Ondas y sonido» (Física, semana 15), además de sus dos escenas. El motor es
   assets/js/piezas.js.

   Una sola idea manda: la forma avanza y cada punto se queda en su lugar. Es la misma cuerda y el mismo resorte de las
   escenas, vistos de cerca. Nada va a ojo:
     tipos     la cuerda vibra de lado y el resorte, a lo largo; la misma λ y el mismo T: cada compresión va abajo de una cresta;
     partes    una foto de la onda: la cresta se jala, hacia arriba cambia A y hacia un lado, λ;
     avanza    en un periodo T la cresta recorre exactamente una λ;
     bocinas   85 y 850 Hz en 12 m de aire a escala: 3 ondas contra 30, y llegan juntas (12/340 = 0.035 s);
     corcho    una ola en agua honda (Gerstner): cada gota da una vuelta de radio A e^(−kz) y vuelve a su lugar;
     amplitud  de la cresta al valle hay 2A;
     cualidad  seis sonidos que avanzan igual de rápido: cambia la altura, la λ o la forma. El violín suma sus armónicos, cada
               uno de 1/n; la flauta es casi un solo seno;
     eco       68 m de ida y 68 de vuelta, a escala: lo que vuelve sale de un punto a 68 m detrás de la pared;
     trueno    1,360 m a escala y en tiempo real: el frente avanza 340 m cada segundo.
   La bocina, el corcho, la flauta, el violín, quien grita, la barranca, la nube, el rayo y la casa son ilustraciones:
   ./img/ondas-*.webp. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, cota, flecha, grupo, linea, miles, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-objetos';

const TAU = 2 * Math.PI, der = { 'text-anchor': 'start' }, izq = { 'text-anchor': 'end' };
// Una cuerda de x0 a x1: a la altura A · sen(fase − 2π(x − x0)/λ) sobre y0.
const cuerda = (x0, x1, y0, A, lam, fase, paso = 3) => {
  const P = []; for (let x = x0; x < x1; x += paso) P.push([x, y0 - A * Math.sin(fase - TAU * (x - x0) / lam)]);
  P.push([x1, y0 - A * Math.sin(fase - TAU * (x1 - x0) / lam)]); return camino(...P);
};

/* ---------- Los dos tipos: de lado y a lo largo ---------- */
const TI = { T: 2.8, LAM: 160, A: 38, X0: 20, X1: 400, YC: 104, YR: 306, RY: 38, D: 12, AK: .55 };
TI.AL = TI.AK * TI.LAM / TAU; TI.XP = TI.X0 + 1.25 * TI.LAM; TI.IM = Math.round((TI.XP - TI.X0) / TI.D);
const tipos = {
  inicio: { t: TI.T * .5 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { T, LAM, A, X0, X1, YC, YR, RY, D, AL, XP, IM } = TI;
    rotulo(capa, 4, 34, 'transversal', 'tz-t', der); rotulo(capa, 4, 240, 'longitudinal', 'tz-t', der);
    // el vaivén del punto: de lado
    linea(capa, X0, YC, X1, YC, 'os-eje'); flecha(capa, 'tz-flecha tz-flecha--fina os-vaiven', 13)(XP, YC, XP, YC - A - 8); flecha(capa, 'tz-flecha tz-flecha--fina os-vaiven', 13)(XP, YC, XP, YC + A + 8);
    const c = traza(capa, '', 'os-cuerda'), mano = recta(capa, X0 - 12, 0, 12, 22, 'os-mano', { rx: 3 }), p = circulo(capa, XP, YC, 9, 'os-punto');
    // la espira marcada: a lo largo
    const um = X0 + IM * D, yv = YR + RY + 20;
    flecha(capa, 'tz-flecha tz-flecha--fina os-vaiven', 13)(um, yv, um + AL + 8, yv); flecha(capa, 'tz-flecha tz-flecha--fina os-vaiven', 13)(um, yv, um - AL - 8, yv);
    const disco = recta(capa, 0, YR - RY - 8, 8, 2 * RY + 16, 'os-mano', { rx: 2.5 }), E = [], n = Math.round((X1 - X0) / D);
    for (let i = 1; i <= n; i++) E.push(crea('ellipse', { cy: YR, rx: 3.2, ry: RY, class: 'os-espira' + (i === IM ? ' os-espira--marca' : '') }, capa));
    const q = circulo(capa, um, yv, 5, 'os-punto'), g = grupo(capa, 0, 0); rotulo(g, 262, 200, 'la onda avanza', 'tz-t', { 'text-anchor': 'end' }); flecha(g, 'tz-flecha tz-flecha--neutra tz-flecha--fina', 13)(276, 193, 344, 193);
    const s = (u, t) => -AL * Math.cos(TAU * (t / T - (u - X0) / LAM));   // un cuarto de vuelta atrás: la compresión cae bajo la cresta
    return {
      pinta: ({ t }) => {
        const f = TAU * t / T; pon(c, { d: cuerda(X0, X1, YC, A, LAM, f) }); pon(mano, { y: r2(YC - A * Math.sin(f) - 11) }); pon(p, { cy: r2(YC - A * Math.sin(f - TAU * (XP - X0) / LAM)) });
        pon(disco, { x: r2(X0 - 8 + s(X0, t)) }); E.forEach((e, i) => { const u = X0 + (i + 1) * D; pon(e, { cx: r2(u + s(u, t)) }); }); pon(q, { cx: r2(um + s(um, t)) });
      },
      corre: (e, seg) => ({ t: (e.t + seg) % T })
    };
  }
};

/* ---------- Las partes de una onda: una foto que se estira ---------- */
const PA = { X0: 14, Y0: 222, X1: 394 };
const partes = {
  inicio: { A: 92, lam: 190 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X0, Y0, X1 } = PA; linea(capa, X0, Y0, X1, Y0, 'os-eje');
    const c = traza(capa, '', 'os-cuerda'), l1 = traza(capa, '', 'os-llave'), lam = rotulo(capa, 0, 0, 'λ', 'fg-t--acento os-letra'), a = flecha(capa, 'tz-flecha tz-flecha--fina', 14), A = rotulo(capa, 0, 0, 'A', 'fg-t--acento os-letra', der);
    const cr = rotulo(capa, 0, 0, 'cresta', 'tz-t'), va = rotulo(capa, 0, 0, 'valle', 'tz-t'), no = rotulo(capa, 0, 0, 'nodo', 'tz-t', der), eq = rotulo(capa, X0 + 2, Y0 + 25, 'equilibrio', 'fg-t--num', der), pn = circulo(capa, 0, Y0, 6.5, 'os-nodo'); void eq;
    return {
      pinta: e => {
        const x1 = X0 + e.lam / 4, x2 = x1 + e.lam, y = Y0 - e.A, yl = y - 46;
        pon(c, { d: cuerda(X0, X1, Y0, -e.A, e.lam, 0) }); pon(l1, { d: `M${r1(x1)} ${r1(yl + 10)}V${r1(yl)}H${r1(x2)}V${r1(yl + 10)}` }); pon(lam, { x: r1((x1 + x2) / 2), y: r1(yl - 9) });
        a(x1, Y0, x1, y + 2); pon(A, { x: r1(x1 + 8), y: r1(Y0 - e.A * .22) }); pon(cr, { x: r1(x1), y: r1(y - 13) }); pon(va, { x: r1(X0 + e.lam * .75), y: r1(Y0 + e.A + 27) });
        pon(pn, { cx: r1(X0 + e.lam / 2) }); pon(no, { x: r1(X0 + e.lam / 2 + 14), y: Y0 - 12 });
      },
      asas: [{ nombre: 'La cresta', en: e => [X0 + 1.25 * e.lam, Y0 - e.A], dicho: e => `amplitud ${Math.round(e.A)}, longitud ${Math.round(e.lam)}`,
        mueve: (e, x, y) => ({ A: Math.round(clamp(Y0 - y, 56, 144)), lam: Math.round(clamp((x - X0) / 1.25, 176, 292)) }), pasa: (e, d, k) => k === 'ArrowUp' || k === 'ArrowDown' ? { A: clamp(e.A + d * 8, 56, 144) } : { lam: clamp(e.lam + d * 8, 176, 292) } }]
    };
  }
};

/* ---------- En cada periodo, una λ ---------- */
const AV = { tele: { W: 880, lam: 300, x: 76 }, lee: { W: 640, lam: 224, x: 56 }, cel: { W: 400, lam: 140, x: 36 } };
const vueltas = v => { const e = Math.floor(v + 1e-9), f = v - e, q = { 0: '', .25: '¼', .5: '½', .75: '¾' }[r2(f)]; return q == null ? num(v, 2) : e ? e + q : q || '0'; };
const veces = (v, s) => v === 1 ? s : `${vueltas(v)} ${s}`;
const avanza = {
  inicio: { t: 1 },
  caja: modo => [0, 0, AV[modo].W, modo === 'cel' ? 252 : 196],
  arma: (capa, e0, modo) => {
    const { W, lam, x } = AV[modo], cel = modo === 'cel', A = 46, Y = 72, YR = Y + 78, xf = cel ? W - 4 : W - 112, x0 = 6;
    linea(capa, x0, Y, xf, Y, 'os-eje'); traza(capa, cuerda(x0, xf, Y, A, lam, TAU * (.25 + (x - x0) / lam)), 'os-cuerda os-cuerda--antes');
    const c = traza(capa, '', 'os-cuerda'); linea(capa, x, Y - A, x, YR, 'os-guia'); const g = linea(capa, x, Y - A, x, YR, 'os-guia');
    // la regla, de λ en λ
    let d = `M${x} ${YR}H${r1(x + 2 * lam + 14)}`; for (let i = 0; i <= 8; i++) d += `M${r1(x + i * lam / 4)} ${YR}v${i % 4 ? 7 : 13}`; traza(capa, d, 'os-regla');
    ['0', 'λ', '2λ'].forEach((s, i) => rotulo(capa, x + i * lam, YR + 35, s, 'tz-t'));
    const rec = traza(capa, '', 'os-avance'); circulo(capa, x, Y - A, 6.5, 'os-nodo');
    // el reloj: una vuelta por periodo
    const cx = cel ? 42 : W - 52, cy = cel ? YR + 74 : Y - 8, R = cel ? 22 : 34, k = circulo(capa, cx, cy, R, 'os-reloj'); void k; for (let i = 0; i < 4; i++) linea(capa, cx + (R - 6) * Math.sin(i * TAU / 4), cy - (R - 6) * Math.cos(i * TAU / 4), cx + R * Math.sin(i * TAU / 4), cy - R * Math.cos(i * TAU / 4), 'os-regla');
    const arco = traza(capa, '', 'os-reloj__va'), ag = linea(capa, cx, cy, cx, cy - R + 8, 'os-reloj__aguja'), tt = rotulo(capa, cel ? cx + 36 : cx, cel ? cy + 7 : cy + R + 28, '', 'fg-t--acento', cel ? der : {});
    return {
      pinta: ({ t }) => {
        const xc = x + t * lam, f = (t % 1 || (t ? 1 : 0)) * TAU; pon(c, { d: cuerda(x0, xf, Y, A, lam, TAU * (.25 + (x - x0) / lam + t)) }); pon(g, { x1: r1(xc), x2: r1(xc) }); pon(rec, { d: t ? `M${x} ${YR}H${r1(xc)}` : null });
        pon(ag, { x2: r1(cx + (R - 8) * Math.sin(f)), y2: r1(cy - (R - 8) * Math.cos(f)) }); pon(arco, { d: f > .02 ? f > TAU - .01 ? `M${cx} ${cy - R}a${R} ${R} 0 1 1 -.01 0Z` : `M${cx} ${cy}V${cy - R}A${R} ${R} 0 ${f > Math.PI ? 1 : 0} 1 ${r1(cx + R * Math.sin(f))} ${r1(cy - R * Math.cos(f))}Z` : null });
        escribe(tt, t ? `t = ${veces(r2(t), 'T')}` : 't = 0');
      },
      asas: [{ nombre: 'La cresta', en: ({ t }) => [x + t * lam, Y - A], dicho: ({ t }) => `en ${num(t, 2)} periodos avanza ${num(t, 2)} longitudes de onda`, mueve: (e, px) => ({ t: r2(imana(clamp((px - x) / lam, 0, 2), [0, .25, .5, .75, 1, 1.25, 1.5, 1.75, 2], .05)) }), pasa: (e, d) => ({ t: clamp(r2(e.t + d * .25), 0, 2) }) }]
    };
  },
  guion: { de: () => 0, pone: t => ({ t }), lineal: true, pasos: [[1, 3600, 1700], [2, 3600, 600]] }
};

/* ---------- Grave y agudo: salen juntas y llegan juntas ---------- */
const BO = { V: 340, D: 12, X0: 40, U: 29, A: 36, Y: [122, 304], F: [85, 850] };
BO.TF = BO.D / BO.V;
// La bocina: la boca del cono queda en x = 38, donde empieza el aire, y su eje, a la altura de la onda.
const bocina = (p, y) => crea('image', { href: './img/ondas-bocina.webp', x: 0, y: r1(y - 33.5), width: 38, height: 67 }, p);
const bocinas = {
  inicio: { t: BO.TF },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X0, U, A, Y, F, V, D, TF } = BO, xf = X0 + D * U; linea(capa, xf, 34, xf, 362, 'os-guia');
    const C = Y.map((y, i) => { linea(capa, X0, y, xf, y, 'os-eje'); bocina(capa, y); rotulo(capa, 4, y - A - (i ? 34 : 50), i ? 'agudo, 850 Hz' : 'grave, 85 Hz', 'tz-t', der); return traza(capa, '', 'os-cuerda os-cuerda--aire'); });
    const fr = traza(capa, '', 'os-frente'), fin = grupo(capa, 0, 0);
    // al llegar: la λ de cada una, de cresta a cresta (a 3 y 7 m; a 11.3 y 11.7 m), y cuántas caben
    const lam = cota(fin, { letra: 'fg-t--acento' }), x3 = X0 + 3 * U; lam(x3, Y[0] - A - 13, x3 + 4 * U, Y[0] - A - 13, 'λ = 4 m');
    rotulo(fin, xf - 9, Y[1] - A - 28, 'λ = 0.4 m', 'fg-t--acento', izq); const q = X0 + 11.5 * U; traza(fin, `M${r1(q - .2 * U)} ${Y[1] - A - 8}v-9h${r1(.4 * U)}v9`, 'os-llave');
    rotulo(capa, (X0 + xf) / 2, 401, '12 m', 'tz-t'); traza(capa, `M${X0} 368v12M${X0} 374H${xf}M${xf} 368v12`, 'tz-cota'); const tt = rotulo(capa, xf, 24, '', 'tz-t', izq);
    return {
      pinta: ({ t }) => {
        const x = Math.min(xf, X0 + V * t * U);
        C.forEach((c, i) => { const P = [], f = F[i], paso = i ? .6 : 3; for (let s = X0; s < x; s += paso) P.push([s, Y[i] - A * Math.sin(TAU * f * (t - (s - X0) / U / V))]); P.push([x, Y[i]]); pon(c, { d: P.length > 1 ? camino(...P) : null }); });
        pon(fr, { d: Y.map(y => `M${r1(x)} ${y - A - 12}V${y + A + 12}`).join('') }); ver(fin, t >= TF - 1e-9); escribe(tt, `t = ${t.toFixed(3)} s`);
      }
    };
  },
  guion: { de: () => 0, pone: t => ({ t }), lineal: true, pasos: [[BO.TF, 5200, 0]] }
};

/* ---------- El corcho: la ola pasa y él se queda ----------
   Agua honda: la gota que en reposo está en (a, −z) gira en un círculo de radio A e^(−kz); en la cresta va hacia adelante y en
   el valle, hacia atrás. La ola más empinada que no se rompe mide λ/7 de cresta a valle: aquí, λ/7.3. */
const CO = { tele: { W: 880, a: 440 }, lee: { W: 640, a: 320 }, cel: { W: 400, a: 200 } };
const OL = { LAM: 440, A: 30, T: 4, Y: 96, H: 300 }; OL.K = TAU / OL.LAM;
const gota = (a, z, t) => { const f = OL.K * a - TAU * t / OL.T, r = OL.A * Math.exp(-OL.K * z); return [a - r * Math.sin(f), OL.Y + z - r * Math.cos(f), f]; };
// La parte de una curva que queda de x = a a x = b, cortada justo en las orillas.
const entre = (P, a, b) => {
  const y = x => { const i = P.findIndex(p => p[0] >= x), p = P[i - 1], q = P[i]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); };
  return [[a, y(a)], ...P.filter(p => p[0] > a && p[0] < b), [b, y(b)]];
};
const corcho = {
  inicio: { t: OL.T * .12 },
  caja: modo => [0, 0, CO[modo].W, OL.H],
  arma: (capa, e0, modo) => {
    const { W, a } = CO[modo], agua = traza(capa, '', 'os-agua'), raya = traza(capa, '', 'os-agua__linea'); linea(capa, a, OL.Y, a, OL.H - 8, 'os-guia');
    const Z = [62, 122, 182], N = Z.map(z => { circulo(capa, a, OL.Y + z, r1(OL.A * Math.exp(-OL.K * z)), 'os-vuelta'); return circulo(capa, a, OL.Y + z, 6, 'os-gota'); });
    circulo(capa, a, OL.Y, OL.A, 'os-vuelta os-vuelta--corcho'); const cr = circulo(capa, 0, 0, 10, 'os-cresta'), k = crea('g', {}, capa); crea('image', { href: './img/ondas-corcho.webp', x: -20, y: -14.6, width: 40, height: 29.4 }, k);
    const av = grupo(capa, 0, 0), xa = W - 176; rotulo(av, xa + 88, 26, 'la ola avanza', 'tz-t', izq); flecha(av, 'tz-flecha tz-flecha--neutra tz-flecha--fina', 13)(xa + 100, 19, xa + 168, 19);
    return {
      pinta: ({ t }) => {
        const P = []; for (let s = -60; s <= W + 60; s += 6) { const q = gota(s, 0, t); P.push([q[0], q[1]]); }
        const d = camino(...entre(P, 0, W)); pon(raya, { d }); pon(agua, { d: `${d}V${OL.H}H0Z` });
        N.forEach((n, i) => { const q = gota(a, Z[i], t); pon(n, { cx: r2(q[0]), cy: r2(q[1]) }); });
        const q = gota(a, 0, t), g = Math.atan2(OL.A * OL.K * Math.sin(q[2]), 1 - OL.A * OL.K * Math.cos(q[2])); pon(k, { transform: `translate(${r2(q[0])} ${r2(q[1])}) rotate(${r2(g * 180 / Math.PI)})` });
        // el aro va con la cresta que está más cerca del centro: ella sí se va
        const v = OL.LAM / OL.T, x = ((v * t - a + OL.LAM / 2) % OL.LAM + OL.LAM) % OL.LAM - OL.LAM / 2 + a, o = clamp((OL.LAM / 2 - Math.abs(x - a)) / 40, 0, 1) * clamp((Math.abs(x - a) - 26) / 24, 0, 1);
        pon(cr, { cx: r1(x), cy: r1(OL.Y - OL.A), opacity: r2(o) });
      },
      corre: (e, seg) => ({ t: (e.t + seg) % OL.T })
    };
  }
};

/* ---------- La amplitud se mide desde el equilibrio ---------- */
const AM = { X0: 8, Y0: 206, U: 5, LAM: 188 };
const amplitud = {
  inicio: { A: 20 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X0, Y0, U, LAM } = AM, xf = X0 + 1.25 * LAM, x1 = X0 + LAM / 4, xv = X0 + .75 * LAM, XC = 274; linea(capa, X0, Y0, 392, Y0, 'os-eje');
    const nc = linea(capa, 0, 0, 0, 0, 'os-guia'), nv = linea(capa, 0, 0, 0, 0, 'os-guia'), c = traza(capa, '', 'os-cuerda'), g = cota(capa, { letra: 'tz-t' }), a = cota(capa, { letra: 'fg-t--acento' }); a.g.firstChild.classList.add('os-cota--acento'); rotulo(capa, 392, Y0 + 24, 'equilibrio', 'fg-t--num', izq);
    return {
      pinta: e => {
        const h = e.A * U; pon(c, { d: cuerda(X0, xf, Y0, -h, LAM, 0) }); pon(nc, { x1: x1, x2: XC + 26, y1: Y0 - h, y2: Y0 - h }); pon(nv, { x1: xv, x2: XC + 26, y1: Y0 + h, y2: Y0 + h });
        a(XC + 16, Y0, XC + 16, Y0 - h, `${e.A} cm`); g(XC - 14, Y0 - h, XC - 14, Y0 + h, ''); escribe(g.g.lastChild, `${2 * e.A} cm`); pon(g.g.lastChild, { x: XC, y: r1(Y0 + Math.max(h / 2 + 7, 44)), 'text-anchor': 'start' });
      },
      asas: [{ nombre: 'La cresta', en: e => [x1, Y0 - e.A * U], dicho: e => `amplitud ${e.A} centímetros; de la cresta al valle, ${2 * e.A}`, mueve: (e, x, y) => ({ A: Math.round(clamp((Y0 - y) / U, 5, 30)) }), pasa: (e, d) => ({ A: clamp(e.A + d, 5, 30) }) }]
    };
  },
  dice: e => ({ mal: `A = ${2 * e.A}&nbsp;cm`, bien: `A = ${e.A}&nbsp;cm`, hay: `De la cresta al valle hay ${2 * e.A}&nbsp;cm.` }),
  todos: () => [{ A: 20 }, { A: 30 }],
  guion: { de: () => 8, pone: A => ({ A: Math.round(A) }), pasos: [[28, 1900, 500], [20, 1100, 0]] }
};

/* ---------- Tres cualidades: qué cambia en la onda ---------- */
// Un tono con sus armónicos, llevado a la misma altura. El violín: 1/n en cada uno; la flauta, casi uno solo.
const tono = H => { let m = 0; const f = x => H.reduce((s, h, i) => s + h * Math.sin((i + 1) * x), 0); for (let i = 0; i < 720; i++) m = Math.max(m, Math.abs(f(i * TAU / 720))); return x => f(x) / m; };
const PURO = tono([1]), FLAUTA = tono([1, .16, .05]), VIOLIN = tono(Array.from({ length: 9 }, (_, i) => 1 / (i + 1)));
const QU = {
  intensidad: [{ s: 'fuerte', A: 36, lam: 92, f: PURO }, { s: 'débil', A: 11, lam: 92, f: PURO }],
  tono: [{ s: 'agudo', A: 26, lam: 34, f: PURO }, { s: 'grave', A: 26, lam: 136, f: PURO }],
  timbre: [{ s: 'flauta', A: 26, lam: 92, f: FLAUTA, img: ['ondas-flauta', 104, 14, 182] }, { s: 'violín', A: 26, lam: 92, f: VIOLIN, img: ['ondas-violin', 178, 108, 108] }],
  V: 46, Y: [74, 196], VUELTA: 3128   // 3,128 = 34 × 92 = 92 × 34 = 23 × 136
};
const cualidad = {
  inicio: { cual: 'intensidad', t: 0 },
  caja: () => [0, 0, 290, 250],
  arma: (capa, { cual }) => {
    const C = QU[cual].map((q, i) => {
      const y = QU.Y[i]; if (q.img) ilustra(capa, ...q.img); rotulo(capa, 4, y - 44, q.s, 'tz-t', der); linea(capa, 4, y, 286, y, 'os-eje'); return { q, y, n: traza(capa, '', 'os-cuerda os-cuerda--sonido') };
    });
    return {
      pinta: ({ t }) => { for (const { q, y, n } of C) { const P = []; for (let x = 4; x <= 286; x += 1.5) P.push([x, y - q.A * q.f(TAU * (x - QU.V * t) / q.lam)]); pon(n, { d: camino(...P) }); } },
      corre: (e, seg) => ({ t: (e.t + seg) % (QU.VUELTA / QU.V) })   // al volver a empezar, ninguna brinca
    };
  }
};

/* ---------- El eco: ida y vuelta ---------- */
const EC = { V: 340, D: 68, W: 400, T: .4 };
const eco = {
  inicio: { t: .4 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { V, D, W } = EC, G = IL['ondas-barranca'], B = ilustra(capa, 'ondas-barranca', 0, 26, W), [xe, yo] = B.en(G.orilla), [xp] = B.en([G.pared, 0]), xo = xe - 9, u = (xp - xo) / D, yb = yo - 1.5 * u, id = unico('os-hueco'), il = unico('os-lupa');
    // la onda no entra en la roca: se queda del lado del hueco
    const c = crea('clipPath', { id }, capa); crea('polygon', { points: [[0, -78], [G.pared, -78], [G.pared, 706], [G.fondo[0], 706], G.fondo, [0, G.fondo[1]]].map(p => B.en(p).map(r1).join()).join(' ') }, c); const aire = crea('g', { 'clip-path': `url(#${id})` }, capa), F = [0, 1, 2].map(() => traza(aire, '', 'os-frente'));
    recta(capa, r1(xo - .9), r1(yo - 1.65 * u), 1.8, r1(1.65 * u), 'os-persona');
    // quien grita, bajo una lupa
    const L = { x: 62, y: 66, r: 58 }, lupa = crea('clipPath', { id: il }, capa); circulo(lupa, L.x, L.y, L.r); linea(capa, r1(L.x + 26), r1(L.y + 52), r1(xo - 2), r1(yo - 1.9 * u), 'os-lupa__hilo'); circulo(capa, L.x, L.y, L.r, 'os-lupa');
    const dentro = crea('g', { 'clip-path': `url(#${il})` }, capa); ilustra(dentro, 'ondas-grita', L.x - 60, L.y - 49, 118); circulo(capa, L.x, L.y, L.r, 'os-lupa__aro');
    // el recorrido, estirado: 68 m de ida y 68 de vuelta, a la mitad de la escala de arriba o a la que quepa
    const y = 334, x0 = 10, k = (W - 20) / (2 * D); linea(capa, x0, y, x0 + 2 * D * k, y, 'os-tramo'); for (const m of [0, D, 2 * D]) linea(capa, x0 + m * k, y - 9, x0 + m * k, y + 9, 'os-regla'); rotulo(capa, x0 + D * k / 2, y + 34, 'ida, d = 68 m', 'tz-t'); rotulo(capa, x0 + 1.5 * D * k, y + 34, 'vuelta, d = 68 m', 'tz-t');
    const va = linea(capa, x0, y, x0, y, 'os-avance'), p = circulo(capa, x0, y, 8, 'os-punto'), lee = rotulo(capa, W - 10, 400, '', 'fg-t--acento', izq), tt = rotulo(capa, 10, 400, '', 'tz-t os-lee', der);
    return {
      pinta: ({ t }) => {
        F.forEach((n, i) => {
          const s = V * Math.max(0, t - i * .012), vuelve = s > D, cx = vuelve ? xp + D * u : xo, r = s * u, dir = vuelve ? 180 : 0, a = vuelve ? 11 : 24;
          if (s < 2 || s > 2 * D + .01) { pon(n, { d: null }); return; }
          const q = g => [cx + r * Math.cos((dir + g) * Math.PI / 180), yb + r * Math.sin((dir + g) * Math.PI / 180)], [x1, y1] = q(-a), [x2, y2] = q(a); pon(n, { d: `M${r1(x1)} ${r1(y1)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(x2)} ${r1(y2)}`, opacity: r2([1, .6, .3][i]) });
        });
        const m = V * t, q = Math.round(t * 100) / 100; pon(va, { x2: r1(x0 + m * k) }); pon(p, { cx: r1(x0 + m * k) }); escribe(lee, `recorre ${Math.round(V * q)} m`); escribe(tt, `t = ${q.toFixed(2)} s`);
      },
      asas: [{ nombre: 'El tiempo', en: ({ t }) => [x0 + V * t * k, y], r: 9, dicho: ({ t }) => `a los ${num(t, 2)} segundos lleva ${Math.round(V * t)} metros`, mueve: (e, x) => ({ t: r2(imana(clamp((x - x0) / k / V, 0, .4), [.2, .4], .012)) }), pasa: (e, d) => ({ t: r2(clamp(e.t + d * .02, 0, .4)) }) }]
    };
  },
  guion: { de: () => 0, pone: t => ({ t }), lineal: true, pasos: [[0, 0, 700], [.2, 3000, 350], [.4, 3000, 0]] }
};

/* ---------- El rayo y el trueno, en tiempo real ---------- */
const TR = { V: 340, D: 1360, tele: { W: 880, x0: 806, k: 700 / 1360, H: 262 }, lee: { W: 640, x0: 570, k: 480 / 1360, H: 262 }, cel: { W: 400, x0: 336, k: 266 / 1360, H: 262 } };
const trueno = {
  inicio: { t: 4 },
  caja: modo => [0, 0, TR[modo].W, TR[modo].H],
  arma: (capa, e0, modo) => {
    const { V, D } = TR, { W, x0, k, H } = TR[modo], S = 206, cel = modo === 'cel', xc = x0 - D * k, id = unico('os-cielo');
    const c = crea('clipPath', { id }, capa); recta(c, 0, 0, W, S); const cielo = crea('g', { 'clip-path': `url(#${id})` }, capa), F = [0, 1, 2].map(() => circulo(cielo, x0, S, 0, 'os-frente'));
    const wn = cel ? 124 : 144, hn = wn * IL['ondas-nube'].de[1] / IL['ondas-nube'].de[0], gl = unico('os-luz'), GL = crea('radialGradient', { id: gl }, capa), tele = modo === 'tele', luz = circulo(grupo(capa), x0, tele ? hn : (hn + S) / 2, tele ? wn * 1.05 : W - x0, 'os-resplandor', { fill: `url(#${gl})` }), rayo = grupo(capa), kr = (S - hn + 14) / IL['ondas-rayo'].cae[1]; ilustra(rayo, 'ondas-rayo', x0 - IL['ondas-rayo'].cae[0] * kr, S - IL['ondas-rayo'].cae[1] * kr, IL['ondas-rayo'].de[0] * kr); ilustra(capa, 'ondas-nube', x0 - wn / 2, 0, wn);
    for (const [o, q] of [[0, 1], [.45, .55], [1, 0]]) crea('stop', { offset: o, 'stop-opacity': q, 'stop-color': '#ffd75e' }, GL);
    const wc = cel ? 60 : 88, hc = wc * IL['ondas-casa'].suelo / IL['ondas-casa'].de[0]; ilustra(capa, 'ondas-casa', xc - wc * .7, S - hc, wc); linea(capa, 0, S, W, S, 'os-suelo');
    let d = ''; for (let i = 0; i <= 4; i++) { const x = r1(x0 - i * 340 * k); d += `M${x} ${S}v9`; if (!cel || i % 2 === 0) rotulo(capa, x, S + 30, i ? miles(i * 340) + (i === 4 ? ' m' : '') : '0', 'fg-t--num', i === 4 ? { 'text-anchor': 'middle' } : {}); } traza(capa, d, 'os-regla');
    const va = linea(capa, x0, S, x0, S, 'os-avance'), lee = rotulo(capa, 0, S + 54, '', 'fg-t--acento');
    return {
      pinta: ({ t }) => {
        const r = V * t * k; F.forEach((n, i) => { const q = r - i * 9; pon(n, { r: r1(Math.max(0, q)), opacity: q > 1 ? r2([1, .55, .25][i]) : 0 }); }); pon(va, { x2: r1(x0 - r) });
        const brillo = Math.max(0, 1 - t / .35) * (t < .12 ? 1 : .8); pon(luz, { opacity: r2(brillo) }); pon(rayo, { opacity: r2(.8 + .2 * Math.max(0, 1 - t / .5)) }); escribe(lee, `${num(t, 1)} s`); pon(lee, { x: r1(clamp(x0 - r, 26, W - 26)) });
      },
      asas: [{ nombre: 'El trueno', en: ({ t }) => [x0 - V * t * k, S], r: 10, dicho: ({ t }) => `a los ${num(t, 1)} segundos el trueno va a ${miles(V * Math.round(t * 10) / 10)} metros`, mueve: (e, x) => ({ t: r2(imana(Math.round(clamp((x0 - x) / k / V, 0, 4) * 10) / 10, [1, 2, 3, 4], .08)) }), pasa: (e, d) => ({ t: r2(clamp(e.t - d * .1, 0, 4)) }) }]
    };
  },
  dice: ({ t }) => { const q = Math.round(t * 10) / 10; return { t: `t = ${num(q, 1)}&nbsp;s`, d: `d = 340 × ${num(q, 1)} = ${miles(340 * q)}&nbsp;m` }; },   // la cuenta sale del tiempo que se lee
  todos: () => [{ t: 4 }, { t: 3.9 }],
  guion: { de: () => 0, pone: t => ({ t: Math.round(t * 50) / 50 }), lineal: true, pasos: [[0, 0, 900], [4, 4000, 0]] }
};

/* ---------- Se comprueba al cargar ---------- */
(() => {
  const falla = m => { throw new Error('piezas de ondas: ' + m); };
  const lamDe = f => BO.V / f; if (Math.abs(lamDe(85) - 4) > 1e-9 || Math.abs(lamDe(850) - .4) > 1e-9) falla('λ de las bocinas');
  if (Math.abs(BO.TF * 85 - 3) > 1e-9 || Math.abs(BO.TF * 850 - 30) > 1e-9) falla('no caben 3 y 30 ondas en 12 m');
  if (2 * OL.A / OL.LAM > 1 / 7) falla('la ola se rompería');
  for (const c of ['intensidad', 'tono', 'timbre']) for (const { lam, A, f } of QU[c]) { if (QU.VUELTA % lam) falla(`la onda de ${lam} brinca`); let m = 0; for (let x = 0; x < TAU; x += .01) m = Math.max(m, Math.abs(f(x))); if (Math.abs(m - 1) > .01 || A > 40) falla('una cualidad no mide lo que dice'); }
  if (EC.V * EC.T !== 2 * EC.D || TR.V * 4 !== TR.D) falla('el eco o el trueno no llegan a tiempo');
  const a = gota(100, 50, 0), b = gota(100, 50, OL.T); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9) falla('la gota no regresa a su lugar');
  const u = i => TI.X0 + i * TI.D, x = (i, t) => u(i) - TI.AL * Math.cos(TAU * (t / TI.T - (u(i) - TI.X0) / TI.LAM)); let m = 99; for (let t = 0; t < TI.T; t += .02) for (let i = 1; i < 32; i++) m = Math.min(m, x(i, t) - x(i - 1, t)); if (m < 5) falla('dos espiras se juntan');
})();

arranca({ tipos, partes, avanza, bocinas, corcho, amplitud, cualidad, eco, trueno });
