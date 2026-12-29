/* piezas-campo-electrico-condensadores.js — los dibujos de «El campo eléctrico y los condensadores» (Física, semana 31). El motor es
   assets/js/piezas.js.

   Dos ideas mandan. El campo son flechitas que están en todo el espacio: cada una apunta hacia donde empujaría a una carga positiva, y es más
   larga y más oscura donde el campo es más fuerte. Y cada condensador es un tanque: de ancho, su capacitancia; el nivel, su voltaje, y
   adentro, su carga, un cuadrito por cada µC. Por eso Q = CV: en paralelo, los tanques tienen el mismo nivel y se suman los anchos; en serie,
   tienen los mismos cuadritos y se suman los niveles. La fuerza va del color del nivel; el campo, neutro. Nada va a ojo:
   el campo es K|Q|/r² en cada flechita, las líneas se siguen paso a paso y los tanques se dibujan con sus µF y sus volts.

   Las piezas: globo (el campo jala el pelo), adentro (un condensador desenrollado), letras, mide (10, 20 y 30 cm), carga (se carga y se
   descarga), cuenta (la fuerza sobre cada µC), prueba (la carga de prueba), tierra, solo (el campo sin otra carga), punto (la curva), cuadros
   (36, 9 y 4 líneas), comas (el punto decimal), lineas (las de dos cargas), placas, lleno y nueve (Q = CV), separa (área, distancia y
   plástico), destello (el flash), nombre (los retratos), reves e icono (serie y paralelo), paralelo, serie, producto (entre la suma), reparte
   (tres se reparten una carga), escala (¿cabe ese campo en el aire?), cual (Q o q) y ejemplo. */
import { arranca, camino, clamp, crea, escribe as escribeRecto, imana, num, piezas, pon, rotulo as rotuloRecto } from '../assets/js/piezas.js?v=20261224-celular';
import { circulo, cota as cotaRecta, electron, flecha, fr, grupo, linea, lleva, mezcla, miles, proton, r1, r2, recta, traza, trozo, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { claro, der, entre, izq, seVe, sinMovimiento, va, vuelve } from './escena.js?v=20261228';

// Las ilustraciones de esta lección y las que ya estaban en otras: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'campo-condensador': { de: [288, 748], p0: [75.5, 742.0], p1: [211.0, 742.0], cuerpo: [143.5, 487.5] },
  'campo-condensador-abierto': { de: [1092, 430] },
  'campo-camara': { de: [564, 604], flash: [289.2, 76.5] },
  'campo-pila-6v': { de: [352, 400], mas: [36.3, 3.8], menos: [176.2, 3.8], caja: [176.2, 245.7] },
  'campo-cuchilla-base': { de: [513, 151], perno: [256.0, 30.9], izq: [107.1, 30.9], der: [406.0, 30.9], pie: [256.0, 103.7], tabla: [256.0, 114.9], fondo: [256.0, 149.6] },
  'campo-cuchilla': { de: [514, 45], eje: [22.1, 22.3], mango: [382.2, 22.3] },
  'campo-gota': { de: [160, 160], centro: [79.9, 79.9], r: 79.2 },
  'campo-coulomb': { de: [426, 588] },
  'campo-llano': { de: [1038, 926], suelo: 749.7 },
  'circuitos-bateria-coche': { de: [630, 407], mas: [61.7, 1.7], menos: [569.5, 1.7] },
  'circuitos-bateria-9v': { de: [220, 388], mas: [51.0, 6.3], menos: [157.7, 1.3] },
  'induccion-faraday': { de: [426, 593] }
});

/* ---------- Las letras ----------
   Las de las cantidades van en cursiva y las de las unidades, derechas: en «V = 9 V», sólo la primera. Una letra suelta es una cantidad, a
   menos que vaya después de un número. */
function inclina(t) {
  if (!t || t.__i === t.__s || t.classList.contains('cc-cifra')) return t; t.__i = t.__s;
  for (const q of [...t.childNodes]) {
    const s = q.textContent, P = [], R = /(^|[+−·=] ?|[^\d\s] )([EFQCVqrRK])(?=$|[\s,:.])/g; if (q.getAttribute('class')) continue; let i = 0, m;
    while ((m = R.exec(s))) { const a = m.index + m[1].length; if (a > i) P.push([s.slice(i, a), null]); P.push([m[2], 'cc-i']); i = R.lastIndex = a + 1; } if (!P.length) continue; if (i < s.length) P.push([s.slice(i), null]);
    P.forEach(([z, c], j) => { const n = crea('tspan', { dy: j ? null : q.getAttribute('dy'), class: c }); n.textContent = z; t.insertBefore(n, q); }); q.remove();
  }
  return t;
}
const escribe = (t, s) => inclina(escribeRecto(t, s)), rotulo = (p, x, y, s, ...a) => escribe(rotuloRecto(p, x, y, '', ...a), s);
const cota = (p, o) => { const c = cotaRecta(p, o), t = c.g.querySelector('text'); return Object.assign((...a) => { c(...a); inclina(t); }, { g: c.g }); };

/* ---------- Lo que comparten ---------- */
const PI = Math.PI, TAU = 2 * PI, ACENTO = 'fg-t--acento', LEE = 'cc-lee', NOMBRE = 'cc-nombre', LETRA = 'cc-letra', TOMA = { r: 11 };
const cerca = (v, L) => L.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)), hasta = (v, meta, paso) => (v < meta ? Math.min(meta, v + paso) : Math.max(meta, v - paso));

/* El campo de unas cargas [en nC, x, y], con los lugares en centímetros: K|Q|/r² = 90,000 q/r², en N/C. */
const campo = (Q, x, y) => { let a = 0, b = 0; for (const [q, X, Y] of Q) { const u = x - X, v = y - Y, d = Math.hypot(u, v) || 1e-6, e = 9e4 * q / d ** 3; a += e * u; b += e * v; } return [a, b]; };

/* ---------- Las flechitas del campo ----------
   Van en seis tonos, un solo trazo por tono: así se mueven parejo aunque sean cientos. «E» da el campo en cada lugar; de «de» a «a» N/C se
   reparten los tonos y los largos, por cuántas veces crece. «libre» dice dónde no va ninguna. */
const TONOS = 6;
function aire(p, { x, y, w, h, paso = 29, L = [9, 23], de = 200, a = 12000, clase = '' }) {
  const g = grupo(p), T = Array.from({ length: TONOS }, (_, i) => traza(g, null, `cc-aire cc-aire--${i}${clase}`)), P = [], nx = Math.max(1, Math.round(w / paso)), ny = Math.max(1, Math.round(h / (paso * .9)));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) P.push([x + (i + (j % 2 ? .76 : .26)) * w / nx, y + (j + .5) * h / ny]);
  let antes = null;
  return Object.assign((E, libre, clave) => {
    if (clave != null && clave === antes) return; antes = clave; const D = T.map(() => '');
    for (const [X, Y] of P) {
      if (libre && !libre(X, Y)) continue; const [u0, v0] = E(X, Y), e = Math.hypot(u0, v0); if (!(e > de * .2)) continue;
      const k = clamp(Math.log(e / de) / Math.log(a / de), 0, 1), l = mezcla(L[0], L[1], k), u = u0 / e, v = v0 / e, H = 5 + 2.6 * k, q = 2.1 + 1.2 * k, px = X + u * l / 2, py = Y + v * l / 2, bx = px - u * H, by = py - v * H;
      D[Math.min(TONOS - 1, Math.floor(k * TONOS))] += `M${r1(X - u * l / 2)} ${r1(Y - v * l / 2)}L${r1(bx)} ${r1(by)}M${r1(px)} ${r1(py)}L${r1(bx - v * q)} ${r1(by + u * q)}L${r1(bx + v * q)} ${r1(by - u * q)}Z`;
    }
    T.forEach((t, i) => pon(t, { d: D[i] || null }));
  }, { g });
}
// Fuera de un letrero de 2a × 2b con su centro en (X, Y).
const fueraDelLetrero = (X, Y, a, b) => (x, y) => Math.abs(x - X) > a || Math.abs(y - Y) > b;
const lejosDe = (...C) => (x, y) => C.every(([X, Y, R]) => Math.hypot(x - X, y - Y) > R);

/* ---------- Las cargas ----------
   La esfera de metal de La ley de Coulomb, con un signo por cada carga. En su imagen (454 × 1000), su centro está en (228, 209) y su radio
   mide 206. Con «alto», lleva su soporte aislante hasta la mesa. */
const LUGAR = [[], [[0, 0]], [[-.38, 0], [.38, 0]], [[0, -.42], [-.4, .28], [.4, .28]], [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]], [[-.44, -.42], [.44, -.42], [0, 0], [-.44, .42], [.44, .42]], [[-.38, -.5], [.38, -.5], [-.38, 0], [.38, 0], [-.38, .5], [.38, .5]], [[-.3, -.56], [.3, -.56], [-.6, 0], [0, 0], [.6, 0], [-.3, .56], [.3, .56]], [[-.3, -.6], [.3, -.6], [-.62, -.04], [0, -.2], [.62, -.04], [0, .3], [-.42, .52], [.42, .52]]];
const pedazo = (p, y0, h0, y, h, k, x0 = 0, w0 = 454) => trozo(p, 'coulomb-esfera-soporte', [x0, y0, w0, h0, 454, 1000], (x0 - 228) * k, y, w0 * k, h);
function esfera(p, R, alto = 0) {
  const g = grupo(p), k = R / 206, b = Math.max(k * .7, .072);
  if (alto) { const y = alto - 126 * b; pedazo(g, 450, 400, 180 * k, y - 179 * k, b, 192, 72); pedazo(g, 874, 126, y, 126 * b, b); }
  pedazo(g, 0, 417, -209 * k, 417 * k, k);
  const z = traza(g, null, 'cc-signo cc-signo--sombra'), s = traza(g, null, 'cc-signo');
  return Object.assign((x, y) => lleva(g, x, y), { g, carga: q => { const n = Math.min(8, Math.round(Math.abs(q))), l = R * [0, .42, .27, .24, .23, .2, .2, .19, .19][n], d = LUGAR[n].map(([x, y]) => `M${r1(x * R - l)} ${r1(y * R)}h${r1(2 * l)}` + (q > 0 ? `M${r1(x * R)} ${r1(y * R - l)}v${r1(2 * l)}` : '')).join('') || null, w = R * (n > 1 ? .11 : .15); pon(z, { d, 'stroke-width': r1(w * 2.3) }); pon(s, { d, 'stroke-width': r1(w) }); } });
}
// El campo y la fuerza, cada uno con su flecha y su letra: el campo, neutro; la fuerza, del color del nivel.
// Llevan una orilla del color de la página: así se despegan de las flechitas.
const conOrilla = (p, c, h) => { const g = grupo(p), o = flecha(g, 'ba-orilla', h), f = flecha(g, c, h); return Object.assign((...a) => { o(...a); f(...a); }, { g }); };
const flechaE = (p, h = 14) => conOrilla(p, 'tz-flecha tz-flecha--neutra', h), flechaF = (p, h = 15) => conOrilla(p, 'tz-flecha', h);

/* El globo y la niña, los mismos de La ley de Coulomb. El globo va con su centro en (0, 0) y el nudo arriba. La niña es la misma en cuatro
   momentos: n, de 0 a 3, es cuánto se le levanta el pelo, y lo de arriba de la frente se inclina hacia donde está el globo. */
const GLOBO = [[0, 37], [-19, 32], [19, 32], [-9, 17], [11, 16], [-34, 18], [34, 17], [0, 0]];
const foto = (p, n, x, y, width, height) => crea('image', { href: `./img/coulomb-${n}.webp`, x: r2(x), y: r2(y), width: r2(width), height: r2(height) }, p);
function globo_(p, s = 1) { const G = grupo(p), g = crea('g', { transform: `scale(${s})` }, G); foto(g, 'globo', -50.6, -77.4, 101.2, 125.6); GLOBO.forEach(([x, y]) => lleva(electron(g, 8), x, y)); return (x, y) => lleva(G, x, y); }
const NI = { W: 246, H: 369, X: 120.8, Y: 208, R: 60, corte: .44 };
function nina(p, x, y, s) {
  const G = crea('g', { transform: `translate(${r1(x)} ${r1(y)}) scale(${s})` }, p), { W, H, corte } = NI, yc = corte * H;
  const N = [1, 2, 3, 4].map(i => { const g = grupo(G), parte = (q, a, h) => trozo(q, `coulomb-nina-${i}`, [0, r1(a * 1000), 667, r1(h * 1000), 667, 1000], 0, a * H, W, h * H); parte(g, corte - .003, 1.003 - corte); const alto = grupo(g); parte(alto, 0, corte); return { g, alto }; });
  const A = Array.from({ length: 8 }, (_, i) => (-152 + i * 124 / 7) * PI / 180); A.forEach(a => proton(G, NI.X + 48 * Math.cos(a), NI.Y + 48 * Math.sin(a), 8));
  return { g: G, en: [x + NI.X * s, y + NI.Y * s], R: NI.R * s, pinta: (n, lado) => { const i0 = Math.min(3, Math.floor(n)), k = n - i0; N.forEach(({ g, alto }, i) => { const o = i === i0 ? Math.min(1, 2 - 2 * k) : i === i0 + 1 ? Math.min(1, 2 * k) : 0; claro(g, o); pon(alto, { transform: `translate(0 ${r2(yc)}) skewX(${r1(-lado * 13 * [0, .4, .8, 1][i])}) translate(0 ${r2(-yc)})` }); }); } };
}

/* ---------- El tanque ----------
   kx y ky: cuánto mide un µF y un volt; «celda», los µF y los volts de cada cuadrito. (x, y) es su esquina de abajo a la izquierda, por
   dentro; C, su ancho; V, su nivel, y H, hasta dónde llegan sus paredes, en volts. */
function tanque(p, { kx, ky, celda = [1, 1], pared = 5 }) {
  const g = grupo(p), id = unico('cc-trama'), w = celda[0] * kx, h = celda[1] * ky, T = crea('pattern', { id, width: r2(w), height: r2(h), patternUnits: 'userSpaceOnUse' }, crea('defs', {}, g));
  traza(T, `M0 0H${r2(w)}V${r2(h)}H0Z`, 'cc-reja');
  const a = recta(g, 0, 0, 0, 0, 'cc-agua'), t = recta(g, 0, 0, 0, 0, 'ba-nada', { fill: `url(#${id})` }), n = linea(g, 0, 0, 0, 0, 'cc-nivel'), m = traza(g, null, 'cc-tanque', { 'stroke-width': pared });
  return Object.assign((x, y, C, V, H) => {
    const W = C * kx, h = V * ky, si = h > .6 && W > .6; for (const q of [a, t, n]) ver(q, si);
    if (si) { pon(T, { patternTransform: `translate(${r2(x)} ${r2(y)})` }); for (const q of [a, t]) pon(q, { x: r2(x), y: r2(y - h), width: r2(W), height: r2(h) }); pon(n, { x1: r2(x), x2: r2(x + W), y1: r2(y - h), y2: r2(y - h) }); }
    pon(m, { d: H ? `M${r2(x - pared / 2)} ${r2(y - H * ky)}V${r2(y + pared / 2)}H${r2(x + W + pared / 2)}V${r2(y - H * ky)}` : null });
  }, { g });
}

