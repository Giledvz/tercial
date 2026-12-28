/* piezas-atomo-radiactividad.js — los dibujos de «El átomo y la radiactividad» (Física, semana 21). El motor es
   assets/js/piezas.js; los núcleos, nucleos.js.

   Una sola idea manda: lo que no se ve, se cuenta. El núcleo siempre es el mismo dibujo, con sus protones y sus neutrones, y
   lo que dice una ecuación se puede contar en él. Nada va a ojo:
     estadio      el átomo de oro mide 0.288 nm y su núcleo, 14 fm: 20,600 veces. Con un estadio de 178 m, 8.7 mm: una canica;
     emision      la alfa se lleva 4 de 226: el núcleo que queda retrocede 4/222 de lo que ella avanza;
     niveles      E = −13.6/n², a escala, y la onda de cada fotón, con su longitud a escala: λ = 1,240/E;
     vida         256 núcleos y la curva 80 (1/2)^(t/8): a los 8 días queda la mitad exacta; cuál se va es azar;
     lamina       la alfa que pasa derecho llega con 1.6 grados de dispersión; las demás, por todo el aro;
     hiperbola    la rama exacta: θ = 2 atan(d/2b), con el núcleo de oro (7 fm) y d (29.5 fm, con 7.7 MeV) a la misma escala;
     salta        las órbitas de Bohr a escala, 1, 4 y 9, y el electrón más lento en la de afuera, como 1/n³;
     espectros    cada línea en su longitud de onda medida y de su color;
     limite       el acercamiento crece como n²: siempre hay más niveles debajo del 0;
     radiaciones  4 mm de aluminio y 5 cm de plomo a la misma escala; cada gamma se absorbe a una profundidad al azar;
     mitades      los mismos 256 núcleos en 0, 1, 2 y 3 vidas medias;
     fision       n + U-235 → Ba-141 + Kr-92 + 3 n, con el volumen de cada núcleo a escala;
     protege      la dosis baja como 1/d². */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, electron, flecha, grupo, linea, lleva, mezcla, miles, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { azar, bolitas, junta, mueve, nucleo, pesado, reparte } from './nucleos.js?v=20261226-atomo';

// Las ilustraciones de esta lección: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'atomo-estadio': { de: [1100, 731], centro: [550.4, 366.1], verde: [200.1, 899.9] },
  'atomo-canica': { de: [360, 359] },
  'atomo-geiger': { de: [640, 540], cara: [201.3, 279.1], radio: 127.9, tubo: [593.3, 531.7] },
  'atomo-camara-niebla': { de: [820, 525], fondo: [[93.4, 320.7], [725.0, 320.7], [786.3, 443.0], [33.4, 443.0]] },
  'atomo-dosimetro': { de: [460, 454] },
  'atomo-placa-velada': { de: [440, 460] },
  'atomo-tiroides': { de: [520, 518], glandula: [259.5, 300.1] },
  'atomo-craneo-mamut': { de: [700, 399] },
  'atomo-detector-humo': { de: [440, 444] },
  'atomo-jeringa-empacada': { de: [700, 213] },
  'atomo-radiologa': { de: [200, 940] },
  'atomo-dalton': { de: [439, 613] },
  'atomo-thomson': { de: [438, 613] },
  'atomo-rutherford': { de: [437, 612] },
  'atomo-bohr': { de: [437, 619] },
  'atomo-becquerel': { de: [434, 605] },
  'atomo-marie-curie': { de: [436, 617] },
  'atomo-pierre-curie': { de: [439, 613] },
  'luz-sol': { de: [700, 689] },
  'luz-tierra': { de: [697, 700] },
  'luz-espectro-gamma': { de: [560, 518] }
});

// El guion de «radio‐226» es U+2010: escribe() cambia el del teclado por un signo de menos.
const TAU = 2 * Math.PI, der = { 'text-anchor': 'start' }, izq = { 'text-anchor': 'end' };
const entre = (t, a, b) => clamp((t - a) / (b - a), 0, 1), blando = u => u * u * (3 - 2 * u), va = (t, a, b) => blando(entre(t, a, b));
const claro = (n, o) => { ver(n, o > .004); pon(n, { opacity: o >= .996 ? null : r2(o) }); };
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
// Cada dibujo empieza desde el principio. Quieto (sin movimiento, impreso o en una copia fija), es el final.
const con = (principio, final, P) => ({ ...P, final, inicio: o => ({ ...principio, ...(o.fijo || sinMovimiento.matches ? final : {}) }) });
// El color de una longitud de onda, como en La luz: las curvas CIE 1931, con el ajuste de Wyman, Sloan y Shirley (2013).
const lomo = (v, m, a, b) => Math.exp(-.5 * ((v - m) * (v < m ? a : b)) ** 2);
function tono(nm) {
  const l = clamp(nm, 412, 670);
  const X = 1.056 * lomo(l, 599.8, .0264, .0323) + .362 * lomo(l, 442, .0624, .0374) - .065 * lomo(l, 501.1, .049, .0382), Y = .821 * lomo(l, 568.8, .0213, .0247) + .286 * lomo(l, 530.9, .0613, .0322), Z = 1.217 * lomo(l, 437, .0845, .0278) + .681 * lomo(l, 459, .0385, .0725);
  const c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(v => Math.max(0, v)), hi = Math.max(...c);
  return `rgb(${c.map(v => { const u = v / hi; return Math.round(222 * (u <= .0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - .055)); }).join(',')})`;
}
// Un paquetito de onda de x0 a x1: crece, ondula y se apaga.
function paquete(x0, x1, y, A, lam, desde = -1e9) {
  const n = Math.ceil(Math.abs(x1 - x0) / Math.min(2.5, lam / 9)), P = [];
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; if (x >= desde) P.push([x, y - A * Math.sin(Math.PI * i / n) ** .8 * Math.sin(TAU * (x - x0) / lam)]); }
  return P.length > 1 ? camino(...P) : '';
}
// Un resplandor: un degradado del color al aire (Safari no difumina lo que va adentro de un <svg>).
function resplandor(p, r, clase, medio = .45) {
  const id = unico('ar-res'), g = crea('radialGradient', { id }, p); for (const [o, a] of [[0, .95], [medio, .45], [1, 0]]) crea('stop', { offset: o, class: clase, 'stop-opacity': a }, g);
  return circulo(p, 0, 0, r, 'ar-res', { fill: `url(#${id})` });
}
// Una ilustración que cabe en una caja, centrada.
function foto(p, n, x, y, w, h, abajo = false) { const [W, H] = IL[n].de, k = Math.min(w / W, h / H); return ilustra(p, n, x + (w - W * k) / 2, abajo ? y + h - H * k : y + (h - H * k) / 2, W * k); }

/* ---------- Del estadio a la canica ---------- */
// Todo en metros, desde el centro de la cancha. PX: cuántos puntos de la foto mide un metro, por las líneas de la cancha.
const ES = { W: 400, H: 328, PX: 6.168, CANICA: 1100 / 6.168 / 20600 };
ES.S0 = 394 / (1100 / ES.PX); ES.S1 = 150 / ES.CANICA;
const REGLAS = [[50, '50 m'], [20, '20 m'], [10, '10 m'], [5, '5 m'], [2, '2 m'], [1, '1 m'], [.5, '50 cm'], [.2, '20 cm'], [.1, '10 cm'], [.05, '5 cm'], [.02, '2 cm'], [.01, '1 cm']];
const VERDES = ['#3d6b1c', '#4a7d22', '#598f2b', '#6ba037', '#82b44a'], CAL = ['#c9d3bb', '#dbe2d0', '#e9ede1', '#f6f7f1'];
// Hojas de pasto en milímetros. En la línea de media cancha y en el punto central van pintadas de cal, menos donde está la
// canica: ahí la cal ya se gastó.
function pasto(g, n, w, h, l0, l1, a0, a1, semilla) {
  const z = azar(semilla), T = [...VERDES, ...CAL], d = T.map(() => ''), f = v => v.toFixed(1);
  for (let i = 0; i < n; i++) {
    const x = (z() - .5) * w, y = (z() - .5) * h, a = z() * TAU, L = mezcla(l0, l1, z()), A = mezcla(a0, a1, z()) * .62, c = (z() - .5) * L * .5, ux = Math.cos(a), uy = Math.sin(a);
    const mx = x + ux * L * .4 - uy * c, my = y + uy * L * .4 + ux * c, cx = x + ux * L / 2, cy = y + uy * L / 2, cal = (Math.abs(cx) < 60 || Math.hypot(cx, cy) < 110) && z() < mezcla(.12, .92, entre(Math.hypot(cx, cy), 14, 70));
    d[cal ? 5 + Math.floor(z() * 4) : Math.floor(z() * 5)] += `M${f(x)} ${f(y)}Q${f(mx - uy * A)} ${f(my + ux * A)} ${f(x + ux * L)} ${f(y + uy * L)}Q${f(mx + uy * A)} ${f(my - ux * A)} ${f(x)} ${f(y)}`;
  }
  T.forEach((c, i) => traza(g, d[i], 'ar-hoja', { fill: c }));
}
const estadio = {
  inicio: { z: 0 },
  caja: () => [0, 0, 400, 392],
  arma: capa => {
    const { W, H, PX, CANICA, S0, S1 } = ES, id = unico('ar-ventana'), [cx, cy] = IL['atomo-estadio'].centro, T0 = 242, T1 = 388, YT = 368;
    const defs = crea('defs', {}, capa); recta(crea('clipPath', { id }, defs), 0, 0, W, H, null, { rx: 4 });
    const v = crea('g', { 'clip-path': `url(#${id})` }, capa), fondo = recta(v, 0, 0, W, H, 'ar-cancha'), campo = grupo(v);
    for (const [a, b] of [[-24, -16.3], [-9.1, 9.1], [16, 24]]) recta(campo, a, -40, b - a, 80, 'ar-cancha ar-cancha--oscura');
    recta(campo, -.06, -40, .12, 80, 'ar-cal'); circulo(campo, 0, 0, 9.88, 'ar-cal-linea'); circulo(campo, 0, 0, .11, 'ar-cal');
    const matas = [[1000, 4400, 3700, 70, 130, 10, 16, 90, 240], [1500, 1160, 960, 45, 80, 6, 9, 345, 800], [1150, 310, 262, 34, 56, 3.4, 5, 1290, 2500]].map(([n, w, h, l0, l1, a0, a1, de, a], i) => { const mata = unico('ar-pasto'), g = grupo(v); pasto(crea('g', { id: mata }, defs), n, w, h, l0, l1, a0, a1, 11 + i); crea('use', { href: '#' + mata }, g); return { g, de, a }; });
    const cancha = grupo(v); crea('image', { href: './img/atomo-estadio.webp', x: r2(-cx), y: r2(-cy), width: IL['atomo-estadio'].de[0], height: IL['atomo-estadio'].de[1] }, cancha);
    const can = grupo(v), so = resplandor(can, .66, 'ar-sombra', .55); pon(so, { cx: .1, cy: .14 }); crea('image', { href: './img/atomo-canica.webp', x: -.5, y: -.5, width: 1, height: 1 }, can);
    const aqui = grupo(capa); circulo(aqui, W / 2, H / 2, 6, 'ar-aqui'); traza(aqui, `M${W / 2 + 4.6} ${H / 2 - 4.6}L${W / 2 + 42} ${H / 2 - 44}`, 'ar-aqui'); rotulo(aqui, W / 2 + 48, H / 2 - 46, 'la canica', '', der);
    const regla = traza(capa, '', 'tz-cota'), mide = rotulo(capa, 0, 351, '', 'tz-t'); linea(capa, T0, YT, T1, YT, 'ar-riel');
    return {
      pinta: ({ z }) => {
        const S = S0 * (S1 / S0) ** z, pone = (g, k) => pon(g, { transform: `translate(${W / 2} ${H / 2}) scale(${+k.toPrecision(5)})` }), f = 1 - entre(S, S0 * 2, S0 * 4.4);
        ver(fondo, S > S0 * 1.9); ver(campo, S > S0 * 1.9 && S < 4000); pone(campo, S); claro(cancha, f); pone(cancha, S / PX);
        matas.forEach(({ g, de, a }, i) => { claro(g, S < (matas[i + 1] ? matas[i + 1].a * 1.05 : 1e9) ? entre(S, de, a) : 0); pone(g, S / 1000); });
        ver(can, CANICA * S > .5); pone(can, CANICA * S);
        const [m, s] = REGLAS.find(([q]) => q * S <= 190); pon(regla, { d: `M4 ${YT - 6}v12M4 ${YT}H${r1(4 + m * S)}M${r1(4 + m * S)} ${YT - 6}v12` }); escribe(mide, s); pon(mide, { x: r1(4 + m * S / 2) }); claro(aqui, 1 - entre(z, 0, .07));
      },
      asas: [{ nombre: 'Acercar', en: ({ z }) => [T0 + (T1 - T0) * z, YT], dicho: ({ z }) => { const v = 400 / (S0 * (S1 / S0) ** z); return v > 1 ? `se ven ${Math.round(v)} metros` : `se ven ${num(v * 100, 0)} centímetros`; }, mueve: (e, x) => ({ z: r2(clamp((x - T0) / (T1 - T0), 0, 1)) }), pasa: (e, d) => ({ z: r2(clamp(e.z + d * .04, 0, 1)) }) }]
    };
  },
  guion: { de: () => 0, pone: v => ({ z: v }), pasos: [[0, 0, 1700], [1, 10000, 2600], [0, 5200, 0]] }
};

