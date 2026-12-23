/* piezas-estados.js — lo que se mueve en «Estados de agregación» (Química, tema 1). El motor es assets/js/piezas.js.

   Una sola idea manda: son las mismas partículas; lo único que cambia es qué tan rápido se mueven.
     lupa       hielo, agua y vapor vistos por dentro: siempre H₂O. Un átomo mide 15 unidades por Å; en el hielo, cada
                molécula le da un hidrógeno a cada vecina, como en el hielo de verdad (visto desde arriba de sus hexágonos);
     frasco     56 partículas (frasco.js) y un termómetro. El estado no se decide: se mide en ellas;
     trio       30 partículas en cada frasco, con el mismo empujón en los tres émbolos; o cerrados, siguiendo a una;
     triangulo  los seis recorridos y sus siete nombres.
   Al final, en la tele, los siete ejemplos se ven de cerca. */
import { arranca, clamp, crea, escribe, imana, pon, rotulo } from '../../assets/js/piezas.js?v=20261223';
import { frasco } from './frasco.js?v=20261223';

const r1 = v => Math.round(v * 10) / 10, quieto = matchMedia('(prefers-reduced-motion: reduce)');
const traza = (p, d, c, a = {}) => crea('path', { d, class: c, ...a }, p);
const recta = (p, x, y, width, height, c, a = {}) => crea('rect', { x, y, width, height, class: c, ...a }, p);
const letra = (p, x, y, s, c, a = {}) => { const t = crea('text', { x, y, class: c, ...a }, p); t.textContent = s; return t; };
const pone = (t, s) => { if (t.textContent !== s) t.textContent = s; };
const ver = (n, si) => pon(n, { display: si ? null : 'none' });
const mezcla = (a, b, t) => a + (b - a) * t, rampa = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Una partícula: su cuerpo y su brillo. La que se sigue va en el color del nivel.
function bolas(capa, N, R, sigue = -1) {
  const B = [];
  for (let i = 0; i < N; i++) {
    const g = crea('g', {}, capa);
    crea('circle', { r: r1(R), class: 'q-bola' + (i === sigue ? ' q-bola--sigue' : '') }, g);
    crea('ellipse', { cx: r1(-R * .32), cy: r1(-R * .38), rx: r1(R * .34), ry: r1(R * .24), transform: `rotate(-32 ${r1(-R * .32)} ${r1(-R * .38)})`, class: 'q-brillo' }, g);
    B.push(g);
  }
  if (sigue >= 0) capa.appendChild(B[sigue]);
  return B;
}
const DT = .006, RITMO = 8;   // pasos de la simulación, y cuántas de sus unidades pasan en un segundo

