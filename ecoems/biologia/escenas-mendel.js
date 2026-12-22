/* Escenas de «Mendel y la herencia» (Biología).

   ---------------- La genética ----------------
   Un genotipo son sus dos alelos; un gameto lleva uno, y un hijo junta uno de cada progenitor. Los cuadros de Punnett con sus
   porcentajes, los gametos de dos rasgos, los árboles familiares y la escena se calculan aquí a partir de los padres: en la
   página no hay ningún reparto escrito a mano. Los únicos números escritos son los que contó Mendel.

   ---------------- La pregunta de entrada (.mnd-gancho) ----------------
   Al leer, tocar una opción marca la correcta y abre la respuesta. En la tele la trae la flecha (data-revela de leccion.js).

   ---------------- «Cruza tú» ([data-mesa]) ----------------
   Se escogen el rasgo y el genotipo de cada progenitor. El de arriba pone las columnas y el de la izquierda, los renglones. Al
   cambiar un progenitor sólo se mueven las letras que cambian: la de cada gameto sale de su par; las de cada hijo llegan a su
   casilla, una desde arriba y otra desde la izquierda, y cuando se juntan aparece lo que se nota. Los tres retos se marcan solos. El espejo copia el estado completo.

   ---------------- Tres generaciones ([data-escena-mnd]) ----------------
   El experimento en seis pasos: P, sus gametos, F1, sus gametos, F2 y la cuenta de Mendel. El avance P va de 0 a 6 y el cuadro
   depende sólo de P: cada letra que viaja es la copia que se separa de un par (gameto) o la que se junta con otra (hijo).
   La «a» va en terracota: es la copia escondida que hay que seguir hasta que vuelve el verde.
   - Al leer, los botones llevan de un paso a otro.
   - En la tele, los pasos son __pasos.siguiente() y __pasos.anterior(). Al llegar a su pantalla vuelve a empezar; si se llega de
     regreso, está completa.
   Las 16 semillas de F2 van revueltas, siempre igual (semilla fija).
   Mismo contrato que las demás escenas: { update(dt), still() }; el reloj sólo la avanza cuando se ve, y con movimiento reducido
   brinca a su cuadro. Para las pruebas, svg.__mnd.congela(p) la detiene en cualquier avance.
   Al leer, una unidad del dibujo es un px (se rearma si cambia el ancho); en la tele mide 800 de ancho. */

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
const tramo = (v, a, b) => clamp((v - a) / (b - a));
const r1 = v => Math.round(v * 10) / 10;
const enTele = () => document.documentElement.hasAttribute('data-proyeccion');
const IMG = './img/mendel-';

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

/* ================= La genética ================= */
// Cada gen: sus alelos, en el orden en que se escriben; lo que se puede notar, y cuál se nota con cada par.
const tapa = d => par => (par.includes(d) ? 0 : 1);
const foto = (img, w, h, alt, uno, varias) => ({ img, w, h, alt, uno, varias });
const GENES = {
  semilla: { alelos: ['A', 'a'], nota: tapa('A'), rasgos: [
    foto('semilla-amarilla', 258, 251, 'Semilla amarilla', 'amarilla', 'amarillas'),
    foto('semilla-verde', 256, 254, 'Semilla verde', 'verde', 'verdes')] },
  textura: { alelos: ['B', 'b'], nota: tapa('B'), rasgos: [
    foto('semilla-amarilla', 258, 251, 'Semilla lisa', 'lisa', 'lisas'),
    foto('semilla-rugosa-amarilla', 270, 258, 'Semilla rugosa', 'rugosa', 'rugosas')] },
  flor: { alelos: ['M', 'm'], nota: tapa('M'), rasgos: [
    foto('flor-morada', 353, 356, 'Flor morada', 'morada', 'moradas'),
    foto('flor-blanca', 329, 348, 'Flor blanca', 'blanca', 'blancas')] },
  tallo: { alelos: ['T', 't'], nota: tapa('T'), rasgos: [
    foto('planta-alta', 351, 746, 'Planta de tallo alto', 'alta', 'altas'),
    { ...foto('planta-enana', 312, 435, 'Planta de tallo enano', 'enana', 'enanas'), k: 435 / 746 }] },
  // Ninguno tapa al otro: el par distinto sale intermedio.
  maravilla: { alelos: ['R', 'B'], nota: ([x, y]) => (x !== y ? 1 : x === 'R' ? 0 : 2), rasgos: [
    foto('maravilla-roja', 489, 542, 'Maravilla roja', 'roja', 'rojas'),
    foto('maravilla-rosa', 489, 542, 'Maravilla rosa', 'rosa', 'rosas'),
    foto('maravilla-blanca', 489, 543, 'Maravilla blanca', 'blanca', 'blancas')] },
  // Ligado al sexo: 0, sin el alelo; 1, portadora; 2, con hemofilia.
  hemofilia: { alelos: ['XH', 'Xh', 'Y'], nota: par => {
    const equis = par.filter(a => a !== 'Y'), con = equis.filter(a => a === 'Xh').length;
    return con === equis.length ? 2 : con ? 1 : 0;
  } }
};
// Las cuatro semillas de dos rasgos: [color][textura].
const SEMILLAS = [
  [foto('semilla-amarilla', 258, 251, 'Semilla amarilla lisa', '', 'amarillas lisas'), foto('semilla-rugosa-amarilla', 270, 258, 'Semilla amarilla rugosa', '', 'amarillas rugosas')],
  [foto('semilla-verde', 256, 254, 'Semilla verde lisa', '', 'verdes lisas'), foto('semilla-rugosa-verde', 333, 319, 'Semilla verde rugosa', '', 'verdes rugosas')]];
