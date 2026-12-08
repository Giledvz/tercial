/* Escenas de «El átomo y la radiactividad» (Física, semana 21). Mismo contrato que las demás escenas de
   Tercial: cada escena es { update(dt), still() }; el reloj compartido sólo avanza las escenas visibles y, con
   movimiento reducido, cada una dibuja su cuadro final. Al llegar a su pantalla en la tele (tercial:diapositiva)
   o con «Repetir», vuelve a empezar. Este módulo atiende dos escenas: data-escena-fisica="niveles" y "vida".

   ---------------- Los niveles del hidrógeno ----------------
   Los niveles n = 1 a 6, a escala: la altura mide la energía, E_n = −13.6 eV/n², con el 0 arriba
   (y = 40 − K·E, con K = 17 px por eV: el nivel 1 queda en y = 271.2). El electrón está en el nivel 3. Salta
   al 2: desaparece de uno y aparece en el otro, sin deslizarse, y sale un fotón con la energía de la diferencia,
   E_3 − E_2 = 13.6 (1/4 − 1/9) ≈ 1.89 eV, de luz roja: λ = hc/E = 1239.84 eV·nm / 1.8889 eV ≈ 656 nm. Luego
   salta al 1 y sale un fotón de 13.6 (1 − 1/4) = 10.2 eV, ultravioleta (λ ≈ 122 nm): no se ve, va en gris. Cada
   fotón ondula con su longitud de onda a escala (el rojo, cada 24 px; el ultravioleta, cada 4.4 px: más
   energía, onda más corta). Después la escala se acerca (de 17 a 137.5 px por eV; una barra de 1 eV dice
   cuánto) y aparecen los niveles del 7 al 30: se amontonan cerca de 0 sin pasarlo. Todo se comprueba al
   cargar.

   ---------------- La vida media ----------------
   80 g de yodo-131, con vida media de 8 días. La curva m = 80 (1/2)^(t/8) se dibuja sola, punto por punto
   (un punto cada décimo de día: nada de rectas entre las marcas), de t = 0 a t = 40 días. En cada vida media
   se marca el punto: 80 g en 0, 40 en 8, 20 en 16, 10 en 24 y 5 en 32. Baja cada vez más despacio y nunca toca
   el eje: en 40 días quedan 2.5 g. No se dibujan núcleos sueltos: con pocos, la mitad no se cumple exacta. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r2 = v => Math.round(v * 100) / 100;
const suave = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
const sube = (t, desde, dura = 0.5) => clamp((t - desde) / dura);
const baja = (t, desde, dura = 0.5) => 1 - clamp((t - desde) / dura);
const largo = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const MENOS = '−';
const NB = ' ';
// Punto decimal y signo menos tipográfico: −1.51, 1.89.
const fmt = (x, d = 2) => { const v = Math.round(x * 10 ** d) / 10 ** d; return (v < 0 ? MENOS : '') + String(Math.abs(v)); };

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
const camino = pts => pts.length > 1 ? 'M' + pts.map(p => `${r2(p[0])},${r2(p[1])}`).join('L') : 'M0,0';
// La parte ya dibujada de la quebrada «puntos», hasta «s» px desde el inicio.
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
const largoDe = pts => pts.slice(1).reduce((s, q, i) => s + largo(pts[i], q), 0);
// El reloj de cada escena, «Repetir» y la llegada a su pantalla. Sin movimiento, el cuadro final.
function reloj(svg, fin, draw) {
  const raiz = svg.closest('.ar-bloque') || svg.closest('.leccion-escena');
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
// Lo que mide un letrero, en px de la escena, con una letra más grande que la que usa (en el celular, 13 px): las
// cifras y las letras miden unos 0.6 em; el espacio, 0.28. Para comprobar al cargar que ningún letrero toca
// otro ni una raya (las pruebas de fotogramas sí lo miden, con getBBox).
const FS = 14;
const anchoDe = s => [...s].reduce((w, ch) => w + (ch === ' ' || ch === NB ? 0.28 : 0.6), 0) * FS;
function caja(x, y, txt, ancla = 'start') {
  const w = anchoDe(txt), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - 0.74 * FS, y1: y + 0.2 * FS, txt };
}
const seEncima = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/* ==================================================================
   Los niveles del hidrógeno
   ================================================================== */
