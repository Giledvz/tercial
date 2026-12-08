/* Escenas de «Espejos y lentes» (Física, semana 20). Mismo contrato que las demás escenas de Tercial: cada
   escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con movimiento
   reducido, cada una dibuja su cuadro final. Al llegar a su pantalla en la tele (tercial:diapositiva) o con
   «Repetir», vuelve a empezar. Este módulo atiende dos escenas: data-escena-fisica="espejos" y "lente".

   ---------------- Los espejos ----------------
   Un espejo cóncavo de esfera, de radio R = 260 px, con su centro C sobre el eje. Llegan seis rayos paralelos
   al eje y cada uno rebota con la ley de la reflexión sobre la curva dibujada: en el punto P donde pega, la
   normal es la recta que va de P a C, y el rayo sale con d' = d − 2(d·n)n. No se dibuja «a ojo». El espejo es
   poco hundido (mide 132 px de alto contra un radio de 260): un espejo de esfera sólo junta los rayos en F
   cerca del eje, y así los seis pasan a menos de 1 px de F, a la mitad entre el espejo y C (f = R/2). Luego
   aparecen C, la esfera punteada de la que el espejo es un pedazo, y las cotas de f y de R. Después, el
   mismo espejo pulido por fuera, convexo: los rayos rebotan separándose, y sus prolongaciones, punteadas,
   se juntan detrás del espejo, en su foco. Ningún rayo de verdad cruza el espejo: los reflejados del cóncavo
   quedan dentro de la esfera y los del convexo, fuera; sólo las prolongaciones van detrás.

   ---------------- La lente ----------------
   Una lente convergente delgada con f = 10 cm (70 px; 7 px por cm). Un objeto, una flecha de 4 cm, se acerca
   por pasos: d_o = 30, 20, 15, 10 y 5 cm. De su punta salen los tres rayos que bastan: el paralelo al eje,
   que sale por el foco del otro lado; el que pasa por el centro de la lente, que sigue derecho; y el que pasa
   por el foco de este lado (o viene de él), que sale paralelo. Como en los libros, la lente es delgada: los
   rayos se doblan en su plano central. La imagen se dibuja donde dice 1/f = 1/d_o + 1/d_i, del tamaño que dice
   M = −d_i/d_o, y se comprueba al cargar que los tres rayos (o sus prolongaciones) se cruzan en su punta:
   d_i = 15, 20, 30, ninguna y −10 cm, con M = −0.5, −1, −2, ninguno y 2. Con el objeto en el foco, los rayos
   salen paralelos y un letrero dice que no hay imagen; con el objeto dentro del foco, la imagen es virtual,
   del lado del objeto, y las prolongaciones van punteadas. Todo se comprueba al cargar (ver «Se comprueba
   al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const suave = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
const sube = (t, desde, dura = 0.5) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);
const cruz = (u, v) => u[0] * v[1] - u[1] * v[0];
const punto = (u, v) => u[0] * v[0] + u[1] * v[1];
const mas = (p, d, s) => [p[0] + s * d[0], p[1] + s * d[1]];
const menos = (p, q) => [p[0] - q[0], p[1] - q[1]];
const largo = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const unit = v => { const L = Math.hypot(...v); return [v[0] / L, v[1] / L]; };
const MENOS = '−';
const fmt = x => (x < 0 ? MENOS : '') + String(Math.abs(Math.round(x * 100) / 100));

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
// «d_o = 30 cm»: la letra, su subíndice (chico y abajo) y lo demás.
function conSub(t, letra, sub, resto) {
  t.textContent = '';
  t.appendChild(document.createTextNode(letra));
  const s = make('tspan', { class: 'el-sub', dy: 3 }, t);
  s.textContent = sub;
  const r = make('tspan', { dy: -3 }, t);
  r.textContent = resto;
}
// Un rayo que avanza: la parte ya dibujada de la quebrada «puntos», hasta «s» px desde el inicio.
function hasta(puntos, s) {
  const out = [puntos[0]];
  let falta = s;
  for (let i = 1; i < puntos.length && falta > 0; i++) {
    const a = puntos[i - 1], b = puntos[i], L = largo(a, b);
    if (falta >= L) { out.push(b); falta -= L; }
    else { out.push([a[0] + (b[0] - a[0]) * falta / L, a[1] + (b[1] - a[1]) * falta / L]); falta = 0; }
  }
  return out;
}
const camino = pts => pts.length > 1 ? 'M' + pts.map(p => `${r2(p[0])},${r2(p[1])}`).join('L') : 'M0,0';
const largoDe = pts => pts.slice(1).reduce((s, q, i) => s + largo(pts[i], q), 0);
// Una punta de flecha sobre el tramo ab, a la fracción f, en el sentido en que va la luz. Sólo si el frente
// ya pasó por ahí; si no, se oculta.
function puntaEn(a, b, f, dibujado, tam = 7) {
  const L = largo(a, b);
  if (L < 3 * tam || dibujado < f * L + tam) return 'M0,0';
  const u = unit(menos(b, a)), w = [-u[1], u[0]];
  const tip = mas(a, u, f * L + tam / 2), base = mas(a, u, f * L - tam / 2);
  const p1 = mas(base, w, tam * 0.45), p2 = mas(base, w, -tam * 0.45);
  return `M${r2(tip[0])},${r2(tip[1])}L${r2(p1[0])},${r2(p1[1])}L${r2(p2[0])},${r2(p2[1])}Z`;
}
// Una flecha vertical (el objeto o la imagen): de la base (x, y0) a la punta (x, y1), con la punta en su
// sentido. Si mide casi 0, no se dibuja.
function flecha(x, y0, y1, tam = 7) {
  const h = y1 - y0;
  if (Math.abs(h) < 1.5 * tam) return { asta: 'M0,0', punta: 'M0,0' };
  const s = Math.sign(h), base = y1 - s * tam;
  return {
    asta: `M${r2(x)},${r2(y0)}V${r2(base)}`,
    punta: `M${r2(x)},${r2(y1)}L${r2(x - tam * 0.5)},${r2(base)}L${r2(x + tam * 0.5)},${r2(base)}Z`
  };
}
// Una cota horizontal: la raya de x0 a x1 a la altura y, con sus topes, y un hueco en medio para su letra.
// «abajo»: lo que bajan los topes (en la lente, la letra va debajo de la raya y los topes casi no bajan).
function cota(x0, x1, y, hueco = 0, abajo = 5) {
  const a = Math.min(x0, x1), b = Math.max(x0, x1), m = (a + b) / 2;
  const tope = x => `M${r2(x)},${r2(y - 5)}V${r2(y + abajo)}`;
  const raya = hueco > 0 ? `M${r2(a)},${y}H${r2(m - hueco / 2)}M${r2(m + hueco / 2)},${y}H${r2(b)}` : `M${r2(a)},${y}H${r2(b)}`;
  return raya + tope(a) + tope(b);
}
// El reloj de cada escena, «Repetir» y la llegada a su pantalla. Sin movimiento, el cuadro final.
function reloj(svg, fin, draw) {
  const raiz = svg.closest('.el-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza() { t = reducedMotion.matches ? fin : 0; draw(t); }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    // Después del último paso, la escena se queda en su cuadro final: nada queda a medio camino.
    update(dt) { if (t < fin) { t = Math.min(fin, t + dt); draw(t); } },
    still() { t = fin; draw(t); }
  };
}
// Lo que mide un letrero, en px de la escena, con la letra más grande que usa (la del celular, 16 px): las
// cifras y las letras miden unos 0.6 em; el espacio, 0.28. Para comprobar al cargar que ningún letrero toca un
// rayo, sin medir el texto en el navegador (las pruebas de fotogramas sí lo miden, con getBBox).
const FS = 16;
const anchoDe = s => [...s].reduce((w, ch) => w + (ch === ' ' ? 0.28 : 0.6), 0) * FS;
const ALTO = 0.78 * FS;
function caja(x, y, txt, ancla = 'middle') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'start' ? x : x - w / 2;
  return { x0, x1: x0 + w, y0: y - ALTO, y1: y + 0.22 * FS };
}
function tocaCaja(a, b, c, m = 1.5) {
  for (let k = 0; k <= 200; k++) {
    const x = a[0] + (b[0] - a[0]) * k / 200, y = a[1] + (b[1] - a[1]) * k / 200;
    if (x >= c.x0 - m && x <= c.x1 + m && y >= c.y0 - m && y <= c.y1 + m) return true;
  }
  return false;
}

/* ================================================================
   Los espejos, sin dibujar
   ================================================================ */