// Lo que contó Mendel, de 556 semillas.
const CONTO = { 'amarillas lisas': 315, 'amarillas rugosas': 101, 'verdes lisas': 108, 'verdes rugosas': 32 };

const lee = s => s.match(/X[Hh]|./g);                                   // «Aa» → A, a; «XhY» → Xh, Y
const pares = s => s.match(/../g).map(p => [...p]);                     // «AaBb» → Aa, Bb
// Un hijo: la letra del gameto de arriba y la del de al lado, escritas en el orden de su gen. Si son iguales, primero la de al
// lado: así, al llegar, ninguna pasa sobre la otra.
function hijo(gen, arriba, lado) {
  const dos = [{ al: lado, de: 'lado' }, { al: arriba, de: 'arriba' }].sort((x, y) => gen.alelos.indexOf(x.al) - gen.alelos.indexOf(y.al));
  const par = dos.map(d => d.al);
  return { par, de: dos.map(d => d.de), nota: gen.nota(par) };
}
// El cuadro: un renglón por gameto del segundo progenitor y una columna por gameto del primero.
const cruza = (gen, p1, p2) => p2.map(lado => p1.map(arriba => hijo(gen, arriba, lado)));
function reparto(lista, llave) {
  const cuenta = new Map();
  lista.forEach(x => cuenta.set(llave(x), (cuenta.get(llave(x)) || 0) + 1));
  return [...cuenta].map(([que, n]) => ({ que, n, pct: 100 * n / lista.length }));
}
const fenotipos = filas => reparto(filas.flat(), h => h.nota).sort((a, b) => a.que - b.que);
// La proporción: cuántos de cada uno, en los números más chicos.
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const razon = lista => { const d = lista.map(r => r.n).reduce(mcd); return lista.map(r => r.n / d).join('&nbsp;:&nbsp;'); };
const genotipos = filas => reparto(filas.flat(), h => h.par.join(''));
// Los gametos de varios pares: una letra de cada par, en todas las combinaciones.
const gametosDe = juego => juego.reduce((hechos, par) => hechos.flatMap(g => par.map(al => [...g, al])), [[]]);
function cruzaDos(p1, p2) {
  return gametosDe(p2).map(lado => gametosDe(p1).map(arriba => {
    const c = hijo(GENES.semilla, arriba[0], lado[0]), t = hijo(GENES.textura, arriba[1], lado[1]);
    return { par: [...c.par, ...t.par], nota: SEMILLAS[c.nota][t.nota] };
  }));
}

/* ================= Las piezas ================= */
const letra = al => (/^X[Hh]$/.test(al) ? `X<sup${al === 'Xh' ? ' class="mnd-oculta"' : ''}>${al[1]}</sup>` : al);
const escribe = par => par.map(letra).join('');
const gen = html => `<span class="gen">${html}</span>`;
const por = (p1, p2) => gen(`${escribe(p1)} × ${escribe(p2)}`);
const pct = n => `${n}&nbsp;%`;
const junto = html => `<span class="mnd-junto">${html}</span>`;
const enLista = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')}<span class="mnd-y"> y </span>${l[l.length - 1]}`);
// Las de la mesa se piden de una vez; las demás, conforme se acercan.
const imagen = (r, alt = r.alt, ya) => `<img src="${IMG}${r.img}.webp" width="${r.w}" height="${r.h}" alt="${alt}"${ya ? '' : ' loading="lazy"'}${r.k ? ` style="--k:${r.k.toFixed(3)}"` : ''}>`;
const ser = (r, par) => `<span class="mnd-ser">${imagen(r)}${gen(escribe(par))}</span>`;
const gameto = al => `<span class="mnd-gameto gen">${[].concat(al).map(letra).join('')}</span>`;

