/* figuras.js — las figuras que acompañan a las cuentas de Matemáticas.

   Un dibujo se pide en el HTML y se hace solo al cargar:
     <svg data-fig="triangulo" data-o='{"a":8,"b":15,"C":60,"lados":{"a":"a = 8","b":"b = 15","c":"c = ?"},
          "angulos":{"C":"60°"},"busca":"c"}' role="img" aria-label="…"></svg>
   Tres tipos: triangulo, circulo (el de radio 1, con el triángulo del ángulo) y plano (puntos, rectas, curvas
   y ondas). Lo escrito vale lo que mide lo dibujado: los vértices salen de las medidas, no se acomodan a ojo.

   El color del nivel marca una sola cosa: lo que se busca o lo que cambia. Todo lo demás va en los neutros.
   Las clases y los tamaños viven en matematicas.css (.fg-…). Las unidades son las del viewBox: en la tele, una
   figura de 400 de ancho ocupa unas 40 u, así que 20 de letra miden 2 u.

   Lo que se mueve con el dedo ("mueve": true) lleva un asa: se arrastra, o se enfoca y se mueve con las
   flechas. Al moverse, escribe sus valores en los [data-dice="…"] de su pantalla y avisa al espejo para que la
   tele repita lo mismo. */

const NS = 'http://www.w3.org/2000/svg';
const G = Math.PI / 180;
const r2 = v => Math.round(v * 100) / 100;
export const menos = s => String(s).replace(/-/g, '−');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function pon(n, attrs) {
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) n.removeAttribute(k); else n.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  }
  return n;
}
export function crea(tag, attrs, padre) {
  const n = pon(document.createElementNS(NS, tag), attrs || {});
  if (padre) padre.appendChild(n);
  return n;
}
export function rotulo(padre, x, y, s, clase = '', attrs = {}) {
  const t = crea('text', { x, y, class: 'fg-t ' + clase, 'text-anchor': 'middle', ...attrs }, padre);
  // «a_1» baja el índice y «x^2» sube el exponente, sin medir el texto.
  const partes = menos(s).split(/([_^]\{[^}]+\}|[_^].)/).filter(Boolean);
  if (partes.length === 1) { t.textContent = partes[0]; return t; }
  let baja = 0;
  partes.forEach(p => {
    const m = /^([_^])\{?([^}]+)\}?$/.exec(p), d = m ? (m[1] === '_' ? 5 : -8) : 0;
    const n = crea('tspan', { dy: d - baja, class: m ? 'fg-indice' : null }, t);
    n.textContent = m ? m[2] : p; baja = d;
  });
  return t;
}
// Una fracción apilada con la raya en (x, y); signo va a la izquierda. Devuelve su medio ancho.
export function fraccion(padre, x, y, num, den, clase = '', signo = '') {
  const g = crea('g', { class: 'fg-fr ' + clase }, padre), w = Math.max(num.length, den.length) * 5.8 + 4;
  rotulo(g, x, y - 7, num, clase); rotulo(g, x, y + 21, den, clase);
  crea('line', { x1: x - w, x2: x + w, y1: y, y2: y, class: 'fg-raya' }, g);
  if (signo) rotulo(g, x - w - 9, y + 7, signo, clase);
  return w;
}

/* ---------- Lo que se mueve ---------- */
const enSvg = (svg, e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());

// Un asa redonda. mueve(x, y) recibe dónde va el dedo, en unidades del dibujo; pasa(±1) es una flecha del teclado.
export function asa(svg, nombre, { mueve, pasa, r = 11 }) {
  const g = crea('g', { class: 'fg-asa', tabindex: 0, role: 'slider', 'aria-label': nombre, 'aria-valuenow': 0 }, svg);
  crea('circle', { r: r * 3.1, class: 'fg-asa__zona' }, g);
  crea('circle', { r, class: 'fg-asa__halo' }, g);
  crea('circle', { r, class: 'fg-asa__punto', style: r < 11 ? `stroke-width:${r2(r * .4)}` : null }, g);
  let activa = false;
  // El dedo arrastra el asa y no la página: dentro de un SVG touch-action no cuenta, y el navegador soltaba el asa.
  g.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  g.addEventListener('pointerdown', e => {
    activa = true;
    try { g.setPointerCapture(e.pointerId); } catch (_) { /* sin captura también se arrastra */ }
    e.preventDefault();
    const p = enSvg(svg, e); mueve(p.x, p.y, true);
  });
  g.addEventListener('pointermove', e => { if (activa) { const p = enSvg(svg, e); mueve(p.x, p.y, false); } });
  for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) g.addEventListener(fin, () => { activa = false; });
  g.addEventListener('keydown', e => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); e.stopPropagation(); pasa(d, e.key);
  });
  return { g, en: (x, y, dicho) => { pon(g, { transform: `translate(${r2(x)} ${r2(y)})` }); if (dicho) g.setAttribute('aria-valuetext', dicho); } };
}

// Avisa que algo se movió: el espejo lo repite en la tele. «quieta» le dice a leccion.js que no vuelva a medir
// la pantalla: la letra no cambia de tamaño mientras se arrastra.
export function avisa(svg) {
  if (svg.__avisando) return;
  svg.__avisando = true;
  requestAnimationFrame(() => {
    svg.__avisando = false;
    svg.dispatchEvent(new CustomEvent('tercial:cambia', { bubbles: true, detail: { quieta: true } }));
  });
}
export function refleja(svg, estado, aplica) {
  const d = svg.closest('[data-diapositiva]');
  if (d && !d.__espejo) d.__espejo = { estado, aplica: v => { if (v != null && JSON.stringify(v) !== JSON.stringify(estado())) aplica(v); } };
}
// Escribe en la pantalla lo que vale cada cosa: <span data-dice="sen"></span>.
// Cada dibujo escribe en su pantalla. Si adentro va otra pantalla, con su propio dibujo, ésa no se toca.
const letreros = d => [...d.querySelectorAll('[data-dice]')].filter(n => (n.closest('[data-diapositiva]') || d) === d);
export function dice(svg, valores) {
  const d = svg.closest('[data-diapositiva]') || svg.parentElement;
  letreros(d).forEach(n => { const v = valores[n.dataset.dice]; if (v != null && n.__v !== v) { n.innerHTML = v; n.__v = v; } });
}
// La letra se mide con lo más largo que puede llegar a decir cada cosa: al mover, ni se sale ni cambia de tamaño.
// «todos» regresa los valores de cada estado; se calculan una vez, la primera vez que se mide la pantalla.
export function largos(svg, todos) {
  const d = svg.closest('[data-diapositiva]');
  if (!d) return;
  const largo = h => String(h).replace(/<span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span>/g, (_, a, b) => (a.length > b.length ? a : b) + '·').replace(/<[^>]+>/g, '').length;
  let maximo = null;
  d.__largos = pone => {
    if (!maximo) {
      maximo = {}; const alto = {};
      todos().forEach(v => { for (const k in v) if (v[k] != null) { if (/fr__n/.test(v[k])) alto[k] = true; if (maximo[k] == null || largo(v[k]) > largo(maximo[k])) maximo[k] = v[k]; } });
      for (const k in alto) if (!/fr__n/.test(maximo[k])) maximo[k] += '<span class="fr" style="width:0;margin:0;padding:0;overflow:hidden"><span class="fr__n">1</span><span class="fr__d">1</span></span>';
    }
    letreros(d).forEach(n => {
      const m = maximo[n.dataset.dice];
      if (m == null) return;
      if (pone) { n.__antes = n.innerHTML; n.innerHTML = m; } else if (n.__antes != null) { n.innerHTML = n.__antes; n.__antes = null; }
    });
  };
}
const frHtml = (n, d) => `<span class="fr"><span class="fr__n">${n}</span><span class="fr__d">${d}</span></span>`;

