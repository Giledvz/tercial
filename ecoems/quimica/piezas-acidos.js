/* piezas-acidos.js — los dibujos de «Ácidos, bases y neutralización» (Química, tema 3). El motor es assets/js/piezas.js.

   Una sola idea manda: cada pantalla es la escala de pH. A la izquierda, siempre el ácido; a la derecha, siempre la base; en medio,
   el agua. El terracota es el H⁺ que anda libre y el azul, el OH⁻ que anda libre: los mismos dos colores del tornasol.
     iones       el HCl y el NaOH entran al agua: uno suelta H⁺ y el otro, OH⁻;
     fuerza      200 moléculas de cada uno: se ionizan todas, o una;
     teorias     tres maneras de verlo: el ion que se suelta, el protón que pasa y el par de electrones;
     escala      diez cosas de todos los días, en su lugar de 0 a 14;
     diez        café, jitomate, vinagre y limón: 1, 10, 100 y 1,000 H⁺;
     tornasol    las dos tiras, en limón, en agua y en jabón;
     corriente   los mismos tres vasos, con una pila y un LED;
     neutraliza  se levanta la pared: cada H⁺ se va con un OH⁻; al evaporar el agua queda la sal;
     sal         HNO₃ y KOH: los dos iones que sobran son la sal.
   Nada va a ojo: el agua y los iones llevan sus tamaños y se mueven con agua-iones.js; en el vinagre (0.8 mol en un litro) se ioniza
   1 de cada 218 moléculas; los puntos de «diez» están contados. */
