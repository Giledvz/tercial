/* Escenas de «Mapas y coordenadas» (Geografía, lección 1 de 11). Tres piezas:

   ---------------- La lámina del espacio geográfico (.mc-lamina) ----------------
   Un valle mexicano que pintó Codex sin letras (img/espacio-geografico.webp, 1536 × 1024). Encima, una capa SVG con
   el mismo viewBox rotula los cinco componentes: natural, económico, social, cultural y político. El componente
   que toca se marca: un velo color papel aclara lo demás y deja vivos sus elementos (cada uno con su nombre), y su
   nombre va en terracota en el cielo, arriba de su zona.
   - Al leer, se toca un componente (los botones de abajo) y se marca; tocarlo otra vez lo quita. Los otros nombres
     se quedan en tinta.
   - En la tele avanza paso a paso: cada → revela un renglón de la lista (data-revela, de leccion.js) y la lámina
     marca ese componente; los anteriores se quedan con su nombre en tinta y los que faltan, ocultos.
   - A 640 px o menos sólo se ve el nombre del componente marcado, más grande (como el ciclo del agua).
   Los colores de la capa son fijos (tinta, terracota y papel de la lámina): la imagen no cambia en el modo oscuro, y
   la capa tampoco. Los rótulos se miden con getBBox y se acomodan dentro de la lámina.

   ---------------- Las coordenadas de un punto ([data-escena-mc="coordenadas"]) ----------------
   Un planisferio equirectangular de Natural Earth (2 unidades por grado) con su cuadrícula cada 30°, el ecuador y
   Greenwich más marcados, y los trópicos y los círculos polares punteados. Un punto sale de la Ciudad de México
   (19° N, 99° O):
   1. baja por su meridiano, el de 99° O: sólo cambia la latitud. Se detiene un momento en el ecuador (0°) y llega a
      20° S;
   2. avanza por su paralelo, el de 20° S, hacia el este: sólo cambia la longitud. Se detiene un momento en Greenwich
      (0°) y llega a 30° E.
   Su meridiano y su paralelo se ven como guías, y lo recorrido queda trazado. La lectura (latitud y longitud) va en
   grados enteros, con N/S y E/O: la letra cambia en el instante en que el punto cruza la línea (en 0° no lleva
   letra). Mismo contrato que las demás escenas: { update(dt), still() }; el reloj compartido sólo la avanza cuando
   se ve; con movimiento reducido dibuja su cuadro final; vuelve a empezar al llegar a su pantalla en la tele. Para
   las pruebas, svg.__mc.congela(t) la detiene en cualquier instante y devuelve dónde quedó cada cosa.
   Tres acomodos: ancha (la lectura en la compu), estrecha (el celular: letra más grande y menos rótulos) y tele.

   ---------------- Las proyecciones ([data-mapa-mc]) ----------------
   Dibujos fijos con los trazados de mapas-coordenadas-mundo.js: el mundo en Mercator (cilíndrica), México en la
   cónica conforme de Lambert del INEGI y el hemisferio norte en azimutal polar. En las tres va marcada la misma cruz, el
   paralelo de 19° N y el meridiano de 99° O: dos rectas, un arco y una recta, un círculo y un rayo (en la cónica, calculada
   con la misma proyección que el mapa). */

import { MUNDO } from './mapas-coordenadas-mundo.js?v=20261216';

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r1 = v => Math.round(v * 10) / 10;

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v !== undefined && v !== null) node.setAttribute(k, typeof v === 'number' ? r1(v) : v);
  }
  if (parent) parent.appendChild(node);
  return node;
}
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}

// Grados enteros con su letra; en 0° no lleva letra. El número se redondea: la letra cambia justo al cruzar.
function grados(v, positiva, negativa) {
  const n = Math.round(Math.abs(v));
  return n === 0 ? '0°' : n + '° ' + (v > 0 ? positiva : negativa);
}
const latTxt = v => grados(v, 'N', 'S');
const lonTxt = v => grados(v, 'E', 'O');

