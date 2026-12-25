/* Escenas de «Potencia y cantidad de movimiento» (Física, semana 22). Mismo contrato que las demás escenas de
   Tercial: cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro fijo. Al llegar a su pantalla en la tele (tercial:diapositiva)
   o con «Repetir», vuelve a empezar. Este módulo atiende tres escenas: data-escena-fisica="gruas", "pegados" y
   "rebote".

   ---------------- Las grúas ----------------
   Dos motores cuelgan de una misma viga y suben cada uno una caja de 50 kg, desde el suelo hasta 6 m, con
   rapidez constante: el 1 a 2 m/s (tarda 3 s) y el 2 a 1 m/s (tarda 6 s). La escena corre en tiempo real. Para
   subirla con rapidez constante, la fuerza es el peso: F = mg = 50 × 10 = 500 N, y los dos hacen el mismo
   trabajo, T = 500 × 6 = 3,000 J. La altura crece pareja con el tiempo (h = vt) y el trabajo también
   (T = 500 h): la barra de cada uno se llena con 0.05 px por joule y su letrero dice T = 500 v t con el tiempo
   de su reloj (en décimas de segundo). Al final, P = 3,000 ÷ 3 = 1,000 W y P = 3,000 ÷ 6 = 500 W, que también
   es F v: 500 × 2 y 500 × 1. Todo a 30 px por metro; la cuerda baja vertical del lado derecho del tambor, y el
   tambor gira lo que enrolla (θ = h ÷ 0.15 m). La flecha de cada caja mide su rapidez (20 px por m/s) y se
   apaga al llegar.

   ---------------- Los choques ----------------
   Un riel sin fricción, visto de lado, a 160 px por metro; las flechas miden 20 px por m/s. En los dos choques,
   el carrito A, de 2 kg, llega a 3 m/s y el B está quieto: antes, C = 2 × 3 + m_B × 0 = 6 kg·m/s y
   E_c = 2 × 3² ÷ 2 = 9 J. Antes y después del contacto las velocidades son constantes; el cambio ocurre sólo
   durante el contacto, con fuerzas iguales y contrarias (tercera ley), así que la suma m_A v_A + m_B v_B vale
   6 kg·m/s en cada instante, también durante el contacto.
   · Pegados: B tiene 1 kg y una almohadilla de plastilina de 8 px (5 cm). Al tocarla, una fuerza constante
     frena la velocidad relativa de 3 m/s a 0 en 0.02 s: la plastilina se aplasta 3 × 0.02 ÷ 2 = 0.03 m
     (4.8 px) y se queda así. Después van juntos a v = 6 ÷ 3 = 2 m/s, y E_c = 3 × 2² ÷ 2 = 6 J: los 3 J que
     faltan se volvieron calor, sonido y la abolladura.
   · Rebote: B tiene 2 kg, igual que A, y A trae un resorte de 14 px (8.75 cm). El contacto es un resorte
     lineal entre dos masas iguales: v_A = 1.5 (1 + cos ωs) y v_B = 1.5 (1 − cos ωs), con ω = π ÷ 0.04 s; el
     resorte se encoge a lo más 3 ÷ ω ≈ 0.038 m (6.1 px) y vuelve a su largo. Al final A se queda quieto y B
     sale a 3 m/s: C = 6 kg·m/s y E_c = 9 J, antes y después.
   Cámara lenta: el tiempo de la escena corre 5 veces más despacio que el del riel, y alrededor del contacto, con
   una curva suave (sin saltos), hasta 40 veces más despacio; nada se detiene. El letrero «cámara lenta» se
   enciende mientras va más despacio. Las flechas siempre miden la velocidad física. Los carritos nunca se
   enciman: A llega hasta la plastilina o el resorte, y de ahí no pasa. La escena se repite: los carritos salen
   del cuadro, y A vuelve a entrar desde la izquierda; las barras se quedan.

   Todo se comprueba al cargar (ver «Se comprueba al cargar»). */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const sube = (t, desde, dura = 0.5) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);
const MENOS = '−';
const NB = ' ';
// Coma en los miles, punto decimal, signo menos tipográfico y a lo más «d» decimales: 1,000; 1.5; −3.
function fmt(x, d = 1) {
  let v = Math.round(x * 10 ** d) / 10 ** d;
  if (v === 0) v = 0;
  const p = String(Math.abs(v)).split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (v < 0 ? MENOS : '') + p.join('.');
}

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
// Una flecha: el cuerpo y la punta, en el sentido de «dir» (1, a la derecha o hacia arriba; −1, al revés). Si
// mide menos que su punta y un poco de cuerpo (9 px), no se dibuja: nunca una punta sola ni volteada.
const PUNTA = 7;
function flecha(parent) {
  const cuerpo = make('path', { class: 'pcm-flecha', d: 'M0,0' }, parent);
  const punta = make('path', { class: 'pcm-flecha__punta', d: 'M0,0' }, parent);
  return {
    horizontal(x, y, L, op = 1) {
      if (!(Math.abs(L) >= 9) || op <= 0) { set(cuerpo, { d: 'M0,0' }); set(punta, { d: 'M0,0' }); return false; }
      const s = Math.sign(L), x2 = x + L, xb = x2 - s * PUNTA;
      set(cuerpo, { d: `M${r2(x)},${r2(y)}H${r2(xb)}`, opacity: r2(op) });
      set(punta, { d: `M${r2(x2)},${r2(y)}L${r2(xb)},${r2(y - 3.6)}L${r2(xb)},${r2(y + 3.6)}Z`, opacity: r2(op) });
      return true;
    },
    vertical(x, y, L, op = 1) {
      // L > 0: hacia arriba (y baja en el dibujo).
      if (!(Math.abs(L) >= 9) || op <= 0) { set(cuerpo, { d: 'M0,0' }); set(punta, { d: 'M0,0' }); return false; }
      const s = Math.sign(L), y2 = y - L, yb = y2 + s * PUNTA;
      set(cuerpo, { d: `M${r2(x)},${r2(y)}V${r2(yb)}`, opacity: r2(op) });
      set(punta, { d: `M${r2(x)},${r2(y2)}L${r2(x - 3.6)},${r2(yb)}L${r2(x + 3.6)},${r2(yb)}Z`, opacity: r2(op) });
      return true;
    }
  };
}
// Lo que mide un letrero, en px de la escena, con la letra del celular (13 px), que es la más grande que usa: las
// cifras y las letras miden unos 0.6 em; el espacio y los signos angostos, 0.3. Para comprobar al cargar que
// ningún letrero toca otro (las pruebas de fotogramas lo miden de verdad, con getBBox).
const FS = 13;
const anchoDe = s => [...s].reduce((w, ch) => w + (ch === ' ' || ch === NB || ch === '·' || ch === ',' || ch === '.' ? 0.3 : 0.6), 0) * FS;
function caja(x, y, txt, ancla = 'start') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.22 * FS, txt };
}
const seEncima = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/* ==================================================================
   Las grúas
   ================================================================== */