const ES = {
  Y0: 150, R: 260, H: 66, X0: 16, VEL: 110, EXT: 70, GUIA: 100,
  ALTURAS: [-50, -37, -24, 24, 37, 50],
  CC: { VX: 420, XFIN: 200 },        // el cóncavo: su vértice; los reflejados llegan hasta x = 200
  CV: { VX: 200, XFIN: 30, XEXT: 12 } // el convexo: su vértice; los reflejados, hasta x = 30; las prolongaciones, 12 px detrás de F
};
// El cóncavo: C a la izquierda del vértice, a R; F a la mitad. El convexo: C y F detrás, a la derecha.
ES.CC.C = [ES.CC.VX - ES.R, ES.Y0]; ES.CC.F = [ES.CC.VX - ES.R / 2, ES.Y0];
ES.CV.C = [ES.CV.VX + ES.R, ES.Y0]; ES.CV.F = [ES.CV.VX + ES.R / 2, ES.Y0];
// Cada rayo: dónde pega (sobre la circunferencia de verdad), la normal ahí, hacia dónde sale y hasta dónde
// se dibuja. En el convexo, también su prolongación hacia atrás.
function rayoEspejo(cual, h) {
  const E = ES[cual], R = ES.R, y = ES.Y0 + h, dx = Math.sqrt(R * R - h * h);
  const concavo = cual === 'CC';
  const P = [concavo ? E.C[0] + dx : E.C[0] - dx, y];
  // La normal, del lado de donde llega la luz: hacia C en el cóncavo, hacia afuera en el convexo.
  const n = concavo ? unit(menos(E.C, P)) : unit(menos(P, E.C));
  const d = [1, 0];
  const k = 2 * punto(d, n);
  const d2 = [d[0] - k * n[0], d[1] - k * n[1]];
  const A = [ES.X0, y];
  const B = mas(P, d2, (P[0] - E.XFIN) / -d2[0]);
  const r = { h, A, P, B, n, d, d2, puntos: [A, P, B], Lin: P[0] - ES.X0, Lref: largo(P, B) };
  // ¿A qué distancia de F pasa? Del rayo reflejado (cóncavo) o de su prolongación (convexo).
  r.aF = Math.abs(cruz(d2, menos(E.F, P)));
  r.dPF = punto(menos(E.F, P), d2);            // cuánto avanza el reflejado hasta F (cóncavo)
  if (!concavo) {
    const atras = [-d2[0], -d2[1]];
    r.Q = mas(P, atras, (E.F[0] + E.XEXT - P[0]) / atras[0]);
    r.Lext = largo(P, r.Q);
  }
  return r;
}
const RAYOS_CC = ES.ALTURAS.map(h => rayoEspejo('CC', h));
const RAYOS_CV = ES.ALTURAS.map(h => rayoEspejo('CV', h));
// El horario: el cóncavo (los rayos, F, C con la esfera, f y R, mirar y apagar), el cambio de espejo y el
// convexo (los rayos, sus prolongaciones, F, C, f y R). Se queda en el cuadro final.
const TE = (() => {
  const T = {}, V = ES.VEL;
  T.cc0 = 0.6;
  T.ccF = T.cc0 + Math.max(...RAYOS_CC.map(r => r.Lin + r.dPF)) / V;
  T.ccFin = T.cc0 + Math.max(...RAYOS_CC.map(r => r.Lin + r.Lref)) / V;
  T.ccC = T.ccFin + 0.5; T.ccf = T.ccC + 0.9; T.ccR = T.ccf + 0.9;
  T.ccOff = T.ccR + 0.5 + 4.2;                 // mirar
  T.cambio = T.ccOff + 0.6;                    // el cóncavo se va y llega el convexo (1 s)
  T.cv0 = T.cambio + 1.4;
  T.cvFin = T.cv0 + Math.max(...RAYOS_CV.map(r => r.Lin + r.Lref)) / V;
  T.ext = T.cvFin + 0.4;
  T.extFin = T.ext + Math.max(...RAYOS_CV.map(r => r.Lext)) / ES.EXT;
  T.cvF = T.extFin + 0.1; T.cvC = T.cvF + 0.9; T.cvf = T.cvC + 0.9; T.cvR = T.cvf + 0.9;
  T.fin = T.cvR + 0.5 + 0.4;
  return T;
})();
ES.FIN = TE.fin;
function espejos(t) {
  const T = TE;
  const fuera = baja(t, T.ccOff, 0.6);
  const cc = {
    espejo: t < T.cambio ? 1 : baja(t, T.cambio, 1),
    // El nombre de uno se va antes de que llegue el del otro: los dos van en el mismo lugar.
    nombre: t < T.cambio ? 1 : baja(t, T.cambio, 0.5),
    frente: Math.max(0, (t - T.cc0) * ES.VEL),
    rayos: t < T.cc0 ? 0 : fuera,
    F: Math.min(sube(t, T.ccF), fuera), C: Math.min(sube(t, T.ccC), fuera),
    f: Math.min(sube(t, T.ccf), fuera), R: Math.min(sube(t, T.ccR), fuera)
  };
  const cv = {
    espejo: sube(t, T.cambio, 1),
    nombre: sube(t, T.cambio + 0.5, 0.5),
    frente: Math.max(0, (t - T.cv0) * ES.VEL),
    rayos: t < T.cv0 ? 0 : 1,
    ext: Math.max(0, (t - T.ext) * ES.EXT),
    F: sube(t, T.cvF), C: sube(t, T.cvC), f: sube(t, T.cvf), R: sube(t, T.cvR)
  };
  return { t, cc, cv };
}
// Los letreros de cada espejo: su nombre, F y C bajo el eje, y las letras de las cotas en su hueco.
const COTA_F = 264, COTA_R = 288;
function letrerosEspejo(cual) {
  const E = ES[cual], VX = E.VX;
  return {
    nombre: { x: 470, y: 30, txt: cual === 'CC' ? 'espejo cóncavo' : 'espejo convexo', ancla: 'end' },
    // En el convexo, un poco más abajo: ahí las prolongaciones cruzan el eje y siguen unos px.
    F: { x: E.F[0], y: ES.Y0 + (cual === 'CV' ? 22 : 18), txt: 'F' },
    C: { x: E.C[0], y: ES.Y0 + (cual === 'CV' ? 22 : 18), txt: 'C' },
    f: { x: (VX + E.F[0]) / 2, y: COTA_F + 5, txt: 'f' },
    R: { x: (VX + E.C[0]) / 2, y: COTA_R + 5, txt: 'R' }
  };
}

