/* piezas-concentracion.js — los dibujos de «Concentración de disoluciones» (Química, tema 3). El motor es assets/js/piezas.js y los pasos,
   pasos-piezas.js.

   Una sola idea manda: una sola raya. Arriba, el soluto, en terracota; abajo, toda la disolución. El soluto cruza la raya y cae: por eso
   cuenta dos veces, solo arriba y adentro abajo. Cambian las unidades; la raya es la misma.
     sobres   2 sobres en 1 L y 3 sobres en 3 L: la que lleva más polvo queda más aguada;
     mar      100 g de agua de mar se secan al sol: quedan 3.5 g;
     suero    0.9 g en cada 100 mL; en la bolsa de 1 L, diez veces eso;
     alcohol  70 mL y 30 mL que juntos no llegan a 100: se completa hasta la marca;
     millon   1 kg de agua son un millón de cubitos de 1 mg;
     moles    1 mol en 1 L, 2 mol en 1 L y 1 mol en medio litro;
     formas   las cinco fracciones, sobre la misma raya;
     aforo    250 mL de CuSO₄ 0.20 M, paso por paso;
     azucar   el azúcar también ocupa lugar: no cabe el litro completo de agua;
     servir   al servir, la molaridad es la misma; con más agua, baja;
     acido    agua sobre ácido salpica; ácido sobre agua, no.
   Nada va a ojo: los frascos llevan su volumen de verdad, rebanada por rebanada, también inclinados; el color sale de la concentración
   (ley de Beer); lo que cae, cae a la tercera parte de su velocidad. */
import { arranca, clamp, crea, escribe, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, lleva, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, bolitas, entre, puntos, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { conPasos, corre, letra, pasos, reloj, renglon, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';

const FIS = '../../fisica/img/';
const TAM = { 'conc-vitrolero': [480, 829], 'conc-sobre-naranja': [300, 403], 'conc-sobre-blanco': [300, 403], 'conc-suero': [520, 1173], 'conc-alcohol': [210, 580], 'conc-mar': [1100, 367], 'conc-probeta': [340, 1033], 'conc-vaso': [420, 501], 'conc-mano': [620, 285], 'lab-sal': [414, 109], 'lab-piseta': [371, 730], '../biologia/img/cadena-sol': [512, 512], [`${FIS}calor-cuchara`]: [93, 920], [`${FIS}fluidos-vaso-agua`]: [396, 502] };
const alto = (n, w) => w * TAM[n][1] / TAM[n][0], img = (p, n, x, y, w, h = alto(n, w), a = {}) => crea('image', { href: n.includes('/') ? `${n}.webp` : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);
const elige = (D, modo) => D[modo] || D.tele, en = (p, x, y) => crea('g', { transform: `translate(${r1(x)} ${r1(y)})` }, p), poli = L => L.length ? `M${L.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z` : 'M0 0';
const uno = (p, x, y, s, c, ancla) => renglon(p, x, y, [[s]], c, ancla)[0], dicho = (L, k) => L.forEach(q => q(k));
// Un renglón que primero dice una cosa y luego, otra.
const relevo = (p, x, y, A, B, c, ancla) => { const a = renglon(p, x, y, A, c, ancla), b = renglon(p, x, y, B, c, ancla); return k => { dicho(a, 1 - 2 * k); dicho(b, 2 * k - 1); }; };
// La raya: lo de arriba, el soluto; lo de abajo, toda la disolución. t: el tamaño de la letra (42, 48 o 60).
const raya = (p, x, y, W) => linea(p, x - W / 2, y, x + W / 2, y, 'con-raya'), sobreRaya = t => -t * .36, bajoRaya = t => t * 1.04;
const caida = U => 980 * U / 9;   // la caída a un tercio de su velocidad; U: cuánto mide un centímetro

/* ---------- Lo que se ve caer ---------- */
// Granos de tres tamaños: se encogen al disolverse.
function granos(p, c, d = 4) {
  const N = [1, 2, 3].map(i => [`con-polvo ${c} con-polvo--orilla`, `con-polvo ${c}`].map((k, j) => traza(p, '', k, { 'stroke-width': r2(d * i / 3 + (j ? 0 : d * .3)) })));
  return B => B.forEach((L, i) => N[i].forEach(n => pon(n, { d: puntos(L) })));
}
// Un chorro: se ve lo que salió entre a y b y todavía va en el aire. Sale de [x0, y0], cae hasta y1 y se adelgaza al caer.
function chorro(p, tinta, v) {
  const n = traza(p, '', 'con-chorro'); if (tinta) n.style.fill = tono(tinta, v);
  return (t, a, b, [x0, y0], y1, { g, vx = 0, ancho = 5 }) => {
    const s1 = Math.min(t - a, Math.sqrt(2 * Math.max(0, y1 - y0) / g)), s0 = Math.max(0, t - b), si = s1 > s0 + .004; ver(n, si); if (!si) return;
    const I = [], D = []; for (let i = 0; i <= 14; i++) { const s = mezcla(s0, s1, i / 14), x = x0 + vx * s, y = y0 + g * s * s / 2, m = ancho / 2 * Math.sqrt(170 / (170 + g * s)); I.push([x - m, y]); D.unshift([x + m, y]); } pon(n, { d: poli([...I, ...D]) });
  };
}
// El color de cada líquido según lo cargado que está: la naranja, en sobres por litro; el sulfato de cobre, en moles por litro; lo que va en
// terracota, por la parte que es soluto. La misma concentración lleva siempre el mismo color. Entre punto y punto, en línea recta.
const TONOS = {
  naranja: [[0, 207, 230, 238], [.3, 241, 221, 182], [1, 251, 194, 112], [2, 243, 146, 42], [3.8, 226, 110, 14]],
  cobre: [[0, 207, 230, 238], [.05, 184, 216, 233], [.1, 161, 202, 228], [.2, 124, 180, 219], [.4, 82, 154, 209], [.8, 54, 137, 201]],
  terra: [[0, 207, 230, 238], [.12, 222, 222, 220], [.3, 236, 203, 185], [.7, 231, 156, 122], [1, 216, 117, 74]]
};
function tono(n, v) { const L = TONOS[n]; let i = 1; while (i < L.length - 1 && L[i][0] < v) i++; const a = L[i - 1], b = L[i], k = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return `rgb(${[1, 2, 3].map(j => Math.round(mezcla(a[j], b[j], k))).join(' ')})`; }
// Mientras se revuelve, la concentración no es la misma arriba que abajo.
function degradado(p, tinta, n = 2) {
  const id = unico('tinta'), g = crea('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0 }, p), P = Array.from({ length: n }, (_, i) => crea('stop', { offset: r2(i / (n - 1)) }, g));
  return { url: `url(#${id})`, pon(y1, y2, C, D) { pon(g, { y1: r1(y1), y2: r1(y2) }); P.forEach((q, i) => pon(q, { 'stop-color': tono(tinta, C[i]), ...(D ? { offset: r2(clamp(D[i], 0, 1)) } : {}) })); } };
}
// La cuchara entra, revuelve y sale: 3.4 segundos.
function cuchara(p, x, piso, L, A) {
  const g = crea('g', {}, p), k = L / 920; img(g, `${FIS}calor-cuchara`, -60.5 * k, -L, 93 * k);
  return u => { const si = u > 0 && u < 3.4; ver(g, si); if (!si) return; const m = va(u, .6, 1.1) * (1 - va(u, 2.3, 2.7)), f = TAU * .8 * (u - .8), dx = A * Math.cos(f) * m; lleva(g, x + dx, piso - 4 - 4 * (1 + Math.sin(f)) * m - L * 1.02 * (1 - va(u, 0, .8) + va(u, 2.6, 3.4)), -dx / L * GR * 1.3); };
}

/* ---------- Frascos que se inclinan ---------- */
/* Un frasco redondo. R: su radio por dentro en cada paso de alto h; ml: cuántas unidades cúbicas del dibujo son un mililitro; pico: hasta
   dónde sale el labio. Inclinado, el agua sigue horizontal y sigue siendo la misma: se suma rebanada por rebanada. */
function vasija(R, h, ml, pico = R[R.length - 1]) {
  const n = R.length - 1, H = n * h, V = [0], S = [...R.map((r, i) => [-r, i * h]), ...R.map((r, i) => [r, i * h]).reverse()], M = H + Math.max(...R);
  for (let i = 1; i <= n; i++) V.push(V[i - 1] + Math.PI * h * (R[i - 1] ** 2 + R[i - 1] * R[i] + R[i] ** 2) / 3 / ml);
  const gajo = (r, d) => d >= r ? 0 : d <= -r ? Math.PI * r * r : r * r * Math.acos(d / r) - d * Math.sqrt(r * r - d * d);
  const bajo = (L, a) => { const c = Math.cos(a), s = Math.max(1e-4, Math.sin(a)); let v = 0; for (let i = 0; i <= n; i++) v += gajo(R[i], (i * h * c - L) / s) * (i && i < n ? 1 : .5); return v * h / ml; };
  const derecho = v => { let i = 1; while (i < n && V[i] < v) i++; return h * (i - 1 + clamp((v - V[i - 1]) / (V[i] - V[i - 1]), 0, 1)); };
  const C = Array.from({ length: 171 }, (_, g) => g ? bajo(H * Math.cos(g / GR) - pico * Math.sin(g / GR), g / GR) : V[n]);   // cuánto le cabe a cada inclinación, sin tirarse
  return {
    H, pico, alto: derecho, radio: y => R[clamp(Math.round(y / h), 0, n)],
    // A qué altura queda el agua, medida desde el centro del fondo.
    nivel(v, a) { a = Math.abs(a); if (a < .012) return derecho(v); let lo = -M, hi = M; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (bajo(m, a) < v) lo = m; else hi = m; } return (lo + hi) / 2; },
    // Cuánto hay que inclinarlo para que le quede v.
    giro(v) { let g = 1; while (g < 170 && C[g] > v) g++; return (g - 1 + clamp((C[g - 1] - v) / (C[g - 1] - C[g]), 0, 1)) / GR; },
    labio: a => [pico * Math.cos(a) + H * Math.sin(a), pico * Math.sin(a) - H * Math.cos(a)],
    // La silueta del agua, ya inclinada, con el centro del fondo en [0, 0].
    corte(L, a) { const c = Math.cos(a), s = Math.sin(a), P = S.map(([x, y]) => [x * c + y * s, x * s - y * c]), Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], ip = p[1] >= -L, iq = q[1] >= -L; if (ip) Q.push(p); if (ip !== iq) Q.push([p[0] + (q[0] - p[0]) * (-L - p[1]) / (q[1] - p[1]), -L]); }); return Q; }
  };
}
// El frasco dibujado: el líquido, lo que lleva adentro y el vidrio encima.
function frasco(p, V, tinta, vidrio) {
  const g = crea('g', {}, p), G = degradado(g, tinta), agua = traza(g, '', 'con-agua'), nivel = traza(g, '', 'con-nivel'), dentro = crea('g', {}, g), v = crea('g', {}, g); agua.style.fill = G.url; vidrio(v);
  return { g, dentro, v, pon(x, y, a, ml, C = [0, 0]) {
    lleva(g, x, y); pon(v, { transform: a ? `rotate(${r2(a * GR)})` : null }); const si = ml > .05; [agua, nivel].forEach(q => ver(q, si)); if (!si) return 0;
    const L = V.nivel(ml, a), P = V.corte(L, a), d = poli(P), X = P.filter(q => Math.abs(q[1] + L) < .01).map(q => q[0]).sort((m, n) => m - n); pon(agua, { d });
    pon(nivel, { d: X.map((q, i) => `${i % 2 ? 'H' : 'M'}${r1(q)}${i % 2 ? '' : ` ${r1(-L)}`}`).join('') });   // de orilla a orilla del vidrio: entre la panza y el cuello hay aire
    G.pon(-L, Math.max(...P.map(q => q[1])) + .1, C); return L;
  } };
}
// El matraz aforado de 250 mL, por dentro: su radio en cada milímetro. La marca está a 152 mm. Uno de un litro es el mismo, 1.587 veces más grande.
const RM = [26.5, 28.92, 30.92, 32.17, 33.19, 34.04, 34.75, 35.37, 35.92, 36.4, 36.82, 37.18, 37.5, 37.77, 38.02, 38.23, 38.41, 38.56, 38.69, 38.79, 38.87, 38.93, 38.97, 38.98, 38.97, 38.93, 38.87, 38.79, 38.68, 38.54, 38.39, 38.21, 38, 37.77, 37.51, 37.23, 36.91, 36.56, 36.19, 35.78, 35.35, 34.89, 34.41, 33.9, 33.38, 32.82, 32.24, 31.63, 30.99, 30.34, 29.67, 28.98, 28.27, 27.54, 26.79, 26.02, 25.23, 24.42, 23.61, 22.8, 21.99, 21.17, 20.32, 19.47, 18.61, 17.76, 16.92, 16.1, 15.31, 14.55, 13.8, 13.19, 12.48, 11.8, 11.15, 10.53, 9.97, 9.46, 9.01, 8.59, 8.18, 7.81, 7.48, 7.18, 6.9, 6.68, ...Array(119).fill(6.5)], MARCA = 152;
const matraz = (p, E, e, tinta) => { const V = vasija(RM.map(r => r * E), E, 1000 * e ** 3); return { V, ...frasco(p, V, tinta, v => { img(v, 'lab-matraz', -43 * E, -207 * E, 86 * E, 211 * E); traza(v, `M${r1(-9.4 * E)} ${r1(-MARCA * E)}H${r1(9.4 * E)}`, 'con-marca con-marca--azul'); }) }; };
const junto = (p, x, piso, E, s) => letra(p, r1(x + 9.4 * E + 9), r1(piso - MARCA * E + 9), s, 'con-26', 'start');   // lo que le cabe, junto a su marca
// La piseta, con la punta en [0, 0]. E: cuánto mide un milímetro.
const piseta = (p, E, espejo) => { const g = crea('g', {}, p); img(crea('g', { transform: espejo ? 'scale(-1 1)' : null }, g), 'lab-piseta', -2.07 * E, -31.21 * E, 61.84 * E); return (x, y, o) => { tinte(g, o); lleva(g, x + (1 - o) * (espejo ? -40 : 40), y); }; };
// El vaso de precipitados, visto de lado. w: la mitad de su ancho por dentro. Derecho, su agua es un rectángulo con las esquinas redondas.
const VASO = { izq: 24.2, der: 370.9, piso: 490.3, borde: 3.6, pico: 419.4, W: 420 }, ALTO = (VASO.piso - VASO.borde) / (VASO.der - VASO.izq);
const vaso = (p, x, piso, w) => { const k = 2 * w / (VASO.der - VASO.izq); return img(p, 'conc-vaso', x - (VASO.izq + VASO.der) / 2 * k, piso - VASO.piso * k, VASO.W * k); };
const llena = (x, w, y, piso, r = 10) => { const a = Math.min(r, Math.max(0, piso - y)); return `M${r1(x - w)} ${r1(y)}V${r1(piso - a)}Q${r1(x - w)} ${r1(piso)} ${r1(x - w + a)} ${r1(piso)}H${r1(x + w - a)}Q${r1(x + w)} ${r1(piso)} ${r1(x + w)} ${r1(piso - a)}V${r1(y)}Z`; };

