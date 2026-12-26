/*
 * escenas-mitosis.js — la célula de «Mitosis y meiosis».
 *
 * La idea visual: los mismos cuatro cromosomas en todas las pantallas. El color dice de quién vienen (oscuro, de la mamá;
 * terracota, del papá) y el único movimiento es repartirlos. Todos los dibujos salen de aquí: las dos divisiones paso a paso,
 * «¿Qué fase es?», las dos anafases, la suma 23 + 23 y la comparación.
 *
 * Mitosis: estadoMitosis(t), con t de 0 (G1) a 7 (citocinesis). Meiosis: estadoMeiosis(t), de 0 (interfase) a 7 (cuatro
 * células). El dibujo de cada instante depende sólo de t; así se puede congelar y medir desde afuera (window.__mitosis).
 */
const NS = 'http://www.w3.org/2000/svg';
const ZOOM = 1.15, CX = 380, CY = 260;
const CAJA = [112, 4, 536, 512];                      // lo que se ve: la célula más ancha (dos hijas) y sus rótulos
const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const enTele = () => document.documentElement.hasAttribute('data-proyeccion');

/* ---------- Cuentas ---------- */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const lerp2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
const suave = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const tramo = (u, a, b) => suave((u - a) / (b - a));
const curva = u => { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const kf = (t, arr) => { const i = clamp(Math.floor(t), 0, arr.length - 2); return lerp(arr[i], arr[i + 1], curva(t - i)); };
const norm = v => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };
const rad = g => g * Math.PI / 180;
const pol = (r, g) => [r * Math.cos(rad(g)), r * Math.sin(rad(g))];
const f1 = n => (Math.round(n * 10) / 10).toString();
const pt = p => f1(p[0]) + ' ' + f1(p[1]);

/* ---------- La membrana ----------
   Óvalos de Cassini (los puntos cuyo producto de distancias a dos focos es fijo): de círculo pasan a cacahuate y, al juntarse
   la cintura, a dos células. */
const M_RAMA = 40, SS = Array.from({ length: M_RAMA }, (_, j) => (1 - Math.cos(Math.PI * j / (M_RAMA - 1))) / 2);
function rama(rho) {   // rama de arriba a la derecha, b = 1, c = rho: de la cintura (x = 0) a la punta
  if (rho < 1e-3) return SS.map(s => { const a = Math.PI / 2 * s; return [Math.sin(a), Math.cos(a)]; });
  const c = rho, r1b = Math.sqrt(1 + c * c) - c;
  return SS.map(s => {
    const r1 = lerp(1, r1b, s), r2 = 1 / r1, x = (r2 * r2 - r1 * r1) / (4 * c);
    return [x, Math.sqrt(Math.max(0, r1 * r1 - (x - c) * (x - c)))];
  });
}
function forma(rho, ra) {     // la rama escalada para que el área sea la de un círculo de radio ra
  const U = rama(rho); let A = 0;
  for (let k = 1; k < U.length; k++) A += (U[k][0] - U[k - 1][0]) * (U[k][1] + U[k - 1][1]) / 2;
  const s = Math.sqrt(Math.PI * ra * ra / (4 * A));
  return { U: U.map(p => [p[0] * s, p[1] * s]), xmax: s * U[U.length - 1][0], cintura: s * U[0][1] };
}
function contornoUno(U) {     // una sola célula: un solo contorno cerrado
  const pts = []; let k;
  for (k = 0; k < U.length; k++) pts.push([U[k][0], -U[k][1]]);
  for (k = U.length - 2; k >= 0; k--) pts.push([U[k][0], U[k][1]]);
  for (k = 1; k < U.length; k++) pts.push([-U[k][0], U[k][1]]);
  for (k = U.length - 2; k >= 1; k--) pts.push([-U[k][0], -U[k][1]]);
  return [pts];
}
function contornoDos(U, g) {  // dos células (o dos lóbulos que se tocan en un punto)
  const der = []; let k;
  for (k = 0; k < U.length; k++) der.push([U[k][0] + g, -U[k][1]]);
  for (k = U.length - 2; k >= 1; k--) der.push([U[k][0] + g, U[k][1]]);
  return [der, der.map(p => [-p[0], p[1]]).reverse()];
}
// De la célula alargada a dos células del mismo tamaño: se cierra la cintura, los lóbulos se redondean y se despegan.
function parte(u, rho0, ra, sep, a, b) {
  const rho = lerp(rho0, 1, tramo(u, 0, a)), G = forma(rho, ra), R = ra / Math.SQRT2;
  if (rho < 0.9995) return { contornos: contornoUno(G.U), xmax: G.xmax, cintura: G.cintura };
  const w = tramo(u, a, b), g = sep * tramo(u, b, 1);
  const U = G.U.map((p, k) => { const h = Math.PI * SS[k]; return lerp2(p, [R - R * Math.cos(h), R * Math.sin(h)], w); });
  return { contornos: contornoDos(U, g), xmax: U[U.length - 1][0] + g, cintura: 0 };
}

/* ---------- Una cromátida ----------
   cen: su centrómero; u: hacia dónde mira (su polo); lado: −1 o 1, su lugar en la X; p y q: el brazo corto y el largo;
   bp y bq: cuánto se abre cada brazo hacia u, en grados (negativo: se arrastra). */
const DELTA = 4, GROSOR = 8;                           // media separación de las hermanas; grosor
function brazos(c) {
  const w = [c.lado * -c.u[1], c.lado * c.u[0]];
  const al = (L, b, s, k) => [c.cen[0] + s * w[0] * L * Math.cos(rad(b)) * k[0] + c.u[0] * L * Math.sin(rad(b)) * k[1],
                              c.cen[1] + s * w[1] * L * Math.cos(rad(b)) * k[0] + c.u[1] * L * Math.sin(rad(b)) * k[1]];
  c.pEnd = al(c.p, c.bp, -1, [1, 1]); c.pCtl = al(c.p, c.bp, -1, [0.5, 0]);
  c.qEnd = al(c.q, c.bq, 1, [1, 1]); c.qCtl = al(c.q, c.bq, 1, [0.5, 0]);
  return c;
}
const trazo = c => `M${pt(c.pEnd)} Q${pt(c.pCtl)} ${pt(c.cen)} Q${pt(c.qCtl)} ${pt(c.qEnd)}`;
const CRUCE = 0.7;                                      // desde dónde cambia de color el brazo largo que se intercambió
function enElBrazo(c, s) { return lerp2(lerp2(c.cen, c.qCtl, s), lerp2(c.qCtl, c.qEnd, s), s); }
// El brazo largo en dos tramos, antes y después del cruce: [centrómero, control, cruce, control, punta]
const tramos = c => [c.cen, lerp2(c.cen, c.qCtl, CRUCE), enElBrazo(c, CRUCE), lerp2(c.qCtl, c.qEnd, CRUCE), c.qEnd];
const trazoPunta = c => { const v = c.largo || tramos(c); return `M${pt(v[2])} Q${pt(v[3])} ${pt(v[4])}`; };
const trazoRecortado = c => { const v = c.largo; return `M${pt(c.pEnd)} Q${pt(c.pCtl)} ${pt(v[0])} Q${pt(v[1])} ${pt(v[2])}`; };
function unida(M, psi, lado, b, d = DELTA) {            // una de las dos cromátidas de un cromosoma en X
  const e = [Math.cos(rad(psi)), Math.sin(rad(psi))];
  return { cen: [M[0] + lado * d * e[0], M[1] + lado * d * e[1]], u: [lado * e[0], lado * e[1]], bp: b, bq: b };
}