/* ---------- El circuito ----------
   Los electrones son puntos igual de separados que avanzan lo que se les diga: «s», en unidades del dibujo. */
const D = 22;
function hilo(p, ...P) { const d = P.length ? camino(...P) : null, c = traza(p, d, 'cc-cable'), e = traza(p, d, 'cc-electrones', { 'stroke-dasharray': `0 ${D}` }); return (s, ...Q) => { if (Q.length) for (const q of [c, e]) pon(q, { d: camino(...Q) }); pon(e, { 'stroke-dashoffset': r2(((-s % D) + D) % D) }); }; }
const cable = (p, ...P) => traza(p, camino(...P), 'cc-cable');
// El símbolo del condensador: dos placas iguales, con su centro en (x, y). «pie»: si el cable va de pie, las placas van acostadas.
function simbolo(p, x, y, { w = 40, h = 13, pie = true } = {}) { const g = grupo(p, x, y); for (const s of [-1, 1]) pie ? linea(g, -w / 2, s * h / 2, w / 2, s * h / 2, 'cc-placa') : linea(g, s * h / 2, -w / 2, s * h / 2, w / 2, 'cc-placa'); return g; }
// La pila de 6 V y las baterías de la semana 27, con su voltaje escrito en la caja y sus dos bornes arriba: el + a la izquierda.
const PILAS = { 6: ['campo-pila-6v', .62, '6v'], 9: ['circuitos-bateria-9v', .62, '9v'], 12: ['circuitos-bateria-coche', .68, 'coche'] };
function bateria(p, V, x, y, w) { const [n, c, k] = PILAS[V], { h, en } = ilustra(p, n, x, y, w); rotulo(p, x + w / 2, y + h * c + 8, `${V} V`, `cc-en-pila cc-en-pila--${k}`); return { mas: en(IL[n].mas), menos: en(IL[n].menos), h, x1: x + w }; }

/* ---------- El globo y el pelo ----------
   Los dibujos anchos miden 519 × 463: su columna completa en la tele. Aquí 10 unidades son 1 cm para el campo del globo, que jala al pelo:
   más cerca, más fuerte, con el cuadrado de la distancia. */
const CAJA = () => [0, 0, 519, 463], W = 519, H = 463;
const GA = { s: 1.087, k: 1.15, Q: -4, T: 10, lejos: [436, 104], junto: [226, 176] };
const globo = {
  inicio: { x: GA.lejos[0], y: GA.lejos[1], n: 0, t: 0, d: false },
  final: { x: GA.junto[0], y: GA.junto[1], n: 3 },
  caja: CAJA,
  arma: capa => {
    const { s, k, Q, T, lejos, junto } = GA, A = aire(capa, { x: 0, y: 0, w: W, h: H, de: 150, a: 8000 }), N = nina(capa, 0, H - NI.H * s, s), G = globo_(capa, k), [cx, cy] = N.en, toca = N.R + 48 * k;
    const jalon = (x, y) => Math.min(1, (toca / Math.hypot(x - cx, y - cy)) ** 2), nivel = q => (q < .14 ? 0 : q < .3 ? 1 : q < .54 ? 2 : 3);
    const cabe = (x, y) => { const u = x - cx, v = y - cy, d = Math.hypot(u, v) || 1, f = Math.max(d, toca * 1.06) / d; return { x: r1(clamp(cx + u * f, 62, W - 62)), y: r1(clamp(cy + v * f, 96, H - 62)) }; };
    return {
      pinta: ({ x, y, n }) => { A((X, Y) => campo([[Q, x / 10, y / 10]], X / 10, Y / 10), lejosDe([x, y, 62]), `${x} ${y}`); N.pinta(n, clamp((x - cx) / 80, -1, 1) * Math.min(1, jalon(x, y) * 1.5)); G(x, y); },
      corre: (e, seg) => {
        const c = {}; let { x, y } = e; if (!e.d) { const t = (e.t + seg) % T, u = va((1 - Math.cos(TAU * t / T)) / 2, .12, .88); x = r1(mezcla(lejos[0], junto[0], u)); y = r1(mezcla(lejos[1], junto[1], u) - 26 * Math.sin(PI * u)); Object.assign(c, { t, x, y }); }
        const m = nivel(jalon(x, y)); if (e.n !== m) c.n = r2(hasta(e.n, m, seg * 4)); return Object.keys(c).length ? c : null;
      },
      asas: [{ nombre: 'El globo', en: e => [e.x, e.y - 76 * k], ...TOMA, zona: { x: -60, y: -14, width: 120, height: 160 }, dicho: e => ['lejos: el pelo cae', 'el pelo se empieza a levantar', 'el pelo se levanta', 'cerca: el pelo se levanta hacia el globo'][Math.round(e.n)], toma: () => ({ d: true }), mueve: (e, x, y) => cabe(x, y + 76 * k), pasa: (e, z, q) => ({ d: true, ...cabe(e.x + (/Left|Right/.test(q) ? z * 18 : 0), e.y - (/Up|Down/.test(q) ? z * 18 : 0)) }) }]
    };
  }
};

/* ---------- La carga de prueba ----------
   Un círculo con su signo: el +, del color de la página; el −, lleno. Su flecha es la fuerza que siente. */
function prueba_(p, r, q) { const g = grupo(p); q > 0 ? proton(g, 0, 0, r) : electron(g, r); return (x, y, o = 1) => { claro(g, o); lleva(g, x, y); }; }
// La flecha de la fuerza crece con el campo, sin salirse: de 0 a 96 unidades.
const largoF = e => 96 * Math.min(1, (e / 6000) ** .45);
/* Una flecha con su letra junto a la punta, del lado que se le diga y siempre adentro del dibujo. */
function conLetra(p, f, s, clase) { const n = rotulo(p, 0, 0, s, `${LETRA} ${clase}`); return Object.assign((x1, y1, x2, y2, o = 1, lado = 1) => { const L = Math.hypot(x2 - x1, y2 - y1) || 1, u = (x2 - x1) / L, v = (y2 - y1) / L; f(x1, y1, x2, y2); claro(f.g, o); claro(n, L > 14 ? o : 0); pon(n, { x: r1(clamp(x2 + u * 2 - v * 24 * lado, 12, W - 12)), y: r1(clamp(y2 + v * 2 + u * 24 * lado + 10, 24, H - 6)) }); }, { n }); }

/* ---------- El campo está ahí, haya o no otra carga ---------- */
const SO = { C: [190, 214], k: 1.7, Q: -7, T: 12, en: [404, 268] };
const solo = {
  inicio: { t: 0, x: SO.en[0], y: SO.en[1], d: false },
  final: { t: 6 },
  caja: CAJA,
  arma: capa => {
    const { C, k, Q, T } = SO, A = aire(capa, { x: 0, y: 0, w: W, h: H, de: 260, a: 9000 }), G = globo_(capa, k), F = conLetra(capa, flechaF(capa), 'F', ACENTO), P = prueba_(capa, 15, 1), E = (X, Y) => campo([[Q, C[0] / 10, C[1] / 10]], X / 10, Y / 10); G(...C); A(E, lejosDe([...C, 92]));
    return {
      pinta: ({ t, x, y, d }) => { const o = d ? 1 : va(t, 3, 3.7) * (1 - va(t, 9.4, 10.1)), [a, b] = E(x, y), e = Math.hypot(a, b), L = largoF(e) * (d ? 1 : va(t, 3.6, 4.4)); P(x, y, o); F(x + a / e * 16, y + b / e * 16, x + a / e * (16 + L), y + b / e * (16 + L), o); },
      corre: (e, seg) => (e.d ? null : { t: (e.t + seg) % T }),
      asas: [{ nombre: 'La carga de prueba', en: e => (e.d || (e.t > 3 && e.t < 10.1) ? [e.x, e.y] : null), ...TOMA, clase: 'cc-asa', zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: () => 'el campo no cambia', toma: () => ({ d: true }), mueve: (e, x, y) => { const u = x - C[0], v = y - C[1], q = Math.hypot(u, v) || 1, f = Math.max(q, 146) / q; return { x: r1(clamp(C[0] + u * f, 24, W - 24)), y: r1(clamp(C[1] + v * f, 24, H - 24)) }; }, pasa: (e, z, q) => ({ d: true, x: clamp(e.x + (/Left|Right/.test(q) ? z * 16 : 0), 24, W - 24), y: clamp(e.y - (/Up|Down/.test(q) ? z * 16 : 0), 24, H - 24) }) }]
    };
  }
};

/* ---------- El campo es un vector ----------
   Dos esferas, una positiva y una negativa, y dos cargas de prueba que pasean: la positiva va con las flechitas; la negativa, al revés. */
const PR = { Q: [[4, 12.2, 13], [-4, 39.6, 33]], R: 36, T: 14 };
const prueba = {
  inicio: { t: 0, a: null, b: null },
  final: { t: 2 },
  caja: CAJA,
  arma: capa => {
    const { Q, R, T } = PR, E = (X, Y) => campo(Q, X / 10, Y / 10), A = aire(capa, { x: 0, y: 0, w: W, h: H, de: 260, a: 9000 }); A(E, lejosDe(...Q.map(([, x, y]) => [x * 10, y * 10, R + 11])));
    Q.forEach(([q, x, y]) => { const S = esfera(capa, R); S(x * 10, y * 10); S.carga(q); }); const F = [1, -1].map(q => ({ q, f: conLetra(capa, flechaF(capa), 'F', ACENTO), c: prueba_(capa, 15, q) }));
    const pasea = [t => [292 + 74 * Math.cos(TAU * t / T - 2.2), 118 + 58 * Math.sin(TAU * t / T - 2.2)], t => [214 - 78 * Math.cos(TAU * t / T - .6), 350 + 52 * Math.sin(TAU * t / T - .6)]], lugar = (e, i) => e[i ? 'b' : 'a'] || pasea[i](e.t);
    const cabe = (x, y) => { for (const [, X, Y] of Q) { const u = x - X * 10, v = y - Y * 10, d = Math.hypot(u, v) || 1, f = Math.max(d, R + 24) / d; x = X * 10 + u * f; y = Y * 10 + v * f; } return [r1(clamp(x, 24, W - 24)), r1(clamp(y, 24, H - 24))]; };
    return {
      // Cada letra va de su lado; si ahí la tapa la flecha o la letra de la otra carga, se pasa al otro.
      pinta: e => { const M = F.map(({ q }, i) => { const [x, y] = lugar(e, i), [a, b] = E(x, y), m = Math.hypot(a, b); return { x, y, u: q * a / m, v: q * b / m, L: 16 + largoF(m) }; }), en = ({ x, y, u, v, L }, s) => [x + u * (L + 2) - v * 24 * s, y + v * (L + 2) + u * 24 * s]; let n = null; F.forEach(({ f, c }, i) => { const { x, y, u, v, L } = M[i], o = M[1 - i], s = i ? -1 : 1, libre = l => { const [X, Y] = en(M[i], l); return fueraDe(o.x, o.y, o.x + o.u * o.L, o.y + o.v * o.L, 28)(X, Y) && !(n && Math.hypot(X - n[0], Y - n[1]) < 30); }, l = libre(s) || !libre(-s) ? s : -s; n = en(M[i], l); c(x, y); f(x + u * 16, y + v * 16, x + u * L, y + v * L, 1, l); }); },
      corre: ({ t, a, b }, seg) => (a && b ? null : { t: (t + seg) % T }),
      asas: [0, 1].map(i => ({ nombre: i ? 'La carga de prueba negativa' : 'La carga de prueba positiva', en: e => lugar(e, i), ...TOMA, clase: 'cc-asa', zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: () => (i ? 'la fuerza va al revés del campo' : 'la fuerza va con el campo'), mueve: (e, x, y) => ({ [i ? 'b' : 'a']: cabe(x, y) }), pasa: (e, z, q) => { const [x, y] = lugar(e, i); return { [i ? 'b' : 'a']: cabe(x + (/Left|Right/.test(q) ? z * 16 : 0), y - (/Up|Down/.test(q) ? z * 16 : 0)) }; } }))
    };
  }
};

/* ---------- El campo de la Tierra ----------
   Cerca del suelo es parejo y apunta hacia abajo. Las dos gotas flotan en el aire: la flecha es sólo la fuerza eléctrica. */
const TI = { F: 84, cielo: 352 };
const tierra = {
  inicio: { ver: '', a: [156, 128], b: [356, 262] },
  caja: CAJA,
  arma: (todo, { ver: v }) => {
    const capa = grupo(todo), { F, cielo } = TI, sola = v === 'negativa'; capa.setAttribute('class', 'cc-dia'); ilustra(capa, 'campo-llano', 0, 0, W, H); aire(capa, { x: 6, y: 4, w: W - 12, h: cielo - 4, paso: 38, L: [26, 26], de: 1, a: 100, clase: ' cc-aire--cielo' })(() => [0, 12]);
    const G = (sola ? [-1] : [1, -1]).map(q => { const g = grupo(capa); ilustra(g, 'campo-gota', -35, -35, 70); const o = flecha(capa, 'ba-orilla', 17), f = flecha(capa, 'tz-flecha', 17), s = grupo(g); q > 0 ? proton(s, 0, 0, 15) : electron(s, 15); return { q, g, o, f, n: rotulo(capa, 0, 0, 'F', `${LETRA} ${ACENTO}`, der) }; });
    const cual = q => (q > 0 ? 'a' : 'b');
    return {
      pinta: e => G.forEach(({ q, g, o, f, n }) => { const [x, y] = e[cual(q)]; lleva(g, x, y); for (const z of [o, f]) z(x, y + q * 38, x, y + q * (38 + F)); const l = sola || (q > 0 ? e.a[0] >= e.b[0] : e.b[0] > e.a[0]) ? 1 : -1; pon(n, { x: r1(x + 16 * l), y: r1(y + q * (38 + F * .62) + 8), 'text-anchor': l > 0 ? 'start' : 'end' }); }),
      asas: G.map(({ q }) => ({ nombre: q > 0 ? 'La gota positiva' : 'La gota negativa', en: e => e[cual(q)], r: 37, clase: 'cc-asa cc-asa--grande', zona: { x: -38, y: -38, width: 76, height: 76 }, dicho: () => (q > 0 ? 'la fuerza eléctrica va hacia abajo' : 'la fuerza eléctrica va hacia arriba'), mueve: (e, x, y) => ({ [cual(q)]: [r1(clamp(x, 40, W - 56)), r1(clamp(y, q > 0 ? 42 : 42 + F + 4, q > 0 ? cielo - F - 44 : cielo - 40))] }), pasa: (e, z, k) => { const [x, y] = e[cual(q)]; return { [cual(q)]: [clamp(x + (/Left|Right/.test(k) ? z * 18 : 0), 40, W - 56), clamp(y - (/Up|Down/.test(k) ? z * 18 : 0), q > 0 ? 42 : 130, q > 0 ? 224 : 312)] }; } }))
    };
  }
};