/* ================= La lámina del espacio geográfico ================= */
const L_ANCHO = 1536, L_ALTO = 1024;
// Las orillas del río, la carretera y la cerca, medidas sobre la lámina (unidades de la imagen).
const RIO = [[150, 640], [95, 660], [45, 700], [30, 750], [45, 800], [100, 832], [200, 852], [300, 876], [400, 905],
  [500, 920], [600, 906], [700, 890], [800, 878], [900, 866], [1000, 858], [1100, 848], [1200, 840], [1300, 832],
  [1400, 822], [1536, 808]];
const CARRETERA = [[130, 772], [300, 743], [450, 717], [640, 688]];
const CERCA = [[1066, 930], [1266, 893], [1393, 848], [1486, 825], [1536, 812]];

// Cada componente: el nombre (centro y renglón en el cielo), lo que deja vivo el velo (elipses [cx, cy, rx, ry],
// polígonos o trazos gruesos) y sus elementos, cada uno con su rótulo (centro y renglón).
const COMPONENTES = [
  { id: 'natural', nombre: 'Natural', en: [225, 250],
    huecos: [{ poligono: [[0, 485], [120, 420], [265, 312], [400, 390], [585, 468], [585, 500], [0, 505]] },
      { elipse: [200, 560, 225, 100] }, { trazo: RIO, ancho: 78 }],
    elementos: [['volcán', 300, 404], ['bosque', 150, 578], ['río', 215, 908]] },
  { id: 'economico', nombre: 'Económico', en: [545, 250],
    huecos: [{ elipse: [370, 835, 275, 85] }, { elipse: [420, 672, 195, 34] }, { elipse: [535, 582, 100, 80] },
      { trazo: CARRETERA, ancho: 62 }],
    elementos: [['parcelas', 300, 850], ['fábrica', 505, 508], ['carretera', 380, 726]] },
  { id: 'social', nombre: 'Social', en: [815, 250],
    huecos: [{ elipse: [800, 592, 205, 62] }, { elipse: [728, 748, 128, 78] }, { elipse: [920, 702, 88, 52] }],
    elementos: [['barrio', 805, 562], ['escuela', 705, 815], ['clínica', 930, 652]] },
  { id: 'cultural', nombre: 'Cultural', en: [1090, 250],
    huecos: [{ elipse: [1085, 545, 110, 122] }, { elipse: [1215, 722, 185, 72] }],
    elementos: [['templo', 1185, 457], ['plaza y kiosco', 1215, 806]] },
  { id: 'politico', nombre: 'Político', en: [1400, 250],
    huecos: [{ elipse: [1410, 618, 145, 90] }, { elipse: [1408, 500, 40, 44] }, { trazo: CERCA, ancho: 135 }],
    elementos: [['bandera', 1408, 468], ['palacio municipal', 1392, 722], ['límite con mojones', 1290, 990]] }
];