const En = n => -13.6 / (n * n);
const HC = 1239.84;                 // h·c en eV·nm: λ = HC / E
const NV = {
  Y0: 40, K1: 17, K2: 137.5,        // y = Y0 − K·E
  X0: 96, X1: 232,                  // las rayas de los niveles
  XE: 190, XS: 176,                 // el electrón y la flecha del salto
  XN: 238, XL: 88,                  // los letreros de n (a la derecha) y de la energía (a la izquierda)
  XF0: 200, XF1: 328, XT: 336,      // el fotón: de dónde a dónde, y sus letreros
  BX: 470, BY: 120,                 // la barra de 1 eV
  AMP: 4, PXNM: 24 / 656.3,         // el fotón ondula a escala: 24 px por cada 656.3 nm
  NMAX: 30
};
const yDe = (E, K) => NV.Y0 - K * E;
// Los dos saltos de la escena: de dónde, a dónde, su energía y su longitud de onda.
const SALTOS = [[3, 2], [2, 1]].map(([de, a]) => {
  const E = En(de) - En(a), lambda = HC / E;
  return { de, a, E, lambda };
});
const COLOR_DE = l => l < 400 ? 'ultravioleta' : l > 750 ? 'infrarroja' : l > 620 ? 'roja' : l > 480 ? 'azul verdosa' : l > 425 ? 'azul violeta' : 'violeta';
// Los letreros de cada fotón, desde sus números: «≈ 1.89 eV» y «luz roja, ≈ 656 nm»; o «10.2 eV»,
// «ultravioleta:» y «no se ve».
const exacto = x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;
function letrerosFoton(s) {
  const e = (exacto(s.E) ? '' : '≈' + NB) + fmt(s.E) + NB + 'eV';
  const c = COLOR_DE(s.lambda);
  if (c === 'ultravioleta' || c === 'infrarroja') return [e, c === 'ultravioleta' ? 'ultravioleta:' : 'infrarroja:', 'no se ve'];
  return [e, 'luz ' + c + ', ≈' + NB + Math.round(s.lambda) + NB + 'nm'];
}
// La energía de cada nivel, como en la tabla de la lección.
const TABLA = { 1: '−13.6', 2: '−3.4', 3: '≈' + NB + '−1.51', 4: '−0.85', 5: '≈' + NB + '−0.54', 6: '≈' + NB + '−0.38' };
// El horario, en segundos.
const TN = (() => {
  const t = { aparece: 0.6 };
  t.salto1 = 2.2; t.brinco1 = t.salto1 + 0.5; t.foton1 = t.brinco1 + 0.1; t.letreros1 = t.foton1 + 2.0;
  t.salto2 = t.letreros1 + 2.2; t.brinco2 = t.salto2 + 0.5; t.foton2 = t.brinco2 + 0.1; t.letreros2 = t.foton2 + 2.0;
  t.apaga = t.letreros2 + 2.6; t.zoom = t.apaga + 0.7; t.ZOOM = 4.0; t.letreros3 = t.zoom + t.ZOOM + 0.2;
  t.fin = t.letreros3 + 1.0;
  return t;
})();
// Lo que pasa en el instante t: la escala, dónde está el electrón, cuánto va de cada flecha y fotón, y la
// opacidad de cada grupo de letreros.
function niveles(t) {
  const z = suave((t - TN.zoom) / TN.ZOOM);
  const K = NV.K1 + (NV.K2 - NV.K1) * z;
  const nivel = t < TN.brinco1 ? 3 : t < TN.brinco2 ? 2 : 1;
  const apaga = baja(t, TN.apaga, 0.6);
  return {
    K, z, nivel,
    electron: sube(t, TN.aparece, 0.4) * apaga,
    flecha: [sube(t, TN.salto1, 0.5), sube(t, TN.salto2, 0.5)],
    foton: [sube(t, TN.foton1, 2.0), sube(t, TN.foton2, 2.0)],
    letreros: [sube(t, TN.letreros1, 0.5), sube(t, TN.letreros2, 0.5)],
    apaga,
    // Al acercarse: se van los letreros de 1, 2 y «4, 5, 6…»; llegan los niveles de arriba y sus letreros.
    abajo: baja(t, TN.zoom, 0.5),
    arriba: sube(t, TN.zoom + 1.0, 2.0),
    cerca: sube(t, TN.letreros3, 0.6)
  };
}
// El fotón: una onda a lo largo de x, a la altura de la mitad del salto, con su longitud de onda a escala.
function onda(s, K) {
  const y = (yDe(En(s.de), K) + yDe(En(s.a), K)) / 2, lpx = s.lambda * NV.PXNM, pts = [];
  const paso = Math.min(0.5, lpx / 16);
  for (let x = NV.XF0; x <= NV.XF1 + 1e-9; x += paso) pts.push([x, y + NV.AMP * Math.sin(2 * Math.PI * (x - NV.XF0) / lpx)]);
  return { y, lpx, pts };
}
const ONDAS = SALTOS.map(s => onda(s, NV.K1));
// Dónde van los letreros, a una escala K.
function letrerosNiveles(K) {
  const L = [];
  const y = n => yDe(En(n), K) + 4;
  L.push({ id: 'cero', x: NV.XL, y: NV.Y0 + 4, txt: '0' + NB + 'eV', ancla: 'end', grupo: 'siempre' });
  for (const n of [1, 2, 3]) {
    L.push({ id: 'E' + n, x: NV.XL, y: y(n), txt: TABLA[n] + NB + 'eV', ancla: 'end', grupo: n === 3 ? 'siempre' : 'abajo' });
    L.push({ id: 'n' + n, x: NV.XN, y: y(n), txt: 'n' + NB + '=' + NB + n, ancla: 'start', grupo: n === 3 ? 'siempre' : 'abajo' });
  }
  L.push({ id: 'mas', x: NV.XN, y: (yDe(En(4), K) + yDe(En(6), K)) / 2 + 4, txt: '4, 5, 6…', ancla: 'start', grupo: 'abajo' });
  for (const n of [4, 5, 6]) {
    L.push({ id: 'E' + n, x: NV.XL, y: y(n), txt: TABLA[n] + NB + 'eV', ancla: 'end', grupo: 'cerca' });
    L.push({ id: 'n' + n, x: NV.XN, y: y(n), txt: 'n' + NB + '=' + NB + n, ancla: 'start', grupo: 'cerca' });
  }
  L.push({ id: 'mas2', x: NV.XN, y: (yDe(En(8), K) + yDe(En(9), K)) / 2 + 4, txt: '7, 8, 9…', ancla: 'start', grupo: 'cerca' });
  L.push({ id: 'libre', x: NV.XN, y: NV.Y0 + 4, txt: 'en 0, queda libre', ancla: 'start', grupo: 'cerca' });
  SALTOS.forEach((s, k) => {
    const w = ONDAS[k];
    letrerosFoton(s).forEach((txt, j) => L.push({ id: 'f' + k + '_' + j, x: NV.XT, y: w.y - 2 + 16 * j, txt, ancla: 'start', grupo: 'foton' + k }));
  });
  L.push({ id: 'barra', x: NV.BX - 6, y: NV.BY + K / 2 + 4, txt: '1' + NB + 'eV', ancla: 'end', grupo: 'siempre' });
  return L;
}

