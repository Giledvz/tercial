/* Escena de «La circunferencia»: un punto P le da la vuelta a un centro C y siempre queda a la misma distancia.
   Mismo contrato que las de Matemáticas: la escena es { update(dt), still() }; el reloj compartido sólo la avanza
   cuando se ve y, con movimiento reducido, dibuja su cuadro final. Usa su propio atributo (data-escena-cir).

   ---------------- Siempre a la misma distancia ----------------
   Unos ejes con la misma escala en x y en y (K unidades del dibujo por cada 1), de −0.5 a 13 en x y de −0.5 a 12
   en y. El centro, C(7, 6), y el radio, 5.
   1. Aparecen los ejes y el centro, C.
   2. P aparece en (10, 10). De C se avanza 3 a la derecha (el cateto horizontal) y luego se sube 4 (el vertical),
      con su ángulo recto; la hipotenusa, de C a P, es el radio: «r = 5». Al lado, las cuentas:
      (10 − 7)² + (10 − 6)² = 3² + 4² = 9 + 16 = 25.
   3. P da la vuelta, en cuatro tramos de un cuarto de vuelta, y deja dibujada la circunferencia. En cada tramo, el
      triángulo lo sigue: el cateto horizontal sale siempre de C, el vertical llega siempre a P, y la hipotenusa
      siempre mide 5. Se detiene en (3, 9), en (4, 2) y en (11, 3), y en cada parada las cuentas vuelven a dar 25:
      (−4)² + 3², (−3)² + (−4)² y 4² + (−3)². Al cuarto tramo regresa a (10, 10) y la circunferencia queda completa.
   4. La ecuación, renglón por renglón: (x − 7)² + (y − 6)² = 25; desarrollada, x² − 14x + 49 + y² − 12y + 36 = 25;
      y todo de un lado, la forma general, x² + y² − 14x − 12y + 60 = 0.
   Ése es el cuadro final, el que se ve con movimiento reducido.
   Cada tramo arranca y frena suave y lleva su pausa; nada se queda quieto a medio camino. Los letreros de los
   catetos y del radio sólo están en las paradas, donde miden lo que dicen (3, 4 y 5); mientras P se mueve, los
   catetos miden otra cosa y no llevan letrero, y la «P» tampoco. La «C» se aparta mientras el radio pasa por encima de ella.
   Lo escrito vale lo que mide lo dibujado: P está siempre sobre la circunferencia, los catetos son horizontal y
   vertical, el ángulo recto es de 90° de verdad porque los dos ejes tienen la misma escala, y la hipotenusa mide
   5K en cada cuadro.
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), las cuentas van a la derecha de la
   gráfica; en una angosta (el celular), abajo, con la misma escala. El acomodo se elige con el ancho del dibujo y
   cambia si cambia. Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__cir la congela en cualquier instante y
   devuelve dónde quedó cada cosa. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';
const num = n => (n < 0 ? MIN : '') + Math.abs(n);
const par = n => (n < 0 ? '(' + num(n) + ')' : num(n));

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

/* ---------- La geometría ---------- */
// K: unidades del dibujo por cada 1, la misma en x y en y.
const K = 21, LOX = -0.5, HIX = 13, LOY = -0.5, HIY = 12;
const C = { x: 7, y: 6 }, RADIO = 5;
// Las paradas de P, desde el centro: lo que avanza y lo que sube.
const PARADAS = [[3, 4], [-4, 3], [-3, -4], [4, -3]].map(([a, b]) => ({ a, b, x: C.x + a, y: C.y + b, ang: Math.atan2(b, a) }));
// El ángulo de cada parada, en orden creciente (P gira en contra de las manecillas): 53.13°, 143.13°, 216.87°,
// 306.87° y, al regresar, 413.13°.
const ANG = PARADAS.map(p => (p.ang < 0 ? p.ang + 2 * Math.PI : p.ang));
ANG.push(ANG[0] + 2 * Math.PI);
const ESQ = 0.42;                 // el lado de la marca del ángulo recto
const ANG_C = 98 * Math.PI / 180; // hacia dónde queda la «C», en el hueco más ancho entre los radios de las paradas
const ACOMODOS = {
  ancha: { W: 640, H: 330, O: { x: 26 - LOX * K, y: 20 + HIY * K }, panel: { x: 356, y: 44 } },
  estrecha: { W: 360, H: 620, O: { x: 22 - LOX * K, y: 20 + HIY * K }, panel: { x: 22, y: 330 } }
};
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
const GENERAL = { D: -2 * C.x, E: -2 * C.y, F: C.x * C.x + C.y * C.y - RADIO * RADIO };   // −14, −12 y 60

