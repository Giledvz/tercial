/* piezas-balanceo.js — los dibujos de «Balanceo por tanteo» (Química, tema 3). El motor es assets/js/piezas.js y los pasos,
   pasos-piezas.js.

   Una sola idea manda: una balanza por elemento. Cada átomo baja a la balanza de su elemento, a la izquierda lo que entra y a la derecha lo
   que sale; la ecuación está balanceada cuando todas quedan derechas. Lo terracota es el coeficiente, lo único que se puede cambiar. El
   tono de cada átomo dice su clase, y la clase da el orden: metal, no metal, oxígeno, hidrógeno.
     destello    dos focos de flash iguales; uno se dispara y la balanza ni se mueve;
     cuenta      3H₂O: tantos renglones como moléculas, tantas columnas como diga el subíndice;
     parentesis  Zn₃(PO₄)₂: el número de afuera multiplica todo lo de adentro;
     cambia      2H₂O es más agua; H₂O₂ es otra sustancia;
     balanzas    H₂ + O₂ → H₂O: cada átomo baja a su balanza;
     orden       Al₂O₃ + HCl, de izquierda a derecha;
     grupos      el SO₄ y el OH pasan enteros: se cuentan como una pieza;
     tantea      Fe + O₂ → Fe₂O₃: se agrega del lado que le falta;
     chicos      4, 2 y 4 también quedan derechas: se dividen entre 2;
     prueba      cuatro ecuaciones para mover los coeficientes;
     masa        el magnesio que arde pesa más: lo que falta son 18 g de oxígeno del aire.
   Nada va a ojo: los átomos se cuentan desde la fórmula; la balanza es de brazos iguales, con el centro de masa abajo de su apoyo, así que la
   tangente de su ángulo es proporcional a la diferencia, y se mece amortiguada hasta quedarse quieta. */
import { arranca, avisa, clamp, crea, escribe, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { TAU, alImprimir, boton, entre, pastilla, sinMovimiento, tangentes, unico, va } from './utiles-piezas.js?v=20261229-disuelve';
import { conPasos, corre, letra, pasos, reloj, renglon, repite, tinte } from './pasos-piezas.js?v=20261231-isotopos';

const elige = (D, modo) => D[modo] || D.tele, en = (p, x, y) => crea('g', { transform: `translate(${r1(x)} ${r1(y)})` }, p), suma = L => L.reduce((a, b) => a + b, 0);
const img = (p, n, x, y, width, height) => crea('image', { href: `./img/${n}.webp`, x: r2(x), y: r2(y), width: r2(width), height: r2(height), preserveAspectRatio: 'none' }, p);
// Un pedazo de una imagen: [x, y, ancho, alto] en sus puntos; W y H, lo que mide completa.
const corte = (p, n, [x, y, w, h], W, H, a, b, c, d) => { const s = crea('svg', { x: r2(a), y: r2(b), width: r2(c), height: r2(d), viewBox: `${x} ${y} ${w} ${h}`, preserveAspectRatio: 'none' }, p); img(s, n, 0, 0, W, H); return s; };
const uno = (p, x, y, s, c, ancla) => renglon(p, x, y, [[s]], c, ancla)[0], dicho = (L, k) => L.forEach(q => q(k));
const relevo = (p, x, y, V, c, ancla) => { const R = V.map(L => renglon(p, x, y, L, c, ancla)); return (k, o = 1) => R.forEach((r, i) => dicho(r, o * clamp(1 - 2 * Math.abs(k - i), 0, 1))); };

/* ---------- Las fórmulas ---------- */
const METALES = ['Li', 'Na', 'K', 'Mg', 'Ca', 'Ba', 'Al', 'Fe', 'Cu', 'Zn', 'Ag', 'Pb', 'Ni', 'Sn'], CLASE = { metal: 'metal', no: 'no metal', O: 'oxígeno', H: 'hidrógeno' };
const clase = q => METALES.includes(q) ? 'metal' : q === 'H' ? 'H' : q === 'O' || q === 'OH' ? 'O' : 'no';
// «Ca3(PO4)2» → { Ca: 3, P: 2, O: 8 }. Con grupos, ['SO4', 'OH'], cada uno cuenta como una sola pieza.
function atomos(f, grupos = []) {
  grupos.forEach((g, i) => { f = f.replaceAll(`(${g})`, `Q${'abc'[i]}`).replaceAll(g, `Q${'abc'[i]}`); });
  const pila = [{}], re = /([A-Z][a-z]?|\(|\))(\d*)/g, mas = (D, q, n) => { D[q] = (D[q] || 0) + n; }; let m;
  while ((m = re.exec(f))) { const n = m[2] ? +m[2] : 1; if (m[1] === '(') pila.push({}); else if (m[1] === ')') { const g = pila.pop(); for (const q in g) mas(pila[pila.length - 1], q, g[q] * n); } else mas(pila[pila.length - 1], m[1][0] === 'Q' ? grupos['abc'.indexOf(m[1][1])] : m[1], n); }
  return pila[0];
}
// Cuántos hay de un elemento en cada lado, [izquierda, derecha], con esos coeficientes.
const cuantos = (E, c, q) => { const F = [...E.I, ...E.D]; return [0, 1].map(l => suma(F.map((f, i) => (i < E.I.length) === !l ? c[i] * (atomos(f, E.grupos)[q] || 0) : 0))); };
// El orden para balancear: metal, no metal, oxígeno, hidrógeno. Si hay O₂ solo, el oxígeno va al final.
const TURNO = { metal: 0, no: 1, O: 2, H: 3 }, elementos = E => E.orden || [...new Set([...E.I, ...E.D].flatMap(f => Object.keys(atomos(f))))].map((q, i) => [q, (q === 'O' && E.I.includes('O2') ? 4 : TURNO[clase(q)]) * 100 + i]).sort((a, b) => a[1] - b[1]).map(q => q[0]);

// Lo que mide cada letra de IBM Plex Sans, por cada punto de su tamaño: así la ecuación se arma sin medirla en la página.
const ANCHO = { A: .66, l: .285, C: .634, H: .714, O: .711, F: .57, e: .555, Z: .592, n: .58, P: .627, S: .599, a: .549, N: .714, M: .815, g: .538, K: .66, '(': .336, ')': .336 }, BAJO = .66;
const largo = (f, s) => suma([...f].map(q => (/\d/.test(q) ? .6 * BAJO : ANCHO[q]) * s));
function escrita(p, x, y, f, s) {   // una fórmula, con sus subíndices; empieza en x
  const t = crea('text', { x: r1(x), y: r1(y), class: 'fg-t tan-f' }, p); t.style.fontSize = `${r1(s)}px`; let abajo = false;
  f.split(/(\d+)/).filter(Boolean).forEach(q => { const n = /\d/.test(q), a = crea('tspan', { dy: n === abajo ? null : r1(n ? .17 * s : -.17 * s) }, t); if (n) a.style.fontSize = `${r1(BAJO * s)}px`; a.textContent = q; abajo = n; }); return t;
}
/* La ecuación, con una casilla antes de cada sustancia: ahí, y sólo ahí, se escribe. R: los renglones, [x, y] del centro de cada uno; con dos,
   los productos van abajo. pone(i, v, antes, u): su número pasa de «antes» a v; un 1 no se escribe (con «unos», se ve tenue). cierra(u, C):
   se quitan las casillas donde va un 1 y la ecuación se junta. */
function ecuacion(p, E, R, s, { casilla = .8 * s, aire = .1 * s, alto = s, unos = false } = {}) {
  const F = [...E.I, ...E.D], n = E.I.length, MAS = s, VA = 1.5 * s, dos = R.length > 1, L = dos ? [F.slice(0, n), F.slice(n)] : [F], S = []; let k = 0;
  L.forEach((fila, j) => {
    const de = k, sig = i => i && i === (dos ? j * n : n) ? VA : i > (dos ? j * n : 0) ? MAS : 0, W = suma(fila.map((f, i) => sig(de + i) + casilla + aire + largo(f, s))); let x = R[j][0] - W / 2; const y = R[j][1];
    fila.forEach(f => {
      const a = sig(k), g0 = a ? crea('g', {}, p) : null, g1 = crea('g', {}, p), g2 = crea('g', {}, p);
      if (a === VA) { const x1 = x + a / 2 - .44 * s, x2 = x + a / 2 + .44 * s, h = y - .34 * s; traza(g0, `M${r1(x1)} ${r1(h)}H${r1(x2)}M${r1(x2 - .26 * s)} ${r1(h - .2 * s)}L${r1(x2)} ${r1(h)}L${r1(x2 - .26 * s)} ${r1(h + .2 * s)}`, 'tan-va', { 'stroke-width': r1(.062 * s) }); } else if (a) letra(g0, x + a / 2, y, '+', 'tan-f tan-signo').style.fontSize = `${r1(s)}px`;
      x += a; recta(g1, r1(x), r1(y - .36 * s - alto / 2), r1(casilla), r1(alto), 'tan-casilla', { rx: r1(.14 * s) }); const T = [0, 1].map(() => { const t = letra(g1, x + casilla / 2, y, '', 'tan-f tan-coef'); t.style.fontSize = `${r1(s)}px`; return t; });
      escrita(g2, x + casilla + aire, y, f, s); S.push({ j, g0, g1, g2, T, x: x + casilla / 2, y, c: x + casilla + aire + largo(f, s) / 2 }); x += casilla + aire + largo(f, s); k++;
    });
  });
  const di = (t, v) => { if (t.__v !== v) { t.__v = v; t.textContent = v > 1 || unos ? v : ''; t.classList.toggle('tan-uno', v < 2); } };
  return {
    S, pone(i, v, antes = v, u = 1) { const q = S[i], igual = v === antes; di(q.T[0], antes); di(q.T[1], v); tinte(q.T[0], igual ? 0 : 1 - va(u, 0, .45)); tinte(q.T[1], igual ? 1 : va(u, .45, 1)); },
    cierra(u, C) { L.forEach((_, j) => { const w = casilla + aire; let x = S.reduce((t, q, i) => t + (q.j === j && C[i] < 2 ? w / 2 : 0), 0) * va(u, .3, 1); S.forEach((q, i) => { if (q.j !== j) return; if (q.g0) lleva(q.g0, x, 0); lleva(q.g1, x, 0); if (C[i] < 2) { tinte(q.g1, 1 - va(u, 0, .4)); x -= w * va(u, .3, 1); } lleva(q.g2, x, 0); }); }); }
  };
}

/* ---------- Los átomos ---------- */
const RA = { H: .5, O: .68, P: .81, Zn: .63, Mg: .78 }, ABRE = 52.25 / 180 * Math.PI, RECTO = 97 / 180 * Math.PI;   // en ångströms; el agua, a 104.5°
const FORMA = {   // cada átomo: [cuál, x, y] en ångströms; los de atrás van primero
  H2: [['H', -.37, 0], ['H', .37, 0]], O2: [['O', -.605, 0], ['O', .605, 0]], H2O: [['H', -.96 * Math.sin(ABRE), .96 * Math.cos(ABRE)], ['H', .96 * Math.sin(ABRE), .96 * Math.cos(ABRE)], ['O', 0, 0]],
  H2O2: [['H', -.735 + .97 * Math.cos(RECTO), .97 * Math.sin(RECTO)], ['H', .735 - .97 * Math.cos(RECTO), .97 * Math.sin(RECTO)], ['O', -.735, 0], ['O', .735, 0]]
};
// Con su letra; una pieza como SO₄ la lleva con su subíndice. r: su radio.
function atomo(p, q, r) {
  const g = crea('g', {}, p), c = clase(q), m = /^(\D+)(\d?)$/.exec(q), n = m[1].length + (m[2] ? .6 : 0), s = r * (n > 2 ? .86 : n > 1 ? .98 : q === 'H' ? 1.16 : 1.1); circulo(g, 0, 0, r1(r), `tan-a tan-a--${c}`);
  const t = letra(g, 0, r1(s * .36), m[1], `tan-l tan-l--${c}`); t.style.fontSize = `${r1(s)}px`; if (m[2]) { const a = crea('tspan', { dy: r1(.17 * s) }, t); a.style.fontSize = `${r1(.68 * s)}px`; a.textContent = m[2]; } return g;
}
// Por dónde va un átomo: [hora, x, y, comba] de cada parada; arranca y frena suave, y la comba es cuánto se aparta de la recta.
function ruta(K, t) {
  if (t <= K[0][0]) return [K[0][1], K[0][2]];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], u = va(t, a[0], b[0]), dx = b[1] - a[1], dy = b[2] - a[2], m = (b[3] || 0) * Math.sin(Math.PI * u) / (Math.hypot(dx, dy) || 1); return [a[1] + dx * u - dy * m, a[2] + dy * u + dx * m]; }
  const z = K[K.length - 1]; return [z[1], z[2]];
}