/* ---------- Un núcleo inestable suelta una alfa ---------- */
const EM = { X: 142, Y: 250, R: 112, A: -.74, T: 9.6, S: 2.6, V: 74 };
const emision = con({ t: 0 }, { t: 5 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, R, A, T, S, V } = EM, bola = bolitas(capa), g = grupo(capa), B = pesado(bola, g, 88, 226, R), z = azar(9), F = B.map(() => [6 + 5 * z(), z() * TAU, 6 + 5 * z(), z() * TAU]);
    const r = B[0].r, estela = linea(capa, 0, 0, 0, 0, 'ar-estela'), a = grupo(capa), Q = nucleo(bola, a, 2, 2, r), antes = rotulo(capa, X, Y + R + 40, 'radio‐226', ''), luego = rotulo(capa, X, Y + R + 40, 'radón‐222', ''), nom = rotulo(capa, 0, 0, 'partícula alfa', 'fg-t--acento'), ux = Math.cos(A), uy = Math.sin(A), d0 = R - r * 1.7;
    return {
      pinta: ({ t }) => {
        const s = Math.max(0, t - S), d = d0 + V * (s - .5 * (1 - Math.exp(-s / .5))), at = t < S ? .5 + 1.9 * (t / S) ** 2 : .5 + 1.6 * Math.exp(-s / .6), rec = (d - d0) * 4 / 222, otra = va(t, T - .9, T), k = va(t, S + .1, S + .8) * (1 - otra), fuera = d > 330;
        lleva(g, X - ux * rec * (1 - otra), Y - uy * rec * (1 - otra));
        B.forEach((b, i) => { const f = F[i]; mueve(b.b, b.x + at * Math.sin(f[0] * t + f[1]), b.y + at * Math.sin(f[2] * t + f[3]), b.r); });
        const D = otra > 0 ? d0 : d; claro(a, otra > 0 ? otra : fuera ? 0 : 1); lleva(a, X + ux * D, Y + uy * D, t < S ? 0 : s * 40 * (1 - otra));
        Q.forEach((b, i) => mueve(b.b, b.x + (t < S ? at : .4) * Math.sin(F[i][0] * t), b.y + (t < S ? at : .4) * Math.sin(F[i][2] * t), b.r));
        claro(estela, s > 0 && !fuera ? entre(s, .3, 1) * .8 : 0); const e0 = Math.max(R + 6, D - 96); pon(estela, { x1: r1(X + ux * e0), y1: r1(Y + uy * e0), x2: r1(X + ux * Math.max(e0, D - r * 2)), y2: r1(Y + uy * Math.max(e0, D - r * 2)) });
        claro(antes, 1 - entre(k, 0, .45)); claro(luego, entre(k, .55, 1)); claro(nom, entre(s, .7, 1.2) * (1 - entre(d, 235, 275))); pon(nom, { x: r1(Math.min(X + ux * D, 326)), y: r1(Y + uy * D - r * 2 - 14) });
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % T })
    };
  }
});

/* ---------- Los niveles del hidrógeno ---------- */
const E = n => -13.6 / (n * n), MIL = { 1: '13.6', 2: '3.4', 3: '1.51', 4: '0.85', 5: '0.54' }, exacto = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
const luzDe = l => l < 380 ? 'ultravioleta' : l > 750 ? 'infrarroja' : l > 620 ? 'roja' : l > 470 ? 'azul verdosa' : l > 425 ? 'azul violeta' : 'violeta';
function salto(a, b) { const e = Math.abs(E(a) - E(b)), l = 1239.84 / e; return { e, l, ve: l > 380 && l < 750, que: luzDe(l) }; }
const NI = { X0: 190, X1: 344, XE: 268, Y0: 34, K: 26.8, NM: 32 / 656.3 };
const yN = n => NI.Y0 - NI.K * E(n);
const niveles = con({ n: 3, de: 3, t: 0 }, { n: 2, de: 3, t: 4 }, {
  caja: modo => modo === 'cel' ? [0, 0, 480, 430] : [0, 0, 560, 430],
  arma: (capa, e0, modo) => {
    const { X0, X1, XE, NM } = NI, XF = modo === 'cel' ? 474 : 552, L = 168;
    linea(capa, X0 - 6, NI.Y0, X1 + 6, NI.Y0, 'fg-linea fg-linea--punteada'); rotulo(capa, X0 - 16, NI.Y0 - 4, '0 eV', 'tz-t', izq);
    for (let n = 1; n <= 24; n++) linea(capa, X0, yN(n), X1, yN(n), n > 6 ? 'ar-nivel ar-nivel--alto' : 'ar-nivel');
    for (const n of [1, 2, 3]) { rotulo(capa, 0, yN(n) + 7, `n = ${n}`, 'fg-t--eje', der); rotulo(capa, X0 - 16, yN(n) + 7, `${n === 3 ? '≈ ' : ''}−${MIL[n]} eV`, 'tz-t', izq); }
    const sube = flecha(capa, 'tz-flecha tz-flecha--fina', 13), e1 = electron(capa, 11), e2 = electron(capa, 11), w = traza(capa, '', 'ar-foton'), p = flecha(capa, 'ar-foton-punta', 13), t1 = rotulo(capa, 0, 0, '', '', der), t2 = rotulo(capa, 0, 0, '', 'tz-t', der);
    return {
      pinta: ({ n, de, t }) => {
        const baja = n < de, s = salto(de, n), tj = baja ? .5 : 1.9, ya = va(t, tj, tj + .16), y1 = yN(de), y2 = yN(n), quieta = n === de;
        lleva(e1, XE, y1); claro(e1, quieta ? 0 : 1 - ya); lleva(e2, XE, y2); claro(e2, quieta ? 1 : ya);
        claro(sube.g, quieta ? 0 : va(t, tj - .3, tj)); const h = Math.sign(y2 - y1) * Math.min(13, Math.abs(y2 - y1) * .2); sube(XE + 30, y1 + h * .3, XE + 30, y2);
        const yo = clamp((y1 + y2) / 2, 74, 300), k = baja ? va(t, .55, 2.5) : 1 - va(t, 0, 1.9), nace = X1 + 12, x0 = nace - L + (XF - nace) * k, si = !quieta && k > .02;
        ver(w, si); if (si) pon(w, { d: paquete(x0, x0 + L, yo, s.ve || s.l > 750 ? 13 : 9, s.l * NM, nace), style: s.ve ? `stroke:${tono(s.l)}` : s.l < 380 ? 'stroke-width:2' : null });
        p.g.style.color = s.ve ? tono(s.l) : ''; const xp = baja ? x0 + L : Math.max(x0, nace); if (!si || !baja && x0 < nace + 4) ver(p.g, false); else baja ? p(xp - 6, yo, xp + 9, yo) : p(xp + 6, yo, xp - 9, yo);
        const o = quieta ? 0 : baja ? entre(t, 1.2, 1.8) : entre(t, .2, .7), tx = X1 + 26; claro(t1, o); claro(t2, o);
        escribe(t1, `${exacto(s.e) ? '' : '≈ '}${num(s.e, 2)} eV`); pon(t1, { x: tx, y: r1(yo + 46) }); escribe(t2, s.ve ? `luz ${s.que}` : s.que); pon(t2, { x: tx, y: r1(yo + 74) });
      },
      corre: (e, seg) => e.t < 4 ? { t: Math.min(4, e.t + seg) } : null,
      asas: [{ nombre: 'El electrón', clase: 'ar-asa-limpia', r: 24, en: ({ n }) => [XE, yN(n)], dicho: ({ n }) => `nivel ${n}`, mueve: (e, x, y) => { const n = y > 250 ? 1 : y > 98 ? 2 : y > 68 ? 3 : y > 55 ? 4 : 5; return n === e.n ? null : { n, de: e.n, t: 0 }; }, pasa: (e, d) => { const n = clamp(e.n + d, 1, 5); return n === e.n ? null : { n, de: e.n, t: 0 }; } }]
    };
  },
  dice: ({ n, de }) => { const a = Math.max(n, de), b = Math.min(n, de); return a === b ? { que: `En el nivel ${n}`, cuenta: `${exacto(E(n)) ? '' : '≈ '}−${MIL[n]}&nbsp;eV` } : { que: `Del ${de} al ${n}`, cuenta: `−${MIL[a]} − (−${MIL[b]}) ${a < 5 && (a === 2 || a === 4) ? '=' : '≈'} ${num(salto(a, b).e, 2)}&nbsp;eV` }; },
  todos: () => [{ n: 1, de: 3 }],
  guion: { de: () => 0, lineal: true, pasos: [[11.5, 11500, 0]], pone: v => v < 1.6 ? { n: 3, de: 3, t: 0 } : v < 6.4 ? { n: 2, de: 3, t: Math.min(4, v - 1.6) } : { n: 1, de: 2, t: Math.min(4, v - 6.4) } }
});

