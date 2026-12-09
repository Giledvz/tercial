/* Escenas de «La inducción electromagnética» (Física, semana 26). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando está a la vista y, con movimiento
   reducido, dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva) o con «Repetir», vuelve
   a empezar. Este módulo atiende dos escenas: data-escena-fisica="bobina" y data-escena-fisica="generador".

   ---------------- El imán y la bobina ----------------
   Una bobina de 8 vueltas (radio 38 px, una cada 15 px, de x = 270 a 375) está conectada a un medidor de aguja con
   el cero en medio. Un imán de barra (110 × 26 px; sur a la izquierda, norte a la derecha) entra con el norte por
   delante y vuelve a salir, primero despacio (4 s cada viaje) y luego al doble de rapidez (2 s), con un arranque y
   un frenado suaves: x = x₀ ± D(1 − cos πs)/2. Entra sólo hasta la mitad: su centro nunca pasa de la primera vuelta.
   El imán pasa por dentro de la bobina sin tocarla (su media altura, 13 px, es mucho menos que el radio, 38 px).
   El flujo es el de verdad para un imán de barra magnetizado parejo (dos polos a 0.85 de su largo; con ellos se
   calcula el campo B, que no da saltos): por una vuelta de radio a, Φ ∝ g(x − x_S) − g(x − x_N), con
   g(d) = d/√(d² + a²). La aguja marca la rapidez con que cambia el flujo de las 8 vueltas, dΦ/dt = (dΦ/dx)·v: se va
   a un lado mientras el imán entra (el flujo sube), al otro mientras sale (el flujo baja) y se queda en 0 con el
   imán quieto, aunque esté adentro. Al doble de rapidez, en cada punto el cambio es el doble: la aguja llega al doble
   (25° despacio, 50° rápido).
   Ley de Lenz: la corriente inducida hace de la bobina un imán que se opone al cambio. Al entrar, la bobina pone un
   norte frente al norte del imán (lo empuja); al salir, un sur (lo jala). Las letras de la bobina aparecen con la
   corriente. Una flecha sobre el imán muestra su velocidad (proporcional; desaparece cuando casi no se mueve).
   Pasos: 1 s quieto afuera; entra despacio (1 a 5 s); quieto adentro (5 a 7.5 s); sale despacio (7.5 a 11.5 s);
   quieto (a 13 s, «más rápido: más voltaje»); entra rápido (13.5 a 15.5 s); quieto (15.5 a 18 s); sale rápido (18 a
   20 s); termina quieto afuera, a 21.5 s.

   ---------------- El generador ----------------
   Una espira gira entre los polos de un imán (norte a la izquierda, sur a la derecha; el campo va del norte al sur),
   vista desde la punta de su eje: se ve como una raya que da vueltas, con sus dos lados largos como círculos. Da una
   vuelta pareja cada 12 s, en contra de las manecillas. El flujo es Φ = BA cos θ (θ, el ángulo entre el campo y la
   perpendicular a la espira): de frente (la raya vertical) pasa todo; de canto (horizontal), nada. La franja tenue
   muestra el campo que cruza la espira (su alto es 2R|cos θ|). El voltaje es la rapidez con que cambia el flujo,
   ε = −dΦ/dt = BAω sen θ: de frente vale 0 y de canto es el máximo. A la derecha se dibujan, al mismo tiempo que la
   espira gira, el flujo (como coseno) y el voltaje (como seno), dos vueltas; después las curvas se quedan y los
   puntos vuelven a recorrerlas mientras la espira sigue girando. En los círculos, el sentido de la corriente sale de
   F = qv × B: punto (sale de la pantalla) o cruz (entra); se apagan cuando la corriente casi es 0.
   Pasos: 1.5 s quieta de frente; luego gira sin parar.
   Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const DOS_PI = 2 * Math.PI;

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
function texto(attrs, parent, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}
// Una flecha horizontal o en cualquier dirección: el cuerpo y la punta, en el sentido de (ux, uy). Si mide menos que
// su punta y un poco de cuerpo (9 px), o está apagada, no se dibuja: nunca una punta sola ni volteada.
const PUNTA = 7, MEDIA = 3.4;
function flecha(parent, clase) {
  const cuerpo = make('path', { class: clase, d: 'M0,0' }, parent);
  const punta = make('path', { class: clase + '__punta', d: 'M0,0' }, parent);
  return {
    dibuja(x, y, ux, uy, L, op = 1) {
      if (!(L >= 9) || op <= 0) { set(cuerpo, { d: 'M0,0' }); set(punta, { d: 'M0,0' }); return null; }
      const xt = x + ux * L, yt = y + uy * L, xb = xt - ux * PUNTA, yb = yt - uy * PUNTA;
      set(cuerpo, { d: `M${r2(x)},${r2(y)}L${r2(xb)},${r2(yb)}`, opacity: r2(op) });
      set(punta, { d: `M${r2(xt)},${r2(yt)}L${r2(xb - uy * MEDIA)},${r2(yb + ux * MEDIA)}L${r2(xb + uy * MEDIA)},${r2(yb - ux * MEDIA)}Z`, opacity: r2(op) });
      return [x, y, xt, yt];
    }
  };
}
// Lo que mide un letrero, en px de la escena, con la letra del celular (13 px), la más grande que usa: las letras
// y las cifras miden unos 0.6 em; el espacio y los signos angostos, 0.3. Sirve para comprobar al cargar que ningún
// letrero toca otro ni una figura (las pruebas de fotogramas lo miden de verdad, con getBBox).
const FS = 13;
const anchoDe = s => [...s].reduce((w, ch) => w + (/[\s,.:;]/.test(ch) ? 0.3 : 0.6), 0) * FS;
function caja(x, y, txt, ancla = 'start') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.22 * FS, txt };
}
const seEncima = (a, b, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;
const dentroDelCuadro = c => c.x0 >= 0 && c.x1 <= 480 && c.y0 >= 0 && c.y1 <= 300;
// ¿Un segmento toca una caja (con margen m)?
function toca(seg, c, m = 1.5) {
  const [x0, y0, x1, y1] = seg, k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5));
  for (let i = 0; i <= k; i++) {
    const x = x0 + (x1 - x0) * i / k, y = y0 + (y1 - y0) * i / k;
    if (x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m) return true;
  }
  return false;
}

/* ==================================================================
   El imán y la bobina
   ================================================================== */