/* ---------- Una lupa fija ---------- */
function lupa(p, [x0, y0, r0], [x1, y1, R]) {
  const g = crea('g', {}, p), id = unico('lupa'); traza(g, tangentes([x1, y1, R], [x0, y0, r0]), 'con-cono'); circulo(g, x0, y0, r0, 'con-aro'); const v = en(g, x1, y1); circulo(crea('clipPath', { id }, v), 0, 0, R); circulo(v, 0, 0, R, 'con-lente__fondo');
  const dentro = crea('g', { 'clip-path': `url(#${id})` }, v); circulo(v, 0, 0, R, 'con-lente'); return { g, dentro };
}

/* ---------- 2 y 7 · Arriba de la raya, los sobres; abajo, el frasco ---------- */
// El frasco es el mismo dibujo en las dos: por dentro mide D centímetros de ancho. Su boca queda en y.
const JARRO = { izq: 17.5, der: 453.5, piso: 773, W: 480 };
function jarro(p, x, y, U, D, tinta) {
  const w = D * U / 2, k = 2 * w / (JARRO.der - JARRO.izq), piso = y + JARRO.piso * k, ry = .06 * w, sube = 1000 / (Math.PI * D * D / 4) * U, G = degradado(p, tinta), agua = traza(p, '', 'con-agua'), cara = crea('ellipse', { cx: r1(x), rx: r1(w), ry: r1(ry), class: 'con-cara' }, p), dentro = crea('g', {}, p);
  agua.style.fill = G.url; img(p, 'conc-vitrolero', x - (JARRO.izq + JARRO.der) / 2 * k, y, JARRO.W * k);
  return { piso, w, dentro, a: L => piso - L * sube, pon(L, C = [0, 0]) { const s = piso - L * sube, d = `M${r1(x - w)} ${r1(s)}V${r1(piso)}A${r1(w)} ${r1(ry)} 0 0 0 ${r1(x + w)} ${r1(piso)}V${r1(s)}A${r1(w)} ${r1(ry)} 0 0 0 ${r1(x - w)} ${r1(s)}Z`; pon(agua, { d }); pon(cara, { cy: r1(s) }); G.pon(s, piso, C); } };
}
// Un sobre, parado sobre la raya. Se voltea sobre la boca del frasco, tira lo suyo y regresa vacío a su lugar.
const GIRA = .6, TIRA = .7, VUELVE = .6;
function sobre(p, n, x, y, w, xb, escrito) {
  const h = alto(n, w), g = crea('g', {}, p); img(g, n, -w / 2, -h / 2, w); if (escrito) escrito(g, w);
  return { xb, pon(u) { const k = va(u, 0, GIRA) - va(u, GIRA + TIRA, GIRA + TIRA + VUELVE); lleva(g, mezcla(x, xb, k), y - h / 2 + 12 * Math.sin(Math.PI * k), (x > xb ? -180 : 180) * k); } };
}
// n sobres sobre la raya: primero se vacía el de en medio. Regresa cada uno con la hora en que se levanta.
const fila = (p, n, img, x, y, w, escrito) => (n === 3 ? [1, 0, 2] : Array.from({ length: n }, (_, i) => i)).map((j, t) => { const xs = x + (j - (n - 1) / 2) * (w + 4); return { t0: t * 1.05, s: sobre(p, img, xs, y, w, x + (xs - x) * .3, escrito) }; });