// Comprobaciones al cargar: los números que se escriben son los que miden los dibujos, y todo cabe.
for (const p of PARADAS) {
  if (p.a * p.a + p.b * p.b !== RADIO * RADIO) throw new Error('la circunferencia: una parada no está sobre ella');
  if (p.x <= 0 || p.y <= 0) throw new Error('la circunferencia: una parada toca un eje');
}
for (let i = 0; i < 4; i++) if (Math.abs(ANG[i + 1] - ANG[i] - Math.PI / 2) > 1e-9) throw new Error('la circunferencia: los tramos no son de un cuarto de vuelta');
if (GENERAL.F !== 60) throw new Error('la circunferencia: la forma general no cuadra');
if (C.x - RADIO <= 0 || C.y - RADIO <= 0 || C.x + RADIO + 0.9 > HIX || C.y + RADIO + 0.9 > HIY) throw new Error('la circunferencia: no cabe en los ejes');
for (const [nombre, Ac] of Object.entries(ACOMODOS)) {
  if (Ac.O.x + LOX * K - 18 < 0 || Ac.O.x + HIX * K + 22 > Ac.W) throw new Error('la circunferencia: no cabe de ancho (' + nombre + ')');
  if (Ac.O.y - HIY * K - 16 < 0 || Ac.O.y - LOY * K + 22 > Ac.H) throw new Error('la circunferencia: no cabe de alto (' + nombre + ')');
}

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = { paradas: [], tramos: [] };
  let t = 0.3;
  L.ejes = t; t += 1.0;
  L.C = t; t += 0.9;
  L.P = t; t += 0.9;
  L.catH = { inicio: t, dura: 1.2 }; t += 1.2;
  L.catV = { inicio: t, dura: 1.0 }; t += 1.0;
  L.recto = t; t += 0.5;
  L.radio = { inicio: t, dura: 1.2 }; t += 1.2;
  L.centro = t + 0.3;                                       // «C(7, 6), r = 5» en las cuentas
  L.paradas.push({ llega: t, letreros: t, cuentas: t + 0.5 }); t += 3.0;
  for (let i = 0; i < 4; i++) {
    const sale = t; t += 0.5;                               // se van los letreros y las cuentas de la parada
    L.tramos.push({ sale, inicio: t, dura: 2.4 }); t += 2.4;
    const fin = i === 3;
    L.paradas.push({ llega: t, letreros: t + 0.2, cuentas: t + 0.5 });
    t += fin ? 1.8 : 2.6;
  }
  L.ecuacion = t; t += 0.5;                                 // el rótulo y la ordinaria
  L.desarrollo = t + 0.9; L.generalF = t + 2.2; t += 3.6;
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const avance = (tiempo, tramo) => suave((tiempo - tramo.inicio) / tramo.dura);

// El ángulo de P en el instante t: quieto en cada parada; en cada tramo, un cuarto de vuelta que arranca y frena suave.
function anguloEn(tiempo) {
  let a = ANG[0];
  for (let i = 0; i < 4; i++) {
    const tr = L.tramos[i];
    if (tiempo >= tr.inicio) a = ANG[i] + (ANG[i + 1] - ANG[i]) * avance(tiempo, tr);
  }
  return a;
}
// Qué parada se ve (su índice en PARADAS) y qué tan visibles están sus letreros y sus cuentas.
function paradaEn(tiempo) {
  for (let j = L.paradas.length - 1; j >= 0; j--) {
    const p = L.paradas[j];
    if (tiempo >= p.llega - 1e-9) {
      const sale = j < 4 ? L.tramos[j].sale : Infinity;
      const quita = 1 - aparece(tiempo, sale, 0.4);
      return { i: j % 4, letreros: Math.min(aparece(tiempo, p.letreros, 0.5), quita), cuentas: quita, desdeCuentas: p.cuentas };
    }
  }
  return { i: 0, letreros: 0, cuentas: 0, desdeCuentas: Infinity };
}