/* ---------- La vida media: los núcleos y la curva ---------- */
// Cuándo se transforma cada uno de los 256, en vidas medias: el azar dice cuál; en cada vida media se va la mitad exacta.
const LADO = 16, CAE = (() => { const n = LADO * LADO, z = azar(77), o = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o.map(k => Math.log2(n / (k + .5))); })();
function rejilla(p, x, y, paso, r) {
  const B = CAE.map((c, i) => circulo(p, r1(x + (i % LADO + .5) * paso), r1(y + (Math.floor(i / LADO) + .5) * paso), r, 'ar-nuc')), va = CAE.map(() => null);
  return v => B.forEach((b, i) => { const ya = CAE[i] <= v + 1e-9; if (ya !== va[i]) { va[i] = ya; b.classList.toggle('ar-nuc--otro', ya); } });
}
const VI = { X: 62, Y: 372, W: 484, H: 342 }, vx = t => VI.X + t / 40 * VI.W, vy = m => VI.Y - m / 80 * VI.H, queda = t => 80 * .5 ** (t / 8);
const vida = con({ t: 0 }, { t: 40 }, {
  caja: () => [0, 0, 560, 436],
  arma: capa => {
    const { X, Y, W, H } = VI, P = []; for (let t = 0; t <= 40.001; t += .25) P.push([vx(t), vy(queda(t))]);
    linea(capa, X, Y, X + W, Y, 'fg-eje'); linea(capa, X, Y, X, Y - H - 8, 'fg-eje');
    for (const t of [0, 8, 16, 24, 32, 40]) { linea(capa, vx(t), Y, vx(t), Y + 7, 'fg-eje'); rotulo(capa, vx(t), Y + 30, String(t), 'tz-t'); }
    [80, 40, 20, 10, 5].forEach((m, i) => { traza(capa, `M${X} ${r1(vy(m))}H${r1(vx(8 * i))}V${Y}`, 'fg-linea fg-linea--punteada'); rotulo(capa, X - 10, vy(m) + 7, String(m), 'tz-t', izq); });
    rotulo(capa, X + 20, 18, 'm (g)', 'fg-t--eje', der); rotulo(capa, X + W, Y + 58, 't (días)', 'fg-t--eje', izq);
    traza(capa, camino(...P), 'ar-curva ar-curva--falta'); const c = traza(capa, '', 'ar-curva'), marca = rejilla(capa, 322, 14, 14.2, 5.4), n = rotulo(capa, 435.6, 266, '', 'tz-t');
    return {
      pinta: ({ t }) => { const Q = P.filter((_, i) => i * .25 <= t); Q.push([vx(t), vy(queda(t))]); pon(c, { d: camino(...Q) }); marca(t / 8); escribe(n, `quedan ${CAE.filter(k => k > t / 8 + 1e-9).length} de 256`); },
      asas: [{ nombre: 'El tiempo', en: ({ t }) => [vx(t), vy(queda(t))], dicho: ({ t }) => `${num(t)} días: ${num(queda(t))} gramos`, mueve: (e, x) => ({ t: imana(r1(clamp((x - VI.X) / VI.W * 40, 0, 40)), [0, 8, 16, 24, 32, 40], .7) }), pasa: (e, d) => ({ t: clamp(e.t + d, 0, 40) }) }]
    };
  },
  dice: ({ t }) => ({ t: `${num(t, t % 1 ? 1 : 0)} ${t === 1 ? 'día' : 'días'}`, m: `${num(queda(t), t % 8 && queda(t) < 10 ? 1 : t % 8 ? 0 : 1)}&nbsp;g` }),
  todos: () => [{ t: 40 }],
  guion: { de: () => 0, pone: v => ({ t: v }), pasos: [[0, 0, 1500], [8, 2600, 1300], [16, 2200, 1000], [24, 2000, 800], [32, 1800, 700], [40, 1800, 0]] }
});

/* ---------- Los modelos: quién y cómo lo imaginó ---------- */
function esferaMaciza(p, R) { const id = unico('ar-maciza'), g = crea('radialGradient', { id, cx: .36, cy: .3, r: .8 }, p); crea('stop', { offset: 0, class: 'ar-maciza--claro' }, g); crea('stop', { offset: 1, class: 'ar-maciza--oscuro' }, g); circulo(p, 0, 0, R, 'ar-maciza', { fill: `url(#${id})` }); return () => {}; }
function pastel(p, R) {
  circulo(p, 0, 0, R, 'ar-pastel'); let d = ''; for (const [x, y] of [[-.52, -.42], [.08, -.72], [.55, -.3], [-.72, .12], [-.12, -.12], [.3, .22], [.74, .24], [-.42, .52], [.12, .68]]) d += `M${r1(x * R - R * .09)} ${r1(y * R)}h${r1(R * .18)}M${r1(x * R)} ${r1(y * R - R * .09)}v${r1(R * .18)}`; traza(p, d, 'nu-mas');
  const L = [[-.28, -.58], [.4, -.6], [-.5, -.1], [.16, .04], [.5, .5], [-.16, .34], [-.62, .4 ]].map(([x, y], i) => ({ e: electron(p, R * .135), x: x * R, y: y * R, i }));
  return t => L.forEach(q => lleva(q.e, q.x + R * .035 * Math.sin(2.1 * t + q.i * 2), q.y + R * .035 * Math.cos(1.7 * t + q.i)));
}
function planetas(p, R, r = R * .12, n = null, ritmo = 1) {
  const O = [0, 60, 120].map(a => { const g = crea('g', { transform: `rotate(${a - 15})` }, p); crea('ellipse', { rx: r1(R), ry: r1(R * .36), class: 'ar-orbita' }, g); return a - 15; });
  if (n) n(p); else { circulo(p, 0, 0, R * .085, 'ar-puntito'); traza(p, `M${r1(-R * .045)} 0h${r1(R * .09)}M0 ${r1(-R * .045)}v${r1(R * .09)}`, 'ar-puntito__mas'); }
  const L = O.map(() => electron(p, r));
  return t => L.forEach((e, i) => { const f = ritmo * (1.5 + .17 * i) * t + i * 2.1, a = O[i] * Math.PI / 180, x = R * Math.cos(f), y = R * .36 * Math.sin(f); lleva(e, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)); });
}
// Las órbitas de Bohr miden 1, 4 y 9. En 6 segundos baja de la 3 a la 2, suelta su fotón y vuelve a subir.
function bohr(p, R, r = R * .12) {
  const O = n => R * n * n / 9; for (const n of [1, 2, 3]) circulo(p, 0, 0, r1(O(n)), 'ar-orbita ar-orbita--firme'); circulo(p, 0, 0, R * .05, 'ar-puntito');
  const e = electron(p, r), w = traza(p, '', 'ar-foton ar-foton--chico', { style: `stroke:${tono(656)}` });
  return t => { const u = t % 6, abajo = u > 1.6 && u < 5, n = abajo ? 2 : 3, a = (abajo ? 3.4 * (u - 1.6) : u >= 5 ? u - 7.6 : u - 1.6) * .9; lleva(e, O(n) * Math.cos(a), O(n) * Math.sin(a)); const k = u - 1.6; claro(w, k > 0 && k < 1.5 ? entre(k, 0, .15) * (1 - entre(k, 1, 1.5)) : 0); if (k > 0 && k < 1.5) pon(w, { d: paquete(O(2) + k * R * .5, O(2) + k * R * .5 + R * .62, 0, R * .09, R * .17) }); };
}
const MO = [['dalton', 'Dalton, 1808', 'esfera maciza', esferaMaciza], ['thomson', 'Thomson, 1904', 'pastel con pasas', pastel], ['rutherford', 'Rutherford, 1911', 'núcleo diminuto', planetas], ['bohr', 'Bohr, 1913', 'niveles de energía', bohr]];
const MOD = { tele: { w: 220, ph: 138, R: 54, n: 4, H: 318, a: 164, b: 184, c: 310, k: '' }, lee: { w: 160, ph: 124, R: 46, n: 4, H: 300, a: 148, b: 172, c: 294, k: 'fg-t--chico' }, cel: { w: 200, ph: 134, R: 52, n: 2, H: 316, a: 160, b: 186, c: 310, k: '' } };
const modelos = {
  inicio: { t: 1.4 },
  caja: modo => { const m = MOD[modo]; return [0, 0, m.w * m.n, m.H * (4 / m.n) + (m.n === 2 ? 24 : 0)]; },
  arma: (capa, e, modo) => {
    const m = MOD[modo], L = MO.map(([img, quien, que, pinta], i) => {
      const g = grupo(capa, (i % m.n) * m.w + m.w / 2, Math.floor(i / m.n) * (m.H + 24)), [W, H] = IL['atomo-' + img].de, w = m.ph * W / H; ilustra(g, 'atomo-' + img, -w / 2, 0, w);
      rotulo(g, 0, m.a, quien, m.k); rotulo(g, 0, m.c, que, modo === 'lee' ? 'fg-t--chico' : 'tz-t'); return pinta(grupo(g, 0, m.b + m.R - 4), m.R);
    });
    return { pinta: ({ t }) => L.forEach(f => f(t)), corre: ({ t }, seg) => ({ t: t + seg }) };
  }
};

