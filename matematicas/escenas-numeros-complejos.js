/* Escenas de «Los números complejos»: dos, cada una en su propio <svg> (data-escena-cx). Mismo contrato que las de
   Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__cx la congela en cualquier instante y devuelve dónde quedó cada cosa.
   Las dos dibujan el plano complejo: a + bi es el punto (a, b), con la parte real en el eje horizontal y la imaginaria
   en el vertical, en una cuadrícula con la misma escala en los dos ejes (K unidades del dibujo por cada 1, igual en
   x y en y).

   ---------------- La vuelta de la i (data-escena-cx="vuelta") ----------------
   El plano de −1.5 a 1.5 en los dos ejes, con la circunferencia de radio 1 punteada y los puntos 1, i, −1 y −i. Una
   flecha sale del origen y llega al 1: así empieza (el primer cuadro ya la muestra). Luego se multiplica por i una y
   otra vez: cada vez, la flecha gira un cuarto de vuelta exacto (90°), contra las manecillas, con un arco que marca
   el giro, y se detiene en i, −1, −i y otra vez 1. En cada parada se escribe la potencia: i¹ = i, i² = −1, i³ = −i,
   i⁴ = 1. Una segunda vuelta llena la otra columna, i⁵ = i … i⁸ = 1, al lado de las mismas: se repite cada 4.
   Entre parada y parada, el ángulo arranca y frena con suavidad, y nunca va hacia atrás.

   ---------------- La suma con flechas (data-escena-cx="suma") ----------------
   El plano de −3 a 5 en el eje real y de −1 a 5 en el imaginario. La flecha de 4 + i, del origen a (4, 1), está
   desde el principio. Aparece la de −2 + 3i, del origen a (−2, 3). Luego se desliza, sin girar, hasta que empieza en
   la punta de la primera: va de (4, 1) a (2, 4); en su lugar queda su sombra, punteada. Al final, la suma: la flecha
   del origen a la punta, (2, 4), del color del nivel. Se lee la cuenta: real, 4 − 2 = 2; imaginaria, 1 + 3 = 4;
   la suma, 2 + 4i.

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), lo que se lee va a la derecha; en una
   angosta (el celular), abajo; y en la tele (la pantalla proyectada), uno más ancho, con letra más grande, que vuelve
   al de lectura al salir, como en El binomio de Newton. Nada se dibuja fuera de su cuadrícula: todo cae adentro de
   la ventana, y no hay clipPath. Los nombres de los ejes y los números de las orillas van afuera del marco. Los
   exponentes van en un <tspan> más chico y más arriba: la letra del texto no trae ⁴ … ⁸. Las escenas no miden su
   texto: todo va anclado a una orilla, con aire. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;     // px de ancho del dibujo: por debajo, el acomodo angosto
const R_P = 4.2;        // el radio de los puntos
const PUNTA = { largo: 12, ancho: 5.2 };   // la cabeza de las flechas, en unidades del dibujo
// En la tele, la letra de las etiquetas mide 22 y no 15 (numeros-complejos.css): su aire crece en la misma proporción.
const LETRA = { ancha: 1, estrecha: 1, tele: 22 / 15 };

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
// Un texto con exponentes: 'i^5 = i' → i, 5 (chico y arriba), « = i».
function escribe(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  const partes = String(contenido).split(/\^(\d+)/);
  let arriba = false;
  partes.forEach((p, k) => {
    if (!p) return;
    const sup = k % 2 === 1;
    const s = make('tspan', sup ? { 'font-size': '68%', dy: '-0.55em' } : (arriba ? { dy: '0.374em' } : {}), t);
    s.textContent = p;
    arriba = sup;
  });
  return t;
}
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const op = n => +n.getAttribute('opacity');
const textos = g => [...g.querySelectorAll('text')].map(n => n.textContent);
// Para la foto: dónde quedó cada texto (en unidades del dibujo), si se ve.
const cajas = g => [...g.querySelectorAll('text')].map(n => {
  const b = n.getBBox();
  return { texto: n.textContent, x: r2(b.x), y: r2(b.y), w: r2(b.width), h: r2(b.height) };
});

// Una cuadrícula con la misma escala: K unidades del dibujo por cada 1, igual en los dos ejes.
function cuadricula(caja, v) {
  const K = Math.min(caja.ancho / (v.x1 - v.x0), caja.alto / (v.y1 - v.y0));
  if (Math.abs(K * (v.x1 - v.x0) - caja.ancho) > 0.01 || Math.abs(K * (v.y1 - v.y0) - caja.alto) > 0.01) {
    throw new Error('números complejos: la caja no tiene la proporción de la ventana');
  }
  return { K, ventana: v, X: x => caja.x0 + (x - v.x0) * K, Y: y => caja.y0 + (v.y1 - y) * K };
}
// El marco, la rejilla (cada 1 o cada 0.5) y los ejes.
function plano(g, caja, c, paso) {
  const v = c.ventana;
  let d = '';
  for (let x = Math.ceil(v.x0 / paso) * paso; x <= v.x1 + 1e-9; x += paso) d += `M${r2(c.X(x))} ${caja.y0}V${caja.y0 + caja.alto}`;
  for (let y = Math.ceil(v.y0 / paso) * paso; y <= v.y1 + 1e-9; y += paso) d += `M${caja.x0} ${r2(c.Y(y))}H${caja.x0 + caja.ancho}`;
  make('path', { class: 'cx-rejilla', d }, g);
  make('rect', { class: 'cx-marco', x: caja.x0, y: caja.y0, width: caja.ancho, height: caja.alto }, g);
  make('path', { class: 'cx-eje', d: `M${caja.x0} ${r2(c.Y(0))}H${caja.x0 + caja.ancho}M${r2(c.X(0))} ${caja.y0}V${caja.y0 + caja.alto}` }, g);
}
// Los nombres de los ejes, afuera del marco: «real» a la derecha, a la altura del eje; «imaginario», arriba.
function nombres(g, caja, c, clase) {
  escribe(g, { x: caja.x0 + caja.ancho + 7, y: c.Y(0) + 5, class: clase }, 'real');
  escribe(g, { x: c.X(0), y: caja.y0 - 9, class: clase, 'text-anchor': 'middle' }, 'imaginario');
}
// Una flecha del punto (x0, y0) al (x1, y1), en el dibujo: la raya acaba donde empieza la cabeza, y la punta de la
// cabeza cae justo en el punto.
function flecha(x0, y0, x1, y1, escala = 1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  if (L < 0.5) return { raya: 'M0 0', cabeza: 'M0 0' };
  const ux = dx / L, uy = dy / L, largo = Math.min(PUNTA.largo * escala, L * 0.6), ancho = PUNTA.ancho * escala * largo / (PUNTA.largo * escala);
  const bx = x1 - ux * largo, by = y1 - uy * largo;
  return {
    raya: `M${r2(x0)} ${r2(y0)}L${r2(bx + ux * 1.5)} ${r2(by + uy * 1.5)}`,
    cabeza: `M${r2(x1)} ${r2(y1)}L${r2(bx - uy * ancho)} ${r2(by + ux * ancho)}L${r2(bx + uy * ancho)} ${r2(by - ux * ancho)}Z`
  };
}

/* ============================ La vuelta de la i ============================ */
const VENTANA_V = { x0: -1.5, x1: 1.5, y0: -1.5, y1: 1.5 };
const ARCO = 0.32;      // el radio del arco que marca el giro, en unidades: cerca del origen, lejos de los nombres
const POR_I = 1.32;     // «× i», en la bisectriz del cuarto que gira: afuera de la circunferencia, adonde la flecha no llega
const LV = (() => {
  const L = { paradas: [] };
  let t = 1.4;          // el primer cuadro ya muestra el plano y la flecha en el 1; el giro empieza después
  for (let k = 1; k <= 8; k++) {
    L.paradas.push({ k, gira: t, llega: t + 1.6, sale: t + 1.6 + 2.0 });
    t += 1.6 + 2.0;
  }
  L.final = t + 0.2;
  L.fin = t + 3.0;
  return L;
})();
// i^k: (cos 90°·k, sen 90°·k), exacto.
const POTENCIAS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const VALORES = ['1', 'i', '−1', '−i'];
const ACOMODOS_V = {
  ancha: {
    W: 640, H: 360, caja: { x0: 44, y0: 30, ancho: 300, alto: 300 },
    lectura: { titulo: [404, 74], cols: [404, 520], filas: [134, 170, 206, 242], final: [404, 304] }
  },
  estrecha: {
    W: 360, H: 474, caja: { x0: 22, y0: 30, ancho: 290, alto: 290 },
    lectura: { titulo: [22, 360], cols: [22, 106, 190, 274], filas: [394, 424], final: [22, 460], filaPorVuelta: true }
  },
  tele: {
    W: 860, H: 380, caja: { x0: 56, y0: 36, ancho: 320, alto: 320 },
    lectura: { titulo: [478, 80], cols: [478, 660], filas: [148, 196, 244, 292], final: [478, 352] }
  }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_V)) {
  const m = Ac.caja;
  if (m.x0 + m.ancho + 40 > (Ac.lectura.filaPorVuelta ? Ac.W : Ac.lectura.cols[0])) throw new Error('vuelta: el nombre del eje real no cabe en ' + nombre);
  if (Ac.lectura.filaPorVuelta && Ac.lectura.titulo[1] - 18 < m.y0 + m.alto) throw new Error('vuelta: la lectura se encima en ' + nombre);
  if (Ac.lectura.final[1] + 6 > Ac.H) throw new Error('vuelta: la lectura no cabe en ' + nombre);
}

// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

// El ángulo de la flecha (en cuartos de vuelta) en el instante t: arranca y frena con suavidad; nunca retrocede.
function cuartosEn(tiempo) {
  let q = 0, parada = 0;
  for (const p of LV.paradas) {
    const a = suave((tiempo - p.gira) / (p.llega - p.gira));
    q = p.k - 1 + a;
    if (tiempo >= p.llega) parada = p.k;
    if (tiempo < p.llega) break;
  }
  return { q, parada };
}

function escenaVuelta(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="vuelta"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_V[nombre];
    c = cuadricula(Ac.caja, VENTANA_V);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    svg.dataset.acomodo = nombre;
    capa = make('g', {}, svg);
    el = {};
    el.plano = make('g', {}, capa);
    plano(el.plano, Ac.caja, c, 0.5);
    nombres(el.plano, Ac.caja, c, 'cx-nombre');
    el.circulo = make('circle', { class: 'cx-circulo', cx: c.X(0), cy: c.Y(0), r: c.K }, capa);
    // Los cuatro puntos y sus nombres, afuera de la flecha: 1 y −1 abajo del eje; i y −i a la derecha del eje.
    el.puntos = make('g', {}, capa);
    const lugar = [
      { dx: 7, dy: 19, anchor: 'start' }, { dx: 9, dy: -7, anchor: 'start' },
      { dx: -7, dy: 19, anchor: 'end' }, { dx: 9, dy: 19, anchor: 'start' }
    ], e = LETRA[nombre];
    POTENCIAS.forEach(([x, y], k) => {
      make('circle', { class: 'cx-marca-punto', cx: c.X(x), cy: c.Y(y), r: 3 }, el.puntos);
      escribe(el.puntos, { x: c.X(x) + lugar[k].dx * e, y: c.Y(y) + lugar[k].dy * e, class: 'cx-etiqueta', 'text-anchor': lugar[k].anchor }, VALORES[k]);
    });
    el.arco = make('path', { class: 'cx-arco', d: 'M0 0', opacity: 0 }, capa);
    el.arcoPunta = make('path', { class: 'cx-arco-punta', d: 'M0 0', opacity: 0 }, capa);
    el.porI = escribe(capa, { class: 'cx-etiqueta cx-etiqueta--acento', opacity: 0, x: 0, y: 0, dy: '0.35em', 'text-anchor': 'middle' }, '× i');
    el.raya = make('path', { class: 'cx-flecha cx-flecha--acento', d: 'M0 0' }, capa);
    el.cabeza = make('path', { class: 'cx-cabeza cx-cabeza--acento', d: 'M0 0' }, capa);
    el.origen = make('circle', { class: 'cx-origen', cx: c.X(0), cy: c.Y(0), r: 2.6 }, capa);

    const Lc = Ac.lectura;
    el.titulo = make('g', {}, capa);
    escribe(el.titulo, { x: Lc.titulo[0], y: Lc.titulo[1], class: 'cx-fila cx-fila--meta' }, Lc.filaPorVuelta ? 'el 1, por i una y otra vez:' : 'el 1, por i una y otra vez');
    el.filas = [];
    for (let k = 1; k <= 8; k++) {
      const x = Lc.filaPorVuelta ? Lc.cols[(k - 1) % 4] : Lc.cols[k <= 4 ? 0 : 1];
      const y = Lc.filaPorVuelta ? Lc.filas[k <= 4 ? 0 : 1] : Lc.filas[(k - 1) % 4];
      el.filas.push(escribe(capa, { x, y, class: 'cx-fila', opacity: 0 }, `i^${k} = ${VALORES[k % 4]}`));
    }
    el.final = make('g', { opacity: 0 }, capa);
    escribe(el.final, { x: Lc.final[0], y: Lc.final[1], class: 'cx-fila cx-fila--acento' }, 'se repite cada 4');
  }

  function dibuja(tiempo) {
    const { q, parada } = cuartosEn(tiempo);
    const ang = q * Math.PI / 2;
    // En las paradas, el punto exacto; en medio del giro, sobre la circunferencia.
    const exacto = Number.isInteger(q);
    const x = exacto ? POTENCIAS[q % 4][0] : Math.cos(ang), y = exacto ? POTENCIAS[q % 4][1] : Math.sin(ang);
    const P = { x: c.X(x), y: c.Y(y) };
    const f = flecha(c.X(0), c.Y(0), P.x, P.y, nombreAcomodo === 'tele' ? 1.25 : 1);
    set(el.raya, { d: f.raya });
    set(el.cabeza, { d: f.cabeza });

    // El arco del giro, cerca del origen: del ángulo de la parada anterior hacia el de ahora, contra las manecillas, y
    // acaba antes de la flecha (su punta queda a 4 unidades de la raya). Se ve mientras gira y un poco después.
    // La parada de ahora es la última que ya empezó: así «× i» aparece poco a poco antes de cada giro.
    const p = [...LV.paradas].reverse().find(s => tiempo >= s.gira - 0.3 && tiempo < s.sale);
    let opArco = 0, opPor = 0;
    if (p) {
      const escala = nombreAcomodo === 'tele' ? 1.25 : 1, s = 6 * escala;
      const a0 = (p.k - 1) * Math.PI / 2, R = ARCO * c.K, cx = c.X(0), cy = c.Y(0);
      const sale = 1 - aparece(tiempo, p.llega + 0.6, 0.5);
      const a1 = ang - (s + 4) / R;
      if (a1 > a0 + 0.02) {
        opArco = Math.min(clamp((a1 - a0) / 0.25), sale);
        const ax = cx + R * Math.cos(a1), ay = cy - R * Math.sin(a1);
        set(el.arco, { d: `M${r2(cx + R * Math.cos(a0))} ${r2(cy - R * Math.sin(a0))}A${r2(R)} ${r2(R)} 0 0 0 ${r2(ax)} ${r2(ay)}`, opacity: opArco });
        // La punta del arco, tangente a él, en el sentido del giro (contra las manecillas).
        const tx = -Math.sin(a1), ty = -Math.cos(a1), nx = Math.cos(a1), ny = -Math.sin(a1);
        set(el.arcoPunta, {
          d: `M${r2(ax + tx * s)} ${r2(ay + ty * s)}L${r2(ax + nx * s * 0.55)} ${r2(ay + ny * s * 0.55)}L${r2(ax - nx * s * 0.55)} ${r2(ay - ny * s * 0.55)}Z`,
          opacity: opArco
        });
      }
      // «× i», en la bisectriz del cuarto que gira, afuera de la circunferencia: en la esquina, donde no pasa nada.
      opPor = Math.min(aparece(tiempo, p.gira - 0.3, 0.3), sale);
      if (opPor > 0) {
        const am = a0 + Math.PI / 4, Rt = POR_I * c.K;
        set(el.porI, { x: cx + Rt * Math.cos(am), y: cy - Rt * Math.sin(am), opacity: opPor });
      }
    }
    // Lo que no se ve vuelve a su lugar de reposo: el cuadro final no depende de lo que se dibujó antes.
    if (!opArco) { set(el.arco, { d: 'M0 0', opacity: 0 }); set(el.arcoPunta, { d: 'M0 0', opacity: 0 }); }
    if (!opPor) set(el.porI, { x: 0, y: 0, opacity: 0 });

    // La tabla: cada potencia aparece cuando la flecha llega; la de ahora, del color del nivel.
    const filas = el.filas.map((nodo, i) => {
      const s = LV.paradas[i];
      const o = aparece(tiempo, s.llega, 0.45);
      const actual = parada === s.k && tiempo < LV.final;
      nodo.setAttribute('class', 'cx-fila' + (actual ? ' cx-fila--acento' : ''));
      set(nodo, { opacity: o });
      return { op: o, actual, texto: nodo.textContent };
    });
    const opF = aparece(tiempo, LV.final, 0.6);
    set(el.final, { opacity: opF });

    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: c.K, ventana: c.ventana, caja: Ac.caja, W: Ac.W, H: Ac.H,
      cuartos: q, parada, punta: { x, y, px: P.x, py: P.y }, origen: { px: c.X(0), py: c.Y(0) },
      cabeza: el.cabeza.getAttribute('d'), arco: { op: opArco, d: el.arco.getAttribute('d') },
      porI: { op: op(el.porI) },
      puntos: POTENCIAS.map(([px, py]) => ({ x: px, y: py, px: c.X(px), py: c.Y(py) })),
      circulo: { cx: +el.circulo.getAttribute('cx'), cy: +el.circulo.getAttribute('cy'), r: +el.circulo.getAttribute('r') },
      filas, final: { op: opF, textos: textos(el.final) }, titulo: textos(el.titulo),
      cajas: cajas(capa).filter(b => b.w > 0)
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LV.fin : 0;
    dibuja(t);
  }
  arma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoPara(svg)); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__cx = {
    L: LV, ACOMODOS: ACOMODOS_V, VENTANA: VENTANA_V, ARCO, POR_I, acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LV.fin) { t = Math.min(LV.fin, t + dt); dibuja(t); } },
    still() { t = LV.fin; dibuja(t); }
  };
}

