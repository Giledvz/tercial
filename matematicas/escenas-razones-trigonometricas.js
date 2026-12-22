/* Escena de «Razones trigonométricas»: el triángulo crece sin cambiar su ángulo y luego el ángulo
   se abre. Mismo contrato que las de Matemáticas: la escena es { update(dt), still() }; el reloj
   compartido sólo la avanza cuando se ve y, con movimiento reducido, dibuja su cuadro final. Usa su
   propio atributo (data-escena-rt).

   ---------------- El triángulo y sus tres razones ----------------
   θ está en A, abajo a la izquierda; el ángulo recto, en C, abajo a la derecha, y B, arriba de C. Así
   el triángulo es rectángulo en todo momento: B y C comparten la x, y A y C, la y.
   1. Aparece el triángulo de lados 3, 4 y 5 (CO = 3, CA = 4, H = 5), con cada lado nombrado y medido.
      A la derecha, las tres razones, cada una con sus medidas: CO/H = 3/5 = 0.6, CA/H = 4/5 = 0.8 y
      CO/CA = 3/4 = 0.75.
   2. Crece sin cambiar θ: cada lado del primero, por 2 (6, 8 y 10) y luego por 3 (9, 12 y 15). Las
      medidas cambian en vivo; las razones, no. Queda una copia punteada de cada triángulo anterior:
      los tres comparten θ.
   3. Vuelve a 6, 8 y 10 y se borran las copias. La hipotenusa se queda en 10 y θ cambia: B recorre un
      arco de radio 10 alrededor de A (punteado). Se detiene en 30°, 45° y 60°. Al abrirse θ, CO crece
      y CA se achica: CO/H sube y CA/H baja. Ése es el cuadro final, el que se ve con movimiento
      reducido.
   Cada cambio lleva su pausa y nada se queda quieto a medio camino. Las medidas se escriben con dos
   decimales a lo más, y las razones salen de los mismos lados que se dibujan: lo escrito vale lo que
   mide lo dibujado. Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__rt la congela en
   cualquier instante y devuelve dónde quedó cada cosa. Todo se comprueba al cargar. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const GRADO = Math.PI / 180;
// Una medida con dos decimales a lo más: 4.5, 8.66, 10.
const medida = v => String(Math.round(v * 100) / 100);
// «=» sólo si lo escrito vale exactamente eso; si se redondeó, «≈» (8.66/10 da 0.866, no 0.87).
const exacta = v => Math.abs(v - Math.round(v * 100) / 100) < 1e-9;
const igual = ok => ok ? '=' : '≈';

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}

/* ---------- El triángulo (unidades del viewBox, 440 × 272) ---------- */
const U = 18;                                  // px por unidad de longitud
const A = { x: 24, y: 236 };                   // el vértice de θ
const TH0 = Math.atan2(3, 4) / GRADO;          // θ del triángulo de 3, 4 y 5: 36.87°
const H2 = 10;                                 // la hipotenusa que se queda fija en la segunda parte
const PARADAS = [30, 45, 60];

/* ---------- Las razones, a la derecha ---------- */
const PX = 296;                                // orilla izquierda de la columna de las razones
const FILA_Y = [92, 144, 196];                 // la raya de cada fracción
const NOMBRES_X = 312, IGUAL1 = 335, MEDIDAS_X = 363, IGUAL2 = 392, DECIMAL_X = 402;
const RAYA_NOMBRE = 12, RAYA_MEDIDA = 18;      // media raya de cada fracción
const FILAS = [['CO', 'H'], ['CA', 'H'], ['CO', 'CA']];
const NOTA_Y = [240, 257];

// Comprobaciones al cargar: los triángulos más grandes caben y no tocan la columna de las razones.
(function () {
  const maxCA = Math.max(4 * 3, H2 * Math.cos(PARADAS[0] * GRADO));
  const maxCO = Math.max(3 * 3, H2 * Math.sin(PARADAS[2] * GRADO));
  if (A.x + maxCA * U + 8 + 46 > PX) throw new Error('razones: el triángulo choca con la columna de las razones');
  if (A.y - maxCO * U < 40) throw new Error('razones: el triángulo no cabe arriba');
  if (Math.abs(Math.tan(TH0 * GRADO) - 0.75) > 1e-12) throw new Error('razones: θ no es el del triángulo de 3, 4 y 5');
})();

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = {};
  let t = 0.4;
  L.triangulo = t; t += 0.8;                   // aparece el triángulo de 3, 4 y 5
  L.lados = t; t += 0.9;                       // los nombres y las medidas de sus lados
  L.filas = [t, t + 0.6, t + 1.2]; t += 1.8;   // las tres razones, una por una
  t += 2.2;                                    // se leen
  L.crece = [[1, 2], [2, 3]].map(([k0, k1]) => {
    const s = { k0, k1, copia: t, inicio: t + 0.5, dura: 2.6 };
    t = s.inicio + s.dura;
    s.fin = t;
    t += 3.0;                                  // la pausa: las medidas cambiaron, las razones no
    return s;
  });
  L.borra = t; t += 0.7;                       // se borran las copias
  L.encoge = { inicio: t, dura: 1.8 }; t += 1.8; t += 0.6;
  L.arco = t; t += 0.8;                        // el arco que recorre B: la hipotenusa no cambia
  let de = TH0;
  L.gira = PARADAS.map((a, i) => {
    const s = { de, a, inicio: t, dura: i === 0 ? 1.8 : 2.6 };
    t = s.inicio + s.dura;
    s.fin = t;
    t += i === PARADAS.length - 1 ? 3.4 : 2.6; // la pausa en 30°, 45° y 60°
    de = a;
    return s;
  });
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();