/* ---------- La fuerza sobre cada coulomb ----------
   Entre dos placas el campo es parejo: 5,000 N/C. Cada µC siente lo mismo, 0.005 N; con más µC, las flechas se suman una tras otra. Por eso
   F ÷ q siempre da lo mismo. */
const CN = { X: 112, Y: 184, S: 47, u: 62, y: 408, r: 15 };
const cuenta = {
  inicio: { n: 1, k: 1, tope: 5 },
  final: { n: 4 },
  caja: CAJA,
  arma: capa => {
    const { X, Y, S, u, y, r } = CN, y0 = 44, y1 = 330; for (const [x, s] of [[14, 1], [493, -1]]) { recta(capa, x, y0, 12, y1 - y0, 'cc-metal', { rx: 3 }); for (let i = 0; i < 6; i++) { const Y = y0 + 24 + i * 47.6, X = x + 6 + s * 21; traza(capa, s > 0 ? `M${X - 7} ${Y}h14M${X} ${Y - 7}v14` : `M${X - 7} ${Y}h14`, `cc-polo cc-polo--${s > 0 ? 'mas' : 'menos'}`); } }
    const A = aire(capa, { x: 56, y: y0 - 4, w: 407, h: y1 - y0 + 8, paso: 46, L: [21, 21], de: 1000, a: 60000 }); rotulo(capa, W / 2, 26, 'E = 5,000 N/C', LEE);
    const P = Array.from({ length: 5 }, () => ({ e: flechaF(capa, 14), g: prueba_(capa, r, 1), z: flecha(capa, 'tz-flecha', 14) })), q = rotulo(capa, X - 24, y + 8, '', LEE, izq), F = rotulo(capa, 0, 0, '', `${LEE} ${ACENTO}`, der);
    const fila = (i, n) => Y + (i - (n - 1) / 2) * S;
    return {
      pinta: ({ n, k }) => {
        const m = Math.round(n);
        A(() => [5000, 0], (a, b) => a > X + r + 2 + u + 18 || a < X - r - 14 || !P.some((_, i) => i < n - .5 && Math.abs(b - fila(i, n)) < r + 7), r1(n)); P.forEach(({ g, e, z }, i) => { const o = clamp(2 * (n - i) - 1, 0, 1), Q = fila(i, n), a = mezcla(X + r + 2, X + r + 2 + i * u, k), b = mezcla(Q, y, k); g(X, Q, o); e(X + r + 2, Q, X + r + 2 + u, Q); z(a, b, a + u - 3, b); claro(e.g, o); claro(z.g, o); });
        escribe(q, `q = ${m} µC`); escribe(F, `F = ${num(.005 * m, 3)} N`); pon(F, { x: X + r + 2, y: y + 40 }); claro(F, k); pon(q, { x: 96 });
      },
      asas: [{ nombre: 'Cuántos microcoulombs', en: ({ n }) => [X, fila(n - 1, n) + 34], ...TOMA, dicho: ({ n }) => `${Math.round(n)} microcoulombs: ${num(.005 * Math.round(n), 3)} newtons`, mueve: (e, x, Q) => ({ n: r2(imana(clamp((Q - 34 - Y) * 2 / S + 1, 1, 5), [1, 2, 3, 4, 5], .2)) }), suelta: ({ n }) => ({ n: Math.round(n) }), pasa: (e, z, k) => ({ n: clamp(Math.round(e.n) + (/Up|Down/.test(k) ? -z : z), 1, 5) }) }]
    };
  },
  guion: { de: () => 1, pone: v => ({ n: r2(v) }), pasos: [[1, 0, 1500], [2, 600, 1000], [3, 600, 1000], [4, 600, 1000], [5, 600, 1600], [3, 1000, 0]] }
};

/* ---------- La esfera y la carga de prueba ----------
   4 nC en el centro. La flecha de la fuerza va a escala: 200 unidades a 10 cm, 50 a 20 y 22 a 30, porque el campo baja con el cuadrado. Si se
   toca la carga de prueba, cambia de signo: la fuerza va al revés y el campo sigue igual. */
const fueraDe = (x1, y1, x2, y2, R) => (x, y) => { const u = x2 - x1, v = y2 - y1, l = u * u + v * v || 1, k = clamp(((x - x1) * u + (y - y1) * v) / l, 0, 1); return Math.hypot(x - x1 - k * u, y - y1 - k * v) > R; };
const ME = { X: 205, S: 7.6, Y: 178, R: 36, r: 15, mesa: 378, L: 20000, T: 16 };
function regla(p, x, y, S, n, g = 17) { recta(p, x - 12, y, n * S + 24, g + 18, 'cc-regla', { rx: 3 }); traza(p, Array.from({ length: n + 1 }, (_, i) => `M${r1(x + i * S)} ${y}v${i % 10 ? (i % 5 ? 6 : 9) : 13}`).join(''), 'cc-regla__raya'); for (let i = 0; i <= n; i += 10) rotulo(p, x + i * S, y + g + 13, i ? `${i}` : '0', 'cc-t--regla'); }
const mide = {
  inicio: { t: 0, r: 10, s: 1, d: false, z: null },
  final: { r: 20, t: 5 },
  caja: () => [0, 0, W, 423],
  arma: capa => {
    const { X, S, Y, R, r, mesa, L, T } = ME, vale = q => miles(36e4 / (+num(q)) ** 2), A = aire(capa, { x: 0, y: 0, w: W, h: mesa - 6, de: 230, a: 9000 }), E = (x, y) => campo([[4, X / S, Y / S]], x / S, y / S); linea(capa, 0, mesa, W, mesa, 'cc-mesa'); regla(capa, X, mesa + 4, S, 34);
    const G = esfera(capa, R, mesa - Y); G(X, Y); G.carga(4); const P = [1, -1].map(q => { const g = esfera(capa, r, mesa - Y); g.carga(q); return g; }), F = flechaF(capa, 17), n = rotulo(capa, 0, 0, '', LEE), f = rotulo(capa, 0, 0, 'F', `${LETRA} ${ACENTO}`);
    // Lo que hace sola: 10, 20 y 30 cm; regresa a 20 y ahí cambia de signo.
    const solo = t => { const a = va(t, 2, 3.8), b = va(t, 5.8, 7.4), c = va(t, 9.4, 10.8); return { r: r2(10 + 10 * a + 10 * b - 10 * c), s: t > 11.6 ? -1 : 1 }; };
    return {
      pinta: ({ t, r: q, s, d }) => {
        const o = d ? 1 : Math.min(entre(t, 0, .4), 1 - entre(t, T - .5, T - .05)), x = X + q * S, l = L / q ** 2, x1 = x + s * (r + 3), x2 = x1 + s * l, cambia = d ? 1 : t > 11.6 ? va(t, 11.6, 12.1) : 1 - va(t, 11.2, 11.6);
        A(E, (a, b) => lejosDe([X, Y, R + 11], [x, Y, r + 10])(a, b) && fueraDe(x1, Y, x2 + s * (l > 60 ? 0 : 30), Y, 14)(a, b) && !(b > Y && (Math.abs(a - x) < 13 || Math.abs(a - X) < 14)) && !(Math.abs(b - 106) < 22 && Math.abs(a - clamp(x, 80, W - 74)) < 78), `${q} ${s}`);
        P.forEach((g, i) => { g(x, Y); claro(g.g, (i ? s < 0 : s > 0) ? o * cambia : 0); }); F(x1, Y, x2, Y); claro(F.g, o * cambia); claro(f, o * cambia); pon(f, { x: r1(l > 60 ? (x1 + x2) / 2 : x2 + s * 14), y: r1(l > 60 ? Y - 16 : Y + 8) }); escribe(n, `E = ${vale(q)} N/C`); pon(n, { x: r1(clamp(x, 80, W - 74)), y: 114 }); claro(n, o);
      },
      corre: (e, seg) => { if (e.d) return null; const t = (e.t + seg) % T; return { t, ...solo(t) }; },
      asas: [{ nombre: 'La carga de prueba', en: ({ r: q }) => [X + q * S, Y], ...TOMA, clase: 'cc-asa', zona: { x: -34, y: -34, width: 68, height: mesa - Y + 34 }, dicho: ({ r: q, s }) => `a ${num(q)} centímetros, ${vale(q)} newtons por coulomb; la fuerza va ${s > 0 ? 'hacia afuera' : 'hacia la esfera'}`, toma: () => ({ d: true, z: null, m: 0 }), mueve: (e, x) => (e.z == null ? { z: r1(x) } : !e.m && Math.abs(x - e.z) < 5 ? null : { m: 1, r: r2(imana(clamp((x - X) / S, 10, 34), [10, 20, 30], .6)) }), suelta: e => (e.m ? null : { s: -e.s }), pasa: (e, q, k) => (/Up|Down/.test(k) ? { d: true, s: -e.s } : { d: true, r: clamp(Math.round(e.r) + q, 10, 34) }) }]
    };
  },
  dice: ({ r: q }) => ({ r: `${num(q)}&nbsp;cm`, e: `${miles(36e4 / (+num(q)) ** 2)}&nbsp;N/C` }),
  todos: () => [{ r: 33.3 }]
};

/* ---------- Las letras ----------
   Arriba, la carga que crea el campo y la que lo siente; abajo, un condensador como tanque. */
const letras = {
  inicio: { t: 0 },
  final: { t: 2 },
  caja: CAJA,
  arma: capa => {
    const X = 82, Y = 112, S = 10, A = aire(capa, { x: 0, y: 0, w: W, h: 214, de: 130, a: 9000 }), E = (x, y) => campo([[4, X / S, Y / S]], x / S, y / S), G = esfera(capa, 38); G(X, Y); G.carga(4); rotulo(capa, X, Y - 50, 'Q', LETRA);
    const e = flechaE(capa, 15), a = [398, 44], u = Math.atan2(a[1] - Y, a[0] - X); e(a[0], a[1], a[0] + 52 * Math.cos(u), a[1] + 52 * Math.sin(u)); rotulo(capa, a[0] + 70, a[1] + 1, 'E', LETRA);
    const F = flechaF(capa, 17), P = prueba_(capa, 16, 1), q = rotulo(capa, 0, 0, 'q', LETRA), f = rotulo(capa, 0, 0, 'F', `${LETRA} ${ACENTO}`), kx = 26, ky = 26, x0 = 146, y0 = 414, C = 8, T = tanque(capa, { kx, ky }), v = cota(capa, { dx: 13, letra: LETRA }), c = cota(capa, { dy: 28, letra: LETRA }), z = rotulo(capa, x0 + C * kx / 2, 0, 'Q', 'cc-en-agua'); c(x0, y0 + 16, x0 + C * kx, y0 + 16, 'C');
    return {
      pinta: ({ t }) => { const k = (1 - Math.cos(TAU * t / 9)) / 2, x = mezcla(226, 296, k), l = 92 * ((226 - X) / (x - X)) ** 2, V = mezcla(5, 3.4, k); A(E, (m, n) => lejosDe([X, Y, 50], [x, Y, 27], [x, Y - 34, 20], [a[0] + 26, a[1] - 8, 36], [a[0] + 70, a[1] - 8, 24], [X, Y - 58, 20])(m, n) && fueraDe(x, Y, x + 18 + l, Y, 14)(m, n) && lejosDe([x + 18 + l / 2, Y - 24, 18])(m, n), `${r1(x)}`); P(x, Y); F(x + 18, Y, x + 18 + l, Y); pon(q, { x: r1(x), y: Y - 26 }); pon(f, { x: r1(x + 18 + l / 2), y: Y - 16 }); T(x0, y0, C, V, 6.2); v(x0 + C * kx + 22, y0 - V * ky, x0 + C * kx + 22, y0, 'V'); pon(z, { y: r1(y0 - V * ky / 2 + 15) }); },
      corre: vuelve(9)
    };
  }
};

/* ---------- Un condensador por dentro ----------
   Dos láminas de metal con aislante entre ellas, enrolladas para que quepan. Al cargarlo, una queda positiva y la otra negativa, y entre las
   dos hay un campo. */
const AD = { T: 11, mas: [[232, 40], [288, 41], [344, 32]], menos: [[232, 99], [288, 98], [344, 90]] };
const adentro = {
  inicio: { t: 0 },
  final: { t: 5 },
  caja: CAJA,
  arma: capa => {
    ilustra(capa, 'campo-condensador-abierto', 0, 6, 400); [['aluminio', 28], ['aislante', 62], ['aluminio', 97], ['aislante', 137]].forEach(([s, y]) => rotulo(capa, 410, y, s, NOMBRE, der));
    const { en } = ilustra(capa, 'campo-condensador', 26, 196, 100), a = en(IL['campo-condensador'].p0), b = en(IL['campo-condensador'].p1), m = rotulo(capa, a[0] - 17, a[1] - 4, '+', 'cc-borne'), n = rotulo(capa, b[0] + 17, b[1] - 4, '−', 'cc-borne');
    const x0 = 206, x1 = 500, y0 = 238, y1 = 414; recta(capa, x0 + 8, y0 + 14, x1 - x0 - 16, y1 - y0 - 28, 'cc-aislante'); cable(capa, [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y0 - 26]); cable(capa, [(x0 + x1) / 2, y1], [(x0 + x1) / 2, y1 + 26]); recta(capa, x0, y0, x1 - x0, 14, 'cc-metal', { rx: 3 }); recta(capa, x0, y1 - 14, x1 - x0, 14, 'cc-metal', { rx: 3 });
    const A = aire(capa, { x: x0 + 10, y: y0 + 46, w: x1 - x0 - 20, h: y1 - y0 - 92, paso: 38, L: [24, 24], de: 1, a: 100 }); A(() => [0, 12], fueraDelLetrero((x0 + x1) / 2, (y0 + y1) / 2, 54, 24)); rotulo(capa, (x0 + x1) / 2, (y0 + y1) / 2 + 7, 'aislante', `${NOMBRE} cc-en-aislante`);
    const { mas, menos } = AD, P = [...mas.map(p => [p, 1]), ...menos.map(p => [p, -1])].map(([p, q], i) => ({ i: i % 3, z: q > 0 ? proton(capa, ...p, 9) : lleva(electron(capa, 9), ...p) })), K = Array.from({ length: 7 }, (_, i) => { const x = x0 + 26 + i * (x1 - x0 - 52) / 6; return [proton(capa, x, y0 + 28, 9), lleva(electron(capa, 9), x, y1 - 28)]; });
    return { pinta: ({ t }) => { const s = seVe(t, AD.T); P.forEach(({ i, z }) => claro(z, s * va(t, .8 + i * .5, 1.3 + i * .5))); K.forEach((q, i) => q.forEach(z => claro(z, s * va(t, 1 + i * .32, 1.4 + i * .32)))); claro(A.g, s * va(t, 1.6, 4)); for (const q of [m, n]) claro(q, s * va(t, .8, 1.6)); }, corre: vuelve(AD.T) };
  }
};

/* ---------- La curva: E contra r ----------
   Arriba, la esfera de 4 nC y un punto; abajo, la gráfica, con el mismo eje de las distancias. La flecha del campo mide lo mismo que la altura
   de su punto en la gráfica. */
