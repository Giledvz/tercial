/* moviles.js — lo que se explica moviéndolo.

   Un dibujo con una o más asas (los círculos huecos): al arrastrarlas cambia el dibujo y, en la misma pantalla,
   lo que vale cada cosa.
     <svg data-movil="onda" data-o='{"A":3,"B":2}' role="img" aria-label="…"></svg>
     <p>y = <span data-dice="formula"></span></p>
   Cada explicación es una entrada de MOVILES:
     inicio  cómo empieza (data-o lo cambia);
     plano   de su estado a un plano de figuras.js, o pinta(capa, estado, cambia, svg) si el dibujo es otro;
     asas    dónde va cada asa y a qué estado lleva moverla: mueve(estado, x, y) con el dedo, pasa(estado, d) con
             las flechas del teclado. Las dos regresan lo que cambia;
     dice    lo que se escribe en los [data-dice="…"] de la pantalla.
   El motor hace lo demás: redibuja, escribe, avisa al espejo y late el asa al llegar. Los valores a los que se
   puede llevar algo son los que se calculan a mano; en medio no se queda. */
import { asa, avisa, clamp, crea, dice, fraccion, frHtml, largos, menos, plano, pon, r2, refleja, rotulo } from './figuras.js?v=20261222-tele';

const PI = Math.PI, G = PI / 180;
const ent = (v, a, b) => clamp(Math.round(v), a, b);
const cada = (v, paso, a, b) => clamp(Math.round(v / paso) * paso, a, b);
const cerca = (v, lista) => lista.reduce((m, q) => Math.abs(v - q) < Math.abs(v - m) ? q : m, lista[0]);
const sig = (v, lista, d) => lista[clamp(lista.indexOf(cerca(v, lista)) + d, 0, lista.length - 1)];
const mcd = (a, b) => b ? mcd(b, a % b) : Math.abs(a);
const num = (v, d = 2) => menos(String(+v.toFixed(d)));
// una fracción simplificada, con su signo afuera; entera si se puede
const frac = (n, d) => { if (!n) return '0'; const g = mcd(n, d) || 1, s = n * d < 0 ? '−' : ''; n = Math.abs(n / g); d = Math.abs(d / g); return s + (d === 1 ? n : frHtml(n, d)); };
const radical = s => `<span class="fg-raiz">√<span>${s}</span></span>`;
// √n con lo que se puede sacar
const raizDe = n => { let a = 1, b = n; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { a = i; b = n / (i * i); break; } return b === 1 ? String(a) : (a === 1 ? '' : a) + radical(b); };
// un múltiplo de π: n/d de π
const pis = (n, d) => { if (!n) return '0'; const g = mcd(n, d) || 1, s = n * d < 0 ? '−' : ''; n = Math.abs(n / g); d = Math.abs(d / g); const a = (n === 1 ? '' : n) + 'π'; return s + (d === 1 ? a : frHtml(a, d)); };
// «+ 3», «− 3» o nada, para escribir una ecuación
const mas = (v, t = v => v) => v === 0 ? '' : ` ${v > 0 ? '+' : '−'} ${t(Math.abs(v))}`;
const ac = s => `<span class="fg-ac">${s}</span>`;
const pto = p => `(${num(p[0])}, ${num(p[1])})`;
// el coeficiente de una letra: 1x es x y −1x es −x
const coef = (n, d, letra) => { const v = frac(n, d); return v === '0' ? '' : v === '1' ? letra : v === '−1' ? '−' + letra : v + letra; };
const suma = (n, d) => { const v = frac(n, d); return v === '0' ? '' : v.startsWith('−') ? ' − ' + v.slice(1) : ' + ' + v; };
// y = mx + b, con m = n/d y b = p/q
const rectaDe = (n, d, p, q) => 'y = ' + ((coef(n, d, 'x') + suma(p, q)).replace(/^ \+ /, '').replace(/^ − /, '−') || '0');
// (x − 3), (x + 3) o x
const menosDe = (letra, v) => v === 0 ? letra : `${letra} ${v > 0 ? '−' : '+'} ${num(Math.abs(v))}`;
// el escalón entre dos puntos, siempre de izquierda a derecha
const escalon = (A, B) => { const [I, F] = A[0] <= B[0] ? [A, B] : [B, A]; return { I, F, dx: F[0] - I[0], dy: F[1] - I[1] }; };
// (x − 3)², (x + 3)² o x²; y x²/25 con su fracción
const cuad = (l, v) => v ? `(${l} ${v > 0 ? '−' : '+'} ${num(Math.abs(v))})²` : l + '²';
const entre = (l, v, d) => frHtml(cuad(l, v), ac(d));
// el término de primer grado y el número solo: − 6x, + 10y, + 18
const lin = (v, l) => v ? ` ${v > 0 ? '+' : '−'} ${Math.abs(v) === 1 && l ? '' : num(Math.abs(v))}${l}` : '';
const neg = v => v < 0 ? `(${num(v)})` : num(v);
const masmenos = v => v ? '±' + num(v) : '0';
// una regla con sus marcas, abajo del plano: para lo que cambia de valor en valor
const regla = (P, y, lista, nombre, X) => { const g = P.g, a = P.X(X(0)), b = P.X(X(lista.length - 1)), h = P.Y(y); crea('line', { class: 'fg-eje', x1: a, x2: b, y1: h, y2: h }, g); lista.forEach((t, i) => { const x = P.X(X(i)); crea('line', { class: 'fg-eje', x1: x, x2: x, y1: h - 7, y2: h + 7 }, g); if (Array.isArray(t)) fraccion(P.letras, x, h + 33, t[0], t[1], 'fg-t--num'); else rotulo(P.letras, x, h + 32, String(t), 'fg-t--num'); }); if (nombre) rotulo(P.letras, a - 20, h + 7, nombre, '', { 'text-anchor': 'end' }); };
// un polinomio: poli([1, 'x²'], [−2, 'x'], [−3, '']) es x² − 2x − 3; los medios van como fracción
const poli = (...ts) => { let t = ''; ts.forEach(([v, l]) => { if (!v) return; const a = frac(Math.round(Math.abs(v) * 2), 2), q = (a === '1' && l ? '' : a) + l; t += t ? ` ${v < 0 ? '−' : '+'} ${q}` : (v < 0 ? '−' : '') + q; }); return t || '0'; };
// un dibujo sin ejes: se mide en sus propias unidades
const lienzo = (capa, W, H) => { pon(capa.ownerSVGElement, { viewBox: `0 0 ${W} ${H}` }); const g = crea('g', {}, capa), letras = crea('g', {}, capa); return { X: x => x, Y: y => y, x: x => x, y: y => y, g, letras }; };
const caja = (p, x, y, w, h, c) => crea('rect', { x, y, width: w, height: h, class: 'fg-pieza' + (c ? ' fg-pieza--' + c : '') }, p);
const flecha = (p, a, b, y, c = '') => { const s = Math.sign(b - a); if (!s) return; crea('line', { class: 'fg-linea fg-linea--gruesa' + (c ? ' fg-linea--' + c : ''), x1: a, y1: y, x2: b - s * 9, y2: y }, p); crea('path', { class: 'fg-punta' + (c ? ' fg-punta--' + c : ''), d: `M${b} ${y}l${-s * 15} -8v16z` }, p); };
const EXP = { '-3': '⁻³', '-2': '⁻²', '-1': '⁻¹', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
const mueveA = (q, k, a, b, c, d) => ({ mueve: (e, x, y) => { const v = [ent(x, a, b), ent(y, c, d)]; return q(e, v) ? { [k]: v } : null; }, pasa: (e, s, t) => { const v = /Up|Down/.test(t) ? [e[k][0], ent(e[k][1] + s, c, d)] : [ent(e[k][0] + s, a, b), e[k][1]]; return q(e, v) ? { [k]: v } : null; }, en: e => e[k], dicho: e => pto(e[k]) });

// los lugares donde se detiene el lápiz de la elipse x²/25 + y²/16 = 1, y el punto de la hipérbola x²/9 − y²/16 = 1
const HILO = [5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5].map(x => [x, 4 * Math.sqrt(1 - x * x / 25)]).concat([-4, -3, -2, -1, 0, 1, 2, 3, 4].map(x => [x, -4 * Math.sqrt(1 - x * x / 25)]));
const RAMA = [7, 6, 5, 4, 3, 2.5, 2, 2.5, 3, 4, 5, 6, 7].map((d, i) => { const x = 3 * (d + 3) / 5; return [x, (i < 6 ? 1 : i > 6 ? -1 : 0) * 4 * Math.sqrt(Math.max(0, x * x / 9 - 1)), d]; });
const RAMAS = [...RAMA].reverse().concat(RAMA.map(([x, y, d]) => [-x, y, d]));
// 3x + 2 = x + 10, paso a paso: [x y unos de la izquierda, x y unos de la derecha]
const PASOS = [[[3, 2, 1, 10], 'inicio'], [[2, 2, 0, 10], '− x'], [[2, 0, 0, 8], '− 2'], [[1, 0, 0, 4], '÷ 2']];
const FAMILIA = [[-2, -2], [-1, -1], [0, 0], [.5, ['1', '2']], [1, 1], [2, 2]];

// funciones que se recorren: qué vale f en cada x que se puede tomar, y cómo se escribe la cuenta
const EVALUA = {
  recta: { curva: { poli: [1, 2] }, f: x => 2 * x + 1, xs: [-3, -2, -1, 0, 1, 2, 3], x: [-6, 7], y: [-6, 8], cuenta: x => `f(${num(x)}) = 2(${num(x)}) + 1 = ${ac(num(2 * x + 1))}` },
  cuadrada: { curva: { poli: [0, -3, 1] }, f: x => x * x - 3 * x, xs: [-2, -1, 0, 1, 2, 3, 4, 5], x: [-4, 7], y: [-3.4, 11.4], libre: true, alto: 380, rejaY: 1, pasoY: 2, cuenta: x => `f(${num(x)}) = ${neg(x)}² − 3(${num(x)})`, paso: x => `= ${x * x} ${3 * x > 0 ? '−' : '+'} ${Math.abs(3 * x)}`, da: x => `= ${ac(num(x * x - 3 * x))}` },
  raiz: { curva: { f: 'raiz', h: 3, de: [3, 13] }, f: x => x < 3 ? null : Math.sqrt(x - 3), xs: [0, 1, 2, 3, 4, 7, 12], x: [-1, 13], y: [-2, 6], cuenta: x => `f(${x}) = ${radical(`${x} − 3`)}`, paso: x => `= ${radical(num(x - 3))}`, da: x => x < 3 ? 'no existe' : `= ${ac(Math.sqrt(x - 3))}`, que: x => x < 3 ? `Queda un negativo adentro: ${x} no está en el dominio.` : x === 3 ? 'Aquí empieza el dominio: x ≥ 3.' : `Sí se puede: ${x} está en el dominio.` },
};
// los puntos de x² + y² = 25 que caen en la reja, en orden de vuelta
const VUELTA = [[5, 0], [4, 3], [3, 4], [0, 5], [-3, 4], [-4, 3], [-5, 0], [-4, -3], [-3, -4], [0, -5], [3, -4], [4, -3]];
const E = Math.E, HASTA = [1, 2, E, 3, 4, 5, 6], SENOS = [0, 2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24];
// sen y cos de los ángulos que se saben de memoria, en doceavos de π
const EXACTO = { 0: '0', 2: frHtml('1', '2'), 3: frHtml('√2', '2'), 4: frHtml('√3', '2'), 6: '1' };
const senoDe = i => { const k = ((i % 24) + 24) % 24, s = k > 12 ? -1 : 1, r = k > 12 ? k - 12 : k, q = r > 6 ? 12 - r : r; return (s < 0 && q ? '−' : '') + EXACTO[q]; };
const BASES = [.25, 1 / 3, .5, 1, 2, 3, 4], baseHtml = b => b < 1 ? frHtml(1, Math.round(1 / b)) : String(b);
const SUMA = '<span class="int"><span class="int__signo">∫</span></span>';
const integral = (a, b, t) => `<span class="int"><span class="int__signo">∫</span><span class="int__lim"><span class="int__b">${b}</span><span class="int__a">${a}</span></span></span>${t}`;

export const MOVILES = {
  /* Funciones trigonométricas: la primera cresta lleva la altura (A) y lo apretado (B). */
  onda: {
    inicio: { A: 3, B: 2 },
    plano: ({ A, B }) => ({ pi: .5, x: [0, 2], y: [-4.4, 5.6], alto: 340, rejaY: 1, pasoY: 2, margen: [30, 10, 20, 42],
      curvas: [{ f: 'sen', A, B, e: '' }], segmentos: [{ p: [.5 / B, 0, .5 / B, A], e: 'acento punteada' }],
      llaves: [{ x: [0, 2 / B], y: 4.55, t: '1 onda' }] }),
    asas: [{ nombre: 'La primera cresta', en: e => [PI * .5 / e.B, e.A], dicho: e => `amplitud ${e.A}, ${e.B} ondas`,
      mueve: (e, x, y) => ({ A: cada(y, .5, 1, 4), B: cerca(PI / 2 / Math.max(x, .1), [1, 2, 3, 4]) }),
      pasa: (e, d, k) => /Up|Down/.test(k) ? { A: clamp(e.A + d * .5, 1, 4) } : { B: ent(e.B - d, 1, 4) } }],
    dice: ({ A, B }) => ({ formula: `y = ${ac(A === 1 ? '' : num(A))} sen ${B === 1 ? '' : B}x`, amplitud: num(A), periodo: B === 1 ? '2π' : `${frHtml('2π', B)}${B % 2 ? '' : ' = ' + pis(2, B)}`,
      ondas: B === 1 ? 'Cabe 1 onda en 2π.' : `Caben ${B} ondas en 2π.` }),
  },

  /* Otras trigonométricas: dónde empieza la onda (desfase) y a qué altura va su centro. */
  desfase: {
    inicio: { c: 4, D: 0 },                                       // la onda empieza en c doceavos de π
    plano: ({ c, D }) => ({ pi: .5, x: [-1, 2.5], y: [-3.3, 3.3], alto: 320, rejaY: 1, pasoY: 1, margen: [24, 12, 16, 42],
      curvas: [{ f: 'sen', e: 'punteada' }, { f: 'sen', C: -c / 12, D, e: '' }], asintotas: D ? [{ y: D }] : [],
      segmentos: [...(c ? [{ p: [0, D, c / 12, D], e: 'acento' }] : []), ...(D ? [{ p: [0, 0, 0, D], e: 'acento' }] : [])], puntos: [{ p: [0, 0], e: 'hueco', r: 4 }] }),
    asas: [{ nombre: 'Donde empieza la onda', en: e => [e.c / 12 * PI, e.D],
      mueve: (e, x, y) => ({ c: cerca(x / PI * 12, [-12, -10, -9, -8, -6, -4, -3, -2, 0, 2, 3, 4, 6, 8, 9, 10, 12]), D: ent(y, -2, 2) }),
      pasa: (e, d, k) => /Up|Down/.test(k) ? { D: ent(e.D + d, -2, 2) } : { c: sig(e.c, [-12, -10, -9, -8, -6, -4, -3, -2, 0, 2, 3, 4, 6, 8, 9, 10, 12], d) } }],
    dice: ({ c, D }) => ({ formula: `y = sen${c ? `(x ${c > 0 ? '−' : '+'} ${ac(pis(Math.abs(c), 12))})` : ' x'}${D ? ` ${D > 0 ? '+' : '−'} ${ac(Math.abs(D))}` : ''}`,
      empieza: `x = ${pis(c, 12)}`,
      lado: c ? `${pis(Math.abs(c), 12)} a la ${c > 0 ? 'derecha' : 'izquierda'}` : 'sin recorrer', centro: `y = ${num(D)}` }),
  },

  /* Otras trigonométricas: la primera asíntota de tan(Bx), donde lo de adentro vale π/2. */
  tangenteB: {
    inicio: { B: 2 },
    plano: ({ B }) => ({ pi: .25, cadaPi: .5, x: [0, 2], y: [-3.6, 5], tope: 3.7, alto: 340, rejaY: 1, pasoY: 2, margen: [30, 14, 20, 42],
      curvas: [{ f: 'tan', B }], asintotas: Array.from({ length: 2 * B }, (_, i) => ({ x: (2 * i + 1) / 2 / B })).filter(a => a.x < 2),
      llaves: [{ x: [.5 / B, 1.5 / B], y: 4.1, t: B > 2 ? '' : '1 periodo' }], segmentos: [{ p: [0, 0, .5 / B, 0], e: 'acento' }] }),
    asas: [{ nombre: 'La primera asíntota', en: e => [PI / 2 / e.B, 0], dicho: e => `B vale ${e.B}`,
      mueve: (e, x) => ({ B: cerca(PI / 2 / Math.max(x, .1), [1, 2, 3, 4]) }), pasa: (e, d) => ({ B: ent(e.B - d, 1, 4) }) }],
    dice: ({ B }) => ({ formula: `y = tan ${B === 1 ? '' : ac(B)}x`, asintota: B === 1 ? `x = ${frHtml('π', '2')}` : `${B}x = ${frHtml('π', '2')} → x = ${pis(1, 2 * B)}`, periodo: pis(1, B) }),
  },

  /* La recta: el escalón de A a B. Su diagonal es la distancia; su mitad llega al punto medio; lo que sube entre lo
     que avanza es la pendiente; y con un cuarto de vuelta sale la perpendicular. */
  escalon: {
    inicio: { A: [1, 1], B: [5, 4], modo: 'pendiente' },
    plano: ({ A, B, modo }) => {
      const { I, F, dx, dy } = escalon(A, B), arr = dy >= 0, Q = [F[0], I[1]], nom = p => p === A ? 'A' : 'B', S = [], P = [], R = [], Z = [];
      const lados = (tx, ty, e1 = '', e2 = '') => { if (dx) S.push({ p: [...I, ...Q], e: e1, t: tx, d: arr ? 's' : 'n', sep: 8 }); if (dy) S.push({ p: [...Q, ...F], e: e2, t: ty, d: 'e' }); };
      P.push({ p: I, t: nom(I), d: !dx ? (arr ? 's' : 'n') : arr ? 'no' : 'so', e: 'hueco', r: .01, sep: 17 }, { p: F, t: nom(F), d: arr ? 'n' : 's', e: 'hueco', r: .01, sep: 17 });
      if (modo === 'distancia') { lados(num(dx), num(Math.abs(dy)), 'fina', 'fina'); S.push({ p: [...I, ...F], e: 'acento', t: 'd', d: dx ? (arr ? 'no' : 'so') : 'o' }); }
      if (modo === 'medio') { const M = [(I[0] + F[0]) / 2, (I[1] + F[1]) / 2]; S.push({ p: [...I, ...Q], e: 'punteada' }, { p: [...Q, ...F], e: 'punteada' }, { p: [...I, ...F], e: 'fina' }, { p: [I[0], I[1], M[0], I[1]], e: 'acento', t: dx ? num(dx / 2) : '', d: arr ? 's' : 'n', sep: 8 }, { p: [M[0], I[1], ...M], e: 'acento', t: dy ? num(Math.abs(dy) / 2) : '', d: 'e' }); P.push({ p: M, t: 'M', e: 'acento', d: arr ? 'no' : 'so' }); }
      if (modo === 'pendiente') { R.push({ por: [A, B], e: 'fina' }); Z.push({ puntos: [I, Q, F] }); lados(`avanza ${num(dx)}`, `${arr ? 'sube' : 'baja'} ${num(Math.abs(dy))}`, '', 'acento'); }
      if (modo === 'perp') { const V = [I[0] - dy, I[1] + dx], W = [I[0], I[1] + dx]; R.push({ por: [A, B], e: 'fina' }, { por: [I, V], e: 'acento fina' }); lados(num(dx), num(Math.abs(dy)), 'punteada', 'punteada'); S.push({ p: [...I, ...W], e: 'acento', t: num(dx), d: arr ? 'e' : 'o' }, { p: [...W, ...V], e: 'acento', t: dy ? num(Math.abs(dy)) : '', d: 'n' }); }
      return { x: modo === 'perp' ? [-5, 8] : [-2, 9], y: modo === 'perp' ? [-3, 9] : [-2, 8], segmentos: S, puntos: P, rectas: R, zonas: Z, rectos: modo === 'distancia' && dx && dy ? [[Q[0], Q[1], [-1, 0], [0, arr ? 1 : -1]]] : modo === 'perp' ? [[I[0], I[1], [dx, dy], [-dy, dx]]] : [] };
    },
    asas: [{ nombre: 'El punto A', ...mueveA((e, v) => String(v) !== String(e.B) && (e.modo !== 'perp' || (v[0] <= e.B[0] - 2 && v[1] >= 0 && v[1] <= 2 && v[0] >= 0)), 'A', -1, 7, -1, 6) }, { nombre: 'El punto B', ...mueveA((e, v) => String(v) !== String(e.A) && (e.modo !== 'perp' || (v[0] >= e.A[0] + 2 && v[0] - e.A[0] <= 6)), 'B', -1, 7, -1, 6) }],
    dice: ({ A, B }) => { const { dx, dy } = escalon(A, B), n = dx * dx + dy * dy, m = dx ? frac(dy, dx) : 'no existe', pe = !dx ? '0' : dy ? frac(-dx, dy) : 'no existe';
      return { A: `A${pto(A)}`, B: `B${pto(B)}`, puntos: `A${pto(A)} y B${pto(B)}`, d: `d = ${radical(`${num(dx)}² + ${num(Math.abs(dy))}²`)} = ${ac(raizDe(n))}`, M: `M = ${ac(`(${num((A[0] + B[0]) / 2)}, ${num((A[1] + B[1]) / 2)})`)}`,
        m: dx ? `m = ${ac(m)}` : 'no existe', dicem: !dx ? 'Es vertical: no avanza, y entre 0 no se divide.' : dy > 0 ? 'La recta sube: pendiente positiva.' : dy < 0 ? 'La recta baja: pendiente negativa.' : 'Es horizontal: no sube ni baja.',
        m1: dx ? m : 'no existe', m2: ac(pe), producto: dx && dy ? `${m} · ${pe[0] === '−' ? `(${pe})` : pe} = −1` : 'no hay' }; },
  },

  /* La recta: el ángulo de inclinación y su tangente. */
  inclinacion: {
    inicio: { t: 45 },
    plano: ({ t }) => ({ x: [-5, 5], y: [-1.4, 5.4], numeros: false, segmentos: [{ p: [-4.6 * Math.cos(t * G) * (t === 0 ? 1 : .24), -4.6 * Math.sin(t * G) * .24, 5 * Math.cos(t * G), 5 * Math.sin(t * G)], e: '' }], arcos: t ? [{ en: [0, 0], de: 0, a: t, r: 46, t: t + '°', e: 'acento', sep: 24 }] : [] }),
    asas: [{ nombre: 'La recta que se inclina', en: e => [4.4 * Math.cos(e.t * G), 4.4 * Math.sin(e.t * G)], dicho: e => e.t + ' grados',
      mueve: (e, x, y) => ({ t: cerca(y < 0 ? (x < 0 ? 150 : 0) : Math.atan2(y, x) / G, [0, 30, 45, 60, 90, 120, 135, 150]) }), pasa: (e, d) => ({ t: sig(e.t, [0, 30, 45, 60, 90, 120, 135, 150], d) }) }],
    dice: ({ t }) => ({ angulo: `θ = ${t}°`, m: t === 90 ? 'no existe' : `m = tan ${t}° = ${ac({ 0: '0', 30: frHtml('√3', '3'), 45: '1', 60: '√3', 120: '−√3', 135: '−1', 150: '−' + frHtml('√3', '3') }[t])}`, dicem: t === 0 ? 'Horizontal: pendiente 0.' : t === 90 ? 'Vertical: no tiene pendiente.' : t < 90 ? 'Menos de 90°: la recta sube.' : 'Más de 90°: la recta baja.' }),
  },

  /* La recta: un punto y la pendiente bastan. k es lo que sube al avanzar 2. */
  puntoPendiente: {
    inicio: { P: [1, 2], k: 1 },
    plano: ({ P, k }) => ({ x: [-4, 8], y: [-4, 7], rectas: [{ m: k / 2, b: P[1] - k / 2 * P[0], e: 'fina' }],
      segmentos: [{ p: [P[0], P[1], P[0] + 2, P[1]], t: '2', d: k >= 0 ? 's' : 'n', sep: 8 }, ...(k ? [{ p: [P[0] + 2, P[1], P[0] + 2, P[1] + k], e: 'acento', t: num(Math.abs(k)), d: 'e' }] : [])], puntos: [{ p: P, t: pto(P), d: k >= 0 ? 'no' : 'so', e: 'hueco', r: .01, sep: 17 }] }),
    asas: [{ nombre: 'El punto', ...mueveA(() => true, 'P', -2, 5, -2, 5) }, { nombre: 'La pendiente', en: e => [e.P[0] + 2, clamp(e.P[1] + e.k, -4, 7)], r: 9, mueve: (e, x, y) => ({ k: ent(y - e.P[1], Math.max(-4, -4 - e.P[1]), Math.min(4, 7 - e.P[1])) }), pasa: (e, d) => ({ k: ent(e.k + d, Math.max(-4, -4 - e.P[1]), Math.min(4, 7 - e.P[1])) }) }],
    dice: ({ P: [x, y], k }) => ({ punto: `(${num(x)}, ${num(y)})`, m: `m = ${ac(frac(k, 2))}`, forma: `${menosDe('y', y)} = ${x || k % 2 || Math.abs(k) !== 2 ? ac(frac(k, 2)) : k < 0 ? '−' : ''}${k ? `(${menosDe('x', x)})`.replace(/^\(x\)$/, 'x') : ''}`.replace(/= <span class="fg-ac">0<\/span>$/, '= 0'), recta: rectaDe(k, 2, 2 * y - k * x, 2) }),
  },

  /* Razones trigonométricas: la punta del triángulo se aleja sin que cambien las razones; si se abre, cambian. */
  razones: {
    inicio: { H: 8, t: 35 },
    plano: ({ H, t }) => { const x = H * Math.cos(t * G), y = H * Math.sin(t * G);
      return { x: [0, 10.4], y: [0, 9.6], numeros: false, reja: 1, margen: [14, 10, 30, 30],
        zonas: [{ puntos: [[0, 0], [x, 0], [x, y]] }],
        segmentos: [{ p: [0, 0, 11 * Math.cos(t * G), 11 * Math.sin(t * G)], e: 'punteada' }, { p: [0, 0, x, 0], t: 'CA', d: 's', sep: 12 }, { p: [0, 0, x, y], t: 'H', d: 'no', sep: 7 }, { p: [x, 0, x, y], e: 'acento', t: 'CO', d: 'e' }],
        rectos: [[x, 0, [-1, 0], [0, 1]]], arcos: [{ en: [0, 0], de: 0, a: t, r: 40, t: t + '°', sep: t < 25 ? 44 : 28 }] }; },
    asas: [{ nombre: 'La punta del triángulo', en: e => [e.H * Math.cos(e.t * G), e.H * Math.sin(e.t * G)], dicho: e => `${e.t} grados, hipotenusa ${e.H}`,
      mueve: (e, x, y) => ({ H: ent(Math.hypot(x, y), 5, 10), t: cada(Math.atan2(y, x) / G, 5, 20, 60) }),
      pasa: (e, d, k) => /Up|Down/.test(k) ? { t: clamp(e.t + d * 5, 20, 60) } : { H: ent(e.H + d, 5, 10) } }],
    dice: ({ H, t }) => { const co = H * Math.sin(t * G), ca = H * Math.cos(t * G), f = (a, b, v) => `${frHtml(num(a), num(b))} ${Math.abs(v - v.toFixed(2)) < 1e-9 ? '=' : '≈'} ${ac(v.toFixed(2))}`;
      return { sen: f(co, H, Math.sin(t * G)), cos: f(ca, H, Math.cos(t * G)), tan: f(co, ca, Math.tan(t * G)), angulo: t + '°' }; },
  },

  /* Circunferencia: el centro y el radio dicen la ecuación, y la ecuación los dice a ellos. */
  circulo: {
    inicio: { C: [3, 2], r: 3 },
    plano: ({ C: [h, k], r }) => ({ x: [-5, 7], y: [-6, 6], curvas: [{ circulo: [h, k, r] }], segmentos: [{ p: [h, k, h + r, k], e: 'acento', t: 'r', d: 's', sep: 8 }], puntos: [{ p: [h, k], t: 'C', d: 'no', e: 'hueco', r: .01, sep: 14 }] }),
    asas: [{ nombre: 'El centro', ...mueveA(() => true, 'C', -1, 3, -2, 2) },
      { nombre: 'El radio', r: 9, en: e => [e.C[0] + e.r, e.C[1]], dicho: e => 'radio ' + e.r, mueve: (e, x, y) => ({ r: ent(Math.hypot(x - e.C[0], y - e.C[1]), 2, 4) }), pasa: (e, d) => ({ r: ent(e.r + d, 2, 4) }) }],
    dice: ({ C: [h, k], r }) => { const F = h * h + k * k - r * r;
      return { centro: `C(${ac(num(h))}, ${ac(num(k))})`, radio: `r = ${ac(r)}`, ordinaria: `${cuad('x', h)} + ${cuad('y', k)} = ${r * r}`, r2: `r² = ${r * r}`,
        general: `x² + y²${lin(-2 * h, 'x')}${lin(-2 * k, 'y')}${lin(F, '')} = 0`, mitades: `D = ${num(-2 * h)}, E = ${num(-2 * k)}` }; },
  },

  /* Circunferencia: ¿el punto queda dentro, sobre o fuera? Centro (1, −2), radio 5. */
  dentro: {
    inicio: { P: [4, 2] },
    plano: ({ P }) => ({ x: [-6, 8], y: [-8, 5], curvas: [{ circulo: [1, -2, 5] }], segmentos: [{ p: [1, -2, ...P], e: 'acento', t: P[0] === 1 && P[1] === -2 ? '' : 'd', d: (P[0] - 1) * (P[1] + 2) >= 0 ? 'no' : 'ne', sep: 7 }], puntos: [{ p: [1, -2], t: 'C', d: 's' }] }),
    asas: [{ nombre: 'El punto', ...mueveA(() => true, 'P', -5, 7, -7, 4) }],
    dice: ({ P: [x, y] }) => { const a = (x - 1) ** 2, b = (y + 2) ** 2, s = a + b;
      return { punto: pto([x, y]), sustituye: `(${num(x)} − 1)² + (${num(y)} + 2)²`, suma: `${a} + ${b} = ${ac(s)}`, veredicto: `${s} ${s < 25 ? '&lt;' : s > 25 ? '&gt;' : '='} 25: ${ac(s < 25 ? 'dentro' : s > 25 ? 'fuera' : 'sobre ella')}` }; },
  },

  /* Parábola: cada punto, a la misma distancia del foco y de la directriz; y el foco dice hacia dónde abre. */
  parabola: {
    inicio: { V: [0, 0], p: 2, eje: 'y', q: 4, modo: 'foco' },
    plano: ({ V: [h, k], p, eje, q, modo }) => {
      const c = 1 / (4 * p), F = eje === 'y' ? [h, k + p] : [h + p, k], lejos = modo === 'vertice', Q = eje === 'y' ? [h + q, k + c * q * q] : [h + c * q * q, k + q], D = eje === 'y' ? [Q[0], k - p] : [h - p, Q[1]];
      const curva = eje === 'y' ? { poli: [c * h * h + k, -2 * c * h, c] } : { deY: { poli: [c * k * k + h, -2 * c * k, c] } }, dd = num(Math.abs(c * q * q) + Math.abs(p));
      return { x: lejos ? [-8, 8] : modo === 'distancia' ? [-7, 7] : [-7, 7], y: lejos ? [-6, 8] : modo === 'distancia' ? [-3, 8] : [-6, 6], curvas: [curva], asintotas: [eje === 'y' ? { y: k - p } : { x: h - p }],
        segmentos: modo === 'distancia' ? [{ p: [...Q, ...F], e: 'acento', t: q ? dd : '', d: q > 0 ? 'n' : 'n', sep: 8 }, { p: [...Q, ...D], e: 'acento', t: dd, d: q >= 0 ? 'e' : 'o' }] : [{ p: [h, k, ...F], e: 'acento', t: 'p', d: eje === 'y' ? 'e' : 'n' }],
        puntos: [...(modo === 'distancia' ? [{ p: F, t: 'F', d: q > 0 ? 'o' : 'e' }] : [{ p: F, t: 'F', d: eje === 'y' ? (p > 0 ? 'n' : 's') : p > 0 ? 'e' : 'o', r: .01, e: 'hueco', sep: 15 }]), { p: [h, k], t: modo === 'distancia' ? '' : 'V', d: eje === 'y' ? (p > 0 ? 'so' : 'no') : p > 0 ? 'no' : 'ne', ...(lejos ? { r: .01, e: 'hueco', sep: 15 } : {}) }],
        notas: [{ p: eje === 'y' ? [lejos ? 7.9 : 6.9, k - p + (p > 0 ? -.55 : .55)] : [h - p + (p > 0 ? -.3 : .3), lejos ? -5.4 : -5.4], t: 'directriz', a: eje === 'y' ? 'end' : p > 0 ? 'end' : 'start', c: 'fg-t--tenue' }] }; },
    asas: [
      { nombre: 'El vértice', en: e => e.modo === 'vertice' ? e.V : null, dicho: e => pto(e.V), mueve: (e, x, y) => ({ V: [ent(x, -3, 3), ent(y, -2, 4)] }), pasa: (e, d, t) => e.modo !== 'vertice' ? null : ({ V: /Up|Down/.test(t) ? [e.V[0], ent(e.V[1] + d, -2, 4)] : [ent(e.V[0] + d, -3, 3), e.V[1]] }) },
      { nombre: 'El foco', en: e => e.modo === 'distancia' ? null : e.eje === 'y' ? [e.V[0], e.V[1] + e.p] : [e.V[0] + e.p, e.V[1]], dicho: e => `p vale ${num(e.p)}`,
        mueve: (e, x, y) => { const a = x - e.V[0], b = y - e.V[1], ej = Math.abs(a) > Math.abs(b) ? 'x' : 'y', v = ent(ej === 'x' ? a : b, -3, 3); return v ? { eje: ej, p: v } : null; },
        pasa: (e, d, t) => { if (e.modo === 'distancia') return null; const ej = /Up|Down/.test(t) ? 'y' : 'x'; if (ej !== e.eje) return { eje: ej, p: d * Math.abs(e.p) }; const v = ent(e.p + d, -3, 3) || d; return { p: v }; } },
      { nombre: 'El punto de la parábola', en: e => e.modo === 'distancia' ? [e.V[0] + e.q, e.V[1] + e.q * e.q / 4 / e.p] : null, dicho: e => `x vale ${num(e.q)}`, mueve: (e, x) => ({ q: cada(x, 2, -6, 6) }), pasa: (e, d) => e.modo === 'distancia' ? { q: clamp(e.q + 2 * d, -6, 6) } : null }],
    dice: ({ V: [h, k], p, eje, q, modo }) => { const y = eje === 'y', F = y ? [h, k + p] : [h + p, k], dd = num(q * q / 4 / Math.abs(p) + Math.abs(p)), der = y ? (k ? `(y ${k > 0 ? '−' : '+'} ${Math.abs(k)})` : 'y') : (h ? `(x ${h > 0 ? '−' : '+'} ${Math.abs(h)})` : 'x');
      return { d: ac(dd), alfoco: `d = ${ac(dd)}`, ecuacion: `${y ? cuad('x', h) : cuad('y', k)} = ${ac(num(4 * p))}${der}`, foco: `F${pto(F)}`, vertice: `V${pto([h, k])}`, directriz: y ? `y = ${num(k - p)}` : `x = ${num(h - p)}`, cuatro: `4p = ${num(4 * p)}`, p: `p = ${num(p)}`,
        abre: y ? (p > 0 ? 'p positivo: abre hacia arriba.' : 'p negativo: abre hacia abajo.') : p > 0 ? 'p positivo: abre a la derecha.' : 'p negativo: abre a la izquierda.' }; },
  },

  /* Elipse: el hilo de los dos clavos. x²/25 + y²/16 = 1, con los focos en (±3, 0). */
  hilo: {
    inicio: { j: 3 },
    plano: ({ j }) => { const [x, y] = HILO[j]; return { x: [-6, 6], y: [-5, 6], curvas: [{ elipse: [0, 0, 5, 4] }],
      segmentos: [{ p: [-3, 0, x, y], e: 'acento', t: num(5 + .6 * x, 1), d: y >= 0 ? 'no' : 'so', sep: 5 }, { p: [3, 0, x, y], e: '', t: num(5 - .6 * x, 1), d: y >= 0 ? 'ne' : 'se', sep: 5 }],
      puntos: [{ p: [-3, 0], t: 'F_1', d: y >= 0 ? 's' : 'n' }, { p: [3, 0], t: 'F_2', d: y >= 0 ? 's' : 'n' }] }; },
    asas: [{ nombre: 'El lápiz', en: e => HILO[e.j], dicho: e => 'punto ' + pto(HILO[e.j].map(v => r2(v))), mueve: (e, x, y) => ({ j: HILO.reduce((m, p, i) => Math.hypot(p[0] - x, p[1] - y) < Math.hypot(HILO[m][0] - x, HILO[m][1] - y) ? i : m, 0) }), pasa: (e, d) => ({ j: (e.j + d + HILO.length) % HILO.length }) }],
    dice: ({ j }) => { const x = HILO[j][0]; return { suma: `${ac(num(5 + .6 * x, 1))} + ${num(5 - .6 * x, 1)} = 10` }; },
  },

  /* Elipse: los dos denominadores son los cuadrados de los semiejes; el mayor manda. */
  cajaElipse: {
    inicio: { C: [0, 0], m: 5, n: 3, centro: false },
    plano: ({ C: [h, k], m, n, centro }) => { const hz = m >= n, a = Math.max(m, n), b = Math.min(m, n), c = Math.sqrt(a * a - b * b), g = q => hz ? [h + q, k] : [h, k + q];
      return { x: centro ? [-7, 9] : [-7, 7], y: centro ? [-6, 8] : [-6, 7], curvas: [{ elipse: [h, k, m, n] }],
        segmentos: [{ p: [h, k, h + m, k], e: hz ? 'fina' : 'fina', t: hz ? 'a' : 'b', d: 's', sep: 7 }, { p: [h, k, h, k + n], e: 'fina', t: hz ? 'b' : 'a', d: 'o' }],
        puntos: [...(c ? [{ p: g(c), t: 'F', e: 'acento', d: hz ? 'n' : 'e' }, { p: g(-c), t: 'F', e: 'acento', d: hz ? 'n' : 'e' }] : []), centro ? { p: [h, k], t: 'C', d: 'so', e: 'hueco', r: .01, sep: 13 } : { p: [0, 0], r: 4 }] }; },
    asas: [
      { nombre: 'El centro', en: e => e.centro ? e.C : null, dicho: e => pto(e.C), mueve: (e, x, y) => ({ C: [ent(x, -2, 3), ent(y, -1, 3)] }), pasa: (e, d, t) => e.centro ? { C: /Up|Down/.test(t) ? [e.C[0], ent(e.C[1] + d, -1, 3)] : [ent(e.C[0] + d, -2, 3), e.C[1]] } : null },
      { nombre: 'Lo que mide bajo la x', en: e => [e.C[0] + e.m, e.C[1]], dicho: e => String(e.m), r: 10, mueve: (e, x) => ({ m: ent(x - e.C[0], 2, e.centro ? 5 : 6) }), pasa: (e, d) => ({ m: ent(e.m + d, 2, e.centro ? 5 : 6) }) },
      { nombre: 'Lo que mide bajo la y', en: e => [e.C[0], e.C[1] + e.n], dicho: e => String(e.n), r: 10, mueve: (e, x, y) => ({ n: ent(y - e.C[1], 2, e.centro ? 4 : 6) }), pasa: (e, d) => ({ n: ent(e.n + d, 2, e.centro ? 4 : 6) }) }],
    dice: ({ C: [h, k], m, n }) => { const hz = m > n, a = Math.max(m, n), b = Math.min(m, n), c2 = a * a - b * b, c = raizDe(c2);
      return { ecuacion: `${entre('x', h, m * m)} + ${entre('y', k, n * n)} = 1`, ab: `a = ${a}, b = ${b}`, c2: `c² = ${a * a} − ${b * b} = ${c2}`, c: `c = ${ac(c)}`, centro: `C${pto([h, k])}`,
        cual: m === n ? 'Iguales: es una circunferencia.' : hz ? 'El mayor va bajo la x: es horizontal.' : 'El mayor va bajo la y: es vertical.', e: c2 ? `e = ${/raiz/.test(c) ? frHtml(c, a) : frac(+c, a)}${/raiz/.test(c) ? ` ≈ ${(Math.sqrt(c2) / a).toFixed(2)}` : ` = ${num(Math.sqrt(c2) / a)}`}` : 'e = 0',
        forma: !c2 ? 'e = 0: es una circunferencia.' : Math.sqrt(c2) / a < .45 ? 'Cerca de 0: casi redonda.' : Math.sqrt(c2) / a < .8 ? 'Ni cerca de 0 ni de 1: un poco aplastada.' : 'Cerca de 1: muy aplastada.' }; },
  },

  /* Hipérbola: lejano menos cercano. x²/9 − y²/16 = 1, con los focos en (±5, 0). */
  diferencia: {
    inicio: { j: 10 },
    plano: ({ j }) => { const [x, y, d] = RAMAS[j], der = x > 0, l = d + 6; return { x: [-8, 8], y: [-7, 7], curvas: [{ hiperbola: [0, 0, 3, 4, 'x'] }],
      segmentos: [{ p: [-5, 0, x, y], e: der ? 'acento' : '', t: num(der ? l : d), d: der ? (y >= 0 ? 'no' : 'so') : y >= 0 ? 'o' : 'o', sep: 6 }, { p: [5, 0, x, y], e: der ? '' : 'acento', t: num(der ? d : l), d: der ? 'e' : y >= 0 ? 'ne' : 'se', sep: 6 }],
      puntos: [{ p: [-5, 0], t: 'F_1', d: y >= 0 ? 's' : 'n' }, { p: [5, 0], t: 'F_2', d: y >= 0 ? 's' : 'n' }] }; },
    asas: [{ nombre: 'El punto de la hipérbola', en: e => RAMAS[e.j], dicho: e => 'punto ' + (e.j + 1), mueve: (e, x, y) => ({ j: RAMAS.reduce((m, p, i) => Math.hypot(p[0] - x, p[1] - y) < Math.hypot(RAMAS[m][0] - x, RAMAS[m][1] - y) ? i : m, 0) }), pasa: (e, d) => ({ j: ent(e.j + d, 0, RAMAS.length - 1) }) }],
    dice: ({ j }) => { const d = RAMAS[j][2]; return { resta: `${ac(num(d + 6))} − ${num(d)} = 6` }; },
  },

  /* Hipérbola: el rectángulo de sus denominadores da las asíntotas y los focos; el término positivo, hacia dónde abre. */
  cajaHiperbola: {
    inicio: { m: 3, n: 2, eje: 'x' },
    plano: ({ m, n, eje }) => { const hz = eje === 'x', c = Math.hypot(m, n), g = q => hz ? [q, 0] : [0, q];
      return { x: [-8, 8], y: [-7, 7], curvas: [{ hiperbola: [0, 0, hz ? m : n, hz ? n : m, eje] }], rectas: [{ m: n / m, b: 0, e: 'punteada' }, { m: -n / m, b: 0, e: 'punteada' }], zonas: [{ puntos: [[-m, -n], [m, -n], [m, n], [-m, n]] }],
        segmentos: [{ p: [0, 0, m, n], e: 'acento', t: 'c', d: 'no', sep: 6 }], puntos: [{ p: g(c), t: 'F', e: 'acento', d: hz ? 's' : 'e' }, { p: g(-c), t: 'F', e: 'acento', d: hz ? 's' : 'e' }, { p: hz ? [-m, 0] : [0, -n], t: 'V', d: hz ? 'ne' : 'ne' }] }; },
    asas: [
      { nombre: 'La esquina del rectángulo', en: e => [e.m, e.n], dicho: e => `${e.m} por ${e.n}`, r: 10, mueve: (e, x, y) => ({ m: ent(x, 2, 4), n: ent(y, 2, 4) }), pasa: (e, d, t) => /Up|Down/.test(t) ? { n: ent(e.n + d, 2, 4) } : { m: ent(e.m + d, 2, 4) } },
      { nombre: 'El vértice', en: e => e.eje === 'x' ? [e.m, 0] : [0, e.n], dicho: e => e.eje === 'x' ? 'horizontal' : 'vertical', r: 10, mueve: (e, x, y) => ({ eje: Math.abs(y) > Math.abs(x) ? 'y' : 'x' }), pasa: (e, d, t) => ({ eje: /Up|Down/.test(t) ? 'y' : 'x' }) }],
    dice: ({ m, n, eje }) => { const hz = eje === 'x', a = hz ? m : n, b = hz ? n : m, x = frHtml('x²', ac(m * m)), y = frHtml('y²', ac(n * n)), c2 = m * m + n * n;
      return { ecuacion: hz ? `${x} − ${y} = 1` : `${y} − ${x} = 1`, ab: `a = ${a}, b = ${b}`, c2: `c² = ${a * a} + ${b * b} = ${c2}`, c: `c = ${ac(raizDe(c2))}`, asintotas: `y = ± ${n === m ? 'x' : `${frac(n, m)}${n % m ? ' ' : ''}x`}`, cual: hz ? 'La x va positiva: abre a los lados.' : 'La y va positiva: abre arriba y abajo.' }; },
  },

  /* Ecuación general: Ax² + y² − 6x = 0. Con sólo cambiar A salen las cuatro cónicas. */
  familia: {
    inicio: { i: 3 },
    plano: ({ i }) => { const A = FAMILIA[i][0], cu = A === 0 ? { deY: { poli: [0, 0, 1 / 6] } } : A > 0 ? { elipse: [3 / A, 0, 3 / A, 3 / Math.sqrt(A)] } : { hiperbola: [3 / A, 0, -3 / A, 3 / Math.sqrt(-A), 'x'] };
      return { x: [-7, 13], y: [-6, 6], margen: [26, 14, 26, 74], curvas: [{ ...cu, e: 'acento' }], pasoX: 4, notas: [] }; },
    mas: P => regla(P, -8.1, FAMILIA.map(f => f[1]), 'A', i => -1 + 2.4 * i),
    asas: [{ nombre: 'El número A', en: e => [-1 + 2.4 * e.i, -8.1], dicho: e => 'A vale ' + num(FAMILIA[e.i][0]), mueve: (e, x) => ({ i: ent((x + 1) / 2.4, 0, FAMILIA.length - 1) }), pasa: (e, d) => ({ i: ent(e.i + d, 0, FAMILIA.length - 1) }) }],
    dice: ({ i }) => { const [A, t] = FAMILIA[i], a = Array.isArray(t) ? frHtml(t[0], t[1]) : num(Math.abs(A)), D = -4 * A;
      return { ecuacion: `${A === 0 ? '' : `${A < 0 ? '−' : ''}${Math.abs(A) === 1 ? '' : ac(a)}x² + `}y² − 6x = 0`, cuenta: `0² − 4(${A < 0 ? '−' : ''}${a})(1) = ${ac(num(D))}`, cual: ac(['hipérbola', 'hipérbola', 'parábola', 'elipse', 'circunferencia', 'elipse'][i]), signo: D < 0 ? 'Negativo' : D > 0 ? 'Positivo' : 'Cero' }; },
  },

  /* Función cuadrática: el vértice y lo abierta que está. Modos: abre, vertice, cortes, rango y ac (con el vértice en el eje y). */
  cuadratica: {
    inicio: { h: 1, k: -4, a: 1, modo: 'abre' },
    plano: ({ h, k, a, modo }) => { const q = -k / a, r = modo === 'cortes' && q >= 0 ? [...new Set([h - Math.sqrt(q), h + Math.sqrt(q)])] : [], arr = a > 0;
      return { x: [-5, 7], y: [-6, 6], curvas: [{ poli: [a * h * h + k, -2 * a * h, a] }], asintotas: modo === 'vertice' ? [{ x: h }] : [],
        segmentos: modo === 'rango' ? [{ p: [0, k, 0, arr ? 6 : -6], e: 'acento gruesa' }, ...(h ? [{ p: [0, k, h, k], e: 'punteada' }] : [])] : modo === 'cortes' && r.length === 2 ? [{ p: [r[0], 0, r[1], 0], e: 'acento punteada' }] : [],
        puntos: [...r.map(x => ({ p: [x, 0], e: 'acento', r: 7 })), { p: [h, k], t: modo === 'cortes' ? '' : 'V', d: arr ? 's' : 'n', e: 'hueco', r: .01, sep: 15 }] }; },
    asas: [
      { nombre: 'El vértice', en: e => [e.h, e.k], dicho: e => pto([e.h, e.k]),
        mueve: (e, x, y) => e.modo === 'cortes' ? { k: ent(y, -4, 3) } : { h: e.modo === 'ac' ? 0 : ent(x, -2, 4), k: ent(y, -4, 4) },
        pasa: (e, d, t) => /Up|Down/.test(t) ? { k: ent(e.k + d, -4, e.modo === 'cortes' ? 3 : 4) } : e.modo === 'cortes' || e.modo === 'ac' ? null : { h: ent(e.h + d, -2, 4) } },
      { nombre: 'Qué tan abierta', en: e => e.modo === 'cortes' ? null : [e.h + 1, e.k + e.a], dicho: e => 'a vale ' + num(e.a), r: 9, mueve: (e, x, y) => ({ a: cerca(y - e.k, [-2, -1, -.5, .5, 1, 2]) }), pasa: (e, d) => e.modo === 'cortes' ? null : { a: sig(e.a, [-2, -1, -.5, .5, 1, 2], d) } }],
    dice: ({ h, k, a, modo }) => { const b = -2 * a * h, c = a * h * h + k, D = b * b - 4 * a * c, q = -k / a, z = Math.sqrt(Math.max(0, q)), A = a === 1 ? '' : a === -1 ? '−' : frac(a * 2, 2), t = poli([a, 'x²'], [b, 'x'], [c, '']);
      return { general: `f(x) = ${t}`, ecuacion: `${t} = 0`, vertice: `f(x) = ${ac(A)}${cuad('x', h)}${mas(k)}`, V: `V(${ac(num(h))}, ${ac(num(k))})`, eje: `x = ${ac(num(h))}`, a: `a = ${ac(frac(a * 2, 2))}`, c: `c = ${ac(num(k))}`,
        abre: a > 0 ? 'a positiva: abre hacia arriba y el vértice es el mínimo.' : 'a negativa: abre hacia abajo y el vértice es el máximo.', forma: `${Math.abs(a) > 1 ? 'Más cerrada' : Math.abs(a) < 1 ? 'Más abierta' : 'Como x²'}${a < 0 ? ' y volteada' : ''}.`,
        rango: `y ${a > 0 ? '≥' : '≤'} ${ac(num(k))}`, D: `${neg(b)}² − 4(${num(a)})${c < 0 ? `(${num(c)})` : `(${num(c)})`} = ${ac(num(D))}`, cuantos: D > 0 ? 'Positivo: dos cortes.' : D === 0 ? 'Cero: un corte.' : 'Negativo: ninguno.', raices: D < 0 ? 'no hay' : D === 0 ? `x = ${num(h)}` : Number.isInteger(z) ? `x = ${num(h - z)}, x = ${num(h + z)}` : `x = ${num(h)} ± ${raizDe(q)}` }; },
  },

  /* Ecuaciones cuadráticas: cada factor vale 0 en su raíz. */
  factores: {
    inicio: { p: -2, q: 3 },
    plano: ({ p, q }) => ({ x: [-6, 6], y: [-7, 5], curvas: [{ poli: [p * q, -p - q, 1] }], puntos: [] }),
    asas: ['p', 'q'].map((l, i) => ({ nombre: i ? 'La otra raíz' : 'Una raíz', en: e => [e[l], 0], dicho: e => num(e[l]), mueve: (e, x) => { const v = ent(x, -5, 5); return Math.abs(v - e[i ? 'p' : 'q']) <= 5 ? { [l]: v } : null; }, pasa: (e, d) => { const v = ent(e[l] + d, -5, 5); return Math.abs(v - e[i ? 'p' : 'q']) <= 5 ? { [l]: v } : null; } })),
    dice: ({ p, q }) => { const f = v => v ? `(x ${v > 0 ? '−' : '+'} ${Math.abs(v)})` : 'x', [m, n] = [Math.min(p, q), Math.max(p, q)];
      return { general: `${poli([1, 'x²'], [-p - q, 'x'], [p * q, ''])} = 0`, forma: p === q ? `${p ? f(p) : 'x'}² = 0` : m === 0 || n === 0 ? `x${f(m === 0 ? n : m)} = 0` : `${f(m)}${f(n)} = 0`, sol: p === q ? `x = ${ac(num(p))}` : `x = ${ac(num(m))}, x = ${ac(num(n))}`, dos: p === q ? 'El mismo factor dos veces: una solución.' : 'Cada factor vale 0 en su raíz.' }; },
  },

  /* Sistemas: la solución es el cruce, el único punto que cumple las dos. x + y = 5, x − y = d. */
  cruce: {
    inicio: { x: 3 },
    plano: ({ x }) => ({ x: [-3, 8], y: [-4, 7], rectas: [{ m: -1, b: 5, e: '' }, { m: 1, b: 5 - 2 * x, e: 'acento' }], segmentos: [{ p: [x, 0, x, 5 - x], e: 'punteada' }, { p: [0, 5 - x, x, 5 - x], e: 'punteada' }] }),
    asas: [{ nombre: 'El cruce', en: e => [e.x, 5 - e.x], dicho: e => pto([e.x, 5 - e.x]), mueve: (e, x, y) => ({ x: ent((x + 5 - y) / 2, 0, 6) }), pasa: (e, d) => ({ x: ent(e.x + d, 0, 6) }) }],
    dice: ({ x }) => { const d = 2 * x - 5; return { segunda: ac(`x − y = ${num(d)}`), suma: `2x = ${num(5 + d)}`, x: `x = ${ac(num(x))}`, y: `y = ${ac(num(5 - x))}`, punto: `(${ac(num(x))}, ${ac(num(5 - x))})` }; },
  },

  /* La derivada: Q se acerca a P y la secante se vuelve la tangente. f(x) = x²/2, en a = 1. */
  secante: {
    inicio: { h: 2 },
    plano: ({ h }) => { const Q = [1 + h, (1 + h) ** 2 / 2], m = 1 + h / 2; return { x: [-1.6, 4], y: [-1.2, 5.2], curvas: [{ poli: [0, 0, .5] }], rectas: [{ m, b: .5 - m, e: 'acento' }],
      segmentos: h >= .5 ? [{ p: [1, .5, Q[0], .5], e: 'fina', t: 'h', d: 's', sep: 7 }, { p: [Q[0], .5, ...Q], e: 'fina' }] : [], puntos: [{ p: [1, .5], t: 'P', d: 'no' }, { p: Q, t: h >= .5 ? 'Q' : '', d: 'no', e: 'hueco', r: .01, sep: 15 }] }; },
    asas: [{ nombre: 'El punto Q', en: e => [1 + e.h, (1 + e.h) ** 2 / 2], dicho: e => 'h vale ' + e.h, mueve: (e, x) => ({ h: cerca(x - 1, [0, .1, .5, 1, 1.5, 2]) }), pasa: (e, d) => ({ h: sig(e.h, [0, .1, .5, 1, 1.5, 2], d) }) }],
    dice: ({ h }) => ({ h: h ? `h = ${num(h)}` : 'h → 0', cociente: h ? `${frHtml(`f(${num(1 + h)}) − f(1)`, num(h))} = ${ac(num(1 + h / 2, 3))}` : `${frHtml('f(1 + h) − f(1)', 'h')} → ${ac('1')}`, m: h ? `m = ${ac(num(1 + h / 2, 3))}` : `m → ${ac('1')}`, que: h ? 'La recta corta la curva en P y en Q: es una secante.' : 'Q llegó a P: la secante ya es la tangente.' }),
  },

  /* La derivada como función: en cada punto, la pendiente es x. f(x) = x²/2. */
  pendientes: {
    inicio: { x: 2 },
    plano: ({ x }) => ({ x: [-4, 5], y: [-2.4, 6], curvas: [{ poli: [0, 0, .5] }], rectas: [{ m: x, b: -x * x / 2, e: 'acento' }], segmentos: x ? [{ p: [x, x * x / 2, x + 1, x * x / 2], e: 'fina', t: '1', d: x > 0 ? 's' : 'n', sep: 7 }, { p: [x + 1, x * x / 2, x + 1, x * x / 2 + x], e: 'fina', t: num(Math.abs(x)), d: 'e' }] : [] }),
    asas: [{ nombre: 'El punto de la curva', en: e => [e.x, e.x * e.x / 2], dicho: e => 'x vale ' + num(e.x), mueve: (e, x) => ({ x: ent(x, -3, 3) }), pasa: (e, d) => ({ x: ent(e.x + d, -3, 3) }) }],
    dice: ({ x }) => ({ uno: `f'(${num(x)}) = ${ac(num(x))}`, x: `x = ${num(x)}`, baja: x > 0 ? 'Positiva: ahí la curva sube.' : x < 0 ? 'Negativa: ahí la curva baja.' : 'Cero: ahí la tangente es horizontal.' }),
  },

  /* La derivada de x²: el cuadrado crece dos tiras y una esquina. */
  cuadroCrece: {
    inicio: { h: 1.5 },
    plano: ({ h }) => ({ x: [0, 7.4], y: [0, 7.4], reja: 50, numeros: false, margen: [40, 30, 26, 34], zonas: [{ puntos: [[5, 0], [5 + h, 0], [5 + h, 5], [5, 5]] }, { puntos: [[0, 5], [5, 5], [5, 5 + h], [0, 5 + h]] }, { puntos: [[5, 5], [5 + h, 5], [5 + h, 5 + h], [5, 5 + h]] }, { puntos: [[5, 5], [5 + h, 5], [5 + h, 5 + h], [5, 5 + h]] }],
      segmentos: [{ p: [0, 0, 5, 0], t: '5', d: 's' }, { p: [0, 0, 0, 5], t: '5', d: 'o' }, { p: [5, 0, 5, 5] }, { p: [0, 5, 5, 5] }, { p: [5, 0, 5 + h, 0], e: 'acento', t: h >= .5 ? 'h' : '', d: 's' }, { p: [0, 5, 0, 5 + h], e: 'acento', t: h >= .5 ? 'h' : '', d: 'o' }, { p: [5 + h, 0, 5 + h, 5 + h], e: 'acento fina' }, { p: [0, 5 + h, 5 + h, 5 + h], e: 'acento fina' }],
      notas: [{ p: [2.5, 2.5], t: '25' }, ...(h >= 1 ? [{ p: [5 + h / 2, 2.5], t: '5h', c: 'fg-t--acento' }, { p: [2.5, 5 + h / 2], t: '5h', c: 'fg-t--acento' }] : [])] }),
    asas: [{ nombre: 'Cuánto crece el lado', en: e => [5 + e.h, 5 + e.h], dicho: e => 'h vale ' + e.h, r: 10, mueve: (e, x, y) => ({ h: cerca((x + y) / 2 - 5, [.1, .5, 1, 1.5, 2]) }), pasa: (e, d) => ({ h: sig(e.h, [.1, .5, 1, 1.5, 2], d) }) }],
    dice: ({ h }) => ({ h: `h = ${num(h)}`, crecio: `${num(5 * h)} + ${num(5 * h)} + ${num(h * h)}`, entre: `10 + h = ${ac(num(10 + h))}`, casi: h < .2 ? 'Con h casi 0 quedan las dos tiras: 10.' : 'Dos tiras de 5 y una esquina.' }),
  },

  /* La tangente y la normal de f(x) = x² − 4x + 5, en el punto que se escoja. */
  tangenteNormal: {
    inicio: { x: 3 },
    plano: ({ x }) => { const y = x * x - 4 * x + 5, m = 2 * x - 4; return { x: [-3, 8], y: [-1.6, 8], curvas: [{ poli: [5, -4, 1] }], rectas: [{ m, b: y - m * x, e: 'acento' }, m ? { m: -1 / m, b: y + x / m, e: 'fina' } : { por: [[x, 0], [x, 1]], e: 'fina' }], rectos: [m ? [x, y, [1, m], [m > 0 ? -m : m, m > 0 ? 1 : -1].map(v => v * 1)] : [x, y, [1, 0], [0, 1]]] }; },
    asas: [{ nombre: 'El punto de tangencia', en: e => [e.x, e.x * e.x - 4 * e.x + 5], dicho: e => 'x vale ' + e.x, mueve: (e, x) => ({ x: ent(x, 0, 4) }), pasa: (e, d) => ({ x: ent(e.x + d, 0, 4) }) }],
    dice: ({ x }) => { const y = x * x - 4 * x + 5, m = 2 * x - 4; return { punto: pto([x, y]), m: `m = ${ac(num(m))}`, tangente: rectaDe(m, 1, y - m * x, 1), mn: m ? `m = ${frac(-1, m)}` : 'es vertical', normal: m ? rectaDe(-1, m, y * m + x, m) : `x = ${x}` }; },
  },

  /* Máximos y mínimos: la tangente que camina por f(x) = x³ − 6x² + 9x. */
  camina: {
    inicio: { x: 0, modo: 'signo' },
    plano: ({ x, modo }) => { const y = x ** 3 - 6 * x * x + 9 * x, m = 3 * (x - 1) * (x - 3), L = .95 / Math.hypot(1, m * .62); return { libre: true, x: [-.5, 4.6], y: [-1.3, 5.3], alto: 330, pasoX: 1, pasoY: 2, rejaX: 1, curvas: [{ poli: [0, 9, -6, 1], de: [-.13, 4.18] }], segmentos: [{ p: [x - L, y - m * L, x + L, y + m * L], e: 'acento' }],
      puntos: modo === 'signo' ? [{ p: [1, 4], e: 'hueco', r: 5 }, { p: [3, 0], e: 'hueco', r: 5 }] : [{ p: [2, 2], e: 'hueco', r: 5 }] }; },
    asas: [{ nombre: 'El punto donde toca la tangente', en: e => [e.x, e.x ** 3 - 6 * e.x ** 2 + 9 * e.x], dicho: e => 'x vale ' + e.x, mueve: (e, x) => ({ x: cada(x, .5, 0, 4) }), pasa: (e, d) => ({ x: clamp(e.x + d * .5, 0, 4) }) }],
    dice: ({ x }) => { const m = 3 * (x - 1) * (x - 3), c = 6 * x - 12; return { x: `x = ${num(x)}`, m: `f'(${num(x)}) = ${ac(num(m))}`, que: x === 1 ? 'Subía y luego baja: máximo.' : x === 3 ? 'Bajaba y luego sube: mínimo.' : m > 0 ? 'Positiva: la función sube.' : 'Negativa: la función baja.', signo: x === 1 ? '+ → −' : x === 3 ? '− → +' : m > 0 ? '+' : '−',
      c: `f''(${num(x)}) = ${ac(num(c))}`, dobla: c < 0 ? 'Negativa: montaña.' : c > 0 ? 'Positiva: taza.' : 'Cero, y cambia de signo: inflexión.' }; },
  },

  /* La caja: de una lámina de 12 por 12 se cortan cuadros de lado x. */
  lamina: {
    inicio: { x: 1 },
    plano: ({ x }) => { const z = 12 - x; return { x: [0, 12], y: [0, 12], reja: 1, numeros: false, margen: [30, 26, 26, 40], zonas: [{ puntos: [[x, 0], [z, 0], [z, 12], [x, 12]] }, { puntos: [[0, x], [12, x], [12, z], [0, z]] }],
      segmentos: [[x, 0, z, 0], [z, 0, z, x], [z, x, 12, x], [12, x, 12, z], [12, z, z, z], [z, z, z, 12], [z, 12, x, 12], [x, 12, x, z], [x, z, 0, z], [0, z, 0, x], [0, x, x, x], [x, x, x, 0]].map(p => ({ p })).concat([[x, x, z, x], [z, x, z, z], [z, z, x, z], [x, z, x, x]].map(p => ({ p, e: 'punteada' })), [{ p: [0, 0, x, 0], e: 'acento', t: 'x', d: 's' }, { p: [0, 0, 0, x], e: 'acento', t: 'x', d: 'o' }]), notas: [{ p: [6, 6], t: `${num(12 - 2 * x)} × ${num(12 - 2 * x)}` }, { p: [6, -1.05], t: '12 − 2x', c: 'fg-t--tenue' }] }; },
    asas: [{ nombre: 'El lado del cuadro que se corta', en: e => [e.x, e.x], dicho: e => e.x + ' centímetros', r: 10, mueve: (e, x, y) => ({ x: cada((x + y) / 2, .5, .5, 5.5) }), pasa: (e, d) => ({ x: clamp(e.x + d * .5, .5, 5.5) }) }],
    dice: ({ x }) => { const b = 12 - 2 * x, V = b * b * x; return { x: `x = ${ac(num(x))} cm`, base: `12 − 2x = ${num(b)} cm`, V: `${num(b)} · ${num(b)} · ${num(x)} = ${ac(num(V))}`, d: `V'(${num(x)}) = ${ac(num(12 * (x - 2) * (x - 6)))}`, que: x < 2 ? 'V\' positiva: todavía puede crecer.' : x === 2 ? 'V\' = 0: es la caja más grande.' : 'V\' negativa: ya se pasó.' }; },
  },

  /* Dos números que suman 20: su producto es el área de un rectángulo. */
  suma20: {
    inicio: { x: 4 },
    plano: ({ x }) => ({ x: [0, 21], y: [0, 21], reja: 1, paso: 5, zonas: [{ puntos: [[0, 0], [x, 0], [x, 20 - x], [0, 20 - x]] }], segmentos: [{ p: [0, 20, 20, 0], e: 'punteada' }, { p: [0, 20 - x, x, 20 - x], t: 'x', d: 'n' }, { p: [x, 0, x, 20 - x], t: '20 − x', d: 'e' }] }),
    asas: [{ nombre: 'La esquina del rectángulo', en: e => [e.x, 20 - e.x], dicho: e => `${e.x} y ${20 - e.x}`, mueve: (e, x, y) => ({ x: ent((x + 20 - y) / 2, 1, 19) }), pasa: (e, d) => ({ x: ent(e.x + d, 1, 19) }) }],
    dice: ({ x }) => ({ suma: `${x} + ${20 - x} = 20`, P: `${x} · ${20 - x} = ${ac(x * (20 - x))}`, d: `20 − 2x = ${ac(num(20 - 2 * x))}`, que: x < 10 ? 'Todavía crece.' : x === 10 ? 'Es el más grande: un cuadrado.' : 'Ya baja.' }),
  },

  /* Logaritmos: la altura de la curva es el exponente. */
  exponente: {
    inicio: { k: 3 },
    plano: ({ k }) => { const x = 2 ** k; return { x: [-1, 9], y: [-3, 4], curvas: [{ log: 2, de: [.12, 9] }], segmentos: k ? [{ p: [x, 0, x, k], e: 'acento', t: num(k), d: x > 7 ? 'o' : k < 0 ? 'se' : 'e', sep: k < 0 ? 16 : k < 2 ? 22 : 9 }] : [] }; },
    asas: [{ nombre: 'El punto de la curva', en: e => [2 ** e.k, e.k], dicho: e => 'exponente ' + num(e.k), mueve: (e, x, y) => ({ k: x > .4 ? ent(Math.log2(Math.max(x, .2)), -2, 3) : ent(y, -2, -1) }), pasa: (e, d) => ({ k: ent(e.k + d, -2, 3) }) }],
    dice: ({ k }) => { const v = k < 0 ? frHtml('1', 2 ** -k) : String(2 ** k); return { log: `log<sub>2</sub> ${v} = ${ac(num(k))}`, pot: `2<sup>${ac(num(k))}</sup> = ${v}`, que: k === 0 ? 'El logaritmo de 1 es 0.' : k < 0 ? 'Entre 0 y 1, el logaritmo es negativo.' : 'Con base 2, si x es más de 1, el logaritmo es positivo.' }; },
  },

  /* Logaritmos: dos reglas que se recorren. Sumar largos es multiplicar números. */
  reglas: {
    inicio: { s: 2, t: 3 },
    pinta: (capa, { s, t }) => {
      const P = lienzo(capa, 440, 330), U = 62, X = i => 34 + i * U, g = P.g;
      const una = (y, d, n, arriba) => { caja(g, X(d) - 22, y, n * U + 44, 58); for (let i = 0; i <= n; i++) { crea('line', { class: 'fg-linea fg-linea--fina', x1: X(d + i), x2: X(d + i), y1: arriba ? y + 58 : y, y2: arriba ? y + 44 : y + 14 }, g); rotulo(P.letras, X(d + i), arriba ? y + 34 : y + 42, String(2 ** i), (arriba ? i === s + t : i === t) ? 'fg-t--acento fg-t--pieza' : 'fg-t--pieza'); } };
      una(56, 0, 6, true); una(114, s, 3, false);
      for (let i = 0; i <= 6; i++) rotulo(P.letras, X(i), 44, String(i), 'fg-t--num');
      rotulo(P.letras, 12, 18, 'cuántas veces se multiplicó por 2', 'fg-t--num', { 'text-anchor': 'start' });
      const tramo = (a, b, y, c, n) => { crea('line', { class: 'fg-linea' + (c ? ' fg-linea--acento' : ''), x1: X(a), x2: X(b), y1: y, y2: y }, g); rotulo(P.letras, (X(a) + X(b)) / 2, y + 30, String(n), c ? 'fg-t--acento' : ''); };
      if (s) tramo(0, s, 214, '', s); tramo(s, s + t, 214, 'a', t);
      crea('path', { class: 'fg-linea fg-linea--fina', d: `M${X(0)} 272v8H${X(s + t)}v-8` }, g); rotulo(P.letras, (X(0) + X(s + t)) / 2, 308, String(s + t), 'fg-t--acento');
      crea('circle', { class: 'fg-punto', cx: X(0), cy: 214, r: 5 }, g);
      return { ...P, x: x => (x - 34) / U, X: i => 34 + i * U };
    },
    asas: [{ nombre: 'Dónde empieza la regla de abajo', en: e => [e.s, 214], dicho: e => `debajo del ${2 ** e.s}`, r: 9, mueve: (e, x) => ({ s: ent(x, 0, 3) }), pasa: (e, d) => ({ s: ent(e.s + d, 0, 3) }) },
      { nombre: 'Qué número se lee en la regla de abajo', en: e => [e.s + e.t, 214], dicho: e => String(2 ** e.t), r: 9, mueve: (e, x) => ({ t: ent(x - e.s, 1, 3) }), pasa: (e, d) => ({ t: ent(e.t + d, 1, 3) }) }],
    dice: ({ s, t }) => ({ producto: `${2 ** s} · ${2 ** t} = ${ac(2 ** (s + t))}`, suma: `${s} + ${t} = ${ac(s + t)}`, logs: `log<sub>2</sub> (${2 ** s} · ${2 ** t}) = ${s} + ${t}` }),
  },

  /* Factorización: x² + bx + c. Las tiras se reparten a los lados hasta que la esquina cierra con c cuadritos. */
  tiras: {
    inicio: { b: 5, c: 6, p: 4 },
    pinta: (capa, { b, c, p }) => {
      const P = lienzo(capa, 452, 402), g = P.g, U = 29, W = 128, x0 = 44, y0 = 368, x1 = x0 + W, y1 = y0 - W, q = b - p, hay = Math.min(c, p * q), G = 3;
      caja(g, x0, y1, W - G, W - G, 'tenue'); rotulo(P.letras, x0 + W / 2, y1 + W / 2 + 8, 'x^2');
      for (let i = 0; i < p; i++) caja(g, x1 + i * U, y1, U - G, W - G, 'media'); for (let i = 0; i < q; i++) caja(g, x0, y1 - (i + 1) * U, W - G, U - G, 'media');
      for (let i = 0; i < p * q; i++) caja(g, x1 + (i % p) * U, y1 - (Math.floor(i / p) + 1) * U, U - G, U - G, i < hay ? 'fuerte' : 'falta');
      for (let i = 0; i < c - hay; i++) { const k = i % 4, f = Math.floor(i / 4); if (q >= p) caja(g, x1 + p * U + 34 + (i % 3) * U, y1 - W * 0 + 8 + Math.floor(i / 3) * U, U - G, U - G, 'fuerte'); else caja(g, x0 + k * U, y1 - q * U - 34 - (f + 1) * U, U - G, U - G, 'fuerte'); }
      rotulo(P.letras, x0 + W / 2, y0 + 25, 'x'); if (p) rotulo(P.letras, x1 + p * U / 2, y0 + 25, String(p), 'fg-t--acento'); rotulo(P.letras, x0 - 12, y1 + W / 2 + 7, 'x', '', { 'text-anchor': 'end' }); if (q) rotulo(P.letras, x0 - 12, y1 - q * U / 2 + 7, String(q), 'fg-t--acento', { 'text-anchor': 'end' });
      return P;
    },
    asas: [{ nombre: 'Cuántas tiras van a cada lado', en: e => [172 + e.p * 29, 240 - (e.b - e.p) * 29], dicho: e => `${e.p} y ${e.b - e.p}`, r: 9, mueve: (e, x, y) => ({ p: ent(((x - 172) / 29 + e.b - (240 - y) / 29) / 2, 0, e.b) }), pasa: (e, d) => ({ p: ent(e.p + d, 0, e.b) }) }],
    dice: ({ b, c, p }) => { const q = b - p, bien = p * q === c, f = n => n ? `(x + ${n})` : 'x', d = Math.abs(c - p * q);
      return { eq: `x² + ${b}x + ${c}`, factores: bien ? ac(p === q ? `${f(p)}²` : f(p) + f(q)) : '?', suma: `${p} + ${q} = ${b}`, producto: `${p} · ${q} = ${bien ? ac(p * q) : p * q}`, cierra: bien ? 'Cierra: ésos son los dos números.' : c > p * q ? `En la esquina caben ${p * q}: ${d === 1 ? 'sobra 1' : 'sobran ' + d}.` : `En la esquina caben ${p * q}: ${d === 1 ? 'falta 1' : 'faltan ' + d}.` }; },
  },

  /* Ecuaciones de primer grado: lo que se le hace a un lado se le hace al otro. */
  balanza: {
    inicio: { i: 0 },
    pinta: (capa, { i }) => {
      const P = lienzo(capa, 460, 350), g = P.g, [a, b, c, d] = PASOS[i][0], F = [230, 128];
      crea('path', { class: 'fg-linea fg-linea--gruesa', d: `M${F[0]} ${F[1]}V246M${F[0] - 52} 246h104` }, g);
      crea('line', { class: 'fg-linea fg-linea--gruesa', x1: 112, x2: 348, y1: F[1], y2: F[1] }, g);
      for (const [x, nx, n1] of [[112, a, b], [348, c, d]]) {
        crea('line', { class: 'fg-linea fg-linea--gruesa', x1: x - 104, x2: x + 104, y1: 110, y2: 110 }, g); crea('line', { class: 'fg-linea', x1: x, x2: x, y1: 110, y2: 128 }, g);
        const cs = Math.min(5, n1), ancho = nx * 42 + (nx && n1 ? 6 : 0) + cs * 21; let X = x - ancho / 2;
        for (let k = 0; k < nx; k++) { caja(g, X + k * 42 + 1.5, 69, 39, 39, 'llena'); rotulo(P.letras, X + k * 42 + 21, 95, 'x', 'fg-t--sobre'); } X += nx * 42 + (nx && n1 ? 6 : 0);
        for (let k = 0; k < n1; k++) caja(g, X + (k % 5) * 21 + 1, 89 - Math.floor(k / 5) * 21, 19, 19);
      }
      crea('circle', { class: 'fg-punto', cx: F[0], cy: F[1], r: 8 }, g);
      crea('line', { class: 'fg-eje', x1: 80, x2: 380, y1: 296, y2: 296 }, g); PASOS.forEach((p, k) => { crea('line', { class: 'fg-eje', x1: 80 + k * 100, x2: 80 + k * 100, y1: 289, y2: 303 }, g); rotulo(P.letras, 80 + k * 100, 330, p[1], 'fg-t--num'); });
      return P;
    },
    asas: [{ nombre: 'El paso', en: e => [80 + e.i * 100, 296], dicho: e => PASOS[e.i][1], mueve: (e, x) => ({ i: ent((x - 80) / 100, 0, 3) }), pasa: (e, d) => ({ i: ent(e.i + d, 0, 3) }) }],
    dice: ({ i }) => ({ ecuacion: ac(['3x + 2 = x + 10', '2x + 2 = 10', '2x = 8', 'x = 4'][i]), paso: ['Los dos lados pesan lo mismo.', 'Se quita una x de cada lado.', 'Se quitan 2 de cada lado.', 'Cada lado se parte en 2.'][i] }),
  },

  /* Signos: sumar es seguir la flecha; restar es darle media vuelta. */
  flechas: {
    inicio: { a: -2, b: -5, op: 1 },
    pinta: (capa, { a, b, op }) => {
      const P = lienzo(capa, 452, 290), g = P.g, X = v => 226 + v * 25, r = a + op * b, y1 = 176, y2 = 116, chica = op < 0 && Math.abs(b) === 1, corre = chica ? 18 : Math.abs(b) < 4 ? 3 : 10;   // con 1, la media vuelta es tan baja que los letreros van arriba de ella
      crea('line', { class: 'fg-eje', x1: 14, x2: 438, y1: 226, y2: 226 }, g); for (let i = -8; i <= 8; i++) { crea('line', { class: 'fg-eje', x1: X(i), x2: X(i), y1: i ? 220 : 215, y2: i ? 232 : 237 }, g); if (i % 2 === 0) rotulo(P.letras, X(i), 254, String(i), 'fg-t--num'); }
      if (a) { flecha(g, X(0), X(a), y1); rotulo(P.letras, (X(0) + X(a)) / 2, y1 - 12, String(a)); }
      crea('line', { class: 'fg-linea fg-linea--punteada', x1: X(a), x2: X(a), y1: y2, y2: 220 }, g); crea('line', { class: 'fg-linea fg-linea--punteada', x1: X(r), x2: X(r), y1: y2, y2: 220 }, g);
      if (op < 0) { const R = Math.abs(b) * 25, s = Math.sign(b), k = Math.min(1, 78 / R); crea('path', { class: 'fg-linea fg-linea--punteada', d: `M${X(a + b)} ${y2}A${R} ${R * k} 0 0 ${b < 0 ? 1 : 0} ${X(a - b)} ${y2}` }, g); crea('line', { class: 'fg-linea fg-linea--punteada', x1: X(a), x2: X(a + b), y1: y2, y2: y2 }, g); rotulo(P.letras, (X(a) + X(a + b)) / 2 + s * corre, y2 - (chica ? 34 : 12), String(b), 'fg-t--tenue'); }
      flecha(g, X(a), X(r), y2, 'acento'); { const s = op > 0 ? String(b) : b < 0 ? `−(${b})` : `−${b}`;
        if (op < 0 && b === -2) rotulo(P.letras, X(r) + 17, y2 + 7, s, 'fg-t--acento', { 'text-anchor': 'start' });   // entre la media vuelta no cabe
        else rotulo(P.letras, (X(a) + X(r)) / 2 + (op < 0 ? Math.sign(r - a) * corre : 0), y2 - (chica ? 34 : 12), s, 'fg-t--acento'); }
      crea('circle', { class: 'fg-punto', cx: X(a), cy: y2, r: 5 }, g); crea('circle', { class: 'fg-punto fg-punto--acento', cx: X(r), cy: 226, r: 8 }, g);
      return { ...P, x: x => (x - 226) / 25, X };
    },
    asas: [{ nombre: 'El primer número', en: e => [e.a, 176], dicho: e => num(e.a), r: 9, mueve: (e, x) => ({ a: ent(x, -3, 3) }), pasa: (e, d) => ({ a: ent(e.a + d, -3, 3) }) },
      { nombre: 'El segundo número', en: e => [e.a + e.op * e.b, 116], dicho: e => num(e.b), r: 9, mueve: (e, x) => { const v = ent((x - e.a) * e.op, -5, 5); return v ? { b: v } : null; }, pasa: (e, d) => { const v = ent(e.b + d * e.op, -5, 5); return { b: v || d * e.op }; } }],
    dice: ({ a, b, op }) => ({ cuenta: `${num(a)} ${op > 0 ? '+' : '−'} ${neg(b)}`, sin: op > 0 ? `${num(a)} ${b > 0 ? '+' : '−'} ${Math.abs(b)}` : `${num(a)} + ${neg(-b)}`, resultado: `= ${ac(num(a + op * b))}`, que: op > 0 ? (b > 0 ? 'Sumar un positivo: a la derecha.' : 'Sumar un negativo: a la izquierda.') : b > 0 ? 'Restar un positivo: a la izquierda.' : 'Restar un negativo: a la derecha.' }),
  },

  /* Funciones: a cada x le toca una sola altura. f: recta (2x + 1), cuadrada (x² − 3x) o raiz (√(x − 3)). */
  evalua: {
    inicio: { f: 'recta', x: 3 },
    plano: ({ f, x }) => { const F = EVALUA[f], y = F.f(x); return { x: F.x, y: F.y, libre: F.libre, alto: F.alto, rejaY: F.rejaY, pasoY: F.pasoY, curvas: [F.curva], segmentos: y == null ? [] : [{ p: [x, 0, x, y], e: 'acento punteada' }, { p: [0, y, x, y], e: 'acento punteada' }], puntos: y == null ? [] : [{ p: [x, y], t: pto([x, y]), e: 'acento', r: 7, d: f === 'raiz' ? 'n' : x < (f === 'cuadrada' ? 1.5 : 0) ? 'so' : 'se' }] }; },
    asas: [{ nombre: 'El valor de x', en: e => [e.x, 0], dicho: e => `x vale ${num(e.x)}`, mueve: (e, x) => ({ x: cerca(x, EVALUA[e.f].xs) }), pasa: (e, d) => ({ x: sig(e.x, EVALUA[e.f].xs, d) }) }],
    dice: ({ f, x }) => { const F = EVALUA[f], y = F.f(x); return { entra: `x = ${ac(num(x))}`, cuenta: F.cuenta(x), paso: F.paso ? F.paso(x) : '', da: F.da ? F.da(x) : '', punto: y == null ? 'no hay punto' : pto([x, y]), que: F.que ? F.que(x) : '' }; },
  },

  /* Funciones: la recta vertical. Si toca dos veces, a esa x le tocan dos salidas. */
  vertical: {
    inicio: { x: 3 },
    plano: ({ x }) => { const h = Math.abs(x) > 5 ? null : Math.sqrt(25 - x * x), P = h == null ? [] : h ? [h, -h] : [0]; return { x: [-7, 7], y: [-6, 6], curvas: [{ circulo: [0, 0, 5] }], rectas: [{ por: [[x, -6], [x, 6]], e: 'acento fina' }], puntos: P.map(y => ({ p: [x, y], t: pto([x, y]), e: 'acento', r: 7, d: (y > 0 ? 'n' : y < 0 ? 's' : 'n') + (x < 0 ? 'o' : 'e') })) }; },
    asas: [{ nombre: 'La recta vertical', en: e => [e.x, -6], dicho: e => `x vale ${num(e.x)}`, mueve: (e, x) => ({ x: cerca(x, [-6, -5, -4, -3, 0, 3, 4, 5, 6]) }), pasa: (e, d) => ({ x: sig(e.x, [-6, -5, -4, -3, 0, 3, 4, 5, 6], d) }) }],
    dice: ({ x }) => { const h = Math.sqrt(Math.max(0, 25 - x * x)), a = Math.abs(x); return { entra: `x = ${ac(num(x))}`, salen: a > 5 ? 'ninguna' : a === 5 ? 'y = 0' : `y = ${h} y y = −${h}`, que: a > 5 ? 'Aquí no la toca.' : a === 5 ? 'Aquí la toca una vez, pero en medio la toca dos.' : 'Dos salidas para la misma x: no es función.' }; },
  },

  /* Funciones: en y = mx + b, b dice dónde corta al eje y; m, cuánto sube por cada 1 que avanza. */
  mb: {
    inicio: { m: 2, b: 1 },
    plano: ({ m, b }) => ({ x: [-5, 6], y: [-6, 6], curvas: [{ poli: [b, m] }], segmentos: m ? [{ p: [0, b, 1, b], t: '1', d: m > 0 ? 's' : 'n', sep: 7 }, { p: [1, b, 1, b + m], e: 'acento', t: num(m), d: 'e' }] : [], notas: [] }),
    asas: [{ nombre: 'Donde corta al eje y', en: e => [0, e.b], dicho: e => `b vale ${num(e.b)}`, mueve: (e, x, y) => ({ b: ent(y, Math.max(-3, -5 - e.m), Math.min(3, 5 - e.m)) }), pasa: (e, d) => ({ b: ent(e.b + d, Math.max(-3, -5 - e.m), Math.min(3, 5 - e.m)) }) },
      { nombre: 'Cuánto sube al avanzar 1', en: e => [1, e.b + e.m], dicho: e => `m vale ${num(e.m)}`, mueve: (e, x, y) => ({ m: ent(y - e.b, Math.max(-3, -5 - e.b), Math.min(3, 5 - e.b)) }), pasa: (e, d) => ({ m: ent(e.m + d, Math.max(-3, -5 - e.b), Math.min(3, 5 - e.b)) }) }],
    dice: ({ m, b }) => ({ formula: 'y = ' + (m || b ? (coef(m, 1, 'x') + suma(b, 1)).replace(/^ \+ /, '').replace(/^ − /, '−') : '0'), m: `m = ${ac(num(m))}`, b: `b = ${num(b)}`, que: m > 0 ? 'm positiva: la recta sube.' : m < 0 ? 'm negativa: la recta baja.' : 'm = 0: la recta es horizontal.' }),
  },

  /* Exponenciales: la base dice si crece o decrece; todas pasan por (0, 1). */
  base: {
    inicio: { i: 4 },
    plano: ({ i }) => ({ x: [-5, 5], y: [-1, 8], curvas: [{ base: BASES[i] }], puntos: [{ p: [0, 1], t: '(0, 1)', d: BASES[i] < 1 ? 'so' : 'no' }], segmentos: [{ p: [1, 0, 1, BASES[i]], e: 'acento' }] }),
    asas: [{ nombre: 'La altura en x = 1', en: e => [1, BASES[e.i]], dicho: e => `la base vale ${num(BASES[e.i])}`, mueve: (e, x, y) => ({ i: BASES.indexOf(cerca(y, BASES)) }), pasa: (e, d) => ({ i: ent(e.i + d, 0, 6) }) }],
    dice: ({ i }) => { const b = BASES[i], t = b < 1 ? `(${baseHtml(b)})` : baseHtml(b); return { formula: `f(x) = ${ac(t)}<sup>x</sup>`, uno: `f(1) = ${baseHtml(b)}`, cero: 'f(0) = 1', que: b > 1 ? 'Base mayor que 1: crece.' : b === 1 ? 'Con base 1 siempre da 1: por eso no se usa.' : 'Base entre 0 y 1: decrece.' }; },
  },

  /* Exponenciales: C es con cuánto se empieza; a, por cuánto se multiplica en cada paso. */
  pasos: {
    inicio: { C: 1, a: 2 },
    plano: ({ C, a }) => ({ x: [-.6, 5.4], y: [-1.6, 17.5], libre: true, alto: 380, rejaY: 2, pasoY: 4, pasoX: 1, curvas: [{ base: a, A: C, de: [0, 5.4] }], puntos: [2, 3, 4, 5].filter(k => C * a ** k <= 16.5).map(k => ({ p: [k, C * a ** k], t: num(C * a ** k, 3), d: a > 1 ? 'no' : 'ne', e: k === 2 ? '' : '' })) }),
    asas: [{ nombre: 'Con cuánto empieza', en: e => [0, e.C], dicho: e => `empieza en ${e.C}`, mueve: (e, x, y) => ({ C: cerca(y, e.a < 1 ? [4, 8, 16] : [1, 2, 4]) }), pasa: (e, d) => ({ C: sig(e.C, e.a < 1 ? [4, 8, 16] : [1, 2, 4], d) }) },
      { nombre: 'Lo que hay en el paso 1', en: e => [1, e.C * e.a], dicho: e => `se multiplica por ${num(e.a)}`, mueve: (e, x, y) => { const a = y >= e.C * 1.25 ? cerca(y / e.C, [2, 3]) : .5; return { a, C: a < 1 ? cerca(e.C, [4, 8, 16]) : cerca(e.C, [1, 2, 4]) }; }, pasa: (e, d) => { const a = sig(e.a, [.5, 2, 3], d); return { a, C: a < 1 ? cerca(e.C, [4, 8, 16]) : cerca(e.C, [1, 2, 4]) }; } }],
    dice: ({ C, a }) => ({ formula: `f(x) = ${C} · ${a < 1 ? `(${frHtml(1, 2)})` : a}<sup>x</sup>`, lista: `${C}, ${ac(num(C * a, 3))}, ${num(C * a * a, 3)}, ${num(C * a ** 3, 3)}`, que: a < 1 ? 'Cada paso, la mitad.' : a === 2 ? 'Cada paso, el doble.' : 'Cada paso, el triple.' }),
  },

  /* Límites: x se acerca a 3 por los dos lados; en 3 hay un hoyo y ahí no se detiene. f(x) = (x² − 9)/(x − 3). */
  hoyo: {
    inicio: { x: 1 },
    plano: ({ x }) => ({ x: [-1, 7], y: [-1, 10], curvas: [{ poli: [3, 1] }], segmentos: [{ p: [x, 0, x, x + 3], e: 'acento punteada' }, { p: [0, x + 3, x, x + 3], e: 'acento punteada' }], puntos: [{ p: [3, 6], e: 'hueco', r: 7, t: Math.abs(x - 3) > .3 ? '6' : '', d: x < 3 ? 'no' : 'se' }, { p: [x, x + 3], e: 'acento', r: 5 }] }),
    asas: [{ nombre: 'El valor de x', en: e => [e.x, 0], dicho: e => `x vale ${num(e.x)}`, mueve: (e, x) => ({ x: cerca(x, [1, 2, 2.5, 2.8, 2.9, 3.1, 3.2, 3.5, 4, 5]) }), pasa: (e, d) => ({ x: sig(e.x, [1, 2, 2.5, 2.8, 2.9, 3.1, 3.2, 3.5, 4, 5], d) }) }],
    dice: ({ x }) => ({ x: `x = ${ac(num(x))}`, fx: `f(${num(x)}) = ${num(x + 3)}`, que: `A ${num(Math.abs(3 - x))} de 3, f(x) está a ${num(Math.abs(3 - x))} de 6.` }),
  },

  /* Límites: para cada franja de alto ε hay una franja de ancho δ que cae dentro. f(x) = 2x + 1 en x = 3. */
  epsilon: {
    inicio: { e: 2 },
    plano: ({ e }) => ({ x: [-1, 7], y: [-1, 11], zonas: [{ puntos: [[-1, 7 - e], [7, 7 - e], [7, 7 + e], [-1, 7 + e]], c: 'resta' }, { puntos: [[3 - e / 2, -1], [3 + e / 2, -1], [3 + e / 2, 11], [3 - e / 2, 11]] }], curvas: [{ poli: [1, 2] }], puntos: [{ p: [3, 7], t: '(3, 7)', d: 'se' }], segmentos: [{ p: [3 - e / 2, 0, 3 + e / 2, 0], e: 'acento' }] }),
    asas: [{ nombre: 'Qué tan cerca de 7 se pide', en: e => [0, 7 + e.e], dicho: e => `épsilon ${num(e.e)}`, mueve: (e, x, y) => ({ e: cerca(y - 7, [.5, 1, 2, 3]) }), pasa: (e, d) => ({ e: sig(e.e, [.5, 1, 2, 3], d) }) }],
    dice: ({ e }) => ({ e: `ε = ${num(e)}`, d: `δ = ${frHtml('ε', '2')} = ${ac(num(e / 2))}`, que: `Con x a menos de ${num(e / 2)} de 3, f(x) queda a menos de ${num(e)} de 7.` }),
  },

  /* Integral: x² + C sube y baja, pero en cada x su pendiente es la misma. */
  constante: {
    inicio: { C: 2 },
    plano: ({ C }) => ({ x: [-4, 5], y: [-3, 8], curvas: [{ poli: [0, 0, 1], e: 'punteada' }, { poli: [C, 0, 1] }], segmentos: [{ p: [1 - .9, C + 1 - 1.8, 1 + 1.1, C + 1 + 2.2], e: 'acento' }], puntos: [{ p: [1, C + 1], e: 'acento', r: 6 }] }),
    asas: [{ nombre: 'La constante C', en: e => [0, e.C], dicho: e => `C vale ${num(e.C)}`, mueve: (e, x, y) => ({ C: ent(y, -2, 4) }), pasa: (e, d) => ({ C: ent(e.C + d, -2, 4) }) }],
    dice: ({ C }) => ({ F: `F(x) = x<sup>2</sup>${C ? ` ${C > 0 ? '+' : '−'} ${ac(Math.abs(C))}` : ''}`, f: `F'(x) = 2x`, pend: 'en x = 1: 2' }),
  },

  /* Integral: lo que queda abajo del eje resta. f(x) = x − 1, de 0 a b. */
  resta: {
    inicio: { b: 3 },
    plano: ({ b }) => ({ x: [-1, 5], y: [-2, 4], curvas: [{ poli: [-1, 1] }], zonas: [{ puntos: [[0, 0], [0, -1], [Math.min(1, b), Math.min(1, b) - 1], [Math.min(1, b), 0]], c: 'resta' }, ...(b > 1 ? [{ puntos: [[1, 0], [b, 0], [b, b - 1]], c: 'fuerte' }] : [])], segmentos: b > 1 ? [{ p: [b, 0, b, b - 1], e: 'acento' }] : [], notas: [{ p: [.42, -.36], t: '−', c: '' }, ...(b > 1.5 ? [{ p: [b - (b - 1) * .3, (b - 1) * .28], t: '+', c: 'fg-t--acento' }] : [])] }),
    asas: [{ nombre: 'Hasta dónde se integra', en: e => [e.b, 0], dicho: e => `hasta ${e.b}`, mueve: (e, x) => ({ b: ent(x, 1, 4) }), pasa: (e, d) => ({ b: ent(e.b + d, 1, 4) }) }],
    dice: ({ b }) => { const p = (b - 1) ** 2, P = frac(p, 2), m = frHtml(1, 2); return { int: integral(0, ac(b), '(x − 1) dx'), intv: `= ${b > 1 ? `${P} − ${m} = ` : ''}${frac(p - 1, 2)}`, area: `Área = ${b > 1 ? `${P} + ${m} = ` : ''}${frac(p + 1, 2)}`, que: b === 1 ? 'Todo quedó abajo: la integral es negativa.' : b === 2 ? 'Lo de arriba y lo de abajo se cancelan en la integral, no en el área.' : 'La integral resta lo de abajo; el área lo suma.' }; },
  },

  /* Fracciones algebraicas: antes y después de cancelar valen lo mismo, menos en lo excluido. (2x − 6)/(x² − 9) y 2/(x + 3). */
  excluidos: {
    inicio: { x: 5 },
    plano: ({ x }) => { const y = x === 3 || x === -3 ? null : 2 / (x + 3); return { x: [-8, 8], y: [-5, 5], curvas: [{ cociente: [[2], [3, 1]] }], asintotas: [{ x: -3 }], segmentos: y == null ? [] : [{ p: [x, 0, x, y], e: 'acento' }], puntos: [{ p: [3, 1 / 3], e: 'hueco', r: 7 }, ...(y == null ? [] : [{ p: [x, y], e: 'acento', r: 6 }])] }; },
    asas: [{ nombre: 'El valor de x', en: e => [e.x, 0], dicho: e => `x vale ${num(e.x)}`, mueve: (e, x) => ({ x: ent(x, -7, 7) }), pasa: (e, d) => ({ x: ent(e.x + d, -7, 7) }) }],
    dice: ({ x }) => { const n = 2 * x - 6, d = x * x - 9; return { x: `x = ${ac(num(x))}`, antes: `${frHtml(`2(${num(x)}) − 6`, `${neg(x)}² − 9`)} = ${frHtml(num(n), num(d))}${d ? ` = ${frac(n, d)}` : ''}`, despues: `${frHtml('2', `${num(x)} + 3`)} = ${x === -3 ? frHtml(2, 0) : frac(2, x + 3)}`, que: x === 3 ? 'Al principio da 0/0: ahí queda un hoyo.' : x === -3 ? 'Entre 0 no se divide, ni antes ni después.' : 'Dan lo mismo: es la misma fracción.' }; },
  },

  /* Derivadas trascendentes: la pendiente del seno es la altura del coseno. */
  pendienteSen: {
    inicio: { i: 2 },
    plano: ({ i }) => { const x = i / 12, s = Math.sin(x * PI), c = Math.cos(x * PI), q = .16; return { pi: .5, x: [-.15, 2.15], y: [-1.75, 1.75], alto: 330, rejaY: 1, pasoY: 1, margen: [30, 12, 16, 42], curvas: [{ f: 'cos', e: 'punteada' }, { f: 'sen' }], segmentos: [{ p: [x - q, s - q * PI * c, x + q, s + q * PI * c], e: 'acento' }, { p: [x, 0, x, c], e: 'acento punteada' }], puntos: [{ p: [x, c], e: 'acento hueco', r: 6 }] }; },
    asas: [{ nombre: 'El punto del seno', en: e => [e.i / 12 * PI, Math.sin(e.i / 12 * PI)], dicho: e => `x vale ${e.i} doceavos de pi`, mueve: (e, x) => ({ i: cerca(x / PI * 12, SENOS) }), pasa: (e, d) => ({ i: sig(e.i, SENOS, d) }) }],
    dice: ({ i }) => ({ x: `x = ${pis(i, 12)}`, m: `m = cos ${pis(i, 12)} = ${ac(senoDe(i + 6))}`, que: i % 24 === 6 || i === 18 ? 'En la cima y en el fondo, pendiente 0.' : Math.cos(i * PI / 12) > 0 ? 'El seno sube: el coseno es positivo.' : 'El seno baja: el coseno es negativo.' }),
  },

  /* Derivadas trascendentes: la pendiente de eˣ es su propia altura; la tangente corta al eje a 1 de distancia. */
  pendienteExp: {
    inicio: { x: 1 },
    plano: ({ x }) => { const y = Math.exp(x); return { x: [-4, 4], y: [-1, 8], curvas: [{ base: E }], zonas: [{ puntos: [[x - 1, 0], [x, 0], [x, y]] }], segmentos: [{ p: [x - 1, 0, x, 0], t: '1', d: 's', sep: 7 }, { p: [x, 0, x, y], e: 'acento', t: num(y), d: 'e' }, { p: [x - 1, 0, x, y], e: 'fina' }] }; },
    asas: [{ nombre: 'El punto de la curva', en: e => [e.x, Math.exp(e.x)], dicho: e => `x vale ${num(e.x)}`, mueve: (e, x) => ({ x: cada(x, .5, -1, 2) }), pasa: (e, d) => ({ x: clamp(e.x + d / 2, -1, 2) }) }],
    dice: ({ x }) => { const y = num(Math.exp(x), 3), a = x === 0 ? '=' : '≈'; return { alto: `e<sup>${num(x)}</sup> ${a} ${y}`, m: `m = ${frHtml(y, 1)} = ${ac(y)}` }; },
  },

  /* Derivación implícita: la tangente a x² + y² = 25 y su pendiente −x/y. */
  tangenteCirculo: {
    inicio: { i: 2 },
    plano: ({ i }) => { const [x, y] = VUELTA[i], L = .9; return { x: [-8, 8], y: [-7, 7], curvas: [{ circulo: [0, 0, 5] }], rectas: y ? [{ m: -x / y, b: y + x * x / y, e: 'acento' }] : [{ por: [[x, -7], [x, 7]], e: 'acento' }], segmentos: [{ p: [0, 0, x, y], e: 'fina' }], rectos: [[x, y, [-x, -y], y > 0 || (y === 0 && x > 0) ? [-y, x] : [y, -x]]] }; },
    asas: [{ nombre: 'El punto de la circunferencia', en: e => VUELTA[e.i], dicho: e => pto(VUELTA[e.i]), mueve: (e, x, y) => { let k = 0, m = 1e9; VUELTA.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; k = i; } }); return { i: k }; }, pasa: (e, d) => ({ i: (e.i + d + 12) % 12 }) }],
    dice: ({ i }) => { const [x, y] = VUELTA[i]; return { P: pto([x, y]), m: `y' = −${frHtml('x', 'y')} = ${y && x >= 0 && y > 0 ? '' : `−${frHtml(num(x), num(y))}`}${y ? (x >= 0 && y > 0 ? '' : ' = ') + ac(frac(-x, y)) : ''}`, que: !y ? 'Entre 0 no se divide: la tangente es vertical.' : !x ? 'Arriba vale 0: la tangente es horizontal.' : 'Siempre perpendicular al radio.' }; },
  },

  /* Métodos de integración: el área bajo 1/x, de 1 a b, es el logaritmo natural de b. */
  areaLn: {
    inicio: { b: 2 },
    plano: ({ b }) => ({ x: [-.4, 7], y: [-.35, 2], libre: true, alto: 330, rejaY: .5, pasoY: 1, pasoX: 1, curvas: [{ cociente: [[1], [0, 1]], de: [.45, 7] }], zonas: b > 1 ? [{ bajo: { cociente: [[1], [0, 1]] }, de: [1, b], c: 'fuerte' }] : [], segmentos: [{ p: [1, 0, 1, 1], e: 'fina' }, { p: [b, 0, b, 1 / b], e: 'acento' }], notas: b >= 2 ? [{ p: [Math.min(1.62, (1 + b) / 2), .27], t: num(Math.log(b)), c: 'fg-t--acento' }] : [] }),
    asas: [{ nombre: 'Hasta dónde llega el área', en: e => [e.b, 0], dicho: e => e.b === E ? 'hasta e' : `hasta ${e.b}`, mueve: (e, x) => ({ b: cerca(x, HASTA) }), pasa: (e, d) => ({ b: sig(e.b, HASTA, d) }) }],
    dice: ({ b }) => { const t = b === E ? 'e' : String(b); return { int: `${integral(1, ac(t), frHtml('dx', 'x'))} = ln ${t}`, vale: b === 1 ? 'ln 1 = 0' : b === E ? 'ln e = 1' : `ln ${t} ≈ ${num(Math.log(b), 3)}`, que: b === 1 ? 'De 1 a 1 no hay área.' : b === E ? 'En e el área mide exactamente 1.' : 'Mientras más lejos, más despacio crece.' }; },
  },

  /* Métodos de integración: con Bx adentro el arco se aprieta B veces y su área se divide entre B. */
  arco: {
    inicio: { B: 1 },
    plano: ({ B }) => ({ pi: .25, cadaPi: .5, x: [-.04, 1.06], y: [-.18, 1.45], alto: 300, rejaY: .5, pasoY: 1, margen: [30, 12, 18, 42], curvas: [{ f: 'sen', B, de: [0, 1.06] }], zonas: [{ bajo: { f: 'sen', B }, de: [0, 1 / B], c: 'fuerte' }] }),
    asas: [{ nombre: 'Donde termina el arco', en: e => [PI / e.B, 0], dicho: e => `B vale ${e.B}`, mueve: (e, x) => ({ B: cerca(PI / Math.max(x, .1), [1, 2, 3, 4]) }), pasa: (e, d) => ({ B: ent(e.B - d, 1, 4) }) }],
    dice: ({ B }) => ({ int: `${integral(0, B === 1 ? 'π' : 'π/' + B, `sen ${B === 1 ? '' : ac(B)}x dx`)} = ${frac(2, B)}`, regla: B === 1 ? `${SUMA}sen x dx = −cos x + C` : `${SUMA}sen ${B}x dx = −${frHtml(1, B)} cos ${B}x + C`, por: B === 1 ? 'Un arco del seno mide 2.' : `¿Por qué se divide entre ${B}? Porque el arco se aprieta ${B} veces.`, que: B === 1 ? 'Sin número adentro, nada se divide.' : `El arco de sen x mide 2; éste, ${[, , 'la mitad', 'la tercera parte', 'la cuarta parte'][B]}.` }),
  },

  /* Desigualdades: multiplicar los dos lados. Con un negativo, los caminos se cruzan: el orden se voltea. */
  voltea: {
    inicio: { k: 1 },
    pinta: (capa, { k }) => {
      const P = lienzo(capa, 452, 330), g = P.g, X = v => 226 + v * 31, y1 = 52, y2 = 186, a = -2, b = 3;
      for (const y of [y1, y2]) { crea('line', { class: 'fg-eje', x1: 14, x2: 438, y1: y, y2: y }, g); for (let i = -6; i <= 6; i++) { crea('line', { class: 'fg-eje', x1: X(i), x2: X(i), y1: y - (i ? 5 : 9), y2: y + (i ? 5 : 9) }, g); } }
      rotulo(P.letras, X(0), y1 + 29, '0', 'fg-t--num'); rotulo(P.letras, X(0), y2 + 29, '0', 'fg-t--num');
      for (const [v, c] of [[a, ''], [b, 'acento']]) { crea('line', { class: 'fg-linea fg-linea--fina' + (c ? ' fg-linea--acento' : ''), x1: X(v), y1, x2: X(v * k), y2 }, g); crea('circle', { class: 'fg-punto' + (c ? ' fg-punto--acento' : ''), cx: X(v), cy: y1, r: 7 }, g); crea('circle', { class: 'fg-punto' + (c ? ' fg-punto--acento' : ''), cx: X(v * k), cy: y2, r: 7 }, g); rotulo(P.letras, X(v), y1 - 17, String(v), c ? 'fg-t--acento' : ''); rotulo(P.letras, X(v * k), y2 + 31, String(v * k), c ? 'fg-t--acento' : ''); }
      const Z = i => 126 + i * 66; crea('line', { class: 'fg-eje', x1: Z(0), x2: Z(3), y1: 276, y2: 276 }, g); [-2, -1, 1, 2].forEach((v, i) => { crea('line', { class: 'fg-eje', x1: Z(i), x2: Z(i), y1: 269, y2: 283 }, g); rotulo(P.letras, Z(i), 310, String(v), 'fg-t--num'); }); rotulo(P.letras, Z(0) - 24, 282, 'por', 'fg-t--num', { 'text-anchor': 'end' });
      return P;
    },
    asas: [{ nombre: 'Por cuánto se multiplica', en: e => [126 + [-2, -1, 1, 2].indexOf(e.k) * 66, 276], dicho: e => `por ${num(e.k)}`, r: 9, mueve: (e, x) => ({ k: [-2, -1, 1, 2][ent((x - 126) / 66, 0, 3)] }), pasa: (e, d) => ({ k: sig(e.k, [-2, -1, 1, 2], d) }) }],
    dice: ({ k }) => ({ antes: '−2 &lt; 3', despues: `${num(-2 * k)} ${ac(k > 0 ? '&lt;' : '&gt;')} ${num(3 * k)}`, que: k > 0 ? 'Por un positivo, el orden no cambia.' : 'Por un negativo, se cruzan: el orden se voltea.' }),
  },

  /* Desigualdades: la misma solución en la recta, con símbolos y como intervalo. */
  intervalo: {
    inicio: { a: -1, b: 4 },
    pinta: (capa, { a, b }) => {
      const P = lienzo(capa, 452, 170), g = P.g, X = v => 226 + v * 34, y = 82;
      crea('line', { class: 'fg-eje', x1: 10, x2: 442, y1: y, y2: y }, g); for (let i = -6; i <= 6; i++) { crea('line', { class: 'fg-eje', x1: X(i), x2: X(i), y1: y - 6, y2: y + 6 }, g); rotulo(P.letras, X(i), y + 36, String(i), i === a || i === b ? 'fg-t--acento' : 'fg-t--num'); }
      crea('line', { class: 'fg-linea fg-linea--acento', style: 'stroke-width:9', x1: X(a) + 14, x2: X(b), y1: y, y2: y }, g); crea('circle', { class: 'fg-punto fg-punto--acento', cx: X(b), cy: y, r: 7 }, g);
      return { ...P, x: x => (x - 226) / 34, X };
    },
    asas: [{ nombre: 'Donde empieza, sin incluirlo', en: e => [e.a, 82], dicho: e => `desde ${num(e.a)}`, mueve: (e, x) => ({ a: ent(x, -5, e.b - 1) }), pasa: (e, d) => ({ a: ent(e.a + d, -5, e.b - 1) }) },
      { nombre: 'Donde termina, incluido', llena: true, en: e => [e.b, 82], dicho: e => `hasta ${num(e.b)}`, mueve: (e, x) => ({ b: ent(x, e.a + 1, 5) }), pasa: (e, d) => ({ b: ent(e.b + d, e.a + 1, 5) }) }],
    dice: ({ a, b }) => ({ des: `${num(a)} &lt; x ≤ ${num(b)}`, int: `(${num(a)}, ${num(b)}]` }),
  },

  /* Cramer: x + y = 5 y kx + y = 2. Cuando Δ = 0 las rectas son paralelas y no hay cruce. */
  delta: {
    inicio: { k: 0 },
    plano: ({ k }) => { const x = 3 / (1 - k); return { x: [-5, 7], y: [-3, 9], curvas: [{ poli: [5, -1] }, { poli: [2, -k], e: 'acento' }], puntos: k === 1 ? [] : [{ p: [x, 5 - x], t: pto([x, 5 - x]), d: k === 2 ? 'o' : 'ne', r: 7 }] }; },
    asas: [{ nombre: 'La segunda recta', en: e => [-2, 2 + 2 * e.k], dicho: e => `k vale ${num(e.k)}`, mueve: (e, x, y) => ({ k: ent((y - 2) / 2, -2, 2) }), pasa: (e, d) => ({ k: ent(e.k + d, -2, 2) }) }],
    dice: ({ k }) => ({ segunda: poli([k, 'x'], [1, 'y']) + ' = 2', delta: `Δ = 1 · 1 − 1 · ${neg(k)} = ${ac(num(1 - k))}`, sol: k === 1 ? 'no hay cruce' : `x = ${frHtml(3, num(1 - k))}${1 - k === 1 || 3 % (1 - k) === 0 ? ` = ${num(3 / (1 - k))}` : ''}`, que: k === 1 ? 'Δ = 0: son paralelas y Cramer no sirve.' : 'Δ no es 0: se cruzan en un punto.' }),
  },

  /* Binomio de Newton: el renglón n del triángulo da los coeficientes de (a + b)ⁿ. */
  pascal: {
    inicio: { n: 3 },
    pinta: (capa, { n }) => {
      const P = lienzo(capa, 452, 320), g = P.g, C = (m, k) => { let v = 1; for (let i = 0; i < k; i++) v = v * (m - i) / (i + 1); return Math.round(v); }, X = (r, k) => 250 + (k - r / 2) * 66, Y = r => 34 + r * 50;
      caja(g, X(n, 0) - 30, Y(n) - 21, n * 66 + 60, 42, 'media');
      if (n > 1) for (let k = 1; k < n; k++) for (const j of [k - 1, k]) crea('line', { class: 'fg-linea fg-linea--fina', x1: X(n - 1, j) + (X(n, k) - X(n - 1, j)) * .34, y1: Y(n - 1) + 17, x2: X(n - 1, j) + (X(n, k) - X(n - 1, j)) * .7, y2: Y(n) - 17 }, g);
      for (let r = 0; r <= 5; r++) for (let k = 0; k <= r; k++) rotulo(P.letras, X(r, k), Y(r) + 8, String(C(r, k)), r === n ? 'fg-t--acento fg-t--pieza' : r === n - 1 ? 'fg-t--pieza' : 'fg-t--tenue');
      crea('line', { class: 'fg-eje', x1: 34, x2: 34, y1: Y(0), y2: Y(5) }, g); for (let r = 0; r <= 5; r++) { crea('line', { class: 'fg-eje', x1: 27, x2: 41, y1: Y(r), y2: Y(r) }, g); rotulo(P.letras, 14, Y(r) + 6, String(r), 'fg-t--num'); }
      return P;
    },
    asas: [{ nombre: 'El renglón', en: e => [34, 34 + e.n * 50], dicho: e => `renglón ${e.n}`, r: 9, mueve: (e, x, y) => ({ n: ent((y - 34) / 50, 0, 5) }), pasa: (e, d) => ({ n: ent(e.n - d, 0, 5) }) }],
    dice: ({ n }) => { const C = k => { let v = 1; for (let i = 0; i < k; i++) v = v * (n - i) / (i + 1); return Math.round(v); }, p = (l, e) => e === 0 ? '' : l + (e > 1 ? `<sup>${e}</sup>` : ''), T = Array.from({ length: n + 1 }, (_, k) => (C(k) > 1 ? ac(C(k)) : '') + (p('a', n - k) + p('b', k) || '1')), m = n < 3 ? n + 1 : Math.ceil((n + 1) / 2);
      return { p: `(a + b)<sup>${n}</sup>`, l1: '= ' + T.slice(0, m).join(' + '), l2: T.length > m ? '+ ' + T.slice(m).join(' + ') : '', que: `Renglón ${n}: ${n + 1} ${n ? 'términos' : 'término'}, y en cada uno los exponentes suman ${n}.` }; },
  },

  /* Teorema del residuo: el residuo de dividir entre x − a es la altura en a. P(x) = x³ − x² − 4x + 4. */
  residuo: {
    inicio: { a: 3 },
    plano: ({ a }) => { const y = a ** 3 - a * a - 4 * a + 4; return { x: [-4, 5], y: [-4, 11.4], libre: true, alto: 380, rejaY: 1, pasoY: 2, curvas: [{ poli: [4, -4, -1, 1] }], segmentos: y ? [{ p: [a, 0, a, y], e: 'acento' }] : [], puntos: [{ p: [a, y], e: 'acento', r: 7, t: y ? num(y) : '', d: a < 0 ? 'no' : a === 3 ? 'o' : 'ne' }] }; },
    asas: [{ nombre: 'El valor de a', en: e => [e.a, 0], dicho: e => `a vale ${num(e.a)}`, mueve: (e, x) => ({ a: ent(x, -2, 3) }), pasa: (e, d) => ({ a: ent(e.a + d, -2, 3) }) }],
    dice: ({ a }) => { const y = a ** 3 - a * a - 4 * a + 4; return { div: a ? menosDe('x', a) : 'x', R: `P(${num(a)}) = ${ac(num(y))}`, que: y ? `Sobra ${num(y)}: ${a ? menosDe('x', a) : 'x'} no es factor.` : `Residuo 0: ${menosDe('x', a)} es factor.` }; },
  },

  /* Álgebra de funciones: en cada x se suman las dos alturas. f(x) = 3x − 2 y g(x) = x + 4. */
  alturas: {
    inicio: { x: 1 },
    plano: ({ x }) => { const f = 3 * x - 2, g = x + 4; return { x: [-3, 4], y: [-6, 11.4], libre: true, alto: 390, rejaY: 1, pasoY: 2, pasoX: 1, curvas: [{ poli: [-2, 3], e: 'fina' }, { poli: [4, 1], e: 'fina' }, { poli: [2, 4], e: 'acento' }], segmentos: [{ p: [x, 0, x, g] }, { p: [x + .07, g, x + .07, f + g], e: 'acento' }], puntos: [{ p: [x, g], r: 5 }, { p: [x, f], r: 5 }, { p: [x, f + g], e: 'acento', r: 7, t: num(f + g), d: 'no' }], notas: [{ p: [-2.5, 2.75], t: 'g' }, { p: [-.7, -5.5], t: 'f', a: 'start' }, { p: [-1.5, -2.6], t: 'f + g', c: 'fg-t--acento', a: 'end' }] }; },
    asas: [{ nombre: 'El valor de x', en: e => [e.x, 0], dicho: e => `x vale ${num(e.x)}`, mueve: (e, x) => ({ x: ent(x, -1, 2) }), pasa: (e, d) => ({ x: ent(e.x + d, -1, 2) }) }],
    dice: ({ x }) => { const f = 3 * x - 2, g = x + 4; return { f: `f(${num(x)}) = ${num(f)}`, g: `g(${num(x)}) = ${num(g)}`, s: `(f + g)(${num(x)}) = ${num(f)} + ${g} = ${ac(num(f + g))}` }; },
  },

  /* Composición: las dos máquinas en un orden y en el otro. f eleva al cuadrado; g resta 3. */
  compuesta: {
    inicio: { x: 5 },
    pinta: (capa, { x }) => {
      const P = lienzo(capa, 452, 330), g = P.g, fila = (y, A, B, a, b, c) => {
        rotulo(P.letras, 24, y + 7, String(a)); flecha(g, 44, 72, y); caja(g, 76, y - 28, 88, 56, A[2]); rotulo(P.letras, 120, y + 8, A[1], 'fg-t--pieza'); rotulo(P.letras, 120, y - 38, A[0], 'fg-t--tenue');
        flecha(g, 168, 194, y); rotulo(P.letras, 220, y + 7, String(b)); flecha(g, 246, 272, y); caja(g, 276, y - 28, 88, 56, B[2]); rotulo(P.letras, 320, y + 8, B[1], 'fg-t--pieza'); rotulo(P.letras, 320, y - 38, B[0], 'fg-t--tenue'); flecha(g, 368, 396, y); rotulo(P.letras, 422, y + 7, String(c), 'fg-t--acento'); };
      const f = ['f', 'x^2', 'fuerte'], h = ['g', 'x − 3', 'media']; fila(66, h, f, x, x - 3, (x - 3) ** 2); fila(186, f, h, x, x * x, x * x - 3);
      const Z = i => 86 + i * 47; crea('line', { class: 'fg-eje', x1: Z(0), x2: Z(6), y1: 278, y2: 278 }, g); for (let i = 0; i <= 6; i++) { crea('line', { class: 'fg-eje', x1: Z(i), x2: Z(i), y1: 271, y2: 285 }, g); rotulo(P.letras, Z(i), 312, String(i), 'fg-t--num'); } rotulo(P.letras, Z(0) - 24, 284, 'x', 'fg-t--eje', { 'text-anchor': 'end' });
      return P;
    },
    asas: [{ nombre: 'El valor de x', en: e => [86 + e.x * 47, 278], dicho: e => `x vale ${e.x}`, r: 9, mueve: (e, x) => ({ x: ent((x - 86) / 47, 0, 6) }), pasa: (e, d) => ({ x: ent(e.x + d, 0, 6) }) }],
    dice: ({ x }) => ({ fg: `f(g(${x})) = f(${num(x - 3)}) = ${ac((x - 3) ** 2)}`, gf: `g(f(${x})) = g(${x * x}) = ${ac(num(x * x - 3))}`, que: x === 2 ? 'Con 2 coinciden de casualidad.' : 'No es el mismo número: el orden importa.' }),
  },

  /* Continuidad: el pedazo de la derecha sube y baja hasta que cierra el salto. 2x − 1 si x < 3; x + b si x ≥ 3. */
  cierra: {
    inicio: { b: 0 },
    plano: ({ b }) => ({ x: [-1, 7], y: [-2, 10], curvas: [{ poli: [-1, 2], de: [-1, 3] }, { poli: [b, 1], de: [3, 7], e: 'acento' }], segmentos: b === 2 ? [] : [{ p: [3, 5, 3, 3 + b], e: 'punteada' }], puntos: b === 2 ? [] : [{ p: [3, 5], e: 'hueco', r: 7 }] }),
    asas: [{ nombre: 'El pedazo de la derecha', llena: true, en: e => [3, 3 + e.b], dicho: e => `b vale ${num(e.b)}`, mueve: (e, x, y) => ({ b: ent(y - 3, -2, 5) }), pasa: (e, d) => ({ b: ent(e.b + d, -2, 5) }) }],
    dice: ({ b }) => ({ der: `x ${b < 0 ? '−' : '+'} ${ac(Math.abs(b))}`, li: '2 · 3 − 1 = 5', ld: `3 ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${ac(num(3 + b))}`, que: b === 2 ? 'Los dos lados llegan a 5: continua.' : `Un salto de ${num(Math.abs(2 - b))}: discontinua.` }),
  },

  /* Distancia de un punto a una recta: P va a donde sea y la fórmula lo mide contra 3x + 4y − 15 = 0. */
  mide: {
    inicio: { P: [-2, -1] },
    plano: ({ P: [x, y] }) => { const v = 3 * x + 4 * y - 15, Q = [x - 3 * v / 25, y - 4 * v / 25], s = Math.sign(v); return { x: [-5, 7], y: [-3, 8], rectas: [{ m: -.75, b: 3.75 }], segmentos: v ? [{ p: [x, y, ...Q], e: 'acento', t: num(Math.abs(v) / 5), d: 'no' }] : [], rectos: v ? [[...Q, [3 * s, 4 * s], [4, -3]]] : [], notas: [{ p: [x + (v > 0 ? .75 : -.75), y + (v > 0 ? .35 : -.75)], t: 'P', c: 'fg-t--acento' }] }; },
    asas: [{ nombre: 'El punto P', llena: true, ...mueveA((e, v) => v[0] !== undefined, 'P', -4, 6, -2, 7) }],
    dice: ({ P: [x, y] }) => { const v = 3 * x + 4 * y - 15, a = Math.abs(v); return { P: `P${pto([x, y])}`, arriba: `|3(${num(x)}) + 4(${num(y)}) − 15| = |${num(v)}|`, d: `d = ${frHtml(a, 5)} = ${ac(num(a / 5))}`, que: v === 0 ? 'Está sobre la recta: d = 0.' : v < 0 ? 'De este lado sale negativo: por eso el valor absoluto.' : 'De este lado sale positivo.' }; },
  },

  /* Números complejos: a + bi es un punto; multiplicarlo por i le da un cuarto de vuelta. */
  porI: {
    inicio: { z: [3, 2] },
    plano: ({ z: [a, b] }) => ({ x: [-6, 6], y: [-6, 6], paso: 2, ejes: ['real', 'imaginario'], margen: [30, 34, 44, 26], segmentos: [{ p: [0, 0, a, b] }, { p: [0, 0, -b, a], e: 'acento' }, { p: [a, 0, a, b], e: 'punteada' }, { p: [0, b, a, b], e: 'punteada' }], rectos: [[0, 0, [a, b], [-b, a]]], puntos: [{ p: [-b, a], e: 'acento', r: 7, t: 'iz', d: (a >= 0 ? 'n' : 's') + (-b < 0 ? 'o' : 'e') }] }),
    asas: [{ nombre: 'El complejo z', ...mueveA((e, v) => v[0] || v[1], 'z', -4, 4, -4, 4) }],
    dice: ({ z: [a, b] }) => { const c = (x, y) => (x || !y ? num(x) : '') + (y ? `${x ? (y > 0 ? ' + ' : ' − ') : y < 0 ? '−' : ''}${Math.abs(y) === 1 ? '' : Math.abs(y)}i` : ''); return { z: `z = ${c(a, b)}`, p: pto([a, b]), iz: `iz = ${ac(c(-b, a))}` }; },
  },

  /* División de un segmento: P se desliza de A(−4, −2) a B(8, 4); la razón compara los dos pedazos. */
  razon: {
    inicio: { k: 4 },
    plano: ({ k }) => { const P = [-4 + 2 * k, -2 + k]; return { x: [-6, 10], y: [-5, 7], segmentos: [{ p: [-4, -2, ...P], e: 'acento', t: String(k), d: 'no' }, { p: [...P, 8, 4], t: String(6 - k), d: 'no' }], puntos: [{ p: [-4, -2], t: 'A', d: 's', r: 7 }, { p: [8, 4], t: 'B', d: 'n', r: 7 }, ...[1, 2, 3, 4, 5].map(i => ({ p: [-4 + 2 * i, -2 + i], r: 3 }))], notas: [{ p: [P[0] + .8, P[1] - 1.35], t: 'P', c: 'fg-t--acento' }] }; },
    asas: [{ nombre: 'El punto P', en: e => [-4 + 2 * e.k, -2 + e.k], dicho: e => `razón ${e.k} a ${6 - e.k}`, mueve: (e, x, y) => ({ k: ent(((x + 4) * 2 + (y + 2)) / 5, 1, 5) }), pasa: (e, d) => ({ k: ent(e.k + d, 1, 5) }) }],
    dice: ({ k }) => { const q = 6 - k, r = frac(k, q); return { r: `r = ${frHtml('AP', 'PB')} = ${frHtml(k, q)}${mcd(k, q) > 1 || q === 1 ? ` = ${ac(r)}` : ''}`, x: `x = ${num(-4 + 2 * k)}`, P: `P${pto([-4 + 2 * k, -2 + k])}`, que: k === 3 ? 'A la mitad, r = 1.' : k < 3 ? 'Más cerca de A: r menor que 1.' : 'Más cerca de B: r mayor que 1.' }; },
  },

  /* Rectas notables: A(−4, 0) y B(4, 0) quietos; al mover C, G siempre queda adentro y O y H pueden salirse. */
  centros: {
    inicio: { C: [2, 6] },
    plano: ({ C: [x, y] }) => { const G_ = [x / 3, y / 3], O = [0, (x * x + y * y - 16) / 2 / y], H = [x, (16 - x * x) / y]; return { x: [-8, 8], y: [-7, 8], paso: 4, zonas: [{ puntos: [[-4, 0], [4, 0], [x, y]] }], segmentos: [{ p: [-4, 0, 4, 0] }, { p: [4, 0, x, y] }, { p: [x, y, -4, 0] }], puntos: [{ p: [-4, 0], t: 'A', d: 's', r: 5 }, { p: [4, 0], t: 'B', d: 's', r: 5 }, { p: O, t: 'O', d: x < 0 ? 'e' : x ? 'o' : 'so', r: 6 }, { p: H, t: 'H', d: x < 0 ? 'o' : x ? 'e' : 'no', r: 6 }, { p: G_, t: 'G', e: 'acento', d: x < 0 ? 'so' : x ? 'se' : 'e', r: 7 }, { p: [x, y], t: 'C', d: 'n', e: 'hueco', r: .01, sep: 17 }] }; },
    asas: [{ nombre: 'El vértice C', ...mueveA((e, v) => v[1] >= 3, 'C', -6, 6, 3, 7) }],
    dice: ({ C: [x, y] }) => { const a = (x + 4) ** 2 + y * y, b = (x - 4) ** 2 + y * y, L = [64, a, b].sort((p, q) => p - q), t = Math.sign(L[0] + L[1] - L[2]), v = (...o) => o[t + 1]; return { tipo: v('Obtusángulo', 'Rectángulo', 'Acutángulo'), dO: v('afuera', 'en la hipotenusa', 'adentro'), dH: v('afuera', 'en el vértice recto', 'adentro'), que: v('O y H se salen; G, no.', 'O es el punto medio de la hipotenusa.', 'Los tres quedan adentro.') }; },
  },

  /* Radicales con letras: de cada par de factores iguales sale uno. */
  pares: {
    inicio: { n: 7 },
    pinta: (capa, { n }) => {
      const P = lienzo(capa, 452, 336), g = P.g, k = Math.floor(n / 2), m = Math.ceil(n / 2), U = 52, X = i => 74 + i * 66;
      crea('path', { class: 'fg-linea', d: `M22 104l12 -8l18 58V22H${X(m - 1) + U + 14}` }, g);
      for (let i = 0; i < n; i++) { const c = Math.floor(i / 2), f = i % 2; caja(g, X(c), 34 + (f ? 0 : 58), U, U, c < k ? 'media' : 'falta'); rotulo(P.letras, X(c) + U / 2, 34 + (f ? 0 : 58) + 34, 'x', 'fg-t--pieza'); }
      for (let c = 0; c < k; c++) { crea('line', { class: 'fg-linea fg-linea--fina', x1: X(c) + U / 2, x2: X(c) + U / 2, y1: 150, y2: 176 }, g); crea('path', { class: 'fg-punta', d: `M${X(c) + U / 2} 186l-7 -13h14z` }, g); caja(g, X(c), 192, U, U, 'llena'); rotulo(P.letras, X(c) + U / 2, 226, 'x', 'fg-t--sobre'); }
      const Z = i => 60 + (i - 1) * 42; crea('line', { class: 'fg-eje', x1: Z(1), x2: Z(9), y1: 286, y2: 286 }, g); for (let i = 1; i <= 9; i++) { crea('line', { class: 'fg-eje', x1: Z(i), x2: Z(i), y1: 279, y2: 293 }, g); rotulo(P.letras, Z(i), 320, String(i), 'fg-t--num'); }
      return P;
    },
    asas: [{ nombre: 'Cuántas x hay adentro', en: e => [60 + (e.n - 1) * 42, 286], dicho: e => `${e.n} equis`, r: 9, mueve: (e, x) => ({ n: ent((x - 60) / 42 + 1, 1, 9) }), pasa: (e, d) => ({ n: ent(e.n + d, 1, 9) }) }],
    dice: ({ n }) => { const k = Math.floor(n / 2), s = e => e === 1 ? 'x' : `x<sup>${e}</sup>`, r = t => `<span class="fg-raiz">√<span>${t}</span></span>`; return { raiz: `${r(s(n))} = ${k ? ac(s(k)) : ''}${n % 2 ? r('x') : ''}`, cuenta: n === 1 ? 'no hay par' : `${n} = 2 · ${k}${n % 2 ? ' + 1' : ''}`, que: n % 2 ? (k ? 'Sobra una sin pareja: se queda adentro.' : 'Sola no sale.') : 'Todas tienen pareja: no queda nada adentro.' }; },
  },

  /* Signos: −3 por 2, por 1, por 0… El resultado sube de 3 en 3 y, pasado el cero, sigue subiendo: menos por menos da más. */
  veces: {
    inicio: { a: -3, k: 2 },
    pinta: (capa, { a, k }) => {
      const P = lienzo(capa, 452, 290), g = P.g, X = v => 226 + v * 29, s = Math.sign(a * k), y = 150, n = Math.abs(k);
      crea('line', { class: 'fg-eje', x1: 14, x2: 438, y1: 206, y2: 206 }, g); for (let i = -7; i <= 7; i++) { crea('line', { class: 'fg-eje', x1: X(i), x2: X(i), y1: i % 3 ? 201 : 196, y2: i % 3 ? 211 : 216 }, g); if (i % 3 === 0) rotulo(P.letras, X(i), 236, String(i), 'fg-t--num'); }
      if (k < 0) { const R = n * Math.abs(a) * 29; for (let i = 0; i < n; i++) crea('path', { class: 'fg-linea fg-linea--punteada', d: `M${X(i * a)} ${y}L${X((i + 1) * a)} ${y}` }, g); crea('path', { class: 'fg-linea fg-linea--punteada', d: `M${X(a * n)} ${y}A${R} ${Math.min(R, 104)} 0 0 1 ${X(-a * n)} ${y}` }, g); }
      for (let i = 0; i < n; i++) { flecha(g, X(i * 3 * s), X((i + 1) * 3 * s), y, 'acento'); rotulo(P.letras, X((i + .5) * 3 * s), y - 13, (s > 0 ? '+' : '−') + Math.abs(a), 'fg-t--acento'); if (i) crea('circle', { class: 'fg-punto', cx: X(i * 3 * s), cy: y, r: 4 }, g); }
      crea('circle', { class: 'fg-punto', cx: X(0), cy: y, r: 5 }, g); if (k) crea('line', { class: 'fg-linea fg-linea--punteada', x1: X(a * k), x2: X(a * k), y1: y, y2: 200 }, g);
      return { ...P, x: x => (x - 226) / 29, X };
    },
    asas: [{ nombre: 'Por cuánto se multiplica', en: e => [e.a * e.k, 206], dicho: e => `por ${num(e.k)}`, r: 9, mueve: (e, x) => ({ k: ent(x / e.a, -2, 2) }), pasa: (e, d) => ({ k: ent(e.k - d, -2, 2) }) }],
    dice: ({ a, k }) => ({ ...Object.fromEntries([2, 1, 0, -1, -2].map(q => { const t = `(${num(a)}) × ${neg(q)} = ${num(a * q)}`; return ['v' + (q + 2), q === k ? ac(t) : t]; })), que: k > 0 ? 'Negativo por positivo: negativo.' : k ? 'Menos por menos: ya pasó al otro lado.' : 'Cero veces: no se mueve.' }),
  },

  /* Fracciones: en cuántas partes se corta el entero y cuántas se toman. */
  partes: {
    inicio: { n: 3, d: 4 },
    pinta: (capa, { n, d }) => {
      const P = lienzo(capa, 452, 300), g = P.g, X0 = 34, W = 384, y = 62, H = 92, u = W / d;
      caja(g, X0, y, W, H, 'tenue'); if (n) caja(g, X0, y, n * u, H, 'fuerte'); for (let i = 1; i < d; i++) crea('line', { class: 'fg-corte', x1: X0 + i * u, x2: X0 + i * u, y1: y, y2: y + H }, g); caja(g, X0, y, W, H, 'borde');
      rotulo(P.letras, X0, y + H + 25, '0', 'fg-t--num'); rotulo(P.letras, X0 + W, y + H + 25, '1', 'fg-t--num'); if (n && n < d) { const c = mcd(n, d); fraccion(P.letras, X0 + n * u, y + H + 30, String(n / c), String(d / c), 'fg-t--acento'); }
      const Z = i => 56 + (i - 2) * 34; crea('line', { class: 'fg-eje', x1: Z(2), x2: Z(10), y1: 258, y2: 258 }, g); for (let i = 2; i <= 10; i++) { crea('line', { class: 'fg-eje', x1: Z(i), x2: Z(i), y1: 252, y2: 264 }, g); rotulo(P.letras, Z(i), 289, String(i), 'fg-t--num'); } rotulo(P.letras, Z(10) + 22, 264, 'partes', 'fg-t--num', { 'text-anchor': 'start' });
      return P;
    },
    asas: [{ nombre: 'Cuántas partes se toman', en: e => [34 + e.n * 384 / e.d, 62], dicho: e => e.n + ' partes', mueve: (e, x) => ({ n: ent((x - 34) / 384 * e.d, 0, e.d) }), pasa: (e, d) => ({ n: ent(e.n + d, 0, e.d) }) },
      { nombre: 'En cuántas partes se corta', en: e => [56 + (e.d - 2) * 34, 258], dicho: e => e.d + ' partes iguales', mueve: (e, x) => { const d = ent((x - 56) / 34 + 2, 2, 10); return { d, n: Math.min(e.n, d) }; }, pasa: (e, s) => { const d = ent(e.d + s, 2, 10); return { d, n: Math.min(e.n, d) }; } }],
    dice: ({ n, d }) => { const c = mcd(n, d) || 1, v = n / d, t = +v.toFixed(3); return { f: frHtml(ac(n), ac(d)) + (n && c > 1 ? ` = ${n === d ? '1' : frHtml(n / c, d / c)}` : ''), div: `${n} ÷ ${d} = ${Math.abs(t - v) < 1e-9 ? num(v, 3) : v.toFixed(3) + '…'}`, que: `El entero se corta en ${d}; se ${n === 1 ? 'toma 1' : 'toman ' + n}.` }; },
  },

  /* Potencias: cada vez que el exponente baja 1, la barra se parte a la mitad. Pasa por 1 y nunca llega a 0. */
  escalera: {
    inicio: { n: 3 },
    pinta: (capa, { n }) => {
      const P = lienzo(capa, 452, 348), g = P.g, X0 = 66, u = 41, y = i => 6 + (3 - i) * 49, H = 35;
      for (let i = 3; i >= -3; i--) { const w = Math.max(3, u * 2 ** i), yo = i === n; caja(g, X0, y(i), w, H, yo ? 'llena' : 'media'); rotulo(P.letras, X0 - 14, y(i) + 25, `2^{${menos(i)}}`, yo ? 'fg-t--acento' : 'fg-t--tenue', { 'text-anchor': 'end' }); const x = X0 + w + 14; if (i < 0) fraccion(P.letras, x + 12, y(i) + H / 2, '1', String(2 ** -i), yo ? 'fg-t--acento' : 'fg-t--tenue'); else rotulo(P.letras, i === 3 ? X0 + w / 2 : x + 4, y(i) + 25, String(2 ** i), i === 3 ? 'fg-t--pieza' + (yo ? ' fg-t--sobre' : '') : yo ? 'fg-t--acento' : 'fg-t--tenue', { 'text-anchor': i === 3 ? 'middle' : 'start' }); }
      return P;
    },
    asas: [{ nombre: 'El exponente', en: e => [414, 23 + (3 - e.n) * 49], dicho: e => `2 a la ${num(e.n)}`, r: 9, mueve: (e, x, y) => ({ n: ent(3 - (y - 23) / 49, -3, 3) }), pasa: (e, d) => ({ n: ent(e.n + d, -3, 3) }) }],
    dice: ({ n }) => ({ p: `2${EXP[n]} = ${ac(n < 0 ? frHtml(1, 2 ** -n) : 2 ** n)}`, sale: n === 3 ? '2 · 2 · 2 = 8' : `${n + 1 < 0 ? frHtml(1, 2 ** (-n - 1)) : 2 ** (n + 1)} ÷ 2 = ${n < 0 ? frHtml(1, 2 ** -n) : 2 ** n}`, que: n > 0 ? 'Un factor menos: la mitad.' : n === 0 ? 'La mitad de 2 es 1: por eso 2⁰ = 1.' : `Sigue la mitad: 2${EXP[n]} es ${n === -1 ? '1 entre 2' : `1 entre 2${EXP[-n]}`}, nunca un negativo.` }),
  },

  /* Potencias y raíces: el lado da el área; el área, el lado. */
  lado: {
    inicio: { l: 5 },
    pinta: (capa, { l }) => {
      const P = lienzo(capa, 440, 392), g = P.g, u = 33, x0 = 62, y0 = 356;
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) caja(g, x0 + i * u, y0 - (j + 1) * u, u - 3, u - 3, i < l && j < l ? 'fuerte' : 'tenue');
      rotulo(P.letras, x0 + l * u / 2, y0 + 25, String(l)); rotulo(P.letras, x0 - 12, y0 - l * u / 2 + 7, String(l), '', { 'text-anchor': 'end' });
      return P;
    },
    asas: [{ nombre: 'El lado del cuadrado', en: e => [62 + e.l * 33 - 1.5, 356 - e.l * 33 - 1.5], dicho: e => `lado ${e.l}`, mueve: (e, x, y) => ({ l: ent(((x - 62) / 33 + (356 - y) / 33) / 2, 1, 10) }), pasa: (e, d) => ({ l: ent(e.l + d, 1, 10) }) }],
    dice: ({ l }) => ({ pot: `${l}² = ${l} × ${l} = ${ac(l * l)}`, raiz: `${radical(l * l)} = ${ac(l)}` }),
  },

  /* Expresiones: x + x son dos tiras; x · x, un cuadrado. */
  dosx: {
    inicio: { x: 3 },
    pinta: (capa, { x }) => {
      const P = lienzo(capa, 452, 330), g = P.g, u = 32, y0 = 262, xa = 34, xb = 204;
      for (let i = 0; i < 2; i++) for (let j = 0; j < x; j++) caja(g, xa + i * (u + 8), y0 - (j + 1) * u, u - 3, u - 3, 'media');
      for (let i = 0; i < x; i++) for (let j = 0; j < x; j++) caja(g, xb + i * u, y0 - (j + 1) * u, u - 3, u - 3, 'fuerte');
      rotulo(P.letras, xa + u + 3, y0 + 30, 'x + x'); rotulo(P.letras, xa + u + 3, y0 + 58, String(2 * x), 'fg-t--acento'); rotulo(P.letras, xb + x * u / 2, y0 + 30, 'x · x'); rotulo(P.letras, xb + x * u / 2, y0 + 58, String(x * x), 'fg-t--acento');
      rotulo(P.letras, xb - 14, y0 - x * u / 2 + 7, 'x', '', { 'text-anchor': 'end' });
      return P;
    },
    asas: [{ nombre: 'Cuánto mide x', en: e => [204 + e.x * 32 - 1.5, 262 - e.x * 32 - 1.5], dicho: e => `x vale ${e.x}`, mueve: (e, x, y) => ({ x: ent(((x - 204) / 32 + (262 - y) / 32) / 2, 1, 7) }), pasa: (e, d) => ({ x: ent(e.x + d, 1, 7) }) }],
    dice: ({ x }) => ({ vale: `x = ${ac(x)}`, suma: `2x = ${2 * x}`, producto: `x² = ${x * x}`, que: x === 2 ? 'Con 2 coinciden de casualidad.' : `${2 * x} y ${x * x}: no son lo mismo.` }),
  },

  /* Expresiones: k(x + c) es un rectángulo cortado en dos. */
  reparte: {
    inicio: { x: 4, k: 4, c: 3 },
    pinta: (capa, { x, k, c }) => {
      const P = lienzo(capa, 452, 290), g = P.g, u = 36, x0 = 62, y0 = 238, h = k * u;
      for (let i = 0; i < x + c; i++) for (let j = 0; j < k; j++) caja(g, x0 + i * u + (i < x ? 0 : 5), y0 - (j + 1) * u, u - 3, u - 3, i < x ? 'media' : 'fuerte');
      rotulo(P.letras, x0 - 14, y0 - h / 2 + 7, String(k), '', { 'text-anchor': 'end' }); rotulo(P.letras, x0 + x * u / 2, y0 + 26, 'x'); rotulo(P.letras, x0 + x * u + 5 + c * u / 2, y0 + 26, String(c));
      rotulo(P.letras, x0 + x * u / 2, y0 - h - 16, k + 'x'); rotulo(P.letras, x0 + x * u + 5 + c * u / 2, y0 - h - 16, String(k * c), 'fg-t--acento');
      return P;
    },
    asas: [{ nombre: 'Cuánto mide x', en: e => [62 + e.x * 36 + 1, 238], dicho: e => `x vale ${e.x}`, mueve: (e, x) => ({ x: ent((x - 62) / 36, 1, 6) }), pasa: (e, d) => ({ x: ent(e.x + d, 1, 6) }) }],
    dice: ({ x, k, c }) => ({ vale: `x = ${ac(x)}`, junto: `${k}(${x} + ${c}) = ${k} · ${x + c} = ${k * (x + c)}`, partes: `${k} · ${x} + ${k} · ${c} = ${k * x} + ${ac(k * c)} = ${k * (x + c)}`, mal: `${k} · ${x} + ${c} = ${k * x + c}` }),
  },

  /* Productos notables: el cuadrado de una suma es dos cuadrados y dos rectángulos. a + b siempre mide 8. */
  cuadradoSuma: {
    inicio: { a: 5 },
    pinta: (capa, { a }) => {
      const P = lienzo(capa, 440, 392), g = P.g, u = 41, b = 8 - a, x0 = 58, y0 = 358, xb = x0 + a * u, yb = y0 - a * u, G = 3;
      caja(g, x0, yb, a * u - G, a * u - G, 'media'); caja(g, xb, yb, b * u, a * u - G, 'fuerte'); caja(g, x0, yb - b * u, a * u - G, b * u - G, 'fuerte'); caja(g, xb, yb - b * u, b * u, b * u - G, 'media');
      const t = (x, y, w, h, s, n) => { if (Math.min(w, h) < 50 && Math.max(w, h) < 60) rotulo(P.letras, x + w / 2, y + h / 2 + 7, String(n), 'fg-t--pieza'); else { rotulo(P.letras, x + w / 2, y + h / 2 + 7, `${s} = ${n}`, 'fg-t--pieza', w < 70 ? { transform: `rotate(-90 ${x + w / 2} ${y + h / 2})` } : {}); } };
      t(x0, yb, a * u, a * u, 'a^2', a * a); t(xb, yb, b * u, a * u, 'ab', a * b); t(x0, yb - b * u, a * u, b * u, 'ab', a * b); t(xb, yb - b * u, b * u, b * u, 'b^2', b * b);
      rotulo(P.letras, x0 + a * u / 2, y0 + 24, 'a'); rotulo(P.letras, xb + b * u / 2, y0 + 24, 'b'); rotulo(P.letras, x0 - 14, y0 - a * u / 2 + 7, 'a', '', { 'text-anchor': 'end' }); rotulo(P.letras, x0 - 14, yb - b * u / 2 + 7, 'b', '', { 'text-anchor': 'end' });
      return P;
    },
    asas: [{ nombre: 'Dónde se corta', en: e => [58 + e.a * 41 - 1.5, 358 - e.a * 41 - 1.5], dicho: e => `a vale ${e.a} y b, ${8 - e.a}`, r: 9, mueve: (e, x, y) => ({ a: ent(((x - 58) / 41 + (358 - y) / 41) / 2, 1, 7) }), pasa: (e, d) => ({ a: ent(e.a + d, 1, 7) }) }],
    dice: ({ a }) => { const b = 8 - a; return { todo: `(${a} + ${b})² = 64`, cuadros: `${a}² + ${b}² = ${a * a + b * b}`, faltan: `2 · ${a} · ${b} = ${ac(2 * a * b)}`, suma: `${a * a + b * b} + ${2 * a * b} = 64` }; },
  },

  /* Fracciones: se cortan en pedazos iguales hasta que las dos se cuentan con el mismo pedazo. */
  cortes: {
    inicio: { n: 6, A: [2, 3], B: [1, 4] },
    pinta: (capa, { n, A, B }) => {
      const P = lienzo(capa, 460, 356), g = P.g, X0 = 56, W = 300, H = 54, u = W / n, bien = [A, B].map(([, d]) => n % d === 0), Y = [6, 78, 172];
      [A, B].forEach(([a, b], i) => { const y = Y[i], w = W * a / b, k = w / u; fraccion(P.letras, 24, y + H / 2, String(a), String(b));
        caja(g, X0, y, W, H, 'tenue'); caja(g, X0, y, w, H, i ? 'fuerte' : 'media'); for (let j = 1; j < n; j++) crea('line', { class: 'fg-corte', x1: X0 + j * u, x2: X0 + j * u, y1: y, y2: y + H }, g); caja(g, X0, y, W, H, 'borde');
        if (bien[i]) fraccion(P.letras, 398, y + H / 2, String(k), String(n), 'fg-t--acento'); else { const j = Math.floor(k + 1e-9); caja(g, X0 + j * u, y, u, H, 'falta'); rotulo(P.letras, 372, y + H / 2 + 7, 'no cabe', 'fg-t--num', { 'text-anchor': 'start' }); } });
      const y = Y[2]; if (bien[0] && bien[1]) { const p = n * A[0] / A[1], q = n * B[0] / B[1]; caja(g, X0, y, W, H, 'tenue'); caja(g, X0, y, p * u, H, 'media'); caja(g, X0 + p * u, y, q * u, H, 'fuerte'); for (let j = 1; j < n; j++) crea('line', { class: 'fg-corte', x1: X0 + j * u, x2: X0 + j * u, y1: y, y2: y + H }, g); caja(g, X0, y, W, H, 'borde'); fraccion(P.letras, 398, y + H / 2, String(p + q), String(n), 'fg-t--acento'); rotulo(P.letras, 24, y + H / 2 + 8, '+'); }
      else { caja(g, X0, y, W, H, 'falta'); rotulo(P.letras, X0 + W / 2, y + H / 2 + 7, 'todavía no se juntan', 'fg-t--tenue'); }
      const Z = i => X0 + (i - 2) * W / 10; crea('line', { class: 'fg-eje', x1: Z(2), x2: Z(12), y1: 290, y2: 290 }, g); for (let i = 2; i <= 12; i++) { crea('line', { class: 'fg-eje', x1: Z(i), x2: Z(i), y1: 284, y2: 296 }, g); rotulo(P.letras, Z(i), 322, String(i), 'fg-t--num'); } rotulo(P.letras, X0 + W + 12, 296, 'pedazos', 'fg-t--num', { 'text-anchor': 'start' });
      return P;
    },
    asas: [{ nombre: 'En cuántos pedazos se corta', en: e => [56 + (e.n - 2) * 30, 290], dicho: e => e.n + ' pedazos', mueve: (e, x) => ({ n: ent((x - 56) / 30 + 2, 2, 12) }), pasa: (e, d) => ({ n: ent(e.n + d, 2, 12) }) }],
    dice: ({ n, A, B }) => { const a = n % A[1] === 0, b = n % B[1] === 0, p = n * A[0] / A[1], q = n * B[0] / B[1]; return { n: `${n} pedazos`, primera: a ? `${frHtml(A[0], A[1])} = ${frHtml(p, n)}` : `${frHtml(A[0], A[1])} no sale exacta`, segunda: b ? `${frHtml(B[0], B[1])} = ${frHtml(q, n)}` : `${frHtml(B[0], B[1])} no sale exacta`, suma: a && b ? `${frHtml(p, n)} + ${frHtml(q, n)} = ${ac(frHtml(p + q, n))}` : 'todavía no', que: a && b ? 'Mismo pedazo: ya se suman.' : 'Pedazos distintos: no se suman.' }; },
  },
};