/* ================= El triángulo =================
   Medidas: tres lados, o dos lados y su ángulo, o dos ángulos y un lado (a, b, c · A, B, C en grados).
   base: "CA" pone C abajo a la izquierda y A abajo a la derecha (el tercero, arriba). */
export function resuelve({ a, b, c, A, B, C }) {
  const L = { a, b, c }, N = { A, B, C }, de = { a: 'A', b: 'B', c: 'C' }, K = ['a', 'b', 'c'];
  for (let i = 0; i < 6; i++) {
    const an = K.filter(k => N[de[k]] != null);
    if (an.length === 2) { const f = K.find(k => N[de[k]] == null); N[de[f]] = 180 - N[de[an[0]]] - N[de[an[1]]]; }
    const par = K.find(k => L[k] != null && N[de[k]] != null);
    if (par && K.every(k => N[de[k]] != null)) K.forEach(k => { if (L[k] == null) L[k] = L[par] / Math.sin(N[de[par]] * G) * Math.sin(N[de[k]] * G); });
    if (K.filter(k => L[k] != null).length === 2) {
      const f = K.find(k => L[k] == null), [p, q] = K.filter(k => k !== f);
      if (N[de[f]] != null) L[f] = Math.sqrt(L[p] ** 2 + L[q] ** 2 - 2 * L[p] * L[q] * Math.cos(N[de[f]] * G));
    }
    if (K.every(k => L[k] != null)) K.forEach(k => { const [p, q] = K.filter(x => x !== k); if (N[de[k]] == null) N[de[k]] = Math.acos(clamp((L[p] ** 2 + L[q] ** 2 - L[k] ** 2) / (2 * L[p] * L[q]), -1, 1)) / G; });
  }
  return { ...L, ...N };
}

const anchoDe = (s, px = 21) => String(s).replace(/[_^{}]/g, '').length * px * .53;   // sin medir: figura escondida no tiene tamaño

