/* El hielo que se derrite, con números. La física y el dibujo que comparten
   dos escenas de Química ECOEMS:
   - plato(svg): la viñeta «Fusión» de Estados de agregación, un cubo de
     3 cm que se derrite en un plato (la usa escenas-particulas.js).
   - punto(svg): «Punto de fusión» de Propiedades de la materia, un cubo de
     6 cm y uno de 3 cm, cada uno en su recipiente con un termómetro (la usa
     propiedades-escenas.js).
   Cada escena devuelve render(t), una función sin estado que dibuja el
   instante t: se puede pausar, mover la barra o saltar a un paso, y cada
   instante sale igual. La física se calcula una vez al cargar:
   - Calor del ambiente: Q̇ = h·A·(T_amb − T), con T_amb = 22 °C,
     h = 20 W/(m²·K) y A el área del hielo, que baja al derretirse.
   - Hielo: ρ = 0.917 g/cm³, c = 2.09 J/(g·K), L_f = 334 J/g. Agua:
     ρ = 1.000 g/cm³, c = 4.18 J/(g·K).
   - Forma: un prisma de planta cuadrada redondeada más una bola (suma de
     Minkowski), así que su volumen y su área tienen fórmula exacta.
     Primero crecen los radios de aristas y esquinas; luego el cubo se
     achica: la cara de arriba baja 1.6 veces lo que se meten los lados y
     la de abajo 0.8 veces (arriba llega aire tibio; abajo está el agua
     fría). El tiempo sale de dt = ρ·L_f·dV / (h·A·ΔT).
   - Agua: pesa lo que pesaba el hielo derretido. En el plato, la tensión
     superficial deja el charco de unos 3 mm; en el recipiente llena el
     fondo. Si el agua alcanza, el hielo flota con el 91.7 % adentro.
   Los colores salen de la paleta de las escenas (.escena) en
   quimica-material.css; el terracota sólo marca el termómetro en 0 °C. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const GRADO = Math.PI / 180;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, p) => a + (b - a) * p;
  const smooth = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
  const r2 = v => Math.round(v * 100) / 100;
  const decimal = (v, n = 1) => v.toFixed(n).replace('-', '−');

  function random(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function make(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
    if (parent) parent.appendChild(node);
    return node;
  }

  // Sólo toca el atributo si cambió.
  function set(node, attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      const valor = typeof v === 'number' ? String(r2(v)) : v;
      if (node.getAttribute(k) !== valor) node.setAttribute(k, valor);
    }
  }

  const ultimo = new WeakMap();
  function fade(node, value) {
    const v = Math.round(clamp(value) * 100) / 100;
    if (ultimo.get(node) === v) return;
    ultimo.set(node, v);
    node.setAttribute('opacity', v);
  }

  const trazo = (pts, cerrar = true) => (pts && pts.length
    ? 'M' + pts.map(p => `${r2(p[0])} ${r2(p[1])}`).join('L') + (cerrar ? 'Z' : '')
    : '');

  function texto(parent, x, y, contenido, cls, extra) {
    const node = make('text', { x, y, class: cls, ...(extra || {}) }, parent);
    node.textContent = contenido;
    return node;
  }

  function escribir(node, contenido) {
    if (node.textContent !== contenido) node.textContent = contenido;
  }

  // «3 h 05 min» o «42 min».
  function reloj(segundos) {
    const min = Math.round(segundos / 60);
    if (min < 60) return `${min} min`;
    return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
  }

  // Bisección para una función creciente: el x de [a, b] en que f(x) = 0.
  function resolver(f, a, b, vueltas = 56) {
    let lo = a, hi = b;
    for (let i = 0; i < vueltas; i += 1) {
      const m = (lo + hi) / 2;
      if (f(m) > 0) hi = m; else lo = m;
    }
    return (lo + hi) / 2;
  }

  /* ================= Física ================= */
  const FIS = { rhoI: .917, rhoW: 1, cI: 2.09, cW: 4.18, L: 334, Tamb: 22, h: 20e-4 };   // g/cm³, J/(g·K), J/g, °C, W/(cm²·K)
  const DENS = FIS.rhoI / FIS.rhoW;                        // fracción que se hunde al flotar
  const S_POR_CM = FIS.rhoI * FIS.L / (FIS.h * FIS.Tamb);  // segundos por cm de dV/A, a 0 °C

  /* El hielo: un prisma de planta cuadrada redondeada (lado recto c, radio
     de esquina q) y alto Lz, sumado a una bola de radio r. Así la planta
     tiene radio de esquina rp = q + r y el perfil, radio r. */
  function cuerpo(w, H, r, rp) {
    const c = Math.max(0, 2 * (w - rp)), q = Math.max(0, rp - r), Lz = Math.max(0, H - 2 * r);
    return { w, H, r, rp, c, q, Lz, aB: c * c + 4 * c * q + Math.PI * q * q, pB: 4 * c + 2 * Math.PI * q };
  }
  // Fórmula de Steiner: volumen y área de un cuerpo convexo sumado a una bola.
  const volumen = k => k.aB * k.Lz + (2 * k.aB + k.pB * k.Lz) * k.r
    + (Math.PI * k.pB / 2 + Math.PI * k.Lz) * k.r * k.r + 4 / 3 * Math.PI * k.r ** 3;
  const area = k => 2 * k.aB + k.pB * k.Lz + 2 * (Math.PI * k.pB / 2 + Math.PI * k.Lz) * k.r + 4 * Math.PI * k.r * k.r;

  // Volumen del hielo por debajo de la altura z (medida desde su base).
  function bajo(k, z) {
    const { r, Lz, aB: P, pB: Q } = k;
    const H = Lz + 2 * r;
    z = clamp(z, 0, H);
    if (r <= 1e-12) return P * z;
    const F = u => (u * Math.sqrt(Math.max(0, r * r - u * u)) + r * r * Math.asin(clamp(u / r, -1, 1))) / 2;
    const cap = zz => P * zz + Q * (F(zz - r) - F(-r)) + Math.PI * (r * zz * zz - zz ** 3 / 3);
    const vCap = cap(r), medio = P + Q * r + Math.PI * r * r;
    if (z <= r) return cap(z);
    if (z <= H - r) return vCap + medio * (z - r);
    return vCap + medio * Lz + (vCap - cap(H - z));
  }

  // Radio de esquina de la planta a la altura z (−1 si z cae fuera del hielo).
  function radioPlanta(k, z) {
    if (z < 0 || z > k.H) return -1;
    let rho = k.r;
    if (z < k.r) rho = Math.sqrt(Math.max(0, k.r * k.r - (k.r - z) ** 2));
    else if (z > k.H - k.r) rho = Math.sqrt(Math.max(0, k.r * k.r - (z - (k.H - k.r)) ** 2));
    return k.q + rho;
  }

  function dentro(k, u, v, z) {
    const R = radioPlanta(k, z);
    if (R < 0) return false;
    const du = Math.max(0, Math.abs(u) - k.c / 2), dv = Math.max(0, Math.abs(v) - k.c / 2);
    return Math.hypot(du, dv) <= R;
  }

  // Qué tan hondo queda la base de un hielo que flota (el 91.7 % de su volumen bajo el agua).
  const hundido = k => resolver(z => bajo(k, z) - DENS * volumen(k), 0, k.H, 48);

  /* La fusión de un cubo de lado a0, a 0 °C. x es lo que se han metido los
     lados, como fracción de medio lado. Se calcula una vez por tamaño. */
  const CAMINO = { kt: 1.6, kb: .8, r0: 1 / 75, rA: .22, xA: .05, kr: .25 };
  const fusiones = new Map();
  function fusion(a0) {
    if (fusiones.has(a0)) return fusiones.get(a0);
    const w0 = a0 / 2, kz = CAMINO.kt + CAMINO.kb, xFin = 2 / kz;
    function forma(x) {
      x = clamp(x, 0, xFin);
      const d = x * w0, w = w0 - d, H = Math.max(0, a0 - kz * d);
      const meta = CAMINO.r0 * a0 + CAMINO.rA * w0 * (1 - Math.exp(-x / CAMINO.xA)) + CAMINO.kr * w0 * x;
      const rp = Math.max(0, Math.min(w, meta));
      const r = Math.max(0, Math.min(meta, rp, .96 * H / 2));
      return { x, w, H, r, rp, db: CAMINO.kb * d, k: cuerpo(w, H, r, rp) };
    }
    const N = 2400;
    const xs = new Float64Array(N + 1), ts = new Float64Array(N + 1);
    const Vs = new Float64Array(N + 1), As = new Float64Array(N + 1);
    for (let i = 0; i <= N; i += 1) {
      const f = forma(xFin * i / N);
      xs[i] = f.x;
      Vs[i] = i === N ? 0 : volumen(f.k);
      As[i] = area(f.k);
      ts[i] = i ? ts[i - 1] + S_POR_CM * (Vs[i - 1] - Vs[i]) / ((As[i - 1] + As[i]) / 2) : 0;
    }
    // Índice i con arr[i] ≤ v < arr[i + 1] (arr creciente) y lo que avanza entre los dos.
    function lugar(arr, v, decrece) {
      let lo = 0, hi = N;
      const antes = decrece ? (a, b) => a >= b : (a, b) => a <= b;
      if (!antes(arr[0], v)) return { i: 0, u: 0 };
      if (antes(arr[N], v)) return { i: N - 1, u: 1 };
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (antes(arr[m], v)) lo = m; else hi = m;
      }
      return { i: lo, u: (v - arr[lo]) / (arr[lo + 1] - arr[lo]) };
    }
    const T = ts[N];
    const F = {
      a0, w0, xFin, N, xs, ts, Vs, As, T, V0: Vs[0], A0: As[0], forma,
      lugar: t => lugar(ts, clamp(t, 0, T)),
      xEn: t => { const { i, u } = lugar(ts, clamp(t, 0, T)); return mix(xs[i], xs[i + 1], u); },
      tConVolumen: V => { const { i, u } = lugar(Vs, V, true); return mix(ts[i], ts[i + 1], u); },
      tEnX: x => { const { i, u } = lugar(xs, clamp(x, 0, xFin)); return mix(ts[i], ts[i + 1], u); }
    };
    fusiones.set(a0, F);
    return F;
  }
  const leer = (arr, { i, u }) => mix(arr[i], arr[Math.min(i + 1, arr.length - 1)], u);

  /* El agua en un plato plano: el charco rodea la huella del cubo y crece
     hacia afuera (ℓ), cada vez más redondo; su alto sube hasta hMax según se
     extiende. Con λ ≥ 0.71·c0 el charco siempre contiene la huella. */
  function aguaEnPlato(F, charco) {
    const r0 = CAMINO.r0 * F.a0, c0 = F.a0 - 2 * r0;
    const cP = l => c0 * Math.exp(-l / charco.lambda);
    const Ap = l => { const c = cP(l), rr = r0 + l; return c * c + 4 * c * rr + Math.PI * rr * rr; };
    const hp = l => charco.hMax * (1 - Math.exp(-l / charco.lc));
    const n = F.N + 1;
    const L = new Float64Array(n), Hp = new Float64Array(n), Zf = new Float64Array(n), Flota = new Uint8Array(n);
    let antes = 0;
    for (let i = 0; i < n; i += 1) {
      const f = F.forma(F.xs[i]);
      const V = F.Vs[i], Vw = DENS * (F.V0 - V);
      const sub = V > 0 ? hundido(f.k) : 0;
      let l = resolver(ll => Ap(ll) * hp(ll) - (V > 0 ? bajo(f.k, hp(ll)) : 0) - Vw, 0, 40);
      const flota = V > 0 && hp(l) > sub;
      if (flota) l = resolver(ll => Ap(ll) * hp(ll) - DENS * F.V0, 0, 40);
      l = Math.max(l, antes);
      antes = l;
      L[i] = l; Hp[i] = hp(l); Zf[i] = flota ? hp(l) - sub : 0; Flota[i] = flota ? 1 : 0;
    }
    return { r0, c0, cP, Ap, hp, L, Hp, Zf, Flota };
  }

  /* El agua en un recipiente de paredes rectas (radio Rd): llena el fondo. */
  const recipientes = new Map();
  function aguaEnRecipiente(F, Rd) {
    const clave = `${F.a0} ${Rd}`;
    if (recipientes.has(clave)) return recipientes.get(clave);
    const Ad = Math.PI * Rd * Rd, n = F.N + 1;
    const Nivel = new Float64Array(n), Zf = new Float64Array(n), Flota = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) {
      const f = F.forma(F.xs[i]);
      const V = F.Vs[i], Vw = DENS * (F.V0 - V);
      const sub = V > 0 ? hundido(f.k) : 0;
      let h = resolver(hh => Ad * hh - (V > 0 ? bajo(f.k, hh) : 0) - Vw, 0, 60);
      const flota = V > 0 && h > sub;
      if (flota) h = DENS * F.V0 / Ad;
      Nivel[i] = h; Zf[i] = flota ? h - sub : 0; Flota[i] = flota ? 1 : 0;
    }
    const W = { Ad, Nivel, Zf, Flota };
    recipientes.set(clave, W);
    return W;
  }

  /* Burbujas de aire del centro turbio, en coordenadas del material (z desde
     la base original). Cada una se suelta cuando la superficie la alcanza. */
  function burbujasDe(F, semilla, n) {
    const rnd = random(semilla), a0 = F.a0, lista = [];
    const cu = .24 * a0, z0 = .2 * a0, z1 = .6 * a0, zc = (z0 + z1) / 2;
    while (lista.length < n) {
      const u = (rnd() * 2 - 1) * cu, v = (rnd() * 2 - 1) * cu, z = mix(z0, z1, rnd());
      if (Math.hypot(u / cu, v / cu, (z - zc) / (zc - z0)) > 1.05) continue;
      lista.push({ u, v, z, r: mix(.04, .085, rnd()) });
    }
    lista.forEach(b => {
      const sigue = x => { const f = F.forma(x); return dentro(f.k, b.u, b.v, b.z - f.db); };
      let lo = 0, hi = F.xFin;
      for (let i = 0; i < 44; i += 1) { const m = (lo + hi) / 2; if (sigue(m)) lo = m; else hi = m; }
      b.x = (lo + hi) / 2;
      b.t = F.tEnX(b.x);          // segundos de fusión en que se suelta
    });
    return lista;
  }

  /* Gotas que escurren: una por cada pedazo igual de hielo derretido.
     Van a su velocidad de verdad, no en cámara rápida. */
  function gotasDe(F, semilla, n) {
    const rnd = random(semilla), lista = [];
    for (let k = 0; k < n; k += 1) {
      const V = F.V0 * (1 - (k + .5) / n * .9);
      const cara = rnd() < .6 ? 0 : 1;
      lista.push({ t: F.tConVolumen(V), cara, lam: cara === 0 ? mix(-.5, .8, rnd()) : mix(-.8, .3, rnd()) });
    }
    return lista;
  }
  const GOTA_CM_S = 1.6;          // cm/s: lo que baja una gota por una cara de hielo

  /* ================= Dibujo ================= */
  // Proyección paralela: x a lo ancho, y hacia el fondo, z hacia arriba; phi es la inclinación de la vista.
  function camara(S, phi, ox, oy) {
    const sp = Math.sin(phi), cp = Math.cos(phi);
    return { S, sp, cp, ox, oy, P: (X, Y, Z) => [ox + S * X, oy - S * (Z * cp + Y * sp)] };
  }
  function enMundo(pose, u, v, z) {
    const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw);
    return [pose.X + u * c - v * s, pose.Y + u * s + v * c, pose.Z + z];
  }
  // La normal de la planta con ángulo a mira hacia ti si su componente Y (hacia el fondo) es negativa.
  const miraHaciaTi = (pose, a) => Math.sin(a + pose.yaw);

  function casco(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const abajo = [], arriba = [];
    for (const q of p) {
      while (abajo.length >= 2 && cruz(abajo[abajo.length - 2], abajo[abajo.length - 1], q) <= 0) abajo.pop();
      abajo.push(q);
    }
    for (let i = p.length - 1; i >= 0; i -= 1) {
      const q = p[i];
      while (arriba.length >= 2 && cruz(arriba[arriba.length - 2], arriba[arriba.length - 1], q) <= 0) arriba.pop();
      arriba.push(q);
    }
    abajo.pop(); arriba.pop();
    return abajo.concat(arriba);
  }

  // Contorno de la planta: cuadrado de lado c con esquinas de radio q. Puntos [u, v, ángulo de la normal].
  function planta(c, q, n = 6) {
    const h = c / 2, pts = [];
    [[h, h], [-h, h], [-h, -h], [h, -h]].forEach(([cu, cv], j) => {
      for (let i = 0; i <= n; i += 1) {
        const a = (j * 90 + 90 * i / n) * GRADO;
        pts.push([cu + q * Math.cos(a), cv + q * Math.sin(a), a]);
      }
    });
    return pts;
  }

  // Silueta: la proyección del prisma (cascarón de sus dos plantas) más un disco de radio r.
  function silueta(cam, pose, k) {
    const P = (u, v, z) => cam.P(...enMundo(pose, u, v, z));
    const base = planta(k.c, k.q, 5);
    const pts = [];
    for (const z of [k.r, k.H - k.r]) for (const [u, v] of base) pts.push(P(u, v, z));
    let borde = casco(pts);
    const R = cam.S * k.r;
    if (R > .03) {
      const mas = [];
      for (const [x, y] of borde) for (let i = 0; i < 16; i += 1) mas.push([x + R * Math.cos(i / 16 * TAU), y + R * Math.sin(i / 16 * TAU)]);
      borde = casco(mas);
    }
    return borde;
  }

  // Las partes planas de las caras que se ven: la de arriba, la del frente y la del lado derecho.
  function caras(cam, pose, k) {
    const P = (u, v, z) => cam.P(...enMundo(pose, u, v, z));
    const h = k.c / 2, z0 = k.r, z1 = k.H - k.r;
    const hay = k.c > 1e-3 && k.Lz > 1e-3;
    return {
      arriba: k.c + k.q > 1e-3 ? planta(k.c, k.q, 6).map(([u, v]) => P(u, v, k.H)) : [],
      frente: hay ? [P(-h, -k.w, z0), P(h, -k.w, z0), P(h, -k.w, z1), P(-h, -k.w, z1)] : [],
      lado: hay ? [P(k.w, -h, z0), P(k.w, h, z0), P(k.w, h, z1), P(k.w, -h, z1)] : []
    };
  }

  // Tramo continuo de puntos marcados (la parte de una curva cerrada que mira hacia ti).
  function corrida(pts, marca) {
    const n = pts.length;
    let inicio = -1;
    for (let i = 0; i < n; i += 1) if (marca[i] && !marca[(i - 1 + n) % n]) { inicio = i; break; }
    if (inicio < 0) return marca.every(Boolean) ? pts.slice() : [];
    const salida = [];
    for (let j = 0; j < n && marca[(inicio + j) % n]; j += 1) salida.push(pts[(inicio + j) % n]);
    return salida;
  }

  // El brillo húmedo: la cresta de la arista de arriba, en la mitad que mira hacia ti.
  function crestaArriba(cam, pose, k) {
    const s2 = Math.SQRT1_2, base = planta(k.c, k.q, 8);
    const pts = base.map(([u, v, a]) => cam.P(...enMundo(pose,
      u + k.r * s2 * Math.cos(a), v + k.r * s2 * Math.sin(a), k.H - k.r + k.r * s2)));
    return corrida(pts, base.map(([, , a]) => miraHaciaTi(pose, a) < -.2));
  }
  // La arista vertical del frente: la línea de su cresta.
  function crestaEsquina(cam, pose, k) {
    if (k.Lz < 1e-3) return [];
    const a = 1.5 * Math.PI - pose.yaw;
    const u = k.c / 2 + k.rp * Math.cos(a), v = -k.c / 2 + k.rp * Math.sin(a);
    return [cam.P(...enMundo(pose, u, v, k.r + k.Lz * .1)), cam.P(...enMundo(pose, u, v, k.H - k.r - k.Lz * .1))];
  }
  // La orilla del agua sobre el hielo: la mitad de la sección a la altura zl que mira hacia ti.
  function lineaAgua(cam, pose, k, zl) {
    const R = radioPlanta(k, zl);
    if (R < 0) return null;
    const base = planta(k.c, R, 8);
    const pts = base.map(([u, v]) => cam.P(...enMundo(pose, u, v, zl)));
    const linea = corrida(pts, base.map(([, , a]) => miraHaciaTi(pose, a) <= 0));
    return linea.length > 1 ? linea : null;
  }

  function elipse(cx, cy, rx, ry, n = 56) {
    return Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * TAU), cy + ry * Math.sin(i / n * TAU)]);
  }

  // Un punto de la cara del frente (0) o del lado (1), a la altura z; lam va de −1 a 1 a lo ancho.
  function puntoEnCara(k, cara, lam, z) {
    const h = k.c / 2, s = lam * (h + k.rp * .6);
    const fondo = Math.abs(s) <= h ? k.w : h + Math.sqrt(Math.max(0, k.rp * k.rp - (Math.abs(s) - h) ** 2));
    return cara === 0 ? [s, -fondo, z] : [fondo, s, z];
  }

  function nucleoDe(k, db, a0) {
    const cu = .27 * a0, z0 = .17 * a0, z1 = .63 * a0, cr = .12 * a0;
    const lo = Math.max(z0, db), hi = Math.min(z1, db + k.H);
    const hu = Math.min(cu, k.w);
    if (hi - lo < .02 * a0 || hu < .01 * a0) return null;
    const H = hi - lo, r = Math.min(cr, hu, H / 2);
    return { k: cuerpo(hu, H, r, Math.min(hu, cr * 1.4)), z: lo - db };
  }

  let folio = 0;
  function defsComunes(svg, nube) {
    const defs = make('defs', {}, svg);
    const id = `hielo${folio += 1}`;
    const grad = make('linearGradient', { id: `${id}-cuerpo`, x1: 0, y1: 0, x2: 1, y2: .3 }, defs);
    make('stop', { offset: 0, class: 'hielo__tono-luz' }, grad);
    make('stop', { offset: .5, class: 'hielo__tono-medio' }, grad);
    make('stop', { offset: 1, class: 'hielo__tono-sombra' }, grad);
    const filtro = make('filter', { id: `${id}-nube`, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    make('feGaussianBlur', { stdDeviation: nube }, filtro);
    return { defs, grad: `${id}-cuerpo`, nube: `${id}-nube` };
  }

  /* Dibujo de un hielo: cuerpo translúcido, centro turbio con burbujas,
     caras, brillo húmedo, gotas y la orilla del agua. */
  function dibujoHielo(capa, comunes, opc) {
    const id = `hielo${folio += 1}`;
    const recorte = make('path', {}, make('clipPath', { id: `${id}-r` }, comunes.defs));
    const recorteAgua = make('path', {}, make('clipPath', { id: `${id}-a` }, comunes.defs));
    const g = make('g', { class: 'hielo' }, capa);
    const cuerpoN = make('path', { class: 'hielo__cuerpo', fill: `url(#${comunes.grad})` }, g);
    const interior = make('g', { 'clip-path': `url(#${id}-r)` }, g);
    const nube = make('path', { class: 'hielo__nucleo', filter: `url(#${comunes.nube})` }, interior);
    const burbujas = opc.burbujas.map(() => make('circle', { class: 'hielo__burbuja', r: 0 }, interior));
    const arriba = make('path', { class: 'hielo__arriba' }, g);
    const frente = make('path', { class: 'hielo__frente' }, g);
    const lado = make('path', { class: 'hielo__lado' }, g);
    const escarcha = make('path', { class: 'hielo__escarcha', opacity: 0 }, g);
    const sumergido = make('path', { class: 'hielo__sumergido', 'clip-path': `url(#${id}-a)` }, g);
    const borde = make('path', { class: 'hielo__borde' }, g);
    const brillo = make('path', { class: 'hielo__brillo' }, g);
    const esquina = make('path', { class: 'hielo__brillo hielo__brillo--fino' }, g);
    const menisco = make('path', { class: 'hielo__menisco' }, g);
    const gotas = Array.from({ length: opc.maxGotas || 6 }, () => {
      const gg = make('g', { class: 'hielo__gota', opacity: 0 }, g);
      return {
        g: gg,
        rastro: make('path', { class: 'hielo__gota-rastro' }, gg),
        cuerpo: make('ellipse', { class: 'hielo__gota-cuerpo', rx: 0, ry: 0 }, gg),
        luz: make('circle', { class: 'hielo__gota-luz', r: 0 }, gg)
      };
    });
    const sueltas = opc.burbujas.map(() => make('circle', { class: 'hielo__burbuja-suelta', r: 0 }, capa));
    const cam = opc.cam;

    function vaciar() {
      [cuerpoN, recorte, nube, arriba, frente, lado, escarcha, sumergido, borde, brillo, esquina, menisco]
        .forEach(n => set(n, { d: '' }));
      burbujas.forEach(b => set(b, { r: 0 }));
      gotas.forEach(gt => fade(gt.g, 0));
    }

    /* est: { k, pose, db, nivel (Z del agua o null), mojado, seco, ahora (s en pantalla),
       sDe (segundos de fusión → segundos en pantalla) } */
    function dibujar(est) {
      const k = est && est.k;
      if (!k || k.H * cam.S < .25) {
        vaciar();
        sueltasDibujar(est, null);
        return;
      }
      const { pose } = est;
      const sil = silueta(cam, pose, k);
      const dSil = trazo(sil);
      set(cuerpoN, { d: dSil });
      set(recorte, { d: dSil });
      set(borde, { d: dSil });

      const nu = nucleoDe(k, est.db, opc.a0);
      set(nube, { d: nu ? trazo(silueta(cam, { ...pose, Z: pose.Z + nu.z }, nu.k)) : '' });

      const cs = caras(cam, pose, k);
      set(arriba, { d: trazo(cs.arriba) });
      set(frente, { d: trazo(cs.frente) });
      set(lado, { d: trazo(cs.lado) });

      set(escarcha, { d: est.seco > .01 ? dSil : '' });
      fade(escarcha, est.seco || 0);

      const grande = clamp(k.H * cam.S / 5);
      set(brillo, { d: trazo(crestaArriba(cam, pose, k), false) });
      fade(brillo, mix(.3, .95, est.mojado) * grande);
      set(esquina, { d: trazo(crestaEsquina(cam, pose, k), false) });
      fade(esquina, mix(.15, .7, est.mojado) * clamp(k.Lz * cam.S / 6));

      // Agua: la orilla sobre el hielo y lo que queda bajo el agua.
      const zl = est.nivel == null ? -1 : est.nivel - pose.Z;
      const linea = zl > .002 && zl < k.H ? lineaAgua(cam, pose, k, zl) : null;
      if (linea) {
        const a = linea[0], b = linea[linea.length - 1];
        set(menisco, { d: trazo(linea, false) });
        set(recorteAgua, { d: trazo([...linea, [b[0], b[1] + 400], [a[0], a[1] + 400]]) });
        set(sumergido, { d: dSil });
      } else {
        set(menisco, { d: '' });
        set(sumergido, { d: '' });
      }

      // Burbujas que siguen adentro; las de atrás se ven más tenues.
      opc.burbujas.forEach((b, i) => {
        const z = b.z - est.db;
        if (est.ahora < est.sDe(b.t) && dentro(k, b.u, b.v, z)) {
          const [x, y] = cam.P(...enMundo(pose, b.u, b.v, z));
          set(burbujas[i], { cx: x, cy: y, r: b.r * cam.S });
          fade(burbujas[i], mix(1, .45, clamp((b.v + .25 * opc.a0) / (.5 * opc.a0))));
        } else set(burbujas[i], { r: 0 });
      });
      sueltasDibujar(est, k);

      // Gotas: bajan por la cara desde la arista de arriba hasta el agua o la base.
      const alto = k.Lz * cam.S;
      const activas = [];
      if (alto > 3 && est.gotas) {
        const fin = Math.max(k.r, zl + .03);
        const tope = k.H - k.r;
        const largo = tope - fin;
        for (const e of est.gotas) {
          if (activas.length >= gotas.length) break;
          const s0 = est.sDe(e.t);
          if (est.ahora < s0 || largo < .08) continue;
          const d = GOTA_CM_S * (est.ahora - s0);
          const sobra = d - largo;
          if (sobra > GOTA_CM_S * .2) continue;
          activas.push({ e, d: Math.min(d, largo), op: sobra > 0 ? 1 - sobra / (GOTA_CM_S * .2) : clamp(d / (GOTA_CM_S * .08)), tope });
        }
      }
      gotas.forEach((gt, i) => {
        const a = activas[i];
        if (!a) { fade(gt.g, 0); return; }
        const z = a.tope - a.d;
        const [x, y] = cam.P(...enMundo(pose, ...puntoEnCara(k, a.e.cara, a.e.lam, z)));
        const [x0, y0] = cam.P(...enMundo(pose, ...puntoEnCara(k, a.e.cara, a.e.lam, a.tope)));
        const rx = .085 * cam.S, ry = .125 * cam.S;
        set(gt.cuerpo, { cx: x, cy: y, rx, ry });
        set(gt.luz, { cx: x - rx * .35, cy: y - ry * .35, r: rx * .42 });
        set(gt.rastro, { d: `M${r2(x0)} ${r2(y0)}L${r2(x)} ${r2(y - ry * .8)}` });
        fade(gt.g, a.op * mix(.4, 1, est.mojado));
      });
    }

    // Burbujas que se acaban de soltar: suben un poco y se deshacen en la superficie.
    function sueltasDibujar(est, k) {
      opc.burbujas.forEach((b, i) => {
        const p = est ? (est.ahora - est.sDe(b.t)) / .55 : -1;
        if (!k || p < 0 || p >= 1) { set(sueltas[i], { r: 0 }); return; }
        const z = b.z - est.db;
        const [x, y] = cam.P(...enMundo(est.pose, b.u, b.v, z));
        set(sueltas[i], { cx: x, cy: y - p * 3.5, r: b.r * cam.S * (1 + .6 * p) });
        fade(sueltas[i], 1 - p);
      });
    }

    return { dibujar };
  }

  /* ================= Fusión: un cubo en un plato =================
     La viñeta de 240 × 150, del tamaño de las otras seis. El cubo de 3 cm
     ya está a 0 °C; el cuarto, a 22 °C. Cámara rápida ×600: cada segundo
     son 10 minutos y el reloj marca el tiempo de verdad. El plato y el piso
     se quedan; el hielo, el charco y el reloj se desvanecen al volver a
     empezar, como en las demás viñetas. */
  function plato(svg) {
    const A0 = 3;                                      // cm
    const CAMARA = 600;                                // cámara rápida
    // Un platito de 12 cm: el charco llega a 5.2 cm del centro y el hondo mide 5.4.
    // Así el plato cabe entre las orillas del piso, como los dibujos de las otras tarjetas.
    const PLATO = { rOut: 6, rHondo: 5.4, zHondo: .45, zBorde: .95, canto: .3 };
    const CHARCO = { hMax: .3, lc: .3, lambda: 2.5 };
    const YAW = -30 * GRADO;
    const PISO = 140.5;
    // Vista de cerca: 18 unidades por cm (el cubo ocupa un tercio del ancho). El plato
    // se apoya en el piso: su orilla de adelante queda 2.5 unidades arriba de la línea.
    const S = 18, PHI = 28 * GRADO;
    const OY = PISO - 2.5 + S * ((PLATO.zBorde - PLATO.canto) * Math.cos(PHI) - PLATO.rOut * Math.sin(PHI));
    const cam = camara(S, PHI, 120, OY);
    const F = fusion(A0);
    const W = aguaEnPlato(F, CHARCO);
    const burbujas = burbujasDe(F, 41, 14);
    const gotas = gotasDe(F, 7, 26);

    const ESPERA = 1.4, ENTRA = .8, SALE = 1.2, SOLO_AGUA = 20 * 60;
    const sFin = ESPERA + F.T / CAMARA;
    const duracion = sFin + SOLO_AGUA / CAMARA + SALE;
    const sDe = tFusion => ESPERA + tFusion / CAMARA;
    const tDe = s => Math.max(0, (s - ESPERA) * CAMARA);

    const comunes = defsComunes(svg, 1.3);
    const P = cam.P;
    const fijo = make('g', {}, svg);
    make('path', { class: 'escena__piso', d: `M14 ${PISO}H226` }, fijo);
    const anillo = (R, Z) => { const [cx, cy] = P(0, 0, Z); return elipse(cx, cy, cam.S * R, cam.S * R * cam.sp, 72); };
    make('path', { class: 'hielo__plato-canto', d: trazo(anillo(PLATO.rOut, PLATO.zBorde - PLATO.canto)) }, fijo);
    make('path', { class: 'hielo__plato', d: trazo(anillo(PLATO.rOut, PLATO.zBorde)) }, fijo);
    make('path', { class: 'hielo__plato-hondo', d: trazo(anillo(PLATO.rHondo, PLATO.zHondo)) }, fijo);
    texto(fijo, 14, 14, `cámara rápida ×${CAMARA}`, 'escena__etiqueta escena__etiqueta--chica');

    // Lo que cambia: el charco (su canto, su superficie y la luz en la orilla de atrás), el hielo y el reloj.
    const mov = make('g', {}, svg);
    const charcoCanto = make('path', { class: 'hielo__charco-canto' }, mov);
    const charcoSup = make('path', { class: 'hielo__charco' }, mov);
    const charcoOrilla = make('path', { class: 'hielo__charco-orilla' }, mov);
    const hielo = dibujoHielo(make('g', {}, mov), comunes, { cam, a0: A0, burbujas, maxGotas: 6 });
    const rotuloReloj = texto(mov, 226, 14, '0 min', 'hielo__reloj', { 'text-anchor': 'end' });

    const POSE0 = { X: 0, Y: 0, Z: 0, yaw: YAW };
    function charcoPuntos(l, Z) {
      const pose = { ...POSE0, Z };
      return planta(W.cP(l), W.r0 + l, 10).map(([u, v]) => P(...enMundo(pose, u, v, 0)));
    }
    // La orilla de atrás del charco, donde se refleja la luz.
    function charcoOrillaAtras(l, Z) {
      const base = planta(W.cP(l), W.r0 + l, 10);
      const pts = base.map(([u, v]) => P(...enMundo({ ...POSE0, Z }, u, v, 0)));
      return corrida(pts, base.map(([, , a]) => miraHaciaTi(POSE0, a) > .35));
    }

    function render(t) {
      t = clamp(t, 0, duracion);
      const tFus = tDe(t);
      fade(mov, Math.min(smooth(t / ENTRA), 1 - smooth((t - (duracion - SALE)) / SALE)));
      const lugar = F.lugar(tFus);
      const f = F.forma(leer(F.xs, lugar));
      const zf = leer(W.Zf, lugar), hp = leer(W.Hp, lugar), l = leer(W.L, lugar);
      const zAgua = PLATO.zHondo + hp;

      if (l > .005) {
        set(charcoCanto, { d: trazo(charcoPuntos(l, PLATO.zHondo)) });
        set(charcoSup, { d: trazo(charcoPuntos(l, zAgua)) });
        set(charcoOrilla, { d: trazo(charcoOrillaAtras(l, zAgua), false) });
        fade(charcoOrilla, clamp(l / .5));
      } else {
        [charcoCanto, charcoSup, charcoOrilla].forEach(n => set(n, { d: '' }));
      }

      const hay = tFus < F.T && f.k.H > 1e-3;
      const pose = { X: 0, Y: 0, Z: PLATO.zHondo + zf, yaw: YAW };
      hielo.dibujar(hay ? {
        k: f.k, pose, db: f.db, nivel: l > .005 ? zAgua : null, mojado: 1, seco: 0,
        ahora: t, sDe, gotas
      } : { ahora: t, sDe, pose, db: f.db });

      escribir(rotuloReloj, reloj(tFus));
    }

    // Fijo (movimiento reducido): a 42 % del tiempo, ya redondo y con su charco.
    return { render, duracion, quieto: sDe(F.T * .42), datos: { A0, CAMARA, PLATO, CHARCO, F, W, burbujas, cam, YAW } };
  }

  /* ================= Punto de fusión: mucho y poco hielo =================
     Un cubo de 6 cm y uno de 3 cm salen del congelador a −12 °C, cada uno
     en su recipiente, con un termómetro que entra por un agujero en el
     centro del hielo. Cámara rápida ×900: cada segundo son 15 minutos. La
     escena se reproduce una vez: empieza quieta, con los cubos escarchados,
     y termina 45 minutos después de que se acaba el hielo grande. */
  function punto(svg) {
    const OX = 312;                                     // el centro entre los dos termómetros
    const cam = camara(16, 22 * GRADO, OX, 252);
    const YAW = -30 * GRADO;
    const CAMARA = 900;
    const T0 = -12;                                     // °C, recién sacados del congelador
    const FONDO = .3;                                   // grueso del fondo del recipiente (cm)
    // Escala del termómetro: −12 °C queda arriba del cubo grande; 0 °C, en zCero.
    const TERMO = { rb: .3, rs: .22, rh: .34, sobreFondo: .15, zTope: 12.2, zCero: 8.58, kz: .14 };
    const zBulbo = FONDO + TERMO.sobreFondo + TERMO.rb; // centro del bulbo
    const zDeT = T => TERMO.zCero + T * TERMO.kz;

    const comunes = defsComunes(svg, 1.5);
    const todo = make('g', {}, svg);
    const P = cam.P;

    const muestras = [
      { a0: 6, X: -8.4, Rd: 4.8, Hd: 4, nombre: 'mucho hielo', semilla: 3 },
      { a0: 3, X: 8.4, Rd: 2.4, Hd: 2, nombre: 'poco hielo', semilla: 11 }
    ].map(m => {
      const F = fusion(m.a0);
      const W = aguaEnRecipiente(F, m.Rd);
      const masa = FIS.rhoI * F.V0;
      const tauHielo = masa * FIS.cI / (FIS.h * F.A0);
      const tCal = tauHielo * Math.log((FIS.Tamb - T0) / FIS.Tamb);
      const tFin = tCal + F.T;
      const hFinal = DENS * F.V0 / W.Ad;
      const aAgua = 2 * W.Ad + 2 * Math.PI * m.Rd * hFinal;
      const tauAgua = masa * FIS.cW / (FIS.h * aAgua);
      return { ...m, F, W, masa, tauHielo, tCal, tFin, hFinal, aAgua, tauAgua,
        burbujas: burbujasDe(F, 29 + m.semilla, 16), gotas: gotasDe(F, 5 + m.semilla, 24) };
    });
    const [grande, chico] = muestras;

    const ESPERA = 1.6, DESPUES = 45 * 60;
    const sDeReal = tau => ESPERA + tau / CAMARA;
    const tDe = s => Math.max(0, (s - ESPERA) * CAMARA);
    const duracion = sDeReal(grande.tFin + DESPUES);

    function temperatura(m, tau) {
      if (tau < m.tCal) return FIS.Tamb - (FIS.Tamb - T0) * Math.exp(-tau / m.tauHielo);
      if (tau < m.tFin) return 0;
      return FIS.Tamb - FIS.Tamb * Math.exp(-(tau - m.tFin) / m.tauAgua);
    }

    // Sombras en la mesa, recipiente (atrás), termómetro (abajo), agua, hielo, termómetro (arriba), recipiente (adelante).
    muestras.forEach(m => {
      const [cx, cy] = P(m.X, 0, 0);
      const ro = m.Rd + .2;
      make('ellipse', { class: 'hielo__sombra', cx: cx + 3, cy: cy + 1.5, rx: cam.S * (ro + .5), ry: cam.S * (ro + .5) * cam.sp }, todo);
    });
    muestras.forEach(m => {
      const ro = m.Rd + .2;
      const [cx, cyB] = P(m.X, 0, 0), [, cyR] = P(m.X, 0, FONDO + m.Hd), [, cyF] = P(m.X, 0, FONDO);
      const rx = cam.S * ro, ry = rx * cam.sp, rxi = cam.S * m.Rd, ryi = rxi * cam.sp;
      // Cuerpo de vidrio: el contorno de afuera, de la boca al fondo.
      const contorno = [...elipse(cx, cyR, rx, ry, 64).filter(p => p[1] <= cyR + 1e-6),
        ...elipse(cx, cyB, rx, ry, 64).filter(p => p[1] >= cyB - 1e-6)];
      m.nodos = {};
      m.nodos.vidrio = make('path', { class: 'hielo__vidrio', d: trazo(casco(contorno)) }, todo);
      make('path', { class: 'hielo__vidrio-fondo', d: trazo(elipse(cx, cyF, rxi, ryi, 64)) }, todo);
      make('path', { class: 'hielo__vidrio-boca', d: trazo(elipse(cx, cyR, rxi, ryi, 64)) }, todo);
      m.geo = { cx, cyR, cyF, cyB, rx, ry, rxi, ryi };
    });
    muestras.forEach(m => {
      const g = make('g', {}, todo);
      m.nodos.tuboAbajo = make('path', { class: 'hielo__termo-tubo' }, g);
      m.nodos.colAbajo = make('rect', { class: 'hielo__termo-columna', width: 0, height: 0 }, g);
      m.nodos.bulbo = make('circle', { class: 'hielo__termo-bulbo' }, g);
    });
    muestras.forEach(m => {
      m.nodos.agua = make('path', { class: 'hielo__agua' }, todo);
      m.nodos.aguaSup = make('path', { class: 'hielo__agua-sup' }, todo);
    });
    muestras.forEach(m => {
      m.hielo = dibujoHielo(make('g', {}, todo), comunes, { cam, a0: m.a0, burbujas: m.burbujas, maxGotas: 6 });
      m.nodos.agujero = make('ellipse', { class: 'hielo__agujero', rx: 0, ry: 0 }, todo);
    });
    muestras.forEach(m => {
      m.nodos.tuboArriba = make('path', { class: 'hielo__termo-tubo' }, todo);
      m.nodos.colArriba = make('rect', { class: 'hielo__termo-columna', width: 0, height: 0 }, todo);
      m.nodos.lectura = texto(todo, m.geo.cx, P(m.X, 0, TERMO.zTope)[1] - 9, '−12 °C', 'hielo__lectura', { 'text-anchor': 'middle' });
    });
    muestras.forEach(m => {
      const { cx, cyR, cyB, rx, ry } = m.geo;
      const frente = [...elipse(cx, cyR, rx, ry, 64).filter(p => p[1] >= cyR - 1e-6).sort((a, b) => a[0] - b[0])];
      const pie = [...elipse(cx, cyB, rx, ry, 64).filter(p => p[1] >= cyB - 1e-6).sort((a, b) => a[0] - b[0])];
      make('path', { class: 'hielo__vidrio-frente', d: `${trazo(frente, false)}M${r2(cx - rx)} ${r2(cyR)}V${r2(cyB)}M${r2(cx + rx)} ${r2(cyR)}V${r2(cyB)}${trazo(pie, false)}` }, todo);
      make('path', { class: 'hielo__vidrio-reflejo', d: `M${r2(cx - rx * .78)} ${r2(cyR + ry * .9)}V${r2(cyB + ry * .55)}` }, todo);
    });

    // Línea del 0 °C, de un termómetro al otro.
    const y0 = P(0, 0, zDeT(0))[1];
    const xa = grande.geo.cx + cam.S * TERMO.rs + 6, xb = chico.geo.cx - cam.S * TERMO.rs - 6;
    make('path', { class: 'hielo__guia', d: `M${r2(xa)} ${r2(y0)}H${r2(xb)}` }, todo);
    texto(todo, (xa + xb) / 2, y0 - 7, '0 °C', 'hielo__texto', { 'text-anchor': 'middle' });

    // Los nombres van a la misma altura, debajo del recipiente más hondo.
    const yRot = Math.max(...muestras.map(m => P(m.X, -(m.Rd + .2), 0)[1])) + 22;
    // Cada rótulo en versión larga (pantalla ancha) y corta (celular y tele); el CSS elige.
    const doble = (x, y, largo, corto, extra) => [
      texto(todo, x, y, largo, 'hielo__texto hielo__largo', { 'text-anchor': 'middle', ...(extra || {}) }),
      texto(todo, x, y, corto, 'hielo__texto hielo__corto', { 'text-anchor': 'middle', ...(extra || {}) })
    ];
    muestras.forEach(m => {
      doble(m.geo.cx, yRot, `${m.nombre} · cubo de ${m.a0} cm`, `${m.nombre} · ${m.a0} cm`);
      m.nodos.fin = doble(m.geo.cx, yRot + 26, '', '', { opacity: 0 });
    });
    texto(todo, 16, 24, `cámara rápida ×${CAMARA} · 1 s = ${CAMARA / 60} min`, 'hielo__texto hielo__texto--chico');
    const rotuloReloj = texto(todo, 584, 26, '0 min', 'hielo__reloj', { 'text-anchor': 'end' });

    // Tubo de vidrio entre dos alturas (Z), con la punta redonda si es la de arriba.
    function tubo(m, z0, z1, punta) {
      if (z1 - z0 < .01) return '';
      const x = m.geo.cx, a = cam.S * TERMO.rs;
      const yb = P(m.X, 0, z0)[1], yt = P(m.X, 0, z1)[1];
      if (!punta) return `M${r2(x - a)} ${r2(yb)}V${r2(yt)}H${r2(x + a)}V${r2(yb)}Z`;
      return `M${r2(x - a)} ${r2(yb)}V${r2(yt + a)}A${r2(a)} ${r2(a)} 0 0 1 ${r2(x + a)} ${r2(yt + a)}V${r2(yb)}Z`;
    }
    function columna(node, m, z0, z1) {
      const x = m.geo.cx, w = 2.2;
      if (z1 - z0 < .005) { set(node, { width: 0, height: 0 }); return; }
      const yb = P(m.X, 0, z0)[1], yt = P(m.X, 0, z1)[1];
      set(node, { x: x - w / 2, y: yt, width: w, height: yb - yt });
    }

    function estadoDe(m, tau) {
      const tFus = tau - m.tCal;
      if (tFus < 0) {
        const f = m.F.forma(0);
        return { f, zf: 0, nivel: 0, hay: true, tFus };
      }
      const lugar = m.F.lugar(tFus);
      const f = m.F.forma(leer(m.F.xs, lugar));
      return { f, zf: leer(m.W.Zf, lugar), nivel: leer(m.W.Nivel, lugar), hay: tFus < m.F.T && f.k.H > 1e-3, tFus };
    }

    function render(t) {
      t = clamp(t, 0, duracion);
      const tau = tDe(t);
      muestras.forEach(m => {
        const e = estadoDe(m, tau);
        const T = temperatura(m, tau);
        const clave = tau >= m.tCal && tau < m.tFin;
        const nivel = FONDO + e.nivel;
        const pose = { X: m.X, Y: 0, Z: FONDO + e.zf, yaw: YAW };
        const zTopeHielo = e.hay ? pose.Z + e.f.k.H : -1;
        const corte = Math.max(zTopeHielo, e.nivel > .005 ? nivel : zBulbo + TERMO.rb, zBulbo);

        // Termómetro, la parte que queda dentro del hielo o del agua.
        set(m.nodos.tuboAbajo, { d: tubo(m, zBulbo, corte, false) });
        columna(m.nodos.colAbajo, m, zBulbo, Math.min(zDeT(T), corte));
        const [bx, by] = P(m.X, 0, zBulbo);
        set(m.nodos.bulbo, { cx: bx, cy: by, r: cam.S * TERMO.rb });
        [m.nodos.colAbajo, m.nodos.bulbo, m.nodos.colArriba, m.nodos.lectura].forEach(n => n.classList.toggle('is-key', clave));

        // Agua del recipiente.
        if (e.nivel > .005) {
          const { cx, cyF, rxi, ryi } = m.geo;
          const [, cyS] = P(m.X, 0, nivel);
          const cuerpoAgua = [...elipse(cx, cyS, rxi, ryi, 64).filter(p => p[1] <= cyS + 1e-6),
            ...elipse(cx, cyF, rxi, ryi, 64).filter(p => p[1] >= cyF - 1e-6)];
          set(m.nodos.agua, { d: trazo(casco(cuerpoAgua)) });
          set(m.nodos.aguaSup, { d: trazo(elipse(cx, cyS, rxi, ryi, 64)) });
        } else {
          set(m.nodos.agua, { d: '' });
          set(m.nodos.aguaSup, { d: '' });
        }

        // Hielo: escarcha mientras está bajo cero; mojado desde que llega a 0 °C.
        // La escarcha del congelador se va mientras el hielo se acerca a 0 °C.
        const seco = e.tFus < 0 ? .5 * (1 - smooth((tau - .4 * m.tCal) / (.6 * m.tCal))) : 0;
        m.hielo.dibujar(e.hay ? {
          k: e.f.k, pose, db: e.f.db, nivel: e.nivel > .005 ? nivel : null,
          mojado: e.tFus < 0 ? 0 : 1, seco, ahora: t, sDe: tf => sDeReal(m.tCal + tf), gotas: m.gotas
        } : { ahora: t, sDe: tf => sDeReal(m.tCal + tf), pose, db: e.f.db });

        // El agujero por donde entra el termómetro y la parte de arriba del termómetro.
        if (e.hay) {
          const [hx, hy] = P(m.X, 0, zTopeHielo);
          set(m.nodos.agujero, { cx: hx, cy: hy, rx: cam.S * TERMO.rh, ry: cam.S * TERMO.rh * cam.sp });
        } else set(m.nodos.agujero, { rx: 0, ry: 0 });
        set(m.nodos.tuboArriba, { d: tubo(m, corte, TERMO.zTope, true) });
        columna(m.nodos.colArriba, m, corte, zDeT(T));
        escribir(m.nodos.lectura, `${Math.round(T)} °C`.replace('-', '−'));

        const termino = tau >= m.tFin;
        escribir(m.nodos.fin[0], `sin hielo a las ${reloj(m.tFin)}`);
        escribir(m.nodos.fin[1], `sin hielo: ${reloj(m.tFin)}`);
        m.nodos.fin.forEach(n => fade(n, termino ? smooth((tau - m.tFin) / (CAMARA * .35)) : 0));
      });
      escribir(rotuloReloj, reloj(tau));
    }

    // Los pasos: un rótulo corto para la lista y la frase que se anuncia al elegirlo.
    const tFlotaChico = chico.tCal + chico.F.ts[chico.W.Flota.indexOf(1)];
    const pasos = [
      { t: 0, corto: 'a −12 °C', texto: 'Dos cubos recién sacados del congelador, a −12 °C: uno de 6 cm y uno de 3 cm.' },
      { t: ESPERA, corto: 'suben a 0 °C', texto: `Se calientan hasta 0 °C: el chico tarda ${decimal(chico.tCal / 60, 1)} min y el grande ${decimal(grande.tCal / 60, 1)} min.` },
      { t: sDeReal(grande.tCal), corto: 'se derriten a 0 °C', texto: 'A 0 °C empiezan a derretirse. Mientras quede hielo, los dos termómetros marcan 0 °C.' },
      { t: sDeReal(tFlotaChico), corto: 'el chico flota', texto: 'Cuando hay agua suficiente, el pedazo flota y sube por su termómetro; el nivel del agua ya no sube. Al grande le pasa a la mitad de su tiempo.' },
      { t: sDeReal(chico.tFin), corto: 'sin hielo el chico', texto: `El chico se acaba a las ${reloj(chico.tFin)}. Sin hielo, su agua se calienta hacia los 22 °C del cuarto, cada vez más despacio.` },
      { t: sDeReal(grande.tFin), corto: 'sin hielo el grande', texto: `El grande se acaba a las ${reloj(grande.tFin)}: tarda el doble. Los dos se derritieron a 0 °C.` }
    ];

    // Fijo (movimiento reducido): 25 minutos después de que se acaba el chico; el grande sigue en 0 °C.
    return {
      render, duracion, pasos, reloj: s => reloj(tDe(s)), quieto: sDeReal(chico.tFin + 25 * 60),
      datos: { CAMARA, T0, FONDO, TERMO, zBulbo, ESPERA, DESPUES, muestras: muestras.map(m => ({ ...m, hielo: null, nodos: null })) }
    };
  }

  window.TercialHielo = {
    plato,
    punto,
    // Para revisar los números desde fuera (la física no depende del dibujo).
    fisica: { FIS, DENS, CAMINO, fusion, aguaEnPlato, aguaEnRecipiente, bajo, volumen, area, hundido, radioPlanta }
  };
})();