const SB = {
  tele: { caja: [0, 0, 988, 412], col: [[4, 0, 416, 97, 304], [462, 0, 522, 137, 398]] },
  cel: { caja: [0, 0, 560, 836], col: [[4, 0, 552, 140, 412], [4, 424, 552, 140, 412]] }
};
const sobres = pasos(2, {
  caja: modo => elige(SB, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(SB, modo), hora = reloj(modo, [1.2, 8.8]), alPaso = conPasos(svg, [7.4, 1]), U = 9.6, w = 9 * U, Y = 122, base = Y - 5, g = caida(U), REV = 3.7;
    const C = o.col.map(([x, y, W, xd, xt], i) => {
      const q = en(capa, x, y), L = [1, 3][i], n = i + 2; linea(q, 0, Y, W, Y, 'con-raya'); const F = jarro(q, xd, Y + 8, U, 15, 'naranja'), P = granos(F.dentro, ''), cu = cuchara(F.dentro, xd, F.piso, 34 * U, 4.4 * U), S = fila(q, n, 'conc-sobre-naranja', xd, base, w);
      const z = azar(7 + i), M = 46, ys = F.a(L), cae = Math.sqrt(2 * (ys - base) / g), Q = S.flatMap(({ t0, s }) => Array.from({ length: M }, (_, m) => ({ t: t0 + GIRA - .08 + TIRA * (m + z()) / M, x: s.xb + (z() - .5) * w * .52, vida: .9 + .7 * z(), v: 42 + 40 * z() })));
      letra(q, xt, Y + sobreRaya(42), `${n} sobres`, 'con-42 con-soluto'); letra(q, xt, Y + bajoRaya(42), `${L} L`, 'con-42'); const R = [uno(q, xt, Y + 158, `${n / L} ${n / L > 1 ? 'sobres' : 'sobre'}`, 'con-48'), uno(q, xt, Y + 202, 'por litro', 'con-34')];
      return (u, v) => {
        S.forEach(({ t0, s }) => s.pon(u - t0)); let ya = 0; const B = [[], [], []];
        for (const p of Q) { const s = u - p.t, m = s - cae; if (s <= 0) continue; if (m >= p.vida) { ya++; continue; } if (m > 0) ya += m / p.vida; B[m <= 0 ? 2 : Math.min(2, Math.floor((1 - m / p.vida) * 3))].push([p.x, m <= 0 ? base + g * s * s / 2 : Math.min(F.piso - 2, ys + p.v * m)]); }
        P(B); const c = n / L * ya / Q.length, k = .9 * (1 - va(u, REV + .6, REV + 2.5)); F.pon(L, [c * (1 - k), c * (1 + k)]); cu(u - REV); dicho(R, va(v, 0, .5));
      };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); C.forEach(f => f(u, v)); }, corre };
  }
});

/* ---------- 3 · 100 g de agua de mar, al sol ---------- */
function bascula(p, x, plato, W, cifra) { const k = W / 1494; img(p, 'disuelve-bascula', x - W / 2, plato, W, 410 * k); const n = letra(p, x, r1(plato + 232 * k + cifra * .35), '', 'con-cifra'); n.style.fontSize = `${cifra}px`; return s => escribe(n, s); }
/* Cada día el agua baja lo que da el Sol. Se acaban de secar al cuarto día, y la sal empieza a salir cuando ya no cabe disuelta: 35.9 g en
   100 g de agua. Los 3.5 g son 60 cubitos de 3 milímetros (2.16 g/cm³). */
const DIA = .74, S0 = .33, S1 = 4.37, dio = s => { const f = s - Math.floor(s); return Math.floor(s) + (f < DIA ? (1 - Math.cos(Math.PI * f / DIA)) / 2 : 1); }, queda = s => 100 - 96.5 * clamp((dio(s) - dio(S0)) / (dio(4.16) - dio(S0)), 0, 1);
const MR = {
  tele: { caja: [0, 0, 988, 412], marco: [436, 412], x: 218, plato: 305, hor: 226, mar: [-60, 560], r: [742, 142], nombre: 634, parte: 246, res: [742, 356] },
  cel: { caja: [0, 0, 560, 752], marco: [560, 412], x: 280, plato: 305, hor: 226, mar: [-30, 620], r: [326, 524], nombre: 210, parte: 620, res: [280, 724] }
};
const mar = pasos(2, {
  caja: modo => elige(MR, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MR, modo), hora = reloj(modo, [1.2, 9.4]), alPaso = conPasos(svg, [7.4, 1.4]), [W, H] = o.marco, U = 21.5, x = o.x, piso = o.plato - 4, DURA = 6.4, id = unico('mar'), cielo = unico('cielo');
    recta(crea('clipPath', { id }, capa), 0, 0, W, H, null, { rx: 14 }); const gr = crea('linearGradient', { id: cielo, x1: 0, y1: 0, x2: 0, y2: 1 }, capa); ['arriba', 'abajo'].forEach((s, i) => crea('stop', { offset: i, class: `con-cielo--${s}` }, gr));
    const f = crea('g', { 'clip-path': `url(#${id})` }, capa); recta(f, 0, 0, W, H, 'con-cielo').style.fill = `url(#${cielo})`; const sol = crea('g', {}, f); img(sol, '../biologia/img/cadena-sol', -42, -42, 84); img(f, 'conc-mar', o.mar[0], o.hor, o.mar[1]); const noche = recta(f, 0, 0, W, H, 'con-noche');
    const marca = bascula(f, x, o.plato, 330, 32), w = 3.5 * U, agua = traza(f, '', 'con-agua'), cara = traza(f, '', 'con-nivel'), sal = crea('g', {}, f); vaso(f, x, piso, w);
    // los cubitos, de atrás para adelante
    const z = azar(12), a = .3 * U, C = Array.from({ length: 60 }, () => { const q = Math.sqrt(z()) * (w - a), t = TAU * z(); return [x + q * Math.cos(t), piso - 3 + .05 * q * Math.sin(t)]; }).sort((m, n) => m[1] - n[1]).map(([cx, cy]) => { const g = crea('g', {}, sal), d = iso3(a * .82); traza(g, d[0], 'con-cubo'); traza(g, d[1], 'con-cubo__y'); return { g, cx, cy }; });
    const [xr, yr] = o.r, cifra = relevo(capa, xr, yr + sobreRaya(60), [['?', 'con-soluto']], [['3.5 g', 'con-soluto']], 'con-60'); raya(capa, xr, yr, 184); letra(capa, xr, yr + bajoRaya(60) - 6, '100 g', 'con-60');
    const N = [uno(capa, o.nombre, yr - 24, 'soluto', 'con-30 con-soluto', 'end'), uno(capa, o.nombre, yr + 50, 'disolución', 'con-30', 'end'), uno(capa, xr + 104, yr + 15, '× 100', 'con-42 con-fina', 'start')], parte = renglon(capa, xr, o.parte, [['96.5 g de agua', 'con-tenue'], [' + ', 'con-tenue'], ['3.5 g de sales', 'con-soluto']], 'con-26'), fin = renglon(capa, ...o.res, [['3.5 % m/m']], 'con-60'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), s = mezcla(S0, S1, entre(u, 0, DURA)), fase = (s % 1) / DIA, luz = fase < 1 ? Math.sin(Math.PI * fase) : 0, m = queda(s), q = m - 3.5;
      ver(sol, fase < 1); lleva(sol, W / 2 - W * .44 * Math.cos(Math.PI * Math.min(1, fase)), o.hor + 20 - 202 * luz); tinte(noche, .5 * (1 - clamp(luz * 1.9, 0, 1)));
      const dis = Math.min(3.5, .359 * q), total = q + dis, V = total / (1 + .0077 * 100 * dis / Math.max(total, .01)), y = piso - V / (Math.PI * 12.25) * U, hay = q > .05; [agua, cara].forEach(n => ver(n, hay)); pon(agua, { d: llena(x, w, y, piso) }); pon(cara, { d: `M${r1(x - w)} ${r1(y)}h${r1(2 * w)}` });
      const c = Math.cbrt((3.5 - dis) / 3.5); ver(sal, c > .05); if (c > .05) C.forEach(b => pon(b.g, { transform: `translate(${r1(b.cx)} ${r1(b.cy)}) scale(${r2(c)})` }));
      marca(`${m.toFixed(1)} g`); cifra(va(u, DURA + .2, DURA + .8)); N.forEach((f, i) => f(va(v, .25 * i, .25 * i + .5))); dicho(parte, va(v, .5, 1)); dicho(fin, va(v, .9, 1.4));
    }, corre };
  }
});

/* ---------- 4 · 0.9 g en cada 100 mL ---------- */
const SU = {
  tele: { caja: [0, 0, 988, 412], x: 34, g: 268, r: [[506, 202], [826, 202]], W: [180, 208], de: -180 },
  cel: { caja: [0, 0, 560, 700], x: 120, g: 354, r: [[132, 560], [418, 560]], W: [180, 208], de: -138 }
};
const suero = pasos(2, {
  caja: modo => elige(SU, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(SU, modo), hora = reloj(modo, [1.2, 4.2]), alPaso = conPasos(svg, [1.9, 3.2]), K = .33, X = o.x, x0 = X + 32 * K, x1 = X + 581 * K, y0 = 2 + 211 * K, B = 66.6 * K, cx = (x0 + x1) / 2, id = unico('suero');
    recta(crea('clipPath', { id }, capa), X - 10, 0, 230, 412); img(crea('g', { 'clip-path': `url(#${id})` }, capa), 'conc-suero', X, 2, 621 * K);
    // cada 100 mL, su rayita en la orilla de la bolsa y su sal
    const D = Array.from({ length: 10 }, (_, i) => { const y = y0 + i * B, g = crea('g', {}, capa); recta(g, x0 + 3, y, x1 - x0 - 6, B, `con-banda ${i % 2 ? 'con-banda--otra' : ''}`); linea(g, x1 - 22, y + B, x1 - 3, y + B, 'con-graduado'); letra(g, o.g, r1(y + B / 2 + 7.5), '0.9 g', 'con-suma con-soluto', 'start'); return g; });
    [['NaCl', 3.6, 28], ['0.9 % m/v', 5.15, 27], ['1 L', 7.4, 34]].forEach(([t, y, m]) => { letra(capa, cx, r1(y0 + y * B), t, 'con-impreso').style.fontSize = `${m}px`; });
    const T = 48, [[xa, ya], [xb, yb]] = o.r, una = crea('g', {}, capa), toda = crea('g', {}, capa); raya(una, xa, ya, o.W[0]); letra(una, xa, ya + sobreRaya(T), '0.9 g', 'con-48 con-soluto'); letra(una, xa, ya + bajoRaya(T), '100 mL', 'con-48');
    raya(toda, xb, yb, o.W[1]); const nueve = relevo(toda, xb, yb + sobreRaya(T), [['?', 'con-soluto']], [['9 g', 'con-soluto']], 'con-48'), mil = relevo(toda, xb, yb + bajoRaya(T), [['1 L']], [['1,000 mL']], 'con-48'), igual = uno(capa, (xa + o.W[0] / 2 + xb - o.W[1] / 2) / 2, ya + 16, '=', 'con-48');
    // por diez, arriba y abajo
    const arco = s => { const g = crea('g', {}, capa), y = ya + (s < 0 ? -66 : 74), m = (xa + xb) / 2, a = xa + 46, b = xb - 46, yc = y + s * 62, t = Math.atan2(y - yc, b - m), co = Math.cos(t), n = Math.sin(t), L = 15; traza(g, `M${a} ${y}Q${m} ${yc} ${b - 7} ${y + s * 7}`, 'con-llave'); traza(g, poli([[b, y], [b - L * co + 7 * n, y - L * n - 7 * co], [b - L * co - 7 * n, y - L * n + 7 * co]]), 'con-punta'); letra(g, m, y + s * 31 + (s < 0 ? -12 : 36), '× 10', 'con-34'); return g; }, A = [arco(-1), arco(1)];
    repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1);
      D.forEach((g, i) => tinte(g, i ? va(v - .16 * i, 0, .35) : va(u, 0, .5))); lleva(toda, o.de * (1 - va(u, .3, 1.2)), 0);
      tinte(una, va(u, 1.2, 1.7)); mil(va(u, .9, 1.6)); igual(va(v, 1.9, 2.3)); A.forEach(g => tinte(g, va(v, 1.9, 2.4))); nueve(va(v, 2.4, 3));
    }, corre };
  }
});