const GR = {
  PISO: 280, PXM: 30, H: 6, M: 50, G: 10,
  V: [2, 1],                         // la rapidez de cada caja, en m/s
  XT: [120, 220], YT: 56, RT: 8,     // los tambores: centro y radio en el dibujo
  RFIS: 0.15,                        // el radio de verdad del tambor, en m: gira h ÷ 0.15 radianes
  CW: 42, CH: 28,                    // la caja, en px
  VIGA: [52, 312, 42, 48],           // x0, x1, y0, y1
  PATAS: [60, 304],
  REGLA: 40,
  PXV: 20,                           // las flechas: 20 px por m/s
  PXJ: 0.05, B0: 262, BX: [360, 436], BW: 32,   // las barras del trabajo: 0.05 px por J
  T0: 1.2                            // cuándo arrancan
};
GR.F = GR.M * GR.G;                  // 500 N
GR.T = GR.F * GR.H;                  // 3,000 J
GR.TIEMPO = GR.V.map(v => GR.H / v); // 3 s y 6 s
GR.P = GR.TIEMPO.map(t => GR.T / t); // 1,000 W y 500 W
GR.XC = GR.XT.map(x => x + GR.RT);   // el centro de cada caja: bajo el lado derecho de su tambor
GR.FIN = GR.T0 + Math.max(...GR.TIEMPO) + 1.8;
const yCaja = h => GR.PISO - GR.PXM * h;   // la base de la caja
// Lo que pasa en el instante t (en segundos, desde que empieza la escena).
function gruas(t) {
  return GR.V.map((v, k) => {
    const corre = clamp(t - GR.T0, 0, GR.TIEMPO[k]);
    const h = v * corre;
    // El reloj de cada motor, en décimas: el letrero del trabajo es el de ese tiempo.
    const reloj = Math.floor(corre * 10 + 1e-9) / 10;
    return {
      h, corre, reloj, T: GR.F * h, Treloj: GR.F * v * reloj,
      mueve: t > GR.T0 && corre < GR.TIEMPO[k],
      llego: corre >= GR.TIEMPO[k] - 1e-12,
      P: sube(t, GR.T0 + Math.max(...GR.TIEMPO) + 0.6, 0.6)
    };
  });
}
const letreroP = k => 'P' + NB + '=' + NB + fmt(GR.P[k]) + NB + 'W';
const letreroT = T => fmt(T) + NB + 'J';
const letreroReloj = s => 't' + NB + '=' + NB + fmt(s) + NB + 's';
const letreroV = k => fmt(GR.V[k]) + NB + 'm/s';
// Los letreros fijos y los de su lugar al final, para comprobar que no se enciman.
function letrerosGruas(e) {
  const L = [];
  GR.XC.forEach((x, k) => {
    L.push({ id: 'motor' + k, x, y: 18, txt: 'motor ' + (k + 1), ancla: 'middle' });
    L.push({ id: 'P' + k, x, y: 34, txt: letreroP(k), ancla: 'middle' });
    L.push({ id: 'kg' + k, x, y: yCaja(e[k].h) - GR.CH / 2 + 4, txt: '50' + NB + 'kg', ancla: 'middle', dentro: true });
    const xb = GR.BX[k];
    L.push({ id: 'nombre' + k, x: xb, y: GR.B0 + 16, txt: 'motor ' + (k + 1), ancla: 'middle' });
    L.push({ id: 'reloj' + k, x: xb, y: GR.B0 + 32, txt: letreroReloj(e[k].reloj), ancla: 'middle' });
    L.push({ id: 'T' + k, x: xb, y: GR.B0 - GR.PXJ * e[k].T - 6, txt: letreroT(e[k].Treloj), ancla: 'middle' });
    // La de la flecha, junto a la caja, mientras sube.
    const y0 = yCaja(e[k].h) - 2;
    L.push({ id: 'v' + k, x: x + GR.CW / 2 + 14, y: y0 - GR.PXV * GR.V[k] / 2 + 4, txt: letreroV(k), ancla: 'start', mueve: true });
  });
  L.push({ id: 'trabajo', x: (GR.BX[0] + GR.BX[1]) / 2, y: 80, txt: 'trabajo', ancla: 'middle' });
  for (const m of [0, 2, 4, 6]) L.push({ id: 'regla' + m, x: GR.REGLA - 8, y: yCaja(m) + 4, txt: m === 6 ? '6' + NB + 'm' : String(m), ancla: 'end' });
  return L;
}

