/* frasco.js — partículas que se atraen y chocan (Lennard-Jones en 2D). Nadie las acomoda: el sólido, el líquido y el gas
   salen solos al cambiar la temperatura. Lo usan las piezas de «Estados de agregación» (piezas-estados.js).
   Unidades: el tamaño de una partícula vale 1; su energía de unión vale 1. La tapa (H) se puede mover: es el émbolo. */
export function frasco({ cols = 8, filas = 7, W = 19, H = 21, semilla = 7, peso = [.17, .03], T: T0 = .06 } = {}) {
  let s = semilla >>> 0; const azar = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normal = () => Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(2 * Math.PI * azar());
  const N = cols * filas, a = 1.115, F64 = () => new Float64Array(N), x = F64(), y = F64(), vx = F64(), vy = F64(), fx = F64(), fy = F64(), c6 = F64(), s6 = F64(), vec = new Uint8Array(N);
  const RC = 2.5, RC2 = RC * RC, i6 = RC ** -6, FC = 24 * (2 * i6 * i6 - i6) / RC;   // la fuerza llega a cero en RC, sin brinco
  // Con tan pocas partículas, el peso real no se notaría. Se exagera en el líquido, para que tenga su superficie plana, y
  // casi se quita en el gas, para que llene el frasco parejo: así se ven los dos en un frasco de verdad.
  const pesa = T => { const k = Math.max(0, Math.min(1, (T - .46) / .3)); return peso[0] + (peso[1] - peso[0]) * k * k * (3 - 2 * k); };
  const e = { N, W, H, x, y, vx, vy, T: T0, pide: T0, t: 0 };
  function acomoda(T = T0) {
    const x0 = (W - (cols - .5) * a) / 2;
    for (let i = 0; i < N; i++) { const c = i % cols, f = (i / cols) | 0; x[i] = x0 + (c + (f % 2) * .5) * a; y[i] = .86 + f * a * .866; vx[i] = normal() * Math.sqrt(T); vy[i] = normal() * Math.sqrt(T); }
    e.T = e.pide = T; e.t = 0; fuerzas();
  }
  // Repartidas parejo en todo el frasco: así empieza un gas.
  function reparte(T = 1.4) {
    const c = Math.ceil(Math.sqrt(N * W / e.H)), f = Math.ceil(N / c);
    for (let i = 0; i < N; i++) { x[i] = (i % c + .5) * W / c + normal() * .12; y[i] = (((i / c) | 0) + .5) * e.H / f + normal() * .12; vx[i] = normal() * Math.sqrt(T); vy[i] = normal() * Math.sqrt(T); }
    e.T = e.pide = T; e.t = 0; fuerzas();
  }
  // piso, paredes y tapa: empujan de cerca; el piso además atrae un poco, por eso el líquido lo cubre
  const pared = (d, piso) => { if (d > 2.5) return 0; const k = 1 / Math.max(d, .45), k3 = k * k * k; return piso ? 2.6 * (1.2 * k3 * k3 * k3 * k - k3 * k) * .9 : (d < 1 ? 1.4 * k3 * k3 * k3 * k - 1.4 : 0); };
  function fuerzas() {
    fx.fill(0); fy.fill(-pesa(e.pide));
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) { const dx = x[i] - x[j]; if (dx > RC || dx < -RC) continue; const dy = y[i] - y[j], r2 = dx * dx + dy * dy; if (r2 >= RC2) continue;
        const q = 1 / Math.max(r2, .6), q6 = q * q * q, F = 24 * q * (2 * q6 * q6 - q6) - FC * Math.sqrt(q); fx[i] += F * dx; fy[i] += F * dy; fx[j] -= F * dx; fy[j] -= F * dy; }
      fy[i] += pared(y[i], peso[0] > 0) - pared(e.H - y[i], false); fx[i] += pared(x[i], false) - pared(W - x[i], false);
    }
  }
  function paso(dt) {
    for (let i = 0; i < N; i++) { vx[i] += fx[i] * dt / 2; vy[i] += fy[i] * dt / 2; x[i] += vx[i] * dt; y[i] += vy[i] * dt; }
    fuerzas(); let K = 0, m = 0; for (let i = 0; i < N; i++) { vx[i] += fx[i] * dt / 2; vy[i] += fy[i] * dt / 2; m += vx[i]; } m /= N;   // sin deriva: el bloque no resbala por el piso
    for (let i = 0; i < N; i++) { vx[i] -= m; K += vx[i] * vx[i] + vy[i] * vy[i]; }
    const T = K / (2 * N), l = Math.sqrt(Math.max(.9, Math.min(1.1, 1 + dt / .35 * (e.pide / Math.max(T, 1e-4) - 1)))); for (let i = 0; i < N; i++) { vx[i] *= l; vy[i] *= l; } e.T = T * l * l; e.t += dt;
  }
  // Lo que se ve, medido: cuántas tienen vecinas pegadas y qué tan ordenadas están
  function mide() {
    vec.fill(0); c6.fill(0); s6.fill(0);
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = x[j] - x[i], dy = y[j] - y[i], r2 = dx * dx + dy * dy; if (r2 > 1.5 * 1.5) continue; vec[i]++; vec[j]++; const t = 6 * Math.atan2(dy, dx), c = Math.cos(t), q = Math.sin(t); c6[i] += c; s6[i] += q; c6[j] += c; s6[j] += q; }
    let juntas = 0, orden = 0, n = 0; for (let i = 0; i < N; i++) { if (vec[i] >= 2) juntas++; if (vec[i] >= 4) { orden += Math.hypot(c6[i], s6[i]) / vec[i]; n++; } }
    return { juntas: juntas / N, orden: n ? orden / n : 0, densas: n / N };
  }
  acomoda(); return Object.assign(e, { paso, mide, acomoda, reparte });
}