/* ---------- 5 · 70 más 30 no siempre son 100 ---------- */
/* A 20 °C: 70 mL de alcohol (55.25 g) y 30 de agua (29.95 g) dan 85.20 g de una mezcla de 0.8798 g/mL: 96.8 mL. La probeta mide 3.05 cm de
   ancho por dentro; la varilla, 3 mm, y mientras está adentro también ocupa lugar. */
const PROBETA = { eje: 168.75, piso: 990, D: 156.5, W: 340 }, JUNTOS = 96.83;
const AL = {
  tele: { caja: [0, 0, 988, 412], x: 318, lupa: [556, 206, 134], r: [846, 148], res: 318 },
  cel: { caja: [0, 0, 560, 640], x: 232, lupa: [432, 176, 114], r: [150, 528], res: null }
};
const alcohol = pasos(3, {
  caja: modo => elige(AL, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AL, modo), hora = reloj(modo, [1.6, 7, 10.4]), alPaso = conPasos(svg, [4.6, 2.9, 1]), K = .34, x = o.x, piso = 394, D = PROBETA.D * K, U = D / 3.05, mL = U / (Math.PI * 3.05 ** 2 / 4), w = D / 2, Y = v => piso - v * mL, cel = modo === 'cel', T = [0, .7, .7, 1];
    const vara = crea('g', {}, capa); recta(vara, -.15 * U, -21 * U, .3 * U, 21 * U, 'con-tubo', { rx: 3 }); const G = degradado(capa, 'terra', 4), agua = traza(capa, '', 'con-agua'), nivel = traza(capa, '', 'con-nivel'); agua.style.fill = G.url;
    img(capa, 'conc-probeta', x - PROBETA.eje * K, piso - PROBETA.piso * K, PROBETA.W * K); traza(capa, Array.from({ length: 10 }, (_, i) => `M${r1(x + w)} ${r1(Y(10 * (i + 1)))}h${i % 5 === 4 ? -20 : -12}`).join(''), 'con-graduado');
    const P = piseta(capa, U / 10, true), cae = chorro(capa), xl = x - w - 12, L0 = crea('g', {}, capa), capaDe = (a, b, s, c) => { const y1 = Y(b) + 3, y2 = Y(a) - 3; traza(L0, `M${r1(xl + 8)} ${r1(y1)}h-9V${r1(y2)}h9`, `con-llave ${c ? 'con-llave--s' : ''}`); [s, c ? 'de alcohol' : 'de agua'].forEach((t, i) => letra(L0, xl - 12, r1((y1 + y2) / 2 + (i ? 32 : -6)), t, `${i ? 'con-30' : 'con-42'} ${c ? 'con-soluto' : ''}`, 'end')); }; capaDe(30, 100, '70 mL', 1); capaDe(0, 30, '30 mL', 0);
    // la lupa, sobre la marca de 100
    const LU = lupa(capa, [x, Y(99), 32], o.lupa), Z = o.lupa[2] / 32, zy = v => (99 - v) * mL * Z, d = LU.dentro, W = w * Z, GL = degradado(d, 'terra', 4), la = traza(d, '', 'con-agua'), ln = traza(d, '', 'con-nivel'); la.style.fill = GL.url;
    [-1, 1].forEach(s => recta(d, s < 0 ? -W - 12 : W, -200, 12, 400, 'con-vidrio')); for (let v = 84; v <= 114; v++) linea(d, W, r1(zy(v)), W - (v % 5 ? 20 : 84), r1(zy(v)), 'con-graduado'); [95, 100, 105].forEach(v => { letra(d, W - 28, r1(zy(v) + 24), String(v), 'con-impreso', 'end').style.fontSize = '27px'; });
    const [xr, yr] = o.r; raya(capa, xr, yr, 190); letra(capa, xr, yr + sobreRaya(48), '70 mL', 'con-48 con-soluto'); const total = ['?', '97 mL', '100 mL'].map(s => uno(capa, xr, yr + bajoRaya(48), s, 'con-48')), fin = cel ? [uno(capa, xr + 112, yr + 15, '=', 'con-48', 'start'), uno(capa, xr + 152, yr + 17, '70 % v/v', 'con-48', 'start')] : [uno(capa, xr, o.res, '70 % v/v', 'con-60')]; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), f = hora(e, 2), m = va(u, .9, 3.3), mas = (100 - JUNTOS) * entre(v, .8, 2.4), v0 = mezcla(100, JUNTOS, m) + mas;
      // la varilla baja, revuelve y sale
      const fuera = 1 - va(u, 0, .8) + va(u, 3.4, 4.2), yv = piso - 6 - fuera * 21 * U - 44 * va(u, .8, 1.1) * (1 - va(u, 3.1, 3.4)) * (1 - Math.cos(TAU * 1.15 * (u - .8))) / 2, si = u > 0 && u < 4.2; ver(vara, si); if (si) lleva(vara, x + 7, yv);
      const V = v0 + (si ? .0707 * Math.max(0, yv - Y(v0)) / U : 0), y = Y(V); pon(agua, { d: `M${r1(x - w)} ${r1(y)}V${piso}H${r1(x + w)}V${r1(y)}Z` }); pon(nivel, { d: `M${r1(x - w)} ${r1(y)}h${r1(D)}` });
      // dos capas que se van revolviendo: la de arriba se aclara y la de abajo se pinta
      const c = 70 / v0, C = [mezcla(1, c, m), mezcla(1, c, m), mezcla(0, c, m), mezcla(0, c, m)], b = .5 * m; T[1] = .7 - b; T[2] = .7 + b; G.pon(Y(100), piso, C, T);
      const yl = r1(zy(V)); pon(la, { d: `M${r1(-w * Z)} ${yl}V220H${r1(w * Z)}V${yl}Z` }); pon(ln, { d: `M${r1(-w * Z)} ${yl}H${r1(w * Z)}` }); GL.pon(zy(100), zy(0), C, T);
      tinte(L0, 1 - va(u, .8, 1.4)); P(x - 2, piso - 975 * K, va(v, 0, .5) * (1 - va(v, 2.5, 2.9))); cae(v, .7, 2.3, [x - 2, piso - 975 * K], y, { g: caida(U), ancho: 3 });
      const listo = va(u, 3.9, 4.5), lleno = va(v, 2.3, 2.8); total[0](1 - 2 * listo); total[1](Math.min(2 * listo - 1, 1 - 2 * lleno)); total[2](2 * lleno - 1); dicho(fin, va(f, 0, .5));
    }, corre };
  }
});