/* ---------- La lámina de oro: lo que se vio ---------- */
const LA = { X: 230, Y: 200, R: 164, V: 190, C: 9, MAX: 320 };
// Hacia dónde sale la alfa número k: casi todas, derecho; una de cada 30 se desvía mucho y una de cada 80 rebota.
const ruta = (() => { const z = azar(41), L = []; let lado = 1; for (let k = 0; k < LA.MAX; k++) { const u = Math.sqrt(-2 * Math.log(z() + 1e-9)) * Math.cos(TAU * z()) * 1.6; if (k % 30 === 13) { lado = -lado; L.push(lado * (24 + 58 * z())); } else if (k % 80 === 37) { lado = -lado; L.push(lado * (118 + 34 * z())); } else L.push(u); } return L.map(a => a * Math.PI / 180); })();
const lamina = con({ t: 0 }, { t: 26 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, R, V, C, MAX } = LA, x0 = 58, d1 = (X - x0) / V, d2 = R / V, abre = .2;
    traza(capa, `M${r1(X - R * Math.cos(abre))} ${r1(Y - R * Math.sin(abre))}A${R} ${R} 0 1 1 ${r1(X - R * Math.cos(abre))} ${r1(Y + R * Math.sin(abre))}`, 'ar-aro');
    const marcas = grupo(capa), M = ruta.map(a => circulo(marcas, r1(X + (R - 1) * Math.cos(a)), r1(Y + (R - 1) * Math.sin(a)), 3.4, 'ar-marca-alfa')), vuelan = grupo(capa), B = Array.from({ length: 22 }, () => ({ a: circulo(vuelan, 0, 0, 4, 'ar-alfa'), f: circulo(vuelan, 0, 0, 11, 'ar-destello') }));
    recta(capa, X - 2.5, Y - 58, 5, 116, 'ar-oro'); recta(capa, 0, Y - 34, x0, 68, 'ar-plomo', { rx: 3 }); recta(capa, 16, Y - 6, x0 - 16, 12, 'ar-canal'); circulo(capa, 18, Y, 5.5, 'ar-fuente');
    rotulo(capa, 0, Y + 58, 'fuente', 'fg-t--chico', der); rotulo(capa, 0, Y + 79, 'de alfas', 'fg-t--chico', der); rotulo(capa, X, Y + 88, 'lámina', 'tz-t'); rotulo(capa, X, Y + 112, 'de oro', 'tz-t'); rotulo(capa, X, Y + R + 34, 'pantalla que brilla al golpe', 'tz-t');
    let hechas = -1;
    return {
      pinta: ({ t }) => {
        const n = Math.min(MAX, Math.max(0, Math.floor((t - d1 - d2) * C) + 1)); if (n !== hechas) { M.forEach((m, i) => { if ((i < n) !== (i < hechas) || hechas < 0) ver(m, i < n); }); hechas = n; }
        const k1 = Math.floor(t * C); B.forEach((b, i) => { const k = k1 - i, s = t - k / C, a = ruta[((k % MAX) + MAX) % MAX], ya = k >= 0, d = (s - d1) * V, q = s - d1 - d2; ver(b.a, ya && s >= 0 && q < 0); ver(b.f, ya && q >= 0 && q < .3); if (!ya) return; if (q < 0) pon(b.a, s < d1 ? { cx: r1(x0 + s * V), cy: Y } : { cx: r1(X + d * Math.cos(a)), cy: r1(Y + d * Math.sin(a)) }); else if (q < .3) pon(b.f, { cx: r1(X + R * Math.cos(a)), cy: r1(Y + R * Math.sin(a)), opacity: r2(.85 * (1 - q / .3)) }); });
      },
      corre: ({ t }, seg) => ({ t: t + seg })
    };
  },
});

/* ---------- La alfa que pasa cerca del núcleo: una rama de hipérbola ---------- */
// 1 fm mide 1.78: el núcleo de oro, de 7 fm, y d = 29.5 fm, lo más cerca que llega una alfa de 7.7 MeV que va de frente.
const HI = { X: 240, Y: 206, ES: 1.78, V: 120, AUTO: [-128, 84, -46, 24, 6] }; HI.R = 7 * HI.ES; HI.A = 29.5 * HI.ES / 2;
const desvia = b => 2 * Math.atan2(HI.A, Math.abs(b)) * 180 / Math.PI;
// El núcleo está en el foco. H, la anomalía hiperbólica: x = a(e + cosh H), y = b senh H y t = (a/v)(e senh H + H).
function rama(b0) {
  const a = HI.A, b = Math.max(Math.abs(b0), .001), s = b0 < 0 ? -1 : 1, e = Math.hypot(1, b / a), g = -Math.atan2(b, -a), c = Math.cos(g), n = Math.sin(g);
  const en = H => { const x = a * (e + Math.cosh(H)), y = b * Math.sinh(H); return [HI.X + x * c - y * n, HI.Y + s * (x * n + y * c)]; }, tiempo = H => a / HI.V * (e * Math.sinh(H) + H), P = [];
  let de = 0, a1 = 0; for (let H = 0; H > -9; H -= .02) { de = H; if (en(H)[0] < -14) break; } for (let H = 0; H < 9; H += .02) { a1 = H; const [x, y] = en(H); if (x < -14 || x > 414 || y < 0 || y > 412) break; }
  for (let i = 0; i <= 160; i++) { const H = de + (a1 - de) * i / 160; P.push({ p: en(H), t: tiempo(H) - tiempo(de) }); }
  return { P, T: P[160].t, d: camino(...P.map(q => q.p)), en: t => { let i = 1; while (i < 160 && P[i].t < t) i++; const u = P[i - 1], v = P[i], k = clamp((t - u.t) / (v.t - u.t), 0, 1); return [mezcla(u.p[0], v.p[0], k), mezcla(u.p[1], v.p[1], k)]; } };
}
const hiperbola = con({ b: HI.AUTO[0], t: 0, k: 0, solo: true }, { b: 24, t: 1.9, k: 4, solo: true }, {
  caja: () => [0, 0, 400, 412],
  arma: (capa, e0, modo) => {
    const { X, Y, R } = HI, viejas = HI.AUTO.map(b => traza(capa, rama(b).d, 'ar-camino')), recto = traza(capa, '', 'fg-linea fg-linea--punteada'), c = traza(capa, '', 'ar-camino ar-camino--esta'), g = grupo(capa, X, Y), bola = bolitas(capa); pesado(bola, g, 79, 197, R);
    const a = grupo(capa); nucleo(bola, a, 2, 2, 4.8); rotulo(capa, X + 26, Y + 7, 'núcleo de oro', 'tz-t', der); let cual = null, C = null;
    return {
      pinta: ({ b, t, k, solo }) => { if (cual !== b) { cual = b; C = rama(b); pon(c, { d: C.d }); pon(recto, { d: `M-14 ${r1(Y - b)}H414` }); } viejas.forEach((v, i) => ver(v, !solo || i < k || modo !== 'tele')); const [x, y] = C.en(t); lleva(a, x, y, t * 60); },
      corre: (e, seg) => { const t = e.t + seg; if (t < C.T + .25) return { t }; if (!e.solo) return { t: 0 }; return e.k + 1 < HI.AUTO.length ? { t: 0, k: e.k + 1, b: HI.AUTO[e.k + 1] } : { t: 0, solo: false, b: 24 }; },
      asas: [{ nombre: 'Por dónde llega la alfa', en: ({ b }) => [16, Y - b], dicho: ({ b }) => `se desvía ${Math.round(desvia(b))} grados`, mueve: (e, x, y) => ({ b: Math.round(clamp(Y - y, -170, 170)), solo: false }), pasa: (e, d) => ({ b: clamp(e.b + d * 6, -170, 170), solo: false }) }]
    };
  },
  dice: ({ b }) => ({ ang: `${Math.round(desvia(b))}°` }),
  todos: () => [{ b: 0 }]
});

/* ---------- Las partes del átomo ---------- */
const partes = {
  inicio: { t: .8 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const bola = bolitas(capa), g = grupo(capa, 200, 172), f = planetas(g, 166, 13, p => { const n = grupo(p); nucleo(bola, n, 3, 4, 17); }, .62), y = 396, L = [[14, 'p', 'protón'], [140, 'n', 'neutrón'], [280, 'e', 'electrón']];
    for (const [x, q, s] of L) { if (q === 'e') lleva(electron(capa, 13), x + 13, y - 7); else bola(capa, q, x + 13, y - 7, 13); rotulo(capa, x + 34, y, s, '', der); }
    return { pinta: ({ t }) => f(t), corre: ({ t }, seg) => ({ t: t + seg }) };
  }
};