function cuadro(titulo, arriba, lado, casilla) {
  return `<table class="mnd-cuadro"><caption class="visually-hidden">${titulo}</caption><thead><tr><td></td>${arriba.map(a => `<th scope="col">${gameto(a)}</th>`).join('')}</tr></thead>` +
    `<tbody>${lado.map((l, f) => `<tr><th scope="row">${gameto(l)}</th>${arriba.map((_, c) => `<td>${casilla(f, c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

// Las cruzas de un rasgo: <… data-cruza="semilla Aa aa"> llena lo que traiga adentro.
document.querySelectorAll('[data-cruza]').forEach(caja => {
  const [cual, a, b] = caja.dataset.cruza.split(' ');
  const g = GENES[cual], p1 = lee(a), p2 = lee(b), filas = cruza(g, p1, p2);
  const pon = (donde, html) => caja.querySelectorAll(donde).forEach(n => { n.innerHTML = html; });
  pon('[data-cuadro]', cuadro(`Cuadro de Punnett de ${a} por ${b}`, p1, p2, (f, c) => ser(g.rasgos[filas[f][c].nota], filas[f][c].par)));
  pon('[data-fenotipos]', enLista(fenotipos(filas).map(r => junto(`<strong>${pct(r.pct)}</strong> ${g.rasgos[r.que].varias}`))));
  pon('[data-razon]', razon(fenotipos(filas)));
  pon('[data-genotipos]', enLista(genotipos(filas).map(r => junto(`${pct(r.pct)} ${gen(r.que)}`))));
});

// Dos rasgos: las 16 casillas y su cuenta, junto a la de Mendel.
document.querySelectorAll('[data-cruza-dos]').forEach(caja => {
  const [a, b] = caja.dataset.cruzaDos.split(' ');
  const p1 = pares(a), p2 = pares(b), filas = cruzaDos(p1, p2);
  caja.querySelector('[data-cuadro]').innerHTML = cuadro(`Cuadro de Punnett de ${a} por ${b}`, gametosDe(p1), gametosDe(p2), (f, c) => ser(filas[f][c].nota, filas[f][c].par));
  const salen = reparto(filas.flat(), h => h.nota);
  caja.querySelector('[data-cuenta-dos]').innerHTML = salen.map(({ que, n }) =>
    `<tr><th scope="row"><span class="mnd-cuenta__que">${imagen(que, '')}${que.varias}</span></th><td class="mnd-cuenta__salen">${n}</td><td>${CONTO[que.varias]}</td></tr>`).join('');
  caja.querySelectorAll('[data-razon]').forEach(n => { n.innerHTML = razon(salen); });
});

/* ================= Personas y familias =================
   Círculo, mujer; cuadrado, hombre. A medias, portadora; lleno, con hemofilia. */
const esMujer = par => !par.includes('Y');
const QUIEN = [['no portadora', 'portadora', 'con hemofilia'], ['sin hemofilia', '', 'con hemofilia']];
const quien = par => QUIEN[esMujer(par) ? 0 : 1][GENES.hemofilia.nota(par)];

function simbolo(parent, par, x, y, s) {
  const g = make('g', { class: 'mnd-simbolo' }, parent), r = s / 2, q = r * .92, nota = GENES.hemofilia.nota(par);
  const forma = (clase, d) => make('path', { class: clase, d }, g);
  const contorno = esMujer(par)
    ? `M${r1(x - r)} ${y}a${r} ${r} 0 1 1 ${s} 0a${r} ${r} 0 1 1 ${-s} 0z`
    : `M${r1(x - q)} ${r1(y - q)}h${r1(2 * q)}v${r1(2 * q)}h${r1(-2 * q)}z`;
  forma('mnd-simbolo__fondo', contorno);
  if (nota === 2) forma('mnd-simbolo__lleno', contorno);
  if (nota === 1) forma('mnd-simbolo__lleno', `M${x} ${r1(y - r)}a${r} ${r} 0 0 0 0 ${s}z`);
  forma('mnd-simbolo__borde', contorno);
}
// El genotipo en un <text>: el exponente sube y la letra que sigue vuelve a su renglón.
function genotipoSVG(parent, par, x, y, f) {
  const t = make('text', { class: 'gen', x, y, 'text-anchor': 'middle', 'font-size': f }, parent);
  let bajar = null;
  par.forEach(al => {
    make('tspan', { dy: bajar }, t).textContent = al[0];
    bajar = null;
    if (al.length > 1) {
      make('tspan', { dy: -f * .38, 'font-size': f * .76, class: al === 'Xh' ? 'mnd-oculta' : null }, t).textContent = al[1];
      bajar = f * .38;
    }
  });
}
document.querySelectorAll('[data-persona]').forEach(caja => {
  const par = lee(caja.dataset.persona);
  const svg = make('svg', { viewBox: '0 0 44 44', class: 'mnd-persona__simbolo', 'aria-hidden': 'true' });
  simbolo(svg, par, 22, 22, 38);
  caja.prepend(svg);
  const letras = caja.querySelector('[data-letras]');
  if (letras) letras.innerHTML = gen(escribe(par));
});

document.querySelectorAll('[data-familia]').forEach(svg => {
  const [padre, madre] = svg.dataset.familia.split(' ').map(lee);
  const S = 42, xs = [44, 128, 212, 296], xp = [112, 228], yp = 23, yl = 99, yh = 134;
  const hijos = cruza(GENES.hemofilia, padre, madre).flat();
  // Primero las hijas (llevan el X del padre) y luego los hijos (llevan su Y).
  const orden = [...hijos.filter(h => esMujer(h.par)), ...hijos.filter(h => !esMujer(h.par))];
  const capa = n => svg.querySelector(`[data-capa="${n}"]`);
  const persona = (g, par, x, y, rol) => {
    simbolo(g, par, x, y, S);
    genotipoSVG(g, par, x, y + S / 2 + 22, 20);
    if (rol) texto(g, { class: 'mnd-familia__rol', x, y: y + S / 2 + 40, 'text-anchor': 'middle', 'font-size': 14 }, rol);
  };
  make('path', { class: 'mnd-familia__linea', d: `M${xp[0]} ${yp}H${xp[1]}` }, capa('padres'));
  persona(capa('padres'), padre, xp[0], yp, 'padre');
  persona(capa('padres'), madre, xp[1], yp, 'madre');
  make('path', { class: 'mnd-familia__linea', d: `M170 ${yp}V${yl}M${xs[0]} ${yl}H${xs[3]}${xs.map(x => `M${x} ${yl}V${yh}`).join('')}` }, capa('hijos'));
  orden.forEach((h, i) => persona(capa('hijos'), h.par, xs[i], yh));
  // Hijas e hijos, cada grupo debajo de los suyos.
  const grupo = sexo => reparto(orden.filter(h => esMujer(h.par) === sexo), h => quien(h.par))
    .map(r => junto(`<strong>${pct(r.pct)}</strong> ${r.que}${r.que.endsWith('portadora') ? 's' : ''}`)).join('<br>');
  const figura = svg.closest('[data-familia-caja]');
  figura.querySelector('[data-hijas]').innerHTML = grupo(true);
  figura.querySelector('[data-hijos]').innerHTML = grupo(false);
  svg.querySelector('title').textContent = `Árbol familiar. Padre ${quien(padre)}; madre ${quien(madre)}. Cuatro hijos: ${orden.map(h => `${esMujer(h.par) ? 'hija' : 'hijo'} ${quien(h.par)}`).join(', ')}.`;
});

/* ================= Los gametos de dos pares, en ramas ================= */
document.querySelectorAll('[data-ramas]').forEach(svg => {
  const [uno, dos] = pares(svg.dataset.ramas);
  uno.forEach((x, i) => {
    const g = svg.querySelector(`[data-rama="${i}"]`), base = 58 + i * 122;
    texto(g, { class: 'gen', x: 20, y: base + 9, 'text-anchor': 'middle', 'font-size': 27 }, x);
    dos.forEach((y, j) => {
      const fila = base + (j ? 28 : -28);
      make('path', { class: 'mnd-ramas__linea', d: `M38 ${base}L88 ${fila}M130 ${fila}H168` }, g);
      texto(g, { class: 'gen', x: 109, y: fila + 9, 'text-anchor': 'middle', 'font-size': 27 }, y);
      make('circle', { class: 'mnd-circulo', cx: 202, cy: fila, r: 25 }, g);
      texto(g, { class: 'gen', x: 202, y: fila + 8, 'text-anchor': 'middle', 'font-size': 23 }, x + y);
    });
  });
});

/* ================= La pregunta de entrada ================= */
document.querySelectorAll('.mnd-gancho').forEach(gancho => {
  const opciones = [...gancho.querySelectorAll('.mnd-opcion')];
  gancho.setAttribute('data-lista', '');
  opciones.forEach(opcion => opcion.addEventListener('click', () => {
    if (enTele() || gancho.hasAttribute('data-respondida')) return;
    opcion.classList.add('es-elegida');
    gancho.setAttribute('data-respondida', '');
    opciones.forEach(o => { o.disabled = true; });
  }));
});

/* ================= Las imágenes, antes de proyectar =================
   Al leer se cargan conforme se acercan (loading="lazy"). En la tele, su pantalla está oculta hasta que le toca: se piden
   todas al entrar. */
const pideImagenes = () => { if (enTele()) document.querySelectorAll('main img[loading="lazy"]').forEach(img => { img.loading = 'eager'; }); };
new MutationObserver(pideImagenes).observe(document.documentElement, { attributes: true, attributeFilter: ['data-proyeccion'] });
pideImagenes();

/* ================= «Cruza tú» ================= */
const MESA = ['semilla', 'textura', 'flor', 'tallo'];
const opcionesDe = g => { const [d, r] = g.alelos; return [[d, d], [d, r], [r, r]]; };
// Cada reto mira la cruza que está en la mesa, nunca una lista de respuestas.
const RETOS = {
  escondido: m => m.rasgo === 'flor' && m.padres.every(p => m.gen.nota(p) === 0) && m.filas.flat().some(h => h.nota === 1),
  mitad: m => { const f = fenotipos(m.filas); return f.length === 2 && f[0].n === f[1].n; },
  ninguna: m => m.rasgo === 'flor' && m.filas.flat().every(h => h.nota === 0 && h.par[0] !== h.par[1])
};

function mesa(raiz) {
  const pantalla = raiz.closest('[data-diapositiva]');
  const botones = [...raiz.querySelectorAll('[data-rasgo]')];
  const tablero = raiz.querySelector('[data-tablero]'), salida = raiz.querySelector('[data-salida]');
  const retos = [...raiz.querySelectorAll('[data-reto-mnd]')];
  const estado = { rasgo: 'flor', p: [0, 1], logros: {} };
  let antes = null;

  // El tablero: un progenitor arriba, el otro a la izquierda y el cuadro en medio.
  const lados = ['arriba', 'lado'];
  tablero.innerHTML = lados.map((lado, k) =>
    `<div class="mnd-progenitor mnd-progenitor--${lado}" role="group" aria-label="${k ? 'El otro progenitor' : 'Un progenitor'}"><p class="mnd-rotulo" aria-hidden="true">${k ? 'El otro' : 'Un progenitor'}</p>` +
    `<div class="mnd-progenitor__opciones">${[0, 1, 2].map(i => `<button class="mnd-progenitor__opcion" type="button" aria-pressed="false" data-p="${k}" data-g="${i}"></button>`).join('')}</div></div>`).join('') +
    '<p class="mnd-tablero__por" aria-hidden="true">×</p>' +
    '<table class="mnd-cuadro"><caption class="visually-hidden">Cuadro de Punnett: arriba, los gametos de un progenitor; a la izquierda, los del otro</caption>' +
    '<thead><tr><td></td><th scope="col"></th><th scope="col"></th></tr></thead><tbody><tr><th scope="row"></th><td></td><td></td></tr><tr><th scope="row"></th><td></td><td></td></tr></tbody></table>';
  const deP = [...tablero.querySelectorAll('[data-p]')];
  const cabezas = [[...tablero.querySelectorAll('thead th')], [...tablero.querySelectorAll('tbody th')]];
  const casillas = [...tablero.querySelectorAll('tbody tr')].map(tr => [...tr.querySelectorAll('td')]);

  const mira = () => {
    const g = GENES[estado.rasgo], padres = estado.p.map(i => opcionesDe(g)[i]);
    return { rasgo: estado.rasgo, gen: g, padres, filas: cruza(g, padres[0], padres[1]) };
  };

  // La letra de cada gameto sale de la que escogiste: se mide dónde está en su par. En partes de la misma letra, para que
  // dé igual el tamaño al que se proyecte.
  function saleDelPar(salen) {
    const caja = e => e.getBoundingClientRect(), donde = ({ th, k, i }) => {
      const par = caja(tablero.querySelector(`[data-p="${k}"][data-g="${estado.p[k]}"] .gen`)), l = caja(th.querySelector('.mnd-letra'));
      const x = par.left + par.width * (i + .5) / 2 - l.left - l.width / 2, y = par.top + par.height / 2 - l.top - l.height / 2;
      return l.width ? { '--dx': `${r1(100 * x / l.width)}%`, '--dy': `${r1(100 * y / l.height)}%`, '--s': (par.width / 2 / l.width).toFixed(3) } : {};
    };
    const medidas = salen.map(donde);
    salen.forEach(({ th }, n) => {
      Object.entries(medidas[n]).forEach(([v, x]) => th.querySelector('.mnd-letra').style.setProperty(v, x));
      th.firstElementChild.classList.add('es-nuevo');
    });
  }

  function pinta(mueve) {
    const m = mira(), g = m.gen, otroRasgo = !antes || antes.rasgo !== m.rasgo, viva = mueve && !otroRasgo;
    // Sólo cambia lo que cambió: lo demás se queda quieto.
    const igual = (k, i) => !otroRasgo && antes.padres[k][i] === m.padres[k][i];
    botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rasgo === m.rasgo)));
    deP.forEach(b => {
      const par = opcionesDe(g)[+b.dataset.g], r = g.rasgos[g.nota(par)];
      if (otroRasgo) b.innerHTML = `<span class="mnd-ser">${imagen(r, '', true)}${gen(escribe(par))}</span><span class="visually-hidden">, ${r.uno}</span>`;
      b.setAttribute('aria-pressed', String(estado.p[+b.dataset.p] === +b.dataset.g));
    });
    const salen = [];
    cabezas.forEach((ths, k) => ths.forEach((th, i) => {
      if (igual(k, i)) return;
      th.innerHTML = `<span class="mnd-gameto gen"><span class="mnd-letra">${m.padres[k][i]}</span></span>`;
      if (viva) salen.push({ th, k, i });
    }));
    saleDelPar(salen);
    casillas.forEach((fila, f) => fila.forEach((td, c) => {
      if (igual(0, c) && igual(1, f)) return;
      const h = m.filas[f][c];
      td.innerHTML = `<span class="mnd-ser${viva ? ' es-nuevo' : ''}">${imagen(g.rasgos[h.nota], undefined, true)}` +
        `<span class="gen">${h.par.map((al, i) => `<span class="mnd-letra mnd-letra--${h.de[i]}">${al}</span>`).join('')}</span></span>`;
    }));

    let nuevo = '';
    retos.forEach(li => {
      const id = li.dataset.retoMnd;
      if (!estado.logros[id] && RETOS[id](m)) {
        estado.logros[id] = m.padres.map(p => p.join('')).join(' × ');
        if (mueve) nuevo = li.querySelector('[data-reto-texto]').textContent;
      }
      const logro = estado.logros[id];
      li.classList.toggle('es-logrado', !!logro);
      li.querySelector('[data-reto-cruza]').innerHTML = logro ? `<span class="visually-hidden">Logrado con </span>${gen(logro)}` : '';
    });

    const fen = fenotipos(m.filas);
    salida.innerHTML = `<p class="mnd-salida__cruza">${por(m.padres[0], m.padres[1])}</p>` +
      `<div class="mnd-barra" style="grid-template-columns:${fen.map(r => `${r.n}fr`).join(' ')}">${fen.map(r =>
        `<div class="mnd-barra__parte" data-nota="${r.que}" style="--n:${r.n}">${imagen(g.rasgos[r.que], '', true)}<p><strong>${pct(r.pct)}</strong> <span>${g.rasgos[r.que].varias}</span></p><span class="mnd-barra__tramo"></span></div>`).join('')}</div>` +
      `<p class="mnd-salida__genotipos">${genotipos(m.filas).map(r => junto(`${pct(r.pct)} ${gen(r.que)}`)).join('<span aria-hidden="true"> · </span>')}</p>` +
      (nuevo ? `<p class="visually-hidden">Reto logrado: ${nuevo}.</p>` : '');
    antes = m;
  }

  function pon(cambio) {
    Object.assign(estado, cambio);
    pinta(true);
    raiz.dispatchEvent(new CustomEvent('tercial:cambia', { bubbles: true }));
  }
  botones.forEach(b => b.addEventListener('click', () => { if (b.dataset.rasgo !== estado.rasgo) pon({ rasgo: b.dataset.rasgo }); }));
  deP.forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.p, i = +b.dataset.g;
    if (estado.p[k] !== i) pon({ p: estado.p.map((v, j) => (j === k ? i : v)) });
  }));

  // El espejo: el estado completo, con los retos ya logrados. Repetir el mismo estado no mueve nada.
  const copia = () => ({ rasgo: estado.rasgo, p: estado.p.slice(), logros: { ...estado.logros } });
  if (pantalla) pantalla.__espejo = {
    estado: copia,
    aplica(e) {
      if (!e || !e.p || !MESA.includes(e.rasgo) || JSON.stringify(e) === JSON.stringify(copia())) return;
      Object.assign(estado, { rasgo: e.rasgo, p: e.p.slice(), logros: { ...e.logros } });
      pinta(false);
    }
  };
  pinta(false);
  // Las imágenes de los otros rasgos, cuando la mesa se acerca: al cambiar, ya están.
  const pide = () => MESA.forEach(r => GENES[r].rasgos.forEach(x => { new Image().src = `${IMG}${x.img}.webp`; }));
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); pide(); } }, { rootMargin: '600px' });
    o.observe(raiz);
  } else pide();
  return { copia, pon, mira };
}
const mesas = [...document.querySelectorAll('[data-mesa]')].map(mesa);

/* ================= Tres generaciones ================= */
const PASOS = 6;
const DURA = [1, 1.5, 2.2, 1.5, 4.2, 1];                            // lo que dura cada paso, en segundos
const G = GENES.semilla;
const PADRES = [['A', 'A'], ['a', 'a']];
const F1 = cruza(G, PADRES[0], PADRES[1])[0];                       // dos de sus hijos: todos salen iguales
// F2: cuatro veces las cuatro casillas de F1 × F1, revueltas con una semilla fija.
const F2 = (() => {
  const lista = [0, 1, 2, 3].flatMap(() => cruza(G, F1[0].par, F1[1].par).flat());
  let s = 41;
  const azar = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
  return lista;
})();
const MILES = [6022, 2001];                                         // lo que contó Mendel en F2
const conComa = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

// Medidas de cada acomodo. s1 y s2, el alto de las semillas grandes y el de las de F2; f1 y f2, sus letras; r, el radio de un
// gameto y fg su letra; ft y fm, los títulos; ht, lo que miden; hb, lo que se reserva abajo para la cuenta.
const ACOMODOS = {
  ancha: { alto: 452, s1: 92, f1: 25, s2: 56, f2: 17, r: 18, fg: 20, ft: 17, fm: 14, ht: 50, hb: 44, aire: 13 },
  tele: { alto: 610, s1: 128, f1: 38, s2: 76, f2: 26, r: 27, fg: 30, ft: 30, fm: 23, ht: 76, hb: 62, aire: 13 },
  estrecha: { alto: 500, s1: 80, f1: 22, s2: 38, f2: 13.5, r: 16, fg: 18, ft: 15, fm: 14, ht: 26, hb: 42, aire: 9 }
};

function escenaGeneraciones(svg) {
  const pantalla = svg.closest('[data-diapositiva]');
  const lista = pantalla.querySelector('[data-pasos-mnd]');
  const textos = [...lista.children];
  const cuenta = pantalla.querySelector('[data-cuenta-mnd]');
  const atras = pantalla.querySelector('[data-atras-mnd]'), adelante = pantalla.querySelector('[data-adelante-mnd]');
  const titulo = svg.querySelector('title');
  let cosas = null, medida = '';
  let P = 1, meta = 1;          // cuánto va dibujado y hasta dónde debe llegar, en pasos
  let fija = false;
  lista.setAttribute('data-lista', '');
  const sitio = (t, p) => { t.setAttribute('x', r1(p.x)); t.setAttribute('y', r1(p.y)); t.setAttribute('font-size', r1(p.f)); };

  function arma() {
    const tele = enTele() && pantalla.classList.contains('es-proyectada');
    const caja = svg.getBoundingClientRect();
    if (!caja.width) return;
    const W = tele ? 800 : Math.round(caja.width), estrecha = !tele && W < 560;
    const A = ACOMODOS[tele ? 'tele' : estrecha ? 'estrecha' : 'ancha'];
    medida = (tele ? 'tele' : 'lectura') + W;
    svg.setAttribute('viewBox', `0 0 ${W} ${A.alto}`);
    svg.replaceChildren(titulo);
    const { s1, f1, s2, f2, r, fg, ht, hb, aire } = A;
    const hs = s => s * .06 + 2;                                    // de la semilla a sus letras
    const bloque = (s, f) => s + hs(s) + f * .95;                   // una semilla con sus letras
    const lugar = { P: [], F1: [], gP: [], gF: [], F2: [] };
    const titulos = [], signos = [];
    let barra;
    if (estrecha) {
      // De arriba a abajo: una generación por renglón, con los gametos en medio.
      const b = bloque(s1, f1), fila = ht + b + aire + 8, xs = [s1 / 2 + W * .06, W - s1 / 2 - W * .06], c = W / 2;
      [0, 1].forEach(i => {
        const y0 = i * fila, yc = y0 + ht + b / 2;
        titulos.push({ x: 0, y: y0 + A.ft });
        (i ? lugar.F1 : lugar.P).push(...xs.map(x => ({ x, y: y0 + ht + s1 / 2 })));
        const dos = [c - r - 5, c + r + 5];
        if (i) dos.forEach(x => lugar.gF.push([{ x, y: yc - r + 9 }, { x, y: yc + r + 14 }]));
        else dos.forEach(x => lugar.gP.push({ x, y: yc + 8 }));
        signos.push({ x: c, y: yc - (i ? 36 : 26) });
      });
      const y2 = 2 * fila, dx = W / 8, dy = bloque(s2, f2) + 9;
      titulos.push({ x: 0, y: y2 + A.ft });
      for (let n = 0; n < 16; n++) lugar.F2.push({ x: dx * (n % 8 + .5), y: y2 + ht + s2 / 2 + dy * Math.floor(n / 8) });
      barra = { x: 0, w: W, y: A.alto - hb + 6 };
    } else {
      // De izquierda a derecha: una generación por columna, con sus gametos a la derecha.
      const h = A.alto - ht, mitad = h / 2, b = bloque(s1, f1);
      const x1 = s1 / 2, xg1 = s1 + aire + r, x2 = xg1 + r + aire + s1 / 2, xg2 = x2 + s1 / 2 + aire + r, x3 = xg2 + r + aire * 1.6;
      [x1, x2].forEach((x, i) => {
        titulos.push({ x, y: A.ft });
        (i ? lugar.F1 : lugar.P).push(...[0, 1].map(k => ({ x, y: ht + mitad * k + (mitad - b) / 2 + s1 / 2 })));
        signos.push({ x, y: ht + mitad });
      });
      [0, 1].forEach(k => {
        const yc = ht + mitad * k + mitad / 2;
        lugar.gP.push({ x: xg1, y: yc });
        lugar.gF.push([{ x: xg2, y: yc - r - 4 }, { x: xg2, y: yc + r + 4 }]);
      });
      const dx = (W - x3) / 4, dy = (h - hb) / 4, b2 = bloque(s2, f2);
      titulos.push({ x: (x3 + W) / 2, y: A.ft });
      for (let n = 0; n < 16; n++) lugar.F2.push({ x: x3 + dx * (n % 4 + .5), y: ht + dy * Math.floor(n / 4) + (dy - b2) / 2 + s2 / 2 });
      barra = { x: x3 + (dx - s2) / 2, w: 3 * dx + s2, y: A.alto - hb + 8 };
    }

    // Los nombres de las generaciones se ven siempre; los huecos punteados esperan a los hijos y a los nietos.
    ['los padres', 'los hijos', 'los nietos'].forEach((n, i) => {
      const t = titulos[i], nombre = i ? 'F' + i : 'P', ancla = estrecha ? 'start' : 'middle';
      const e = texto(svg, { class: 'mnd-gen__nombre', x: t.x, y: t.y, 'text-anchor': ancla, 'font-size': A.ft }, nombre);
      if (estrecha) make('tspan', { class: 'mnd-gen__quien', dx: 7, 'font-size': A.fm }, e).textContent = n;
      else texto(svg, { class: 'mnd-gen__quien', x: t.x, y: t.y + A.fm * 1.25, 'text-anchor': ancla, 'font-size': A.fm }, n);
    });
    cosas = { fijas: [], viajes: [] };
    // Aparece dentro de su paso, del avance a al b; con «va», se va.
    const de = (n, paso, a, b, va) => cosas.fijas.push({ n, paso, a, b, va });
    signos.forEach((s, i) => de(texto(svg, { class: 'mnd-gen__por', x: s.x, y: s.y + f1 * .34, 'text-anchor': 'middle', 'font-size': f1 }, '×'), i ? 3 : 0, 0, .5));
    const semilla = (p, s, nota) => make('image', { href: `${IMG}${G.rasgos[nota].img}.webp`, x: p.x - s / 2, y: p.y - s / 2, width: s, height: s }, svg);
    const hueco = (p, s) => make('circle', { class: 'mnd-hueco', cx: p.x, cy: p.y, r: s * .44 }, svg);
    const circulo = g => make('circle', { class: 'mnd-circulo', cx: g.x, cy: g.y, r }, svg);
    const enPar = (p, s, f, k) => ({ x: p.x + (k ? .3 : -.3) * f, y: p.y + s / 2 + hs(s) + f * .74, f });
    const enGameto = g => ({ x: g.x, y: g.y + fg * .35, f: fg });
    const pinta1 = (al, donde) => { const t = texto(svg, { class: `gen${al === 'a' ? ' mnd-oculta' : ''}`, 'text-anchor': 'middle' }, al); sitio(t, donde); return t; };
    const viaja = (al, desde, hasta, paso, a, b) => cosas.viajes.push({ n: pinta1(al, desde), desde, hasta, paso, a, b });

    // P: los padres.
    lugar.P.forEach((p, i) => {
      de(semilla(p, s1, G.nota(PADRES[i])), 0, 0, .7);
      PADRES[i].forEach((al, k) => de(pinta1(al, enPar(p, s1, f1, k)), 0, 0, .7));
    });
    // Cada uno suelta una letra de su par.
    lugar.gP.forEach((g, i) => {
      const k = estrecha && i ? 0 : 1;                              // la que le queda más cerca
      de(circulo(g), 1, .45, .9);
      viaja(PADRES[i][k], enPar(lugar.P[i], s1, f1, k), enGameto(g), 1, .05, .8);
    });
    // F1: las dos letras se juntan y aparece lo que se nota.
    lugar.F1.forEach((p, j) => {
      const t0 = j * .16;
      de(hueco(p, s1), 2, t0 + .5, t0 + .62, true);
      de(semilla(p, s1, F1[j].nota), 2, t0 + .55, t0 + .8);
      F1[j].par.forEach((al, k) => viaja(al, enGameto(lugar.gP[k]), enPar(p, s1, f1, k), 2, t0, t0 + .56));
    });
    // Cada uno de F1 puede dar cualquiera de sus dos letras.
    lugar.gF.forEach((par, j) => par.forEach((g, k) => {
      de(circulo(g), 3, .45, .9);
      viaja(F1[j].par[k], enPar(lugar.F1[j], s1, f1, k), enGameto(g), 3, .05, .8);
    }));
    // F2: a cada nieto le llega una letra de cada uno. Primero los más lejanos: así ninguna letra pasa sobre uno que ya está.
    const lejos = estrecha ? p => p.y * W + Math.abs(p.x - W / 2) : p => p.x * A.alto + Math.abs(p.y - (ht + (A.alto - ht - hb) / 2));
    const turno = lugar.F2.map((p, n) => n).sort((i, j) => lejos(lugar.F2[j]) - lejos(lugar.F2[i]));
    lugar.F2.forEach((p, n) => {
      const h = F2[n], t0 = turno.indexOf(n) * .046;
      de(hueco(p, s2), 4, t0 + .2, t0 + .24, true);
      de(semilla(p, s2, h.nota), 4, t0 + .21, t0 + .29);
      h.par.forEach((al, k) => {
        const quien = h.de[k] === 'arriba' ? 0 : 1;
        viaja(al, enGameto(lugar.gF[quien][F1[quien].par.indexOf(al)]), enPar(p, s2, f2, k), 4, t0, t0 + .22);
      });
    });
    // La cuenta de Mendel, con la misma barra de «Cruza tú».
    const total = MILES[0] + MILES[1], hbarra = Math.max(9, s2 * .19);
    const chica = barra.w * MILES[1] / total - 4, fb = Math.min(A.fm * 1.05, chica / 3.85), ico = Math.min(fb * 1.45, chica - fb * 2.75);
    let xb = barra.x;
    MILES.forEach((n, i) => {
      const w = barra.w * n / total, g = make('g', {}, svg), yb = barra.y + hbarra + 5;
      make('rect', { class: `mnd-parte--${i}`, x: xb, y: barra.y, width: w - (i ? 0 : 2), height: hbarra }, g);
      make('image', { href: `${IMG}${G.rasgos[i].img}.webp`, x: xb, y: yb, width: ico, height: ico }, g);
      texto(g, { class: 'mnd-gen__cuenta', x: xb + ico + 4, y: yb + ico * .5 + fb * .35, 'font-size': fb }, conComa(n));
      de(g, 5, .1, .7);
      xb += w;
    });
    pinta();
  }

  // El cuadro en el avance P.
  function pinta() {
    if (!cosas) return;
    cosas.fijas.forEach(c => { const v = suave(tramo(P - c.paso, c.a, c.b)); c.n.setAttribute('opacity', (c.va ? 1 - v : v).toFixed(2)); });
    cosas.viajes.forEach(v => {
      const q = P - v.paso, t = suave(tramo(q, v.a, v.b)), entre = c => v.desde[c] + (v.hasta[c] - v.desde[c]) * t;
      v.n.setAttribute('opacity', q > v.a ? 1 : 0);
      sitio(v.n, { x: entre('x'), y: entre('y'), f: entre('f') });
    });
  }
  function rotula() {
    textos.forEach((li, i) => li.classList.toggle('es-actual', i === meta - 1));
    if (cuenta) cuenta.textContent = `${meta} de ${PASOS}`;
    if (atras) atras.disabled = meta === 1;
    if (adelante) adelante.textContent = meta === PASOS ? 'Otra vez' : 'Siguiente';
  }
  // Va al paso n: hacia adelante se dibuja; hacia atrás, brinca.
  function ve(n) {
    fija = false;
    meta = clamp(n, 1, PASOS);
    if (meta < P || reducedMotion.matches) P = meta;
    rotula();
    pinta();
    schedule();
  }
  if (atras) atras.addEventListener('click', () => ve(meta - 1));
  if (adelante) adelante.addEventListener('click', () => ve(meta === PASOS ? 1 : meta + 1));

  pantalla.__pasos = {
    siguiente: () => { if (meta >= PASOS) return false; ve(meta + 1); return true; },
    anterior: () => { if (meta <= 1) return false; ve(meta - 1); return true; }
  };
  pantalla.__espejo = { estado: () => meta, aplica: n => { if (n >= 1 && n <= PASOS && n !== meta) ve(n); } };
  pantalla.addEventListener('tercial:diapositiva', evento => {
    const regreso = evento.detail && evento.detail.direccion < 0;
    fija = false;
    meta = regreso ? PASOS : 1;
    P = regreso || reducedMotion.matches ? meta : 0;
    rotula();
    arma();
    schedule();
  });
  pantalla.addEventListener('tercial:sale', () => { P = meta; setTimeout(arma, 60); });
  if (window.ResizeObserver) {
    // Rearmar cambia el alto de la figura: va en el cuadro que sigue, para no disparar otra vez al observador en éste.
    let pendiente = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() => {
        const tele = enTele() && pantalla.classList.contains('es-proyectada'), ancho = svg.getBoundingClientRect().width;
        if (ancho && medida !== (tele ? 'tele800' : 'lectura' + Math.round(ancho))) arma();
      });
    }).observe(svg.closest('figure'));
  }

  svg.__mnd = {
    congela(p) { fija = true; P = clamp(p, 0, PASOS); meta = Math.max(1, Math.ceil(P)); rotula(); pinta(); return P; },
    suelta() { fija = false; schedule(); },
    avance: () => P, paso: () => meta, ve
  };
  rotula();
  arma();
  return {
    // Si la flecha va más rápido que el dibujo, la escena se apura para alcanzarla.
    update(dt) {
      if (fija || P >= meta) return;
      const k = Math.min(PASOS - 1, Math.floor(P));
      P = Math.min(meta, P + dt / DURA[k] * (meta - P > 1 ? 3 : 1));
      pinta();
    },
    still() { fija = false; P = meta; pinta(); },
    quieta: () => fija || P >= meta
  };
}

/* ---------------- Reloj compartido ---------------- */
const scenes = [];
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
  if (!scenes.some(scene => scene.visible && !scene.quieta())) { previous = 0; return; }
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
document.querySelectorAll('[data-escena-mnd]').forEach(svg => scenes.push({ svg, visible: false, ...escenaGeneraciones(svg) }));
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.find(candidate => candidate.svg === entry.target);
      if (scene) scene.visible = entry.isIntersecting;
    }
    schedule();
  }, { threshold: .1 });
  scenes.forEach(scene => observer.observe(scene.svg));
} else scenes.forEach(scene => { scene.visible = true; });
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreference);
else reducedMotion.addListener(applyPreference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else schedule(); });
window.addEventListener('pagehide', stop);
window.addEventListener('pageshow', schedule);
applyPreference();

// Para las pruebas: la misma genética y la misma mesa que usa la página.
window.__mendel = { GENES, SEMILLAS, lee, pares, cruza, cruzaDos, fenotipos, genotipos, gametosDe, F2, mesa: mesas[0] };