/* ---------- 6 · Mil veces mil ---------- */
// Un cubo visto de esquina: sus tres orillas salen de la esquina de enfrente, [0, 0].
const iso = (s, a, b, c) => [s * .866 * (b - a), s * (c - (a + b) / 2)], CARAS = [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]]];
const dado = (p, s, c, m = 1) => CARAS.map((L, i) => traza(p, poli(L.map(q => iso(s * m, ...q))), `${c} ${c}--${i}`));
const reja = s => { const l = (a, b) => `M${a.map(r1).join(' ')}L${b.map(r1).join(' ')}`; let d = ''; for (let i = 1; i < 10; i++) { const t = i / 10; d += l(iso(s, t, 0, 0), iso(s, t, 1, 0)) + l(iso(s, 0, t, 0), iso(s, 1, t, 0)) + l(iso(s, t, 0, 0), iso(s, t, 0, 1)) + l(iso(s, 0, 0, t), iso(s, 1, 0, t)) + l(iso(s, 0, t, 0), iso(s, 0, t, 1)) + l(iso(s, 0, 0, t), iso(s, 0, 1, t)); } return d; };
// El cubito de sal: su silueta y su «Y», con el centro en [0, 0].
function iso3(s) { const h = [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], [1, 0, 1]].map(q => iso(s, ...q)).map(([x, y]) => [x, y - s]), c = [0, -s]; return [poli(h), [h[0], h[2], h[4]].map(q => `M${c.map(r1).join(' ')}L${q.map(r1).join(' ')}`).join('')]; }
const MI = {
  tele: { caja: [0, 0, 988, 412], s: 148, c: [[222, 168], [556, 168]], tx: [222, 556], t: 372, lado: 26, total: [[862, 54], [862, 96]], r: [862, 226], res: [862, 372], cls: 'con-30' },
  cel: { caja: [0, 0, 560, 640], s: 104, c: [[172, 118], [446, 118]], tx: [144, 422], t: 262, lado: 22, total: [[280, 334], [280, 376]], r: [172, 512], res: [412, 528], cls: 'con-26' }
};
const millon = pasos(3, {
  caja: modo => elige(MI, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MI, modo), hora = reloj(modo, [1.2, 3.8, 8]), alPaso = conPasos(svg, [1.6, 3.4, 1.6]), s = o.s, [[xa, ya], [xb, yb]] = o.c, cel = modo === 'cel';
    const A = en(capa, xa, ya); dado(A, s, 'con-lado'); const ra = traza(A, reja(s), 'con-reja'), hueco = crea('g', {}, A); [[[0, 0, 0], [-1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 0, 0], [0, 0, -1], [0, 1, 0], [-1, 0, 0]], [[0, 0, 0], [0, 0, -1], [1, 0, 0], [0, -1, 0]]].forEach((L, i) => traza(hueco, poli(L.map(q => iso(s * .1, ...q))), `con-hueco--${i} con-mg`));
    const cono = traza(capa, '', 'con-cono'), B = crea('g', {}, capa); dado(B, s, 'con-lado'); const rb = traza(B, reja(s), 'con-reja'), mg = crea('g', {}, B); dado(mg, s, 'con-mg', .1);
    const mide = (x, y, t) => uno(capa, x - s * .866 - 8, y + 8, t, 'con-26 con-tenue', 'end'), M = [mide(xa, ya, '10 cm'), mide(xb, yb, '1 cm')], ta = relevo(capa, o.tx[0], o.t, [['1 L de agua: 1 kg']], [['1,000 cubitos de 1 g']], o.cls), tb = uno(capa, o.tx[1], o.t, '1,000 cubitos de 1 mg', o.cls);
    const T = [uno(capa, ...o.total[0], '1,000 × 1,000', 'con-34 con-fina'), uno(capa, ...o.total[1], '= 1,000,000 mg', o.cls)], F = crea('g', {}, capa), [xr, yr] = o.r; raya(F, xr, yr, 168); letra(F, xr, yr + sobreRaya(48), '1 mg', 'con-48 con-soluto'); letra(F, xr, yr + bajoRaya(48), '1 kg', 'con-48'); const fin = uno(capa, ...o.res, cel ? '= 1 ppm' : '1 ppm', 'con-60'); repite(capa, svg, o.caja, modo === 'tele'); M[0](1);
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), f = hora(e, 2), k = va(v, .1, 1.7), z = mezcla(.1, 1, k); tinte(ra, va(u, 0, 1)); ta(va(u, .6, 1.3)); ver(hueco, v > 0); ver(B, v > 0); ver(cono, v > .1);
      if (v > 0) { const x = mezcla(xa, xb, k), y = mezcla(ya, yb, k) - 26 * Math.sin(Math.PI * k); pon(B, { transform: `translate(${r1(x)} ${r1(y)}) scale(${z.toFixed(3)})` }); const p = .1 * s, q = s * z; pon(cono, { d: `M${r1(xa)} ${r1(ya - p)}L${r1(x)} ${r1(y - q)}M${r1(xa)} ${r1(ya + p)}L${r1(x)} ${r1(y + q)}` }); tinte(cono, va(v, .2, .8)); }
      tinte(rb, va(v, 1.7, 2.5)); M[1](va(v, 1.5, 1.9)); tb(va(v, 2.2, 2.7)); dicho(T, va(v, 2.8, 3.3)); tinte(mg, va(f, 0, .5)); tinte(F, va(f, .4, .9)); fin(va(f, 1, 1.5));
    }, corre };
  }
});

/* ---------- 7 · El mol es el sobre de la química ---------- */
const CASOS = [[1, 1], [2, 1], [1, .5]], BOLAS = 12;   // moles y litros; cada mol, 12 bolitas
const ML = {
  tele: { caja: [0, 0, 988, 412], U: 13, Y: 128, col: [[2, 0, 312, 94, 250], [338, 0, 312, 94, 250], [674, 0, 312, 94, 250]], t: [24, 20] },
  cel: { caja: [0, 0, 560, 1056], U: 10.6, Y: 104, col: [[4, 0, 552, 130, 396], [4, 362, 552, 130, 396], [4, 724, 552, 130, 396]], t: [20, 17] }
};
function reparte(n, [x0, x1, y0, y1], semilla) { const z = azar(semilla), P = []; for (let i = 0; i < n; i++) { let m = null, d = -1; for (let k = 0; k < 60; k++) { const q = [mezcla(x0, x1, z()), mezcla(y0, y1, z())], r = Math.min(1e3, ...P.map(p => Math.hypot(p[0] - q[0], p[1] - q[1]))); if (r > d) { d = r; m = q; } } P.push(m); } return P; }
const moles = pasos(2, {
  caja: modo => elige(ML, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(ML, modo), hora = reloj(modo, [1.2, 7.6]), alPaso = conPasos(svg, [6, 1.4]), { U, Y } = o, w = 7 * U, base = Y - 5, g = caida(U), REV = 2.3;
    const escrito = p => { letra(p, 0, r1(-.02 * w), '1 mol', 'con-impreso con-soluto').style.fontSize = `${o.t[0]}px`; letra(p, 0, r1(.25 * w), '58.5 g', 'con-impreso').style.fontSize = `${o.t[1]}px`; letra(p, 0, r1(-.38 * w), 'NaCl', 'con-impreso').style.fontSize = `${o.t[1]}px`; };
    const C = o.col.map(([x, y, W, xd, xt], i) => {
      const q = en(capa, x, y), [n, L] = CASOS[i]; linea(q, 0, Y, W, Y, 'con-raya'); const F = jarro(q, xd, Y + 8, U, 11, 'terra'), S = fila(crea('g', {}, q), n, 'conc-sobre-blanco', xd, base, w, escrito), ys = F.a(L), cae = Math.sqrt(2 * (ys - base) / g), bolas = ['con-bola con-bola--orilla', 'con-bola'].map(k => traza(F.dentro, '', k)), cu = cuchara(F.dentro, xd, F.piso, 25 * U, 3 * U); F.pon(L);
      const z = azar(31 + i), fin = reparte(n * BOLAS, [xd - F.w + 11, xd + F.w - 11, ys + 14, F.piso - 6], 50 + i), Q = S.flatMap(({ t0, s }, j) => Array.from({ length: BOLAS }, (_, m) => { const p = fin[j * BOLAS + m]; return { t: t0 + GIRA - .05 + TIRA * (m + .5) / BOLAS, x: s.xb + (z() - .5) * w * .55, p, a: TAU * z(), va: .5 + .4 * z(), tarda: 2.2 + 1.4 * z() }; }));
      letra(q, xt, Y + sobreRaya(42), `${n} mol`, 'con-42 con-soluto'); letra(q, xt, Y + bajoRaya(42), `${L} L`, 'con-42'); const R = uno(q, xt, Y + 176, `${n / L} M`, 'con-60');
      return (u, v, t) => {
        S.forEach(({ t0, s }) => s.pon(u - t0)); const P = [];
        for (const b of Q) { const s = u - b.t, m = s - cae; if (s <= 0) continue; const k = va(m, 0, b.tarda), rev = 15 * Math.sin(Math.PI * k); P.push(m <= 0 ? [b.x, base + g * s * s / 2, 6.2] : [mezcla(b.x, b.p[0], k) + rev * Math.cos(5 * m + b.a) + 2.4 * k * Math.sin(b.va * t + b.a), clamp(mezcla(ys + 8, b.p[1], k) + rev * Math.sin(5 * m + b.a) * .5 + 2.4 * k * Math.cos(b.va * 1.2 * t + b.a), ys + 8, F.piso - 3), 6.2]); }
        const d = bolitas(P); bolas.forEach(n => pon(n, { d })); cu(u - REV); R(va(v, .4 * i, .4 * i + .5));
      };
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); C.forEach(f => f(u, v, e.t)); }, corre };
  }
});

/* ---------- 8 · Cinco formas ---------- */
const FORMAS = [['3.5 g', '100 g', '% m/m', 0], ['0.9 g', '100 mL', '% m/v', 0], ['70 mL', '100 mL', '% v/v', 0], ['1.5 mg', '1 kg', 'ppm', 1], ['1 mol', '1 L', 'M', 2]];
const FO = { tele: { caja: [0, 0, 988, 412], W: 197.6, alto: 150, Y: 232, t: 372 }, cel: { caja: [0, 0, 560, 760], fila: 152 } };
const formas = pasos(3, {
  caja: modo => elige(FO, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(FO, modo), cel = modo === 'cel', hora = reloj(modo, [1.6, 3.6, 4.8]), alPaso = conPasos(svg, [1.4, .5, .5]);
    // cada cosa, con su alto
    const cosa = [
      (p, h) => { const id = unico('mar'), w = h * 1.16, y = -h * .78; recta(crea('clipPath', { id }, p), -w / 2, y, w, h * .78, null, { rx: 10 }); const g = crea('g', { 'clip-path': `url(#${id})` }, p); recta(g, -w / 2, y, w, h, 'con-cielo').style.fill = '#cfe6ef'; img(g, 'conc-mar', -h * .96, y + h * .2, h * 1.92); },
      (p, h) => { const k = h / 1100, id = unico('bolsa'); recta(crea('clipPath', { id }, p), -400 * k, -h, 800 * k, h); img(crea('g', { 'clip-path': `url(#${id})` }, p), 'conc-suero', -310 * k, -h, 621 * k); },
      (p, h) => img(p, 'conc-alcohol', -h * 105 / 580, -h, h * 210 / 580), (p, h) => img(p, `${FIS}fluidos-vaso-agua`, -h * .345, -h * .875, h * .69),
      (p, h) => { const w = h * .66, g = en(p, 0, -h * .45); img(g, 'conc-sobre-blanco', -w / 2, -alto('conc-sobre-blanco', w) / 2, w); letra(g, 0, r1(.11 * w), '1 mol', 'con-impreso con-soluto').style.fontSize = `${r1(w * .26)}px`; }];
    if (!cel) linea(capa, 4, o.Y, 984, o.Y, 'con-raya');
    const N = FORMAS.map(([a, b, s], i) => {
      const x = cel ? 262 : o.W * (i + .5), y = cel ? o.fila * (i + .5) - 4 : o.Y, h = cel ? 118 : o.alto; cosa[i](en(capa, cel ? 82 : x, cel ? y + 58 : o.Y - 66), cel ? h : h); if (cel) raya(capa, x, y, 170);
      letra(capa, x, y + sobreRaya(42), a, 'con-42 con-soluto'); letra(capa, x, y + bajoRaya(42), b, 'con-42'); return uno(capa, cel ? 460 : x, cel ? y + 16 : o.t, s, 'con-48');
    }); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const H = [0, 1, 2].map(i => hora(e, i)); N.forEach((f, i) => f(va(H[FORMAS[i][3]] - (i < 3 ? .45 * i : 0), 0, .5))); }, corre };
  }
});