/* ---------- La balanza ---------- */
/* De latón y en partes: pie, brazo, ganchos, cadenas y platos. [0, 0] es su apoyo. w: medio plato; a: medio brazo; c: del brazo al borde del
   plato; h: del apoyo a la mesa. Los ganchos y los platos cuelgan siempre a plomo. fichas: lo que va adentro, entre las cadenas y el borde. */
const TOPE = 15 * Math.PI / 180, OMEGA = TAU / 1.75, Z = .3, OD = OMEGA * Math.sqrt(1 - Z * Z);
const inclina = (d, k = .12) => -Math.sign(d) * Math.min(TOPE, Math.atan(k * Math.abs(d)));   // d: cuántos hay de más a la izquierda; positivo gira como el reloj
const mece = t => t <= 0 ? 0 : 1 - Math.exp(-Z * OMEGA * t) * (Math.cos(OD * t) + Z / Math.sqrt(1 - Z * Z) * Math.sin(OD * t));
function balanza(p, x, y, { w, a, c, h, num = 40, baja = 42, placa = 40 }, nombre = '') {
  const g = en(p, x, y), sp = h / 1354, sb = a / 665, sw = 2 * w / 632, ix = 13.5 * sb, iy = 103 * sb; img(g, 'tanteo-pie', -471 * sp, -56 * sp, 943 * sp, 1410 * sp);
  const lado = s => {
    const q = crea('g', {}, g), m = crea('g', { transform: `scale(${-s} 1)` }, q), x0 = s * ix - w, natural = iy + 724 * sw; img(m, 'tanteo-gancho', -42 * sb, 25 * sb, 75 * sb, 100 * sb);
    if (c > .8 * natural) img(q, 'tanteo-cadenas', x0, iy - 16 * (c - iy) / 724, 2 * w, 742 * (c - iy) / 724);
    else { corte(q, 'tanteo-cadenas', [0, 0, 632, 96], 632, 742, x0, iy - 16 * sw, 2 * w, 96 * sw); corte(q, 'tanteo-cadenas', [0, 95, 632, 647], 632, 742, x0, iy + 79 * sw - .3, 2 * w, c - iy - 77 * sw + .3); }   // la argolla no se aplasta; las cadenas sí
    return q;
  }, atras = [-1, 1].map(lado), b = crea('g', {}, g); img(b, 'tanteo-brazo', -707 * sb, -60 * sb, 1420 * sb, 120 * sb);
  const fichas = crea('g', {}, g), frente = [-1, 1].map(s => { const q = crea('g', {}, g); img(q, 'tanteo-plato', s * ix - w, c - 3 * sw, 2 * w, 83 * sw); const t = num ? letra(q, s * ix, c + baja, '', 'tan-num') : null; if (t) t.style.fontSize = `${num}px`; return { q, t }; });
  let bien = null; if (nombre) { const m = /^(\D+)(\d?)$/.exec(nombre), yp = h - 141 * sp + placa * .36, t = letra(g, 0, yp, m[1], 'tan-placa'); t.style.fontSize = `${placa}px`; if (m[2]) { const s = crea('tspan', { dy: r1(.16 * placa) }, t); s.style.fontSize = `${r1(.66 * placa)}px`; s.textContent = m[2]; } const k = placa / 40, d = 290 * sp; bien = traza(g, `M${r1(d - 11 * k)} ${r1(yp - 12 * k)}l${r1(7.5 * k)} ${r1(8.5 * k)}l${r1(14 * k)} ${r1(-18 * k)}`, 'tan-bien'); }
  const fondo = c + .05 * w; let f = 0; const sitio = s => [s * (a * Math.cos(f) + ix), s * a * Math.sin(f) + fondo];   // el centro del piso de cada plato
  return { g, fichas, frente, bien, sitio, x, y, w, a, pone(r) { f = r; b.setAttribute('transform', `rotate(${(f * 360 / TAU).toFixed(2)})`); [-1, 1].forEach((s, i) => { const T = `translate(${r2(s * a * Math.cos(f))} ${r2(s * a * Math.sin(f))})`; atras[i].setAttribute('transform', T); frente[i].q.setAttribute('transform', T); }); }, dice(i, s) { const t = frente[i].t; if (t && t.__n !== s) { t.__n = s; t.textContent = s; } } };
}

