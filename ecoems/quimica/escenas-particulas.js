/* Escenas de Química ECOEMS: estados de agregación, fusión del hielo,
   reacción química, disolución, clasificación de la materia y viñetas de los
   cambios de estado.
   Cada escena es un objeto { update(dt), still() }. update avanza la escena
   dt segundos y la dibuja; still dibuja un fotograma fijo que resume el
   proceso (movimiento reducido). El reloj compartido sólo avanza las escenas
   visibles y se detiene con la pestaña oculta.
   Los átomos y moléculas no llevan contorno: el SVG base hereda
   stroke: currentColor y aquí se anula en cada figura. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const mix = (a, b, p) => a + (b - a) * p;
  const smooth = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
  const round = value => Math.round(value * 100) / 100;

  function random(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function make(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
    if (parent) parent.appendChild(node);
    return node;
  }

  /* Choques entre discos. restitution = 1 es elástico (gas); valores bajos
     dejan a las partículas en contacto (líquido). fixed marca discos que no
     se mueven (sólido, cristal, moléculas que se están congelando). */
  function collide(particles, restitution) {
    for (let i = 0; i < particles.length; i += 1) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j += 1) {
        const b = particles[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const min = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min || (a.fixed && b.fixed)) continue;
        const d = Math.sqrt(d2) || .01;
        const nx = dx / d, ny = dy / d;
        const overlap = min - d;
        const wa = a.fixed ? 0 : b.fixed ? 1 : .5;
        const wb = 1 - wa;
        a.x -= nx * overlap * wa; a.y -= ny * overlap * wa;
        b.x += nx * overlap * wb; b.y += ny * overlap * wb;
        const approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (approach < 0) {
          const impulse = -(1 + restitution) * approach;
          a.vx -= nx * impulse * wa; a.vy -= ny * impulse * wa;
          b.vx += nx * impulse * wb; b.vy += ny * impulse * wb;
        }
      }
    }
  }

  function walls(p, box, restitution) {
    if (p.x < box.left + p.r) { p.x = box.left + p.r; p.vx = Math.abs(p.vx) * restitution; }
    if (p.x > box.right - p.r) { p.x = box.right - p.r; p.vx = -Math.abs(p.vx) * restitution; }
    if (p.y < box.top + p.r) { p.y = box.top + p.r; p.vy = Math.abs(p.vy) * restitution; }
    if (p.y > box.bottom - p.r) { p.y = box.bottom - p.r; p.vy = -Math.abs(p.vy) * restitution; }
  }

  /* Líquido: las partículas se quedan en el fondo, se tocan y se deslizan
     unas sobre otras, sin salirse. Lo logran cinco cosas:
     · la gravedad y una atracción corta entre vecinas;
     · la presión: por columnas, donde la superficie queda más alta empuja
       hacia donde queda más baja, y la superficie se mantiene casi plana;
     · una corriente lenta dentro del líquido, suma de remolinos que no
       aprietan ni separan, que hace resbalar a unas sobre otras. Es nula
       en la superficie y en el fondo, así que no levanta a ninguna;
     · la agitación térmica, que sólo empuja a las que tienen vecinas
       alrededor: la que queda arriba, casi sola, no sale disparada;
     · choques casi inelásticos, resueltos diez veces por paso junto con el
       vidrio, para que ninguna se encime ni lo atraviese.
     Para que no se acomoden en una red, como el sólido, cada partícula choca
     con un radio hasta 10 % mayor que el que se dibuja.
     scale es el radio dibujado entre 6 (el del frasco): las longitudes, las
     velocidades y las aceleraciones crecen con él y el ritmo es el mismo.
     surface es la altura de la superficie, donde la corriente se apaga.
     La gravedad y la atracción son suaves a propósito: con más, el líquido
     se atora como arena y pasa segundos enteros sin moverse.
     Con el frasco (60 min de reloj, un cuadro cada 50 ms): ninguna sube a la
     mitad de arriba; la más alejada queda a 4.4 de su vecina más cercana y
     sólo en 3 de cada 1,000 cuadros alguna pasa de 1.5; los encimados no
     pasan de 0.05; en 3 % de los cuadros la superficie tiene una columna 30
     más alta que otra; nunca pasa más de 1 s sin que alguna avance 1, y en
     3 s cada una avanza 25 en promedio (12 por segundo; el gas va a 95–145). */
  function liquid(particles, box, { surface, scale = 1, seed }) {
    const rand = random(seed), wave = random(seed + 1);
    const gravity = 150 * scale, agitation = 800 * scale, cohesion = 225 * scale;
    const drag = 8, damping = 1.3, W = box.right - box.left;
    const columns = Math.max(2, Math.round(W / (12 * scale))), cw = W / columns, pressure = 2 * gravity;
    const modes = [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [4, 1]].map(([m, n]) => ({
      m, n, w: .4 * (.6 + .8 * wave()), phase: wave() * 6.283,
      a: 2250 * scale * scale * (wave() < .5 ? -1 : 1) / (m * m + n * n)
    }));
    let time = 0;
    return h => {
      time += h;
      const H = box.bottom - surface;
      for (const p of particles) {
        let near = 0;
        for (const q of particles) if (q !== p && Math.hypot(q.x - p.x, q.y - p.y) < (p.r + q.r) * 1.3) near += 1;
        p.heat = agitation * clamp((near - 1) / 3);
      }
      // Presión: la superficie, por columnas, empuja de donde está alta hacia donde está baja.
      const tops = new Array(columns).fill(box.bottom);
      for (const p of particles) {
        const col = clamp(Math.floor((p.x - box.left) / cw), 0, columns - 1);
        tops[col] = Math.min(tops[col], p.y - p.r);
      }
      const level = tops.map((y, c) => (tops[Math.max(0, c - 1)] + 2 * y + tops[Math.min(columns - 1, c + 1)]) / 4);
      for (const p of particles) {
        // Corriente: ψ = Σ a·cos(ωt + φ)·sen(mπX)·sen(nπY)·sen(πY); u = ∂ψ/∂y, v = −∂ψ/∂x.
        const X = (p.x - box.left) / W, Y = (p.y - surface) / H;
        let u = 0, v = 0;
        if (Y > 0 && Y < 1) {
          const sY = Math.sin(Math.PI * Y), cY = Math.cos(Math.PI * Y);
          for (const k of modes) {
            const c = k.a * Math.cos(k.w * time + k.phase), sn = Math.sin(k.n * Math.PI * Y);
            u += c * Math.sin(k.m * Math.PI * X) * (Math.PI / H) * (k.n * Math.cos(k.n * Math.PI * Y) * sY + sn * cY);
            v -= c * (k.m * Math.PI / W) * Math.cos(k.m * Math.PI * X) * sn * sY;
          }
        }
        p.vx += drag * (u - p.vx) * h;
        p.vy += drag * (v - p.vy) * h;
        const col = clamp(Math.floor((p.x - box.left) / cw - .5), 0, columns - 2);
        p.vx += pressure * (level[col + 1] - level[col]) / cw * h;
        p.vx += (rand() - .5) * 2 * p.heat * h;
        p.vy += ((rand() - .5) * 2 * p.heat + gravity) * h;
        p.vx *= 1 - damping * h; p.vy *= 1 - damping * h;
      }
      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i], b = particles[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const contact = a.r + b.r;
          if (d <= contact || d > contact * 1.3) continue;
          const pull = cohesion * h * (1 - (d - contact) / (contact * .3));
          const nx = dx / d, ny = dy / d;
          a.vx += nx * pull; a.vy += ny * pull;
          b.vx -= nx * pull; b.vy -= ny * pull;
        }
      }
      for (const p of particles) { p.x += p.vx * h; p.y += p.vy * h; }
      for (let pass = 0; pass < 10; pass += 1) {
        collide(particles, .15);
        for (const p of particles) walls(p, box, .2);
      }
    };
  }

  function gasStep(particles, box, h) {
    for (const p of particles) { p.x += p.vx * h; p.y += p.vy * h; }
    collide(particles, 1);
    for (const p of particles) walls(p, box, 1);
  }

  /* Rastro del átomo señalado: guarda posiciones con su tiempo. */
  function trail(path, seconds) {
    const points = [];
    let clock = 0;
    return {
      push(x, y, dt) {
        clock += dt;
        points.push([clock, x, y]);
        while (points.length && clock - points[0][0] > seconds) points.shift();
      },
      draw() {
        path.setAttribute('d', points.length > 1
          ? 'M' + points.map(([, x, y]) => `${round(x)} ${round(y)}`).join('L')
          : '');
      }
    };
  }

  /* ---------------- 1 · Estados de agregación ----------------
     Un frasco por estado, con las mismas 24 partículas. La partícula
     marcada deja un rastro: vibra en su sitio, se desliza o cruza el frasco. */
  function estado(svg) {
    const kind = svg.dataset.tipo;
    const R = 6, cols = 4, rows = 6, N = cols * rows;
    const cx = 100, top = 46, bottom = 211, half = 42;
    const box = { left: cx - half, right: cx + half, top, bottom };
    const tracked = 9;
    const layer = svg.querySelector('[data-capa="particulas"]');
    const trailPath = make('path', { class: 'escena__rastro' }, layer);
    const circles = Array.from({ length: N }, (_, i) => make('circle', {
      r: R, class: i === tracked ? 'escena__marcada' : 'escena__particula'
    }, layer));
    layer.appendChild(circles[tracked]);

    let particles, advance, seconds;
    if (kind === 'solido') {
      // Sólido: cada partícula vibra alrededor de su sitio en la red.
      const rand = random(11);
      particles = Array.from({ length: N }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        return {
          sx: cx - (cols - 1) * 6.5 + c * 13, sy: bottom - R - r * 13,
          f1: 5 + rand() * 3, f2: 7 + rand() * 4,
          p1: rand() * 6.28, p2: rand() * 6.28, p3: rand() * 6.28, p4: rand() * 6.28,
          x: 0, y: 0
        };
      });
      let time = 0;
      advance = dt => {
        time += dt;
        for (const p of particles) {
          p.x = p.sx + 1.1 * (Math.sin(time * p.f1 + p.p1) + Math.sin(time * p.f2 + p.p2)) / 2;
          p.y = p.sy + 1.1 * (Math.sin(time * p.f1 * 1.1 + p.p3) + Math.sin(time * p.f2 * .9 + p.p4)) / 2;
        }
      };
      seconds = 1.2;
    } else if (kind === 'liquido') {
      // Líquido: se tocan y resbalan unas sobre otras, en el fondo.
      particles = Array.from({ length: N }, (_, i) => ({
        x: cx - half + R + 1 + (i % 6) * 12.4,
        y: bottom - R - Math.floor(i / 6) * 12.4,
        vx: 0, vy: 0, r: R + .6 * ((i * .618034) % 1)
      }));
      const step = liquid(particles, box, { surface: 168, seed: 23 });
      advance = dt => {
        for (let s = 0; s < Math.round(dt * 240); s += 1) step(1 / 240);
      };
      seconds = 3;
    } else {
      const rand = random(37);
      particles = [];
      while (particles.length < N) {
        const p = { x: cx - half + R + rand() * (2 * half - 2 * R), y: top + R + rand() * (bottom - top - 2 * R), r: R };
        if (particles.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 2 * R + 2)) continue;
        const angle = rand() * Math.PI * 2, speed = 95 + rand() * 50;
        p.vx = Math.cos(angle) * speed; p.vy = Math.sin(angle) * speed;
        particles.push(p);
      }
      advance = dt => {
        for (let s = 0; s < Math.round(dt * 240); s += 1) gasStep(particles, box, 1 / 240);
      };
      seconds = 1.4;
    }

    const path = trail(trailPath, seconds);
    function simulate(dt) {
      advance(dt);
      path.push(particles[tracked].x, particles[tracked].y, dt);
    }
    function draw() {
      particles.forEach((p, k) => {
        circles[k].setAttribute('cx', round(p.x));
        circles[k].setAttribute('cy', round(p.y));
      });
      path.draw();
    }
    for (let i = 0; i < 240 * 4; i += 1) simulate(1 / 240);
    draw();
    return {
      update(dt) { simulate(dt); draw(); },
      still() { draw(); }
    };
  }

  /* ---------------- 2 · Fusión y solidificación del agua ----------------
     Calor constante: 100 g de hielo reciben 100 J cada segundo y después los
     pierden al mismo ritmo. La escena va 30 veces más rápido que la realidad;
     la curva de junto lleva el tiempo real, en minutos.
       hielo  −40 → 0 °C    2.1 J/g·°C × 40 °C  =  84 J/g    84 s →  2.8 s
       fusión               334 J/g                          334 s → 11.1 s
       agua     0 → 80 °C   4.18 J/g·°C × 80 °C ≈ 334 J/g   334 s → 11.1 s
     y lo mismo al revés al enfriar. Con calor constante, la temperatura cambia
     a ritmo parejo; el hielo sube el doble de rápido que el agua, y el
     termómetro se queda en 0 °C hasta que la última molécula se funde o se
     congela.

     El hielo es el «hielo cuadrado», el modelo plano del hielo: cada molécula
     tiene cuatro vecinas y entre cada par hay un solo hidrógeno (las reglas
     del hielo). Así, cada molécula forma cuatro puentes: da dos con sus
     hidrógenos y recibe dos en su oxígeno. Para que los dos hidrógenos queden
     en ángulo, cada fila los apunta hacia un lado (→ o ←) y cada columna hacia
     arriba o hacia abajo.

     Lugar: en el hielo, cada molécula ocupa una celda de CELDA × CELDA; en el
     agua, 9 % menos. El hielo flota en el agua que se va formando: se funde de
     abajo hacia arriba y se congela de arriba hacia abajo, empezando junto al
     vidrio.

     Choques: cada molécula es un disco de radio 15 que contiene sus tres
     átomos (el hidrógeno llega a 14.84 del centro). Los discos nunca se
     enciman, así que ningún átomo toca a otro de otra molécula; la marcada
     lleva un disco mayor, para que su anillo tampoco toque a nadie. */
  function fusion(svg) {
    const layer = svg.querySelector('[data-capa="moleculas"]');
    const bondLayer = svg.querySelector('[data-capa="puentes"]');
    const column = svg.querySelector('[data-termometro]');
    const reading = svg.querySelector('[data-lectura]');
    const stateLabel = svg.querySelector('[data-proceso]');
    const curve = svg.parentElement ? svg.parentElement.querySelector('[data-curva-fusion]') : null;

    // Vaso: los discos van de LEFT a RIGHT y hasta PISO. FONDO es la base del
    // hielo entero; desde ahí se mide el lugar que ocupan hielo y agua.
    const LEFT = 140, RIGHT = 360, WIDTH = RIGHT - LEFT, FONDO = 222, PISO = 223;
    const COLS = 6, ROWS = 3, N = COLS * ROWS;
    const CELDA = WIDTH / COLS;
    const EN_AGUA = CELDA * CELDA / 1.09;
    const R = 15, R_MARCADA = 16.6, MARCADA = 8;

    // Tiempos (escena, en segundos): 100 g a 100 J/s es 1 s real por cada J/g.
    const RAPIDEZ = 30, BAJA = -40, ALTA = 80;
    const JOULES = [2.1 * -BAJA, 334, 4.18 * ALTA];
    const marks = [1.5];
    [...JOULES, ...JOULES.slice().reverse()].forEach(e => marks.push(marks[marks.length - 1] + e / RAPIDEZ));
    const [t0, t1, t2, t3, t4, t5, t6] = marks;
    const duration = t6 + 3;
    const realMinutes = time => clamp(time - t0, 0, t6 - t0) * RAPIDEZ / 60;

    function temperature(time) {
      if (time < t1) return mix(BAJA, 0, clamp((time - t0) / (t1 - t0)));
      if (time < t2) return 0;
      if (time < t3) return mix(0, ALTA, (time - t2) / (t3 - t2));
      if (time < t4) return mix(ALTA, 0, (time - t3) / (t4 - t3));
      if (time < t5) return 0;
      return mix(0, BAJA, clamp((time - t5) / (t6 - t5)));
    }
    // Moléculas líquidas, con fracción: el calor funde (o congela) parejo.
    const liquidAt = time => time < t1 ? 0 : time < t2 ? N * (time - t1) / (t2 - t1)
      : time < t4 ? N : time < t5 ? N * (t5 - time) / (t5 - t4) : 0;

    // Base de la fila de abajo del hielo con n moléculas líquidas: el agua
    // ocupa EN_AGUA por molécula (abajo y en las celdas que ya dejó el hielo)
    // y el hielo flota encima.
    function latticeBottom(n) {
      const k = Math.min(ROWS - 1, Math.floor(n / COLS));
      const j = n - k * COLS;
      return FONDO - (COLS * k * EN_AGUA - j * (CELDA * CELDA - EN_AGUA)) / WIDTH + k * CELDA;
    }

    const FILAS = [1, -1, -1];
    const COLUMNAS = [-1, 1, 1, -1, -1, 1];
    const sites = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        sites.push({ r, c, x: LEFT + CELDA * (c + .5), angle: Math.atan2(FILAS[r], -COLUMNAS[c]) * 180 / Math.PI });
      }
    }
    const inward = [0, 5, 1, 4, 2, 3];
    const meltOrder = [0, 1, 2].flatMap(r => inward.map(c => r * COLS + c));
    const freezeOrder = [2, 1, 0].flatMap(r => inward.map(c => r * COLS + c));
    const meltAt = meltOrder.map((_, k) => t1 + (k + 1) * (t2 - t1) / N);
    // Cada una debe estar en el hielo 0.15 s antes de su turno en la cuenta del
    // calor: así la última ya se congeló cuando el termómetro empieza a bajar.
    const lockAt = freezeOrder.map((_, k) => t4 + (k + 1) * (t5 - t4) / N - .15);
    const glideAt = lockAt.map(time => Math.max(t4, time - 1.05));

    const bonds = [];
    sites.forEach((site, i) => {
      if (site.c < COLS - 1) bonds.push({ a: i, b: i + 1 });
      if (site.r < ROWS - 1) bonds.push({ a: i, b: i + COLS });
    });
    bonds.forEach(bond => { bond.line = make('path', { class: 'escena__puente' }, bondLayer); });

    const rand = random(51);
    const molecules = sites.map((site, i) => {
      const g = make('g', {}, layer);
      if (i === MARCADA) make('circle', { r: 15.5, class: 'escena__anillo' }, g);
      make('circle', { cx: -8, cy: -6.4, r: 4.6, class: 'escena__hidrogeno' }, g);
      make('circle', { cx: 8, cy: -6.4, r: 4.6, class: 'escena__hidrogeno' }, g);
      make('circle', { r: 8.6, class: 'escena__oxigeno' }, g);
      return { g, r: i === MARCADA ? R_MARCADA : R, f: 5 + rand() * 3, p: rand() * 6.28, q: rand() * 6.28 };
    });
    const occupant = [];

    // En el hielo, cada molécula vibra en su lugar; a 0 °C, ±1 de vaivén y ±4° de giro.
    function place(m, site, bottom, heat) {
      const s = sites[site], w = clock * m.f;
      return {
        x: s.x + heat * Math.sin(w + m.p),
        y: bottom - CELDA * (s.r + .5) + heat * Math.sin(w * 1.13 + m.q),
        angle: s.angle + 4 * heat * Math.sin(w * .8 + m.q)
      };
    }

    let t, clock, cycle, nextMelt, nextGlide, nextLock, noise;
    function reset() {
      t = 0; clock = 0; cycle = 0; nextMelt = 0; nextGlide = 0; nextLock = 0;
      noise = random(52);
      const bottom = latticeBottom(0), heat = Math.sqrt((BAJA + 273.15) / 273.15);
      molecules.forEach((m, i) => {
        Object.assign(m, { state: 'hielo', site: i, vx: 0, vy: 0, spin: 0, due: false }, place(m, i, bottom, heat));
        occupant[i] = i;
      });
    }

    function release(site) {
      const m = molecules[occupant[site]];
      occupant[site] = -1;
      m.state = 'liquido';
      m.vx = (noise() - .5) * 30; m.vy = (noise() - .5) * 30; m.spin = (noise() - .5) * 160;
    }
    // La que se congela es la molécula líquida más cercana a su lugar; llega
    // girando poco a poco hasta quedar como pide el hielo.
    function assign(k, bottom) {
      const site = freezeOrder[k], s = sites[site];
      const y = bottom - CELDA * (s.r + .5);
      let best = null, near = Infinity;
      for (const m of molecules) {
        if (m.state !== 'liquido') continue;
        const d = Math.hypot(m.x - s.x, m.y - y);
        if (d < near) { near = d; best = m; }
      }
      best.state = 'llegando'; best.site = site; best.start = glideAt[k]; best.end = lockAt[k];
      best.from = s.angle + ((((best.angle - s.angle) % 360) + 540) % 360) - 180;
    }
    // Le toca congelarse: queda en el hielo en cuanto llega a su lugar (si
    // otra le estorba, la empuja con más fuerza; nunca brinca).
    function due(k) {
      molecules.find(m => m.state === 'llegando' && m.site === freezeOrder[k]).due = true;
    }
    function lock(m) {
      m.state = 'hielo'; m.due = false;
      occupant[m.site] = molecules.indexOf(m);
    }

    // Separa los discos que se enciman (el hielo no se mueve; la que llega empuja más).
    const weight = m => m.state === 'hielo' ? 0 : m.state === 'llegando' ? .15 : 1;
    function separate(surface) {
      for (let pass = 0; pass < 60; pass += 1) {
        let worst = 0;
        for (let i = 0; i < N; i += 1) {
          const a = molecules[i], wa = weight(a);
          for (let j = i + 1; j < N; j += 1) {
            const b = molecules[j], wb = weight(b);
            if (!(wa + wb)) continue;
            const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
            if (d2 >= min * min) continue;
            const d = Math.sqrt(d2);
            const nx = d > 1e-9 ? dx / d : 1, ny = d > 1e-9 ? dy / d : 0;
            const over = min - d, share = over / (wa + wb);
            worst = Math.max(worst, over);
            a.x -= nx * share * wa; a.y -= ny * share * wa;
            b.x += nx * share * wb; b.y += ny * share * wb;
          }
        }
        for (const m of molecules) {
          if (m.state === 'hielo') continue;
          const x = clamp(m.x, LEFT + m.r, RIGHT - m.r), y = clamp(m.y, surface + m.r, PISO - m.r);
          worst = Math.max(worst, Math.abs(x - m.x), Math.abs(y - m.y));
          m.x = x; m.y = y;
        }
        if (worst < 1e-6) break;
      }
    }

    // Un paso de 1/240 s. En el agua, cada molécula recibe empujones al azar y
    // se frena (más rápido con más temperatura: la rapidez va con la raíz de
    // la temperatura absoluta).
    const H = 1 / 240, KICK = 2 * Math.sqrt(3 * H), TOPE = 90;
    const PULL = (2 * Math.PI * 1.5) ** 2, BRAKE = 4 * Math.PI * 1.5;
    function step() {
      const time = t;
      const bottom = latticeBottom(liquidAt(time)), surface = bottom - ROWS * CELDA;
      while (nextMelt < N && meltAt[nextMelt] <= time) release(meltOrder[nextMelt++]);
      while (nextGlide < N && glideAt[nextGlide] <= time) assign(nextGlide++, bottom);
      while (nextLock < N && lockAt[nextLock] <= time) due(nextLock++);
      const heat = Math.sqrt((temperature(time) + 273.15) / 273.15);
      for (const m of molecules) {
        m.px = m.x; m.py = m.y;
        if (m.state === 'hielo') {
          Object.assign(m, place(m, m.site, bottom, heat));
          continue;
        }
        if (m.state === 'llegando') {
          const goal = place(m, m.site, bottom, heat);
          const e = clamp((time - m.start) / (m.end - m.start));
          const jiggle = 40 * heat * (1 - e), force = m.due ? 4 : 1;
          m.vx += (PULL * force * force * (goal.x - m.x) - BRAKE * force * m.vx) * H + (noise() - .5) * KICK * jiggle;
          m.vy += (PULL * force * force * (goal.y - m.y) - BRAKE * force * m.vy) * H + (noise() - .5) * KICK * jiggle;
          m.angle = mix(m.from, goal.angle, smooth(e));
        } else {
          m.vx += -2.5 * m.vx * H + (noise() - .5) * KICK * 40 * heat;
          m.vy += -2.5 * m.vy * H + (noise() - .5) * KICK * 40 * heat;
          m.spin += -3 * m.spin * H + (noise() - .5) * KICK * 260 * heat;
          m.angle += m.spin * H;
        }
        m.x += m.vx * H; m.y += m.vy * H;
      }
      separate(surface);
      for (const m of molecules) {
        if (m.state === 'hielo') continue;
        m.vx = (m.x - m.px) / H; m.vy = (m.y - m.py) / H;
        const speed = Math.hypot(m.vx, m.vy);
        if (speed > TOPE) { m.vx *= TOPE / speed; m.vy *= TOPE / speed; }
        if (m.due) {
          const goal = place(m, m.site, bottom, heat);
          if (Math.hypot(goal.x - m.x, goal.y - m.y) < .5) lock(m);
        }
      }
      t += H; clock += H;
      if (t >= duration - 1e-9) { t -= duration; cycle += 1; nextMelt = 0; nextGlide = 0; nextLock = 0; }
    }

    // El termómetro y la curva comparten escala: 1.1 unidades por °C, el 0 °C en y = 154.
    const yOf = temp => 154 - 1.1 * temp;
    const chart = curve ? fusionCurve(curve, {
      yOf, total: realMinutes(t6),
      vertices: marks.map(time => [realMinutes(time), temperature(time)]),
      labels: [[t0, 'hielo'], [t1, 'se funde'], [t2, 'agua'], [t4, 'se congela'], [t5, 'hielo']]
    }) : null;

    function draw(complete) {
      for (const m of molecules) {
        m.g.setAttribute('transform', `translate(${round(m.x)} ${round(m.y)}) rotate(${round(m.angle)})`);
      }
      for (const bond of bonds) {
        const a = occupant[bond.a], b = occupant[bond.b];
        bond.line.setAttribute('d', a >= 0 && b >= 0
          ? `M${round(molecules[a].x)} ${round(molecules[a].y)}L${round(molecules[b].x)} ${round(molecules[b].y)}` : '');
      }
      const temp = temperature(t);
      column.setAttribute('y', round(yOf(temp)));
      column.setAttribute('height', round(208 - yOf(temp)));
      reading.textContent = `${Math.round(temp)} °C`.replace('-', '−');
      stateLabel.textContent = t >= t0 && t < t3 ? 'calentando' : t >= t3 && t < t6 ? 'enfriando' : '';
      if (chart) chart(realMinutes(t), temp, t, complete ? 0 : cycle, complete);
    }

    reset();
    draw(false);
    // En la tele, el ciclo empieza desde el hielo cada vez que llega su pantalla.
    const slide = svg.closest('[data-diapositiva]');
    if (slide) slide.addEventListener('tercial:diapositiva', () => {
      if (svg.hasAttribute('data-quieta')) return;
      reset();
      draw(false);
    });
    return {
      update(dt) {
        for (let s = Math.round(dt / H); s > 0; s -= 1) step();
        draw(false);
      },
      // Fijo: a media fusión, con el hielo flotando en su agua y la curva entera.
      still() {
        reset();
        const until = (t1 + t2) / 2;
        while (t < until) step();
        draw(true);
        stateLabel.textContent = 'fundiéndose';
      }
    };
  }

  /* La curva de calentamiento: temperatura contra tiempo real, con la escala
     del termómetro. Los ejes, sus números y los nombres de cada tramo son
     fijos; el trazo y el punto avanzan con la escena. Al volver a empezar, la
     curva anterior se desvanece mientras el hielo espera en −40 °C. */
  function fusionCurve(svg, { yOf, total, vertices, labels }) {
    const X0 = 44, X1 = 250;
    const xOf = minutes => X0 + 6 + minutes * (X1 - X0 - 6) / total;
    const add = (tag, attrs, text) => {
      const node = make(tag, attrs, svg);
      if (text != null) node.textContent = text;
      return node;
    };
    add('path', { class: 'escena__curva-cero', d: `M${X0} ${yOf(0)}H${X1}` });
    add('path', { class: 'escena__curva-eje', d: `M${X0} ${yOf(90)}V${yOf(-50)}H${X1}` });
    [-40, 0, 40, 80].forEach(temp => {
      add('path', { class: 'escena__curva-eje', d: `M${X0 - 4} ${yOf(temp)}H${X0}` });
      add('text', { class: 'escena__curva-texto', x: X0 - 7, y: yOf(temp) + 4, 'text-anchor': 'end' }, String(temp).replace('-', '−'));
    });
    [0, 5, 10, 15, 20, 25].forEach(minutes => {
      add('path', { class: 'escena__curva-eje', d: `M${round(xOf(minutes))} ${yOf(-50)}V${yOf(-50) + 4}` });
      add('text', { class: 'escena__curva-texto', x: round(xOf(minutes)), y: yOf(-50) + 13, 'text-anchor': 'middle' }, String(minutes));
    });
    add('text', { class: 'escena__curva-texto', x: 6, y: 47 }, 'Temperatura (°C)');
    add('text', { class: 'escena__curva-texto', x: 6, y: 233 }, '100 g · 100 J/s');
    add('text', { class: 'escena__curva-texto', x: X1, y: 233, 'text-anchor': 'end' }, 'Tiempo (min)');

    const pathOf = points => points.length > 1
      ? 'M' + points.map(([m, temp]) => `${round(xOf(m))} ${round(yOf(temp))}`).join('L') : '';
    // Los nombres de las mesetas van debajo: arriba chocarían con las rampas del agua.
    const [first, ice, , peak, , freeze, last] = vertices;
    const spots = [
      [xOf(first[0]) + 8, yOf(first[1]), 'start'],
      [xOf(ice[0]) + 4, yOf(0) + 17, 'start'],
      [xOf(peak[0]), yOf(peak[1]) - 9, 'middle'],
      [xOf(freeze[0]) - 4, yOf(0) + 17, 'end'],
      [xOf(last[0]) - 8, yOf(last[1]), 'end']
    ];
    const names = labels.map(([at, text], i) => ({
      at, node: add('text', { class: 'escena__etiqueta', x: round(spots[i][0]), y: round(spots[i][1]), 'text-anchor': spots[i][2] }, text)
    }));
    const before = add('path', { class: 'escena__curva-trazo' });
    const trace = add('path', { class: 'escena__curva-trazo' });
    const dot = add('circle', { class: 'escena__curva-punto', r: 4.5 });

    return (minutes, temp, time, cycle, complete) => {
      const done = vertices.filter(v => v[0] < minutes - 1e-9);
      done.push([minutes, temp]);
      trace.setAttribute('d', pathOf(complete ? vertices : done));
      const fading = cycle > 0 && !complete ? 1 - smooth(time / .6) : 0;
      before.setAttribute('d', fading > 0 ? pathOf(vertices) : '');
      before.setAttribute('opacity', round(fading));
      dot.setAttribute('cx', round(xOf(minutes)));
      dot.setAttribute('cy', round(yOf(temp)));
      names.forEach(name => name.node.setAttribute('opacity', complete ? 1 : round(Math.max(fading, smooth((time - name.at) / .4)))));
    };
  }

  /* ---------------- 3 · Reacción química ---------------- */
  function reaccion(svg) {
    const atoms = {};
    svg.querySelectorAll('[data-atomo]').forEach(node => { atoms[node.dataset.atomo] = node; });
    const bonds = {};
    svg.querySelectorAll('[data-enlace]').forEach(node => { bonds[node.dataset.enlace] = node; });
    const group = svg.querySelector('[data-capa="reaccion"]');
    const before = svg.querySelector('[data-lado="reactivos"]');
    const after = svg.querySelector('[data-lado="productos"]');
    const duration = 8;
    const polar = (x, y, angle, d) => [x + Math.cos(angle * Math.PI / 180) * d, y + Math.sin(angle * Math.PI / 180) * d];

    function layout(t) {
      // Acercamiento de las dos moléculas.
      const a = smooth(t / 1.7);
      const cl = [mix(128, 232, a), 98];
      const hA = [cl[0] + 40, 98];             // H unido al Cl
      const o = [mix(468, 316, a), 98];
      const na = [o[0], o[1] + 36];
      let hB = polar(o[0], o[1], -40, 26);    // H propio del OH
      let hMoving = hA;
      let naPos = na, clPos = cl, oPos = o;

      // Transferencia: el H deja al Cl y se une al O.
      const b = smooth((t - 1.9) / .7);
      if (t >= 1.9) {
        hMoving = [mix(hA[0], polar(o[0], o[1], -144.5, 26)[0], b), mix(hA[1], polar(o[0], o[1], -144.5, 26)[1], b)];
      }
      // Separación: el agua sube y el Na se une al Cl.
      const c = smooth((t - 2.7) / 1.2);
      if (t >= 2.7) {
        const dx = 58 * c, dy = -22 * c;
        oPos = [o[0] + dx, o[1] + dy];
        hB = polar(oPos[0], oPos[1], -40, 26);
        hMoving = polar(oPos[0], oPos[1], -144.5, 26);
        clPos = [mix(cl[0], 222, c), mix(cl[1], 136, c)];
        naPos = [mix(na[0], 262, c), mix(na[1], 136, c)];
      }
      return {
        positions: { Cl: clPos, H1: hMoving, O: oPos, Na: naPos, H2: hB },
        breakHCl: clamp((t - 1.9) / .35), breakNaO: clamp((t - 2.05) / .35),
        formOH: clamp((t - 2.35) / .35), formNaCl: clamp((t - 3.6) / .35)
      };
    }

    function stick(node, p, q, rp, rq, visible) {
      if (visible <= 0) { node.setAttribute('d', ''); return; }
      const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d;
      const start = [p[0] + ux * (rp - 2), p[1] + uy * (rp - 2)];
      const length = Math.max(0, d - rp - rq + 4) * visible;
      node.setAttribute('d', `M${round(start[0])} ${round(start[1])}l${round(ux * length)} ${round(uy * length)}`);
    }

    const radius = { Cl: 17, Na: 15, O: 12, H1: 7, H2: 7 };
    function render(t) {
      const s = layout(t >= 6.9 ? 0 : t);   // tras desvanecerse, vuelven los reactivos
      const p = s.positions;
      for (const key of Object.keys(p)) atoms[key].setAttribute('transform', `translate(${round(p[key][0])} ${round(p[key][1])})`);
      stick(bonds.HCl, p.Cl, p.H1, radius.Cl, radius.H1, 1 - s.breakHCl);
      stick(bonds.NaO, p.Na, p.O, radius.Na, radius.O, 1 - s.breakNaO);
      stick(bonds.OH, p.O, p.H2, radius.O, radius.H2, 1);
      stick(bonds.OHnuevo, p.O, p.H1, radius.O, radius.H1, s.formOH);
      stick(bonds.NaCl, p.Na, p.Cl, radius.Na, radius.Cl, s.formNaCl);
      let opacity = 1;
      if (t >= 6.4 && t < 6.9) opacity = 1 - smooth((t - 6.4) / .5);
      else if (t >= 6.9 && t < 7.2) opacity = 0;
      else if (t >= 7.2) opacity = smooth((t - 7.2) / .5);
      group.setAttribute('opacity', round(opacity));
      const done = t >= 3.6 && t < 6.9;
      before.classList.toggle('es-activo', !done);
      after.classList.toggle('es-activo', done);
    }
    let t = 0;
    render(0);
    return {
      update(dt) { t = (t + dt) % duration; render(t); },
      still() { render(4.5); }
    };
  }

  /* ---------------- 4 · Disolución ---------------- */
  function disolucion(svg) {
    const layer = svg.querySelector('[data-capa="particulas"]');
    const cube = svg.querySelector('[data-cubo]');
    const solutes = svg.querySelector('[data-capa="soluto"]');
    const center = { x: 410, y: 150 }, radius = 122, floor = 228;
    const rand = random(73);
    const duration = 13;

    const waters = [];
    while (waters.length < 34) {
      const angle = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (radius - 8);
      const p = { x: center.x + Math.cos(angle) * d, y: center.y + Math.sin(angle) * d, r: 7, vx: 0, vy: 0, angle: rand() * 360, spin: 0 };
      if (p.y > floor - 50 && Math.abs(p.x - center.x) < 50) continue;
      if (p.y > floor - 8) continue;
      if (waters.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 16)) continue;
      const g = make('g', {}, layer);
      make('circle', { cx: -5.4, cy: -4, r: 2.8, class: 'escena__hidrogeno' }, g);
      make('circle', { cx: 5.4, cy: -4, r: 2.8, class: 'escena__hidrogeno' }, g);
      make('circle', { r: 5.2, class: 'escena__disolvente' }, g);
      p.g = g;
      waters.push(p);
    }

    const crystal = [];
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const node = make('circle', { r: 8.6, class: 'escena__soluto' }, solutes);
        crystal.push({ node, sx: center.x - 27.75 + c * 18.5, sy: floor - 9.5 - r * 18.5, r: 9, row: r, col: c, x: 0, y: 0, vx: 0, vy: 0, free: false, at: 0 });
      }
    }

    function reset() {
      for (const p of crystal) { p.free = false; p.x = p.sx; p.y = p.sy; p.vx = 0; p.vy = 0; p.fixed = true; }
      const left = crystal.slice();
      const neighbours = p => left.filter(q => q !== p && Math.abs(q.row - p.row) + Math.abs(q.col - p.col) === 1).length;
      let k = 0;
      while (left.length) {
        left.sort((a, b) => neighbours(a) - neighbours(b) || b.row - a.row || Math.abs(a.col - 1.5) - Math.abs(b.col - 1.5));
        const next = left.shift();
        next.at = 1 + k * .42;
        k += 1;
      }
    }
    reset();

    function inside(p) {
      const dx = p.x - center.x, dy = p.y - center.y, d = Math.hypot(dx, dy), max = radius - p.r - 2;
      if (d > max) {
        const nx = dx / d, ny = dy / d;
        p.x = center.x + nx * max; p.y = center.y + ny * max;
        const vn = p.vx * nx + p.vy * ny;
        if (vn > 0) { p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny; }
      }
      if (p.y > floor - p.r) { p.y = floor - p.r; p.vy = -Math.abs(p.vy); }
    }

    let t = 0;
    function step(dt) {
      const h = 1 / 120;
      for (let s = 0; s < Math.round(dt / h); s += 1) {
        const now = t + s * h;
        for (const p of crystal) {
          if (!p.free && now >= p.at && now < 11) {
            p.free = true; p.fixed = false;
            p.vx = (p.col - 1.5) * 18 + (rand() - .5) * 30; p.vy = -40 - rand() * 30;
          }
        }
        const free = crystal.filter(p => p.free);
        for (const p of free) {
          p.vx += (rand() - .5) * 900 * h; p.vy += (rand() - .5) * 900 * h;
          for (const q of free) {
            if (q === p) continue;
            const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1;
            if (d < 70) { p.vx += dx / d * 260 * h * (1 - d / 70); p.vy += dy / d * 260 * h * (1 - d / 70); }
          }
          p.vx *= 1 - 1.2 * h; p.vy *= 1 - 1.2 * h;
          p.x += p.vx * h; p.y += p.vy * h;
          inside(p);
        }
        for (const w of waters) {
          w.vx += (rand() - .5) * 2600 * h; w.vy += (rand() - .5) * 2600 * h;
          w.vx *= 1 - 3 * h; w.vy *= 1 - 3 * h;
          w.spin += (rand() - .5) * 4000 * h; w.spin *= 1 - 3 * h;
          w.x += w.vx * h; w.y += w.vy * h; w.angle += w.spin * h;
          inside(w);
        }
        collide(waters.concat(crystal), .6);
      }
    }

    function draw() {
      for (const w of waters) w.g.setAttribute('transform', `translate(${round(w.x)} ${round(w.y)}) rotate(${round(w.angle)})`);
      let left = 0;
      for (const p of crystal) {
        p.node.setAttribute('cx', round(p.x)); p.node.setAttribute('cy', round(p.y));
        if (!p.free) left += 1;
      }
      const side = 30 * Math.sqrt(left / crystal.length);
      cube.setAttribute('x', round(110 - side / 2)); cube.setAttribute('y', round(250 - side));
      cube.setAttribute('width', round(side)); cube.setAttribute('height', round(side));
      let opacity = 1;
      if (t >= 11 && t < 11.6) opacity = 1 - smooth((t - 11) / .6);
      else if (t >= 11.6 && t < 12.2) opacity = 0;
      else if (t >= 12.2) opacity = smooth((t - 12.2) / .6);
      solutes.setAttribute('opacity', round(opacity));
    }

    for (let i = 0; i < 120; i += 1) step(1 / 120);
    t = 0;
    draw();
    return {
      update(dt) {
        step(dt);
        t += dt;
        if (t >= 11.9 && t - dt < 11.9) reset();
        if (t >= duration) t -= duration;
        draw();
      },
      still() {
        while (t < 5) { step(1 / 60); t += 1 / 60; }
        draw();
      }
    };
  }

  /* ---------------- 5 · Elemento, compuesto y mezclas ---------------- */
  function clasificacion(svg) {
    const kind = svg.dataset.tipo;
    const layer = svg.querySelector('[data-capa="particulas"]');
    const rand = random({ elemento: 3, compuesto: 5, homogenea: 7, heterogenea: 9 }[kind]);
    const full = { left: 3, right: 147, top: 3, bottom: 97 };
    const bodies = [];

    function add(x, y, r, parts, box) {
      const g = make('g', {}, layer);
      parts.forEach(([dx, dy, pr, cls]) => make('circle', { cx: dx, cy: dy, r: pr, class: cls }, g));
      const angle = rand() * Math.PI * 2, speed = 16 + rand() * 10;
      bodies.push({ g, x, y, r, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, angle: rand() * 360, spin: (rand() - .5) * 50, box, rotates: parts.length > 1 });
    }
    const A = (r = 7.5) => [[0, 0, r, 'escena__especie-a']];
    const B = (r = 6) => [[0, 0, r, 'escena__especie-b']];
    const place = (count, box, r, parts) => {
      let tries = 0;
      while (count > 0 && tries < 999) {
        tries += 1;
        const x = box.left + r + rand() * (box.right - box.left - 2 * r);
        const y = box.top + r + rand() * (box.bottom - box.top - 2 * r);
        if (bodies.some(b => Math.hypot(b.x - x, b.y - y) < b.r + r + 3)) continue;
        add(x, y, r, parts(), box);
        count -= 1;
      }
    };

    if (kind === 'elemento') place(7, full, 7.5, () => A());
    if (kind === 'compuesto') place(4, full, 15, () => [[-5.5, 0, 7.5, 'escena__especie-a'], [6.5, 0, 5.8, 'escena__especie-b']]);
    if (kind === 'homogenea') { place(4, full, 7.5, () => A()); place(4, full, 6, () => B()); }
    if (kind === 'heterogenea') {
      place(5, { left: 3, right: 147, top: 3, bottom: 54 }, 7.5, () => A());
      place(6, { left: 3, right: 147, top: 60, bottom: 97 }, 6, () => B());
    }

    function draw() {
      for (const b of bodies) {
        b.g.setAttribute('transform', `translate(${round(b.x)} ${round(b.y)})${b.rotates ? ` rotate(${round(b.angle)})` : ''}`);
      }
    }
    draw();
    return {
      update(dt) {
        const h = 1 / 120;
        for (let s = 0; s < Math.round(dt / h); s += 1) {
          for (const b of bodies) { b.x += b.vx * h; b.y += b.vy * h; b.angle += b.spin * h; }
          collide(bodies, 1);
          for (const b of bodies) walls(b, b.box, 1);
        }
        draw();
      },
      still() { draw(); }
    };
  }


  /* ---------------- 6 · Cambios de estado: viñetas de ejemplo ----------------
     Cada viñeta ilustra la frase de su ejemplo con objetos cotidianos. Son
     líneas de tiempo: al terminar, lo que cambió se desvanece y la escena
     vuelve a empezar. La flama es el único terracota: es calor. */
  const easeIn = value => { const p = clamp(value); return p * p * p; };
  const easeOut = value => { const p = 1 - clamp(value); return 1 - p * p * p; };
  const hash = (n, salt) => random(n * 7919 + salt * 104729)();

  function cycle(t, outStart, resetAt, inEnd) {
    if (t < outStart) return { s: t, opacity: 1 };
    if (t < resetAt) return { s: t, opacity: 1 - smooth((t - outStart) / (resetAt - outStart)) };
    return { s: 0, opacity: smooth((t - resetAt) / (inEnd - resetAt)) };
  }

  const vignettes = {
    // Fusión: un cubo de hielo de 3 cm se derrite en un plato, con números
    // (hielo.js): primero se redondea, luego se achica, escurre y su charco
    // crece; el último pedazo flota. Cámara rápida ×600, con su reloj.
    fusion(svg) {
      if (!window.TercialHielo) return null;
      const scene = window.TercialHielo.plato(svg);
      // En la tele, el cubo empieza entero cada vez que llega su pantalla.
      let from = 0, last = 0;
      // El cuadro fijo (movimiento reducido) no se recorre.
      const render = t => {
        last = t;
        const shift = svg.hasAttribute('data-quieta') ? 0 : from;
        scene.render((t - shift + scene.duracion) % scene.duracion);
      };
      const slide = svg.closest('[data-diapositiva]');
      if (slide) slide.addEventListener('tercial:diapositiva', () => {
        if (svg.hasAttribute('data-quieta')) return;
        from = last;
        render(last);
      });
      return { render, duration: scene.duracion, still: scene.quieto };
    },

    // Solidificación: la vela se apaga; la cera líquida deja de brillar y se detiene.
    // La vela, con su plato y su pabilo, está dibujada; aquí van la flama, el humo y la cera que escurre.
    solidificacion(svg) {
      const moving = svg.querySelector('[data-c-mov]');
      const flameGroup = svg.querySelector('[data-c-flama]');
      const flame = svg.querySelector('[data-flama]');
      const liquid = svg.querySelector('[data-liquida]');
      const glint = svg.querySelector('[data-brillo-cera]');
      const solidDrips = [...svg.querySelectorAll('[data-gota-solida]')];
      const liquidDrips = [...svg.querySelectorAll('[data-gota-liquida]')];
      const dripShines = [...svg.querySelectorAll('[data-brillo-gota]')];
      const smoke = Array.from({ length: 6 }, () => make('circle', { class: 'escena__humo', r: 0 }, svg.querySelector('[data-humo]')));
      // La tapa de la vela, vista apenas desde arriba: su centro y sus dos radios. Cada gota empieza en la orilla de enfrente.
      const TAPA = { x: 120, y: 59.19, rx: 26.7, ry: 2.23 }, PABILO = { x: 120.47, y: 56.36 };
      const edge = x => TAPA.y + TAPA.ry * Math.sqrt(1 - ((x - TAPA.x) / TAPA.rx) ** 2);
      const drips = [{ x: 104, length: 46, delay: 0 }, { x: 135, length: 25, delay: .35 }];
      // Una gota de cera: ancha donde sale, delgada en medio y redonda en la punta; de chica, todo más angosto.
      // Va sin cerrar, para que la orilla de la tapa no lleve raya.
      const dripPath = (x, y) => {
        const top = edge(x) - .6, L = y - top, g = clamp(L / 10), n = Math.min(4.6, L * .5), p = Math.min(7, L * .55);
        const wide = 1.6 + 2.8 * g, neck = .7 + g, tip = .9 + 2 * g, at = v => round(v);
        const side = m => ({ up: [at(x + m * wide), at(edge(x + m * wide) - .6)], a: [at(x + m * mix(neck, wide, .32)), at(top + n * .3)], b: [at(x + m * neck), at(top + n * .7)], c: [at(x + m * neck), at(top + n)],
          d: [at(x + m * neck), at(Math.max(top + n, y - p))], e: [at(x + m * neck), at(y - p * .4)], f: [at(x + m * tip), at(y - tip * .55)], g: [at(x + m * tip), at(y)] });
        const l = side(-1), r = side(1);
        return `M${l.up}C${l.a} ${l.b} ${l.c}L${l.d}C${l.e} ${l.f} ${l.g}A${at(tip)} ${at(tip)} 0 0 0 ${r.g}C${r.f} ${r.e} ${r.d}L${r.c}C${r.b} ${r.a} ${r.up}`;
      };
      const pool = svg.querySelector('[data-charco-cera]');
      pool.setAttribute('d', `M${TAPA.x - 22} ${TAPA.y}a22 1.5 0 1 0 44 0a22 1.5 0 1 0 -44 0Z`);
      glint.setAttribute('cy', round(TAPA.y - .3));
      function render(t) {
        const { s, opacity } = cycle(t, 7.1, 7.6, 8.3);
        const lit = 1 - smooth((s - .5) / .4);
        const flicker = 1 + .06 * Math.sin(t * 13);
        flame.setAttribute('transform', `translate(${PABILO.x} ${PABILO.y}) scale(${round(Math.max(lit, .001) * flicker)} ${round(Math.max(lit, .001) * flicker * (1 + .04 * Math.sin(t * 21)))})`);
        flameGroup.setAttribute('opacity', round(opacity));
        drips.forEach((drip, i) => {
          const top = edge(drip.x), y = top + 2 + drip.length * easeOut((s - .6 - drip.delay) / 2.6);
          solidDrips[i].setAttribute('d', dripPath(drip.x, y));
          liquidDrips[i].setAttribute('d', dripPath(drip.x, y));
          dripShines[i].setAttribute('d', y > top + 6 ? `M${drip.x - .5} ${round(top + 5)}V${round(y - .6)}` : '');
        });
        const fluid = 1 - smooth((s - 2.8) / 2.6);
        liquid.setAttribute('opacity', round(fluid));
        glint.setAttribute('cx', round(113 + 1.5 * Math.sin(s * 3) * fluid));
        smoke.forEach(node => node.setAttribute('r', 0));
        for (let n = 0; n < 7; n += 1) {
          const age = s - (.8 + n * .3);
          if (age < 0 || age >= 1.6) continue;
          const k = age / 1.6;
          const node = smoke[n % smoke.length];
          node.setAttribute('cx', round(PABILO.x + 4 * Math.sin(age * 3 + n) * k));
          node.setAttribute('cy', round(PABILO.y - 3 - 32 * easeOut(k)));
          node.setAttribute('r', round(1.5 + 4 * k));
          node.setAttribute('opacity', round(.45 * (1 - k)));
        }
        moving.setAttribute('opacity', round(opacity));
      }
      return { render, duration: 8.3, still: 4.2 };
    },

    // Evaporación: la camiseta gotea, suelta vapor y se aclara al secarse. Está dibujada, seca;
    // lo mojado se pinta encima, recortado con su contorno, y se va borrando.
    evaporacion(svg) {
      const moving = svg.querySelector('[data-c-mov]');
      const wet = svg.querySelector('[data-mojada]');
      const patches = [[104, 82, 12, 9], [134, 96, 11, 13], [114, 110, 16, 8], [84, 64, 7, 5], [150, 66, 6, 5]]
        .map(([cx, cy, rx, ry]) => ({ node: make('ellipse', { class: 'escena__tela-mojada', cx, cy }, svg.querySelector('[data-manchas]')), rx, ry }));
      const drips = Array.from({ length: 6 }, () => make('circle', { class: 'escena__gota', r: 0 }, svg.querySelector('[data-goteo]')));
      const vapor = Array.from({ length: 8 }, () => make('circle', { class: 'escena__vapor', r: 0 }, svg.querySelector('[data-vapor]')));
      const wetness = s => 1 - smooth((s - .5) / 6);
      const hems = [100, 128, 112, 140, 120];
      function render(t) {
        const { s, opacity } = cycle(t, 7.4, 7.9, 8.6);
        const w = wetness(s);
        wet.setAttribute('opacity', round(w));
        const k = Math.pow(w, .6);
        patches.forEach(p => {
          p.node.setAttribute('rx', round(p.rx * k));
          p.node.setAttribute('ry', round(p.ry * k));
          p.node.setAttribute('opacity', round(w));
        });
        drips.forEach(node => node.setAttribute('r', 0));
        for (let n = 0; n < 14; n += 1) {
          const born = n * .32;
          const age = s - born;
          if (age < 0 || age >= .5 || wetness(born) < .35) continue;
          const node = drips[n % drips.length];
          node.setAttribute('cx', hems[n % hems.length]);
          node.setAttribute('cy', round(123 + 17 * easeIn(age / .5)));
          node.setAttribute('r', 1.7);
          node.setAttribute('opacity', round(1 - smooth((age - .38) / .12)));
        }
        vapor.forEach(node => node.setAttribute('r', 0));
        for (let n = 0; n < 22; n += 1) {
          const born = .3 + n * .28;
          const age = s - born;
          if (age < 0 || age >= 1.8) continue;
          const life = age / 1.8;
          const node = vapor[n % vapor.length];
          node.setAttribute('cx', round(96 + hash(n, 2) * 48 + 5 * Math.sin(age * 2 + n)));
          node.setAttribute('cy', round(112 - hash(n, 3) * 44 - 34 * easeOut(life)));
          node.setAttribute('r', round(2.5 + 6 * life));
          node.setAttribute('opacity', round(.6 * wetness(born) * (1 - life) * Math.min(1, age / .3)));
        }
        moving.setAttribute('opacity', round(opacity));
      }
      return { render, duration: 8.6, still: 3.6 };
    },

    // Condensación: el vapor del aire forma gotitas en la pared fría del vaso. El vaso, con su
    // agua y sus hielos, está dibujado; `wall` da sus dos orillas a cada altura.
    condensacion(svg) {
      const groups = [svg.querySelector('[data-c-mov]'), svg.querySelector('[data-c-mov2]')];
      const ring = svg.querySelector('[data-anillo]');
      const rand = random(29);
      const wall = (side, y) => side === 0 ? mix(85.93, 88.25, (y - 33.22) / 97.34) : mix(154.04, 151.75, (y - 33.22) / 97.34);
      const drops = Array.from({ length: 34 }, (_, i) => {
        const y = 47 + rand() * 78;
        // Un tercio de las gotas queda sobre el contorno: así se leen por fuera del vaso.
        const onEdge = i % 3 === 0;
        const side = i % 2;
        const x = onEdge ? wall(side, y) + (side ? 1 : -1) * rand() * 1.5
          : wall(0, y) + 4 + rand() * (wall(1, y) - wall(0, y) - 8);
        const g = make('g', {}, svg.querySelector('[data-gotitas]'));
        return {
          x, y, r: 1.5 + rand() * 1.9, appear: .4 + rand() * 4.6,
          body: make('ellipse', { class: 'escena__gota', rx: 0, ry: 0 }, g),
          glint: make('circle', { class: 'escena__brillo', r: 0 }, g)
        };
      });
      [...drops].sort((a, b) => b.r - a.r).slice(0, 4).forEach((drop, i) => {
        drop.run = 4.4 + i * .5;
        drop.trail = make('path', { class: 'escena__rastro-gota', 'stroke-width': round(drop.r * .8) }, svg.querySelector('[data-rastros]'));
      });
      const vapor = Array.from({ length: 10 }, () => make('circle', { class: 'escena__vapor', r: 0 }, svg.querySelector('[data-vapor-puntos]')));
      function render(t) {
        const { s, opacity } = cycle(t, 7.6, 8.1, 8.8);
        for (const d of drops) {
          const grow = easeOut((s - d.appear) / .7);
          let y = d.y;
          let r = d.r * grow;
          if (d.run !== undefined) {
            const fall = easeIn((s - d.run) / 1.2);
            y = mix(d.y, 130, fall);
            if (fall >= 1) r = 0;
            d.trail.setAttribute('d', fall > 0 && fall < 1 ? `M${round(d.x)} ${round(d.y)}V${round(y)}` : '');
          }
          d.body.setAttribute('cx', round(d.x));
          d.body.setAttribute('cy', round(y));
          d.body.setAttribute('rx', round(r * .85));
          d.body.setAttribute('ry', round(r * 1.15));
          d.glint.setAttribute('cx', round(d.x - r * .35));
          d.glint.setAttribute('cy', round(y - r * .35));
          d.glint.setAttribute('r', round(r * .3));
        }
        const wetBase = smooth((s - 5.3) / 1.6);
        ring.setAttribute('rx', round(34 * wetBase));
        ring.setAttribute('ry', round(2.6 * wetBase));
        vapor.forEach((node, i) => {
          const period = 1.7;
          const cycleIndex = Math.floor((s + i * .17) / period);
          const k = ((s + i * .17) % period) / period;
          const active = s > .3 && s < 5.6;
          const left = i % 2 === 0;
          const y = 50 + hash(cycleIndex * 10 + i, 4) * 70;
          const startX = left ? 50 + hash(cycleIndex * 10 + i, 5) * 18 : 172 + hash(cycleIndex * 10 + i, 5) * 18;
          const endX = left ? wall(0, y) - 1 : wall(1, y) + 1;
          node.setAttribute('cx', round(mix(startX, endX, easeIn(k))));
          node.setAttribute('cy', round(y));
          node.setAttribute('r', active ? 1.3 : 0);
          node.setAttribute('opacity', round(.6 * Math.sin(Math.PI * k)));
        });
        groups.forEach(g => g.setAttribute('opacity', round(opacity)));
      }
      return { render, duration: 8.8, still: 5.6 };
    },

    // Sublimación: la naftalina en la cuchara, calentada suave sobre el mechero,
    // se encoge y suelta vapor sin pasar por líquido. La cuchara con su soporte,
    // el mechero y las bolitas están dibujados; aquí se mueven la flama, el
    // vapor y el tamaño de las bolitas. El radio baja parejo: la superficie
    // suelta vapor siempre al mismo ritmo, y por eso la chica se acaba primero.
    sublimacion(svg) {
      const CX = 78, CUENCO = 47.35, BOCA = 78.2;           // el centro del cuenco y la boca del mechero
      const moving = svg.querySelector('[data-c-mov]');
      const [outer, inner] = svg.querySelectorAll('[data-flama-mechero] path');
      const R = [5.1, 4.7, 4.1], INICIO = .9, FIN = 8.2, V = R[0] / (FIN - INICIO);
      const balls = [...svg.querySelectorAll('[data-bolitas] image')];
      const CADA = .06, VIDA = 2.9;                          // sale una bocanada cada .06 s y se deshace en 2.9
      const vapor = Array.from({ length: Math.ceil(VIDA / CADA) }, () => make('circle', { class: 'escena__vapor', r: 0 }, svg.querySelector('[data-vapor]')));
      const radii = s => R.map(r => Math.max(0, r - V * Math.max(0, s - INICIO)));
      // Al encogerse se siguen tocando, juntas en lo más hondo; quedan apoyadas detrás de la orilla de enfrente.
      function places(r) {
        let x = CX - r[0] - r[1] - r[2];
        return r.map(q => { const cx = x + q; x += 2 * q; return [cx, CUENCO + 5 * Math.sqrt(1 - ((cx - CX) / 15.4) ** 2) + .8 - q]; });
      }
      function flame(h, w, sway, y = BOCA) {
        return `M${round(CX - w)} ${y}C${round(CX - w * 1.15)} ${round(y - h * .35)} ${round(CX - w * .5 + sway * .5)} ${round(y - h * .75)} ${round(CX + sway)} ${round(y - h)}`
          + `C${round(CX + w * .5 + sway * .5)} ${round(y - h * .75)} ${round(CX + w * 1.15)} ${round(y - h * .35)} ${round(CX + w)} ${y}Z`;
      }
      function render(t) {
        const { s, opacity } = cycle(t, 9, 9.6, 10.4);
        outer.setAttribute('d', flame(15.5 + .5 * Math.sin(t * 7.3) + .3 * Math.sin(t * 12.1), 2.9, .35 * Math.sin(t * 4.1)));
        inner.setAttribute('d', flame(7 + .25 * Math.sin(t * 8.7), 1.8, .12 * Math.sin(t * 5.3)));
        const r = radii(s), at = places(r);
        balls.forEach((node, i) => {
          const side = 2 * r[i] * 160 / 158.6;                 // la bolita llena 158.6 de los 160 de su imagen
          node.setAttribute('x', round(at[i][0] - side / 2)); node.setAttribute('y', round(at[i][1] - side / 2));
          node.setAttribute('width', round(side)); node.setAttribute('height', round(side));
        });
        vapor.forEach(node => node.setAttribute('r', 0));
        // El vapor de las tres se junta en una sola columna, que ondula al subir y se deshace.
        const latest = Math.floor((s - INICIO) / CADA);
        for (let n = Math.max(0, latest - vapor.length + 1); n <= latest; n += 1) {
          const born = INICIO + n * CADA, age = s - born, life = age / VIDA;
          if (life < 0 || life >= 1) continue;
          const i = n % 3, before = radii(born), size = before[i] / R[0];
          if (size < .08) continue;                            // esa bolita ya se acabó
          const [x, y] = places(before)[i], node = vapor[n % vapor.length], lado = (n * .618034) % 1 * 2 - 1;
          const junta = 1 - .7 * smooth(Math.min(1, life * 2.2)), onda = 4.2 * life * Math.sin(2 * t - 4.4 * life);
          node.setAttribute('cx', round(CX + (x - CX) * junta + onda + lado * 3.4 * life + 2.5 * life * life));
          node.setAttribute('cy', round(y - .6 * before[i] - 35 * life ** .92));
          node.setAttribute('r', round(1.9 + 5 * life));
          node.setAttribute('opacity', round(.3 * Math.sqrt(size) * (1 - life) ** 1.25 * Math.min(1, age / .4)));
        }
        moving.setAttribute('opacity', round(opacity));
      }
      return { render, duration: 10.4, still: 3.6 };
    },

    // Deposición: la escarcha crece en plumas desde las orillas del vidrio, como en una ventana de verdad:
    // de cada tallo salen ramas a 60°, porque así acomoda el hielo sus moléculas, y de las ramas, otras más
    // chicas. La ventana está dibujada y sus cuatro vidrios son huecos: atrás se ve la noche.
    deposicion(svg) {
      const moving = svg.querySelector('[data-c-mov]');
      const layer = svg.querySelector('[data-escarcha]');
      const rand = random(41);
      const PANES = [[67.2, 20.1, 48.1, 47.3], [124.7, 20.1, 48.1, 47.3], [67.6, 76.2, 47.8, 47.9], [125.2, 76.2, 47.5, 47.9]];   // cada vidrio: x, y, ancho, alto
      const SPEED = 7, STEP = 2.3, SIDE = Math.PI / 3;      // lo que crece un tallo en un segundo, cada cuánto echa ramas y a qué ángulo
      const strokes = [];
      // Un trazo de varias líneas que crecen a la vez: `reach` es la más larga.
      function stroke(lines, width, birth, reach, speed) {
        const node = make('path', { class: 'escena__escarcha', 'stroke-width': width, opacity: 0, d: lines.map(l => 'M' + l.map(p => `${round(p[0])} ${round(p[1])}`).join('L')).join('') }, layer);
        strokes.push({ node, birth, reach, duration: reach / speed, last: -1 });
      }
      function feather(x, y, angle, length, birth) {
        const bend = (rand() - .5) * .05, stem = [[x, y]];
        const sides = [];
        let a = angle;
        for (let d = 0; d < length; d += STEP) {
          a += bend;
          x += Math.cos(a) * STEP; y += Math.sin(a) * STEP;
          stem.push([x, y]);
          const u = (d + STEP) / length, size = length * .42 * (1 - u) ** .75 * Math.min(1, .45 + u * 3) * (.82 + rand() * .36);
          if (size > .8) sides.push({ x, y, a, size, at: birth + (d + STEP) / SPEED });
        }
        stroke([stem], .75, birth, length + STEP, SPEED);
        for (const q of sides) {
          const main = [], small = [];
          for (const sign of [-1, 1]) {
            const b = q.a + sign * SIDE, tip = [q.x + Math.cos(b) * q.size, q.y + Math.sin(b) * q.size];
            main.push([[q.x, q.y], tip]);
            for (let e = 1.6; e < q.size - .7; e += 1.7) {
              const px = q.x + Math.cos(b) * e, py = q.y + Math.sin(b) * e, l = Math.min(1.9, (q.size - e) * .5);
              for (const turn of [-1, 1]) small.push([[px, py], [px + Math.cos(b + turn * SIDE) * l, py + Math.sin(b + turn * SIDE) * l]]);
            }
          }
          stroke(main, .48, q.at, q.size, SPEED * .6);
          if (small.length) stroke(small, .3, q.at + q.size / (SPEED * .6) * .45, 1.9, 2.4);
        }
      }
      PANES.forEach(([x, y, w, h]) => {
        const turn = v => (rand() - .5) * v;
        feather(x, y + h, -.86 + turn(.2), 24 + rand() * 6, .4 + rand() * 1.2);
        feather(x + w, y + h, -2.28 + turn(.2), 22 + rand() * 6, .4 + rand() * 1.2);
        feather(x + w * (.4 + rand() * .2), y + h, -Math.PI / 2 + turn(.35), 13 + rand() * 5, 1.2 + rand() * 1.4);
        feather(x, y, .8 + turn(.2), 15 + rand() * 5, 1.4 + rand() * 1.4);
        feather(x + w, y + h * (.3 + rand() * .15), Math.PI + turn(.4), 9 + rand() * 4, 2 + rand() * 1.4);
      });
      const vapor = Array.from({ length: 10 }, () => make('circle', { class: 'escena__punto-vapor', r: 0 }, svg.querySelector('[data-vapor-puntos]')));
      function render(t) {
        const { s, opacity } = cycle(t, 7.8, 8.3, 8.8);
        for (const q of strokes) {
          const g = clamp((s - q.birth) / q.duration);
          if (g === q.last) continue;                        // ya creció entero, o todavía no nace
          q.last = g;
          q.node.setAttribute('opacity', g > 0 ? 1 : 0);
          q.node.setAttribute('stroke-dasharray', g < 1 ? `${round(q.reach * g)} 99` : 'none');
        }
        vapor.forEach((node, i) => {
          const period = 1.6;
          const index = Math.floor((s + i * .16) / period);
          const k = ((s + i * .16) % period) / period;
          const pane = PANES[i % 4];
          node.setAttribute('cx', round(pane[0] + 5 + hash(index * 10 + i, 7) * (pane[2] - 10)));
          node.setAttribute('cy', round(pane[1] + 5 + hash(index * 10 + i, 8) * (pane[3] - 20) + 8 * k));
          node.setAttribute('r', s > .3 && s < 5.5 ? .8 : 0);
          node.setAttribute('opacity', round(.7 * Math.sin(Math.PI * k)));
        });
        moving.setAttribute('opacity', round(opacity));
      }
      return { render, duration: 8.8, still: 6.8 };
    },

    // Licuefacción: el pistón comprime el gas hasta que sus partículas forman
    // un líquido, que queda abajo y se mueve como el del frasco.
    licuefaccion(svg) {
      const moving = svg.querySelector('[data-c-mov]');
      const piston = svg.querySelector('[data-piston]');
      const liquidTint = svg.querySelector('[data-liquido]');
      const pressure = svg.querySelector('[data-presion]');
      const { frames, count, pistonAt } = licuefaccionCuadros();
      const nodes = Array.from({ length: count }, () =>
        make('circle', { class: 'escena__particula', r: 3.4 }, svg.querySelector('[data-particulas]')));
      function render(t) {
        const { s, opacity } = cycle(t, 7, 7.5, 8.2);
        const f = Math.min(frames.length - 1, Math.round(s * 120));
        piston.setAttribute('transform', `translate(0 ${round(pistonAt(s))})`);
        nodes.forEach((node, i) => {
          node.setAttribute('cx', round(frames[f][2 * i]));
          node.setAttribute('cy', round(frames[f][2 * i + 1]));
        });
        liquidTint.setAttribute('opacity', round(.9 * smooth((s - 3.8) / 1.5)));
        pressure.setAttribute('opacity', round(opacity * smooth((s - .8) / .4) * (1 - smooth((s - 4.8) / .5))));
        moving.setAttribute('opacity', round(opacity));
      }
      return { render, duration: 8.2, still: 4.8 };
    }
  };

  /* Licuefacción, cuadro por cuadro (120 por segundo, de s = 0 a 7.5). Hasta
     s = 3.8 es un gas: 24 partículas que chocan sin perder energía dentro del
     cilindro, mientras el émbolo baja (de s = 1 a 4.6). Desde ahí se vuelven
     líquido con el mismo modelo del frasco, a la escala de estas partículas
     (radio 3.4): caen, se juntan en el fondo y se deslizan. Se calcula una
     sola vez, así que cada vuelta es igual y el cuadro fijo es uno de ellos. */
  function licuefaccionCuadros() {
    const R = 3.4, scale = R / 6, count = 24;
    const pistonAt = s => mix(30, 100, smooth((s - 1) / 3.6));
    const box = { left: 88, right: 152, top: pistonAt(0) + 8, bottom: 132 };
    const rand = random(53);
    const particles = [];
    while (particles.length < count) {
      const r = R + .6 * scale * ((particles.length * .618034) % 1);
      const p = { x: box.left + r + rand() * (box.right - box.left - 2 * r), y: box.top + r + rand() * (box.bottom - box.top - 2 * r), r };
      if (particles.some(q => Math.hypot(q.x - p.x, q.y - p.y) < q.r + p.r + 1)) continue;
      const angle = rand() * Math.PI * 2, speed = 55 + rand() * 30;
      p.vx = Math.cos(angle) * speed; p.vy = Math.sin(angle) * speed;
      particles.push(p);
    }
    const step = liquid(particles, box, { surface: 114, scale, seed: 53 });
    const frames = [];
    for (let n = 0; n <= 7.5 * 240; n += 1) {
      if (n % 2 === 0) frames.push(particles.flatMap(p => [p.x, p.y]));
      const s = (n + 1) / 240;
      box.top = pistonAt(s) + 8;
      if (s <= 3.8) {
        for (const p of particles) { p.x += p.vx / 240; p.y += p.vy / 240; }
        for (let pass = 0; pass < 4; pass += 1) {
          collide(particles, 1);
          for (const p of particles) walls(p, box, 1);
        }
      } else step(1 / 240);
    }
    return { frames, count, pistonAt };
  }

  function cambio(svg) {
    const vignette = vignettes[svg.dataset.tipo](svg);
    if (!vignette) return { update() {}, still() {} };
    let t = 0;
    vignette.render(0);
    return {
      update(dt) { t = (t + dt) % vignette.duration; vignette.render(t); },
      still() { vignette.render(vignette.still); }
    };
  }

  /* ---------------- Reloj compartido ---------------- */
  const factories = { estado, fusion, reaccion, disolucion, clasificacion, cambio };
  const scenes = [...document.querySelectorAll('[data-escena]')].map(svg => ({
    svg, visible: false, ...factories[svg.dataset.escena](svg)
  }));
  let frame = 0, previous = 0;

  function stop() { cancelAnimationFrame(frame); frame = 0; previous = 0; }
  function tick(timestamp) {
    frame = 0;
    if (document.hidden || reducedMotion.matches) return;
    const dt = previous ? Math.min((timestamp - previous) / 1000, 1 / 20) : 0;
    previous = timestamp;
    const steps = Math.round(dt * 240) / 240;
    if (steps > 0) for (const scene of scenes) if (scene.visible) scene.update(steps);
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
})();