function escenaNiveles(svg) {
  // Las rayas de los niveles: 1 a 6 desde el principio; 7 a 30, tenues, al acercarse. El 0, punteado.
  const cero = make('path', { class: 'ar-cero', d: `M${NV.X0},${NV.Y0}H${NV.X1}` }, svg);
  const rayas = [];
  for (let n = 1; n <= NV.NMAX; n++) rayas.push(make('path', { class: n <= 6 ? 'ar-nivel' : 'ar-nivel ar-nivel--alto' }, svg));
  // Las flechas de los saltos y los fotones.
  const flechas = SALTOS.map(() => ({ asta: make('path', { class: 'ar-salto' }, svg), punta: make('path', { class: 'ar-salto__punta' }, svg) }));
  const fotones = SALTOS.map(s => {
    const visible = s.lambda >= 400 && s.lambda <= 750;
    return {
      onda: make('path', { class: visible ? 'ar-foton ar-foton--rojo' : 'ar-foton ar-foton--uv' }, svg),
      punta: make('path', { class: visible ? 'ar-foton__punta ar-foton__punta--rojo' : 'ar-foton__punta ar-foton__punta--uv' }, svg)
    };
  });
  const electron = make('circle', { class: 'ar-electron', r: 5, cx: NV.XE, cy: 0 }, svg);
  const barra = make('path', { class: 'ar-barra' }, svg);
  // Los letreros.
  const nodos = {};
  for (const l of letrerosNiveles(NV.K1)) {
    const fuerte = /^f/.test(l.id) ? 'ar-valor' : 'ar-rotulo';
    nodos[l.id] = texto({ class: fuerte, 'text-anchor': l.ancla, x: l.x, y: l.y }, svg, l.txt);
  }

  return reloj(svg, TN.fin, t => {
    const e = niveles(t), K = e.K;
    set(cero, { d: `M${NV.X0},${NV.Y0}H${NV.X1}` });
    rayas.forEach((r, i) => {
      const n = i + 1, y = yDe(En(n), K);
      set(r, { d: y < 300 ? `M${NV.X0},${r2(y)}H${NV.X1}` : 'M0,0', opacity: n <= 6 ? 1 : r2(e.arriba) });
    });
    // El electrón, en su nivel: salta, no se desliza.
    // Lo que no se ve no se dibuja: al acercarse, el nivel 1 y sus letreros quedan muy abajo del cuadro.
    const ye = yDe(En(e.nivel), K);
    set(electron, { cy: ye, opacity: r2(e.electron), display: e.electron > 0 && ye < 300 ? 'inline' : 'none' });
    SALTOS.forEach((s, k) => {
      const ya = yDe(En(s.de), K), yb = yDe(En(s.a), K), f = e.flecha[k];
      const y1 = ya + (yb - ya) * f;
      const visible = f > 0 && e.apaga > 0;
      set(flechas[k].asta, { d: visible ? `M${NV.XS},${r2(ya)}V${r2(Math.max(ya, y1 - 6))}` : 'M0,0', opacity: r2(e.apaga) });
      set(flechas[k].punta, { d: visible && f > 0.3 ? `M${NV.XS},${r2(y1)}L${NV.XS - 3.5},${r2(y1 - 7)}L${NV.XS + 3.5},${r2(y1 - 7)}Z` : 'M0,0', opacity: r2(e.apaga) });
      const w = ONDAS[k], L = largoDe(w.pts), ve = e.foton[k] > 0 && e.apaga > 0;
      const dib = hasta(w.pts, L * e.foton[k]);
      set(fotones[k].onda, { d: ve ? camino(dib) : 'M0,0', opacity: r2(e.apaga) });
      const p = dib[dib.length - 1];
      set(fotones[k].punta, { d: ve && e.foton[k] > 0.05 ? `M${r2(p[0] + 6)},${r2(w.y)}L${r2(p[0])},${r2(w.y - 4)}L${r2(p[0])},${r2(w.y + 4)}Z` : 'M0,0', opacity: r2(e.apaga) });
    });
    // La barra de 1 eV crece con la escala.
    set(barra, { d: `M${NV.BX - 3},${NV.BY}H${NV.BX + 3}M${NV.BX},${NV.BY}V${r2(NV.BY + K)}M${NV.BX - 3},${r2(NV.BY + K)}H${NV.BX + 3}` });
    const op = { siempre: 1, abajo: e.abajo, cerca: e.cerca, foton0: e.letreros[0] * e.apaga, foton1: e.letreros[1] * e.apaga };
    for (const l of letrerosNiveles(K)) {
      const visible = op[l.grupo] > 0 && l.y < 296;
      set(nodos[l.id], { x: l.x, y: l.y, opacity: visible ? r2(op[l.grupo]) : 0, display: visible ? 'inline' : 'none' });
    }
  });
}