function lamina(fig) {
  const capa = fig.querySelector('.mc-capa');
  const seccion = fig.closest('[data-diapositiva]');
  const botones = [...document.querySelectorAll('[data-componente-mc]')];
  const panel = document.querySelector('[data-panel-mc]');
  const lista = seccion ? [...seccion.querySelectorAll('.mc-lista > li[data-revela]')] : [];
  const PANEL0 = panel ? panel.innerHTML : '';
  const chico = window.matchMedia('(max-width: 640px)');

  const defs = make('defs', {}, capa);
  const filtro = make('filter', { id: 'mc-difumina', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
  make('feGaussianBlur', { stdDeviation: 16 }, filtro);
  const velos = [], grupos = [];
  COMPONENTES.forEach((c, i) => {
    const mascara = make('mask', { id: 'mc-hueco-' + c.id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: L_ANCHO, height: L_ALTO }, defs);
    make('rect', { width: L_ANCHO, height: L_ALTO, fill: '#fff' }, mascara);
    const g = make('g', { filter: 'url(#mc-difumina)' }, mascara);
    c.huecos.forEach(h => {
      if (h.elipse) make('ellipse', { cx: h.elipse[0], cy: h.elipse[1], rx: h.elipse[2], ry: h.elipse[3], fill: '#000' }, g);
      if (h.poligono) make('polygon', { points: h.poligono.map(p => p.join(',')).join(' '), fill: '#000' }, g);
      if (h.trazo) make('polyline', { points: h.trazo.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#000',
        'stroke-width': h.ancho, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    });
    const velo = make('rect', { class: 'mc-velo', width: L_ANCHO, height: L_ALTO, mask: 'url(#mc-hueco-' + c.id + ')', 'data-k': i }, capa);
    velos.push(velo);
  });
  COMPONENTES.forEach((c, i) => {
    const g = make('g', { class: 'mc-componente', 'data-k': i, 'data-estado': 'nombre' }, capa);
    const nombre = texto(g, { class: 'mc-componente__nombre' }, c.nombre);
    const elementos = c.elementos.map(e => ({ t: texto(g, { class: 'mc-componente__elemento' }, e[0]), x: e[1], y: e[2] }));
    grupos.push({ g, nombre, elementos, c });
  });

  // Cada rótulo, centrado en su punto (renglón en y), sin salirse de la lámina: se mide con getBBox.
  function pon(t, cx, y) {
    t.setAttribute('x', 0);
    t.setAttribute('y', 0);
    const b = t.getBBox();
    if (!b.width) return;
    const x = clamp(cx - b.width / 2, 16, L_ANCHO - 16 - b.width);
    const arriba = clamp(y + b.y, 12, L_ALTO - 12 - b.height);
    t.setAttribute('x', r1(x - b.x));
    t.setAttribute('y', r1(arriba - b.y));
  }
  function coloca() {
    grupos.forEach(({ nombre, elementos, c }) => {
      pon(nombre, c.en[0], c.en[1]);
      elementos.forEach(e => pon(e.t, e.x, e.y));
    });
  }

  // estados: un arreglo con 'oculto', 'nombre' o 'actual' por componente.
  let actual = -1;
  function pinta(estados) {
    estados.forEach((e, i) => {
      grupos[i].g.setAttribute('data-estado', e);
      velos[i].setAttribute('data-estado', e === 'actual' ? 'actual' : 'oculto');
    });
    fig.setAttribute('data-marcado', estados.indexOf('actual'));
  }
  // Al leer: el componente tocado va en terracota; los demás, con su nombre en tinta.
  function lectura() {
    pinta(COMPONENTES.map((c, i) => (i === actual ? 'actual' : 'nombre')));
    botones.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.componenteMc === actual)));
    if (panel) {
      const plantilla = actual >= 0 ? document.getElementById('mcTexto-' + COMPONENTES[actual].id) : null;
      panel.innerHTML = plantilla ? plantilla.innerHTML : PANEL0;
    }
  }
  // En la tele: tantos componentes como renglones revelados; el último, marcado.
  function tele() {
    const k = lista.filter(li => li.classList.contains('es-revelado')).length;
    pinta(COMPONENTES.map((c, i) => (i < k - 1 ? 'nombre' : i === k - 1 ? 'actual' : 'oculto')));
    lista.forEach((li, i) => li.classList.toggle('mc-lista__actual', i === k - 1));
  }
  function enTele() { return document.documentElement.hasAttribute('data-proyeccion') && seccion && seccion.classList.contains('es-proyectada'); }
  // La letra de la capa cambia entre la lectura y la tele: cada vez se vuelven a medir los rótulos.
  function sincroniza() { coloca(); if (enTele()) tele(); else lectura(); }

  botones.forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.componenteMc;
    actual = actual === k ? -1 : k;      // tocarlo otra vez lo quita
    lectura();
  }));
  if ('MutationObserver' in window && lista.length) {
    const mo = new MutationObserver(() => { if (enTele()) tele(); });
    lista.forEach(li => mo.observe(li, { attributes: true, attributeFilter: ['class'] }));
  }
  if (seccion) {
    seccion.addEventListener('tercial:diapositiva', () => setTimeout(sincroniza, 0));
    seccion.addEventListener('tercial:sale', () => setTimeout(() => { lista.forEach(li => li.classList.remove('mc-lista__actual')); coloca(); lectura(); }, 60));
  }
  coloca();
  lectura();
  if (chico.addEventListener) chico.addEventListener('change', coloca);
  else if (chico.addListener) chico.addListener(coloca);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(coloca);

  fig.__lamina = {
    COMPONENTES,
    marca(k) { actual = k; lectura(); },
    rotulos() {
      return grupos.map(({ g, nombre, elementos }) => ({
        estado: g.getAttribute('data-estado'),
        nombre: [nombre.textContent, nombre.getBBox()],
        elementos: elementos.map(e => [e.t.textContent, e.t.getBBox()])
      }));
    },
    coloca
  };
}