/* ---------- 9 · Hasta la marca ---------- */
/* 7.98 g de CuSO₄ sin agua, que es un polvo blanco: 0.050 mol. Se disuelve con 125 mL y se afora: la piseta deja el nivel a seis gotas de la
   marca (0.05 mL cada una) y el gotero las pone. La lupa mira primero el fondo y luego la marca. */
const MOL = .05, CHORRO = 55, GOTAS = 6;
const AF = {
  tele: { caja: [0, 0, 988, 412], x: 168, lupa: [430, 200, 122], r: [790, 206, 258], arriba: 74, res: 356 },
  cel: { caja: [0, 0, 560, 716], x: 140, lupa: [420, 200, 118], r: [280, 556, 258], arriba: 462, res: 690 }
};
const gotero = (p, E) => { const g = crea('g', {}, p), q = L => poli(L.map(([x, y]) => [x * E, -y * E])); traza(g, q([[-2.3, 23], [-2.3, 6], [-1, 0], [1, 0], [2.3, 6], [2.3, 23]]), 'con-tubo'); traza(g, `M${r1(-3 * E)} ${r1(-21.5 * E)}V${r1(-25 * E)}C${r1(-4.8 * E)} ${r1(-28 * E)} ${r1(-4.4 * E)} ${r1(-36 * E)} 0 ${r1(-36 * E)}S${r1(4.8 * E)} ${r1(-28 * E)} ${r1(3 * E)} ${r1(-25 * E)}V${r1(-21.5 * E)}Z`, 'con-hule'); return g; };
const aforo = pasos(4, {
  caja: modo => elige(AF, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AF, modo), hora = reloj(modo, [1.4, 5.4, 11.4, 19]), alPaso = conPasos(svg, [3.3, 5.6, 7.2, 4.2]), E = 1.6, x = o.x, piso = 397, g = caida(10 * E), F = matraz(capa, E, E, 'cobre'), mm = y => piso - y * E;
    // el polvo del fondo y el que va cayendo
    const pila = crea('g', {}, F.dentro); img(pila, 'lab-sal', -23 * E, -12.1 * E, 46 * E); const sil = unico('polvo'); img(crea('mask', { id: sil }, pila), 'lab-sal', -23 * E, -12.1 * E, 46 * E); const moja = recta(pila, -24 * E, -13 * E, 48 * E, 15 * E, 'con-mojado', { mask: `url(#${sil})` }); const P = granos(F.dentro, 'con-polvo--sal', 1.9), z = azar(5), N = 420, y0 = -231 * E, Q = Array.from({ length: N }, (_, i) => ({ t: .45 + 1.7 * (i + z()) / N, x: (z() + z() - 1) * 2.3 * E }));
    const embudo = crea('g', {}, capa); img(embudo, 'lab-embudo', x - 19.5 * E, mm(231), 39 * E, 44 * E); const vidrio = crea('g', {}, capa), monton = crea('g', {}, crea('g', { transform: `translate(${r1(20 * E)} ${r1(4.6 * E)})` }, vidrio)); img(monton, 'lab-sal', -14 * E, -7.4 * E, 28 * E); img(vidrio, 'lab-vidrio-reloj', -.35 * E, -.72 * E, 40.73 * E, 7.72 * E);
    const PI = piseta(capa, E), agua = chorro(capa), go = gotero(capa, E), gota = circulo(capa, 0, 0, 1, 'con-chorro'), tapon = traza(F.v, poli([[-6.2, 194], [-6.2, 206], [-9.5, 206], [-9.5, 212], [9.5, 212], [9.5, 206], [6.2, 206], [6.2, 194]].map(([a, b]) => [a * E, -b * E])), 'con-tapon');
    // la lupa del fondo enseña el mismo dibujo, más grande
    const id = unico('matraz'), ve = 30, LF = lupa(capa, [x, mm(11), ve], o.lupa); pon(F.g, { id }); crea('use', { href: `#${id}`, transform: `scale(${r2(o.lupa[2] / ve)}) translate(${-x} ${r1(-mm(11))})` }, LF.dentro);
    // la del cuello: 1 mm mide 6.8
    const LU = lupa(capa, [x, mm(MARCA), 26], o.lupa), l = LU.dentro, M = 6.8, lc = 6.5 * M, la = traza(l, '', 'con-agua'), ln = traza(l, '', 'con-nivel'); [-1, 1].forEach(s => recta(l, s < 0 ? -lc - 10 : lc, -150, 10, 300, 'con-vidrio')); linea(l, -lc - 18, 0, lc + 18, 0, 'con-marca con-marca--azul');
    const [xr, yr, W] = o.r; raya(capa, xr, yr, W); const mol = relevo(capa, xr, yr + sobreRaya(48), [['?', 'con-soluto']], [['0.050 mol', 'con-soluto']], 'con-48'), lit = letra(capa, xr, yr + bajoRaya(48), '', 'con-48'), res = letra(capa, xr, o.res, '', 'con-60'), D = [[['7.98 g de CuSO_4', 'con-soluto']], [['agua hasta la mitad']], [['agua hasta la marca']], [['se tapa y se mezcla']]].map(L => renglon(capa, xr, o.arriba, L, 'con-34')[0]); repite(capa, svg, o.caja, modo === 'tele');
    const casi = 250 - GOTAS * .05, T2 = .5 + 125 / CHORRO, T3 = .4 + (casi - 125) / CHORRO, GO = T3 + 1.2, CADA = .46, ACABA = GO + GOTAS * CADA;
    return { empieza: alPaso, pinta(e) {
      const a = hora(e, 0), b = hora(e, 1), c = hora(e, 2), d = hora(e, 3), caen = c < GO ? 0 : clamp(Math.floor((c - GO - .34) / CADA + 1), 0, GOTAS), v = b < 0 ? 0 : c < 0 ? 125 * entre(b, .5, T2) : mezcla(125, casi, entre(c, .4, T3)) + .05 * caen;
      // se agita para disolver; ya tapado, se voltea completo
      const mece = entre(b, T2 + .3, T2 + 2.5), th = d > 0 ? Math.PI * (va(d, 1, 2.1) - va(d, 2.6, 3.7)) : c < 0 && mece > 0 && mece < 1 ? 7 / GR * Math.sin(TAU * 2.5 * mece) * Math.sin(Math.PI * mece) : 0, eje = d > 0 ? 96 : 150, sube = 26 * (va(d, .6, 1) - va(d, 3.5, 3.9));
      const solido = b < 0 ? 1 : 1 - va(b, .9, T2 + 2.2), n = MOL * (1 - solido) / Math.max(v, 1) * 1000, k = c < 0 ? .85 * (1 - va(b, T2 + .4, T2 + 2.3)) : (v - 125) / v * .8 * (1 - va(d, 1.2, 2.8)), L = F.pon(x - eje * E * Math.sin(th), piso - eje * E * (1 - Math.cos(th)) - sube, th, v, [n * (1 - k), n * (1 + k)]);
      const B = [[], [], []]; let ya = 0; for (const q of Q) { const s = a - q.t; if (s <= 0) continue; const y = y0 + g * s * s / 2; if (y >= -6) ya++; else B[2].push([q.x, y]); } P(B); const m = Math.cbrt(ya / N * solido); ver(pila, m > .06); tinte(moja, .72 * va(b, .8, 1.9)); pon(pila, { transform: `rotate(${r2(th * GR)}) scale(${r2(m)})` });
      // el vidrio de reloj se inclina sobre el embudo, se vacía y se quita
      const quita = va(a, 2.5, 3.1); tinte(vidrio, 1 - quita); lleva(vidrio, x - 2.2 * E + (1 - va(a, .1, .5)) * 3 * E, mm(233.5) - 16 * quita, -18 * va(a, .1, .5)); ver(monton, a < 2.3); pon(monton, { transform: `scale(${r2(Math.cbrt(1 - entre(a, .45, 2.15)))})` }); tinte(embudo, 1 - va(a, 2.7, 3.3)); pon(embudo, { transform: `translate(0 ${r1(-16 * va(a, 2.7, 3.3))})` });
      PI(x, mm(214), Math.max(va(b, 0, .4) * (1 - va(b, T2 + .1, T2 + .5)), va(c, 0, .35) * (1 - va(c, T3 + .1, T3 + .5)))); agua(c < 0 ? b : c, c < 0 ? .5 : .4, c < 0 ? T2 : T3, [x, mm(214)], piso - L, { g, ancho: 5 });
      const con = va(c, T3 + .5, T3 + .9) * (1 - va(c, ACABA + .1, ACABA + .5)); tinte(go, con); lleva(go, x, mm(209) - 14 * (1 - con)); const s = (c - GO) % CADA, gota1 = c > GO && c < ACABA, gr = 2.29 * E * Math.cbrt(clamp(s / .2, .05, 1)), gy = mm(209) + 3 + (s > .2 ? 9 * g * (s - .2) ** 2 / 2 : 0); ver(gota, gota1 && gy < piso - L); pon(gota, { cx: x, cy: r1(gy), r: r1(gr) });
      ver(tapon, d > 0); tinte(tapon, va(d, 0, .4)); pon(tapon, { transform: `translate(0 ${r1(-16 * (1 - va(d, 0, .6)))})` });
      tinte(LF.g, va(a, .2, .6) * (1 - va(c, T3 + .1, T3 + .5))); tinte(LU.g, va(c, T3 + .5, T3 + .9) * (1 - va(d, .5, .9) + va(d, 3.8, 4.2))); const ly = clamp((MARCA - F.V.alto(v) / E) * M, -170, 170), arco = `M${r1(-lc)} ${r1(ly - 1.2 * M)}Q0 ${r1(ly + 1.2 * M)} ${r1(lc)} ${r1(ly - 1.2 * M)}`; pon(la, { d: `${arco}V190H${r1(-lc)}Z` }); la.style.fill = tono('cobre', n * (1 - k)); pon(ln, { d: arco });
      // los litros que se ven y la molaridad que sale de ellos
      const litros = b < 0 || v > casi - .01 ? .25 : Math.floor(v + .01) / 1000; mol(va(a, 2.2, 2.8)); escribe(lit, `${litros.toFixed(3)} L`); tinte(res, b < 0 || c >= 0 ? 1 : va(b, T2 + 2.1, T2 + 2.6)); escribe(res, `${(MOL / Math.max(.05, litros)).toFixed(2)} M`);
      const H = [a, b, c, d]; D.forEach((f, i) => f(Math.min(va(H[i], .2, .6), i < 3 ? 1 - va(H[i + 1], 0, .25) : 1)));
    }, corre };
  }
});

