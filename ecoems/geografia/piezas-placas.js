/* piezas-placas.js — los dibujos de «Placas, volcanes, sismos y relieve» (Geografía). El motor es assets/js/piezas.js.

   Una sola idea manda: el suelo está partido y todo pasa en la orilla. Siempre es el mismo bloque de Tierra visto de lado, y
   lo único en terracota es el límite entre dos placas y lo que se rompe ahí.
     capas      la Tierra por dentro y las corrientes que mueven las placas;
     hunde      una placa oceánica se hunde bajo una continental: fosa, sismos, volcanes;
     choca      dos continentales se pliegan;
     separa     dos oceánicas se alejan y el magma hace suelo nuevo;
     desliza    dos se deslizan de lado, vistas desde arriba: se atoran, se doblan y brincan;
     cuatro     las cuatro orillas juntas.
   Nada va a ojo: la placa se dobla sin estirarse; al chocar, lo que se acorta de lado engorda hacia arriba y hacia abajo; la
   que se aleja engorda con la raíz de la distancia, como se enfría de verdad; el terreno atorado se dobla con la curva de una
   falla trabada (arco tangente) y al brincar queda recto. */
import { arranca, avisa, crea, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, blando, claro, con, entre, sinMovimiento, va } from '../quimica/utiles-piezas.js?v=20261229-disuelve';
import { cinta, conPasos, estrato, gotas, humo, img, letra, limite, linea2, recorte, rumbo, tela, temblores, texto } from './utiles-placas.js?v=20261230-placas';

const rango = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const manto = (p, x, y, w, h) => { const T = tela(p, 'manto', 980, 492, { x, y }); return recta(p, x, y, w, h, 'pl-tela', { style: T.url }); };
const guia = (p, x1, y1, x2, y2, c = 'pl-guia') => linea(p, x1, y1, x2, y2, c);

/* ---------- 4 · Chocan: una se hunde ---------- */
const HU = {
  tele: { caja: [0, 0, 960, 344], oce: [150, 256], con: [800, 200], fosa: [396, 112], sis: [372, 304], vol: [660, 104], va: 190 },
  cel: { caja: [246, 0, 560, 372], oce: [322, 264, 'oceánica'], con: [706, 206, 'continental'], fosa: [388, 112], sis: [372, 318], vol: [656, 104], va: 304 }
};
HU.lee = HU.tele;
function escenaHunde(p, o, l) {
  const Y0 = 148, MAR = 156, HO = 44, HC = 84, BASE = Y0 + HC, xF = 396, xV = 556;
  const O = tela(p, 'oceanica', 264, HO), C = tela(p, 'continental', 300, HC + 1.5, { y: Y0 - 1.5 }), MG = tela(p, 'magma', 70, 70), fondo = o ? o.caja[3] : 372;
  manto(p, -10, 172, 980, fondo - 172); recta(p, -10, MAR, 470, 36, 'pl-mar');
  const S = cinta(p, O, HO, [-30, 178], [[380], [200 * 30 / GR, 30], [330]]), yF = S.baja(xF), xB = xF + 101.1, toca = S.eje.filter(q => q[0] > xF && q[0] < xB).map(q => [q[0], q[1]]);
  const costa = [[xF, yF], [405, 175], [416, 166.5], [428, 160], [440, 154], [452, Y0]], K = recorte(p, `${linea2([...costa.slice().reverse(), ...toca, [xB, BASE], [980, BASE], [980, Y0 - 3], [456, Y0 - 3]])}Z`);
  recta(crea('g', K.a, p), xF - 4, Y0 - 3, 990 - xF, HC + 3, 'pl-tela', { style: C.url }); traza(p, linea2([...costa.slice().reverse(), ...toca, [xB, BASE], [980, BASE]]), 'pl-tinta'); traza(p, `M-10 ${MAR}H437`, 'pl-orilla');
  // El magma: sale de la placa que se hunde, a unos cien kilómetros, y sube a la cámara y al cráter
  const sube = gotas(p, [[xV - 22, S.baja(xV - 22) + 2], [xV - 12, 240], [xV - 3, 226], [xV, 212]], { n: 7, r: 5.4, dura: 3 }), camara = crea('ellipse', { cx: xV, cy: 200, rx: 27, ry: 13, class: 'pl-tela pl-camara', style: MG.url }, p), tubo = recta(p, xV - 2.6, Y0, 5.2, 50, 'pl-tela pl-camara', { style: MG.url });
  const V = crea('g', {}, p); recta(V, -3, -81.7, 6, 81.7, 'pl-tela', { style: MG.url }); img(V, 'volcan', -93.0, -83.2, 186.0, 83.7); const echa = humo(p, xV, Y0 - 80.7, 68);
  const L = limite(p, linea2([[xF, yF], ...toca, [xB, BASE]])); rumbo(p, o ? o.va : 330, 200, o && o.va > 200 ? 84 : 104);
  const z = azar(11), Q = rango(15, i => { const hondo = i % 5 === 4, x = hondo ? 520 + 80 * z() : xF + 6 + 96 * z(), s = .5 + .8 * z() * z(); return [.35 + .62 * i, x, S.baja(x) + (hondo ? 9 + 10 * z() : 1), s]; }), tiembla = temblores(p, Q);
  const N = o && { oce: letra(l, ...o.oce.slice(0, 2), o.oce[2] || 'Placa oceánica', 'pl-placa pl-roca'), con: letra(l, ...o.con.slice(0, 2), o.con[2] || 'Placa continental', 'pl-placa pl-roca'), fosa: crea('g', {}, l), sis: crea('g', {}, l), vol: letra(l, ...o.vol, 'volcanes', '', 'start') };
  if (o) { guia(N.fosa, xF, o.fosa[1] + 9, xF, yF - 5); letra(N.fosa, ...o.fosa, 'fosa'); guia(N.sis, o.sis[0] + 34, o.sis[1] - 28, 428, 248, 'pl-guia pl-guia--roca'); letra(N.sis, ...o.sis, 'sismos', 'pl-roca'); }
  return (t, h) => {
    const [a, b, c] = h.map(q => q === null ? -1 : t - q); O.mueve(15 * t); MG.mueve(0, -14 * t);
    claro(L.g, va(a, 0, .5)); tiembla(b); sube(c); const q = va(c, 1.2, 3); claro(camara, q); pon(camara, { transform: `translate(${xV} 200) scale(${r2(.2 + .8 * q)}) translate(${-xV} -200)` });
    const u = entre(c, 2.4, 3.2); ver(tubo, u > 0); pon(tubo, { y: r1(mezcla(192, Y0, u)), height: r1(Math.max(.1, 50 * u - 6)) }); const s = va(c, 3.1, 6.2); ver(V, s > .02); pon(V, { transform: `translate(${xV} ${Y0 + 1}) scale(${r2(Math.max(.02, s))})` }); echa(va(c, 6, 9), t);
    if (N) { claro(N.fosa, va(a, .1, .6)); claro(N.sis, va(b, .5, 1)); claro(N.vol, va(c, 5, 5.6)); }
  };
}

