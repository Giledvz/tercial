/* Escenas de «Energía mecánica» (Física, semana 13). Mismo contrato que las demás escenas de Tercial:
   cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro fijo. Al llegar a su pantalla en la tele
   (tercial:diapositiva) o con «Repetir», vuelve a empezar. Este módulo atiende tres escenas:
   data-escena-fisica="maceta", "columpio" y "friccion".

   ---------------- La maceta ----------------
   Una maceta colgante de 2 kg se suelta de su gancho con la base a 5 m del suelo. Cae desde el reposo,
   con g = 10 m/s²: h = 5 − 5t² y v = 10t, hasta que su base toca el suelo en t = 1 s. Cámara lenta
   pareja: el tiempo de la escena corre 5 veces más despacio (1 s de caída dura 5 s), sin cambiar la
   física. La maceta, su planta, sus cordeles y su argolla caen juntos (en caída libre nada se tensa).
   Unas sombras la marcan cada 0.2 s. Barras: E_p = mgh = 20h y E_c = mv²/2 = v², con la h y la v del
   cuadro; su suma, E_m, vale 100 J en cada cuadro.

   ---------------- El columpio ----------------
   Un niño en un columpio que cuelga de una rama: cadenas de L = 2.5 m, 25 kg entre los dos, el asiento
   a 0.5 m del suelo en su punto más bajo (ahí, h = 0). Lo sueltan desde el reposo con el asiento a
   0.8 m sobre ese punto: cos θ0 = 1 − 0.8/2.5 = 0.68, θ0 ≈ 47.2°. Es un péndulo de verdad: se integra
   θ'' = −(g/L) sen θ con Runge-Kutta de orden 4 en pasos de 1 ms (no es una onda con otro periodo; el
   periodo sale ≈ 3.29 s, más que 2π√(L/g) ≈ 3.14 s, por la amplitud). Se guarda un periodo y se repite.
   Cámara lenta pareja: 2 veces más despacio, y lo dice un rótulo, como en Fluidos y Conversiones
   (también con fricción). Barras: E_p = mgh con h = L(1 − cos θ) y E_c = mv²/2 con
   v = L|ω|; E_m = 200 J (25 × 10 × 0.8) en cada cuadro. El niño, el asiento y la cadena giran juntos
   alrededor del gancho: la cadena no cambia de largo.

   ---------------- Con fricción ----------------
   El mismo columpio con un frenado proporcional a la rapidez: θ'' = −(g/L) sen θ − cθ', c = 0.7 1/s.
   E_m baja poco a poco y la cuarta barra, el calor, sube lo mismo que baja E_m (E_m + calor = 200 J).
   A los 14 s de la escena física la amplitud queda en ≈ 0.3° y la escena termina: ya casi no se mueve.
   Sin números: sólo la idea.

   Todo se comprueba al cargar (ver «Se comprueba al cargar»): la energía, que nada baje del suelo, que
   la cadena no cambie de largo y que el columpio suba a la misma altura de los dos lados. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const NB = ' ';
const G = 10;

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
// Una E con su subíndice: E_p, E_c, E_m.
function conSub(attrs, parent, letra, sub) {
  const t = make('text', attrs, parent);
  t.appendChild(document.createTextNode(letra));
  const s = make('tspan', { class: 'energia-sub', dy: 3 }, t);
  s.textContent = sub;
  return t;
}
// Un número con a lo más un decimal, sin «.0»: 1.5, 3, 0.8.
const uno = x => { const r = Math.round(x * 10) / 10; return String(r === 0 ? 0 : r); };

/* ================================================================
   La física de cada escena, en metros y segundos, sin dibujar
   ================================================================ */
// La maceta: base a H0 sobre el suelo, desde el reposo.
const MA = { M: 2, H0: 5, LENTO: 0.2, PAUSA: 1.5 };
MA.T = Math.sqrt(2 * MA.H0 / G);                    // 1 s
MA.FIN = MA.PAUSA + MA.T / MA.LENTO;                // 6.5 s de escena
MA.SOMBRAS = [0, 0.2, 0.4, 0.6, 0.8];               // s de caída
function maceta(reloj) {
  const t = clamp((reloj - MA.PAUSA) * MA.LENTO, 0, MA.T);
  const h = Math.max(0, MA.H0 - G * t * t / 2), v = G * t;
  const ep = MA.M * G * h, ec = MA.M * v * v / 2;
  return { t, h, v, ep, ec, em: ep + ec };
}

