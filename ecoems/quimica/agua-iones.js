/* agua-iones.js — el agua de cerca, con sus iones y con el H⁺ que pasa de una molécula a otra. Sólo calcula; quien dibuja es la pieza.
   Lo estrena «Ácidos, bases y neutralización».

   Discos que chocan (Lennard-Jones en 2D: entre ellos sólo empujan; el agua sí se pega a los iones), con los mismos tamaños de
   «Disoluciones», en una caja cuyas paredes quedan fuera de la ventana. Todo se da y se regresa en ångströms; por dentro se cuenta en σ,
   lo que mide una molécula de agua.

   El H⁺ no anda solo: siempre va en una molécula de agua (H₃O⁺). Para avanzar, su molécula gira hasta apuntarle a la de junto y se lo
   pasa. Si la de junto es un OH⁻, las dos quedan como agua.

     caldo({ ancho, alto, techo, semilla, iones, muro, guion }) → { sigue(t, U), ve(), corre(seg), empieza(), … }
       iones   [clase, x, y, …], con clase 'cl', 'na', 'oh', 'h3o' o 'hcl';
       guion   [paso 0, paso 1, …]: lo que hace cada paso, con las órdenes de «manda». */
const SG = 2.476, ANG = 52.25 * Math.PI / 180, OH = .96, HCL = 1.27, TAM = [1, .714, 1.286], DT = .0061, TAU = 2 * Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, suave = u => u * u * (3 - 2 * u), entre = (t, a, b) => clamp((t - a) / (b - a), 0, 1), vuelta = a => a - TAU * Math.round(a / TAU);
function azar(semilla) { let s = semilla >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function caldo({ ancho, alto, techo = 0, semilla = 1, iones = [], muro = false, guion = [], pasos = 5, giro = 10, salto = .28, jala = 12, tope = 1.28, largo = 12 }) {
  const W = ancho / SG, L = alto / SG, M = 1.15, x0 = -M, x1 = W + M, y0 = -M - techo / SG, y1 = L + M, xm = W / 2;
  const normal = z => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(TAU * z());
  let z = azar(semilla); const S = [];   // [x, y, clase]
  const IONES = iones.map(([k, x, y]) => ({ k, x: x / SG, y: y / SG }));
  IONES.forEach(p => S.push([p.x, p.y, p.k === 'na' ? 1 : p.k === 'cl' || p.k === 'hcl' ? 2 : 0]));
  const nx = Math.round((x1 - x0 - .3) / 1.1), ny = Math.round((y1 - y0 - .3) / 1.095), dx = (x1 - x0 - .3) / nx, dy = (y1 - y0 - .3) / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + .15 + (i + (j & 1 ? .72 : .28)) * dx, y = y0 + .15 + (j + .5) * dy; if (muro && Math.abs(x - xm) < .42) continue; if (S.every((q, k) => k >= IONES.length || Math.hypot(q[0] - x, q[1] - y) > (1 + TAM[q[2]]) / 2 * .93)) S.push([x, y, 0]); }
  const N = S.length, F = () => new Float64Array(N), x = F(), y = F(), vx = F(), vy = F(), fx = F(), fy = F(), A = F(), abre = F(), q = new Uint8Array(N), vivo = new Uint8Array(N).fill(1), carga = new Int8Array(N), V = new Int32Array(N * 60);
  let nv = 0, reloj = 0, cuadros = 0, debe = 0, H = [], lazos = [], metas = new Map(), sube = new Map(), hitos = [], agenda = [], sale = new Map(), atado = new Map(), libres = false, yaT = 0, yaU = [];
  S.forEach(([a, b, k], i) => { x[i] = a; y[i] = b; q[i] = k; A[i] = TAU * z(); vx[i] = .5 * normal(z); vy[i] = .5 * normal(z); });
  IONES.forEach((p, i) => { carga[i] = { cl: -1, na: 1, oh: -1, h3o: 1, hcl: 0 }[p.k]; if (p.k === 'h3o' || p.k === 'hcl') H.push({ id: i, en: i, fase: p.k === 'hcl' ? 'atado' : 'libre', ang: TAU * z(), va: -1, t0: 0, sigue: .2 + .5 * z(), antes: [], cl: p.k === 'hcl' ? i : -1, k: p.k === 'hcl' ? 0 : 1 }); });
  const esOH = i => q[i] === 0 && carga[i] < 0, lejos = (i, j) => Math.hypot(x[i] - x[j], y[i] - y[j]), cierra = () => muro && hitoMuro === null;
  let hitoMuro = null; const finMuro = () => hitoMuro === null ? 99 : y1 - (y1 - y0 + 1) * suave(entre(reloj - hitoMuro, 0, 1.6));   // hasta dónde llega la pared, mientras se levanta

  function vecinos() { nv = 0; for (let i = 0; i < N; i++) { if (!vivo[i]) continue; for (let j = i + 1; j < N; j++) { if (!vivo[j]) continue; const a = x[i] - x[j]; if (a > 3.4 || a < -3.4) continue; const b = y[i] - y[j], r = a * a + b * b; if (r < (q[i] || q[j] || (carga[i] && carga[j]) ? 11.5 : 2.6)) { V[nv++] = i; V[nv++] = j; } } } }
  function fuerzas() {
    fx.fill(0); fy.fill(0);
    for (let k = 0; k < nv; k += 2) {
      const i = V[k], j = V[k + 1], s = (TAM[q[i]] + TAM[q[j]]) / 2, a = x[i] - x[j], b = y[i] - y[j], d2 = a * a + b * b, r = d2 / (s * s), dos = carga[i] && carga[j], ion = q[i] || q[j]; let f = 0;
      if (r < (!dos && ion ? 6.25 : 1.26)) { const u = 1 / Math.max(r, .62), w = u * u * u; f = 24 * (ion && !dos ? 1.3 : 1) * u * (2 * w * w - w) / (s * s); }
      if (dos && d2 < 10.2 && !junta(i, j)) { const d = Math.sqrt(d2) || 1; f += (carga[i] === carga[j] ? 2.4 : 1.5) * (1 - d / 3.2) / d; }   // con agua de por medio, los iones no se juntan
      fx[i] += f * a; fy[i] += f * b; fx[j] -= f * a; fy[j] -= f * b;
    }
    const yf = muro ? finMuro() : -99;
    for (let i = 0; i < N; i++) {
      if (!vivo[i]) continue; const d = .55 * TAM[q[i]] + .2;
      if (x[i] - x0 < d) fx[i] += 46 * (d - x[i] + x0); if (x1 - x[i] < d) fx[i] -= 46 * (d - x1 + x[i]); if (y[i] - y0 < d) fy[i] += 46 * (d - y[i] + y0); if (y1 - y[i] < d) fy[i] -= 46 * (d - y1 + y[i]);
      if (yf > y0 - 1) { const g = .5 * TAM[q[i]] + .12, a = x[i] - xm, b = Math.max(0, y[i] - yf), r = Math.hypot(a, b) || .01; if (r < g) { const f = 90 * (g - r) / r; fx[i] += f * (Math.abs(a) < .01 ? (i & 1 ? .01 : -.01) : a); fy[i] += f * b; } }
      if (carga[i] && y[i] > -.2) {   // los iones no se salen de la ventana
        const g = .5 * TAM[q[i]] + .18; if (x[i] < g) fx[i] += 16 * (g - x[i]); if (x[i] > W - g) fx[i] -= 16 * (x[i] - W + g); if (y[i] < g && y[i] > .05 - g) fy[i] += 16 * (g - y[i]); if (y[i] > L - g) fy[i] -= 16 * (y[i] - L + g);
      }
      const m = metas.get(i); if (m) { const a = m[0] - x[i], b = m[1] - y[i], r = Math.hypot(a, b) || 1, f = Math.min(m[2] * r, m[3]); fx[i] += f * a / r - 1.2 * vx[i]; fy[i] += f * b / r - 1.2 * vy[i]; }
      const e = sube.get(i); if (e) { if (reloj > e[2]) sube.delete(i); else { fx[i] += e[0]; fy[i] += e[1]; } }
    }
    for (const [i, j, d0, k] of lazos) { const a = x[i] - x[j], b = y[i] - y[j], r = Math.hypot(a, b) || 1, f = k * (d0 - r) / r; fx[i] += f * a; fy[i] += f * b; fx[j] -= f * a; fy[j] -= f * b; }
    for (const h of H) if (h.va >= 0) { const i = h.en, j = h.va, a = x[i] - x[j], b = y[i] - y[j], r = Math.hypot(a, b) || 1, d0 = q[i] ? 1.2 : 1.06, f = 34 * (d0 - r) / r; fx[i] += f * a; fy[i] += f * b; fx[j] -= f * a; fy[j] -= f * b; }
  }
  const junta = (i, j) => lazos.some(l => (l[0] === i && l[1] === j) || (l[0] === j && l[1] === i)) || H.some(h => h.va >= 0 && ((h.en === i && h.va === j) || (h.en === j && h.va === i)));
  function paso() {
    let K = 0, n = 0;
    for (let i = 0; i < N; i++) if (vivo[i]) { vx[i] += fx[i] * DT / 2; vy[i] += fy[i] * DT / 2; x[i] += vx[i] * DT; y[i] += vy[i] * DT; }
    fuerzas();
    for (let i = 0; i < N; i++) if (vivo[i]) { vx[i] += fx[i] * DT / 2; vy[i] += fy[i] * DT / 2; const v = vx[i] * vx[i] + vy[i] * vy[i]; if (v > 30) { const c = Math.sqrt(30 / v); vx[i] *= c; vy[i] *= c; } K += Math.min(v, 30); n++; }
    const l = Math.sqrt(clamp(1 + DT / .3 * (.5 / Math.max(K / (2 * Math.max(n, 1)), 1e-4) - 1), .9, 1.1)); for (let i = 0; i < N; i++) if (vivo[i]) { vx[i] *= l; vy[i] *= l; }
  }
  // Cada molécula gira hasta acomodarse: el oxígeno hacia el Na⁺ y hacia el H⁺ de otra; un hidrógeno hacia el Cl⁻, el OH⁻ o el oxígeno de junto.
  const tq = F(), ocupa = new Uint8Array(N);
  function gira(seg) {
    tq.fill(0); ocupa.fill(0); for (const h of H) if (h.va >= 0) { if (!q[h.en]) ocupa[h.en] = 1; ocupa[h.va] = 1; }
    const une = (i, a, b, j) => {
      const h = Math.atan2(b, a), c = q[j] === 1 || (carga[j] > 0 && !q[j]) ? 1 : carga[j] < 0 ? -1 : 0;
      if (c > 0) tq[i] += 5 * Math.sin(h + Math.PI - A[i]); else if (c < 0) tq[i] += 5 * (Math.cos(h - A[i] - ANG) > Math.cos(h - A[i] + ANG) ? Math.sin(h - A[i] - ANG) : Math.sin(h - A[i] + ANG));
      else for (const u of [ANG, -ANG]) { const hx = OH * Math.cos(A[i] + u), hy = OH * Math.sin(A[i] + u), ex = hx - a, ey = hy - b, l = Math.hypot(ex, ey); if (l < 1.62 && l > .01) tq[i] += 5.5 * (hx * ey - hy * ex) * (1.62 - l) / l; }
    };
    for (let k = 0; k < nv; k += 2) { const i = V[k], j = V[k + 1], a = (x[j] - x[i]) * SG, b = (y[j] - y[i]) * SG; if (a * a + b * b > 17.6) continue; if (!q[i]) une(i, a, b, j); if (!q[j]) une(j, -a, -b, i); }
    for (let i = 0; i < N; i++) { if (!ocupa[i]) A[i] += clamp(tq[i], -7, 7) * (carga[i] && !q[i] ? .4 : 1) * seg + .2 * (i & 1 ? 1 : -1) * seg; abre[i] += ((carga[i] > 0 && !q[i] ? 1 : 0) - abre[i]) * (1 - Math.exp(-7 * seg)); }
  }

  /* ---------- El H⁺ ---------- */
  const dentro = j => x[j] > .5 && x[j] < W - .5 && y[j] > .5 && y[j] < L - .5;
  function escoge(h) {
    const i = h.en; let m = -1, mejor = -1e9;
    for (let j = 0; j < N; j++) {
      if (j === i || !vivo[j] || q[j] || carga[j] > 0 || H.some(o => o.va === j)) continue; if (esOH(j) && !libres) continue; const d = lejos(i, j); if (d > (q[i] ? 1.75 : 1.5) || !dentro(j)) continue; if (muro && finMuro() > Math.min(y[i], y[j]) - .4 && (x[i] - xm) * (x[j] - xm) < 0) continue;
      let s = -1.4 * Math.abs(d - 1.1) - (h.antes.includes(j) ? 2.2 : 0);
      if (esOH(j)) s += 9; else if (libres && h.meta >= 0) s += 1.9 * (lejos(i, h.meta) - lejos(j, h.meta)); else { for (const o of H) if (o !== h && o.fase !== 'agua') s -= .9 / Math.max(.4, lejos(j, o.en)); if (h.cl >= 0) s += .5 * Math.min(3, lejos(j, h.cl)); s += .25 * ((j * .618 + reloj) % 1); }
      if (s > mejor) { mejor = s; m = j; }
    }
    return m;
  }
  const acerca = (i, meta, seg) => { const d = vuelta(meta - A[i]); A[i] += clamp(d * 9, -giro, giro) * seg; return Math.abs(vuelta(meta - A[i])); };
  function protones(seg) {
    if (libres) for (const h of H) if (h.fase === 'libre' || h.fase === 'gira') { let m = -1, d = 99; for (let j = 0; j < N; j++) if (esOH(j) && !H.some(o => o !== h && o.fase !== 'agua' && o.meta === j && lejos(o.en, j) < lejos(h.en, j))) { const r = lejos(h.en, j); if (r < d) { d = r; m = j; } } h.meta = m; if (m >= 0 && d > 1.4) { const a = (x[h.en] - x[m]) / d, b = (y[h.en] - y[m]) / d; const f = jala * (1 + .5 * Math.max(0, reloj - h.libre - 3)); sube.set(m, [f * a, f * b, reloj + .05]); } }
    for (const h of H) {
      const i = h.en, j = h.va;
      if (h.fase === 'libre') { h.ang = A[i] + Math.PI; if (reloj >= h.sigue && h.anda !== false) { const m = escoge(h); if (m >= 0) { h.va = m; h.fase = 'gira'; h.t0 = reloj; } else h.sigue = reloj + .12; } }
      else if (h.fase === 'suelta') { const m = escoge(h); if (m >= 0) { h.va = m; h.fase = 'gira'; h.t0 = reloj; } }
      else if (h.fase === 'gira') {
        if (lejos(i, j) > 2.1 || !vivo[j]) { h.va = -1; h.fase = q[i] ? 'suelta' : 'libre'; h.sigue = reloj + .1; continue; }
        const dir = Math.atan2(y[j] - y[i], x[j] - x[i]); let falta; if (q[i]) { const d = vuelta(dir - h.ang); h.ang += clamp(d * 9, -giro, giro) * seg; falta = Math.abs(vuelta(dir - h.ang)); } else { falta = acerca(i, dir - Math.PI, seg); h.ang = A[i] + Math.PI; }
        falta = Math.max(falta, acerca(j, esOH(j) ? dir + Math.PI + ANG : dir, seg)); if ((falta < .16 && lejos(i, j) < (q[i] ? 1.42 : tope)) || reloj - h.t0 > 1.6) { h.fase = 'salta'; h.t0 = reloj; }
      } else if (h.fase === 'salta') {
        const dir = Math.atan2(y[j] - y[i], x[j] - x[i]); h.ang = dir; if (!q[i]) acerca(i, dir - Math.PI, seg); acerca(j, esOH(j) ? dir + Math.PI + ANG : dir, seg); h.u = entre(reloj - h.t0, 0, salto); if (q[i]) h.k = Math.max(h.k, h.u);
        if (h.u >= 1) {
          const oh = esOH(j); if (q[i]) carga[i] = -1; else carga[i] = 0; h.antes = [i, ...h.antes].slice(0, 3); h.en = j; h.va = -1; h.u = 0; h.k = 1; h.ang = dir + Math.PI;
          if (oh) { carga[j] = 0; h.fase = 'agua'; h.fin = reloj; sale.set(j, reloj); } else { carga[j] = 1; h.fase = 'libre'; A[j] = dir; h.sigue = reloj + (libres ? .08 : .35 + .7 * ((h.id * .382 + reloj * .7) % 1)); }
          vecinos();
        }
      }
    }
  }
  const evaporan = new Map();
  function cuadro() {
    reloj += 1 / 60; while (agenda.length && agenda[0][0] <= reloj) agenda.shift()[1](); if (cuadros++ % 2 === 0) vecinos(); for (let k = 0; k < pasos; k++) paso(); gira(1 / 60); protones(1 / 60);
    for (const [i, e] of evaporan) { const u = reloj - e[0]; if (u > 0) { if (vivo[i]) { vivo[i] = 0; e[1] = x[i]; e[2] = y[i]; vecinos(); } x[i] = e[1] + e[3] * u; y[i] = e[2] - 1.1 * u - 2.4 * u * u; A[i] += e[4] / 60; } }
  }
  /* ---------- Lo que se le manda ---------- */
  const manda = {
    en: (t, f) => { agenda.push([reloj + t, f]); agenda.sort((a, b) => a[0] - b[0]); },
    va: (i, a, b, k = 3, tope = 5) => metas.set(i, [a / SG, b / SG, k, tope]), deja: i => metas.delete(i),
    suelta: i => { const h = H.find(o => o.id === i); if (h && h.fase === 'atado') { metas.delete(i); h.fase = 'suelta'; } },
    une: (i, j, d, k = 60) => { lazos.push([i, j, d / SG, k]); atado.set(i, null); atado.set(j, null); }, separa: (i, f = 3.2, dura = .9) => { const L2 = lazos.filter(l => l[0] === i || l[1] === i); let a = 0, b = 0; for (const [p, r] of L2) { const o = p === i ? r : p; a += x[i] - x[o]; b += y[i] - y[o]; } const r = Math.hypot(a, b) || 1; lazos = lazos.filter(l => !L2.includes(l)); L2.forEach(l => { atado.set(l[0], reloj); atado.set(l[1], reloj); }); metas.delete(i); sube.set(i, [f * a / r, f * b / r, reloj + dura]); },
    abre: () => { hitoMuro = reloj; libres = true; for (const h of H) { h.sigue = Math.min(h.sigue, reloj + .9); h.libre = reloj; } }, evapora: (i, t, z2) => evaporan.set(i, [reloj + t, 0, 0, .9 * (z2() - .5), 3 * (z2() - .5)]), aguas: () => Array.from({ length: N }, (_, i) => i).filter(i => !q[i] && vivo[i] && !carga[i]), lugar: i => [x[i] * SG, y[i] * SG], iones: k => IONES.map((p, i) => [p.k, i]).filter(([c]) => c === k).map(([, i]) => i), azar: () => azar(semilla + 7)
  };
  const ARR = [x, y, vx, vy, A, abre, q, vivo, carga]; let foto;
  vecinos(); fuerzas(); const fijos = IONES.map((p, i) => [i, p.x, p.y]); for (const [i, a, b] of fijos) metas.set(i, [a, b, 30, 40]); for (let k = 0; k < 500; k++) { if (k % 10 === 0) vecinos(); paso(); } for (let k = 0; k < 50; k++) gira(1 / 60); metas.clear();
  foto = { a: ARR.map(a => a.slice()), h: JSON.stringify(H) };
  const reinicia = () => { ARR.forEach((a, i) => a.set(foto.a[i])); H = JSON.parse(foto.h); lazos = []; metas = new Map(); sube = new Map(); sale = new Map(); atado = new Map(); evaporan.clear(); hitos = []; agenda = []; hitoMuro = null; libres = false; reloj = 0; cuadros = 0; debe = 0; vecinos(); fuerzas(); if (guion.antes) guion.antes(manda); };
  reinicia();
  const corre = seg => { const fin = reloj + seg; while (reloj < fin - .008) cuadro(); };
  const avanza = seg => { debe += seg; while (debe > 1 / 60) { debe -= 1 / 60; cuadro(); } }, empieza = () => { const f = guion[hitos.length]; hitos.push(reloj); if (f) f(manda); };
  return {
    N, corre, reinicia, avanza,
    empieza, paso: () => hitos.length, lleva: i => reloj - hitos[i], reloj: () => reloj,
    // Lleva el agua a la hora t. U: cuánto lleva cada paso que ya empezó. Si no es la hora que sigue, se cuenta otra vez desde el
    // principio, sin los ratos en que ya no pasa nada; con fin, hasta el final.
    sigue(t, U = [], fin = false) {
      const n = U.length, dt = t - yaT, v = hitos.length; if (fin && v === n && !dt) return;
      const otra = fin || n < v || dt < 0 || dt > .6 || U.some((u, k) => k < v ? Math.abs(u - yaU[k] - dt) > .3 : u > dt + .3); yaT = t; yaU = [...U];
      if (otra) { reinicia(); corre(clamp(n ? t - U[0] : t, 0, 1)); for (let k = 0; k < n; k++) { empieza(); corre(fin || U[k] > 90 ? largo : Math.min(k < n - 1 ? U[k] - U[k + 1] : U[k], largo)); } }
      else { let r = dt; for (let k = v; k < n; k++) { const a = clamp(r - U[k], 0, r); avanza(a); r -= a; empieza(); } avanza(r); }
    },
    // Dónde está cada cosa, en Å: [oxígenos], [hidrógenos], [x, y, cuánto se ve su signo] de los sodios y los cloros, [x, y, x del H, y del H, cuánto de azul, cuánto se ve su signo] de los OH⁻ y [x, y, cuánto de terracota, cuánto se ve] de los H⁺
    ve() {
      const O = [], Hs = [], Na = [], Cl = [], Ohs = [], P = [], h1 = (i, a) => [(x[i] * SG) + OH * Math.cos(a), (y[i] * SG) + OH * Math.sin(a)];
      for (const h of H) { const i = h.en; if (h.fase === 'agua') { P.push([...h1(i, A[i] - ANG), 1, 1 - suave(entre(reloj - h.fin, .1, 1))]); continue; } const r0 = (q[i] ? HCL : OH), a = h.fase === 'salta' || q[i] ? h.ang : A[i] + Math.PI, px = x[i] * SG + r0 * Math.cos(a), py = y[i] * SG + r0 * Math.sin(a); if (h.fase === 'salta') { const j = h.va, qx = x[j] * SG - OH * Math.cos(h.ang), qy = y[j] * SG - OH * Math.sin(h.ang), u = suave(h.u || 0); P.push([px + (qx - px) * u, py + (qy - py) * u, h.k, 1]); } else P.push([px, py, h.k, 1]); }
      const suelto = i => { const s = atado.get(i); return s === undefined ? 1 : s === null ? 0 : suave(entre(reloj - s, 0, .8)); };   // el NaOH entra junto: sus dos signos salen al separarse
      for (let i = 0; i < N; i++) {
        const X = x[i] * SG, Y = y[i] * SG, va = evaporan.get(i), a = va && !vivo[i] ? 1 - entre(reloj - va[0], .25, .9) : 1; if (a <= 0) continue;
        if (q[i] === 1) { Na.push([X, Y, suelto(i)]); continue; } if (q[i] === 2) { const h = H.find(o => o.cl === i); Cl.push([X, Y, !h || h.en !== i ? 1 : h.fase === 'salta' ? suave(h.u || 0) : 0]); continue; }
        O.push([X, Y, a]); const g = ANG + (Math.PI / 3 - ANG) * abre[i]; Hs.push([...h1(i, A[i] + g), a]); if (!esOH(i)) Hs.push([...h1(i, A[i] - g), a]);
        if (esOH(i)) { const s = suelto(i); Ohs.push([X, Y, ...h1(i, A[i] + g), .45 + .55 * s, s]); } else if (sale.has(i)) { const k = 1 - suave(entre(reloj - sale.get(i), .1, 1)); if (k > 0) Ohs.push([X, Y, ...h1(i, A[i] + g), k, k]); }
      }
      return { O, H: Hs, Na, Cl, OH: Ohs, P, muro: muro ? finMuro() * SG : null };
    },
    mide: () => ({ x, y, q, vivo, carga, H, N, V, SG })
  };
}