/* ---------- 10 · El azúcar también ocupa lugar ---------- */
/* 342 g de azúcar, 1 mol: sueltos ocupan 402 mL; sin los huecos, 212. Para un litro de disolución entran 788 mL de agua; con el litro completo
   saldrían 1.21 L (1.1285 y 1.1077 g/mL, de tablas). */
const ENTRA = 788, SUELTA = 402, MACIZA = 212;
const AZ = {
  tele: { caja: [0, 0, 988, 412], m: [292, 398], v: [102, 400], r: [[684, 104], [684, 316]], W: 168 },
  cel: { caja: [0, 0, 560, 800], m: [290, 398], v: [100, 400], r: [[130, 540], [130, 730]], W: 168 }
};
const azucar = pasos(2, {
  caja: modo => elige(AZ, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AZ, modo), hora = reloj(modo, [1.6, 9]), alPaso = conPasos(svg, [7.2, 1]), e = .8, E = e * 1.587, [xm, piso] = o.m, [xv, pv] = o.v, F = matraz(capa, E, e, 'terra'), g = caida(10 * e);
    const az = traza(F.dentro, '', 'con-azucar'), gr = traza(F.dentro, '', 'con-azucar__grano'), z = azar(3), H0 = F.V.alto(SUELTA), G0 = Array.from({ length: 260 }, () => { const y = 2 + z() * (H0 - 4); return [(2 * z() - 1) * (F.V.radio(y) - 3), -y]; });
    const w = 52.5 * e, k = 2 * w / (VASO.der - VASO.izq), A0 = vasija(Array(38).fill(w), 2 * w * ALTO / 37, 1000 * e ** 3, (VASO.pico - (VASO.izq + VASO.der) / 2) * k), cae = chorro(capa), A = frasco(capa, A0, 'terra', v => vaso(v, 0, 0, w));
    const embudo = crea('g', {}, capa); img(embudo, 'lab-embudo', xm - 19.5 * E, piso - 231 * E, 39 * E, 44 * E); const meta = [xm - 6, piso - 226 * E], de = a => { const [x, y] = A0.labio(a); return [meta[0] - x, meta[1] - y]; }, g0 = A0.giro(1000), g1 = A0.giro(1000 - ENTRA), xt = xm + 58;
    const ta = relevo(capa, xv, pv - 140, [['1 L de agua']], [['sobran 212 mL']], 'con-26'); junto(capa, xm, piso, E, '1 L'); letra(capa, xt, piso - 48, '342 g de azúcar', 'con-26 con-soluto', 'start'); const mas = uno(capa, xt, piso - 14, '+ 788 mL de agua', 'con-26', 'start');
    const cuenta = ([x, y], b, m, dice) => { const q = crea('g', {}, capa); raya(q, x, y, o.W); letra(q, x, y + sobreRaya(48), '1 mol', 'con-48 con-soluto'); letra(q, x, y + bajoRaya(48), b, 'con-48'); letra(q, x + 102, y + 17, `= ${m}`, 'con-48', 'start'); return [q, uno(q, x - o.W / 2, y - 76, dice, 'con-30', 'start')]; }; const [, bien] = cuenta(o.r[0], '1 L', '1 M', 'agua hasta la marca'), [mal, litro] = cuenta(o.r[1], '1.21 L', '0.83 M', 'con el litro completo'); litro(1); repite(capa, svg, o.caja, modo === 'tele');
    const T1 = 1.3, T9 = 5.7;
    return { empieza: alPaso, pinta(est) {
      const u = hora(est, 0), v = hora(est, 1), salio = ENTRA * va(u, T1, T9), entro = ENTRA * va(u, T1 + .22, T9 + .22);
      // el vaso se levanta, se inclina justo lo necesario y regresa
      const th = u < T1 ? g0 * va(u, .35, T1) : u < T9 ? A0.giro(1000 - salio) : g1 * (1 - va(u, T9 + .1, T9 + .9)), q = de(u < T1 ? g0 : g1), sube = u < T1 ? va(u, 0, 1.1) : 1 - va(u, T9 + .2, T9 + 1.3), [px, py] = u >= T1 && u < T9 ? de(th) : [mezcla(xv, q[0], sube), mezcla(pv, q[1], sube)]; A.pon(px, py, th, 1000 - salio); cae(u, T1 + .03, T9 - .12, meta, piso - 200 * E, { g, ancho: 11, vx: 14 });
      // el agua llena primero los huecos del azúcar; luego sube, y el azúcar se disuelve
      const queda = 1 - va(u, 2.2, T9 + .5), h = F.V.alto(SUELTA * queda), si = queda > .01; F.pon(xm, piso, 0, entro < 190 ? entro * SUELTA / 190 : Math.min(1000, entro + MACIZA)); ver(az, si); ver(gr, si); if (si) { pon(az, { d: poli(F.V.corte(h, 0)) }); pon(gr, { d: puntos(G0.filter(p => -p[1] < h - 2)) }); }
      tinte(embudo, 1 - va(u, T9 + .4, T9 + 1)); ta(u < T9 ? .5 * va(u, 0, .3) : .5 + .5 * va(u, T9 + 1.15, T9 + 1.5)); mas(va(u, T9 + .5, T9 + 1)); bien(va(u, T9 + .9, T9 + 1.5)); tinte(mal, va(v, 0, .6));
    }, corre };
  }
});

/* ---------- 11 · Al servir, la misma; con más agua, menos ---------- */
const SE = {
  tele: { caja: [0, 0, 988, 412], m: [84, 397], v: [434, 402], r: [790, 176, 258], de: 62, res: 330 },
  cel: { caja: [0, 0, 560, 700], m: [84, 397], v: [434, 402], r: [280, 530, 258], de: 446, res: 672 }
};
const servir = pasos(2, {
  caja: modo => elige(SE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(SE, modo), hora = reloj(modo, [1.6, 8.2]), alPaso = conPasos(svg, [5.9, 3.4]), E = 1.6, U = 16, [xm, piso] = o.m, [xv, pv] = o.v, F = matraz(capa, E, E, 'cobre'), g = caida(U), w = 3.5 * U, R = Math.PI * 12.25, Y = ml => pv - ml / R * U, borde = pv - 2 * w * ALTO;
    const cae = chorro(capa, 'cobre', .2), mas = chorro(capa), agua = traza(capa, '', 'con-agua'), cara = traza(capa, '', 'con-nivel'); vaso(capa, xv, pv, w);
    const P = piseta(capa, E), pico = [xv - 24, borde - 14], a0 = F.V.giro(250), a1 = F.V.giro(150), B = a => { const [x, y] = F.V.labio(a); return [pico[0] - x, pico[1] - y]; }, T1 = 1.5, T9 = 4.3, punta = [xv + 34, borde - 12];
    const cabe = junto(capa, xm, piso, E, '250 mL'), [xr, yr, W] = o.r; raya(capa, xr, yr, W); const mol = relevo(capa, xr, yr + sobreRaya(48), [['0.050 mol', 'con-soluto']], [['0.020 mol', 'con-soluto']], 'con-48'), L0 = uno(capa, xr, yr + bajoRaya(48), '0.250 L', 'con-48'), lit = letra(capa, xr, yr + bajoRaya(48), '', 'con-48'), res = letra(capa, xr, o.res, '', 'con-60'), de = relevo(capa, xr, o.de, [['en el matraz']], [['en el vaso']], 'con-34'); repite(capa, svg, o.caja, modo === 'tele');
    // al final, el nivel se mueve con el dedo: los moles son los mismos y la molaridad sale de los litros
    const libre = e => hora(e, 1) >= 3.1, mlDe = e => { const u = hora(e, 0), v = hora(e, 1); return libre(e) && e.ml && e.de === e.h[1] ? e.ml : 100 * va(u - .2, T1, T9) + 100 * entre(v, .7, 2.5); }, pone = (e, ml) => ({ ml: clamp(Math.round(ml), 100, 300), de: e.h[1] });
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), salio = 100 * va(u, T1, T9), th = u < T1 ? a0 * va(u, .3, T1) : u < T9 ? F.V.giro(250 - salio) : a1 * (1 - va(u, T9 + .1, T9 + 1.3)), q = B(u < T1 ? a0 : a1), sube = u < T1 ? va(u, 0, T1 - .1) : 1 - va(u, T9 + .2, T9 + 1.4), [x, y] = u >= T1 && u < T9 ? B(th) : [mezcla(xm, q[0], sube), mezcla(piso, q[1], sube)]; F.pon(x, y, th, 250 - salio, [.2, .2]); tinte(cabe, 1 - va(u, 0, .3) + va(u, T9 + 1.3, T9 + 1.7));
      const ml = mlDe(e), ys = Y(ml), hay = ml > .5, M = Math.min(.2, 20 / Math.max(100, ml)); [agua, cara].forEach(n => ver(n, hay)); pon(agua, { d: llena(xv, w, ys, pv) }); agua.style.fill = tono('cobre', M); pon(cara, { d: `M${xv - w} ${r1(ys)}h${2 * w}` });
      cae(u, T1 + .03, T9 - .05, pico, Math.min(ys, pv - 2), { g, ancho: 8, vx: 34 }); P(...punta, va(v, 0, .5) * (1 - va(v, 2.6, 3))); mas(v, .6, 2.4, punta, ys, { g, ancho: 7 });
      const s = va(u, T9 + .2, T9 + .9), redondo = Math.round(ml); mol(s); de(s); L0(1 - 2 * s); tinte(lit, 2 * s - 1); escribe(lit, `${(redondo / 1000).toFixed(3)} L`); escribe(res, `${(u < T9 + .4 ? .2 : 20 / Math.max(100, redondo)).toFixed(redondo > 200 ? 3 : 2)} M`);
    }, corre, asas: [{ nombre: 'Agua del vaso', en: e => libre(e) ? [xv, Y(mlDe(e))] : null, mueve: (e, x, y) => pone(e, (pv - y) / U * R), pasa: (e, d) => pone(e, mlDe(e) + 10 * d), dicho: e => `${Math.round(mlDe(e))} mL, ${(20 / mlDe(e)).toFixed(3)} M` }] };
  }
});