/* ---------- 5 · Chocan: ninguna se hunde ---------- */
const erf = x => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + .3275911 * a); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-a * a)); };
const pico = u => Math.asin(.95 * Math.sin(u)) / Math.asin(.95);   // un pliegue de cresta angosta
const CH = {
  tele: { caja: [0, 0, 960, 344], izq: [120, 330], der: [842, 330], alto: [480, 70], va: [150, 810] },
  cel: { caja: [200, 0, 560, 344], izq: [272, 332], der: [692, 332], alto: [480, 70], va: [262, 698] }
};
CH.lee = CH.tele;
const ROCAS = [[31, 76], [82, 125], [131, 179], [185, 231], [237, 282], [288, 338]];   // los renglones de cada roca, sin su raya
function escenaChoca(p, o, l) {
  const XC = 480, Y0 = 178, H = 84, S = 215, DM = 214, FIN = 372, NS = 96, X = rango(NS + 1, i => -640 + 1280 * i / NS), m = NS / 2, NIV = [0, .08, ...ROCAS.slice(1).map(q => (q[0] - 3) / 342), 1];
  // Cada placa son seis rocas, de arriba hacia abajo; las de un lado no son las del otro
  const lados = ['continental', 'continental-b'].map(n => { const g = crea('g', {}, p), R = ROCAS.map(([a, b]) => { const T = estrato(p, n, a, b); return { T, n: traza(g, 'M0 0', 'pl-tela pl-tinta', { style: T.url }) }; }); return { R, tierra: traza(g, 'M0 0', 'pl-suelo'), pasto: traza(g, 'M0 0', 'pl-pasto') }; });
  const T = tela(p, 'manto', 980, 492, { x: -10, y: 172 }), base = traza(p, 'M0 0', 'pl-tela', { style: T.url }), orilla = traza(p, 'M0 0', 'pl-tinta'), nieve = traza(p, 'M0 0', 'pl-nieve'), L = limite(p, 'M0 0');
  const F = [0, 1].map(i => rumbo(p, 0, 0, 104)), tiembla = temblores(p, [[1.6, 476, 224, .8], [3.1, 491, 252, .6], [4.7, 470, 206, .9], [6.2, 486, 270, .6], [7.9, 478, 236, 1]], 40);
  const N = o && [letra(l, ...o.izq, 'India', 'pl-placa pl-roca'), letra(l, ...o.der, 'Asia', 'pl-placa pl-roca'), letra(l, ...o.alto, 'Himalaya')];
  return (t, h) => {
    const q = h[0] === null ? -1 : t - h[0], llega = 26 * (1 - blando(entre(t, 0, 2.2))), D = DM * blando(entre(q, 0, 9)), k = D / (S * Math.sqrt(Math.PI)), f = blando(entre(D / DM, .12, 1));
    // De lado se acorta alrededor del límite; lo que se acorta, engorda hacia arriba y hacia abajo
    const P = X.map(x => { const la = 1 - k * Math.exp(-((x / S) ** 2)), th = H / la, pl = 19 * f * Math.exp(-((x / 205) ** 2)) * pico(TAU * x / 122 + 1.35); return [XC + x - D / 2 * erf(x / S), Y0 - .56 * (th - H) - pl, Y0 + H + .44 * (th - H)]; });
    lados.forEach(({ R, tierra, pasto }, s) => {
      const Q = (s ? P.slice(m) : P.slice(0, m + 1)).map(v => [v[0] + (s ? llega : -llega), v[1], v[2]]), en = c => Q.map(v => [v[0], mezcla(v[1], v[2], NIV[c])]); R.forEach((r, j) => { pon(r.n, { d: `${linea2([...en(j ? j + 1 : 0), ...en(j + 2 > 7 ? 7 : j + 2).reverse()])}Z` }); r.T.mueve((s ? -1 : 1) * (D / 2 - llega)); });
      const d = linea2(Q.map(v => [v[0], v[1] + 3])); pon(tierra, { d }); pon(pasto, { d: linea2(Q.map(v => [v[0], v[1]])) });
    });
    pon(base, { d: `M-20 ${FIN}V${Y0 + H}${P.map((v, i) => `L${r1(v[0] + (i <= m ? -llega : llega))} ${r1(v[2])}`).join('')}L980 ${Y0 + H}V${FIN}Z` }); pon(orilla, { d: linea2(P.map((v, i) => [v[0] + (i <= m ? -llega : llega), v[2]])) });
    const frio = Y0 - 50, d = []; let s = []; const cierra = () => { if (s.length > 1) d.push(linea2(s.map(v => [v[0], v[1] - 1.6])) + s.slice().reverse().map((v, i) => `L${r1(v[0])} ${r1(Math.min(frio + 2.4 * Math.sin(v[0] * .5), v[1] + 10 + 3 * Math.sin(v[0] * .9 + i)))}`).join('') + 'Z'); s = []; };
    for (let i = 0; i < NS; i++) for (let j = 0; j < 4; j++) { const u = j / 4, y = mezcla(P[i][1], P[i + 1][1], u); if (y < frio) s.push([mezcla(P[i][0], P[i + 1][0], u), y]); else cierra(); } cierra(); pon(nieve, { d: d.join('') || 'M0 0' });
    const c = P[m]; L.pon(`M${XC} ${r1(c[1] + 1 + .46 * Math.max(0, Y0 - c[1]))}V${r1(c[2])}`); claro(L.g, va(t, 2, 2.6)); F.forEach((n, i) => pon(n, { transform: `translate(${r1((o ? o.va : [330, 630])[i] + (i ? 1 : -1) * llega + (i ? -1 : 1) * D * .32)} ${Y0 + 44})${i ? ' rotate(180)' : ''}` })); tiembla(q);
    if (N) { claro(N[0], va(q, 0, .6)); claro(N[1], va(q, 0, .6)); claro(N[2], va(q, 7.4, 8.2)); }
  };
}