/* ---------- Z y A: contar ---------- */
const NOM = ['', ['H', 'hidrógeno'], ['He', 'helio'], ['Li', 'litio'], ['Be', 'berilio'], ['B', 'boro'], ['C', 'carbono'], ['N', 'nitrógeno'], ['O', 'oxígeno']];
// Con cuántos neutrones se ha visto cada uno, sin inventar núcleos.
const HAY = ['', [0, 2], [1, 2], [3, 4], [5, 6], [5, 6], [5, 8], [6, 8], [7, 10]], topaN = (Z, N) => clamp(N, ...HAY[Z]);
const CU = { X: 200, Y: 142, r: 25, X0: 132, X1: 352, YP: 328, YN: 388 }, SERIE = [[1, 0], [2, 2], [6, 6], [6, 8]];
const cx = (v, M) => CU.X0 + (CU.X1 - CU.X0) * v / M;
const cuenta = con({ Z: 1, N: 0 }, { Z: 6, N: 8, ya: true }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, r, X0, X1, YP, YN } = CU, bola = bolitas(capa), g = grupo(capa, X, Y), crear = (q, n) => Array.from({ length: n }, () => ({ b: bola(g, q, 0, 0, r), x: 0, y: 0, u: 0, v: 0, r: 0, m: 0, q })), P = crear('p', 8), N = crear('n', 10); let quieto = true, nace = true;
    for (const [y, s, M, q] of [[YP, 'protones', 8, 'p'], [YN, 'neutrones', 10, 'n']]) { rotulo(capa, 0, y + 7, s, 'tz-t', der); linea(capa, X0, y, X1, y, 'ar-riel'); for (let i = 0; i <= M; i++) if (q === 'n' || i) linea(capa, cx(i, M), y - 5, cx(i, M), y + 5, 'ar-riel'); }
    const nz = rotulo(capa, 396, YP + 7, '', '', izq), nn = rotulo(capa, 396, YN + 7, '', '', izq), nom = rotulo(capa, X, 288, '', '');
    const va1 = b => mueve(b.b, b.x, b.y, Math.max(.01, b.r));
    return {
      pinta: ({ Z, N: M, ya }) => {
        const S = junta(Z + M), T = reparte(Z, M), pp = S.filter((_, i) => T[i] === 'p'), nn1 = S.filter((_, i) => T[i] === 'n');
        const poner = (L, Q) => L.forEach((b, i) => { const q = Q[i]; if (q) { if (!b.m) { const a = Math.atan2(q[1], q[0]); b.x = 190 * Math.cos(a); b.y = 150 * Math.sin(a); } b.u = q[0] * r; b.v = q[1] * r; b.m = r; } else b.m = 0; if (nace || ya || sinMovimiento.matches) { b.x = b.u; b.y = b.v; b.r = b.m; } va1(b); });
        poner(P, pp); poner(N, nn1); nace = false; quieto = false; escribe(nz, String(Z)); escribe(nn, String(M)); escribe(nom, `${NOM[Z][1]}‐${Z + M}`);
      },
      corre: (e, seg) => { if (quieto) return null; let d = 0; for (const b of [...P, ...N]) { const k = 1 - Math.exp(-5.5 * seg); d = Math.max(d, Math.abs(b.u - b.x) * (b.m ? 1 : 0), Math.abs(b.m - b.r)); b.x += (b.u - b.x) * k; b.y += (b.v - b.y) * k; b.r += (b.m - b.r) * k * 1.2; va1(b); } if (d < .15) quieto = true; return true; },
      empieza: () => { nace = true; },
      asas: [{ nombre: 'Protones', en: ({ Z }) => [cx(Z, 8), YP], dicho: ({ Z }) => `${Z}: ${NOM[Z][1]}`, mueve: (e, x) => { const Z = clamp(Math.round((x - X0) / (X1 - X0) * 8), 1, 8); return { Z, N: topaN(Z, e.N), ya: false }; }, pasa: (e, d) => { const Z = clamp(e.Z + d, 1, 8); return { Z, N: topaN(Z, e.N), ya: false }; } },
        { nombre: 'Neutrones', en: ({ N: M }) => [cx(M, 10), YN], dicho: ({ N: M }) => String(M), mueve: (e, x) => ({ N: topaN(e.Z, Math.round((x - X0) / (X1 - X0) * 10)), ya: false }), pasa: (e, d) => ({ N: topaN(e.Z, e.N + d), ya: false }) }]
    };
  },
  dice: ({ Z, N }) => ({ z: String(Z), a: `${Z} + ${N} = ${Z + N}`, n: `${Z + N} − ${Z} = ${N}`, nuc: `<span class="ar-nuclido"><span class="ar-nuclido__az"><span>${Z + N}</span><span>${Z}</span></span>${NOM[Z][0]}</span>` }),
  todos: () => [{ Z: 8, N: 10 }],
  guion: { de: () => 0, pone: v => { const [Z, N] = SERIE[Math.round(v)]; return { Z, N, ya: false }; }, pasos: [[0, 0, 1500], [1, 100, 2000], [2, 100, 2200], [3, 100, 0]] }
});

/* ---------- Isótopos: los mismos protones ---------- */
const isotopo = con({ k: 0, mas: 0 }, { k: 1 }, {
  caja: () => [0, 0, 300, 250],
  arma: (capa, { mas }) => {
    const bola = bolitas(capa), r = 25, g = grupo(capa, mas ? 138 : 150, 125), B = nucleo(bola, g, 6, 6, r), E = [];
    // los que llegan se acomodan por fuera, donde tocan a los demás
    for (const a of mas ? [-.42, .5] : []) { let q = 7; while (q > 2 && [...B.map(b => [b.x / r, b.y / r]), ...E.map(e => e.p)].every(([x, y]) => Math.hypot(q * Math.cos(a) - x, q * Math.sin(a) - y) > 1.8)) q -= .02; const p = [q * Math.cos(a), q * Math.sin(a)]; E.push({ p, a, b: bola(g, 'n', 0, 0, r), o: circulo(g, 0, 0, r + 3.5, 'ar-extra') }); }
    return { pinta: ({ k }) => E.forEach(({ p, a, b, o }, i) => { const u = va(k, i * .3, .7 + i * .3), x = p[0] * r + (1 - u) * 170 * Math.cos(a), y = p[1] * r + (1 - u) * 60 * Math.sin(a); mueve(b, x, y, r); claro(b, entre(u, 0, .15)); pon(o, { cx: r1(x), cy: r1(y) }); claro(o, entre(u, .9, 1)); }) };
  },
  guion: { de: () => 0, pone: v => ({ k: v }), pasos: [[0, 0, 1000], [1, 2600, 0]] }
});

/* ---------- Baja y emite; sube y absorbe ---------- */
const salta = con({ que: 'baja', t: 0 }, { t: 2.4 }, {
  caja: () => [0, 0, 420, 250],
  arma: (capa, { que }) => {
    const X = 126, Y = 125, R = 116, O = n => R * n * n / 9, baja = que === 'baja', T = 6.4, tj = baja ? 1.6 : 3.2, w3 = .85, w2 = w3 * 27 / 8, L = 118, v = 92;
    for (const n of [1, 2, 3]) circulo(capa, X, Y, r1(O(n)), 'ar-orbita ar-orbita--firme'); circulo(capa, X, Y, 6, 'ar-puntito'); for (const n of [3, 2]) rotulo(capa, X, Y - O(n) + 35, String(n), 'tz-t');
    const w = traza(capa, '', 'ar-foton', { style: `stroke:${tono(656)}` }), p = flecha(capa, 'ar-foton-punta', 13), e = electron(capa, 12), sombra = electron(capa, 12); p.g.style.color = tono(656);
    return {
      pinta: ({ t }) => {
        const ya = t >= tj, n = ya === baja ? 2 : 3, a = (n === 2 ? w2 : w3) * (t - tj), sale = entre(t, T - .5, T), llega = entre(t, 0, .5); lleva(e, X + O(n) * Math.cos(a), Y + O(n) * Math.sin(a)); claro(e, Math.min(llega, 1 - sale)); const m = baja ? 3 : 2; lleva(sombra, X + O(m), Y); claro(sombra, ya ? .35 * (1 - entre(t, tj, tj + .7)) : 0);
        const s = t - tj, nace = X + O(2) + 14, x0 = nace - L + v * Math.abs(s), si = baja ? s > 0 : s < 0, o = 1 - entre(x0 + L, 400, 470); claro(w, si ? o : 0); claro(p.g, si && (baja || x0 > nace) ? o : 0); if (si) { pon(w, { d: paquete(x0, x0 + L, Y, 15, 26, nace) }); baja ? p(x0 + L - 4, Y, x0 + L + 12, Y) : p(x0 + 4, Y, x0 - 12, Y); }
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % T })
    };
  }
});

/* ---------- Los espectros ---------- */
const GAS = [['luz blanca', null], ['hidrógeno', [656.3, 486.1, 434, 410.2]], ['helio', [706.5, 667.8, 587.6, 501.6, 492.2, 471.3, 447.1]], ['sodio', [589, 589.6]], ['mercurio', [579.1, 577, 546.1, 435.8, 404.7]]];
const EP = { tele: { X: 126, W: 746, a: 32, g: 9, k: '' }, lee: { X: 112, W: 520, a: 30, g: 11, k: 'fg-t--chico' }, cel: { X: 0, W: 400, a: 34, g: 34, k: '' } }, NM0 = 395, NM1 = 715;
const espectros = {
  inicio: { l: 656 },
  caja: modo => { const m = EP[modo]; return [0, 0, m.X + m.W + 8, 5 * (m.a + m.g) + (modo === 'cel' ? 56 : 26)]; },
  arma: (capa, e0, modo) => {
    const m = EP[modo], px = l => m.X + (l - NM0) / (NM1 - NM0) * m.W, cel = modo === 'cel', yF = 5 * (m.a + m.g) - (cel ? 0 : m.g) + (cel ? 0 : 0), id = unico('ar-iris'), G = crea('linearGradient', { id }, crea('defs', {}, capa)); for (let i = 0; i <= 24; i++) crea('stop', { offset: i / 24, 'stop-color': tono(NM0 + (NM1 - NM0) * i / 24) }, G);
    GAS.forEach(([s, L], i) => { const y = i * (m.a + m.g) + (cel ? 26 : 0); recta(capa, m.X, y, m.W, m.a, L ? 'ar-negro' : 'ar-tira', L ? {} : { fill: `url(#${id})` }); cel ? rotulo(capa, 0, y - 7, s, m.k, der) : rotulo(capa, m.X - 14, y + m.a / 2 + 7, s, m.k, izq); for (const l of L || []) { recta(capa, r1(px(l) - 4.5), y, 9, m.a, 'ar-halo', { fill: tono(l) }); recta(capa, r1(px(l) - 1.6), y, 3.2, m.a, 'ar-tira', { fill: tono(l) }); } });
    for (const l of [400, 500, 600, 700]) { linea(capa, px(l), yF, px(l), yF + 7, 'fg-eje'); rotulo(capa, px(l), yF + 28, l === 700 ? '700 nm' : String(l), 'fg-t--num', cel && l === 700 ? { 'text-anchor': 'end', x: 400 } : cel && l === 400 ? { 'text-anchor': 'start', x: 0 } : {}); }
    return { pinta() {} };
  }
};