const PU = { X: 66, S: 13, Y: 84, y0: 424, k: .058, R: 30 };
const punto = {
  inicio: { r: 10 },
  final: { r: 20 },
  caja: CAJA,
  arma: capa => {
    const { X, S, Y, y0, k, R } = PU, py = e => y0 - e * k, px = r => X + r * S, curva = []; for (let r = 9.6; r <= 34; r += .4) curva.push([px(r), py(36e4 / r ** 2)]);
    for (const e of [1000, 2000, 3000, 4000]) { linea(capa, X, py(e), px(34), py(e), 'fg-reja'); rotulo(capa, X - 9, py(e) + 6, miles(e), 'fg-t--num', izq); } for (const r of [10, 20, 30]) { linea(capa, px(r), y0, px(r), y0 + 6, 'fg-eje'); rotulo(capa, px(r), y0 + 25, `${r} cm`, 'fg-t--num'); }
    linea(capa, X, y0, px(34) + 6, y0, 'fg-eje'); linea(capa, X, y0, X, py(4000) - 14, 'fg-eje'); rotulo(capa, X - 4, py(4000) - 24, 'E, en N/C', 'fg-t--num', { 'text-anchor': 'start' }); traza(capa, camino(...curva), 'cc-curva');
    const g = traza(capa, null, 'cc-guia'), h = traza(capa, null, 'cc-guia'), G = esfera(capa, R); G(X, Y); G.carga(4); rotulo(capa, X, Y - R - 10, 'Q', LETRA); const c = cota(capa, { dy: -7, letra: LETRA }), F = conLetra(capa, flechaE(capa, 17), 'E', ''), p = circulo(capa, 0, 0, 7, 'fg-punto'), q = circulo(capa, 0, 0, 7, 'fg-punto'), n = rotulo(capa, 0, 0, '', LEE, der);
    return {
      pinta: ({ r }) => { const x = px(r), e = 36e4 / r ** 2, y = py(e); c(X, Y + 45, x, Y + 45, 'r'); F(x, Y, x + e * k, Y, 1, -1); pon(p, { cx: r1(x), cy: Y }); pon(q, { cx: r1(x), cy: r1(y) }); pon(g, { d: `M${r1(x)} ${Y + 76}V${r1(y - 9)}` }); pon(h, { d: `M${X} ${r1(y)}H${r1(x - 9)}` }); escribe(n, `${miles(e)} N/C`); const l = va(r, 23, 25), a = x - 102; pon(n, { x: r1(mezcla(x + 15, a, l)), y: r1(mezcla(y - 8, py(36e4 / (Math.max(a - X, 60) / S) ** 2) - 9, l)) }); },
      asas: [{ nombre: 'El punto', en: ({ r }) => [px(r), Y], ...TOMA, zona: { x: -26, y: -40, width: 52, height: 380 }, dicho: ({ r }) => `a ${num(r)} centímetros, ${miles(36e4 / r ** 2)} newtons por coulomb`, mueve: (e, x) => ({ r: r2(imana(clamp((x - X) / S, 9.6, 33), [10, 20, 30], .5)) }), pasa: (e, z) => ({ r: clamp(Math.round(e.r) + z, 10, 33) }) }]
    };
  },
  guion: { de: () => 10, pone: r => ({ r: r2(r) }), pasos: [[10, 0, 1600], [20, 2600, 1800], [30, 2400, 1800], [15, 3000, 0]] }
};

/* ---------- Treinta y seis líneas ----------
   De la carga salen líneas parejas. Un cuadro de 10 × 10 cm, a 10 cm, atrapa 36; a 20 cm, las mismas ya se repartieron en cuatro cuadros y cada
   uno atrapa 9; a 30, en nueve, y cada uno atrapa 4. Si cada una vale 100 N/C, contarlas es medir el campo. Aquí 92 unidades son 10 cm. */
const CU = { X: 34, Y: 200, U: 92, lado: 114, x: 398 };
const esq = (d, a, b) => [CU.X + CU.U * d * (1 + .42 * a), CU.Y - CU.U * d * (b + .28 * a)];
const parche = (d, a0, b0, a1, b1) => camino(esq(d, a0, b0), esq(d, a1, b0), esq(d, a1, b1), esq(d, a0, b1)) + 'Z';
// Las rayas que lo parten en cuadros de 10 × 10 cm.
const rayas = d => Array.from({ length: d - 1 }, (_, i) => { const q = (i + 1) / d - .5; return camino(esq(d, q, -.5), esq(d, q, .5)) + camino(esq(d, -.5, q), esq(d, .5, q)); }).join('');
const ANG = Array.from({ length: 6 }, (_, i) => (i + .5) / 6 - .5), CUADRO = [[1, -.5, -.5], [1.5, -.5, -1 / 6], [2, -.5, 0], [3, -1 / 6, -1 / 6]];
// La esquina del cuadro a cada distancia: siempre cae entre líneas, nunca encima de una.
const rincon = d => { const i = clamp(CUADRO.findIndex(q => q[0] >= d), 1, 3), [p, a, b] = CUADRO[i - 1], [q, u, v] = CUADRO[i], k = clamp((d - p) / (q - p), 0, 1); return [mezcla(a, u, k), mezcla(b, v, k)]; };
const cuadros = {
  inicio: o => ({ de: [1], vale: 100, d: (o.de || [1])[0], t: 0, z: false }),
  final: e => ({ t: 9, d: e.de[0] }),
  caja: CAJA,
  arma: (capa, { de, vale }) => {
    const { X, Y, lado, x } = CU, S = [3, 2, 1].map(d => traza(capa, parche(d, -.5, -.5, .5, .5) + rayas(d), 'cc-parche')).reverse(), R = traza(capa, null, 'cc-rayo'), eje = 422, px = d => X + d * CU.U; linea(capa, X, eje, px(3) + 22, eje, 'fg-eje'); [1, 2, 3].forEach(d => { linea(capa, px(d), eje - 6, px(d), eje + 6, 'fg-eje'); rotulo(capa, px(d), eje + 31, `${d}0 cm`, 'fg-t--num'); });
    const c = traza(capa, null, 'cc-parche cc-parche--uno'), P = ANG.flatMap((a, i) => ANG.map((b, j) => ({ a, b, i, j, c: circulo(capa, 0, 0, 3.6, 'cc-cruce') }))), G = esfera(capa, 19); G(X, Y); G.carga(1);
    // De frente, lo que atrapa el cuadro a cada distancia.
    const n = de.length, alto = lado + 78, V = de.map((d, i) => { const y = (H - n * alto) / 2 + i * alto + 28, g = grupo(capa, x, y), k = Math.round(6 / d), f = recta(g, 0, 0, lado, lado, 'cc-frente'); rotulo(g, lado / 2, -10, `a ${d}0 cm`, NOMBRE); const L = Array.from({ length: k * k }, (_, q) => circulo(g, (q % k + .5) * lado / k, (Math.floor(q / k) + .5) * lado / k, 4.4, 'cc-cruce cc-cruce--si')); return { d, L, f, t: rotulo(g, lado / 2, lado + 25, `${k * k} líneas`, `${LEE} ${ACENTO}`) }; });
    return {
      pinta: ({ d, t }) => {
        const k = va(t, .3, 2), s = 1 / d, [a0, b0] = rincon(d), dentro = (u, v) => u > a0 && u < a0 + s && v > b0 && v < b0 + s, D = [];
        for (const { a, b } of P) { const [m, n] = esq(.2, a, b), [o, p] = esq(.2 + 2.92 * k, a, b); D.push(`M${r1(m)} ${r1(n)}L${r1(o)} ${r1(p)}`); } pon(R, { d: D.join('') }); S.forEach((z, i) => claro(z, va(t, .5 + i * .5, 1 + i * .5)));
        pon(c, { d: parche(d, a0, b0, a0 + s, b0 + s) }); claro(c, va(t, 1.7, 2.1)); P.forEach(({ a, b, c: z }) => { const [m, n] = esq(d, a, b), si = dentro(a, b); pon(z, { cx: r1(m), cy: r1(n), class: si ? 'cc-cruce cc-cruce--si' : 'cc-cruce', r: si ? r1(1.6 + 1.2 * d) : 2.6 }); claro(z, va(t, 1.7, 2.1)); });
        V.forEach(({ d: q, L, f, t: r }) => { const si = Math.abs(d - q) < .04; pon(f, { class: si ? 'cc-frente cc-frente--si' : 'cc-frente' }); L.forEach((z, i) => claro(z, va(t, 2.1 + i * .055, 2.3 + i * .055))); claro(r, va(t, 2.2 + L.length * .055, 2.6 + L.length * .055)); });
      },
      // Con dos distancias, va de una a la otra; quien lo toma lo deja donde quiera.
      corre: ({ t, z }, seg) => { if (z || (de.length < 2 && t >= 9)) return z && t < 9 ? { t: 9 } : null; const q = t + seg > 17 ? t + seg - 10 : t + seg; return { t: q, ...(de.length > 1 ? { d: r2(mezcla(de[0], de[1], va(q, 7, 8.8) * (1 - va(q, 13, 14.8)))) } : {}) }; },
      asas: [{ nombre: 'La distancia', en: ({ d, t }) => (t > 1.7 ? [px(d), eje] : null), ...TOMA, zona: { x: -34, y: -300, width: 68, height: 322 }, dicho: ({ d }) => `a ${num(d * 10)} centímetros, ${num((6 / d) ** 2)} líneas: ${miles((6 / d) ** 2 * vale)} newtons por coulomb`, toma: () => ({ t: 9, z: true }), mueve: (e, z) => ({ d: r2(imana(clamp((z - X) / CU.U, 1, 3), [1, 1.5, 2, 3], .08)) }), suelta: e => ({ d: cerca(e.d, [1, 1.5, 2, 3]) }), pasa: (e, z) => { const L = [1, 1.5, 2, 3]; return { t: 9, z: true, d: L[clamp(L.indexOf(cerca(e.d, L)) + Math.sign(z), 0, 3)] }; } }]
    };
  }
};

/* ---------- El punto decimal ----------
   3 µC, 4 nC y 20 cm, en coulombs y en metros: el exponente dice cuántos lugares se recorre el punto, 6, 9 y 2. */
const CO = { T: 15, u: 32, filas: [{ a: '3 µC', b: '3', dig: '3', n: 6, u: 'C', t: .8 }, { a: '4 nC', b: '4', dig: '4', n: 9, u: 'C', t: 4.2 }, { a: '20 cm', b: '20', dig: '20', n: 2, u: 'm', t: 8.6 }] };
const comas = {
  inicio: { t: 0 },
  final: { t: 13 },
  caja: modo => (modo === 'cel' ? [0, 0, 470, 594] : [0, 0, 880, 356]),
  arma: (capa, e, modo) => {
    const { T, u, filas } = CO, cel = modo === 'cel', x = cel ? 412 : 826, baja = cel ? 72 : 0, G = grupo(capa), F = filas.map(({ a, b, dig, n, u: un, t }, i) => {
      const g = grupo(G, 0, cel ? 48 + i * 200 : 58 + i * 116), m = Math.max(n + 1, dig.length); rotulo(g, 0, 0, a, 'cc-cifra', der); rotulo(g, 164, 0, '=', 'cc-cifra'); if (!cel) rotulo(g, 476, 0, '=', 'cc-cifra');
      const p = rotulo(g, 194, 0, '', 'cc-cifra', der); [[`${b} × 10`, 0], [`−${n}`, -18, 'cc-exp'], [` ${un}`, 18]].forEach(([s, dy, c]) => { crea('tspan', { dy, class: c }, p).textContent = s; });
      const D = grupo(g, 0, baja); rotulo(D, x + 10, 0, un, 'cc-cifra', der); const Z = Array.from({ length: m }, (_, j) => { const k = m - 1 - j, s = k < dig.length ? dig[dig.length - 1 - k] : '0'; return { k, z: rotulo(D, x - (k + .5) * u, 0, s, 'cc-cifra'), cero: k >= dig.length }; });
      return { n, t, Z, P: circulo(D, 0, 0, 5, 'cc-punto'), A: Array.from({ length: n }, (_, j) => traza(D, `M${r1(x - j * u - 2)} 14Q${r1(x - (j + .5) * u)} 32 ${r1(x - (j + 1) * u + 2)} 14`, 'cc-salto')), c: rotulo(D, x - n * u / 2, 49, `${n} lugares`, `${LEE} ${ACENTO}`) };
    });
    return {
      pinta: ({ t }) => {
        claro(G, seVe(t, T)); F.forEach(({ n, t: t0, Z, P, A, c }) => {
          const paso = .34, q = clamp((t - t0) / paso, 0, n), i = Math.floor(q), v = q - i, k = i + v * v * (3 - 2 * v); lleva(P, x - k * u, -3 + 27 * Math.max(0, Math.sin(PI * (k - Math.floor(k)))) ** .6); Z.forEach(({ k: j, z, cero }) => cero && claro(z, clamp(q - j + 1, 0, 1)));
          A.forEach((z, j) => claro(z, clamp((q - j) * 1.6, 0, 1))); claro(c, va(t, t0 + n * paso, t0 + n * paso + .5));
        });
      },
      corre: vuelve(T)
    };
  }
};

/* ---------- Las líneas del campo ----------
   Se calculan paso a paso: en cada punto avanzan hacia donde apunta el campo de las dos. De cada carga salen, o entran, 16. */