// La forma en el instante t: la hipotenusa (en unidades) y θ (en grados).
function formaEn(t) {
  let k = 1;
  for (const s of L.crece) if (t >= s.inicio) k = s.k0 + (s.k1 - s.k0) * suave((t - s.inicio) / s.dura);
  if (t < L.encoge.inicio) return { h: 5 * k, th: TH0 };
  k = 3 - suave((t - L.encoge.inicio) / L.encoge.dura);
  if (t < L.gira[0].inicio) return { h: 5 * k, th: TH0 };
  let th = TH0;
  for (const s of L.gira) if (t >= s.inicio) th = s.de + (s.a - s.de) * suave((t - s.inicio) / s.dura);
  return { h: H2, th };
}

// Las notas de abajo a la derecha: cambian con un fundido corto (sale la anterior, entra la nueva).
const NOTAS = [
  { t: 0, lineas: ['', ''] },
  { t: L.crece[0].inicio, lineas: ['Cada lado del primero,', 'por 2.'] },
  { t: L.crece[0].fin, lineas: ['Las medidas cambian;', 'las razones, no.'] },
  { t: L.crece[1].inicio, lineas: ['Cada lado del primero,', 'por 3.'] },
  { t: L.crece[1].fin, lineas: ['Las medidas cambian;', 'las razones, no.'] },
  { t: L.borra, lineas: ['', ''] },
  { t: L.arco, lineas: ['H se queda en 10', 'y θ se abre.'] },
  // en la tele esto ya lo dice la frase de abajo: aquí, por qué
  { t: L.gira[2].fin, lineas: ['CO/H sube', 'y CA/H baja.'], tele: ['CO crece', 'y CA se achica.'] }
];
const lineasDe = n => (n.tele && document.documentElement.hasAttribute('data-proyeccion') ? n.tele : n.lineas);
function notaEn(t) {
  let i = 0;
  while (i + 1 < NOTAS.length && t >= NOTAS[i + 1].t) i++;
  const u = (t - NOTAS[i].t) / 0.6;
  if (i === 0 || u >= 1) return { lineas: lineasDe(NOTAS[i]), op: 1 };
  return u < 0.5 ? { lineas: lineasDe(NOTAS[i - 1]), op: 1 - 2 * u } : { lineas: lineasDe(NOTAS[i]), op: 2 * u - 1 };
}