/* ---------- El frasco con termómetro ---------- */
// El termómetro: altura (0 a 1) ↔ temperatura. Entre «se funde» y «hierve» hay más espacio, para apuntarle.
const ESC = [[0, .06], [.36, .33], [.68, .57], [1, 1.7]];
const va = (v, a, b) => { for (let i = 1; i < ESC.length; i++) if (v <= ESC[i][a] || i === ESC.length - 1) { const p = ESC[i - 1], q = ESC[i]; return p[b] + (q[b] - p[b]) * (v - p[a]) / (q[a] - p[a]); } };
const aTemp = h => va(h, 0, 1), aAlto = T => va(T, 1, 0);
const DICE = { 'Sólido': ['Juntas y en orden: cada una', 'vibra en su lugar.'], 'Líquido': ['Juntas, pero sin orden: se', 'resbalan y cubren el fondo.'], 'Gas': ['Separadas y rápidas: llenan', 'todo el frasco.'] };
const CAMBIO = { 'Sólido>Líquido': 'fusión', 'Líquido>Gas': 'evaporación', 'Gas>Líquido': 'condensación', 'Líquido>Sólido': 'solidificación', 'Sólido>Gas': 'sublimación', 'Gas>Sólido': 'deposición' };
const FR = {
  tele: { caja: [0, 0, 1000, 562.5], ancho: 370, X0: 405, PISO: 484, T: [850, 112, 440], est: [57, 332], cam: [61, 262], nom: [60, 234], d: [60, 380, 32] },
  lee: { caja: [36, 50, 940, 446], ancho: 370, X0: 405, PISO: 484, T: [850, 112, 440], est: [47, 262], cam: [51, 192], nom: [50, 164], d: [50, 310, 32] },
  cel: { caja: [0, 0, 466, 528], ancho: 300, X0: 20, PISO: 452, T: [366, 152, 408], est: [18, 52], cam: [20, 88], d: [20, 488, 30] }
};
const pieFrasco = {
  inicio: { h: aAlto(.1), dicho: 'Sólido', cambio: '' },
  caja: m => FR[m].caja,
  arma(capa, e0, m) {
    const o = FR[m], f = frasco(), U = o.ancho / (f.W - .9), px = x => o.X0 + (x - .45) * U, py = y => o.PISO - (y - .45) * U, ALTO = (f.H - .9) * U, [TX, TARR, TABA] = o.T, enY = h => TABA - h * (TABA - TARR), sigue = 27, R = .53 * U;
    // el cambio: su nombre y, debajo, de qué a qué; en el celular van juntos
    const cam = letra(capa, ...o.cam, '', 'q-cambio'), nom = o.nom && letra(capa, ...o.nom, '', 'q-cambio q-cambio--nombre'), cambia = s => { const [a, b] = s.split(': '); pone(cam, nom ? b || '' : s); if (nom) pone(nom, a); }, est = letra(capa, ...o.est, '', 'q-estado'), d1 = letra(capa, o.d[0], o.d[1], '', 'q-dicho'), d2 = letra(capa, o.d[0], o.d[1] + o.d[2], '', 'q-dicho');
    const izq = o.X0, der = o.X0 + o.ancho, arr = o.PISO - ALTO;
    traza(capa, `M${izq - 3} ${r1(arr - 2)}V${o.PISO - 9}Q${izq - 3} ${o.PISO + 3} ${izq + 9} ${o.PISO + 3}H${der - 9}Q${der + 3} ${o.PISO + 3} ${der + 3} ${o.PISO - 9}V${r1(arr - 2)}Z`, 'q-frasco'); recta(capa, izq - 12, r1(arr - 15), o.ancho + 24, 15, 'q-tapa', { rx: 3 });
    const rastro = traza(capa, '', 'q-rastro'), B = bolas(capa, f.N, R, sigue);
    traza(capa, `M${TX - 11} ${TABA + 6}V${TARR - 14}A11 11 0 0 1 ${TX + 11} ${TARR - 14}V${TABA + 6}A21 21 0 1 1 ${TX - 11} ${TABA + 6}Z`, 'q-tubo'); crea('circle', { cx: TX, cy: TABA + 24, r: 14.5, class: 'q-mercurio' }, capa);
    const col = recta(capa, TX - 5, 0, 10, 0, 'q-mercurio');
    for (const [T, s] of [[.33, 'se funde'], [.57, 'hierve']]) { const y = r1(enY(aAlto(T))); crea('line', { x1: TX + 12, x2: TX + 22, y1: y, y2: y, class: 'q-marca' }, capa); letra(capa, TX + 28, y + 6, s, 'q-nota'); }
    const M = { junta: 1, orden: 1, desde: 9, cola: [] };
    function dibuja() { for (let i = 0; i < f.N; i++) B[i].setAttribute('transform', `translate(${px(f.x[i]).toFixed(1)} ${py(f.y[i]).toFixed(1)})`); rastro.setAttribute('d', M.cola.length > 1 ? 'M' + M.cola.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') : ''); }
    // El estado se lee en las partículas: cuántas tienen vecinas pegadas y qué tan parejas están sus filas
    function mide(e, seg) {
      const q = f.mide(), k = 1 - Math.exp(-seg / .3), S = e.dicho; M.junta += (q.juntas - M.junta) * k; M.orden += (q.orden * Math.min(1, q.densas / .55) - M.orden) * k;
      const n = M.junta < (S === 'Gas' ? .74 : .62) ? 'Gas' : M.orden > (S === 'Sólido' ? .82 : .88) ? 'Sólido' : 'Líquido'; M.desde += seg;
      if (n === S || M.desde < 1.2) return null;
      M.desde = 0; return { dicho: n, cambio: `${CAMBIO[S + '>' + n]}: ${S.toLowerCase()} → ${n.toLowerCase()}` };
    }
    function corre(e, seg) {
      f.pide = aTemp(e.h);
      for (let i = Math.max(1, Math.round(seg * RITMO / DT)); i > 0; i--) f.paso(DT);
      M.cola.push([px(f.x[sigue]), py(f.y[sigue])]); while (M.cola.length > Math.round(1.6 / Math.max(seg, .004))) M.cola.shift();
      const n = mide(e, seg); dibuja(); return n || true;
    }
    let hAntes = e0.h;
    return {
      f, corre,
      pinta(e) {
        const y = r1(enY(e.h)); pon(col, { y, height: r1(TABA + 20 - y) }); pone(est, e.dicho); cambia(e.cambio); pone(d1, DICE[e.dicho][0]); pone(d2, DICE[e.dicho][1]);
        if (quieto.matches && e.h !== hAntes) { for (let i = 0; i < 70; i++) corre(e, 1 / 60); const n = mide(e, 2); if (n) { pone(est, n.dicho); cambia(n.cambio); pone(d1, DICE[n.dicho][0]); pone(d2, DICE[n.dicho][1]); Object.assign(e, n); } }
        hAntes = e.h; dibuja();
      },
      empieza() { f.acomoda(); Object.assign(M, { junta: 1, orden: 1, desde: 9, cola: [] }); },
      asas: [{ nombre: 'La temperatura', r: 13, zona: { x: -55, y: -30, width: 110, height: 60 }, en: e => [TX, enY(e.h)], mueve: (e, x, y) => ({ h: clamp((TABA - y) / (TABA - TARR), 0, 1) }), pasa: (e, s) => ({ h: clamp(e.h + s * .02, 0, 1) }), dicho: e => `Temperatura al ${Math.round(e.h * 100)} por ciento. ${e.dicho}` }]
    };
  },
  guion: { de: e => e.h, pone: h => ({ h }), pasos: [.1, .43, 1.4, .43, .1].map((T, i) => [aAlto(T), i ? 1300 : 0, [3000, 4600, 4600, 4800, 0][i]]) }
};

/* ---------- Tres frascos: qué se ve y qué pasa adentro ---------- */
const FILAS = {
  true: [['Volumen', 'definido', 'definido', 'el del recipiente'], ['Forma', 'definida', 'la del recipiente', 'la del recipiente'], ['Se comprime', 'casi nada', 'casi nada', 'con facilidad']],
  false: [['Fuerzas', 'F_A > F_R', 'F_A = F_R', 'F_A < F_R'], ['Espacios', 'muy pequeños', 'pequeños', 'muy grandes'], ['Movimiento', 'vibran en su lugar', 'se deslizan', 'se mueven libres']]
};
const TR = {
  tele: { caja: [0, 0, 1000, 562.5], C: [395, 620, 845], w: 150, PISO: 300, nom: 342 },
  lee: { caja: [290, 34, 660, 322], C: [395, 620, 845], w: 150, PISO: 300, nom: 342 },
  cel: { caja: [0, 0, 400, 236], C: [68, 200, 332], w: 108, PISO: 196, nom: 226 }
};
const REPOSA = [5.85, 5.35, 12], CEDE = [.07, .1, 5], TEMP = [.1, .4, 1.4];   // dónde descansa cada émbolo y cuánto cede: medido en la simulación
const trio = {
  inicio: { embolo: true, m: -1, f: 0, a: REPOSA },
  caja: m => TR[m].caja,
  arma(capa, e0, m) {
    const o = TR[m], U = o.w / 9.1, piso = o.PISO, alza = m === 'cel' ? 30 : 44, base = H => piso - (H - .9) * U, mango = H => base(H) - 12 - alza, em = e0.embolo;
    const J = TEMP.map((T, k) => {
      const f = frasco({ cols: 6, filas: 5, W: 10, H: em ? (k === 2 ? 12 : 9) : 12, T, semilla: 11 + k }), x0 = o.C[k] - o.w / 2, arr = base(12), g = crea('g', {}, capa);
      if (k === 2) f.reparte(T);
      for (let i = 0; i < 700; i++) f.paso(DT);
      if (em && k < 2) { while (f.H > REPOSA[k]) { f.H = Math.max(REPOSA[k], f.H - .004); f.paso(DT); } for (let i = 0; i < 300; i++) f.paso(DT); }
      traza(g, `M${r1(x0 - 3)} ${r1(arr - (em ? 6 : 0))}V${piso - 7}Q${r1(x0 - 3)} ${piso + 3} ${r1(x0 + 7)} ${piso + 3}H${r1(x0 + o.w - 7)}Q${r1(x0 + o.w + 3)} ${piso + 3} ${r1(x0 + o.w + 3)} ${piso - 7}V${r1(arr - (em ? 6 : 0))}`, 'q-frasco');
      if (!em) recta(g, r1(x0 - 9), r1(arr - 13), o.w + 18, 13, 'q-tapa', { rx: 3 });
      const rastro = !em && traza(g, '', 'q-rastro'), sigue = em ? -1 : [14, 14, 12][k], B = bolas(g, f.N, .53 * U, sigue);
      const p = em && crea('g', {}, g); if (p) { recta(p, r1(x0 + 1), -12, r1(o.w - 2), 12, 'q-tapa', { rx: 2 }); recta(p, o.C[k] - 5, -12 - alza, 10, alza, 'q-tapa'); recta(p, o.C[k] - 24, -16 - alza, 48, 9, 'q-tapa', { rx: 3 }); }
      const fl = em && crea('g', {}, g); if (fl) { crea('line', { y1: 0, class: 'q-flecha' }, fl); traza(fl, 'M0 0L-7 -13L7 -13Z', 'q-flecha__punta'); }
      return { f, x0, B, p, fl, rastro, sigue, cola: [] };
    });
    if (m === 'tele') { ['Sólido', 'Líquido', 'Gas'].forEach((s, k) => letra(capa, o.C[k], o.nom, s, 'q-nombre', { 'text-anchor': 'middle' })); FILAS[em].forEach((F, i) => { const y = 392 + 45 * i; letra(capa, 60, y - 2, F[0], 'q-rotulo'); F.slice(1).forEach((s, k) => rotulo(capa, o.C[k], y, s, 'q-celda')); }); }
    else ['Sólido', 'Líquido', 'Gas'].forEach((s, k) => letra(capa, o.C[k], o.nom, s, 'q-nombre', { 'text-anchor': 'middle' }));
    function dibuja() { for (const j of J) { for (let i = 0; i < j.f.N; i++) j.B[i].setAttribute('transform', `translate(${(j.x0 + (j.f.x[i] - .45) * U).toFixed(1)} ${(piso - (j.f.y[i] - .45) * U).toFixed(1)})`); if (j.rastro) j.rastro.setAttribute('d', j.cola.length > 1 ? 'M' + j.cola.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') : ''); } }
    return {
      J, pinta(e) {
        J.forEach((j, k) => { if (!em) return; pon(j.p, { transform: `translate(0 ${r1(base(e.a[k]))})` }); const si = e.m === k && e.f > .04, y = mango(e.a[k]) + 12, L = 12 + (alza - 26) * e.f; ver(j.fl, si); if (si) { pon(j.fl.firstChild, { x1: o.C[k] + 40, x2: o.C[k] + 40, y1: r1(y - 14), y2: r1(y + L - 10) }); pon(j.fl.lastChild, { transform: `translate(${o.C[k] + 40} ${r1(y + L)})` }); } });
        dibuja();
      },
      corre(e, seg) {
        let mueve = false; const a = e.a.map((H, k) => { const va = REPOSA[k] - CEDE[k] * (e.m === k ? e.f : 0), d = clamp(va - H, -7 * seg, 7 * seg); if (Math.abs(d) > 1e-4) mueve = true; return H + d; }), n = Math.max(1, Math.round(seg * RITMO / DT));
        J.forEach((j, k) => { const H0 = em ? j.f.H : 12, H1 = em ? a[k] : 12; for (let i = 1; i <= n; i++) { j.f.H = H0 + (H1 - H0) * i / n; j.f.paso(DT); } if (j.rastro) { j.cola.push([j.x0 + (j.f.x[j.sigue] - .45) * U, piso - (j.f.y[j.sigue] - .45) * U]); while (j.cola.length > Math.round(1.6 / Math.max(seg, .004))) j.cola.shift(); } });
        dibuja(); return em && mueve ? { a } : true;
      },
      empieza() { for (const j of J) j.cola = []; },
      asas: em ? [0, 1, 2].map(k => ({ nombre: `El émbolo del ${['sólido', 'líquido', 'gas'][k]}`, r: 11, zona: { x: -46, y: -26, width: 92, height: 62 }, en: e => [o.C[k], mango(e.a[k]) - 2], mueve: (e, x, y) => ({ m: k, f: clamp((y - mango(REPOSA[k])) / (k === 2 ? 5 * U : 70), 0, 1) }), suelta: () => ({ f: 0 }), pasa: (e, s) => ({ m: k, f: clamp((e.m === k ? e.f : 0) - s * .1, 0, 1) }), dicho: e => `Empuje al ${Math.round((e.m === k ? e.f : 0) * 100)} por ciento` })) : []
    };
  },
  // El mismo empujón a los tres
  guion: { de: () => 0, pone: (v, e) => { if (!e.embolo) return {}; const k = Math.min(2, Math.floor(v)), u = v - k; return { m: k, f: Math.sin(Math.PI * u) ** 2 }; }, pasos: [[0, 0, 900], [.5, 1000, 700], [1, 900, 300], [1.5, 1000, 700], [2, 900, 300], [2.5, 1700, 1500], [3, 1500, 0]] }
};

/* ---------- Seis recorridos, siete nombres ---------- */
const VERT = { tele: { S: [150, 246], G: [850, 246], L: [500, 432] }, lee: { S: [150, 246], G: [850, 246], L: [500, 432] }, cel: { S: [52, 96], G: [348, 96], L: [200, 348] } };
const LADOS = [['S', 'L'], ['L', 'G'], ['S', 'G']], NOMBRE = { S: 'sólido', L: 'líquido', G: 'gas' };
const CAMINOS = [{ '1': ['Fusión', 'absorbe'], '-1': ['Solidificación', 'libera'] }, { '1': ['Evaporación', 'absorbe'], '-1': ['Condensación', 'libera'] }, { '1': ['Sublimación', 'absorbe'], '-1': ['Deposición', 'libera'] }];
const LETREROS = {   // [lado, sentido, texto, x, y, ancla, ¿renglón chico?]
  tele: [[0, 1, 'Fusión', 346, 322, 'start'], [0, -1, 'Solidificación', 304, 380, 'end'], [1, 1, 'Evaporación', 654, 322, 'end'], [1, -1, 'Condensación (al enfriar)', 682, 380, 'start'], [1, -1, 'Licuefacción (con presión)', 650, 412, 'start'], [2, 1, 'Sublimación', 500, 220, 'middle'], [2, -1, 'Deposición (sublimación inversa)', 500, 286, 'middle']],
  cel: [[0, 1, 'Fusión', 140, 196, 'start'], [0, -1, 'Solidificación', 108, 250, 'end'], [1, 1, 'Evaporación', 246, 226, 'end'], [1, -1, 'Condensación', 292, 246, 'start'], [1, -1, '(al enfriar)', 292, 266, 'start', 1], [1, -1, 'Licuefacción', 272, 296, 'start'], [1, -1, '(con presión)', 272, 316, 'start', 1], [2, 1, 'Sublimación', 200, 76, 'middle'], [2, -1, 'Deposición', 200, 134, 'middle'], [2, -1, '(sublimación inversa)', 200, 154, 'middle', 1]]
};
LETREROS.lee = LETREROS.tele;
const PUNTOS = {   // las mismas siete partículas en los tres
  S: [[-15, -13], [0, -13], [15, -13], [-7.5, 0], [7.5, 0], [-15, 13], [0, 13], [15, 13]],
  L: [[-24, 14], [-8, 17], [8, 14], [24, 15], [-17, 0], [-1, 2], [15, -1], [31, 1]],
  G: [[-24, -10], [-6, -28], [15, -17], [30, 5], [6, 3], [-14, 13], [-33, 10], [12, 28]]
};
const triangulo = {
  inicio: { l: 0, t: 0, s: 0 },
  caja: m => m === 'tele' ? [0, 0, 1000, 562.5] : m === 'lee' ? [24, 138, 952, 350] : [0, 0, 400, 404],
  arma(capa, e0, m) {
    const V = VERT[m], R = m === 'cel' ? 36 : 46, sep = m === 'cel' ? 8 : 10, F = [];
    LADOS.forEach(([a, b], l) => { for (const s of [1, -1]) {
      const A = V[s > 0 ? a : b], B = V[s > 0 ? b : a], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], lado = s > 0 ? (l === 2 ? 1 : 1) : 1, n = [u[1] * sep * lado, -u[0] * sep * lado], g = crea('g', { class: 'q-cambio-g' + (s > 0 ? ' q-cambio-g--calor' : '') }, capa);
      const x1 = A[0] + u[0] * (R + 9) + n[0], y1 = A[1] + u[1] * (R + 9) + n[1], x2 = B[0] - u[0] * (R + 11) + n[0], y2 = B[1] - u[1] * (R + 11) + n[1];
      crea('line', { x1, y1, x2: x2 - u[0] * 10, y2: y2 - u[1] * 10, class: 'q-camino' }, g); traza(g, 'M0 0L-15 -7.5L-15 7.5Z', 'q-camino__punta', { transform: `translate(${r1(x2)} ${r1(y2)}) rotate(${r1(Math.atan2(u[1], u[0]) * 180 / Math.PI)})` });
      for (const [ll, ss, s2, x, y, ancla, chico] of LETREROS[m]) if (ll === l && ss === s) letra(g, x, y, s2, 'q-camino__nombre' + (chico ? ' q-camino__nombre--chico' : ''), { 'text-anchor': ancla });
      F.push({ l, s, g });
    } });
    for (const k of 'SGL') { const g = crea('g', { transform: `translate(${V[k][0]} ${V[k][1]})` }, capa); crea('circle', { r: R, class: 'q-nodo' }, g); for (const [x, y] of PUNTOS[k]) crea('circle', { cx: x * R / 46, cy: y * R / 46, r: 7.4 * R / 46, class: 'q-bola' }, g);
      const [x, y, a] = { S: [0, -R - 14, 'middle'], G: [0, -R - 14, 'middle'], L: m === 'cel' ? [0, R + 18, 'middle'] : [0, R + 28, 'middle'] }[k]; if (k !== 'L' || m !== 'tele') letra(g, x, y, { S: 'Sólido', G: 'Gas', L: 'Líquido' }[k], 'q-nombre', { 'text-anchor': a }); else letra(g, -R - 16, 30, 'Líquido', 'q-nombre', { 'text-anchor': 'end' }); }
    if (m === 'tele') { [['q-cambio-g--calor', 'absorbe calor', 452], ['', 'libera calor', 484]].forEach(([c, s, y]) => { const g = crea('g', { class: 'q-cambio-g ' + c }, capa); crea('line', { x1: 60, x2: 96, y1: y - 7, y2: y - 7, class: 'q-camino' }, g); letra(g, 108, y, s, 'q-camino__nombre'); }); }
    const en = e => { const [a, b] = LADOS[e.l]; return [mezcla(V[a][0], V[b][0], e.t), mezcla(V[a][1], V[b][1], e.t)]; };
    // El dedo sigue el lado que tiene más cerca; en una esquina puede cambiar de lado
    const sigue = (e, x, y) => {
      const enLado = l => { const [a, b] = LADOS[l].map(k => V[k]), dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return { l, t: t < .07 ? 0 : t > .93 ? 1 : t, d: Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) }; };
      const esquina = e.t === 0 ? LADOS[e.l][0] : e.t === 1 ? LADOS[e.l][1] : null, c = (esquina ? [0, 1, 2].filter(l => LADOS[l].includes(esquina)) : [e.l]).map(enLado).sort((p, q) => p.d - q.d)[0];
      if (esquina && (c.t === 0 || c.t === 1) && LADOS[c.l][c.t] === esquina) return null;   // sigue en su esquina
      const t0 = esquina ? LADOS[c.l].indexOf(esquina) : e.t; return { l: c.l, t: c.t, s: c.t > t0 ? 1 : c.t < t0 ? -1 : e.s };
    };
    return {
      pinta(e) { for (const f of F) { const si = e.s && f.l === e.l && f.s === e.s; f.g.classList.toggle('es-activo', !!si); f.g.classList.toggle('es-tenue', !!e.s && !si); } },
      asas: [{ nombre: 'La muestra', r: 13, zona: { x: -48, y: -48, width: 96, height: 96, rx: 48 }, en, mueve: sigue, pasa: (e, s) => { const t = clamp(e.t + s * .1, 0, 1); return { t: t < .05 ? 0 : t > .95 ? 1 : t, s }; }, dicho: e => e.s ? CAMINOS[e.l][e.s][0] : 'Sólido' }]
    };
  },
  dice: e => { if (!e.s) return { cambio: 'Al calentar, absorbe calor; al enfriar, lo libera.' }; const [a, b] = e.s > 0 ? LADOS[e.l] : [...LADOS[e.l]].reverse(), [n, c] = CAMINOS[e.l][e.s]; return { cambio: `<span class="fg-ac">${n}:</span> de ${NOMBRE[a]} a ${NOMBRE[b]}; ${c} calor.` }; },
  todos: () => [{ l: 0, t: 0, s: 0 }, ...[0, 1, 2].flatMap(l => [1, -1].map(s => ({ l, t: .5, s })))],
  guion: { de: () => 0, pone: v => { const R = [[0, 1], [1, 1], [1, -1], [0, -1], [2, 1], [2, -1]], entero = v === Math.floor(v), i = clamp(entero ? v - 1 : Math.floor(v), 0, 5), u = v - i, [l, s] = R[i]; return v <= 0 ? { l: 0, t: 0, s: 0 } : { l, s, t: s > 0 ? u : 1 - u }; }, pasos: [[0, 0, 1000], ...[1, 2, 3, 4, 5, 6].map(v => [v, 1700, 1500])] }
};

/* ---------- La lupa: siempre H₂O ---------- */
const ANG = 52.25 * Math.PI / 180, OH = 14.4;   // el ángulo H–O–H mide 104.5°; O–H, 0.96 Å
function molecula(p, deFrente = false) {
  const g = crea('g', {}, p);
  for (const s of deFrente ? [1] : [1, -1]) crea('circle', { cx: deFrente ? OH : r1(OH * Math.cos(ANG)), cy: deFrente ? 0 : r1(s * OH * Math.sin(ANG)), r: 8.6, class: 'q-h' }, g);
  crea('circle', { r: 13, class: 'q-o' }, g);
  if (deFrente) crea('circle', { cx: -8, cy: 3, r: 8.6, class: 'q-h' }, g);   // su otro hidrógeno viene hacia nosotros; se ve un poco desde arriba
  return g;
}
function cubo(p, x, y, s) {
  const dx = .86 * s, dy = .36 * s, h = .95 * s, P = a => 'M' + a.map(q => `${r1(q[0])} ${r1(q[1])}`).join('L') + 'Z', F = [x, y], L = [x - dx, y - dy], R = [x + dx, y - dy], f = [x, y - h], l = [x - dx, y - dy - h], r = [x + dx, y - dy - h], b = [x, y - 2 * dy - h];
  traza(p, P([L, F, f, l]), 'q-hielo q-hielo--izq'); traza(p, P([F, R, r, f]), 'q-hielo q-hielo--der'); traza(p, P([l, f, r, b]), 'q-hielo q-hielo--arriba');
  traza(p, `M${r1(x - dx * .82)} ${r1(y - dy * .82 - h * .86)}L${r1(x - dx * .12)} ${r1(y - dy * .12 - h * .87)}M${r1(x)} ${r1(y - h * .84)}V${r1(y - h * .2)}`, 'q-hielo__brillo');
}
function hieleras(p, x, y, k) { const g = crea('g', { transform: `translate(${x} ${y}) scale(${k})` }, p); crea('ellipse', { cx: 0, cy: -14, rx: 112, ry: 20, class: 'q-plato' }, g); crea('ellipse', { cx: 0, cy: -17, rx: 92, ry: 14, class: 'q-plato q-plato--hondo' }, g); cubo(g, -40, -14, 44); cubo(g, 42, -12, 44); cubo(g, 2, -61, 44); }
function vaso(p, x, y, k) { const g = crea('g', { transform: `translate(${x} ${y}) scale(${k})` }, p); traza(g, 'M-47.6 -90L-41.5 -8Q-41 -3 -36 -3H36Q41 -3 41.5 -8L47.6 -90Z', 'q-agua'); traza(g, 'M-47.6 -90H47.6', 'q-agua__orilla'); traza(g, 'M-50 -114L-42 -8Q-41 -2.5 -35 -2.5H35Q41 -2.5 42 -8L50 -114', 'q-vidrio'); }
function hervidor(p, x, y, k) {
  const g = crea('g', { transform: `translate(${x} ${y}) scale(${k})` }, p);
  traza(g, 'M44 -104C94 -112 100 -84 92 -54C87 -36 72 -30 54 -32', 'q-asa'); traza(g, 'M-46 -108L-84 -121Q-91 -121 -88 -113L-53 -66Z', 'q-metal q-metal--sombra');
  traza(g, 'M-58 -12L-46 -112Q-44 -119 -36 -119H34Q43 -119 45 -112L58 -12Z', 'q-metal'); traza(g, 'M-33 -104L-41 -26', 'q-metal__brillo'); recta(g, -37, -127, 73, 9, 'q-tapa', { rx: 4 }); crea('circle', { cx: 0, cy: -132, r: 6.5, class: 'q-tapa' }, g); recta(g, -64, -12, 128, 11, 'q-tapa', { rx: 4 });
  const nube = crea('g', {}, g), N = [0, 1, 2, 3, 4, 5].map(() => crea('circle', { class: 'q-vaho' }, nube)); g.insertBefore(nube, g.firstChild);
  return t => N.forEach((c, i) => { const s = (t * .3 + i / 6) % 1; pon(c, { cx: r1(-104 - 24 * s + 5 * Math.sin(5 * s + i)), cy: r1(-130 - 74 * s), r: r1(5 + 15 * s), opacity: (.5 * Math.sin(Math.PI * Math.min(1, s * 1.15)) ** 1.2 * (s < .87 ? 1 : 0)).toFixed(2) }); });
}
const LU = {
  tele: { caja: [0, 0, 1000, 562.5], c: [500, 252], R: 104, piso: 488, linea: [60, 940], x: [212, 500, 822], k: 1, punto: [[232, 392], [500, 446], [714, 356]], x0: 742, ren: [196, 248, 288], ancla: 'start', tam: '' },
  lee: { caja: [84, 138, 852, 362], c: [500, 252], R: 104, piso: 488, linea: [90, 930], x: [212, 500, 822], k: 1, punto: [[232, 392], [500, 446], [714, 356]], x0: 742, ren: [196, 248, 288], ancla: 'start', tam: '' },
  cel: { caja: [0, 0, 400, 372], c: [200, 112], R: 104, piso: 362, linea: [4, 396], x: [70, 194, 330], k: .6, punto: [[82, 304], [194, 336], [265.5, 283]], x0: 314, ren: [66, 100, 126], ancla: 'start', tam: ' q-lupa--chica' }
};
const lupa = {
  inicio: { x: 0 },
  caja: m => LU[m].caja,
  arma(capa, e0, m, svg) {
    const o = LU[m], [cx, cy] = o.c, R = o.R, id = 'q-lente-' + (svg.dataset.n || (svg.dataset.n = String(Math.random()).slice(2, 8))) + m;
    crea('line', { x1: o.linea[0], x2: o.linea[1], y1: o.piso, y2: o.piso, class: 'q-piso' }, capa);
    hieleras(capa, o.x[0], o.piso, o.k); vaso(capa, o.x[1], o.piso, o.k); const vaho = hervidor(capa, o.x[2], o.piso - 1, o.k);
    const cono = traza(capa, '', 'q-lupa__cono'), chica = crea('circle', { r: 15, class: 'q-lupa__chica' }, capa);
    crea('clipPath', { id }, capa).appendChild(crea('circle', { cx, cy, r: R })); crea('circle', { cx, cy, r: R, class: 'q-lupa__fondo' }, capa);
    const dentro = crea('g', { 'clip-path': `url(#${id})` }, capa), G = [0, 1, 2].map(() => crea('g', { transform: `translate(${cx} ${cy})` }, dentro)); crea('circle', { cx, cy, r: R, class: 'q-lupa__aro' }, capa);
    const est = letra(capa, o.x0, o.ren[0], '', 'q-lupa__estado' + o.tam), d2 = letra(capa, o.x0, o.ren[2], '', 'q-lupa__acomodo' + o.tam); rotulo(capa, o.x0, o.ren[1], 'H_2O', 'q-lupa__formula' + o.tam, { 'text-anchor': 'start' });
    // El hielo: hexágonos de oxígenos a 2.65 Å; cada enlace lleva un hidrógeno y sólo uno
    const d = 40, HI = [], ux = d * Math.sqrt(3);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) for (const b of [0, 1]) { const x = i * ux + (j & 1 ? ux / 2 : 0) - ux / 2, y = j * 1.5 * d + (b ? d : 0) - d / 2; if (Math.hypot(x, y) < R + 26) HI.push({ g: molecula(G[0], !!b), x, y, a: -90, f: HI.length * 2.4 }); }
    const hielo = t => HI.forEach(q => q.g.setAttribute('transform', `translate(${(q.x + 1.5 * Math.sin(9 * t + q.f)).toFixed(1)} ${(q.y + 1.5 * Math.cos(8 * t + 1.7 * q.f)).toFixed(1)}) rotate(${(q.a + 4 * Math.sin(7 * t + q.f)).toFixed(1)})`));
    // El agua y el vapor: la misma simulación del frasco, sin peso; cada molécula gira para que sus hidrógenos no se encimen
    const suelto = (cols, filas, T, capaG) => {
      const f = frasco({ cols, filas, W: 9, H: 9, peso: [0, 0], T, semilla: 5 }); if (T > 1) f.reparte(T); for (let i = 0; i < 1500; i++) f.paso(DT);
      const M = [...f.x].map(() => molecula(capaG)), A = [...f.x].map((_, i) => i * 2.39996), w = [...f.x].map((_, i) => (T > 1 ? 1.6 : .25) * (i % 2 ? 1 : -1)), E = 37, X = i => (f.x[i] - 4.5) * E, Y = i => (f.y[i] - 4.5) * E;
      const gira = seg => { for (let i = 0; i < f.N; i++) { let tq = 0; for (const s of [ANG, -ANG]) { const hx = OH * Math.cos(A[i] + s), hy = OH * Math.sin(A[i] + s); for (let j = 0; j < f.N; j++) { if (j === i) continue; const dx = X(j) - X(i), dy = Y(j) - Y(i); if (dx * dx + dy * dy > 4400) continue; const toca = (qx, qy, lim) => { const ex = hx - qx, ey = hy - qy, L = Math.hypot(ex, ey); if (L < lim && L > .1) { const F = (lim - L) / L; tq += hx * ey * F - hy * ex * F; } }; toca(dx, dy, 24); for (const u of [ANG, -ANG]) toca(dx + OH * Math.cos(A[j] + u), dy + OH * Math.sin(A[j] + u), 19); } } A[i] += clamp(tq * .035, -9, 9) * seg + w[i] * seg; } };
      const pinta = () => M.forEach((g, i) => g.setAttribute('transform', `translate(${X(i).toFixed(1)} ${(-Y(i)).toFixed(1)}) rotate(${(-A[i] * 180 / Math.PI).toFixed(1)})`));
      for (let i = 0; i < 90; i++) gira(1 / 60); pinta();
      return seg => { for (let i = Math.max(1, Math.round(seg * 2.6 / DT)); i > 0; i--) f.paso(DT); gira(seg); pinta(); };
    };
    const liquido = suelto(7, 7, .5, G[1]), vapor = suelto(3, 2, 1.4, G[2]); let t = 0; hielo(0); vaho(1.4);
    const EN = m === 'cel' ? [['Hielo', 'en orden'], ['Agua', 'sin orden'], ['Vapor', 'separadas']] : [['Hielo', 'moléculas en orden'], ['Agua', 'juntas, sin orden'], ['Vapor', 'muy separadas']];
    const lugar = e => { const i = Math.min(1, Math.floor(e.x)), u = e.x - i, [a, b] = [o.punto[i], o.punto[i + 1]]; return [mezcla(a[0], b[0], u), mezcla(a[1], b[1], u)]; };
    return {
      pinta(e) {
        const [x, y] = lugar(e), i = Math.round(e.x), q = 1 - rampa(Math.abs(e.x - i), .1, .34), D = Math.hypot(cx - x, cy - y), a = Math.atan2(cy - y, cx - x), b = Math.acos((R - 15) / D), P = (px, py, r, g) => `${r1(px + r * Math.cos(g))} ${r1(py + r * Math.sin(g))}`, w = Math.PI - b;
        pon(cono, { d: `M${P(x, y, 15, a + w)}L${P(cx, cy, R, a + w)}M${P(x, y, 15, a - w)}L${P(cx, cy, R, a - w)}` }); pon(chica, { cx: r1(x), cy: r1(y) });
        G.forEach((g, k) => { ver(g, k === i && q > .02); pon(g, { opacity: q.toFixed(2) }); }); pone(est, EN[i][0]); pone(d2, EN[i][1]); for (const n of [est, d2]) pon(n, { opacity: q.toFixed(2) });
      },
      corre(e, seg) { t += seg; vaho(t); const i = Math.round(e.x); (i ? i > 1 ? vapor : liquido : () => hielo(t))(seg); return true; },
      asas: [{ nombre: 'La lupa', r: 11, zona: { x: -34, y: -34, width: 68, height: 68, rx: 34 }, en: lugar, mueve: (e, x) => { const [a, b, c] = o.punto.map(p => p[0]), v = x < b ? (x - a) / (b - a) : 1 + (x - b) / (c - b); return { x: imana(clamp(v, 0, 2), [0, 1, 2], .2) }; }, suelta: e => ({ x: Math.round(e.x) }), pasa: (e, s) => ({ x: clamp(Math.round(e.x) + Math.sign(s), 0, 2) }), dicho: e => ['Hielo', 'Agua líquida', 'Vapor'][Math.round(e.x)] + ': H₂O' }]
    };
  },
  guion: { de: e => e.x, pone: x => ({ x }), pasos: [[0, 0, 2600], [1, 1500, 3200], [2, 1500, 3200], [0, 2200, 0]] }
};

/* ---------- Los siete ejemplos, de cerca en la tele ---------- */
const CERCA = { solidificacion: '30 4 184 142', evaporacion: '37 22 166 128', condensacion: '46 24 148 116', sublimacion: '66 2 174 141', deposicion: '40 6 160 140', licuefaccion: '52 -6 172 150' };
const raiz = document.documentElement, ejemplos = [...document.querySelectorAll('.phase-change-example > svg[data-tipo]')].filter(s => CERCA[s.dataset.tipo]).map(s => [s, s.getAttribute('viewBox')]);
const encuadra = () => { const tele = raiz.hasAttribute('data-proyeccion'); for (const [s, v] of ejemplos) s.setAttribute('viewBox', tele ? CERCA[s.dataset.tipo] : v); };
new MutationObserver(encuadra).observe(raiz, { attributes: true, attributeFilter: ['data-proyeccion'] }); encuadra();

arranca({ frasco: pieFrasco, trio, triangulo, lupa });