/* ---------- Los niveles se acercan a 0 ---------- */
const LI = { X0: 96, X1: 384, Y0: 40, H: 250, YT: 388, M: 20 };
const limite = con({ v: 1 }, { v: 4 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X0, X1, Y0, H, YT, M } = LI, id = unico('ar-corte'); recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, 0, 400, 346); const g = crea('g', { 'clip-path': `url(#${id})` }, capa), L = Array.from({ length: 160 }, () => linea(g, X0, 0, X1, 0, 'ar-nivel')), N = Array.from({ length: 10 }, () => rotulo(g, X0 - 12, 0, '', 'tz-t', izq)), este = linea(g, X0, 0, X1, 0, 'ar-nivel ar-nivel--este'), e = electron(g, 11);
    linea(capa, X0, Y0, X1, Y0, 'fg-linea fg-linea--punteada'); rotulo(capa, X0 - 12, Y0 + 7, '0', '', izq); linea(capa, X0, YT, X1, YT, 'ar-riel');
    return {
      pinta: ({ v }) => {
        const n = Math.round(v), y = m => Y0 + H * (v / m) ** 2; L.forEach((l, i) => { const q = y(i + 1), si = q < 352 && q > Y0 + .5; ver(l, si); if (si) { pon(l, { y1: r1(q), y2: r1(q) }); pon(l, { opacity: i + 1 > v * 4 ? .45 : null }); } });
        const van = []; for (const p of [1, -1]) { let ant = y(n); for (let m = n + (p < 0 ? -1 : 0); m > 0 && m < n + 60; m += p) { const q = y(m); if (q > 342 || q < Y0 + 26) { if (m !== n) break; } else if (m === n || Math.abs(q - ant) > 23) { ant = q; van.push([m, q]); } } } N.forEach((t, i) => { ver(t, i < van.length); if (i < van.length) { escribe(t, `n = ${van[i][0]}`); pon(t, { y: r1(van[i][1] + 7) }); } });
        pon(este, { y1: r1(y(n)), y2: r1(y(n)) }); lleva(e, (X0 + X1) / 2, y(n));
      },
      asas: [{ nombre: 'El nivel', en: ({ v }) => [X0 + (X1 - X0) * (v - 1) / (M - 1), YT], dicho: ({ v }) => `nivel ${Math.round(v)}: menos ${num(13.6 / Math.round(v) ** 2, 2)} electronvolts`, mueve: (e, x) => ({ v: r2(1 + (M - 1) * clamp((x - X0) / (X1 - X0), 0, 1)) }), suelta: e => ({ v: Math.round(e.v) }), pasa: (e, d) => ({ v: clamp(Math.round(e.v) + d, 1, M) }) }]
    };
  },
  dice: ({ v }) => { const n = Math.round(v), q = 13.6 / (n * n), d = q < .1 ? 3 : 2, t = Math.abs(q * 10 ** d - Math.round(q * 10 ** d)) < 1e-9; return { e: `E<sub>${n}</sub>&nbsp;${t ? '=' : '≈'}&nbsp;−${q.toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '')}&nbsp;eV` }; },
  todos: () => [{ v: 14 }],
  guion: { de: () => 1, pone: v => ({ v }), pasos: [[1, 0, 1500], [2, 1500, 700], [3, 1200, 600], [12, 7000, 0]] }
});

/* ---------- Quiénes la descubrieron ---------- */
const DE = { tele: { w: 293, ph: 182, a: 212, b: 240, H: 250, n: 3, k: '' }, lee: { w: 213, ph: 184, a: 212, b: 236, H: 266, n: 3, k: 'fg-t--chico' }, cel: { w: 200, ph: 172, a: 202, b: 228, H: 262, n: 2, k: '' } };
const descubren = {
  inicio: {},
  caja: modo => { const m = DE[modo]; return modo === 'cel' ? [0, 0, 400, 2 * m.H + 16] : [0, 0, 3 * m.w, m.H]; },
  arma: (capa, e, modo) => {
    const m = DE[modo], cel = modo === 'cel', c2 = modo === 'lee' ? 'fg-t--chico' : 'tz-t';
    [['becquerel', 'Henri Becquerel', '1896: con uranio'], ['marie-curie', 'Marie Curie'], ['pierre-curie', 'Pierre Curie']].forEach(([img, quien, que], i) => {
      const g = cel ? grupo(capa, i ? (i - .5) * 200 : 200, i ? m.H + 16 : 0) : grupo(capa, (i + .5) * m.w), [W, H] = IL['atomo-' + img].de, w = m.ph * W / H; ilustra(g, 'atomo-' + img, -w / 2, 0, w); rotulo(g, 0, m.a, quien, m.k); if (que) rotulo(g, 0, m.b, que, c2);
    });
    rotulo(capa, cel ? 200 : 2 * m.w, (cel ? m.H + 16 : 0) + m.b, '1898: el polonio y el radio', c2);
    return { pinta() {} };
  }
};

/* ---------- Las tres radiaciones y lo que las detiene ---------- */
const RA = { tele: { W: 880, H: 274, X: 232, p: 392, a: 548, l: 716, L: 164, A: 14, y: [72, 150, 228], b: [32, 272], n: 26, t: 0 }, lee: { W: 640, H: 300, X: 150, p: 268, a: 384, l: 500, L: 140, A: 12, y: [80, 164, 248], b: [32, 300], n: 21, t: 1 }, cel: { W: 400, H: 330, X: 22, p: 118, a: 196, l: 282, L: 116, A: 10, y: [96, 194, 292], b: [30, 326], n: 18, t: 2 } };
const RR = [{ s: 'alfa', g: 'α', z: 'Z − 2, A − 4', cada: 2.1, v: 74 }, { s: 'beta', g: 'β', z: 'Z + 1, A igual', cada: 1.5, v: 168 }, { s: 'gamma', g: 'γ', z: 'Z y A iguales', cada: 1.05, v: 210 }];
const radiaciones = con({ t: 0 }, { t: 4.6 }, {
  caja: modo => { const m = RA[modo]; return [0, 0, m.W, m.H]; },
  arma: (capa, e0, modo) => {
    const m = RA[modo], bola = bolitas(capa), z = azar(23), hondo = Array.from({ length: 24 }, () => { let d; do d = -Math.log(z() + 1e-9) * m.L * .34; while (d > m.L - 6); return d; }), kr = m.t === 1 ? 'fg-t--chico' : '';
    const N = m.y.map(y => { const g = grupo(capa); pesado(bola, g, 88, 226, m.n, 5); return { g, y }; });
    if (m.t < 2) RR.forEach((r, i) => { rotulo(capa, 0, m.y[i] - 4, `${r.s} (${r.g})`, kr, der); rotulo(capa, 0, m.y[i] + (m.t ? 19 : 24), r.z, m.t ? 'fg-t--num' : 'tz-t', der); }); else RR.forEach((r, i) => rotulo(capa, 0, m.y[i] - 28, r.s, '', der));
    recta(capa, m.p, m.b[0], 3.4, m.b[1] - m.b[0], 'ar-papel'); recta(capa, m.a, m.b[0], m.A, m.b[1] - m.b[0], 'ar-aluminio'); recta(capa, m.l, m.b[0], m.L, m.b[1] - m.b[0], 'ar-plomo');
    for (const [x, s] of [[m.p + 2, 'papel'], [m.a + m.A / 2, 'aluminio'], [m.l + m.L / 2, 'plomo']]) rotulo(capa, x, m.b[0] - 12, s, m.t === 1 ? 'fg-t--chico' : 'tz-t');
    const x0 = m.X + m.n + 6, F = RR.map((r, i) => Array.from({ length: 6 }, () => { const g = grupo(capa); if (i === 0) nucleo(bola, g, 2, 2, m.n * .3); else if (i === 1) electron(g, m.n * .34); else traza(g, paquete(-26, 26, 0, 10, 8.6), 'ar-foton ar-foton--gamma'); return g; }));
    return {
      pinta: ({ t }) => {
        N.forEach(({ g, y }, i) => lleva(g, m.X + .8 * Math.sin(31 * t + i), y + .8 * Math.cos(27 * t + 2 * i)));
        RR.forEach((r, i) => { const kf = Math.floor(t / r.cada); F[i].forEach((g, j) => { const k = kf - j, s = t - k * r.cada, tope = i === 0 ? m.p - m.n * .5 : i === 1 ? m.a + m.A * (.35 + .4 * hondo[(k % 24 + 24) % 24] / m.L) : m.l + 6 + hondo[(k % 24 + 24) % 24], x = x0 + s * r.v, d = (tope - x0) / r.v, q = s - d; if (k < 0) return ver(g, false); claro(g, q < 0 ? entre(s, 0, .15) : i === 0 ? 1 - entre(q, .5, 1.1) : 1 - entre(q, 0, i === 1 ? .5 : .16)); lleva(g, Math.min(x, tope), m.y[i], i === 0 ? s * 30 : 0); }); });
      },
      corre: ({ t }, seg) => ({ t: t + seg })
    };
  }
});

