/* Escena de «Funciones logarítmicas»: los puntos de y = 2ˣ se reflejan en y = x y forman y = log₂ x; luego, la
   escalera. Mismo contrato que las de Matemáticas: la escena es { update(dt), still() }; el reloj compartido sólo
   la avanza cuando se ve y, con movimiento reducido, dibuja su cuadro final. Usa su propio atributo
   (data-escena-flg).

   ---------------- Del reflejo a la escalera ----------------
   Unos ejes con la misma escala en x y en y (K unidades del dibujo por cada 1), de −2.5 a 8.5, y la recta y = x,
   punteada.
   1. Aparecen los ejes y la recta; luego se traza y = 2ˣ, y sus puntos (k, 2ᵏ), de k = −2 a k = 3, aparecen
      cuando la curva pasa por ellos.
   2. Uno por uno (k = 0, 1, 2, 3, −1, −2), una copia del punto sale de (k, 2ᵏ) y viaja en línea recta hasta
      (2ᵏ, k). La línea que deja es perpendicular a y = x: al cruzarla aparece la marca del ángulo recto, y al
      llegar, una rayita en cada mitad, porque las dos mitades miden lo mismo. A la derecha se apunta la pareja:
      «(2, 4) → (4, 2)   log₂ 4 = 2».
   3. Se borran las líneas del reflejo y se traza y = log₂ x, que pasa por los seis puntos reflejados. Nunca toca
      el eje y: empieza en x = 2^(−2.5) ≈ 0.18, abajo del dibujo.
   4. La escalera: de (1, 0) a (2, 1), a (4, 2) y a (8, 3). Cada escalón avanza a la derecha hasta el doble de x
      (abajo del eje, un arco «×2») y luego sube 1 («+1»). A la derecha, la tabla x: 1, 2, 4, 8 y log₂ x: 0, 1, 2, 3.
      Ése es el cuadro final, el que se ve con movimiento reducido.
   Cada movimiento arranca y frena suave y lleva su pausa; nada se queda quieto a medio camino.
   Lo escrito vale lo que mide lo dibujado: cada punto está sobre su fórmula en cada cuadro, el que viaja va
   siempre sobre el segmento que une un punto con su reflejo, y los escalones miden 1, 2 y 4 a lo ancho y 1 de alto.
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), la tabla va a la derecha de la
   gráfica; en una angosta (el celular), abajo, con la misma escala. El acomodo se elige con el ancho del dibujo y
   cambia si cambia.
   Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__flg la congela en cualquier instante y
   devuelve dónde quedó cada cosa. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const MIN = '−';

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
// Un texto hecho de trozos: 'texto' o [texto, { sub, sup }]. Los subíndices y superíndices van más chicos.
function trozos(parent, attrs, partes) {
  const t = make('text', attrs, parent);
  for (const p of partes) {
    const [s, o = {}] = typeof p === 'string' ? [p] : p;
    if (o.sub || o.sup) {
      const d = o.sub ? 4 : -6;
      make('tspan', { dy: d, 'font-size': '72%' }, t).textContent = s;
      make('tspan', { dy: -d }, t).textContent = ' ';
    } else {
      make('tspan', {}, t).textContent = s;
    }
  }
  return t;
}

/* ---------- Los ejes y su escala ---------- */
// K: unidades del dibujo por cada 1, la misma en x y en y. Los ejes van de −2.5 a 8.5.
const K = 26, LO = -2.5, HI = 8.5;
const f = x => Math.pow(2, x);
const g = x => Math.log2(x);
const XE = g(HI);              // donde y = 2ˣ sale por arriba: x = log₂ 8.5
const ORDEN = [0, 1, 2, 3, -1, -2];
const KS = [-2, -1, 0, 1, 2, 3];
const ACOMODOS = {
  ancha: { W: 640, H: 340, O: { x: 30 - LO * K, y: 26 + HI * K }, panel: { x: 384, y: 40 } },
  estrecha: { W: 360, H: 676, O: { x: 36 - LO * K, y: 26 + HI * K }, panel: { x: 30, y: 378 } }
};
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto

// Comprobaciones al cargar: todo cabe y las curvas no tocan los ejes.
for (const [nombre, A] of Object.entries(ACOMODOS)) {
  if (A.O.x + LO * K - 24 < 0 || A.O.x + HI * K + 30 > A.W) throw new Error('funciones logarítmicas: no cabe de ancho (' + nombre + ')');
  if (A.O.y - HI * K - 20 < 0 || A.O.y - LO * K + 4 > A.H) throw new Error('funciones logarítmicas: no cabe de alto (' + nombre + ')');
}
for (const k of KS) if (Math.abs(g(f(k)) - k) > 1e-12) throw new Error('funciones logarítmicas: el reflejo no cae en log₂ x');
if (f(LO) * K < 4 || g(HI) >= HI) throw new Error('funciones logarítmicas: las curvas tocan un eje o se salen');

// Lo que se escribe: «½», «¼» y el signo menos de verdad.
const num = v => v === 0.5 ? '½' : v === 0.25 ? '¼' : (v < 0 ? MIN : '') + Math.abs(v);

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = {};
  let t = 0.3;
  L.ejes = t; t += 1.0;
  L.exp = { inicio: t, dura: 2.6 }; t += 2.6 + 1.2;
  L.reflejos = ORDEN.map((k, i) => {
    const P = { x: k, y: f(k) }, Q = { x: f(k), y: k };
    const largo = Math.hypot(Q.x - P.x, Q.y - P.y);
    const r = { k, P, Q, inicio: t, dura: clamp(1.4 + largo * 0.16, 1.6, 2.6) };
    t += r.dura;
    r.fin = t;
    t += i === 0 ? 2.0 : 1.4;
    return r;
  });
  L.limpia = t; t += 0.8;
  L.log = { inicio: t, dura: 2.8 }; t += 2.8 + 1.4;
  L.escalones = [0, 1, 2].map(s => {
    const e = { s, h: t };
    t += 1.5; e.hFin = t; t += 0.35;
    e.v = t; t += 1.0; e.fin = t; t += 1.8;
    return e;
  });
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();
const aparece = (tiempo, desde, dura) => suave((tiempo - desde) / dura);