/* ================= Las coordenadas de un punto ================= */
const ACOMODOS = {
  ancha: { W: 790, H: 404, x0: 58, y0: 12, f: 12.5, fn: 11.5, lon: 30, nombres: true, ciudad: true },
  estrecha: { W: 790, H: 432, x0: 80, y0: 12, f: 23, fn: 0, lon: 60, nombres: false, ciudad: false },
  tele: { W: 798, H: 404, centra: true, x0: 58, y0: 12, f: 16, fn: 14.5, lon: 30, nombres: true, ciudad: true }
};
const UMBRAL = 520;
const INICIO = { lat: 19, lon: -99 };
const TRAMOS = [
  { que: 'lat', de: 19, a: 0, inicio: 1.6, dura: 3.0 },
  { que: 'lat', de: 0, a: -20, inicio: 5.9, dura: 2.8 },
  { que: 'lon', de: -99, a: 0, inicio: 10.3, dura: 9.0 },
  { que: 'lon', de: 0, a: 30, inicio: 20.7, dura: 3.4 }
];
const PAUSAS = { ecuador: [4.6, 5.9], greenwich: [19.3, 20.7] };
const FIN = 26;
const TROPICO = 23 + 26 / 60, POLAR = 66 + 34 / 60;

// Dónde va el punto en el instante t: cada tramo cambia sólo una coordenada, arrancando y frenando con suavidad.
function posicion(t) {
  const p = { lat: INICIO.lat, lon: INICIO.lon, tramo: -1 };
  TRAMOS.forEach((tr, i) => {
    if (t >= tr.inicio + tr.dura) p[tr.que] = tr.a;
    else if (t >= tr.inicio) { p[tr.que] = tr.de + (tr.a - tr.de) * suave((t - tr.inicio) / tr.dura); p.tramo = i; }
  });
  return p;
}

function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