/* ---------- En cada vida media, la mitad: los mismos 256 ---------- */
const MI = { tele: { n: 4, w: 220, L: 196, r: 4.6, H: 296, k: '' }, lee: { n: 4, w: 160, L: 142, r: 3.4, H: 222, k: 'fg-t--chico' }, cel: { n: 2, w: 200, L: 176, r: 4.2, H: 262, k: '' } };
const mitades = con({ v: 0 }, { v: 3 }, {
  caja: modo => { const m = MI[modo]; return [0, 0, m.n * m.w, m.H * 4 / m.n + (m.n === 2 ? 14 : 0)]; },
  arma: (capa, e, modo) => {
    const m = MI[modo], G = ['80 g', '40 g', '20 g', '10 g'].map((s, i) => { const g = grupo(capa, (i % m.n) * m.w + (m.w - m.L) / 2, Math.floor(i / m.n) * (m.H + 14)); const f = rejilla(g, 0, 0, m.L / LADO, m.r); rotulo(g, m.L / 2, m.L + (modo === 'lee' ? 27 : 33), s, 'fg-t--acento' + (modo === 'lee' ? '' : ' ar-t--grande')); rotulo(g, m.L / 2, m.L + (modo === 'lee' ? 52 : 64), ['al principio', 'una vida media', 'dos', 'tres'][i], modo === 'lee' ? 'fg-t--chico' : 'tz-t'); return { g, f }; });
    return { pinta: ({ v }) => G.forEach(({ g, f }, i) => { f(Math.min(i, v)); claro(g, i ? entre(v, i - 1, i - .9) : 1); }) };
  },
  guion: { de: () => 0, pone: v => ({ v }), pasos: [[0, 0, 1300], [1, 2600, 900], [2, 2400, 800], [3, 2200, 0]] }
});

/* ---------- Una ilustración, sola ---------- */
const ilustracion = {
  inicio: { img: '', caja: [0, 0, 300, 250], fijo: true },
  caja: (modo, e) => e.caja,
  arma: (capa, e) => { const [x, y, w, h] = e.caja; foto(capa, e.img, x, y, w, h, !!e.abajo); return { pinta() {} }; }
};