/* Cómo se apilan las bolitas: renglones de b, b − 1, b − 2…; del centro hacia afuera, para que al agregar una ninguna se mueva. [x, y] en
   radios, desde el piso del plato. */
const base = m => m < 5 ? Math.max(1, m) : m < 7 ? 3 : m < 11 ? 4 : m < 16 ? 5 : Math.ceil((Math.sqrt(8 * m + 1) - 1) / 2);
const PILA = {}, pila = b => PILA[b] = PILA[b] || Array.from({ length: b }, (_, j) => Array.from({ length: b - j }, (_, i) => 2 * i - (b - j - 1)).sort((p, q) => Math.abs(p) - Math.abs(q) || p - q).map(x => [x, -1 - Math.sqrt(3) * j])).flat();

/* Las balanzas de una ecuación. C: sus coeficientes, paso por paso. Cada átomo entra (o sale) en su paso, a su hora, y el brazo responde cuando
   llega. de(k, q, lado, j): de dónde sale ese átomo, si viaja; sin eso, baja desde las cadenas. */
const CAE = .42;
function mesa(capa, B, medidas, E, C, { r0 = 15.5, cero = .7, ritmo = .24, nombres = false, yn = 0 } = {}) {
  const Q = elementos(E), N = Q.map(q => C.map(c => cuantos(E, c, q)));
  const M = Q.map((q, i) => {
    const [x, y] = B[i], b = balanza(capa, x, y, medidas, q), max = Math.max(...N[i].flat()), nb = base(max), r = Math.min(r0, (medidas.w - 5) / nb), L = pila(nb), F = [], V = [];
    [0, 1].forEach(l => { for (let j = 0; j < Math.max(...N[i].map(n => n[l])); j++) F.push({ l, j, entra: null, sale: null, hay: N[i][0][l] > j, g: atomo(b.fichas, q, r), s: L[j] }); });
    for (let k = 1; k < C.length; k++) [0, 1].forEach(l => { const a = N[i][k - 1][l], z = N[i][k][l], n = Math.abs(z - a), cada = Math.min(ritmo, 1.5 / (n || 1)); for (let j = 0; j < n; j++) { const f = F.find(f => f.l === l && f.j === (z > a ? a + j : a - 1 - j)), t = cero + j * cada; f[z > a ? 'entra' : 'sale'] = [k - 1, t]; V.push([k - 1, z > a ? t + CAE : t, l, z > a ? 1 : -1]); } });
    V.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let d = N[i][0][0] - N[i][0][1]; V.forEach(v => { const antes = inclina(d); d += v[2] ? -v[3] : v[3]; v[4] = inclina(d) - antes; v[5] = d; });
    if (nombres) letra(capa, x, y + yn, CLASE[clase(q)], 'tan-28 tan-fina');
    return { q, b, r, F, V, n0: N[i][0], d0: N[i][0][0] - N[i][0][1] };
  });
  return { M, pinta(H) {   // H: cuánto lleva cada paso
    M.forEach(({ b, r, F, V, n0, d0 }) => {
      let f = inclina(d0), d = d0, hace = 99; const n = [...n0]; for (const [k, t, l, s, df, dd] of V) { const u = H[k] - t; if (u > 0) { f += df * mece(u); d = dd; n[l] += s; hace = Math.min(hace, u); } }
      b.pone(clamp(f, -TOPE - .012, TOPE + .012)); [0, 1].forEach(l => b.dice(l, n[l])); if (b.bien) tinte(b.bien, d ? 0 : va(hace, .8, 1.3));
      F.forEach(q => {
        const u = q.entra ? H[q.entra[0]] - q.entra[1] : q.hay ? 99 : -1, v = q.sale ? H[q.sale[0]] - q.sale[1] : -1; let o = u < 0 ? 0 : entre(u, 0, .12), y = u < CAE ? -46 * (1 - (clamp(u, 0, CAE) / CAE) ** 2) : 0; if (v > 0) { o = 1 - va(v, .1, .5); y = -44 * va(v, 0, .55); }
        tinte(q.g, o); if (o <= 0) return; const [x, z] = b.sitio(q.l ? 1 : -1); lleva(q.g, x + q.s[0] * r, z + q.s[1] * r + y);
      });
    });
  } };
}
// Los coeficientes cambian al empezar su paso.
const numeros = (ec, C, H) => C[0].forEach((_, i) => { let k = 0, u = 1; for (let j = 1; j < C.length; j++) if (H[j - 1] >= 0 && C[j][i] !== C[j - 1][i]) { k = j; u = entre(H[j - 1], .05, .65); } ec.pone(i, C[k][i], k ? C[k - 1][i] : C[0][i], u); });
// Una pantalla con su ecuación y sus balanzas.
const conBalanzas = (D, E, C, { horas, dura, ops = {}, mas }) => pasos(C.length - 1, {
  caja: modo => elige(D, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(D, modo), hora = reloj(modo, horas), alPaso = conPasos(svg, dura), ec = ecuacion(capa, E, o.ec, o.s), m = mesa(capa, o.B, o.m, E, C, { ...ops, ...o.ops }), n = C.length - 1, extra = mas ? mas(capa, o, ec, modo) : null; repite(capa, svg, o.caja, modo === 'tele');
    const ya = () => { alPaso(); if (n === 1 && svg.parentNode.querySelector('.es-revelado')) queueMicrotask(() => svg.__pieza.va({ h: [svg.__pieza.estado().t - 99] })); };   // con un solo paso, al regresar con ← ya se ve terminada
    return { empieza: ya, pinta(e) { const H = Array.from({ length: n }, (_, i) => hora(e, i)); numeros(ec, C, H); m.pinta(H); ec.cierra(entre(H[n - 1], 2.8, 3.8), C[n]); if (extra) extra(H, e); }, corre };
  }
});
const CUATRO = { w: 54, a: 62, c: 123, h: 268, num: 38, baja: 48, placa: 38 }, FILA = [124, 371, 617, 864];
const RETICA = { w: 58, a: 71, c: 140, h: 292, num: 42, baja: 53, placa: 42 }, CEL4 = [[142, 168], [418, 168], [142, 548], [418, 548]];