/* ================================================================
   La lente, sin dibujar
   ================================================================ */
const LE = {
  LX: 240, Y0: 150, K: 7, FCM: 10, HO: 28, HL: 76, XEND: 472, YMIN: 16, YMAX: 236,
  DO: [30, 20, 15, 10, 5], P0: 0.6, GIRA: 2.4, VEL: 95, EXT: 70, IMG: 0.6, LUZ: 0.5, MIRA: 3.6, APAGA: 0.5,
  COTA1: 246, COTA2: 274
};
LE.FP = LE.FCM * LE.K;
// La ecuación: 1/f = 1/d_o + 1/d_i y M = −d_i/d_o. Con el objeto en el foco no hay imagen.
function ecuacion(dO) {
  if (dO === LE.FCM) return { dO, sin: true };
  const dI = LE.FCM * dO / (dO - LE.FCM), M = -dI / dO;
  return { dO, dI, M, real: dI > 0 };
}
// Un rayo que sigue de P con dirección u hasta la orilla derecha (o hasta salir por arriba o por abajo).
function hastaOrilla(P, u) {
  let s = (LE.XEND - P[0]) / u[0];
  if (u[1] > 1e-12) s = Math.min(s, (LE.YMAX - P[1]) / u[1]);
  if (u[1] < -1e-12) s = Math.min(s, (LE.YMIN - P[1]) / u[1]);
  return mas(P, u, s);
}
// Los tres rayos de un paso, en px. O es la punta del objeto; I, la de la imagen (si hay).
function geoLente(dO) {
  const { LX, Y0, K, FP, HO } = LE, e = ecuacion(dO);
  const O = [LX - K * dO, Y0 - HO];
  const F1 = [LX - FP, Y0], F2 = [LX + FP, Y0], centro = [LX, Y0];
  const I = e.sin ? null : [LX + K * e.dI, Y0 - e.M * HO];
  const rayos = [];
  // 1 · el paralelo: llega paralelo al eje y sale por el foco del otro lado.
  const L1 = [LX, O[1]], u1 = unit(menos(F2, L1));
  rayos.push({ id: 'paralelo', L: L1, u: u1 });
  // 2 · por el centro: sigue derecho.
  rayos.push({ id: 'centro', L: centro, u: unit(menos(centro, O)) });
  // 3 · por el foco de este lado (o como si viniera de él): sale paralelo. Con el objeto en el foco, no hay.
  if (!e.sin) {
    const yL = Y0 - HO * FP / (FP - K * dO);
    rayos.push({ id: 'foco', L: [LX, yL], u: [1, 0] });
  }
  for (const r of rayos) {
    // En una imagen real, el rayo sigue un poco más allá de la imagen; si no, hasta la orilla.
    let B = hastaOrilla(r.L, r.u);
    if (I && e.real) {
      const sI = (I[0] - r.L[0]) / r.u[0], s = Math.min(largo(r.L, B), sI + 30 / r.u[0]);
      B = mas(r.L, r.u, s);
    }
    r.B = B;
    r.puntos = [O, r.L, B];
    r.largo = largoDe(r.puntos);
    // En una imagen virtual, la prolongación va hacia atrás, del punto de la lente a la punta de la imagen.
    if (I && !e.real) { r.ext = [r.L, I]; r.Lext = largo(r.L, I); }
  }
  // El rayo del foco, cuando el objeto está dentro del foco, viene «como si saliera de F»: su prolongación
  // hacia atrás, de la punta del objeto a F, también va punteada.
  const atrasF = I && !e.real ? [O, F1] : null;
  return { e, O, I, F1, F2, rayos, atrasF };
}
const GEO = LE.DO.map(geoLente);
// El horario: mover el objeto (desde el segundo paso), lanzar los rayos, las prolongaciones (si es virtual),
// la imagen, los letreros, mirar y apagar (menos en el último paso, que se queda).
const PLAN_LE = (() => {
  const pasos = [];
  let t = LE.P0;
  GEO.forEach((g, k) => {
    const mueve = k ? t : null;
    if (k) t += LE.GIRA;
    const enciende = t;
    t += Math.max(...g.rayos.map(r => r.largo)) / LE.VEL;
    const rayosFin = t;
    let ext = null;
    if (g.I && !g.e.real) {
      ext = t + 0.2;
      t = ext + Math.max(...g.rayos.map(r => r.Lext), largo(...g.atrasF)) / LE.EXT;
    }
    const imagen = t + 0.1;
    t = imagen + LE.IMG;
    const letreros = t;
    t += LE.LUZ + LE.MIRA;
    const ultimo = k === LE.DO.length - 1;
    const apaga = ultimo ? Infinity : t;
    if (!ultimo) t += LE.APAGA;
    pasos.push({ k, mueve, enciende, rayosFin, ext, imagen, letreros, apaga });
  });
  const u = pasos[pasos.length - 1];
  return { pasos, fin: u.letreros + LE.LUZ + 0.4 };
})();
LE.FIN = PLAN_LE.fin;
function lente(t) {
  let p = PLAN_LE.pasos[0];
  for (const q of PLAN_LE.pasos) if (t >= (q.mueve ?? q.enciende)) p = q;
  const g = GEO[p.k];
  let dO = LE.DO[p.k], moviendo = false;
  if (p.mueve !== null && t < p.enciende) {
    const antes = LE.DO[p.k - 1];
    dO = antes + (LE.DO[p.k] - antes) * suave((t - p.mueve) / LE.GIRA);
    moviendo = t > p.mueve;
  }
  const encendido = t < p.enciende ? 0 : baja(t, p.apaga, LE.APAGA);
  return {
    t, k: p.k, g, dO, moviendo, haz: encendido,
    frente: Math.max(0, (t - p.enciende) * LE.VEL),
    ext: p.ext === null ? 0 : Math.max(0, (t - p.ext) * LE.EXT),
    imagen: t < p.imagen ? 0 : Math.min(sube(t, p.imagen, LE.IMG), baja(t, p.apaga, LE.APAGA)),
    letreros: t < p.letreros ? 0 : Math.min(sube(t, p.letreros, LE.LUZ), baja(t, p.apaga, LE.APAGA))
  };
}
// Lo que dicen los letreros de cada paso: d_o, d_i, M y cómo es la imagen (o que no hay).
function letrerosLente(g) {
  const { LX, K } = LE, e = g.e;
  const xo = LX - K * e.dO;
  const L = {
    dO: { x: (xo + LX) / 2, y: LE.COTA1 + 18, letra: 'd', sub: 'o', resto: ` = ${fmt(e.dO)} cm` }
  };
  if (e.sin) {
    L.aviso1 = { x: 466, y: 30, txt: 'no se forma imagen:', ancla: 'end' };
    L.aviso2 = { x: 466, y: 48, txt: 'los rayos salen paralelos', ancla: 'end' };
    return L;
  }
  const xi = LX + K * e.dI, fila = e.real ? LE.COTA1 : LE.COTA2;
  L.dI = { x: (xi + LX) / 2, y: fila + 18, letra: 'd', sub: 'i', resto: ` = ${fmt(e.dI)} cm` };
  L.M = { x: 466, y: 30, txt: `M = ${fmt(e.M)}`, ancla: 'end' };
  const tam = Math.abs(e.M) > 1 + 1e-9 ? 'más grande' : Math.abs(e.M) < 1 - 1e-9 ? 'más chica' : 'del mismo tamaño';
  L.como = { x: 466, y: 48, txt: e.real ? `real, de cabeza y ${tam}` : `virtual, derecha y ${tam}`, ancla: 'end' };
  return L;
}
const textoLetrero = l => l.txt ?? (l.letra + l.sub + l.resto);

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('espejos-lentes: ' + m); };
  const casi = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // Los espejos: cada punto de choque está sobre la circunferencia; la ley de la reflexión se cumple (el
  // ángulo con la normal es el mismo al llegar y al salir, y los tres quedan en el plano); cada reflejado
  // pasa a menos de 1 px de F (o su prolongación, en el convexo); ningún rayo de verdad cruza el espejo.
  let peorLey = 0, peorF = 0;
  for (const [cual, lista] of [['CC', RAYOS_CC], ['CV', RAYOS_CV]]) {
    const E = ES[cual];
    for (const r of lista) {
      if (!casi(largo(r.P, E.C), ES.R, 1e-9)) error('el rayo no pega en el espejo dibujado');
      if (Math.abs(r.h) > ES.H - 6) error('el rayo pega fuera del espejo');
      const inc = Math.acos(clamp(punto([-r.d[0], -r.d[1]], r.n), -1, 1)), ref = Math.acos(clamp(punto(r.d2, r.n), -1, 1));
      peorLey = Math.max(peorLey, Math.abs(inc - ref));
      if (punto(r.d2, r.n) <= 0) error('el reflejado sale hacia atrás del espejo');
      peorF = Math.max(peorF, r.aF);
      // El reflejado, punto por punto: dentro de la esfera en el cóncavo, fuera en el convexo.
      for (let s = 1; s <= r.Lref; s += 1) {
        const q = mas(r.P, r.d2, s), dc = largo(q, E.C);
        if (cual === 'CC' ? dc >= ES.R : dc <= ES.R) error('un rayo cruza el espejo');
      }
      if (cual === 'CC' && r.B[0] > E.F[0] - 40) error('el reflejado no pasa F');
      if (r.B[1] < 8 || r.B[1] > 292) error('un rayo sale del cuadro');
    }
  }
  if (peorLey > 1e-12) error('la ley de la reflexión no se cumple: ' + peorLey);
  if (peorF > 1) error('un rayo pasa a más de 1 px de F: ' + peorF);
  // Ningún letrero toca un rayo o una prolongación.
  for (const [cual, lista] of [['CC', RAYOS_CC], ['CV', RAYOS_CV]]) {
    const L = letrerosEspejo(cual);
    for (const l of Object.values(L)) {
      const c = caja(l.x, l.y, l.txt, l.ancla);
      for (const r of lista) {
        if (tocaCaja(r.A, r.P, c) || tocaCaja(r.P, r.B, c) || (r.Q && tocaCaja(r.P, r.Q, c))) error(`«${l.txt}» toca un rayo`);
      }
    }
  }
  // La lente: la imagen está donde dice la ecuación y mide lo que dice M; los tres rayos (o sus
  // prolongaciones) pasan por su punta; el paralelo sale por F; con el objeto en el foco, los rayos salen
  // paralelos.
  let peorI = 0;
  for (const g of GEO) {
    const e = g.e;
    if (e.sin) {
      if (Math.abs(cruz(g.rayos[0].u, g.rayos[1].u)) > 1e-12) error('en el foco, los rayos no salen paralelos');
      continue;
    }
    if (!casi(1 / LE.FCM, 1 / e.dO + 1 / e.dI, 1e-12)) error('la ecuación no se cumple');
    if (!casi((LE.Y0 - g.I[1]) / LE.HO, e.M, 1e-12)) error('la imagen no mide lo que dice M');
    for (const r of g.rayos) peorI = Math.max(peorI, Math.abs(cruz(r.u, menos(g.I, r.L))));
    if (Math.abs(cruz(g.rayos[0].u, menos(g.F2, g.rayos[0].L))) > 1e-9) error('el paralelo no sale por F');
    if (g.atrasF && Math.abs(cruz(menos(g.rayos[2].L, g.O), menos(g.F1, g.O))) > 1e-9) error('el rayo del foco no viene de F');
  }
  if (peorI > 1e-9) error('los rayos no se cruzan en la imagen: ' + peorI);
  // Los letreros de cada paso: ninguno toca un rayo, una prolongación, el objeto, la imagen u otro letrero.
  for (const g of GEO) {
    const L = letrerosLente(g), cajas = Object.values(L).map(l => ({ l, c: caja(l.x, l.y, textoLetrero(l), l.ancla) }));
    const fijos = [{ x: LE.LX - LE.FP, y: LE.Y0 + 20, txt: 'F' }, { x: LE.LX - 2 * LE.FP, y: LE.Y0 + 20, txt: '2F' },
      { x: LE.LX + LE.FP, y: LE.Y0 - 10, txt: 'F' }, { x: LE.LX + 2 * LE.FP, y: LE.Y0 - 10, txt: '2F' }, { x: LE.LX, y: 68, txt: 'lente' }];
    const todas = cajas.concat(fijos.map(l => ({ l, c: caja(l.x, l.y, l.txt) })));
    const tramos = [];
    for (const r of g.rayos) { tramos.push([g.O, r.L], [r.L, r.B]); if (r.ext) tramos.push(r.ext); }
    if (g.atrasF) tramos.push(g.atrasF);
    const xo = LE.LX - LE.K * g.e.dO;
    tramos.push([[xo, LE.Y0], [xo, LE.Y0 - LE.HO]]);
    if (g.I) tramos.push([[g.I[0], LE.Y0], g.I]);
    for (const { l, c } of todas) {
      for (const [a, b] of tramos) if (tocaCaja(a, b, c)) error(`«${textoLetrero(l)}» toca un rayo o una flecha en d_o = ${g.e.dO}`);
      if (c.x0 < 2 || c.x1 > 478 || c.y0 < 2 || c.y1 > 298) error(`«${textoLetrero(l)}» sale del cuadro`);
    }
    for (let i = 0; i < todas.length; i++) for (let j = i + 1; j < todas.length; j++) {
      const a = todas[i].c, b = todas[j].c;
      if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) error(`«${textoLetrero(todas[i].l)}» y «${textoLetrero(todas[j].l)}» se enciman`);
    }
    for (const r of g.rayos) if (r.B[1] < LE.YMIN - 1e-9 || r.B[1] > LE.YMAX + 1e-9) error('un rayo sale del cuadro');
    for (const r of g.rayos) if (Math.abs(r.L[1] - LE.Y0) > LE.HL - 6) error('un rayo pasa fuera de la lente');
  }
  return {
    espejos: { fin: r2(ES.FIN), peorLey, peorF: r2(peorF * 1000) / 1000 },
    lente: { fin: r2(LE.FIN), peorI, pasos: GEO.map(g => g.e.sin ? { dO: g.e.dO, imagen: 'no hay' } : { dO: g.e.dO, dI: g.e.dI, M: g.e.M }) }
  };
})();