// El columpio: un péndulo de L = 2.5 m que sale del reposo en −θ0 (a la izquierda).
const CO = { M: 25, L: 2.5, HMAX: 0.8, BAJO: 0.5, LENTO: 0.5, PAUSA: 1.2, PASO: 0.001 };
CO.TH0 = Math.acos(1 - CO.HMAX / CO.L);
CO.E0 = CO.M * G * CO.HMAX;                          // 200 J
// Un paso de Runge-Kutta 4 de θ'' = −(g/L) sen θ − cθ'.
function paso(th, om, h, c) {
  const f = (a, w) => -(G / CO.L) * Math.sin(a) - c * w;
  const k1a = om, k1w = f(th, om);
  const k2a = om + h / 2 * k1w, k2w = f(th + h / 2 * k1a, om + h / 2 * k1w);
  const k3a = om + h / 2 * k2w, k3w = f(th + h / 2 * k2a, om + h / 2 * k2w);
  const k4a = om + h * k3w, k4w = f(th + h * k3a, om + h * k3w);
  return [th + h / 6 * (k1a + 2 * k2a + 2 * k3a + k4a), om + h / 6 * (k1w + 2 * k2w + 2 * k3w + k4w)];
}
// Integra desde −θ0 en reposo hasta tFin (s), y guarda θ y ω cada «cada» pasos.
function integra(c, tFin, cada) {
  const n = Math.round(tFin / CO.PASO), th = [], om = [];
  let a = -CO.TH0, w = 0;
  for (let i = 0; i <= n; i++) {
    if (i % cada === 0) { th.push(a); om.push(w); }
    [a, w] = paso(a, w, CO.PASO, c);
  }
  return { th: Float64Array.from(th), om: Float64Array.from(om), dt: CO.PASO * cada };
}
// Sin fricción: un periodo. Vuelve a −θ0 cuando ω cruza de negativa a positiva.
const SIN = integra(0, 4, 1);
CO.T = (() => {
  for (let i = 1; i < SIN.om.length; i++) {
    if (SIN.om[i - 1] < 0 && SIN.om[i] >= 0) return (i - 1 + SIN.om[i - 1] / (SIN.om[i - 1] - SIN.om[i])) * SIN.dt;
  }
  return 2 * Math.PI * Math.sqrt(CO.L / G);
})();
function muestra(tabla, t) {
  const x = t / tabla.dt, i = Math.min(Math.floor(x), tabla.th.length - 2), u = x - i;
  return [tabla.th[i] + (tabla.th[i + 1] - tabla.th[i]) * u, tabla.om[i] + (tabla.om[i + 1] - tabla.om[i]) * u];
}
// Lo que pasa en el instante t de la física (s): el ángulo, la altura del asiento y las energías.
function estado(th, om) {
  const h = CO.L * (1 - Math.cos(th)), v = CO.L * Math.abs(om);
  const ep = CO.M * G * h, ec = CO.M * v * v / 2;
  return { th, om, h, v, ep, ec, em: ep + ec };
}
function columpio(tFis) {
  const [th, om] = muestra(SIN, ((tFis % CO.T) + CO.T) % CO.T);
  return estado(th, om);
}
// Con fricción.
const FR = { C: 0.7, T: 14 };
const CON = integra(FR.C, FR.T, 2);
function friccion(tFis) {
  const [th, om] = muestra(CON, clamp(tFis, 0, FR.T));
  const e = estado(th, om);
  return { ...e, calor: CO.E0 - e.em };
}

/* ---------------- El niño en el columpio, en metros ----------------
   Todo se dibuja en el marco del columpio: el gancho en el origen, la cadena hacia abajo y el asiento
   en su punta. En ese marco, «adelante» es +x (el niño mira a la derecha) y «arriba» es hacia el
   gancho. El asiento mide 0.44 m de adelante hacia atrás; las cadenas se amarran en su centro. */