/* ---------- 6 · Se separan ---------- */
const SE = {
  tele: { caja: [0, 0, 960, 344], izq: [104, 318], der: [838, 318], dorsal: [480, 66], va: [200, 760] },
  cel: { caja: [200, 0, 560, 344], izq: [274, 318], der: [672, 318, 'África'], dorsal: [480, 66], va: [268, 692] }
};
SE.lee = SE.tele;
function escenaSepara(p, o, l) {
  const XC = 480, MAR = 40, V = 13, raizDe = x => Math.sqrt(Math.abs(x - XC)), piso = x => 98 + 2.7 * raizDe(x), corteza = x => piso(x) + 15 * Math.min(1, .35 + Math.abs(x - XC) / 26), fondo = x => corteza(x) + 4.1 * raizDe(x), XS = [...rango(25, i => XC - 490 * (1 - i / 24) ** 2), ...rango(24, i => XC + 490 * ((i + 1) / 24) ** 2)];
  manto(p, -10, 100, 980, 272); traza(p, `M-10 ${MAR}H970${linea2(XS.map(x => [x, piso(x) + 1]).reverse()).replace('M', 'L')}Z`, 'pl-mar');
  const MG = tela(p, 'magma', 70, 70), id = `pl-flama-${Math.round(1e6 * Math.random())}`, gr = crea('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, p); [[0, 1], [.35, .95], [1, 0]].forEach(([k, a]) => crea('stop', { offset: k, 'stop-color': '#fff', 'stop-opacity': a }, gr));
  const mk = crea('mask', { id: `${id}-m`, maskUnits: 'userSpaceOnUse', x: 300, y: 90, width: 360, height: 282 }, p); recta(mk, 300, 90, 360, 262, 'pl-tela', { style: `fill:url(#${id})` });
  traza(crea('g', { mask: `url(#${id}-m)` }, p), `M${XC} 98C${XC + 7} 124 ${XC + 26} 156 ${XC + 50} 196C${XC + 76} 240 ${XC + 96} 288 ${XC + 104} 352H${XC - 104}C${XC - 96} 288 ${XC - 76} 240 ${XC - 50} 196C${XC - 26} 156 ${XC - 7} 124 ${XC} 98Z`, 'pl-tela', { style: MG.url });
  const lados = [-1, 1].map(s => {
    const xs = XS.filter(x => s * (x - XC) > 1).sort((a, b) => s * (a - b)), B = tela(p, 'basalto', 400, 25), R = tela(p, 'peridotita', 420, 25), poli = (f, g2) => `${linea2([[XC + s * .6, f(XC + s * .6)], ...xs.map(x => [x, f(x)]), ...xs.slice().reverse().map(x => [x, g2(x)]), [XC + s * .6, g2(XC + s * .6)]])}Z`;
    traza(p, poli(corteza, fondo), 'pl-tela pl-tinta', { style: R.url }); traza(p, poli(piso, corteza), 'pl-tela pl-tinta', { style: B.url }); traza(p, poli(x => piso(x) - .02 * Math.max(0, Math.abs(x - XC) - 70) - .6, piso), 'pl-sedimento'); return t => { B.mueve(s * V * t); R.mueve(s * V * t); };
  });
  // Lo recién hecho sigue caliente cerca del eje y se enfría al alejarse
  const g2 = crea('linearGradient', { id: `${id}-c`, gradientUnits: 'userSpaceOnUse', x1: XC - 110, y1: 0, x2: XC + 110, y2: 0 }, p); [[0, 0], [.3, .28], [.5, .9], [.7, .28], [1, 0]].forEach(([k, a]) => crea('stop', { offset: k, 'stop-color': '#ff7a1c', 'stop-opacity': a }, g2)); const xs = XS.filter(x => Math.abs(x - XC) < 112); traza(p, `${linea2([...xs.map(x => [x, piso(x)]), ...xs.slice().reverse().map(x => [x, fondo(x)])])}Z`, 'pl-tela', { style: `fill:url(#${id}-c)` });
  const juntas = traza(p, 'M0 0', 'pl-junta'); traza(p, `M-10 ${MAR}H970`, 'pl-orilla'); limite(p, `M${XC} ${r1(piso(XC) - 22)}V${r1(corteza(XC) + 4)}`); rumbo(p, (o ? o.va : [330, 630])[0], 192, 104, 180); rumbo(p, (o ? o.va : [330, 630])[1], 192, 104);
  const N = o && { izq: letra(l, ...o.izq, 'América', 'pl-placa pl-roca'), der: letra(l, ...o.der.slice(0, 2), o.der[2] || 'Europa y África', 'pl-placa pl-roca'), dorsal: letra(l, ...o.dorsal, 'dorsal', 'pl-roca') };
  return (t, h) => {
    lados.forEach(f => f(t)); MG.mueve(0, -20 * t); const d = [], GAP = 52; for (let k = 0; k < 10; k++) { const s = (V * t) % GAP + k * GAP; if (s > 4 && s < 488) for (const l of [-1, 1]) { const x = XC + l * s; d.push(`M${r1(x)} ${r1(piso(x))}V${r1(fondo(x))}`); } } pon(juntas, { d: d.join('') || 'M0 0' });
    if (N) { claro(N.dorsal, h[0] === null ? 0 : va(t, h[0], h[0] + .6)); for (const n of [N.izq, N.der]) claro(n, h[0] === null ? 0 : va(t, h[0] + .7, h[0] + 1.3)); }
  };
}

/* ---------- 7 · Se deslizan de lado ---------- */
// Visto desde arriba. Lejos de la falla las placas nunca paran; junto a ella están trabadas y el terreno se dobla. Al brincar, cada
// lado queda recto y a 2.6 m del otro (la cerca de 1906). La carretera mide 7 m de ancho: 1 m son 10.4 unidades.
const DE = {
  tele: { caja: [0, 0, 960, 344], izq: [190, 333], der: [772, 333], falla: [498, 138], mide: [454, 312] },
  cel: { caja: [200, 0, 560, 344], izq: [290, 333, 'Pacífico'], der: [636, 333, 'Norteamericana'], falla: [498, 138], mide: [454, 312] }
};
DE.lee = DE.tele;
const CARGA = 5.5, CERCA = 283.3;   // CERCA: la altura de la cerca en la escena; de ahí sale la medida
function escenaDesliza(p, o, l) {
  const XF = 480, S = 27, T = tela(p, 'falla', 980, 385.7, { x: -10, y: -21 }), z = 62, xs = [...new Set([-10, 60, 140, 220, 280, 320, 350, ...rango(33, i => 376 + 6.5 * i), 610, 640, 680, 740, 820, 900, 970])].sort((a, b) => a - b), W = [];
  for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; W.push([recta(p, r2(a - (a === XF ? 0 : .7)), -21, r2(b - a + (a === XF || b === XF ? .7 : 1.4)), 385, 'pl-tela', { style: T.url }), a, b]); }
  const L = limite(p, `M${XF} -4V348`), ondas = temblores(p, [[0, XF, 172, 2.6]], 150); rumbo(p, 92, 90, 84, -90); rumbo(p, 868, 90, 84, 90);
  const N = o && { izq: letra(l, ...o.izq.slice(0, 2), o.izq[2] || 'Placa del Pacífico', 'pl-placa pl-roca'), der: letra(l, ...o.der.slice(0, 2), o.der[2] || 'Placa Norteamericana', 'pl-placa pl-roca'), falla: letra(l, ...o.falla, 'falla', 'pl-roca', 'start'), mide: crea('g', {}, l) }; let cota = null;
  if (o) { cota = traza(N.mide, 'M0 0', 'pl-cota'); letra(N.mide, ...o.mide, '2.6 m', 'pl-acento pl-roca', 'end'); }
  return (t, h) => {
    const q = h[0] === null ? -1 : t - h[0], c = h[0] === null ? entre(t, .4, CARGA) : 1, brinca = q < 0 ? 0 : 1 - Math.exp(-7 * q) * Math.cos(26 * q);
    const u = x => { const l = x < XF ? -1 : 1, d = Math.abs(x - XF), lejos = 2 / Math.PI * Math.atan(d / z) * c, salto = (1 - 2 / Math.PI * Math.atan(d / z)) * brinca; return l * (S / 2) * (lejos + salto); };
    for (const [n, a, b] of W) { const l = a >= XF ? 1e-6 : 0, r = b <= XF ? -1e-6 : 0, y0 = u(a + l), y1 = u(b + r), m = (y1 - y0) / (b - a); pon(n, { transform: `matrix(1 ${m.toFixed(5)} 0 1 0 ${r2(y0 - m * a)})` }); }
    ondas(q); claro(L.g, h[0] === null ? .55 * va(t, 0, .6) : 1); const a = CERCA + u(XF - 1e-6), b = CERCA + u(XF + 1e-6);
    if (N) { claro(N.falla, va(q, 1.2, 1.8)); claro(N.mide, va(q, 1.8, 2.4)); pon(cota, { d: `M${XF - 5} ${r1(a)}h-14M${XF - 12} ${r1(a)}V${r1(b)}M${XF - 5} ${r1(b)}h-14` }); }
  };
}