function escenaCoordenadas(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const figura = svg.closest('figure') || svg.parentNode;
  const zonaLat = (root.querySelector('[data-lectura-lat]') || figura.querySelector('[data-lectura-lat]'));
  const zonaLon = (root.querySelector('[data-lectura-lon]') || figura.querySelector('[data-lectura-lon]'));
  const repetir = document.querySelector('[data-repetir="coordenadas"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;
  const X = lon => Ac.x0 + (lon + 180) * 2;
  const Y = lat => Ac.y0 + (90 - lat) * 2;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    const x0 = Ac.x0, y0 = Ac.y0, x1 = X(180), y1 = Y(-90);
    make('rect', { class: 'mc-mar', x: x0, y: y0, width: 720, height: 360 }, capa);
    make('path', { class: 'mc-tierra', d: MUNDO.equi, transform: `translate(${x0} ${y0}) scale(.1)` }, capa);
    // la cuadrícula cada 30°
    const reja = make('g', { class: 'mc-reja' }, capa);
    for (let lon = -150; lon <= 150; lon += 30) if (lon) make('line', { x1: X(lon), y1: y0, x2: X(lon), y2: y1 }, reja);
    for (let lat = -60; lat <= 60; lat += 30) if (lat) make('line', { x1: x0, y1: Y(lat), x2: x1, y2: Y(lat) }, reja);
    // los trópicos y los círculos polares, punteados
    const especiales = make('g', { class: 'mc-linea-especial' }, capa);
    [TROPICO, -TROPICO, POLAR, -POLAR].forEach(lat => make('line', { x1: x0, y1: Y(lat), x2: x1, y2: Y(lat) }, especiales));
    const ecuador = make('line', { class: 'mc-linea-cero', x1: x0, y1: Y(0), x2: x1, y2: Y(0) }, capa);
    const greenwich = make('line', { class: 'mc-linea-cero', x1: X(0), y1: y0, x2: X(0), y2: y1 }, capa);
    make('rect', { class: 'mc-marco', x: x0, y: y0, width: 720, height: 360 }, capa);
    // los nombres de las líneas (no en el celular)
    if (Ac.nombres) {
      const g = make('g', { class: 'mc-nombre-linea', 'font-size': Ac.fn }, capa);
      [['Círculo polar ártico', POLAR], ['Trópico de Cáncer', TROPICO], ['Ecuador', 0], ['Trópico de Capricornio', -TROPICO],
        ['Círculo polar antártico', -POLAR]].forEach(([n, lat]) => texto(g, { x: x0 + 6, y: Y(lat) - 4 }, n));
      texto(g, { x: X(0) + 5, y: y0 + Ac.fn + 3 }, 'Greenwich');
    }
    // los grados en las orillas
    const gl = make('g', { class: 'mc-grado', 'font-size': Ac.f }, capa);
    for (let lat = -90; lat <= 90; lat += 30) {
      texto(gl, { x: x0 - 7, y: Y(lat) + Ac.f * 0.36, 'text-anchor': 'end' }, latTxt(lat));
    }
    for (let lon = -180; lon <= 180; lon += Ac.lon) {
      texto(gl, { x: X(lon), y: y1 + Ac.f + 5, 'text-anchor': Ac.centra ? 'middle' : lon === -180 ? 'start' : lon === 180 ? 'end' : 'middle' },
        Math.abs(lon) === 180 ? '180°' : lonTxt(lon));
    }
    // la ciudad de salida
    const inicioX = X(INICIO.lon), inicioY = Y(INICIO.lat);
    make('circle', { class: 'mc-salida', cx: inicioX, cy: inicioY, r: 3.2 }, capa);
    if (Ac.ciudad) texto(capa, { class: 'mc-ciudad', x: inicioX - 7, y: inicioY + 4, 'text-anchor': 'end', 'font-size': Ac.fn }, 'Ciudad de México');
    // lo que se mueve: las guías (su meridiano y su paralelo), lo recorrido y el punto
    const meridiano = make('line', { class: 'mc-guia', y1: y0, y2: y1 }, capa);
    const paralelo = make('line', { class: 'mc-guia', x1: x0, x2: x1 }, capa);
    const camino = make('path', { class: 'mc-camino' }, capa);
    const punto = make('circle', { class: 'mc-punto', r: nombre === 'estrecha' ? 8 : 5.5 }, capa);
    el = { ecuador, greenwich, meridiano, paralelo, camino, punto };
  }

  let antes = '';
  function dibuja(tiempo) {
    const p = posicion(tiempo);
    const aparece = clamp((tiempo - 0.3) / 0.6);
    const px = X(p.lon), py = Y(p.lat);
    el.punto.setAttribute('cx', r1(px));
    el.punto.setAttribute('cy', r1(py));
    el.punto.setAttribute('opacity', aparece.toFixed(2));
    el.meridiano.setAttribute('x1', r1(px)); el.meridiano.setAttribute('x2', r1(px));
    el.paralelo.setAttribute('y1', r1(py)); el.paralelo.setAttribute('y2', r1(py));
    el.meridiano.setAttribute('opacity', aparece.toFixed(2));
    el.paralelo.setAttribute('opacity', aparece.toFixed(2));
    const giro = Y(TRAMOS[1].a);
    let d = `M${r1(X(INICIO.lon))} ${r1(Y(INICIO.lat))}`;
    if (tiempo < TRAMOS[2].inicio) d += `V${r1(py)}`;
    else d += `V${r1(giro)}H${r1(px)}`;
    el.camino.setAttribute('d', d);
    // la línea que cruza se marca mientras el punto se detiene en ella
    el.ecuador.classList.toggle('es-cruce', tiempo >= PAUSAS.ecuador[0] && tiempo < PAUSAS.ecuador[1]);
    el.greenwich.classList.toggle('es-cruce', tiempo >= PAUSAS.greenwich[0] && tiempo < PAUSAS.greenwich[1]);
    const lat = latTxt(p.lat), lon = lonTxt(p.lon);
    if (lat + lon !== antes) {
      antes = lat + lon;
      if (zonaLat) zonaLat.textContent = lat;
      if (zonaLon) zonaLon.textContent = lon;
    }
    foto = { t: tiempo, acomodo: nombreAcomodo, lat: p.lat, lon: p.lon, tramo: p.tramo, textoLat: lat, textoLon: lon,
      punto: [px, py], esperado: [Ac.x0 + (p.lon + 180) * 2, Ac.y0 + (90 - p.lat) * 2],
      cruce: { ecuador: el.ecuador.classList.contains('es-cruce'), greenwich: el.greenwich.classList.contains('es-cruce') } };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? FIN : 0;
    dibuja(t);
  }
  arma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) {
    root.addEventListener('tercial:diapositiva', () => { arma(acomodoPara(svg)); antes = ''; empieza(); });
    root.addEventListener('tercial:sale', () => setTimeout(() => { arma(acomodoPara(svg)); antes = ''; dibuja(t); }, 60));
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== nombreAcomodo) { arma(nuevo); antes = ''; dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__mc = {
    TRAMOS, PAUSAS, FIN, INICIO, acomodo: () => nombreAcomodo, posicion, latTxt, lonTxt,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < FIN) { t = Math.min(FIN, t + dt); dibuja(t); } },
    still() { t = FIN; dibuja(t); }
  };
}

