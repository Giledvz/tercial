/* Escenas de «Los radicales con letras»: dos, cada una en su propio <svg> (data-escena-rl). Mismo contrato que las
   de Matemáticas: cada escena es { update(dt), still() }; el reloj compartido sólo la avanza cuando se ve y, con
   movimiento reducido, dibuja su cuadro final. Cada una es una función del tiempo (dibuja(t)): para las pruebas,
   svg.__rl la congela en cualquier instante y devuelve dónde quedó cada cosa.

   ---------------- Los pares que salen (data-escena-rl="pares") ----------------
   La raíz de 12x⁵, con su radicando hecho fichas, una por factor: 2, 2, 3, x, x, x, x, x (su producto es 12x⁵).
   1. Desde el primer cuadro se ven arriba la raíz de 12x⁵ y abajo la raíz grande con sus ocho fichas.
   2. Unas llaves marcan las parejas: los dos 2 y dos pares de x. El 3 y una x se quedan sin pareja.
   3. Tres veces, una por par: el par se marca; el techo de la raíz se abre sobre él (el techo cubre siempre sólo lo
      que está adentro); el par sube, se junta en una sola ficha, pasa por arriba del signo y baja afuera, antes del
      signo; las fichas de adentro se recorren para cerrar el hueco y el techo se cierra. Después de cada salida se
      lee la igualdad: √(12x⁵) = 2√(3x⁵), luego = 2x√(3x³) y, al final, = 2x²√(3x). Ninguna ficha cruza el signo ni
      el techo, y en cada pausa lo de afuera por la raíz de lo de adentro vale lo mismo que √(12x⁵).

   ---------------- El conjugado borra la raíz (data-escena-rl="conjugado") ----------------
   1. Desde el primer cuadro se ve (√x + 5)(√x − 5).
   2. Cuatro arcos, uno por uno, unen cada término del primero con cada uno del segundo, y abajo aparece cada
      producto: x, − 5√x, + 5√x y − 25, con una pausa en cada uno.
   3. Los dos de en medio se marcan y una llave dice que suman 0. Queda x − 25, sin raíz.
   4. Luego, la misma idea al racionalizar: 3/(√x + 5) por (√x − 5)/(√x − 5) da 3(√x − 5)/(x − 25).

   Tres acomodos en cada escena: en una pantalla ancha (la lectura en la compu), en una angosta (el celular) y en la
   tele, más grande, que vuelve al de la lectura al salir. Las piezas de texto no se miden en la página: sus anchos
   salen de la letra del texto (IBM Plex Sans, con cifras tabulares), medida aparte con rl-mide-letra.mjs. El signo
   de la raíz se dibuja (ni Plex ni Fraunces lo traen), con su techo justo sobre lo de adentro. Nada se dibuja fuera
   del dibujo. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const r2 = v => Math.round(v * 100) / 100;
const UMBRAL = 520;   // px de ancho del dibujo: por debajo, el acomodo angosto
const MIN = '−';

function make(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
  if (parent) parent.appendChild(node);
  return node;
}
function set(node, attrs) {
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, typeof v === 'number' ? r2(v) : v);
}
function texto(parent, attrs, contenido) {
  const t = make('text', attrs, parent);
  t.textContent = contenido;
  return t;
}
const aparece = (tiempo, desde, dura = 0.5) => suave((tiempo - desde) / dura);
// Aparece en «desde» y se va en «hasta».
const ventana = (tiempo, desde, hasta, dura = 0.5) => Math.min(aparece(tiempo, desde, dura), 1 - aparece(tiempo, hasta, dura));

/* Los anchos de IBM Plex Sans regular, con cifras tabulares, en em (medidos con rl-mide-letra.mjs). */
const ANCHO = { x: 0.507, a: 0.534, b: 0.58, '=': 0.6, '(': 0.335, ')': 0.335, '−': 0.6, '+': 0.6, '·': 0.326, '/': 0.383,
  s: 0.487, i: 0.25, n: 0.568, r: 0.367, 'í': 0.25, z: 0.464, e: 0.549, c: 0.503, l: 0.272, o: 0.56, ',': 0.272,
  ':': 0.292, '.': 0.272, ' ': 0.236 };
const mide = (s, f) => [...s].reduce((a, c) => a + (ANCHO[c] !== undefined ? ANCHO[c] : /\d/.test(c) ? 0.6 : 0.56), 0) * f;

// En la tele (la pantalla proyectada), el acomodo de la tele; si no, el que dé el ancho del dibujo.
function acomodoPara(svg) {
  if (document.documentElement.hasAttribute('data-proyeccion') && svg.closest('.es-proyectada')) return 'tele';
  const w = svg.getBoundingClientRect().width;
  return w && w < UMBRAL ? 'estrecha' : 'ancha';
}