const LI = { R: 30, n: 16, paso: 7, T: 18 };
function sigueLinea(Q, x, y, s) {
  const P = [[x, y]], u = (a, b) => { const [m, n] = campo(Q, a, b), l = Math.hypot(m, n) || 1; return [s * m / l, s * n / l]; };
  for (let i = 0; i < 420; i++) {
    const h = LI.paso, [a, b] = u(x, y), [c, d] = u(x + a * h / 2, y + b * h / 2), [e, f] = u(x + c * h / 2, y + d * h / 2), [g, k] = u(x + e * h, y + f * h); x += h * (a + 2 * c + 2 * e + g) / 6; y += h * (b + 2 * d + 2 * f + k) / 6; P.push([x, y]);
    for (const [q, X, Y] of Q) if (Math.hypot(x - X, y - Y) < LI.R - 2) return { P, llega: q }; if (x < -700 || x > W + 700 || y < -700 || y > H + 700) break;
  }
  return { P, llega: 0 };
}
const lineas = {
  inicio: { t: 0, a: [138, 236], b: [380, 236], s: [1, -1], o: 1, d: false, z: null },
  final: { t: 2 },
  caja: CAJA,
  arma: capa => {
    const id = unico('cc-orilla'), { R, n, T } = LI; recta(crea('clipPath', { id }, crea('defs', {}, capa)), 0, 0, W, H); const G = crea('g', { 'clip-path': `url(#${id})` }, capa), l = traza(G, null, 'cc-linea'), h = traza(G, null, 'cc-linea__punta'), S = [0, 1].map(() => [1, -1].map(q => { const g = esfera(capa, R); g.carga(4 * q); return g; })); let antes = '';
    const traza_ = Q => {
      let d = '', p = ''; const base = Math.atan2(Q[1][2] - Q[0][2], Q[1][1] - Q[0][1]);
      Q.forEach(([q, X, Y], j) => { for (let i = 0; i < n; i++) {
        const w = base + (j ? PI : 0) + (j ? -1 : 1) * TAU * i / n, s = Math.sign(q), { P, llega } = sigueLinea(Q, X + R * Math.cos(w), Y + R * Math.sin(w), s); if (s < 0 && llega > 0) continue;
        d += camino(...P); const m = llega ? Math.floor(P.length / 2) : Math.min(P.length - 2, 12), [x0, y0] = P[Math.max(0, m - 1)], [x1, y1] = P[m + 1] || P[m], L = Math.hypot(x1 - x0, y1 - y0) || 1, u = s * (x1 - x0) / L, v = s * (y1 - y0) / L, x = P[m][0] + u * 7, y = P[m][1] + v * 7; p += `M${r1(x)} ${r1(y)}L${r1(x - u * 14 - v * 6)} ${r1(y - v * 14 + u * 6)}L${r1(x - u * 14 + v * 6)} ${r1(y - v * 14 - u * 6)}Z`;
      } }); return [d, p];
    };
    const cabe = (e, i, x, y) => { const [X, Y] = e[i ? 'a' : 'b'], q = Math.hypot(x - X, y - Y) || 1, f = Math.max(q, 2 * R + 46) / q; return [r1(clamp(X + (x - X) * f, R + 6, W - R - 6)), r1(clamp(Y + (y - Y) * f, R + 6, H - R - 6))]; };
    // Lo que hace sola: se acercan y se alejan; luego la segunda cambia de signo.
    const solo = t => { const k = va(t, 1.5, 4) * (1 - va(t, 5, 7.6)) + va(t, 11, 13) * (1 - va(t, 14.4, 16.6)); return { a: [r1(138 + 32 * k), 236], b: [r1(380 - 32 * k), 236], s: [1, t > 8.8 && t < 17.6 ? 1 : -1], o: r2(1 - va(t, 8.4, 8.75) * (1 - va(t, 8.85, 9.3)) - va(t, 17.2, 17.55) * (1 - va(t, 17.65, 18))) }; };
    return {
      pinta: ({ a, b, s, o }) => { const c = `${a} ${b} ${s}`; if (c !== antes) { antes = c; const [d, p] = traza_([[s[0], ...a], [s[1], ...b]]); pon(l, { d }); pon(h, { d: p }); } claro(G, o); S.forEach((g, i) => g.forEach((z, j) => { z(...(i ? b : a)); ver(z.g, (j ? -1 : 1) === s[i]); })); },
      corre: (e, seg) => { if (e.d) return null; const t = (e.t + seg) % T; return { t, ...solo(t) }; },
      asas: [0, 1].map(i => ({ nombre: i ? 'La segunda carga' : 'La primera carga', en: e => e[i ? 'b' : 'a'], r: 32, clase: 'cc-asa cc-asa--grande', zona: { x: -40, y: -40, width: 80, height: 80 }, dicho: e => (e.s[i] > 0 ? 'positiva: salen líneas' : 'negativa: entran líneas'), toma: () => ({ d: true, z: null, m: 0, o: 1 }), mueve: (e, x, y) => (e.z == null ? { z: [r1(x), r1(y)] } : !e.m && Math.hypot(x - e.z[0], y - e.z[1]) < 6 ? null : { m: 1, [i ? 'b' : 'a']: cabe(e, i, x, y) }), suelta: e => (e.m ? null : { s: e.s.map((q, j) => (j === i ? -q : q)) }), pasa: (e, z, q) => (q === 'ArrowUp' || q === 'ArrowDown' ? { d: true, o: 1, s: e.s.map((v, j) => (j === i ? -v : v)) } : { d: true, o: 1, [i ? 'b' : 'a']: cabe(e, i, e[i ? 'b' : 'a'][0] + z * 16, e[i ? 'b' : 'a'][1]) }) }))
    };
  }
};

/* ---------- Q crea el campo; q lo siente ----------
   Si crece q, crece la fuerza y el campo no. Si crece Q, crecen los dos. */
const CL = { X: 92, x: 300, Y: 216, T: 14 };
const cual = {
  inicio: { t: 0, Q: 2, q: 1, d: false },
  final: { t: 5, q: 3 },
  caja: CAJA,
  arma: capa => {
    const { X, x, Y, T } = CL, A = aire(capa, { x: 0, y: 0, w: W, h: H - 60, de: 90, a: 6000 }), G = esfera(capa, 44), g = esfera(capa, 27), e = conLetra(capa, flechaE(capa, 17), 'E', ''), f = conLetra(capa, flechaF(capa, 17), 'F', ACENTO); G(X, Y); g(x, Y); rotulo(capa, X, Y - 58, 'Q', LETRA); rotulo(capa, x, Y - 41, 'q', LETRA); const n = rotulo(capa, W / 2, H - 22, '', NOMBRE);
    const solo = t => ({ q: t < 1.8 ? 1 : t < 3.4 ? 2 : t < 6.6 ? 3 : 1, Q: t > 8.4 && t < 12.6 ? 4 : 2 });
    return {
      pinta: ({ t, Q, q, a, b, d }) => { const E = a ?? Q, F = (b ?? q) * E; A((u, v) => campo([[E, X / 10, Y / 10]], u / 10, v / 10), (u, v) => lejosDe([X, Y, 56], [x, Y, 38], [X, Y - 66, 22], [x, Y - 49, 20])(u, v) && !(u > x + 18 && Math.abs(v - Y) < 56), r2(E)); G.carga(Q); g.carga(q); e(x + 32, Y - 22, x + 32 + 34 * E, Y - 22, 1, 1); f(x + 32, Y + 22, x + 32 + 11 * F, Y + 22, 1, 1); pon(e.n, { x: r1(x + 32 + 34 * E + 15), y: Y - 13 }); pon(f.n, { x: r1(x + 32 + 11 * F + 15), y: Y + 31 }); escribe(n, d || t < 1.6 ? '' : t < 6.6 ? 'Crece q: crece F, y E no.' : t > 8.4 && t < 12.6 ? 'Crece Q: crecen E y F.' : ''); },
      corre: (e, seg) => { const t = e.d ? e.t : (e.t + seg) % T, m = e.d ? {} : solo(t), Q = m.Q ?? e.Q, q = m.q ?? e.q, a = acercaA(e.a ?? e.Q, Q, seg), b = acercaA(e.b ?? e.q, q, seg); return e.d && a === (e.a ?? e.Q) && b === (e.b ?? e.q) ? null : { t, ...m, a, b }; },
      asas: [['Q', X, 44, [2, 4], 'La carga que crea el campo'], ['q', x, 27, [1, 2, 3], 'La carga que lo siente']].map(([c, cx, R, L, nombre]) => { const otra = e => ({ d: true, [c]: L[(L.indexOf(e[c]) + 1) % L.length] }); return { nombre, en: () => [cx, Y], r: R + 2, clase: 'cc-asa cc-asa--grande', zona: { x: -R - 8, y: -R - 8, width: 2 * R + 16, height: 2 * R + 16 }, dicho: e => `${e[c]} unidades de carga`, toma: otra, mueve: () => null, pasa: otra }; })
    };
  }
};
const acercaA = (v, meta, seg) => { const n = meta + (v - meta) * Math.exp(-6 * seg); return Math.abs(n - meta) < .01 ? meta : n; };

/* ---------- ¿Cabe ese campo en el aire? ----------
   La escala va de diez en diez veces. Arriba de unos 3 × 10⁶ N/C, el aire deja de aislar y salta una chispa. */
const EC = { x: 118, y0: 424, u: 64, T: 11 };
const escala = {
  inicio: { t: 0 },
  final: { t: 8 },
  caja: CAJA,
  arma: capa => {
    const { x, y0, u, T } = EC, py = e => y0 - (Math.log10(e) - 2) * u, yc = py(3e6), y1 = py(1e8); recta(capa, x, y1, W - x, yc - y1, 'cc-zona'); linea(capa, x, yc, W, yc, 'cc-zona__orilla');
    linea(capa, x, y0 + 14, x, y1 - 6, 'fg-eje'); for (let n = 2; n <= 8; n++) { linea(capa, x - 7, py(10 ** n), x, py(10 ** n), 'fg-eje'); rotulo(capa, x - 14, py(10 ** n) + 7, `10^${n}`, 'fg-t--num cc-t--pot', izq); } rotulo(capa, x + 12, 16, 'N/C', 'fg-t--num', der);
    rotulo(capa, x + 24, py(125) + 8, 'el de la Tierra, cerca del suelo', NOMBRE, der); circulo(capa, x, py(125), 7, 'fg-punto'); rotulo(capa, x + 24, yc - 14, 'en el aire salta una chispa', `${NOMBRE} cc-en-zona`, der);
    const C = traza(capa, 'M484 44L466 74L481 71L458 104L475 101L454 132', 'cc-chispa'), M = [[2e7, 'cc-marca--mal', '2 × 10^7', 'cc-en-zona'], [2e5, 'cc-marca--bien', '2 × 10^5', ACENTO]].map(([e, c, s, k]) => { const g = grupo(capa); circulo(g, x, 0, 9, `cc-marca ${c}`); return { e, g, n: rotulo(g, x + 24, 9, s, `cc-cifra cc-cifra--media ${k}`, der) }; });
    return {
      pinta: ({ t }) => { const [mal, bien] = M, s = seVe(t, T), a = va(t, .7, 2.6), b = va(t, 4.4, 6); lleva(mal.g, 0, mezcla(y0, py(mal.e), a)); claro(mal.g, s * va(t, .5, .9)); claro(mal.n, entre(a, .96, 1)); lleva(bien.g, 0, mezcla(y0, py(bien.e), b)); claro(bien.g, s * va(t, 4.2, 4.6)); claro(bien.n, entre(b, .96, 1)); claro(C, s * va(t, 2.6, 2.8)); },
      corre: vuelve(T)
    };
  }
};

/* ---------- El primer ejemplo ----------
   Una esfera de +8 µC y una carga de −2 µC a 40 cm. El campo y la fuerza se dibujan hasta que se revela la respuesta («m»). */
const ejemplo = {
  inicio: { m: 0 },
  final: { m: 1 },
  caja: () => [0, 0, W, 400],
  arma: capa => {
    const X = 84, x = 392, Y = 176, mesa = 336, A = aire(capa, { x: 0, y: 0, w: W, h: mesa - 6, de: 230, a: 9000 }); linea(capa, 0, mesa, W, mesa, 'cc-mesa'); const G = esfera(capa, 46, mesa - Y); G(X, Y); G.carga(8); const g = esfera(capa, 20, mesa - Y); g(x, Y); g.carga(-2); rotulo(capa, X, Y - 60, '+8 µC', LEE); rotulo(capa, x, Y - 36, '−2 µC', LEE); cota(capa, { dy: 27, letra: LEE })(X, mesa + 22, x, mesa + 22, '40 cm');
    const E = conLetra(capa, flechaE(capa, 17), 'E', ''), F = conLetra(capa, flechaF(capa, 17), 'F', ACENTO), e = rotulo(capa, 508, Y + 52, '4.5 × 10^5 N/C', LEE, izq), f = rotulo(capa, 292, Y - 30, '0.9 N', `${LEE} ${ACENTO}`); A((a, b) => campo([[8, X / 8, Y / 8]], a / 8, b / 8), (a, b) => lejosDe([X, Y, 58], [x, Y, 32], [X, Y - 66, 34], [x, Y - 44, 34])(a, b) && !(b > Y && (Math.abs(a - x) < 14 || Math.abs(a - X) < 20)) && !(Math.abs(b - Y) < 16 && a > 226) && !(a > 372 && b > Y + 24 && b < Y + 66) && !(Math.abs(a - 280) < 60 && b > Y - 58 && b < Y));
    return { pinta: ({ m, u = m }) => { E(x + 23, Y, x + 23 + 74 * u, Y, u, 1); F(x - 23, Y, x - 23 - 124 * u, Y, u, -1); pon(E.n, { x: x + 23 + 74 * u + 14, y: Y - 12 }); pon(F.n, { x: x - 23 - 124 * u - 15, y: Y - 12 }); claro(e, u); claro(f, u); }, corre: ({ m, u = m }, seg) => (u === m ? null : { u: r2(hasta(u, m, seg * 1.6)) }) };
  }
};

/* ---------- El condensador se carga con una pila ----------
   10 µF y 6 V. Al bajar la cuchilla del lado de la pila, los electrones salen de la placa de arriba y, por los cables y la pila, llegan a la de
   abajo; nunca cruzan el hueco. La carga crece como 60(1 − e^(−t/τ)). Del otro lado, un cable une las dos placas y se descarga. Lo que
   avanzan los puntos es la carga que pasó: 3.4 unidades por cada µC. */