import { arranca, clamp, crea, escribe, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, flecha, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, azar, bolitas, boton, claro, con, entre, puntos, sinMovimiento, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { caldo } from './agua-iones.js?v=20261231-acidos';

const FIS = '../../fisica/img/';
const TAM = { limon: [340, 344], jabon: [360, 223], vinagre: [170, 620], amoniaco: [260, 557], sosa: [340, 396], bicarbonato: [340, 317], blanqueador: [220, 479], jitomate: [340, 334], muriatico: [220, 676], leche: [260, 430], led: [150, 353], 'cambia-estomago': [470, 462], 'clasifica-tubo': [220, 858], 'metal-leche': [360, 481], [`${FIS}calor-taza`]: [860, 662], [`${FIS}circuitos-bateria-9v`]: [220, 388] };
const archivo = n => n.includes('/') ? `${n}.webp` : `./img/${/^(cambia|clasifica|metal)-/.test(n) ? n : `acido-${n}`}.webp`;
const img = (p, n, x, y, w, h, a = {}) => crea('image', { href: archivo(n), x: r2(x), y: r2(y), width: r2(w), height: r2(h), preserveAspectRatio: 'none', ...a }, p);
const alto = (n, w) => w * TAM[n][1] / TAM[n][0], pone = (p, n, x, piso, w) => img(p, n, x - w / 2, piso - alto(n, w), w, alto(n, w));   // de ancho w, centrado en x y apoyado en piso
const cabe = (p, n, x, y, w, h) => { const k = Math.min(w / TAM[n][0], h / TAM[n][1]), a = TAM[n][0] * k, b = TAM[n][1] * k; return img(p, n, x - a / 2, y - b / 2, a, b); };   // lo más grande que quepa, centrado en x, y
const letra = (p, x, y, s, c, ancla = 'middle') => escribe(rotulo(p, x, y, '', c, { 'text-anchor': ancla }), s);
const tinte = (n, o) => { o = r2(clamp(o, 0, 1)); if (n.__o !== o) { n.__o = o; claro(n, o); } };
const color = (n, de, a, k) => { k = Math.round(clamp(k, 0, 1) * 50) * 2; if (n.__k !== k) { n.__k = k; n.style.fill = `color-mix(in srgb, var(${a}) ${k}%, var(${de}))`; } };
// Un renglón por partes, [texto, clase]: cada una se enciende aparte. «H^+» sube el signo y «H_2» baja el número.
function renglon(p, x, y, L, c, ancla = 'middle') {
  const t = rotulo(p, x, y, '', c, { 'text-anchor': ancla }); t.textContent = ''; let baja = 0;
  return L.map(([s, k]) => {
    const g = crea('tspan', { class: k || null }, t); s.replace(/-/g, '−').replace(/ /g, '\u00a0').split(/([_^].)/).filter(Boolean).forEach(q => { const m = /^([_^])(.)$/.exec(q), d = m ? (m[1] === '_' ? 7 : -12) : 0; crea('tspan', { dy: d - baja || null, class: m ? 'fg-indice' : null }, g).textContent = m ? m[2] : q; baja = d; });
    return o => { o = r2(clamp(o, 0, 1)); if (g.__o !== o) { g.__o = o; pon(g, { 'fill-opacity': o, 'stroke-opacity': o, visibility: o < .01 ? 'hidden' : null }); } };
  });
}
const YA = () => sinMovimiento.matches ? 99 : 0;
// En la tele, cada → revela una marca de la pantalla y el dibujo la sigue: h[k] es la hora en que empezó el paso k.
// dura[k]: lo que tarda el paso k; si se pica → antes, ese paso se termina.
function conPasos(svg, dura = []) {
  const marcas = [...svg.parentNode.querySelectorAll('[data-revela]')], alPaso = () => {
    const P = svg.__pieza; if (!P || P.modo() !== 'tele') return; const e = P.estado(), n = marcas.filter(q => q.classList.contains('es-revelado')).length, van = e.h.filter(v => v !== null).length; if (n === van) return;
    P.va({ h: e.h.map((v, i) => i >= n ? null : i === n - 1 ? v ?? e.t - (n - van > 1 ? 99 : YA()) : Math.min(v ?? e.t - 99, n > van ? e.t - (dura[i] || 0) : 1e9)) });
  };
  if (marcas.length && !svg.__pasa) { svg.__pasa = new MutationObserver(alPaso); marcas.forEach(q => svg.__pasa.observe(q, { attributes: true, attributeFilter: ['class'] })); }
  return () => queueMicrotask(alPaso);
}
// La hora de cada paso: en la tele, cuando se picó →; al leer, sola. u es cuánto lleva (−1 si no empieza).
const reloj = (modo, SOLAS) => (e, i) => { const h = modo === 'tele' ? e.h[i] : e.fin ? 0 : SOLAS[i]; return h === null ? -1 : e.t - h; };
// Volver a ver el último paso: en la tele, el que va; al leer, desde el principio.
const otra = tele => e => { if (sinMovimiento.matches) return {}; if (!tele) return { t: 0, fin: false }; const n = e.h.filter(v => v !== null).length; return n ? { h: e.h.map((v, i) => i === n - 1 ? e.t : v) } : {}; };
const vacios = n => Array.from({ length: n }, () => null), ceros = n => Array.from({ length: n }, () => 0);
const pasos = (n, P) => con({ t: 0, h: vacios(n), fin: false }, { t: 99, h: ceros(n), fin: true }, P);
const repite = (capa, svg, caja, tele) => boton(recta(capa, 0, 0, caja[2], caja[3], 'q-toca'), svg, 'Verlo otra vez', otra(tele));
const corre = (e, seg) => e.fin || e.t > 600 ? null : { t: e.t + seg };
const lista = (p, hace) => { const L = []; return (D, pinta) => { while (L.length < D.length) L.push(hace(p)); L.forEach((q, i) => { ver(q.g, i < D.length); if (i < D.length) pinta(q, D[i]); }); }; };

/* ---------- El agua de cerca ---------- */
// Los tamaños, en ångströms: el agua, con sus átomos juntos; los iones, con su radio. El cloro crece al quedarse con el electrón del H.
const R = { o: .87, h: .57, mas: .64, na: 1.02, cl: 1.81, clh: 1.24 }, SIGNO = { mas: 'M-.37 0h.74M0 -.37v.74', menos: 'M-.37 0h.74' };
function bola(p, c, r, signo) { const g = crea('g', {}, p), b = circulo(g, 0, 0, r, `ac-ion ac-ion--${c}`), s = traza(g, SIGNO[signo], `ac-signo ac-signo--${c}`); return { g, b, s }; }
function hidroxido(p) { const g = crea('g', {}, p), h = circulo(g, 0, 0, R.h, 'ac-ion'), b = circulo(g, 0, 0, R.o, 'ac-ion'), s = traza(g, SIGNO.menos, 'ac-signo'); return { g, h, b, s }; }
const pintaOH = (q, [x, y, hx, hy, k, s]) => { lleva(q.g, x, y); pon(q.h, { cx: hx - x, cy: hy - y }); color(q.h, '--ac-h', '--ac-menos-h', k); color(q.b, '--ac-o', '--ac-menos', k); tinte(q.s, s); };
const ptos = L => L.map(([x, y]) => `M${r2(x)} ${r2(y)}h.001`).join('') || 'M0 -9h.001';
// Una ventana al agua con su esquina en x, y. U: cuánto mide 1 Å. agua-iones.js dice dónde va cada cosa; aquí sólo se pinta.
function ventana(p, x, y, U, mundo, { ancho, alto: al }) {
  const g = crea('g', { transform: `translate(${r1(x)} ${r1(y)}) scale(${U})` }, p), id = unico('agua'), rx = r2(9 / U); recta(crea('clipPath', { id }, g), 0, 0, ancho, al, null, { rx });
  recta(g, 0, 0, ancho, al, 'ac-aire', { rx }); const agua = recta(g, 0, 0, ancho, al, 'ac-agua', { rx }), c = crea('g', { 'clip-path': `url(#${id})` }, g), H = traza(c, 'M0 0', 'ac-m ac-m--h'), O = traza(c, 'M0 0', 'ac-m ac-m--o');
  const cl = lista(crea('g', {}, c), q => bola(q, 'cl', R.cl, 'menos')), na = lista(crea('g', {}, c), q => bola(q, 'na', R.na, 'mas')), oh = lista(crea('g', {}, c), hidroxido), mas = lista(crea('g', {}, c), q => bola(q, 'mas', R.mas, 'mas')), pared = recta(c, ancho / 2 - .16, -1, .32, al + 2, 'ac-pared'); recta(g, 0, 0, ancho, al, 'ac-orilla', { rx });
  return {
    g, agua, pinta() {
      const q = mundo.ve(); pon(H, { d: ptos(q.H) }); pon(O, { d: ptos(q.O) });
      cl(q.Cl, (n, [a, b, k]) => { lleva(n.g, a, b); pon(n.b, { r: mezcla(R.clh, R.cl, k) }); tinte(n.s, k); }); na(q.Na, (n, [a, b, k]) => { lleva(n.g, a, b); tinte(n.s, k); }); oh(q.OH, pintaOH);
      mas(q.P, (n, [a, b, k, o]) => { lleva(n.g, a, b); color(n.b, '--ac-h', '--ac-mas', k); tinte(n.s, k); tinte(n.g, o); }); ver(pared, q.muro !== null && q.muro > -1); if (q.muro !== null) pon(pared, { height: Math.max(0, Math.min(al + 2, q.muro + 1)) });
    }
  };
}

/* ---------- 2 · Qué sueltan en el agua ---------- */
const AG = { ancho: 23, alto: 15.4, techo: 9 }, LUG = [[5.2, 5.4], [11.7, 10.4], [18, 5.2]];
const clorhidrico = () => { const guion = [m => LUG.forEach(([x, y], k) => m.en(.3 * k, () => { m.va(k, x, y, 34, 70); m.en(2.6, () => m.suelta(k)); }))]; guion.antes = m => LUG.forEach(([x], k) => m.va(k, x, -5.5, 30, 40)); return caldo({ ...AG, semilla: 7, iones: LUG.map(([x]) => ['hcl', x, -5.5]), guion }); };
const sosa = () => { const n = LUG.length, guion = [m => LUG.forEach(([x, y], k) => m.en(.3 * k, () => { m.va(k, x, y, 34, 80); m.en(2.7, () => m.separa(k)); }))]; guion.antes = m => LUG.forEach(([x], k) => { m.une(k, k + n, 2.05, 140); m.va(k, x, -5.5, 30, 40); }); return caldo({ ...AG, semilla: 4, iones: [...LUG.map(([x]) => ['na', x, -5.5]), ...LUG.map(([x]) => ['oh', x + 2.3, -5.5])], guion }); };
const IO = {
  tele: { caja: [0, 0, 988, 412], U: 15, v: [[116, 54], [527, 54]], foto: [[52, 285, 64, 76], [932, 285, 100, 156]], nom: [36, 36], for: [340, 340], dice: [395, 395] },
  cel: { caja: [0, 0, 560, 790], U: 16, v: [[112, 46], [80, 446]], foto: [[54, 292, 68], [506, 692, 96]], nom: [32, 432], for: [340, 740], dice: [386, 786] }
};
const DE_IO = [['muriatico', 'muriático', 'ácido clorhídrico', [['HCl'], [' → '], ['H^+', 'ac-acido'], [' + Cl^-']], [['ácido', 'ac-acido'], [': libera '], ['H^+', 'ac-acido']], 3.9], ['sosa', 'sosa', 'hidróxido de sodio', [['NaOH'], [' → '], ['Na^+ + '], ['OH^-', 'ac-base']], [['base', 'ac-base'], [': libera '], ['OH^-', 'ac-base']], 3.9]];
const iones = pasos(2, {
  caja: modo => (IO[modo] || IO.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = IO[modo] || IO.tele, tele = modo === 'tele', hora = reloj(modo, [.8, 6]), mundos = [clorhidrico(), sosa()], alPaso = conPasos(svg, [7, 7]);
    const L = DE_IO.map(([n, corto, largo, F, D, ya], k) => {
      const [x, y] = o.v[k], [fx, piso, w, sobre] = o.foto[k], cx = x + AG.ancho * o.U / 2; pone(capa, n, fx, piso, w); if (sobre) letra(capa, fx, sobre, corto, 'ac-chico ac-tenue'); letra(capa, cx, o.nom[k], largo, 'ac-nombre');
      const v = ventana(capa, x, y, o.U, mundos[k], AG), f = renglon(capa, cx, o.for[k], F, 'ac-formula'), d = renglon(capa, cx, o.dice[k], D, 'ac-dice');
      return e => { const u = hora(e, k); mundos[k].sigue(e.t, u < 0 ? [] : [u], e.fin); v.pinta(); f.forEach((q, i) => q(i ? va(u, ya, ya + .5) : va(u, .2, .7))); d.forEach(q => q(va(u, ya + 1, ya + 1.5))); };
    });
    repite(capa, svg, o.caja, tele); return { empieza: alPaso, pinta: e => L.forEach(f => f(e)), corre };
  }
});

/* ---------- 3 · Fuerte o débil ---------- */
// n lugares al azar que no se enciman: se empujan unos a otros hasta quedar a d o más.
function lugares(n, W, H, semilla, d = .93 * Math.sqrt(W * H / n), orilla = 6) {
  const z = azar(semilla), P = Array.from({ length: n }, () => [orilla + z() * (W - 2 * orilla), orilla + z() * (H - 2 * orilla)]), c = Math.ceil(W / d);
  for (let v = 0; v < 90; v++) {
    const C = new Map(); P.forEach((p, i) => { const k = Math.floor(p[1] / d) * c + Math.floor(p[0] / d); C.has(k) ? C.get(k).push(i) : C.set(k, [i]); });
    P.forEach((p, i) => { const a = Math.floor(p[0] / d), b = Math.floor(p[1] / d); for (let y = b - 1; y <= b + 1; y++) for (let x = Math.max(0, a - 1); x <= Math.min(c - 1, a + 1); x++) for (const j of C.get(y * c + x) || []) if (j > i) { const q = P[j], ex = p[0] - q[0] || .01, ey = p[1] - q[1], r = Math.hypot(ex, ey); if (r < d) { const e = .32 * (d - r) / r; p[0] += e * ex; p[1] += e * ey; q[0] -= e * ex; q[1] -= e * ey; } } });
    for (const p of P) { p[0] = clamp(p[0], orilla, W - orilla); p[1] = clamp(p[1], orilla, H - orilla); }
  }
  return P;
}
const CUANTAS = 200, RA = 4.5, RH = 3.2, CICLO = 3.4;
// Un cuadro de agua con 200 moléculas. fuerte: se ionizan todas. Si no, una: luego se junta otra vez y le toca a otra.
function cuadro(p, x, y, W, H, { fuerte, que, semilla }) {
  const g = crea('g', { transform: `translate(${x} ${y})` }, p); recta(g, 0, 0, W, H, 'ac-agua', { rx: 9 }); const Q = { mas: ['cl', 'mas'], oh: ['na', 'menos'], ace: ['resto', 'mas'], nh3: ['resto', 'menos'] }[que];
  const hb = traza(g, 'M0 0', `ac-p ac-p--${que === 'oh' ? 'oh' : 'h'}`), a = traza(g, 'M0 0', `ac-p ac-p--${Q[0]}`), hl = traza(g, 'M0 0', `ac-p ac-p--${Q[1]}`), aro = circulo(g, 0, 0, 17, 'ac-aro'); recta(g, 0, 0, W, H, 'ac-orilla ac-orilla--px', { rx: 9 });
  const z = azar(semilla), P = lugares(CUANTAS, W, H, semilla, 14.6, 10), M = P.map(() => ({ ang: TAU * z(), f: TAU * z(), g: TAU * z(), s: 1.5 * z() }));
  if (fuerte) { const S = lugares(2 * CUANTAS, W, H, semilla + 1, 10.4, 6), toma = (q, d) => { let m = 0, v = 1e9; S.forEach((s, i) => { const r = Math.abs(Math.hypot(s[0] - q[0], s[1] - q[1]) - d); if (r < v) { v = r; m = i; } }); return S.splice(m, 1)[0]; }; P.forEach((q, i) => { M[i].a = toma(q, 0); }); P.forEach((q, i) => { M[i].h = toma(q, 26); }); }
  const temblor = (m, t, k) => [1.9 * Math.sin(.9 * t + m.f + k) + .9 * Math.sin(2.3 * t + m.g), 1.9 * Math.cos(.8 * t + m.g + k) + .9 * Math.sin(2.1 * t + m.f)], dentro = (v, m) => clamp(v, 5, m - 5);
  return (t, u, fin) => {
    const A = [], B = [], L = []; let sale = null; if (!fuerte && fin) u = 1.5;
    P.forEach((q, i) => {
      const m = M[i], ta = temblor(m, t, 0), px = q[0] + ta[0], py = q[1] + ta[1], hx = px + 6 * Math.cos(m.ang), hy = py + 6 * Math.sin(m.ang);
      if (fuerte) { const k = va(u, m.s, m.s + 1.3), th = temblor(m, t, 2), ax = dentro(mezcla(px, m.a[0] + ta[0], k), W), ay = dentro(mezcla(py, m.a[1] + ta[1], k), H), lx = dentro(mezcla(hx, m.h[0] + th[0], k), W), ly = dentro(mezcla(hy, m.h[1] + th[1], k), H); A.push([ax, ay]); (k > .12 ? L : B).push([lx, ly]); return; }
      A.push([px, py]); if (que === 'ace') B.push([hx, hy]); m.px = px; m.py = py;
    });
    if (!fuerte && u >= 0) for (const c of [Math.floor(u / CICLO) - 1, Math.floor(u / CICLO)]) {
      if (c < 0) continue; const s = u - c * CICLO, k = va(s, .4, 1.1) * (1 - va(s, CICLO - .2, CICLO + .4)); if (k <= 0) continue; let i = (c * 73 + 41) % CUANTAS; while (P[i][0] < 34 || P[i][0] > W - 34 || P[i][1] < 30 || P[i][1] > H - 30) i = (i + 1) % CUANTAS;
      if (que === 'nh3' && k < .4) continue; const m = M[i], d = que === 'nh3' ? 14 : 6 + 9 * k, x1 = m.px + d * Math.cos(m.ang), y1 = m.py + d * Math.sin(m.ang); if (que === 'ace') B[i] = null; L.push([x1, y1]); if (!sale || k > sale[2]) sale = [m.px + 7 * Math.cos(m.ang), m.py + 7 * Math.sin(m.ang), k];
    }
    pon(a, { d: puntos(A) }); pon(hb, { d: puntos(B.filter(Boolean)) || 'M-9 -9' }); pon(hl, { d: puntos(L) || 'M-9 -9' }); ver(aro, !!sale); if (sale) { pon(aro, { cx: r1(sale[0]), cy: r1(sale[1]) }); tinte(aro, sale[2]); }
  };
}
const FU = {
  tele: { caja: [0, 0, 988, 412], W: 292, H: 146, x: [104, 592], y: [44, 248], nom: [32, 236], foto: [[50, 52], [938, 52]], cen: [494, 494], pal: [[104, 142, 172], [306, 344, 374]] },
  cel: { caja: [0, 0, 560, 560], W: 272, H: 150, x: [0, 288], y: [112, 394], nom: [100, 382], foto: null, cen: [280, 280], pal: [[36, 66], [318, 348]] }
};
const DE_FU = [['mas', 'ácido clorhídrico', 'muriatico', 46], ['oh', 'hidróxido de sodio', 'sosa', 88], ['ace', 'ácido acético (vinagre)', 'vinagre', 42], ['nh3', 'amoniaco', 'amoniaco', 66]];
const fuerza = pasos(2, {
  caja: modo => (FU[modo] || FU.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = FU[modo] || FU.tele, tele = modo === 'tele', hora = reloj(modo, [1, 5.5]), alPaso = conPasos(svg, [4, 2]);
    const C = DE_FU.map(([que, nom, foto, w], i) => { const c = i % 2, f = i >> 1, x = o.x[c]; if (o.foto) pone(capa, foto, o.foto[c][0], o.y[f] + o.H, w); letra(capa, x + o.W / 2, o.nom[f], nom, 'ac-medio'); return cuadro(capa, x, o.y[f], o.W, o.H, { fuerte: !f, que, semilla: 11 + 7 * i }); });
    const T = o.pal.map(([a, ...b], f) => { const g = crea('g', {}, capa); letra(g, o.cen[f], a, f ? 'débil' : 'fuerte', 'ac-fuerza'); const D = f ? ['se ioniza', '1 de cada 200'] : ['se ionizan', 'todas']; (b.length > 1 ? D : [D.join(' ')]).forEach((s, i) => letra(g, o.cen[f], b[i], s, 'ac-chico')); return g; });
    repite(capa, svg, o.caja, tele);
    return { empieza: alPaso, pinta(e) { C.forEach((c, i) => c(e.fin ? 0 : e.t, hora(e, i >> 1), e.fin)); T.forEach((g, f) => tinte(g, va(hora(e, f), f ? 1 : 2.2, f ? 1.5 : 2.7))); }, corre };
  }
});

/* ---------- 4 · Tres teorías ---------- */
const TE = {
  tele: { caja: [0, 0, 988, 412], U: 20, cen: 494, nom: 33, y: [0, 139, 278], eje: 93, tx: [8, 782], ty: [82, 120, 104], agua: [[222, 226], [540, 226]], cl: 296, na: 606, ac: 286, ba: 696, mol: [[335, 653], [296, 700]] },
  cel: { caja: [0, 0, 560, 630], U: 18, cen: 280, nom: 32, y: [0, 215, 430], eje: 88, tx: [0, 300], ty: [160, 192, 160], agua: [[18, 216], [326, 216]], cl: 94, na: 386, ac: 112, ba: 432, mol: [[126, 434], [126, 434]] }
};
const teorias = pasos(3, {
  caja: modo => (TE[modo] || TE.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = TE[modo] || TE.tele, tele = modo === 'tele', U = o.U, hora = reloj(modo, [.8, 4, 7.2]), alPaso = conPasos(svg, [2.4, 2.8, 2.8]), en = (p, c) => crea('g', c ? { class: c } : {}, p);
    const atomo = (p, c, r, signo) => { const g = en(p), q = en(g); pon(q, { transform: `scale(${U})` }); const b = circulo(q, 0, 0, r, `ac-ion ac-ion--${c}`), s = signo ? traza(q, SIGNO[signo], `ac-signo ac-signo--${c}`) : null; return { g, b, s }; };
    // NH₃: tres H hacia la derecha y, a la izquierda, el par de electrones que le sobra.
    const amoniaco = p => { const g = en(p), q = en(g); pon(q, { transform: `scale(${U})` }); for (const a of [-95, 95, 0]) circulo(q, 1.02 * Math.cos(a * TAU / 360), 1.02 * Math.sin(a * TAU / 360), R.h, 'ac-ion ac-ion--h'); circulo(q, 0, 0, .92, 'ac-ion ac-ion--n'); return g; };
    const par = p => { const g = en(p); circulo(g, 0, -7.5, 5, 'ac-e'); circulo(g, 0, 7.5, 5, 'ac-e'); return g; };
    const T = ['Arrhenius', 'Brønsted\u2010Lowry', 'Lewis'].map((n, i) => {
      letra(capa, o.cen, o.y[i] + o.nom, n, 'ac-nombre ac-fuerte'); [['HCl', 'NaOH'], ['HCl', 'NH_3'], ['H^+', 'NH_3']][i].forEach((q, s) => letra(capa, o.mol[i ? 1 : 0][s], o.y[i] + o.nom, q, 'ac-medio ac-tenue')); const D = [[['en agua,'], ['libera ', 'H^+']], [['en agua,'], ['libera ', 'OH^-']], [['dona ', 'H^+']], [['acepta ', 'H^+']], [['acepta un par'], ['de electrones']], [['dona un par'], ['de electrones']]];
      return [0, 1].map(s => { const Q = D[2 * i + s], g = en(capa); Q.forEach((q, j) => renglon(g, modo === 'cel' ? o.tx[s] + 130 : o.tx[s], o.y[i] + (Q.length > 1 ? o.ty[j] : o.ty[2]), q.map((w, k) => [w, k ? (w[0] === 'O' ? 'ac-base' : 'ac-acido') : null]), 'ac-dice', modo === 'cel' ? 'middle' : 'start')); return g; });
    });
    // 1 · en agua: cada uno suelta su ion
    const y0 = o.y[0] + o.eje, y1 = o.y[1] + o.eje, y2 = o.y[2] + o.eje; o.agua.forEach(([x, w]) => recta(capa, x, y0 - 42, w, 84, 'ac-agua', { rx: 9 }));
    const cl1 = atomo(capa, 'cl', R.cl, 'menos'), h1 = atomo(capa, 'mas', R.mas, 'mas'), na1 = atomo(capa, 'na', R.na, 'mas'), oh1 = en(capa), oh = hidroxido(pon(en(oh1), { transform: `scale(${U})` }));
    // 2 · el protón pasa del HCl al NH₃        3 · el NH₃ pone el par con que se une al H⁺
    const cl2 = atomo(capa, 'cl', R.cl, 'menos'), am2 = amoniaco(capa), h2 = atomo(capa, 'mas', R.mas, 'mas'), h3 = atomo(capa, 'mas', R.mas, 'mas'), am3 = en(capa), halo = crea('ellipse', { rx: 11, ry: 19, class: 'ac-halo' }, am3), nh3 = amoniaco(am3), par3 = par(am3); repite(capa, svg, o.caja, tele);
    return {
      empieza: alPaso, pinta(e) {
        const [a, b, c] = [0, 1, 2].map(i => hora(e, i)), k = va(a, .2, 1.5), m = va(b, .4, 2), q = va(c, .9, 2.3), hx = R.clh + .24; T.forEach((L, i) => L.forEach(g => tinte(g, va([a, b, c][i], [1.3, 1.9, 2.1][i], [1.8, 2.4, 2.6][i]))));
        lleva(cl1.g, o.cl, y0); pon(cl1.b, { r: mezcla(R.clh, R.cl, k) }); tinte(cl1.s, k); lleva(h1.g, o.cl + U * hx + 50 * k, y0); color(h1.b, '--ac-h', '--ac-mas', k); tinte(h1.s, k); lleva(na1.g, o.na, y0); tinte(na1.s, k); lleva(oh1, o.na + 2.05 * U + 46 * k, y0); pintaOH(oh, [0, 0, .96, 0, .45 + .55 * k, k]);
        const x0 = o.ac + U * hx, x1 = o.ba - 1.06 * U; lleva(cl2.g, o.ac, y1); pon(cl2.b, { r: mezcla(R.clh, R.cl, va(b, .2, 1)) }); tinte(cl2.s, va(b, .4, 1)); lleva(h2.g, mezcla(x0, x1, m), y1); color(h2.b, '--ac-h', '--ac-mas', va(b, .1, .6)); tinte(h2.s, va(b, .4, .8)); lleva(am2, o.ba, y1);
        const par0 = -.92 * U - 9; const h0 = o.cen - 1.7 * U; lleva(h3.g, mezcla(o.mol[1][0], h0, q), y2); lleva(am3, mezcla(o.ba, h0 + R.mas * U + 9 - par0, q), y2); lleva(par3, par0, 0); pon(halo, { cx: par0 }); tinte(halo, va(c, .1, .6));
      }, corre
    };
  }
});

/* ---------- 5 · La escala de pH ---------- */
// [qué, pH, imagen, su lugar en la tele (x, ancho, alto), arriba o abajo, paso]
const COSAS = [
  ['jugo gástrico', 1.5, 'cambia-estomago', [104, 104, 92], 0, 0], ['jugo de limón', 2, 'limon', [132, 92, 92], 1, 0], ['vinagre', 2.9, 'vinagre', [286, 60, 96], 0, 0], ['café', 5, `${FIS}calor-taza`, [338, 112, 86], 1, 0], ['leche', 6.7, 'leche', [428, 70, 94], 0, 0],
  ['agua pura', 7, 'agua', [494, 62, 94], 1, 1],
  ['sangre', 7.4, 'clasifica-tubo', [558, 50, 96], 0, 2], ['bicarbonato', 8.3, 'bicarbonato', [668, 102, 92], 1, 2], ['leche de magnesia', 10.5, 'metal-leche', [766, 84, 96], 0, 2], ['blanqueador', 12.5, 'blanqueador', [868, 60, 96], 1, 2]
];
const ES = { tele: { caja: [0, 0, 988, 412], x0: 38, k: 65.2, y: 184, g: 44 }, cel: { caja: [0, 0, 560, 956], y0: 24, k: 65, x: 252, g: 56 } };
// del rojo al azul del tornasol; cambia un poco más rápido entre 1 y 2 y entre 11 y 12, para que los quince números se lean bien
const PH = [[0, '#b0380a'], [.102, '#b6481d'], [.15, '#cb805e'], [.5, '#f4ecdc'], [.788, '#8894a0'], [.826, '#576c85'], [1, '#1f3e66']];
function vasito(p, x, y, h) {   // un vaso de mesa con agua, del tamaño de las demás imágenes
  const w = h * .62, g = crea('g', { transform: `translate(${r1(x - w / 2)} ${r1(y - h / 2)})` }, p), d = (a, b, c) => `M${r1(w * a)} ${r1(h * b)}L${r1(w * (.1 + c))} ${r1(h * .95)}Q${r1(w * .5)} ${r1(h * 1.01)} ${r1(w * (.9 - c))} ${r1(h * .95)}L${r1(w * (1 - a))} ${r1(h * b)}`;
  traza(g, `${d(.055, .3, .05)}Z`, 'ac-liquido ac-liquido--agua'); crea('ellipse', { cx: w / 2, cy: h * .3, rx: w * .445, ry: h * .055, class: 'ac-liquido ac-liquido--agua ac-cara' }, g); traza(g, `${d(.01, .07, 0)}`, 'ac-vidrio'); crea('ellipse', { cx: w / 2, cy: h * .07, rx: w * .49, ry: h * .06, class: 'ac-vidrio' }, g); traza(g, `M${r1(w * .16)} ${r1(h * .36)}L${r1(w * .2)} ${r1(h * .84)}`, 'ac-vidrio ac-vidrio--brillo'); return g;
}
const escala = pasos(3, {
  caja: modo => (ES[modo] || ES.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = ES[modo] || ES.tele, cel = modo === 'cel', tele = modo === 'tele', hora = reloj(modo, [.8, 3.6, 5.2]), alPaso = conPasos(svg, [3, 1, 3]), L = o.k * 14, id = unico('ph');
    const gr = crea('linearGradient', { id, x1: 0, y1: 0, x2: cel ? 0 : 1, y2: cel ? 1 : 0 }, capa); PH.forEach(([a, c]) => crea('stop', { offset: a, 'stop-color': c }, gr));
    const guias = crea('g', {}, capa); cel ? recta(capa, o.x, o.y0 - 20, o.g, L + 40, 'ac-barra', { rx: 8, fill: `url(#${id})` }) : recta(capa, o.x0 - 22, o.y, L + 44, o.g, 'ac-barra', { rx: 8, fill: `url(#${id})` });
    for (let v = 0; v <= 14; v++) { const [x, y] = cel ? [o.x + o.g / 2, o.y0 + v * o.k + 9] : [o.x0 + v * o.k, o.y + 31]; letra(capa, x, y, String(v), `ac-num${v < 2 || v > 11 ? ' ac-num--claro' : ''}`); }
    const N = COSAS.map(([n, ph, que, [x, w, h], abajo, paso], i) => {
      const g = crea('g', {}, capa), pinta = (X, Y, W, H) => que === 'agua' ? vasito(g, X, Y, H) : cabe(g, que, X, Y, W, H), dato = [[`${n}${cel ? '' : ' '}`], [String(ph), ph < 7 ? 'ac-acido' : ph > 7 ? 'ac-base' : 'ac-neutro']]; let ga;
      if (cel) { const izq = i % 2 === 0, Y = [78, 168, 204, 347, 414, 472, 548, 600, 708, 834][i], X = izq ? 80 : 480, yp = o.y0 + ph * o.k, [n1, n2] = n.length > 14 ? [n.slice(0, 8), n.slice(9)] : [n]; pinta(X, Y - 14, w * .86, h * .8); renglon(g, izq ? 218 : 342, Y + 11, [dato[1]], 'ac-dato', izq ? 'end' : 'start'); letra(g, X, Y + 47, n1, 'ac-chico'); if (n2) letra(g, X, Y + 74, n2, 'ac-chico'); ga = traza(guias, `M${izq ? o.x : o.x + o.g} ${r1(yp)}L${izq ? 226 : 334} ${Y}`, 'ac-guia'); }
      else { const Y = abajo ? 318 : 80, xp = o.x0 + ph * o.k; pinta(x, Y, w, h); renglon(g, x, abajo ? 394 : 24, dato, 'ac-chico'); ga = traza(guias, abajo ? `M${r1(xp)} ${o.y + o.g}V${o.y + o.g + 12}L${x} ${318 - h / 2 - 5}` : `M${r1(xp)} ${o.y}V${o.y - 12}L${x} ${80 + h / 2 + 5}`, 'ac-guia'); }
      return { g, ga, paso, orden: COSAS.slice(0, i).filter(q => q[5] === paso).length, dy: cel ? 0 : abajo ? 16 : -16 };
    });
    const P = cel ? [] : [letra(capa, 348, o.y - 14, 'ácido', 'ac-palabra ac-acido'), null, letra(capa, 852, o.y - 14, 'base', 'ac-palabra ac-base')];
    return { empieza: alPaso, pinta(e) { N.forEach(q => { const u = hora(e, q.paso) - .32 * q.orden, k = va(u, 0, .6); tinte(q.g, k); tinte(q.ga, va(u, .3, .8)); lleva(q.g, 0, q.dy * (1 - k)); }); P.forEach((n, i) => n && tinte(n, va(hora(e, i), i ? .2 : .2, .8))); }, corre };
  }
});

/* ---------- 6 · Cada paso, diez veces ---------- */
const DZ = {
  tele: { caja: [0, 0, 988, 412], L: 188, x: [10, 268.7, 527.3, 786], y: [66, 66, 66, 66], fin: [494, 398] },
  cel: { caja: [0, 0, 560, 750], L: 220, x: [0, 340, 340, 0], y: [72, 72, 446, 446], fin: null }
};
// de izquierda a derecha, del más ácido al menos
const CUATRO = [['limón', 'limon', 2, 1000, 50], ['vinagre', 'vinagre', 3, 100, 22], ['jitomate', 'jitomate', 4, 10, 52], ['café', `${FIS}calor-taza`, 5, 1, 62]];
const diez = pasos(3, {
  caja: modo => (DZ[modo] || DZ.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = DZ[modo] || DZ.tele, tele = modo === 'tele', cel = modo === 'cel', hora = reloj(modo, [1.4, 4, 6.6]), alPaso = conPasos(svg, [2, 2, 2.4]), paso = i => 2 - i;
    const C = CUATRO.map(([n, que, ph, cuantos, w], i) => {
      const x = o.x[i], y = o.y[i], cx = x + o.L / 2, g = crea('g', {}, capa), al = alto(que, w), lt = n.length * 15.5, a = cx - (w + 8 + lt) / 2; img(g, que, a, y - 3 - al, w, al); letra(g, a + w + 8, y - 17, n, 'ac-nombre', 'start');
      recta(g, x, y, o.L, o.L, 'ac-agua', { rx: 9 }); const pts = traza(g, 'M0 0', 'ac-p ac-p--diez'), P = cuantos === 1 ? [[o.L * .52, o.L * .48]] : lugares(cuantos, o.L, o.L, 30 + i, [0, 5.9 * o.L / 188, 16, 48][Math.round(4 - Math.log10(cuantos))], cuantos > 500 ? 5 : 11); if (cuantos === 1) circulo(g, x + P[0][0], y + P[0][1], 13, 'ac-aro'); recta(g, x, y, o.L, o.L, 'ac-orilla ac-orilla--px', { rx: 9 });
      letra(g, cx, y + o.L + 40, `pH ${ph}`, 'ac-dato'); const hay = renglon(g, cx, y + o.L + 78, [[`${cuantos.toLocaleString('en-US')} `], ['H^+', 'ac-acido']], 'ac-nombre'); let van = -1;
      return u => { hay.forEach(q => q(i === 3 ? 1 : va(u, 1.2, 1.7))); const n2 = i === 3 ? 1 : Math.round(cuantos * entre(u, .5, .5 + [1.5, 1.2, .9][i])); if (n2 !== van) { van = n2; pon(pts, { d: puntos(P.slice(0, n2).map(([a2, b]) => [x + a2, y + b])) || 'M-9 -9' }); } };
    });
    // de un cuadro al de su izquierda: diez veces más
    const F = [0, 1, 2].map(i => { const g = crea('g', {}, capa), [a, b] = [i, i + 1], ya = o.y[a] + o.L / 2, yb = o.y[b] + o.L / 2, [x1, y1, x2, y2, tx, ty] = cel && i === 1 ? [320, o.y[2] + 6, 320, o.y[1] + o.L - 6, 278, (o.y[1] + o.L + o.y[2]) / 2 + 10] : o.x[a] < o.x[b] ? [o.x[b] - 8, yb, o.x[a] + o.L + 8, ya, (o.x[b] + o.x[a] + o.L) / 2, ya - 16] : [o.x[b] + o.L + 8, yb, o.x[a] - 8, ya, (o.x[a] + o.x[b] + o.L) / 2, ya - 16]; flecha(g, 'ac-flecha', 13)(x1, y1, x2, y2); letra(g, tx, ty, '×10', 'ac-dice ac-acido'); return g; });
    const fin = o.fin ? renglon(capa, ...o.fin, [['si el pH baja 1, hay 10 veces más '], ['H^+', 'ac-acido']], 'ac-dice') : []; repite(capa, svg, o.caja, tele);
    return { empieza: alPaso, pinta(e) { C.forEach((c, i) => c(i === 3 ? 9 : hora(e, paso(i)))); F.forEach((g, i) => tinte(g, va(hora(e, paso(i)), .1, .5))); fin.forEach(q => q(va(hora(e, 0), 1.5, 2))); }, corre };
  }
});

/* ---------- Los vasos ---------- */
// Mide 7 cm de ancho por dentro y 9.2 de alto. x, piso: el centro de su fondo. U: cuánto mide un centímetro.
const VASO = { izq: 27.75, der: 641.83, piso: 806.13 }, RV = 3.5, BASE = Math.PI * RV * RV;
function vaso(p, x, piso, U, c, ml) {
  const k = 2 * RV * U / (VASO.der - VASO.izq), w = RV * U, y = piso - ml / BASE * U, d = `M${r1(x - w)} ${r1(y)}V${r1(piso - .5 * U)}Q${r1(x - w)} ${r1(piso)} ${r1(x - w + .4 * U)} ${r1(piso)}H${r1(x + w - .4 * U)}Q${r1(x + w)} ${r1(piso)} ${r1(x + w)} ${r1(piso - .5 * U)}V${r1(y)}Z`;
  const atras = crea('g', {}, p); traza(p, d, `ac-liquido ac-liquido--${c}`); crea('ellipse', { cx: x, cy: r1(y), rx: r1(w), ry: r1(w * .07), class: `ac-liquido ac-liquido--${c} ac-cara` }, p); const dentro = crea('g', {}, p); traza(p, d, `ac-liquido ac-liquido--${c} ac-velo`); const sobre = crea('g', {}, p);
  if (c === 'jabon') { const z = azar(4), B = []; for (let i = 0; i < 46; i++) { const r = (.12 + .26 * z()) * U, a = (z() * 2 - 1) * (w - r - 2); B.push([x + a, y - r * .55 - .5 * U * z() * (1 - Math.abs(a) / w), r]); } traza(sobre, bolitas(B), 'ac-espuma'); }
  img(p, `${FIS}calor-vaso`, x - (VASO.izq + VASO.der) / 2 * k, piso - VASO.piso * k, 726 * k, 820 * k); return { atras, dentro, sobre, y, w };
}
const TRES = [['jugo de limón', 'limon'], ['agua pura', 'agua'], ['agua con jabón', 'jabon']];

/* ---------- 7 · El papel tornasol ---------- */
const TO = {
  tele: { caja: [0, 0, 988, 412], x: [170, 494, 818], U: 15.6, piso: 314, tira: [26, 130], dx: 22, arriba: 2, nom: 350, dice: [397], lado: [[46, 312, 78], [942, 312, 84]] },
  cel: { caja: [0, 0, 560, 456], x: [92, 280, 468], U: 15, piso: 306, tira: [24, 126], dx: 20, arriba: 2, nom: 344, dice: [392, 428], lado: null }
};
const tornasol = pasos(2, {
  caja: modo => (TO[modo] || TO.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = TO[modo] || TO.tele, tele = modo === 'tele', hora = reloj(modo, [.8, 5]), alPaso = conPasos(svg, [4.4, 4.4]), [tw, tl] = o.tira;
    if (o.lado) o.lado.forEach(([x, piso, w], i) => pone(capa, ['limon', 'jabon'][i], x, piso, w));
    const V = o.x.map((x, i) => {
      const v = vaso(capa, x, o.piso, o.U, TRES[i][1], 235); letra(capa, x, o.nom, TRES[i][0], 'ac-nombre');
      // la tira entera vive detrás del frente del vaso; su parte mojada toma el color que diga el líquido
      const tiras = [0, 1].map(k => { const g = crea('g', {}, v.dentro), c = ['azul', 'rojo'][k], sale = i === 0 ? 'rojo' : i === 2 ? 'azul' : c; recta(g, -tw / 2, 0, tw, tl, `ac-tira ac-tira--${c}`, { rx: 2 }); const m = recta(g, -tw / 2, tl, tw, 0, `ac-tira ac-tira--${c} ac-tira--mojada`), n = recta(g, -tw / 2, tl, tw, 0, `ac-tira ac-tira--${sale} ac-tira--mojada`); recta(g, -tw / 2, 0, tw, tl, 'ac-tira__orilla', { rx: 2 }); return { g, m, n, cambia: sale !== c }; });
      const s = TRES[i][1], D = s === 'limon' ? [['ácido', 'ac-acido'], ['azul → rojo']] : s === 'agua' ? [['neutro', 'ac-neutro'], ['no cambian']] : [['base', 'ac-base'], ['rojo → azul']], g = crea('g', {}, capa);
      if (o.dice.length > 1) D.forEach((q, j) => renglon(g, x, o.dice[j], [q], j ? 'ac-chico' : 'ac-dice')); else renglon(g, x, o.dice[0], [[`${D[0][0]}: `, D[0][1]], D[1]], 'ac-dice'); return { v, tiras, g, x };
    }); repite(capa, svg, o.caja, tele);
    return {
      empieza: alPaso, pinta(e) {
        V.forEach(({ v, tiras, g, x }, i) => {
          tiras.forEach((q, k) => { const u = hora(e, k) - .18 * i, hondo = v.y + 52 - tl, y = o.arriba + (hondo - o.arriba) * (va(u, .1, 1.3) - va(u, 2.5, 3.8)), moja = Math.max(0, hondo + tl - v.y) * va(u, .7, 1.3) + 11 * va(u, 1.3, 2.6), t = va(u, 1.1, 2.3); lleva(q.g, x + (k ? o.dx : -o.dx), y); pon(q.m, { y: tl - moja, height: moja }); pon(q.n, { y: tl - moja, height: moja }); tinte(q.n, q.cambia ? t : 0); });
          tinte(g, va(hora(e, i ? 1 : 0), 3.4, 3.9));
        });
      }, corre
    };
  }
});

/* ---------- 8 · Cómo se comportan ---------- */
const CO = {
  tele: { caja: [0, 0, 988, 412], x: [78, 410, 742], U: 16.8, piso: 404, arr: 8, tx: 88, foto: [42, 72], nom: 126, sabe: [178, 212], da: [292, 326], ancla: 'start' },
  cel: { caja: [0, 0, 560, 640], x: [92, 280, 468], U: 15.6, piso: 372, arr: 4, tx: 0, foto: null, nom: 412, sabe: [456, 488], da: [540, 572], ancla: 'middle' }
};
const corriente = pasos(2, {
  caja: modo => (CO[modo] || CO.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = CO[modo] || CO.tele, tele = modo === 'tele', hora = reloj(modo, [.8, 3.2]), alPaso = conPasos(svg, [1, 3]), gid = unico('luz'), gr = crea('radialGradient', { id: gid }, capa); [[0, .95], [.28, .5], [1, 0]].forEach(([a, b]) => crea('stop', { offset: a, 'stop-color': '#ff5a36', 'stop-opacity': b }, gr));
    const C = o.x.map((x, i) => {
      const s = TRES[i][1], v = vaso(capa, x, o.piso, o.U, s, 235), y0 = o.arr, yb = y0 + 22, pila = [x - 45, 40], led = [x + 36, 34], yl = y0 + 8 + alto('led', led[1]), ex = 27, ye = o.piso - 9.2 * o.U - 26, [b0, b1] = [pila[0] - 8.5, pila[0] + 9];
      // las dos barras de grafito, metidas en el líquido
      for (const d of [-ex, ex]) recta(v.dentro, r1(x + d - 4.5), r1(ye), 9, r1(o.piso - 20 - ye), 'ac-barrita', { rx: 2 });
      // del + de la pila a una barra; de la otra, al LED y al − de la pila
      const c = crea('g', {}, capa), yp = yb + alto(`${FIS}circuitos-bateria-9v`, pila[1]); traza(c, `M${r1(b0)} ${yb + 4}V${yb - 10}Q${r1(b0)} ${yb - 16} ${r1(b0 - 6)} ${yb - 16}H${r1(x - 69)}Q${r1(x - 75)} ${yb - 16} ${r1(x - 75)} ${yb - 10}V${r1(ye - 22)}Q${r1(x - 75)} ${r1(ye - 12)} ${r1(x - 65)} ${r1(ye - 12)}H${r1(x - ex - 10)}Q${r1(x - ex)} ${r1(ye - 12)} ${r1(x - ex)} ${r1(ye + 3)}`, 'ac-cable ac-cable--rojo');
      const l0 = led[0] - led[1] * .228, l1 = led[0] + led[1] * .242; traza(c, `M${r1(b1)} ${yb + 4}V${yb - 10}Q${r1(b1)} ${yb - 16} ${r1(b1 + 6)} ${yb - 16}H${r1(x - 10)}Q${r1(x - 3)} ${yb - 16} ${r1(x - 3)} ${yb - 9}V${r1(yl + 2)}Q${r1(x - 3)} ${r1(yl + 9)} ${r1(x + 4)} ${r1(yl + 9)}H${r1(l0 - 5)}Q${r1(l0)} ${r1(yl + 9)} ${r1(l0)} ${r1(yl)}`, 'ac-cable'); traza(c, `M${r1(l1)} ${r1(yl)}V${r1(ye - 18)}Q${r1(l1)} ${r1(ye - 10)} ${r1((l1 + x + ex) / 2)} ${r1(ye - 10)}Q${r1(x + ex)} ${r1(ye - 10)} ${r1(x + ex)} ${r1(ye + 3)}`, 'ac-cable'); void yp;
      img(c, `${FIS}circuitos-bateria-9v`, pila[0] - pila[1] / 2, yb, pila[1], alto(`${FIS}circuitos-bateria-9v`, pila[1])); const luz = circulo(capa, led[0], y0 + 30, 62, null, { fill: `url(#${gid})`, class: 'ac-luz' }); img(c, 'led', led[0] - led[1] / 2, y0 + 8, led[1], alto('led', led[1])); const brillo = traza(c, `M${r1(led[0] - led[1] * .33)} ${y0 + 44}V${r1(y0 + 8 + led[1] * .42)}a${r1(led[1] * .33)} ${r1(led[1] * .36)} 0 0 1 ${r1(led[1] * .66)} 0V${y0 + 44}Z`, 'ac-prende');
      // los iones que llevan la corriente: los positivos van a la barra del −; los negativos, a la del +
      const z = azar(61 + i), nIon = s === 'agua' ? 0 : 9, ion = [0, 1].flatMap(k => Array.from({ length: nIon }, (_, j) => ({ n: traza(v.dentro, 'M0 0h.001', `ac-p ac-p--vaso ac-p--${s === 'limon' ? (k ? 'resto' : 'mas') : (k ? 'menos' : 'na')}`), k, a0: (j + z()) / nIon, b: ((j * (k ? 5 : 4) + 2) % nIon + .2 + .6 * z()) / nIon, f: TAU * z() })));
      const T = crea('g', {}, capa), S = crea('g', {}, capa), D = crea('g', {}, capa), tx = x + o.tx, sabe = s === 'limon' ? ['sabe agrio'] : s === 'jabon' ? ['sabe amargo', 'y resbala'] : []; if (o.foto && s !== 'agua') cabe(T, s, tx + 44, o.foto[0] + 6, 88, o.foto[1]); letra(T, tx, o.nom, ['limón', 'agua pura', 'jabón'][i], `ac-nombre ac-fuerte${i ? i > 1 ? ' ac-base' : '' : ' ac-acido'}`, o.ancla); sabe.forEach((q, j) => letra(S, tx, o.sabe[j], q, 'ac-medio', o.ancla)); (s === 'agua' ? ['casi no', 'conduce'] : ['conduce:', 'electrolito']).forEach((q, j) => letra(D, tx, o.da[j], q, `ac-medio${s === 'agua' || j ? ' ac-fuerte' : ''}`, o.ancla));
      return (e, a, u) => {
        const on = s === 'agua' ? 0 : va(u, .9, 1.3), w = v.w - 9, arriba = v.y + 14, hondo = o.piso - 14 - arriba; tinte(c, tele ? va(u, 0, .6) : 1); v.dentro.querySelectorAll('.ac-barrita').forEach(q => tinte(q, tele ? va(u, 0, .6) : 1)); tinte(luz, on); tinte(brillo, on * .9); tinte(S, va(a, .1, .6)); tinte(D, va(u, 1.6, 2.1));
        const avanza = Math.max(0, u - 1) * .08; ion.forEach(q => { const p = ((q.a0 + (q.k ? -avanza : avanza)) % 1 + 1) % 1; lleva(q.n, x - w + 2 * w * p, arriba + hondo * q.b + 3.5 * Math.sin(1.3 * e.t + q.f)); tinte(q.n, va(p, 0, .1) * (1 - va(p, .9, 1))); });
      };
    }); repite(capa, svg, o.caja, tele);
    return { empieza: alPaso, pinta(e) { const a = hora(e, 0), u = hora(e, 1); C.forEach(f => f(e, a, u)); }, corre };
  }
});

/* ---------- 9 · Ácido + base → sal + agua ---------- */
const DOS = { ancho: 46, alto: 15.4 };
function junta() {
  const iones = [['h3o', 18.3, 4.6], ['h3o', 11, 11], ['h3o', 4.8, 4.6], ['cl', 12.2, 4], ['cl', 4.3, 11.4], ['cl', 18.8, 11.3], ['oh', 27.2, 10.9], ['oh', 34.4, 4.4], ['oh', 41.4, 10.9], ['na', 26.8, 4.4], ['na', 34.8, 11.2], ['na', 41.4, 4]], cl = [3, 4, 5], na = [9, 10, 11];
  // al irse el agua, los iones se acomodan en el fondo: uno de cada uno, a 2.82 Å
  const seca = m => { const z = m.azar(), D = 2.82, x0 = DOS.ancho / 2 - D, y0 = DOS.alto - 2.1; m.aguas().forEach(i => m.evapora(i, .2 + 3 * z() * (.35 + .65 * m.lugar(i)[1] / DOS.alto), z)); const S = [0, 1, 2, 3, 4, 5].map(k => [x0 + (k % 3) * D, y0 - Math.floor(k / 3) * D, (k % 3 + Math.floor(k / 3)) % 2]), libre = { 0: [...na], 1: [...cl] }; S.forEach(([x, y, c]) => { const L = libre[c]; L.sort((a, b) => Math.abs(m.lugar(a)[0] - x) - Math.abs(m.lugar(b)[0] - x)); const i = L.shift(); m.en(1.6, () => m.va(i, x, y, 9, 9)); m.en(3.9, () => m.va(i, x, y, 40, 60)); m.en(4.7, () => m.va(i, x, y, 160, 260)); }); };
  return caldo({ ...DOS, semilla: 2, iones, muro: true, guion: [m => m.abre(), seca] });
}
const NE = {
  tele: { caja: [0, 0, 988, 412], U: 15, v: [149, 54], nom: 38, foto: [[76, 285, 64], [916, 285, 100]], a: [326, 340], b: [668, 340], eq: [494, 398] },
  cel: { caja: [0, 0, 560, 420], U: 12, v: [4, 42], nom: 30, foto: null, a: [280, 274], b: [280, 324], eq: [280, 394] }
};
const neutraliza = pasos(2, {
  caja: modo => (NE[modo] || NE.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = NE[modo] || NE.tele, tele = modo === 'tele', hora = reloj(modo, [1, 10]), alPaso = conPasos(svg, [9, 6]), m = junta(), W = DOS.ancho * o.U, [x, y] = o.v; if (o.foto) o.foto.forEach((q, i) => pone(capa, ['muriatico', 'sosa'][i], ...q));
    letra(capa, x + W * .25, o.nom, 'HCl', 'ac-nombre'); letra(capa, x + W * .75, o.nom, 'NaOH', 'ac-nombre'); const v = ventana(capa, x, y, o.U, m, DOS), queda = letra(capa, x + W / 2 + 2.6 * 2.82 * o.U, y + (DOS.alto - 2.4) * o.U, 'la sal', 'ac-nombre', 'start');
    const A = renglon(capa, ...o.a, [['H^+', 'ac-acido'], [' + '], ['OH^-', 'ac-base'], [' → H_2O']], 'ac-formula ac-formula--media'), B = renglon(capa, ...o.b, [['Na^+ + Cl^- → NaCl']], 'ac-formula ac-formula--media'), E = renglon(capa, ...o.eq, [['HCl + NaOH → '], ['NaCl', 'ac-fuerte'], [' + H_2O']], 'ac-formula'); repite(capa, svg, o.caja, tele);
    return { empieza: alPaso, pinta(e) { const a = hora(e, 0), b = hora(e, 1); m.sigue(e.t, [a, b].filter(u => u >= 0), e.fin); v.pinta(); tinte(v.agua, 1 - va(b, .8, 3.6)); A.forEach(q => q(va(a, 2.6, 3.2))); B.forEach(q => q(va(b, 4.4, 4.9))); tinte(queda, va(b, 4.4, 4.9)); E.forEach(q => q(va(b, 5.4, 6))); }, corre };
  }
});

/* ---------- 10 · ¿Qué sal forman? ---------- */
const SA = {
  tele: { caja: [0, 0, 988, 412], r: 58, y: 138, cen: 494, no3: 142, h: 266, oh: 722, k: 846, abajo: 270, nom: 44, eq: [494, 396] },
  cel: { caja: [0, 0, 560, 430], r: 42, y: 130, cen: 196, no3: 52, h: 146, oh: 414, k: 508, abajo: 256, nom: 40, eq: [280, 390] }
};
const sal = pasos(2, {
  caja: modo => (SA[modo] || SA.tele).caja,
  arma(capa, e0, modo, svg) {
    const o = SA[modo] || SA.tele, tele = modo === 'tele', cen = o.cen, hora = reloj(modo, [2.4, 5]), alPaso = conPasos(svg, [2.4, 2.4]); [['HNO_3', (o.no3 + o.h) / 2], ['KOH', (o.oh + o.k) / 2]].forEach(([s, x]) => letra(capa, x, o.nom, s, 'ac-formula'));
    const ion = (s, c, r = o.r) => { const g = crea('g', {}, capa), b = circulo(g, 0, 0, r, `ac-ficha ac-ficha--${c}`), t = letra(g, 0, 12, s, `ac-ficha__t ac-ficha__t--${c}`); return { g, b, t }; }, no3 = ion('NO_3^{-}', 'resto'), k = ion('K^+', 'k', o.r * .86), h = ion('H^+', 'mas', o.r * .72), oh = ion('OH^-', 'menos', o.r * .92);
    const agua = letra(capa, cen + o.r * 1.9, o.y + 12, '= H_2O, agua', 'ac-nombre', 'start'), es = crea('g', {}, capa), E = renglon(capa, ...o.eq, [['HNO_3 + KOH → '], ['KNO_3', 'ac-fuerte'], [' + H_2O']], 'ac-formula'); repite(capa, svg, o.caja, tele);
    letra(es, cen + o.r * 2.2, o.abajo + 4, '= KNO_3', 'ac-nombre ac-fuerte', 'start'); letra(es, cen + o.r * 2.2, o.abajo + 38, 'nitrato de potasio', 'ac-medio', 'start');
    return {
      empieza: alPaso, pinta(e) {
        const a = va(hora(e, 0), .1, 1.6), b = va(hora(e, 1), .1, 1.6), q = va(hora(e, 0), 1.5, 2.1); lleva(h.g, mezcla(o.h, cen - o.r * .8, a), o.y); lleva(oh.g, mezcla(o.oh, cen + o.r * .8, a), o.y); const giro = b * TAU / 4, lado = 1 - Math.cos(giro), baja = mezcla(o.y, o.abajo, Math.sin(giro)); lleva(no3.g, mezcla(o.no3, cen - o.r * .93, lado), baja); lleva(k.g, mezcla(o.k, cen + o.r * .93, lado), baja);
        tinte(agua, q); tinte(es, va(hora(e, 1), 1.5, 2.1)); E.forEach(f => f(va(hora(e, 1), 2.2, 2.7)));
      }, corre
    };
  }
});

const PIEZAS = { iones, fuerza, teorias, escala, diez, tornasol, corriente, neutraliza, sal };
arranca(PIEZAS);
alImprimir(PIEZAS);