function triangulo(svg, o) {
  const W = o.ancho || 400, H = o.alto || 330;
  let m = o.margen || [26, 24, 26, 24];                        // izquierda, arriba, derecha, abajo
  for (let i = 0; i < 6; i++) {
    svg.replaceChildren();
    const cajas = trazaTriangulo(svg, o, W, H, m), sale = [0, 0, 0, 0];
    cajas.forEach(([x0, y0, x1, y1]) => { sale[0] = Math.max(sale[0], 5 - x0); sale[1] = Math.max(sale[1], 5 - y0); sale[2] = Math.max(sale[2], x1 - W + 5); sale[3] = Math.max(sale[3], y1 - H + 5); });
    if (Math.max(...sale) < 1) break;
    m = m.map((v, k) => v + sale[k]);
  }
}
function trazaTriangulo(svg, o, W, H, m) {
  const cajas = [], rotula = (p, x, y, s, c = '', a = {}) => { const px = /tenue/.test(c) ? 19 : 21, w = anchoDe(s, px), an = a['text-anchor'] || 'middle', x0 = an === 'start' ? x : an === 'end' ? x - w : x - w / 2; cajas.push([x0, y - px * .75, x0 + w, y + px * .22]); return rotulo(p, x, y, s, c, a); };
  const T = resuelve(o), base = o.base || 'CA', [I, D] = base, S = 'ABC'.replace(I, '').replace(D, '');
  const lado = (p, q) => T['abc'['ABC'.indexOf('ABC'.replace(p, '').replace(q, ''))]];
  const w = lado(I, D), l = lado(I, S), th = T[I] * G;
  const P = { [I]: [0, 0], [D]: [w, 0], [S]: [l * Math.cos(th), l * Math.sin(th)] };
  const extra = (o.fantasma || []).map(f => f.map(([x, y]) => [x, y]));            // en las mismas unidades
  const todos = [...Object.values(P), ...extra.flat()], xs = todos.map(p => p[0]), ys = todos.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const u = Math.min((W - m[0] - m[2]) / (x1 - x0), (H - m[1] - m[3]) / (y1 - y0));
  const ox = m[0] + (W - m[0] - m[2] - u * (x1 - x0)) / 2, oy = H - m[3] - (H - m[1] - m[3] - u * (y1 - y0)) / 2;
  const X = p => [ox + (p[0] - x0) * u, oy - (p[1] - y0) * u];
  pon(svg, { viewBox: `0 0 ${W} ${H}` });
  const V = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, X(p)])), cen = ['A', 'B', 'C'].reduce((s, k) => [s[0] + V[k][0] / 3, s[1] + V[k][1] / 3], [0, 0]);
  const g = crea('g', {}, svg), busca = [].concat(o.busca || []);
  if (o.relleno) crea('path', { class: 'fg-area', d: `M${V.A}L${V.B}L${V.C}Z` }, g);
  extra.forEach(f => crea('path', { class: 'fg-linea fg-linea--punteada', d: 'M' + f.map(p => X(p).map(r2)).join('L') }, g));
  const extremos = { a: ['B', 'C'], b: ['A', 'C'], c: ['A', 'B'] };
  for (const k of ['a', 'b', 'c']) if (!busca.includes(k)) crea('line', { class: 'fg-linea', x1: V[extremos[k][0]][0], y1: V[extremos[k][0]][1], x2: V[extremos[k][1]][0], y2: V[extremos[k][1]][1] }, g);
  for (const k of ['a', 'b', 'c']) if (busca.includes(k)) crea('line', { class: 'fg-linea fg-linea--acento', x1: V[extremos[k][0]][0], y1: V[extremos[k][0]][1], x2: V[extremos[k][1]][0], y2: V[extremos[k][1]][1] }, g);
  // Los ángulos: el arco, o el cuadrito si es recto, y su nombre sobre la bisectriz.
  const angulos = { ...(o.angulos || {}) };
  for (const k of ['A', 'B', 'C']) {
    const s = angulos[k], recto = Math.abs(T[k] - 90) < 1e-6;
    if (s == null && !(recto && o.recto !== false)) continue;
    const [p, q] = ['A', 'B', 'C'].filter(x => x !== k), dir = z => { const dx = V[z][0] - V[k][0], dy = V[z][1] - V[k][1], n = Math.hypot(dx, dy); return [dx / n, dy / n, n]; };
    const a = dir(p), b = dir(q), ac = busca.includes(k), corto = Math.min(a[2], b[2]);
    if (recto) { const t = 17; crea('path', { class: 'fg-arco' + (ac ? ' fg-arco--acento' : ''), d: `M${r2(V[k][0] + a[0] * t)} ${r2(V[k][1] + a[1] * t)}l${r2(b[0] * t)} ${r2(b[1] * t)}l${r2(-a[0] * t)} ${r2(-a[1] * t)}` }, g); if (s == null) continue; }
    const r = Math.min(o.arco || (T[k] < 25 ? 62 : T[k] > 100 ? 26 : 38), corto * .45), cruz = a[0] * b[1] - a[1] * b[0];
    if (!recto) crea('path', { class: 'fg-arco' + (ac ? ' fg-arco--acento' : ''), d: `M${r2(V[k][0] + a[0] * r)} ${r2(V[k][1] + a[1] * r)}A${r2(r)} ${r2(r)} 0 0 ${cruz > 0 ? 1 : 0} ${r2(V[k][0] + b[0] * r)} ${r2(V[k][1] + b[1] * r)}` }, g);
    let bx = a[0] + b[0], by = a[1] + b[1]; const n = Math.hypot(bx, by) || 1; bx /= n; by /= n;
    const medio = T[k] / 2 * G, largo = String(s).length * 5.6 + 3, cab = Math.max(r + 8 + Math.abs(bx) * largo + Math.abs(by) * 9, (o.lejos && o.lejos[k]) || 0, T[k] < 60 ? Math.min((largo * Math.abs(by) + 9 * Math.abs(bx) + 5) / Math.sin(medio), corto * .7) : 0);
    rotula(g, V[k][0] + bx * cab, V[k][1] + by * cab + 7, s, ac ? 'fg-t--acento' : '');
  }
  // Los lados: su nombre, por fuera.
  for (const [k, s] of Object.entries(o.lados || {})) {
    const [p, q] = extremos[k].map(z => V[z]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy);
    let nx = -dy / n, ny = dx / n; if ((cen[0] - mx) * nx + (cen[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
    const medio = String(s).length * 5.7, sep = 9 + Math.abs(nx) * medio + Math.abs(ny) * 10;
    rotula(g, mx + nx * sep, my + ny * sep + 7, s, busca.includes(k) ? 'fg-t--acento' : '');
  }
  // Las letras de los vértices, por fuera.
  if (o.vertices !== false) for (const k of ['A', 'B', 'C']) {
    const s = typeof o.vertices === 'object' ? o.vertices[k] : k; if (!s) continue;
    const dx = V[k][0] - cen[0], dy = V[k][1] - cen[1], n = Math.hypot(dx, dy);
    rotula(g, V[k][0] + dx / n * 19, V[k][1] + dy / n * 19 + 7, s, 'fg-t--tenue');
  }
  (o.puntos || []).forEach(k => crea('circle', { class: 'fg-punto', cx: V[k][0], cy: V[k][1], r: 5 }, g));
  (o.notas || []).forEach(([x, y, s, c, a]) => { const q = X([x, y]); rotula(g, q[0], q[1], s, c || '', a ? { 'text-anchor': a } : {}); });
  Object.values(V).forEach(([x, y]) => cajas.push([x - 3, y - 3, x + 3, y + 3]));
  return cajas;
}

/* ================= El círculo de radio 1 =================
   El triángulo del ángulo, en su cuadrante. z: el ángulo. tri, valores ("sen", "cos", "ambos"), ref (el de
   referencia), cuatro (los cuatro lugares, punteados), signos (en cada cuadrante), ejes (los puntos de los
   ejes), tangente (el segmento sobre x = 1), mueve. */
const EXACTOS = { 0: ['0'], 30: ['1', '2'], 45: ['√2', '2'], 60: ['√3', '2'], 90: ['1'] };
const TAN = { 0: ['0'], 30: ['√3', '3'], 45: ['1'], 60: ['√3'], 90: null };
const RADIANES = { 0: '0', 30: ['π', '6'], 45: ['π', '4'], 60: ['π', '3'], 90: ['π', '2'], 120: ['2π', '3'], 135: ['3π', '4'], 150: ['5π', '6'], 180: 'π', 210: ['7π', '6'], 225: ['5π', '4'], 240: ['4π', '3'], 270: ['3π', '2'], 300: ['5π', '3'], 315: ['7π', '4'], 330: ['11π', '6'], 360: '2π' };
const MARCAS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
const aFr = v => Array.isArray(v) ? (v.length > 1 ? frHtml(v[0], v[1]) : v[0]) : v;

function circulo(svg, o) {
  const conTan = o.tangente, W = o.ancho || (conTan ? 460 : 420), H = o.alto || (conTan ? 440 : o.medio ? 262 : 400), R = o.radio || (conTan ? 118 : o.medio ? 168 : 148), O = [o.cx || (conTan ? 172 : W / 2), o.medio ? H - 46 : H / 2];
  pon(svg, { viewBox: `0 0 ${W} ${H}` });
  const en = (a, r) => [O[0] + r * Math.cos(a * G), O[1] - r * Math.sin(a * G)];
  const ref = z => { const t = ((z % 360) + 360) % 360; return Math.min(t, Math.abs(180 - t), 360 - t); };
  const marcas = o.medio ? MARCAS.filter(a => a <= 180) : MARCAS;
  crea('line', { class: 'fg-eje', x1: O[0] - R - 26, x2: conTan ? W - 60 : O[0] + R + 26, y1: O[1], y2: O[1] }, svg);
  crea('line', { class: 'fg-eje', x1: O[0], x2: O[0], y1: O[1] - R - 26, y2: o.medio ? O[1] : O[1] + R + 26 }, svg);
  if (conTan) crea('line', { class: 'fg-linea fg-linea--fina', x1: O[0] + R, x2: O[0] + R, y1: 10, y2: H - 10 }, svg);
  if (o.medio) crea('path', { class: 'fg-linea fg-linea--fina', d: `M${O[0] + R} ${O[1]}A${R} ${R} 0 0 0 ${O[0] - R} ${O[1]}` }, svg);
  else crea('circle', { class: 'fg-linea fg-linea--fina', cx: O[0], cy: O[1], r: R }, svg);
  if (o.mueve || o.marcas) for (const a of marcas) { const p = en(a, R); crea('circle', { class: 'fg-marca', cx: p[0], cy: p[1], r: 3.4 }, svg); }
  if (o.signos) [['I', '+, +', 1, 1], ['II', '−, +', -1, 1], ['III', '−, −', -1, -1], ['IV', '+, −', 1, -1]].forEach(([n, s, sx, sy]) => { rotulo(svg, O[0] + sx * R * .42, O[1] - sy * R * .42 - 6, n, 'fg-t--romano'); rotulo(svg, O[0] + sx * R * .42, O[1] - sy * R * .42 + 18, `(${s})`, 'fg-t--tenue'); });
  if (o.ejes) { rotulo(svg, O[0] + R + 9, O[1] - 9, '(1, 0)', 'fg-t--tenue', { 'text-anchor': 'start' }); rotulo(svg, O[0] + 9, O[1] - R - 9, '(0, 1)', 'fg-t--tenue', { 'text-anchor': 'start' }); rotulo(svg, O[0] - R - 9, O[1] - 9, '(-1, 0)', 'fg-t--tenue', { 'text-anchor': 'end' }); rotulo(svg, O[0] + 9, O[1] + R + 21, '(0, -1)', 'fg-t--tenue', { 'text-anchor': 'start' }); if (o.puntos !== false) [0, 90, 180, 270].forEach(a => { const p = en(a, R); crea('circle', { class: 'fg-punto', cx: p[0], cy: p[1], r: 5 }, svg); }); }
  // las vueltas: una espiral que da todo el giro (en grados) desde el eje
  if (o.espiral) { const r0 = o.r0 || 16, r1 = o.r1 || 62, n = Math.ceil(Math.abs(o.espiral) / 6); let d = ''; for (let i = 0; i <= n; i++) { const q = en(o.espiral * i / n, r0 + (r1 - r0) * i / n); d += (i ? 'L' : 'M') + r2(q[0]) + ' ' + r2(q[1]); } crea('path', { class: 'fg-arco', d }, svg); }
  // varios ángulos a la vez: su radio, su altura punteada, el arco hasta el eje horizontal y su nombre
  (o.radios || []).forEach(q => {
    const { a, t = a + '°', e = '', refe = o.refes } = typeof q === 'object' ? q : { a: q }, p = en(a, R), c = Math.cos(a * G), s = Math.sin(a * G), ac = /acento/.test(e);
    if (refe) {
      crea('path', { class: 'fg-area', d: `M${O}L${p[0]} ${O[1]}L${p[0]} ${p[1]}Z` }, svg);
      crea('line', { class: 'fg-linea fg-linea--punteada', x1: p[0], x2: p[0], y1: p[1], y2: O[1] }, svg);
      const ra = 46, b = en(a, ra), k = (c > 0) === (s > 0) ? 0 : 1;
      crea('path', { class: 'fg-arco fg-arco--acento', d: `M${O[0] + Math.sign(c) * ra} ${O[1]}A${ra} ${ra} 0 0 ${k} ${r2(b[0])} ${r2(b[1])}` }, svg);
    }
    crea('line', { class: 'fg-linea' + (ac ? ' fg-linea--acento' : ''), x1: O[0], y1: O[1], x2: p[0], y2: p[1] }, svg);
    crea('circle', { class: 'fg-punto' + (ac ? ' fg-punto--acento' : ''), cx: p[0], cy: p[1], r: 6 }, svg);
    if (Array.isArray(t)) { const w = Math.max(t[0].length, t[1].length) * 5.8 + 4; fraccion(svg, p[0] + c * (w + 14), p[1] - s * (s > 0 ? 36 : 31), t[0], t[1], ac ? 'fg-t--acento' : ''); }
    else rotulo(svg, p[0] + c * 14, p[1] - s * 16 + 7 + (q.dy || 0), t, ac ? 'fg-t--acento' : '', { 'text-anchor': Math.abs(c) < .3 ? 'middle' : c > 0 ? 'start' : 'end' });
  });
  const g = crea('g', {}, svg);
  let z = o.z == null ? null : o.z, mano = null;

  // El valor de un cateto, junto a él: fracción apilada o entero.
  const valor = (x, y, v, signo, ancla) => {
    if (v.length === 1) return rotulo(g, x, y + 7, signo + v[0], 'fg-t--acento', { 'text-anchor': ancla });
    const w = Math.max(v[0].length, v[1].length) * 5.8 + 4, cx = ancla === 'start' ? x + w + (signo ? 16 : 0) : ancla === 'end' ? x - w : x;
    fraccion(g, cx, y, v[0], v[1], 'fg-t--acento', signo);
  };
  // lo que vale cada cosa en un ángulo notable
  function valores(t) {
    const rf = ref(t), c = Math.cos(t * G), s = Math.sin(t * G), eje = Math.abs(t % 90) < 1e-9;
    const ss = s < -1e-9 ? '−' : '', sc = c < -1e-9 ? '−' : '', tt = TAN[rf];
    return { angulo: t + '°', rad: aFr(RADIANES[t]) + ' rad', ref: rf + '°', sen: ss + aFr(EXACTOS[rf]), cos: sc + aFr(EXACTOS[90 - rf]), tan: tt ? (Math.tan(t * G) < -1e-9 ? '−' : '') + aFr(tt) : 'no existe',
        reflejo: t < 90 && t > 0 ? 'Hasta 90°, los dos son positivos.' : t === 90 ? 'Hasta arriba: la altura es 1 y no se corre a ningún lado.' : eje ? 'Sobre el eje: la altura es 0.' : `Es el reflejo de ${rf}°: la misma altura, del otro lado.`,
        lugar: eje ? 'El punto cae en un eje: ahí no hay triángulo.' : `Es el triángulo de ${rf}°, ${s > 0 ? 'arriba' : 'abajo'} a la ${c > 0 ? 'derecha' : 'izquierda'}.` };
  }
  function pinta() {
    g.replaceChildren();
    if (z == null) return;
    const t = ((z % 360) + 360) % 360, c = Math.cos(t * G), s = Math.sin(t * G), rf = ref(t), p = en(t, R), eje = Math.abs(t % 90) < 1e-9, libre = EXACTOS[rf] == null;
    // el reflejo: el mismo triángulo, del otro lado
    if (o.reflejo && !eje && t > 90) { const x = 2 * O[0] - p[0]; crea('path', { class: 'fg-linea fg-linea--punteada', d: `M${O[0]} ${O[1]}L${r2(x)} ${r2(p[1])}V${O[1]}M${r2(x)} ${r2(p[1])}H${r2(p[0])}` }, g); }
    if (o.cuatro && !eje) { const w = Math.abs(c) * R, h = Math.abs(s) * R; crea('rect', { class: 'fg-linea fg-linea--punteada', x: O[0] - w, y: O[1] - h, width: 2 * w, height: 2 * h }, g); crea('path', { class: 'fg-linea fg-linea--punteada', d: `M${O[0] - w} ${O[1] - h}L${O[0] + w} ${O[1] + h}M${O[0] - w} ${O[1] + h}L${O[0] + w} ${O[1] - h}` }, g); }
    if (o.tri !== false && !eje) crea('path', { class: 'fg-area', d: `M${O}L${p[0]} ${O[1]}L${p[0]} ${p[1]}Z` }, g);
    // el ángulo, desde el lado derecho del eje
    if (t) { const ra = o.arco || 32, f = en(t, ra); crea('path', { class: 'fg-arco', d: `M${O[0] + ra} ${O[1]}A${ra} ${ra} 0 ${t > 180 ? 1 : 0} 0 ${r2(f[0])} ${r2(f[1])}` }, g); }
    const colSen = o.busca ? o.busca === 'co' : o.valores ? o.valores !== 'cos' : !conTan, colCos = o.busca ? o.busca === 'ca' : o.valores === 'cos' || o.valores === 'ambos';
    crea('line', { class: 'fg-linea', x1: O[0], y1: O[1], x2: p[0], y2: p[1] }, g);
    if (o.tri !== false) {
      if (Math.abs(c) > .01) crea('line', { class: 'fg-linea fg-linea--gruesa' + (colCos && !colSen ? ' fg-linea--acento' : ''), x1: O[0], y1: O[1], x2: p[0], y2: O[1] }, g);
      if (Math.abs(s) > .01) crea('line', { class: 'fg-linea fg-linea--gruesa' + (colSen ? ' fg-linea--acento' : ''), x1: p[0], y1: O[1], x2: p[0], y2: p[1] }, g);
      if (!eje) { const q = 11, qx = c > 0 ? -q : q, qy = s > 0 ? -q : q; crea('path', { class: 'fg-arco fg-arco--fino', d: `M${p[0] + qx} ${O[1]}v${qy}h${-qx}` }, g); }
    }
    if (conTan && !(Math.abs(c) < 1e-9)) {
      const ty = O[1] - Math.tan(t * G) * R, x1 = O[0] + R, dentro = ty > 6 && ty < H - 6;
      if (dentro) { crea('line', { class: 'fg-linea fg-linea--punteada', x1: c < 0 ? p[0] : O[0], y1: c < 0 ? p[1] : O[1], x2: x1, y2: ty }, g); crea('line', { class: 'fg-linea fg-linea--gruesa fg-linea--acento', x1, x2: x1, y1: O[1], y2: ty }, g); if (Math.abs(ty - O[1]) > 4) { if (TAN[rf]) valor(x1 + 13, (O[1] + ty) / 2, TAN[rf], Math.tan(t * G) < -1e-9 ? '−' : '', 'start'); } }
    }
    if (o.dicho !== false && t) { const q = t > 270 ? en(135, 64) : t > 180 ? en(45, 60) : en(t / 2, t < 50 ? 88 : 58); rotulo(g, q[0], q[1] + 7, o.nombre || t + '°'); }
    if (o.ref && t > 90 && !eje) { const m = t < 180 ? 180 - rf / 2 : t < 270 ? 180 + rf / 2 : 360 - rf / 2, q = en(m, (rf < 40 ? 92 : rf < 50 ? 70 : 58) * (o.medio ? 1.1 : R / 148)); rotulo(g, q[0], q[1] + 7, typeof o.ref === 'string' ? o.ref : rf + '°', 'fg-t--acento'); }
    if (o.lados) { const [hi, ca, co] = o.lados, q = en(t, R * .62), nx = -s * Math.sign(c), ny = -Math.abs(c) || -1; rotulo(g, q[0] + (c > 0 ? -1 : 1) * Math.abs(s) * 20, q[1] - 13 * Math.sign(s) * Math.abs(c) + (s > 0 ? 0 : 14), hi); rotulo(g, (O[0] + p[0]) / 2, O[1] + (s > 0 ? 25 : -11), ca, o.busca === 'ca' ? 'fg-t--acento' : ''); const cl = o.busca === 'co' || !o.busca ? 'fg-t--acento' : '', lx = Math.abs(R * c), borde = R * Math.sqrt(1 - s * s / 4), largo = Array.isArray(co) ? 34 : anchoDe(co) + 8, X1 = O[0] + (c > 0 ? 1 : -1) * ((borde - lx > largo + 14 ? lx : borde) + 12); if (Array.isArray(co)) { const w = Math.max(co[0].length, co[1].length) * 5.8 + 4; fraccion(g, X1 + (c > 0 ? 1 : -1) * w, (O[1] + p[1]) / 2, co[0], co[1], cl); } else rotulo(g, X1, (O[1] + p[1]) / 2 + 7, co, cl, { 'text-anchor': c > 0 ? 'start' : 'end' }); }
    else if (o.valores && !eje && !libre) {
      const lx = Math.abs(R * c), borde = R * Math.sqrt(1 - s * s / 4), sale = borde - lx > 50 ? lx + 11 : borde + 11;
      if (colSen) valor(O[0] + Math.sign(c) * sale, (O[1] + p[1]) / 2, EXACTOS[rf], s < 0 ? '−' : '', c > 0 ? 'start' : 'end');
      if (colCos) valor((O[0] + p[0]) / 2, O[1] + (s > 0 ? 30 : -31), EXACTOS[90 - rf], c < 0 ? '−' : '', 'middle');
    }
    if (o.punto) rotulo(g, p[0] + (c > 0 ? 11 : -11), p[1] + (s > 0 ? -9 : 22), o.punto, '', { 'text-anchor': c > 0 ? 'start' : 'end' });
    if (mano) mano.en(p[0], p[1], t + ' grados'); else crea('circle', { class: 'fg-punto', cx: p[0], cy: p[1], r: 6 }, g);
    if (!libre) dice(svg, valores(t));
  }
  if (o.mueve) {
    const cerca = (x, y) => { const a = (Math.atan2(O[1] - y, x - O[0]) / G + 360) % 360, e = q => Math.min(Math.abs(a - q), 360 - Math.abs(a - q)); return marcas.reduce((m, q) => e(q) < e(m) ? q : m, a > 90 && a < 270 && o.medio ? 180 : 0); };
    const cambia = v => { if (v === z) return; z = v; pinta(); avisa(svg); };
    mano = asa(svg, 'El punto que gira', { mueve: (x, y) => cambia(cerca(x, y)), pasa: d => cambia(o.medio ? marcas[clamp(marcas.indexOf(z) + d, 0, marcas.length - 1)] : marcas[(marcas.indexOf(z) + d + marcas.length) % marcas.length]) });
    refleja(svg, () => z, v => { z = v; pinta(); });
    largos(svg, () => marcas.map(valores));
  }
  pinta();
  svg.__figura = { va: v => { z = v; pinta(); }, estado: () => z };
}

/* ================= El plano =================
   x, y: [de, a]. u: unidades del dibujo por unidad (o ux y uy). paso: cada cuánto un número. pi: el eje x va en
   múltiplos de π (de y a, en π). Piezas: curvas, rectas, segmentos, puntos, asintotas, llaves, zonas, notas. */
const FN = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), exp: Math.exp, ln: Math.log, raiz: Math.sqrt, abs: Math.abs, inv: x => 1 / x, x: x => x };
export function funcion(c) {
  if (typeof c === 'function') return c;
  if (c.f === 'arco') return x => c.A * Math.sqrt(1 - x * x / c.R / c.R);   // media elipse de alto A y ancho 2R
  if (c.f === 'raiz') return x => (c.A || 1) * Math.sqrt(x - (c.h || 0)) + (c.k || 0);
  if (c.f === 'cubos') return x => Math.cbrt(c.k - x * x * x);   // x³ + y³ = k
  if (c.f === 'dosLog') return x => Math.log10(x) + Math.log10(x - 3);
  if (c.f === 'rama') return y => c.A * Math.sqrt(1 + y * y / c.R / c.R);   // una rama de hipérbola, x en función de y
  if (c.poli) return x => c.poli.reduceRight((s, k) => s * x + k, 0);
  if (c.base) return x => (c.A == null ? 1 : c.A) * c.base ** ((c.B == null ? 1 : c.B) * x + (c.C || 0)) + (c.D || 0);
  if (c.log) return x => (c.A == null ? 1 : c.A) * Math.log(x + (c.C || 0)) / Math.log(c.log) + (c.D || 0);
  if (c.cociente) { const [n, d] = c.cociente.map(poli => funcion({ poli })); return x => n(x) / d(x); }
  const f = FN[c.f], A = c.A == null ? 1 : c.A, B = c.B == null ? 1 : c.B, C = (c.C || 0) * (c.piC === false ? 1 : Math.PI), D = c.D || 0;
  return x => A * f(B * x + (c.f in { sen: 1, cos: 1, tan: 1, cot: 1, sec: 1, csc: 1 } ? C : (c.C || 0))) + D;
}
const PI_NOMBRE = (n, d) => { const g = (a, b) => b ? g(b, a % b) : Math.abs(a), k = g(n, d) || 1; n /= k; d /= k; const s = n < 0 ? '−' : '', a = Math.abs(n); return n === 0 ? ['0'] : d === 1 ? [s + (a === 1 ? '' : a) + 'π'] : [(a === 1 ? '' : a) + 'π', String(d), s]; };