function escenaGruas(svg) {
  const [vx0, vx1, vy0, vy1] = GR.VIGA;
  // El suelo, la regla, la viga y sus patas. Sin raya a los 6 m: el letrero de la rapidez, que sube con su caja,
  // la cruzaría; las dos cajas llegan juntas a la misma altura, a la par de la marca de 6 m de la regla.
  make('path', { class: 'pcm-piso', d: `M${GR.REGLA + 4},${GR.PISO}H${vx1 + 4}` }, svg);
  let marcas = `M${GR.REGLA},${GR.PISO}V${yCaja(GR.H)}`;
  for (let m = 0; m <= GR.H; m++) marcas += `M${GR.REGLA - 5},${yCaja(m)}H${GR.REGLA}`;
  make('path', { class: 'pcm-regla', d: marcas }, svg);
  make('path', { class: 'pcm-estructura', d: GR.PATAS.map(x => `M${x},${vy1}V${GR.PISO}`).join('') }, svg);
  make('rect', { class: 'pcm-viga', x: vx0, y: vy0, width: vx1 - vx0, height: vy1 - vy0 }, svg);
  // Cada motor: el tambor, que gira, la cuerda, la caja con su gancho y su flecha.
  const motores = GR.XT.map((xt, k) => {
    const g = make('g', { class: 'pcm-motor' }, svg);
    make('path', { class: 'pcm-estructura', d: `M${xt},${vy1}V${GR.YT}` }, g);
    make('circle', { class: 'pcm-tambor', cx: xt, cy: GR.YT, r: GR.RT }, g);
    const rayos = make('path', { class: 'pcm-tambor__rayos' }, g);
    const cuerda = make('path', { class: 'pcm-cuerda' }, g);
    const gancho = make('circle', { class: 'pcm-gancho', r: 2.6, cx: GR.XC[k], cy: 0 }, g);
    const caja = make('rect', { class: 'pcm-caja', x: GR.XC[k] - GR.CW / 2, y: 0, width: GR.CW, height: GR.CH, rx: 1.5 }, g);
    const tapa = make('path', { class: 'pcm-caja__veta' }, g);
    const kg = texto({ class: 'pcm-caja__texto', 'text-anchor': 'middle', x: GR.XC[k], y: 0 }, g, '50' + NB + 'kg');
    const f = flecha(g);
    const v = texto({ class: 'pcm-valor', 'text-anchor': 'start', x: GR.XC[k] + GR.CW / 2 + 14, y: 0 }, g, letreroV(k));
    return { rayos, cuerda, gancho, caja, tapa, kg, f, v };
  });
  // Arriba, el nombre de cada motor y, al final, su potencia.
  GR.XC.forEach((x, k) => texto({ class: 'pcm-rotulo', 'text-anchor': 'middle', x, y: 18 }, svg, 'motor ' + (k + 1)));
  const potencias = GR.XC.map((x, k) => texto({ class: 'pcm-valor pcm-valor--fuerte', 'text-anchor': 'middle', x, y: 34 }, svg, letreroP(k)));
  // Las barras del trabajo, con su nombre, su reloj y lo que llevan.
  make('path', { class: 'pcm-eje', d: `M${GR.BX[0] - GR.BW / 2 - 8},${GR.B0}H${GR.BX[1] + GR.BW / 2 + 8}` }, svg);
  texto({ class: 'pcm-rotulo', 'text-anchor': 'middle', x: (GR.BX[0] + GR.BX[1]) / 2, y: 80 }, svg, 'trabajo');
  const barras = GR.BX.map((x, k) => ({
    rect: make('rect', { class: 'pcm-barra', x: x - GR.BW / 2, y: GR.B0, width: GR.BW, height: 0 }, svg),
    nombre: texto({ class: 'pcm-rotulo', 'text-anchor': 'middle', x, y: GR.B0 + 16 }, svg, 'motor ' + (k + 1)),
    reloj: texto({ class: 'pcm-valor', 'text-anchor': 'middle', x, y: GR.B0 + 32 }, svg, ''),
    T: texto({ class: 'pcm-valor', 'text-anchor': 'middle', x, y: GR.B0 - 6 }, svg, '')
  }));
  for (const m of [0, 2, 4, 6]) texto({ class: 'pcm-rotulo', 'text-anchor': 'end', x: GR.REGLA - 8, y: yCaja(m) + 4 }, svg, m === 6 ? '6' + NB + 'm' : String(m));

  return reloj(svg, GR.FIN, t => {
    const e = gruas(t);
    e.forEach((s, k) => {
      const m = motores[k], xt = GR.XT[k], xc = GR.XC[k];
      const base = yCaja(s.h), arriba = base - GR.CH;
      // El tambor gira lo que enrolla: la cuerda sube por su lado derecho (en el dibujo, contra las manecillas).
      const th = s.h / GR.RFIS, c = Math.cos(th) * GR.RT * 0.78, n = Math.sin(th) * GR.RT * 0.78;
      set(m.rayos, { d: `M${r2(xt - c)},${r2(GR.YT + n)}L${r2(xt + c)},${r2(GR.YT - n)}M${r2(xt - n)},${r2(GR.YT - c)}L${r2(xt + n)},${r2(GR.YT + c)}` });
      set(m.cuerda, { d: `M${xc},${GR.YT}V${r2(arriba - 5.2)}` });
      set(m.gancho, { cy: r2(arriba - 2.6) });
      set(m.caja, { y: r2(arriba) });
      set(m.tapa, { d: `M${r2(xc - GR.CW / 2 + 4)},${r2(arriba + 7)}H${r2(xc + GR.CW / 2 - 4)}` });
      set(m.kg, { y: r2(base - GR.CH / 2 + 4) });
      // La flecha de la rapidez, junto a la caja y desde su base, mientras sube; al llegar se apaga.
      const y0 = base - 2, L = s.mueve ? GR.PXV * GR.V[k] : 0;
      const ve = m.f.vertical(xc + GR.CW / 2 + 8, y0, L);
      set(m.v, { y: r2(y0 - L / 2 + 4), opacity: ve ? 1 : 0, display: ve ? 'inline' : 'none' });
      set(potencias[k], { opacity: r2(s.P) });
      const hb = GR.PXJ * s.T;
      set(barras[k].rect, { y: r2(GR.B0 - hb), height: r2(hb) });
      barras[k].reloj.textContent = letreroReloj(s.reloj);
      barras[k].T.textContent = letreroT(s.Treloj);
      set(barras[k].T, { y: r2(GR.B0 - hb - 6) });
    });
  });
}