/* ---------- Las cuatro, cada una en su pantalla ---------- */
const escena = (P, dibuja, pasos, horas, mas = {}) => con({ t: 0, h: Array(pasos).fill(null) }, { t: 60, h: Array(pasos).fill(0) }, {
  caja: modo => P[modo].caja,
  arma(capa, e0, modo, svg) { const [x, y, w, h] = P[modo].caja, pinta = dibuja(crea('g', recorte(capa, `M${x} ${y}h${w}v${h}h${-w}Z`).a, capa), P[modo], crea('g', {}, capa)), alPaso = conPasos(svg, mas.salta), hs = modo === 'tele' ? e => e.h : () => horas; return { empieza: alPaso, pinta(e) { pinta(e.t, hs(e)); }, corre: (e, seg) => ({ t: e.t + seg }) }; },
  ...(mas.dice ? { dice: mas.dice, todos: () => [{ t: 0, h: Array(pasos).fill(null) }, { t: 60, h: Array(pasos).fill(0) }] } : {})
});
const hunde = escena(HU, escenaHunde, 3, [1.2, 3.2, 11]);
const choca = escena(CH, escenaChoca, 1, [2.6], { salta: e => ({ t: Math.max(e.t, 2.6) }), dice: ({ h }) => ({ pliega: h[0] === null ? 'Las dos son continentales: poco densas para hundirse.' : 'La roca se pliega y sube. Así se formó el Himalaya.' }) });
const separa = escena(SE, escenaSepara, 1, [1.4]);
const desliza = escena(DE, escenaDesliza, 1, [CARGA + .4], { salta: e => ({ t: Math.max(e.t, CARGA) }), dice: ({ h }) => ({ brinca: h[0] === null ? 'Las orillas se atoran y la roca se dobla.' : 'De golpe brinca: es un sismo. La rotura es una falla.' }) });

