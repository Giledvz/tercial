/* Escena de «La recta»: dos puntos en el plano, su distancia (Pitágoras), su punto medio, la recta que los une con
   su pendiente y la perpendicular por el punto medio. Mismo contrato que las de Matemáticas: la escena es
   { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con movimiento reducido, dibuja su
   cuadro final. Usa su propio atributo (data-escena-rct).

   ---------------- Pitágoras en el plano ----------------
   Unos ejes con la misma escala en x y en y (K unidades del dibujo por cada 1), de −0.5 a 11.5 en x y de −0.5 a
   9.5 en y. Los puntos: A(2, 2) y B(10, 8).
   1. Aparecen los ejes, A y B.
   2. Los catetos: de A se avanza 8 a la derecha, hasta C(10, 2) («avanza 8»), y de C se sube 6, hasta B
      («sube 6»).
   3. La hipotenusa, de A a B: la distancia, «d = 10». A un lado: d² = 8² + 6² = 100, d = 10.
   4. El punto medio: a la mitad de cada cateto aparece una marca, «x = 6» y «y = 5»; de cada marca sale una
      guía punteada hasta M(6, 5), que queda a la mitad de AB.
   5. Se van los catetos y las guías; la hipotenusa se extiende a los dos lados: es la recta. Su triángulo de
      pendiente, de M a D(10, 5) y de D a B: «avanza 4», «sube 3», m = ¾.
   6. La perpendicular por M aparece vertical y gira, sobre M, hasta su lugar: 36.87° más, la inclinación de la
      recta. Al llegar, la marca del ángulo recto y su pendiente, −4/3.
   Ése es el cuadro final, el que se ve con movimiento reducido.
   Cada movimiento arranca y frena suave y lleva su pausa; nada se queda quieto a medio camino.
   Lo escrito vale lo que mide lo dibujado: cada punto está en sus coordenadas en cada cuadro, los catetos miden
   8 y 6, la hipotenusa 10, M está a la mitad, el triángulo de pendiente mide 4 y 3, y la perpendicular pasa por M
   y forma 90° de verdad con la recta, porque los dos ejes tienen la misma escala.
   Dos acomodos: en una pantalla ancha (la lectura en la compu y la tele), las cuentas van a la derecha de la
   gráfica; en una angosta (el celular), abajo, con la misma escala. El acomodo se elige con el ancho del dibujo y
   cambia si cambia.
   Las escenas no miden su texto: todo va anclado a una orilla o al centro, con aire.
   La escena es una función del tiempo (dibuja(t)): para las pruebas, svg.__rct la congela en cualquier instante y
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

/* ---------- La geometría ---------- */
// K: unidades del dibujo por cada 1, la misma en x y en y.
const K = 26, LOX = -0.5, HIX = 11.5, LOY = -0.5, HIY = 9.5;
const A = { x: 2, y: 2 }, B = { x: 10, y: 8 };
const C = { x: B.x, y: A.y };                                  // la esquina de los catetos
const MID = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };        // M(6, 5)
const D = { x: B.x, y: MID.y };                                // la esquina del triángulo de pendiente
const DX = B.x - A.x, DY = B.y - A.y, DIST = Math.hypot(DX, DY);
const U = { x: DX / DIST, y: DY / DIST };                      // la dirección de la recta
const V = { x: -U.y, y: U.x };                                 // la de la perpendicular
const PEND = DY / DX;
const RECTA = { x0: 0.4, x1: 11.2 };                           // hasta dónde se extiende la recta
const RP = 4;                                                  // media perpendicular, en unidades
const GIRO = Math.atan2(V.y, V.x) - Math.PI / 2;               // de vertical a su lugar: 36.87°
const ESQ = 0.45;                                              // el lado de la marca del ángulo recto
const ACOMODOS = {
  ancha: { W: 640, H: 330, O: { x: 30 - LOX * K, y: 22 + HIY * K }, panel: { x: 392, y: 44 } },
  estrecha: { W: 360, H: 612, O: { x: 20 - LOX * K, y: 22 + HIY * K }, panel: { x: 24, y: 326 } }
};
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto

// Comprobaciones al cargar: los números que se escriben son los que miden los dibujos, y todo cabe.
if (DIST !== 10 || DX !== 8 || DY !== 6 || MID.x !== 6 || MID.y !== 5 || PEND !== 0.75) throw new Error('la recta: los números no cuadran');
if (Math.abs(U.x * V.x + U.y * V.y) > 1e-12) throw new Error('la recta: la perpendicular no es perpendicular');
if (Math.abs(Math.tan(Math.atan2(V.y, V.x)) + 4 / 3) > 1e-12) throw new Error('la recta: la perpendicular no tiene pendiente −4/3');
for (const [nombre, Ac] of Object.entries(ACOMODOS)) {
  if (Ac.O.x + LOX * K - 20 < 0 || Ac.O.x + 11.9 * K + 4 > Ac.W) throw new Error('la recta: no cabe de ancho (' + nombre + ')');
  if (Ac.O.y - HIY * K - 20 < 0 || Ac.O.y - LOY * K + 22 > Ac.H) throw new Error('la recta: no cabe de alto (' + nombre + ')');
}
for (const s of [-1, 1]) {
  const fin = { x: MID.x + s * RP * Math.cos(Math.PI / 2 + GIRO), y: MID.y + s * RP * Math.sin(Math.PI / 2 + GIRO) };
  if (fin.x < LOX || fin.x > HIX || fin.y < LOY || fin.y > HIY || MID.y + RP > HIY || MID.y - RP < LOY) throw new Error('la recta: la perpendicular se sale');
}

/* ---------- La línea de tiempo (segundos) ---------- */
function lineaDeTiempo() {
  const L = {};
  let t = 0.3;
  L.ejes = t; t += 1.0;
  L.A = t; t += 0.7;
  L.B = t; t += 1.2;
  L.catH = { inicio: t, dura: 1.6 }; t += 1.6; L.lblH = t; t += 0.9;
  L.catV = { inicio: t, dura: 1.3 }; t += 1.3; L.lblV = t; t += 1.1;
  L.hip = { inicio: t, dura: 1.8 }; t += 1.8; L.lblD = t; L.panelD = t + 0.2; t += 2.2;
  L.medio = t; t += 0.9;                                    // se van los rótulos de los catetos; llegan las marcas
  L.guias = { inicio: t, dura: 1.3 }; t += 1.3;
  L.M = t; t += 2.0;
  L.limpia = t; t += 0.8;                                   // se van los catetos, las marcas y las guías
  L.extiende = { inicio: t, dura: 1.8 }; t += 1.8 + 0.5;
  L.escH = { inicio: t, dura: 1.2 }; t += 1.2; L.lblEH = t; t += 0.5;
  L.escV = { inicio: t, dura: 1.0 }; t += 1.0; L.lblEV = t; L.panelM = t + 0.2; t += 1.9;
  L.perp = t; t += 1.1;                                     // aparece vertical
  L.gira = { inicio: t, dura: 2.4 }; t += 2.4;
  L.recto = t; L.panelP = t + 0.3; t += 1.6;
  L.fin = t;
  return L;
}
const L = lineaDeTiempo();
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
const avance = (tiempo, tramo) => suave((tiempo - tramo.inicio) / tramo.dura);
const yRecta = x => A.y + PEND * (x - A.x);