/* ================================================================
   Los espejos
   ================================================================ */
// Un espejo de esfera: el vidrio (una banda detrás de la cara), la cara plateada, el respaldo rayado y la
// esfera punteada que lo continúa. El respaldo va del lado de atrás: afuera de la esfera en el cóncavo,
// adentro en el convexo.
function dibujaEspejo(cual, parent) {
  const E = ES[cual], R = ES.R, H = ES.H, Y0 = ES.Y0, concavo = cual === 'CC';
  const g = make('g', {}, parent);
  const xEn = (h, r) => concavo ? E.C[0] + Math.sqrt(r * r - h * h) : E.C[0] - Math.sqrt(r * r - h * h);
  const Rb = concavo ? R + 6 : R - 6;
  // En el cóncavo, de arriba abajo pasando por la derecha (sentido del reloj); en el convexo, por la izquierda.
  const barrido = concavo ? 1 : 0;
  const arcoDe = (r, desde, a) => `A${r} ${r} 0 0 ${a} ${r2(xEn(desde, r))},${r2(Y0 + desde)}`;
  const banda = `M${r2(xEn(-H, R))},${Y0 - H}${arcoDe(R, H, barrido)}L${r2(xEn(H, Rb))},${Y0 + H}${arcoDe(Rb, -H, 1 - barrido)}Z`;
  make('path', { class: 'el-espejo', d: banda }, g);
  let rayas = '';
  for (let h = -H + 8; h <= H - 4; h += 11) {
    // El respaldo queda a la derecha en los dos: afuera de la esfera en el cóncavo, adentro en el convexo.
    const p = [xEn(h, Rb), Y0 + h];
    rayas += `M${r2(p[0])},${r2(p[1])}l7,-7`;
  }
  make('path', { class: 'el-espejo__respaldo', d: rayas }, g);
  make('path', { class: 'el-espejo__cara', d: `M${r2(xEn(-H, R))},${Y0 - H}${arcoDe(R, H, barrido)}` }, g);
  // La esfera punteada: lo que sigue de la circunferencia, arriba y abajo del espejo.
  const G = ES.GUIA;
  const guia = make('path', {
    class: 'el-guia',
    d: `M${r2(xEn(-G, R))},${Y0 - G}${arcoDe(R, -H - 4, barrido)}M${r2(xEn(H + 4, R))},${Y0 + H + 4}${arcoDe(R, G, barrido)}`,
    opacity: 0
  }, parent);
  return { g, guia };
}
function escenaEspejos(svg) {
  const Y0 = ES.Y0;
  make('path', { class: 'el-eje', d: `M8,${Y0}H472` }, svg);
  const capas = {};
  for (const cual of ['CC', 'CV']) {
    const E = ES[cual], L = letrerosEspejo(cual), lista = cual === 'CC' ? RAYOS_CC : RAYOS_CV;
    const c = { lista };
    c.espejo = dibujaEspejo(cual, svg);
    c.cotaF = make('path', { class: 'el-cota', d: cota(E.VX, E.F[0], COTA_F, 16), opacity: 0 }, svg);
    c.cotaR = make('path', { class: 'el-cota', d: cota(E.VX, E.C[0], COTA_R, 16), opacity: 0 }, svg);
    c.ext = lista.map(() => make('path', { class: 'el-prolongacion', d: 'M0,0' }, svg));
    c.rayos = lista.map(() => make('path', { class: 'el-rayo', d: 'M0,0' }, svg));
    c.puntas = lista.map(() => [make('path', { class: 'el-rayo__punta', d: 'M0,0' }, svg), make('path', { class: 'el-rayo__punta', d: 'M0,0' }, svg)]);
    c.puntoF = make('circle', { class: 'el-punto', cx: E.F[0], cy: Y0, r: 3, opacity: 0 }, svg);
    c.puntoC = make('circle', { class: 'el-punto', cx: E.C[0], cy: Y0, r: 3, opacity: 0 }, svg);
    c.nombre = texto({ class: 'el-rotulo el-rotulo--fuerte', x: L.nombre.x, y: L.nombre.y, 'text-anchor': 'end', opacity: 0 }, svg, L.nombre.txt);
    for (const k of ['F', 'C', 'f', 'R']) {
      c['t' + k] = texto({ class: 'el-valor el-valor--letra', x: L[k].x, y: L[k].y, 'text-anchor': 'middle', opacity: 0 }, svg, L[k].txt);
    }
    capas[cual] = c;
  }
  return reloj(svg, ES.FIN, t => {
    const e = espejos(t);
    for (const cual of ['CC', 'CV']) {
      const c = capas[cual], s = cual === 'CC' ? e.cc : e.cv;
      set(c.espejo.g, { opacity: r2(s.espejo) });
      set(c.nombre, { opacity: r2(s.nombre) });
      c.lista.forEach((r, i) => {
        set(c.rayos[i], { d: camino(hasta(r.puntos, s.frente)), opacity: r2(s.rayos) });
        set(c.puntas[i][0], { d: puntaEn(r.A, r.P, 0.45, s.frente), opacity: r2(s.rayos) });
        set(c.puntas[i][1], { d: puntaEn(r.P, r.B, 0.4, s.frente - r.Lin), opacity: r2(s.rayos) });
        if (r.Q) set(c.ext[i], { d: s.ext > 0 ? camino(hasta([r.P, r.Q], s.ext)) : 'M0,0', opacity: r2(s.rayos) });
      });
      set(c.puntoF, { opacity: r2(s.F) }); set(c.tF, { opacity: r2(s.F) });
      set(c.puntoC, { opacity: r2(s.C) }); set(c.tC, { opacity: r2(s.C) }); set(c.espejo.guia, { opacity: r2(s.C) });
      set(c.cotaF, { opacity: r2(s.f) }); set(c.tf, { opacity: r2(s.f) });
      set(c.cotaR, { opacity: r2(s.R) }); set(c.tR, { opacity: r2(s.R) });
    }
  });
}