/* ---------- 8 · Las cuatro orillas ---------- */
const CU = {
  tele: { caja: [0, 0, 988, 412], W: 262, en: i => [(i % 2) * 504, Math.floor(i / 2) * 212], x: 280 },
  cel: { caja: [0, 0, 560, 858], W: 262, en: i => [0, i * 217], x: 280 }
};
CU.lee = CU.tele;
const ORILLAS = [['Convergente', 'subducción', [306, 2, 420, 312]], ['Convergente', 'plegamiento', [270, 62, 420, 312]], ['Divergente', 'dorsal', [270, 34, 420, 312]], ['Transformante', 'falla', [270, 16, 420, 312]]];
const cuatro = con({ t: 0, h: Array(4).fill(null) }, { t: 60, h: Array(4).fill(0) }, {
  caja: modo => CU[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = CU[modo], k = o.W / 420, H = 194, C = ORILLAS.map(([lim, nombre, [x, y, w, h]], i) => {
      const [a, b] = o.en(i), g = crea('g', { transform: `translate(${a} ${b})` }, capa), v = crea('g', { ...recorte(g, `M0 0h${o.W}v${H}h${-o.W}Z`).a }, g), pinta = [escenaHunde, escenaChoca, escenaSepara, escenaDesliza][i](crea('g', { transform: `scale(${k.toFixed(4)}) translate(${-x} ${-y})` }, v), null, null); void w; void h;
      const n = crea('g', {}, g); letra(n, o.x, 92, lim, 'pl-placa pl-grande', 'start'); letra(n, o.x, 130, nombre, 'pl-grande pl-acento', 'start'); return { pinta, n };
    }), alPaso = conPasos(svg), hs = [t => [t, [-9, -9, -20]], t => [60, [0]].map((v, i) => i ? v : 60 + 0 * t), t => [t, [null]], t => { const u = t % 9; return [u, [u > CARGA ? CARGA : null]]; }];
    return { empieza: alPaso, pinta(e) { C.forEach((c, i) => { c.pinta(...hs[i](e.t)); const h = modo === 'tele' ? e.h[i] : 0; claro(c.n, h === null ? 0 : va(e.t, h, h + .5)); }); }, corre: (e, seg) => ({ t: e.t + seg }) };
  }
});

