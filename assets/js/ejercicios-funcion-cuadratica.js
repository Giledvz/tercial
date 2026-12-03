/*
 * ejercicios-funcion-cuadratica.js — generadores de la semana 10 (Matemáticas): la función
 * cuadrática, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Cuatro generadores, con tres niveles cada uno:
 *
 *   cq-vertice   el vértice (x_v = −b/2a, y_v = f(x_v)), el eje de simetría, la ordenada al origen
 *                y el vértice de a(x − h)² + k. Nivel 1: a = 1; nivel 2: a = −1, 2 o −2, y la forma
 *                a(x − h)² + k; nivel 3: a hasta ±3 y la regla escrita en otro orden. Los errores:
 *                el signo de −b o de 2a, olvidar el 2 de 2a, tomar c como la altura del vértice,
 *                (−3)² como −9, las coordenadas al revés, el eje escrito como y = k, el signo de h
 *                y el de k, y confundir la ordenada al origen con el vértice o con b.
 *   cq-cortes    dónde corta el eje x (factorizando, con factor común y, en el nivel 3, con a ≠ 1 y
 *                una raíz fraccionaria) y cuántas veces, con el discriminante. Los errores: no
 *                cambiar el signo de los factores, cambiarlo sólo en uno, tomar el eje por un corte,
 *                dividir entre x y perder x = 0, no dividir entre a, dividir entre 2 y no entre 2a,
 *                −4ac con el signo al revés, (−b)² negativo, olvidar el 4 o el cuadrado de b, y
 *                leer mal un discriminante 0 o negativo.
 *   cq-abre      hacia dónde abre y si tiene mínimo o máximo, el rango y cuál parábola es la más
 *                cerrada o la más abierta. Los errores: mirar el signo de c o del primer número,
 *                cambiar mínimo por máximo, usar la x del vértice o c para el rango, la
 *                desigualdad al revés, el signo de y_v, confundir el rango con el dominio, creer
 *                que el signo de a la abre o la cierra y que c la abre.
 *   cq-maximo    problemas: el costo mínimo y la ganancia máxima con la regla dada, dos números con
 *                suma fija, un terreno con malla en sus cuatro lados, un corral junto a una barda y
 *                el precio que da el mayor ingreso. Los errores: contestar la x en vez del valor (o
 *                al revés), olvidar el 2 de 2a, el signo de −b, tomar c como el extremo, multiplicar
 *                la suma por la mitad, tratar el corral junto a la barda como un cuadrado o restar
 *                una sola x, poner la malla de un terreno en tres lados y dar el aumento en vez del
 *                precio.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro
 * opciones, una correcta, y cada falsa es un error real con su explicación. meta.datos guarda los
 * números del ejercicio para comprobarlo con un script aparte. Toda la aritmética es exacta
 * (enteros y fracciones) y los números se hacen de cabeza. Ninguno repite un ejemplo resuelto de
 * la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA, que se llena cuando la
 * tarea exista).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = ' ';

  /* ---------- Aritmética exacta ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function fr(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x; do { x = rint(a, b); } while (x === 0); return x; }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
  function signo() { return coin() ? 1 : -1; }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- Escritura ---------- */
  function num(n) { return n < 0 ? MIN + (-n) : String(n); }
  function par(n) { return n < 0 ? '(' + MIN + (-n) + ')' : String(n); }
  // «+ 3» o «− 3», para escribir después de otro término.
  function mas(n) { return n < 0 ? MIN + ' ' + (-n) : '+ ' + n; }
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  // Un entero o una fracción apilada, con el signo afuera.
  function fraccion(f) {
    if (f.d === 1) return num(f.n);
    return (f.n < 0 ? MIN : '') + apilada(Math.abs(f.n), f.d);
  }
  function miles(n) { return (n < 0 ? MIN : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dinero(n) { return '$' + miles(n); }
  function punto(x, y) { return '(' + num(x) + ', ' + num(y) + ')'; }
  // Términos [coeficiente, grado] en el orden en que se escriben; los ceros no se escriben.
  function poli(terminos) {
    var s = '';
    terminos.forEach(function (t) {
      var c = t[0], g = t[1];
      if (c === 0) return;
      var abs = Math.abs(c);
      var cuerpo = g === 0 ? String(abs) : (abs === 1 ? '' : abs) + 'x' + (g === 2 ? '²' : '');
      if (s === '') s = (c < 0 ? MIN : '') + cuerpo;
      else s += (c < 0 ? ' ' + MIN + ' ' : ' + ') + cuerpo;
    });
    return s || '0';
  }
  function regla(a, b, c) { return poli([[a, 2], [b, 1], [c, 0]]); }
  var XV = 'x<sub>v</sub>', YV = 'y<sub>v</sub>';
  // El −b y el 2a de la fórmula del eje, como se escriben en el pizarrón: «−(−6)» y «2(1)».
  function menosB(b) { return b < 0 ? MIN + '(' + num(b) + ')' : MIN + b; }
  function dosA(a) { return '2(' + num(a) + ')'; }
  function cuentaXv(a, b) { return XV + ' = ' + apilada(menosB(b), dosA(a)) + ' = ' + fraccion(fr(-b, 2 * a)); }
  // f(x) con sus paréntesis («(3)² − 6(3) + 5»), los valores de cada término («9 − 18 + 5») y el resultado.
  function evalua(a, b, c, x) {
    var sust = '', partes = [];
    [[a, 2], [b, 1], [c, 0]].forEach(function (t) {
      var co = t[0], g = t[1];
      if (co === 0) return;
      var abs = Math.abs(co);
      var cuerpo = g === 0 ? String(abs) : (abs === 1 ? '' : abs) + '(' + num(x) + ')' + (g === 2 ? '²' : '');
      sust += sust === '' ? (co < 0 ? MIN : '') + cuerpo : (co < 0 ? ' ' + MIN + ' ' : ' + ') + cuerpo;
      partes.push(g === 2 ? co * x * x : g === 1 ? co * x : co);
    });
    var suma = partes.map(function (w, i) { return i === 0 ? num(w) : mas(w); }).join(' ');
    return { sust: sust, suma: suma, valor: a * x * x + b * x + c };
  }
  function claveQ(a, b, c) { return 'q:' + a + ',' + b + ',' + c; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valor(n) { return { k: 'n:' + n, h: num(n) }; }
  function precio(n) { return { k: 'n:' + n, h: dinero(n) }; }
  function area(n) { return { k: 'n:' + n, h: miles(n) + NB + 'm²' }; }
  function pt(x, y) { return { k: 'pt:' + x + ',' + y, h: punto(x, y) }; }
  function eje(h) { return { k: 'eje:x:' + h, h: 'x = ' + num(h) }; }
  function ejeY(k) { return { k: 'eje:y:' + k, h: 'y = ' + num(k) }; }
  function rGe(k) { return { k: 'r:ge:' + k, h: 'y ≥ ' + num(k) }; }
  function rLe(k) { return { k: 'r:le:' + k, h: 'y ≤ ' + num(k) }; }
  var RTODOS = { k: 'r:all', h: 'Todos los reales' };
  // Los cortes con el eje x: fracciones (o enteros) en orden; uno solo o ninguno también.
  function raices(lista) {
    var fs = [], vistas = {};
    lista.forEach(function (r) {
      var f = typeof r === 'number' ? fr(r, 1) : fr(r.n, r.d);
      if (!vistas[f.n + '/' + f.d]) { vistas[f.n + '/' + f.d] = true; fs.push(f); }
    });
    fs.sort(function (p, q) { return p.n / p.d - q.n / q.d; });
    if (!fs.length) return { k: 'rz:ninguno', h: 'No corta el eje x' };
    var k = 'rz:' + fs.map(function (f) { return f.n + '/' + f.d; }).join(',');
    if (fs.length === 1) return { k: k, h: 'Sólo en x = ' + fraccion(fs[0]) };
    return { k: k, h: 'x = ' + fraccion(fs[0]) + ' y x = ' + fraccion(fs[1]) };
  }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/funcion-cuadratica.html (la escena, las
     reglas, la tabla del rango, las figuras del discriminante y de «Compara», sus trampas y los
     dos ejemplos). EN_LA_TAREA: las claves de la tarea del cuaderno
     (examenes-pdf/tarea-funcion-cuadratica.html), sacadas de sus datos.
     Claves: 'q:a,b,c' para f(x) = ax² + bx + c, 'vf:a,h,k' para a(x − h)² + k, 'barda:M' para el
     corral con M metros de malla, 'cerca:P', 'suma:S' e 'ingreso:p0,q0,d' para los problemas. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    'q:1,-2,-3', 'vf:1,1,-4',                       // la escena y las reglas: x² − 2x − 3 = (x − 1)² − 4
    'q:1,0,0', 'q:2,0,0', 'q:-1,0,0', 'q:1,0,2', 'q:1,0,-3',   // la escena: x², 2x², −x², x² + 2, x² − 3
    'vf:2,3,1', 'q:2,-12,19', 'vf:1,-2,-5', 'q:1,4,-1',        // la forma de vértice: 2(x − 3)² + 1 y (x + 2)² − 5
    'q:1,-2,1', 'q:1,-2,3',                         // el discriminante: x² − 2x + 1 y x² − 2x + 3
    'q:-1,-2,3',                                    // la tabla del rango: −x² − 2x + 3
    'q:3,0,0', 'q:1,0,-2', 'q:-1,0,9', 'q:-1,0,5',  // «Compara»: 3x², x² − 2 y la trampa −x² + 9, 5 − x²
    'q:-1,4,5',                                     // ejemplo 1: −x² + 4x + 5
    'barda:40', 'q:-2,40,0'                         // ejemplo 2: el corral con 40 m de malla
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // las cuadráticas ax² + bx + c (162)
    'q:2,-3,7', 'q:-1,5,3', 'q:4,1,0', 'q:-3,-2,6', 'q:1,-9,-4', 'q:-5,0,8', 'q:7,0,-10', 'q:-3,0,8',
    'q:1,0,-15', 'q:-1,10,0', 'q:3,-7,-1', 'q:-2,3,10', 'q:1,-5,-2', 'q:3,-12,7', 'q:-1,-12,-32', 'q:4,0,1',
    'q:-1,0,-6', 'q:1,0,-8', 'q:-3,0,7', 'q:-1,0,10', 'q:5,0,0', 'q:-6,0,0', 'q:-1,0,-5', 'q:1,-6,10',
    'q:1,4,12', 'q:1,-8,11', 'q:1,10,20', 'q:1,-2,6', 'q:1,6,-3', 'q:-1,6,-4', 'q:-1,-4,3', 'q:-1,8,-10',
    'q:2,-8,3', 'q:-2,-12,-7', 'q:3,6,1', 'q:-3,12,-5', 'q:3,0,-11', 'q:1,-3,1', 'q:1,5,2', 'q:-1,1,1',
    'q:-2,4,5', 'q:1,-10,22', 'q:-2,-4,4', 'q:1,-4,6', 'q:1,6,-2', 'q:1,-10,3', 'q:-1,2,5', 'q:-1,-8,-1',
    'q:2,4,9', 'q:-3,6,-4', 'q:1,-7,2', 'q:2,-5,1', 'q:3,2,-7', 'q:2,5,0', 'q:1,-6,11', 'q:-1,5,-3',
    'q:1,-6,1', 'q:1,8,6', 'q:-1,6,4', 'q:2,8,5', 'q:1,-3,2', 'q:-1,3,-2', 'q:1,1,-6', 'q:-1,-1,6',
    'q:1,-5,-6', 'q:-1,5,6', 'q:1,3,-4', 'q:-1,-3,4', 'q:1,11,30', 'q:-1,-11,-30', 'q:1,-10,24', 'q:-1,10,-24',
    'q:1,7,-8', 'q:-1,-7,8', 'q:1,-1,-56', 'q:-1,1,56', 'q:1,-12,35', 'q:-1,12,-35', 'q:2,-9,0', 'q:3,8,0',
    'q:9,0,-4', 'q:-1,6,7', 'q:1,-6,-7', 'q:-1,-14,-45', 'q:1,14,45', 'q:2,-22,48', 'q:1,-11,24',
    'q:-1,11,-24', 'q:3,3,-6', 'q:1,1,-2', 'q:-1,-1,2', 'q:2,3,-2', 'q:3,-7,-6', 'q:2,-7,3', 'q:4,-28,49',
    'q:1,2,4', 'q:-1,-2,-4', 'q:1,5,1', 'q:-1,-5,-1', 'q:1,3,5', 'q:-1,-3,-5', 'q:36,-12,1', 'q:1,-6,13',
    'q:-1,6,-13', 'q:1,-7,3', 'q:-1,7,-3', 'q:-1,2,-9', 'q:1,-2,9', 'q:16,-8,1', 'q:2,3,-5', 'q:2,1,1',
    'q:-1,4,2', 'q:1,-4,-2', 'q:3,-4,2', 'q:25,20,4', 'q:3,0,5', 'q:-9,6,-1', 'q:7,-3,0', 'q:49,-14,1',
    'q:-3,5,-3', 'q:2,0,-9', 'q:4,4,5', 'q:-2,-5,1', 'q:1,-28,196', 'q:-1,28,-196', 'q:-1,-4,-5', 'q:1,-8,19',
    'q:-3,-30,-73', 'q:-5,0,3', 'q:2,-12,12', 'q:-1,-6,-2', 'q:1,0,11', 'q:-1,4,6', 'q:1,-10,18', 'q:1,8,13',
    'q:-2,4,3', 'q:2,12,13', 'q:3,-18,25', 'q:-5,-10,1', 'q:-1,-3,1', 'q:1,-1,1', 'q:1,-4,13', 'q:1,6,5',
    'q:-1,6,-8', 'q:1,-4,4', 'q:-2,-4,-3', 'q:1,8,5', 'q:3,-12,4', 'q:-1,6,-3', 'q:-2,8,-1', 'q:1,-8,17',
    'q:1,2,5', 'q:2,16,31', 'q:-2,5,6', 'q:-2,60,0', 'q:-1,32,0', 'q:-1,34,0', 'q:1,-12,0', 'q:1,-16,90',
    'q:-1,30,-125', 'q:-4,32,960', 'q:-10,100,12000',
    // las de forma de vértice a(x − h)² + k (18)
    'vf:3,2,-5', 'vf:-1,-6,4', 'vf:1,5,-3', 'vf:-2,-1,6', 'vf:1,3,-8', 'vf:1,-4,-10', 'vf:-1,3,13',
    'vf:2,-2,-3', 'vf:-1,-2,-1', 'vf:1,4,3', 'vf:-3,-5,2', 'vf:2,3,-6', 'vf:1,-3,-4', 'vf:-1,3,1', 'vf:1,2,0',
    'vf:-2,-1,-1', 'vf:1,4,1', 'vf:2,-4,-1',
    // los problemas (4)
    'barda:60', 'cerca:64', 'suma:34', 'ingreso:12,80,4'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });

  /* ---------- Ensamble ---------- */
  // La correcta y tres falsas distintas: las «fijas» entran siempre, las «otras» se eligen al azar
  // y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro opciones.
  function armar(enunciado, correcta, grupos, meta) {
    var vistas = {}, elegidas = [];
    vistas[correcta.k] = true;
    function toma(c) {
      if (elegidas.length < 3 && c && c.val && !vistas[c.val.k]) { vistas[c.val.k] = true; elegidas.push(c); }
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3) return null;
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) {
      return { val: c.val, ok: false, err: c.err };
    }));
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }

  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (e && !e.meta.datos.claves.some(function (k) { return EN_LA_LECCION[k] || EN_LA_TAREA[k]; })) return e;
      }
      return e;
    };
  }

  /* ================= cq-vertice ================= */
  function armaVertice(nivel) {
    var tipo = azar(nivel === 1 ? ['vertice', 'vertice', 'vertice', 'eje', 'ordenada']
      : nivel === 2 ? ['vertice', 'vertice', 'eje', 'forma']
      : ['vertice', 'desorden', 'eje', 'forma']);
    if (tipo === 'forma') return armaForma(nivel);
    if (tipo === 'ordenada') return armaOrdenada();
    var a = nivel === 1 ? 1 : nivel === 2 ? azar([-1, -1, 2, -2]) : azar([-1, 2, -2, 3, -3]);
    var h = nz(nivel === 1 ? -5 : -4, nivel === 1 ? 5 : 4);
    var k = rint(nivel === 3 ? -12 : -9, nivel === 3 ? 12 : 9);
    var b = -2 * a * h, c = a * h * h + k;
    if (Math.abs(c) > (nivel === 1 ? 20 : nivel === 2 ? 30 : 40)) return null;
    var orden = tipo === 'desorden'
      ? azar([[[c, 0], [b, 1], [a, 2]], [[b, 1], [a, 2], [c, 0]], [[c, 0], [a, 2], [b, 1]]])
      : [[a, 2], [b, 1], [c, 0]];
    if (tipo === 'desorden' && c === 0) return null;
    var f = function (x) { return a * x * x + b * x + c; };
    var ev = evalua(a, b, c, h);
    var enunciado = 'f(x) = ' + poli(orden);
    var lee = 'a = ' + num(a) + ', b = ' + num(b) + ', c = ' + num(c) + (tipo === 'desorden' ? ': a es el número de x², aunque no vaya primero.' : '.');
    var pasoX = cuentaXv(a, b) + '.';
    var pasoY = YV + ' = f(' + num(h) + ') = ' + ev.suma + ' = ' + num(k) + '.';
    var signos = 'Cuida los signos: −b = ' + num(-b) + ' y 2a = ' + num(2 * a) + '. ';
    var datos = { tipo: 'vertice', subtipo: tipo, coef: [a, b, c], h: h, k: k, orden: orden, claves: [claveQ(a, b, c)] };

    if (tipo === 'eje') {
      var otrasE = [
        { val: eje(2 * h), err: 'Falta el 2 de abajo: se divide entre 2a = ' + num(2 * a) + '. ' + pasoX },
        { val: ejeY(k), err: 'El eje de simetría es vertical: pasa por el vértice ' + punto(h, k) + ' y es x = ' + num(h) + '.' }
      ];
      if (k !== h && k !== -h && k !== 2 * h) otrasE.push({ val: eje(k), err: num(k) + ' es la altura del vértice. El eje usa su x: x = ' + num(h) + '.' });
      datos.correcta = 'eje:x:' + h;
      return armar(enunciado, eje(h), { fijas: [{ val: eje(-h), err: signos + pasoX }], otras: otrasE }, {
        tema: 'El eje', ask: 'Eje de simetría de', pasos: [lee, pasoX, 'El eje es la recta vertical <b>x = ' + num(h) + '</b>.'], datos: datos
      });
    }

    // Cada error: el punto que da y por qué. Uno que se aleja demasiado no es creíble.
    function falsa(x, y, err) { return Math.abs(y) <= 80 ? { val: pt(x, y), err: err } : null; }
    var fijas = [], otras = [], respaldo = [];
    if (h < 0) fijas.push(falsa(h, -a * h * h + b * h + c, '(' + num(h) + ')² = ' + h * h + ': un negativo al cuadrado da positivo. ' + pasoY));
    otras.push(falsa(-h, f(-h), signos + pasoX));
    otras.push(falsa(2 * h, f(2 * h), 'Falta el 2 de abajo: se divide entre 2a = ' + num(2 * a) + '. ' + pasoX));
    otras.push(falsa(h, c, 'c es la ordenada al origen, f(0) = ' + num(c) + '. La altura del vértice es f(' + num(h) + ') = ' + num(k) + '.'));
    respaldo.push(falsa(k, h, 'Primero va la x: el vértice es (' + XV + ', ' + YV + ') = ' + punto(h, k) + '.'));
    respaldo.push(falsa(h, -k, 'Cuida el signo al sumar: ' + pasoY));
    datos.correcta = 'pt:' + h + ',' + k;
    return armar(enunciado, pt(h, k), {
      fijas: fijas.filter(Boolean), otras: otras.filter(Boolean), respaldo: respaldo.filter(Boolean)
    }, { tema: 'El vértice', ask: 'Vértice de', pasos: [lee, pasoX, pasoY + ' Vértice: <b>' + punto(h, k) + '</b>.'], datos: datos });
  }

  // La forma a(x − h)² + k: el vértice se lee sin cuentas.
  function armaForma(nivel) {
    var a = azar(nivel === 2 ? [1, 1, -1, 2] : [1, -1, 2, -2, 3]);
    var h = nz(-6, 6), k = nz(-9, 9);
    var b = -2 * a * h, c = a * h * h + k;
    var escrita = (a === 1 ? '' : a === -1 ? MIN : num(a)) + '(x ' + mas(-h) + ')² ' + mas(k);
    var leeH = h < 0 ? 'x ' + mas(-h) + ' es x − ' + par(h) + ', así que h = ' + num(h) + '.' : 'En x − ' + h + ', h = ' + h + '.';
    var fijas = [{ val: pt(-h, k), err: 'El número del paréntesis sale con el signo contrario. ' + leeH }];
    var otras = [
      { val: pt(k, h), err: 'Primero va la x: el vértice es (h, k) = ' + punto(h, k) + '.' },
      { val: pt(h, -k), err: 'k va con su signo: ' + mas(k) + ' da k = ' + num(k) + '.' },
      { val: pt(-h, -k), err: 'Sólo h sale con el signo contrario; k va como está: el vértice es ' + punto(h, k) + '.' }
    ];
    var pasos = ['Compara con a(x − h)² + k. ' + leeH, 'k es el número de afuera: k = ' + num(k) + '.', 'Vértice: <b>' + punto(h, k) + '</b>.'];
    return armar('f(x) = ' + escrita, pt(h, k), { fijas: fijas, otras: otras }, {
      tema: 'El vértice', ask: 'Vértice de', pasos: pasos,
      datos: { tipo: 'vertice', subtipo: 'forma', a: a, h: h, k: k, coef: [a, b, c], correcta: 'pt:' + h + ',' + k,
        claves: ['vf:' + a + ',' + h + ',' + k, claveQ(a, b, c)] }
    });
  }

  // La ordenada al origen: f(0) = c.
  function armaOrdenada() {
    var a = azar([1, 1, -1, 2]), b = nz(-8, 8), c = nz(-12, 12);
    if (Math.abs(b) === Math.abs(c)) return null;
    var otras = [
      { val: pt(c, 0), err: 'La ordenada al origen está sobre el eje y, donde x = 0: es ' + punto(0, c) + '.' },
      { val: pt(0, -c), err: 'c va con su signo: f(0) = ' + num(c) + '.' },
      { val: pt(0, b), err: 'Con x = 0, ' + poli([[b, 1]]) + ' vale 0: sólo queda c = ' + num(c) + '.' }
    ];
    if (b % (2 * a) === 0) {
      var h = -b / (2 * a), k = a * h * h + b * h + c;
      if (h !== 0 && Math.abs(k) <= 40) otras.push({ val: pt(h, k), err: 'Ése es el vértice. La ordenada al origen es f(0) = ' + num(c) + '.' });
    }
    var pasos = ['La ordenada al origen es f(0): con x = 0, ' + poli([[a, 2]]) + ' y ' + poli([[b, 1]]) + ' valen 0.', 'f(0) = ' + num(c) + ': <b>' + punto(0, c) + '</b>.'];
    return armar('f(x) = ' + regla(a, b, c), pt(0, c), { otras: otras }, {
      tema: 'La ordenada al origen', ask: 'Ordenada al origen de', pasos: pasos,
      datos: { tipo: 'vertice', subtipo: 'ordenada', coef: [a, b, c], correcta: 'pt:0,' + c, claves: [claveQ(a, b, c)] }
    });
  }

  /* ================= cq-cortes ================= */
  function factor(r) { return '(x ' + mas(-r) + ')'; }
  function conteo(D) { return D > 0 ? 'dos cortes' : D === 0 ? 'un corte' : 'ningún corte'; }

  function armaCortes(nivel) {
    var tipo = azar(nivel === 1 ? ['factoriza', 'factoriza', 'cuantos']
      : nivel === 2 ? ['factoriza', 'comun', 'cuantos', 'cuantos']
      : ['fraccion', 'fraccion', 'cuantos', 'menos']);
    if (tipo === 'cuantos') return armaCuantos(nivel);
    if (tipo === 'comun') return armaComun();
    if (tipo === 'fraccion') return armaFraccion();
    var r1, r2;
    do { r1 = nz(-7, 7); r2 = nz(-7, 7); } while (r1 === r2 || r1 === -r2);
    if (r1 > r2) { var t = r1; r1 = r2; r2 = t; }
    var s = tipo === 'menos' ? -1 : 1;              // nivel 3: −x² + bx + c = −(x − r1)(x − r2)
    var a = s, b = -s * (r1 + r2), c = s * r1 * r2;
    if (Math.abs(b) > (nivel === 1 ? 10 : 12) || Math.abs(c) > (nivel === 1 ? 30 : 40)) return null;
    var facs = factor(r1) + factor(r2);
    var otras = [
      { val: raices([-r1, -r2]), err: 'Cada factor da su x con el signo cambiado: ' + facs + ' = 0 da x = ' + num(r1) + ' y x = ' + num(r2) + '.' },
      { val: raices([r1, -r2]), err: 'En x ' + mas(-r2) + ' = 0, la x sale con el signo cambiado: x = ' + num(r2) + '.' },
      { val: raices([-r1, r2]), err: 'En x ' + mas(-r1) + ' = 0, la x sale con el signo cambiado: x = ' + num(r1) + '.' }
    ];
    var eh = (r1 + r2) / 2;
    if (Number.isInteger(eh) && eh !== 0) {
      otras.push({ val: raices([eh]), err: 'x = ' + num(eh) + ' es el eje de simetría. Los cortes están a la misma distancia de él, uno de cada lado.' });
    }
    var D = b * b - 4 * a * c;
    if (b * b + 4 * a * c < 0) {
      otras.push({ val: raices([]), err: 'b² − 4ac = ' + b * b + ' ' + mas(-4 * a * c) + ' = ' + D + ': positivo, corta dos veces. Cuida el signo de −4ac.' });
    }
    var pasos = tipo === 'menos'
      ? ['Multiplica todo por −1: ' + regla(1, -b, -c) + ' = 0.',
         'Dos números que multiplicados den ' + num(-c) + ' y sumados den ' + num(-b) + ': ' + num(-r1) + ' y ' + num(-r2) + '. Queda ' + facs + ' = 0.',
         'Cada factor da una: <b>x = ' + num(r1) + ' y x = ' + num(r2) + '</b>.']
      : ['Dos números que multiplicados den ' + num(c) + ' y sumados den ' + num(b) + ': ' + num(-r1) + ' y ' + num(-r2) + '.',
         facs + ' = 0, así que <b>x = ' + num(r1) + ' y x = ' + num(r2) + '</b>.'];
    return armar('f(x) = ' + regla(a, b, c), raices([r1, r2]), { otras: otras }, {
      tema: 'Los cortes', ask: 'Cortes con el eje x de', pasos: pasos,
      datos: { tipo: 'cortes', subtipo: tipo, coef: [a, b, c], raices: [[r1, 1], [r2, 1]], claves: [claveQ(a, b, c)] }
    });
  }

  // Sin número solo: ax² + bx = ax(x − r). Una raíz siempre es 0.
  function armaComun() {
    var a = azar([1, 1, 2, 3, -1]), r = nz(-6, 6), b = -a * r;
    var fuera = a === 1 ? 'x' : a === -1 ? MIN + 'x' : a + 'x';
    var facs = fuera + factor(r);
    var otras = [
      { val: raices([r]), err: 'No dividas entre x: se pierde x = 0. Saca factor común: ' + facs + ' = 0.' },
      { val: raices([0, -r]), err: 'En x ' + mas(-r) + ' = 0, la x sale con el signo cambiado: x = ' + num(r) + '.' },
      { val: raices([0]), err: 'Cada factor da una: x = 0 y también x = ' + num(r) + '.' }
    ];
    if (Math.abs(a) !== 1) otras.push({ val: raices([0, -b]), err: 'Saca también el ' + a + ' de factor común: ' + facs + ' = 0 da x = ' + num(r) + '.' });
    var pasos = ['Saca factor común: ' + facs + ' = 0.', 'Cada factor da una: <b>x = 0 y x = ' + num(r) + '</b>.'];
    var lo = Math.min(0, r), hi = Math.max(0, r);
    return armar('f(x) = ' + regla(a, b, 0), raices([0, r]), { otras: otras }, {
      tema: 'Los cortes', ask: 'Cortes con el eje x de', pasos: pasos,
      datos: { tipo: 'cortes', subtipo: 'comun', coef: [a, b, 0], raices: [[lo, 1], [hi, 1]], claves: [claveQ(a, b, 0)] }
    });
  }

  // Nivel 3: (px − q)(x − r) = 0, con una raíz fraccionaria; con la fórmula general.
  function armaFraccion() {
    var p = azar([2, 3]), q, r;
    do { q = nz(-5, 5); } while (gcd(q, p) !== 1);
    r = nz(-5, 5);
    var a = p, b = -(p * r + q), c = q * r;
    if (Math.abs(b) > 16) return null;
    var D = b * b - 4 * a * c, s = Math.sqrt(D);
    if (!Number.isInteger(s) || s === 0 || D > 121) return null;
    var x1 = fr(-b - s, 2 * a), x2 = fr(-b + s, 2 * a);
    var correcta = raices([x1, x2]);
    var facP = '(' + p + 'x ' + mas(-q) + ')';
    var otras = [
      { val: raices([fr(-q, p), -r]), err: 'Cada factor da su x con el signo cambiado: ' + facP + factor(r) + ' = 0.' },
      { val: raices([q, r]), err: p + 'x ' + mas(-q) + ' = 0 da ' + p + 'x = ' + num(q) + ': falta dividir entre ' + p + ', x = ' + fraccion(fr(q, p)) + '.' },
      { val: raices([q, p * r]), err: 'La raya abarca todo, y abajo va 2a = ' + 2 * a + ', no 2: x = ' + apilada(num(-b) + ' ± ' + s, 2 * a) + '.' }
    ];
    var pasos = ['b² − 4ac = ' + par(b) + '² − 4(' + a + ')(' + num(c) + ') = ' + D + ', y √' + D + ' = ' + s + '.',
      'x = ' + apilada(num(-b) + ' ± ' + s, 2 * a) + ': <b>' + correcta.h + '</b>.'];
    return armar('f(x) = ' + regla(a, b, c), correcta, { otras: otras }, {
      tema: 'Los cortes', ask: 'Cortes con el eje x de', pasos: pasos,
      datos: { tipo: 'cortes', subtipo: 'fraccion', coef: [a, b, c], raices: [[x1.n, x1.d], [x2.n, x2.d]], claves: [claveQ(a, b, c)] }
    });
  }

  // ¿Cuántas veces corta el eje x? El discriminante, sin resolver.
  function armaCuantos(nivel) {
    var caso = azar(['dos', 'uno', 'ninguno']);
    var a = nivel === 1 ? 1 : nivel === 2 ? azar([1, -1, 2, -2]) : azar([1, -1, 2, -2, 3, -3]);
    var b, c;
    if (caso === 'uno') { var h = nz(-5, 5); b = -2 * a * h; c = a * h * h; }   // a(x − h)²: toca el eje en el vértice
    else {
      b = rint(-8, 8); c = nz(-9, 9);
      var D0 = b * b - 4 * a * c;
      if ((caso === 'dos' && D0 <= 0) || (caso === 'ninguno' && D0 >= 0)) return null;
    }
    var D = b * b - 4 * a * c;
    if (b * b > 64 || Math.abs(4 * a * c) > 100) return null;
    function op(Dx) { return { k: 'disc:' + Dx + ':' + conteo(Dx), h: 'b² − 4ac = ' + num(Dx) + ': ' + conteo(Dx) }; }
    var cuenta = par(b) + '² − 4(' + num(a) + ')(' + num(c) + ') = ' + b * b + ' ' + mas(-4 * a * c) + ' = ' + num(D);
    var otras = [
      { val: op(b * b + 4 * a * c), err: 'Cuida el signo de −4ac: −4(' + num(a) + ')(' + num(c) + ') = ' + num(-4 * a * c) + '.' },
      { val: op(b * b - a * c), err: 'Falta el 4: es b² − 4ac = ' + cuenta + '.' }
    ];
    if (b < 0) otras.push({ val: op(-b * b - 4 * a * c), err: par(b) + '² = ' + b * b + ': un negativo al cuadrado da positivo.' });
    if (b !== 0 && b !== 1) otras.push({ val: op(b - 4 * a * c), err: 'b va al cuadrado: ' + par(b) + '² = ' + b * b + '.' });
    var fijas = [];
    if (D === 0) fijas.push({ val: { k: 'disc:0:ningún corte', h: 'b² − 4ac = 0: ningún corte' }, err: 'Con 0 sale una sola x: el vértice toca el eje. Es un corte.' });
    if (D < 0 && coin()) fijas.push({ val: { k: 'disc:' + D + ':dos cortes', h: 'b² − 4ac = ' + num(D) + ': dos cortes' }, err: 'Negativo quiere decir que no hay raíz: la parábola no llega al eje.' });
    var pasos = ['a = ' + num(a) + ', b = ' + num(b) + ', c = ' + num(c) + '.', 'b² − 4ac = ' + cuenta + '.',
      D > 0 ? 'Positivo: <b>corta el eje x dos veces</b>.' : D === 0 ? 'Cero: <b>lo toca una vez</b>, en el vértice.' : 'Negativo: <b>no corta el eje x</b>.'];
    return armar('f(x) = ' + regla(a, b, c), op(D), { fijas: fijas, otras: otras }, {
      tema: 'El discriminante', ask: 'Discriminante y cortes de', pasos: pasos,
      datos: { tipo: 'cortes', subtipo: 'cuantos', coef: [a, b, c], D: D, claves: [claveQ(a, b, c)] }
    });
  }

  /* ================= cq-abre ================= */
  var ARRIBA_MIN = { k: 'ab:arriba:min', h: 'Hacia arriba; tiene un mínimo' };
  var ABAJO_MAX = { k: 'ab:abajo:max', h: 'Hacia abajo; tiene un máximo' };
  var ARRIBA_MAX = { k: 'ab:arriba:max', h: 'Hacia arriba; tiene un máximo' };
  var ABAJO_MIN = { k: 'ab:abajo:min', h: 'Hacia abajo; tiene un mínimo' };

  function armaAbre(nivel) {
    var tipo = azar(nivel === 1 ? ['abre', 'abre', 'rango'] : nivel === 2 ? ['abre', 'rango', 'rango', 'cerrada'] : ['rango', 'rango', 'cerrada', 'abre']);
    if (tipo === 'rango') return armaRango(nivel);
    if (tipo === 'cerrada') return armaCerrada();
    var a = signo() * azar([1, 1, 2, 3]), b = rint(-8, 8), c = nz(-9, 9);
    if (coin(0.65) && c * a > 0) c = -c;            // la trampa: c con el signo contrario al de a
    var orden = nivel >= 2 && coin(0.6)
      ? azar([[[c, 0], [b, 1], [a, 2]], [[b, 1], [a, 2], [c, 0]], [[c, 0], [a, 2], [b, 1]]])
      : [[a, 2], [b, 1], [c, 0]];
    var escritos = orden.filter(function (t) { return t[0] !== 0; });
    var primero = escritos[0][1] !== 2;              // ¿x² no va primero?
    var arriba = a > 0;
    var porSigno = 'Lo dice el signo de a, el número de x²: a = ' + num(a) + (arriba ? ' es positivo.' : ' es negativo.') +
      (primero ? ' No importa el signo del primer número.' : c * a < 0 ? ' No importa el signo de c.' : '');
    var otras = [
      { val: arriba ? ABAJO_MAX : ARRIBA_MIN, err: porSigno + ' Abre hacia ' + (arriba ? 'arriba.' : 'abajo.') },
      { val: arriba ? ARRIBA_MAX : ABAJO_MIN, err: 'Si abre hacia ' + (arriba ? 'arriba, el vértice es su punto más bajo: un mínimo.' : 'abajo, el vértice es su punto más alto: un máximo.') },
      { val: arriba ? ABAJO_MIN : ARRIBA_MAX, err: porSigno + ' Abre hacia ' + (arriba ? 'arriba y tiene un mínimo.' : 'abajo y tiene un máximo.') }
    ];
    var pasos = ['a = ' + num(a) + ', el número de x²' + (primero ? ', aunque no vaya primero' : '') + '.',
      arriba ? 'Positivo: abre hacia arriba y el vértice es su punto más bajo. <b>Tiene un mínimo.</b>'
        : 'Negativo: abre hacia abajo y el vértice es su punto más alto. <b>Tiene un máximo.</b>'];
    return armar('f(x) = ' + poli(orden), arriba ? ARRIBA_MIN : ABAJO_MAX, { otras: otras }, {
      tema: 'Hacia dónde abre', ask: 'Hacia dónde abre y qué tiene', texto: true, pasos: pasos,
      datos: { tipo: 'abre', subtipo: 'abre', coef: [a, b, c], orden: orden, claves: [claveQ(a, b, c)] }
    });
  }

  // El rango: desde el vértice hacia donde abre.
  function armaRango(nivel) {
    var a = nivel === 3 ? signo() * azar([2, 3]) : signo();
    var h = nivel === 1 ? 0 : nz(-4, 4);
    var k = nz(-9, 9);
    var b = -2 * a * h, c = a * h * h + k;
    if (Math.abs(c) > 40) return null;
    var arriba = a > 0;
    function R(v) { return arriba ? rGe(v) : rLe(v); }
    function Rx(v) { return arriba ? rLe(v) : rGe(v); }
    var otras = [
      { val: Rx(k), err: arriba ? 'Abre hacia arriba: nunca baja del vértice, así que y ≥ ' + num(k) + '.' : 'Abre hacia abajo: nunca sube del vértice, así que y ≤ ' + num(k) + '.' },
      { val: RTODOS, err: 'Todos los reales es el dominio. Lo que sale no pasa de la altura del vértice, ' + num(k) + '.' },
      { val: R(-k), err: 'Cuida el signo: el vértice es ' + punto(h, k) + '.' }
    ];
    if (h !== 0 && h !== k && h !== -k) otras.push({ val: R(h), err: 'El rango usa la y del vértice, no la x: el vértice es ' + punto(h, k) + '.' });
    if (c !== k && c !== -k && c !== h) otras.push({ val: R(c), err: 'c es f(0), no la altura del vértice: ' + YV + ' = f(' + num(h) + ') = ' + num(k) + '.' });
    var pasos = h === 0
      ? ['Con x = 0, ' + poli([[a, 2]]) + ' vale 0: el vértice es ' + punto(0, k) + '.']
      : [cuentaXv(a, b) + ' y ' + YV + ' = f(' + num(h) + ') = ' + evalua(a, b, c, h).suma + ' = ' + num(k) + '.'];
    pasos.push((arriba ? 'Abre hacia arriba: ' : 'Abre hacia abajo: ') + '<b>' + R(k).h + '</b>.');
    return armar('f(x) = ' + regla(a, b, c), R(k), { otras: otras }, {
      tema: 'El rango', ask: 'Rango de', pasos: pasos,
      datos: { tipo: 'abre', subtipo: 'rango', coef: [a, b, c], h: h, k: k, claves: [claveQ(a, b, c)] }
    });
  }

  // ¿Cuál es la más cerrada (o la más abierta)? |a| manda; el signo y c no.
  function armaCerrada() {
    var pideCerrada = coin();
    var tamanos = barajar([[1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1]]).slice(0, 4);
    var ops = tamanos.map(function (t) { return { n: signo() * t[0], d: t[1], c: coin(0.4) ? nz(-9, 9) : 0 }; });
    function tam(o) { return Math.abs(o.n) / o.d; }
    var orden = ops.slice().sort(function (p, q) { return pideCerrada ? tam(q) - tam(p) : tam(p) - tam(q); });
    var meta = orden[0];
    // La trampa del signo: la más cerrada con a negativo y, de vez en cuando, una falsa con c grande.
    if (pideCerrada && coin(0.6)) meta.n = -Math.abs(meta.n);
    var otro = orden[1 + Math.floor(Math.random() * 3)];
    if (coin(0.5)) otro.c = signo() * rint(5, 9);
    function escribe(o) {
      var abs = Math.abs(o.n);
      var t = (o.n < 0 ? MIN : '') + (o.d === 1 ? (abs === 1 ? '' : abs) : apilada(abs, o.d)) + 'x²';
      return 'y = ' + t + (o.c ? ' ' + mas(o.c) : '');
    }
    function tamTexto(o) { return fraccion(fr(Math.abs(o.n), o.d)); }
    function clave(o) { return 'cr:' + o.n + '/' + o.d + ',' + o.c; }
    var otras = orden.slice(1).map(function (o) {
      var err = (pideCerrada
        ? 'Sin su signo, el número de x² vale ' + tamTexto(o) + ', menos que ' + tamTexto(meta) + ': ésta es más abierta.'
        : 'Sin su signo, el número de x² vale ' + tamTexto(o) + ', más que ' + tamTexto(meta) + ': ésta es más cerrada.');
      if (meta.n < 0 && o.n > 0 && pideCerrada) err += ' El signo de a sólo la voltea.';
      if (o.c) err += ' Y c sólo la sube o la baja.';
      return { val: { k: clave(o), h: escribe(o) }, err: err };
    });
    var lista = orden.slice().sort(function (p, q) { return tam(p) - tam(q); }).map(tamTexto);
    var pasos = ['Compara el número de x² sin su signo: ' + lista.slice(0, 3).join(', ') + ' y ' + lista[3] + '.',
      (pideCerrada ? 'El más grande cierra más: ' : 'El más chico abre más: ') + '<b>' + escribe(meta) + '</b>.'];
    return armar(pideCerrada ? '¿Cuál parábola es la más <strong>cerrada</strong>?' : '¿Cuál parábola es la más <strong>abierta</strong>?',
      { k: clave(meta), h: escribe(meta) }, { otras: otras }, {
        tema: 'Abierta o cerrada', ask: 'Elige', texto: true, pasos: pasos,
        datos: { tipo: 'abre', subtipo: 'cerrada', pideCerrada: pideCerrada, opciones: ops.map(function (o) { return [o.n, o.d, o.c]; }),
          correcta: clave(meta), claves: ['cr'] }
      });
  }

  /* ================= cq-maximo ================= */
  // Una regla dada: el costo (abre hacia arriba: mínimo) o la ganancia (hacia abajo: máximo).
  var DADAS = [
    { id: 'costo', signo: 1, letra: 'C', extremo: 'El costo mínimo', pide: 'dan el costo mínimo?', valor: '¿Cuál es el costo mínimo?',
      cosas: [['Producir', 'piezas', 'Cuántas'], ['Fabricar', 'sillas', 'Cuántas'], ['Imprimir', 'carteles', 'Cuántos']],
      frase: function (v, r) { return v[0] + ' x ' + v[1] + ' cuesta C(x) = ' + r + ' pesos.'; } },
    { id: 'ganancia', signo: -1, letra: 'G', extremo: 'La mayor ganancia', pide: 'dan la mayor ganancia?', valor: '¿Cuál es la mayor ganancia?',
      cosas: [['Vender', 'pasteles', 'Cuántos'], ['Vender', 'playeras', 'Cuántas'], ['Vender', 'llaveros', 'Cuántos']],
      frase: function (v, r) { return v[0] + ' x ' + v[1] + ' deja G(x) = ' + r + ' pesos.'; } }
  ];
  var NEGOCIOS = [
    { lugar: 'Una papelería', cosa: 'cuadernos' },
    { lugar: 'Una fonda', cosa: 'tortas' },
    { lugar: 'Un cine', cosa: 'boletos' }
  ];

  function armaMaximo(nivel) {
    var tipo = azar(nivel === 1 ? ['dada', 'dada', 'suma'] : nivel === 2 ? ['dada', 'barda', 'cerca', 'suma'] : ['barda', 'ingreso', 'dada', 'cerca']);
    var enun, correcta, otras = [], respaldo = [], pasos, datos;

    if (tipo === 'dada') {
      var ctx = azar(DADAS), cosa = azar(ctx.cosas);
      var a = ctx.signo * (nivel === 1 ? 1 : nivel === 2 ? azar([1, 1, 2]) : azar([1, 2]));
      var h = azar(Math.abs(a) === 2 ? [5, 10, 15] : [5, 10, 15, 20, 25, 30]);
      // El costo: el mínimo k y lo que cuesta con x = 0, c = ah² + k. La ganancia: c y el máximo k = c + |a|h².
      var k = ctx.signo > 0 ? azar([50, 75, 100, 120, 150, 200, 250]) : 0;
      var c = ctx.signo > 0 ? a * h * h + k : azar([25, 50, 75, 100, 150]);
      if (ctx.signo < 0) k = c - a * h * h;
      var b = -2 * a * h;
      if (c > 1000 || k > 1000 || 2 * h === k || h === c) return null;
      var r = regla(a, b, c), pideX = coin();
      var cuenta = 'x = ' + apilada(menosB(b), dosA(a)) + ' = ' + h;
      var ev = evalua(a, b, c, h);
      enun = ctx.frase(cosa, r) + ' ' + (pideX ? '¿' + cosa[2] + ' ' + cosa[1] + ' ' + ctx.pide : ctx.valor);
      pasos = [cuenta + ': ' + h + ' ' + cosa[1] + '.', ctx.letra + '(' + h + ') = ' + ev.suma + ' = ' + k + '.',
        pideX ? '<b>' + h + ' ' + cosa[1] + '</b>.' : ctx.extremo + ': <b>' + dinero(k) + '</b>.'];
      if (pideX) {
        correcta = valor(h);
        otras = [
          { val: valor(2 * h), err: 'Falta el 2 de abajo: ' + cuenta + '.' },
          { val: valor(k), err: ctx.extremo + ' es ' + dinero(k) + '. Lo que se pide es x: ' + cuenta + '.' }
        ];
        respaldo = [{ val: valor(c), err: 'c es lo que da con x = 0. Lo que se pide es x: ' + cuenta + '.' }];
      } else {
        correcta = precio(k);
        otras = [
          { val: precio(h), err: 'Eso es ' + cosa[2].toLowerCase() + ' ' + cosa[1] + ': x = ' + h + '. ' + ctx.extremo + ' es ' + ctx.letra + '(' + h + ') = ' + dinero(k) + '.' },
          { val: precio(c), err: dinero(c) + ' es lo que da con x = 0. ' + ctx.extremo + ' está en el vértice: ' + ctx.letra + '(' + h + ') = ' + dinero(k) + '.' }
        ];
        var vMal = a * 4 * h * h + k;
        if (vMal > 0 && vMal <= 5000) otras.push({ val: precio(vMal), err: 'Cuida los signos: ' + cuenta + ', no ' + num(-h) + '.' });
      }
      datos = { tipo: 'maximo', subtipo: 'dada', contexto: ctx.id, coef: [a, b, c], h: h, k: k, pideX: pideX, claves: [claveQ(a, b, c)] };
    } else if (tipo === 'suma') {
      var S = azar([10, 12, 14, 16, 18, 20, 22, 24, 26, 30]), m = S / 2, P = m * m;
      enun = 'Dos números suman ' + S + '. ¿Cuál es el mayor producto que pueden dar?';
      correcta = valor(P);
      otras = [
        { val: valor(m), err: 'Eso vale cada número. Su producto es ' + m + ' · ' + m + ' = ' + P + '.' },
        { val: valor(S * m), err: 'El producto es de los dos números, ' + m + ' · ' + m + ', no ' + S + ' · ' + m + '.' },
        { val: valor((m - 1) * (m + 1)), err: 'Con ' + (m - 1) + ' y ' + (m + 1) + ' sale ' + (m - 1) * (m + 1) + ', pero el mayor sale con los dos iguales: ' + m + ' · ' + m + ' = ' + P + '.' }
      ];
      pasos = ['Si uno es x, el otro es ' + S + ' − x: P(x) = x(' + S + ' − x) = −x² + ' + S + 'x.',
        'x = ' + apilada(MIN + S, '2(' + MIN + '1)') + ' = ' + m + ': los dos valen ' + m + '.', 'Producto: ' + m + ' · ' + m + ' = <b>' + P + '</b>.'];
      datos = { tipo: 'maximo', subtipo: 'suma', S: S, claves: ['suma:' + S, claveQ(-1, S, 0)] };
    } else if (tipo === 'cerca') {
      var Pm = azar(nivel === 2 ? [16, 20, 24, 28, 32, 36] : [36, 44, 48, 52, 60]), l = Pm / 4, A = l * l, med = Pm / 2;
      enun = 'Con ' + Pm + NB + 'm de malla cercas un terreno rectangular por sus cuatro lados. ¿Cuál es su mayor área?';
      correcta = area(A);
      otras = [
        { val: area(l), err: 'Eso mide cada lado: es un cuadrado de ' + l + NB + 'm. Su área es ' + l + ' · ' + l + ' = ' + A + NB + 'm².' },
        { val: area(med * med), err: 'Los cuatro lados suman ' + Pm + ': un lado y su vecino suman ' + med + '. A(x) = x(' + med + ' − x).' },
        { val: area(Pm * Pm / 8), err: 'Así sería si una barda hiciera un lado. Aquí la malla va en los cuatro.' }
      ];
      pasos = ['Un lado y su vecino suman ' + med + ': A(x) = x(' + med + ' − x) = −x² + ' + med + 'x.',
        'x = ' + apilada(MIN + med, '2(' + MIN + '1)') + ' = ' + l + ': un cuadrado de ' + l + NB + 'm.', 'Área: ' + l + ' · ' + l + ' = <b>' + A + NB + 'm²</b>.'];
      datos = { tipo: 'maximo', subtipo: 'cerca', P: Pm, claves: ['cerca:' + Pm, claveQ(-1, med, 0)] };
    } else if (tipo === 'barda') {
      var Mm = azar(nivel === 2 ? [16, 20, 24, 28, 32, 36] : [36, 44, 48, 52, 56, 60]), x = Mm / 4, frente = Mm / 2, Ab = x * frente;
      enun = 'Con ' + Mm + NB + 'm de malla cercas un corral junto a una barda, que hace de un lado. ¿Cuál es su mayor área?';
      correcta = area(Ab);
      otras = [
        { val: area(x), err: 'Eso mide cada lado que sale de la barda. El área es ' + x + ' · ' + frente + ' = ' + Ab + NB + 'm².' },
        { val: area(Mm * Mm / 16), err: 'No es un cuadrado: la barda no lleva malla, y el lado de enfrente mide ' + Mm + ' − 2x = ' + frente + NB + 'm.' },
        { val: area(Mm * Mm / 4), err: 'Son dos los lados que salen de la barda: el de enfrente mide ' + Mm + ' − 2x, no ' + Mm + ' − x.' }
      ];
      pasos = ['Los lados que salen de la barda miden x y el de enfrente, ' + Mm + ' − 2x: A(x) = x(' + Mm + ' − 2x) = −2x² + ' + Mm + 'x.',
        'x = ' + apilada(MIN + Mm, '2(' + MIN + '2)') + ' = ' + x + '; el de enfrente, ' + frente + '.', 'Área: ' + x + ' · ' + frente + ' = <b>' + Ab + NB + 'm²</b>.'];
      datos = { tipo: 'maximo', subtipo: 'barda', M: Mm, claves: ['barda:' + Mm, claveQ(-2, Mm, 0)] };
    } else {                                          // ingreso: (p0 + x)(q0 − dx)
      var neg = azar(NEGOCIOS), d = azar([2, 4, 5]), p0 = azar([10, 15, 20, 25, 30]), mm = rint(1, 6);
      var q0 = d * (p0 + 2 * mm);
      if (q0 > 200) return null;
      var bI = 2 * d * mm, cuentaI = 'x = ' + apilada(MIN + bI, '2(' + MIN + d + ')') + ' = ' + mm;
      enun = neg.lugar + ' vende ' + q0 + ' ' + neg.cosa + ' al día a ' + dinero(p0) + '. Por cada peso que sube el precio, vende ' + d +
        ' menos. ¿Qué precio da el mayor ingreso?';
      correcta = precio(p0 + mm);
      otras = [
        { val: precio(mm), err: 'Eso es lo que sube. El precio queda en ' + p0 + ' + ' + mm + ' = ' + dinero(p0 + mm) + '.' },
        { val: precio(p0 + 2 * mm), err: 'Falta el 2 de abajo: ' + cuentaI + '.' },
        { val: precio(p0 - mm), err: 'Cuida los signos: ' + cuentaI + ', así que el precio sube.' }
      ];
      pasos = ['Si sube x pesos: I(x) = (' + p0 + ' + x)(' + q0 + ' − ' + d + 'x) = ' + regla(-d, bI, p0 * q0) + '.',
        cuentaI + '.', 'Precio: ' + p0 + ' + ' + mm + ' = <b>' + dinero(p0 + mm) + '</b>.'];
      datos = { tipo: 'maximo', subtipo: 'ingreso', p0: p0, q0: q0, d: d, m: mm, claves: ['ingreso:' + p0 + ',' + q0 + ',' + d, claveQ(-d, bI, p0 * q0)] };
    }
    return armar(enun, correcta, { otras: otras, respaldo: respaldo }, {
      tema: 'Máximos y mínimos', ask: 'Plantea y resuelve', texto: true, pasos: pasos, datos: datos
    });
  }

  M.GENERADORES['cq-vertice'] = sinRepetir(armaVertice);
  M.GENERADORES['cq-cortes'] = sinRepetir(armaCortes);
  M.GENERADORES['cq-abre'] = sinRepetir(armaAbre);
  M.GENERADORES['cq-maximo'] = sinRepetir(armaMaximo);
})();