/* ==================================================================
   Los choques
   ================================================================== */
const CA = {
  PXM: 160, PXV: 20,                 // 160 px por metro; 20 px por m/s
  RIEL: 140, ALTO: 28, RUEDA: 6,     // el riel (arriba), el alto de los carritos y sus ruedas
  YF: 84, YV: 72,                    // las flechas y sus letreros
  XC: 250,                           // donde se tocan
  R0: 1 / 5, A: 7 / 8, W: 1.2,       // cámara lenta: 5 veces, y hasta 40 alrededor del contacto
  T0: 0.8, ANCHO: 480,
  // Las barras: C a 25 px por kg·m/s; E_c a 20 px por J.
  BX: 92, PXC: 25, PXE: 20, YB: [172, 190, 208, 236, 254, 272]
};
const CHOQUES = {
  pegados: { mA: 2, mB: 1, u: 3, wA: 64, wB: 44, tipo: 'pegados', P0: 8, D: 0.02 },
  rebote: { mA: 2, mB: 2, u: 3, wA: 64, wB: 64, tipo: 'rebote', S0: 14, D: 0.04 }
};
Object.values(CHOQUES).forEach(c => prepara(c));
// Lo que se calcula una vez: el contacto, la cámara lenta, cuándo salen del cuadro.
function prepara(c) {
  const M = c.mA + c.mB;
  c.M = M;
  c.C = c.mA * c.u;                                  // 6 kg·m/s
  c.E0 = c.mA * c.u * c.u / 2;                       // 9 J
  if (c.tipo === 'pegados') {
    c.V = c.C / M;                                   // 2 m/s
    c.vAf = c.V; c.vBf = c.V;
    c.xAf0 = -4;                                     // el frente de A, fuera del cuadro
    c.xB0 = CA.XC + c.P0;                            // la caja de B (la plastilina va antes)
  } else {
    c.w = Math.PI / c.D;
    c.vAf = c.mA === c.mB ? 0 : NaN; c.vBf = c.u;
    c.xAf0 = -18;                                    // el frente de A; su resorte llega a −4
    c.xB0 = CA.XC;
  }
  c.E1 = (c.mA * c.vAf * c.vAf + c.mB * c.vBf * c.vBf) / 2;
  c.Q = c.E0 - c.E1;
  // Cuándo toca: el frente de A (o la punta de su resorte) llega a XC.
  const llega = c.tipo === 'pegados' ? CA.XC : CA.XC - c.S0;
  c.tauC = (llega - c.xAf0) / (CA.PXM * c.u);
  c.tauF = c.tauC + c.D;
  // La cámara lenta tiene su centro a la mitad del contacto: τ(tc) = r0 ((tc − t0) − a w ÷ 2).
  c.tc = CA.T0 + (c.tauC + c.D / 2) / CA.R0 + CA.A * CA.W / 2;
  c.tI = tiempoDe(c, c.tauC); c.tF = tiempoDe(c, c.tauF);
  // Cuándo sale del cuadro el último que se mueve.
  const sale = c.tipo === 'pegados'
    ? (CA.ANCHO + c.wA - posiciones(c, c.tauF).xAf) / (CA.PXM * c.V) + c.tauF
    : (CA.ANCHO - posiciones(c, c.tauF).xBb) / (CA.PXM * c.u) + c.tauF;
  c.tSale = tiempoDe(c, sale);
  c.tDespues = c.tF + 0.8;
  c.tCalor = c.tF + 2.0;
  c.FIN = Math.max(c.tSale + 1.0, c.tCalor + 1.6);
  c.tQuieto = c.tF + 0.9;
  return c;
}
// La curva de la cámara lenta: 1 lejos del contacto, 0 en su centro.
function bump(c, t) { const s = t - c.tc; return Math.abs(s) < CA.W ? (1 + Math.cos(Math.PI * s / CA.W)) / 2 : 0; }
function ritmo(c, t) { return t < CA.T0 ? 0 : CA.R0 * (1 - CA.A * bump(c, t)); }
// El tiempo del riel, τ, en el instante t de la escena (cerrado: la integral del ritmo).
function tau(c, t) {
  if (t <= CA.T0) return 0;
  const s = t - c.tc, w = CA.W;
  const B = s <= -w ? 0 : s >= w ? w : (s + w) / 2 + (w / (2 * Math.PI)) * Math.sin(Math.PI * s / w);
  return CA.R0 * ((t - CA.T0) - CA.A * B);
}
function tiempoDe(c, objetivo) {
  let a = CA.T0, b = CA.T0 + 1000;
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (tau(c, m) < objetivo) a = m; else b = m; }
  return (a + b) / 2;
}
// Dónde va cada uno y con qué velocidad, en el tiempo τ del riel: xAf, el frente de A; xBb, la espalda de la caja
// de B (en «pegados», la plastilina va antes, con su ancho de ahora); comp, lo que se aplastó o se encogió, en px.
function posiciones(c, ta) {
  const PX = CA.PXM, u = c.u;
  if (ta <= c.tauC) return { xAf: c.xAf0 + PX * u * ta, xBb: c.xB0, vA: u, vB: 0, comp: 0, fase: 'antes' };
  if (c.tipo === 'pegados') {
    const xAc = c.xAf0 + PX * u * c.tauC;
    const delta = s => u * (s - s * s / (2 * c.D));
    if (ta <= c.tauF) {
      const s = ta - c.tauC, vrel = u * (1 - s / c.D), d = delta(s);
      return {
        xAf: xAc + PX * (c.V * s + (c.mB / c.M) * d), xBb: c.xB0 + PX * (c.V * s - (c.mA / c.M) * d),
        vA: c.V + (c.mB / c.M) * vrel, vB: c.V - (c.mA / c.M) * vrel, comp: PX * d, fase: 'contacto'
      };
    }
    const f = posiciones(c, c.tauF), s = ta - c.tauF;
    return { xAf: f.xAf + PX * c.V * s, xBb: f.xBb + PX * c.V * s, vA: c.V, vB: c.V, comp: PX * delta(c.D), fase: 'despues' };
  }
  const xAc = c.xAf0 + PX * u * c.tauC, w = c.w;
  if (ta <= c.tauF) {
    const s = ta - c.tauC;
    return {
      xAf: xAc + PX * (u / 2) * (s + Math.sin(w * s) / w), xBb: c.xB0 + PX * (u / 2) * (s - Math.sin(w * s) / w),
      vA: (u / 2) * (1 + Math.cos(w * s)), vB: (u / 2) * (1 - Math.cos(w * s)), comp: PX * (u / w) * Math.sin(w * s), fase: 'contacto'
    };
  }
  const f = posiciones(c, c.tauF), s = ta - c.tauF;
  return { xAf: f.xAf, xBb: f.xBb + PX * u * s, vA: 0, vB: u, comp: 0, fase: 'despues' };
}
// Lo que pasa en el instante t de una pasada. «completo»: las barras ya se vieron (en las pasadas que siguen).
function choque(c, t, completo) {
  const ta = tau(c, t), p = posiciones(c, ta);
  const enContacto = t > c.tI - 0.25 && t < c.tF + 0.3;
  return Object.assign(p, {
    t, ta,
    lenta: clamp((bump(c, t) - 0.3) / 0.25),
    // B aparece al empezar la pasada; en el rebote, A se apaga al final (se queda quieto en el riel).
    opB: sube(t, 0, 0.4), opA: c.tipo === 'rebote' ? baja(t, c.FIN - 0.5, 0.5) : 1,
    letreros: enContacto ? 0 : 1,
    antes: completo ? 1 : sube(t, CA.T0 + 0.2, 0.5),
    despues: completo ? 1 : sube(t, c.tDespues, 0.5),
    calor: completo ? 1 : sube(t, c.tCalor, 0.6),
    // El «6 J» se apaga antes de que llegue la barra del calor, que pasa por donde estaba.
    quitaSeis: completo ? 1 : sube(t, c.tCalor - 0.4, 0.3)
  });
}
const letreroVel = v => fmt(Math.abs(v)) + NB + 'm/s';
function letrerosBarras(c) {
  const [yh1, yc1, yc2, yh2, ye1, ye2] = CA.YB;
  const L = [
    { id: 'hC', x: 20, y: yh1, txt: 'cantidad de movimiento', ancla: 'start' },
    { id: 'hE', x: 20, y: yh2, txt: 'energía cinética', ancla: 'start' },
    { id: 'c1', x: CA.BX - 8, y: yc1, txt: 'antes', ancla: 'end' },
    { id: 'c2', x: CA.BX - 8, y: yc2, txt: 'después', ancla: 'end' },
    { id: 'e1', x: CA.BX - 8, y: ye1, txt: 'antes', ancla: 'end' },
    { id: 'e2', x: CA.BX - 8, y: ye2, txt: 'después', ancla: 'end' },
    { id: 'vc1', x: CA.BX + CA.PXC * c.C + 6, y: yc1, txt: fmt(c.C) + NB + 'kg·m/s', ancla: 'start' },
    { id: 'vc2', x: CA.BX + CA.PXC * c.C + 6, y: yc2, txt: fmt(c.C) + NB + 'kg·m/s', ancla: 'start' },
    { id: 've1', x: CA.BX + CA.PXE * c.E0 + 6, y: ye1, txt: fmt(c.E0) + NB + 'J', ancla: 'start' }
  ];
  if (c.Q > 0) {
    L.push({ id: 've2', x: CA.BX + CA.PXE * c.E1 + 6, y: ye2, txt: fmt(c.E1) + NB + 'J', ancla: 'start', grupo: 'sinCalor' });
    L.push({ id: 'vq', x: CA.BX + CA.PXE * c.E0 + 6, y: ye2, txt: fmt(c.E1) + NB + 'J + ' + fmt(c.Q) + NB + 'J de calor y sonido', ancla: 'start', grupo: 'calor' });
  } else {
    L.push({ id: 've2', x: CA.BX + CA.PXE * c.E1 + 6, y: ye2, txt: fmt(c.E1) + NB + 'J', ancla: 'start' });
  }
  return L;
}