/* ==================================================================
   La vida media
   ================================================================== */
const VI = {
  OX: 60, OY: 250, PXD: 10, PXG: 2.5,  // el origen; 10 px por día y 2.5 px por gramo
  M0: 80, T: 8, TMAX: 40, PASO: 0.1,   // 80 g de yodo-131, vida media de 8 días; un punto cada 0.1 día
  P0: 0.6, SEG: 2.4, MARCA: 0.4, MIRA: 0.6
};
const masaEn = t => VI.M0 * Math.pow(0.5, t / VI.T);
const xT = t => VI.OX + VI.PXD * t;
const yM = m => VI.OY - VI.PXG * m;
const CURVA = (() => {
  const pts = [];
  for (let k = 0; k <= VI.TMAX / VI.PASO + 1e-9; k++) { const t = r2(k * VI.PASO); pts.push([xT(t), yM(masaEn(t)), t]); }
  return pts;
})();
const MARCAS = [0, 1, 2, 3, 4].map(k => ({ k, t: k * VI.T, m: VI.M0 / 2 ** k }));
// El horario: la marca de 80 g; luego cada tramo de una vida media, y su marca (la del último tramo no).
const TV = (() => {
  const tramos = [];
  let t = VI.P0 + VI.MARCA;
  for (let k = 1; k <= VI.TMAX / VI.T; k++) {
    const empieza = t; t += VI.SEG;
    const marca = k <= 4 ? t : null;
    if (marca !== null) t += VI.MARCA + VI.MIRA;
    tramos.push({ k, empieza, termina: empieza + VI.SEG, marca });
  }
  return { tramos, fin: t + 0.6 };
})();
// Hasta qué día va la curva en el instante t: dentro de cada tramo, con un arranque y una llegada suaves.
function vida(t) {
  let dia = 0;
  for (const s of TV.tramos) {
    if (t >= s.termina) dia = s.k * VI.T;
    else if (t > s.empieza) { dia = (s.k - 1) * VI.T + VI.T * suave((t - s.empieza) / VI.SEG); break; }
    else break;
  }
  const marcas = MARCAS.map(m => m.k === 0 ? sube(t, VI.P0, VI.MARCA) : sube(t, TV.tramos[m.k - 1].marca, VI.MARCA));
  return { dia, marcas };
}
function letrerosVida() {
  const L = [];
  for (const m of MARCAS) L.push({ id: 'm' + m.k, x: xT(m.t) + 6, y: yM(m.m) - 8, txt: m.m + NB + 'g', ancla: 'start' });
  for (let d = 0; d <= VI.TMAX; d += VI.T) L.push({ id: 'x' + d, x: xT(d), y: VI.OY + 16, txt: String(d), ancla: 'middle' });
  for (let g = 0; g <= VI.M0; g += 20) L.push({ id: 'y' + g, x: VI.OX - 8, y: yM(g) + 4, txt: String(g), ancla: 'end' });
  L.push({ id: 'ejeX', x: xT(VI.TMAX), y: VI.OY + 34, txt: 't (días)', ancla: 'end' });
  L.push({ id: 'ejeY', x: VI.OX - 8, y: yM(VI.M0) - 16, txt: 'm (g)', ancla: 'end' });
  L.push({ id: 'vm', x: xT(VI.TMAX), y: 60, txt: 'vida media: 8' + NB + 'días', ancla: 'end' });
  return L;
}