/* ---------- 7 · En orden ---------- */
const OR = { tele: { caja: [0, 0, 988, 412], ec: [[494, 48]], s: 50, B: FILA.map(x => [x, 100]), m: CUATRO, ops: { yn: 306 } }, cel: { caja: [0, 0, 560, 890], ec: [[280, 46], [280, 112]], s: 48, B: CEL4, m: RETICA, ops: { yn: 330, r0: 15.5 } } };
const orden = conBalanzas(OR, { I: ['Al2O3', 'HCl'], D: ['AlCl3', 'H2O'] }, [[1, 1, 1, 1], [1, 1, 2, 1], [1, 6, 2, 1], [1, 6, 2, 3]], { horas: [2.4, 7, 12], dura: [3, 4, 3.6], ops: { nombres: true } });

/* ---------- 8 · Un grupo que pasa entero ---------- */
const GR = { tele: { caja: [0, 0, 988, 412], ec: [[494, 44]], s: 42, B: FILA.map(x => [x, 100]), m: { ...CUATRO, h: 296 } }, cel: { caja: [0, 0, 560, 860], ec: [[280, 46], [280, 112]], s: 46, B: CEL4, m: RETICA, ops: { r0: 17 } } };
const grupos = conBalanzas(GR, { I: ['Al2(SO4)3', 'Ca(OH)2'], D: ['Al(OH)3', 'CaSO4'], grupos: ['SO4', 'OH'], orden: ['Al', 'Ca', 'SO4', 'OH'] }, [[1, 1, 1, 1], [1, 1, 2, 1], [1, 1, 2, 3], [1, 3, 2, 3]], { horas: [2.4, 7, 11.5], dura: [3.4, 3.4, 3.8], ops: { r0: 16.5 } });

/* ---------- 10 · Del lado que le falta ---------- */
const DOS = { w: 90, a: 108, c: 158, h: 312, num: 50, baja: 64, placa: 46 }, DCEL = { w: 60, a: 74, c: 146, h: 300, num: 44, baja: 55, placa: 44 };
const TA = { tele: { caja: [0, 0, 988, 412], ec: [[494, 50]], s: 52, B: [[262, 96], [726, 96]], m: DOS, ops: { r0: 21 } }, cel: { caja: [0, 0, 560, 430], ec: [[280, 48]], s: 46, B: [[142, 112], [418, 112]], m: DCEL, ops: { r0: 17 } } };
const tantea = conBalanzas(TA, { I: ['Fe', 'O2'], D: ['Fe2O3'] }, [[2, 1, 1], [2, 2, 1], [2, 2, 2], [2, 3, 2], [4, 3, 2]], { horas: [2.4, 6, 10, 13.6], dura: [2.6, 3, 2.8, 2.8] });

/* ---------- 11 · Los más pequeños ---------- */
const CH = { tele: { ...TA.tele, ops: { r0: 18 } }, cel: { ...TA.cel, ops: { r0: 13 } } };
const chicos = conBalanzas(CH, { I: ['H2', 'O2'], D: ['H2O'] }, [[4, 2, 4], [2, 1, 2]], { horas: [3.4], dura: [3], ops: { cero: 1.1, ritmo: .3 }, mas: (capa, o, ec, modo) => { const x = ec.S.map(q => q.x), t = x.map(a => uno(capa, a, o.ec[0][1] + .62 * o.s, '÷ 2', modo === 'cel' ? 'tan-26 tan-acento' : 'tan-28 tan-acento')); return H => dicho(t, va(H[0], 0, .3) * (1 - va(H[0], 2.6, 3.1))); } });

/* ---------- 6 · Una balanza por elemento ---------- */
/* Las moléculas se deshacen y cada átomo baja a la balanza de su elemento. En el agua, el oxígeno se levanta, sus hidrógenos se van por abajo y
   luego cae él; todos llegan cayendo derecho. Así ninguno atraviesa a otro. */
const BA = {
  tele: { caja: [0, 0, 988, 412], ec: [[494, 46]], s: 50, k: 31, ym: 104, B: [[246, 148], [742, 148]], m: { w: 94, a: 114, c: 128, h: 260, num: 48, baja: 62, placa: 44 } },
  cel: { caja: [0, 0, 560, 560], ec: [[280, 48]], s: 46, k: 27, ym: 108, B: [[142, 196], [418, 196]], m: { ...DCEL, c: 150, h: 340 } }
};
const AGUA = { I: ['H2', 'O2'], D: ['H2O'] }, VAN = [[1, 1, 1], [1, 1, 2], [2, 1, 2]];
const balanzas = pasos(3, {
  caja: modo => elige(BA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(BA, modo), hora = reloj(modo, [2, 7, 12]), alPaso = conPasos(svg, [5, 5, 4.6]), { k } = o, ec = ecuacion(capa, AGUA, o.ec, o.s), B = ['H', 'O'].map((q, i) => balanza(capa, ...o.B[i], o.m, q)), lugar = { H: pila(4), O: pila(2) }, hay = { H: [0, 0], O: [0, 0] }, F = [], V = [[], []];
    // cada molécula: [cuál, en qué paso llega, x]; las que llegan después aparecen junto a su fórmula
    const S = ec.S; [['O2', 0, S[1].c, 0], ['H2O', 0, S[2].c, 1], ['H2', 0, S[0].c, 0], ['H2O', 1, S[2].c, 1], ['H2', 2, S[0].c, 0]].forEach(([m, paso, x, l]) => FORMA[m].forEach(([q, a, b]) => {
      // las que llegan después aparecen junto a su fórmula; en el O₂ sale primero el de la derecha y, en las demás, el hidrógeno de la izquierda
      const i = q === 'H' ? 0 : 1, j = m === 'O2' ? +(a > 0) : hay[q][l]++, sale = m === 'O2' ? a < 0 ? .5 : .2 : q === 'O' ? 2.05 : a > 0 ? 1.68 : 1.4, f = { q, i, l, paso, nace: paso ? .5 : -1, t: sale, x: x + a * k, y: o.ym + (m === 'H2O' ? -.25 * k : 0) + b * k, s: lugar[q][j], r: RA[q] * k, sube: m === 'H2O' && q === 'O' ? .4 * k : 0, g: atomo(B[i].fichas, q, RA[q] * k) };
      F.push(f); V[i].push([paso, sale + VIAJE, l]);
    }));
    V.forEach(L => { L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let d = 0; L.forEach(v => { const antes = inclina(d); d += v[2] ? -1 : 1; v[3] = inclina(d) - antes; v[4] = d; }); });
    repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const H = [0, 1, 2].map(i => hora(e, i)); [0, 1, 2].forEach(i => { const c = VAN.map(v => v[i]); let j = 0, u = 1; for (let n = 1; n < 3; n++) if (H[n] >= 0 && c[n] !== c[n - 1]) { j = n; u = entre(H[n], .05, .65); } ec.pone(i, c[j], j ? c[j - 1] : c[0], u); }); ec.cierra(entre(H[2], 3.6, 4.6), VAN[2]);
      B.forEach((b, i) => { let f = 0, d = 0, hace = 99; const n = [0, 0]; for (const [p, t, l, df, dd] of V[i]) { const u = H[p] - t; if (u > 0) { f += df * mece(u); d = dd; n[l]++; hace = Math.min(hace, u); } } b.pone(clamp(f, -TOPE - .012, TOPE + .012)); [0, 1].forEach(l => b.dice(l, n[0] + n[1] ? n[l] : '')); tinte(b.bien, d || !n[0] ? 0 : va(hace, .8, 1.3)); });
      F.forEach(q => { const h = H[q.paso], u = h - q.t, k1 = va(u, 0, .8 * VIAJE), k2 = entre(u, 0, VIAJE), b = B[q.i], [x, y] = b.sitio(q.l ? 1 : -1), fx = b.x + x + q.s[0] * q.r, fy = b.y + y + q.s[1] * q.r; tinte(q.g, q.nace < 0 ? 1 : entre(h, q.nace, q.nace + .4)); lleva(q.g, mezcla(q.x, fx, k1) - b.x, mezcla(q.y, fy, k2 ** 2.3) - q.sube * va(u, -1.05, -.6) * (1 - k1) - b.y); });
    }, corre };
  }
});
const VIAJE = 1.15;