/* ---------------- Las cuentas escritas en el dibujo ----------------
   Una cuenta es una lista de piezas:
     'texto'                         cifras, letras o paréntesis, sin espacios;
     { op: '+' }                     un signo (=, +, −, ·) con su aire a los lados;
     { sup: '5' }                    un exponente;
     { raiz: [piezas] }              la raíz cuadrada, con el signo y el techo dibujados justo sobre lo de adentro;
     { fr: [piezas], de: [piezas] }  una fracción apilada;
     { acento: [piezas], id }        lo de adentro, en el color del nivel cuando la escena lo pide (por su id).
   pon() la escribe y devuelve dónde acaba; js() la vuelve una cuenta de JavaScript (para las pruebas) y plano() da
   el texto que queda escrito, en orden. */
const AIRE = 0.24;          // el aire a cada lado de un signo, en em
const SUP = 0.62;           // el tamaño de un exponente
const SUBE = 0.4;           // lo que sube un exponente, en em
function tieneSup(p) { return p.some(x => typeof x === 'object' && (x.sup || (x.raiz && tieneSup(x.raiz)) || (x.acento && tieneSup(x.acento)))); }
function tieneRaiz(p) { return p.some(x => typeof x === 'object' && (x.raiz || (x.acento && tieneRaiz(x.acento)) || (x.fr && (tieneRaiz(x.fr) || tieneRaiz(x.de))))); }
// Lo que mide el signo de una raíz antes de su techo, y su altura (sobre la línea base), en em.
const altoRaiz = p => (tieneSup(p) ? 1.0 : 0.86);
const pataRaiz = alto => 0.27 + 0.2 * (alto + 0.02) / 0.88;
function ancho(piezas, f) {
  let w = 0;
  for (const p of piezas) {
    if (typeof p === 'string') w += mide(p, f);
    else if (p.op) w += mide(p.op, f) + 2 * AIRE * f;
    else if (p.sup) w += mide(p.sup, f * SUP) + 0.04 * f;
    else if (p.raiz) w += (pataRaiz(altoRaiz(p.raiz)) + 0.06 + 0.07) * f + ancho(p.raiz, f);
    else if (p.fr) w += Math.max(ancho(p.fr, f), ancho(p.de, f)) + 0.3 * f;
    else if (p.acento) w += ancho(p.acento, f);
  }
  return w;
}
function js(piezas) {
  let s = '';
  const pega = t => {
    if (/[0-9a-z)]$/.test(s) && /^[0-9a-z(M]/.test(t)) s += '*';
    s += t;
  };
  for (const p of piezas) {
    if (typeof p === 'string') pega(p.split(MIN).join('-').replace(/(\d)([a-z(])/g, '$1*$2'));
    else if (p.op) s += p.op === MIN ? '-' : p.op === '·' ? '*' : p.op === '=' ? '==' : p.op;
    else if (p.sup) s += '**' + p.sup;
    else if (p.raiz) pega('Math.sqrt(' + js(p.raiz) + ')');
    else if (p.fr) pega('((' + js(p.fr) + ')/(' + js(p.de) + '))');
    else if (p.acento) { const t = js(p.acento); if (t) pega(t); }
  }
  return s;
}
function plano(piezas) {
  return piezas.map(p => (typeof p === 'string' ? p : p.op ? p.op : p.sup ? p.sup : p.raiz ? plano(p.raiz)
    : p.fr ? plano(p.fr) + plano(p.de) : p.acento ? plano(p.acento) : '')).join('');
}
// Escribe la cuenta desde x, sobre la línea base y. «marcas» junta los nodos de cada { acento, id }. Devuelve el final.
function pon(g, piezas, x, y, f, marcas, enAcento) {
  for (const p of piezas) {
    const clase = 'rl-letrero' + (enAcento ? ' rl-acentuable' : '');
    if (typeof p === 'string') {
      const n = texto(g, { x, y, class: clase, 'font-size': f }, p);
      if (enAcento) enAcento.push(n);
      x += mide(p, f);
    } else if (p.op) {
      const n = texto(g, { x: x + AIRE * f, y, class: clase, 'font-size': f }, p.op);
      if (enAcento) enAcento.push(n);
      x += mide(p.op, f) + 2 * AIRE * f;
    } else if (p.sup) {
      const n = texto(g, { x: x + 0.02 * f, y: y - SUBE * f, class: clase, 'font-size': f * SUP }, p.sup);
      if (enAcento) enAcento.push(n);
      x += mide(p.sup, f * SUP) + 0.04 * f;
    } else if (p.raiz) {
      const alto = altoRaiz(p.raiz), pata = pataRaiz(alto), w = ancho(p.raiz, f);
      const d = `M${r2(x)} ${r2(y - 0.36 * f)}L${r2(x + 0.1 * f)} ${r2(y - 0.42 * f)}L${r2(x + 0.27 * f)} ${r2(y + 0.02 * f)}` +
        `L${r2(x + pata * f)} ${r2(y - alto * f)}H${r2(x + (pata + 0.06 + 0.07) * f + w)}`;
      const s = make('path', { class: 'rl-signo' + (enAcento ? ' rl-acentuable' : ''), d, 'stroke-width': 0.07 * f,
        'data-techo': `${r2(x + pata * f)} ${r2(x + (pata + 0.06 + 0.07) * f + w)} ${r2(y - alto * f)}` }, g);
      if (enAcento) enAcento.push(s);
      const adentro = make('g', { 'data-adentro': '' }, g);
      pon(adentro, p.raiz, x + (pata + 0.06) * f, y, f, marcas, enAcento);
      x += (pata + 0.06 + 0.07) * f + w;
    } else if (p.fr) {
      const wn = ancho(p.fr, f), wd = ancho(p.de, f), w = Math.max(wn, wd) + 0.24 * f, yr = y - 0.3 * f;
      const cx = x + 0.03 * f + w / 2;
      pon(g, p.fr, cx - wn / 2, yr - 0.27 * f, f, marcas, enAcento);
      const raya = make('path', { class: 'rl-raya' + (enAcento ? ' rl-acentuable' : ''), d: `M${r2(cx - w / 2)} ${r2(yr)}H${r2(cx + w / 2)}`,
        'stroke-width': 0.065 * f }, g);
      if (enAcento) enAcento.push(raya);
      pon(g, p.de, cx - wd / 2, yr + (tieneRaiz(p.de) ? 1.02 : 0.9) * f, f, marcas, enAcento);
      x += w + 0.06 * f;
    } else if (p.acento) {
      const lista = [];
      x = pon(g, p.acento, x, y, f, marcas, lista);
      if (marcas) marcas[p.id] = (marcas[p.id] || []).concat(lista);
      if (enAcento) enAcento.push(...lista);
    }
  }
  return x;
}
// Pone (o quita) el color del nivel a una marca.
function acentua(nodos, si) {
  for (const n of nodos || []) {
    const c = n.getAttribute('class').replace(/ rl-(letrero|signo|raya)--acento/g, '');
    const base = c.match(/rl-(letrero|signo|raya)/)[0];
    n.setAttribute('class', si ? c + ' ' + base + '--acento' : c);
  }
}
const R = (...p) => ({ raiz: p });
const O = op => ({ op });
const E = s => ({ sup: s });

/* ================= Los pares que salen ================= */
const P_VALORES = ['2', '2', '3', 'x', 'x', 'x', 'x', 'x'];
// Las salidas, en orden: el par (por el número de sus fichas) y lo que se lee después.
const P_SALIDAS = [
  { par: [0, 1], lectura: ['2', R('3', 'x', E('5'))] },
  { par: [6, 7], lectura: ['2', 'x', R('3', 'x', E('3'))] },
  { par: [4, 5], lectura: ['2', 'x', E('2'), R('3', 'x')] }
];
const P_INICIO = [R('12', 'x', E('5'))];
const P_ACOMODOS = {
  ancha: { W: 640, w: 34, h: 40, g: 8, f: 22, fl: 20, yLectura: 34, yVuelo: 48, holgura: 12, techo: 10, pie: 4, trazo: 2.2 },
  estrecha: { W: 360, w: 23, h: 30, g: 5, f: 15, fl: 16, yLectura: 26, yVuelo: 37, holgura: 8, techo: 7, pie: 3, trazo: 1.7 },
  tele: { W: 860, w: 44, h: 52, g: 10, f: 28, fl: 26, yLectura: 42, yVuelo: 58, holgura: 12, techo: 12, pie: 5, trazo: 2.6 }
};
function lineaPares() {
  const L = { llaves: [1.0, 2.0, 1.5] };   // la llave de cada salida: de izquierda a derecha
  L.dura = { marca: 0.4, abre: 0.6, sube: 1.0, junta: 0.6, vuela: 1.4, corre: 0.7, cierra: 1.4, baja: 0.8, lectura: 0.6 };
  L.salidas = [3.4, 11.8, 19.8].map(T => ({
    marca: T, abre: T + 0.5, sube: T + 1.3, junta: T + 2.4, vuela: T + 3.1, baja: T + 4.6, lectura: T + 5.6
  }));
  L.fin = 28.6;
  return L;
}
const LP = lineaPares();

function escenaPares(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="pares"]');
  let Ac = null, G = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  // La geometría del acomodo: las casillas de adentro, las de afuera, el signo y las alturas.
  function geometria(A) {
    const p = A.w + A.g;
    const yVuelo = A.yVuelo, yTecho = yVuelo + A.h + A.holgura, yT = yTecho + A.techo, yB = yT + A.h;
    const yAbajo = yB + A.pie;                         // el pico de abajo del signo
    const S = (yAbajo - yTecho) / 0.88, yb = yAbajo - 0.02 * S;
    const anchoSigno = 0.47 * S;
    const total = 3 * p - A.g + A.g + anchoSigno + A.g + 8 * p - A.g + A.g / 2;
    const x0 = (A.W - total) / 2;                      // donde empieza la casilla de afuera más lejana
    const xs = x0 + 3 * p - A.g + A.g;                 // el principio del signo
    const xc = xs + anchoSigno;                        // la esquina: ahí empieza el techo
    const xIn = xc + A.g;                              // la primera casilla de adentro
    const signo = `M${r2(xs)} ${r2(yb - 0.36 * S)}L${r2(xs + 0.1 * S)} ${r2(yb - 0.42 * S)}L${r2(xs + 0.27 * S)} ${r2(yb + 0.02 * S)}L${r2(xc)} ${r2(yTecho)}`;
    return { p, yVuelo, yTecho, yT, yB, yAbajo, S, xs, xc, xIn, x0, signo, H: Math.ceil(yB + A.pie + 0.55 * A.g + 10) };
  }
  const casilla = s => G.xIn + s * G.p;                          // la x de una casilla de adentro
  const afuera = k => G.xs - Ac.g - Ac.w - (k - 1) * G.p;        // la x de la casilla k de afuera (1, junto al signo)

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = P_ACOMODOS[nombre];
    G = geometria(Ac);
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${G.H}`);
    capa = make('g', {}, svg);
    el = {};
    // arriba, la raíz de 12x⁵ y lo que se lee después de cada salida
    const fl = Ac.fl, xl = G.x0;
    el.inicio = make('g', { 'data-expr': js(P_INICIO), 'data-plano': plano(P_INICIO) }, capa);
    const x1 = pon(el.inicio, P_INICIO, xl, Ac.yLectura, fl);
    el.lecturas = P_SALIDAS.map(s => {
      const piezas = [O('=')].concat(s.lectura);
      const g = make('g', { opacity: 0, 'data-expr': js(s.lectura), 'data-plano': plano(piezas) }, capa);
      const marcas = {};
      pon(g, [O('='), { acento: s.lectura, id: 'lee' }], x1, Ac.yLectura, fl, marcas);
      g.__marcas = marcas;
      return g;
    });
    // la raíz grande: el signo, quieto, y el techo, que cubre sólo lo que está adentro
    el.signo = make('path', { class: 'rl-signo', d: G.signo, 'stroke-width': Ac.trazo }, capa);
    el.techo = make('path', { class: 'rl-signo', 'stroke-width': Ac.trazo }, capa);
    // las llaves de los pares
    el.llaves = P_SALIDAS.map(() => make('path', { class: 'rl-llave', opacity: 0 }, capa));
    // las fichas
    el.fichas = P_VALORES.map((v, i) => {
      const g = make('g', { 'data-valor': v, 'data-ficha': i }, capa);
      const r = make('rect', { class: 'rl-ficha', width: Ac.w, height: Ac.h, rx: 0.14 * Ac.w }, g);
      const n = texto(g, { class: 'rl-ficha__valor', 'font-size': Ac.f, 'text-anchor': 'middle' }, v);
      return { g, r, n };
    });
  }

  // Lo que una ficha de adentro se ha recorrido a la izquierda en el instante t: dos casillas por cada par que sale a
  // su izquierda, mientras se cierra el hueco.
  const salidaDe = i => P_SALIDAS.findIndex(s => s.par.includes(i));
  function corrido(i, tiempo) {
    let c = 0;
    P_SALIDAS.forEach((s, k) => {
      const suya = salidaDe(i);
      if (suya >= 0 && suya <= k) return;              // ya salió (o sale con éste)
      if (Math.max(...s.par) < i) c += 2 * suave((tiempo - LP.salidas[k].vuela) / LP.dura.cierra);
    });
    return c;
  }

  // Dónde va cada ficha en el instante t: su casilla de adentro, su viaje o su casilla de afuera.
  function fichasEn(tiempo) {
    const D = LP.dura, S = LP.salidas;
    return P_VALORES.map((v, i) => {
      const k = salidaDe(i);
      const f = { id: i, valor: v, w: Ac.w, h: Ac.h, x: casilla(i - corrido(i, tiempo)), y: G.yT, op: 1, acento: false, estado: 'fila' };
      if (k < 0) return f;
      const L = S[k], [a, b] = P_SALIDAS[k].par;
      f.acento = tiempo >= L.marca && tiempo < L.lectura + D.lectura;
      if (tiempo < L.abre) return f;
      f.estado = 'sale';
      const x0 = casilla(i - corrido(i, L.abre));
      const xa = casilla(a - corrido(a, L.abre)), xb = casilla(b - corrido(b, L.abre)), xm = (xa + xb) / 2;
      const sube = suave((tiempo - L.sube) / D.sube), junta = suave((tiempo - L.junta) / D.junta);
      const vuela = suave((tiempo - L.vuela) / D.vuela), baja = suave((tiempo - L.baja) / D.baja);
      f.x = x0 + (xm - x0) * junta;
      f.y = G.yT + (G.yVuelo - G.yT) * sube;
      if (i === b) { f.op = 1 - junta; if (junta >= 1) f.estado = 'oculta'; return f; }
      f.x += (afuera(1) - xm) * vuela;
      f.y += (G.yT - G.yVuelo) * baja;
      if (baja >= 1) {
        f.estado = 'fuera';
        let corre = 0;
        for (let j = k + 1; j < S.length; j++) corre += suave((tiempo - S[j].vuela) / D.corre);
        f.x = afuera(1 + corre);
      }
      return f;
    });
  }

  // El techo: de la esquina del signo hasta la última ficha de adentro (media separación después). Mientras sale un
  // par, se abre sobre él, desde su centro, hasta las fichas vecinas; si quedan fichas a su derecha, el hueco se cierra
  // con ellas, que se recorren, y si no, el techo ya acaba en la ficha de antes. Así cubre siempre lo de adentro.
  function techoEn(tiempo, fichas) {
    const D = LP.dura, S = LP.salidas, g = Ac.g;
    const fila = fichas.filter(f => f.estado === 'fila');
    const finales = fila.map(f => f.x + f.w + g / 2);
    let hueco = null;
    P_SALIDAS.forEach((s, k) => {
      if (tiempo < S[k].abre) return;
      const [a] = s.par, u = suave((tiempo - S[k].abre) / D.abre);
      const izq = casilla(a - corrido(a, S[k].abre)), der = izq + G.p + Ac.w;   // el par, en la fila
      if (u < 1) finales.push(der + g / 2);
      const vecIzq = fila.filter(f => f.x < izq - 0.5 * G.p).sort((m, n) => n.x - m.x)[0];
      const vecDer = fila.filter(f => f.x > izq - 0.5 * G.p).sort((m, n) => m.x - n.x)[0];
      if (!vecDer && u >= 1) return;
      const gL = vecIzq ? vecIzq.x + Ac.w + g / 2 : G.xc;
      const cierre = suave((tiempo - S[k].vuela) / D.cierra);
      const gR = vecDer ? vecDer.x - g / 2 - (vecIzq ? 0 : g / 2) * cierre : der + g / 2;
      if (gR - gL < 0.25) return;
      // en medio, la puerta se abre desde el centro del par; en la punta derecha, el techo se recoge
      const c = (izq + der) / 2;
      hueco = vecDer ? [c + (gL - c) * u, c + (gR - c) * u] : [gR + (gL - gR) * u, gR];
    });
    const fin = Math.max(G.xc, ...finales);
    const tramos = [];
    if (!hueco) tramos.push([G.xc, fin]);
    else {
      if (hueco[0] > G.xc + 0.25) tramos.push([G.xc, Math.min(hueco[0], fin)]);
      if (fin > hueco[1] + 0.25) tramos.push([Math.max(hueco[1], G.xc), fin]);
    }
    return { tramos: tramos.filter(([x0, x1]) => x1 - x0 > 0.25), hueco };
  }

  function dibuja(tiempo) {
    const fichas = fichasEn(tiempo), D = LP.dura, S = LP.salidas;
    fichas.forEach((f, i) => {
      const F = el.fichas[i];
      set(F.r, { x: f.x, y: f.y, class: 'rl-ficha' + (f.acento ? ' rl-ficha--acento' : ''), opacity: f.op });
      set(F.n, { x: f.x + Ac.w / 2, y: f.y + Ac.h / 2 + 0.35 * Ac.f, class: 'rl-ficha__valor' + (f.acento ? ' rl-ficha__valor--acento' : ''), opacity: f.op });
      F.g.setAttribute('data-estado', f.estado);
    });
    // el techo
    const { tramos, hueco } = techoEn(tiempo, fichas);
    set(el.techo, { d: tramos.map(([a, b]) => `M${r2(a)} ${r2(G.yTecho)}H${r2(b)}`).join('') || `M${r2(G.xc)} ${r2(G.yTecho)}` });
    // las llaves, abajo de cada par mientras está en la fila
    P_SALIDAS.forEach((s, k) => {
      const [a, b] = s.par, fa = fichas[a], fb = fichas[b];
      const op = ventana(tiempo, LP.llaves[k], S[k].abre, 0.45), y1 = G.yB + 0.18 * Ac.g + 2, y2 = y1 + 0.55 * Ac.g + 1.5;
      set(el.llaves[k], { d: `M${r2(fa.x + 2)} ${r2(y1)}V${r2(y2)}H${r2(fb.x + Ac.w - 2)}V${r2(y1)}`, opacity: fa.estado === 'fila' ? op : 0 });
    });
    // lo que se lee: la igualdad del último paso terminado; la anterior se va antes de que llegue la nueva
    let paso = 0;
    el.lecturas.forEach((g, k) => {
      const siguiente = k + 1 < S.length ? S[k + 1].lectura - D.lectura : Infinity;
      const op = ventana(tiempo, S[k].lectura, siguiente, D.lectura);
      if (tiempo >= S[k].lectura + D.lectura) paso = k + 1;
      set(g, { opacity: op });
      acentua(g.__marcas.lee, k === S.length - 1 && tiempo >= S[k].lectura);
    });
    const enViaje = fichas.some(f => f.estado === 'sale') || S.some(L => tiempo >= L.vuela && tiempo < L.vuela + D.cierra);
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: G.H, paso, enViaje,
      fichas: fichas.map(f => ({ ...f })), tramos, hueco, xc: G.xc, xs: G.xs, xIn: G.xIn, g: Ac.g, yTecho: G.yTecho, yT: G.yT,
      lecturas: el.lecturas.map(g => +g.getAttribute('opacity'))
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LP.fin : 0;
    dibuja(t);
  }
  arma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoPara(svg)); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__rl = {
    L: LP, ACOMODOS: P_ACOMODOS, VALORES: P_VALORES, SALIDAS: P_SALIDAS.map(s => ({ par: s.par, expr: js(s.lectura) })),
    INICIO: js(P_INICIO), acomodo: () => nombreAcomodo, t: () => t, G: () => G,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LP.fin) { t = Math.min(LP.fin, t + dt); dibuja(t); } },
    still() { t = LP.fin; dibuja(t); }
  };
}

/* ================= El conjugado borra la raíz ================= */
const RX = () => R('x');
// El primer renglón, con sus cuatro términos marcados: √x y 5 del primero; √x y −5 del segundo.
const C_R1 = ['(', { acento: [RX()], id: 't1' }, O('+'), { acento: ['5'], id: 't2' }, ')', '(', { acento: [RX()], id: 't3' },
  { acento: [O(MIN), '5'], id: 't4' }, ')'];
// Los cuatro productos, en orden: los dos términos que une su arco y lo que sale.
const C_PRODUCTOS = [
  { de: ['t1', 't3'], piezas: [O('='), 'x'] },
  { de: ['t1', 't4'], piezas: [O(MIN), '5', RX()] },
  { de: ['t2', 't3'], piezas: [O('+'), '5', RX()] },
  { de: ['t2', 't4'], piezas: [O(MIN), '25'] }
];
const C_R3 = [O('='), { acento: ['x', O(MIN), '25'], id: 'resta' }];
const C_R4 = [{ fr: ['3'], de: [RX(), O('+'), '5'] }, O('·'), { acento: [{ fr: [RX(), O(MIN), '5'], de: [RX(), O(MIN), '5'] }], id: 'por' }];
const C_R5 = [O('='), { fr: ['3', '(', RX(), O(MIN), '5', ')'], de: [{ acento: ['x', O(MIN), '25'], id: 'abajo' }] }];
const C_ACOMODOS = {
  ancha: { W: 640, H: 184, f: 21, x1: 44, y1: 62, dy2: 2.0, dy3: 2.75, xR: 372, yR4: 76, yR5: 146 },
  estrecha: { W: 360, H: 320, f: 22, x1: 20, y1: 66, dy2: 2.0, dy3: 2.75, xR: 20, yR4: 220, yR5: 285 },
  tele: { W: 860, H: 236, f: 27, x1: 60, y1: 80, dy2: 2.0, dy3: 2.75, xR: 494, yR4: 98, yR5: 188 }
};
function lineaConjugado() {
  const L = {};
  L.arcos = [1.0, 4.2, 7.4, 10.6].map(t0 => ({ dibuja: t0, dura: 1.1, producto: t0 + 1.3, seVa: t0 + 2.4 }));
  L.cancela = 13.8;
  L.cero = 14.5;
  L.r3 = 16.6;
  L.sinRaiz = 17.3;
  L.r4 = 19.6;
  L.por = 21.0;
  L.r5 = 23.0;
  L.fin = 26.5;
  return L;
}
const LC = lineaConjugado();

function escenaConjugado(svg) {
  const root = svg.closest('[data-diapositiva]') || document;
  const repetir = document.querySelector('[data-repetir="conjugado"]');
  let Ac = null, capa = null, el = null, nombreAcomodo = '';
  let t = 0, congelada = false, foto = null;

  function arma(nombre) {
    nombreAcomodo = nombre;
    Ac = C_ACOMODOS[nombre];
    if (capa) capa.remove();
    svg.setAttribute('viewBox', (nombre !== 'estrecha' && document.documentElement.hasAttribute('data-proyeccion') && svg.dataset.teleCaja) || `0 0 ${Ac.W} ${Ac.H}`);
    capa = make('g', {}, svg);
    el = { marcas: {} };
    const f = Ac.f, y1 = Ac.y1, y2 = y1 + Ac.dy2 * f, y3 = y2 + Ac.dy3 * f;
    // 1. (√x + 5)(√x − 5), con sus términos marcados (sus nodos, para acentuarlos) y dónde queda cada uno
    el.r1 = make('g', { 'data-renglon': 'r1', 'data-expr': js(C_R1), 'data-plano': plano(C_R1) }, capa);
    pon(el.r1, C_R1, Ac.x1, y1, f, el.marcas);
    el.terminos = {};
    let x = Ac.x1;
    for (const p of C_R1) {
      const w = ancho([p], f);
      if (p.id) el.terminos[p.id] = { x0: x + (p.id === 't4' ? (mide(MIN, f) + 2 * AIRE * f) : 0), x1: x + w,
        arriba: y1 - (tieneRaiz(p.acento) ? 0.86 : 0.72) * f };
      x += w;
    }
    // los arcos: uno por producto, de un término al otro, por arriba
    el.arcos = C_PRODUCTOS.map(pr => {
      const A = el.terminos[pr.de[0]], B = el.terminos[pr.de[1]];
      const xa = (A.x0 + A.x1) / 2, xb = (B.x0 + B.x1) / 2, ya = A.arriba - 0.16 * f, yb = B.arriba - 0.16 * f;
      const alto = clamp(0.32 * (xb - xa), 0.55 * f, 1.25 * f);
      const puntos = [];
      for (let i = 0; i <= 32; i++) { const u = i / 32; puntos.push([xa + (xb - xa) * u, ya + (yb - ya) * u - 4 * alto * u * (1 - u)]); }
      return { nodo: make('path', { class: 'rl-arco', opacity: 0 }, capa), puntos };
    });
    // 2. los cuatro productos, cada uno en su lugar del segundo renglón
    let x2 = Ac.x1;
    el.productos = C_PRODUCTOS.map((pr, i) => {
      const g = make('g', { opacity: 0, 'data-renglon': 'p' + i, 'data-expr': js(pr.piezas.filter(p => !p.op || p.op !== '=')),
        'data-plano': plano(pr.piezas) }, capa);
      const marcas = {};
      const x0 = x2;
      x2 = pon(g, [{ acento: pr.piezas, id: 'p' }], x2, y2, f, marcas);
      g.__marcas = marcas;
      return { g, x0, x1: x2 };
    });
    // la llave abajo de los dos de en medio, con su 0
    const P1 = el.productos[1], P2 = el.productos[2];
    const xa = P1.x0 + AIRE * f * 0.5, xb = P2.x1 - 0.04 * f, yl = y2 + 0.36 * f, yl2 = yl + 0.3 * f;
    el.llave = make('path', { class: 'rl-llave rl-llave--acento', opacity: 0,
      d: `M${r2(xa)} ${r2(yl)}Q${r2(xa)} ${r2(yl2)} ${r2(xa + 0.3 * f)} ${r2(yl2)}H${r2((xa + xb) / 2 - 0.25 * f)}L${r2((xa + xb) / 2)} ${r2(yl2 + 0.22 * f)}` +
        `L${r2((xa + xb) / 2 + 0.25 * f)} ${r2(yl2)}H${r2(xb - 0.3 * f)}Q${r2(xb)} ${r2(yl2)} ${r2(xb)} ${r2(yl)}` }, capa);
    el.cero = texto(capa, { x: (xa + xb) / 2, y: yl2 + 0.22 * f + 0.82 * f, class: 'rl-letrero rl-letrero--acento', 'font-size': 0.82 * f,
      'text-anchor': 'middle', opacity: 0, 'data-renglon': 'cero', 'data-expr': js(C_PRODUCTOS[1].piezas.concat(C_PRODUCTOS[2].piezas)) }, '0');
    // 3. = x − 25, sin raíz
    el.r3 = make('g', { opacity: 0, 'data-renglon': 'r3', 'data-expr': js(C_R3.slice(1)), 'data-plano': plano(C_R3) }, capa);
    const x3 = pon(el.r3, C_R3, Ac.x1, y3, f, el.marcas);
    el.sinRaiz = texto(capa, { x: x3 + 0.7 * f, y: y3, class: 'rl-letrero rl-letrero--meta', 'font-size': 0.8 * f, opacity: 0 }, 'sin raíz');
    // 4. y 5. la fracción: por el conjugado, arriba y abajo
    el.r4 = make('g', { opacity: 0, 'data-renglon': 'r4', 'data-expr': js(C_R4), 'data-plano': plano(C_R4) }, capa);
    const marcas4 = {};
    pon(el.r4, C_R4.slice(0, 2), Ac.xR, Ac.yR4, f, marcas4);
    el.por = make('g', { opacity: 0 }, el.r4);
    pon(el.por, C_R4.slice(2), Ac.xR + ancho(C_R4.slice(0, 2), f), Ac.yR4, f, el.marcas);
    el.r5 = make('g', { opacity: 0, 'data-renglon': 'r5', 'data-expr': js(C_R5.slice(1)), 'data-plano': plano(C_R5) }, capa);
    pon(el.r5, C_R5, Ac.xR + ancho(C_R4.slice(0, 1), f) - ancho([O('=')], f), Ac.yR5, f, el.marcas);
  }

  function dibuja(tiempo) {
    // los arcos: se trazan, sale su producto y se van; mientras, sus dos términos van en el color del nivel
    const marcados = new Set();
    el.arcos.forEach((a, i) => {
      const L = LC.arcos[i], u = clamp((tiempo - L.dibuja) / L.dura), n = Math.max(1, Math.round(u * 32));
      const op = tiempo < L.dibuja ? 0 : 1 - aparece(tiempo, L.seVa, 0.5);
      set(a.nodo, { d: 'M' + a.puntos.slice(0, n + 1).map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L'), opacity: u > 0 ? op : 0 });
      if (tiempo >= L.dibuja && tiempo < L.seVa + 0.25) C_PRODUCTOS[i].de.forEach(d => marcados.add(d));
      const pr = el.productos[i];
      set(pr.g, { opacity: aparece(tiempo, L.producto, 0.5) });
      acentua(pr.g.__marcas.p, (tiempo >= L.producto && tiempo < L.seVa + 0.25) || ((i === 1 || i === 2) && tiempo >= LC.cancela));
    });
    ['t1', 't2', 't3', 't4'].forEach(id => acentua(el.marcas[id], marcados.has(id)));
    set(el.llave, { opacity: aparece(tiempo, LC.cero, 0.5) });
    set(el.cero, { opacity: aparece(tiempo, LC.cero, 0.5) });
    set(el.r3, { opacity: aparece(tiempo, LC.r3, 0.6) });
    acentua(el.marcas.resta, tiempo >= LC.r3);
    set(el.sinRaiz, { opacity: aparece(tiempo, LC.sinRaiz, 0.6) });
    set(el.r4, { opacity: aparece(tiempo, LC.r4, 0.6) });
    set(el.por, { opacity: aparece(tiempo, LC.por, 0.6) });
    acentua(el.marcas.por, tiempo >= LC.por);
    set(el.r5, { opacity: aparece(tiempo, LC.r5, 0.6) });
    acentua(el.marcas.abajo, tiempo >= LC.r5);
    const op = n => +n.getAttribute('opacity');
    foto = {
      t: tiempo, acomodo: nombreAcomodo, W: Ac.W, H: Ac.H,
      arcos: el.arcos.map(a => op(a.nodo)), productos: el.productos.map(p => op(p.g)), cero: op(el.cero),
      r3: op(el.r3), r4: op(el.r4), por: op(el.por), r5: op(el.r5), marcados: [...marcados]
    };
  }

  function empieza() {
    congelada = false;
    t = reducedMotion.matches ? LC.fin : 0;
    dibuja(t);
  }
  arma(acomodoPara(svg));
  if (repetir) repetir.addEventListener('click', empieza);
  if (root !== document) root.addEventListener('tercial:diapositiva', () => { arma(acomodoPara(svg)); empieza(); });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const nuevo = acomodoPara(svg);
      if (nuevo !== nombreAcomodo) { arma(nuevo); dibuja(t); }
    }).observe(svg);
  }
  empieza();

  svg.__rl = {
    L: LC, ACOMODOS: C_ACOMODOS, acomodo: () => nombreAcomodo, t: () => t,
    congela(tiempo) { congelada = true; t = tiempo; dibuja(t); return foto; },
    suelta() { congelada = false; }
  };
  return {
    update(dt) { if (!congelada && t < LC.fin) { t = Math.min(LC.fin, t + dt); dibuja(t); } },
    still() { t = LC.fin; dibuja(t); }
  };
}

/* ---------------- Reloj compartido ---------------- */
const factories = { pares: escenaPares, conjugado: escenaConjugado };
const scenes = [...document.querySelectorAll('[data-escena-rl]')]
  .filter(svg => factories[svg.dataset.escenaRl])
  .map(svg => ({ svg, visible: false, ...factories[svg.dataset.escenaRl](svg) }));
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