function escenaCircunferencia(svg) {
  const root = svg.closest('[data-circunferencia]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.O.x + K * x, Y = y => Ac.O.y - K * y;
  const linea = (p, q) => `M${r2(X(p.x))} ${r2(Y(p.y))}L${r2(X(q.x))} ${r2(Y(q.y))}`;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  /* ---------- Armar los elementos del acomodo ---------- */
  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = {};

    // Los ejes, la cuadrícula y sus números.
    el.ejes = make('g', { opacity: 0 }, capa);
    let rej = '';
    for (let v = 1; v <= 12; v++) rej += `M${r2(X(v))} ${r2(Y(LOY))}V${r2(Y(HIY))}`;
    for (let v = 1; v <= 11; v++) rej += `M${r2(X(LOX))} ${r2(Y(v))}H${r2(X(HIX))}`;
    make('path', { class: 'cir-rejilla', d: rej }, el.ejes);
    make('path', { class: 'cir-eje', d: `M${r2(X(LOX))} ${r2(Ac.O.y)}H${r2(X(HIX) + 8)}M${r2(Ac.O.x)} ${r2(Y(LOY))}V${r2(Y(HIY) - 8)}` }, el.ejes);
    for (const v of [2, 4, 6, 8, 10, 12]) texto(el.ejes, { x: X(v), y: Ac.O.y + 16, class: 'cir-marca', 'text-anchor': 'middle' }, String(v));
    for (const v of [2, 4, 6, 8, 10]) texto(el.ejes, { x: Ac.O.x - 7, y: Y(v) + 4, class: 'cir-marca', 'text-anchor': 'end' }, String(v));
    texto(el.ejes, { x: X(HIX) + 12, y: Ac.O.y + 4, class: 'cir-marca cir-marca--letra' }, 'x');
    texto(el.ejes, { x: Ac.O.x - 7, y: Y(HIY) - 3, class: 'cir-marca cir-marca--letra', 'text-anchor': 'end' }, 'y');

    // La circunferencia, que P va dejando dibujada.
    el.traza = make('path', { class: 'cir-traza' }, capa);
    // El triángulo: los catetos, la marca del ángulo recto y la hipotenusa, que es el radio.
    el.catH = make('path', { class: 'cir-cateto' }, capa);
    el.catV = make('path', { class: 'cir-cateto' }, capa);
    el.recto = make('path', { class: 'cir-angulo' }, capa);
    el.radio = make('path', { class: 'cir-radio' }, capa);

    // Los puntos.
    el.ptC = make('circle', { class: 'cir-centro', cx: X(C.x), cy: Y(C.y), r: 3.8, opacity: 0 }, capa);
    el.ptP = make('circle', { class: 'cir-punto', r: 4.4, opacity: 0 }, capa);

    // Los letreros del dibujo: la «C» arriba del centro, en el hueco entre los radios de las paradas; la «P», por
    // fuera de la circunferencia; y en cada parada, lo que miden los catetos y el radio.
    const lc = { x: C.x + 0.95 * Math.cos(ANG_C), y: C.y + 0.95 * Math.sin(ANG_C) };
    el.lblC = texto(capa, { x: X(lc.x), y: Y(lc.y) + 4.5, class: 'cir-rotulo-fig', 'text-anchor': 'middle', opacity: 0 }, 'C');
    el.lblP = texto(capa, { class: 'cir-rotulo-fig cir-rotulo-fig--acento', 'text-anchor': 'middle', opacity: 0 }, 'P');
    const fs = 12.5;   // la letra de los letreros (px): para anclarlos sin medirlos
    el.letreros = PARADAS.map(p => {
      const g = make('g', { opacity: 0 }, capa);
      const sx = Math.sign(p.a), sy = Math.sign(p.b);
      // El cateto horizontal: por fuera del triángulo (abajo si P está arriba de C, y al revés).
      const yH = sy > 0 ? Y(C.y) + fs + 3 : Y(C.y) - 6;
      texto(g, { x: X(C.x + p.a / 2), y: yH, class: 'cir-medida', 'text-anchor': 'middle' }, String(Math.abs(p.a)));
      // El cateto vertical: por dentro, junto a él.
      texto(g, { x: X(p.x) - sx * 6, y: Y(C.y + p.b / 2) + fs * 0.36, class: 'cir-medida', 'text-anchor': sx > 0 ? 'end' : 'start' }, String(Math.abs(p.b)));
      // El radio: del lado contrario al del ángulo recto, anclado por la orilla que queda lejos de la línea.
      const u = { x: p.a / RADIO, y: p.b / RADIO };
      const esq = { x: p.a, y: 0 };                                // la esquina, desde C
      let n = { x: -u.y, y: u.x };
      if (esq.x * n.x + esq.y * n.y > 0) n = { x: -n.x, y: -n.y };
      const m = { x: C.x + u.x * RADIO / 2 + n.x * 0.6, y: C.y + u.y * RADIO / 2 + n.y * 0.6 };
      const base = Y(m.y) + (n.y > 0 ? -2 : fs * 0.72 + 2);
      texto(g, { x: X(m.x), y: base, class: 'cir-medida cir-medida--acento', 'text-anchor': n.x < 0 ? 'end' : 'start' }, `r = ${RADIO}`);
      return g;
    });

    // Las cuentas, a un lado (o abajo): cada renglón anclado a la orilla izquierda.
    const Px = Ac.panel.x, Py = Ac.panel.y;
    const fila = (g, y, s, cls = 'cir-fila') => texto(g, { x: Px, y, class: cls }, s);
    const rotulo = (y, s) => texto(capa, { x: Px, y, class: 'cir-rotulo', opacity: 0 }, s);
    el.rotCentro = rotulo(Py, 'EL CENTRO Y EL RADIO');
    el.centro = texto(capa, { x: Px, y: Py + 24, class: 'cir-fila', opacity: 0 }, `C(${C.x}, ${C.y}) · r = ${RADIO}`);
    el.rotPunto = rotulo(Py + 58, 'EL PUNTO');
    el.cuentas = PARADAS.map(p => {
      const g = make('g', { opacity: 0 }, capa);
      fila(g, Py + 82, `P(${p.x}, ${p.y})`, 'cir-fila cir-fila--acento');
      fila(g, Py + 106, `(${num(p.x)} ${MIN} ${C.x})² + (${num(p.y)} ${MIN} ${C.y})²`);
      fila(g, Py + 130, `= ${par(p.a)}² + ${par(p.b)}²`);
      fila(g, Py + 154, `= ${p.a * p.a} + ${p.b * p.b} = ${RADIO * RADIO}`);
      return g;
    });
    el.rotEcuacion = rotulo(Py + 188, 'LA ECUACIÓN');
    el.ordinaria = texto(capa, { x: Px, y: Py + 212, class: 'cir-fila cir-fila--acento', opacity: 0 }, `(x ${MIN} ${C.x})² + (y ${MIN} ${C.y})² = ${RADIO * RADIO}`);
    el.desarrollo = texto(capa, { x: Px, y: Py + 236, class: 'cir-fila cir-fila--chica', opacity: 0 },
      `x² ${MIN} ${2 * C.x}x + ${C.x * C.x} + y² ${MIN} ${2 * C.y}y + ${C.y * C.y} = ${RADIO * RADIO}`);
    el.general = texto(capa, { x: Px, y: Py + 260, class: 'cir-fila cir-fila--acento', opacity: 0 },
      `x² + y² ${MIN} ${-GENERAL.D}x ${MIN} ${-GENERAL.E}y + ${GENERAL.F} = 0`);
  }

  /* ---------- Dibujar el instante t ---------- */
  function dibuja(tiempo) {
    set(el.ejes, { opacity: aparece(tiempo, L.ejes, 1.0) });
    set(el.ptC, { opacity: aparece(tiempo, L.C) });

    // P y su ángulo; la circunferencia, del ángulo de salida al de ahora.
    const ang = anguloEn(tiempo);
    const P = { x: C.x + RADIO * Math.cos(ang), y: C.y + RADIO * Math.sin(ang) };
    const opP = aparece(tiempo, L.P);
    set(el.ptP, { cx: X(P.x), cy: Y(P.y), opacity: opP });
    const fuera = { x: C.x + (RADIO + 0.98) * Math.cos(ang), y: C.y + (RADIO + 0.98) * Math.sin(ang) };
    // La «P» va por fuera de la circunferencia y, como los letreros de los catetos, sólo en las paradas: en un tramo
    // pasaría junto a los números de los ejes.
    const enTramo = Math.max(...L.tramos.map(tr => Math.min(aparece(tiempo, tr.sale, 0.4), 1 - aparece(tiempo, tr.inicio + tr.dura, 0.5))));
    set(el.lblP, { x: X(fuera.x), y: Y(fuera.y) + 4.5, opacity: Math.min(opP, 1 - enTramo) });
    let traza = '';
    const pasos = Math.max(1, Math.ceil((ang - ANG[0]) / (Math.PI / 90)));
    if (ang - ANG[0] > 1e-6) {
      for (let s = 0; s <= pasos; s++) {
        const a = ANG[0] + (ang - ANG[0]) * s / pasos;
        traza += (s ? 'L' : 'M') + r2(X(C.x + RADIO * Math.cos(a))) + ' ' + r2(Y(C.y + RADIO * Math.sin(a)));
      }
    }
    set(el.traza, { d: traza || 'M0 0', opacity: traza ? 1 : 0 });

    // El triángulo: el cateto horizontal sale de C, el vertical llega a P y la hipotenusa es el radio. Al principio
    // se dibujan uno tras otro; después siguen a P.
    const esquina = { x: P.x, y: C.y };
    const pH = avance(tiempo, L.catH), pV = avance(tiempo, L.catV), pR = avance(tiempo, L.radio);
    const finH = { x: C.x + (esquina.x - C.x) * pH, y: C.y };
    const finV = { x: esquina.x, y: esquina.y + (P.y - esquina.y) * pV };
    const finR = { x: C.x + (P.x - C.x) * pR, y: C.y + (P.y - C.y) * pR };
    const largoH = Math.abs(esquina.x - C.x), largoV = Math.abs(P.y - C.y);
    set(el.catH, { d: linea(C, finH), opacity: tiempo < L.catH.inicio || largoH < 0.08 ? 0 : 1 });
    set(el.catV, { d: linea(esquina, finV), opacity: tiempo < L.catV.inicio || largoV < 0.08 ? 0 : 1 });
    set(el.radio, { d: linea(C, finR), opacity: tiempo < L.radio.inicio ? 0 : 1 });
    // El ángulo recto, en la esquina, hacia C y hacia P; se va cuando un cateto es más corto que la marca.
    const sx = Math.sign(C.x - esquina.x) || 1, sy = Math.sign(P.y - esquina.y) || 1;
    const e1 = { x: esquina.x + sx * ESQ, y: esquina.y }, e2 = { x: esquina.x + sx * ESQ, y: esquina.y + sy * ESQ }, e3 = { x: esquina.x, y: esquina.y + sy * ESQ };
    set(el.recto, {
      d: `M${r2(X(e1.x))} ${r2(Y(e1.y))}L${r2(X(e2.x))} ${r2(Y(e2.y))}L${r2(X(e3.x))} ${r2(Y(e3.y))}`,
      opacity: Math.min(aparece(tiempo, L.recto), suave((Math.min(largoH, largoV) - 2 * ESQ) / (1.5 * ESQ)))
    });

    // La «C» se aparta mientras el radio pasa sobre ella.
    let dif = Math.abs(((ang - ANG_C) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
    const visibleC = tiempo < L.radio.inicio ? 1 : suave((dif - 0.36) / 0.2);
    set(el.lblC, { opacity: Math.min(aparece(tiempo, L.C), visibleC) });

    // Los letreros de la parada y sus cuentas.
    const pa = paradaEn(tiempo);
    el.letreros.forEach((g, i) => set(g, { opacity: i === pa.i ? (pa.letreros && tiempo >= L.radio.inicio + L.radio.dura ? pa.letreros : 0) : 0 }));
    // En la primera parada, los letreros esperan a que se dibuje cada cosa.
    if (pa.i === 0 && tiempo < L.tramos[0].inicio) {
      const [lh, lv, lr] = el.letreros[0].children;
      set(el.letreros[0], { opacity: 1 });
      set(lh, { opacity: Math.min(aparece(tiempo, L.catH.inicio + L.catH.dura), 1 - aparece(tiempo, L.tramos[0].sale, 0.4)) });
      set(lv, { opacity: Math.min(aparece(tiempo, L.catV.inicio + L.catV.dura), 1 - aparece(tiempo, L.tramos[0].sale, 0.4)) });
      set(lr, { opacity: Math.min(aparece(tiempo, L.radio.inicio + L.radio.dura), 1 - aparece(tiempo, L.tramos[0].sale, 0.4)) });
    } else {
      for (const n of el.letreros[0].children) set(n, { opacity: 1 });
    }
    const op = (n, desde) => set(n, { opacity: aparece(tiempo, desde) });
    op(el.rotCentro, L.centro);
    op(el.centro, L.centro);
    op(el.rotPunto, L.paradas[0].cuentas);
    el.cuentas.forEach((g, i) => {
      const visible = i === pa.i ? pa.cuentas : 0;
      set(g, { opacity: visible });
      [...g.children].forEach((n, j) => set(n, { opacity: aparece(tiempo, pa.desdeCuentas + 0.3 * j, 0.45) }));
    });
    op(el.rotEcuacion, L.ecuacion);
    op(el.ordinaria, L.ecuacion + 0.2);
    op(el.desarrollo, L.desarrollo);
    op(el.general, L.generalF);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, O: Ac.O, K, ang, parada: pa.i,
      C: { x: +el.ptC.getAttribute('cx'), y: +el.ptC.getAttribute('cy') },
      P: { x: +el.ptP.getAttribute('cx'), y: +el.ptP.getAttribute('cy'), op: +el.ptP.getAttribute('opacity') },
      traza: el.traza.getAttribute('d'), catH: el.catH.getAttribute('d'), catV: el.catV.getAttribute('d'),
      radio: el.radio.getAttribute('d'), recto: el.recto.getAttribute('d'), rectoOp: +el.recto.getAttribute('opacity'),
      catHOp: +el.catH.getAttribute('opacity'), catVOp: +el.catV.getAttribute('opacity'), radioOp: +el.radio.getAttribute('opacity'),
      lblC: +el.lblC.getAttribute('opacity')
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? L.fin : 0;
    dibuja(t);
  }
  arma(acomodoQueToca());
  if (repetir) repetir.addEventListener('click', empieza);
  // En la tele, la escena empieza desde el principio cada vez que su pantalla aparece.
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => { arma(acomodoQueToca()); empieza(); });
  // Si el dibujo cambia de ancho (la tele, girar el celular), se vuelve a armar con el acomodo que toca.
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoQueToca();
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  // Para las pruebas: la línea de tiempo y dónde queda todo en un instante.
  svg.__cir = {
    L, ACOMODOS, K, C, RADIO, PARADAS, ANG, ANG_C, ESQ, GENERAL, LOX, HIX, LOY, HIY,
    acomodo: () => nombreAcomodo,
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
const factories = { circunferencia: escenaCircunferencia };
const scenes = [...document.querySelectorAll('[data-escena-cir]')]
  .filter(svg => factories[svg.dataset.escenaCir])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaCir](svg) }));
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