/* ---------- 3 · Cuántos átomos hay ---------- */
const CU = {
  tele: { caja: [0, 0, 988, 412], f: [24, 218, 138], k: 52, xm: 712, Y: [72, 194, 316], H: [608, 678], O: 838, yn: 404, pie: [[24, 300], [24, 342]], n: 34 },
  cel: { caja: [0, 0, 560, 640], f: [140, 104, 112], k: 46, xm: 280, Y: [218, 332, 446], H: [136, 200], O: 400, yn: 548, pie: [[280, 608], null], n: 32 }
};
const cuenta = pasos(2, {
  caja: modo => elige(CU, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CU, modo), cel = modo === 'cel', hora = reloj(modo, [1.8, 4.6]), alPaso = conPasos(svg, [1.2, 2.8]), { k } = o, [fx, fy, s] = o.f, cw = .8 * s; recta(capa, fx, fy - .86 * s, cw, s, 'tan-casilla', { rx: .14 * s }); letra(capa, fx + cw / 2, fy, '3', 'tan-f tan-coef').style.fontSize = `${s}px`; escrita(capa, fx + cw + .1 * s, fy, 'H2O', s);
    const A = o.Y.flatMap((y, i) => { return FORMA.H2O.map(([q, a, b], j) => ({ i, g: atomo(capa, q, RA[q] * k), K: q === 'O' ? [[.1, o.xm, y - .2 * k], [1.3, o.O, y, -.48 * k]] : [[.5 + .25 * j, o.xm + a * k, y + b * k - .2 * k], [1.6 + .25 * j, o.H[j], y]] })); });
    const c = cel ? 'tan-32' : 'tan-34', nh = renglon(capa, (o.H[0] + o.H[1]) / 2, o.yn, [['3', 'tan-coef'], [' × 2 = 6']], c), no = renglon(capa, o.O, o.yn, [['3', 'tan-coef'], [' × 1 = 3']], c), tres = renglon(capa, ...o.pie[0], cel ? [['3 moléculas', 'tan-coef'], [' de 2 H y 1 O']] : [['3 moléculas', 'tan-coef']], cel ? 'tan-30' : 'tan-34', cel ? 'middle' : 'start'), cada = o.pie[1] ? uno(capa, ...o.pie[1], 'de 2 H y 1 O', 'tan-34 tan-fina', 'start') : () => {}; repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) { const u = hora(e, 0), v = hora(e, 1); A.forEach(q => lleva(q.g, ...ruta(q.K, v - .12 * q.i))); dicho(tres, va(u, 0, .5)); cada(va(u, .5, 1)); dicho(nh, va(v, 1.9, 2.4)); dicho(no, va(v, 1.9, 2.4)); }, corre };
  }
});

/* ---------- 4 · Con paréntesis ---------- */
/* Un fosfato: el fósforo al centro y cuatro oxígenos, a 1.54 Å. Cada grupo se abre en su renglón, así que los de afuera se cuentan por renglones;
   con un 2 delante, los renglones se duplican. En el camino, ningún oxígeno pasa encima de su fósforo. */
const PA = {
  tele: { caja: [0, 0, 988, 412], f: [494, 76, 80], k: 30, r: 22, y: 241, zn: [300, 180, 27, 54], P: [640, 460], grupo: 67, fila: 52, O: [232, 54], n: [[180, 394], [460, 394], [773, 394]], l: 'tan-34' },
  cel: { caja: [0, 0, 560, 620], f: [280, 82, 78], k: 26, r: 19, y: 248, zn: [140, 66, 23, 47], P: [370, 190], grupo: 60, fila: 46, O: [124, 47], n: [[280, 450], [280, 510], [280, 570]], l: 'tan-34' }
};
const parentesis = pasos(2, {
  caja: modo => elige(PA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PA, modo), hora = reloj(modo, [2, 7.6]), alPaso = conPasos(svg, [4.4, 2.4]), { k, r } = o, [fx, fy, s] = o.f, f = 'Zn3(PO4)2', cw = .8 * s, x0 = fx - (cw + .1 * s + largo(f, s)) / 2, d = 1.54 * k * Math.SQRT1_2, rp = 1.54 * k - r; recta(capa, r1(x0), r1(fy - .86 * s), r1(cw), r1(s), 'tan-casilla', { rx: r1(.14 * s) }); const coef = letra(capa, x0 + cw / 2, fy, '2', 'tan-f tan-coef'); coef.style.fontSize = `${s}px`; escrita(capa, x0 + cw + .1 * s, fy, f, s);
    const [ox, op] = o.O, caja = [0, 1].map(() => crea('g', {}, capa)), Z = caja.map(g => [-1, 0, 1].map(i => ({ i, g: atomo(g, 'Zn', r) })));
    // por dónde sale cada oxígeno, visto desde su fósforo: primero los dos de la derecha; los de la izquierda le dan la vuelta
    const SALE = [[1, 1, 3, 0, .35], [1, -1, 2, .2, .1], [-1, 1, 1, .45, 1.25], [-1, -1, 0, .9, -1.25]];
    const G = caja.map((g, c) => [0, 1].map(i => ({ i, c, p: atomo(g, 'P', rp), n: SALE.map(([a, b, j, t, q]) => { const m = i ? 1 : -1; return { g: atomo(g, 'O', r), K: [[t, a * d, m * b * d], [t + 1.15, ox + op * j, 0, m * q * d]] }; }) })));
    const T = [[[['Zn: 3']], [['Zn: '], ['2', 'tan-coef'], [' × 3 = 6']]], [[['P: 2 × 1 = 2']], [['P: '], ['2', 'tan-coef'], [' × 2 = 4']]], [[['O: 2 × 4 = 8']], [['O: '], ['2', 'tan-coef'], [' × 8 = 16']]]].map((V, i) => relevo(capa, ...o.n[i], V, o.l)); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), m = va(v, .2, 1.1), n = va(v, .9, 1.5), a = va(u, .1, 1.9), b = va(u, 2.8, 3.5); tinte(coef, va(v, 0, .5)); tinte(caja[1], n); const [z0, z1, zm, zp] = o.zn, zx = mezcla(z0, z1, a);
      Z.forEach((L, c) => L.forEach(q => lleva(q.g, c ? z1 + zm : zx - zm * m, o.y + q.i * zp + (c ? 26 * (1 - n) : 0))));
      G.flat().forEach(q => { const s1 = q.i ? 1 : -1, antes = mezcla(s1 * o.grupo, s1 * o.fila / 2, b), y = o.y + (q.c ? (q.i + .5) * o.fila + 26 * (1 - n) : mezcla(antes, (q.i - 1.5) * o.fila, m)), x = q.c ? o.P[1] : mezcla(o.P[0], o.P[1], a), w = q.c ? 99 : u - .1 - .5 * q.i; lleva(q.p, x, y); q.n.forEach(k => { const [dx, dy] = ruta(k.K, w); lleva(k.g, x + dx, y + dy); }); });
      T.forEach((t, i) => t(va(v, 1.5, 2.1), va(u, 3.4 + .2 * i, 3.9 + .2 * i)));
    }, corre };
  }
});