export function movil(svg, nombre, o) {
  const M = MOVILES[nombre];
  let e = { ...M.inicio, ...o }, P;
  svg.classList.add('fg');
  // «fijo»: el mismo dibujo, quieto: acompaña a una cuenta, sin asas ni nada que avisar
  const fijo = !!e.fijo, asas = fijo ? [] : M.asas || [];
  const capa = crea('g', {}, svg);
  const manos = asas.map(a => {
    const cual = asa(svg, a.nombre, {
      mueve: (x, y) => cambia(a.mueve(e, P.x(x), P.y(y))),
      pasa: (d, k) => cambia(a.pasa ? a.pasa(e, d, k) : null),
      r: a.r,
    });
    if (a.llena) cual.g.classList.add('fg-asa--llena');
    return cual;
  });
  function cambia(n) {
    if (!n) return;
    const v = { ...e, ...n };
    if (JSON.stringify(v) === JSON.stringify(e)) return;
    e = v; pinta(); avisa(svg);
  }
  function pinta() {
    capa.replaceChildren();
    P = M.plano ? plano(capa, { ...M.plano(e), acomoda: fijo ? null : asas.map(a => a.en(e)).filter(Boolean) }) : M.pinta(capa, e, cambia, svg);
    if (M.mas) M.mas(P, e);
    manos.forEach((m, i) => { const q = asas[i].en(e); m.g.style.display = q ? '' : 'none'; if (q) m.en(P.X(q[0]), P.Y(q[1]), asas[i].dicho && asas[i].dicho(e)); });
    if (M.dice && !fijo) dice(svg, M.dice(e));
    if (P.limpia) P.limpia();
  }
  svg.__limpia = () => P.limpia && P.limpia();
  svg.__figura = { va: v => { e = { ...e, ...v }; pinta(); }, estado: () => e };
  if (fijo) return pinta();
  refleja(svg, () => e, v => { e = v; pinta(); });
  // todos los estados a los que se llega con las flechas (o los que diga «todos»), para medir la letra
  largos(svg, () => {
    if (!M.dice) return [];
    if (M.todos) return M.todos(e).map(M.dice);
    const vistos = new Map([[JSON.stringify(e), e]]), cola = [e];
    while (cola.length && vistos.size < 500) {
      const x = cola.shift();
      for (const a of M.asas || []) if (a.pasa) for (const [d, k] of [[1, 'ArrowUp'], [-1, 'ArrowDown'], [1, 'ArrowRight'], [-1, 'ArrowLeft']]) {
        const n = a.pasa(x, d, k); if (!n) continue;
        const v = { ...x, ...n }, c = JSON.stringify(v); if (!vistos.has(c)) { vistos.set(c, v); cola.push(v); }
      }
    }
    return [...vistos.values()].map(M.dice);
  });
  pinta();
}
document.querySelectorAll('svg[data-movil]').forEach(svg => {
  try { movil(svg, svg.dataset.movil, JSON.parse(svg.dataset.o || '{}')); }
  catch (e) { console.error('moviles: ' + svg.dataset.movil, svg.dataset.o, e); }
});