/* ============================ La suma con flechas ============================ */
const VENTANA_S = { x0: -3, x1: 5, y0: -1, y1: 5 };
const Z1 = [4, 1], Z2 = [-2, 3], SUMA = [Z1[0] + Z2[0], Z1[1] + Z2[1]];   // (4 + i) + (−2 + 3i) = 2 + 4i
const LS = (() => {
  const L = {};
  L.z2 = { inicio: 0.9, dura: 1.4 };
  L.etiqueta2 = 1.9;
  L.desliza = { inicio: 3.8, dura: 2.4 };
  L.paso1 = 4.4;
  L.suma = { inicio: 7.4, dura: 1.4 };
  L.real = 8.4; L.imaginaria = 9.4; L.resultado = 10.4;
  L.fin = 13.4;
  return L;
})();
const ACOMODOS_S = {
  ancha: {
    W: 640, H: 360, caja: { x0: 38, y0: 38, ancho: 352, alto: 264 },
    lectura: { x: 438, filas: [64, 112, 136, 186, 212, 250] }
  },
  estrecha: {
    W: 360, H: 420, caja: { x0: 30, y0: 30, ancho: 296, alto: 222 },
    lectura: { x: 22, filas: [300, 328, 356, 382, 408], estrecha: true }
  },
  tele: {
    W: 860, H: 380, caja: { x0: 50, y0: 40, ancho: 416, alto: 312 },
    lectura: { x: 540, filas: [82, 142, 176, 238, 272, 322] }
  }
};
for (const [nombre, Ac] of Object.entries(ACOMODOS_S)) {
  const m = Ac.caja, Lc = Ac.lectura;
  if (m.y0 + m.alto + 20 > (Lc.estrecha ? Lc.filas[0] - 16 : Ac.H)) throw new Error('suma: los números de abajo no caben en ' + nombre);
  if (!Lc.estrecha && Lc.x < m.x0 + m.ancho + 40) throw new Error('suma: la lectura se encima en ' + nombre);
  if (Lc.filas[Lc.filas.length - 1] + 6 > Ac.H) throw new Error('suma: la lectura no cabe en ' + nombre);
}
const escribeZ = z => {
  const [a, b] = z, bi = (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i';
  if (!b) return (a < 0 ? '−' : '') + Math.abs(a);
  if (!a) return (b < 0 ? '−' : '') + bi;
  return (a < 0 ? '−' : '') + Math.abs(a) + (b < 0 ? ' − ' : ' + ') + bi;
};

function escenaSuma(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="suma"]');
  let Ac = null, c = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS_S[nombre];
    c = cuadricula(Ac.caja, VENTANA_S);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    svg.dataset.acomodo = nombre;
    capa = make('g', {}, svg);
    el = {};
    el.plano = make('g', {}, capa);
    plano(el.plano, Ac.caja, c, 1);
    nombres(el.plano, Ac.caja, c, 'cx-nombre');
    // Los números de las orillas, afuera del marco: abajo, los del eje real; a la izquierda, los del imaginario.
    const m = Ac.caja;
    for (let x = VENTANA_S.x0; x <= VENTANA_S.x1; x++) {
      escribe(el.plano, { x: c.X(x), y: m.y0 + m.alto + 17, class: 'cx-marca', 'text-anchor': 'middle' }, (x < 0 ? '−' : '') + Math.abs(x));
    }
    // (Sin el −1 del eje imaginario: chocaba en la esquina con el −3 del real.)
    for (let y = VENTANA_S.y0 + 1; y <= VENTANA_S.y1; y++) {
      escribe(el.plano, { x: m.x0 - 7, y: c.Y(y) + 4.5, class: 'cx-marca', 'text-anchor': 'end' }, (y < 0 ? '−' : '') + Math.abs(y));
    }

    const nueva = (clase) => ({ raya: make('path', { class: 'cx-flecha ' + clase, d: 'M0 0' }, capa), cabeza: make('path', { class: 'cx-cabeza ' + clase.replace('flecha', 'cabeza'), d: 'M0 0' }, capa) });
    el.sombra = nueva('cx-flecha--sombra');
    el.z1 = nueva('cx-flecha--uno');
    el.z2 = nueva('cx-flecha--dos');
    el.suma = nueva('cx-flecha--acento');
    el.puntoZ1 = make('circle', { class: 'cx-punto-neutro', cx: c.X(Z1[0]), cy: c.Y(Z1[1]), r: R_P - 1 }, capa);
    el.puntoSuma = make('circle', { class: 'cx-punto', cx: c.X(SUMA[0]), cy: c.Y(SUMA[1]), r: R_P, opacity: 0 }, capa);
    el.origen = make('circle', { class: 'cx-origen', cx: c.X(0), cy: c.Y(0), r: 2.6 }, capa);
    // Las etiquetas, junto a cada punta, del lado donde no pasa ninguna flecha: la de 4 + i, abajo y a la derecha de
    // la punta (la flecha llega desde abajo a la izquierda); la de −2 + 3i, arriba a la izquierda; la suma, arriba a la
    // derecha. Su aire crece con la letra.
    const e = LETRA[nombre];
    el.e1 = escribe(capa, { x: c.X(Z1[0]) + 10 * e, y: c.Y(Z1[1]) + 24 * e, class: 'cx-etiqueta', 'text-anchor': 'middle' }, escribeZ(Z1));
    el.e2 = escribe(capa, { x: c.X(Z2[0]) - 8 * e, y: c.Y(Z2[1]) - 9 * e, class: 'cx-etiqueta', 'text-anchor': 'middle', opacity: 0 }, escribeZ(Z2));
    el.eS = escribe(capa, { x: c.X(SUMA[0]) + 10 * e, y: c.Y(SUMA[1]) - 9 * e, class: 'cx-etiqueta cx-etiqueta--acento', opacity: 0 }, escribeZ(SUMA));

    const Lc = Ac.lectura, F = Lc.filas;
    el.cuenta = escribe(capa, { x: Lc.x, y: F[0], class: 'cx-fila' }, '(4 + i) + (−2 + 3i)');
    el.paso1 = make('g', { opacity: 0 }, capa);
    if (Lc.estrecha) escribe(el.paso1, { x: Lc.x, y: F[1], class: 'cx-fila cx-fila--meta' }, 'la segunda, en la punta de la primera');
    else {
      escribe(el.paso1, { x: Lc.x, y: F[1], class: 'cx-fila cx-fila--meta' }, 'la segunda flecha,');
      escribe(el.paso1, { x: Lc.x, y: F[2], class: 'cx-fila cx-fila--meta' }, 'en la punta de la primera');
    }
    const y1 = Lc.estrecha ? F[2] : F[3], y2 = Lc.estrecha ? F[3] : F[4], y3 = Lc.estrecha ? F[4] : F[5];
    el.real = escribe(capa, { x: Lc.x, y: y1, class: 'cx-fila', opacity: 0 }, 'real: 4 − 2 = 2');
    el.imaginaria = escribe(capa, { x: Lc.x, y: y2, class: 'cx-fila', opacity: 0 }, 'imaginaria: 1 + 3 = 4');
    el.resultado = escribe(capa, { x: Lc.x, y: y3, class: 'cx-fila cx-fila--acento', opacity: 0 }, 'la suma: 2 + 4i');
  }

  function pon(f, x0, y0, x1, y1, o) {
    const e = nombreAcomodo === 'tele' ? 1.25 : 1;
    const g = flecha(c.X(x0), c.Y(y0), c.X(x1), c.Y(y1), e);
    set(f.raya, { d: g.raya, opacity: o });
    set(f.cabeza, { d: g.cabeza, opacity: o });
  }

  function dibuja(tiempo) {
    // La primera flecha está desde el principio.
    pon(el.z1, 0, 0, Z1[0], Z1[1], 1);
    // La segunda crece desde el origen…
    const crece = suave((tiempo - LS.z2.inicio) / LS.z2.dura);
    // …y luego se desliza sin girar: su inicio va del origen a la punta de la primera.
    const d = suave((tiempo - LS.desliza.inicio) / LS.desliza.dura);
    const ini = [Z1[0] * d, Z1[1] * d], fin = [ini[0] + Z2[0] * crece, ini[1] + Z2[1] * crece];
    pon(el.z2, ini[0], ini[1], fin[0], fin[1], crece > 0 ? 1 : 0);
    // Su sombra se queda en el origen, punteada, mientras se desliza.
    pon(el.sombra, 0, 0, Z2[0], Z2[1], d > 0 ? Math.min(1, d * 3) : 0);
    set(el.e2, { opacity: aparece(tiempo, LS.etiqueta2, 0.5) });
    // La suma: del origen a la punta.
    const s = suave((tiempo - LS.suma.inicio) / LS.suma.dura);
    pon(el.suma, 0, 0, SUMA[0] * s, SUMA[1] * s, s > 0 ? 1 : 0);
    set(el.puntoSuma, { opacity: aparece(tiempo, LS.suma.inicio + LS.suma.dura - 0.2, 0.4) });
    set(el.eS, { opacity: aparece(tiempo, LS.suma.inicio + LS.suma.dura, 0.5) });
    set(el.paso1, { opacity: aparece(tiempo, LS.paso1, 0.6) });
    set(el.real, { opacity: aparece(tiempo, LS.real, 0.5) });
    set(el.imaginaria, { opacity: aparece(tiempo, LS.imaginaria, 0.5) });
    set(el.resultado, { opacity: aparece(tiempo, LS.resultado, 0.5) });

    const enDibujo = (x, y) => ({ x, y, px: r2(c.X(x)), py: r2(c.Y(y)) });
    foto = {
      t: tiempo, acomodo: nombreAcomodo, K: c.K, ventana: c.ventana, caja: Ac.caja, W: Ac.W, H: Ac.H,
      origen: enDibujo(0, 0),
      z1: { de: enDibujo(0, 0), a: enDibujo(Z1[0], Z1[1]), cabeza: el.z1.cabeza.getAttribute('d'), op: op(el.z1.raya) },
      z2: { de: enDibujo(ini[0], ini[1]), a: enDibujo(fin[0], fin[1]), cabeza: el.z2.cabeza.getAttribute('d'), op: op(el.z2.raya), crece, desliza: d },
      sombra: { de: enDibujo(0, 0), a: enDibujo(Z2[0], Z2[1]), op: op(el.sombra.raya) },
      suma: { de: enDibujo(0, 0), a: enDibujo(SUMA[0] * s, SUMA[1] * s), cabeza: el.suma.cabeza.getAttribute('d'), op: op(el.suma.raya), s },
      etiquetas: { z1: el.e1.textContent, z2: [el.e2.textContent, op(el.e2)], suma: [el.eS.textContent, op(el.eS)] },
      lectura: { cuenta: el.cuenta.textContent, paso1: [textos(el.paso1).join(' '), op(el.paso1)], real: [el.real.textContent, op(el.real)], imaginaria: [el.imaginaria.textContent, op(el.imaginaria)], resultado: [el.resultado.textContent, op(el.resultado)] },
      cajas: cajas(capa).filter(b => b.w > 0)
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LS.fin : 0;
    dibuja(t);
  }
  arma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoPara(svg)); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__cx = {
    L: LS, ACOMODOS: ACOMODOS_S, VENTANA: VENTANA_S, Z1, Z2, SUMA, acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LS.fin) { t = Math.min(LS.fin, t + dt); dibuja(t); } },
    still() { t = LS.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { vuelta: escenaVuelta, suma: escenaSuma };
const scenes = [...document.querySelectorAll('[data-escena-cx]')]
  .filter(svg => factories[svg.dataset.escenaCx])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaCx](svg) }));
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