/* ---------- 5 · Qué número se puede cambiar ---------- */
const CB = {
  tele: { caja: [0, 0, 988, 412], X: [150, 494, 838], paso: 0, alto: 128, yo: 174, ym: 226, yf: 338, yt: 26, yp: 398, s: 62, k: 31, duda: 172 },
  cel: { caja: [0, 0, 560, 1100], X: [280, 280, 280], paso: 376, alto: 128, yo: 168, ym: 88, yf: 250, yt: 24, yp: 306, s: 58, k: 31, duda: 136 }
};
const cambia = pasos(2, {
  caja: modo => elige(CB, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(CB, modo), hora = reloj(modo, [2.2, 5.2]), alPaso = conPasos(svg, [1.9, 2.9]), { k, s } = o, cel = modo === 'cel', G = [0, 1, 2].map(i => en(capa, o.X[i], i * o.paso)), xo = cel ? -130 : 0, xm = cel ? 110 : 0, ya = o.yo - o.alto, av = o.alto * 348 / 520;
    const vaso = (p, x) => img(p, 'estados-vaso', x - av / 2, ya, av, o.alto), mol = (p, x, y) => FORMA.H2O.forEach(([q, a, b]) => lleva(atomo(p, q, RA[q] * k), x + a * k, y + b * k)), di = (p, y, t, c) => letra(p, 0, y, t, c);
    [['H2O'], ['H2O', '2'], ['H2O2']].forEach(([f, c], i) => { const w = .8 * s, x0 = -(w + .1 * s + largo(f, s)) / 2; recta(G[i], r1(x0), r1(o.yf - .86 * s), r1(w), r1(s), 'tan-casilla', { rx: r1(.14 * s) }); if (c) letra(G[i], x0 + w / 2, o.yf, c, 'tan-f tan-coef').style.fontSize = `${s}px`; escrita(G[i], x0 + w + .1 * s, o.yf, f, s); });
    vaso(G[0], xo); mol(G[0], xm, o.ym); di(G[0], o.yp, 'agua', 'tan-34'); di(G[1], o.yt, 'cambias el coeficiente', 'tan-28 tan-fina'); di(G[2], o.yt, 'cambias el subíndice', 'tan-28 tan-fina');
    const duda = [1, 2].map(i => letra(G[i], 0, o.duda, '?', 'tan-duda')), U = [crea('g', {}, G[1]), crea('g', {}, G[1])], A = crea('g', {}, G[2]), B = crea('g', {}, G[2]), at = crea('g', {}, G[2]); [-1, 1].forEach((m, i) => { vaso(U[i], xo + 54 * m); mol(U[i], xm + 52 * m, o.ym); });
    const mas = di(G[1], o.yp, 'más agua', 'tan-34'), otra = di(G[2], o.yp, 'otra sustancia', 'tan-34'), bw = o.alto * 597 / 1453; vaso(A, xo); img(B, 'tanteo-oxigenada', xo - bw / 2, ya, bw, o.alto);
    const W = FORMA.H2O, X = FORMA.H2O2, N = [['H', W[0], X[0]], ['H', W[1], X[1]], ['O', W[2], X[2]], ['O', [0, 2.6, 0], X[3]]].map(([q, a, b]) => ({ g: atomo(at, q, RA[q] * k), a, b })); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1), m = va(v, .8, 1.8), z = va(v, 1.5, 2.1); tinte(duda[0], 1 - va(u, 0, .3)); tinte(duda[1], 1 - va(v, 0, .3)); tinte(U[0], va(u, .2, .6)); tinte(U[1], va(u, .8, 1.2)); lleva(U[1], -24 * (1 - va(u, .8, 1.3)), 0); tinte(mas, va(u, 1.4, 1.9));
      tinte(at, va(v, .2, .6)); tinte(A, va(v, .2, .6) * (1 - z)); tinte(B, z); tinte(otra, va(v, 2.3, 2.8)); N.forEach((q, i) => { if (i === 3) tinte(q.g, entre(v, .6, .8)); lleva(q.g, xm + mezcla(q.a[1], q.b[1], m) * k, o.ym + mezcla(q.a[2], q.b[2], m) * k); });
    }, corre };
  }
});

/* ---------- La lente ---------- */
function lente(capa, R) {   // crece desde el aro hasta su lugar, o ya en su lugar si en medio hay un letrero; lo de adentro se dibuja con el centro en [0, 0]
  const cono = traza(capa, 'M0 0', 'tan-cono'), aro = circulo(capa, 0, 0, 0, 'tan-aro'), g = crea('g', {}, capa), id = unico('lente'); circulo(crea('clipPath', { id }, g), 0, 0, R); circulo(g, 0, 0, R, 'tan-lente__fondo'); const dentro = crea('g', { 'clip-path': `url(#${id})` }, g), borde = circulo(g, 0, 0, R, 'tan-lente');
  return { g, dentro, pinta(u, [x0, y0, ra], [x1, y1], aqui) { const si = u > 0, k = va(u, .25, 1.35), x = aqui ? x1 : mezcla(x0, x1, k), y = aqui ? y1 : mezcla(y0, y1, k), s = mezcla(ra / R, 1, k); [cono, aro, g].forEach(q => ver(q, si)); if (!si) return; pon(g, { transform: `translate(${r1(x)} ${r1(y)}) scale(${s.toFixed(3)})` }); borde.style.strokeWidth = r2(2.4 / s); pon(aro, { cx: r1(x0), cy: r1(y0), r: r1(ra * va(u, 0, .25)) }); pon(cono, { d: tangentes([x, y, R * s], [x0, y0, ra]) }); tinte(cono, aqui ? va(u, 1, 1.4) : va(u, .4, .9)); } };
}

/* ---------- 2 · El destello ---------- */
/* Un foco de flash lleva magnesio y oxígeno adentro, cerrado. Al disparar: 2Mg + O₂ → 2MgO; no entra ni sale nada. En las lentes, los mismos
   ocho átomos: los del metal, a 3.2 Å; los del óxido, a 2.1 Å. Aquí cada uno mide casi la mitad de esa distancia. */