/* ================= Las proyecciones ================= */
function mercator(svg, grande) {
  const W = 360, H = MUNDO.mercatorAlto;
  svg.setAttribute('viewBox', `0 0 ${W} ${r1(H)}`);
  make('rect', { class: 'mc-mar', x: 0, y: 0, width: W, height: H }, svg);
  const reja = make('g', { class: 'mc-reja' }, svg);
  for (let lon = -150; lon <= 150; lon += 30) make('line', { x1: lon + 180, y1: 0, x2: lon + 180, y2: H }, reja);
  Object.entries(MUNDO.mercatorParalelos).forEach(([lat, y]) => {
    make('line', { class: +lat === 0 ? 'mc-reja__cero' : null, x1: 0, y1: y, x2: W, y2: y }, reja);
  });
  make('path', { class: 'mc-tierra', d: MUNDO.mercator, transform: 'scale(.1)' }, svg);
  if (!grande) {
    const g = make('g', { class: 'mc-cruz-mapa' }, svg), y = MUNDO.mercatorParalelos['0'] - 180 / Math.PI * Math.log(Math.tan(Math.PI / 4 + 19 * Math.PI / 360));
    make('line', { x1: 0, y1: y, x2: W, y2: y }, g); make('line', { x1: 81, y1: 0, x2: 81, y2: H }, g); make('circle', { class: 'mc-cruz-mapa__punto', cx: 81, cy: y, r: 5 }, g);
  }
  if (grande) {
    make('path', { class: 'mc-tierra mc-tierra--marca', d: MUNDO.mercatorGroenlandia, transform: 'scale(.1)' }, svg);
    make('path', { class: 'mc-tierra mc-tierra--otra', d: MUNDO.mercatorAfrica, transform: 'scale(.1)' }, svg);
    const g = make('g', { class: 'mc-rotulo-mapa', 'font-size': 10 }, svg);
    texto(g, { x: 138, y: 80, 'text-anchor': 'middle' }, 'Groenlandia');
    texto(g, { x: 200, y: 160, 'text-anchor': 'middle' }, 'África');
  }
  make('rect', { class: 'mc-marco', x: 0, y: 0, width: W, height: H }, svg);
}