function escenaPitagoras(svg) {
  const root = svg.closest('[data-recta]');
  const repetir = root ? root.querySelector('[data-repetir]') : null;
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = x => Ac.O.x + K * x, Y = y => Ac.O.y - K * y;
  const linea = (p, q) => `M${r2(X(p.x))} ${r2(Y(p.y))}L${r2(X(q.x))} ${r2(Y(q.y))}`;
  const entre = (p, q, s) => ({ x: p.x + (q.x - p.x) * s, y: p.y + (q.y - p.y) * s });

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
    for (let v = 1; v <= 11; v++) rej += `M${r2(X(v))} ${r2(Y(LOY))}V${r2(Y(HIY))}`;
    for (let v = 1; v <= 9; v++) rej += `M${r2(X(LOX))} ${r2(Y(v))}H${r2(X(HIX))}`;
    make('path', { class: 'rct-rejilla', d: rej }, el.ejes);
    make('path', { class: 'rct-eje', d: `M${r2(X(LOX))} ${Ac.O.y}H${r2(X(HIX) + 8)}M${Ac.O.x} ${r2(Y(LOY))}V${r2(Y(HIY) - 8)}` }, el.ejes);
    for (const v of [2, 4, 6, 8, 10]) texto(el.ejes, { x: X(v), y: Ac.O.y + 17, class: 'rct-marca', 'text-anchor': 'middle' }, String(v));
    for (const v of [2, 4, 6, 8]) texto(el.ejes, { x: Ac.O.x - 7, y: Y(v) + 4, class: 'rct-marca', 'text-anchor': 'end' }, String(v));
    texto(el.ejes, { x: X(HIX) + 12, y: Ac.O.y + 4, class: 'rct-marca rct-marca--letra' }, 'x');
    texto(el.ejes, { x: Ac.O.x - 7, y: Y(HIY) - 4, class: 'rct-marca rct-marca--letra', 'text-anchor': 'end' }, 'y');

    // Los catetos, las marcas de la mitad y sus guías.
    el.catH = make('path', { class: 'rct-cateto' }, capa);
    el.catV = make('path', { class: 'rct-cateto' }, capa);
    el.guiaX = make('path', { class: 'rct-guia' }, capa);
    el.guiaY = make('path', { class: 'rct-guia' }, capa);
    const mx = X(MID.x), my = Y(MID.y);
    el.marcas = make('g', { opacity: 0 }, capa);
    make('path', { class: 'rct-tic', d: `M${r2(mx)} ${r2(Y(A.y) - 5)}V${r2(Y(A.y) + 5)}M${r2(X(B.x) - 5)} ${r2(my)}H${r2(X(B.x) + 5)}` }, el.marcas);

    // La recta (de A a B, y luego extendida) y su triángulo de pendiente.
    el.recta = make('path', { class: 'rct-recta' }, capa);
    el.escH = make('path', { class: 'rct-escalon' }, capa);
    el.escV = make('path', { class: 'rct-escalon' }, capa);

    // La perpendicular y la marca del ángulo recto.
    el.perp = make('path', { class: 'rct-perpendicular', opacity: 0 }, capa);
    const P = (s, w) => ({ x: X(MID.x + s * U.x + w * V.x), y: Y(MID.y + s * U.y + w * V.y) });
    const e1 = P(ESQ, 0), e2 = P(ESQ, ESQ), e3 = P(0, ESQ);
    el.recto = make('path', { class: 'rct-angulo', d: `M${r2(e1.x)} ${r2(e1.y)}L${r2(e2.x)} ${r2(e2.y)}L${r2(e3.x)} ${r2(e3.y)}`, opacity: 0 }, capa);

    // Los puntos.
    el.ptA = make('circle', { class: 'rct-punto', cx: X(A.x), cy: Y(A.y), r: 4.2, opacity: 0 }, capa);
    el.ptB = make('circle', { class: 'rct-punto', cx: X(B.x), cy: Y(B.y), r: 4.2, opacity: 0 }, capa);
    el.ptM = make('circle', { class: 'rct-punto', cx: mx, cy: my, r: 4.2, opacity: 0 }, capa);

    // Los rótulos del dibujo: con un borde del color del fondo, por si una línea pasa cerca.
    const rot = (x, y, s, ancla, extra = '') => texto(capa, { x, y, class: 'rct-rotulo-fig rct-fondo' + extra, 'text-anchor': ancla, opacity: 0 }, s);
    el.lblA = rot(X(A.x) + 8, Y(A.y) + 17, `A(${A.x}, ${A.y})`, 'start');
    el.lblB = rot(X(B.x) - 8, Y(B.y) - 10, `B(${B.x}, ${B.y})`, 'end');
    el.lblH = rot((X(A.x) + X(C.x)) / 2, Y(A.y) + 17, `avanza ${DX}`, 'middle', ' rct-medida');
    el.lblV = rot(X(C.x) + 8, Y((A.y + B.y) / 2) + 4, `sube ${DY}`, 'start', ' rct-medida');
    el.lblD = rot(X(4) - 10, Y(yRecta(4)) - 16, `d = ${DIST}`, 'end', ' rct-medida rct-medida--acento');
    el.lblMx = rot(mx, Y(A.y) + 17, `x = ${MID.x}`, 'middle', ' rct-medida');
    el.lblMy = rot(X(B.x) + 8, my + 4, `y = ${MID.y}`, 'start', ' rct-medida');
    el.lblM = rot(mx - 26, my - 6, `M(${MID.x}, ${MID.y})`, 'end');
    el.lblEH = rot((mx + X(D.x)) / 2, my + 17, `avanza ${D.x - MID.x}`, 'middle', ' rct-medida');
    el.lblEV = rot(X(D.x) + 8, Y((D.y + B.y) / 2) + 4, `sube ${B.y - D.y}`, 'start', ' rct-medida');

    // Las cuentas, a un lado (o abajo): cada renglón anclado a la orilla izquierda.
    const Px = Ac.panel.x, Py = Ac.panel.y;
    const fila = (y, s, cls = 'rct-fila') => texto(capa, { x: Px, y, class: cls, opacity: 0 }, s);
    const rotulo = (y, s) => texto(capa, { x: Px, y, class: 'rct-rotulo', opacity: 0 }, s);
    // Una fracción apilada: el numerador y el denominador centrados en cx, con su raya.
    const fraccion = (g, cx, y, n, d, ancho) => {
      texto(g, { x: cx, y: y - 9, class: 'rct-fila rct-fila--fr', 'text-anchor': 'middle' }, n);
      make('path', { class: 'rct-raya', d: `M${r2(cx - ancho / 2)} ${r2(y - 5)}H${r2(cx + ancho / 2)}` }, g);
      texto(g, { x: cx, y: y + 10, class: 'rct-fila rct-fila--fr', 'text-anchor': 'middle' }, d);
    };
    el.panelD = [rotulo(Py, 'LA DISTANCIA'), fila(Py + 26, `d² = ${DX}² + ${DY}² = ${DX * DX + DY * DY}`), fila(Py + 50, `d = ${DIST}`, 'rct-fila rct-fila--acento')];
    el.panelM = [rotulo(Py + 82, 'EL PUNTO MEDIO'), fila(Py + 108, `M = (${MID.x}, ${MID.y})`, 'rct-fila rct-fila--acento')];
    const gm = make('g', { opacity: 0 }, capa);
    texto(gm, { x: Px, y: Py + 172, class: 'rct-fila' }, 'm =');
    fraccion(make('g', { class: 'rct-tras' }, gm), Px + 42, Py + 172, String(B.y - D.y), String(D.x - MID.x), 16);
    el.panelP = [rotulo(Py + 140, 'LA PENDIENTE'), gm];
    const gp = make('g', { opacity: 0 }, capa);
    texto(gp, { x: Px, y: Py + 240, class: 'rct-fila' }, 'm =');
    const gq = make('g', { class: 'rct-tras' }, gp);
    texto(gq, { x: Px + 32, y: Py + 240, class: 'rct-fila' }, MIN);
    fraccion(gq, Px + 52, Py + 240, '4', '3', 16);
    el.panelR = [rotulo(Py + 208, 'LA PERPENDICULAR'), gp, fila(Py + 276, 'La inversa, con el signo contrario.', 'rct-pie')];
  }

  /* ---------- Dibujar el instante t ---------- */
  function dibuja(tiempo) {
    set(el.ejes, { opacity: aparece(tiempo, L.ejes, 1.0) });
    set(el.ptA, { opacity: aparece(tiempo, L.A) });
    set(el.lblA, { opacity: aparece(tiempo, L.A) });
    set(el.ptB, { opacity: aparece(tiempo, L.B) });
    set(el.lblB, { opacity: aparece(tiempo, L.B) });

    // Los catetos: se dibujan, y se van cuando la hipotenusa se vuelve la recta.
    const limpia = 1 - aparece(tiempo, L.limpia, 0.8);
    const pH = avance(tiempo, L.catH), pV = avance(tiempo, L.catV);
    const finH = entre(A, C, pH), finV = entre(C, B, pV);
    set(el.catH, { d: linea(A, finH), opacity: tiempo < L.catH.inicio ? 0 : limpia });
    set(el.catV, { d: linea(C, finV), opacity: tiempo < L.catV.inicio ? 0 : limpia });
    const sinCatetos = 1 - aparece(tiempo, L.medio, 0.5);
    set(el.lblH, { opacity: Math.min(aparece(tiempo, L.lblH), sinCatetos) });
    set(el.lblV, { opacity: Math.min(aparece(tiempo, L.lblV), sinCatetos) });

    // La hipotenusa, de A a B; luego se extiende a los dos lados.
    const pD = avance(tiempo, L.hip), pE = avance(tiempo, L.extiende);
    const x0 = A.x + (RECTA.x0 - A.x) * pE, x1 = B.x + (RECTA.x1 - B.x) * pE;
    const finD = entre(A, B, pD);
    const ini = { x: x0, y: yRecta(x0) }, fin = pE > 0 ? { x: x1, y: yRecta(x1) } : finD;
    set(el.recta, { d: linea(ini, fin), opacity: tiempo < L.hip.inicio ? 0 : 1 });
    set(el.lblD, { opacity: Math.min(aparece(tiempo, L.lblD), sinCatetos) });

    // El punto medio: las marcas de la mitad, sus guías hasta M y M.
    const pG = avance(tiempo, L.guias);
    const desdeX = { x: MID.x, y: A.y }, desdeY = { x: B.x, y: MID.y };
    const llegaX = entre(desdeX, MID, pG), llegaY = entre(desdeY, MID, pG);
    set(el.marcas, { opacity: Math.min(aparece(tiempo, L.medio + 0.5), limpia) });
    set(el.lblMx, { opacity: Math.min(aparece(tiempo, L.medio + 0.5), limpia) });
    set(el.lblMy, { opacity: Math.min(aparece(tiempo, L.medio + 0.5), limpia) });
    set(el.guiaX, { d: linea(desdeX, llegaX), opacity: tiempo < L.guias.inicio ? 0 : limpia });
    set(el.guiaY, { d: linea(desdeY, llegaY), opacity: tiempo < L.guias.inicio ? 0 : limpia });
    set(el.ptM, { opacity: aparece(tiempo, L.M) });
    set(el.lblM, { opacity: aparece(tiempo, L.M) });

    // El triángulo de pendiente: de M a D, y de D a B.
    const pEH = avance(tiempo, L.escH), pEV = avance(tiempo, L.escV);
    const finEH = entre(MID, D, pEH), finEV = entre(D, B, pEV);
    set(el.escH, { d: linea(MID, finEH), opacity: tiempo < L.escH.inicio ? 0 : 1 });
    set(el.escV, { d: linea(D, finEV), opacity: tiempo < L.escV.inicio ? 0 : 1 });
    set(el.lblEH, { opacity: aparece(tiempo, L.lblEH) });
    set(el.lblEV, { opacity: aparece(tiempo, L.lblEV) });

    // La perpendicular: aparece vertical por M y gira, sobre M, hasta su lugar.
    const giro = GIRO * avance(tiempo, L.gira);
    const ang = Math.PI / 2 + giro;
    const p1 = { x: MID.x + RP * Math.cos(ang), y: MID.y + RP * Math.sin(ang) };
    const p2 = { x: MID.x - RP * Math.cos(ang), y: MID.y - RP * Math.sin(ang) };
    set(el.perp, { d: linea(p2, p1), opacity: aparece(tiempo, L.perp, 0.8) });
    set(el.recto, { opacity: aparece(tiempo, L.recto, 0.5) });

    // Las cuentas.
    const op = (lista, desde) => lista.forEach((n, i) => set(n, { opacity: aparece(tiempo, desde + 0.25 * i) }));
    op(el.panelD, L.panelD);
    op(el.panelM, L.M);
    op(el.panelP, L.panelM);
    op(el.panelR, L.panelP);

    foto = {
      t: tiempo, acomodo: nombreAcomodo, O: Ac.O, K,
      A: { x: +el.ptA.getAttribute('cx'), y: +el.ptA.getAttribute('cy') },
      B: { x: +el.ptB.getAttribute('cx'), y: +el.ptB.getAttribute('cy') },
      M: { x: +el.ptM.getAttribute('cx'), y: +el.ptM.getAttribute('cy'), op: +el.ptM.getAttribute('opacity') },
      catH: el.catH.getAttribute('d'), catV: el.catV.getAttribute('d'), recta: el.recta.getAttribute('d'),
      guiaX: el.guiaX.getAttribute('d'), guiaY: el.guiaY.getAttribute('d'),
      escH: el.escH.getAttribute('d'), escV: el.escV.getAttribute('d'),
      perp: el.perp.getAttribute('d'), perpOp: +el.perp.getAttribute('opacity'), giro,
      recto: +el.recto.getAttribute('opacity')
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
  svg.__rct = {
    L, ACOMODOS, K, A, B, C, D, MID, U, V, RP, GIRO, RECTA, LOX, HIX, LOY, HIY,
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
const factories = { pitagoras: escenaPitagoras };
const scenes = [...document.querySelectorAll('[data-escena-rct]')]
  .filter(svg => factories[svg.dataset.escenaRct])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaRct](svg) }));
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