const FOCO = [425, 1497], RF = { Mg: 1, O: .84 };   // lo que mide el dibujo del foco; los radios, en ångströms
const DE = {
  tele: { caja: [0, 0, 988, 412], x: 494, y: 30, m: { w: 88, a: 146, c: 238, h: 346, num: 0 }, alto: 178, L: [[119, 166], [869, 166]], R: 117, k: 22.4, dice: [[345, 320], [643, 320]], pie: [[119, 324], [869, 324]], fin: [494, 407] },
  cel: { caja: [0, 0, 560, 800], x: 280, y: 30, m: { w: 92, a: 142, c: 236, h: 356, num: 0 }, alto: 178, L: [[138, 548], [422, 548]], aqui: true, R: 124, k: 23.6, dice: [[136, 324], [424, 324]], pie: [[138, 714], [422, 714]], fin: [280, 778] }
};
const destello = pasos(2, {
  caja: modo => elige(DE, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(DE, modo), tele = modo === 'tele', hora = reloj(modo, [2.2, 5.4]), alPaso = conPasos(svg, [2.4, 2]), B = balanza(capa, o.x, o.y, o.m), alto = o.alto, an = alto * FOCO[0] / FOCO[1], { k } = o; B.pone(0);
    const foco = (n, s) => { const [x, y] = B.sitio(s); return img(B.fichas, n, x - an / 2, y - alto, an, alto); }, id = unico('luz'), gr = crea('radialGradient', { id }, capa); [[0, 1], [.24, .96], [.55, .4], [1, 0]].forEach(([a, b]) => crea('stop', { offset: a, 'stop-color': '#fffdf4', 'stop-opacity': b }, gr));
    foco('tanteo-flash-nuevo', -1); const antes = foco('tanteo-flash-nuevo', 1), despues = foco('tanteo-flash-usado', 1), cx = i => o.x + B.sitio(i ? 1 : -1)[0], cy = o.y + B.sitio(1)[1] - alto * .6; letra(capa, ...o.dice[0], 'sin usar', 'tan-28 tan-fina'); const dos = relevo(capa, ...o.dice[1], [[['sin usar']], [['usado']]], 'tan-28 tan-fina');
    const L = [0, 1].map(() => lente(capa, o.R)), pone = (p, q, x, y) => { const g = atomo(p, q, RF[q] * k); lleva(g, x, y); return g; }; [[-2.4, 1.39], [.8, 1.39], [-.8, -1.39], [2.4, -1.39]].forEach(([a, b]) => pone(L[0].dentro, 'Mg', a * k, b * k));
    const OO = [[-1.15, -3.5], [1.15, 3.5]].map(([a, b]) => { const g = crea('g', {}, L[0].dentro), n = FORMA.O2.map(([q, x]) => pone(g, q, x * k, 0)); return { g, n, a: a * k, b: b * k }; }); [0, 1].forEach(j => [0, 1, 2, 3].forEach(i => pone(L[1].dentro, (i + j) % 2 ? 'O' : 'Mg', (i - 1.5) * 2.1 * k, (j - .5) * 2.1 * k)));
    const cu = o.pie.map(q => uno(capa, ...q, '4 Mg y 4 O', 'tan-30')), fin = uno(capa, ...o.fin, modo === 'cel' ? 'Los mismos átomos: la misma masa' : 'Los mismos átomos, en otro acomodo: la misma masa', modo === 'cel' ? 'tan-30' : 'tan-34'), blanco = tele ? recta(capa, -900, -700, 2800, 1900, 'tan-blanco') : null, luz = circulo(capa, 0, 0, 1, 'tan-luz', { fill: `url(#${id})` }); repite(capa, svg, o.caja, tele);
    return { empieza: alPaso, pinta(e) {   // la luz dura un instante: sube en menos de una décima y se apaga en un segundo
      const u = hora(e, 0), v = hora(e, 1), g = u > .5 ? Math.exp(-(u - .5) * 2.4) * (1 - entre(u, 1.8, 2.2)) : 0, sube = entre(u, .42, .5); ver(luz, u > .42 && g + sube * (u < .5) > .01); pon(luz, { transform: `translate(${r1(cx(1))} ${r1(cy)}) scale(${r1(mezcla(40, tele ? 420 : 168, sube) * (.7 + .3 * g))})` }); tinte(luz, u < .5 ? sube : g); if (blanco) tinte(blanco, u < .42 ? 0 : u < .5 ? .7 * sube : u < 2 ? .7 * Math.exp(-(u - .5) * 5) : 0);
      tinte(antes, u > .48 ? 0 : 1); tinte(despues, u > .48 ? 1 : 0); dos(va(u, 1.2, 1.7)); L.forEach((l, i) => l.pinta(v, [cx(i), cy, 19], o.L[i], o.aqui)); cu.forEach(t => t(va(v, 1.2, 1.7))); fin(va(v, 1.7, 2.3));
      if (v > 0) OO.forEach((q, i) => { const f = .2 * Math.sin(.7 * e.t + 2 * i); lleva(q.g, q.a + 2 * Math.sin(1.1 * e.t + i), q.b + 2 * Math.cos(.9 * e.t + 2 * i), f * 360 / TAU); q.n.forEach(t => pon(t.lastChild, { transform: `rotate(${r1(-f * 360 / TAU)})` })); });
    }, corre };
  }
});

/* ---------- 13 · De dónde salió la masa ---------- */
/* 27 g de magnesio que arden al aire dejan 45 g de óxido: lo que falta para que la balanza quede derecha es el oxígeno que tomó, 18 g. Las pesas,
   del mismo latón: su ancho va con la raíz cúbica de su masa. */
const PESAS = [10, 5, 2, 1], MUESTRA = { rollo: 184 / 460, oxido: 136 / 460, pesa: 468 / 220 };   // lo alto de cada dibujo, por cada punto de ancho
const MA = {
  tele: { caja: [0, 0, 988, 412], x: 494, y: 110, ec: [[494, 42]], s: 46, m: { w: 136, a: 190, c: 146, h: 302, num: 0 }, rollo: 104, oxido: 176, pesa: 50, dice: [[138, 371], [856, 371]] },
  cel: { caja: [0, 0, 560, 640], x: 280, y: 124, ec: [[280, 44]], s: 46, m: { w: 124, a: 146, c: 196, h: 400, num: 0 }, rollo: 94, oxido: 160, pesa: 46, dice: [[132, 580], [428, 580]] }
};
const masa = pasos(2, {
  caja: modo => elige(MA, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(MA, modo), hora = reloj(modo, [2.4, 8.6]), alPaso = conPasos(svg, [6, 1]), CO = [2, 1, 2], ec = ecuacion(capa, { I: ['Mg', 'O2'], D: ['MgO'] }, o.ec, o.s), B = balanza(capa, o.x, o.y, o.m), g = crea('g', {}, B.fichas), d = crea('g', {}, B.fichas), K = .0105; CO.forEach((c, i) => ec.pone(i, c)); ec.cierra(1, CO);
    const izq = -o.m.w + 10; img(g, 'tanteo-rollo', izq, -o.rollo * MUESTRA.rollo, o.rollo, o.rollo * MUESTRA.rollo); img(d, 'tanteo-oxido', -o.oxido / 2, -o.oxido * MUESTRA.oxido, o.oxido, o.oxido * MUESTRA.oxido); let x = izq + o.rollo + 5;
    const P = PESAS.map((n, i) => { const w = o.pesa * Math.cbrt(n / 10), h = w * MUESTRA.pesa, q = crea('g', {}, g); img(q, 'tanteo-pesa', -w / 2, -h, w, h); const t = letra(q, 0, -h * .25, n, 'tan-pesa'); t.style.fontSize = `${r1(w * .62)}px`; const p = { n, q, x: x + w / 2, t: .4 + 1.3 * i }; x += w + 3; return p; });
    const [a, b] = o.dice, dos = (q, s, t) => [uno(capa, q[0], q[1], s, 'tan-42'), uno(capa, q[0], q[1] + 38, t, 'tan-28 tan-fina')], solo = dos(a, '27 g', 'magnesio'), con2 = dos(a, '27 g + 18 g', 'magnesio + oxígeno'); dos(b, '45 g', 'óxido de magnesio'); repite(capa, svg, o.caja, modo === 'tele');
    return { empieza: alPaso, pinta(e) {
      const u = hora(e, 0), v = hora(e, 1); let q = 27 - 45, f = inclina(q, K); P.forEach(p => { const w = u - p.t - CAE; if (w > 0) { f += (inclina(q + p.n, K) - inclina(q, K)) * mece(w); q += p.n; } }); B.pone(f); lleva(g, ...B.sitio(-1)); lleva(d, ...B.sitio(1));
      P.forEach(p => { const w = u - p.t; tinte(p.q, entre(w, 0, .12)); lleva(p.q, p.x, w < CAE ? -46 * (1 - (clamp(w, 0, CAE) / CAE) ** 2) : 0); }); dicho(solo, 1 - va(v, 0, .3)); dicho(con2, va(v, .3, .8));
    }, corre };
  }
});