/* ---------- 15 · Primero el agua ---------- */
/* El ácido es más denso que el agua: el agua que le cae encima se queda arriba, se calienta de golpe y salpica. Al revés, el ácido se hunde y
   toda el agua reparte el calor. */
const ACUESTA = [[45, 519], [70, 533], [84, 552], [140, 668], [152, 680], [172, 686], [200, 685], [395, 640], [417, 622], [424, 605], [412, 558]], ATRAS = [[405, 519]], DEDO = [[380, 566], [345, 574], [310, 566], [290, 545], [285, 519]];
const AC = { tele: { caja: [0, 0, 988, 412], p: [[0, 0, 1], [988, 0, -1]] }, cel: { caja: [0, 0, 560, 850], p: [[0, 0, 1], [560, 430, -1]] } };
const acido = pasos(2, {
  caja: modo => elige(AC, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(AC, modo), hora = reloj(modo, [1.6, 7.4]), alPaso = conPasos(svg, [5, 5]), cx = 360, piso = 398, D = 156, g = caida(20), borde = piso - D * ALTO, px = cx - 22, W = px, K = W / 990, py = 4 + 221.5 * K;
    // Cada mitad se dibuja de izquierda a derecha; la segunda va en espejo. Lo escrito, aparte, para que no se voltee.
    const M = o.p.map(([x, y, s], i) => {
      const q = crea('g', { transform: `translate(${x} ${y}) scale(${s} 1)` }, capa), T = (a, b, t, c) => letra(capa, x + s * a, y + b, t, c), dentro = crea('g', {}, q), G = degradado(dentro, 'terra', 3), agua = traza(dentro, '', 'con-agua'), capaA = traza(dentro, '', 'con-agua'), nivel = traza(dentro, '', 'con-nivel'), gotas = traza(dentro, '', i ? 'con-baja' : 'con-burbuja'), cae = chorro(q, ...(i ? ['terra', 1] : [])), fuera = traza(q, '', 'con-gota'); agua.style.fill = G.url;
      vaso(crea('g', { transform: i ? null : `translate(${2 * cx} 0) scale(-1 1)` }, q), cx, piso, D / 2);
      // la mano viene de la orilla, con el pico hacia el vaso: la imagen apunta a la izquierda y aquí va en espejo
      const mano = crea('g', { transform: `translate(${r1(px)} ${r1(py)}) scale(${(-K).toFixed(4)} ${K.toFixed(4)}) translate(-32 -519.5)` }, q), lleno = traza(mano, poli([...ACUESTA, ...ATRAS]), 'con-agua'); crea('image', { href: './img/conc-mano.webp', x: 32, y: 298, width: 990, height: 455, preserveAspectRatio: 'none' }, mano); const velo = traza(mano, poli([...ACUESTA, ...DEDO]), 'con-agua', { 'fill-opacity': .34 }); [lleno, velo].forEach(n => { n.style.fill = tono('terra', i); });
      T(128, 224, i ? 'ácido' : 'agua', `con-42 ${i ? 'con-soluto' : ''}`); const nombre = letra(capa, x + s * cx, y + piso - 30, i ? 'agua' : 'ácido', 'con-impreso'); nombre.style.fontSize = '38px'; const fin = uno(capa, x + s * 128, y + 352, i ? 'así sí' : 'así no', 'con-60');
      return { agua, capaA, nivel, gotas, cae, fuera, G, fin, nombre };
    });
    const I = cx - D / 2, tope = 84, T1 = .2, T9 = 3.4;
    // las gotas que saltan: cada una con su salida; las que no libran el borde se quedan adentro
    const z = azar(21), S = Array.from({ length: 46 }, () => { const x0 = I + 16 + (D - 32) * z(), v = 520 + 330 * z(), vx = (z() - .5) * 420, t = .75 + 3 * z(); const llega = ((vx > 0 ? I + D : I) - x0) / (vx || 1), y = piso - tope - 10 - v * llega + g * llega * llega / 2; return { x0, v, vx: y < borde - 6 ? vx : vx * .12, t, r: 2.6 + 2.6 * z() }; }), BU = Array.from({ length: 26 }, () => ({ x: I + 12 + (D - 24) * z(), t: z(), r: 2 + 3 * z(), w: 1.4 + z() }));
    const H = Array.from({ length: 54 }, (_, i) => ({ t: T1 + .25 + (T9 - T1) * (i + z()) / 54, x: px + 14 + 12 * (z() - .5), dx: (z() - z()) * D * .42, v: 62 + 40 * z(), vida: 1.3 + .8 * z(), r: 2.5 + 3 * z() })); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1);
      { const m = M[0], a = piso - tope, capa2 = 22 * entre(u, T1 + .2, T9 + .2), hierve = va(u, .6, 1) * (1 - va(u, 4, 4.8)), s = a - capa2, tiembla = hierve * 2.6, onda = Array.from({ length: 13 }, (_, i) => [I + D * i / 12, s + tiembla * Math.sin(9 * u + i * 1.9) * (i % 12 ? 1 : .2)]);
        pon(m.agua, { d: llena(cx, D / 2, a, piso, 14) }); m.G.pon(a, piso, [1, 1, 1]); pon(m.capaA, { d: capa2 > .3 ? poli([...onda, [I + D, a], [I, a]]) : '' }); pon(m.nivel, { d: capa2 > .3 ? `M${onda.map(p => p.map(r1).join(' ')).join('L')}M${r1(I)} ${a}h${D}` : `M${r1(I)} ${a}h${D}` }); m.cae(u, T1, T9, [px, py], s, { g, ancho: 8, vx: 26 });
        pon(m.gotas, { d: hierve > .05 ? bolitas(BU.map(b => { const f = (b.t + u * b.w) % 1; return [b.x, mezcla(a + 3, s + 2, f), b.r * hierve * (.5 + .5 * f)]; })) : '' });
        pon(m.fuera, { d: bolitas(S.map(q => { const t = u - q.t, y = s - q.v * t + g * t * t / 2, x = q.x0 + q.vx * t, afuera = x < I - 4 || x > I + D + 4; return t <= 0 || y > (afuera ? piso + 4 : s) ? null : [x, y, q.r]; }).filter(Boolean)) }); m.fin(va(u, 2.2, 2.7)); }
      { const m = M[1], a0 = piso - 110, a = a0 - 18 * entre(v, T1 + .2, T9 + .2), n = va(v, T1 + .5, T9 + .6), par = va(v, T9, T9 + 1.3), c = .36; pon(m.agua, { d: llena(cx, D / 2, a, piso, 14) }); m.G.pon(a, piso, [c * par * n, mezcla(.14, c, par) * n, mezcla(.7, c, par) * n]); tinte(m.nombre, 1 - va(v, T9 - .4, T9 + .4)); pon(m.capaA, { d: '' }); pon(m.nivel, { d: `M${r1(I)} ${r1(a)}h${D}` }); m.cae(v, T1, T9, [px, py], a, { g, ancho: 7, vx: 26 });
        pon(m.gotas, { d: bolitas(H.map(q => { const t = v - q.t, f = t / q.vida; return t <= 0 || f >= 1 ? null : [clamp(q.x + q.dx * f * f, I + 8, I + D - 8), Math.min(piso - 6, a + 4 + q.v * t), q.r * (1 - f * .8)]; }).filter(Boolean))}); pon(m.fuera, { d: '' }); m.fin(va(v, 2.2, 2.7)); }
    }, corre };
  }
});

const PIEZAS = { sobres, mar, suero, alcohol, millon, moles, formas, aforo, azucar, servir, acido };
arranca(PIEZAS); alImprimir(PIEZAS);