const BO = {
  Y: 100,                                            // el eje de la bobina y del imán
  XS: [270, 285, 300, 315, 330, 345, 360, 375],      // las 8 vueltas
  RX: 9, RY: 38,                                     // cada vuelta, vista un poco de lado; RY es su radio
  LARGO: 110, ALTO: 26,                              // el imán
  POLOS: 0.85,                                       // la distancia entre sus polos, en partes del largo
  AFUERA: 120, ADENTRO: 262,                         // el centro del imán: afuera y adentro
  // [qué pasa, desde, hasta, rápido]
  TRAMOS: [['afuera', 0, 1], ['entra', 1, 5], ['adentro', 5, 7.5], ['sale', 7.5, 11.5], ['afuera', 11.5, 13.5],
    ['entra', 13.5, 15.5, true], ['adentro', 15.5, 18, true], ['sale', 18, 20, true], ['afuera', 20, 21.5, true]],
  FIN: 21.5,
  T_RAPIDO: 13,                                      // desde aquí: «más rápido: más voltaje»
  AGUJA_LENTO: 25,                                   // grados en lo más alto, despacio (rápido, el doble)
  // El medidor: la caja, el pivote, el largo de la aguja, el radio de la escala y su tope (± 60°).
  M: { X0: 262, X1: 383, Y0: 196, Y1: 292, CX: 322.5, CY: 280, L: 68, R: 76, MAX: 60 },
  BORNES: [296, 349], Y_CODO: 168,                   // los alambres: de la bobina al medidor
  ROT: [[12, 22], [12, 40]],                         // los dos renglones de letreros
  POLO_X: [252, 394], POLO_Y: 78,                    // las letras de la bobina (su norte o su sur), sobre el imán
  FLECHA_Y: 54, FLECHA_MAX: 56,                      // la velocidad del imán: en lo más rápido, 56 px; va arriba
                                                     // de la bobina (su borde está en y = 62), y pasa sobre ella
  V_X: 270, V_Y: 286                                 // la «V» del medidor
};
BO.D = BO.ADENTRO - BO.AFUERA;                       // 142 px de viaje
BO.LP = BO.POLOS * BO.LARGO;                         // 93.5 px entre los polos