/* ---------- 3 · La Tierra por dentro ---------- */
// Los radios, a escala: 1220, 3480 y 6371 km. La corteza, de 35 km en promedio, sería una raya de 1.3 unidades: se dibuja de 3.
const CA = {
  tele: { caja: [0, 0, 640, 510] }, lee: { caja: [0, 0, 640, 510] }, cel: { caja: [0, 0, 640, 510] }
};
const potencia = (v, p) => Math.sign(v) * Math.abs(v) ** p;
const capas = con({ t: 0, h: [null] }, { t: 60, h: [0] }, {
  caja: modo => CA[modo].caja,
  arma(capa, e0, modo, svg) {
    const CX = 244, CY = 258, R = 236, re = R * 3480 / 6371, ri = R * 1220 / 6371, k = R / 446; img(capa, 'tierra', CX - 450 * k, CY - 450 * k, 900 * k, 900 * k); circulo(capa, CX, CY, re, 'pl-ronda'); circulo(capa, CX, CY, ri, 'pl-ronda'); circulo(capa, CX, CY, R, 'pl-corteza');
    const en = (r, a) => [CX + r * Math.cos(a / GR), CY - r * Math.sin(a / GR)];
    // Ocho corrientes: cada una sube junto a la vecina de un lado y baja junto a la del otro
    const M = crea('g', {}, capa), NC = 8, rm = (re + R) / 2, dr = (R - re) / 2 - 13, da = 16.5, gira = (c, u) => { const f = TAU * u * (c % 2 ? 1 : -1); return en(rm + dr * potencia(Math.sin(f), .55), 22.5 + 45 * c + da * potencia(Math.cos(f), .55)); };
    traza(M, rango(NC, c => `${linea2(rango(72, i => gira(c, i / 72)))}Z`).join(''), 'pl-corriente'); const puntas = traza(M, 'M0 0', 'pl-punta');
    const L = crea('g', {}, capa); rango(NC, c => { const a = en(R + 6, 45 * c), b = en(R - 9, 45 * c); limite(L, linea2([a, b])); });
    const T = [[[398, 40], 'corteza', null, [en(R, 53), [396, 44]]], [[474, 122], 'manto', null, [en(184, 31), [468, 124]]], [[446, 414], 'núcleo externo', 'hierro líquido', [en(96, -30), [440, 405]]], [[384, 474], 'núcleo interno', 'hierro sólido', [en(14, -50), [411, 451]]]].map(([[x, y], a, b, [p, q]]) => { const g = crea('g', {}, capa); guia(g, ...p, ...q); circulo(g, ...p, 3.4, 'pl-punto'); letra(g, x, y, a, 'pl-placa', 'start'); if (b) letra(g, x, y + 28, b, 'pl-chico', 'start'); return g; });
    const alPaso = conPasos(svg), hora = e => modo === 'tele' ? e.h[0] : 4;
    return {
      empieza: alPaso,
      pinta(e) {
        T.forEach((n, i) => claro(n, va(e.t, .4 + .75 * i, .9 + .75 * i))); const h = hora(e), a = h === null ? 0 : va(e.t, h, h + .7); claro(M, a); claro(L, h === null ? 0 : va(e.t, h + .9, h + 1.5)); if (a <= 0) return;
        pon(puntas, { d: rango(NC * 5, i => { const c = i % NC, u = (Math.floor(i / NC) / 5 + .055 * e.t) % 1, p = gira(c, u), q = gira(c, u + .008), f = Math.atan2(q[1] - p[1], q[0] - p[0]), v = (r, g) => `${r1(p[0] + r * Math.cos(f + g))} ${r1(p[1] + r * Math.sin(f + g))}`; return `M${v(10.5, 0)}L${v(8.4, 2.4)}L${v(8.4, -2.4)}Z`; }).join('') });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  },
  dice: ({ h }) => ({ capas: h[0] === null ? 'La capa de afuera es delgada y está partida en placas.' : 'La roca caliente sube y la que se enfría baja: eso mueve las placas.' }),
  todos: () => [{ h: [null] }, { h: [0] }]
});

/* ---------- 2 · El Paricutín, a escala ---------- */
// K son las unidades que mide un metro: la cámara se aleja mientras el cono crece. El cono es siempre el mismo: sus faldas suben 33°, como las de un cono de ceniza.
const PA = { tele: { caja: [0, 0, 960, 262], x: 480, piso: 250, alto: 184, torre: 800, cerca: 74 }, cel: { caja: [200, 0, 560, 262], x: 510, piso: 250, alto: 130, torre: 790, cerca: 62 } };
PA.lee = PA.tele;
const HITOS = [[0, 0], [2.6, 30], [4.6, 30], [8.6, 336], [11.4, 336], [13.4, 424]];
const altura = t => { let i = 1; while (i < HITOS.length - 1 && HITOS[i][0] < t) i++; const [a, x] = HITOS[i - 1], [b, y] = HITOS[i], u = blando(entre(t, a, b)); return x < 1 ? 30 * u ** 3 : x * (y / x) ** u; };
const paricutin = con({ t: 0, k: null, h: null }, {}, {
  caja: modo => PA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = PA[modo], [x0, , W] = o.caja, raiz = svg.closest('.pl-gancho'), botones = [...raiz.querySelectorAll('.pl-opcion')], nota = raiz.querySelector('.pl-gancho__respuesta'), g = crea('g', recorte(capa, `M${x0} 0h${W}v${o.caja[3]}h${-W}Z`).a, capa);
    const maiz = crea('g', {}, g), MT = tela(maiz, 'milpa', 5.55, 2.62, { x: 2.775, y: -2.52 }, .01); [[-208.1, 205.35], [2.77, 205.35]].forEach(([x, w]) => recta(maiz, x, -2.46, w, 2.5, 'pl-tela', { style: MT.url }));
    const echa = humo(g, 0, 0, 100), grieta = traza(g, 'M-1 .04L-.55 -.06L-.2 -.02L.1 -.09L.5 -.03L1 .04Z', 'pl-grieta'), cono = crea('g', {}, g); img(cono, 'cono', -175.2, -100, 350.1, 100); const lejos = crea('g', {}, g); img(lejos, 'torre', -18.8, -182, 37.5, 182);
    const senor = crea('g', {}, g); img(senor, 'campesino', -.33, -1.72, .66, 1.72); recta(g, x0, o.piso, W, 20, 'pl-suelo-vivo'); const ceniza = recta(g, x0, o.piso, W, 20, 'pl-suelo-gris');
    const raya = traza(capa, 'M0 0', 'pl-raya'), cuanto = letra(capa, x0 + W - 6, 0, '', 'pl-cifra', 'end'), cuando = letra(capa, x0 + 6, 30, '', 'pl-cuando', 'start'), dela = crea('g', {}, capa), corto = modo === 'cel';
    letra(dela, 0, corto ? -22 : 0, corto ? 'Torre Latino' : 'Torre Latino, 182 m', 'pl-chico', 'start'); if (corto) letra(dela, 0, 0, '182 m', 'pl-chico', 'start');
    let antes; const elige = i => { const P = svg.__pieza, e = P.estado(); if (e.k !== null) return; P.va({ k: i, h: e.t - (sinMovimiento.matches ? 99 : 0) }); avisa(svg); };
    if (!raiz.__lista) {
      raiz.__lista = true; botones.forEach((b, i) => b.addEventListener('click', () => elige(i)));
      raiz.__pasos = { siguiente() { if (svg.__pieza.estado().k !== null) return false; elige(-1); return true; }, anterior() { if (svg.__pieza.estado().k === null) return false; svg.__pieza.empieza(); avisa(svg); return true; } };
      raiz.addEventListener('tercial:diapositiva', ev => { if (ev.detail && ev.detail.direccion < 0) queueMicrotask(() => svg.__pieza.va({ k: -1, h: -99 })); });
    }
    return {
      pinta(e) {
        if (antes !== e.k) { antes = e.k; const si = e.k !== null, ok = botones.findIndex(b => b.hasAttribute('data-ok')); raiz.querySelector('.pl-opciones').toggleAttribute('data-respondida', si); botones.forEach((b, i) => { b.classList.toggle('es-ok', si && i === ok); b.classList.toggle('es-err', si && i === e.k && i !== ok); b.querySelector('.marca')?.remove(); if (si && (i === ok || i === e.k)) b.insertAdjacentHTML('beforeend', `<span class="marca">${i === ok ? '✓' : '✗'}</span>`); b.setAttribute('aria-disabled', String(si)); }); nota.hidden = !si; }
        const u = e.h === null ? -1 : e.t - e.h, H = altura(Math.max(0, u - .7)), K = Math.min(o.cerca, o.alto * (Math.max(H, .02) / 424) ** .25 / Math.max(H, .02)), y = o.piso - K * H, m = `translate(${o.x} ${o.piso}) scale(${K.toFixed(4)})`;
        pon(maiz, { transform: m }); pon(grieta, { transform: m }); claro(maiz, 1 - va(H, 60, 120)); pon(senor, { transform: `translate(${r1(o.x - 1.72 * K)} ${o.piso}) scale(${K.toFixed(4)})` }); claro(senor, 1 - va(u, .1, .9)); pon(cono, { transform: `translate(${o.x} ${o.piso + .5}) scale(${Math.max(.0001, K * H / 100).toFixed(4)})` }); ver(cono, H > .05);
        const T = H > 40 ? 1 : 0; ver(lejos, T); if (T) pon(lejos, { transform: `translate(${r1(o.x - o.torre * K)} ${o.piso}) scale(${K.toFixed(4)})` }); claro(ceniza, va(H, .5, 30)); const s = e.h === null ? .55 + .04 * Math.sin(1.7 * e.t) : mezcla(.55, clamp1((y - 8) / 104), va(u, .4, 2.4)); humoEn(echa, s, e.t, o.x, y + 2); if (u > 12) claro(echa.g, 1 - va(u, 12, 14));
        const v = va(u, 2.6, 3.2), si = v > 0; claro(raya, v); claro(cuanto, v); if (si) { pon(raya, { d: `M${r1(o.x + .13 * K * H * 1.8 + 4)} ${r1(y + 2)}H${x0 + W - 4}` }); pon(cuanto, { y: r1(y - 9 < 26 ? 26 : y - 9) }); texto(cuanto, `${Math.round(H)} m`); }
        texto(cuando, u < 0 ? '20 de febrero de 1943' : u < 5 ? 'Al otro día' : u < 11.9 ? 'Al año' : '1952: se apagó'); claro(cuando, u < 0 ? 1 : u < 2.6 ? 0 : u < 5.2 ? v : u < 8.9 ? 0 : 1); claro(dela, va(u, 8.6, 9.2)); // El letrero no toca la falda: a esa altura, el cono empieza en x - 1.75 KH + 1.53 h; el letrero mide 191 de ancho
        pon(dela, { transform: `translate(${r1(Math.max(x0 + 4, Math.min(o.x - o.torre * K - 22, corto ? 1e4 : o.x - 1.75 * K * H + 1.53 * (182 * K + 3) - 205)))} ${r1(o.piso - 182 * K - 9)})` });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});
const clamp1 = v => Math.max(.2, Math.min(1, v)), humoEn = (f, s, t, x, y) => { f(s, t); pon(f.g, { transform: `translate(${r1(x)} ${r1(y)}) scale(${r2(s * (1 + .02 * Math.sin(1.3 * t)))} ${r2(s * (1 + .03 * Math.sin(.9 * t + 1)))})` }); };

const PIEZAS = { paricutin, capas, hunde, choca, separa, desliza, cuatro };
arranca(PIEZAS);
alImprimir(PIEZAS);