const NI = {
  ASIENTO: [-0.22, 0.22], CADERA: [-0.07, 0.06], HOMBRO: [-0.08, 0.46], CABEZA: [-0.07, 0.60], R_CABEZA: 0.095,
  RODILLA: [0.26, 0.08], PIE: [0.30, -0.22], PUNTA: [0.38, -0.23], CODO: [-0.03, 0.25], MANO: [0, 0.37]
};
// Un punto del marco del columpio (x adelante, y hacia el gancho) en el mundo (x a la derecha, y arriba),
// con el gancho en (xg, yg) y el ángulo θ (+ a la derecha).
function alMundo(p, th, xg, yg) {
  const s = Math.sin(th), c = Math.cos(th);
  const asiento = [xg + CO.L * s, yg - CO.L * c];      // la punta de la cadena
  // adelante = (cos θ, sen θ); hacia el gancho = (−sen θ, cos θ)
  return [asiento[0] + p[0] * c - p[1] * s, asiento[1] + p[0] * s + p[1] * c];
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('energia-mecanica: ' + m); };
  // La maceta: E_m = 100 J en cada instante, la base nunca baja del suelo.
  for (let r = 0; r <= MA.FIN + 0.5; r += 0.01) {
    const e = maceta(r);
    if (Math.abs(e.em - 100) > 1e-9) error('la maceta no conserva E_m en ' + r);
    if (e.h < 0) error('la maceta atraviesa el suelo');
  }
  if (Math.abs(maceta(MA.FIN).ec - 100) > 1e-9 || maceta(MA.FIN).h !== 0) error('la maceta no llega con 100 J');
  // El columpio: E_m dentro de 1 %, la misma altura a los dos lados, el periodo de un péndulo de verdad.
  let emMin = Infinity, emMax = -Infinity, thMax = -Infinity, thMin = Infinity;
  for (let t = 0; t <= 3 * CO.T; t += 0.002) {
    const e = columpio(t);
    emMin = Math.min(emMin, e.em); emMax = Math.max(emMax, e.em);
    thMax = Math.max(thMax, e.th); thMin = Math.min(thMin, e.th);
  }
  if ((emMax - emMin) / CO.E0 > 0.01) error('el columpio no conserva E_m');
  if (Math.abs(thMax + thMin) > 0.005 * CO.TH0) error('el columpio no sube igual de los dos lados');
  // El niño: los pies nunca tocan el suelo, y nada pasa por la orilla de las barras.
  const XG = 2.5, YG = CO.BAJO + CO.L;
  let pieMin = Infinity, xMin = Infinity, xMax = -Infinity;
  for (let t = 0; t <= CO.T; t += 0.01) {
    const th = columpio(t).th;
    for (const p of [NI.PIE, NI.PUNTA, [NI.ASIENTO[0], 0], [NI.ASIENTO[1], 0], NI.RODILLA]) {
      const w = alMundo(p, th, XG, YG);
      pieMin = Math.min(pieMin, w[1]); xMin = Math.min(xMin, w[0]); xMax = Math.max(xMax, w[0]);
    }
  }
  if (pieMin < 0.15) error('los pies tocan el suelo');
  // Con fricción: E_m nunca sube y E_m + calor = 200 J.
  let antes = Infinity;
  for (let t = 0; t <= FR.T; t += 0.01) {
    const e = friccion(t);
    if (e.em > antes + 1e-6) error('con fricción, E_m sube');
    if (Math.abs(e.em + e.calor - CO.E0) > 1e-9) error('con fricción, no cuadra el calor');
    antes = e.em;
  }
  return { emMin, emMax, thMax, thMin, pieMin, xMin: xMin - XG, xMax: xMax - XG };
})();

/* ================================================================
   Las piezas del dibujo
   ================================================================ */