/* ---------- El hilo de cromatina de cada cromosoma, dentro del núcleo ---------- */
function azar(semilla) { let x = semilla; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
function hilo(centro, esLargo, semilla, e = 1) {
  const r = azar(semilla), largo = (esLargo ? 170 : 105) * e, paso = 3, R = (esLargo ? 21 : 14.5) * e;
  let x = centro[0], y = centro[1], th = r() * 2 * Math.PI, giro = 0; const pts = [[x, y]];
  for (let k = 0; k < largo / paso; k++) {
    giro = 0.78 * giro + (r() - 0.5) * 0.8;
    const dx = x - centro[0], dy = y - centro[1], dist = Math.hypot(dx, dy);
    if (dist > R * 0.7) {
      const dentro = Math.atan2(-dy, -dx), dif = Math.atan2(Math.sin(dentro - th), Math.cos(dentro - th));
      giro += dif * 0.3 * dist / R;
    }
    th += giro; x += paso * Math.cos(th); y += paso * Math.sin(th);
    pts.push([x, y]);
  }
  return pts;
}
function curvaSuave(pts) {   // Catmull-Rom a Bézier, para que el hilo se vea como hilo
  let d = 'M' + pt(pts[0]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ' C' + pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' +
         pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + pt(p2);
  }
  return d;
}

const RADIO = 150, R_HIJA = RADIO / Math.SQRT2, SEP = 6;   // la célula, cada hija con la mitad del área, y medio hueco entre ellas
const LARGO = { p: 15, q: 26 }, CORTO = { p: 10, q: 14 };

/* =====================================================================
   Mitosis: t de 0 (G1) a 7 (citocinesis)
   ===================================================================== */
const CROMS = [
  { tono: 'oscuro', ...LARGO, pro: [-27, -24], psi: 28, met: -68, col: 0, tel: -28 },
  { tono: 'terracota', ...CORTO, pro: [28, -22], psi: -38, met: -20, col: 1, tel: -18 },
  { tono: 'oscuro', ...CORTO, pro: [-25, 28], psi: 52, met: 16, col: 0, tel: 14 },
  { tono: 'terracota', ...LARGO, pro: [25, 25], psi: -12, met: 57, col: 1, tel: 16 }
];
const RA = [140, 144, 150, 150, 150, 150, 150, 150];  // radio de un círculo de la misma área que la célula
const RHO = [0, 0, 0, 0, 0.35, 0.62, 0.86, 1];        // qué tanto se estira y se estrangula
const RN = [64, 67, 70, 70, 70, 70, 70, 70];          // núcleo de la madre
const POLO = Array.from({ length: 8 }, (_, k) => 0.8 * forma(RHO[Math.min(k, 6)], RA[k]).xmax);   // 80 % de la media anchura
const polo = t => 0.8 * forma(kf(t, RHO), kf(t, RA)).xmax;
function membrana(t) {
  if (t <= 6) { const F = forma(kf(t, RHO), kf(t, RA)); return { contornos: contornoUno(F.U), xmax: F.xmax, cintura: F.cintura }; }
  return parte(t - 6, RHO[6], RA[7], SEP, 0.45, 0.85);
}
const CEN_A = [pol(96, -62), pol(98, -72), pol(102, -74)], CEN_B = [pol(96, -62), pol(98, -50), pol(102, -48)];
const HIJA_A = [-(R_HIJA + SEP) - 42, -58];
function centrosomas(t) {
  let A, B, e;
  if (t <= 2) {
    const i = Math.min(1, Math.floor(t)); e = curva(t - i);
    A = lerp2(CEN_A[i], CEN_A[i + 1], e); B = lerp2(CEN_B[i], CEN_B[i + 1], e);
  } else if (t <= 3) {   // rodean el núcleo hacia los polos, sin cruzarlo
    e = curva(t - 2); const rA = lerp(102, POLO[3], e);
    A = pol(rA, lerp(-74, -180, e)); B = pol(rA, lerp(-48, 0, e));
  } else if (t <= 6) { const X = polo(t); A = [-X, 0]; B = [X, 0]; }
  else { A = lerp2([-POLO[6], 0], HIJA_A, curva(t - 6)); B = [-A[0], A[1]]; }
  return { A, B, opB: t < 1 ? tramo(t, 0.15, 0.7) : 1 };
}
function nucleoHija(t, lado) {   // centro, radio y qué tan formada está la envoltura
  const N6 = [lado * (POLO[6] - 70), 0], N7 = [lado * (R_HIJA + SEP), 4];
  if (t <= 6) return { c: N6, r: 52, op: tramo(t, 5.45, 6), frag: 1 - 0.55 * tramo(t, 5.6, 6) };
  const e = curva(t - 6);
  return { c: lerp2(N6, N7, e), r: lerp(52, 48, e), op: 1, frag: 0.45 * (1 - tramo(t - 6, 0.15, 0.7)) };
}
const telofaseEn = (ch, lado) => { const N6x = lado * (POLO[6] - 70); return [ch.col === 0 ? N6x + lado * 20 : N6x - lado * 10, ch.tel]; };
function cromatidaMitosis(ch, lado, t, cA, cB) {
  const poloP = lado < 0 ? cA : cB, x5 = lado * 0.55 * POLO[5], y5 = 0.82 * ch.met; let st, v, e;
  if (t <= 3) st = unida(ch.pro, ch.psi, lado, 14);
  else if (t <= 4) {
    // Los largos van primero a las orillas; los cortos esperan, suben o bajan a su altura y luego entran al centro.
    const v3 = t - 3; let M;
    if (ch.q > 20) { e = curva(v3 / 0.7); M = lerp2(ch.pro, [0, ch.met], e); }
    else { e = curva((v3 - 0.3) / 0.7); M = [lerp(ch.pro[0], 0, curva((v3 - 0.42) / 0.58)), lerp(ch.pro[1], ch.met, curva((v3 - 0.3) / 0.45))]; }
    st = unida(M, lerp(ch.psi, 0, e), lado, lerp(14, 12, e));
  } else if (t <= 5) {
    e = curva(t - 4);
    const cen = lerp2([lado * DELTA, ch.met], [x5, y5], e), d = Math.max(0, Math.abs(cen[0]) - DELTA);   // los brazos se arrastran
    const b = 12 - 70 * suave(d / 40);
    st = { cen, u: norm(lerp2([lado, 0], norm([poloP[0] - cen[0], poloP[1] - cen[1]]), tramo(d, 20, 60))), bp: b, bq: b };
  } else if (t <= 6) {
    v = t - 5; e = curva(v);
    const T = telofaseEn(ch, lado), u5 = norm([lado * POLO[5] - x5, -y5]), b = lerp(-58, -38, e);
    st = { cen: [lerp(x5, T[0], tramo(v, 0, 0.65)), lerp(y5, T[1], tramo(v, 0.25, 1))], u: norm(lerp2(u5, [lado, 0], e)), bp: b, bq: b };
  } else {
    const T6 = telofaseEn(ch, lado), N = nucleoHija(t, lado);
    st = { cen: [T6[0] + N.c[0] - lado * (POLO[6] - 70), T6[1] + N.c[1]], u: [lado, 0], bp: -38, bq: -38 };
  }
  st.op = t < 3 ? tramo(t, 2.3, 2.85) : t <= 6 ? 1 : 1 - tramo(t, 6.1, 6.6);
  return brazos(Object.assign(st, { lado, p: ch.p, q: ch.q, tono: ch.tono }));
}
function polares(A, B, op) {   // fibras de polo a polo, abiertas como huso
  const AB = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(AB[0], AB[1]), n = norm([-AB[1], AB[0]]), m = lerp2(A, B, 0.5);
  return [-0.44, -0.2, 0.2, 0.44].map(k => ({ d: `M${pt(A)} Q${pt([m[0] + n[0] * k * l, m[1] + n[1] * k * l])} ${pt(B)}`, op }));
}
function aster(P, fuera, op) {
  const base = Math.atan2(fuera[1], fuera[0]);
  return [-56, -28, 0, 28, 56].map(g => { const a = base + rad(g), c = Math.cos(a), s = Math.sin(a);
    return { d: `M${pt([P[0] + 9 * c, P[1] + 9 * s])} L${pt([P[0] + 24 * c, P[1] + 24 * s])}`, op }; });
}
const fibra = (P, Q, op) => ({ d: `M${pt(P)} L${pt(Q)}`, op });

function estadoMitosis(t) {
  t = clamp(t, 0, 7);
  const c = centrosomas(t), mem = membrana(t), rn = kf(t, RN);
  const hijas = [nucleoHija(t, -1), nucleoHija(t, 1)];
  const cromatidas = CROMS.flatMap(ch => [-1, 1].map(lado => cromatidaMitosis(ch, lado, t, c.A, c.B)));
  const cin = (t < 3.25 ? 0 : t <= 5 ? tramo(t, 3.25, 3.9) : 1 - tramo(t, 5.4, 6)) * 0.85;
  const pl = (t < 2.7 ? 0 : t <= 3 ? 0.45 * tramo(t, 2.7, 3) : t <= 5 ? lerp(0.45, 0.9, tramo(t, 3, 3.6)) : 0.9 * (1 - tramo(t, 5.5, 6))) * 0.7;
  const as = (t < 2.6 ? 0 : t <= 6 ? tramo(t, 2.6, 3) : 1 - tramo(t, 6, 6.5)) * 0.8;
  const hilosHijas = t <= 6 ? 0 : tramo(t - 6, 0.25, 0.75), nuclHijas = t <= 6 ? 0 : tramo(t - 6, 0.55, 1);
  return {
    t, mem, cA: c.A, cB: c.B, rn, hijas, cromatidas, contornos: mem.contornos,
    nucleos: [{ c: [0, 0], r: rn, op: 1 - tramo(t, 3, 3.55), frag: tramo(t, 2.25, 3), piezas: 26, nucleolo: 1 - tramo(t, 2.3, 2.95), rNucleolo: 9 }]
      .concat(hijas.map(N => ({ c: N.c, r: N.r, op: N.op, frag: N.frag, piezas: 22, nucleolo: nuclHijas, rNucleolo: 5.5 }))),
    hilos: [{ c: [0, 0], e: rn / 70, op: 1 - tramo(t, 2.35, 2.9), copia: tramo(t, 0.12, 0.9) }]
      .concat(hijas.map(N => ({ c: N.c, e: 0.6, op: hilosHijas, copia: 0 }))),
    fibras: cromatidas.map(k => fibra(k.lado < 0 ? c.A : c.B, k.cen, cin))
      .concat(polares(c.A, c.B, pl), aster(c.A, norm(c.A), as), aster(c.B, norm(c.B), as)),
    placas: [{ d: 'M0 -104 V104', op: 0.8 * Math.max(0, 1 - Math.abs(t - 4) / 0.45) }],
    centros: [{ c: c.A, g: 0, op: 1 }, { c: c.B, g: 35, op: c.opB }]
  };
}

/* =====================================================================
   Meiosis: t de 0 (interfase, con el ADN ya copiado) a 7 (cuatro células)
   La pareja larga y la corta. pol: a qué polo va en la primera división. En la pareja larga, las cromátidas de adentro se
   cruzan (t = 1) y ahí se cortan y se pegan al revés: cada una se queda con la punta que tiene de su lado, que es la del otro.
   Los cromosomas son los de la mitosis, 1.4 veces más grandes: aquí se forman en dos renglones, no en cuatro, y sí caben.
   ===================================================================== */
const E = 1.4, DE = DELTA * E, RN1 = 82;
const grande = k => ({ p: k.p * E, q: k.q * E });
const PARES = [
  { tono: 'oscuro', otro: 'terracota', ...grande(LARGO), pol: -1, ini: [-50, -16], psi: 24, junto: [-53, -6], placa: [-18, -46], dos: [28, -10], met2: 18, fin: [6, -9] },
  { tono: 'terracota', otro: 'oscuro', ...grande(LARGO), pol: 1, ini: [-6, 30], psi: -26, junto: [-17, -6], placa: [18, -46], dos: [28, -10], met2: 18, fin: [6, -9] },
  { tono: 'terracota', ...grande(CORTO), pol: -1, ini: [16, -40], psi: 40, junto: [25, 2], placa: [-16, 46], dos: [-32, 12], met2: -42, fin: [-8, 17] },
  { tono: 'oscuro', ...grande(CORTO), pol: 1, ini: [54, 14], psi: -36, junto: [57, 2], placa: [16, 46], dos: [-32, 12], met2: -42, fin: [-8, 17] }
];
const XC = R_HIJA + SEP, Y4 = R_HIJA / Math.SQRT2 + SEP;    // centros: de las dos células y de las cuatro
const RHO1 = [0, 0, 0.35, 0.62], RHO2 = [0, 0.35, 0.62];     // la primera y la segunda división
const polo1 = t => 0.8 * forma(kf(Math.min(t, 3), RHO1), RADIO).xmax;
const polo2 = t => 0.8 * forma(kf(clamp(t - 4, 0, 2), RHO2), R_HIJA).xmax;
const X3 = 0.55 * polo1(3), Y6 = 0.55 * polo2(6);
const girada = (cs, lado) => cs.map(c => c.map(p => [lado * XC + p[1], p[0]]));   // la segunda división es de arriba abajo

function membranasMeiosis(t) {
  if (t <= 3) { const F = forma(kf(t, RHO1), RADIO); return contornoUno(F.U); }
  if (t <= 4) return parte(t - 3, RHO1[3], RADIO, SEP, 0.5, 0.85).contornos;
  const cs = t <= 6 ? contornoUno(forma(kf(t - 4, RHO2), R_HIJA).U) : parte(t - 6, RHO2[2], R_HIJA, SEP, 0.5, 0.85).contornos;
  return girada(cs, -1).concat(girada(cs, 1));
}
function centrosMeiosis(t) {   // los cuatro centrosomas: A1 y A2 a la izquierda; B1 y B2 a la derecha. Antes de t = 4, uno por lado
  let A1, A2, op = 0;
  if (t <= 1) { const e = curva(t), r = lerp(108, polo1(1), e), c = { A: pol(r, lerp(-74, -180, e)), B: pol(r, lerp(-48, 0, e)) }; return [{ c: c.A, op: 1 }, { c: c.A, op: 0 }, { c: c.B, op: 1 }, { c: c.B, op: 0 }]; }
  if (t <= 3) A1 = A2 = [-polo1(t), 0];
  else if (t <= 4) A1 = A2 = [lerp(-polo1(3), -XC - 0.76 * R_HIJA, curva(t - 3)), 0];
  else if (t <= 6) {            // se duplican y rodean a los cromosomas hasta los nuevos polos, arriba y abajo
    const e = curva((t - 4) / 0.62), r = lerp(0.76 * R_HIJA, polo2(t), e); op = tramo(t, 4, 4.12);
    A1 = pol(r, 180 + 90 * e); A2 = pol(r, 180 - 90 * e); A1[0] -= XC; A2[0] -= XC;
  } else {
    const y = lerp(polo2(6), Y4 + 53, curva(t - 6)); op = 1;
    A1 = [-XC, -y]; A2 = [-XC, y];
  }
  return [{ c: A1, op: 1 }, { c: A2, op }, { c: [-A1[0], A1[1]], op: 1 }, { c: [-A2[0], A2[1]], op }];
}
function cromatidaMeiosis(ch, afuera, t) {
  const lado = afuera ? ch.pol : -ch.pol, largo = ch.otro !== undefined, cruza = largo && !afuera; let st, e;
  if (t <= 5) {
    let M, psi = 0, bp = 14, bq = 14;
        if (t <= 1) { e = curva((t - 0.35) / 0.45); M = [lerp(ch.ini[0], ch.junto[0], curva((t - 0.22) / 0.36)), lerp(ch.ini[1], ch.junto[1], e)]; psi = lerp(ch.psi, 0, curva((t - 0.22) / 0.4)); if (cruza) bq = lerp(14, 45, tramo(t, 0.68, 1)); }
    else if (t <= 2) {                                  // primero a su altura y luego al centro: así una pareja no pasa por encima de la otra
      const v = t - 1; M = [lerp(ch.junto[0], ch.placa[0], curva((v - 0.25) / 0.75)), lerp(ch.junto[1], ch.placa[1], curva(v / 0.6))];
    }
    else if (t <= 3) {                                  // los dos brazos se quedan atrás: el centrómero va por delante
      e = curva(t - 2); M = lerp2(ch.placa, [ch.pol * X3, 0.92 * ch.placa[1]], e);
      const a = suave((Math.abs(M[0]) - Math.abs(ch.placa[0])) / 32);
      bp = lerp(14, afuera ? -11 : 24, a); bq = lerp(14, afuera ? -11 : 27, a);
    } else if (t <= 4) {
      e = curva(t - 3);                                 // el largo, primero a lo ancho y luego a lo alto: así no pasa por encima del corto
      M = [ch.pol * lerp(X3, XC + ch.dos[0], largo ? curva((t - 3) / 0.62) : e), lerp(0.92 * ch.placa[1], ch.dos[1], largo ? curva((t - 3.3) / 0.7) : e)];
      bp = lerp(afuera ? -11 : 24, 14, e); bq = lerp(afuera ? -11 : 27, 14, e);
    } else {
      e = curva((t - 4.2) / 0.72); M = lerp2([ch.pol * (XC + ch.dos[0]), ch.dos[1]], [ch.pol * (XC + ch.met2), 0], e);
      psi = -ch.pol * 90 * e;
    }
    st = unida(M, psi, lado, 14, DE); st.bp = bp; st.bq = bq;
  } else {
    const s = afuera ? -1 : 1, x5 = ch.pol * (XC + ch.met2), x6 = ch.pol * (XC + 0.86 * ch.met2);
    if (t <= 6) {
      e = curva(t - 5);
      const cen = lerp2([x5, s * DE], [x6, s * Y6], e), d = Math.max(0, Math.abs(cen[1]) - DE), b = 14 - 66 * suave(d / 40);
      st = { cen, u: norm(lerp2([0, s], norm([ch.pol * XC - cen[0], s * polo2(t) - cen[1]]), tramo(d, 16, 46))), bp: b, bq: b };
    } else {
      e = curva((t - 6.12) / 0.56);                     // primero a su altura y luego al centro; y se apartan antes de que se cierre la cintura
      const u6 = norm([ch.pol * XC - x6, s * polo2(6) - s * Y6]), b = lerp(-52, -20, e);
      st = { cen: [lerp(x6, ch.pol * (XC + ch.fin[0]), e), s * lerp(Y6, Y4 - ch.fin[1], curva((t - 6) / 0.42))], u: norm(lerp2(u6, [0, s], e)), bp: b, bq: b };
    }
  }
  st.op = tramo(t, 0.2, 0.7);
  const r = brazos(Object.assign(st, { lado, p: ch.p, q: ch.q, tono: ch.tono, punta: cruza ? ch.otro : null, pol: ch.pol, afuera }));
  if (cruza && t >= 1) {
    r.largo = tramos(r);
    const m = 1 - tramo(t, 1.02, 1.4);
    if (m > 0) {                                        // del cruce (la mitad de abajo, en espejo: es la del otro) al brazo ya suelto
      const k = tramos(brazos({ ...r, bq: 45 })), x0 = (ch.junto[0] - ch.pol * (PARES[1].junto[0] - PARES[0].junto[0]) / 2) + r.cen[0] - lado * DE - ch.junto[0];
      const esp = q => [2 * x0 - q[0], q[1]];
      r.largo = [r.cen, lerp2(r.largo[1], k[1], m), lerp2(r.largo[2], k[2], m), lerp2(r.largo[3], esp(k[3]), m), lerp2(r.largo[4], esp(k[4]), m)];
    }
  }
  return r;
}
function estadoMeiosis(t) {
  t = clamp(t, 0, 7);
  const cromatidas = PARES.flatMap(ch => [true, false].map(af => cromatidaMeiosis(ch, af, t)));
  const centros = centrosMeiosis(t), [A1, A2, B1, B2] = centros.map(c => c.c);
  const cin1 = (t < 1.25 ? 0 : t <= 3 ? tramo(t, 1.25, 1.85) : 1 - tramo(t, 3.1, 3.6)) * 0.85;
  const pol1 = (t < 0.7 ? 0 : t <= 1 ? 0.45 * tramo(t, 0.7, 1) : t <= 3 ? lerp(0.45, 0.9, tramo(t, 1, 1.6)) : 0.9 * (1 - tramo(t, 3, 3.45))) * 0.7;
  const ast1 = (t < 0.6 ? 0 : t <= 3 ? tramo(t, 0.6, 1) : 1 - tramo(t, 3.1, 3.7)) * 0.8;
  const cin2 = (t < 4.55 ? 0 : t <= 6 ? tramo(t, 4.55, 4.95) : 1 - tramo(t, 6.05, 6.5)) * 0.85;
  const pol2 = (t < 4.4 ? 0 : t <= 6 ? 0.9 * tramo(t, 4.4, 4.9) : 0.9 * (1 - tramo(t, 6, 6.4))) * 0.7;
  const ast2 = (t < 4.3 ? 0 : t <= 6 ? tramo(t, 4.3, 4.8) : 1 - tramo(t, 6.1, 6.6)) * 0.8;
  const deQuien = k => k.pol < 0 ? (k.afuera ? A1 : A2) : (k.afuera ? B1 : B2);
  const sal = (P, x) => norm([P[0] - x, P[1]]);
  const op4 = tramo(t, 6.45, 6.95);
  return {
    t, cromatidas, contornos: membranasMeiosis(t), centros: centros.map((c, i) => ({ c: c.c, op: c.op, g: [0, 60, 35, 95][i] })),
    nucleos: [{ c: [0, 0], r: RN1, op: 1 - tramo(t, 1, 1.5), frag: tramo(t, 0.25, 1), piezas: 26, nucleolo: 1 - tramo(t, 0.3, 0.8), rNucleolo: 9 }]
      .concat([[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => ({ c: [a * XC, b * Y4], r: 50, op: op4, frag: 1 - 0.75 * tramo(t, 6.5, 7), piezas: 20, nucleolo: 0, rNucleolo: 0 }))),
    hilos: [{ c: [0, 0], e: 1, op: 1 - tramo(t, 0.25, 0.75), copia: 1 }],
    fibras: cromatidas.filter(k => k.afuera).map(k => fibra(k.pol < 0 ? A1 : B1, k.cen, t < 4.2 ? cin1 : 0))
      .concat(cromatidas.map(k => fibra(deQuien(k), k.cen, cin2)), polares(A1, B1, t < 4.2 ? pol1 : 0),
        polares(A1, A2, pol2), polares(B1, B2, pol2), aster(A1, t < 4.2 ? [-1, 0] : sal(A1, -XC), t < 4.2 ? ast1 : ast2),
        aster(B1, t < 4.2 ? [1, 0] : sal(B1, XC), t < 4.2 ? ast1 : ast2), aster(A2, sal(A2, -XC), ast2), aster(B2, sal(B2, XC), ast2)),
    placas: [{ d: 'M0 -104 V104', op: 0.8 * Math.max(0, 1 - Math.abs(t - 2) / 0.45) }]
      .concat([-1, 1].map(s => ({ d: `M${f1(s * XC - 72)} 0 H${f1(s * XC + 72)}`, op: 0.8 * Math.max(0, 1 - Math.abs(t - 5) / 0.45) })))
  };
}

/* ---------- Dibujo: el mismo pintor para las dos divisiones ---------- */
function el(tag, at, padre) {
  const n = document.createElementNS(NS, tag);
  for (const k in at) n.setAttribute(k, at[k]);
  if (padre) padre.appendChild(n);
  return n;
}
function centrosoma(padre) {
  const c = el('g', {}, padre);
  el('circle', { class: 'halo-centro', r: 9 }, c);
  el('rect', { class: 'centriolo', x: -5.5, y: -1.8, width: 11, height: 3.6, rx: 1.2 }, c);
  el('rect', { class: 'centriolo', x: -1.8, y: -5.5, width: 3.6, height: 11, rx: 1.2, transform: 'translate(3 2)' }, c);
  return c;
}
const DIVISION = {
  mitosis: { e: 1, estado: estadoMitosis, hilos: CROMS.map((ch, i) => ({ tono: ch.tono, pts: hilo(ch.pro, ch.q > 20, 4111 + 977 * i) })) },
  meiosis: { e: E, estado: estadoMeiosis, hilos: PARES.map((ch, i) => ({ tono: ch.tono, pts: hilo(ch.ini, ch.otro !== undefined, 5113 + 1327 * i, 1.3) })) }
};
function pintor(svg, cual, rotulos) {
  const D = DIVISION[cual], grueso = GROSOR * D.e, g = el('g', {}, svg);
  const celula = el('path', { class: 'citoplasma' }, g), gNuc = el('g', {}, g), gFib = el('g', {}, g), gPla = el('g', {}, g), gHil = el('g', {}, g);
  const gCro = el('g', {}, g), gCen = el('g', {}, g), gEtq = el('g', {}, g);
  const nodos = { nuc: [], fib: [], pla: [], hil: [], cro: [], cen: [] };
  const de = (lista, i, crea) => lista[i] || (lista[i] = crea());
  const pon = (n, op) => { n.style.opacity = op; n.style.display = op > 0.003 ? '' : 'none'; };
  let giro = 0, espejo = 1, etiquetas = null;
  function dibuja(t) {
    const s = D.estado(t);
    g.setAttribute('transform', `translate(${CX} ${CY}) rotate(${giro}) scale(${ZOOM * espejo} ${ZOOM})`);
    celula.setAttribute('d', s.contornos.map(c => 'M' + c.map(pt).join(' L') + ' Z').join(' '));
    s.nucleos.forEach((N, i) => {
      const n = de(nodos.nuc, i, () => ({ n: el('circle', { class: 'nucleo' }, gNuc), o: el('circle', { class: 'nucleolo' }, gNuc) })), lg = 2 * Math.PI * N.r / N.piezas;
      n.n.setAttribute('cx', f1(N.c[0])); n.n.setAttribute('cy', f1(N.c[1])); n.n.setAttribute('r', f1(N.r));
      n.n.setAttribute('stroke-dasharray', N.frag > 0.01 ? f1(lg * (1 - 0.62 * N.frag)) + ' ' + f1(lg * 0.62 * N.frag) : 'none');   // la envoltura, en pedacitos
      n.n.style.fillOpacity = 0.55 * (1 - N.frag); pon(n.n, N.op);
      n.o.setAttribute('cx', f1(N.c[0])); n.o.setAttribute('cy', f1(N.c[1] + N.r / 35)); n.o.setAttribute('r', N.rNucleolo); pon(n.o, N.nucleolo);
    });
    s.hilos.forEach((H, i) => {
      const n = de(nodos.hil, i, () => {
        const gh = el('g', {}, gHil), copias = [];
        D.hilos.forEach(h => {
          el('path', { class: 'hilo ' + h.tono, d: curvaSuave(h.pts) }, gh);
          copias.push(el('path', { class: 'hilo ' + h.tono, d: curvaSuave(h.pts.map(p => [p[0] + 2.6, p[1] - 2.6])), pathLength: 1, 'stroke-dasharray': '1 1' }, gh));
        });
        return { gh, copias };
      });
      n.gh.setAttribute('transform', `translate(${pt(H.c)}) scale(${H.e.toFixed(4)})`); pon(n.gh, H.op);
      n.copias.forEach(c => { c.setAttribute('stroke-dashoffset', (1 - H.copia).toFixed(3)); c.style.opacity = H.copia > 0.001 ? 1 : 0; });
    });
    s.fibras.forEach((F, i) => { const n = de(nodos.fib, i, () => el('path', { class: 'fibra', fill: 'none' }, gFib)); n.setAttribute('d', F.d); pon(n, F.op); });
    s.placas.forEach((P, i) => { const n = de(nodos.pla, i, () => el('path', { class: 'placa' }, gPla)); n.setAttribute('d', P.d); pon(n, P.op); });
    s.cromatidas.forEach((c, i) => {
      const n = de(nodos.cro, i, () => ({ a: el('path', { class: 'cromatida ' + c.tono, 'stroke-width': grueso }, gCro), b: c.punta ? el('path', { class: 'cromatida ' + c.punta, 'stroke-width': grueso }, gCro) : null }));
      n.a.setAttribute('d', c.largo ? trazoRecortado(c) : trazo(c)); pon(n.a, c.op);
      if (n.b) { if (c.largo) n.b.setAttribute('d', trazoPunta(c)); pon(n.b, c.largo ? 1 : 0); }   // antes de cruzarse no hay intercambio
    });
    s.centros.forEach((C, i) => { const n = de(nodos.cen, i, () => centrosoma(gCen)); n.setAttribute('transform', `translate(${pt(C.c)}) rotate(${C.g})`); pon(n, C.op); });
    if (etiquetas) etiquetas.pinta(s);
  }
  if (rotulos) etiquetas = hazRotulos(svg, gEtq, rotulos, D.estado);
  return { dibuja, letras: () => etiquetas && etiquetas.mide(), acomoda(gr, es) { giro = gr; espejo = es; }, estado: D.estado };
}

/* ---------- Rótulos: sólo en la imagen quieta de cada fase, arriba o abajo de la célula ---------- */
const MED = document.createElement('canvas').getContext('2d');
function hazRotulos(svg, gEtq, lista, estado) {
  const grupos = lista.map((rs, k) => rs.map(r => {
    let anclas = r.a ? r.a(estado(k)) : [];
    if (typeof anclas[0] === 'number') anclas = [anclas];
    const o = { r, anclas, lineas: anclas.map(() => el('line', { class: 'guia' }, gEtq)), puntos: anclas.map(() => el('circle', { class: 'guia-punto' }, gEtq)) };
    o.texto = el('text', { class: 'etq' }, gEtq); o.texto.textContent = r.t;
    return o;
  }));
  const MX = CAJA[2] / 2 / ZOOM - 3, MY = CAJA[3] / 2 / ZOOM - 2;      // la orilla, en las unidades de la célula
  return {
    mide() {
      const w = svg.getBoundingClientRect().width || CAJA[2], escala = w / CAJA[2] * ZOOM, tele = enTele();
      const px = tele ? 1.35 * parseFloat(getComputedStyle(document.documentElement).fontSize) : (w < 420 ? 12.5 : 14), fs = px / escala, k = px / 13.5;
      MED.font = `400 100px "IBM Plex Sans", sans-serif`;
      grupos.flat().forEach(o => {
        const an = MED.measureText(o.r.t).width / 100 * fs, lado = o.r.en[1] === 'i' ? -1 : o.r.en[1] === 'd' ? 1 : 0, arriba = o.r.en[0] === 's';
        const x = lado * (MX - an / 2), y = (arriba ? -1 : 1) * (MY - fs * 0.6), y0 = y + (arriba ? 1 : -1) * (fs * 0.62 + 3 / escala);
        o.texto.setAttribute('font-size', f1(fs)); o.texto.setAttribute('stroke-width', f1(3.5 * k / escala));
        o.texto.setAttribute('x', f1(x)); o.texto.setAttribute('y', f1(y));
        o.anclas.forEach((A, j) => {
          const n = o.lineas[j], c = o.puntos[j];
          n.setAttribute('x1', f1(x + (o.anclas.length > 1 ? (j ? 1 : -1) * Math.min(fs * 1.2, an * 0.35) : 0))); n.setAttribute('y1', f1(y0));
          n.setAttribute('x2', f1(A[0])); n.setAttribute('y2', f1(A[1])); n.setAttribute('stroke-width', f1(Math.max(1, k * 0.8) / escala));
          c.setAttribute('cx', f1(A[0])); c.setAttribute('cy', f1(A[1])); c.setAttribute('r', f1(2.6 * k / escala));
        });
      });
    },
    pinta(s) {
      grupos.forEach((g, k) => { const op = clamp(1 - Math.abs(s.t - k) / 0.1, 0, 1);
        g.forEach(o => [o.texto, ...o.lineas, ...o.puntos].forEach(n => { n.style.opacity = op; n.style.display = op > 0 ? '' : 'none'; })); });
    }
  };
}
const masALaIzquierda = pts => pts.reduce((m, p) => p[0] < m[0] ? p : m);
const hiloDe = (cual, i) => masALaIzquierda(DIVISION[cual].hilos[i].pts);
// Justo arriba de un cromosoma en X, entre las puntas de sus dos cromátidas
const arribaDe = (s, i, j) => { const a = s.cromatidas[i].pEnd, b = s.cromatidas[j].pEnd; return [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 11]; };
const ROTULOS = {
  mitosis: [
    [{ t: 'núcleo', en: 'si', a: s => pol(s.rn, -128) },
     { t: 'cromatina', en: 'ii', a: s => hiloDe('mitosis', 2).map(v => v * s.rn / 70) },
     { t: 'centrosoma', en: 'sd', a: s => s.cA },
     { t: 'membrana', en: 'id', a: () => pol(RA[0], 48) }],
    [{ t: 'cada hilo se copia', en: 'ii', a: s => { const p = hiloDe('mitosis', 2); return [(p[0] + 2.6) * s.rn / 70, (p[1] - 2.6) * s.rn / 70]; } },
     { t: 'el centrosoma también', en: 'sd', a: s => s.cB }],
    [{ t: 'dos centrosomas', en: 'sd', a: s => lerp2(s.cA, s.cB, 0.5) }],
    [{ t: 'cromosoma en X', en: 'si', a: s => s.cromatidas[0].cen },
     { t: 'la envoltura se deshace', en: 'ii', a: s => pol(s.rn, 132) },
     { t: 'centrosoma', en: 'sd', a: s => s.cB }],
    [{ t: 'placa ecuatorial', en: 'sc', a: () => [0, -104] },
     { t: 'centrómero', en: 'si', a: s => lerp2(s.cromatidas[0].cen, s.cromatidas[1].cen, 0.5) },
     { t: 'huso mitótico', en: 'id', a: s => lerp2(s.cB, s.cromatidas[7].cen, 0.45) }],
    [{ t: 'cromátidas hermanas', en: 'sc', a: s => [s.cromatidas[0].pEnd, s.cromatidas[1].pEnd] }],
    [{ t: 'dos núcleos', en: 'sc', a: s => s.hijas.map(N => [N.c[0], N.c[1] - N.r]) },
     { t: 'la membrana se estrangula', en: 'ic', a: s => [0, s.mem.cintura] }],
    [{ t: 'dos células hijas', en: 'sc', a: () => [[-XC, -R_HIJA], [XC, -R_HIJA]] }]
  ],
  meiosis: [
    [{ t: 'cada hilo, con su copia', en: 'ii', a: () => hiloDe('meiosis', 0) }],
    [{ t: 'homólogos', en: 'si', a: s => [arribaDe(s, 0, 1), arribaDe(s, 2, 3)] },
     { t: 'se cruzan', en: 'ii', a: s => [(s.cromatidas[1].cen[0] + s.cromatidas[3].cen[0]) / 2, s.cromatidas[1].cen[1] + 40] }],
    [{ t: 'por parejas', en: 'sc', a: s => [arribaDe(s, 0, 1), arribaDe(s, 2, 3)] },
     { t: 'pedazos intercambiados', en: 'ic', a: s => [(s.cromatidas[1].cen[0] + s.cromatidas[3].cen[0]) / 2, s.cromatidas[1].qEnd[1] + 11] }],
    [{ t: 'cromosomas enteros', en: 'sc', a: s => [arribaDe(s, 0, 1), arribaDe(s, 2, 3)] }],
    [{ t: 'dos células', en: 'sc', a: () => [[-XC, -R_HIJA], [XC, -R_HIJA]] }],
    [{ t: 'otra vez en fila', en: 'sc', a: () => [[-XC + 60, 0], [XC - 60, 0]] }],
    [{ t: 'cromátidas hermanas', en: 'si', a: s => [[s.cromatidas[1].qEnd[0] - 10, s.cromatidas[1].qEnd[1] - 2], [s.cromatidas[0].qCtl[0] - 14, s.cromatidas[0].qCtl[1] - 9]] }],
    []
  ]
};

/* =====================================================================
   Las fases, con su texto y su cuenta: [dibujo: cromosomas, cromátidas; célula humana: cromosomas, cromátidas]
   ===================================================================== */
const FASES = {
  mitosis: [
    { grupo: 'Interfase', nombre: 'Fase G1',
      texto: 'La célula crece y hace su trabajo. Su ADN está suelto en el núcleo, en hilos de cromatina: cada cromosoma es un solo hilo.',
      donde: 'En la célula', cuenta: ['4', '4', '46', '46'], cambio: [], nota: 'Cada cromosoma es un solo hilo de ADN: una cromátida.' },
    { grupo: 'Interfase', nombre: 'Fase S',
      texto: 'Se copia el ADN: junto a cada hilo se forma otro idéntico. Ahora cada cromosoma tiene dos cromátidas hermanas. El centrosoma también se duplica.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [1, 3], nota: 'Se duplicaron las cromátidas, no los cromosomas: cada cromosoma ahora trae dos.' },
    { grupo: 'Interfase', nombre: 'Fase G2',
      texto: 'La célula sigue creciendo y revisa que la copia haya salido bien. Ya tiene todo doble, lista para repartir.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [], nota: 'Igual que en S: cada cromosoma con sus dos cromátidas.' },
    { grupo: 'Mitosis · 1 de 4', nombre: 'Profase',
      texto: 'La cromatina se enrolla y se ven los cromosomas en forma de X: dos cromátidas hermanas unidas por el centrómero. La envoltura del núcleo se deshace y los centrosomas se van a los polos, formando el huso mitótico.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [], nota: 'Los mismos números: sólo cambió la forma, y ahora se ven.' },
    { grupo: 'Mitosis · 2 de 4', nombre: 'Metafase',
      texto: 'Las fibras del huso se pegan a cada cromosoma desde los dos polos y los alinean en el centro, en la placa ecuatorial.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [], nota: 'Todavía unidas: cada cromosoma con sus dos cromátidas.' },
    { grupo: 'Mitosis · 3 de 4', nombre: 'Anafase',
      texto: 'Las cromátidas hermanas se separan y las fibras del huso las jalan hacia polos opuestos. Al separarse, cada cromátida ya cuenta como un cromosoma.',
      donde: 'En la célula', cuenta: ['8', '8', '92', '92'], cambio: [0, 2], nota: 'Cada cromátida suelta cuenta como cromosoma.' },
    { grupo: 'Mitosis · 4 de 4', nombre: 'Telofase',
      texto: 'A cada polo llega un juego completo. Alrededor de cada juego se forma una envoltura nueva, los cromosomas se desenrollan y el huso desaparece: hay dos núcleos.',
      donde: 'En la célula, que ya tiene dos núcleos', cuenta: ['4 + 4', '4 + 4', '46 + 46', '46 + 46'], cambio: [], nota: 'Un juego completo en cada núcleo.' },
    { grupo: 'Fase M · al final', nombre: 'Citocinesis',
      texto: 'La membrana se estrangula por la mitad y el citoplasma se divide. Quedan dos células hijas idénticas a la madre.',
      donde: 'En cada célula hija', cuenta: ['4', '4', '46', '46'], cambio: [0, 1, 2, 3], nota: 'Cada hija queda igual que la madre en G1.' }
  ],
  meiosis: [
    { grupo: 'Antes de dividirse', nombre: 'Interfase',
      texto: 'La célula ya copió su ADN, igual que antes de una mitosis. Sus cromosomas van en parejas: uno de la mamá y uno del papá. Los dos de una pareja son homólogos.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [], nota: 'Cada cromosoma con sus dos cromátidas hermanas.' },
    { grupo: 'Primera división · 1 de 4', nombre: 'Profase I',
      texto: 'Los homólogos se juntan, se cruzan y se intercambian pedazos: es el entrecruzamiento. Así salen cromosomas que mezclan lo de la mamá con lo del papá.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [], nota: 'Se intercambian pedazos, pero la cuenta no cambia.' },
    { grupo: 'Primera división · 2 de 4', nombre: 'Metafase I',
      texto: 'Los homólogos se forman en el centro por parejas, uno de cada lado. De qué lado queda cada uno es al azar.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [], nota: 'En la mitosis se forman de uno en uno; aquí, por parejas.' },
    { grupo: 'Primera división · 3 de 4', nombre: 'Anafase I',
      texto: 'Se separan los homólogos: de cada pareja, un cromosoma entero va a cada polo. Las cromátidas hermanas siguen unidas.',
      donde: 'En la célula', cuenta: ['4', '8', '46', '92'], cambio: [], nota: 'Ninguna cromátida se soltó: la cuenta no cambia.' },
    { grupo: 'Primera división · 4 de 4', nombre: 'Telofase I',
      texto: 'La célula se parte en dos. Cada una tiene sólo un cromosoma de cada pareja: ya son haploides. Y no se vuelve a copiar el ADN.',
      donde: 'En cada una de las dos células', cuenta: ['2', '4', '23', '46'], cambio: [0, 1, 2, 3], nota: 'Aquí el número de cromosomas baja a la mitad.' },
    { grupo: 'Segunda división', nombre: 'Metafase II',
      texto: 'En cada célula se forma otro huso, y los cromosomas se alinean de uno en uno, como en la mitosis.',
      donde: 'En cada una de las dos células', cuenta: ['2', '4', '23', '46'], cambio: [], nota: 'Cada cromosoma todavía trae sus dos cromátidas.' },
    { grupo: 'Segunda división', nombre: 'Anafase II',
      texto: 'Ahora sí se separan las cromátidas hermanas, y cada una va a un polo.',
      donde: 'En cada una de las dos células', cuenta: ['4', '4', '46', '46'], cambio: [0, 2], nota: 'Cada cromátida suelta cuenta como cromosoma.' },
    { grupo: 'Al final', nombre: 'Cuatro células',
      texto: 'Todas son distintas y tienen la mitad de los cromosomas. En el hombre, las cuatro se vuelven espermatozoides; en la mujer, sólo una llega a ser óvulo.',
      donde: 'En cada una de las cuatro células', cuenta: ['2', '2', '23', '23'], cambio: [0, 1, 2, 3], nota: 'Son haploides: n.' }
  ]
};
const DURACION = { mitosis: [2600, 2600, 2600, 2600, 2600, 2600, 2600], meiosis: [4600, 2800, 3200, 2800, 3600, 2800, 3000] };

/* ---------- Paso a paso ---------- */
const probar = window.__mitosis = {};
document.querySelectorAll('[data-division]').forEach(sec => {
  const cual = sec.getAttribute('data-division'), q = s => sec.querySelector(s), svg = q('[data-dibujo]'), F = FASES[cual], DUR = DURACION[cual];
  svg.setAttribute('viewBox', CAJA.join(' '));
  const p = pintor(svg, cual, ROTULOS[cual]);
  const bAnt = q('[data-anterior]'), bSig = q('[data-siguiente]'), bTodo = q('[data-todo]'), pasos = [...sec.querySelectorAll('[data-k]')];
  let t = 0, meta = 0, anim = null, todo = false, espera = null;
  function panel(k) {
    const f = F[k];
    q('[data-grupo]').textContent = f.grupo; q('[data-nombre]').textContent = f.nombre; q('[data-texto]').textContent = f.texto;
    q('[data-donde]').textContent = f.donde; q('[data-nota]').textContent = f.nota;
    f.cuenta.forEach((v, i) => { const td = q(`[data-c="${i}"]`); td.textContent = v; td.classList.toggle('cambio', f.cambio.includes(i)); });
    pasos.forEach(b => { if (+b.dataset.k === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    bAnt.disabled = k === 0; bSig.disabled = k === 7;
    svg.setAttribute('aria-label', 'Dibujo de una célula animal. ' + f.nombre + ': ' + f.texto);
  }
  function irA(k) {
    clearTimeout(espera);
    meta = clamp(k, 0, 7); panel(meta); cancelAnimationFrame(anim);
    if (reducido) { t = meta; p.dibuja(t); alLlegar(); return; }
    const desde = t, salto = Math.abs(meta - desde), base = DUR[clamp(Math.min(Math.floor(desde), meta), 0, 6)];
    const dur = salto <= 1 ? base * Math.max(salto, 0.35) : Math.min(6400, 1500 * salto); let t0 = null;
    const cuadro = ts => {
      if (t0 === null) t0 = ts;
      const f = dur ? Math.min(1, (ts - t0) / dur) : 1;
      t = desde + (meta - desde) * f; p.dibuja(t);
      if (f < 1) anim = requestAnimationFrame(cuadro); else { anim = null; alLlegar(); }
    };
    anim = requestAnimationFrame(cuadro);
  }
  function alLlegar() {
    if (!todo) return;
    if (meta >= 7) { pararTodo(); return; }
    espera = setTimeout(() => irA(meta + 1), 2200);
  }
  function pararTodo() { todo = false; bTodo.textContent = 'Ver todo'; clearTimeout(espera); }
  function salta(k) { pararTodo(); cancelAnimationFrame(anim); anim = null; t = k; meta = k; panel(k); p.dibuja(k); }
  bAnt.addEventListener('click', () => { pararTodo(); irA(meta - 1); });
  bSig.addEventListener('click', () => { pararTodo(); irA(meta + 1); });
  bTodo.addEventListener('click', () => {
    if (todo) { pararTodo(); return; }
    todo = true; bTodo.textContent = 'Pausa';
    if (meta >= 7) { cancelAnimationFrame(anim); t = 0; meta = 0; panel(0); p.dibuja(0); espera = setTimeout(() => irA(1), 1200); }
    else irA(meta + 1);
  });
  pasos.forEach(b => b.addEventListener('click', () => { pararTodo(); irA(+b.dataset.k); }));
  document.addEventListener('keydown', e => {
    if (enTele() || (e.target.closest && e.target.closest('input, textarea, select'))) return;
    const r = svg.getBoundingClientRect(), medio = (r.top + r.bottom) / 2;
    if (medio < 0 || medio > window.innerHeight) return;            // manda la célula que se está viendo
    if (e.key === 'ArrowRight' && meta < 7) { pararTodo(); irA(meta + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' && meta > 0) { pararTodo(); irA(meta - 1); e.preventDefault(); }
  });
  // En la tele, las fases son los pasos de la pantalla. El espejo (iPad y tele) pone la misma fase en la otra ventana.
  sec.__pasos = {
    siguiente() { if (meta >= 7) return false; pararTodo(); irA(meta + 1); return true; },
    anterior() { if (meta <= 0) return false; pararTodo(); irA(meta - 1); return true; }
  };
  sec.__espejo = { estado: () => meta, aplica(k) { if (k >= 0 && k <= 7 && k !== meta) { pararTodo(); irA(k); } } };
  sec.addEventListener('tercial:diapositiva', e => { p.letras(); salta(e.detail && e.detail.direccion < 0 ? 7 : 0); });
  sec.addEventListener('tercial:sale', pararTodo);
  const acomoda = () => { p.letras(); p.dibuja(t); };
  panel(0); acomoda();
  if (window.ResizeObserver) new ResizeObserver(acomoda).observe(svg);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(acomoda);
  probar[cual] = { pon(x, k) { pararTodo(); cancelAnimationFrame(anim); t = x; meta = k === undefined ? Math.round(x) : k; panel(meta); p.dibuja(x); }, estado: p.estado };
});

/* ---------- ¿Qué fase es? ----------
   La misma célula, girada al azar como se vería en el microscopio. Cinco rondas: las cuatro fases y una de afuera. */
const JUEGO = {
  interfase: { nombre: 'Interfase', t: [0, 2], es: 'El ADN todavía está suelto en el núcleo: no se ven los cromosomas.' },
  profase: { nombre: 'Profase', t: [3], es: 'Ya se ven los cromosomas en X y la envoltura del núcleo se deshace.' },
  metafase: { nombre: 'Metafase', t: [4], es: 'Los cromosomas están en fila, en el centro.' },
  anafase: { nombre: 'Anafase', t: [5], es: 'Las cromátidas hermanas van hacia polos opuestos.' },
  telofase: { nombre: 'Telofase', t: [6], es: 'Hay dos núcleos, pero todavía es una sola célula.' },
  citocinesis: { nombre: 'Citocinesis', t: [7], es: 'Ya son dos células.' }
};
const ORDEN = Object.keys(JUEGO), uno = l => l[Math.floor(Math.random() * l.length)];
const revuelve = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
document.querySelectorAll('[data-juego-fase]').forEach(sec => {
  const q = s => sec.querySelector(s), svg = q('[data-dibujo]'), zona = q('[data-opciones]'), nota = q('[data-nota]'), bSig = q('[data-siguiente]'), cuenta = q('[data-cuenta]');
  svg.setAttribute('viewBox', '120 0 520 520');
  const p = pintor(svg, 'mitosis', null);
  let rondas = [], i = 0;                               // cada ronda: { f, t, giro, ops, e }, con e = lo elegido, 'ver' si se reveló, o null
  function nuevas() {
    const fs = revuelve(['profase', 'metafase', 'anafase', 'telofase', uno(['interfase', 'citocinesis'])]);
    rondas = fs.map(f => {
      const k = ORDEN.indexOf(f), cerca = ORDEN.filter(x => x !== f).sort((a, b) => Math.abs(ORDEN.indexOf(a) - k) - Math.abs(ORDEN.indexOf(b) - k) || Math.random() - 0.5).slice(0, 3);
      return { f, t: uno(JUEGO[f].t), giro: Math.round(Math.random() * 359), ops: ORDEN.filter(x => x === f || cerca.includes(x)), e: null };
    });
    i = 0;
  }
  function pinta() {
    const R = rondas[i], hecho = R.e !== null;
    p.acomoda(R.giro, 1); p.dibuja(R.t);
    svg.setAttribute('aria-label', hecho ? 'Célula en ' + JUEGO[R.f].nombre.toLowerCase() : 'Dibujo de una célula en una fase por adivinar');
    cuenta.textContent = `${i + 1} de ${rondas.length}`;
    zona.innerHTML = R.ops.map((o, k) => {
      const ok = hecho && o === R.f, mal = hecho && o === R.e && o !== R.f;
      return `<button type="button" class="opcion${ok ? ' es-ok' : mal ? ' es-err' : ''}" data-op="${o}"${hecho ? ' aria-disabled="true"' : ''}><span class="letra">${'ABCD'[k]}</span>${JUEGO[o].nombre}${ok ? '<span class="marca">✓</span>' : mal ? '<span class="marca">✗</span>' : ''}</button>`;
    }).join('');
    zona.toggleAttribute('data-respondida', hecho);
    nota.innerHTML = !hecho ? '' : (R.e !== 'ver' && R.e !== R.f ? `<b>No es ${JUEGO[R.e].nombre.toLowerCase()}.</b> ` : '') + `<b>${JUEGO[R.f].nombre}.</b> ${JUEGO[R.f].es}` +
      (i === rondas.length - 1 && !enTele() ? ` Te salieron ${rondas.filter(r => r.e === r.f).length} de ${rondas.length}.` : '');
    bSig.disabled = !hecho; bSig.textContent = i === rondas.length - 1 ? 'Jugar otra vez' : 'Siguiente';
    sec.dispatchEvent(new CustomEvent('tercial:cambia', { bubbles: true }));
  }
  zona.addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (!b || rondas[i].e !== null) return; rondas[i].e = b.dataset.op; pinta(); });
  bSig.addEventListener('click', () => { if (i < rondas.length - 1) i++; else nuevas(); pinta(); });
  sec.__pasos = {
    siguiente() { if (rondas[i].e === null) rondas[i].e = 'ver'; else if (i < rondas.length - 1) i++; else return false; pinta(); return true; },
    anterior() { if (rondas[i].e !== null) rondas[i].e = null; else if (i > 0) i--; else return false; pinta(); return true; }
  };
  sec.__espejo = {
    estado: () => ({ rondas, i }),
    aplica(x) { if (!x || !x.rondas || !x.rondas.length || JSON.stringify(x) === JSON.stringify({ rondas, i })) return; rondas = x.rondas; i = x.i; pinta(); }
  };
  sec.addEventListener('tercial:diapositiva', e => { if (!(e.detail && e.detail.direccion < 0)) nuevas(); pinta(); });
  nuevas(); pinta();
  probar.juego = { rondas: () => rondas, i: () => i, pon(rs, k) { rondas = rs; i = k; pinta(); } };
});

/* ---------- Dibujos quietos, con los mismos cromosomas ----------
   Cada pieza: [L o C, tono, x, y, giro, tono de la punta]. */
const T = { o: 'oscuro', t: 'terracota' }, TALLA = { L: LARGO, C: CORTO };
function cromosoma(g, [k, tono, x, y, giro, punta], doble, e) {
  const gc = el('g', { transform: `translate(${f1(x)} ${f1(y)}) rotate(${giro}) scale(${e})` }, g);
  (doble ? [-1, 1] : [-1]).forEach(lado => {
    const c = brazos({ ...(doble ? unida([0, 0], 0, lado, 15) : { cen: [0, 0], u: [1, 0], bp: 16, bq: 16 }), lado: doble ? lado : 1, ...TALLA[k] });
    el('path', { class: 'cromatida ' + T[tono], 'stroke-width': GROSOR, d: trazo(c) }, gc);
    if (punta && (!doble || lado > 0)) el('path', { class: 'cromatida ' + T[punta], 'stroke-width': GROSOR, d: trazoPunta(c) }, gc);
  });
}
function celulaQuieta(g, x, y, r, piezas, doble, e) {
  el('circle', { class: 'citoplasma', cx: x, cy: y, r }, g);
  piezas.forEach(([k, tono, px, py, giro, punta]) => cromosoma(g, [k, tono, x + px * e, y + py * e, giro, punta], doble, e));
}
const MADRE = [['L', 'o', -26, -16, 24], ['C', 't', -22, 34, 48], ['C', 'o', 24, -34, -38], ['L', 't', 26, 14, -14]];
const HIJA = [['L', 'o', -22, -12, 20], ['C', 't', -18, 30, 44], ['C', 'o', 20, -26, -34], ['L', 't', 23, 13, -14]];
const GAMETOS = [[['L', 'o', -14, -5, 14], ['C', 't', 17, 2, -20]], [['L', 'o', -14, -5, 14, 't'], ['C', 't', 17, 2, -20]],
  [['L', 't', -14, -5, 14, 'o'], ['C', 'o', 17, 2, -20]], [['L', 't', -14, -5, 14], ['C', 'o', 17, 2, -20]]];
const QUIETOS = {
  // Una división o dos, desde la misma célula
  'fila-mitosis'(svg) {
    svg.setAttribute('viewBox', '0 0 736 190');
    celulaQuieta(svg, 92, 95, 88, MADRE, true, 1.36);
    [420, 578].forEach(x => celulaQuieta(svg, x, 95, 74, HIJA, false, 1.3));
  },
  'fila-meiosis'(svg) {
    svg.setAttribute('viewBox', '0 0 736 190');
    celulaQuieta(svg, 92, 95, 88, MADRE, true, 1.36);
    GAMETOS.forEach((p, i) => celulaQuieta(svg, 391 + i * 99, 95, 46, p, false, 1.3));
  },
  // Lo que trae el óvulo, lo que trae el espermatozoide y la primera célula
  ovulo(svg) { svg.setAttribute('viewBox', '0 0 200 200'); celulaQuieta(svg, 100, 100, 92, [['L', 'o', -16, -6, 14], ['C', 'o', 19, 2, -22]], false, 1.5); },
  espermatozoide(svg) {
    svg.setAttribute('viewBox', '0 0 300 200');
    el('path', { class: 'cola', d: 'M119 100 C96 70 82 70 65 100 S34 130 8 100', 'stroke-width': 5 }, svg);
    el('path', { class: 'citoplasma', d: 'M118 100 C128 52 196 36 242 60 C290 84 290 116 242 140 C196 164 128 148 118 100 Z' }, svg);
    cromosoma(svg, ['L', 't', 176, 96, 24], false, 1.5); cromosoma(svg, ['C', 't', 230, 100, -18], false, 1.5);
  },
  cigoto(svg) { svg.setAttribute('viewBox', '0 0 200 200'); celulaQuieta(svg, 100, 100, 92, HIJA, false, 1.5); },
  // Las dos anafases, con el mismo huso
  'anafase-1'(svg) { anafase(svg, false); },
  'anafase-2'(svg) { anafase(svg, true); }
};
function anafase(svg, segunda) {
  svg.setAttribute('viewBox', '0 0 460 270');
  const g = el('g', { transform: 'translate(230 135) scale(1.22)' }, svg), F = forma(0.62, 128), X = 0.8 * F.xmax, x = 0.49 * X, ys = [-37, 45], e = 1.55;
  const LG = { p: LARGO.p * e, q: LARGO.q * e }, CH = { p: CORTO.p * e, q: CORTO.q * e };
  el('path', { class: 'citoplasma', d: contornoUno(F.U).map(c => 'M' + c.map(pt).join(' L') + ' Z').join(' ') }, g);
  const filas = segunda ? [[LG, 'oscuro', 'oscuro', 'terracota'], [CH, 'terracota', 'terracota', null]] : [[LG, 'oscuro', 'terracota', null], [CH, 'terracota', 'oscuro', null]];
  const fib = [], cro = [];
  filas.forEach(([talla, izq, der, punta], i) => [-1, 1].forEach(s => {
    const y = ys[i], tono = s < 0 ? izq : der, P = [s * X, 0];
    if (segunda) {
      const c = brazos({ cen: [s * x, y], u: norm(lerp2([s, 0], norm([P[0] - s * x, -y]), 0.45)), lado: s, bp: -46, bq: -46, ...talla });
      cro.push([tono, trazo(c)]); if (punta && s > 0) cro.push([punta, trazoPunta(c)]);
      fib.push([P, c.cen]);
    } else {
      [-1, 1].forEach(l => {
        const adentro = l !== s, c = brazos({ ...unida([s * x, y], 0, l, 14, DELTA * e), lado: l, ...talla, bp: adentro ? 24 : -11, bq: adentro ? 27 : -11 });
        cro.push([tono, trazo(c)]);
        if (talla === LG && adentro) cro.push([s < 0 ? 'terracota' : 'oscuro', trazoPunta(c)]);
        if (!adentro) fib.push([P, c.cen]);
      });
    }
  }));
  polares([-X, 0], [X, 0], 0.55).forEach(f => { const n = el('path', { class: 'fibra', fill: 'none', d: f.d }, g); n.style.opacity = f.op; });
  fib.forEach(([a, b]) => el('path', { class: 'fibra', d: fibra(a, b, 1).d }, g));
  cro.forEach(([tono, d]) => el('path', { class: 'cromatida ' + tono, 'stroke-width': GROSOR * e, d }, g));
  [[-X, 0], [X, 35]].forEach(([cx, gi]) => centrosoma(g).setAttribute('transform', `translate(${f1(cx)} 0) rotate(${gi})`));
}
document.querySelectorAll('[data-quieto]').forEach(svg => QUIETOS[svg.getAttribute('data-quieto')](svg));

/* ---------- Antes de empezar: una oportunidad, se marca la buena y se explica ---------- */
document.querySelectorAll('.opciones[data-pregunta]').forEach(grupo => grupo.addEventListener('click', e => {
  const boton = e.target.closest('.opcion');
  if (!boton || grupo.hasAttribute('data-respondida')) return;
  grupo.setAttribute('data-respondida', '');
  const buena = grupo.querySelector('.opcion[data-ok]'), acierto = boton === buena;
  boton.classList.add(acierto ? 'es-ok' : 'es-err');
  boton.insertAdjacentHTML('beforeend', `<span class="marca">${acierto ? '✓' : '✗'}</span>`);
  if (!acierto) { buena.classList.add('es-ok'); buena.insertAdjacentHTML('beforeend', '<span class="marca">✓</span>'); }
  grupo.querySelectorAll('.opcion').forEach(o => o.setAttribute('aria-disabled', 'true'));
  const retro = grupo.parentElement.querySelector('.retro');
  retro.innerHTML = acierto ? '<b>¡Eso!</b> ' + buena.dataset.nota
    : '<b>No.</b> ' + boton.dataset.nota + ' La respuesta es la ' + buena.querySelector('.letra').textContent + '. ' + buena.dataset.nota;
  retro.hidden = false;
}));
