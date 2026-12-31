/* piezas-propiedades.js — los dibujos de «Materia y sus propiedades» (Química, tema 1). El motor es assets/js/piezas.js.

   Una pregunta manda: ¿de qué está hecha una medalla de oro? Cada dato vive junto a su objeto; si el objeto se parte, los
   extensivos se reparten y los intensivos se copian. El terracota es sólo para lo químico: apareció otra sustancia.
     barra      una barra de plata se pesa y luego derrama agua: tiene masa y ocupa un lugar;
     aire       el aire hunde un barquito sin mojarlo; un arcoíris cae en la báscula y no marca nada;
     vela       la misma vela se derrite (física) y arde (química);
     seis       seis propiedades, para decir de qué tipo son antes de que salga la respuesta;
     corta      la barra se corta donde uno quiera: qué se reparte y qué se queda igual;
     medalla    la masa entre el volumen dice de qué es, y al rasparla se ve.
   Nada va a ojo: la barra mide 8 × 2.13 × 2.34 cm (40 cm³ y 420 g de plata); lo que sale por el pico es lo que se ha metido de
   la barra, con su retraso; el agua de la tina sube lo que desplaza el vaso; el prisma es de vidrio SF11, con su índice medido. */
import { arranca, clamp, crea, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { GR, circulo, lleva, linea, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, blando, bolitas, boton, claro, con, entre, puntos, sigue, sinMovimiento, unico, va } from './utiles-piezas.js?v=20261229-disuelve';

const FIS = '../../fisica/img/';
const img = (p, n, x, y, w, h, a = {}) => crea('image', { href: n.includes('/') ? `${n}.webp` : `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);
// Un pedazo de una imagen: [x, y, ancho, alto] en sus puntos; W y H, lo que mide completa.
const corte = (p, n, [x, y, w, h], W, H, a, b, c, d) => { const s = crea('svg', { x: r2(a), y: r2(b), width: r2(c), height: r2(d), viewBox: `${r2(x)} ${r2(y)} ${r2(w)} ${r2(h)}`, preserveAspectRatio: 'none' }, p); img(s, n, 0, 0, W, H); return s; };
const letra = (p, x, y, s, c, ancla = 'middle') => rotulo(p, x, y, s, c, { 'text-anchor': ancla });
const YA = () => sinMovimiento.matches ? 99 : 0;
// En la tele, cada → revela una marca de la pantalla y el dibujo la sigue: h[k] es la hora en que empezó el paso k.
function conPasos(svg, hace) {
  const marcas = [...svg.parentNode.querySelectorAll('[data-revela]')], alPaso = () => {
    const P = svg.__pieza; if (!P || P.modo() !== 'tele') return; const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, van = e.h.filter(v => v !== null).length; if (n === van) return;
    const m = n > van && hace ? hace(e) : {}, t = m.t ?? e.t; P.va({ ...m, h: e.h.map((v, i) => i >= n ? null : v ?? t - (n - van > 1 ? 99 : YA())) });
  };
  if (marcas.length && !svg.__pasa) { svg.__pasa = new MutationObserver(alPaso); marcas.forEach(q => svg.__pasa.observe(q, { attributes: true, attributeFilter: ['class'] })); }
  return () => queueMicrotask(alPaso);
}
function bascula(p, x, plato, W, cifra) {
  const k = W / 1494; img(p, 'disuelve-bascula', x - W / 2, plato, W, 410 * k); const n = rotulo(p, x, plato + 232 * k + cifra * .35, '', 'pr-cifra', { style: `font-size:${cifra}px` });
  return g => { const s = `${Math.round(g)} g`; if (n.__s !== s) { n.__s = s; n.textContent = s; } };
}
// Burbujas que nacen en [x, y], suben meciéndose, crecen un poco y se acaban en la superficie. Siempre hay las mismas.
const burbujea = (p, L) => { const n = traza(p, 'M0 0', 'pr-burbuja'); return (t, q = 1) => pon(n, { d: bolitas(L.filter((_, i) => i < q * L.length).map(b => { const u = ((t / b.dura + b.f) % 1 + 1) % 1, s = Math.min(1, 6 * u); return [b.x + b.lado * u + b.mece * Math.sin(b.w * t + 9 * b.f), b.y - (b.y - b.sale) * u ** 1.25, b.r * s * (.7 + .5 * u)]; })) || 'M0 0' }); };

/* ---------- La barra de plata ---------- */
// Su imagen mide 1100 × 293. Un pedazo lleva su punta de verdad y, donde se cortó, la orilla de la otra punta, que se
// desvanece hacia adentro para que no se note la unión.
const ALTA = 2.133, ORILLA = 70;
const barraEntera = (p, U) => img(p, 'propiedad-barra', -4 * U, -ALTA * U, 8 * U, ALTA * U);
function pedazo(p, U, derecha) {   // de 0 a c centímetros, con la base en y = 0
  const k = 1100 / 8, h = ALTA * U, lw = ORILLA / k * U, id = unico('orilla'), gr = crea('linearGradient', { id: `${id}-g`, x1: derecha ? 1 : 0, x2: derecha ? 0 : 1 }, p); for (const [o, a] of [[0, 0], [.62, 1], [1, 1]]) crea('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, gr);
  recta(crea('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: -h - 2, width: lw, height: h + 4 }, p), 0, -h - 2, lw, h + 4, 'pr-mascara', { style: `fill:url(#${id}-g)` });
  const g = crea('g', {}, p), cuerpo = corte(g, 'propiedad-barra', [0, 0, 100, 293], 1100, 293, 0, -h, 10, h), o = crea('g', {}, g); corte(crea('g', { mask: `url(#${id})` }, o), 'propiedad-barra', derecha ? [0, 0, ORILLA, 293] : [1100 - ORILLA, 0, ORILLA, 293], 1100, 293, 0, -h, lw, h);
  return c => { const w = c * k - 20; pon(cuerpo, { viewBox: `${r2(derecha ? 1100 - w : 0)} 0 ${r2(w)} 293`, x: r2(derecha ? 20 / k * U : 0), width: r2(w / k * U) }); lleva(o, derecha ? 0 : c * U - lw, 0); return g; };
}
// Un bloque de madera: un pedazo de la tabla de Física, con su orilla.
const bloque = (p, desde, x, y, w, h) => { corte(p, `${FIS}torca-tabla`, [desde, 0, 110 * w / h, 110], 1199, 110, x, y, w, h); recta(p, x, y, w, h, 'pr-madera'); };

/* ---------- 2 · ¿Qué es la materia? ---------- */
// Todo a 20 por centímetro. La barra se pesa y se mete en un vaso lleno hasta su pico: el agua que sale cae en la probeta.
const U2 = 20, MESA = 336, PLATO = MESA - 65.86, XB = 210, XV = 620, XP = 789, kV = .3119, PISOV = MESA - 99.9, LLENO = PISOV - (512.6 - 143) * kV, kP = .4252, PISOP = MESA - 18.1, ARRIBA = PISOV - 512.6 * kV - 8;
const enVaso = (x, y) => [XV + (x - 396.2) * kV, PISOV - (512.6 - y) * kV];
const baja = s => { const v = 62, a = .35, b = .5, D = PISOV - ARRIBA, l = (D - v * (a + b) / 2) / v; if (s <= 0) return 0; if (s < a) return v * s * s / (2 * a); if (s < a + l) return v * (s - a / 2); const q = Math.min(s - a - l, b); return v * (a / 2 + l) + v * (q - q * q / (2 * b)); };
const METE = 3.35, TOCA = METE + (LLENO - ARRIBA) / 62 + .175, CUBRE = TOCA + ALTA * U2 / 62, TAU2 = .42, tarda = s => s <= 0 ? 0 : s - TAU2 * (1 - Math.exp(-s / TAU2)), llega = s => s <= 0 ? 0 : 1 - Math.exp(-s / TAU2);
const metido = u => 40 * entre(u, TOCA, CUBRE), salio = u => 40 / (CUBRE - TOCA) * (tarda(u - TOCA) - tarda(u - CUBRE)), caudal = u => 40 / (CUBRE - TOCA) * (llega(u - TOCA) - llega(u - CUBRE));
const BA = {
  tele: { caja: [0, 0, 960, 384], k: 1, x: 0, L: [[XB, 376, 'tiene masa: 420 g'], [700, 376, 'ocupa un lugar: 40 mL = 40 cm³']] },
  cel: { caja: [0, 0, 560, 330], k: .7, x: -58, L: [[90, 274, 'tiene masa:', '420 g'], [424, 274, 'ocupa un lugar:', '40 mL = 40 cm³']] }
};
BA.lee = BA.tele;
const LUEGO = 3.4;   // al leer, a qué hora se mete al agua
const barra = con({ t: 0, h: [null] }, { t: 99, h: [0] }, {
  caja: modo => BA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = BA[modo], tele = modo === 'tele', g = crea('g', { transform: o.k === 1 ? null : `translate(${o.x} 0) scale(${o.k})` }, capa), marca = bascula(g, XB, PLATO, 240, 29);
    for (const y of [MESA - 92, MESA - 46]) bloque(g, y < MESA - 50 ? 60 : 540, XV - 98, y, 196, 46);
    const agua = traza(g, 'M0 0', 'pr-agua'), cara = linea(g, 0, 0, 0, 0, 'pr-nivel'), B = crea('g', {}, g); barraEntera(B, U2); const cuerda = traza(B, 'M0 0', 'pr-cuerda'), velo = traza(g, 'M0 0', 'pr-agua pr-velo'), [vx, vy] = enVaso(0, 0); img(g, 'propiedad-vaso-derrame', vx, vy, 900 * kV, 538 * kV);
    const [p1, p2, p3] = [enVaso(770, 138), enVaso(884, 169), enVaso(889, 173)], canal = traza(g, `M${p1.map(r1).join(' ')}L${p2.map(r1).join(' ')}`, 'pr-chorro'), chorro = traza(g, 'M0 0', 'pr-chorro'), gotas = traza(g, 'M0 0', 'pr-gota');
    const agua2 = traza(g, 'M0 0', 'pr-agua'), cara2 = linea(g, 0, 0, 0, 0, 'pr-nivel'); img(g, 'propiedad-probeta', XP - 148.7 * kP, MESA - 451 * kP, 300 * kP, 451 * kP);
    // Las marcas de la probeta, donde de verdad van: 2.9 cm de ancho por dentro, así que 10 mL son 1.51 cm
    const ML = U2 / (Math.PI * 1.45 * 1.45), xm = XP + 35; traza(g, Array.from({ length: 11 }, (_, i) => i ? `M${xm} ${r1(PISOP - 5 * i * ML)}h${i % 2 ? 6 : 12}` : '').join(''), 'pr-marca'); for (const v of [10, 20, 30, 40, 50]) rotulo(g, xm + 18, PISOP - v * ML + 7, String(v), 'pr-num', { 'text-anchor': 'start' });
    const L = o.L.map(([x, y, ...s]) => { const q = crea('g', {}, capa); s.forEach((v, i) => letra(q, x, y + 38 * i, v, 'pr-nombre')); return q; });
    const alPaso = conPasos(svg, e => ({ t: Math.max(e.t, 2.8) })), hora = e => tele ? e.h[0] : e.t > 90 ? 0 : LUEGO + (e.otra || 0);
    boton(recta(g, XV - 130, 60, 330, MESA - 60, 'q-toca'), svg, 'Meter la barra otra vez', e => sinMovimiento.matches || (tele && e.h[0] === null) ? {} : tele ? { h: [e.t] } : { t: LUEGO, otra: 0 });
    return {
      empieza: alPaso,
      pinta(e) {
        const { t } = e, h = hora(e), u = h === null ? -1 : t - h, y = u < METE ? mezcla(mezcla(PLATO - 130, PLATO, va(t, .2, 1.7)), ARRIBA, va(u, .45, 2.1)) : ARRIBA + baja(u - METE), x = mezcla(XB, XV, va(u, 1.75, METE)), ate = Math.max(1 - va(t, 1.95, 2.35), va(u, 0, .35)) * (1 - va(u, 6.7, 7.2));
        lleva(B, x, y); claro(B, va(t, 0, .4)); claro(cuerda, ate); pon(cuerda, { d: `M-52 0V${-ALTA * U2}L0 -62L52 ${-ALTA * U2}V0M0 -62V${r1(Math.min(-62, -y))}` }); marca(420 * va(t, 1.66, 2) * (1 - va(u, .35, .6)));
        const q = metido(u), s = salio(u), c = caudal(u), nivel = LLENO - (q - s) / 68 * U2, a = XV - 114, b = XV + 114, d = `M${a} ${r1(nivel)}V${r1(PISOV - 7)}Q${a} ${r1(PISOV)} ${a + 7} ${r1(PISOV)}H${b - 7}Q${b} ${r1(PISOV)} ${b} ${r1(PISOV - 7)}V${r1(nivel)}Z`;
        pon(agua, { d }); pon(velo, { d }); pon(cara, { x1: a, x2: b, y1: r1(nivel), y2: r1(nivel) });
        const y2 = PISOP - salio(u - .13) * ML, si = c > 1.2, w = Math.min(6, .75 * Math.sqrt(c)); pon(agua2, { d: s > .05 ? `M${XP - 29} ${r1(y2)}V${r1(PISOP - 3)}Q${XP - 29} ${r1(PISOP)} ${XP - 26} ${r1(PISOP)}H${XP + 26}Q${XP + 29} ${r1(PISOP)} ${XP + 29} ${r1(PISOP - 3)}V${r1(y2)}Z` : 'M0 0' }); ver(cara2, s > .4); pon(cara2, { x1: XP - 29, x2: XP + 29, y1: r1(y2), y2: r1(y2) });
        // El chorro cae con g, a la misma escala
        const cae = f => [p3[0] + 118 * f, p3[1] + 30 * f + 9810 * f * f]; for (const n of [canal, chorro]) { ver(n, si); pon(n, { 'stroke-width': r1(w) }); } if (si) { const P = []; for (let f = 0; f < .2; f += .008) { const v = cae(f); if (v[1] >= y2) { P.push([v[0], y2]); break; } P.push(v); } pon(chorro, { d: 'M' + [p2, ...P].map(v => `${r1(v[0])} ${r1(v[1])}`).join('L') }); }
        pon(gotas, { d: bolitas([7.05, 7.6, 8.5].map(f => { const v = u - f; if (v <= -.4 || v > .16) return null; const [gx, gy] = v < 0 ? [p3[0], p3[1] + 1.5] : cae(v); return gy > y2 ? null : [gx, gy, 2.6 * Math.min(1, 2.5 * (v + .4))]; }).filter(Boolean)) || 'M0 0' });
        claro(L[0], va(t, 2.1, 2.7)); claro(L[1], va(u, 6.3, 6.9));
      },
      corre: (e, seg) => e.t < Math.max(3, (hora(e) ?? -9) + 9) ? { t: e.t + seg } : null
    };
  }
});

/* ---------- 3 · El aire y la luz ---------- */
// A 18.6 por centímetro. El vaso, boca abajo, no deja entrar agua: adentro ya hay aire. La superficie baja con él, y el barquito también.
const U3 = 18.6, PISOT = 339.6, XT = 205, kG = 130 / 614.08, FUERA = 68.6, W0 = 110.4, PEND = .1997, SUBE = 161.6, HOY = 119;
const tina = h => Math.PI * ((W0 + PEND * h) ** 3 - W0 ** 3) / (3 * PEND), AGUA3 = tina(HOY);
const nivelT = g => { let a = HOY, b = 260; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (tina(m) - Math.PI * FUERA * FUERA * Math.max(0, m - g) < AGUA3) a = m; else b = m; } return a; };
// El prisma: vidrio SF11 (Schott), con su fórmula de Sellmeier. El color de cada longitud de onda, con las curvas CIE 1931.
const nSF11 = l => { const x = (l / 1000) ** 2; return Math.sqrt(1 + 1.73759695 * x / (x - .013188707) + .313747346 * x / (x - .0623068142) + 1.89878101 * x / (x - 155.23629)); };
const dobla = (d, m, n1, n2) => { const r = n1 / n2, c = -(d[0] * m[0] + d[1] * m[1]), k = 1 - r * r * (1 - c * c); if (k < 0) return null; const q = r * c - Math.sqrt(k); return [r * d[0] + q * m[0], r * d[1] + q * m[1]]; };
const campana = (l, m, a, b) => Math.exp(-.5 * ((l - m) / (l < m ? a : b)) ** 2);
function tono(l) {
  const X = 1.056 * campana(l, 599.8, 37.9, 31) + .362 * campana(l, 442, 16, 26.7) - .065 * campana(l, 501.1, 20.4, 26.2), Y = .821 * campana(l, 568.8, 46.9, 40.5) + .286 * campana(l, 530.9, 16.3, 31.1), Z = 1.217 * campana(l, 437, 11.8, 36) + .681 * campana(l, 459, 26, 13.8);
  const c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(v => Math.max(0, v)), M = Math.max(...c); return `rgb(${c.map(v => Math.round(255 * Math.pow(v / M, 1 / 2.2) * clamp(.45 + .55 * Math.min((l - 390) / 40, (720 - l) / 45), 0, 1))).join(' ')})`;
}
const AI = { tele: { caja: [0, 0, 960, 372], A: [0, 0], B: [0, 0] }, cel: { caja: [0, 0, 560, 760], A: [74, 0], B: [-398, 388] } };
AI.lee = AI.tele;
const SOLA = [.9, 5];   // al leer, a qué hora empieza cada parte
const aire = con({ t: 0, h: [null, null] }, { t: 99, h: [0, 0] }, {
  caja: modo => AI[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = AI[modo], tele = modo === 'tele', A = crea('g', { transform: `translate(${o.A.join(' ')})` }, capa), B = crea('g', { transform: `translate(${o.B.join(' ')})` }, capa);
    // La tina, el barquito y el vaso
    const agua = traza(A, 'M0 0', 'pr-agua', { 'fill-rule': 'evenodd' }), cara = traza(A, 'M0 0', 'pr-nivel'), bote = crea('g', {}, A), kb = 100 / 420; img(bote, 'propiedad-barquito', -50, -175 * kb, 100, 175 * kb); const velo = traza(A, 'M0 0', 'pr-agua pr-velo'), V = crea('g', {}, A); img(crea('g', { transform: 'scale(1 -1)' }, V), `${FIS}calor-vaso`, -334.8 * kG, 0, 726 * kG, 820 * kG); const dice = letra(V, 0, -112, 'aire', 'pr-nombre'); img(A, `${FIS}fluidos-cubeta`, 14, 58.8, 383.2, 307.2);
    // La linterna, el prisma en su poste y la báscula
    const plato = 366 - 57.6, marca = bascula(B, 852, plato, 210, 26), L = 130, a = 64 / GR, alto = L * Math.sqrt(3) / 2, arriba = 104, c30 = Math.cos(30 / GR), n1 = [-c30, -.5], n2 = [c30, -.5], N = 40;
    const rayos = (X, l) => { const E = [X - L / 4, arriba + alto / 2], D = [X + L / 2, arriba + alto], g = Math.atan2(n1[1], n1[0]) - a, d = [-Math.cos(g), -Math.sin(g)], u = dobla(d, n1, 1, nSF11(l)), s = ((D[0] - E[0]) * n2[0] + (D[1] - E[1]) * n2[1]) / (u[0] * n2[0] + u[1] * n2[1]), q = [E[0] + u[0] * s, E[1] + u[1] * s], v = dobla(u, [-n2[0], -n2[1]], nSF11(l), 1), f = (plato - q[1]) / v[1]; return { E, d, q, p: [q[0] + v[0] * f, plato] }; };
    const X = 852 - (rayos(0, 700).p[0] + rayos(0, 400).p[0]) / 2, R = Array.from({ length: N + 1 }, (_, i) => rayos(X, 700 - 300 * i / N)), { E, d } = R[0], S = [E[0] - d[0] * 84, E[1] - d[1] * 84];
    bloque(crea('g', { transform: `translate(${r1(X + 28)} ${r1(arriba + alto)}) rotate(90)` }, B), 300, 0, 0, r1(366 - arriba - alto), 56);
    traza(B, `M${r1(X)} ${arriba}L${r1(X - L / 2)} ${r1(arriba + alto)}H${r1(X + L / 2)}Z`, 'pr-prisma'); const luz = crea('g', {}, B);
    for (let i = 0; i < N; i++) { const x = R[i], y = R[i + 1], f = { style: `fill:${tono(700 - 300 * (i + .5) / N)}` }, P = v => v.map(r1).join(' '); traza(luz, `M${P(E)}L${P(x.q)}L${P(y.q)}Z`, 'pr-color', f); traza(luz, `M${P(x.q)}L${P(x.p)}L${P(y.p)}L${P(y.q)}Z`, 'pr-color', f); recta(luz, r1(Math.min(x.p[0], y.p[0])), plato, r1(Math.abs(x.p[0] - y.p[0]) + .4), 5, 'pr-color', f); }
    for (const c of ['pr-blanco pr-blanco--orilla', 'pr-blanco']) linea(luz, r1(S[0]), r1(S[1]), r1(E[0]), r1(E[1]), c); img(crea('g', { transform: `translate(${r1(S[0])} ${r1(S[1])}) rotate(${r1(Math.atan2(d[1], d[0]) * GR)})` }, B), `${FIS}luz-linterna`, -108, -20.2, 108, 40.4); marca(0);
    const alPaso = conPasos(svg), hora = (e, i) => tele ? e.h[i] : e.t > 90 ? 0 : SOLA[i]; boton(recta(A, 120, 0, 170, 300, 'q-toca'), svg, 'Hundir el vaso otra vez', e => sinMovimiento.matches ? {} : tele ? e.h[0] === null ? {} : { h: [e.t, e.h[1]] } : { t: SOLA[0] });
    return {
      empieza: alPaso,
      pinta(e) {
        const [u, v] = [0, 1].map(i => { const h = hora(e, i); return h === null ? -1 : e.t - h; }), g = SUBE * (1 - va(u, .2, 3.4)), N1 = nivelT(g), dentro = g < N1 ? g + .0106 * (N1 - g) : N1, y = h => r1(PISOT - h), w = h => W0 + PEND * h, borde = h => `M${r1(XT - w(h))} ${y(h)}`;
        const todo = `${borde(N1)}L${XT - W0} ${y(0)}H${XT + W0}L${r1(XT + w(N1))} ${y(N1)}Z`, hueco = g < N1 ? `M${XT - 65} ${y(N1)}V${y(dentro)}H${XT + 65}V${y(N1)}Z` : ''; pon(agua, { d: todo + hueco }); pon(cara, { d: g < N1 ? `${borde(N1)}H${XT - FUERA}M${XT + FUERA} ${y(N1)}H${r1(XT + w(N1))}M${XT - 65} ${y(dentro)}H${XT + 65}` : `${borde(N1)}H${r1(XT + w(N1))}` });
        lleva(V, XT, PISOT - g); const mece = va(u, -.1, .4) < 1 ? Math.sin(1.7 * e.t) : 0, hondo = Math.min(5, dentro); lleva(bote, XT, PISOT - dentro + hondo, 1.3 * mece * (1 - va(u, 0, .4))); pon(velo, { d: `M${XT - 38} ${y(dentro)}H${XT + 38}V${y(dentro - hondo)}H${XT - 38}Z` });
        claro(dice, va(u, 1.2, 1.9)); claro(luz, va(v, .15, .45));
      },
      corre: (e, seg) => { const h = hora(e, 0), k = hora(e, 1); return h === null || e.t < h + 4 || (k !== null && e.t < k + 1) ? { t: e.t + seg } : null; }
    };
  },
  dice: ({ h, t }) => ({ aire: h[1] !== null ? 'El aire no se ve y es materia. La luz se ve y no lo es.' : h[0] !== null ? 'El aire, sí: el de un salón tiene más de 100 kg.' : '¿El aire es materia? ¿Y la luz?' }),
  todos: () => [{ h: [0, null] }, { h: [0, 0] }]
});

/* ---------- 4 · Una misma vela ---------- */
// Dos dibujos de la misma vela, encimados: la entera y la derretida, que se destapa por donde escurre la cera.
const CHORREA = [[142, 78, 240, .5, 2.6], [513, 74, 368, .2, 3.1], [338, 90, 822, 0, 3.6]];   // [x, de dónde, hasta dónde, cuándo empieza, cuánto tarda], en puntos de su imagen, de 700 × 850
const VE = {
  tele: { caja: [0, 0, 988, 412], x: 494, y: 410, H: 284, y0: 164, col: [[0, 'start'], [664, 'start']] },
  cel: { caja: [0, 0, 560, 626], x: 280, y: 392, H: 268, y0: 446, col: [[134, 'middle'], [424, 'middle']] }
};
VE.lee = VE.tele;
const VELA = [['Propiedad física', 'se derrite a unos 60 °C:', 'sigue siendo cera'], ['Propiedad química', 'puede arder: se vuelve', 'vapor de agua y', 'dióxido de carbono']], VELA_CEL = [['Propiedad física', 'se derrite a unos', '60 °C: sigue', 'siendo cera'], ['Propiedad química', 'puede arder:', 'se vuelve vapor', 'de agua y dióxido', 'de carbono']];
const vela = con({ t: 0, h: [null, null] }, { t: 99, h: [0, 0] }, {
  caja: modo => VE[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = VE[modo], tele = modo === 'tele', k = o.H / 850, x0 = o.x - 350 * k, y0 = o.y - o.H, id = unico('cera'); img(capa, 'estados-vela', x0, y0, 700 * k, o.H); const clip = traza(crea('clipPath', { id }, capa), 'M0 0'); img(crea('g', { 'clip-path': `url(#${id})` }, capa), 'propiedad-vela-derretida', x0, y0, 700 * k, o.H);
    const mecha = [x0 + 358 * k, y0 + 24 * k], F = crea('g', {}, capa), hf = o.H * .33, wf = hf * 190 / 412; img(F, 'cambia-flama-cerillo', -wf * .515, -hf * .955, wf, hf);
    const flechas = traza(capa, [-1, 0, 1].map(i => { const x = mecha[0] + 26 * i, y = mecha[1] - hf - (i ? 2 : 12); return `M${r1(x)} ${r1(y)}v-20m-6 7l6 -8l6 8`; }).join(''), 'pr-flecha pr-flecha--nueva');
    const T = (modo === 'cel' ? VELA_CEL : VELA).map((L, i) => { const g = crea('g', {}, capa), [x, ancla] = o.col[i]; L.forEach((s, j) => letra(g, x, o.y0 + (j ? 14 + 40 * j : 0), s, `${j ? 'pr-nombre' : 'pr-clase'}${i && (j === 0 || j > 1) ? ' pr-nuevo' : ''}`, ancla)); return g; });
    const alPaso = conPasos(svg), hora = (e, i) => tele ? e.h[i] : e.t > 90 ? 0 : [.8, 5.2][i];
    return {
      empieza: alPaso,
      pinta(e) {
        const { t } = e, [u, v] = [0, 1].map(i => { const h = hora(e, i); return h === null ? -1 : t - h; }), P = (x, y) => `${r1(x0 + x * k)} ${r1(y0 + y * k)}`; let d = u > 0 ? `M${P(-10, -10)}L${P(710, -10)}L${P(710, 70)}L${P(-10, 70)}Z` : 'M0 0';
        for (const [x, y1, y2, a, s] of CHORREA) { const y = mezcla(y1, y2, 1 - (1 - entre(u, a, a + s)) ** 1.6), r = 34 * k; if (u > a) d += `M${P(x - 34, 60)}L${P(x - 34, y)}a${r1(r)} ${r1(r)} 0 0 0 ${r1(2 * r)} 0L${P(x + 34, 60)}Z`; }
        if (u > 3.7) d = `M${P(-10, -10)}L${P(710, -10)}L${P(710, 860)}L${P(-10, 860)}Z`; pon(clip, { d });
        pon(F, { transform: `translate(${r1(mecha[0])} ${r1(mecha[1])}) skewX(${r1(1.6 * Math.sin(4.3 * t) + 1.1 * Math.sin(7.9 * t))}) scale(${r2(1 + .03 * Math.sin(8 * t))} ${r2(1 + .05 * Math.sin(6.1 * t) + .03 * Math.sin(11.3 * t))})` });
        claro(T[0], va(u, 1.6, 2.2)); claro(T[1], va(v, .5, 1.1)); claro(flechas, va(v, 0, .5)); pon(flechas, { transform: `translate(0 ${r1(-3 * Math.sin(2.2 * t))})` });
      },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 5 · Seis propiedades: ¿física o química? ---------- */
// Cada una vive en un cuadro de 300 × 138, con el piso abajo. Regresa [cómo se pinta a los u segundos, cuánto dura].
function vasito(p, x, piso, U, cm, clase) {   // un vaso de 7 cm por dentro, con su líquido; «dentro» es lo que va sumergido
  const w = 3.5 * U, k = 7 * U / 614.08, y = piso - cm * U, forma = `M${r1(x - w)} ${r1(y)}V${r1(piso - 4)}Q${r1(x - w)} ${piso} ${r1(x - w + 4)} ${piso}H${r1(x + w - 4)}Q${r1(x + w)} ${piso} ${r1(x + w)} ${r1(piso - 4)}V${r1(y)}Z`;
  traza(p, forma, clase); const tinte = crea('g', {}, p); crea('ellipse', { cx: x, cy: r1(y), rx: r1(w), ry: r1(w * .07), class: `${clase} pr-cara` }, p); const cara = crea('g', {}, p), dentro = crea('g', {}, p); traza(p, forma, `${clase} pr-velo`); img(p, `${FIS}calor-vaso`, x - 334.8 * k, piso - 806.1 * k, 726 * k, 820 * k);
  return { w, y, forma, tinte, cara, dentro };
}
// La cucharada de polvo blanco que se vacía sobre el vaso: la punta de la cuchara queda en [x, y].
function cucharada(p, x, y, U) {
  const ks = U / 113.7, S = crea('g', {}, p), lleno = crea('g', {}, S); img(lleno, 'disuelve-monton', -6 * ks, -227 * ks, 568 * ks, 237 * ks); img(S, 'disuelve-cuchara', -8 * ks, -30 * ks, 1421 * ks, 147 * ks);
  return u => { const giro = -25 * va(u, .75, 1.1) * (1 - va(u, 1.9, 2.3)), sale = va(u, 2, 2.5), q = 1 - entre(u, 1, 1.8); lleva(S, x + 60 * (1 - va(u, 0, .6)) + 70 * sale, y, giro); claro(S, va(u, 0, .4) * (1 - sale)); ver(lleno, q > .03); pon(lleno, { transform: `scale(${r2(.3 + .7 * Math.sqrt(q))} ${r2(Math.max(.02, q))})` }); };
}
function disolver(p) {
  const U = 9.8, X = 136, piso = 136, V = vasito(p, X, piso, U, 5, 'pr-agua'), agua = V.y, y0 = piso - 9.3 * U + 3, atras = [3, 2, 1].map(() => traza(V.dentro, 'M0 0', 'pr-grano')), c = crea('g', {}, V.dentro), kc = 12 * U / 920; img(c, `${FIS}calor-cuchara`, -60.5 * kc, -920 * kc, 93 * kc, 920 * kc); const frente = [3, 2, 1].map(() => traza(V.dentro, 'M0 0', 'pr-grano')), vacia = cucharada(p, X + 3, piso - 9.3 * U, U);
  const z = azar(8), N = 80, G = 1100, cae = Math.sqrt(2 * (agua - y0) / G), D = Array.from({ length: N }, (_, i) => { const l = (z() - z()) * .85; return { t0: 1 + .75 * (i + z()) / N, x: X + 4 * (z() - .5), lx: X + l * 24, h: 10 * (1 - Math.abs(l)) * Math.cbrt(i / N), f: TAU * z(), R: 5 + 22 * Math.sqrt(z()), y: 5 + 36 * z(), w: TAU * (.8 + .4 * z()), t1: 3 + .5 * z(), dura: .7 + z() }; });
  return [u => {
    vacia(u); const A = [[], [], []], F = [[], [], []]; for (const d of D) { const v = u - d.t0; if (v <= 0 || u > d.t1 + d.dura) continue; let x, y, s = 1, f = 1; if (v < cae) { x = d.x; y = y0 + G * v * v / 2; } else { const m = va(u, d.t1, d.t1 + .5), b = piso - 2 - d.h, y1 = Math.min(b, agua + 62 * (v - cae)); x = mezcla(d.x, d.lx, blando(entre(y1, agua, b))); y = y1; if (m > 0) { const a = d.f + d.w * (u - d.t1); x = mezcla(x, X + d.R * Math.cos(a), m); y = mezcla(y, piso - d.y, m); f = Math.sin(a); s = 1 - entre(u, d.t1, d.t1 + d.dura); } } const i = s > .66 ? 0 : s > .33 ? 1 : 2; (f > 0 ? F : A)[i].push([x, y]); }
    [[A, atras], [F, frente]].forEach(([L, n]) => L.forEach((l, i) => pon(n[i], { d: puntos(l) || 'M0 0', 'stroke-width': [2.7, 1.9, 1][i] })));
    const e = va(u, 2.5, 3), a = va(u, 4.5, 5), g = va(u, 3, 3.3) * (1 - va(u, 4.3, 4.6)), f = TAU * .95 * (u - 3); ver(c, e > 0 && a < 1); lleva(c, X + 15 * Math.cos(f) * g, piso - 2 - 1.5 * (1 + Math.sin(f)) * g - 92 * (1 - e + a), 7 * Math.cos(f) * g); claro(c, e * (1 - a));
  }, 4.7];
}
function manchar(p) {   // la medalla de bronce: las manchas empiezan en varios puntos y crecen hasta juntarse
  const H = 138, W = H * 420 / 466, x0 = 150 - W / 2, id = unico('mancha'), gr = crea('radialGradient', { id: `${id}-g` }, p); for (const [o, a] of [[0, 1], [.55, 1], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, gr); img(p, 'propiedad-medalla-bronce', x0, 0, W, H);
  const m = crea('mask', { id, maskUnits: 'userSpaceOnUse', x: x0, y: 0, width: W, height: H }, p); img(crea('g', { mask: `url(#${id})` }, p), 'propiedad-medalla-bronce-manchada', x0, 0, W, H); const z = azar(31), cx = 150, cy = H * 536 / 990, R = W * 440 / 892, M = Array.from({ length: 34 }, (_, i) => { const a = 2.4 * i, r = R * Math.sqrt((i + .5) / 34); return [cx + r * Math.cos(a), cy + r * Math.sin(a), .5 + 2.9 * z(), 20 + 9 * z()]; }).concat([[cx, 8, 2.4, 22]]);
  const n = M.map(([x, y]) => circulo(m, r1(x), r1(y), 0, 'pr-mascara', { style: `fill:url(#${id}-g)` }));
  return [u => n.forEach((q, i) => pon(q, { r: r1(M[i][3] * (1 - Math.exp(-1.15 * Math.max(0, u - M[i][2])))) })), 4.6];
}
function escurrir(p) {   // la miel baja despacio, se adelgaza y se enrolla al llegar al plato
  const X = 98, Y0 = 22, YP = 102, w = 5.6; img(p, 'estados-plato', X - 78, YP - 37.2, 156, 74.4); const charco = crea('ellipse', { cx: X, cy: YP, class: 'pr-miel' }, p), cerro = traza(p, 'M0 0', 'pr-miel pr-miel--cerro'), hilo = traza(p, 'M0 0', 'pr-miel'), luz = traza(p, 'M0 0', 'pr-miel__luz'), gota = circulo(p, X, 0, 3.4, 'pr-miel'); img(p, 'propiedad-miel', X - 2.3, 1, 200, 33.7);
  return [u => {
    const b = Y0 + (YP - 7 - Y0) * entre(u, .3, 2.2) ** 2.4, cae = u > .3 && u < 2.2, corre = u >= 2.2 ? 1 - va(u, 8.4, 9.6) : 1, dx = u > 2.2 ? 2.4 * Math.cos(9 * u) * corre : 0, L = [], D = [], N = 14; for (let i = 0; i <= N; i++) { const s = i / N, y = mezcla(Y0, b, s), a = (.95 + (w / 2 - .95) * Math.exp(-(y - Y0) / 13)) * corre, x = X + dx * s ** 5; L.push([x - a, y]); D.push([x + a, y]); }
    ver(hilo, u > .3 && corre > .03); pon(hilo, { d: 'M' + [...L, ...D.reverse()].map(q => `${r2(q[0])} ${r1(q[1])}`).join('L') + 'Z' }); ver(luz, u > .8 && corre > .5); pon(luz, { d: `M${X - .4} ${Y0 + 5}V${r1(Math.max(Y0 + 5, b - 8))}` }); ver(gota, cae); pon(gota, { cy: r1(b) });
    const r = u > 2.2 ? 5 + 37 * Math.sqrt(entre(u, 2.2, 9.6)) : 0; ver(charco, r > 0); pon(charco, { rx: r1(r), ry: r1(r * .47) }); const h = 8 * va(u, 2.2, 3) * (.35 + .65 * corre), c = Math.min(r * .8, 13); ver(cerro, r > 0); pon(cerro, { d: `M${r1(X - c)} ${YP}C${r1(X - c * .4)} ${YP - 1} ${r1(X - 4 + dx * .5)} ${r1(YP - h)} ${r1(X + dx * .5)} ${r1(YP - h)}C${r1(X + 4 + dx * .5)} ${r1(YP - h)} ${r1(X + c * .4)} ${YP - 1} ${r1(X + c)} ${YP}C${r1(X + c * .5)} ${YP + 3} ${r1(X - c * .5)} ${YP + 3} ${r1(X - c)} ${YP}Z` });
  }, 3.6, true];
}
function reaccionar(p) {   // un huevo en vinagre: el cascarón burbujea
  const U = 14.6, X = 150, piso = 136, V = vasito(p, X, piso, U, 6.1, 'pr-vinagre'), a = 41, b = 30.7, cy = piso - 2 - b, H = crea('g', {}, V.dentro); img(H, 'propiedad-huevo', X - a, cy - b, 2 * a, 2 * b); const z = azar(14), P = Array.from({ length: 60 }, () => { const f = -.35 + (Math.PI + .7) * z(), r = .55 + .45 * Math.sqrt(z()); return [X + a * r * Math.cos(f), cy - b * r * Math.sin(f)]; });
  const pegadas = traza(V.dentro, 'M0 0', 'pr-burbuja'), sube = burbujea(V.dentro, P.map(([x, y]) => ({ x, y, sale: V.y + 3, lado: 14 * (z() - .5), mece: 1 + 1.6 * z(), w: 3 + 3 * z(), f: z(), r: 1.5 + 1.6 * z(), dura: 1.2 + 1.3 * z() }))), Q = P.map(([x, y]) => [x + 5 * (z() - .5), y + 4 * (z() - .5), .9 + 1.3 * z(), 1.4 + 2 * z(), z()]);
  return [(u, reloj) => { const e = va(u, 0, .9); lleva(H, 0, -78 * (1 - e)); claro(H, va(u, 0, .3)); const q = entre(u, 1, 2.6); pon(pegadas, { d: bolitas(Q.filter((_, i) => i < q * 60).map(([x, y, r, d, f]) => [x, y, r * (((reloj / d + f) % 1) * .8 + .2)])) || 'M0 0' }); sube(reloj, va(u, 1.3, 3.2)); }, 3.4, true];
}
function virar(p) {   // agua de col morada: con el bicarbonato, que es una base, se vuelve azul
  const U = 11.4, X = 196, piso = 136, V = vasito(p, X, piso, U, 5.6, 'pr-morada'), id = unico('azul'), y0 = V.y, y9 = piso - 9.4 * U; img(p, 'propiedad-col-morada', 7, 40, 99, 97); traza(crea('clipPath', { id }, p), V.forma); const g = crea('g', { 'clip-path': `url(#${id})` }, V.tinte), capas = [0, 1, 2].map(() => traza(g, 'M0 0', 'pr-azul')), cara = crea('ellipse', { cx: X, cy: r1(y0), rx: r1(V.w), ry: r1(V.w * .07), class: 'pr-azul pr-azul--cara' }, V.cara), grano = traza(p, 'M0 0', 'pr-grano', { 'stroke-width': 2.4 }), vacia = cucharada(p, X + 2, y9, U * .86);
  const z = azar(5), D = Array.from({ length: 46 }, (_, i) => [1 + .8 * (i + z()) / 46, X + 5 * (z() - .5)]), G = 1100;
  return [u => {
    vacia(u); pon(grano, { d: puntos(D.map(([t, x]) => { const v = u - t, y = y9 + 3 + G * v * v / 2; return v > 0 && y < y0 ? [x, y] : null; }).filter(Boolean)) || 'M0 0' });
    capas.forEach((n, i) => { const h = va(u, 1.25 + .3 * i, 3.6 + .45 * i), am = 13 * Math.sin(Math.PI * h); if (h <= 0) return pon(n, { d: 'M0 0' }); let d = `M${r1(X - V.w - 2)} ${r1(y0)}`; for (let j = 0; j <= 20; j++) { const s = j / 20, x = X - V.w - 2 + (2 * V.w + 4) * s; d += `L${r1(x)} ${r1(y0 + (piso + 16 - y0) * h * (.7 + .3 * Math.sin(Math.PI * s)) + am * Math.sin(9 * s + 2.1 * i + 1.3 * u))}`; } pon(n, { d: `${d}L${r1(X + V.w + 2)} ${r1(y0)}Z` }); }); claro(cara, va(u, 1.2, 2.2));
  }, 4.4];
}
function conducir(p) {   // la barra de plata cierra el circuito y el foco prende
  const U = 13.6, yb = 72, id = unico('brillo'), gr = crea('radialGradient', { id }, p); for (const [o, a] of [[0, .95], [.35, .55], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#ffd84d', 'stop-opacity': a }, gr);
  traza(p, `M97 117C104 117 98 ${yb + 3} 106 ${yb + 1}M212 ${yb + 1}C228 ${yb + 4} 224 100 243 100M262 122V131H4V117H12`, 'pr-cable'); img(p, `${FIS}corriente-pila`, 10, 99, 88, 36.7); for (const x of [104, 192]) { bloque(crea('g', { transform: `translate(${x + 22} ${yb + 3}) rotate(90)` }, p), x * 3, 0, 0, 133 - yb, 22); recta(p, x, yb, 22, 4, 'pr-metal'); }
  bloque(p, 700, 240, 113, 44, 22); const halo = circulo(p, 262, 44, 56, 'pr-mascara', { style: `fill:url(#${id})` }); img(p, `${FIS}corriente-foco`, 231, 12, 62, 103); const luz = circulo(p, 262, 43, 27, 'pr-mascara', { style: `fill:url(#${id})` }), B = crea('g', {}, p); barraEntera(B, U); const cuerda = traza(B, `M-34 0V${r1(-ALTA * U)}L0 -46L34 ${r1(-ALTA * U)}V0M0 -46V-53`, 'pr-cuerda');
  return [u => { lleva(B, 159, mezcla(yb - 19, yb, va(u, .3, 1.5))); claro(B, va(u, 0, .4)); claro(cuerda, 1 - va(u, 1.7, 2.1)); const e = va(u, 1.5, 1.62); claro(halo, .8 * e); claro(luz, e); }, 2];
}
const SEIS = [[disolver, 'Solubilidad'], [manchar, 'Oxidación', 1], [escurrir, 'Viscosidad'], [reaccionar, 'Reacción con ácidos', 1], [virar, 'Acidez o basicidad', 1], [conducir, 'Conductividad']];
const SE = {
  tele: { caja: [0, 0, 988, 412], k: 1, en: i => [6 + 338 * (i % 3), i < 3 ? 0 : 208], dy: [28, 61] },
  cel: { caja: [0, 0, 560, 668], k: .92, en: i => [2 + 282 * (i % 2), 224 * Math.floor(i / 2)], dy: [32, 68] }
};
SE.lee = SE.tele;
const SALEN = [.4, 1.5, 2.6, 3.8, 4.4, 6.6];
const seis = con({ t: 0, h: Array(6).fill(null), r: Array(6).fill(null) }, { t: 99, h: Array(6).fill(0), r: Array(6).fill(0) }, {
  caja: modo => SE[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = SE[modo], tele = modo === 'tele', C = SEIS.map(([dibuja, nombre, q], i) => { const [x, y] = o.en(i), g = crea('g', { transform: `translate(${x} ${y})` }, capa), [f, dura, vivo] = dibuja(crea('g', { transform: o.k === 1 ? null : `scale(${o.k})` }, g)), cx = 150 * o.k; letra(g, cx, 138 * o.k + o.dy[0], nombre, 'pr-dice'); const n = letra(g, cx, 138 * o.k + o.dy[1], q ? 'química' : 'física', `pr-tipo${q ? ' pr-nuevo' : ''}`); boton(recta(g, 0, -4, 300 * o.k, 138 * o.k + o.dy[1] + 8, 'q-toca'), svg, `${nombre}: otra vez`, e => ({ r: e.r.map((v, j) => j === i ? e.t - YA() : v) })); return { f, n, dura, vivo, antes: null }; });
    const alPaso = conPasos(svg), hora = (e, i) => e.r[i] ?? SALEN[i];
    return {
      empieza: () => { C.forEach(c => { c.antes = null; }); alPaso(); },
      pinta(e) { C.forEach((c, i) => { const u = e.t - hora(e, i), v = clamp(u, 0, c.vivo ? 1e9 : c.dura + 3); if (v !== c.antes || c.vivo) { c.f(v, e.t); c.antes = v; } claro(c.n, tele ? e.h[i] === null ? 0 : va(e.t, e.h[i], e.h[i] + .5) : va(e.t, SALEN[i] + c.dura, SALEN[i] + c.dura + .6)); }); },
      corre: (e, seg) => ({ t: e.t + seg })
    };
  }
});

/* ---------- 6 · La barra se corta ---------- */
const CO = {
  tele: { caja: [0, 0, 960, 398], U: 40, piso: 215, xc: 470, G: 70, fila: [264, 301, 349, 386], min: 1, max: 7, filo: 92, grupo: [[752, 290], [752, 375]], raya: 734 },
  cel: { caja: [0, 0, 560, 408], U: 28, piso: 158, xc: 372, G: 46, fila: [236, 272, 358, 394], min: 2, max: 6, filo: 66, grupo: [[0, 198], [0, 320]] }
};
CO.lee = CO.tele;
const cifra = v => String(+v.toFixed(1)), DATOS = [['masa', '420 g', c => `${cifra(52.5 * c)} g`], ['volumen', '40 cm³', c => `${cifra(5 * c)} cm³`], ['densidad', '10.5 g/cm³'], ['punto de fusión', '962 °C']];
const corta = con({ t: 0, h: [null, null], c: 4 }, { t: 99, h: [0, 0] }, {
  caja: modo => CO[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = CO[modo], tele = modo === 'tele', { U, piso, xc, G } = o, techo = piso - ALTA * U, a = unico('arriba'), b = unico('abajo'), [ra, rb] = [a, b].map(id => recta(crea('clipPath', { id }, capa), -50, 0, 1100, 10)), g1 = crea('g', { 'clip-path': `url(#${b})` }, capa), entera = crea('g', { transform: `translate(${xc} ${piso})` }, g1), g2 = crea('g', { 'clip-path': `url(#${a})` }, capa); barraEntera(entera, U); const I = pedazo(g2, U, false), D = pedazo(g2, U, true);
    const F = crea('g', {}, capa), kf = o.filo / 643.8; img(F, 'propiedad-cuchilla', -115 * kf, -801.7 * kf, 230 * kf, 802 * kf);
    const filas = DATOS.map(([nombre, todo, f], i) => { const y = o.fila[i]; letra(capa, 0, y, nombre, 'pr-dice', 'start'); return { f, uno: letra(capa, xc, y, todo, 'pr-nombre'), dos: [0, 1].map(() => letra(capa, xc, y, todo, 'pr-nombre')) }; });
    const grupos = ['extensivas', 'intensivas'].map((s, i) => { const g = crea('g', {}, capa); if (o.raya) traza(g, `M${o.raya - 8} ${o.fila[2 * i] - 24}h8V${o.fila[2 * i + 1] + 4}h-8`, 'pr-llave'); letra(g, ...o.grupo[i], o.raya ? s : s[0].toUpperCase() + s.slice(1), 'pr-clase', 'start'); return g; });
    const alPaso = conPasos(svg), hora = (e, i) => tele ? e.h[i] : e.t > 90 ? 0 : [1.2, 5][i], abre = u => G * va(u, 1.2, 2.4), listo = e => { const h = hora(e, 0); return h !== null && e.t - h > 2.6; }, X0 = xc - 4 * U;
    return {
      empieza: alPaso,
      pinta(e) {
        const { t, c } = e, [u, v] = [0, 1].map(i => { const h = hora(e, i); return h === null ? -1 : t - h; }), q = abre(u), x = X0 - q / 2, xg = x + c * U + q / 2, punta = u < 1.4 ? mezcla(techo - 14, piso, entre(u, .55, 1.1) ** 1.4) : mezcla(piso, techo - 14, va(u, 1.4, 2.2)), corte1 = u < 1.1 ? Math.max(0, punta) : 1000;
        ver(g2, u > .5); ver(g1, u < 1.1); pon(ra, { y: -200, height: r1(200 + corte1) }); pon(rb, { y: r1(u > .5 ? corte1 : -200), height: 1200 }); lleva(I(c), x, piso); lleva(D(8 - c), x + c * U + q, piso); lleva(F, xg, punta);
        const xs = [x + c * U / 2, x + c * U + q + (8 - c) * U / 2]; filas.forEach(({ f, uno, dos }) => { claro(uno, 1 - va(u, 1.2, 1.5)); dos.forEach((n, i) => { pon(n, { x: r1(xs[i]) }); if (f) { const d = f(i ? 8 - c : c); if (n.__d !== d) { n.__d = d; n.textContent = d; } } claro(n, va(u, 1.8, 2.3)); }); });
        grupos.forEach((n, i) => claro(n, o.raya ? va(v, .15 * i, .15 * i + .5) : 1));
      },
      asas: [{ nombre: 'Dónde se corta la barra', r: 12, en: e => listo(e) ? [X0 + e.c * U, piso - ALTA * U / 2] : null, zona: { x: -34, y: -60, width: 68, height: 120 }, dicho: e => `${cifra(e.c)} centímetros`, mueve: (e, x) => ({ c: clamp(Math.round((x - X0) / U * 5) / 5, o.min, o.max) }), pasa: (e, d) => ({ c: clamp(r1(e.c + d * .2), o.min, o.max) }) }],
      corre: (e, seg) => { const h = hora(e, 1) ?? hora(e, 0); return h !== null && e.t < h + 4 ? { t: e.t + seg } : !tele && e.t < 9 ? { t: e.t + seg } : h === null && e.t < .1 ? { t: e.t + seg } : null; }
    };
  },
  dice: ({ h }) => ({ corta: h[1] !== null ? 'Las extensivas, sí. Las intensivas, no.' : h[0] !== null ? 'La masa y el volumen se reparten. Lo demás, igual.' : '¿Qué cambia si se corta?' }),
  todos: () => [{ h: [0, null] }]
});

/* ---------- 8 · ¿De qué está hecha una medalla de oro? ---------- */
// La de Tokio 2020: 556 g, con 1.2 % de oro. Sus 53 cm³ salen de esa composición. La de plata está debajo y se destapa al raspar.
const MW = 760, MH = 843, MC = [380, 456.7], MR = 356, BANO = (() => { const z = azar(77), P = [], a = -34 / GR, [c, s] = [Math.cos(a), Math.sin(a)]; for (let i = 0; i < 13; i++) { const l = 150 + 60 * z() - 7 * Math.abs(i - 6), n = (i - 6) * 23 + 8 * (z() - .5), q = (i % 2 ? 1 : -1) * l + 26 * (z() - .5); P.push([MC[0] + q * c - n * s, MC[1] + 14 + q * s + n * c]); } return P; })(), LARGO = BANO.slice(1).reduce((L, q, i) => [...L, L[i] + Math.hypot(q[0] - BANO[i][0], q[1] - BANO[i][1])], [0]);
const zigzag = f => { const l = f * LARGO[12]; let d = `M${r1(BANO[0][0])} ${r1(BANO[0][1])}`; for (let i = 1; i < 13; i++) { if (LARGO[i] <= l) { d += `L${r1(BANO[i][0])} ${r1(BANO[i][1])}`; continue; } const s = (l - LARGO[i - 1]) / (LARGO[i] - LARGO[i - 1]); return `${d}L${r1(mezcla(BANO[i - 1][0], BANO[i][0], s))} ${r1(mezcla(BANO[i - 1][1], BANO[i][1], s))}`; } return d; };
const ME = {
  tele: { caja: [0, 0, 988, 412], atleta: [0, 98, 307], medalla: [322, 0, 342], x: [690, 986], y: [42, 84, 158, 228, 296, 338], fin: [640, 396] },
  cel: { caja: [0, 0, 560, 760], atleta: [0, 96, 226], medalla: [252, 0, 330], x: [70, 490], y: [386, 428, 506, 576, 640, 682], fin: [280, 744] }
};
ME.lee = ME.tele;
const medalla = con({ t: 0, h: [null, null, null, null], r: [] }, { t: 99, h: [0, 0, 0, 0] }, {
  caja: modo => ME[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = ME[modo], tele = modo === 'tele', [ax, ay, ah] = o.atleta, [mx, my, mh] = o.medalla, k = mh / MH, [x1, x2] = o.x, Y = o.y, id = unico('raspa'); img(capa, 'propiedad-atleta', ax, ay, ah * 720 / 736, ah);
    const M = crea('g', { transform: `translate(${mx} ${my}) scale(${k.toFixed(4)})` }, capa), m = crea('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: MW, height: MH }, M), RA = [[-7, -4, 17], [5, 6, 14], [1, 0, 12]].map(([x, y, w]) => traza(m, 'M0 0', 'pr-raspa', { transform: `translate(${x} ${y})`, 'stroke-width': w })); img(M, 'propiedad-medalla-oro', 0, 0, MW, MH); const plata = crea('g', { mask: `url(#${id})` }, M); img(plata, 'propiedad-medalla-plata', 0, 0, MW, MH);
    const G = [0, 1, 2, 3].map(() => crea('g', {}, capa)), dato = (g, y, a, b, c = '') => { letra(g, x1, y, a, `pr-nombre${c}`, 'start'); letra(g, x2, y, b, `pr-nombre${c}`, 'end'); }; dato(G[0], Y[0], 'masa', '556 g'); dato(G[0], Y[1], 'volumen', '53 cm³');
    letra(G[1], x1, Y[2] + 10, 'densidad', 'pr-nombre', 'start'); const xf = x2 - 54; letra(G[1], xf, Y[2] - 10, '556 g', 'pr-nombre'); linea(G[1], xf - 54, Y[2], xf + 54, Y[2], 'pr-raya'); letra(G[1], xf, Y[2] + 32, '53 cm³', 'pr-nombre'); letra(G[1], x2, Y[3], '= 10.5 g/cm³', 'pr-clase', 'end');
    dato(G[2], Y[4], 'oro', '19.3 g/cm³'); dato(G[2], Y[5], 'plata', '10.5 g/cm³', ' pr-fuerte'); letra(G[3], ...o.fin, 'Es de plata, con un baño de oro', 'pr-clase');
    const alPaso = conPasos(svg), hora = (e, i) => tele ? e.h[i] : e.t > 90 ? 0 : [.8, 2.6, 4.6, 6.8][i], z = azar(4), dentro = (x, y) => { const p = [(x - mx) / k, (y - my) / k], d = Math.hypot(p[0] - MC[0], p[1] - MC[1]); return d <= MR ? p.map(Math.round) : null; }, pasa = (e, p) => { if (!p) return e.r.length && e.r[e.r.length - 1] !== null ? { r: [...e.r, null] } : {}; const L = e.r, n = L.length, u = n && L[n - 1] !== null ? [L[n - 2], L[n - 1]] : null; if (u && Math.hypot(u[0] - p[0], u[1] - p[1]) < 11) return {}; return { r: [...L, ...p].slice(-420) }; };
    return {
      empieza: alPaso,
      pinta(e) {
        G.forEach((g, i) => { const h = hora(e, i); claro(g, h === null ? 0 : va(e.t, h + (i === 3 ? 2.9 : 0), h + (i === 3 ? 3.5 : .5))); }); const h = hora(e, 3), u = h === null ? -1 : e.t - h, f = entre(u, .3, 2.9); let d = f > 0 ? zigzag(f) : ''; const L = e.r; let nuevo = true;
        for (let i = 0; i < L.length; i++) { if (L[i] === null) { nuevo = true; continue; } d += `${nuevo ? 'M' : 'L'}${L[i]} ${L[i + 1]}`; if (nuevo) d += 'h.1'; nuevo = false; i++; } ver(plata, !!d); RA.forEach(n => pon(n, { d: d || 'M0 0' }));
      },
      asas: [{ nombre: 'Raspar la medalla', clase: 'pr-limpia', r: 14, en: e => { const h = hora(e, 3); return h !== null && e.t > h + 2.9 ? [mx + MC[0] * k, my + MC[1] * k] : null; }, zona: { x: -MR * k, y: -MR * k, width: 2 * MR * k, height: 2 * MR * k, rx: MR * k }, toma: e => ({ r: e.r.length && e.r[e.r.length - 1] !== null ? [...e.r, null] : e.r }), mueve: (e, x, y) => pasa(e, dentro(x, y)), pasa: e => { const a = TAU * z(), l = 200 * z(), b = TAU * z(), p = [MC[0] + l * Math.cos(a), MC[1] + l * Math.sin(a)]; return { r: [...e.r, null, ...p.map(Math.round), Math.round(p[0] + 90 * Math.cos(b)), Math.round(p[1] + 90 * Math.sin(b))].slice(-420) }; } }],
      corre: (e, seg) => { const H = [0, 1, 2, 3].map(i => hora(e, i)).filter(v => v !== null), h = H.length ? Math.max(...H) : -9; return e.t < Math.max(.1, h + 4) || (!tele && e.t < 11) ? { t: e.t + seg } : null; }
    };
  }
});

const PIEZAS = { barra, aire, vela, seis, corta, medalla };
arranca(PIEZAS);
alImprimir(PIEZAS);