function escenaVida(svg) {
  // Los ejes y sus marcas.
  make('path', { class: 'ar-eje', d: `M${VI.OX},${yM(VI.M0) - 10}V${VI.OY}H${xT(VI.TMAX) + 10}` }, svg);
  let marcasEje = '';
  for (let d = VI.T; d <= VI.TMAX; d += VI.T) marcasEje += `M${xT(d)},${VI.OY}v5`;
  for (let g = 20; g <= VI.M0; g += 20) marcasEje += `M${VI.OX},${yM(g)}h-5`;
  make('path', { class: 'ar-eje', d: marcasEje }, svg);
  // Las guías de cada vida media, la curva y sus marcas.
  const guias = MARCAS.map(m => make('path', { class: 'ar-guia', d: m.k ? `M${xT(m.t)},${r2(yM(m.m))}V${VI.OY}` : 'M0,0' }, svg));
  const curva = make('path', { class: 'ar-curva' }, svg);
  const puntos = MARCAS.map(m => make('circle', { class: 'ar-marca', cx: xT(m.t), cy: yM(m.m), r: 4 }, svg));
  const nodos = {};
  for (const l of letrerosVida()) nodos[l.id] = texto({ class: /^m\d/.test(l.id) ? 'ar-valor' : 'ar-rotulo', 'text-anchor': l.ancla, x: l.x, y: l.y }, svg, l.txt);

  return reloj(svg, TV.fin, t => {
    const e = vida(t);
    const n = Math.floor(e.dia / VI.PASO + 1e-9), pts = CURVA.slice(0, n + 1).map(p => [p[0], p[1]]);
    if (e.dia > CURVA[n][2] + 1e-9) pts.push([xT(e.dia), yM(masaEn(e.dia))]);
    set(curva, { d: e.dia > 0 ? camino(pts) : 'M0,0' });
    MARCAS.forEach((m, i) => {
      set(puntos[i], { opacity: r2(e.marcas[i]) });
      set(guias[i], { opacity: r2(e.marcas[i]) });
      set(nodos['m' + m.k], { opacity: r2(e.marcas[i]) });
    });
  });
}