const CG = { C: 10, V: 6, P: [255, 104], k: .3665, b: .2, K: 3.4, tau: 1.35, rail: 282, T: 14.4 };
const carga = {
  inicio: { b: .5, s: .5, q: 0, f: 0, g: 0, t: 0, d: false },
  final: { b: 0, s: 0, q: 60, t: 7 },
  caja: CAJA,
  arma: capa => {
    const { C, V, P: [px, py], k, b: kb, K, tau, rail, T } = CG, I = IL['campo-cuchilla-base'], x0 = px - I.perno[0] * k, y0 = py - I.perno[1] * k, en = ([a, b]) => [x0 + a * k, y0 + b * k], pie = en(I.pie)[1], izq_ = en(I.izq)[0], der_ = en(I.der)[0], top = 186, bot = 250;
    const G = grupo(capa), cables = grupo(G), pila = bateria(G, V, 8, 314, 108); rotulo(G, pila.mas[0] + 14, pila.mas[1] - 1, '+', 'cc-borne', der); rotulo(G, pila.menos[0] + 13, pila.menos[1] - 1, '−', 'cc-borne', der);
    const w = { mas: hilo(cables, [izq_, pie], [pila.mas[0], pie], pila.mas), menos: hilo(cables, pila.menos, [pila.menos[0], rail], [px, rail]), arriba: hilo(cables, [px, top], [px, pie]), abajo: hilo(cables, [px, rail], [px, bot + 7]), cable: hilo(cables, [px, rail], [452, rail], [452, pie], [der_, pie]) }; circulo(cables, px, rail, 5, 'cc-nodo');
    ilustra(G, 'campo-cuchilla-base', x0, y0, I.de[0] * k); const J = grupo(G), Q = IL['campo-cuchilla']; ilustra(J, 'campo-cuchilla', -Q.eje[0] * kb, -Q.eje[1] * kb, Q.de[0] * kb); for (const x of [82, 381]) trozo(G, 'campo-cuchilla-base', [x, 0, 52, 104, ...I.de], x0 + x * k, y0, 52 * k, 104 * k);
    const A = aire(G, { x: px - 62, y: top + 24, w: 124, h: bot - top - 40, paso: 24, L: [9, 21], de: .5, a: 6 }), M = Array.from({ length: 6 }, (_, i) => { const x = px - 52.5 + i * 21; return [proton(G, x, top + 17, 8), lleva(electron(G, 8), x, bot - 10)]; }); for (const y of [top, bot]) recta(G, px - 66, y, 132, 7, 'cc-metal', { rx: 2 });
    const kx = 20, ky = 20, tx = 236, ty = 431, Z = tanque(G, { kx, ky }), v = cota(G, { dx: 11, letra: LEE }); rotulo(G, tx + C * kx / 2, ty + 28, '10 µF', NOMBRE);
    return {
      pinta: ({ b, q, f, g }) => { lleva(J, px, py, 180 + 180 * b); w.mas(f * K); w.menos(f * K); w.arriba(q * K); w.abajo(q * K); w.cable(g * K); const u = q / C; A(() => [0, u > .4 ? u : 0], null, r1(u)); M.forEach((z, i) => z.forEach(n => claro(n, clamp((q - 10 * i) / 8, 0, 1)))); Z(tx, ty, C, u, 6.7); v(tx + C * kx + 17, ty - u * ky, tx + C * kx + 17, ty, u > .25 ? `${num(u, 1)} V` : ''); },
      corre: (e, seg) => {
        let { t, s, q, f, g } = e; if (!e.d) { t += seg; if (t >= T) t = .9; s = t < .9 ? .5 : t < 9 ? 0 : 1; } const b = hasta(e.b, s, seg * 1.5), z = 1 - Math.exp(-seg / tau); let c = 0; if (b < .015) c = (C * V - q) * z; else if (b > .985) c = -q * z * 1.3; if (Math.abs(c) < .002) c = 0; q = clamp(q + c, 0, 60); if (c > 0) f += c; else g -= c;
        return e.d && b === e.b && !c ? null : { t, s, b, q, f: f % 1000, g: g % 1000 };
      },
      asas: [{ nombre: 'El interruptor', en: () => [px, py], ...TOMA, clase: 'cc-asa', zona: { x: -96, y: -92, width: 192, height: 140 }, dicho: ({ s }) => (s === 1 ? 'con el cable: se descarga' : s === 0 ? 'con la pila: se carga' : 'abierto'), toma: e => ({ d: true, s: e.s === 0 ? 1 : 0 }), mueve: () => null, pasa: e => ({ d: true, s: e.s === 0 ? 1 : 0 }) }]
    };
  },
  dice: ({ q }) => ({ cv: `10 × ${num(q / 10, 1)}`, q: `${num(+num(q / 10, 1) * 10)}&nbsp;µC` }),
  todos: () => [{ q: 38 }]
};

/* ---------- Dos placas y un aislante ---------- */
const PL = { T: 11, n: 7, x0: 226, x1: 500, a: 112, b: 288 };
const placas = {
  inicio: { t: 0 },
  final: { t: 6 },
  caja: CAJA,
  arma: capa => {
    const { T, n, x0, x1, a, b } = PL, m = (x0 + x1) / 2, cables = grupo(capa), pila = bateria(capa, 6, 6, 196, 112); rotulo(capa, pila.mas[0] + 15, pila.mas[1] - 1, '+', 'cc-borne', der); rotulo(capa, pila.menos[0] + 13, pila.menos[1] - 1, '−', 'cc-borne', der);
    const h1 = hilo(cables, [m, a], [m, 52], [pila.mas[0], 52], pila.mas), h2 = hilo(cables, pila.menos, [pila.menos[0], 150], [152, 150], [152, 372], [m, 372], [m, b + 16]);
    recta(capa, x0 + 8, a + 16, x1 - x0 - 16, b - a - 16, 'cc-aislante'); const A = aire(capa, { x: x0 + 12, y: a + 50, w: x1 - x0 - 24, h: b - a - 84, paso: 40, L: [25, 25], de: 1, a: 100 }); A(() => [0, 12], fueraDelLetrero(m, (a + b) / 2 + 8, 56, 25)); for (const y of [a, b]) recta(capa, x0, y, x1 - x0, 16, 'cc-metal', { rx: 3 }); rotulo(capa, m, (a + b) / 2 + 15, 'aislante', `${NOMBRE} cc-en-aislante`);
    const K = Array.from({ length: n }, (_, i) => { const x = x0 + 26 + i * (x1 - x0 - 52) / (n - 1); return [proton(capa, x, a + 31, 10), lleva(electron(capa, 10), x, b - 15)]; }), q = [rotulo(capa, x0 - 10, a + 17, '+Q', LETRA, izq), rotulo(capa, x0 - 10, b + 17, '−Q', LETRA, izq)];
    cable(capa, [m - 74, 430], [m - 8, 430]); cable(capa, [m + 8, 430], [m + 74, 430]); simbolo(capa, m, 430, { w: 40, h: 16, pie: false }); rotulo(capa, m - 88, 437, 'su símbolo', NOMBRE, izq);
    return { pinta: ({ t }) => { const s = seVe(t, T), k = 1 - Math.exp(-Math.max(0, t - .8) / 1.1); K.forEach((p, i) => p.forEach(z => claro(z, s * clamp(k * (n + .4) - i, 0, 1)))); claro(A.g, s * k); q.forEach(z => claro(z, s * va(t, 1, 2.4))); h1(200 * k); h2(200 * k); }, corre: vuelve(T) };
  }
};

/* ---------- Q = CV: el tanque ----------
   De ancho, los µF; de alto, los volts. Los cuadritos de adentro son la carga. */
const LL = { x: 62, y: 400, k: 36 };
const lleno = {
  inicio: { C: 4, V: 3, t: 0, d: false },
  final: { C: 4, V: 5 },
  caja: CAJA,
  arma: capa => {
    const { x, y, k } = LL, T = tanque(capa, { kx: k, ky: k }), c = cota(capa, { dy: 29, letra: LEE }), v = cota(capa, { dx: 13, letra: LEE }), solo = t => ({ V: r2(3 + 3 * va(t, 1.4, 3.6) - 2 * va(t, 10.6, 12)), C: r2(4 + 4 * va(t, 5.6, 8) - 3 * va(t, 10.6, 12)) });
    return {
      pinta: ({ C, V }) => { T(x, y, C, V, 9.4); c(x, y + 18, x + C * k, y + 18, `C = ${num(C)} µF`); v(x + C * k + 20, y - V * k, x + C * k + 20, y, `V = ${num(V)} V`); },
      corre: ({ t, d }, seg) => { if (d || t > 12.2) return null; const n = t + seg; return { t: n, ...solo(n) }; },
      asas: [{ nombre: 'Lo ancho y el nivel', en: ({ C, V }) => [x + C * k, y - V * k], ...TOMA, dicho: ({ C, V }) => `${num(C)} microfaradios por ${num(V)} volts: ${num(+num(C) * +num(V), 2)} microcoulombs`, toma: () => ({ d: true }), mueve: (e, a, b) => ({ C: r2(imana(clamp((a - x) / k, 1, 9), [1, 2, 3, 4, 5, 6, 7, 8, 9], .16)), V: r2(imana(clamp((y - b) / k, 1, 9), [1, 2, 3, 4, 5, 6, 7, 8, 9], .16)) }), suelta: ({ C, V }) => ({ C: Math.round(C), V: Math.round(V) }), pasa: (e, z, q) => (/Up|Down/.test(q) ? { d: true, V: clamp(Math.round(e.V) + z, 1, 9) } : { d: true, C: clamp(Math.round(e.C) + z, 1, 9) }) }]
    };
  },
  dice: ({ C, V }) => ({ cv: `${num(C)} × ${num(V)}`, q: `${num(+num(C) * +num(V), 2)}&nbsp;µC` }),
  todos: () => [{ C: 8.8, V: 8.8 }]
};
/* 100 µF con la pila de 9 V: cada cuadrito vale 10 µC, y son 90. */
const nueve = {
  inicio: { t: 0 },
  final: { t: 9 },
  caja: CAJA,
  arma: capa => {
    const kx = 3.2, ky = 34, x = 132, y = 408; bateria(capa, 9, 4, y - 150, 85); const T = tanque(capa, { kx, ky, celda: [10, 1] }), v = cota(capa, { dx: 12, letra: LEE }), q = grupo(capa, 6, 116); cota(capa, { dy: 28, letra: LEE })(x, y + 16, x + 100 * kx, y + 16, 'C = 100 µF'); recta(q, 0, 0, 32, 34, 'cc-agua'); recta(q, 0, 0, 32, 34, 'cc-reja'); rotulo(q, 16, 58, '10 µC', NOMBRE); const n = rotulo(capa, x + 50 * kx, 34, '900 µC', `cc-cifra ${ACENTO}`);
    return { pinta: ({ t }) => { const V = 9 * (1 - Math.exp(-Math.max(0, t - .7) / .9)), u = V > 8.95 ? 9 : V; T(x, y, 100, u, 9.5); v(x + 100 * kx + 17, y - u * ky, x + 100 * kx + 17, y, u > .5 ? `${num(u, u > 8.9 ? 0 : 1)} V` : ''); claro(n, va(t, 5.4, 6)); }, corre: ({ t }, seg) => (t < 9 ? { t: Math.min(9, t + seg) } : null) };
  }
};

/* ---------- Más área, más cerca o con plástico ----------
   La pila no cambia, así que el nivel tampoco: C crece con el área, con lo cerca que estén las placas y unas 3 veces con plástico. Las placas
   se ven un poco desde arriba. */
const SP = { x: 172, y: 232, w: 134, h: 78, dx: 58, dy: 34, g: 9, T: 19, nivel: 6 };
const separa = {
  inicio: { t: 0, A: 1, s: 1, p: 0, P: 0, d: false },
  final: { t: 4, A: 2 },
  caja: CAJA,
  arma: capa => {
    const { x, y, w, h, dx, dy, g, T, nivel } = SP, cables = grupo(capa), pila = bateria(capa, 6, 4, 106, 100), u = hilo(cables, [x + 34, 50], [x + 34, 16], [pila.mas[0], 16], pila.mas), v = hilo(cables, pila.menos, [pila.menos[0], 88], [130, 88], [130, y + 38], [x + 34, y + 38], [x + 34, y + 11]);
    const losa = (p, c) => { const f = traza(p, null, `${c} ${c}--frente`), a = traza(p, null, `${c} ${c}--arriba`), l = traza(p, null, `${c} ${c}--lado`); return (X, Y, W, H) => { pon(f, { d: `M${r1(X)} ${r1(Y)}h${r1(W)}v${r1(H)}h${r1(-W)}Z` }); pon(a, { d: `M${r1(X)} ${r1(Y)}l${dx} ${-dy}h${r1(W)}l${-dx} ${dy}Z` }); pon(l, { d: `M${r1(X + W)} ${r1(Y)}l${dx} ${-dy}v${r1(H)}l${-dx} ${dy}Z` }); }; };
    const baja = losa(capa, 'cc-losa'), PG = grupo(capa), plas = losa(PG, 'cc-plastico'), sube = losa(capa, 'cc-losa'), F = aire(capa, { x: 0, y: 0, w: 10, h: 10 }); ver(F.g, false); const E = flechas3(capa), sg = grupo(capa), S = Array.from({ length: 24 }, () => [proton(sg, 0, 0, 6.4), electron(sg, 6.4)]), alambre = cable(cables, [0, 0], [0, 0]);
    const kx = 17, ky = 20, tx = 10, ty = 446, Z = tanque(capa, { kx, ky }), n = rotulo(capa, 0, 0, '', LEE, der), q = rotulo(capa, 0, 0, '', NOMBRE, der);
    const solo = t => ({ A: r2(1 + va(t, 1.2, 2.6) - va(t, 5.6, 6.6)), s: r2(1 - .5 * va(t, 7.4, 8.8) + .5 * va(t, 11.6, 12.6)), P: t > 13.4 && t < 17.8 ? 1 : 0 }), que = t => (t > 2.4 && t < 5.6 ? 'el doble de área' : t > 8.6 && t < 11.6 ? 'la mitad de separación' : t > 14.4 && t < 17.8 ? 'plástico entre las placas' : '');
    return {
      pinta: ({ t, A, s, p, d }) => {
        const W = w * A, h_ = h * s, yt = y - h_ - g, c = A / s * (1 + 2 * p); baja(x, y, W, g); sube(x, yt, W, g); const pw = W * p; claro(PG, p > .01 ? 1 : 0); if (p > .01) plas(x + W - pw, y - h_, pw, h_);
        E(x, W, yt + g, y, s); const m = Math.min(W / 14.4, 3 * c); S.forEach(([a, b], i) => { const X = x + (i + .5) * W / m, o = clamp((x + W - X - 3) / 4, 0, 1); claro(a, o); claro(b, o); if (o) { lleva(a, X, yt + g / 2); lleva(b, X, y + g / 2); } }); pon(alambre, { d: `M${x + 34} 50V${r1(yt - 6)}` }); u(8 * c); v(8 * c);
        Z(tx, ty, 2 * c, nivel, 6.8); const v2 = r1(c), X = tx + 2 * c * kx + 18; escribe(n, v2 === 1 ? 'C' : `${num(v2, 1)} veces C`); pon(n, { x: r1(Math.min(X, W0 - 112)), y: X > W0 - 112 ? ty - nivel * ky - 20 : ty - nivel * ky / 2 + 22 }); pon(q, { x: r1(X), y: ty - nivel * ky / 2 - 12 }); escribe(q, d ? '' : que(t));
      },
      corre: (e, seg) => { const t = e.d ? e.t : (e.t + seg) % T, m = e.d ? {} : solo(t), P = m.P ?? e.P, p = r2(hasta(e.p, P, seg * .9)); return e.d && p === e.p ? null : { t, ...m, p }; },
      asas: [
        { nombre: 'El área', en: ({ A }) => [x + w * A + dx / 2 + 8, y - dy / 2 + g], ...TOMA, dicho: ({ A }) => `${num(A, 1)} veces el área`, toma: () => ({ d: true }), mueve: (e, a) => ({ A: r2(imana(clamp((a - x - dx / 2 - 8) / w, 1, 2), [1, 1.5, 2], .06)) }), pasa: (e, z) => ({ d: true, A: clamp(r1(e.A + .5 * Math.sign(z)), 1, 2) }) },
        { nombre: 'La separación', en: ({ A, s }) => [x + w * A / 2 + dx / 2, y - h * s - g - dy / 2], ...TOMA, dicho: ({ s }) => `${num(s, 2)} de la separación`, toma: () => ({ d: true }), mueve: (e, a, b) => ({ s: r2(imana(clamp((y - g - dy / 2 - b) / h, .5, 1), [.5, .75, 1], .05)) }), pasa: (e, z, k) => ({ d: true, s: clamp(e.s + (/Up|Right/.test(k) ? .25 : -.25), .5, 1) }) },
        { nombre: 'El plástico', en: ({ A, s }) => [x + w * A / 2, y - h * s / 2], ...TOMA, clase: 'cc-asa', zona: { x: -40, y: -15, width: 80, height: 30 }, dicho: ({ P }) => (P ? 'con plástico' : 'con aire'), toma: e => ({ d: true, P: e.P ? 0 : 1 }), mueve: () => null, pasa: e => ({ d: true, P: e.P ? 0 : 1 }) }
      ]
    };
  }
};
const W0 = 519;
// Las flechitas parejas entre las placas: más juntas las placas, con el mismo voltaje, más fuerte el campo.
function flechas3(p) { const T = Array.from({ length: TONOS }, (_, i) => traza(p, null, `cc-aire cc-aire--${i}`)); return (x, w, y0, y1, s) => { const n = Math.max(3, Math.round(w / 34)), i = Math.round(3 + 2 * (2 - 2 * s) / 1), l = Math.min(y1 - y0 - 16, 22 + 8 * (1 - s)), m = (y0 + y1) / 2; let d = ''; for (let j = 0; j < n; j++) { const X = x + (j + .5) * w / n, Y = m + l / 2; d += `M${r1(X)} ${r1(m - l / 2)}V${r1(Y - 6)}M${r1(X)} ${r1(Y)}l-3 -6.4h6Z`; } T.forEach((t, k) => pon(t, { d: k === Math.min(5, i) ? d : null })); }; }