export function plano(svg, o) {
  const esPi = !!o.pi, k = esPi ? Math.PI : 1, [xa, xb] = o.x.map(v => v * k), [ya, yb] = o.y, m = o.margen || [30, 22, 26, esPi && o.pi !== 1 ? 44 : 30];
  let W = o.ancho || 420, H = o.alto, ux, uy;
  if (o.libre || esPi) { H = H || 270; ux = (W - m[0] - m[2]) / (xb - xa); uy = (H - m[1] - m[3]) / (yb - ya); }
  else { ux = uy = o.u || Math.min((W - m[0] - m[2]) / (xb - xa), ((H || 390) - m[1] - m[3]) / (yb - ya)); W = m[0] + m[2] + ux * (xb - xa); H = m[1] + m[3] + uy * (yb - ya); }
  // La letra mide lo mismo en todos: el dibujo se centra en una caja que nunca es más chica que ésta.
  const cw = Math.max(W, o.ancho || 420), ch = Math.max(H, o.libre || esPi ? 0 : 330);
  pon(svg.ownerSVGElement || svg, { viewBox: `${r2((W - cw) / 2)} ${r2((H - ch) / 2)} ${r2(cw)} ${r2(ch)}` });
  const X = x => m[0] + (x - xa) * ux, Y = y => H - m[3] - (y - ya) * uy, id = 'fg' + Math.random().toString(36).slice(2, 8);
  crea('rect', { x: X(xa), y: Y(o.tope == null ? yb : o.tope), width: (xb - xa) * ux, height: ((o.tope == null ? yb : o.tope) - ya) * uy }, crea('clipPath', { id }, crea('defs', {}, svg)));
  const reja = crea('g', {}, svg), corte = crea('g', { 'clip-path': `url(#${id})` }, svg), nums = crea('g', {}, svg), g = crea('g', {}, svg), letras = crea('g', {}, svg);
  const px = esPi ? Math.PI * (o.pi === true ? .5 : o.pi) : (o.rejaX || o.reja || 1), py = o.rejaY || o.reja || 1, eps = 1e-6;
  const cada = o.paso || 2, cadaX = o.pasoX || cada, cadaY = o.pasoY || cada;
  for (let i = Math.ceil(xa / px - eps); i * px <= xb + eps; i++) crea('line', { class: 'fg-reja', x1: X(i * px), x2: X(i * px), y1: Y(ya), y2: Y(yb) }, reja);
  for (let i = Math.ceil(ya / py - eps); i * py <= yb + eps; i++) crea('line', { class: 'fg-reja', y1: Y(i * py), y2: Y(i * py), x1: X(xa), x2: X(xb) }, reja);
  const ejeX = clamp(0, ya, yb), ejeY = clamp(0, xa, xb);
  if (ya <= 0 && yb >= 0) crea('line', { class: 'fg-eje', x1: X(xa), x2: X(xb), y1: Y(0), y2: Y(0) }, reja);
  if (xa <= 0 && xb >= 0) crea('line', { class: 'fg-eje', y1: Y(ya), y2: Y(yb), x1: X(0), x2: X(0) }, reja);
  if (o.numeros !== false) {
    if (esPi) { const d = Math.round(Math.PI / px); for (let i = Math.ceil(xa / px - eps); i * px <= xb + eps; i++) { if (o.cadaPi && Math.abs(i * px / Math.PI / o.cadaPi - Math.round(i * px / Math.PI / o.cadaPi)) > eps) continue; const f = PI_NOMBRE(i, d), y = (o.abajo === false ? Y(ejeX) : Y(ya)) + 19; if (f.length === 1) rotulo(nums, X(i * px), y, f[0], 'fg-t--num'); else { rotulo(nums, X(i * px), y - 2, f[0], 'fg-t--num'); rotulo(nums, X(i * px), y + 17, f[1], 'fg-t--num'); const w = f[0].length * 4.4 + 2; crea('line', { class: 'fg-raya fg-raya--num', x1: X(i * px) - w, x2: X(i * px) + w, y1: y + 3, y2: y + 3 }, nums); if (f[2]) rotulo(nums, X(i * px) - w - 6, y + 8, f[2], 'fg-t--num'); } } }
    else for (let i = Math.ceil(xa / cadaX - eps); i * cadaX <= xb + eps; i++) if (i || !(xa < 0 && ya < 0)) { if (i * cadaX === xa && xa < 0) continue; rotulo(nums, X(i * cadaX) - (i === 0 && xa === 0 && ya === 0 ? 9 : 0), Y(ejeX) + 19, String(r2(i * cadaX)), 'fg-t--num'); }
    for (let i = Math.ceil(ya / cadaY - eps); i * cadaY <= yb + eps; i++) if (i) { if (i * cadaY === ya && ya < 0 && !o.libre && !esPi) continue; rotulo(nums, X(ejeY) - 7, Y(i * cadaY) + 6, String(r2(i * cadaY)), 'fg-t--num', { 'text-anchor': 'end' }); }
  }
  if (o.ejes) { rotulo(letras, X(xb) + 13, Y(ejeX) + 6, o.ejes[0], 'fg-t--eje'); rotulo(letras, X(ejeY), Y(yb) - 8, o.ejes[1], 'fg-t--eje'); }

  const clase = (e, base = 'fg-linea') => base + (e ? ' ' + e.split(' ').map(x => base + '--' + x).join(' ') : '');
  (o.zonas || []).forEach(z => { if (z.bajo) { const f = funcion(z.bajo), [p, q] = z.de.map(v => v * k), n = 80; let d = `M${r2(X(p))} ${r2(Y(z.base || 0))}`; for (let i = 0; i <= n; i++) { const x = p + (q - p) * i / n; d += `L${r2(X(x))} ${r2(Y(clamp(f(x), ya - 1, yb + 1)))}`; } crea('path', { class: 'fg-area' + (z.c ? ' fg-area--' + z.c : ''), d: d + `L${r2(X(q))} ${r2(Y(z.base || 0))}Z` }, corte); } else crea('path', { class: 'fg-area' + (z.c ? ' fg-area--' + z.c : ''), d: 'M' + z.puntos.map(p => r2(X(p[0] * k)) + ' ' + r2(Y(p[1]))).join('L') + 'Z' }, corte); });
  (o.asintotas || []).forEach(a => crea('line', { class: 'fg-linea fg-linea--punteada', ...(a.x != null ? { x1: X(a.x * k), x2: X(a.x * k), y1: Y(ya), y2: Y(yb) } : { x1: X(xa), x2: X(xb), y1: Y(a.y), y2: Y(a.y) }) }, corte));
  const trazaCurva = c => {
    if (c.circulo) return crea('circle', { class: clase(c.e), cx: X(c.circulo[0]), cy: Y(c.circulo[1]), r: c.circulo[2] * ux }, corte);
    if (c.girada) { const [p, q, z] = c.girada; return crea('ellipse', { class: clase(c.e), cx: X(0), cy: Y(0), rx: p * ux, ry: q * uy, transform: `rotate(${-z} ${r2(X(0))} ${r2(Y(0))})` }, corte); }   // una elipse inclinada z grados
    if (c.elipse) return crea('ellipse', { class: clase(c.e), cx: X(c.elipse[0]), cy: Y(c.elipse[1]), rx: c.elipse[2] * ux, ry: c.elipse[3] * uy }, corte);
    if (c.hiperbola) { const [h, kk, a, b, eje] = c.hiperbola, pts = s => { let d = ''; for (let i = -60; i <= 60; i++) { const t = i / 15, p = s * a * Math.cosh(t), q = b * Math.sinh(t), x = eje === 'y' ? h + q : h + p, y = eje === 'y' ? kk + p : kk + q; d += (d ? 'L' : 'M') + r2(X(x)) + ' ' + r2(Y(y)); } return d; }; return crea('path', { class: clase(c.e), d: pts(1) + pts(-1) }, corte); }
    if (c.deY) { const f = funcion(c.deY); let d = ''; for (let i = 0; i <= 240; i++) { const y = ya + (yb - ya) * i / 240; d += (d ? 'L' : 'M') + r2(X(f(y))) + ' ' + r2(Y(y)); } return crea('path', { class: clase(c.e), d }, corte); }
    // y = f(x): se corta donde salta (una asíntota) o donde no existe
    const f = funcion(c), [p, q] = c.de ? c.de.map(v => v * k) : [xa, xb], n = 600, alto = yb - ya; let d = '', antes = null;
    for (let i = 0; i <= n; i++) { const x = p + (q - p) * i / n, y = f(x); if (!isFinite(y) || Math.abs(y - (ya + yb) / 2) > alto * 3) { antes = null; continue; } const salto = antes != null && Math.abs(y - antes) > alto * .9; d += (antes == null || salto ? 'M' : 'L') + r2(X(x)) + ' ' + r2(Y(y)); antes = y; }
    return crea('path', { class: clase(c.e), d }, corte);
  };
  (o.curvas || []).forEach(trazaCurva);
  (o.rectas || []).forEach(r => { let m1, b1; if (r.por) { const [[x1, y1], [x2, y2]] = r.por; if (x1 === x2) { crea('line', { class: clase(r.e), x1: X(x1), x2: X(x1), y1: Y(ya), y2: Y(yb) }, corte); return; } m1 = (y2 - y1) / (x2 - x1); b1 = y1 - m1 * x1; } else { m1 = r.m; b1 = r.b; } crea('line', { class: clase(r.e), x1: X(xa), y1: Y(m1 * xa + b1), x2: X(xb), y2: Y(m1 * xb + b1) }, corte); });
  const junto = (x, y, d = 'ne', sep = 10) => { const dx = /e/.test(d) ? 1 : /o/.test(d) ? -1 : 0, dy = /n/.test(d) ? -1 : /s/.test(d) ? 1 : 0; return [x + dx * sep, y + dy * (sep + 1) + (dy > 0 ? 13 : dy < 0 ? 0 : 7), { 'text-anchor': dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle' }]; };
  const sueltos = [];   // los letreros que pueden cambiar de lado
  (o.segmentos || []).forEach(s => { const [x1, y1, x2, y2] = s.p, a = [X(x1 * k), Y(y1)], b = [X(x2 * k), Y(y2)]; crea('line', { class: clase(s.e), x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, g); if (s.t) { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = junto(...c, s.d || 'n', s.sep || 9); sueltos.push({ c, d: s.d || 'n', sep: s.sep || 9, de: 1, t: rotulo(letras, q[0], q[1], s.t, /acento/.test(s.e || '') ? 'fg-t--acento' : 'fg-t--tenue', q[2]) }); } });
  (o.rectos || []).forEach(([x, y, a, b]) => { const t = 13, P0 = [X(x), Y(y)], ab = [a, b].map(([dx, dy]) => { const n = Math.hypot(dx * ux, dy * uy); return [dx * ux / n * t, -dy * uy / n * t]; }); crea('path', { class: 'fg-arco fg-arco--fino', d: `M${r2(P0[0] + ab[0][0])} ${r2(P0[1] + ab[0][1])}l${r2(ab[1][0])} ${r2(ab[1][1])}l${r2(-ab[0][0])} ${r2(-ab[0][1])}` }, g); });
  // un ángulo: el arco de «de» a «a» grados con centro en un punto, y su nombre
  (o.arcos || []).forEach(q => { const c = [X(q.en[0] * k), Y(q.en[1])], r = q.r || 34, p = z => [c[0] + r * Math.cos(z * G), c[1] - r * Math.sin(z * G)], a = p(q.de), b = p(q.a), ac = q.e === 'acento'; crea('path', { class: 'fg-arco' + (ac ? ' fg-arco--acento' : ''), d: `M${r2(a[0])} ${r2(a[1])}A${r} ${r} 0 ${Math.abs(q.a - q.de) > 180 ? 1 : 0} ${q.a > q.de ? 0 : 1} ${r2(b[0])} ${r2(b[1])}` }, g); if (q.t) { const z = (q.de + q.a) / 2, s = r + (q.sep || 20); rotulo(letras, c[0] + s * Math.cos(z * G), c[1] - s * Math.sin(z * G) + 7, q.t, ac ? 'fg-t--acento' : ''); } });
  // una llave: cuánto mide de aquí a allá (el periodo, la amplitud)
  (o.llaves || []).forEach(l => { const ac = l.e === 'acento'; if (l.x) { const [p, q] = l.x.map(v => X(v * k)), y = Y(l.y) ; crea('path', { class: clase(ac ? 'acento fina' : 'fina'), d: `M${p} ${y + 7}v-7H${q}v7` }, g); rotulo(letras, (p + q) / 2, y - 8, l.t, ac ? 'fg-t--acento' : ''); } else { const [p, q] = l.y.map(Y), x = X(l.en * k), lado = l.lado === 'o' ? -1 : 1; crea('path', { class: clase(ac ? 'acento fina' : 'fina'), d: `M${x - 5} ${p}h10M${x} ${p}V${q}M${x - 5} ${q}h10` }, g); rotulo(letras, x + lado * 11, (p + q) / 2 + 7, l.t, ac ? 'fg-t--acento' : '', { 'text-anchor': lado > 0 ? 'start' : 'end' }); } });
  (o.puntos || []).forEach(p => { const x = X(p.p[0] * k), y = Y(p.p[1]); crea('circle', { class: 'fg-punto' + (p.e ? ' ' + p.e.split(' ').map(e => 'fg-punto--' + e).join(' ') : ''), cx: x, cy: y, r: p.r || 6 }, g); if (p.t) { const sep = p.sep || 4 + (p.r > 1 ? p.r : 6), q = junto(x, y, p.d, sep); sueltos.push({ c: [x, y], d: p.d || 'ne', sep, t: rotulo(letras, q[0], q[1], p.t, (/acento/.test(p.e || '') ? 'fg-t--acento ' : '') + (p.c || ''), q[2]) }); } });
  (o.notas || []).forEach(n => rotulo(letras, X(n.p[0] * k), Y(n.p[1]) + 6, n.t, n.c || '', { 'text-anchor': n.a || 'middle' }));
  // Lo que se mueve con el dedo pasa por muchas posiciones: si una línea o un asa le cae encima a un letrero, el letrero
  // cambia de lado. «acomoda» trae los lugares de las asas.
  const acomoda = () => {
    if (!o.acomoda || !sueltos.length) return;
    const cajas = sueltos.map(s => s.t.getBBox()); if (!cajas[0].width) return;
    const L = [], [x0, x1, y0, y1] = [X(xa), X(xb), Y(yb), Y(ya)];
    [...corte.querySelectorAll('.fg-linea'), ...g.querySelectorAll('.fg-linea, .fg-arco')].forEach(n => { const largo = n.getTotalLength(), N = Math.min(400, Math.ceil(largo / 3)), m = n.transform.baseVal.consolidate(); if (N) for (let i = 0; i <= N; i++) { let q = n.getPointAtLength(largo * i / N); if (m) q = q.matrixTransform(m.matrix); if (q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1) L.push(q); } });
    const VUELTA = ['n', 'ne', 'e', 'se', 's', 'so', 'o', 'no'], quietas = [...letras.querySelectorAll('text')].filter(t => !sueltos.some(s => s.t === t)).map(t => t.getBBox()), bolas = [...g.querySelectorAll('.fg-punto')].map(n => n.getBBox()).filter(b => b.width > 4), asas = o.acomoda.map(([x, y]) => ({ x: X(x) - 13, y: Y(y) - 13, width: 26, height: 26 })), v = [(W - cw) / 2, (H - ch) / 2];
    const pisa = (a, b, m) => a.x < b.x + b.width - m && b.x < a.x + a.width - m && a.y < b.y + b.height - m && b.y < a.y + a.height - m;
    const lugares = cajas.map(({ x, y, width, height }) => ({ x, y: y + height * .2, width, height: height * .6 }));
    sueltos.forEach((s, i) => {
      const b = cajas[i], y0t = +s.t.getAttribute('y'), k = VUELTA.indexOf(s.d), este = d => (/e/.test(d) ? 1 : /o/.test(d) ? -1 : 0), orden = [s.d];
      if (s.de) orden.push(VUELTA[(k + 4) % 8]);
      for (let j = 1; j <= 4; j++) orden.push(...[VUELTA[(k + j) % 8], VUELTA[(k + 8 - j) % 8]].sort((p, q) => este(q) - este(p)));
      let mejor = null;
      for (const [d, mas] of [0, 8].flatMap(mas => [...new Set(orden)].map(d => [d, mas]))) {   // primero pegado; si no hay lugar, un poco más lejos
        const q = junto(...s.c, d, s.sep + mas), an = q[2]['text-anchor'], c = { x: an === 'start' ? q[0] : an === 'end' ? q[0] - b.width : q[0] - b.width / 2, y: q[1] + b.y - y0t + b.height * .2, width: b.width, height: b.height * .6 };
        let mal = L.reduce((n, z) => n + (z.x > c.x - 1 && z.x < c.x + c.width + 1 && z.y > c.y && z.y < c.y + c.height ? 1 : 0), 0);
        if (mal < 3) mal = 0;   // un roce de una orilla no lo mueve
        lugares.forEach((l, j) => { if (j !== i && pisa(c, l, -2)) mal += 40; }); quietas.forEach(l => { if (pisa(c, l, -2)) mal += 40; }); asas.forEach(l => { if (pisa(c, l, 2)) mal += 20; });
        bolas.forEach(l => { if (pisa(c, l, s.de || Math.hypot(l.x + l.width / 2 - s.c[0], l.y + l.height / 2 - s.c[1]) < 1 ? 2 : -13)) mal += 20; });   // de un punto ajeno, más lejos: que no parezca su nombre
        if (c.x < v[0] || c.x + c.width > v[0] + cw || c.y < v[1] || c.y + c.height > v[1] + ch) mal += 100;
        if (!mejor || mal < mejor.mal) mejor = { mal, q, c };
        if (!mal) break;
      }
      pon(s.t, { x: mejor.q[0], y: mejor.q[1], 'text-anchor': mejor.q[2]['text-anchor'] }); lugares[i] = mejor.c;
    });
  };
  // un número del eje se hace a un lado si un asa le cae encima, y se esconde si algo escrito le cae encima
  const limpia = () => {
    acomoda();
    const cajas = [...letras.querySelectorAll('text'), ...g.querySelectorAll('.fg-punto')].map(t => t.getBBox()), vx = (W - cw) / 2, vy = (H - ch) / 2;
    [...nums.children].forEach(n => {
      const b = n.getBBox(), aLaIzquierda = n.getAttribute('text-anchor') === 'end'; let dx = 0, dy = 0;
      if (b.width && !esPi) for (const [x, y] of o.acomoda || []) { const cx = X(x), cy = Y(y); if (Math.hypot(clamp(cx, b.x, b.x + b.width) - cx, clamp(cy, b.y + 5, b.y + b.height - 5) - cy) < 12) { if (aLaIzquierda) dx = Math.min(0, cx - 16 - b.x - b.width); else dy = Math.max(0, cy + 15 - b.y - 5); } }
      const c = { x: b.x + dx, y: b.y + dy }, cabe = !(dx || dy) || (c.x > vx && c.y + b.height - 4 < vy + ch);
      n.style.visibility = b.width && (!cabe || cajas.some(q => q.x < c.x + b.width + 1 && c.x < q.x + q.width + 1 && q.y < c.y + b.height - 4 && c.y < q.y + q.height - 4)) ? 'hidden' : '';
      pon(n, { transform: dx || dy ? `translate(${r2(dx)} ${r2(dy)})` : null });
    });
  };
  svg.__limpia = limpia;
  // de unidades a lugar en el dibujo, y al revés (para lo que se arrastra)
  return svg.__figura = { X, Y, x: px => (px - m[0]) / ux + xa, y: py => (H - m[3] - py) / uy + ya, ux, uy, limpia, letras, g };
}

/* ---------- barra: enteros cortados en pedazos iguales ----------
   filas:  [{ d: 5, n: 2, t: '7', izq: ['2','5'] o 'texto', der: igual, e: 'media' o 'fuerte', enteros: 1, largo: 1, desde: 0 }]
           d pedazos por entero, n pintados; t se escribe en cada pedazo pintado (ts: uno por uno, en todos).
   llaves: [{ fila: 0, de: 0, a: 2, t: '14', lado: 's' }], de un corte a otro. */
export function barra(svg, o) {
  const H = o.alto || 58, sep = o.sep || 44, izq = o.izq == null ? 62 : o.izq, der = o.der == null ? 62 : o.der, W = 440 - izq - der, arriba = o.arriba || 14;
  const filas = o.filas.map((f, i) => ({ ...f, y: arriba + i * (H + sep), k: f.enteros || 1, w: W * (f.largo || 1), x0: izq + W * (f.desde || 0) })), alto = arriba + filas.length * (H + sep) - sep + (o.abajo || 40);
  pon(svg.ownerSVGElement || svg, { viewBox: `0 ${r2((alto - Math.max(alto, 250)) / 2)} 440 ${Math.max(alto, 250)}` });
  const g = crea('g', {}, svg), letras = crea('g', {}, svg), aire = 12;
  const corte = (f, i, fin) => { const u = (f.w - aire * (f.k - 1)) / f.k, e = Math.min(f.k - 1, Math.floor((i - (fin ? 1e-6 : 0)) / f.d)); return f.x0 + e * (u + aire) + (i - e * f.d) * u / f.d; };
  const lado = (v, x, y, ancla, c) => { if (v == null) return; if (Array.isArray(v)) fraccion(letras, x + (ancla === 'start' ? 14 : -14), y, v[0], v[1], c); else rotulo(letras, x, y + 7, v, c, { 'text-anchor': ancla }); };
  filas.forEach(f => {
    for (let e = 0; e < f.k; e++) {
      const a = corte(f, e * f.d), b = corte(f, (e + 1) * f.d, true), n = clamp(f.n - e * f.d, 0, f.d);
      crea('rect', { class: 'fg-pieza fg-pieza--tenue', x: a, y: f.y, width: b - a, height: H }, g);
      if (n) crea('rect', { class: 'fg-pieza fg-pieza--' + (f.e || 'media'), x: a, y: f.y, width: (b - a) * n / f.d, height: H }, g);
      for (let i = 1; i < f.d; i++) crea('line', { class: 'fg-corte', x1: a + (b - a) * i / f.d, x2: a + (b - a) * i / f.d, y1: f.y, y2: f.y + H }, g);
      crea('rect', { class: 'fg-pieza fg-pieza--borde', x: a, y: f.y, width: b - a, height: H }, g);
      for (let i = 0; i < f.d; i++) { const t = f.ts ? f.ts[e * f.d + i] : e * f.d + i < f.n ? f.t : null; if (t) rotulo(letras, a + (b - a) * (i + .5) / f.d, f.y + H / 2 + 7, t, 'fg-t--pieza'); }
    }
    lado(f.izq, izq - 14, f.y + H / 2, 'end', ''); lado(f.der, f.x0 + f.w + 14, f.y + H / 2, 'start', f.acento === false ? '' : 'fg-t--acento');
  });
  (o.llaves || []).forEach(l => { const f = filas[l.fila || 0], a = corte(f, l.de), b = corte(f, l.a, true), s = l.lado === 'n' ? -1 : 1, y = s > 0 ? f.y + H + 10 : f.y - 10; crea('path', { class: 'fg-linea fg-linea--fina' + (l.e === 'acento' ? ' fg-linea--acento' : ''), d: `M${r2(a)} ${y}v${s * 7}H${r2(b)}v${-s * 7}` }, g); rotulo(letras, (a + b) / 2, y + (s > 0 ? 28 : -15), l.t, l.e === 'acento' ? 'fg-t--acento' : ''); });
}

/* ================= Se dibujan solas ================= */
const TIPOS = { triangulo, circulo, plano, barra };
export { frHtml, clamp, r2 };
export function dibuja(svg, tipo, o) {
  svg.classList.add('fg');
  TIPOS[tipo](svg, o);
}
document.querySelectorAll('svg[data-fig]').forEach(svg => {
  try { dibuja(svg, svg.dataset.fig, JSON.parse(svg.dataset.o || '{}')); }
  catch (e) { console.error('figuras: ' + svg.dataset.fig, svg.dataset.o, e); }
});
// Los números del eje se revisan cuando el dibujo ya se ve (antes, sin tamaño, no se puede medir).
const limpias = d => d.querySelectorAll('svg.fg').forEach(s => s.__limpia && requestAnimationFrame(s.__limpia));
document.addEventListener('tercial:diapositiva', e => limpias(e.target), true);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => limpias(document));