/* ================================================================
   La lente
   ================================================================ */
function escenaLente(svg) {
  const { LX, Y0, FP, HL } = LE;
  make('path', { class: 'el-eje', d: `M8,${Y0}H472` }, svg);
  // La lente: dos arcos, más gruesa en el centro (12 px), delgada en las orillas.
  const media = 6, sag = HL;
  const rr = (sag * sag + media * media) / (2 * media);
  make('path', { class: 'el-lente', d: `M${LX},${Y0 - HL}A${r2(rr)} ${r2(rr)} 0 0 1 ${LX},${Y0 + HL}A${r2(rr)} ${r2(rr)} 0 0 1 ${LX},${Y0 - HL}Z` }, svg);
  make('path', { class: 'el-lente__plano', d: `M${LX},${Y0 - HL + 4}V${Y0 + HL - 4}` }, svg);
  texto({ class: 'el-rotulo el-rotulo--fuerte', x: LX, y: 68, 'text-anchor': 'middle' }, svg, 'lente');
  // Los focos (puntos) y los 2F (marcas), con sus letras: de este lado bajo el eje, del otro arriba, para no
  // estorbar a los rayos.
  for (const s of [-1, 1]) {
    make('circle', { class: 'el-punto', cx: LX + s * FP, cy: Y0, r: 3 }, svg);
    make('path', { class: 'el-marca', d: `M${LX + s * 2 * FP},${Y0 - 5}V${Y0 + 5}` }, svg);
    const y = s < 0 ? Y0 + 20 : Y0 - 10;
    texto({ class: 'el-valor el-valor--letra', x: LX + s * FP, y, 'text-anchor': 'middle' }, svg, 'F');
    texto({ class: 'el-valor el-valor--letra', x: LX + s * 2 * FP, y, 'text-anchor': 'middle' }, svg, '2F');
  }
  // Las cotas y sus letreros.
  const cotaO = make('path', { class: 'el-cota', d: 'M0,0' }, svg);
  const cotaI = make('path', { class: 'el-cota', d: 'M0,0' }, svg);
  const tO = texto({ class: 'el-valor', x: 0, y: 0, 'text-anchor': 'middle' }, svg, '');
  const tI = texto({ class: 'el-valor', x: 0, y: 0, 'text-anchor': 'middle' }, svg, '');
  const tM = texto({ class: 'el-valor', x: 466, y: 30, 'text-anchor': 'end' }, svg, '');
  const tComo = texto({ class: 'el-rotulo el-rotulo--fuerte', x: 466, y: 48, 'text-anchor': 'end' }, svg, '');
  // Las prolongaciones (debajo de los rayos), los rayos, sus puntas, el objeto y la imagen.
  const ext = [0, 1, 2, 3].map(() => make('path', { class: 'el-prolongacion', d: 'M0,0' }, svg));
  const rayos = [0, 1, 2].map(() => make('path', { class: 'el-rayo', d: 'M0,0' }, svg));
  const puntas = [0, 1, 2].map(() => [make('path', { class: 'el-rayo__punta', d: 'M0,0' }, svg), make('path', { class: 'el-rayo__punta', d: 'M0,0' }, svg)]);
  const imagen = make('g', { opacity: 0 }, svg);
  const imgAsta = make('path', { class: 'el-imagen', d: 'M0,0' }, imagen);
  const imgPunta = make('path', { class: 'el-imagen__punta', d: 'M0,0' }, imagen);
  const objeto = make('g', {}, svg);
  const objAsta = make('path', { class: 'el-objeto', d: 'M0,0' }, objeto);
  const objPunta = make('path', { class: 'el-objeto__punta', d: 'M0,0' }, objeto);
  const letreros = LE.DO.map((_, k) => letrerosLente(GEO[k]));

  return reloj(svg, LE.FIN, t => {
    const e = lente(t), g = e.g;
    // El objeto: una flecha de 4 cm, en su lugar (o moviéndose).
    const xo = LX - LE.K * e.dO, fo = flecha(xo, Y0, Y0 - LE.HO);
    set(objAsta, { d: fo.asta }); set(objPunta, { d: fo.punta });
    // Los rayos, mientras el objeto está quieto.
    g.rayos.forEach((r, i) => {
      set(rayos[i], { d: e.haz > 0 ? camino(hasta(r.puntos, e.frente)) : 'M0,0', opacity: r2(e.haz) });
      set(puntas[i][0], { d: e.haz > 0 ? puntaEn(g.O, r.L, 0.5, e.frente) : 'M0,0', opacity: r2(e.haz) });
      set(puntas[i][1], { d: e.haz > 0 ? puntaEn(r.L, r.B, 0.45, e.frente - largo(g.O, r.L)) : 'M0,0', opacity: r2(e.haz) });
    });
    for (let i = g.rayos.length; i < 3; i++) { set(rayos[i], { d: 'M0,0' }); set(puntas[i][0], { d: 'M0,0' }); set(puntas[i][1], { d: 'M0,0' }); }
    // Las prolongaciones de una imagen virtual crecen hacia atrás, desde la lente.
    const tramos = g.rayos.filter(r => r.ext).map(r => r.ext).concat(g.atrasF ? [g.atrasF] : []);
    ext.forEach((p, i) => {
      const tr = tramos[i];
      set(p, { d: tr && e.ext > 0 && e.haz > 0 ? camino(hasta(tr, e.ext)) : 'M0,0', opacity: r2(e.haz) });
    });
    // La imagen: del tamaño que dice M, con la punta en su sentido; punteada si es virtual.
    if (g.I) {
      const fi = flecha(g.I[0], Y0, g.I[1]);
      set(imgAsta, { d: fi.asta, class: g.e.real ? 'el-imagen' : 'el-imagen el-imagen--virtual' });
      set(imgPunta, { d: fi.punta });
    }
    set(imagen, { opacity: g.I ? r2(e.imagen) : 0 });
    // Los letreros del paso.
    const L = letreros[e.k], op = r2(e.letreros);
    set(cotaO, { d: cota(xo, LX, LE.COTA1, 0, 1), opacity: op });
    conSub(tO, 'd', 'o', L.dO.resto); set(tO, { x: L.dO.x, y: L.dO.y, opacity: op });
    if (L.dI) {
      const fila = g.e.real ? LE.COTA1 : LE.COTA2;
      set(cotaI, { d: cota(g.I[0], LX, fila, 0, 1), opacity: op });
      conSub(tI, 'd', 'i', L.dI.resto); set(tI, { x: L.dI.x, y: L.dI.y, opacity: op });
      tM.textContent = L.M.txt; tComo.textContent = L.como.txt;
    } else {
      set(cotaI, { d: 'M0,0', opacity: 0 }); set(tI, { opacity: 0 });
      tM.textContent = L.aviso1.txt; tComo.textContent = L.aviso2.txt;
    }
    set(tM, { opacity: op, class: L.dI ? 'el-valor' : 'el-rotulo el-rotulo--fuerte' });
    set(tComo, { opacity: op });
  });
}

/* ---------------- Reloj compartido ---------------- */
const factories = { espejos: escenaEspejos, lente: escenaLente };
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
window.__espejosLentes = { ES, LE, TE, PLAN_LE, PRUEBA, RAYOS_CC, RAYOS_CV, GEO, espejos, lente, letrerosEspejo, letrerosLente, ecuacion };