/* ---------- El flash ----------
   El condensador junta carga en unos segundos y la suelta en una milésima: un solo destello, suave y breve. */
const FL = { T: 10.5, x: 34, y: 412, k: 31, ya: 6.6, C: 4, V: 8 };
const destello = {
  inicio: { t: 0 },
  final: { t: 6 },
  caja: CAJA,
  arma: capa => {
    const { T, x, y, k, ya, C, V } = FL, I = IL['campo-camara'], cx = 209, cy = 80, w = 310, kc = w / I.de[0], f = [cx + I.flash[0] * kc, cy + I.flash[1] * kc], Z = tanque(capa, { kx: k, ky: k }); ilustra(capa, 'campo-camara', cx, cy, w);
    const id = unico('cc-luz'), g = crea('radialGradient', { id }, crea('defs', {}, capa)); for (const [o, c, a] of [[0, '#fffdf2', 1], [.16, '#fff3bd', .96], [.45, '#ffdf7a', .5], [1, '#ffd65c', 0]]) crea('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g); const L = circulo(capa, ...f, 190, 'ba-nada', { fill: `url(#${id})` }), a = rotulo(capa, x + C * k / 2, y + 30, 'segundos', NOMBRE), b = rotulo(capa, x + C * k / 2, y + 30, '1/1000 de segundo', NOMBRE);
    return {
      pinta: ({ t }) => { const q = t < ya ? 1 - Math.exp(-Math.max(0, t - .5) / 1.5) : 0, l = t < ya ? 0 : t < ya + .07 ? (t - ya) / .07 : Math.exp(-(t - ya - .07) / .34); Z(x, y, C, V * q, V + .5); claro(L, l); claro(a, va(t, .5, 1) * (1 - va(t, ya - .3, ya))); claro(b, va(t, ya, ya + .3) * (1 - va(t, T - .6, T - .1))); },
      corre: vuelve(T),
      asas: [{ nombre: 'La cámara', en: ({ t }) => (t > 2.6 && t < ya ? f : null), ...TOMA, clase: 'cc-asa', zona: { x: -120, y: -40, width: 240, height: 260 }, dicho: () => 'lista para disparar', toma: () => ({ t: ya }), mueve: () => null, pasa: () => ({ t: ya }) }]
    };
  }
};

/* ---------- Los nombres de las unidades ---------- */
const nombre = { inicio: { de: 'faraday' }, caja: () => [0, 0, 300, 400], arma: (capa, { de }) => { const n = de === 'faraday' ? 'induccion-faraday' : 'campo-coulomb', w = 280 * IL[n].de[0] / 426; ilustra(capa, n, (300 - w) / 2, 400 - IL[n].de[1] * 280 / 426, w); return { pinta: () => {} }; } };

/* ---------- Serie y paralelo, al revés ----------
   Los símbolos de los cuatro arreglos: resistencias y condensadores, en serie y en paralelo. */
const zigzag = (x, y, l = 46, a = 9) => { const u = l / 12; return `M${r1(x - l / 2)} ${y}l${r1(u)} ${-a}${[1, 2, 3, 4, 5].map(i => `l${r1(2 * u)} ${(i % 2 ? 2 : -2) * a}`).join('')}L${r1(x + l / 2)} ${y}`; };
function arreglo(p, tipo, x, y, w = 190, h = 66) {
  const g = grupo(p, x, y), pieza = (cx, cy) => (tipo[0] === 'r' ? (traza(g, zigzag(cx, cy), 'cc-cable cc-cable--r'), 23) : (simbolo(g, cx, cy, { w: 32, h: 13, pie: false }), 6.5)), rama = (x0, x1, cy, C) => { let u = x0; for (const c of C) { const m = pieza(c, cy); cable(g, [u, cy], [c - m, cy]); u = c + m; } cable(g, [u, cy], [x1, cy]); };
  if (tipo[1] === 's') rama(-w / 2, w / 2, 0, [-w * .2, w * .2]); else { const a = w * .3; for (const s of [-1, 1]) rama(-a, a, s * h / 2, [0]); for (const s of [-1, 1]) { cable(g, [s * a, -h / 2], [s * a, h / 2]); cable(g, [s * a, 0], [s * w / 2, 0]); circulo(g, s * a, 0, 4.4, 'cc-nodo'); } }
  return g;
}
const icono = { inicio: { ver: 'rs' }, caja: () => [0, 0, 194, 92], arma: (capa, { ver: v }) => { arreglo(capa, v, 97, 46); return { pinta: () => {} }; } };
const entreSuma = (p, x, y, a, b, c) => { const g = grupo(p, x, y); rotulo(g, 0, -11, `${a} · ${b}`, `cc-cuenta ${c}`); linea(g, -52, 0, 52, 0, `cc-raya ${c}`); rotulo(g, 0, 27, `${a} + ${b}`, `cc-cuenta ${c}`); return g; };
const reves = {
  inicio: { t: 0 },
  final: { t: 0 },
  caja: CAJA,
  arma: capa => {
    rotulo(capa, 112, 24, 'Resistencias', NOMBRE); rotulo(capa, 407, 24, 'Condensadores', NOMBRE);
    const F = [['rs', 'cp', 96, ['se suman']], ['rp', 'cs', 304, ['producto', 'entre suma']]].map(([a, b, y, S], i) => {
      const g = grupo(capa), Y = y + (i ? 122 : 116); arreglo(g, a, 112, y); arreglo(g, b, 407, y); for (const [x, q] of [[112, i], [407, !i]]) rotulo(g, x, y + 76, q ? 'en paralelo' : 'en serie', NOMBRE);
      if (i) { entreSuma(g, 112, Y, 'R_1', 'R_2', ACENTO); entreSuma(g, 407, Y, 'C_1', 'C_2', ACENTO); } else { rotulo(g, 112, Y, 'R_1 + R_2', `cc-cuenta ${ACENTO}`); rotulo(g, 407, Y, 'C_1 + C_2', `cc-cuenta ${ACENTO}`); } S.forEach((q, j) => rotulo(g, 259.5, Y + (i ? 6 : -2) + (j - (S.length - 1) / 2) * 24, q, NOMBRE)); return { g };
    });
    return { pinta: ({ t }) => F.forEach(({ g }, i) => { const k = t < .01 ? 1 : i ? va(t, 4.4, 5) * (1 - va(t, 8.4, 9)) : 1 - va(t, 4.4, 5) + va(t, 8.4, 9); pon(g, { opacity: k > .996 ? null : r2(.3 + .7 * k) }); }), corre: vuelve(9) };
  }
};

/* ---------- En paralelo ----------
   Todos con el voltaje de la pila: sus tanques tienen el mismo nivel. Al juntarlos queda uno solo, tan ancho como los tres; sus placas,
   también. Arriba, el circuito, con las placas del ancho de su tanque. */
const paralelo = {
  inicio: o => ({ cs: [2, 3, 6], V: 6, t: 0, d: false, k: 0, ...(o.caso ? {} : {}) }),
  final: { t: 12 },
  caja: (modo, { caso }) => (caso ? [0, 0, 400, 300] : [0, 0, W, H]),
  arma: (capa, { cs, V, caso }) => {
    const n = cs.length, suma = cs.reduce((a, b) => a + b, 0), kx = caso ? 21 : 26, ky = caso ? 21 : 26, y0 = caso ? 238 : 418, aire_ = caso ? 34 : 36, x0 = caso ? 200 : 319, junto = x0 - suma * kx / 2, sep = (n - 1) * aire_, lugar = (i, k) => { let x = x0 - (suma * kx + sep) / 2; for (let j = 0; j < i; j++) x += cs[j] * kx + aire_; let z = junto; for (let j = 0; j < i; j++) z += cs[j] * kx; return mezcla(x, z, k); };
    const cir = grupo(capa), cables = grupo(cir), b = caso ? null : bateria(cir, V, 0, 70, 96), top = 34, bot = 178, m = (top + bot) / 2;
    const h = b ? [hilo(cables), hilo(cables)] : []; const K = b ? cs.map(() => ({ a: traza(cables, null, 'cc-cable'), g: grupo(cir) })) : []; K.forEach(({ g }, i) => { const w = cs[i] * kx; for (const s of [-1, 1]) recta(g, -w / 2 + .5, m + s * 11 - 3.5, w - 1, 7, 'cc-metal'); }); const N = b ? cs.flatMap((_, i) => [top, bot].map(y => ({ i, c: circulo(cir, 0, y, 4.6, 'cc-nodo') }))) : [], una = b ? grupo(cir) : null; if (una) for (const s of [-1, 1]) recta(una, junto, m + s * 11 - 3.5, suma * kx, 7, 'cc-metal');
    const T = cs.map(() => tanque(capa, { kx, ky })), J = tanque(capa, { kx, ky }), c = cs.map(v => rotulo(capa, 0, y0 + 28, `${v} µF`, LEE)), q = cs.map(() => rotulo(capa, 0, 0, '', NOMBRE)), cj = rotulo(capa, x0, y0 + 28, `${cs.join(' + ')} = ${suma} µF`, `${LEE} ${ACENTO}`), qj = rotulo(capa, x0, y0 - (V + .7) * ky - 9, `${suma * V} µC`, `${NOMBRE} ${ACENTO}`), v = caso ? cota(capa, { dx: 11, letra: NOMBRE }) : null;
    return {
      pinta: ({ t, d, k: mano }) => {
        const u = V * (1 - Math.exp(-Math.max(0, t - .6) / .7)), U = u > V - .05 ? V : u, k = d ? mano : va(t, 5.2, 7) * (1 - va(t, 13, 14.6)), J1 = va(k, .985, 1), H_ = V + .7;
        T.forEach((z, i) => { const x = lugar(i, k), w = cs[i] * kx; z(x, y0, cs[i], U, H_); claro(z.g, 1 - J1); pon(c[i], { x: r1(x + w / 2) }); pon(q[i], { x: r1(x + w / 2), y: r1(y0 - H_ * ky - 9) }); escribe(q[i], `${num(cs[i] * U, 0)} µC`); claro(q[i], U > .5 ? 1 - va(k, 0, .3) : 0); claro(c[i], 1 - va(k, 0, .3)); });
        J(junto, y0, suma, U, H_); claro(J.g, J1); claro(cj, va(k, .9, 1)); claro(qj, va(k, .9, 1)); if (b) { const x = lugar(n - 1, k) + cs[n - 1] * kx / 2; h[0](-U * 34, b.mas, [b.mas[0], top], [x, top]); h[1](U * 34, b.menos, [b.menos[0], 56], [116, 56], [116, bot], [x, bot]); } K.forEach(({ a, g }, i) => { const x = lugar(i, k) + cs[i] * kx / 2; lleva(g, x, 0); pon(a, { d: `M${r1(x)} ${top}V${m - 12}M${r1(x)} ${m + 12}V${bot}` }); claro(g, 1 - J1); }); N.forEach(({ i, c: z }) => { pon(z, { cx: r1(lugar(i, k) + cs[i] * kx / 2) }); }); if (una) claro(una, J1); if (v) { const x = lugar(n - 1, k) + cs[n - 1] * kx + 18; v(x, y0 - U * ky, x, y0, U > .6 ? `${num(U, 0)} V` : ''); }
      },
      corre: ({ t, d }, seg) => { const q = t + seg; if (d) return t < 5 ? { t: q } : null; return { t: q > 16 ? q - 11 : q }; },
      asas: [{ nombre: 'Juntar los condensadores', en: ({ t, d, k }) => (t < 4 ? null : [lugar(n - 1, d ? k : va(t, 5.2, 7) * (1 - va(t, 13, 14.6))) + cs[n - 1] * kx, y0 - V * ky / 2]), ...TOMA, clase: 'cc-asa', zona: { x: -cs[n - 1] * kx, y: -V * ky / 2, width: cs[n - 1] * kx + 12, height: V * ky }, dicho: ({ k }) => (k > .98 ? `juntos: ${suma} microfaradios` : 'separados'), toma: ({ t, d, k }) => ({ d: true, k: d ? k : r2(va(t, 5.2, 7) * (1 - va(t, 13, 14.6))) }), mueve: (e, x) => { const a = lugar(n - 1, 0) + cs[n - 1] * kx, b = lugar(n - 1, 1) + cs[n - 1] * kx; return { k: r2(imana(clamp((a - x) / (a - b), 0, 1), [0, 1], .12)) }; }, suelta: ({ k }) => ({ k: Math.round(k) }), pasa: (e, z) => ({ d: true, t: Math.max(e.t, 5), k: z > 0 ? 0 : 1 }) }]
    };
  }
};

/* ---------- En serie ----------
   La misma carga en todos: cada uno tiene los mismos cuadritos. Los niveles se suman hasta el voltaje de la batería, y el equivalente, con esos
   mismos cuadritos y todo ese voltaje, tiene que ser más angosto que cualquiera. «m»: en un ejemplo, se llenan al revelar la respuesta. */
const serie = {
  inicio: o => ({ cs: [2, 3, 6], V: 12, t: 0, m: 1, ...(o.ejemplo ? { m: 0 } : {}) }),
  final: { t: 9, m: 1 },
  caja: (modo, { caso, ejemplo: x }) => (caso ? [0, 0, 400, 300] : [0, 0, W, x ? 420 : H]),
  arma: (capa, { cs, V, caso, ejemplo: ej }) => {
    const n = cs.length, Q = V / cs.reduce((a, c) => a + 1 / c, 0), Ce = Q / V, vs = cs.map(c => Q / c), ky = (caso ? 189 : ej ? 312 : 336) / V, kx = caso ? 21 : Math.min(23.4, (ej ? 122 : 140) / Math.max(...cs)), y0 = caso ? 238 : ej ? 384 : 430, X = caso ? 128 : 327, xe = caso ? 312 : 489, y = i => y0 - vs.slice(i + 1).reduce((a, b) => a + b, 0) * ky;
    let h = null; if (!caso) { const cables = grupo(capa), w = V === 12 ? 118 : 74, by = V === 12 ? y0 - 226 : y0 - 262, b = bateria(capa, V, 2, by, w), xs = 165, arriba = y0 - V * ky - 32, abajo = y0 + 16, P = [], ym = i => y(i) - vs[i] * ky / 2; let u = arriba; for (let i = 0; i < n; i++) { P.push([u, ym(i) - 7]); u = ym(i) + 7; simbolo(capa, xs, ym(i), { w: 34, h: 14 }); rotulo(capa, xs + 22, ym(i) + 8, `${cs[i]} µF`, LEE, der); } h = [hilo(cables, [xs, P[0][1]], [xs, arriba], [b.mas[0], arriba], b.mas), ...P.slice(1).map(([a, c]) => hilo(cables, [xs, c], [xs, a])), hilo(cables, b.menos, [b.menos[0], by - 14], [w + 14, by - 14], [w + 14, abajo], [xs, abajo], [xs, u])]; }
    const T = cs.map(() => tanque(capa, { kx, ky, pared: 4 })), J = tanque(capa, { kx, ky, pared: 4 }), cot = cs.map(() => cota(capa, { dx: 11, letra: NOMBRE })), lados = caso ? cs.map((c, i) => rotulo(capa, X - Math.max(...cs) * kx / 2 - 10, y(i) - vs[i] * ky / 2 + 7, `${c} µF`, NOMBRE, izq)) : [], ce = rotulo(capa, xe, y0 + 28, `${num(Ce)} µF`, `${LEE} ${ACENTO}`), q = rotulo(capa, caso ? X : X, y0 - V * ky - 12, `${num(Q)} µC en cada uno`, NOMBRE), ig = caso ? rotulo(capa, (X + Math.max(...cs) * kx / 2 + xe - Ce * kx / 2) / 2 + 10, y0 - V * ky / 2 + 8, '=', 'cc-igual') : null; void lados; void ig;
    return {
      pinta: ({ t, m }) => {
        const k = m ? va(t, .8, 4.4) * (ej ? 1 : 1 - va(t, 12, 13.2)) : 0, si = m ? va(t, 4.2, 4.8) * (ej ? 1 : 1 - va(t, 11.6, 12)) : 0; T.forEach((z, i) => { const w = cs[i] * kx; z(X - w / 2, y(i), cs[i], vs[i] * k, vs[i] + (i ? 0 : 8 / ky)); const x = X + Math.max(...cs) * kx / 2 + 14; cot[i](x, y(i) - vs[i] * ky + 1, x, y(i) - 1, `${num(vs[i])} V`); claro(cot[i].g, si); });
        J(xe - Ce * kx / 2, y0, Ce, V * k, m || !ej ? V + 8 / ky : 0); claro(J.g, ej ? m * va(t, .2, .8) : 1); claro(ce, ej ? si : 1); claro(q, si); if (h) h.forEach(z => z(k * 176));
      },
      corre: ({ t, m }, seg) => { if (!m) return null; const q = t + seg; if (ej) return t < 6 ? { t: Math.min(6, q) } : null; return { t: q > 13.6 ? 0 : q }; }
    };
  }
};

/* ---------- Producto entre suma ----------
   Con la carga C₁C₂, un tanque queda tan alto como ancho es el otro: son el mismo rectángulo, parado y acostado. Apilados miden C₁ + C₂ de alto; el
   equivalente, con esa altura y la misma área, mide C₁C₂ ÷ (C₁ + C₂) de ancho. */
const PS = { u: 34, X: 150, y0: 428, xe: 374 };
const producto = {
  inicio: { a: 3, b: 6, t: 0, d: false },
  final: { t: 9 },
  caja: CAJA,
  arma: capa => {
    const { u, X, y0, xe } = PS, A = tanque(capa, { kx: u, ky: u, pared: 4 }), B = tanque(capa, { kx: u, ky: u, pared: 4 }), J = tanque(capa, { kx: u, ky: u, pared: 4 }), ca = cota(capa, { dx: 11, letra: LETRA }), cb = cota(capa, { dx: 11, letra: LETRA }), wa = cota(capa, { dy: -12, letra: LETRA }), wb = cota(capa, { dy: 27, letra: LETRA }), al = cota(capa, { dx: 12, letra: LEE }), an = rotulo(capa, xe, 0, '', `${LEE} ${ACENTO}`), S = traza(capa, null, 'cc-sombra');
    return {
      pinta: ({ a, b, t, d }) => {
        const k = va(t, .4, 1.6), top = y0 - (a + b) * u, x = X - Math.max(a, b) * u / 2, w = a * b / (a + b); B(x, y0, b, a * k, a); A(x, y0 - a * u, a, b * k, b + .2); J(xe - w * u / 2, y0, w, (a + b) * va(t, 6.2, 8), a + b + .2); claro(J.g, d ? 1 : va(t, 5.6, 6.2));
        const xr = x + Math.max(a, b) * u + 14; ca(x + a * u + 14, top + 1, x + a * u + 14, y0 - a * u - 1, 'C_2'); cb(xr, y0 - a * u + 1, xr, y0 - 1, 'C_1'); wa(x, top - 12, x + a * u, top - 12, 'C_1'); wb(x, y0 + 12, x + b * u, y0 + 12, 'C_2');
        // El de arriba, acostado: gira, baja y queda encima del otro. Son el mismo rectángulo.
        const g = va(t, 2.2, 4), o = d ? 0 : va(t, 1.9, 2.2) * (1 - va(t, 4.8, 5.3)), cx = mezcla(x + a * u / 2, x + b * u / 2, g), cy = mezcla(y0 - a * u - b * u / 2, y0 - a * u / 2, g), q = g * PI / 2, P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, n]) => { const X = m * a * u / 2, Y = n * b * u / 2; return [cx + X * Math.cos(q) - Y * Math.sin(q), cy + X * Math.sin(q) + Y * Math.cos(q)]; }); pon(S, { d: camino(...P) + 'Z' }); claro(S, o); for (const q of [ca, cb]) claro(q.g, 1 - o);
        const s = d ? 1 : va(t, 7.8, 8.4); al(xe + w * u / 2 + 16, top + 1, xe + w * u / 2 + 16, y0 - 1, 'C_1 + C_2'); claro(al.g, s); pon(an, { y: y0 + 27 }); escribe(an, `C_e = ${num(w, 2)} µF`); claro(an, s);
      },
      corre: ({ t }, seg) => (t < 9 ? { t: Math.min(9, t + seg) } : null),
      asas: [{ nombre: 'Las dos capacitancias', en: ({ a, b, t }) => (t < 5.4 ? null : [X - Math.max(a, b) * u / 2 + a * u, y0 - (a + b) * u]), ...TOMA, dicho: ({ a, b }) => `${a} y ${b} microfaradios: ${num(a * b / (a + b), 2)}`, toma: () => ({ d: true, t: 9 }), mueve: ({ a, b }, x, y) => { const L = X - Math.max(a, b) * u / 2, na = clamp(Math.round((x - L) / u), 1, 6); return { a: na, b: clamp(Math.round((y0 - na * u - y) / u), 1, 6) }; }, pasa: (e, z, q) => (/Up|Down/.test(q) ? { d: true, t: 9, b: clamp(e.b + z, 1, 6) } : { d: true, t: 9, a: clamp(e.a + z, 1, 6) }) }]
    };
  },
  dice: ({ a, b }) => ({ ce: fr(`${a} × ${b}`, `${a} + ${b}`), v: `${num(a * b / (a + b), 2)}&nbsp;µF` }),
  todos: () => [{ a: 5, b: 6 }]
};

