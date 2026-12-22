/*
 * escenas-cadena.js — dos escenas del mismo valle de la cadena alimenticia (los recortes y el fondo son los de esa escena).
 *
 *   [data-valle="niveles"]     El valle se abre: individuo, población, comunidad, ecosistema y biosfera. Lo único que se mueve es
 *                              la cámara, que cada vez abarca más, y quien entra a cuadro. Todo sale de pon(t), con t en segundos.
 *   [data-valle="equilibrio"]  ¿Y si falta uno?: las poblaciones del valle. Todo sale de pon(n): cuántos hay de cada especie.
 *
 * El cuadro mide 1920 × 1080 y se escala entero; el mundo es el fondo, de 1536 × 1024. En la página, el texto de cada paso va
 * debajo; en la tele, dentro del cuadro. En la tele cada escena recorre sus pasos con → y ← (__pasos) y dice en qué va (__espejo).
 */
const W = 1920, H = 1080, MW = 1536, MH = 1024, NS = 'http://www.w3.org/2000/svg';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const tramo = (t, a, b) => clamp((t - a) / (b - a));
const mezcla = (a, b, u) => a + (b - a) * u;
const f1 = v => (Math.round(v * 10) / 10).toString();
const el = (tag, at = {}, padre) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; };
const nodo = (tag, clase, padre, html) => { const e = document.createElement(tag); if (clase) e.className = clase; if (html !== undefined) e.innerHTML = html; if (padre) padre.appendChild(e); return e; };
const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const enTele = () => document.documentElement.hasAttribute('data-proyeccion');