function escenaChoque(svg, c) {
  // El riel: una barra con su borde de arriba en RIEL.
  make('rect', { class: 'pcm-riel', x: 0, y: CA.RIEL, width: CA.ANCHO, height: 5 }, svg);
  const lenta = texto({ class: 'pcm-rotulo pcm-rotulo--lenta', 'text-anchor': 'end', x: CA.ANCHO - 12, y: 24 }, svg, 'cámara lenta');
  // Un carrito: la caja, dos ruedas y su masa adentro.
  function carrito(w, m) {
    const g = make('g', { class: 'pcm-carrito' }, svg);
    const ruedas = [make('circle', { class: 'pcm-rueda', r: CA.RUEDA, cy: CA.RIEL - CA.RUEDA }, g), make('circle', { class: 'pcm-rueda', r: CA.RUEDA, cy: CA.RIEL - CA.RUEDA }, g)];
    const cuerpo = make('rect', { class: 'pcm-caja', y: CA.RIEL - 2 * CA.RUEDA - CA.ALTO + 2, width: w, height: CA.ALTO, rx: 2 }, g);
    const kg = texto({ class: 'pcm-caja__texto', 'text-anchor': 'middle', y: CA.RIEL - 2 * CA.RUEDA - CA.ALTO / 2 + 6 }, g, fmt(m) + NB + 'kg');
    return {
      g,
      pon(x0, op) {
        set(cuerpo, { x: r2(x0) });
        set(ruedas[0], { cx: r2(x0 + 0.22 * w) }); set(ruedas[1], { cx: r2(x0 + 0.78 * w) });
        set(kg, { x: r2(x0 + w / 2) });
        set(g, { opacity: r2(op) });
      }
    };
  }
  const yMedio = CA.RIEL - 2 * CA.RUEDA - CA.ALTO / 2 + 2;
  const A = carrito(c.wA, c.mA), B = carrito(c.wB, c.mB);
  // La plastilina, en la espalda de B; el resorte, en el frente de A.
  const plastilina = c.tipo === 'pegados' ? make('rect', { class: 'pcm-plastilina', rx: 1.5 }, B.g) : null;
  const resorte = c.tipo === 'rebote' ? make('path', { class: 'pcm-resorte' }, A.g) : null;
  const fA = flecha(svg), fB = flecha(svg);
  const lA = texto({ class: 'pcm-valor', 'text-anchor': 'middle', y: CA.YV }, svg, ''), lB = texto({ class: 'pcm-valor', 'text-anchor': 'middle', y: CA.YV }, svg, '');
  // Las barras.
  const [yh1, yc1, yc2, yh2, ye1, ye2] = CA.YB;
  const barra = (y, clase) => make('rect', { class: clase, x: CA.BX, y: y - 10, width: 0, height: 12 }, svg);
  const bC1 = barra(yc1, 'pcm-barra'), bC2 = barra(yc2, 'pcm-barra');
  const bE1 = barra(ye1, 'pcm-barra pcm-barra--energia'), bE2 = barra(ye2, 'pcm-barra pcm-barra--energia');
  const bQ = c.Q > 0 ? barra(ye2, 'pcm-barra pcm-barra--calor') : null;
  make('path', { class: 'pcm-eje', d: `M${CA.BX},${yc1 - 14}V${yc2 + 6}M${CA.BX},${ye1 - 14}V${ye2 + 6}` }, svg);
  const nodos = {};
  for (const l of letrerosBarras(c)) nodos[l.id] = texto({ class: /^v/.test(l.id) ? 'pcm-valor' : 'pcm-rotulo', 'text-anchor': l.ancla, x: l.x, y: l.y }, svg, l.txt);

  function draw(e) {
    const xA0 = e.xAf - c.wA;
    A.pon(xA0, e.opA);
    let xBcaja = e.xBb;
    if (plastilina) {
      const ancho = c.P0 - e.comp, alto = 16 + (c.P0 - ancho) * 1.2;
      set(plastilina, { x: r2(e.xBb - ancho), y: r2(yMedio - alto / 2), width: r2(ancho), height: r2(alto) });
    }
    if (resorte) {
      // El resorte: del frente de A a su punta, en zigzag, con una placa al final.
      const L = c.S0 - e.comp, x0 = e.xAf, n = 6, amp = 4.5;
      let d = `M${r2(x0)},${r2(yMedio)}`;
      for (let i = 1; i < n; i++) d += `L${r2(x0 + (L - 2) * i / n)},${r2(yMedio + (i % 2 ? -amp : amp))}`;
      d += `L${r2(x0 + L - 2)},${r2(yMedio)}H${r2(x0 + L)}M${r2(x0 + L)},${r2(yMedio - 7)}V${r2(yMedio + 7)}`;
      set(resorte, { d });
    }
    B.pon(xBcaja, e.opB);
    // Las flechas, desde el centro de cada carrito, y su letrero arriba, a la mitad.
    const cxA = xA0 + c.wA / 2, cxB = xBcaja + c.wB / 2;
    const LA = CA.PXV * e.vA, LB = CA.PXV * e.vB;
    const veA = fA.horizontal(cxA, CA.YF, LA, e.opA), veB = fB.horizontal(cxB, CA.YF, LB, e.opB);
    const xlA = veA ? cxA + LA / 2 : cxA, xlB = veB ? cxB + LB / 2 : cxB;
    // Un carrito quieto no lleva flecha ni letrero.
    lA.textContent = letreroVel(e.vA); lB.textContent = letreroVel(e.vB);
    // En las orillas, el letrero aparece cuando ya cabe completo.
    const cabe = (x, l) => { const m = l.textContent.length * 4 + 6; return clamp(Math.min(x - m, CA.ANCHO - m - x) / 8); };
    set(lA, { x: r2(xlA), opacity: veA ? r2(e.letreros * e.opA * cabe(xlA, lA)) : 0 });
    set(lB, { x: r2(xlB), opacity: veB ? r2(e.letreros * e.opB * cabe(xlB, lB)) : 0 });
    set(lenta, { opacity: r2(e.lenta) });
    // Las barras: antes, al entrar A; después, ya que pasó el choque; y el calor, al final.
    set(bC1, { width: r2(CA.PXC * c.C * e.antes) });
    set(bE1, { width: r2(CA.PXE * c.E0 * e.antes) });
    set(bC2, { width: r2(CA.PXC * c.C * e.despues) });
    set(bE2, { width: r2(CA.PXE * c.E1 * e.despues) });
    if (bQ) set(bQ, { x: r2(CA.BX + CA.PXE * c.E1), width: r2(CA.PXE * c.Q * e.calor) });
    set(nodos.c1, { opacity: 1 }); set(nodos.e1, { opacity: 1 });
    set(nodos.vc1, { opacity: r2(e.antes) }); set(nodos.ve1, { opacity: r2(e.antes) });
    set(nodos.vc2, { opacity: r2(e.despues) });
    if (c.Q > 0) {
      set(nodos.ve2, { opacity: r2(e.despues * (1 - e.quitaSeis)) });
      set(nodos.vq, { opacity: r2(e.calor) });
    } else set(nodos.ve2, { opacity: r2(e.despues) });
  }
  // El reloj propio: la primera pasada enseña las barras; las que siguen, con las barras ya puestas.
  const raiz = svg.closest('.pcm-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0, completo = false;
  function quieto() { draw(choque(c, c.tQuieto, true)); }
  function empieza() { t = 0; completo = false; if (reducedMotion.matches) quieto(); else draw(choque(c, t, completo)); }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    update(dt) {
      if (reducedMotion.matches) return;
      t += dt;
      if (t >= c.FIN) { t = 0; completo = true; }
      draw(choque(c, t, completo));
    },
    still() { quieto(); }
  };
}