/* ---------- Se reparten una carga ----------
   El de 3 µF, con 10 V, trae 30 µC. Al abrir las llaves pasa carga a los otros dos hasta que los tres quedan al mismo nivel: 5 V. En todo momento
   hay 30 cuadritos. El de 1 µF la recibe a través del de 2, así que va atrás: por cada llave pasa carga según la diferencia de niveles, y la
   solución son dos exponenciales. «p» va de 1, al abrir, a 0, cuando ya están parejos. */
const RE = { cs: [1, 2, 3], kx: 54, ky: 26, y0: 400, x: 34, sep: 38, T: 13 };
const NIVELES = (() => { const r = Math.sqrt(13) / 3, L = [(7 / 3 - r) / 2, (7 / 3 + r) / 2], v = L.map(l => [1, 1 - l, (1 - l) / (1 - 3 * l)]), b = 5 * (v[0][1] - 1) / (v[1][1] - v[0][1]), a = -5 - b; return p => [0, 1, 2].map(i => 5 + a * v[0][i] * p + b * v[1][i] * p ** (L[1] / L[0])); })();
const reparte = {
  inicio: { ver: '', t: 0, d: false, a: 0, k: 0 },
  final: { t: 10, a: 1, k: 1 },
  caja: m => (m === 'tele' ? CAJA() : [0, 84, W, H - 84]),
  arma: (capa, { ver: v }) => {
    const { cs, kx, ky, y0, x, sep, T } = RE, junta = v === 'junto', lugar = (i, g) => { let a = x, b = 98; for (let j = 0; j < i; j++) { a += cs[j] * kx + sep; b += cs[j] * kx; } return mezcla(a, b, g); }, tubo = [0, 1].map(() => ({ g: grupo(capa) })), Z = cs.map(() => tanque(capa, { kx, ky })), J = tanque(capa, { kx, ky });
    tubo.forEach(q => { q.r = recta(q.g, 0, 0, sep, 18, 'cc-tubo'); q.a = recta(q.g, 0, 3, sep, 12, 'cc-agua'); q.l = grupo(q.g, sep / 2, 9); circulo(q.l, 0, 0, 12, 'cc-llave'); q.m = linea(q.l, -10, 0, 10, 0, 'cc-llave__mango'); });
    const c = cs.map(n => rotulo(capa, 0, y0 + 30, `${n} µF`, LEE)), n = cs.map((q, i) => rotulo(capa, 0, 0, v === 'incognitas' ? `Q_${i + 1}` : `${q * 5} µC`, v === 'incognitas' ? 'cc-en-agua' : `${LEE} ${ACENTO}`)), raya = linea(capa, x - 24, 0, W - 10, 0, 'cc-igualado'), rv = rotulo(capa, W - 10, 0, v === 'incognitas' ? 'V' : '5 V', LETRA, izq), i30 = rotulo(capa, 0, 0, '30 µC', `${LEE} ${ACENTO}`), cj = cota(capa, { dy: 29, letra: LEE }), vj = cota(capa, { dx: 12, letra: LEE });
    return {
      pinta: ({ t, a, k }) => {
        const V = NIVELES(1 - k), g = junta ? va(t, 5.4, 7.2) : 0, J1 = va(g, .985, 1), fijo_ = va(k, .985, 1);
        Z.forEach((z, i) => { const X = lugar(i, g); z(X, y0, cs[i], V[i], 10.8); claro(z.g, 1 - J1); pon(c[i], { x: r1(X + cs[i] * kx / 2) }); claro(c[i], 1 - va(g, 0, .2)); const en = v === 'incognitas' ? y0 - 5 * ky / 2 + 14 : y0 - 5 * ky - 16; pon(n[i], { x: r1(X + cs[i] * kx / 2), y: r1(en) }); claro(n[i], junta ? 0 : v === 'incognitas' ? va(k, .6, 1) : fijo_); });
        tubo.forEach((q, i) => { lleva(q.g, lugar(i, 0) + cs[i] * kx, y0 - 34); claro(q.g, 1 - va(g, 0, .12)); claro(q.a, a > .5 ? 1 : 0); pon(q.m, { transform: `rotate(${r1(90 - 90 * a)})` }); });
        J(lugar(0, 1), y0, 6, 5, 10.8); claro(J.g, J1); claro(raya, junta ? 0 : fijo_); pon(raya, { y1: y0 - 5 * ky, y2: y0 - 5 * ky }); claro(rv, junta ? 0 : fijo_); pon(rv, { y: y0 - 5 * ky - 12 }); const X3 = lugar(2, 0) + cs[2] * kx / 2; pon(i30, { x: X3, y: y0 - 10.8 * ky - 8 }); claro(i30, (1 - va(k, 0, .15)) * (1 - g));
        const X0 = lugar(0, 1); cj(X0, y0 + 16, X0 + 6 * kx, y0 + 16, 'C_e = 6 µF'); vj(X0 + 6 * kx + 18, y0 - 5 * ky, X0 + 6 * kx + 18, y0, '5 V'); claro(cj.g, J1); claro(vj.g, J1);
      },
      corre: ({ t, a, k, d }, seg) => { const q = d ? t : junta ? Math.min(9, t + seg) : t + seg > T ? 0 : t + seg, abre = d ? d === 'abre' : junta ? q > 1.2 : q > 1.8 && q < T - .6, na = r2(hasta(a, abre ? 1 : 0, seg * 2.4)), nk = abre ? (na > .6 ? (k > .997 ? 1 : 1 - (1 - k) * Math.exp(-seg * 1.5)) : k) : d ? k : q < 1 && !junta ? 0 : k; return d && na === a && nk === k ? null : junta && t >= 9 && nk === k ? null : { t: q, a: na, k: nk }; },
      asas: junta ? [] : [{ nombre: 'Las llaves', en: () => [lugar(1, 0) + cs[1] * kx + sep / 2, y0 - 25], ...TOMA, clase: 'cc-asa', zona: { x: -30, y: -30, width: 60, height: 60 }, dicho: ({ a }) => (a > .5 ? 'abiertas: los tres al mismo nivel' : 'cerradas'), toma: e => (e.a > .5 ? { d: 'cierra', a: 0, k: 0 } : { d: 'abre' }), mueve: () => null, pasa: e => (e.a > .5 ? { d: 'cierra', a: 0, k: 0 } : { d: 'abre' }) }]
    };
  }
};

// Con «menos movimiento», o impresa, cada pieza va quieta en el momento en que se entiende sola.
const quieta = (P, o, e) => (typeof P.final === 'function' ? P.final({ ...e, ...o }) : P.final || {});
const PIEZAS = Object.fromEntries(Object.entries({ globo, solo, prueba, tierra, cuenta, mide, letras, adentro, punto, cuadros, comas, lineas, cual, escala, ejemplo, carga, placas, lleno, nueve, separa, destello, nombre, icono, reves, paralelo, serie, producto, reparte }).map(([n, P]) => [n, { ...P, inicio: o => { const e = typeof P.inicio === 'function' ? P.inicio(o) : P.inicio; return { ...e, ...(o.fijo || sinMovimiento.matches ? quieta(P, o, e) : {}) }; } }]));
arranca(PIEZAS);
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P.final) p.va(quieta(P, {}, p.estado())); }));
// Un ejemplo no enseña su resultado antes de tiempo: su dibujo lo cuenta cuando la respuesta se revela con la flecha.
for (const p of piezas) {
  const r = p.svg.closest('.ejemplo')?.querySelector('.tele-respuesta[data-revela]'); if (!r) continue;
  new MutationObserver(() => { const m = +r.classList.contains('es-revelado'); if (p.estado().m !== m) p.va({ m, t: 0 }); }).observe(r, { attributes: true, attributeFilter: ['class'] });
}