/* ---------- Cuatro maneras de detectarla ---------- */
const aparatos = {
  geiger: (p, a) => {
    const I = foto(p, 'atomo-geiger', 0, 0, 230, 200), c = I.en(I0('atomo-geiger').cara), R = I0('atomo-geiger').radio * I.k, y0 = c[1] + R * .5, tubo = I.en(I0('atomo-geiger').tubo), z = azar(31), ang = v => (-58 + 116 * v) * Math.PI / 180; let d = '';
    for (let i = 0; i <= 10; i++) { const q = ang(i / 10), r = R * 1.12, r0 = r - (i % 5 ? 5 : 9); d += `M${r1(c[0] + r0 * Math.sin(q))} ${r1(y0 - r0 * Math.cos(q))}L${r1(c[0] + r * Math.sin(q))} ${r1(y0 - r * Math.cos(q))}`; } traza(p, d, 'ar-esfera');
    const n = linea(p, c[0], y0, c[0], y0 - R * 1.02, 'ar-aguja'); circulo(p, c[0], y0, 3.6, 'ar-eje');
    // llegan al azar, unas 3 por segundo; la aguja sube con cada una y baja sola
    const L = []; let s = .4; while (s < 12) { L.push(s); s += -Math.log(z() + 1e-9) / 3; } const clic = traza(p, `M${r1(tubo[0] - 22)} ${r1(tubo[1] + 4)}a23 23 0 0 0 14 17M${r1(tubo[0] + 22)} ${r1(tubo[1] + 4)}a23 23 0 0 1 -14 17`, 'ar-clic');
    return t => { const u = t % 12; let v = .08 + .05 * Math.sin(t * 9), k = 9; for (const q of L) for (const w of [u - q, u - q + 12]) if (w >= 0) { v += .2 * Math.exp(-w / .75); k = Math.min(k, w); } const q = ang(clamp(v, 0, .97)); pon(n, { x2: r1(c[0] + R * 1.02 * Math.sin(q)), y2: r1(y0 - R * 1.02 * Math.cos(q)) }); claro(clic, 1 - entre(k, .04, .16)); };
  },
  niebla: p => {
    const I = foto(p, 'atomo-camara-niebla', 0, 24, 230, 180), F = I0('atomo-camara-niebla').fondo.map(I.en), id = unico('ar-piso'), z = azar(58), en = (u, v) => { const a = [mezcla(F[0][0], F[1][0], u), mezcla(F[0][1], F[1][1], u)], b = [mezcla(F[3][0], F[2][0], u), mezcla(F[3][1], F[2][1], u)]; return [mezcla(a[0], b[0], v), mezcla(a[1], b[1], v)]; };
    traza(crea('clipPath', { id }, crea('defs', {}, p)), camino(...F) + 'Z'); const g = crea('g', { 'clip-path': `url(#${id})` }, p), T = 11;
    // las alfa dejan estelas cortas, rectas y gruesas; las beta, largas, delgadas y quebradas. Se forman de golpe y se deshacen despacio
    const L = Array.from({ length: 15 }, (_, i) => { const alfa = i % 5 < 3, a = z() * TAU, u = .15 + .7 * z(), v = .2 + .6 * z(), P = [[u, v]], n = alfa ? 5 : 26, l = alfa ? .2 + .06 * z() : .75; let q = a; for (let k = 1; k <= n; k++) { const [x, y] = P[k - 1]; if (!alfa) q += (z() - .5) * .75; P.push([x + Math.cos(q) * l / n, y + Math.sin(q) * l / n * 1.9]); } return { e: traza(g, camino(...P.map(([x, y]) => en(x, y))), 'ar-estela-niebla', { 'stroke-width': alfa ? 3.4 : 1.2 }), t0: i * T / 15 + z() * .5 }; });
    return t => L.forEach(({ e, t0 }) => { const s = ((t - t0) % T + T) % T; claro(e, entre(s, 0, .12) * (1 - entre(s, .9, 3.4))); });
  },
  dosimetro: p => { const I = foto(p, 'atomo-dosimetro', 0, 0, 230, 204), [x, y] = I.en([167.5, 242.5]), [x1, y1] = I.en([244.5, 333.5]), v = recta(p, r1(x), r1(y), r1(x1 - x), r1(y1 - y), 'ar-velo', { rx: 2 }); return t => { const u = t % 11; claro(v, .86 * entre(u, .8, 7) * (1 - entre(u, 10.2, 11))); }; },
  placa: p => { const I = foto(p, 'atomo-placa-velada', 0, 0, 230, 204), L = [[190, 124, 150, 104], [214, 332, 152, 118]].map(([a, b, w, h]) => { const [x, y] = I.en([a, b]), id = unico('ar-limpia'), g = crea('radialGradient', { id }, p); for (const [o, k] of [[0, 1], [.82, 1], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#b1ada6', 'stop-opacity': k }, g); return crea('ellipse', { cx: r1(x), cy: r1(y), rx: r1(w * I.k), ry: r1(h * I.k), class: 'ar-res', fill: `url(#${id})` }, p); }); return t => { const u = t % 11; L.forEach(e => claro(e, 1 - entre(u, .8, 7.5) + entre(u, 10.2, 11))); }; }
};
const I0 = n => IL[n];
const aparato = con({ cual: 'geiger', t: 0 }, { t: 7.4 }, {
  caja: () => [0, 0, 230, 208],
  arma: (capa, { cual }) => { const f = aparatos[cual](capa); return { pinta: ({ t }) => f(t), corre: ({ t }, seg) => ({ t: t + seg }) }; }
});

/* ---------- La fisión: un neutrón, y luego tres, y luego nueve ---------- */
// Cada núcleo, con su volumen a escala: el radio crece como la raíz cúbica de A. El neutrón que llega es lento; los que
// salen, rápidos, y cada uno le pega a su uranio cuando recorrió la distancia.
const FI = { T: 9.8, R: 40, V: 150, V0: 42, U: [[130, 208], [410, 78], [410, 208], [410, 338]], G: [.35, .5, .65, .4], T1: 1.9, D: .85 };
const fision = con({ t: 0 }, { t: 5.9 }, {
  caja: () => [0, 0, 560, 412],
  arma: capa => {
    const { T, R, V, V0, U, G, T1, D } = FI, [X, Y] = U[0], bola = bolitas(capa), rA = A => R * (A / 235) ** (1 / 3), luz = U.map(() => resplandor(capa, 84, 'ar-energia')), rn = R / (235 / .66) ** (1 / 3) * 1.35;
    const hacia = U.slice(1).map(([x, y]) => ({ a: Math.atan2(y - Y, x - X), d: Math.hypot(x - X, y - Y) - R }));
    const piezas = U.map(([x, y], i) => { const u = grupo(capa), ba = grupo(capa), kr = grupo(capa); pesado(bola, u, 92, 235, R, 5 + i); pesado(bola, ba, 56, 141, rA(141), 15 + i); pesado(bola, kr, 36, 92, rA(92), 25 + i); return { u, ba, kr, x, y, gi: G[i], t0: i ? T1 + D + hacia[i - 1].d / V : T1 }; });
    const N0 = bola(capa, 'n', 0, 0, rn), N = piezas.map((q, i) => (i ? [-.24, .02, .27] : hacia.map(h => h.a)).map(a => ({ a, b: bola(capa, 'n', 0, 0, rn) })));
    const n1 = rotulo(capa, 0, Y - 24, 'neutrón', 'tz-t', der), n2 = rotulo(capa, X, Y + R + 32, 'uranio‐235', ''), n3 = rotulo(capa, 0, 0, 'bario‐141', 'tz-t'), n4 = rotulo(capa, 0, 0, 'kriptón‐92', 'tz-t');
    return {
      pinta: ({ t }) => {
        const fin = 1 - entre(t, T - 1.1, T - .5), otra = entre(t, T - .45, T), x0 = X - R - rn - (T1 - (otra ? 0 : t)) * V0; mueve(N0, x0, Y, rn); claro(N0, otra || (t < T1 + .06 ? 1 : 0)); claro(n1, otra || 1 - entre(t, T1 - .3, T1)); claro(n2, otra || 1 - entre(t, T1 + D - .3, T1 + D));
        piezas.forEach((q, i) => {
          const s = otra ? -1 : t - q.t0, k = va(s, 0, D), p = s - D, late = s > 0 && p < 0 ? 1 + .32 * k + .05 * Math.sin(18 * s) : 1, c = Math.cos(q.gi), n = Math.sin(q.gi), g = q.gi * 180 / Math.PI + 90, sep = p < 0 ? 0 : (62 + 120 * (1 - Math.exp(-p / .8))) * (i ? .5 : 1), u = p < 0;
          pon(q.u, { transform: `translate(${q.x} ${q.y}) rotate(${r1(g)}) scale(${r2(late)} ${r2(1 / Math.sqrt(late))})` }); claro(q.u, u ? otra || 1 : 0);
          // el más ligero sale más rápido: 141 contra 92
          const da = sep * 92 / 233, db = sep * 141 / 233; lleva(q.ba, q.x - n * da, q.y + c * da, p * 14); lleva(q.kr, q.x + n * db, q.y - c * db, p * -20); for (const f of [q.ba, q.kr]) claro(f, u ? 0 : fin);
          lleva(luz[i], q.x, q.y); claro(luz[i], p > -.1 ? entre(p, -.1, .08) * (1 - .82 * entre(p, .1, 1.5)) * fin : 0);
          N[i].forEach(({ a, b }, j) => { const d = p * V, x = q.x + d * Math.cos(a), y = q.y + d * Math.sin(a); claro(b, p > 0 && (i || d < hacia[j].d) ? fin * (1 - entre(x, 520, 552)) : 0); if (p > 0) mueve(b, x, y, rn); });
          if (!i) { const o = va(p, .5, 1) * fin; claro(n3, o); claro(n4, o); pon(n3, { x: r1(q.x - n * da), y: r1(q.y + c * da + rA(141) + 26) }); pon(n4, { x: r1(q.x + n * db), y: r1(q.y - c * db - rA(92) - 12) }); }
        });
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % T })
    };
  }
});

/* ---------- La fusión, en el centro del Sol ---------- */
// Cuatro protones acaban en un núcleo de helio: en el camino, dos se vuelven neutrones.
const fusion = con({ t: 0 }, { t: 5 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const X = 200, Y = 206, RL = 122, T = 8, r = 24; foto(capa, 'luz-sol', 2, 8, 396, 396); circulo(capa, X, Y, RL, 'ar-lupa'); const id = unico('ar-lente'); circulo(crea('clipPath', { id }, crea('defs', {}, capa)), X, Y, RL - 2);
    const v = crea('g', { 'clip-path': `url(#${id})` }, capa), luz = resplandor(v, 118, 'ar-energia'), bola = bolitas(capa), S = junta(4).map(([x, y]) => [x * r, y * r]), DE4 = [[-74, -50], [74, -50], [-80, 22], [80, 22]], B = S.map(([x, y], i) => ({ x, y, a: i, p: bola(v, 'p', 0, 0, r), n: i % 2 ? bola(v, 'n', 0, 0, r) : null }));
    // cada uno sale del lugar que le queda más cerca, sin cruzarse con otro
    { const libres = [...DE4], orden = [...B].sort((a, b) => a.y - b.y); [orden.slice(0, 2), orden.slice(2)].forEach((par, f) => par.sort((a, b) => a.x - b.x).forEach((b, j) => { b.de = libres[2 * f + j]; })); }
    lleva(luz, X, Y);
    const s1 = rotulo(capa, X, Y + 88, '4 protones', 'tz-t'), s2 = rotulo(capa, X, Y + 88, 'helio‐4', 'tz-t');
    return {
      pinta: ({ t }) => {
        const otra = entre(t, T - .45, T), k = otra ? 0 : va(t, .9, 3.3), fin = 1 - entre(t, T - 1.1, T - .5), c = otra ? 0 : va(t, 3.2, 3.7), d = (1 - k) ** 1.4; claro(v, otra || fin);
        B.forEach(b => { const x = X + mezcla(b.x, b.de[0], d) + (k < 1 ? 1.4 * Math.sin(17 * t + b.a * 3) : 0), y = Y + mezcla(b.y, b.de[1], d) + (k < 1 ? 1.4 * Math.cos(15 * t + b.a) : 0); mueve(b.p, x, y, r); if (b.n) { mueve(b.n, x, y, r); claro(b.n, c); } });
        claro(luz, otra ? 0 : entre(t, 3.15, 3.4) * (1 - .55 * entre(t, 3.5, 5.2))); claro(s1, otra || 1 - va(t, 2.7, 3.2)); claro(s2, otra ? 0 : va(t, 3.5, 4) * fin);
      },
      corre: ({ t }, seg) => ({ t: (t + seg) % T })
    };
  }
});

/* ---------- Protegerse: la distancia y el blindaje ---------- */
const PR = { tele: { W: 880, M: 125, H: 214, k: '', lado: true }, lee: { W: 640, M: 108, H: 236, k: 'fg-t--chico' }, cel: { W: 400, M: 66, H: 200, k: '' } }, PX = 62, dosis = ({ d, m }) => (m > .97 ? .06 : 1) / (d * d);
const protege = con({ d: 1, m: 0, t: 1 }, { d: 2 }, {
  caja: modo => { const o = PR[modo]; return [0, 0, o.W, o.H + 40]; },
  arma: (capa, e0, modo) => {
    const o = PR[modo], S = o.H, alto = 1.65 * o.M, X = modo === 'cel' ? 30 : PX, px = d => X + d * o.M, yF = S - alto * .62, n = 96, kr = Math.max(.7, o.M / 125), z = azar(19), c2 = modo === 'lee' ? 'fg-t--chico' : 'tz-t';
    linea(capa, 0, S, o.W, S, 'fg-eje'); for (let i = 1; i <= 6 && px(i) < o.W - 10; i++) { linea(capa, px(i), S, px(i), S + 8, 'fg-eje'); rotulo(capa, px(i), S + 32, `${i} m`, c2); }
    const rayos = Array.from({ length: n }, (_, i) => ({ e: traza(capa, paquete(-14 * kr, 14 * kr, 0, 5.5 * kr, 5.6 * kr), 'ar-foton ar-foton--gamma ar-foton--lejos'), a: (i * .618 % 1) * TAU, f: z() })), fu = grupo(capa, X, yF); recta(fu, -13, 4, 26, S - yF - 4, 'ar-plomo', { rx: 2 }); circulo(fu, 0, 0, 13, 'ar-trebol'); for (const a of [-90, 30, 150]) { const q = (a - 30) * Math.PI / 180, w = (a + 30) * Math.PI / 180; traza(fu, `M${r1(3.4 * Math.cos(q))} ${r1(3.4 * Math.sin(q))}L${r1(11 * Math.cos(q))} ${r1(11 * Math.sin(q))}A11 11 0 0 1 ${r1(11 * Math.cos(w))} ${r1(11 * Math.sin(w))}L${r1(3.4 * Math.cos(w))} ${r1(3.4 * Math.sin(w))}A3.4 3.4 0 0 0 ${r1(3.4 * Math.cos(q))} ${r1(3.4 * Math.sin(q))}`, 'ar-trebol__hoja'); } circulo(fu, 0, 0, 2.2, 'ar-trebol__hoja');
    const muro = recta(capa, px(.45), 0, .11 * o.M, alto * 1.08, 'ar-plomo', { rx: 2 }), per = grupo(capa), [W, H] = IL['atomo-radiologa'].de, wp = alto * W / H; ilustra(per, 'atomo-radiologa', -wp * .2, -alto, wp);
    const bx = o.lado ? grupo(per, wp * .78 + 18, -alto * .86) : grupo(per, 0, -alto - 16), bar = recta(bx, 0, o.lado ? 14 : -10, 0, 12, 'ar-dosis'), tx = rotulo(o.lado ? bx : capa, 0, 0, '', 'fg-t--acento', o.lado ? der : {});
    return {
      pinta: e => {
        const { d, m, t } = e, x = px(d), xm = px(.45), top = S - alto * 1.08; pon(muro, { y: r1(top - (1 - m) * 18) }); claro(muro, m); lleva(per, x, S);
        // salen parejo hacia todos lados; el que da en la persona, en el muro o en el piso, ahí se acaba
        for (const r of rayos) { const u = ((t * .34 + r.f) % 1) * o.M * 4.4, cx = Math.cos(r.a), sy = Math.sin(r.a), x1 = X + cx * u, y1 = yF + sy * u, hit = (q, y0) => { if (cx <= 0) return 1e9; const l = (q - X) / cx, y = yF + sy * l; return y > y0 && y < S ? l : 1e9; }, tope = Math.min(m > .97 ? hit(xm, top) : 1e9, hit(x, S - alto), sy > 0 ? (S - yF) / sy : 1e9), si = u > 30 && u + 14 * kr < tope && y1 > S - alto * 1.02 && x1 > 8 && x1 < o.W - 16; ver(r.e, si); if (si) lleva(r.e, x1, y1, r.a * 180 / Math.PI); }
        const q = dosis(e), L = 128 * q * (o.M / 150); pon(bar, { x: o.lado ? 0 : r1(-L / 2 + wp * .3), width: r1(Math.max(L, 1.5)) }); escribe(tx, m > .97 ? 'casi nada' : d === 1 ? 'dosis: 1' : `dosis: 1/${num(d * d, 1)}`); if (!o.lado) pon(tx, { x: r1(clamp(x + wp * .3, 60, o.W - 60)), y: r1(S - alto - 38) });
      },
      corre: ({ t }, seg) => ({ t: t + seg }),
      asas: [{ nombre: 'La distancia', clase: 'ar-asa-limpia', r: 26, zona: { x: -26, y: -alto * .55, width: 60, height: alto * 1.1 }, en: ({ d }) => [px(d), S - alto * .5], dicho: e => `a ${num(e.d)} metros, dosis ${num(dosis(e), 2)}`, mueve: (e, x) => ({ d: imana(r1(clamp((x - X) / o.M, 1, 5)), [1, 2, 3, 4, 5], .12) }), pasa: (e, d) => ({ d: r1(clamp(e.d + d * .5, 1, 5)) }) }]
    };
  },
  guion: { de: () => 0, lineal: false, pone: v => v <= 2 ? { d: r2(1 + v), m: 0 } : v <= 3 ? { d: r2(3 - 2 * (v - 2)), m: 0 } : { d: 1, m: r2(v - 3) }, pasos: [[0, 0, 2200], [1, 1500, 2000], [2, 1500, 2000], [3, 1700, 1000], [4, 1100, 0]] }
});

const PIEZAS = { estadio, emision, niveles, vida, modelos, lamina, hiperbola, partes, cuenta, isotopo, salta, espectros, limite, descubren, radiaciones, mitades, ilustracion, aparato, fision, fusion, protege };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P.final) p.va(P.final); }));