/* ---------------- El reloj de las grúas ---------------- */
function reloj(svg, fin, draw) {
  const raiz = svg.closest('.pcm-bloque') || svg.closest('.leccion-escena');
  const repetir = raiz ? raiz.querySelector(':scope > .practice-actions [data-repetir]') : null;
  let t = 0;
  function empieza() { t = reducedMotion.matches ? fin : 0; draw(t); }
  if (repetir) repetir.addEventListener('click', empieza);
  const pantalla = svg.closest('[data-diapositiva]');
  if (pantalla) pantalla.addEventListener('tercial:diapositiva', empieza);
  empieza();
  return {
    // Después del último paso, la escena se queda en su cuadro final: las dos cajas arriba.
    update(dt) { if (t < fin) { t = Math.min(fin, t + dt); draw(t); } },
    still() { t = fin; draw(t); }
  };
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('potencia-cantidad-movimiento: ' + m); };
  const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
  // Las grúas: el mismo trabajo, 3,000 J; 3 s y 6 s; 1,000 W y 500 W, que también son F v.
  if (GR.F !== 500 || GR.T !== 3000) error('el peso o el trabajo no son 500 N y 3,000 J');
  if (GR.TIEMPO.join() !== '3,6' || GR.P.join() !== '1000,500') error('los tiempos o las potencias no cuadran');
  GR.V.forEach((v, k) => { if (!cerca(GR.F * v, GR.P[k])) error('P no es F v'); });
  // La altura crece pareja con el tiempo y el trabajo con la altura; al final, las dos cajas a 6 m con 3,000 J.
  for (let t = 0; t <= GR.FIN; t += 0.01) {
    gruas(t).forEach((s, k) => {
      const esperada = GR.V[k] * clamp(t - GR.T0, 0, GR.TIEMPO[k]);
      if (!cerca(s.h, esperada)) error('la caja no sube con rapidez constante');
      if (!cerca(s.T, 500 * s.h)) error('el trabajo no es 500 h');
      if (!cerca(s.Treloj, GR.F * GR.V[k] * s.reloj)) error('el letrero del trabajo no es el de su reloj');
      if (s.reloj > s.corre + 1e-9 || s.corre - s.reloj >= 0.1) error('el reloj no va en décimas');
    });
  }
  const fin = gruas(GR.FIN);
  if (fin.some(s => !cerca(s.h, 6) || !cerca(s.T, 3000) || s.mueve)) error('al final, las cajas no están arriba con 3,000 J');
  if (letreroT(fin[0].Treloj) !== '3,000' + NB + 'J' || letreroReloj(fin[0].reloj) !== 't' + NB + '=' + NB + '3' + NB + 's' ||
    letreroReloj(fin[1].reloj) !== 't' + NB + '=' + NB + '6' + NB + 's') error('los letreros finales no dicen 3,000 J, 3 s y 6 s');
  if (letreroP(0) !== 'P' + NB + '=' + NB + '1,000' + NB + 'W' || letreroP(1) !== 'P' + NB + '=' + NB + '500' + NB + 'W') error('las potencias no dicen 1,000 W y 500 W');
  // Arriba, la caja no toca el tambor: queda la cuerda.
  if (!(yCaja(GR.H) - GR.CH - 5.2 > GR.YT + GR.RT)) error('arriba, la caja llega al tambor');
  // Ningún letrero se encima con otro ni sale del cuadro, al principio, a media subida y al final; los de las
  // cajas quedan dentro de ellas; los de las flechas no tocan la otra caja ni una pata.
  for (const t of [0, GR.T0 + 1.5, GR.T0 + 4.5, GR.FIN]) {
    const e = gruas(t);
    const ls = letrerosGruas(e).filter(l => !(l.mueve && !e[+l.id.slice(-1)].mueve)).filter(l => !(/^P/.test(l.id) && e[0].P === 0));
    const cs = ls.map(l => Object.assign(caja(l.x, l.y, l.txt, l.ancla), { l }));
    for (let i = 0; i < cs.length; i++) {
      if (cs[i].x0 < 0 || cs[i].x1 > 480 || cs[i].y0 < 0 || cs[i].y1 > 300) error(`«${cs[i].txt}» sale del cuadro`);
      for (let j = i + 1; j < cs.length; j++) if (seEncima(cs[i], cs[j])) error(`«${cs[i].txt}» se encima con «${cs[j].txt}»`);
      if (cs[i].l.dentro) {
        const k = +cs[i].l.id.slice(-1), x0 = GR.XC[k] - GR.CW / 2;
        if (cs[i].x0 < x0 + 2 || cs[i].x1 > x0 + GR.CW - 2) error('«50 kg» no cabe en su caja');
      }
      if (cs[i].l.mueve) {
        const k = +cs[i].l.id.slice(-1);
        const otra = k === 0 ? GR.XC[1] - GR.CW / 2 : GR.PATAS[1];
        if (cs[i].x1 > otra - 2) error(`«${cs[i].txt}» toca lo que tiene al lado`);
      }
    }
  }

  // Los choques: en cada instante, la suma de las cantidades de movimiento es la de antes; las posiciones son
  // la integral de las velocidades; los carritos nunca se enciman; la energía cinética no sube; la cámara lenta
  // nunca se detiene y el tiempo del riel siempre avanza.
  const res = {};
  for (const [nombre, c] of Object.entries(CHOQUES)) {
    if (!cerca(c.C, 6) || !cerca(c.E0, 9)) error(nombre + ': antes no son 6 kg·m/s y 9 J');
    if (nombre === 'pegados' && (!cerca(c.V, 2) || !cerca(c.E1, 6) || !cerca(c.Q, 3))) error('pegados: después no son 2 m/s, 6 J y 3 J');
    if (nombre === 'rebote' && (c.vAf !== 0 || c.vBf !== 3 || !cerca(c.E1, 9))) error('rebote: A no se queda quieto o B no sale a 3 m/s');
    if (c.E1 > c.E0 + 1e-9) error(nombre + ': la energía cinética sube');
    let peorC = 0, peorX = 0, menorHueco = Infinity, peorComp = 0;
    const fin = c.tauF + 1;
    for (let ta = 0, paso; ta <= fin; ta += paso) {
      // Pasos finos en el contacto; afuera, las velocidades son constantes.
      paso = ta >= c.tauC - 1e-3 && ta <= c.tauF + 1e-3 ? 1e-5 : 1e-3;
      const p = posiciones(c, ta);
      peorC = Math.max(peorC, Math.abs(c.mA * p.vA + c.mB * p.vB - c.C));
      // La velocidad es la derivada de la posición (en el contacto también).
      const q = posiciones(c, ta + paso);
      peorX = Math.max(peorX, Math.abs((q.xAf - p.xAf) / paso / CA.PXM - (p.vA + q.vA) / 2), Math.abs((q.xBb - p.xBb) / paso / CA.PXM - (p.vB + q.vB) / 2));
      // El hueco entre el frente de A y lo primero de B (la plastilina, o el frente del resorte contra B).
      const hueco = c.tipo === 'pegados' ? (p.xBb - (c.P0 - p.comp)) - p.xAf : p.xBb - (p.xAf + c.S0 - p.comp);
      menorHueco = Math.min(menorHueco, hueco);
      // En el contacto se tocan, sin encimarse; los pegados siguen así. En el rebote, después, B se aleja.
      if ((p.fase === 'contacto' || (p.fase === 'despues' && c.tipo === 'pegados')) && Math.abs(hueco) > 1e-6) error(nombre + ': en el contacto, los carritos se separan o se enciman');
      if (p.fase === 'despues' && c.tipo === 'rebote' && hueco < 0) error(nombre + ': después, los carritos se enciman');
      if (p.vA < -1e-12 || p.vB < -1e-12) error(nombre + ': un carrito va hacia atrás');
      peorComp = Math.max(peorComp, p.comp);
    }
    if (peorC > 1e-9) error(nombre + ': la suma de C cambia');
    if (peorX > 1e-3) error(nombre + ': las posiciones no son las de las velocidades');
    if (menorHueco < -1e-6) error(nombre + ': los carritos se enciman');
    if (nombre === 'pegados' && (!cerca(peorComp, 4.8, 1e-6) || c.P0 - peorComp < 3)) error('pegados: la plastilina no se aplasta 4.8 px');
    if (nombre === 'rebote' && (Math.abs(peorComp - CA.PXM * 3 / c.w) > 1e-3 || c.S0 - peorComp < 7)) error('rebote: el resorte no se encoge lo que debe');
    // Después del contacto, las velocidades son las de la cuenta, y constantes.
    const d = posiciones(c, c.tauF + 0.3);
    if (!cerca(d.vA, c.vAf) || !cerca(d.vB, c.vBf)) error(nombre + ': después, las velocidades no son las de la cuenta');
    // La cámara lenta: el ritmo nunca baja de 1/40, y el tiempo del riel avanza siempre.
    let antes = 0, minRitmo = Infinity;
    for (let t = CA.T0 + 0.001; t < c.FIN; t += 0.001) {
      const ta = tau(c, t);
      if (ta <= antes) error(nombre + ': el tiempo del riel se detiene');
      antes = ta; minRitmo = Math.min(minRitmo, ritmo(c, t));
    }
    if (minRitmo < 1 / 40 - 1e-9) error(nombre + ': la cámara lenta se detiene');
    if (!cerca(tau(c, c.tc), c.tauC + c.D / 2, 1e-9)) error(nombre + ': la cámara lenta no está centrada en el contacto');
    // Ningún letrero de las barras se encima ni sale del cuadro.
    const ls = letrerosBarras(c);
    const juntos = [ls.filter(l => l.grupo !== 'calor'), ls.filter(l => l.grupo !== 'sinCalor')];
    for (const grupo of juntos) {
      const cs = grupo.map(l => caja(l.x, l.y, l.txt, l.ancla));
      for (let i = 0; i < cs.length; i++) {
        if (cs[i].x0 < 0 || cs[i].x1 > 480 || cs[i].y0 < 0 || cs[i].y1 > 300) error(`«${cs[i].txt}» sale del cuadro`);
        for (let j = i + 1; j < cs.length; j++) if (seEncima(cs[i], cs[j])) error(`«${cs[i].txt}» se encima con «${cs[j].txt}»`);
      }
    }
    // Los letreros de las flechas no se enciman entre sí cuando los dos se ven (un carrito quieto no lleva).
    for (const ta of [0, c.tauC * 0.5, c.tauC - 0.01, c.tauF + 0.01, c.tauF + 0.2]) {
      const p = posiciones(c, ta), cxA = p.xAf - c.wA / 2, cxB = p.xBb + c.wB / 2;
      if (CA.PXV * p.vA < 9 || CA.PXV * p.vB < 9) continue;
      if (seEncima(caja(cxA + CA.PXV * p.vA / 2, CA.YV, letreroVel(p.vA), 'middle'), caja(cxB + CA.PXV * p.vB / 2, CA.YV, letreroVel(p.vB), 'middle'))) error(nombre + ': los letreros de las flechas se enciman');
    }
    res[nombre] = { tI: r2(c.tI), tF: r2(c.tF), tSale: r2(c.tSale), FIN: r2(c.FIN), peorC, menorHueco: r2(menorHueco), comp: r2(peorComp) };
  }
  return { gruas: 'ok', choques: res };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = {
  gruas: escenaGruas,
  pegados: svg => escenaChoque(svg, CHOQUES.pegados),
  rebote: svg => escenaChoque(svg, CHOQUES.rebote)
};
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
window.__potenciaCantidad = { GR, CA, CHOQUES, PRUEBA, gruas, choque, posiciones, tau, ritmo, letrerosGruas, letrerosBarras };
