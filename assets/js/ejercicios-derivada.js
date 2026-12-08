/*
 * ejercicios-derivada.js — generadores de la semana 22 (Matemáticas): la derivada. La definición con el límite, las
 * reglas para derivar (constante, potencia con exponente entero, negativo o fraccionario, suma, producto y cociente),
 * la regla de la cadena para potencias de una función y las rectas tangente y normal, para la práctica sin fin y el
 * reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: coeficientes enteros de −10 a 10,
 * exponentes chicos, resultados enteros o fracciones reducidas. Cada respuesta va simplificada y en una sola forma, y
 * sus distractores en la misma: polinomios de mayor a menor potencia; la cadena, factorizada, como n·a(ax + b)ⁿ⁻¹;
 * un exponente negativo, como fracción (−6/x⁴); uno fraccionario, con raíz (3/√x); un cociente, con su de abajo al
 * cuadrado sin desarrollar; la tangente, como y = mx + b; la normal, en la forma general Ax + By + C = 0, con A > 0.
 *
 *   der-definicion  plantear el límite que da la derivada en un punto, como la pregunta de la guía (f'(3) con
 *                   (3 + h)³ − 3³ entre h), con c·xⁿ, √x, c/x y xⁿ + k; el cociente [f(x + h) − f(x)]/h ya
 *                   simplificado, con polinomios de grado 1 a 3; y la derivada en un punto, por definición. Los
 *                   errores: dividir entre el punto, que h tienda al punto, sumar en vez de restar, sumar la h fuera
 *                   de la función, restar al revés, dejar x en lugar del punto; (x + h)² = x² + h², olvidar el 2 o
 *                   el coeficiente de h², quitar la h antes del límite; en un punto, f(a), 0 o «Indeterminado».
 *   der-reglas      una constante; c·xⁿ; c/xⁿ (exponente negativo); c√x y c/√x (fraccionario); polinomios; un
 *                   producto; un cociente; y la derivada en un punto. Los errores: la constante se queda; sumar 1 al
 *                   exponente, no bajarlo o no restarle 1; derivar lo de abajo (1/x³ → 1/(3x²)); restar hacia arriba
 *                   (−n + 1); perder el signo del exponente; olvidar el ½; la derivada de bx como bx; el producto
 *                   como producto de derivadas o con un solo sumando; el cociente al revés, sin el cuadrado o con
 *                   suma; en un punto, f(a), sustituir primero (0) o −a.
 *   der-cadena      (ax + b)ⁿ, (ax² + b)ⁿ, √(ax + b), √(ax² + b) y k/(ax + b)ⁿ. Los errores: falta multiplicar por la
 *                   derivada de adentro; no restar 1 al exponente; no bajar el exponente; la derivada de adentro
 *                   con x de más o de menos; olvidar el ½; el signo; con exponente negativo, restar hacia arriba o
 *                   derivar lo de abajo.
 *   der-tangente    la pendiente de la tangente en un punto; la ecuación de la tangente; la de la normal; y el punto
 *                   donde la tangente de una parábola es horizontal. Los errores: tomar f(a) como pendiente; dar la
 *                   pendiente de la normal; olvidar el y₁, el signo del punto o despejar mal; la normal con la
 *                   pendiente con el signo cambiado nada más, sin el signo o la tangente misma; en el vértice,
 *                   el signo de −b/(2a), olvidar el 2, tomar x = 0 o dar y = 0.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo
 * que se ve. meta.datos guarda los números del ejercicio para comprobarlo con un script aparte. Ninguno repite un
 * ejemplo resuelto de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = '\u00A0';   // en los enunciados, «f(x) = …» y «en x = 3» no se parten en el «=»

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x; do { x = rint(a, b); } while (x === 0); return x; }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var x = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { x -= pesos[i][1]; if (x < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function sup(e) { return '<sup>' + e + '</sup>'; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // «lím» con «h → s» abajo (derivada.css).
  function lim(s) { return '<span class="lim"><span class="lim__op">lím</span><span class="lim__x">h → ' + s + '</span></span>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // Una fracción en la prosa (los pasos y los errores): «7/10», «−3/4» o un entero.
  function frL(n, d) { var g = mcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : num(n) + '/' + d; }
  // Un polinomio en x, de mayor a menor potencia: c[g] es el coeficiente de x^g. «3x² − 5x + 1», «−x³ + 8», «x».
  function pol(c) {
    var out = '', primero = true;
    for (var g = c.length - 1; g >= 0; g--) {
      var k = c[g];
      if (!k) continue;
      var a = Math.abs(k);
      var t = g === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + (g > 1 ? sup(g) : '');
      out += primero ? (k < 0 ? MIN : '') + t : (k < 0 ? ' ' + MIN + ' ' : ' + ') + t;
      primero = false;
    }
    return primero ? '0' : out;
  }
  function valor(c, x) { var s = 0; for (var g = 0; g < c.length; g++) s += (c[g] || 0) * Math.pow(x, g); return s; }
  function deriva(c) { var d = []; for (var g = 1; g < c.length; g++) d[g - 1] = g * (c[g] || 0); return d.length ? d : [0]; }
  function suma(p, q) { var r = []; for (var i = 0; i < Math.max(p.length, q.length); i++) r[i] = (p[i] || 0) + (q[i] || 0); return r; }
  function escala(p, k) { return p.map(function (v) { return (v || 0) * k; }); }
  function por(p, q) {
    var r = [];
    for (var i = 0; i < p.length; i++) for (var j = 0; j < q.length; j++) r[i + j] = (r[i + j] || 0) + (p[i] || 0) * (q[j] || 0);
    return r;
  }
  function grado(c) { for (var g = c.length - 1; g >= 0; g--) if (c[g]) return g; return 0; }
  function igualPol(p, q) { for (var i = 0; i < Math.max(p.length, q.length); i++) if ((p[i] || 0) !== (q[i] || 0)) return false; return true; }
  // Un polinomio en x y h: términos { k, x, h } (los exponentes). De mayor a menor grado; con el mismo grado, la x
  // primero: «6x + 3h − 2», «3x² + 3xh + h² + 5».
  function polXH(terminos) {
    var junta = {};
    terminos.forEach(function (t) { var c = t.x + ',' + t.h; junta[c] = (junta[c] || 0) + t.k; });
    var lista = Object.keys(junta).map(function (c) { var p = c.split(','); return { k: junta[c], x: +p[0], h: +p[1] }; })
      .filter(function (t) { return t.k; })
      .sort(function (a, b) { return (b.x + b.h) - (a.x + a.h) || b.x - a.x; });
    if (!lista.length) return '0';
    return lista.map(function (t, i) {
      var a = Math.abs(t.k), letras = (t.x ? 'x' + (t.x > 1 ? sup(t.x) : '') : '') + (t.h ? 'h' + (t.h > 1 ? sup(t.h) : '') : '');
      var s = (a === 1 && letras ? '' : a) + letras;
      return i ? (t.k < 0 ? ' ' + MIN + ' ' : ' + ') + s : (t.k < 0 ? MIN : '') + s;
    }).join('');
  }
  // Un término (p/q)·x^(e2/2), con e2 entero (impar: hay raíz). Exponente positivo: «15x²», «3√x», «5x√x/2» va como
  // fracción «5x√x» sobre 2; negativo: «−6/x⁴», «3/√x», «5/(2√x)», «1/(x√x)».
  function partX(e2) {
    var e = Math.abs(e2), entero = Math.floor(e / 2), medio = e % 2;
    return (entero ? 'x' + (entero > 1 ? sup(entero) : '') : '') + (medio ? '√x' : '');
  }
  function termino(p, q, e2) {
    var g = mcd(p, q); p /= g; q /= g; if (q < 0) { p = -p; q = -q; }
    var signo = p < 0 ? MIN : '', a = Math.abs(p);
    if (e2 === 0) return q === 1 ? num(p) : signo + fr(a, q);
    var xs = partX(e2);
    if (e2 > 0) {
      var arriba = (a === 1 ? '' : a) + xs;
      return signo + (q === 1 ? arriba : fr(arriba, q));
    }
    return signo + fr(a, (q === 1 ? '' : q) + xs);
  }
  // La cadena, factorizada: K·x^conX·(adentro)^m. «12(3x − 1)³», «−24x(3x² − 2)³», «6(2x + 5)».
  function cadena(K, conX, adentro, m) {
    var a = Math.abs(K);
    return (K < 0 ? MIN : '') + (a === 1 && (conX || m) ? '' : a) + (conX ? 'x' : '') + (m ? '(' + adentro + ')' + (m > 1 ? sup(m) : '') : '');
  }
  // K/(adentro)^m con K entero: «−6/(2x + 1)⁴».
  function sobre(K, adentro, m) {
    return (K < 0 ? MIN : '') + fr(Math.abs(K), '(' + adentro + ')' + (m > 1 ? sup(m) : ''));
  }
  // (p/q)/√(adentro) o (p/q)·x/√(adentro): «3/(2√(3x − 5))», «x/√(x² + 4)».
  function sobreRaiz(p, q, conX, adentro) {
    var g = mcd(p, q); p /= g; q /= g; if (q < 0) { p = -p; q = -q; }
    var a = Math.abs(p);
    return (p < 0 ? MIN : '') + fr((a === 1 && conX ? '' : a) + (conX ? 'x' : ''), (q === 1 ? '' : q) + '√(' + adentro + ')');
  }
  // (p/q)·x^conX·√(adentro): «3√(2x + 1)», «x√(x² + 4)», «5√(5x − 2)» sobre 2.
  function porRaiz(p, q, conX, adentro) {
    var g = mcd(p, q); p /= g; q /= g; if (q < 0) { p = -p; q = -q; }
    var a = Math.abs(p), arriba = (a === 1 ? '' : a) + (conX ? 'x' : '') + '√(' + adentro + ')';
    return (p < 0 ? MIN : '') + (q === 1 ? arriba : fr(arriba, q));
  }
  // La recta y = mx + b.
  function recta(m, b) { return 'y = ' + pol([b, m]); }
  // La recta general Ax + By + C = 0, con A > 0 (o B > 0 si A = 0) y sin factor común.
  function general(A, B, C) {
    var g = mcd(mcd(A, B), C);
    A /= g; B /= g; C /= g;
    if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
    var out = '', primero = true;
    [[A, 'x'], [B, 'y'], [C, '']].forEach(function (t) {
      var k = t[0];
      if (!k) return;
      var a = Math.abs(k), s = (a === 1 && t[1] ? '' : a) + t[1];
      out += primero ? (k < 0 ? MIN : '') + s : (k < 0 ? ' ' + MIN + ' ' : ' + ') + s;
      primero = false;
    });
    return { h: out + ' = 0', k: 'g:' + A + ',' + B + ',' + C };
  }
  function parP(c) { var s = pol(c); return s.charAt(0) === MIN ? '(' + s + ')' : s; }
  function punto(x, y) { return '(' + num(x) + ', ' + num(y) + ')'; }

  // El texto sin etiquetas, para las claves: «x^2-9», «√(2x+1)», «3/x^2», «(2x+1)/(x-3)», «5/(2x+3)^2». Una fracción
  // apilada se escribe arriba/abajo, cada parte entre paréntesis si lleva una suma o una resta fuera de paréntesis.
  function grupo(s) {
    var t = s.replace(/<[^>]+>/g, ''), u = t;
    while (/\([^()]*\)/.test(u)) u = u.replace(/\([^()]*\)/g, '');
    return / [+−] /.test(u) ? '(' + s + ')' : s;
  }
  function plano(h) {
    return String(h)
      .replace(/<span class="fr"><span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span><\/span>/g, function (_, n, d) { return grupo(n) + '/' + grupo(d); })
      .replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/[\s ]+/g, '').replace(/−/g, '-');
  }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valFr(n, d) {
    var g = mcd(n, d);
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { k: 'q:' + n + '/' + d, h: d === 1 ? num(n) : (n < 0 ? MIN : '') + fr(Math.abs(n), d) };
  }
  function valNum(n) { return valFr(n, 1); }
  function valH(h) { return { k: 't:' + plano(h), h: h }; }
  function valPol(c) { return valH(pol(c)); }
  var INDETERMINADO = { k: 'ind', h: 'Indeterminado' };

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/derivada.html: las escenas (f(x) = x²/2, su secante en 1 y su
     derivada x); por definición, x² (2x) y la pregunta de la guía (x³ en 3); la rapidez de cambio del área (otra vez
     x²); las fórmulas (la constante 7, x⁵, 1/x³, √x, 5x³ y 4x³ − 5x² + 7); el producto (x² + 1)(3x − 2), el cociente
     (2x + 1)/(x − 3) y la cadena con (3x² − 2)⁴ y √(2x + 1); la tangente y la normal a x² − 4x + 5 en 3 (y su vértice
     en 2); las trampas (x² · x³, (2x + 1)³, x³ en 2, la normal con m = 2); y los dos ejemplos: el cociente
     (3x − 1)/(x² + 2) y la tangente y la normal a x³ − 3x en 2.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-derivada.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Se escribe la función tal como la escribe la práctica, sin
     espacios, con el guion de teclado como signo menos y ^ para las potencias; los polinomios van de mayor a menor
     potencia, sin coeficientes 1 («x^2», no «1x^2») y sin términos que valgan 0; un producto va con sus dos
     paréntesis; un cociente, con su de arriba y su de abajo entre paréntesis (salvo un número o un monomio solo);
     una raíz de más de un término lleva paréntesis («√(2x+1)»), y la de x sola, no («6√x»).
       'f|función'      cualquier ejercicio que derive esa función, se pida lo que se pida (la derivada, el cociente
                        de la definición, la pendiente, la tangente, la normal o el punto horizontal):
                        'f|x^2', 'f|4x^3-5x^2+7', 'f|4/x^3', 'f|6√x', 'f|3/√x', 'f|(x^2+1)(3x-2)',
                        'f|(2x+1)/(x-3)', 'f|(x^2+5)/(x-2)', 'f|(3x^2-2)^4', 'f|√(2x+1)', 'f|5/(2x+3)^2'.
       'f|función|a'    sólo lo que se pide en x = a (un entero): la derivada en el punto, el límite que la plantea,
                        la pendiente, la tangente o la normal ahí: 'f|x^3|3' (la pregunta de la guía).
       'h|función'      el punto donde la tangente es horizontal: 'h|x^2-6x+4'.
     Cada ejercicio lleva su 'f|función' y, si es en un punto, también 'f|función|a' (o 'h|función'): basta que una
     de sus claves esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // las escenas
    'f|x^2/2',
    // por definición, la guía y la rapidez de cambio
    'f|x^2', 'f|x^3|3',
    // las fórmulas
    'f|7', 'f|x^5', 'f|1/x^3', 'f|√x', 'f|5x^3', 'f|4x^3-5x^2+7',
    // producto, cociente y cadena
    'f|(x^2+1)(3x-2)', 'f|(2x+1)/(x-3)', 'f|(3x^2-2)^4', 'f|√(2x+1)',
    // la tangente y la normal (y el vértice)
    'f|x^2-4x+5', 'h|x^2-4x+5',
    // las trampas
    'f|(x^2)(x^3)', 'f|(2x+1)^3', 'f|x^3|2',
    // ejemplo 1 y ejemplo 2
    'f|(3x-1)/(x^2+2)', 'f|x^3-3x'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-derivada.html): sus 159 claves
    'f|(-x+3)(2x+7)', 'f|(-x+4)^3', 'f|(2x+1)/(x^2-x)', 'f|(2x-1)^3|1', 'f|(2x-5)(3x+4)', 'f|(2x-7)^6',
    'f|(2x^3+1)(3x-2)', 'f|(3x+2)(x^2-4x)', 'f|(3x+2)/(4x-1)', 'f|(3x^2)(2x-5)', 'f|(5x^2-1)^3', 'f|(7x-3)/(x+2)',
    'f|(8x+400)/x|20', 'f|(x)(-2x+20)^2|2', 'f|(x)(x^2-7)', 'f|(x+3)/(x-1)|2', 'f|(x+3)/(x^2+5)', 'f|(x+6)(4x-1)',
    'f|(x-1)(x+3)|2', 'f|(x-1)/(x+1)', 'f|(x-4)^5', 'f|(x^2)(x^3-4x+2)', 'f|(x^2+1)/(x^2-1)', 'f|(x^2+1)/x',
    'f|(x^2+2x)^3', 'f|(x^2+3)(7x-1)', 'f|(x^2+4)(x^2-1)', 'f|(x^2+4)^5', 'f|(x^2+5x)(x-2)', 'f|(x^2+x)(x^2-3)',
    'f|(x^2-2)(x^2+3x)', 'f|(x^2-3)^2|2', 'f|(x^2-3x)(2x+1)', 'f|(x^2-3x)/(x+1)', 'f|(x^2-3x)^4', 'f|(x^3+2)(x-5)',
    'f|(x^3+2)^5', 'f|(x^3-x)(x+4)', 'f|(x^4-1)^3', 'f|-10x^3', 'f|-2x^2+400x|50', 'f|-2x^2|3', 'f|-2x^3+7x',
    'f|-2x^5+x^4-10', 'f|-3x^2+5', 'f|-3x^3|1', 'f|-4x^2+3x+1', 'f|-6/x^5', 'f|-7x', 'f|-x+8', 'f|-x^10',
    'f|-x^2+3x+10|2', 'f|-x^2+4', 'f|-x^2+6x|5', 'f|-x^2+8√x', 'f|-x^5+4x^3-10x', 'f|1/(x+5)^2', 'f|1/(x^2+1)',
    'f|1/2x^4', 'f|1/4x^2', 'f|1/x^5', 'f|1/x^6', 'f|1/x^7', 'f|10/(2x-1)^2', 'f|10/x^2', 'f|10x-3', 'f|10x^3-1/x^2',
    'f|10x^5', 'f|10√x', 'f|12/√x', 'f|2/x^6', 'f|20', 'f|2x+3/x^2', 'f|2x/(x-3)', 'f|2x/(x^2+1)', 'f|2x^2+9x-10',
    'f|2x^2-3', 'f|2x^2-5|-2', 'f|2x^8', 'f|3(x^2-5)^4', 'f|3/x^5', 'f|3x^2+4x-1|0', 'f|3x^3-2x|1', 'f|3x^8',
    'f|4/(x^2-3)^2', 'f|4x^2', 'f|4x^3-x^2|-1', 'f|4x^5-10x^2+7', 'f|4x√x', 'f|5/(x-2)', 'f|5x-2/x^3', 'f|5x^2+x|1',
    'f|5x^2-x|-1', 'f|6/(x+2)^3', 'f|6x^2-x', 'f|6x^2|1', 'f|6x^4-5x^3+x', 'f|6√x+1/x', 'f|7x-2|3', 'f|8/x|2',
    'f|8x+16', 'f|9∛x', 'f|x/(x+4)', 'f|x/(x+5)', 'f|x^12', 'f|x^2+20x+900|30', 'f|x^2+2x-2', 'f|x^2+3x-1',
    'f|x^2+4x-3|0', 'f|x^2+8x|12', 'f|x^2+x-3', 'f|x^2-1', 'f|x^2-10x', 'f|x^2-3x+1|4', 'f|x^2-6x|5', 'f|x^2/(x+1)|1',
    'f|x^2/(x-3)', 'f|x^2/(x^2+4)', 'f|x^3+2x|0', 'f|x^3+3x^2-4x', 'f|x^3+5', 'f|x^3+5x^2|-1', 'f|x^3+6x^2-9x+10',
    'f|x^3-2x', 'f|x^3-2x^2', 'f|x^3-4/x', 'f|x^3-4x', 'f|x^3-4x^2+8|3', 'f|x^3-6x+10|2', 'f|x^3/(x+2)',
    'f|x^3/3-x^2/2+x', 'f|x^3|6', 'f|x^4+9', 'f|x^4-5x+2√x', 'f|x^4/2-3x^2', 'f|x^6+3x^4-2x^2-9', 'f|x^9', 'f|x^9/3',
    'f|x√x', 'f|√(8x+1)', 'f|√(x+5)|4', 'f|√(x+7)', 'f|√(x^2+64)|6', 'f|√(x^2-6x)', 'f|√(x^3+1)', 'f|∛(x^2)', 'f|∛x',
    'h|-3x^2+12x-10', 'h|-x^2+10x', 'h|-x^3+3x^2+9x', 'h|2x^3+3x^2-12x', 'h|4x^2-8x+1', 'h|x^2+3x', 'h|x^2+6x+10',
    'h|x^2-8x', 'h|x^3+3x', 'h|x^3-12x', 'h|x^3-3x^2', 'h|x^3-6x^2+12x'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.derivada = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, plano: plano };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa de LIMITE.
  var LIMITE = 400;
  function legible(h) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE) return false;
    return true;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta) {
    var vistas = {}, vistasH = {}, elegidas = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h)) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3 || !legible(enunciado) || !legible(correcta.h)) return null;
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
        if (e && !e.meta.datos.claves.some(yaResuelto)) return e;
      }
      return e;
    };
  }
  // Sin las negritas: los pasos dentro de la explicación de un error.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function claves(funcion, a) {
    var f = 'f|' + plano(funcion);
    return a === undefined ? [f] : [f, f + '|' + a];
  }
  // Un polinomio al azar: grado g, con su coeficiente principal entre los de «principal».
  function polAzar(g, principal, rango, minTerminos) {
    var c;
    do {
      c = [];
      for (var i = 0; i < g; i++) c[i] = coin(0.7) ? rint(-rango, rango) : 0;
      c[g] = azar(principal);
    } while (c.filter(Boolean).length < (minTerminos || 2));
    return c;
  }

  /* ================= der-definicion ================= */
  // Las funciones de «plantea»: cómo se ven, cómo se escriben en un punto s (un texto: «3», «3 + h», «x + h») y su
  // derivada en a.
  function esSimple(s) { return /^(\d+|x)$/.test(s); }
  function envuelve(s) { return /^\(.*\)$|^\[.*\]$/.test(s) || !/ [+−] /.test(s.replace(/\([^()]*\)/g, '')) ? s : (/\(/.test(s) ? '[' + s + ']' : '(' + s + ')'); }
  function funcionPlantea(tipo, c, n, k) {
    if (tipo === 'monomio') {
      return {
        h: (c === 1 ? '' : c) + 'x' + sup(n),
        en: function (s) {
          var base = (esSimple(s) ? s : '(' + s + ')') + sup(n);
          return c === 1 ? base : (/^\d+$/.test(s) ? c + ' · ' + base : c + base);
        },
        f: function (x) { return c * Math.pow(x, n); }, d: function (a) { return valNum(c * n * Math.pow(a, n - 1)); }
      };
    }
    if (tipo === 'raiz') {
      return {
        h: (c === 1 ? '' : c) + '√x',
        en: function (s) { return (c === 1 ? '' : c) + (esSimple(s) ? '√' + s : '√(' + s + ')'); },
        f: function (x) { return c * Math.sqrt(x); }, d: function (a) { return valFr(c, 2 * Math.round(Math.sqrt(a))); }
      };
    }
    if (tipo === 'reciproco') {
      return {
        h: fr(c, 'x'),
        en: function (s) { return c + '/' + (esSimple(s) ? s : '(' + s + ')'); },
        f: function (x) { return c / x; }, d: function (a) { return valFr(-c, a * a); }
      };
    }
    // desplazada: xⁿ + k
    return {
      h: 'x' + sup(n) + (k < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(k),
      en: function (s) { return (esSimple(s) ? s : '(' + s + ')') + sup(n) + (k < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(k); },
      f: function (x) { return Math.pow(x, n) + k; }, d: function (a) { return valNum(n * Math.pow(a, n - 1)); }
    };
  }

  function armaDefinicion(nivel) {
    var que = sorteo(nivel === 1 ? [['plantea', 1], ['cociente', 1.2]]
      : nivel === 2 ? [['plantea', 1.2], ['cociente', 1], ['punto', 0.8]]
        : [['plantea', 1.1], ['cociente', 1.1], ['punto', 0.8]]);
    var enun, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], cl, ask, datos = { subtipo: que };
    if (que === 'plantea') {
      var tipo = nivel === 1 ? 'monomio'
        : nivel === 2 ? sorteo([['monomio', 1.2], ['raiz', 0.7], ['reciproco', 0.8]])
          : sorteo([['monomio', 0.9], ['raiz', 0.5], ['reciproco', 0.7], ['desplazada', 1.1]]);
      var c = 1, n = 2, k = 0, a;
      if (tipo === 'monomio') { do { c = nivel === 1 ? rint(1, 3) : rint(1, 5); n = nivel === 1 ? azar([2, 3]) : azar([2, 3, 3, 4]); a = nz(-5, 5); } while (Math.abs(c * n * Math.pow(a, n - 1)) > 300); }
      else if (tipo === 'raiz') { c = azar([1, 1, 2, 3]); a = azar([1, 4, 9, 16, 25, 36]); }
      else if (tipo === 'reciproco') { c = rint(1, 6); a = nz(-6, 6); }
      else { n = azar([2, 3]); a = nz(-4, 4); do { k = nz(-9, 9); } while (k === -Math.pow(a, n)); }
      var F = funcionPlantea(tipo, c, n, k);
      var aMas = num(a) + ' + h';
      var arriba = F.en(aMas) + ' ' + MIN + ' ' + envuelve(F.en(num(a)));
      enun = 'f(x)' + NBSP + '=' + NBSP + F.h + ', en x' + NBSP + '=' + NBSP + num(a);
      ask = 'El límite que da la derivada';
      correcta = valH(lim('0') + ' ' + fr(arriba, 'h'));
      var fa = F.d(a);
      pasos = ['La derivada en ' + num(a) + ' es el límite, cuando h tiende a 0, de [f(' + num(a) + ' + h) ' + MIN + ' f(' + num(a) + ')]/h.',
        'f(' + aMas + ') = ' + F.en(aMas) + ' y f(' + num(a) + ') = ' + F.en(num(a)) + '. Ese límite vale ' + negritas(frTexto(fa)) + '.'];
      tail = cola(pasos);
      if (Math.abs(a) !== 1) otras.push({ val: valH(lim('0') + ' ' + fr(arriba, num(a))), err: 'Se divide entre h, lo que avanza x, no entre el punto.' + tail });
      otras.push({ val: valH(lim(num(a)) + ' ' + fr(arriba, 'h')), err: 'h es lo que se acerca a 0; el punto se queda fijo en ' + num(a) + '.' + tail });
      otras.push({ val: valH(lim('0') + ' ' + fr(F.en(aMas) + ' + ' + envuelve(F.en(num(a))), 'h')), err: 'Es una resta: lo que cambia f es f(' + num(a) + ' + h) ' + MIN + ' f(' + num(a) + ').' + tail });
      if (fa.k !== 'q:1/1') otras.push({ val: valH(lim('0') + ' ' + fr(F.en(num(a)) + ' + h ' + MIN + ' ' + envuelve(F.en(num(a))), 'h')), err: 'La h va dentro de la función: f(' + num(a) + ' + h), no f(' + num(a) + ') + h.' + tail });
      otras.push({ val: valH(lim('0') + ' ' + fr(F.en(num(a)) + ' ' + MIN + ' ' + envuelve(F.en(aMas)), 'h')), err: 'Al revés: primero f(' + num(a) + ' + h) y luego se le resta f(' + num(a) + '). Así sale la pendiente con el signo cambiado.' + tail });
      otras.push({ val: valH(lim('0') + ' ' + fr(F.en('x + h') + ' ' + MIN + ' ' + envuelve(F.en('x')), 'h')), err: 'Ése da f\'(x) en cualquier x. En el punto, en lugar de x va el ' + num(a) + '.' + tail });
      cl = claves(F.h, a);
      datos.tipo = tipo; datos.c = c; datos.n = n; datos.k = k; datos.a = a;
    } else if (que === 'cociente') {
      var g = nivel === 1 ? azar([1, 2, 2]) : nivel === 2 ? 2 : azar([2, 3, 3]);
      var co, terminos, q, ok;
      if (g === 1) {
        co = [nz(-9, 9), nz(-9, 9)];
        if (Math.abs(co[1]) === 1) co[1] = azar([2, 3, -2, 4, 5, -3]);
      } else if (g === 2) {
        co = [rint(-9, 9), nz(-9, 9), nivel === 1 ? 1 : azar([2, 3, -1, -2, 4, 5, -3])];
      } else {
        co = [rint(-9, 9), nz(-9, 9), 0, azar([1, 1, 2, -1])];
      }
      var A2 = co[2] || 0, A3 = co[3] || 0, B = co[1];
      // [f(x + h) − f(x)]/h, término por término.
      terminos = [{ k: B, x: 0, h: 0 }];
      if (A2) terminos.push({ k: 2 * A2, x: 1, h: 0 }, { k: A2, x: 0, h: 1 });
      if (A3) terminos.push({ k: 3 * A3, x: 2, h: 0 }, { k: 3 * A3, x: 1, h: 1 }, { k: A3, x: 0, h: 2 });
      q = polXH(terminos);
      enun = 'f(x)' + NBSP + '=' + NBSP + pol(co) + ': ' + fr('f(x + h) ' + MIN + ' f(x)', 'h');
      ask = 'El cociente, ya simplificado';
      correcta = g === 1 ? valNum(B) : valH(q);
      var lim0 = pol(deriva(co));
      pasos = ['f(x + h) ' + MIN + ' f(x): lo que no lleva h se cancela' + (A3 ? '; (x + h)<sup>3</sup> = x<sup>3</sup> + 3x<sup>2</sup>h + 3xh<sup>2</sup> + h<sup>3</sup>' : A2 ? '; (x + h)<sup>2</sup> = x<sup>2</sup> + 2xh + h<sup>2</sup>' : '') + '.',
        'Cada término que queda lleva h: al dividir entre h queda ' + negritas(q) + '.',
        g > 1 ? 'Falta el límite: con h → 0, la derivada es ' + lim0 + '.' : 'Como ya no lleva h, la derivada es ' + lim0 + '.'];
      tail = cola(pasos);
      if (g === 1) {
        fijas.push({ val: valNum(1), err: 'La pendiente multiplica también a la h: ' + num(B) + '(x + h) = ' + pol([0, B]) + (B < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(B) + 'h.' + tail });
        otras.push({ val: valH(pol([0, B])), err: 'Al restar f(x), la ' + pol([0, B]) + ' se cancela: sólo queda lo que lleva h.' + tail });
        otras.push({ val: valNum(B + co[0]), err: 'El ' + num(co[0]) + ' se cancela al restar f(x): queda ' + num(B) + 'h, entre h.' + tail });
        respaldo.push({ val: valNum(-B), err: 'Cuida los signos al restar f(x).' + tail });
      } else if (g === 2) {
        fijas.push({ val: valH(lim0), err: 'Ése ya es el límite: el cociente todavía lleva la h. Primero se simplifica y después h tiende a 0.' + tail });
        otras.push({ val: valH(polXH([{ k: A2, x: 0, h: 1 }, { k: B, x: 0, h: 0 }])), err: '(x + h)<sup>2</sup> no es x<sup>2</sup> + h<sup>2</sup>: falta el término de en medio, 2xh.' + tail });
        if (Math.abs(A2) !== 1) otras.push({ val: valH(polXH([{ k: 2 * A2, x: 1, h: 0 }, { k: 1, x: 0, h: 1 }, { k: B, x: 0, h: 0 }])), err: 'El ' + num(A2) + ' multiplica también al h<sup>2</sup>: ' + num(A2) + 'h<sup>2</sup> entre h da ' + num(A2) + 'h.' + tail });
        otras.push({ val: valH(polXH([{ k: A2, x: 1, h: 0 }, { k: A2, x: 0, h: 1 }, { k: B, x: 0, h: 0 }])), err: '(x + h)<sup>2</sup> = x<sup>2</sup> + 2xh + h<sup>2</sup>: el término de en medio lleva un 2.' + tail });
      } else {
        fijas.push({ val: valH(lim0), err: 'Ése ya es el límite: el cociente todavía lleva la h. Primero se simplifica y después h tiende a 0.' + tail });
        otras.push({ val: valH(polXH([{ k: A3, x: 0, h: 2 }, { k: B, x: 0, h: 0 }])), err: '(x + h)<sup>3</sup> no es x<sup>3</sup> + h<sup>3</sup>: faltan 3x<sup>2</sup>h y 3xh<sup>2</sup>.' + tail });
        otras.push({ val: valH(polXH([{ k: 3 * A3, x: 2, h: 0 }, { k: 3 * A3, x: 1, h: 1 }, { k: B, x: 0, h: 0 }])), err: 'Se te fue el h<sup>3</sup> de (x + h)<sup>3</sup>: entre h da h<sup>2</sup>.' + tail });
        otras.push({ val: valH(polXH([{ k: A3, x: 2, h: 0 }, { k: A3, x: 1, h: 1 }, { k: A3, x: 0, h: 2 }, { k: B, x: 0, h: 0 }])), err: '(x + h)<sup>3</sup> = x<sup>3</sup> + 3x<sup>2</sup>h + 3xh<sup>2</sup> + h<sup>3</sup>: los de en medio llevan un 3.' + tail });
      }
      cl = claves(pol(co));
      datos.co = co;
    } else {
      // punto: f'(p) de un polinomio de grado 2 o 3, por definición.
      var gp = nivel === 2 ? 2 : azar([2, 3]);
      var cp = gp === 2 ? [rint(-9, 9), nz(-9, 9), azar([1, 2, 3, -1, -2])] : [rint(-6, 6), rint(-6, 6), rint(-3, 3), azar([1, -1, 2])];
      var p = nz(-4, 4), dp = deriva(cp), m = valor(dp, p), fp = valor(cp, p);
      enun = 'f(x)' + NBSP + '=' + NBSP + pol(cp) + ', en x' + NBSP + '=' + NBSP + num(p);
      ask = 'Por definición, la derivada en el punto';
      correcta = valNum(m);
      pasos = ['Por definición, [f(x + h) ' + MIN + ' f(x)]/h se simplifica y, con h → 0, da f\'(x) = ' + pol(dp) + '.',
        'En x = ' + num(p) + ': ' + negritas(num(m)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(fp), err: 'Ése es f(' + num(p) + '), lo que vale la función. La derivada es la pendiente ahí.' + tail });
      otras.push({ val: INDETERMINADO, err: 'Con h = 0 sale 0/0, pero eso dice que falta trabajo: se cancela la h antes de sustituir.' + tail });
      if (m !== 0) otras.push({ val: valNum(0), err: 'Si sustituyes x = ' + num(p) + ' primero, tienes un número y su derivada es 0. Primero se deriva.' + tail });
      otras.push({ val: valNum(cp[1]), err: (gp === 2 ? '(x + h)<sup>2</sup> no es x<sup>2</sup> + h<sup>2</sup>' : '(x + h)<sup>3</sup> no es x<sup>3</sup> + h<sup>3</sup>') + ': sin los términos de en medio sólo queda el ' + num(cp[1]) + '.' + tail });
      respaldo.push({ val: valNum(valor(dp, -p)), err: 'Sustituiste ' + num(-p) + ' en lugar de ' + num(p) + '.' + tail });
      cl = claves(pol(cp), p);
      datos.co = cp; datos.p = p;
    }
    datos.claves = cl;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'Por definición', ask: ask, texto: false, pasos: pasos, datos: datos });
  }
  // Una respuesta como texto de prosa: «−1/4», «12».
  function frTexto(v) { var m = /^q:(-?\d+)\/(\d+)$/.exec(v.k); return m ? frL(+m[1], +m[2]) : v.h; }

  /* ================= der-reglas ================= */
  function armaReglas(nivel) {
    var que = sorteo(nivel === 1 ? [['constante', 0.4], ['potencia', 1.6], ['polinomio', 1.6]]
      : nivel === 2 ? [['potencia', 0.6], ['negativo', 1], ['raiz', 0.9], ['polinomio', 0.8], ['producto', 1], ['punto', 0.8]]
        : [['negativo', 0.8], ['raiz', 0.9], ['polinomio', 0.6], ['producto', 1], ['cociente', 1.4], ['punto', 0.7]]);
    var enun, funcion, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], cl, ask = 'La derivada', datos = { subtipo: que };
    var c, n;
    if (que === 'constante') {
      c = nz(-12, 12); if (Math.abs(c) === 1) c = 8;
      funcion = num(c);
      correcta = valNum(0);
      pasos = ['Una constante no cambia: su gráfica es una recta horizontal, de pendiente 0. La derivada es ' + negritas('0') + '.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(c), err: 'La derivada no es la constante: una constante no cambia, así que su derivada es 0.' + tail });
      otras.push({ val: valNum(1), err: 'La derivada de x es 1; la de una constante es 0.' + tail });
      otras.push({ val: valH(pol([0, c])), err: 'Al revés: ' + pol([0, c]) + ' es lo que da ' + num(c) + ' al derivarlo.' + tail });
      cl = claves(funcion);
      datos.c = c;
    } else if (que === 'potencia') {
      c = nivel === 1 ? azar([1, 1, 2, 3, 4, 5, -1, -2, -3]) : nz(-9, 9);
      n = nivel === 1 ? rint(2, 5) : rint(2, 7);
      funcion = termino(c, 1, 2 * n);
      correcta = valH(termino(c * n, 1, 2 * (n - 1)));
      pasos = ['La potencia: el exponente baja a multiplicar y se le resta 1. ' + (c === 1 ? '' : 'El ' + num(c) + ' espera: ') + (c === 1 ? '' : num(c) + ' · ') + n + 'x' + (n - 1 > 1 ? sup(n - 1) : '') + ' = ' + negritas(termino(c * n, 1, 2 * (n - 1))) + '.'];
      tail = cola(pasos);
      otras.push({ val: valH(termino(c * n, 1, 2 * (n + 1))), err: 'Al exponente se le resta 1, no se le suma.' + tail });
      otras.push({ val: valH(termino(c, 1, 2 * (n - 1))), err: 'El exponente baja a multiplicar: falta el ' + n + '.' + tail });
      otras.push({ val: valH(termino(c * n, 1, 2 * n)), err: 'Bajaste el ' + n + ', pero al exponente le falta restarle 1.' + tail });
      if (n > 2) otras.push({ val: valH(termino(c * (n - 1), 1, 2 * (n - 1))), err: 'Baja el exponente que tenía, ' + n + ', no ' + (n - 1) + '.' + tail });
      cl = claves(funcion);
      datos.c = c; datos.n = n;
    } else if (que === 'negativo') {
      c = nivel === 2 ? rint(1, 9) : nz(-9, 9);
      n = rint(1, 4);
      funcion = termino(c, 1, -2 * n);
      correcta = valH(termino(-c * n, 1, -2 * (n + 1)));
      pasos = ['Primero como potencia: ' + funcion + ' = ' + (c === 1 ? '' : num(c)) + 'x' + sup(MIN + n) + '.',
        'Baja el ' + MIN + n + ' y réstale 1: ' + MIN + n + ' ' + MIN + ' 1 = ' + MIN + (n + 1) + '. Queda ' + (c * -n === 1 ? '' : c * -n === -1 ? MIN : num(c * -n)) + 'x' + sup(MIN + (n + 1)) + ' = ' + negritas(termino(-c * n, 1, -2 * (n + 1))) + '.'];
      tail = cola(pasos);
      if (n > 1) fijas.push({ val: valH(termino(c, n, -2 * (n - 1))), err: 'Lo de abajo no se deriva aparte: primero se escribe ' + (c === 1 ? '' : num(c)) + 'x' + sup(MIN + n) + ' y se usa la regla de la potencia.' + tail });
      otras.push({ val: valH(termino(-c * n, 1, -2 * (n - 1))), err: MIN + n + ' ' + MIN + ' 1 es ' + MIN + (n + 1) + ': el exponente baja, no sube.' + tail });
      otras.push({ val: valH(termino(c * n, 1, -2 * (n + 1))), err: 'El exponente baja con su signo: ' + MIN + n + ', y el resultado cambia de signo.' + tail });
      otras.push({ val: valH(termino(-c * n, 1, -2 * n)), err: 'Bajaste el ' + MIN + n + ', pero falta restarle 1 al exponente.' + tail });
      cl = claves(funcion);
      datos.c = c; datos.n = n;
    } else if (que === 'raiz') {
      var sobreX = nivel === 3 && coin(0.45);
      c = nivel === 2 ? rint(1, 9) : nz(-9, 9);
      if (!sobreX) {
        funcion = termino(c, 1, 1);
        correcta = valH(termino(c, 2, -1));
        pasos = ['Como potencia: ' + funcion + ' = ' + (c === 1 ? '' : num(c)) + 'x' + sup('1/2') + '.',
          'Baja el ½ y réstale 1: ½ ' + MIN + ' 1 = ' + MIN + '½. Queda ' + frL(c, 2) + ' · x' + sup(MIN + '1/2') + ' = ' + negritas(termino(c, 2, -1)) + '.'];
        tail = cola(pasos);
        otras.push({ val: valH(termino(c, 2, 1)), err: 'Al ½ también se le resta 1: queda x' + sup(MIN + '1/2') + ', que es 1/√x.' + tail });
        otras.push({ val: valH(termino(c, 2, 3)), err: 'Al exponente se le resta 1, no se le suma: ½ ' + MIN + ' 1 = ' + MIN + '½.' + tail });
        otras.push({ val: valH(termino(c, 1, -1)), err: 'Falta el ½ que baja a multiplicar: ' + num(c) + ' · ½.' + tail });
        otras.push({ val: valH(termino(-c, 2, -1)), err: 'El ' + MIN + '½ es el exponente nuevo; el ½ que baja es positivo.' + tail });
      } else {
        funcion = termino(c, 1, -1);
        correcta = valH(termino(-c, 2, -3));
        pasos = ['Como potencia: ' + funcion + ' = ' + (c === 1 ? '' : num(c)) + 'x' + sup(MIN + '1/2') + '.',
          'Baja el ' + MIN + '½ y réstale 1: ' + MIN + '½ ' + MIN + ' 1 = ' + MIN + '3/2. Queda ' + frL(-c, 2) + ' · x' + sup(MIN + '3/2') + ' = ' + negritas(termino(-c, 2, -3)) + '.'];
        tail = cola(pasos);
        otras.push({ val: valH(termino(-c, 2, 1)), err: MIN + '½ ' + MIN + ' 1 es ' + MIN + '3/2: el exponente baja, no sube.' + tail });
        otras.push({ val: valH(termino(c, 2, -3)), err: 'El ' + MIN + '½ baja con su signo.' + tail });
        otras.push({ val: valH(termino(-c, 2, -1)), err: 'Bajaste el ' + MIN + '½, pero falta restarle 1 al exponente.' + tail });
        otras.push({ val: valH(termino(-c, 1, -3)), err: 'Falta el ½ que baja a multiplicar.' + tail });
      }
      cl = claves(funcion);
      datos.c = c; datos.sobreX = sobreX;
    } else if (que === 'polinomio') {
      var gP = nivel === 1 ? azar([2, 3]) : nivel === 2 ? azar([3, 4]) : azar([4, 5]);
      var co = polAzar(gP, nivel === 1 ? [1, 2, 3, -1, -2, 4, 5] : [1, 2, 3, -1, -2, -3, 4, 5, -4], nivel === 1 ? 9 : 8, nivel === 1 ? 2 : 3);
      var d = deriva(co);
      funcion = pol(co);
      correcta = valPol(d);
      pasos = ['Se deriva cada término: el exponente baja a multiplicar y se le resta 1' + (co[1] ? '; la de ' + pol([0, co[1]]) + ' es ' + num(co[1]) : '') + (co[0] ? '; la de ' + num(co[0]) + ', 0' : '') + '.',
        'Queda ' + negritas(pol(d)) + '.'];
      tail = cola(pasos);
      if (co[0]) fijas.push({ val: valPol(suma(d, [co[0]])), err: 'La derivada de una constante es 0: el ' + num(co[0]) + ' no se queda.' + tail });
      var lider = grado(co), dl = d.slice();
      dl[lider - 1] = co[lider];
      if (lider > 1) otras.push({ val: valPol(dl), err: 'En ' + pol(co.map(function (v, i) { return i === lider ? v : 0; })) + ', el ' + lider + ' baja a multiplicar.' + tail });
      var ns = d.slice(); ns[lider - 1] = 0; ns[lider] = co[lider] * lider;
      otras.push({ val: valPol(ns), err: 'En ' + pol(co.map(function (v, i) { return i === lider ? v : 0; })) + ', después de bajar el ' + lider + ' falta restarle 1 al exponente.' + tail });
      var bx = d.slice(); bx[0] = 0; bx[1] = (bx[1] || 0) + co[1];
      if (co[1] && bx.some(Boolean)) { otras.push({ val: valPol(bx), err: 'La derivada de ' + pol([0, co[1]]) + ' es ' + num(co[1]) + ', sin la x.' + tail }); }
      respaldo.push({ val: valPol(escala(d, -1)), err: 'Cuida los signos de cada término.' + tail });
      cl = claves(funcion);
      datos.co = co;
    } else if (que === 'producto') {
      var u, v, du, dv;
      if (nivel === 2) {
        var p2 = nz(-9, 9), a2 = azar([1, 2, 3, -1, -2, 4, 5]), b2 = nz(-9, 9);
        u = [p2, 0, 1]; v = [b2, a2];
      } else {
        var a3 = azar([1, 2, 3, -1, -2]), b3 = nz(-9, 9), c3 = azar([1, 2, 3, 4, -1, -2, -3]), d3 = nz(-9, 9);
        u = [b3, 0, a3]; v = [d3, c3];
      }
      du = deriva(u); dv = deriva(v);
      var dprod = suma(por(u, dv), por(v, du));
      funcion = '(' + pol(u) + ')(' + pol(v) + ')';
      correcta = valPol(dprod);
      pasos = ['El producto: (uv)\' = uv\' + vu\', con u = ' + pol(u) + ' y v = ' + pol(v) + '; u\' = ' + pol(du) + ' y v\' = ' + pol(dv) + '.',
        '(' + pol(u) + ') · ' + par(dv[0]) + ' + (' + pol(v) + ') · ' + parP(du) + ' = ' + negritas(pol(dprod)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valPol(por(du, dv)), err: 'La derivada de un producto no es el producto de las derivadas: (uv)\' = uv\' + vu\'.' + tail });
      otras.push({ val: valPol(por(u, dv)), err: 'Falta el otro sumando, vu\': la segunda por la derivada de la primera.' + tail });
      otras.push({ val: valPol(por(v, du)), err: 'Falta el otro sumando, uv\': la primera por la derivada de la segunda.' + tail });
      otras.push({ val: valPol(suma(por(u, dv), escala(por(v, du), -1))), err: 'En el producto los dos sumandos se suman; la resta es del cociente.' + tail });
      cl = claves(funcion);
      datos.u = u; datos.v = v;
    } else if (que === 'cociente') {
      if (coin(0.6)) {
        // (ax + b)/(cx + d): (ad − bc)/(cx + d)².
        var A, Bq, C, D;
        for (var i = 0; i < 200; i++) {
          A = nz(-6, 6); Bq = nz(-9, 9); C = azar([1, 1, 2, 3]); D = nz(-9, 9);
          if (mcd(A, Bq) === 1 && mcd(C, D) === 1 && A * D - Bq * C !== 0 && A * D + Bq * C !== 0) break;
        }
        var Nq = A * D - Bq * C, abajo = pol([D, C]);
        funcion = '(' + pol([Bq, A]) + ')/(' + abajo + ')';
        enun = 'f(x)' + NBSP + '=' + NBSP + fr(pol([Bq, A]), abajo);
        correcta = valH(sobre(Nq, abajo, 2));
        pasos = ['El cociente: (u/v)\' = (vu\' ' + MIN + ' uv\')/v<sup>2</sup>, con u = ' + pol([Bq, A]) + ', u\' = ' + num(A) + ', v = ' + abajo + ' y v\' = ' + num(C) + '.',
          'Arriba: (' + abajo + ') · ' + par(A) + ' ' + MIN + ' (' + pol([Bq, A]) + ') · ' + par(C) + ' = ' + num(Nq) + '. Queda ' + negritas(sobre(Nq, abajo, 2)) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valH(sobre(-Nq, abajo, 2)), err: 'El orden importa: arriba va vu\' ' + MIN + ' uv\', la de abajo por la derivada de la de arriba primero.' + tail });
        otras.push({ val: valH(sobre(Nq, abajo, 1)), err: 'Abajo va la de abajo al cuadrado: (' + abajo + ')<sup>2</sup>.' + tail });
        otras.push({ val: valH(sobre(A * D + Bq * C, abajo, 2)), err: 'En el cociente es una resta, vu\' ' + MIN + ' uv\'; la suma es del producto.' + tail });
        respaldo.push({ val: valFr(A, C), err: 'La derivada de un cociente no es el cociente de las derivadas.' + tail });
        datos.forma = 'lineal'; datos.A = A; datos.B = Bq; datos.C = C; datos.D = D;
      } else {
        // (x² + p)/(x + q): (x² + 2qx − p)/(x + q)².
        var pq, qq;
        do { pq = nz(-9, 9); qq = nz(-6, 6); } while (pq === -qq * qq);
        var ab = pol([qq, 1]), arr = [-pq, 2 * qq, 1];
        funcion = '(' + pol([pq, 0, 1]) + ')/(' + ab + ')';
        enun = 'f(x)' + NBSP + '=' + NBSP + fr(pol([pq, 0, 1]), ab);
        correcta = valH(fr(pol(arr), '(' + ab + ')' + sup(2)));
        pasos = ['El cociente, con u = ' + pol([pq, 0, 1]) + ', u\' = 2x, v = ' + ab + ' y v\' = 1.',
          'Arriba: (' + ab + ') · 2x ' + MIN + ' (' + pol([pq, 0, 1]) + ') · 1 = ' + pol(arr) + '. Queda ' + negritas(fr(pol(arr), '(' + ab + ')' + sup(2))) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valH(fr(pol(escala(arr, -1)), '(' + ab + ')' + sup(2))), err: 'El orden importa: arriba va vu\' ' + MIN + ' uv\'.' + tail });
        otras.push({ val: valH(fr(pol(arr), ab)), err: 'Abajo va la de abajo al cuadrado.' + tail });
        otras.push({ val: valH(fr(pol([pq, 2 * qq, 3]), '(' + ab + ')' + sup(2))), err: 'En el cociente es una resta, vu\' ' + MIN + ' uv\'; la suma es del producto.' + tail });
        respaldo.push({ val: valH('2x'), err: 'La derivada de un cociente no es el cociente de las derivadas.' + tail });
        datos.forma = 'cuadratica'; datos.p = pq; datos.q = qq;
      }
      cl = claves(funcion);
    } else {
      // punto: f'(a) de un polinomio.
      var gq = nivel === 2 ? azar([2, 3]) : 3;
      var cq = gq === 2 ? [rint(-9, 9), nz(-9, 9), azar([1, 2, 3, -1, -2, 4])] : [rint(-6, 6), rint(-6, 6), rint(-4, 4), azar([1, -1, 2, -2])];
      var pa = nz(-3, 3), dq = deriva(cq), mq = valor(dq, pa), fq = valor(cq, pa);
      funcion = pol(cq);
      enun = 'f(x)' + NBSP + '=' + NBSP + funcion + ', en x' + NBSP + '=' + NBSP + num(pa);
      ask = 'La derivada en el punto';
      correcta = valNum(mq);
      pasos = ['Primero se deriva: f\'(x) = ' + pol(dq) + '.', 'Luego se sustituye x = ' + num(pa) + ': ' + negritas(num(mq)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(fq), err: 'Ése es f(' + num(pa) + '), lo que vale la función. Falta derivar.' + tail });
      if (mq !== 0) otras.push({ val: valNum(0), err: 'Si sustituyes primero, tienes un número y su derivada es 0. Primero se deriva y luego se sustituye.' + tail });
      otras.push({ val: valNum(valor(dq, -pa)), err: 'Sustituiste ' + num(-pa) + ' en lugar de ' + num(pa) + '.' + tail });
      var lq = grado(cq), dmal = dq.slice(); dmal[lq - 1] = cq[lq];
      otras.push({ val: valNum(valor(dmal, pa)), err: 'En ' + pol(cq.map(function (v2, i2) { return i2 === lq ? v2 : 0; })) + ', el ' + lq + ' baja a multiplicar.' + tail });
      cl = claves(funcion, pa);
      datos.co = cq; datos.p = pa;
    }
    if (!enun) enun = 'f(x)' + NBSP + '=' + NBSP + funcion;
    datos.claves = cl || claves(funcion);
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'Reglas', ask: ask, texto: false, pasos: pasos, datos: datos });
  }

  /* ================= der-cadena ================= */
  function lineal(minA) {
    var a, b;
    do { a = nz(-6, 6); b = nz(-9, 9); } while (Math.abs(a) < (minA || 1) || mcd(a, b) !== 1);
    return [b, a];
  }
  function armaCadena(nivel) {
    var que = sorteo(nivel === 1 ? [['lineal', 1.4], ['cuadratica', 0.6]]
      : nivel === 2 ? [['lineal', 1], ['cuadratica', 1], ['raiz', 0.9]]
        : [['cuadratica', 1], ['raiz', 0.6], ['raizCuadratica', 0.8], ['negativa', 1]]);
    var funcion, enun, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], datos = { subtipo: que };
    var adentro, n, a, b, K;
    if (que === 'lineal') {
      var L = nivel === 1 ? [nz(-9, 9), rint(2, 8)] : lineal(2);
      while (mcd(L[0], L[1]) !== 1) L = nivel === 1 ? [nz(-9, 9), rint(2, 8)] : lineal(2);
      a = L[1]; b = L[0]; n = rint(2, 5);
      adentro = pol(L); K = n * a;
      funcion = '(' + adentro + ')' + sup(n);
      correcta = valH(cadena(K, false, adentro, n - 1));
      pasos = ['La cadena: la derivada de afuera, ' + n + '(' + adentro + ')' + (n - 1 > 1 ? sup(n - 1) : '') + ', por la de adentro, ' + num(a) + '.',
        n + ' · ' + par(a) + ' = ' + num(K) + ': ' + negritas(cadena(K, false, adentro, n - 1)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valH(cadena(n, false, adentro, n - 1)), err: 'Falta multiplicar por la derivada de adentro, ' + num(a) + '.' + tail });
      otras.push({ val: valH(cadena(K, false, adentro, n)), err: 'Al exponente se le resta 1: queda ' + (n - 1) + '.' + tail });
      otras.push({ val: valH(cadena(K, true, adentro, n - 1)), err: 'La derivada de ' + adentro + ' es ' + num(a) + ', sin la x.' + tail });
      otras.push({ val: valH(cadena(a, false, adentro, n - 1)), err: 'El exponente ' + n + ' baja a multiplicar.' + tail });
      datos.a = a; datos.b = b; datos.n = n;
    } else if (que === 'cuadratica') {
      do { a = nivel === 1 ? 1 : nz(-4, 4); b = nz(-9, 9); } while (mcd(a, b) !== 1);
      n = rint(2, 4);
      adentro = pol([b, 0, a]); K = 2 * a * n;
      funcion = '(' + adentro + ')' + sup(n);
      correcta = valH(cadena(K, true, adentro, n - 1));
      pasos = ['La de afuera: ' + n + '(' + adentro + ')' + (n - 1 > 1 ? sup(n - 1) : '') + '. La de adentro: ' + pol([0, 2 * a]) + '.',
        'Se multiplican: ' + n + ' · ' + (a < 0 ? '(' + pol([0, 2 * a]) + ')' : pol([0, 2 * a])) + ' = ' + pol([0, K]) + '. Queda ' + negritas(cadena(K, true, adentro, n - 1)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valH(cadena(n, false, adentro, n - 1)), err: 'Falta multiplicar por la derivada de adentro, ' + pol([0, 2 * a]) + '.' + tail });
      otras.push({ val: valH(cadena(K, true, adentro, n)), err: 'Al exponente se le resta 1: queda ' + (n - 1) + '.' + tail });
      otras.push({ val: valH(cadena(K, false, adentro, n - 1)), err: 'La derivada de ' + adentro + ' es ' + pol([0, 2 * a]) + ': lleva x.' + tail });
      otras.push({ val: valH(cadena(2 * a, true, adentro, n - 1)), err: 'El exponente ' + n + ' baja a multiplicar.' + tail });
      datos.a = a; datos.b = b; datos.n = n;
    } else if (que === 'raiz') {
      var R = lineal(2); a = R[1]; b = R[0];
      adentro = pol(R);
      funcion = '√(' + adentro + ')';
      correcta = valH(sobreRaiz(a, 2, false, adentro));
      pasos = ['Como potencia: (' + adentro + ')' + sup('1/2') + '. La de afuera: ½(' + adentro + ')' + sup(MIN + '1/2') + ', o sea 1/(2√(' + adentro + ')).',
        'Por la de adentro, ' + num(a) + ': ' + negritas(sobreRaiz(a, 2, false, adentro)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valH(sobreRaiz(1, 2, false, adentro)), err: 'Falta multiplicar por la derivada de adentro, ' + num(a) + '.' + tail });
      otras.push({ val: valH(sobreRaiz(a, 1, false, adentro)), err: 'Falta el ½ que baja del exponente.' + tail });
      otras.push({ val: valH(porRaiz(a, 2, false, adentro)), err: 'Al ½ también se le resta 1: queda ' + MIN + '½, y la raíz pasa abajo.' + tail });
      otras.push({ val: valH(sobreRaiz(-a, 2, false, adentro)), err: 'El ' + MIN + '½ es el exponente nuevo; el ½ que baja es positivo.' + tail });
      datos.a = a; datos.b = b;
    } else if (que === 'raizCuadratica') {
      do { a = azar([1, 1, 2, 3, -1, -2]); b = nz(-9, 9); } while (mcd(a, b) !== 1 || (a < 0 && b < 0));
      adentro = pol([b, 0, a]);
      funcion = '√(' + adentro + ')';
      correcta = valH(sobreRaiz(2 * a, 2, true, adentro));
      pasos = ['La de afuera: 1/(2√(' + adentro + ')). La de adentro: ' + pol([0, 2 * a]) + '.',
        'Se multiplican y el 2 se cancela: ' + negritas(sobreRaiz(2 * a, 2, true, adentro)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valH(sobreRaiz(1, 2, false, adentro)), err: 'Falta multiplicar por la derivada de adentro, ' + pol([0, 2 * a]) + '.' + tail });
      otras.push({ val: valH(sobreRaiz(2 * a, 1, true, adentro)), err: 'Falta el ½ que baja del exponente: con él, el 2 se cancela.' + tail });
      otras.push({ val: valH(porRaiz(a, 1, true, adentro)), err: 'Al ½ también se le resta 1: queda ' + MIN + '½, y la raíz pasa abajo.' + tail });
      otras.push({ val: valH(sobreRaiz(-2 * a, 2, true, adentro)), err: 'El ' + MIN + '½ es el exponente nuevo; el ½ que baja es positivo.' + tail });
      datos.a = a; datos.b = b;
    } else {
      // negativa: k/(ax + b)ⁿ = k(ax + b)⁻ⁿ → −kna/(ax + b)ⁿ⁺¹.
      var Ln = lineal(2), k = azar([1, 1, 2, 3, 4, 5, -1, -2]);
      a = Ln[1]; b = Ln[0]; n = rint(1, 3);
      adentro = pol(Ln); K = -k * n * a;
      funcion = k + '/(' + adentro + ')' + (n > 1 ? sup(n) : '');
      enun = 'f(x)' + NBSP + '=' + NBSP + (k < 0 ? MIN : '') + fr(Math.abs(k), '(' + adentro + ')' + (n > 1 ? sup(n) : ''));
      correcta = valH(sobre(K, adentro, n + 1));
      pasos = ['Como potencia: ' + (k === 1 ? '' : k === -1 ? MIN : num(k)) + '(' + adentro + ')' + sup(MIN + n) + '.',
        'Baja el ' + MIN + n + ', réstale 1 y multiplica por la de adentro, ' + num(a) + ': ' + negritas(sobre(K, adentro, n + 1)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valH(sobre(-k * n, adentro, n + 1)), err: 'Falta multiplicar por la derivada de adentro, ' + num(a) + '.' + tail });
      if (n > 1) otras.push({ val: valH(sobre(K, adentro, n - 1)), err: MIN + n + ' ' + MIN + ' 1 es ' + MIN + (n + 1) + ': el exponente de abajo sube.' + tail });
      otras.push({ val: valH(sobre(-K, adentro, n + 1)), err: 'El exponente baja con su signo, ' + MIN + n + ': el resultado cambia de signo.' + tail });
      otras.push({ val: valH(sobre(K, adentro, n)), err: 'Bajaste el ' + MIN + n + ', pero falta restarle 1 al exponente.' + tail });
      if (n > 1) respaldo.push({ val: valH(sobre(-k * a, adentro, n + 1)), err: 'El exponente ' + n + ' baja a multiplicar.' + tail });
      respaldo.push({ val: valFr(k, n * a), err: 'Lo de abajo no se deriva aparte: primero se escribe como potencia negativa.' + tail });
      datos.a = a; datos.b = b; datos.n = n; datos.k = k;
    }
    if (!enun) enun = 'f(x)' + NBSP + '=' + NBSP + funcion;
    datos.claves = claves(funcion);
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'La regla de la cadena', ask: 'La derivada', texto: false, pasos: pasos, datos: datos });
  }

  /* ================= der-tangente ================= */
  function cuadratica(nivel) { return [rint(-9, 9), nz(-8, 8), nivel === 1 ? azar([1, 1, 2, -1]) : azar([1, 2, 3, -1, -2])]; }
  function cubica() { return [rint(-6, 6), rint(-6, 6), rint(-3, 3), azar([1, 1, -1, 2])]; }
  function armaTangente(nivel) {
    var que = sorteo(nivel === 1 ? [['pendiente', 1], ['tangente', 1], ['horizontal', 0.8]]
      : nivel === 2 ? [['pendiente', 0.6], ['tangente', 1], ['normal', 1], ['horizontal', 0.7]]
        : [['pendiente', 0.5], ['tangente', 1], ['normal', 1.1], ['horizontal', 0.6]]);
    var enun, funcion, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], cl, ask, datos = { subtipo: que };
    var co, p, dco, m, y1;
    if (que === 'horizontal') {
      var A = nivel === 1 ? 1 : nivel === 2 ? azar([1, -1, 2]) : azar([1, -1, 2, -2, 3, -3]);
      var hx, cc, kx;
      do { hx = nz(-5, 5); cc = nz(-9, 9); kx = cc - A * hx * hx; } while (kx === 0 || Math.abs(kx) > 60);
      co = [cc, -2 * A * hx, A];
      funcion = pol(co);
      enun = 'y' + NBSP + '=' + NBSP + funcion;
      ask = 'El punto donde la tangente es horizontal';
      correcta = valH(punto(hx, kx));
      pasos = ['Horizontal quiere decir pendiente 0: y\' = ' + pol(deriva(co)) + ' = 0, así que x = ' + num(hx) + '.',
        'y = ' + num(kx) + ' en ese punto: ' + negritas(punto(hx, kx)) + ', el vértice.'];
      tail = cola(pasos);
      otras.push({ val: valH(punto(-hx, valor(co, -hx))), err: 'Cuida el signo al despejar: x = ' + num(hx) + '.' + tail });
      otras.push({ val: valH(punto(0, cc)), err: 'En x = 0 la curva corta el eje y. La tangente es horizontal donde la derivada vale 0.' + tail });
      fijas.push({ val: valH(punto(hx, 0)), err: 'Ahí la pendiente es 0, pero el punto está sobre la curva: su y es ' + num(kx) + '.' + tail });
      otras.push({ val: valH(punto(2 * hx, valor(co, 2 * hx))), err: 'Falta el 2 que baja de x<sup>2</sup>: la derivada es ' + pol(deriva(co)) + '.' + tail });
      cl = [claves(funcion)[0], 'h|' + plano(funcion)];
      datos.co = co;
    } else {
      for (var i = 0; i < 300; i++) {
        co = nivel === 3 || (nivel === 2 && que === 'pendiente') ? cubica() : cuadratica(nivel);
        p = nz(-3, 3); dco = deriva(co); m = valor(dco, p); y1 = valor(co, p);
        if (que === 'normal' && (Math.abs(m) < 2 || Math.abs(p + m * y1) > 150)) continue;
        if (que === 'tangente' && (m === 0 || y1 === 0 || y1 === m)) continue;
        if (que === 'pendiente' && (m === 0 || y1 === m || y1 === 0)) continue;
        if (Math.abs(y1) <= 60 && Math.abs(m) <= 40 && Math.abs(y1 - m * p) <= 99) break;
      }
      funcion = pol(co);
      enun = 'y' + NBSP + '=' + NBSP + funcion + ', en x' + NBSP + '=' + NBSP + num(p);
      var b0 = y1 - m * p;
      if (que === 'pendiente') {
        ask = 'La pendiente de la tangente';
        correcta = valNum(m);
        pasos = ['La pendiente de la tangente es la derivada en ese punto. y\' = ' + pol(dco) + '.', 'En x = ' + num(p) + ': ' + negritas(num(m)) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valNum(y1), err: 'Ése es y en el punto, su altura. La pendiente es la derivada ahí.' + tail });
        otras.push({ val: valFr(-1, m), err: 'Ésa es la pendiente de la normal, ' + MIN + '1/m. La de la tangente es m.' + tail });
        otras.push({ val: valNum(valor(dco, -p)), err: 'Sustituiste ' + num(-p) + ' en lugar de ' + num(p) + '.' + tail });
        respaldo.push({ val: valNum(0), err: 'Si sustituyes primero, tienes un número y su derivada es 0.' + tail });
      } else if (que === 'tangente') {
        ask = 'La recta tangente';
        correcta = valH(recta(m, b0));
        pasos = ['La pendiente: y\' = ' + pol(dco) + ', y en x = ' + num(p) + ' vale ' + num(m) + '. El punto: (' + num(p) + ', ' + num(y1) + ').',
          'y ' + MIN + ' ' + par(y1) + ' = ' + num(m) + '(x ' + MIN + ' ' + par(p) + '), o sea ' + negritas(recta(m, b0)) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valH(recta(y1, y1 - y1 * p)), err: 'La pendiente es la derivada en el punto, ' + num(m) + ', no la altura, ' + num(y1) + '.' + tail });
        otras.push({ val: valH(recta(m, -m * p)), err: 'Falta el y<sub>1</sub>: y ' + MIN + ' ' + par(y1) + ' = ' + num(m) + '(x ' + MIN + ' ' + par(p) + ').' + tail });
        otras.push({ val: valH(recta(m, m * p + y1)), err: 'En y ' + MIN + ' y<sub>1</sub> = m(x ' + MIN + ' x<sub>1</sub>) va x ' + MIN + ' ' + par(p) + ': cuida el signo.' + tail });
        otras.push({ val: valH(recta(m, -m * p - y1)), err: 'Al despejar y, el ' + num(y1) + ' pasa sumando con su signo.' + tail });
      } else {
        ask = 'La recta normal';
        var nor = general(1, m, -(p + m * y1));
        correcta = { k: nor.k, h: nor.h };
        pasos = ['La tangente tiene pendiente y\' = ' + num(m) + ' en x = ' + num(p) + '; la normal, ' + MIN + '1/' + par(m) + ' = ' + frL(-1, m) + '. El punto: (' + num(p) + ', ' + num(y1) + ').',
          'y ' + MIN + ' ' + par(y1) + ' = ' + frL(-1, m) + '(x ' + MIN + ' ' + par(p) + '). Sin fracciones y todo de un lado: ' + negritas(nor.h) + '.'];
        tail = cola(pasos);
        var g1 = general(m, 1, -(m * p + y1));
        fijas.push({ val: { k: g1.k, h: g1.h }, err: 'La normal no es la pendiente con el signo cambiado nada más: es ' + MIN + '1/m, aquí ' + frL(-1, m) + '.' + tail });
        var g2 = general(1, -m, m * y1 - p);
        otras.push({ val: { k: g2.k, h: g2.h }, err: 'La pendiente de la normal es ' + MIN + '1/m: además de voltearla, cambia el signo.' + tail });
        var g3 = general(m, -1, y1 - m * p);
        otras.push({ val: { k: g3.k, h: g3.h }, err: 'Ésa es la tangente. La normal es perpendicular a ella: pendiente ' + MIN + '1/m.' + tail });
        var g4 = general(1, m, -p);
        respaldo.push({ val: { k: g4.k, h: g4.h }, err: 'La normal pasa por el punto de la curva, (' + num(p) + ', ' + num(y1) + ').' + tail });
      }
      cl = claves(funcion, p);
      datos.co = co; datos.p = p; datos.m = m; datos.y1 = y1;
    }
    datos.claves = cl;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'Tangente y normal', ask: ask, texto: false, pasos: pasos, datos: datos });
  }

  M.GENERADORES['der-definicion'] = sinRepetir(armaDefinicion);
  M.GENERADORES['der-reglas'] = sinRepetir(armaReglas);
  M.GENERADORES['der-cadena'] = sinRepetir(armaCadena);
  M.GENERADORES['der-tangente'] = sinRepetir(armaTangente);
})();