function escenaReflejo(svg) {
  const root = svg.closest('[data-logaritmo]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  let A = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => A.O.x + K * x, Y = y => A.O.y - K * y;

  function acomodoQueToca() {
    const w = svg.getBoundingClientRect().width;
    return w && w < UMBRAL ? 'estrecha' : 'ancha';
  }

  /* ---------- Armar los elementos del acomodo ---------- */
  function arma(nombre) {
    nombreAcomodo = nombre;
    A = ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${A.W} ${A.H}`);
    capa = make('g', {}, svg);
    el = {};

    // Los ejes, la cuadrícula, las marcas y la recta y = x.
    el.ejes = make('g', { opacity: 0 }, capa);
    let rej = '';
    for (let v = -2; v <= 8; v++) {
      if (v === 0) continue;
      rej += `M${r2(X(LO))} ${r2(Y(v))}H${r2(X(HI))}M${r2(X(v))} ${r2(Y(LO))}V${r2(Y(HI))}`;
    }
    make('path', { class: 'flg-rejilla', d: rej }, el.ejes);
    make('path', { class: 'flg-eje', d: `M${r2(X(LO))} ${A.O.y}H${r2(X(HI) + 8)}M${A.O.x} ${r2(Y(LO))}V${r2(Y(HI) - 8)}` }, el.ejes);
    for (const v of [1, 2, 4, 6, 8]) texto(el.ejes, { x: X(v), y: A.O.y + 17, class: 'flg-marca flg-fondo', 'text-anchor': 'middle' }, num(v));
    for (const v of [2, 4, 6, 8]) texto(el.ejes, { x: A.O.x - 7, y: Y(v) + 4, class: 'flg-marca flg-fondo', 'text-anchor': 'end' }, num(v));
    texto(el.ejes, { x: X(HI) + 12, y: A.O.y + 4, class: 'flg-marca flg-marca--letra flg-fondo' }, 'x');
    texto(el.ejes, { x: A.O.x - 7, y: Y(HI) - 4, class: 'flg-marca flg-marca--letra flg-fondo', 'text-anchor': 'end' }, 'y');
    make('path', { class: 'flg-identidad', d: `M${r2(X(LO))} ${r2(Y(LO))}L${r2(X(HI))} ${r2(Y(HI))}` }, el.ejes);
    texto(el.ejes, { x: X(7.05), y: Y(6.05), class: 'flg-nombre flg-nombre--recta flg-fondo' }, 'y = x');

    // y = 2ˣ (neutra) y sus puntos.
    el.curvaE = make('path', { class: 'flg-curva flg-curva--exp' }, capa);
    el.nomE = trozos(capa, { x: X(g(6)) - 9, y: Y(6) + 4, class: 'flg-nombre flg-nombre--exp flg-fondo', 'text-anchor': 'end', opacity: 0 }, ['y = 2', ['x', { sup: true }]]);
    el.ptsE = KS.map(k => make('circle', { class: 'flg-punto flg-punto--exp', cx: X(k), cy: Y(f(k)), r: 3.6, opacity: 0 }, capa));

    // El reflejo: el segmento, el ángulo recto (en y = x), las rayitas de «miden lo mismo» y la copia que viaja.
    // Todos los puntos (k, 2ᵏ) quedan arriba de y = x, así que el lado del ángulo que va hacia P apunta arriba a la izquierda.
    el.reflejos = L.reflejos.map(r => {
      const g0 = make('g', { opacity: 0 }, capa);
      const seg = make('path', { class: 'flg-segmento' }, g0);
      const m = (r.P.x + r.Q.x) / 2;
      const u = 6 / Math.SQRT2;
      const M = { x: X(m), y: Y(m) };
      const esquina = make('path', { class: 'flg-angulo', d: `M${r2(M.x - u)} ${r2(M.y - u)}L${r2(M.x)} ${r2(M.y - 2 * u)}L${r2(M.x + u)} ${r2(M.y - u)}`, opacity: 0 }, g0);
      // Cada rayita cruza el segmento a la mitad de su mitad y va paralela a y = x.
      const raya = s => {
        const px = X(r.P.x + (r.Q.x - r.P.x) * s), py = Y(r.P.y + (r.Q.y - r.P.y) * s);
        return `M${r2(px - 3)} ${r2(py + 3)}L${r2(px + 3)} ${r2(py - 3)}`;
      };
      const rayas = make('path', { class: 'flg-raya', d: raya(0.25) + raya(0.75), opacity: 0 }, g0);
      return { g: g0, seg, esquina, rayas, M };
    });
    el.ptsL = KS.map(k => make('circle', { class: 'flg-punto', cx: X(f(k)), cy: Y(k), r: 4, opacity: 0 }, capa));
    el.viaja = make('circle', { class: 'flg-punto flg-punto--viaja', r: 4.6, opacity: 0 }, capa);

    // y = log₂ x (en el color del acento).
    el.curvaL = make('path', { class: 'flg-curva' }, capa);
    el.nomL = trozos(capa, { x: X(HI), y: Y(g(HI)) - 12, class: 'flg-nombre flg-fondo', 'text-anchor': 'end', opacity: 0 }, ['y = log', ['2', { sub: true }], ' x']);

    // La escalera, los arcos «×2» abajo del eje x y los «+1».
    el.escalones = L.escalones.map(e => {
      const x0 = Math.pow(2, e.s), x1 = 2 * x0, s = e.s;
      const h = make('path', { class: 'flg-escalon' }, capa);
      const v = make('path', { class: 'flg-escalon' }, capa);
      const arco = make('g', { opacity: 0 }, capa);
      const a0 = X(x0) + 5, a1 = X(x1) - 5, ay = A.O.y + 24;
      make('path', { class: 'flg-arco', d: `M${r2(a0)} ${r2(ay)}Q${r2((a0 + a1) / 2)} ${r2(ay + 16)} ${r2(a1)} ${r2(ay)}` }, arco);
      texto(arco, { x: (X(x0) + X(x1)) / 2, y: ay + 26, class: 'flg-paso flg-fondo', 'text-anchor': 'middle' }, '×2');
      const mas = texto(capa, { x: X(x1) + 6, y: Y(s + 0.5) + 4, class: 'flg-paso flg-fondo', opacity: 0 }, '+1');
      return { h, v, arco, mas, x0, x1, s };
    });

    // El panel: las parejas (cuatro columnas, cada una anclada a su orilla) y la escalera.
    const Px = A.panel.x, Py = A.panel.y;
    texto(capa, { x: Px, y: Py, class: 'flg-rotulo' }, 'CADA PUNTO SE REFLEJA');
    el.filas = KS.map((k, i) => {
      const fila = make('g', { opacity: 0 }, capa);
      const y = Py + 28 + i * 25;
      texto(fila, { x: Px, y, class: 'flg-fila flg-fila__antes' }, `(${num(k)}, ${num(f(k))})`);
      texto(fila, { x: Px + 66, y, class: 'flg-fila flg-fila__flecha' }, '→');
      texto(fila, { x: Px + 90, y, class: 'flg-fila' }, `(${num(f(k))}, ${num(k)})`);
      trozos(fila, { x: Px + 168, y, class: 'flg-fila flg-fila__log' }, ['log', ['2', { sub: true }], ` ${num(f(k))} = ${num(k)}`]);
      return fila;
    });
    const Ty = Py + 28 + 6 * 25 + 22;
    el.escalera = make('g', { opacity: 0 }, capa);
    texto(el.escalera, { x: Px, y: Ty, class: 'flg-rotulo' }, 'LA ESCALERA');
    texto(el.escalera, { x: Px + 58, y: Ty + 28, class: 'flg-tabla__cabeza', 'text-anchor': 'end' }, 'x');
    trozos(el.escalera, { x: Px + 58, y: Ty + 54, class: 'flg-tabla__cabeza', 'text-anchor': 'end' }, ['log', ['2', { sub: true }], ' x']);
    el.columnas = [1, 2, 4, 8].map((x, i) => {
      const c = make('g', { opacity: 0 }, el.escalera);
      texto(c, { x: Px + 92 + i * 46, y: Ty + 28, class: 'flg-tabla', 'text-anchor': 'middle' }, String(x));
      texto(c, { x: Px + 92 + i * 46, y: Ty + 54, class: 'flg-tabla flg-tabla--log', 'text-anchor': 'middle' }, String(i));
      return c;
    });
    el.pie = texto(el.escalera, { x: Px, y: Ty + 84, class: 'flg-pie', opacity: 0 }, 'x se multiplica por 2; y sube sólo 1.');
  }

  // y = 2ˣ de LO a x1, y log₂ x de y = LO a y1 (recorrida por su altura), con un punto cada 0.04.
  function trazoExp(x1) {
    if (x1 <= LO) return 'M0 0';
    let d = `M${r2(X(LO))} ${r2(Y(f(LO)))}`;
    for (let x = LO + 0.04; x < x1 - 1e-9; x += 0.04) d += `L${r2(X(x))} ${r2(Y(f(x)))}`;
    return d + `L${r2(X(x1))} ${r2(Y(f(x1)))}`;
  }
  function trazoLog(y1) {
    if (y1 <= LO) return 'M0 0';
    let d = `M${r2(X(f(LO)))} ${r2(Y(LO))}`;
    for (let y = LO + 0.04; y < y1 - 1e-9; y += 0.04) d += `L${r2(X(f(y)))} ${r2(Y(y))}`;
    return d + `L${r2(X(f(y1)))} ${r2(Y(y1))}`;
  }
  // Cuándo pasa la curva y = 2ˣ por x = k (se invierte la subida suave por bisección).
  const llegaExp = KS.map(k => {
    let a = 0, b = 1;
    for (let j = 0; j < 40; j++) { const m = (a + b) / 2; if (LO + (XE - LO) * suave(m) < k) a = m; else b = m; }
    return L.exp.inicio + L.exp.dura * b;
  });

  /* ---------- Dibujar el instante t ---------- */
  function dibuja(tiempo) {
    set(el.ejes, { opacity: aparece(tiempo, L.ejes, 1.0) });

    // 1. y = 2ˣ, y sus puntos cuando la curva llega a ellos.
    const xE = tiempo < L.exp.inicio ? LO : LO + (XE - LO) * suave((tiempo - L.exp.inicio) / L.exp.dura);
    set(el.curvaE, { d: trazoExp(xE), opacity: tiempo < L.exp.inicio ? 0 : 1 });
    KS.forEach((k, i) => set(el.ptsE[i], { opacity: tiempo >= llegaExp[i] ? 1 : 0 }));
    set(el.nomE, { opacity: aparece(tiempo, L.exp.inicio + L.exp.dura, 0.6) });

    // 2. Los reflejos.
    let viaja = null;
    const limpiar = 1 - aparece(tiempo, L.limpia, 0.8);
    L.reflejos.forEach((r, i) => {
      const e = el.reflejos[i], idx = KS.indexOf(r.k);
      const p = suave((tiempo - r.inicio) / r.dura);
      const T = { x: r.P.x + (r.Q.x - r.P.x) * p, y: r.P.y + (r.Q.y - r.P.y) * p };
      set(e.g, { opacity: tiempo < r.inicio ? 0 : limpiar });
      set(e.seg, { d: `M${r2(X(r.P.x))} ${r2(Y(r.P.y))}L${r2(X(T.x))} ${r2(Y(T.y))}` });
      set(e.esquina, { opacity: aparece(tiempo, r.inicio + r.dura / 2, 0.3) });
      set(e.rayas, { opacity: aparece(tiempo, r.fin, 0.4) });
      if (tiempo >= r.inicio && tiempo < r.fin) viaja = { T, r };
      set(el.ptsL[idx], { opacity: tiempo >= r.fin ? 1 : 0 });
      set(el.filas[idx], { opacity: aparece(tiempo, r.fin, 0.5) });
    });
    if (viaja) set(el.viaja, { cx: X(viaja.T.x), cy: Y(viaja.T.y), opacity: 1 });
    else set(el.viaja, { opacity: 0 });

    // 3. y = log₂ x, de abajo hacia la derecha.
    const yL = tiempo < L.log.inicio ? LO : LO + (XE - LO) * suave((tiempo - L.log.inicio) / L.log.dura);
    set(el.curvaL, { d: trazoLog(yL), opacity: tiempo < L.log.inicio ? 0 : 1 });
    set(el.nomL, { opacity: aparece(tiempo, L.log.inicio + L.log.dura, 0.6) });

    // 4. La escalera.
    set(el.escalera, { opacity: aparece(tiempo, L.escalones[0].h - 0.6, 0.6) });
    set(el.columnas[0], { opacity: aparece(tiempo, L.escalones[0].h - 0.6, 0.6) });
    const esc = [];
    L.escalones.forEach((e, i) => {
      const s = el.escalones[i];
      const ph = suave((tiempo - e.h) / (e.hFin - e.h)), pv = suave((tiempo - e.v) / (e.fin - e.v));
      const xh = s.x0 + (s.x1 - s.x0) * ph, yv = s.s + pv;
      set(s.h, { d: `M${r2(X(s.x0))} ${r2(Y(s.s))}H${r2(X(xh))}`, opacity: tiempo < e.h ? 0 : 1 });
      set(s.v, { d: `M${r2(X(s.x1))} ${r2(Y(s.s))}V${r2(Y(yv))}`, opacity: tiempo < e.v ? 0 : 1 });
      set(s.arco, { opacity: aparece(tiempo, e.hFin, 0.5) });
      set(s.mas, { opacity: aparece(tiempo, e.fin, 0.5) });
      set(el.columnas[i + 1], { opacity: aparece(tiempo, e.fin, 0.5) });
      esc.push({ s: s.s, x0: s.x0, x1: s.x1, xh, yv, h: tiempo >= e.h, v: tiempo >= e.v });
    });
    set(el.pie, { opacity: aparece(tiempo, L.escalones[2].fin + 0.3, 0.6) });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, O: A.O, K,
      viaja: viaja ? { k: viaja.r.k, x: X(viaja.T.x), y: Y(viaja.T.y), P: viaja.r.P, Q: viaja.r.Q } : null,
      xE, yL, curvaE: el.curvaE.getAttribute('d'), curvaL: el.curvaL.getAttribute('d'),
      ptsE: el.ptsE.map((c, i) => ({ k: KS[i], x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), op: +c.getAttribute('opacity') })),
      ptsL: el.ptsL.map((c, i) => ({ k: KS[i], x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), op: +c.getAttribute('opacity') })),
      segmentos: el.reflejos.map((e, i) => ({ k: L.reflejos[i].k, d: e.seg.getAttribute('d'), M: e.M, op: +e.g.getAttribute('opacity') })),
      escalones: esc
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
  svg.__flg = {
    L, ACOMODOS, K, LO, HI,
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
const factories = { reflejo: escenaReflejo };
const scenes = [...document.querySelectorAll('[data-escena-flg]')]
  .filter(svg => factories[svg.dataset.escenaFlg])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaFlg](svg) }));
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