/* ---------- Los recortes: tamaño de la imagen y la parte que se ve ---------- */
const IMG = {
  sol: ['cadena-sol', [512, 512], [31.5, 24, 480.5, 488.5]], aguililla: ['cadena-aguililla', [1536, 1024], [237, 155, 1289, 867]],
  lagartija: ['cadena-lagartija', [1536, 1024], [167, 191, 1376, 847]], chapulin: ['cadena-chapulin', [1536, 1024], [35, 140, 1502, 894]],
  zacate: ['cadena-zacate', [1024, 1536], [112, 172, 918, 1377]], hongos: ['cadena-hongos', [1536, 1024], [191, 223, 1346, 800]]
};
// x, y: el centro de la base (en el aire, el centro de la figura); w: el ancho visible; volteado: mira hacia el otro lado
function pieza(mundo, especie, x, y, w, volteado) {
  const [archivo, nat, c] = IMG[especie], k = w / (c[2] - c[0]), aire = especie === 'aguililla' || especie === 'sol';
  const ox = (c[0] + c[2]) / 2 * k, oy = (aire ? (c[1] + c[3]) / 2 : c[3]) * k, im = nodo('img', 'recorte' + (w < 110 ? ' chico' : ''), mundo);
  im.src = 'img/' + archivo + '.webp'; im.alt = ''; im.style.width = nat[0] * k + 'px'; im.style.height = nat[1] * k + 'px'; im.style.transformOrigin = `${ox}px ${oy}px`;
  if (im.decode) im.decode().catch(() => {});
  return { especie, x, y, w, pon(p, dx = 0, dy = 0, giro = 0) {                       // p: presencia, de 0 a 1
    im.style.opacity = f1(clamp(p / 0.35) * 10) / 10; im.style.display = p > 0.001 ? '' : 'none';
    const e = aire ? 1 : Math.max(0.001, p);
    im.style.transform = `translate(${f1(x - ox + dx)}px, ${f1(y - oy + dy)}px) rotate(${f1(giro)}deg) scale(${(volteado ? -e : e).toFixed(4)}, ${e.toFixed(4)})`;
  } };
}
const rebota = u => { if (u <= 0) return 0; if (u >= 1) return 1; const c = 1.35; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // sale del suelo con un rebote leve

/* ---------- El cuadro: se escala entero, y sus letras no bajan de 11 px en un celular ---------- */
function cuadro(raiz) {
  const cine = raiz.querySelector('.cine'), esc = raiz.querySelector('.escenario'); let alCambiar = null, k = 1;
  function ajusta() {
    const w = cine.clientWidth, h = cine.clientHeight; if (!w || !h) return;
    k = Math.min(w / W, h / H);
    esc.style.transform = `translate(${f1((w - W * k) / 2)}px, ${f1((h - H * k) / 2)}px) scale(${k.toFixed(5)})`;
    esc.style.setProperty('--letra', Math.max(1, 11.5 / (30 * k)).toFixed(3));
    if (alCambiar) alCambiar();
  }
  new ResizeObserver(ajusta).observe(cine);
  return { esc, ajusta, alCambiar(f) { alCambiar = f; } };
}

/* ---------- Reproductor: de parada en parada, con calma ---------- */
function reproductor(paradas, pon, alCambiar) {
  let t = paradas[0], meta = t, corre = false, raf = null, previo = null; const E = 0.02, FIN = paradas[paradas.length - 1];
  const muestra = x => { t = clamp(x, paradas[0], FIN); pon(t); alCambiar(); };
  const detiene = () => { corre = false; previo = null; if (raf) cancelAnimationFrame(raf); raf = null; };
  function marca(ahora) {
    raf = null; if (!corre) return;
    if (previo !== null) { t = Math.min(meta, t + Math.min(0.1, (ahora - previo) / 1000)); pon(t); }
    previo = ahora;
    if (t >= meta - 1e-6) { detiene(); alCambiar(); return; }
    raf = requestAnimationFrame(marca);
  }
  function va(hasta) {
    meta = clamp(hasta, paradas[0], FIN);
    if (reducido() || meta <= t + 1e-6) { detiene(); muestra(meta); return; }
    corre = true; previo = null; if (!raf) raf = requestAnimationFrame(marca); alCambiar();
  }
  const paso = () => { const x = corre ? meta : t, k = paradas.findIndex(p => p >= x - E); return k < 0 ? paradas.length - 1 : k; };
  return {
    paso, muestra, detiene, va, fin: FIN, get t() { return t; }, get corre() { return corre; }, get meta() { return corre ? meta : t; },
    siguiente() { const k = paso(); if (k >= paradas.length - 1 && !corre) return false; if (corre) { muestra(meta); detiene(); if (k >= paradas.length - 1) return true; } va(paradas[Math.min(paradas.length - 1, k + 1)]); return true; },
    anterior() { const k = paso(); if (k === 0) return false; detiene(); muestra(paradas[k - 1]); return true; },
    irA(k) { detiene(); const d = paradas[k]; if (d <= t + E) { muestra(d); return; } if (k > 0 && t < paradas[k - 1] - E) muestra(paradas[k - 1]); va(d); }
  };
}

/* =====================================================================
   El valle se abre
   ===================================================================== */
const NIVELES = [
  { t: 0, nombre: 'Individuo', corta: 'un chapulín', texto: 'Un solo ser vivo: un chapulín.' },
  { t: 4.6, nombre: 'Población', corta: 'todos los chapulines del valle', texto: 'Los individuos de una misma especie que viven en el mismo lugar y se reproducen entre sí: todos los chapulines del valle.' },
  { t: 10.4, nombre: 'Comunidad', corta: 'todas las especies del valle', texto: 'Todas las poblaciones del valle, juntas: zacate, magueyes, nopales, chapulines, lagartijas, aguilillas, hongos. Son los factores bióticos: lo que tiene vida.' },
  { t: 15.2, nombre: 'Ecosistema', corta: 'la comunidad y lo abiótico: Sol, aire, agua y suelo', texto: 'La comunidad y lo que la rodea sin tener vida, los factores abióticos: la luz del Sol, el aire, el agua y el suelo.' },
  { t: 22.4, nombre: 'Biosfera', corta: 'todos los ecosistemas de la Tierra', texto: 'Todos los ecosistemas de la Tierra: este valle, las selvas, los desiertos, los bosques y el océano.' }
];
const CHAPULINES = [[205, 930, 139], [642, 936, 141, 1], [708, 713, 79], [413, 811, 106, 1], [149, 726, 83], [422, 952, 145], [635, 822, 109], [495, 708, 78, 1]];
const RESTO = [['zacate', 1063, 703, 78], ['zacate', 851, 731, 85], ['hongos', 1223, 827, 233], ['zacate', 886, 956, 144], ['lagartija', 1143, 956, 219], ['lagartija', 1384, 961, 221, 1]];
// Los marcos, en el mundo: [x0, y0, x1, y1]; ax: dónde va el letrero sobre la orilla de arriba, de 0 a 1
const MARCOS = [
  { r: [104, 832, 306, 952], t: [-1, -0.5], ax: 0.03 },
  { r: [84, 640, 790, 974], t: [3.0, 4.4], ax: 0.02 },
  { r: [34, 330, 1502, 985], t: [8.6, 10.2], ax: 0.262 },
  { r: [8, 136, 1528, 984], t: [13.6, 15], ax: 0.262, todo: true }
];
const CAMARA = [[0, 330, 850, 620], [0.4, 330, 850, 620], [2.6, 505, 740, 1010], [5.0, 505, 740, 1010], [7.4, 768, 560, 1536], [40, 768, 560, 1536]];
const ABIOTICO = [{ t: 11.0, texto: 'Sol', x: 292, y: 232, ancla: 'start' }, { t: 11.7, texto: 'aire', x: 1262, y: 296 }, { t: 12.3, texto: 'agua', x: 1262, y: 606 }, { t: 12.9, texto: 'suelo', x: 1012, y: 812 }];
const GLOBO = { r: 452, cx: 1330, centro: 1010, cy: 540, valle: [-301, -103], ancho: 70, t: [15.6, 20.6] };
const LUGARES = [{ texto: 'bosque', p: [90, -610] }, { texto: 'desierto', p: [-700, -360], a: [-440, -330] }, { texto: 'selva', p: [300, 330] }, { texto: 'océano', p: [520, -120] }, { texto: 'nuestro valle', p: [-560, 120], a: [-318, -74], propio: true }];
const TIERRA = 'M-102 -995l-81 12-89 21 46-12 148-23 73-3 92 4 93 12 91 22 78 25 95 41 86 48 64 44 67 53 68 66-59-58-74-60 70 57 62 61 55 62-59-67 57 65 53 73 51 86 36 77-35-74-35-63-39-58 67 107 55 119-34-77 37 84 25 77 24 104 8 62 6 125-3 66-9 69-13 71-23 85-47 118-64 114 65-116 27-65 22-63 21-80 14-74 7-66 3-76-3-69-1-8-1 20-4-23-4-1 0-4-12 55-6-1 1-5-1 5-2-3-17 33-34-32 2-5-6-2-4-9 3-5-2 4 1-6-7-8 0-6-7-4-4-13-2 6-1-7-1 4-2-7-1 2 3-6-4-1 4-2-1-4-7 8 1-5-5 1 2-6-3 5-3-4 9-11-9 9-3-16 3 4 7-9-8 7-3-11-1 2 2-5-2 7-4-9-6-4 4-20-6-39-11-22-2-16-10-12 0 6-5-19-3-52-7-26 2-11-6-21 6-12-1-19-4-15-19-39-2-27-13-31 1-3 10 8 3-10 3 4 3-2-6-30 1-15 5-1-4-10 3-5-4-10 6 6-4-7 31 44 11 11-1-5 3 1 12 16-52-77-62-75-71-70-70-57 52 41 50 46 86 96-51-59-39-29 20 22 40 31 28 36-23-26-47-33 15 25-7-2 2 10 15 16 8 23 12 20 10 9 14 35-6 8 2 14-18-14-6 11-12-21-3 2-3-4-2-8 2 7-2 0-17-30-29-31 2-4-3-8 5 2 3-6 16-7-25-31 8 5-30-23-11-3-3 2-11-7 0-9 6 4 2-6-15-11 1-1 5 3 2-5-18-21-3-9 2-1-4-1 2-1-24-23 2-3-6-7 5 2-8-6 5 1-45-27 3 1-5-4 4 2-7-6 4 7-14-15 42 30 6 0 5 5-6-10 11 5-8-4-14-17 4 1-21-16 10 7-92-60-8-3 27 18-9-3-86-42 63 36 39 18 58 38 12 13-66-35 27 21 1 4-9-2-14-11 3 4-4-1-13-12 7 7-17-8-1-4 5 2-5-5-4-2 5 4-4-1 4 5-10-5-2-5-1 4-4-3 3-1-6-4 5 2-8-2-1-5-4 1 0-3 5 2-11-6-1-5-6-3-4-2 9 6-4 0-56-35-9-2-47-24 4-1-20-7 15 4-21-8 20 4-10-5 13 4-12-5 6-1 27 10 8 6 32 9-81-30-84-24-97-18-100-8-99 2-98 12-80 17-73 23 13-3-35 16 22-7-33 19-62 24-5 0 10-6-5 2 3-4-44 25 11-8-27 8 25-14-86 48 85-48 90-40-119 55 73-36 75-29 43-14-77 26-79 35 68-30 64-24 61-18 80-17-100 23-74 24 82-26 53-13 87-15 84-6 72 0-54-1zM122 913l-26 4-7 8-11-3 7 0 8-4-2-1-13 3 3 1-5 0 3 2-8-2 5 0-2-3 3-1 13-1-14 0-3 4-4 0 6-4-9 2 3-2-2-3 10-1 2 2-4 2 5-1 1-4-6-3 5 3-8-1 4 1-3 2-2-3 1 4-3-1 2-3-5-2 3 2 0-4-6-1 9-4-6 3-3-2 4-1-8-1 9 0-5-2 5 1-4-4 7 1-4-3 3-3-6 3 0-4 4-1-3-1 6-2-9-3 17 0-5-4-12 2 10-4-2-4-10 0 1-3-9 3 3 2-4-2 14-8 7 0 0 2-6 1 8-1-2 4 3 0 8-8-5 1 1-3 8-1-7 0 1-3 11-5-8-3 6-3-3-5 5-2 0-6 4 1-4-2 6 1 0-5-6 0 9-5-17 4-5-7 5-12 7-5-4-22 7-3 28-41-2-6 6-8-2-22 7-9-2-12 17-34 7-38-3-5 11-25-1-44-19-16-58-26-15-12-7-12 3-8-24-32-23-49-17-24-20-12 5-6-8-22 24-18 3-11 0-9-8 12-12-7 0-21 11-7-4-4 8-9-1-12 23-8-4-6 8-3 0-11 14-3 12-22-7-2 2-44-19-25 5-7 7 5-7-7-4 3-12-13-24 16 8 13-15 4-3-12-6 5-14-13-10 1-2 5-4-11-6-1 3 5-8-3 2-8-16-10-3-6-9-6 8 8-5 5-9-7-3-8 3-7-5-2 5-3-33-33 6 0-1-8-18 3-47-16-45-42-12-4-2 3 5 1-30 8-104-57-27-33-1-6 7-3-4-3 7-11-6-22-22-35 3 1-6-4-3-8 5 2-14-11 5-4-9 2 7-10-15-20 2-9-13-12-7-26 2-21-20-17-4 31 14 30-1 11 7 23 0-6 4 4 3 43 5-1 8 17-10 8-2-11-17-19-1-30-8-11 2-3-8 2-13-19 13 3-3-4 6-10-15-24-1-59-8-17-21-12 4-10-5-20 5-9-3-12 3-4 1 7 1-9 9 2-16-4 3-1-3-14 6-15-2-7 14-18 6-20 11-12 23-36 6 3-7-3 7-5-2-4 4 0-4-1 8-20 15 7-10 10 10-6-6 8-6 1 3 1 13-12-1-6 5-4-3-7 6-3-4 1 4-5-6 3-3-2 2-3-1 4 4-3-2-1 4-6-4 5-5-4 8-6-7 2 8-8-7 5-4 0 4-3-5 2-2-3 5 0 4-5-9 5 2-7-7 3-2-6 7-1-5-1 5-3 8 1-4-4-7 5 1-3 12-7 0 5 4-6-3-1 6-5-11 6-2-1 3-3-6 3 8-7-3 0 4-10 4 6-2-6 6-6-12 7 1-8 7-3-6-3 4-3-1 5 2-5 8-3 5-7-8 6 11-11-7 8-12 5 10-7-6 2 4-1 7-10-13 3 11-6-1-7 3-5-3-3 10-6-2-4 7-5-6 3-1-3 10-13-14 14-2-3 7-6-5-3-3 1 1 7-6 1 4-14-2-6 7-4-4 5 4-2 1-3-8 2-3-4 4-3-13-4 1-4 7-3-7 2-1-2 7-7-7-2 6-3-11 3-4 3 2 2-9 4-4-1 3-3-20 5 24-15 7-1 1 5 1-5 8-2-6-1-22 5-21 10 0 4-46 12-7 5 3-3-11 4 3-3-9 2 3-4-14 4 18-7 1 5 9-6 21-5 25-15-11 3 8-7-12 7 7-9-8-1 30-17-15 4 10-10 6-3-5 5 4 0 3-3-3-2 11-5-8 3 7-6 27-10-2 4 14-1 15-8-8-1 4-3-4 2 1-7 16-11 17 0-8 5 3 4 12-8-7 5 3 1-2-2 9-6-2-1 19-14 8-2 4 2 22-5 7 1-6 3 7-4 16 0-10 5 8-1-5 3 4 2-5 2 0 3 14 13 5 22 5-6 12-3-7 5 31-2-24 4-8 4 14-5 5 0-5 3 9-4 17-1 3-3-5 13 14-6-9 7 16-2 14 13 10 3 2 5-9 0-3 4 16 4 13-1 7 8-1 3-4-2 2 9 0-4 3-3 2 3 4-14 9 1 8-4-21 1 20-5 4 10 21 5 11 2 4-1 0-3 4 6 3-3-5 0-1-5 8-1 6 2-4 3 7-3-7 8 1 4 4-2-3 2 3 2-7-1 2 5-1-4 6 1 3-12 16-5-3 0 1-4-6 3 11-7-14-4-1-5 5-2-3-3 3-5 5 1 0-3 8-3 10 18-4-1-2 1 3 1-7 3 15 3-7 1 5 4 0 7 8-10 7 5 0 5-4 3 3 10 7-3 8-14 8-2-6-4 1-5 19 2-6 1 12 5-5 2 5 2-9 2 9 11-2 4-13 7-5-3 1-3-9 0 5 0 5 8-21-4 6 4-13 8-15-7-12 0 30 11-10 9-16 0 2 2-3-1 2 3-3 2-25-8 0 3 11 3-3 1 5-1 7 4 0 4-15 2 4 2-5 0-3 3 2 2-5-2 3 2-8 2 3 3-18 14-3 14-4 3 6 4-4 7 4-7 9 1 2 18-5 5 21-3 15 5 11 12 23 9-3 4 4-4 28 4-2 28 8 9-4 2 9 2 6 7-6 6 9-3 9 8-4-7 5-6 5 7 1-5-4-3 7-7-7-11-1-9 2-1-4-4 3-1-7-6 19-8 11-14-3-18-17-12 0-4 7-5-1-4 5 2-2-2 2-4-4 0 3-1-4-3 3-2-4-1 3-3-6 1 6-9-4-2-2-7 5-3 24 5 7-5 9 5-1 3 5 0 0 3 5-1-2 2 4 4 12 0 3 3 2-3 2 11-12 2 13 1 4 12-4-2 1 3-4 1 17-1 2 8-8 5 7-4 2-7 1 6 2-4 2 6 9-12 4 6-1-7 6-2-4-1 2-2-2-2 5 1-6-5 4 1-2-2 1-6 4 1-2 3 3-2 8 8-2 1 6 1-4 4 7-1-1 3 5 1-5 5 9-3-5 7 7-3 2 2-3 1 4-1 4 4-5 3 13 4-4 4 3 2-9-2 9 2-4 3 6 1-4 0 16 6 0 3 2-3 1 5 2-1-2 6 6-5 0 3 5-1-3 6 5-7-1 3 2-2 3 4 16 1-18 10 11-4-15 7 1 4-9-4 10 4-2 4 21-13-5-2 12 3 0 7 7-6 6 3 4 5-3 2 5 2-4 1 5 2-7 1 11 4-9 12-16 4-11 16-67 4-8 14-11 2-12 16-16-4 16 5-5 9-41 31-5-1 6 3-9 5 14-6 4-10 29-15 17-20 34-15 11 1 6 8-10 9-8-4-10 5 12 0 3 5 9-4-4 11 6-1 6 13 23 7 9-5 14 9-30 11 1 3-8-1 1 5-12 13-8-4 0-13-4 2 18-14 5 4 8-5-19 1 7-7-7-4 2 7-11 6-3-3-5 6-9-2 4 7-2 2-10 5-6-2 0 4-4-5-3 10-5 2-1-4 0 5-2-5 1 5-4-1-7 11 3 7-5 6 10 9 3-6 2 6-15 4 0-6-4 1 0 7-18 1-13 8-1-8-3 13 4 1-1 10-4 7-7 6-8-10 7-6-8 6 9 18-12 22 4-13-3 0 0-8-6 0 4-3-5 0 3-4-3 0 6-12-10 6 3 14-3-2 5 7-13-5 2-8-4 8 16 7-4 4-9-7 12 9-2 5-5-4 8 7-14-4 11 7 7-1 8 18-7-14 2 9-6-3 3 3-8 2-2-5 0 6 10-1 0 6 5-4-6 8-13-3 9 5-5 4-5-2 3 2 8 2-15 3-8 13-11 2-9 13-19 9 2 3-5-4 3 6-12 14 2 24 19 52-5 28-12 1 4-2-17-21 3-4-4 3 1-8-5 2-6-10 5-6-5-4 1 6-3-3 1-22-17-16-21 6-3-10-3 3-11-5 5-1-15 2 4-2-4-2-13 6 5-2-4-7-2 7-22 2-9-5-3 5 15 2-6 6 10 9-6 3 2-3-13-8-1 8-3-4-7 3-13-13-7 5-23-4 1-5-2 5-13 5 4-3-7-4 2 7-5 5-17 8 3-2-9-2 3 5-6-1-7 10-5 0 3 3-3 5-5-2 4 4-2 7 4 15-19 57 7 19-2 4-4-14 24 60 11 1 11 10 34-6 14 4 5-3-1-6-4 3 18-19 3-19 36-9 21 4-1 10-15 20 6 2-9 24-3-12-6 9 5 0-2 24-13 18 13 4 52-4 31 18-4 4 3 8-12 53 27 40 8 1-2-4 14 7 25-14 12 1 19 7 18 21-2-11 23-16 2-21 10-8 9 1-5 3 4 2 4-11 14 0 27-20 10 6-14 9 7 15-9 15 8 14 11-5-1-8-10-18 25-14 6 2-9-7 5-6 7 13 20 3 5 12 31-4 20 9 24-10-10-1 39-5-17 5-1 4 6 2-5 3 5-4 7 9 0-6 8 7 1-6 12 6 3 4-6 12-8 1 24-2 17 8 12 11-3 17 4-9 7 1 13 11 0 10 4-9 17 3 1-5 25-1 4 2-2 7 3-7 15 3 16 11-1 6 4-4 2 9 2-4 2 5-1-8 4 4 8 35 13 5 0 6-3 2 3 1-22 24-9 22-12 6 8 1 21-17 0 18 13-3 3 4 6-6-4 14 11-19-2 5 6-9 3 4 5-17 12-3 10 1-2 4 15 0 4 6 1-4 1 7 7-6 4 9-4 5 6-1-7 18 12-17-3 8 11-10 30 5 17-6 19 10 16 17 20-1 4 7 3 25-4 19-22 39-12 11-16 31-4 4-2-7-3 4-18 77-8 10-7 21-23 31-1 7-15 10-2 7-13 1 0-4-7 7-11 0-17 16-13 2-30 26-7-1 4 2-6 5 0 5-2-2 0 14-9 19-18 14-19 22-22 16 0-3 13-7 14-14-8-4-3 10-16 14-1 4-10 13-27 21-28 6-20-3-6-7 9-12-1-5-11 23 14 10-4 8 6 3-1 6-16 15-12 5-38 9-15-1 3 6-4-1 3 1-9 10 3 3-3 2-16 4-19-1-2 12 6 3 10-4-1 6-16 0 7 3-15 7 0 7-8 4 2 1-18 4-10 7 1 5 6 3 11 1-3 5-6 1 7 1-24 9-6 8-12 1 6 1-13 7 2 0 1 4-7 1 7-1zM113 930l-32-1 18 0-7-3 19 2-11-4 10-4-11 1 5-3-3-1 11-3 8 1 2 3-3 1 10 5 19 3zM523 216l-11 19-15 5-1-5-2 7-6-6 0-6 4-2-4 0 1-11 6-5 28-2zM-415 -897l62-24-48 25 13-4-18 14-7 1 4-3-6 4 4-5-23 9 23-17 15-6zM563 -746l25 21-3 1 1 16-5-5-2 2-1-5-4 1 0-9-2 4-5-10-7 1-3-6-8-4 6-3-5-6-3 1-4-6 3-1-4-4 5 4 1-4 9 4zM606 -728l1 5-11-1-6-11-6-4 1 3-4-5 1-6-18-10-5-7-2 5 3 2-4-1 3 2-4-1-17-15 10 12-18-17 1 4-5-1-2-6-21-16 4-4 14 14 3-7 15 16 2-1 1 5 11 0 41 24 1-3 5 2 14 16 3-2 3 3 4 8-6 2 2 7-4 1 6 6-5-1 4 8-3 0-11-17 4-3zM136 -73l-31-3-3 4-10-5 3-5 31 1-8-9 2-7-13-3 5-5 52 2 4 7 10 0-7 3 20 8-4 7-34-3-10 16zM80 -104l-42 2 9-9-1-5-14-1-12-16-20-1-8-9-21 0-6-3 8-2-4-3-13-1-22 14-14 0 10-2 2-10 16-7 42-2 21 13 32 13-3-6 10 12 20 3 0 7 25 6zM310 -571l1 13-5 2-3-9-5 6 1-8-6-7-12 17-3-1 10-12-4 1 0-3-4 7-7-1 4-3-2 1 0-5-9 7-26 3-4-5 10-10-11 2 4-6-1 3 2 1 1-9 6 2-6-5 6-2-4-3 3-14-3 0 10-15 6 1-6 3 5 3-3 4 0 19 5-9 0 3 7-1-4 8 10-3 0 7 7-8 1 4 10-1-4 8 6 0-4 5 12-4-9 6 5 2-2 3 6 4 3-9 0 9 4-4zM-123 -833l-15 0-3 6 8-3 1 3-9 3-12-2 3-2-8-2 1-3-19 5-25 0 5-7-12-3 0-8 32 2-9-5-18-3 1-4 20-1-15-2 4-2-5-2 14-6 22-4-8 7 11-2 5 3-7 4 11-1 1-5 4 1-2 13 5-2 5-12 7 0 3 5-8 16 14 10zM48 -797l4-6-7-9-13-5 0-4-10 5-1-3 6-3-10-4 1-3-4 2 0-4-5 0-2-4-5 2 5 5-17-3 4 5-12-6 8 3-3 2-22-2-4-3 2-3-9 3-6-3-2-6 14 2-15-4 1-6 11-13 18-3-10 10 1 6 7 7-12 3 11-2 1 3 2-7-8-3 4-3 7 3-4-3 3-1-6-1 0-4 9 2-8-3 9 1-7-3 18-3 7 8-6 5 4-3-2 6 4-4 3 2-1-4 0 3 5-1-2 3 8 2-6-5 10 1-8-3 8-2 11 4-6 2-1 2 6-2-5 4 5-5 5 1-6 3 4 1-1 4 6-6-2 4 4-1-1 4 2-3 0 4 4-6 9 3-9 5 4-1-2 2 10-5 0 4-6 3 4-1-1 5 2-6 5-3-2 4 5-3 7 1-10 8 9-4-5 7 9-8 7 5-16 3 21 3-15-1 6 1-5 0 3 0-2 3 3-3 4 2-4 1 5 1-10 0 18 3-7 2 10 1-2 3 3 0 1-3 2 5 0-3 4 3-1-3 4-1-2 4 4-2 6 5-6-1 6 1-4 3 7-3 0 3 2-4 1 4-3 2 5-2 2 3 3-5 7 4-6 0 6 3-9 1 8 3-8 0 7 2-5 0 3 3-7-4 4 12-6-2-1-4-2 4-2-2 3-2-8-1 4-2-5 1 5-7-9 5 1-5-2 3-9-5-5 1 5 2-6-1 7 6-12-3 6 1 2 6 5-2 7 10-1-3 14 5-4 2 12 7 1 5-8-6 9 10-5-1 3 3-15-7 0 4-11-8 3 5-12-4 29 16-1 4-47-13-4-3 7-2-12-2-6-5 0-4-6 3 0-4-2 2-2-3-3 1 5 2-2 2-9-2 1 3-7 2-10-3-2-3 7-5-1-3 12 2 3 6 1-5-5-2 17-2-8-7zM-164 -874l-56 14 1-9-4-1 29-13 4-5 13 1 4 4-3 1 4-1-2 2 9-1zM-454 -610l-5 2-8-9 7-6-9 2 2-7-5 0 6-4-7-4 4-3-7-1 3-5 6-1-7 1 1-5 18 11-3 13 5 5zM-2 -763l-7 3-10-3 1-2-6-1 0-2-17 12-3-8-12 1 9-5 2-14 6-5 3 7 3-3 20 11 1 4-3 2 8-1zM-85 -855l-3 1-1 5-7 1-2-3-5 6-11-16 4-2 3 4 6-2 0-3 3 1-7-3 5 1 1-4 14 1 3 2-11 7 6-1-1 3 4-1zM-50 -866l-12 9-11 0 3 3-5 4-6-1 5-15 5 1-2-3zM-106 -886l-7 5-31 1-5-3 18-2-13-1 3-3-8 3-7-4 14-1-9-1 12-1-6-1 12-3 5 4-2 5 9 2 2-8 9-3-5 9 8-1zM2 -875l-10 5-8-4-4 3-20 0 1-3-5 2-6-1 1-2-4 2-2-5 3-3-1-6-10 0 3-1-7-3 6-3 8 2-2 4 11-1-2 1 8 2-10 0 5 2-4 1 5-1 3 5 34-2 7 3-4 3zM-49 -916l6 1-5-3 9-1-3-2 8-3 8 9 4-2-2 6 8 3-10 4-1-3-4 6-3-3 0 3-9 0-2-3 5 0-7-4 13-1-15-1 5-3-5 0zM43 -931l-4 4-12 1 7 1-7 3 12-2-9 7-4-1 3 2-7 0 6 1-1 2-11 0 5 3-15 1 12 1-14 1 14 2-6 2 5 1-6 2 4 1-8 0 2 3-4 3-12-4 3 3-3 2 9-1 7 4-2 2-11 3 1-2-8-3 2 3-5-3 1 3-8-1 3 1-9-3-7 2 0-3-1 3-4-1 14-5-5-5 13 4 9-6-7 5-6-4 7-1-4-1 2-2-4 3-3 0 3-2-7 2 5-5 14 2-3-2 6-2-11 0 5 0-9-5 4-1-3-3 17 6 3-1-10-5 19-4-7 0 5-4-11 6-12 1-4-1 3-2 10-2-16 4-4-3 13-2-14 2 8-3-11-2 19-1-5-2 5-2 13 5-8-4 9-2-2-2 8 4-3-4 10 2-2-1 7-2zM66 998l76-8 76-14 76-20 65-23-83 28-86 21-90 13-87 5-88-3-92-11-82-17-83-26 74 23 72 17 77 11 76 5-97-7-96-18 125 21 115 4 56-3-2-4 14-2 7-3-5-1 90-19-46 11-3 2 11-1-5 2-35 5-4 2 6-1-5 2 16-2-10 2 7 2-12 3 4 1-112 5zM266 -801l10 7-6 2 8 1 4 4-8-1 8 3-6 2 7 6-8 3 9 3-6-1 10 5-3 3 5 2-4 0 6 2-5 1 6 2-7 1 7 0-4 2 6 1-6 0 7 1-9 2 12 5-7 1-2-3 0 5-5 0 1-6-2 5-1-7-7 4 1-5-5 3 3-5-3 3-2-6-3 8-10 1 2-3-5 1 4-1-3-3-2 3-2-3-5 0 4-3-7 2 4-2-4 0 0-4-3 3 2-4-5 2 1-3-9-2 0-6-3 3-4-3 3-2-10-1 4-3-8 0 3-3-6 0 9-3-11 1 8-3-5-2 10 2-7-5-2 1-7-4 6 4-6 7-3-5 3-4-4 3-3-5-3 0 9-6-10 5-7-3 7-5-10 3 7-11 6-2-6 1-8 11 1-3-3 1-2-2 7-2-7 0 6-3-12-1 21-4-5 1-2-3-14 5 2-7 18 1-5-1 4-1-6 1 3-2-5 1-1-2-5 3 2-3-9 6 0-5 7-1-9-1 20 0-10-1 3 0-3-1 2-2-7 4-7-1 13-4-6-5 5-1-5 0 0-6-3-2-10 1-17-4 23 0-12-5 5-1-8 0 2-2-3 2 3-4-7 2 4-4-8 2 1-3-2 2-5-5 5 8-8 1-4-2 4-5-2 3 0-4-6-1 6-1-10-4 1-3-11-7-4 2 2-4-17-9-24-4-6 4-8-1 4 2-9-1-6-2 6-3-14-2 19-1-11-1 10-1 0-2-16 1-11-4 1-3 20-6-1-6 3-1-12-1 7-6 5 2-4-2 6 0-3-5 13 2-11-3 8-4 9 5-3-3 10 1-10-4 20 2-5-3 5 0-12-3 15 1-18-3 15 0-7-4 6-2 13-1-8 3 1 3 9-6 12 1 2 3-10 3 4 0-1 3 11-5 5 4-3-6 19 9-11-8 6 2 2-2-5-3 10-1 9 6-6 4 9-2-3 3 16 5 18 10-2-2 7 0 0 3 15 2-6 0-2 4 22 3 8 4-13-1 11 2-5 1 18 1 2 3-11 0 20 6-1 3-11-1 5-2-7 1 3 2-9-1 9 2-1 3-7-1 6 1-3 2 9-2-4 4 7 1 0-3 8 6 0-3 15 4 2-2 18 8-7-1 5 3-2 1-17-5-23-2 10 2-2 2 13-1 0 4-6 0 6 5-2 2 10-3-3 5 6 0 2-6 15-1-2 4 4 2-3 0 3 1-2 3 4 6-6 8-4-1 3 3-7 2-10-4 10 6-2 3 8 14-7 1 5 3-4 4-3-2 3 3-11-6 7 8-9 2-1 2 6 4zM364 -849l25 13-2 1 7 5-4 0 3 15-17-2-4 4-7-10 0 3-6-3-8 2 7-5-4 0 0-4-12 4 2-2-5-1 5-1-7-4 8 2-10-5 12 2 13 7-11-9 9 1-5-5 11 4-9-4 7 1-3-3 3-1-5-3 8 2z';

function niveles(raiz) {
  const { esc, ajusta, alCambiar } = cuadro(raiz);
  esc.innerHTML = '<svg class="globo" viewBox="0 0 1920 1080" aria-hidden="true"></svg><div class="mundo"><img class="fondo" src="img/cadena-fondo.webp" alt="" width="1536" height="1024"></div><svg class="trazos" viewBox="0 0 1920 1080" aria-hidden="true"></svg><div class="letreros"></div>';
  const mundo = esc.querySelector('.mundo'), svg = esc.querySelector('.trazos'), let_ = esc.querySelector('.letreros'), sg = esc.querySelector('.globo');
  const gg = el('g', {}, sg); el('circle', { class: 'mar', r: 1000 }, gg); el('path', { class: 'tierra', d: TIERRA }, gg); el('circle', { class: 'orilla', r: 1000 }, gg);
  const lista = CHAPULINES.map((c, i) => ({ p: pieza(mundo, 'chapulin', c[0], c[1], c[2], c[3]), t: i ? 1.7 + 0.16 * i : -1 }))
    .concat(RESTO.map((c, i) => ({ p: pieza(mundo, c[0], c[1], c[2], c[3], c[4]), t: 6.3 + 0.22 * i })));
  const aves = [{ p: pieza(mundo, 'aguililla', 940, 398, 104, 1), t: 7.7 }, { p: pieza(mundo, 'aguililla', 1236, 424, 224), t: 7.2 }], sol = pieza(mundo, 'sol', 186, 226, 146);
  const marcos = MARCOS.map((m, i) => {
    const g = el('g', {}, svg), a = el('rect', { class: 'marco-sombra', pathLength: 1 }, g), b = el('rect', { class: 'marco', pathLength: 1 }, g);
    const n = nodo('div', 'letrero', let_, `<b>${NIVELES[i].nombre}</b><span>${NIVELES[i].corta}</span>`);
    return { ...m, g, a, b, n };
  });
  const bio = nodo('div', 'letrero grande', let_, `<b>Biosfera</b><span>${NIVELES[4].corta}</span>`);
  const abio = ABIOTICO.map(a => { const n = el('text', { class: 'rotulo', 'text-anchor': a.ancla || 'middle' }, svg); n.textContent = a.texto; return { ...a, n }; });
  const viento = el('path', { class: 'viento', d: '', pathLength: 1 }, svg);
  const lugares = LUGARES.map(l => { const g = el('g', { class: l.propio ? 'lugar propio' : 'lugar' }, svg), li = l.a ? el('line', {}, g) : null, n = el('text', { class: 'rotulo', 'text-anchor': 'middle' }, g); n.textContent = l.texto; return { ...l, g, li, n }; });

  function camara(t) {                                              // el ancho visible cambia en proporción: el acercamiento se siente parejo
    let i = 0; while (i < CAMARA.length - 2 && t >= CAMARA[i + 1][0]) i++;
    const [ta, xa, ya, wa] = CAMARA[i], [tb, xb, yb, wb] = CAMARA[i + 1], u = suave(tramo(t, ta, tb)), an = Math.exp(mezcla(Math.log(wa), Math.log(wb), u));
    const v = wa === wb ? u : (an - wa) / (wb - wa), al = an * H / W;
    return { cx: clamp(mezcla(xa, xb, v), an / 2, MW - an / 2), cy: clamp(mezcla(ya, yb, v), al / 2, MH - al / 2), s: W / an };
  }
  const S0 = W / MW, S1 = GLOBO.ancho / MW, GF = GLOBO.r / 1000;
  const globoX = () => enTele() ? GLOBO.cx : GLOBO.centro;                                                  // en la tele, a la izquierda va el letrero
  const fijo = gx => [gx + GLOBO.valle[0] * GF, GLOBO.cy + GLOBO.valle[1] * GF].map((v, i) => (v - [W, H][i] / 2 * (S1 / S0)) / (1 - S1 / S0));   // el punto que no se mueve al alejarse
  function pon(t) {
    const cam = camara(t), ug = suave(tramo(t, ...GLOBO.t)), lejos = ug > 0, tele = enTele(), actual = NIVELES.reduce((k, n, i) => t > n.t - 1.7 ? i : k, 0);
    let s = cam.s, ox = W / 2 - cam.cx * s, oy = H / 2 - cam.cy * s;
    if (lejos) {
      s = S0 * Math.pow(S1 / S0, ug);
      const F = fijo(globoX()), px = mezcla(F[0], W / 2, s / S0), py = mezcla(F[1], H / 2, s / S0);
      ox = px - cam.cx * s; oy = py - cam.cy * s;
      const g = GF * s / S1; gg.setAttribute('transform', `translate(${f1(px - GLOBO.valle[0] * g)} ${f1(py - GLOBO.valle[1] * g)}) scale(${g.toFixed(5)})`);
    }
    sg.style.display = lejos ? '' : 'none';
    mundo.style.transform = `translate(${ox.toFixed(2)}px, ${oy.toFixed(2)}px) scale(${s.toFixed(5)})`;
    // Al alejarse, el valle es una foto que se achica: se recorta a lo que se veía en el cuadro
    mundo.style.clipPath = lejos ? `inset(${MARCOS[3].r[1]}px 8px 40px 8px round ${f1(Math.min(24, 1520 * s / 7) / s)}px)` : 'none';
    lista.forEach(o => o.p.pon(rebota(tramo(t, o.t, o.t + 0.75))));
    aves.forEach(o => { const u = suave(tramo(t, o.t, o.t + 1.9)); o.p.pon(u, 330 * (1 - u), -70 * (1 - u), -5 * (1 - u)); });
    sol.pon(suave(tramo(t, 10.6, 11.5)));
    const aP = (x, y) => [x * s + ox, y * s + oy], op3 = 1 - tramo(t, 15.4, 16);
    marcos.forEach((m, i) => {
      const u = suave(tramo(t, ...m.t)), [x0, y0] = aP(m.r[0], m.r[1]), [x1, y1] = aP(m.r[2], m.r[3]), op = m.todo ? 1 : op3, r = Math.min(24, (x1 - x0) / 7);
      m.g.style.opacity = f1(op); m.g.style.display = u > 0 && op > 0 ? '' : 'none';
      [m.a, m.b].forEach(n => { n.setAttribute('x', f1(x0)); n.setAttribute('y', f1(y0)); n.setAttribute('width', f1(x1 - x0)); n.setAttribute('height', f1(y1 - y0)); n.setAttribute('rx', f1(r)); n.setAttribute('stroke-dasharray', u < 1 ? `${u.toFixed(4)} 1` : 'none'); });
      m.b.classList.toggle('actual', i === Math.min(actual, 3));
      // El letrero: el del nivel de ahora trae su definición (en la tele); los de antes, sólo el nombre
      const v = clamp(tramo(t, m.t[1] - 0.7, m.t[1] - 0.1)) * op3, chico = i < actual, n = m.n;
      n.style.opacity = f1(v * 10) / 10; n.style.display = v > 0 ? '' : 'none'; n.classList.toggle('chico', chico); n.classList.toggle('actual', !chico);
      const x = x0 + (x1 - x0) * m.ax + 14, y = m.todo ? 26 : y0 + (tele && !chico ? 30 : 26 * (+esc.style.getPropertyValue('--letra') || 1));
      n.style.transform = `translate(${f1(x)}px, ${f1(y)}px)` + (m.todo ? '' : ' translateY(-100%)');
    });
    abio.forEach(a => { const [x, y] = aP(a.x, a.y), v = tramo(t, a.t, a.t + 0.5) * op3; a.n.setAttribute('x', f1(x)); a.n.setAttribute('y', f1(y)); a.n.style.opacity = f1(v * 10) / 10; });
    const uv = tramo(t, 11.6, 12.6), [vx, vy] = aP(1262, 256);
    viento.setAttribute('d', `M${f1(vx - 120)} ${f1(vy - 14)}c50 -26 84 18 128 0s44 -34 24 -40 -34 12 -18 24M${f1(vx - 86)} ${f1(vy + 8)}c60 -18 96 14 176 -8`);
    viento.setAttribute('stroke-dasharray', uv < 1 ? `${uv.toFixed(3)} 1` : 'none'); viento.style.opacity = uv > 0 ? op3 : 0;
    const ul = tramo(t, 20.7, 21.5), gx = globoX(), gy = GLOBO.cy;
    lugares.forEach((l, i) => {
      const v = clamp(ul * 2.2 - i * 0.28), x = gx + l.p[0] * GF, y = gy + l.p[1] * GF; l.g.style.opacity = f1(v * 10) / 10; l.g.style.display = v > 0 ? '' : 'none';
      l.n.setAttribute('x', f1(x)); l.n.setAttribute('y', f1(y + 10));
      if (l.li) { const X = gx + l.a[0] * GF, Y = gy + l.a[1] * GF, w = l.n.getComputedTextLength() / 2 + 14, d = Math.sign(X - x); l.li.setAttribute('x1', f1(x + d * w)); l.li.setAttribute('y1', f1(y)); l.li.setAttribute('x2', f1(X)); l.li.setAttribute('y2', f1(Y)); }
    });
    bio.style.opacity = f1(ul * 10) / 10; bio.style.display = ul > 0 ? '' : 'none';
  }
  return pasoAPaso(raiz, NIVELES, pon, ajusta, alCambiar);
}

/* ---------- Mandos, panel y tele: iguales para una escena de paradas ---------- */
function pasoAPaso(raiz, pasos, pon, ajusta, alCambiar) {
  const $ = s => raiz.querySelector(s), bA = $('[data-va="anterior"]'), bS = $('[data-va="siguiente"]'), bP = [...raiz.querySelectorAll('.paso')], nom = $('.paso-nombre'), tex = $('.paso-texto');
  let puesto = -1;
  const R = reproductor(pasos.map(p => p.t), pon, () => {
    const k = R ? R.paso() : 0; bA.disabled = k === 0 && !(R && R.corre); bS.disabled = k === pasos.length - 1 && !(R && R.corre);
    if (k === puesto) return; puesto = k;
    nom.textContent = pasos[k].nombre; tex.textContent = pasos[k].texto; $('.escenario').setAttribute('aria-label', pasos[k].nombre + ': ' + pasos[k].texto);
    bP.forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  });
  bA.addEventListener('click', () => R.anterior()); bS.addEventListener('click', () => R.siguiente()); bP.forEach((b, i) => b.addEventListener('click', () => R.irA(i)));
  alCambiar(() => { if (!R.corre) pon(R.t); });
  const cambia = () => raiz.dispatchEvent(new CustomEvent('tercial:cambia', { bubbles: true }));
  raiz.__pasos = { siguiente() { const s = R.siguiente(); if (s) cambia(); return s; }, anterior() { const s = R.anterior(); if (s) cambia(); return s; } };
  raiz.__espejo = { estado: () => R.meta, aplica(v) { if (!(v >= 0) || Math.abs(v - R.meta) < 0.02) return; if (v > R.t + 0.02) R.va(v); else { R.detiene(); R.muestra(v); } } };
  raiz.addEventListener('tercial:diapositiva', e => { R.detiene(); ajusta(); R.muestra(e.detail && e.detail.direccion < 0 ? R.fin : 0); });
  raiz.addEventListener('tercial:sale', () => { R.detiene(); requestAnimationFrame(() => { ajusta(); pon(R.t); }); });
  ajusta(); R.muestra(0);
  return { pon(t) { R.detiene(); R.muestra(t); }, irA: R.irA, paradas: pasos.map(p => p.t), get t() { return R.t; } };
}

/* =====================================================================
   ¿Y si falta uno?
   ===================================================================== */
const POBLACION = { aguililla: 2, lagartija: 3, chapulin: 5, zacate: 7 };
const PLURAL = { aguililla: 'aguilillas', lagartija: 'lagartijas', chapulin: 'chapulines', zacate: 'zacate' };
const CASOS = {
  lagartija: [
    { n: { lagartija: 0 }, nombre: 'Se acaban las lagartijas.', texto: '¿Qué les pasa a los chapulines?' },
    { n: { chapulin: 14 }, nombre: 'Hay más chapulines.', texto: 'Ya nadie se los come.' },
    { n: { zacate: 2 }, nombre: 'Queda poco zacate.', texto: 'Son demasiados chapulines comiendo.' },
    { n: { aguililla: 0 }, nombre: 'Se van las aguilillas.', texto: 'Se quedaron sin comida.' }],
  chapulin: [
    { n: { chapulin: 0 }, nombre: 'Se acaban los chapulines.', texto: '¿Qué le pasa al zacate?' },
    { n: { zacate: 10 }, nombre: 'Hay más zacate.', texto: 'Ya nadie se lo come.' },
    { n: { lagartija: 0 }, nombre: 'Se acaban las lagartijas.', texto: 'Se quedaron sin comida.' },
    { n: { aguililla: 0 }, nombre: 'Se van las aguilillas.', texto: 'Sin lagartijas, tampoco comen.' }],
  aguililla: [
    { n: { aguililla: 0 }, nombre: 'Se van las aguilillas.', texto: '¿Qué les pasa a las lagartijas?' },
    { n: { lagartija: 6 }, nombre: 'Hay más lagartijas.', texto: 'Ya nadie las caza.' },
    { n: { chapulin: 2 }, nombre: 'Quedan pocos chapulines.', texto: 'Son demasiadas lagartijas comiendo.' },
    { n: { zacate: 10 }, nombre: 'Hay más zacate.', texto: 'Casi nadie se lo come.' }],
  zacate: [
    { n: { zacate: 0 }, nombre: 'Se acaba el zacate.', texto: '¿Qué les pasa a los demás?' },
    { n: { chapulin: 0 }, nombre: 'Se acaban los chapulines.', texto: 'Se quedaron sin comida.' },
    { n: { lagartija: 0 }, nombre: 'Se acaban las lagartijas.', texto: 'Tampoco tienen qué comer.' },
    { n: { aguililla: 0 }, nombre: 'Se van las aguilillas.', texto: 'Sin productor, la cadena se acaba.' }]
};
const BASE = { nombre: 'Equilibrio dinámico', texto: 'Cada población sube y baja un poco, pero todas se mantienen.' };
// El orden es el de llegada: cuando una población baja, se van los últimos. [x, y, ancho, volteado]
const LUGAR = {
  zacate: [[270, 927, 132], [1076, 943, 136], [752, 703, 82], [698, 988, 146], [480, 801, 104], [1105, 692, 79], [414, 690, 79], [1309, 691, 79], [1204, 776, 98], [585, 706, 82]],
  chapulin: [[84, 813, 130], [460, 1005, 174, 1], [1337, 694, 102], [1220, 792, 125, 1], [107, 1007, 175], [1427, 1009, 175, 1], [1443, 865, 142], [852, 848, 138, 1], [1441, 768, 119], [1279, 884, 146, 1], [940, 767, 119], [544, 907, 152, 1], [904, 1007, 175], [1238, 1001, 173, 1]],
  lagartija: [[1426, 832, 182], [1393, 1002, 233, 1], [870, 844, 186], [922, 741, 155, 1], [99, 728, 151], [889, 981, 227, 1]],
  aguililla: [[900, 300, 212], [1150, 420, 118, 1]]
};
function equilibrio(raiz) {
  const { esc, ajusta, alCambiar } = cuadro(raiz), $ = s => raiz.querySelector(s);
  esc.innerHTML = '<div class="mundo"><img class="fondo" src="img/cadena-fondo.webp" alt="" width="1536" height="1024"></div><div class="letreros"></div>';
  const mundo = esc.querySelector('.mundo'), carta = nodo('div', 'letrero carta', esc.querySelector('.letreros'));
  mundo.style.transform = `translate(0px, ${H - MH * W / MW}px) scale(${W / MW})`;                     // el suelo completo
  nodo('ul', 'cuentas', esc.querySelector('.letreros')).setAttribute('aria-hidden', 'true');
  const cuentas = [...raiz.querySelectorAll('.cuentas')].map(u => Object.keys(POBLACION).map(e => { const li = nodo('li', '', u, `<span>${PLURAL[e]}</span><b></b><i></i>`); return { e, li, b: li.children[1], i: li.children[2] }; })).flat();
  const seres = Object.entries(LUGAR).flatMap(([e, l]) => l.map((c, i) => ({ e, i, y: e === 'aguililla' ? -1 : c[1], p: null, c }))).sort((a, b) => a.y - b.y);   // el de más adelante se dibuja al último
  seres.forEach(o => { o.p = pieza(mundo, o.e, ...o.c); });
  let n = { ...POBLACION }, raf = null, caso = null, k = 0;
  function pon(v) {
    n = v;
    seres.forEach(o => { const s = suave(clamp(v[o.e] - o.i)); if (o.e === 'aguililla') o.p.pon(s, 70 * (1 - s), -330 * (1 - s), -8 * (1 - s)); else o.p.pon(s); });
    cuentas.forEach(o => { const k = Math.round(v[o.e]), d = Math.sign(k - POBLACION[o.e]); o.b.textContent = k; o.i.textContent = d > 0 ? '↑' : d < 0 ? '↓' : ''; o.li.className = d ? 'cambia' : ''; });
  }
  const cuantos = (c, j) => Object.assign({ ...POBLACION }, ...(c ? CASOS[c].slice(0, j).map(p => p.n) : []));
  function anima(hacia, ya) {
    cancelAnimationFrame(raf); const de = { ...n }; if (ya || reducido()) { pon(hacia); return; }
    let t0 = null; const dura = 1100 + 90 * Math.max(...Object.keys(de).map(e => Math.abs(de[e] - hacia[e])));
    (function paso(t) { if (t0 === null && t) t0 = t; const u = t ? clamp((t - t0) / dura) : 0, v = {}; for (const e in de) v[e] = mezcla(de[e], hacia[e], u); pon(v); if (u < 1) raf = requestAnimationFrame(paso); })();
  }
  const bA = $('[data-va="anterior"]'), bS = $('[data-va="siguiente"]'), fichas = [...raiz.querySelectorAll('[data-quita]')], lista = $('.efectos'), nom = $('.paso-nombre'), tex = $('.paso-texto');
  function pinta() {
    const P = caso ? CASOS[caso][k - 1] : BASE, pregunta = caso && k === 1;
    carta.innerHTML = `<b>${P.nombre}</b><span>${P.texto}</span>`; nom.textContent = P.nombre; tex.textContent = P.texto;
    lista.innerHTML = caso && k > 1 ? CASOS[caso].slice(0, k - 1).map((p, i) => `<li>${p.nombre}${i ? ' ' + p.texto : ''}</li>`).join('') : ''; lista.hidden = !lista.innerHTML;
    fichas.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.quita === caso)));
    bA.disabled = !caso; bS.disabled = !!caso && k === 4; carta.classList.toggle('pregunta', !!pregunta);
    esc.setAttribute('aria-label', 'El valle. ' + P.nombre + ' ' + P.texto);
  }
  function ve(c, j, ya) { caso = j > 0 ? c : null; k = caso ? j : 0; pinta(); anima(cuantos(caso, k), ya); }
  const cambia = () => raiz.dispatchEvent(new CustomEvent('tercial:cambia', { bubbles: true }));
  const siguiente = () => { if (caso && k === 4) return false; ve(caso || 'lagartija', k + 1); cambia(); return true; };
  const anterior = () => { if (!caso) return false; ve(caso, k - 1); cambia(); return true; };
  bA.addEventListener('click', anterior); bS.addEventListener('click', siguiente);
  fichas.forEach(b => b.addEventListener('click', () => { const c = b.dataset.quita; if (c === caso) ve(null, 0); else { pon({ ...POBLACION }); ve(c, 1); } cambia(); }));
  raiz.__pasos = { siguiente, anterior };
  raiz.__espejo = { estado: () => ({ c: caso, k }), aplica(v) { if (!v || (v.c === caso && v.k === k)) return; const salta = v.c !== caso && v.c && caso; if (salta) pon({ ...POBLACION }); ve(v.c, v.k); } };
  raiz.addEventListener('tercial:diapositiva', e => { ajusta(); const r = e.detail && e.detail.direccion < 0; ve(r ? 'lagartija' : null, r ? 4 : 0, true); });
  raiz.addEventListener('tercial:sale', () => { cancelAnimationFrame(raf); requestAnimationFrame(ajusta); });
  alCambiar(() => {}); ajusta(); ve(null, 0, true);
  return { pon(c, j) { ve(c, j, true); }, cuantos, casos: CASOS, lugares: LUGAR, puebla: pon };
}

const API = window.__cadena = {};
document.querySelectorAll('[data-valle]').forEach(r => { API[r.dataset.valle] = (r.dataset.valle === 'niveles' ? niveles : equilibrio)(r); });
document.fonts.ready.then(() => dispatchEvent(new Event('resize')));