function conica(svg) {
  const M = MUNDO.mexico;
  const pad = 2;
  svg.setAttribute('viewBox', `${-pad} ${-pad} ${M.ancho + 2 * pad} ${r1(M.alto + 2 * pad)}`);
  make('path', { class: 'mc-mar', d: M.marco, transform: 'scale(.1)' }, svg);
  make('path', { class: 'mc-tierra mc-tierra--vecino', d: M.vecinos, transform: 'scale(.1)' }, svg);
  make('path', { class: 'mc-tierra', d: M.pais, transform: 'scale(.1)' }, svg);
  make('path', { class: 'mc-limites', d: M.estados, transform: 'scale(.1)' }, svg);
  make('path', { class: 'mc-reja mc-reja--trazo', d: M.cuadricula, transform: 'scale(.1)' }, svg);
  const cruz = make('g', { class: 'mc-cruz-mapa' }, svg);
  make('path', { d: 'M8.4 175.3L35.7 178.2L63 180.7L90.3 182.7L117.7 184.2L145.1 185.3L172.5 186L199.9 186.1L227.3 185.9L254.7 185.1L282.1 183.9L309.5 182.3L336.8 180.2L364.1 177.6L391.4 174.6M232.9 258.9L227.7 10' }, cruz);
  make('circle', { class: 'mc-cruz-mapa__punto', cx: 231.4, cy: 185.8, r: 5.4 }, cruz);
  make('path', { class: 'mc-marco', d: M.marco, transform: 'scale(.1)' }, svg);
}

function polar(svg) {
  const R = MUNDO.polarR, c = R, pad = 3;
  svg.setAttribute('viewBox', `${-pad} ${-pad} ${2 * R + 2 * pad} ${2 * R + 2 * pad}`);
  make('circle', { class: 'mc-mar', cx: c, cy: c, r: R }, svg);
  make('path', { class: 'mc-tierra', d: MUNDO.polar, transform: 'scale(.1)' }, svg);
  const reja = make('g', { class: 'mc-reja' }, svg);
  [60, 30].forEach(lat => make('circle', { cx: c, cy: c, r: (90 - lat) / 90 * R, fill: 'none' }, reja));
  for (let lon = 0; lon < 360; lon += 30) {
    const a = lon * Math.PI / 180;
    make('line', { class: lon === 0 ? 'mc-reja__cero' : null, x1: c, y1: c, x2: c + R * Math.sin(a), y2: c + R * Math.cos(a) }, reja);
  }
  make('circle', { class: 'mc-linea-especial', cx: c, cy: c, r: (90 - POLAR) / 90 * R, fill: 'none' }, svg);
  const cruz = make('g', { class: 'mc-cruz-mapa' }, svg), rc = 71 / 90 * R, ac = -99 * Math.PI / 180;
  make('circle', { cx: c, cy: c, r: rc }, cruz); make('line', { x1: c, y1: c, x2: c + R * Math.sin(ac), y2: c + R * Math.cos(ac) }, cruz);
  make('circle', { class: 'mc-cruz-mapa__punto', cx: c + rc * Math.sin(ac), cy: c + rc * Math.cos(ac), r: 4.6 }, cruz);
  make('circle', { class: 'mc-polo', cx: c, cy: c, r: 2.6 }, svg);
  make('circle', { class: 'mc-marco', cx: c, cy: c, r: R }, svg);
}

const MAPAS = { mercator: s => mercator(s, false), 'mercator-grande': s => mercator(s, true), conica, polar };
document.querySelectorAll('[data-mapa-mc]').forEach(svg => { const f = MAPAS[svg.dataset.mapaMc]; if (f) f(svg); });
document.querySelectorAll('.mc-lamina').forEach(lamina);

/* ---------------- Reloj compartido ---------------- */
const scenes = [...document.querySelectorAll('[data-escena-mc="coordenadas"]')]
  .map(svg => ({ svg, visible: false, ...escenaCoordenadas(svg) }));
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