/* ---------------- Se comprueba al cargar ---------------- */
const PRUEBA = (() => {
  const error = m => { throw new Error('atomo-radiactividad: ' + m); };
  // Los niveles: a escala (la altura mide la energía); los dos fotones, con la energía de la diferencia y la
  // longitud de onda que le toca; el rojo, rojo, y el del nivel 1, ultravioleta.
  for (let n = 1; n <= NV.NMAX; n++) {
    const y = yDe(En(n), NV.K1);
    if (Math.abs(y - (40 + 17 * 13.6 / (n * n))) > 1e-9) error('el nivel ' + n + ' no está a escala');
    if (y <= NV.Y0) error('un nivel pasa de 0');
    if (n > 1 && !(yDe(En(n), NV.K2) < yDe(En(n - 1), NV.K2))) error('los niveles no van en orden');
  }
  if (Math.abs(yDe(En(1), NV.K1) - 271.2) > 1e-9) error('el nivel 1 no queda en 271.2');
  const [s32, s21] = SALTOS;
  if (Math.abs(s32.E - 13.6 * (1 / 4 - 1 / 9)) > 1e-12 || fmt(s32.E) !== '1.89') error('el fotón de 3 a 2 no lleva ≈ 1.89 eV');
  if (Math.abs(s21.E - 10.2) > 1e-12) error('el fotón de 2 a 1 no lleva 10.2 eV');
  if (Math.round(s32.lambda) !== 656 || COLOR_DE(s32.lambda) !== 'roja') error('el fotón de 3 a 2 no es rojo de 656 nm');
  if (!(s21.lambda < 400)) error('el fotón de 2 a 1 no es ultravioleta');
  if (Math.abs(HC / (En(4) - En(2)) - 486.2) > 0.5 || COLOR_DE(HC / (En(4) - En(2))) !== 'azul verdosa') error('el de 4 a 2 no es azul verdoso de 486 nm');
  if (letrerosFoton(s32).join('|') !== ['≈' + NB + '1.89' + NB + 'eV', 'luz roja, ≈' + NB + '656' + NB + 'nm'].join('|') ||
    letrerosFoton(s21).join('|') !== ['10.2' + NB + 'eV', 'ultravioleta:', 'no se ve'].join('|')) error('los letreros de los fotones no dicen sus números');
  // Cada onda mide su longitud de onda a escala: el ultravioleta, más corta que el rojo en la misma razón.
  if (Math.abs(ONDAS[0].lpx / ONDAS[1].lpx - s32.lambda / s21.lambda) > 1e-12) error('las ondas no van a escala');
  // La flecha de cada salto mide la diferencia de energía.
  for (const s of SALTOS) if (Math.abs(Math.abs(yDe(En(s.a), NV.K1) - yDe(En(s.de), NV.K1)) - NV.K1 * s.E) > 1e-9) error('una flecha no mide su salto');
  // Al acercarse: −1.6 eV queda dentro del cuadro y la barra de 1 eV también.
  if (yDe(-1.6, NV.K2) > 262 || NV.BY + NV.K2 > 290) error('al acercarse, algo sale del cuadro');
  // Ningún letrero se encima con otro de los que se ven a la vez, ni sale del cuadro (al principio, con los
  // fotones, y al final, cerca de 0).
  const juntos = (K, grupos) => letrerosNiveles(K).filter(l => grupos.includes(l.grupo)).map(l => caja(l.x, l.y, l.txt, l.ancla));
  for (const [K, grupos] of [[NV.K1, ['siempre', 'abajo', 'foton0', 'foton1']], [NV.K2, ['siempre', 'cerca']]]) {
    const cs = juntos(K, grupos);
    for (let i = 0; i < cs.length; i++) {
      if (cs[i].x0 < 0 || cs[i].x1 > 480 || cs[i].y0 < 0 || cs[i].y1 > 300) error(`«${cs[i].txt}» sale del cuadro`);
      for (let j = i + 1; j < cs.length; j++) if (seEncima(cs[i], cs[j])) error(`«${cs[i].txt}» se encima con «${cs[j].txt}»`);
    }
    // Los letreros de la izquierda terminan antes de las rayas; los de la derecha empiezan después.
    for (const c of cs) if (c.x1 > NV.X0 - 4 && c.x0 < NV.X1 + 4) error(`«${c.txt}» toca las rayas`);
  }
  // Ningún fotón toca un letrero de n.
  for (const w of ONDAS) for (const l of letrerosNiveles(NV.K1).filter(x => /^n\d/.test(x.id) || x.id === 'mas')) {
    const c = caja(l.x, l.y, l.txt, l.ancla);
    if (w.pts.some(p => p[0] >= c.x0 && p[0] <= c.x1 && p[1] >= c.y0 && p[1] <= c.y1)) error(`un fotón toca «${l.txt}»`);
  }
  // La vida media: cada punto de la curva está sobre m = 80 (1/2)^(t/8); los tramos son cortos (curva, no
  // rectas); las marcas, en cada vida media, con su masa; nunca toca el eje.
  let peor = 0, tramo = 0;
  CURVA.forEach((p, i) => {
    peor = Math.max(peor, Math.abs(p[1] - (VI.OY - VI.PXG * 80 * Math.pow(2, -p[2] / 8))));
    if (i) tramo = Math.max(tramo, largo(CURVA[i - 1], p));
  });
  if (peor > 1e-9) error('la curva no es la de la vida media');
  if (tramo > 3) error('la curva tiene tramos rectos largos');
  if (MARCAS.map(m => m.m).join(',') !== '80,40,20,10,5' || MARCAS.map(m => m.t).join(',') !== '0,8,16,24,32') error('las marcas no son las de cada vida media');
  if (!(CURVA[CURVA.length - 1][1] < VI.OY - 5)) error('la curva toca el eje');
  if (Math.abs(masaEn(40) - 2.5) > 1e-12) error('en 40 días no quedan 2.5 g');
  const cv = letrerosVida().map(l => caja(l.x, l.y, l.txt, l.ancla));
  for (let i = 0; i < cv.length; i++) {
    if (cv[i].x0 < 0 || cv[i].x1 > 480 || cv[i].y0 < 0 || cv[i].y1 > 300) error(`«${cv[i].txt}» sale del cuadro`);
    for (let j = i + 1; j < cv.length; j++) if (seEncima(cv[i], cv[j])) error(`«${cv[i].txt}» se encima con «${cv[j].txt}»`);
    // Ningún letrero toca la curva.
    if (CURVA.some(p => p[0] >= cv[i].x0 && p[0] <= cv[i].x1 && p[1] >= cv[i].y0 && p[1] <= cv[i].y1)) error(`«${cv[i].txt}» toca la curva`);
  }
  // El horario: cada tramo dura lo mismo y las marcas llegan al terminar su tramo.
  for (const s of TV.tramos) if (Math.abs(s.termina - s.empieza - VI.SEG) > 1e-12 || (s.marca !== null && s.marca !== s.termina)) error('el horario de la curva no cuadra');
  return { niveles: 'ok', vida: 'ok', fotones: SALTOS.map(s => [s.de, s.a, r2(s.E), r2(s.lambda)]), peorCurva: peor, tramoMax: r2(tramo) };
})();

/* ---------------- Reloj compartido ---------------- */
const factories = { niveles: escenaNiveles, vida: escenaVida };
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
window.__atomoRadiactividad = { NV, TN, SALTOS, ONDAS, VI, TV, CURVA, MARCAS, PRUEBA, niveles, vida, letrerosNiveles, letrerosVida, letrerosFoton, En, yDe };