function tramoEn(t) {
  t = clamp(t, 0, BO.FIN);
  return BO.TRAMOS.find(([, a, b]) => t >= a && t < b) || BO.TRAMOS[BO.TRAMOS.length - 1];
}
// Dónde está el centro del imán y a qué velocidad va (px y px/s; positiva hacia la bobina).
function imanEn(t) {
  t = clamp(t, 0, BO.FIN);
  const [que, a, b, rapido] = tramoEn(t);
  if (que === 'afuera') return { x: BO.AFUERA, v: 0, que, rapido: !!rapido };
  if (que === 'adentro') return { x: BO.ADENTRO, v: 0, que, rapido: !!rapido };
  const T = b - a, s = (t - a) / T, avance = (1 - Math.cos(Math.PI * s)) / 2, v = BO.D * Math.PI / (2 * T) * Math.sin(Math.PI * s);
  return que === 'entra' ? { x: BO.AFUERA + BO.D * avance, v, que, rapido: !!rapido } : { x: BO.ADENTRO - BO.D * avance, v: -v, que, rapido: !!rapido };
}
// El flujo de un imán de barra por una vuelta de radio a: g(d) = d/√(d² + a²), con d la distancia de la vuelta a
// cada polo. Para las 8 vueltas, con el centro del imán en x: Φ(x) = Σ [g(xᵢ − x_S) − g(xᵢ − x_N)] (en unidades del
// flujo de medio polo).
const g = d => d / Math.sqrt(d * d + BO.RY * BO.RY);
const gp = d => BO.RY * BO.RY / Math.pow(d * d + BO.RY * BO.RY, 1.5);
function flujoBobina(x) {
  const xs = x - BO.LP / 2, xn = x + BO.LP / 2;
  return BO.XS.reduce((s, xi) => s + g(xi - xs) - g(xi - xn), 0);
}
// dΦ/dx, de la derivada de g: g'(d) = a²/(d² + a²)^(3/2).
function cambioBobina(x) {
  const xs = x - BO.LP / 2, xn = x + BO.LP / 2;
  return BO.XS.reduce((s, xi) => s + gp(xi - xn) - gp(xi - xs), 0);
}
// La rapidez con que cambia el flujo: dΦ/dt = (dΦ/dx)·v.
function rapidezFlujo(t) { const p = imanEn(t); return cambioBobina(p.x) * p.v; }
// Lo más alto que llega, despacio, mientras entra (y dónde): de ahí sale la escala de la aguja y el cuadro fijo.
const PICO = (() => {
  const [, a, b] = BO.TRAMOS[1];
  let mejor = { t: a, r: 0 };
  for (let t = a; t <= b; t += 0.001) { const r = rapidezFlujo(t); if (r > mejor.r) mejor = { t, r }; }
  return mejor;
})();
BO.K = BO.AGUJA_LENTO / PICO.r;                     // grados por unidad de dΦ/dt
BO.QUIETO = Math.round(PICO.t * 1000) / 1000;        // el cuadro fijo: entrando despacio, la aguja en lo más alto
BO.KV = BO.FLECHA_MAX / (BO.D * Math.PI / (2 * 2));  // px de flecha por px/s: 56 px en lo más rápido
const agujaEn = t => BO.K * rapidezFlujo(t);
// La bobina se vuelve imán (Lenz): si el flujo sube, su lado izquierdo es un norte (empuja al norte del imán); si
// baja, un sur (lo jala). Su fuerza, con la corriente: de 0 a 1, en lo más alto despacio.
function polosBobina(t) {
  const r = rapidezFlujo(t), op = clamp((Math.abs(r) / PICO.r - 0.12) / 0.5);
  return { izq: r > 0 ? 'N' : 'S', der: r > 0 ? 'S' : 'N', op: Math.abs(r) < 1e-9 ? 0 : op };
}
// Los letreros: el primero dice qué pasa en cada tramo (quieto, adentro o afuera, no hay voltaje; al principio todavía
// no dice nada); el segundo, desde T_RAPIDO.
const DICE = { entra: 'entra: la bobina lo empuja', adentro: 'quieto: no hay voltaje', afuera: 'quieto: no hay voltaje', sale: 'sale: la bobina lo jala' };
function letrerosBobina(t) {
  t = clamp(t, 0, BO.FIN);
  const i = BO.TRAMOS.indexOf(tramoEn(t));
  const out = [];
  if (i > 0) {
    const [que, a] = BO.TRAMOS[i];
    out.push({ x: BO.ROT[0][0], y: BO.ROT[0][1], txt: DICE[que], op: clamp((t - a) / 0.4), fuerte: true });
  }
  if (t >= BO.T_RAPIDO) out.push({ x: BO.ROT[1][0], y: BO.ROT[1][1], txt: 'más rápido: más voltaje', op: clamp((t - BO.T_RAPIDO) / 0.4) });
  return out;
}
// La flecha de la velocidad, arriba del imán, sale de su centro: proporcional siempre. Va más arriba que el borde de
// la bobina, así que puede pasar sobre ella sin tocarla.
function flechaIman(t) {
  const p = imanEn(t);
  return { x: p.x, y: BO.FLECHA_Y, ux: Math.sign(p.v) || 1, L: Math.abs(p.v) * BO.KV };
}
// Los alambres, de la parte de abajo de la primera y la última vuelta a los bornes del medidor.
function alambres() {
  const yb = BO.Y + BO.RY, [b1, b2] = BO.BORNES, x1 = BO.XS[0], x2 = BO.XS[BO.XS.length - 1];
  return [[[x1, yb], [x1, BO.Y_CODO], [b1, BO.Y_CODO], [b1, BO.M.Y0]], [[x2, yb], [x2, BO.Y_CODO], [b2, BO.Y_CODO], [b2, BO.M.Y0]]];
}
function arco(cx, cy, r, a0, a1) {
  const p = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${r2(x0)},${r2(y0)}A${r},${r} 0 0 1 ${r2(x1)},${r2(y1)}`;
}

function escenaBobina(svg) {
  const fondo = make('g', {}, svg);
  // El medidor: la caja, la escala con el cero en medio, los bornes y la «V».
  const m = BO.M;
  make('rect', { class: 'ie-medidor', x: m.X0, y: m.Y0, width: m.X1 - m.X0, height: m.Y1 - m.Y0, rx: 6 }, fondo);
  make('path', { class: 'ie-escala', d: arco(m.CX, m.CY, m.R, -m.MAX, m.MAX) }, fondo);
  for (let a = -m.MAX; a <= m.MAX; a += 15) {
    const largo = a === 0 ? 12 : 6, s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180);
    make('path', { class: 'ie-escala', d: `M${r2(m.CX + (m.R - largo) * s)},${r2(m.CY - (m.R - largo) * c)}L${r2(m.CX + m.R * s)},${r2(m.CY - m.R * c)}` }, fondo);
  }
  texto({ class: 'ie-rotulo', x: BO.V_X, y: BO.V_Y }, fondo, 'V');
  for (const linea of alambres()) make('path', { class: 'ie-cable', d: 'M' + linea.map(p => p.join(',')).join('L') }, fondo);
  for (const b of BO.BORNES) make('circle', { class: 'ie-borne', cx: b, cy: m.Y0, r: 2.5 }, fondo);
  // La mitad de atrás de cada vuelta, detrás del imán.
  for (const xi of BO.XS) make('path', { class: 'ie-vuelta ie-vuelta--atras', d: `M${xi},${BO.Y + BO.RY}A${BO.RX},${BO.RY} 0 0 1 ${xi},${BO.Y - BO.RY}` }, fondo);
  // El imán: sur a la izquierda, norte a la derecha.
  const iman = make('g', {}, svg);
  make('rect', { class: 'ie-iman-s', x: -BO.LARGO / 2, y: -BO.ALTO / 2, width: BO.LARGO / 2, height: BO.ALTO, rx: 3 }, iman);
  make('rect', { class: 'ie-iman-n', x: 0, y: -BO.ALTO / 2, width: BO.LARGO / 2, height: BO.ALTO, rx: 3 }, iman);
  texto({ class: 'ie-iman-letra', x: -BO.LARGO / 4, y: 5, 'text-anchor': 'middle' }, iman, 'S');
  texto({ class: 'ie-iman-letra', x: BO.LARGO / 4, y: 5, 'text-anchor': 'middle' }, iman, 'N');
  // La mitad de enfrente de cada vuelta, delante del imán.
  const frente = make('g', {}, svg);
  for (const xi of BO.XS) make('path', { class: 'ie-vuelta', d: `M${xi},${BO.Y - BO.RY}A${BO.RX},${BO.RY} 0 0 1 ${xi},${BO.Y + BO.RY}` }, frente);
  const vel = flecha(svg, 'ie-flecha');
  const polos = BO.POLO_X.map(x => texto({ class: 'ie-polo', x, y: BO.POLO_Y, 'text-anchor': 'middle' }, svg, ''));
  const aguja = make('path', { class: 'ie-aguja', d: 'M0,0' }, svg);
  make('circle', { class: 'ie-pivote', cx: m.CX, cy: m.CY, r: 4 }, svg);
  const rot = BO.ROT.map(([x, y]) => texto({ class: 'ie-rotulo', x, y }, svg, ''));

  function draw(t) {
    const p = imanEn(t);
    set(iman, { transform: `translate(${r2(p.x)},${BO.Y})` });
    const f = flechaIman(t);
    vel.dibuja(f.x, f.y, f.ux, 0, f.L);
    const a = agujaEn(t) * Math.PI / 180;
    set(aguja, { d: `M${m.CX},${m.CY}L${r2(m.CX + m.L * Math.sin(a))},${r2(m.CY - m.L * Math.cos(a))}` });
    const pb = polosBobina(t);
    [pb.izq, pb.der].forEach((letra, i) => {
      polos[i].textContent = letra;
      set(polos[i], { class: 'ie-polo ie-polo--' + letra.toLowerCase(), opacity: r2(pb.op) });
    });
    const ls = letrerosBobina(t);
    rot.forEach((nodo, i) => {
      const l = ls.find(x => x.y === BO.ROT[i][1]);
      nodo.textContent = l ? l.txt : '';
      set(nodo, { opacity: l ? r2(l.op) : 0, class: 'ie-rotulo' + (l && l.fuerte ? ' ie-rotulo--fuerte' : '') });
    });
  }
  return reloj(svg, BO.FIN, BO.QUIETO, draw);
}

/* ==================================================================
   El generador
   ================================================================== */
const GE = {
  CX: 102, CY: 150, R: 52, RA: 6,                    // el eje, media espira y el radio de los alambres
  N: [8, 40], S: [164, 196], Y0: 66, Y1: 234,        // los polos: norte a la izquierda, sur a la derecha
  LINEAS: [-63, -45, -27, -9, 9, 27, 45, 63],        // las líneas del campo, respecto al eje
  T: 12, PAUSA: 1.5, VUELTAS: 2,                     // una vuelta cada 12 s, después de 1.5 s quieta de frente
  X0: 268, W: 198, YF: 92, YV: 204, AMP: 34,         // las gráficas: dos vueltas en 198 px
  ROT: [[10, 24], [10, 42]],
  ETQ: [[260, 96, 'flujo', 'end'], [260, 208, 'voltaje', 'end'], [466, 258, 'tiempo', 'end']],
  // En la segunda media vuelta el campo cruza la espira por el otro lado: el flujo y el voltaje van al revés.
  DICE: {
    frente: ['de frente:', 'flujo máximo, voltaje 0'], frenteReves: ['de frente:', 'flujo máximo al revés, voltaje 0'],
    canto: ['de canto:', 'flujo 0, voltaje máximo'], cantoReves: ['de canto:', 'flujo 0, voltaje máximo al revés']
  }
};
GE.DUR = GE.VUELTAS * GE.T;                           // 24 s de gráfica
GE.QUIETO = GE.PAUSA + GE.DUR + GE.T / 4;             // el cuadro fijo: curvas completas, la espira de canto
const OMEGA = DOS_PI / GE.T;
const anguloEn = t => (t <= GE.PAUSA ? 0 : OMEGA * (t - GE.PAUSA));
// Φ = BA cos θ y ε = −dΦ/dt = BAω sen θ; en la gráfica, las dos con la misma altura (34 px).
const flujoGen = th => Math.cos(th);
const voltajeGen = (th, gira = true) => (gira ? Math.sin(th) : 0);
// Los dos alambres: A en R(−sen θ, cos θ) (con y hacia arriba) y B enfrente. Su velocidad y F = qv × B, con B hacia
// la derecha: la componente z (hacia fuera de la pantalla) es la que da el sentido de la corriente.
function alambresGen(th) {
  const ax = GE.CX - GE.R * Math.sin(th), ay = GE.CY - GE.R * Math.cos(th);
  const bx = 2 * GE.CX - ax, by = 2 * GE.CY - ay;
  const vA = [-Math.cos(th), -Math.sin(th)];          // la velocidad de A, con y hacia arriba
  const zA = -vA[1];                                  // (v × B)_z con B = (1, 0, 0): −v_y
  return { a: [ax, ay], b: [bx, by], sale: zA > 0 ? 'a' : 'b', fuerza: Math.abs(Math.sin(th)) };
}
function letrerosGen(t) {
  const th = anguloEn(t), c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th));
  const lim = (x) => clamp((x - Math.cos(40 * Math.PI / 180)) / (Math.cos(25 * Math.PI / 180) - Math.cos(40 * Math.PI / 180)));
  const dice = { frente: Math.cos(th) >= 0 ? GE.DICE.frente : GE.DICE.frenteReves, canto: Math.sin(th) >= 0 ? GE.DICE.canto : GE.DICE.cantoReves };
  return [['frente', lim(c)], ['canto', t <= GE.PAUSA ? 0 : lim(s)]].filter(([, op]) => op > 0)
    .flatMap(([que, op]) => dice[que].map((txt, i) => ({ x: GE.ROT[i][0], y: GE.ROT[i][1], txt, op, que, fuerte: i === 0 })));
}
// Dónde va cada curva y su punto: τ es el tiempo de giro dibujado (hasta 24 s); el punto vuelve al principio.
function puntoGen(t) {
  const tau = Math.max(0, t - GE.PAUSA), enGrafica = tau <= GE.DUR ? tau : tau % GE.DUR;
  const th = anguloEn(t), x = GE.X0 + GE.W * enGrafica / GE.DUR;
  return { x, yF: GE.YF - GE.AMP * flujoGen(th), yV: GE.YV - GE.AMP * voltajeGen(th, t > GE.PAUSA), tau: Math.min(tau, GE.DUR) };
}
function curvaGen(tau, cual) {
  const pts = [];
  const n = Math.max(1, Math.ceil(tau / 0.05));
  for (let i = 0; i <= n; i++) {
    const s = tau * i / n, th = OMEGA * s, x = GE.X0 + GE.W * s / GE.DUR;
    pts.push([x, cual === 'flujo' ? GE.YF - GE.AMP * flujoGen(th) : GE.YV - GE.AMP * voltajeGen(th, s > 0)]);
  }
  return pts;
}

function escenaGenerador(svg) {
  const fondo = make('g', {}, svg);
  make('rect', { class: 'ie-iman-n', x: GE.N[0], y: GE.Y0, width: GE.N[1] - GE.N[0], height: GE.Y1 - GE.Y0, rx: 3 }, fondo);
  make('rect', { class: 'ie-iman-s', x: GE.S[0], y: GE.Y0, width: GE.S[1] - GE.S[0], height: GE.Y1 - GE.Y0, rx: 3 }, fondo);
  texto({ class: 'ie-iman-letra', x: (GE.N[0] + GE.N[1]) / 2, y: GE.CY + 5, 'text-anchor': 'middle' }, fondo, 'N');
  texto({ class: 'ie-iman-letra', x: (GE.S[0] + GE.S[1]) / 2, y: GE.CY + 5, 'text-anchor': 'middle' }, fondo, 'S');
  const banda = make('rect', { class: 'ie-banda', x: GE.N[1], y: GE.CY, width: GE.S[0] - GE.N[1], height: 0 }, fondo);
  for (const dy of GE.LINEAS) {
    const y = GE.CY + dy;
    make('path', { class: 'ie-linea-campo', d: `M${GE.N[1]},${y}L${GE.S[0] - 6},${y}` }, fondo);
    make('path', { class: 'ie-linea-campo__punta', d: `M${GE.S[0]},${y}L${GE.S[0] - 7},${y - 3}L${GE.S[0] - 7},${y + 3}Z` }, fondo);
  }
  // Las gráficas: los ejes del tiempo, las etiquetas, las curvas y sus puntos.
  for (const y of [GE.YF, GE.YV]) make('path', { class: 'ie-eje', d: `M${GE.X0},${y}L${GE.X0 + GE.W},${y}` }, fondo);
  for (const [x, y, txt, ancla] of GE.ETQ) texto({ class: 'ie-rotulo', x, y, 'text-anchor': ancla }, fondo, txt);
  const cF = make('path', { class: 'ie-curva-flujo', d: 'M0,0' }, svg);
  const cV = make('path', { class: 'ie-curva-voltaje', d: 'M0,0' }, svg);
  const pF = make('circle', { class: 'ie-marca-flujo', r: 4 }, svg);
  const pV = make('circle', { class: 'ie-marca-voltaje', r: 4 }, svg);
  // La espira: la raya, los dos alambres con su corriente y el eje.
  const espira = make('path', { class: 'ie-espira', d: 'M0,0' }, svg);
  const alam = ['a', 'b'].map(() => {
    const g0 = make('g', {}, svg);
    const c = make('circle', { class: 'ie-alambre', r: GE.RA }, g0);
    const punto = make('circle', { class: 'ie-punto', r: 1.8 }, g0);
    const cruz = make('path', { class: 'ie-cruz', d: 'M0,0' }, g0);
    return { c, punto, cruz };
  });
  make('circle', { class: 'ie-eje-giro', cx: GE.CX, cy: GE.CY, r: 2.5 }, svg);
  const rot = [0, 1].map(i => texto({ class: 'ie-rotulo', x: GE.ROT[i][0], y: GE.ROT[i][1] }, svg, ''));
  const rot2 = [0, 1].map(i => texto({ class: 'ie-rotulo', x: GE.ROT[i][0], y: GE.ROT[i][1] }, svg, ''));

  const camino = pts => 'M' + pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join('L');
  function draw(t) {
    const th = anguloEn(t), w = alambresGen(th), alto = GE.R * Math.abs(Math.cos(th));
    set(banda, { y: GE.CY - alto, height: 2 * alto, opacity: alto < 1 ? 0 : 1 });
    set(espira, { d: `M${r2(w.a[0])},${r2(w.a[1])}L${r2(w.b[0])},${r2(w.b[1])}` });
    const op = t <= GE.PAUSA ? 0 : clamp((w.fuerza - 0.15) / 0.25);
    ['a', 'b'].forEach((k, i) => {
      const [x, y] = w[k], { c, punto, cruz } = alam[i], sale = w.sale === k, d = 2.6;
      set(c, { cx: x, cy: y });
      set(punto, { cx: x, cy: y, opacity: sale ? r2(op) : 0 });
      set(cruz, { d: `M${r2(x - d)},${r2(y - d)}L${r2(x + d)},${r2(y + d)}M${r2(x - d)},${r2(y + d)}L${r2(x + d)},${r2(y - d)}`, opacity: sale ? 0 : r2(op) });
    });
    const p = puntoGen(t);
    set(cF, { d: camino(curvaGen(p.tau, 'flujo')) });
    set(cV, { d: camino(curvaGen(p.tau, 'voltaje')) });
    set(pF, { cx: p.x, cy: p.yF });
    set(pV, { cx: p.x, cy: p.yV });
    const ls = letrerosGen(t);
    const porQue = { frente: ls.filter(l => l.que === 'frente'), canto: ls.filter(l => l.que === 'canto') };
    [[rot, porQue.frente], [rot2, porQue.canto]].forEach(([nodos, lista]) => nodos.forEach((nodo, i) => {
      const l = lista[i];
      nodo.textContent = l ? l.txt : '';
      set(nodo, { opacity: l ? r2(l.op) : 0, class: 'ie-rotulo' + (i === 0 ? ' ie-rotulo--fuerte' : '') });
    }));
  }
  return relojContinuo(svg, GE.QUIETO, draw);
}

/* ---------------- Los relojes de las escenas ----------------
   La bobina termina: el tiempo se detiene en su último cuadro. El generador no: la espira sigue girando. Con
   movimiento reducido, cada escena se queda en su cuadro fijo. «Repetir» y tercial:diapositiva vuelven a empezar. */
function enganches(svg, empieza) {
  const raiz = svg.closest('.ie-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
}
function reloj(svg, fin, quieto, draw) {
  let t = 0;
  function empieza() { t = reducedMotion.matches ? quieto : 0; draw(t); }
  enganches(svg, empieza);
  empieza();
  return {
    update(dt) { if (t < fin) { t = Math.min(fin, t + dt); draw(t); } },
    still() { t = quieto; draw(t); }
  };
}
function relojContinuo(svg, quieto, draw) {
  let t = 0;
  function empieza() { t = reducedMotion.matches ? quieto : 0; draw(t); }
  enganches(svg, empieza);
  empieza();
  return {
    update(dt) { t += dt; draw(t); },
    still() { t = quieto; draw(t); }
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = msg => { throw new Error('induccion-electromagnetica: ' + msg); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // --- La bobina ---
  // El imán cabe por dentro de la bobina y nunca la toca; su centro no pasa de la primera vuelta.
  if (BO.ALTO / 2 > BO.RY - 15) error('el imán no cabe holgado en la bobina');
  if (BO.ADENTRO > BO.XS[0] - 6) error('el centro del imán pasa de la primera vuelta');
  if (BO.AFUERA - BO.LARGO / 2 < 8) error('el imán sale del cuadro');
  // dΦ/dx de la fórmula es la derivada del flujo.
  let peorDerivada = 0;
  for (let x = BO.AFUERA; x <= BO.ADENTRO; x += 0.5) {
    const h = 1e-4, num = (flujoBobina(x + h) - flujoBobina(x - h)) / (2 * h);
    peorDerivada = Math.max(peorDerivada, Math.abs(num - cambioBobina(x)));
  }
  if (peorDerivada > 1e-7) error('dΦ/dx no es la derivada del flujo');
  // El flujo sube mientras el imán entra (todas las vueltas a la derecha de su centro) y baja mientras sale; con el
  // imán quieto, la aguja está en 0. La velocidad es la derivada de la posición.
  let peorV = 0;
  for (let t = 0; t <= BO.FIN; t += 0.01) {
    const p = imanEn(t), r = rapidezFlujo(t), ag = agujaEn(t), h = 1e-5;
    if (t + h <= BO.FIN && t - h >= 0 && tramoEn(t - h) === tramoEn(t + h)) peorV = Math.max(peorV, Math.abs((imanEn(t + h).x - imanEn(t - h).x) / (2 * h) - p.v));
    if (p.que === 'entra' && p.v > 1e-6 && !(r > 0)) error('el flujo no sube mientras el imán entra');
    if (p.que === 'sale' && p.v < -1e-6 && !(r < 0)) error('el flujo no baja mientras el imán sale');
    if ((p.que === 'afuera' || p.que === 'adentro') && ag !== 0) error('la aguja se mueve con el imán quieto');
    if (Math.abs(ag) > BO.M.MAX) error('la aguja se sale de la escala');
    // Lenz: al entrar, la bobina pone un norte frente al norte del imán; al salir, un sur.
    const pb = polosBobina(t);
    if (pb.op > 0 && (p.que === 'entra') !== (pb.izq === 'N')) error('la bobina no se opone al cambio');
    // La flecha de la velocidad es proporcional, va hacia donde se mueve el imán y nunca toca la bobina ni sale del
    // cuadro.
    const f = flechaIman(t);
    if (f.L >= 9 && (Math.abs(f.L - Math.abs(p.v) * BO.KV) > 1e-9 || f.ux !== Math.sign(p.v))) error('la flecha no es proporcional');
    if (f.L >= 9 && (f.y + MEDIA > BO.Y - BO.RY - 3 || Math.min(f.x, f.x + f.ux * f.L) < 2 || Math.max(f.x, f.x + f.ux * f.L) > 478)) error('la flecha toca la bobina o sale del cuadro');
  }
  if (peorV > 1e-3) error('la velocidad no es la derivada de la posición');
  // Al doble de rapidez, el doble de voltaje: la aguja llega a 25° despacio y a 50° rápido, al entrar y al salir.
  const picos = BO.TRAMOS.filter(([q]) => q === 'entra' || q === 'sale').map(([q, a, b]) => {
    let mx = 0;
    for (let t = a; t <= b; t += 0.0005) mx = Math.max(mx, Math.abs(agujaEn(t)));
    return mx;
  });
  if (!cerca(picos[0], 25, 0.02) || !cerca(picos[1], 25, 0.02) || !cerca(picos[2], 50, 0.04) || !cerca(picos[3], 50, 0.04)) error(`la aguja no llega a 25° y 50° (${picos.map(r2)})`);
  // Los letreros: dentro del cuadro, sin encimarse ni tocar el imán, la bobina, el medidor, los alambres ni la flecha.
  const cajaIman = x => ({ x0: x - BO.LARGO / 2, x1: x + BO.LARGO / 2, y0: BO.Y - BO.ALTO / 2, y1: BO.Y + BO.ALTO / 2 });
  const cajaBobina = { x0: BO.XS[0] - BO.RX, x1: BO.XS[BO.XS.length - 1] + BO.RX, y0: BO.Y - BO.RY, y1: BO.Y + BO.RY };
  const cajaMedidor = { x0: BO.M.X0, x1: BO.M.X1, y0: BO.M.Y0, y1: BO.M.Y1 };
  const cables = alambres().flatMap(l => l.slice(1).map((p, i) => [...l[i], ...p]));
  // Ningún alambre cruza el camino del imán.
  const camino = { x0: BO.AFUERA - BO.LARGO / 2, x1: BO.ADENTRO + BO.LARGO / 2, y0: BO.Y - BO.ALTO / 2, y1: BO.Y + BO.ALTO / 2 };
  if (cables.some(s => toca(s, camino, 2))) error('un alambre cruza el camino del imán');
  const fijos = [cajaBobina, cajaMedidor];
  for (let t = 0; t <= BO.FIN; t += 0.05) {
    const ls = letrerosBobina(t).filter(l => l.op > 0).map(l => caja(l.x, l.y, l.txt));
    const polos = polosBobina(t).op > 0 ? BO.POLO_X.map(x => caja(x, BO.POLO_Y, 'N', 'middle')) : [];
    const p = imanEn(t), f = flechaIman(t), seg = f.L >= 9 ? [[f.x, f.y - MEDIA, f.x + f.ux * f.L, f.y - MEDIA], [f.x, f.y + MEDIA, f.x + f.ux * f.L, f.y + MEDIA]] : [];
    const todos = [...ls, ...polos];
    for (let i = 0; i < todos.length; i++) {
      if (!dentroDelCuadro(todos[i])) error(`«${todos[i].txt}» sale del cuadro`);
      for (let j = i + 1; j < todos.length; j++) if (seEncima(todos[i], todos[j], 2)) error(`«${todos[i].txt}» se encima con «${todos[j].txt}»`);
      if (seEncima(todos[i], cajaIman(p.x), 3)) error(`el imán toca «${todos[i].txt}»`);
      if (fijos.some(c => seEncima(todos[i], c, 3))) error(`«${todos[i].txt}» toca la bobina o el medidor`);
      if (cables.some(s => toca(s, todos[i], 3))) error(`un alambre toca «${todos[i].txt}»`);
      if (seg.some(s => toca(s, todos[i], 2))) error(`la flecha toca «${todos[i].txt}»`);
    }
    if (seg.length && (seEncima({ x0: Math.min(f.x, f.x + f.ux * f.L), x1: Math.max(f.x, f.x + f.ux * f.L), y0: f.y - MEDIA, y1: f.y + MEDIA }, cajaIman(p.x), 0))) error('la flecha toca el imán');
  }
  // --- El generador ---
  // La espira y sus alambres caben entre los polos, sin tocarlos.
  if (GE.CX - GE.R - GE.RA < GE.N[1] + 3 || GE.CX + GE.R + GE.RA > GE.S[0] - 3) error('la espira toca un polo');
  if (GE.CY - GE.R - GE.RA < GE.Y0 + 3 || GE.CY + GE.R + GE.RA > GE.Y1 - 3) error('la espira sale del campo');
  // El voltaje es −dΦ/dt: con Φ = cos θ, −dΦ/dt = ω sen θ.
  let peorEps = 0;
  for (let t = GE.PAUSA + 0.01; t < GE.PAUSA + GE.DUR; t += 0.01) {
    const h = 1e-5, dPhi = (flujoGen(anguloEn(t + h)) - flujoGen(anguloEn(t - h))) / (2 * h);
    peorEps = Math.max(peorEps, Math.abs(-dPhi / OMEGA - voltajeGen(anguloEn(t))));
  }
  if (peorEps > 1e-6) error('el voltaje no es −dΦ/dt');
  // De frente, flujo máximo y voltaje 0; de canto, al revés.
  if (!cerca(flujoGen(0), 1) || !cerca(voltajeGen(0), 0) || !cerca(flujoGen(Math.PI / 2), 0, 1e-12) || !cerca(voltajeGen(Math.PI / 2), 1)) error('de frente o de canto no dan lo que deben');
  // El sentido de la corriente: F = qv × B, hecho con vectores. A sale de la pantalla mientras sen θ > 0.
  for (let th = 0.1; th < DOS_PI; th += 0.1) {
    const w = alambresGen(th), rA = [-Math.sin(th), Math.cos(th), 0], v = [-rA[1], rA[0], 0], B = [1, 0, 0];
    const z = v[0] * B[1] - v[1] * B[0];
    if (Math.abs(z) > 1e-6 && (z > 0) !== (w.sale === 'a')) error('la corriente va al revés de qv × B');
    if (Math.abs(z) > 1e-6 && (Math.sin(th) > 0) !== (w.sale === 'a')) error('la corriente no va con sen θ');
    // La espira gira en contra de las manecillas: A pasa de arriba a la izquierda.
    const a2 = alambresGen(th + 0.01).a;
    const cruz = (w.a[0] - GE.CX) * (a2[1] - GE.CY) - (w.a[1] - GE.CY) * (a2[0] - GE.CX);
    if (!(cruz < 0)) error('la espira no gira en contra de las manecillas');
  }
  // El cuadro fijo: de canto, con las dos vueltas dibujadas.
  if (!cerca(Math.abs(Math.sin(anguloEn(GE.QUIETO))), 1, 1e-9) || puntoGen(GE.QUIETO).tau !== GE.DUR) error('el cuadro fijo no está de canto con las curvas completas');
  // Los letreros nunca dicen las dos cosas a la vez, y de frente sólo cuando está de frente.
  for (let t = 0; t < GE.PAUSA + 2 * GE.DUR; t += 0.02) {
    const ls = letrerosGen(t), th = anguloEn(t);
    if (ls.some(l => l.que === 'frente') && ls.some(l => l.que === 'canto')) error('dice de frente y de canto a la vez');
    if (ls.some(l => l.que === 'frente') && Math.abs(Math.cos(th)) < Math.cos(40 * Math.PI / 180) - 1e-9) error('dice de frente sin estarlo');
    if (ls.some(l => l.que === 'canto') && Math.abs(Math.sin(th)) < Math.cos(40 * Math.PI / 180) - 1e-9) error('dice de canto sin estarlo');
  }
  // Los letreros y las etiquetas: dentro del cuadro, sin encimarse, lejos de los polos, el campo y las curvas.
  const etiquetas = [...Object.values(GE.DICE).flatMap(par => par.map((s, i) => caja(GE.ROT[i][0], GE.ROT[i][1], s))),
    ...GE.ETQ.map(([x, y, s, a]) => caja(x, y, s, a))];
  const bloques = [{ x0: GE.N[0], x1: GE.S[1], y0: GE.Y0, y1: GE.Y1 }];
  const curvas = [...curvaGen(GE.DUR, 'flujo'), ...curvaGen(GE.DUR, 'voltaje')];
  for (let i = 0; i < etiquetas.length; i++) {
    const c = etiquetas[i];
    if (!dentroDelCuadro(c)) error(`«${c.txt}» sale del cuadro`);
    for (let j = i + 1; j < etiquetas.length; j++) {
      const nD = 2 * Object.keys(GE.DICE).length;           // «de frente» y «de canto» (y sus «al revés») van en los
      const mismo = i < nD && j < nD && (i % 2) === (j % 2);  // mismos dos renglones, nunca a la vez
      if (!mismo && seEncima(c, etiquetas[j], 2)) error(`«${c.txt}» se encima con «${etiquetas[j].txt}»`);
    }
    if (bloques.some(b => seEncima(c, b, 3))) error(`«${c.txt}» toca el imán`);
    if (curvas.some(([x, y]) => x > c.x0 - 4 && x < c.x1 + 4 && y > c.y0 - 4 && y < c.y1 + 4)) error(`una curva toca «${c.txt}»`);
  }
  return {
    picoLento: r2(picos[0]), picoRapido: r2(picos[2]), quieto: BO.QUIETO, peorDerivada, peorV, peorEps,
    escalaFlecha: r2(BO.KV), quietoGenerador: GE.QUIETO
  };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { bobina: escenaBobina, generador: escenaGenerador };
// Sólo las escenas de este módulo: el atributo lo comparten las escenas de Física.
const scenes = [...document.querySelectorAll('[data-escena-fisica]')].filter(svg => factories[svg.dataset.escenaFisica]).map(svg => {
  const s = factories[svg.dataset.escenaFisica](svg);
  return { svg, visible: false, update: s.update, still: s.still };
});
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
// Para las pruebas: las medidas y lo que pasa en cada instante.
window.__induccion = {
  BO, GE, PRUEBA, PICO, imanEn, flujoBobina, cambioBobina, rapidezFlujo, agujaEn, polosBobina, letrerosBobina, flechaIman,
  anguloEn, flujoGen, voltajeGen, alambresGen, letrerosGen, puntoGen, curvaGen
};