function triangulo(svg) {
  const root = svg.closest('[data-triangulo]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;

  texto(svg, { x: A.x, y: 22, class: 'rt-rotulo' }, 'TRIÁNGULO');
  texto(svg, { x: PX, y: 22, class: 'rt-rotulo' }, 'RAZONES');

  /* Lo de atrás: el arco que recorre B y las copias punteadas; encima, el triángulo, su ángulo
     recto, θ y las medidas de sus lados (con borde del color del fondo: las líneas pasan por detrás). */
  const recorrido = make('path', { class: 'rt-recorrido' }, svg);
  const copias = L.crece.map(() => make('path', { class: 'rt-copia' }, svg));
  const lados = make('path', { class: 'rt-lado' }, svg);
  const recto = make('path', { class: 'rt-recto' }, svg);
  const arco = make('path', { class: 'rt-arco' }, svg);
  const theta = texto(svg, { class: 'rt-angulo', 'text-anchor': 'middle' }, 'θ');
  const etCA = texto(svg, { class: 'rt-medida rt-cifra', 'text-anchor': 'middle' }, '');
  const etCO = texto(svg, { class: 'rt-medida rt-cifra' }, '');
  const etH = texto(svg, { class: 'rt-medida rt-cifra', 'text-anchor': 'end' }, '');

  /* La columna de las razones: qué divide, con sus medidas, y el resultado. */
  const estado = texto(svg, { x: PX, y: 50, class: 'rt-estado rt-cifra' }, '');
  const filas = FILAS.map(([arriba, abajo], i) => {
    const y = FILA_Y[i];
    const g = make('g', { opacity: 0 }, svg);
    texto(g, { x: NOMBRES_X, y: y - 5, class: 'rt-nombre rt-cifra', 'text-anchor': 'middle' }, arriba);
    make('path', { d: `M${NOMBRES_X - RAYA_NOMBRE} ${y}H${NOMBRES_X + RAYA_NOMBRE}`, class: 'rt-raya' }, g);
    texto(g, { x: NOMBRES_X, y: y + 14, class: 'rt-nombre rt-cifra', 'text-anchor': 'middle' }, abajo);
    const ig1 = texto(g, { x: IGUAL1, y: y + 4.5, class: 'rt-igual', 'text-anchor': 'middle' }, '=');
    const num = texto(g, { x: MEDIDAS_X, y: y - 5, class: 'rt-num rt-cifra', 'text-anchor': 'middle' }, '');
    make('path', { d: `M${MEDIDAS_X - RAYA_MEDIDA} ${y}H${MEDIDAS_X + RAYA_MEDIDA}`, class: 'rt-raya' }, g);
    const den = texto(g, { x: MEDIDAS_X, y: y + 14, class: 'rt-num rt-cifra', 'text-anchor': 'middle' }, '');
    const ig2 = texto(g, { x: IGUAL2, y: y + 4.5, class: 'rt-igual', 'text-anchor': 'middle' }, '=');
    const dec = texto(g, { x: DECIMAL_X, y: y + 4.5, class: 'rt-valor rt-cifra' }, '');
    return { g, num, den, dec, ig1, ig2 };
  });
  const notas = NOTA_Y.map(y => texto(svg, { x: PX, y, class: 'rt-nota rt-cifra' }, ''));

  /* ---------- Dibujar el instante t ---------- */
  let t = 0, congelada = false, foto = null;
  const aparece = (tiempo, desde, dura) => suave((tiempo - desde) / dura);

  function dibuja(tiempo) {
    const f = formaEn(tiempo);
    const s = Math.sin(f.th * GRADO), c = Math.cos(f.th * GRADO);
    const co = f.h * s, ca = f.h * c;
    // El ángulo recto, exacto: C comparte la y de A, y B comparte la x de C.
    const Cx = r2(A.x + ca * U), By = r2(A.y - co * U);
    const B = { x: Cx, y: By }, C = { x: Cx, y: A.y };
    const op = aparece(tiempo, L.triangulo, 0.8);
    set(lados, { d: `M${A.x} ${A.y}H${Cx}V${By}Z`, opacity: op });

    const lado = Math.min(12, 0.3 * ca * U, 0.3 * co * U);
    set(recto, { d: `M${r2(Cx - lado)} ${A.y}V${r2(A.y - lado)}H${Cx}`, opacity: op });

    const ra = Math.min(30, 0.42 * ca * U);
    set(arco, { d: `M${A.x + ra} ${A.y}A${r2(ra)} ${r2(ra)} 0 0 0 ${r2(A.x + ra * c)} ${r2(A.y - ra * s)}`, opacity: op });
    // θ va en la bisectriz, con aire hacia los dos lados: en un ángulo cerrado, más lejos de A.
    const mitad = f.th / 2 * GRADO, rl = Math.max(ra + 12, 12.5 / Math.sin(mitad));
    set(theta, { x: A.x + rl * Math.cos(mitad), y: A.y - rl * Math.sin(mitad) + 5, opacity: op });

    // Las medidas, cada una junto a su lado y por fuera del triángulo.
    const opL = aparece(tiempo, L.lados, 0.6);
    etCA.textContent = 'CA ' + igual(exacta(ca)) + ' ' + medida(ca);
    set(etCA, { x: (A.x + Cx) / 2, y: A.y + 19, opacity: opL });
    etCO.textContent = 'CO ' + igual(exacta(co)) + ' ' + medida(co);
    set(etCO, { x: Cx + 8, y: (A.y + By) / 2 + 4.5, opacity: opL });
    etH.textContent = 'H ' + igual(exacta(f.h)) + ' ' + medida(f.h);
    const mx = (A.x + Cx) / 2, my = (A.y + By) / 2;
    set(etH, { x: mx - 12 * s, y: my - 12 * c + 4.5, opacity: opL });

    // Las copias punteadas de los triángulos anteriores: comparten A y θ.
    const quitaCopias = 1 - aparece(tiempo, L.borra, 0.7);
    const opCopias = L.crece.map((sc, i) => {
      const o = aparece(tiempo, sc.copia, 0.5) * quitaCopias;
      const k = sc.k0, cca = 4 * k * U, cco = 3 * k * U;
      set(copias[i], { d: `M${A.x} ${A.y}H${r2(A.x + cca)}V${r2(A.y - cco)}Z`, opacity: o });
      return o;
    });

    // El arco que recorre B mientras la hipotenusa se queda en 10.
    const opArco = aparece(tiempo, L.arco, 0.8);
    const R = H2 * U, a0 = 27 * GRADO, a1 = 63 * GRADO;
    set(recorrido, {
      d: opArco > 0 ? `M${r2(A.x + R * Math.cos(a0))} ${r2(A.y - R * Math.sin(a0))}A${R} ${R} 0 0 0 ${r2(A.x + R * Math.cos(a1))} ${r2(A.y - R * Math.sin(a1))}` : 'M0 0',
      opacity: opArco
    });

    // Las razones: las medidas de los mismos lados que se dibujan y su división.
    const pares = [[co, f.h], [ca, f.h], [co, ca]];
    const valores = pares.map(([p, q]) => p / q);
    filas.forEach((fila, i) => {
      fila.num.textContent = medida(pares[i][0]);
      fila.den.textContent = medida(pares[i][1]);
      fila.dec.textContent = medida(valores[i]);
      const [p, q] = pares[i], vp = Math.round(p * 100) / 100, vq = Math.round(q * 100) / 100;
      fila.ig1.textContent = igual(exacta(p) && exacta(q));
      fila.ig2.textContent = igual(exacta(vp / vq));
      set(fila.g, { opacity: aparece(tiempo, L.filas[i], 0.5) });
    });

    // Arriba: primero θ no cambia; después, cuánto mide.
    let textoEstado = '', opEstado = 0;
    if (tiempo < L.borra + 0.35) {
      textoEstado = 'θ no cambia';
      opEstado = aparece(tiempo, L.lados, 0.6) * (1 - aparece(tiempo, L.borra, 0.35));
    } else {
      textoEstado = 'θ ' + igual(Math.abs(f.th - Math.round(f.th)) < 1e-6) + ' ' + Math.round(f.th) + '°';
      opEstado = aparece(tiempo, L.arco, 0.6);
    }
    estado.textContent = textoEstado;
    set(estado, { opacity: opEstado });

    const n = notaEn(tiempo);
    notas.forEach((nota, i) => { nota.textContent = n.lineas[i]; set(nota, { opacity: n.op }); });

    foto = {
      t: tiempo, h: f.h, th: f.th, co, ca, A: { ...A }, B, C, U,
      lados: { CA: etCA.textContent, CO: etCO.textContent, H: etH.textContent, op: opL },
      filas: filas.map((fila, i) => ({ num: fila.num.textContent, den: fila.den.textContent, dec: fila.dec.textContent, valor: valores[i] })),
      copias: opCopias, arco: opArco, estado: textoEstado, opEstado, notas: n.lineas.slice(), opNota: n.op, op
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? L.fin : 0;
    dibuja(t);
  }
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();

  // Para las pruebas: la línea de tiempo y dónde queda todo en un instante.
  svg.__rt = {
    L, U, A, H2, TH0, PARADAS, formaEn,
    t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };

  return {
    update(dt) { if (!congelada && t < L.fin) { t = Math.min(L.fin, t + dt); dibuja(t); } },
    still() { t = L.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { triangulo };
const scenes = [...document.querySelectorAll('[data-escena-rt]')]
  .filter(svg => factories[svg.dataset.escenaRt])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaRt](svg) }));
let frame = 0, previous = 0;

function stop() { cancelAnimationFrame(frame); frame = 0; previous = 0; }
function tick(timestamp) {
  frame = 0;
  if (document.hidden || reducedMotion.matches) return;
  const dt = previous ? Math.min((timestamp - previous) / 1000, 1 / 20) : 0;
  previous = timestamp;
  if (dt > 0) for (const scene of scenes) if (scene.visible) scene.update(dt);
  schedule();
}
function schedule() {
  if (frame || document.hidden || reducedMotion.matches) return;
  if (!scenes.some(scene => scene.visible)) { previous = 0; return; }
  frame = requestAnimationFrame(tick);
}
function applyPreference() {
  stop();
  for (const scene of scenes) {
    scene.svg.toggleAttribute('data-quieta', reducedMotion.matches);
    if (reducedMotion.matches) scene.still();
    else scene.update(0);
  }
  schedule();
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.find(candidate => candidate.svg === entry.target);
      if (scene) scene.visible = entry.isIntersecting;
    }
    if (!scenes.some(scene => scene.visible)) stop();
    schedule();
  }, { threshold: .1 });
  scenes.forEach(scene => observer.observe(scene.svg));
} else {
  scenes.forEach(scene => { scene.visible = true; });
}
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreference);
else reducedMotion.addListener(applyPreference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else schedule(); });
window.addEventListener('pagehide', stop);
window.addEventListener('pageshow', schedule);
applyPreference();