const PISO = 262, ALTO_BARRA = 160;
// Las barras: E_p, E_c y E_m (con sus dos partes, una sobre otra) y, si hay fricción, el calor.
function barras(svg, x0, ancho, hueco, conCalor, conNumeros, maximo) {
  const g = make('g', { class: 'energia-barras' }, svg);
  const n = conCalor ? 4 : 3, xs = [];
  for (let i = 0; i < n; i++) xs.push(x0 + i * (ancho + hueco));
  make('path', { class: 'energia-eje', d: `M${r2(xs[0] - 8)},${PISO}H${r2(xs[n - 1] + ancho + 8)}` }, g);
  const rect = (clase, x) => make('rect', { class: clase, x, y: PISO, width: ancho, height: 0 }, g);
  const p = rect('energia-barra energia-barra--p', xs[0]);
  const c = rect('energia-barra energia-barra--c', xs[1]);
  const mp = rect('energia-barra energia-barra--p', xs[2]);
  const mc = rect('energia-barra energia-barra--c', xs[2]);
  const q = conCalor ? rect('energia-barra energia-barra--calor', xs[3]) : null;
  const yN = PISO + 15;
  conSub({ class: 'energia-barra__nombre', x: xs[0] + ancho / 2 - 3, y: yN, 'text-anchor': 'middle' }, g, 'E', 'p');
  conSub({ class: 'energia-barra__nombre', x: xs[1] + ancho / 2 - 3, y: yN, 'text-anchor': 'middle' }, g, 'E', 'c');
  conSub({ class: 'energia-barra__nombre', x: xs[2] + ancho / 2 - 3, y: yN, 'text-anchor': 'middle' }, g, 'E', 'm');
  if (conCalor) texto({ class: 'energia-barra__nombre', x: xs[3] + ancho / 2, y: yN, 'text-anchor': 'middle' }, g, 'calor');
  const valores = conNumeros ? xs.slice(0, 3).map(x => texto({ class: 'energia-barra__valor', x: x + ancho / 2, y: PISO, 'text-anchor': 'middle' }, g, '')) : [];
  const alto = e => Math.max(0, e) / maximo * ALTO_BARRA;
  return {
    pon(e) {
      const hp = alto(e.ep), hc = alto(e.ec);
      set(p, { y: PISO - hp, height: hp });
      set(c, { y: PISO - hc, height: hc });
      set(mp, { y: PISO - hp, height: hp });
      set(mc, { y: PISO - hp - hc, height: hc });
      if (q) { const hq = alto(e.calor); set(q, { y: PISO - hq, height: hq }); }
      if (conNumeros) {
        // Los letreros, en joules enteros. E_m es la suma exacta; si al redondear E_p y E_c no suman lo
        // mismo (un .5 justo), E_c se escribe como E_m − E_p, que difiere en menos de 1 J.
        const em = Math.round(e.em), ep = Math.round(e.ep);
        let ec = Math.round(e.ec);
        if (Math.abs(ep + ec - em) === 1) ec = em - ep;
        [[ep, hp], [ec, hc], [em, hp + hc]].forEach(([v, h], i) => {
          valores[i].textContent = v + NB + 'J';
          set(valores[i], { y: PISO - h - 6 });
        });
      }
    }
  };
}
// Dos renglones de lectura arriba a la derecha.
function lectura(svg) {
  const a = texto({ class: 'energia-lectura', x: 430, y: 22, 'text-anchor': 'end' }, svg, '');
  const b = texto({ class: 'energia-lectura', x: 430, y: 42, 'text-anchor': 'end' }, svg, '');
  return { pon(x, y) { a.textContent = x; b.textContent = y; } };
}
// El reloj de cada escena, «Repetir» y la llegada a su pantalla. Con fin = Infinity, no se detiene.
function reloj(svg, fin, quieto, draw) {
  const raiz = svg.closest('.energia-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza(animar) { t = animar && !reducedMotion.matches ? 0 : quieto; draw(t); }
  if (repetir) repetir.addEventListener('click', () => empieza(true));
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', () => empieza(true));
  empieza(true);
  return {
    update(dt) { if (t < fin) { t += dt; draw(Math.min(t, fin)); } },
    still() { t = quieto; draw(t); }
  };
}

/* ---------------- La maceta ---------------- */
const SM = 40;                          // px por metro
const XM = 118;                         // el centro de la maceta (px)
const yDe = h => PISO - h * SM;
// La maceta, en metros sobre su base: el cuerpo, el borde, la planta, los cordeles y la argolla.
const POT = { ABAJO: 0.34, ARRIBA: 0.46, ALTO: 0.36, BORDE: 0.06, ANCHO_BORDE: 0.5, ARGOLLA: 0.85, R_ARGOLLA: 0.06 };
function dibujaMaceta(g, clase) {
  const a = POT.ABAJO / 2 * SM, b = POT.ARRIBA / 2 * SM, h = POT.ALTO * SM, bb = POT.ANCHO_BORDE / 2 * SM, hb = POT.BORDE * SM;
  make('path', { class: clase, d: `M${r2(-a)},0L${r2(a)},0L${r2(b)},${r2(-h + hb)}L${r2(-b)},${r2(-h + hb)}Z` }, g);
  make('rect', { class: clase + ' ' + clase + '--borde', x: -bb, y: -h, width: 2 * bb, height: hb, rx: 0.6 }, g);
}
function escenaMaceta(svg) {
  const fondo = make('g', {}, svg);
  // La pared del edificio, el balcón de arriba (su losa) y el gancho.
  make('rect', { class: 'energia-pared', x: 0, y: 0, width: 56, height: PISO }, fondo);
  make('path', { class: 'energia-pared__orilla', d: `M56,0V${PISO}` }, fondo);
  // El gancho es una «J»: baja de la losa, da la vuelta por abajo y sube un poco. La argolla cuelga de
  // su fondo, que coincide con lo más alto de la argolla.
  const yLosa = yDe(POT.ARGOLLA + MA.H0 + 0.25), gr = 0.15 * SM;
  make('rect', { class: 'energia-losa', x: 0, y: yLosa - gr, width: 150, height: gr }, fondo);
  const yArg = yDe(MA.H0 + POT.ARGOLLA), rA = POT.R_ARGOLLA * SM, yTop = yArg - rA, rj = 2.6;
  make('path', { class: 'energia-gancho', d: `M${r2(XM - rj)},${r2(yLosa)}V${r2(yTop - rj)}a${rj},${rj} 0 0 0 ${2 * rj},0v-2` }, fondo);
  make('path', { class: 'energia-piso', d: `M0,${PISO}H440` }, fondo);
  // La regla, de 0 a 5 m.
  const XR = 172;
  make('path', { class: 'energia-regla', d: `M${XR},${PISO}V${r2(yDe(MA.H0))}` + [0, 1, 2, 3, 4, 5].map(k => `M${XR},${r2(yDe(k))}h5`).join('') }, fondo);
  for (const k of [1, 2, 3, 4, 5]) texto({ class: 'energia-regla__texto', x: XR + 8, y: yDe(k) + 3.5, 'text-anchor': 'start' }, fondo, k + NB + 'm');
  // Las sombras: dónde estaba cada 0.2 s.
  const sombras = MA.SOMBRAS.map(ts => {
    const g = make('g', { class: 'energia-sombra', opacity: 0, transform: `translate(${XM} ${r2(yDe(MA.H0 - G * ts * ts / 2))})` }, fondo);
    dibujaMaceta(g, 'energia-sombra__maceta');
    return { ts, g };
  });
  // La maceta que cae, con su planta, sus cordeles y su argolla.
  const cae = make('g', {}, svg);
  const b = POT.ARRIBA / 2 * SM, hT = POT.ALTO * SM, hA = POT.ARGOLLA * SM;
  make('path', { class: 'energia-cordel', d: `M${r2(-b + 0.6)},${r2(-hT)}L0,${r2(-hA + rA)}M${r2(b - 0.6)},${r2(-hT)}L0,${r2(-hA + rA)}` }, cae);
  // La planta, más alta que ancha: sus hojas no tocan los cordeles.
  const planta = make('g', { transform: `matrix(1 0 0 1.5 0 ${r2(hT / 2)})` }, cae);
  make('path', { class: 'energia-planta', d: `M-1.2,${r2(-hT)}C-4,${r2(-hT - 3)} -4.5,${r2(-hT - 6)} -2.4,${r2(-hT - 7.5)}C-1.4,${r2(-hT - 5)} -0.6,${r2(-hT - 3)} -1.2,${r2(-hT)}Z` +
    `M1.2,${r2(-hT)}C4,${r2(-hT - 3)} 4.5,${r2(-hT - 6)} 2.4,${r2(-hT - 7.5)}C1.4,${r2(-hT - 5)} 0.6,${r2(-hT - 3)} 1.2,${r2(-hT)}Z` +
    `M0,${r2(-hT)}C-1.6,${r2(-hT - 3.5)} -1.2,${r2(-hT - 7)} 0,${r2(-hT - 8.4)}C1.2,${r2(-hT - 7)} 1.6,${r2(-hT - 3.5)} 0,${r2(-hT)}Z` }, planta);
  dibujaMaceta(cae, 'energia-maceta');
  make('circle', { class: 'energia-argolla', cx: 0, cy: r2(-hA), r: rA }, cae);
  // La marca de la altura, en la regla.
  const marca = make('path', { class: 'energia-marca', d: 'M0,0' }, svg);
  const guia = make('path', { class: 'energia-guia', d: 'M0,0' }, svg);
  const lee = lectura(svg);
  const bar = barras(svg, 300, 30, 16, false, true, 100);
  return reloj(svg, MA.FIN, MA.FIN, r => {
    const e = maceta(r);
    set(cae, { transform: `translate(${XM} ${r2(yDe(e.h))})` });
    for (const s of sombras) set(s.g, { opacity: r > MA.PAUSA && e.t > s.ts + 0.04 ? 1 : 0 });
    const y = yDe(e.h);
    set(marca, { d: `M${XR - 1},${r2(y)}l-6,-3.5v7Z` });
    set(guia, { d: e.h > 0.05 ? `M${r2(XM + POT.ABAJO / 2 * SM + 3)},${r2(y)}H${XR - 8}` : 'M0,0' });
    lee.pon('h = ' + uno(e.h) + NB + 'm', 'v = ' + uno(e.v) + NB + 'm/s');
    bar.pon(e);
  });
}

/* ---------------- El columpio (con o sin fricción) ---------------- */
const SC = 52;                          // px por metro
const XG = 130, YG = PISO - (CO.BAJO + CO.L) * SC;   // el gancho (px)
function escenaColumpio(svg, conFriccion) {
  const fondo = make('g', {}, svg);
  make('path', { class: 'energia-piso', d: `M0,${PISO}H440` }, fondo);
  // La rama: entra por la izquierda, gruesa, y se adelgaza; el gancho cuelga de su orilla de abajo.
  make('path', { class: 'energia-rama', d: `M-6,76C50,78 120,88 236,98L238,103C124,96 54,96 -6,98Z` }, fondo);
  make('path', { class: 'energia-ramita', d: 'M58,80L44,58M44,58L36,52M44,58L46,46M182,95L196,76M196,76L206,72' }, fondo);
  const yRama = 96.4;
  make('path', { class: 'energia-gancho', d: `M${XG},${r2(yRama)}V${r2(YG)}` }, fondo);
  // El camino del asiento, la altura de referencia (h = 0) y la altura de los extremos.
  const L = CO.L * SC, a0 = CO.TH0;
  const ext = [XG - L * Math.sin(a0), YG + L * Math.cos(a0)], ext2 = [XG + L * Math.sin(a0), ext[1]];
  make('path', { class: 'energia-arco', d: `M${r2(ext[0])},${r2(ext[1])}A${r2(L)},${r2(L)} 0 0 0 ${r2(ext2[0])},${r2(ext2[1])}` }, fondo);
  const yBajo = YG + L;
  make('path', { class: 'energia-guia', d: `M14,${r2(yBajo)}H${r2(ext2[0] + 22)}` }, fondo);
  texto({ class: 'energia-guia__texto', x: 14, y: r2(yBajo + 13), 'text-anchor': 'start' }, fondo, 'h = 0');
  if (!conFriccion) {
    make('path', { class: 'energia-guia', d: `M${r2(ext[0] - 18)},${r2(ext[1])}H${r2(ext2[0] + 22)}` }, fondo);
    texto({ class: 'energia-guia__texto', x: r2(ext2[0] + 22), y: r2(ext[1] - 5), 'text-anchor': 'end' }, fondo, '0.8' + NB + 'm');
  }
  // El columpio gira entero alrededor del gancho.
  const gira = make('g', {}, svg);
  const P = p => [r2(p[0] * SC), r2(L - p[1] * SC)];
  const linea = pts => 'M' + pts.map(p => P(p).join(',')).join('L');
  const lejos = make('g', { class: 'energia-nino energia-nino--lejos' }, gira);
  make('path', { class: 'energia-nino__brazo', d: linea([NI.HOMBRO, NI.CODO, NI.MANO]) }, lejos);
  make('path', { class: 'energia-nino__pierna', d: linea([NI.CADERA, NI.RODILLA, NI.PIE]) }, lejos);
  const cerca = make('g', { class: 'energia-nino' }, gira);
  make('path', { class: 'energia-nino__torso', d: linea([[NI.CADERA[0], NI.CADERA[1] + 0.08], [NI.HOMBRO[0], NI.HOMBRO[1] - 0.04]]) }, cerca);
  const c = P(NI.CABEZA);
  make('circle', { class: 'energia-nino__cabeza', cx: c[0], cy: c[1], r: NI.R_CABEZA * SC }, cerca);
  make('path', { class: 'energia-nino__pierna', d: linea([NI.CADERA, NI.RODILLA, NI.PIE]) }, cerca);
  make('path', { class: 'energia-nino__pie', d: linea([NI.PIE, NI.PUNTA]) }, cerca);
  make('path', { class: 'energia-cadena', d: `M0,0V${r2(L)}` }, gira);
  make('path', { class: 'energia-asiento', d: `M${r2(NI.ASIENTO[0] * SC)},${r2(L + 1.2)}H${r2(NI.ASIENTO[1] * SC)}` }, gira);
  const brazo = make('g', { class: 'energia-nino' }, gira);
  make('path', { class: 'energia-nino__brazo', d: linea([NI.HOMBRO, NI.CODO, NI.MANO]) }, brazo);
  const lee = conFriccion ? null : lectura(svg);
  // «cámara lenta»: arriba a la derecha; en el columpio sin fricción, abajo de su lectura.
  texto({ class: 'energia-nota', x: 430, y: conFriccion ? 22 : 62, 'text-anchor': 'end' }, svg, 'cámara lenta');
  const bar = conFriccion ? barras(svg, 292, 26, 12, true, false, CO.E0) : barras(svg, 300, 30, 16, false, true, CO.E0);
  const fin = conFriccion ? CO.PAUSA + FR.T / CO.LENTO : Infinity;
  const quieto = conFriccion ? fin : 0;
  return reloj(svg, fin, quieto, r => {
    const tf = Math.max(0, r - CO.PAUSA) * CO.LENTO;
    const e = conFriccion ? friccion(tf) : columpio(tf);
    set(gira, { transform: `translate(${XG} ${r2(YG)}) rotate(${r2(-e.th * 180 / Math.PI)})` });
    if (lee) lee.pon('h = ' + uno(e.h) + NB + 'm', 'v = ' + uno(e.v) + NB + 'm/s');
    bar.pon(e);
  });
}

/* ---------------- Reloj compartido ---------------- */
const factories = {
  maceta: escenaMaceta,
  columpio: svg => escenaColumpio(svg, false),
  friccion: svg => escenaColumpio(svg, true)
};
// Sólo las escenas de este módulo: el atributo lo comparten las escenas de Física.
const scenes = [...document.querySelectorAll('[data-escena-fisica]')].filter(svg => factories[svg.dataset.escenaFisica]).map(svg => ({
  svg, visible: false, ...factories[svg.dataset.escenaFisica](svg)
}));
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
window.__energiaEscenas = {
  MA, CO, FR, NI, SM, SC, XG, YG, XM, PISO, ALTO_BARRA, PRUEBA, maceta, columpio, friccion, alMundo, yDe
};