/* ---------- 12 · La balanza de átomos ---------- */
/* Para jugar: cada coeficiente sube y baja con su + y su −, y cada balanza contesta. Tocar otra vez la misma ecuación la empieza de nuevo. */
const ECUACIONES = [['Zinc', { I: ['Zn', 'HCl'], D: ['ZnCl2', 'H2'] }], ['Fosfato', { I: ['Ca(OH)2', 'H3PO4'], D: ['Ca3(PO4)2', 'H2O'] }], ['Metanol', { I: ['CH3OH', 'O2'], D: ['CO2', 'H2O'] }], ['Amoniaco', { I: ['NH3', 'O2'], D: ['NO', 'H2O'] }]], MAX = 9;
const PR = {
  tele: { caja: [0, 0, 988, 412], ec: [[494, 77]], s: [48, 42, 48, 48], y: 138, m: { w: 53, a: 62, c: 110, h: 218, num: 36, baja: 45, placa: 34 }, X: { 3: [[190, 0], [494, 0], [798, 0]], 4: FILA.map(x => [x, 0]) }, past: [[47, 388, 90], [173, 388, 130], [320, 388, 132], [478, 388, 152]], zona: 36, pista: [940, 388], pie: [986, 397, 'end'], r0: 14.5 },
  cel: { caja: [0, 0, 560, 1060], ec: [[280, 164], [280, 334]], s: [54, 48, 54, 54], y: 430, m: { w: 60, a: 73, c: 130, h: 268, num: 42, baja: 53, placa: 40 }, X: { 3: [[142, 0], [418, 0], [280, 300]], 4: [[142, 0], [418, 0], [142, 300], [418, 300]] }, past: [[52, 26, 90], [176, 26, 130], [321, 26, 132], [477, 26, 152]], zona: 56, pista: [280, 1030], pie: [280, 1039, 'middle'], r0: 15.5 }
};
const mcd = (a, b) => b ? mcd(b, a % b) : a;
const prueba = {
  inicio: { t: 0, ec: 0, c: [1, 1, 1, 1], de: [1, 1, 1, 1], h: -9, f0: null, pista: false },
  caja: modo => elige(PR, modo).caja,
  arma(capa, e0, modo, svg) {
    const o = elige(PR, modo); let M = null, hecha = -1;
    const quietos = (E, c) => elementos(E).map(q => { const [a, b] = cuantos(E, c, q); return inclina(a - b); }), ahora = e => { const F = quietos(ECUACIONES[e.ec][1], e.c); return e.f0 ? F.map((f, i) => f + (e.f0[i] - f) * (1 - mece(e.t - e.h - .3))) : F; };
    const mueve = (e, i, d) => { const v = clamp(e.c[i] + d, 1, MAX); return v === e.c[i] ? {} : { c: e.c.map((q, j) => j === i ? v : q), de: e.c, h: e.t - (sinMovimiento.matches ? 9 : 0), f0: ahora(e).map(f => +f.toFixed(4)), pista: false }; };
    const P = ECUACIONES.map(([n], i) => pastilla(capa, svg, ...o.past[i], 40, n, `Balancear: ${n.toLowerCase()}`, () => ({ ec: i, c: [1, 1, 1, 1], de: [1, 1, 1, 1], h: -9, f0: null, pista: false })));
    const zona = crea('g', {}, capa), ayuda = crea('g', {}, capa), pie = letra(capa, o.pie[0], o.pie[1], '', 'tan-28', o.pie[2]); pastilla(ayuda, svg, ...o.pista, 92, 40, 'Pista', 'Dame una pista', () => ({ pista: true }));
    function construye(k) {
      zona.replaceChildren(); hecha = k; const E = ECUACIONES[k][1], s = o.s[k], ec = ecuacion(zona, E, o.ec, s, { unos: true }), Q = elementos(E), X = o.X[Q.length], F = [...E.I, ...E.D];
      ec.S.forEach((q, i) => { q.mas = [[1, 'Sumar uno a '], [-1, 'Quitar uno a ']].map(([d, dice]) => { const g = crea('g', { transform: `translate(${r1(q.x)} ${r1(q.y - .36 * s - d * (.5 * s + 18))})`, class: 'tan-mas' }, zona); recta(g, -.6 * s, d > 0 ? 18 - o.zona : -18, 1.2 * s, o.zona, 'q-toca'); traza(g, d > 0 ? 'M-10 0H10M0 -10V10' : 'M-10 0H10', 'tan-mas__t'); boton(g, svg, dice + F[i], e => mueve(e, i, d)); g.addEventListener('keydown', ev => { const u = ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowDown' ? -1 : 0; if (!u) return; ev.preventDefault(); ev.stopPropagation(); svg.__pieza.va(mueve(svg.__pieza.estado(), i, u)); avisa(svg); }); return g; }); });
      M = { E, ec, n: F.length, B: Q.map((q, i) => ({ q, b: balanza(zona, X[i][0], o.y + X[i][1], o.m, q), F: [[], []] })) };
    }
    const acomodo = m => { const b = base(m); return { L: pila(b), r: Math.min(o.r0, (o.m.w - 4) / b) }; };
    return { pinta(e) {
      if (hecha !== e.ec) construye(e.ec); P.forEach((p, i) => p(i === e.ec)); const u = e.t - e.h, F = ahora(e), { E, ec, n } = M, faltan = [];
      for (let i = 0; i < n; i++) { ec.pone(i, e.c[i], e.de[i], entre(u, 0, .3)); ec.S[i].mas.forEach((g, j) => tinte(g, (j ? e.c[i] > 1 : e.c[i] < MAX) ? 1 : .25)); }
      M.B.forEach(({ b, q, F: L }, i) => {
        const N = cuantos(E, e.c, q), A = e.h < 0 ? N : cuantos(E, e.de, q), nu = acomodo(Math.max(...N)), vi = acomodo(Math.max(...A)); b.pone(clamp(F[i], -TOPE - .012, TOPE + .012)); if (N[0] !== N[1]) faltan.push([q, N]); tinte(b.bien, N[0] !== N[1] ? 0 : N.join() === A.join() && Math.abs(e.f0 ? e.f0[i] : 0) < .01 ? 1 : va(u, 1.5, 1.9));   // la que ni se movió conserva su palomita
        const otra = nu.L !== vi.L || nu.r !== vi.r, k = otra ? va(u, 0, .36) : 1, cero = otra ? .3 : 0;   // si la pila es otra, la de antes se apaga y se enciende la nueva: ninguna bolita cruza a otra
        [0, 1].forEach(l => {   // si hay una nueva, cae; si una sobra, se va
          b.dice(l, N[l]); const S = L[l], [x, y] = b.sitio(l ? 1 : -1), max = Math.max(N[l], A[l]); while (S.length < max) S.push(atomo(b.fichas, q, 10));
          S.forEach((g, j) => { const esta = j < N[l], estaba = j < A[l], w = u - cero - .04 * Math.min(8, j - A[l]); if (!esta && !estaba) return tinte(g, 0); const P = esta && (!estaba || k > .5) ? nu : vi, cae = !estaba && w < .34 ? -38 * (1 - (clamp(w, 0, .34) / .34) ** 2) : !esta ? -30 * va(u, 0, .35) : 0; tinte(g, !estaba ? entre(w, 0, .1) : !esta ? 1 - va(u, 0, .3) : otra ? Math.abs(1 - 2 * k) : 1); pon(g, { transform: `translate(${r2(x + P.L[j][0] * P.r)} ${r2(y + P.L[j][1] * P.r + cae)}) scale(${(P.r / 10).toFixed(3)})` }); });
        });
      });
      const d = e.c.slice(0, n).reduce(mcd, 0), lista = !faltan.length && d === 1, di = lista ? 'Balanceada' : !faltan.length ? `Divide todo entre ${d}` : e.pista ? `Sigue el ${faltan[0][0]}: ${faltan[0][1].join(' contra ')}` : ''; ver(ayuda, !di); tinte(pie, faltan.length ? 1 : va(u, 1.9, 2.3)); if (pie.__s2 !== di) { pie.__s2 = di; escribe(pie, di); }   // primero se enderezan; después se dice
    }, corre: (e, seg) => e.h < 0 || e.t - e.h > 5 ? null : { t: e.t + seg } };
  }
};

const PIEZAS = { destello, cuenta, parentesis, cambia, balanzas, orden, grupos, tantea, chicos, prueba, masa };
arranca(PIEZAS); alImprimir(PIEZAS);
